
# Actividad 6 — Correlacionar un cambio de configuración con su autor

## Objetivo

Identificar al usuario responsable de modificar la configuración del perfilador de MongoDB, relacionando los eventos registrados en la bitácora mediante el identificador de conexión (`ctx`).

## 1. Consulta de cambios en la configuración

Primero se consultó la bitácora de MongoDB para localizar los eventos relacionados con modificaciones en la configuración del perfilador.

Se ejecutó el siguiente comando desde la sesión del administrador:

```javascript
db.adminCommand({ getLog: "global" }).log
  .map(l => JSON.parse(l))
  .filter(e => e.msg === "Profiler settings changed")
  .map(e => ({
    t: e.t,
    ctx: e.ctx,
    msg: e.msg,
    attr: e.attr
  }))
```

### Resultado obtenido

Se encontraron tres modificaciones realizadas el 15 de noviembre de 2026:

**Primer cambio: activación del perfilador**

- Fecha: `2026-11-15T23:15:36.659-07:00`
- Conexión: `conn24`
- Configuración anterior: nivel `0`
- Configuración nueva: nivel `2`
- Base de datos: `comercial`

**Segundo cambio: desactivación del perfilador**

- Fecha: `2026-11-15T23:32:44.436-07:00`
- Conexión: `conn24`
- Configuración anterior: nivel `2`
- Configuración nueva: nivel `0`
- Base de datos: `comercial`

**Tercer cambio: activación del perfilador con filtro**

- Fecha: `2026-11-15T23:35:28.768-07:00`
- Conexión: `conn24`
- Configuración anterior: nivel `0`
- Configuración nueva: nivel `1`
- Filtro aplicado: operaciones `insert`, `remove` y `update`
- Base de datos: `comercial`

Los tres eventos compartían el mismo identificador de conexión: `conn24`.

### Interpretación

Estos resultados muestran que MongoDB registra cuándo se modifica la configuración del perfilador, incluyendo el estado anterior y el nuevo.

Sin embargo, los eventos `Profiler settings changed` no muestran directamente el nombre del usuario que realizó los cambios. Por eso fue necesario investigar qué usuario se había autenticado mediante la conexión `conn24`.

## 2. Identificación del usuario responsable

Para conocer al usuario que realizó las modificaciones, se buscaron los eventos de autenticación exitosa relacionados con la conexión `conn24`.

Se ejecutó el siguiente comando:

```javascript
db.adminCommand({ getLog: "global" }).log
  .map(l => JSON.parse(l))
  .filter(e => e.ctx === "conn24" && e.msg === "Successfully authenticated")
  .map(e => ({
    t: e.t,
    ctx: e.ctx,
    user: e.attr?.user,
    db: e.attr?.db,
    client: e.attr?.client
  }))
```

### Resultado obtenido

```javascript
[
  {
    t: { '$date': '2026-11-15T22:57:03.896-07:00' },
    ctx: 'conn24',
    user: 'admin',
    db: 'admin',
    client: '127.0.0.1:52913'
  }
]
```

### Interpretación

El resultado permitió identificar que el usuario `admin` se autenticó correctamente a las 22:57:03 mediante la conexión `conn24`.

Posteriormente, esa misma conexión realizó los tres cambios en la configuración del perfilador.

Al relacionar los eventos mediante el campo `ctx`, fue posible determinar que el usuario `admin` fue responsable de las modificaciones registradas.

Esta relación es válida porque los eventos corresponden a la misma sesión del servidor y se encuentran ordenados cronológicamente.

## 3. Preguntas de la actividad

### 1. ¿Qué usuario cambió la configuración del perfilador? ¿Qué dos eventos lo demuestran?

El usuario que realizó los cambios fue `admin`.

Esto se comprobó mediante dos eventos registrados en la bitácora:

- `Successfully authenticated`: muestra que el usuario `admin` inició sesión correctamente utilizando la conexión `conn24`.
- `Profiler settings changed`: muestra que la conexión `conn24` realizó tres modificaciones en la configuración del perfilador.

Como ambos eventos comparten el mismo identificador de conexión, se puede relacionar la autenticación del administrador con los cambios realizados.

### 2. ¿Qué condición debe cumplirse para que esta correlación sea válida? (Piensa en qué pasa si el servidor se reinicia y los números de conexión vuelven a empezar.)

Para que la correlación sea válida, los eventos deben pertenecer a la misma ejecución del servidor y a la misma conexión.

Esto es importante porque, si MongoDB se reinicia, los identificadores de conexión pueden volver a utilizarse. Por lo tanto, encontrar dos eventos con el mismo `ctx` no siempre significa que pertenezcan a la misma sesión.

También es necesario revisar las fechas y confirmar que la autenticación ocurrió antes del cambio de configuración.

En esta actividad, los registros corresponden a la conexión `conn24`, y la autenticación de `admin` ocurrió antes de las modificaciones, por lo que se pudo establecer la relación.

### 3. ¿Por qué es relevante que quede registrado un cambio de configuración del propio mecanismo de registro?

Es importante porque modificar la configuración del perfilador puede afectar la cantidad de información que se registra sobre las operaciones de la base de datos.

Por ejemplo, si alguien desactiva el perfilador, algunas operaciones podrían dejar de registrarse en `system.profile`, dificultando la investigación de un incidente.

Por eso, conservar evidencia de estos cambios permite identificar cuándo se modificó el mecanismo de registro y relacionar esa modificación con el usuario responsable.

Esto ayuda a detectar posibles intentos de ocultar actividades y facilita las revisiones de seguridad.

## 4. Análisis

Durante esta actividad observé que no todos los eventos de MongoDB muestran directamente al usuario que realizó una acción.

En los registros de cambios del perfilador solamente aparecía la conexión `conn24`, por lo que fue necesario buscar otro evento que permitiera identificar al responsable.

Al consultar las autenticaciones exitosas encontré que el usuario `admin` había iniciado sesión utilizando esa misma conexión.

De esta manera pude relacionar la autenticación con los tres cambios realizados: primero se activó el perfilador en nivel 2, después se desactivó y finalmente se configuró en nivel 1 con un filtro para registrar determinadas operaciones.

También comprendí que es importante revisar las fechas y las conexiones, porque los identificadores pueden reutilizarse después de reiniciar el servidor.

## 5. Conclusión

Esta actividad me permitió aprender cómo relacionar diferentes eventos de la bitácora de MongoDB para identificar al responsable de un cambio de configuración.

Comprendí que el identificador de conexión es útil para investigar acciones, pero debe analizarse junto con la fecha y la autenticación del usuario.

Además, considero importante que los cambios del perfilador queden registrados, porque modificar o desactivar este mecanismo puede afectar la información disponible para investigar problemas de seguridad.
