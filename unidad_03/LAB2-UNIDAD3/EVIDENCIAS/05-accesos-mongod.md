
# Actividad 5 — Accesos en la bitácora de mongod

## Objetivo

Identificar cómo MongoDB registra los intentos de autenticación fallidos y exitosos mediante su bitácora, para reconocer los datos que permiten investigar problemas de acceso y posibles incidentes de seguridad.

## 1. Generación de intentos fallidos

Primero se realizaron dos intentos de conexión desde CMD utilizando credenciales incorrectas.

**Primer intento: contraseña incorrecta de un usuario existente.**

```cmd
mongosh "mongodb://app_ventas:incorrecta@127.0.0.1:27017/comercial" --quiet --eval "db.clientes.countDocuments()"
```

Resultado:

```text
MongoServerError: Authentication failed.
```

**Segundo intento: usuario inexistente.**

```cmd
mongosh "mongodb://usuario_inexistente:x@127.0.0.1:27017/comercial" --quiet --eval "db.clientes.countDocuments()"
```

Resultado:

```text
MongoServerError: Authentication failed.
```

En ambos casos MongoDB rechazó el acceso y mostró el mismo mensaje al cliente, aunque las causas fueron diferentes.

## 2. Consulta de accesos fallidos en la bitácora

Desde la sesión del administrador se ejecutó:

```javascript
db.adminCommand({ getLog: "global" }).log
  .map(l => JSON.parse(l))
  .filter(e => e.c === "ACCESS" && e.msg === "Failed to authenticate")
  .map(e => ({
    t: e.t,
    id: e.id,
    ctx: e.ctx,
    user: e.attr?.user,
    client: e.attr?.client,
    error: e.attr?.error,
    result: e.attr?.result,
    app: e.attr?.doc?.application?.name
  }))
```

### Resultados observados

La consulta devolvió siete eventos de autenticación fallida, incluyendo registros anteriores.

Entre los eventos correspondientes a la actividad se identificaron:

**Usuario `app_ventas`:**

- Fecha: `2026-11-16T23:08:02.173-07:00`
- Identificador del evento: `5286307`
- Conexión: `conn43`
- Cliente: `127.0.0.1:49917`
- Error: `AuthenticationFailed: SCRAM authentication failed, storedKey mismatch`
- Resultado: `18`

**Usuario `usuario_inexistente`:**

- Fecha: `2026-11-16T23:17:53.018-07:00`
- Identificador del evento: `5286307`
- Conexión: `conn47`
- Cliente: `127.0.0.1:64689`
- Error: `UserNotFound: Could not find user "usuario_inexistente" for db "comercial"`
- Resultado: `11`

Para el usuario inexistente aparecieron dos registros con la misma conexión `conn47`. Esto demuestra que un mismo intento puede generar más de una línea en la bitácora, por lo que es importante distinguir los intentos de los eventos registrados.

## 3. Consulta de accesos exitosos

Se consultaron los registros de autenticación correcta:

```javascript
db.adminCommand({ getLog: "global" }).log
  .map(l => JSON.parse(l))
  .filter(e => e.c === "ACCESS" && e.msg === "Successfully authenticated")
  .map(e => ({
    t: e.t,
    user: e.attr?.user,
    db: e.attr?.db,
    client: e.attr?.client,
    ctx: e.ctx
  }))
```

La consulta mostró accesos exitosos de los usuarios `admin` y `app_ventas`, incluyendo la base de datos utilizada, la dirección del cliente y el identificador de conexión.

Posteriormente, se consultó específicamente el último acceso exitoso de `app_ventas`:

```javascript
db.adminCommand({ getLog: "global" }).log
  .map(l => JSON.parse(l))
  .filter(e => e.msg === "Successfully authenticated" && e.attr?.user === "app_ventas")
  .slice(-1)
  .map(e => ({
    t: e.t,
    id: e.id,
    ctx: e.ctx,
    client: e.attr?.client,
    result: e.attr?.result,
    app: e.attr?.doc?.application?.name
  }))
```

Resultado:

```javascript
[
  {
    t: { '$date': '2026-11-15T23:01:38.566-07:00' },
    id: 5286306,
    ctx: 'conn32',
    client: '127.0.0.1:64457',
    result: 0,
    app: undefined
  }
]
```

El código `0` indica que la autenticación fue exitosa. El campo `app` apareció como `undefined` en la consulta utilizada, por lo que no se pudo identificar el nombre de la aplicación a partir de ese resultado.

## 4. Conteo de eventos fallidos

Se ejecutó la siguiente consulta:

```javascript
db.adminCommand({ getLog: "global" }).log
  .map(l => JSON.parse(l))
  .filter(e => e.c === "ACCESS" && e.msg === "Failed to authenticate")
  .length
```

Resultado:

```text
7
```

Se encontraron siete eventos fallidos en la bitácora consultada. Este número no equivale necesariamente a siete intentos independientes, porque incluye registros anteriores y eventos repetidos de una misma conexión.

## 5. Preguntas

### 1. ¿Qué campo distingue un acceso fallido de uno exitoso?

El campo `msg` permite distinguirlos mediante los mensajes `Failed to authenticate` y `Successfully authenticated`. También se puede revisar `result`, ya que un acceso exitoso presenta el código `0`, mientras que los errores observados mostraron los códigos `18` y `11`.

### 2. ¿Qué diferencia hay entre el error de contraseña incorrecta y el de usuario inexistente? ¿Por qué el cliente recibe el mismo mensaje en ambos casos?

Cuando se utiliza una contraseña incorrecta para un usuario existente, MongoDB registra un error de autenticación SCRAM con el código `18`. En cambio, cuando el usuario no existe, registra `UserNotFound` con el código `11`.

Aunque internamente MongoDB distingue las causas, en ambos casos el cliente recibe `Authentication failed`. Esto ayuda a evitar que una persona pueda descubrir fácilmente qué usuarios existen en el sistema a partir de los mensajes de error.

### 3. ¿Por qué el nombre de la aplicación del intento fallido es mongosh 2.10.0 y no app-ventas-web?

En el ejemplo de la práctica aparece `mongosh 2.10.0` porque los intentos fallidos se realizaron directamente desde la herramienta `mongosh`, no desde la aplicación de ventas. El nombre `app-ventas-web` corresponde a una conexión que se identifica con ese nombre de aplicación.

En mi ejecución utilicé `mongosh 2.14.2`, pero el campo `app` apareció como `undefined` en la consulta, por lo que no se confirmó el nombre de la aplicación dentro de esos registros.

## 6. Análisis

Durante la actividad comprobé que MongoDB conserva información sobre los intentos de acceso, incluso cuando la autenticación falla. La bitácora permite conocer el usuario utilizado, la fecha, la dirección del cliente, el identificador de conexión y el motivo del rechazo.

También observé que no todos los registros representan intentos independientes. Por ejemplo, el usuario inexistente generó dos eventos asociados a la misma conexión. Por eso, al investigar un incidente, no basta con contar las líneas: también es necesario revisar sus identificadores y relacionar los eventos.

## 7. Conclusión

Esta actividad me permitió comprender cómo utilizar la bitácora de MongoDB para investigar accesos al sistema. Aprendí a diferenciar una contraseña incorrecta de un usuario inexistente y a reconocer los registros de autenticación exitosa. Considero que esta información es importante para detectar intentos sospechosos y tener mayor control sobre la seguridad de la base de datos.
