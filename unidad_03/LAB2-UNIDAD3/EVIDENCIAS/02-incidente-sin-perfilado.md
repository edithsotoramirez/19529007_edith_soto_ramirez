
# Evidencia 02 — El incidente sin perfilado

## 1. Objetivo

Comprobar qué información se puede recuperar cuando un usuario modifica un documento en MongoDB Community sin tener activado el perfilador.

La finalidad es identificar las limitaciones de la bitácora del servidor para investigar cambios realizados en los datos.

## 2. Verificación del perfilador

Primero ingresé a MongoDB con el usuario administrador y ejecuté:

```javascript
db.getProfilingStatus()
```

Resultado obtenido:

```javascript
{ was: 0, slowms: 100, sampleRate: 1, ok: 1 }
```

**Qué significa:**

- `was: 0`: el perfilador está desactivado.
- `slowms: 100`: el umbral configurado para operaciones lentas es de 100 milisegundos.
- `sampleRate: 1`: la tasa de muestreo configurada es del 100 %.
- `ok: 1`: el comando se ejecutó correctamente.

El resultado confirmó que el perfilador estaba apagado antes de realizar la modificación.

## 3. Modificación del RFC

Después ingresé con el usuario `app_ventas` a la base de datos `comercial`, utilizando el nombre de aplicación `app-ventas-web`.

Ejecuté:

```javascript
db.clientes.updateOne(
  { _id: 3 },
  { $set: { rfc: "GAMA780912XXX" } }
)
```

Esta instrucción se utilizó para modificar el RFC de María García, identificada con `_id: 3`.

**Qué significa:**

La operación `updateOne()` busca un documento que coincida con el identificador indicado y modifica el campo `rfc` mediante `$set`.

El propósito de esta prueba fue generar una modificación mientras el perfilador permanecía desactivado.

## 4. Búsqueda de evidencia en el perfilador

Para comprobar si existían operaciones registradas, ejecuté:

```javascript
db.system.profile.countDocuments()
```

Resultado:

```text
0
```

**Qué significa:**

No se encontraron documentos en `system.profile`.

Esto demuestra que el perfilador no proporcionó registros que permitieran reconstruir la modificación realizada durante esta actividad.

## 5. Búsqueda del RFC en la bitácora

Utilicé la función `bitacora()` para consultar los eventos recientes del servidor.

```javascript
bitacora().filter(
  e => JSON.stringify(e).includes("GAMA780912XXX")
).length
```

Resultado:

```text
0
```

**Qué significa:**

No se encontró el valor `GAMA780912XXX` dentro de los eventos recuperados.

Esto indica que la bitácora consultada no contiene evidencia directa del nuevo RFC.

Por lo tanto, no es posible reconstruir el cambio únicamente con estos registros.

## 6. Identificación de conexiones

Después busqué los eventos relacionados con la aplicación:

```javascript
bitacora()
  .filter(e => JSON.stringify(e).includes("app-ventas-web"))
  .map(e => ({
    t: e.t,
    c: e.c,
    ctx: e.ctx,
    msg: e.msg
  }))
```

El resultado mostró diferentes eventos de conexión, principalmente:

```javascript
{
  c: "NETWORK",
  ctx: "conn30",
  msg: "client metadata"
}
```

**Qué significa:**

- `NETWORK`: evento relacionado con la comunicación entre el cliente y el servidor.
- `ctx`: identificador de la conexión.
- `client metadata`: información enviada por la aplicación cliente.
- `t`: fecha y hora del evento.

Estos registros permiten identificar actividad de conexión, pero no muestran qué documento fue modificado.

## 7. Identificación del usuario autenticado

Para revisar los eventos de acceso, ejecuté:

```javascript
bitacora()
  .filter(e => e.c === "ACCESS")
  .slice(-10)
  .map(e => ({
    t: e.t,
    ctx: e.ctx,
    msg: e.msg,
    attr: e.attr
  }))
```

Entre los resultados aparecieron eventos como:

```javascript
{
  ctx: "conn30",
  msg: "Successfully authenticated",
  attr: {
    user: "app_ventas",
    db: "comercial",
    result: 0
  }
}
```

También aparecieron autenticaciones en las conexiones `conn31` y `conn32`.

**Qué significa:**

MongoDB registró que el usuario `app_ventas` se autenticó correctamente en la base de datos `comercial`.

El resultado `0` dentro del evento de autenticación indica que esta fue exitosa.

También aparecieron eventos `Checking authorization failed`, relacionados con intentos de ejecutar comandos administrativos sin los permisos necesarios.

Esto permite identificar al usuario que se conectó, pero no demuestra por sí solo que haya realizado una modificación específica.

## 8. Preguntas

### 1. ¿Puedes demostrar qué cambió? ¿Y quién se conectó a esa hora?

Con los registros del perfilador y de la bitácora no puedo demostrar exactamente qué cambió, porque `system.profile` no contiene operaciones y la búsqueda del nuevo RFC devolvió `0`.

Aunque ejecuté una instrucción para modificar el RFC de María García, los registros consultados no permiten reconstruir ese cambio de manera independiente.

En cambio, sí encontré eventos de autenticación que identifican al usuario `app_ventas` conectado a la base de datos `comercial`.

Esto demuestra que el servidor puede registrar quién se conecta, pero no necesariamente qué modificaciones realiza.

### 2. ¿Por qué mongosh abre varias conexiones (conn8, conn9, …) para una sola instrucción? ¿Cuál es la que se autentica?

MongoDB Shell puede establecer varias conexiones porque el controlador administra conexiones para comunicarse con el servidor y ejecutar diferentes operaciones.

Cada conexión recibe un identificador diferente, como `conn30`, `conn31` o `conn32`.

Para identificar cuáles se autenticaron, revisé los eventos de tipo `ACCESS`.

En mis resultados aparecieron eventos `Successfully authenticated` asociados con `app_ventas` en varias conexiones.

Por lo tanto, no necesariamente se autentica una sola conexión. Cada conexión utilizada puede tener su propio evento de autenticación.

## 9. Análisis

Esta actividad me permitió observar una limitación importante de MongoDB Community.

Aunque el servidor registró las conexiones y autenticaciones del usuario `app_ventas`, no encontré evidencia del cambio de RFC en el perfilador ni en los eventos consultados de la bitácora.

Esto demuestra que identificar a un usuario conectado no es lo mismo que demostrar qué operación realizó.

Para investigar un incidente es importante contar con registros que permitan relacionar al usuario, la operación, el documento afectado y el momento en que ocurrió.

## 10. Conclusión

Aprendí que la bitácora de MongoDB permite identificar conexiones y autenticaciones, pero no garantiza que se registren las modificaciones realizadas en los documentos.

También comprendí que, cuando el perfilador está desactivado, puede faltar información necesaria para reconstruir una operación.

Por eso, es importante conocer las limitaciones de los mecanismos de trazabilidad antes de utilizarlos como evidencia de seguridad.
