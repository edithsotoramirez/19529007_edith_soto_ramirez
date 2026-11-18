
# Actividad 4 — Reducir el volumen con un filtro

## 1. Objetivo

Configurar el perfilador de MongoDB para registrar únicamente las operaciones que modifican información, evitando almacenar consultas que no son necesarias para la auditoría. Con esta actividad se busca reducir la cantidad de registros generados y comprobar que todavía es posible identificar los cambios realizados en la colección `clientes`.

## 2. Configuración inicial

La actividad se realizó en MongoDB Community, utilizando la base de datos `comercial` y la colección `clientes`.

En la actividad anterior se había activado el perfilador en nivel 2, el cual registraba todas las operaciones, incluyendo consultas, modificaciones y eliminaciones.

Antes de cambiar la configuración, se guardaron los registros obtenidos en el archivo `evidencias/system-profile.json`, para conservar la evidencia de la Actividad 3.

### 2.1. Desactivar el perfilador

Desde la sesión del administrador se ejecutó:

```javascript
db.setProfilingLevel(0)
```

**Resultado obtenido:**

```javascript
{
  was: 2,
  slowms: 100,
  sampleRate: 1,
  ok: 1
}
```

El valor `was: 2` confirmó que el perfilador se encontraba anteriormente en nivel 2. Con este comando se desactivó para poder modificar su configuración.

### 2.2. Eliminar los registros anteriores

Se ejecutó:

```javascript
db.system.profile.drop()
```

Este comando permitió eliminar la colección de registros del perfilador anterior y comenzar una nueva prueba. No eliminó la colección `clientes` ni los documentos almacenados en ella.

### 2.3. Activar el perfilado selectivo

Posteriormente se configuró el nivel 1 con un filtro:

```javascript
db.setProfilingLevel(1, {
  filter: {
    op: { $in: ["insert", "update", "remove"] }
  }
})
```

**Resultado observado:**

```javascript
{
  was: 0,
  slowms: 100,
  sampleRate: 1,
  note: 'When a filter expression is set, slowms and sampleRate are not used for profiling and slow-query log lines.',
  ok: 1
}
```

El resultado indicó que la configuración fue aceptada. MongoDB también mostró un aviso explicando que, cuando se utiliza un filtro, los parámetros `slowms` y `sampleRate` dejan de utilizarse para decidir qué operaciones se registran.

El filtro permite conservar operaciones de inserción (`insert`), actualización (`update`) y eliminación (`remove`), sin registrar las consultas normales (`query`).

### 2.4. Verificar la configuración

Se utilizó el siguiente comando para consultar el estado del perfilador:

```javascript
db.getProfilingStatus()
```

La configuración buscada fue mantener el perfilador en nivel 1 y aplicar el filtro para las tres operaciones de modificación.

## 3. Prueba de una consulta

Se realizó una consulta para recuperar los datos del cliente con identificador 1:

```javascript
db.clientes.find({ _id: 1 }).toArray()
```

**Resultado obtenido:**

```javascript
[
  {
    _id: 1,
    nombre: 'Ana López',
    correo: 'ana.lopez@example.test',
    telefono: '6671234567',
    rfc: 'LOAA850315ABC',
    edad: 41,
    ciudad: 'Culiacán',
    codigo_postal: '80000'
  }
]
```

La consulta se ejecutó correctamente y permitió recuperar la información de Ana López.

Como se trató de una operación de lectura, se esperaba que no apareciera en `system.profile`, debido al filtro configurado.

## 4. Prueba de una actualización

### 4.1. Primera modificación

Se ejecutó la siguiente actualización:

```javascript
db.clientes.updateOne(
  { _id: 1 },
  { $set: { telefono: "6670000000" } }
)
```

**Resultado obtenido:**

```javascript
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0
}
```

El resultado confirmó que MongoDB encontró un documento y modificó correctamente su teléfono.

Al revisar el perfilador, se identificó que esta operación había sido realizada desde una sesión autenticada como `admin`, aunque la intención era utilizar `app_ventas`.

Para comprobarlo se ejecutó:

```javascript
db.runCommand({ connectionStatus: 1 })
```

**Resultado relevante:**

```javascript
authenticatedUsers: [
  { user: 'admin', db: 'admin' }
]
```

Esto permitió explicar por qué el perfilador identificó la operación como `admin@admin`.

### 4.2. Segunda modificación con el usuario correcto

Posteriormente se identificó la ventana correspondiente a `app_ventas` y se verificó su autenticación:

```javascript
db.runCommand({ connectionStatus: 1 })
```

**Resultado obtenido:**

```javascript
{
  authInfo: {
    authenticatedUsers: [
      { user: 'app_ventas', db: 'comercial' }
    ],
    authenticatedUserRoles: [
      { role: 'readWrite', db: 'comercial' }
    ]
  },
  ok: 1
}
```

Con esto se confirmó que la sesión pertenecía a `app_ventas`.

Se realizó una nueva modificación para generar un registro con este usuario:

```javascript
db.clientes.updateOne(
  { _id: 1 },
  { $set: { telefono: "6670000001" } }
)
```

**Resultado obtenido:**

```javascript
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0
}
```

El documento fue encontrado y modificado correctamente. El teléfono quedó actualizado a `6670000001`.

## 5. Consulta de los registros del perfilador

Desde la sesión de `admin` se revisaron las operaciones registradas:

```javascript
db.system.profile.find(
  {},
  {
    op: 1,
    ns: 1,
    command: 1,
    user: 1,
    ts: 1,
    _id: 0
  }
).toArray()
```

En la primera revisión apareció únicamente una operación `update`, correspondiente a la modificación realizada por el administrador.

Después se consultaron las actualizaciones ordenadas por fecha:

```javascript
db.system.profile.find(
  { op: "update" },
  {
    op: 1,
    ns: 1,
    command: 1,
    user: 1,
    ts: 1,
    _id: 0
  }
).sort({ ts: 1 }).toArray()
```

**Resultado obtenido:**

```javascript
[
  {
    op: 'update',
    ns: 'comercial.clientes',
    command: {
      q: { _id: 1 },
      u: {
        '$set': { telefono: '6670000000' }
      },
      multi: false,
      upsert: false
    },
    ts: ISODate('2026-11-16T06:37:00.160Z'),
    user: 'admin@admin'
  },
  {
    op: 'update',
    ns: 'comercial.clientes',
    command: {
      q: { _id: 1 },
      u: {
        '$set': { telefono: '6670000001' }
      },
      multi: false,
      upsert: false
    },
    ts: ISODate('2026-11-16T06:41:31.108Z'),
    user: 'app_ventas@comercial'
  }
]
```

## 6. Interpretación de los resultados

El perfilador registró dos modificaciones realizadas sobre el mismo documento, pero desde usuarios diferentes.

| Operación | Usuario | Nuevo teléfono | Fecha y hora UTC |
|---|---|---|---|
| `update` | `admin@admin` | `6670000000` | 2026-11-16 06:37:00 |
| `update` | `app_ventas@comercial` | `6670000001` | 2026-11-16 06:41:31 |

Los resultados permitieron comprobar lo siguiente:

- La consulta realizada con `find()` no apareció en los registros revisados.
- Las operaciones `update` sí quedaron registradas.
- El campo `command.q` permitió identificar el documento afectado mediante `_id: 1`.
- El campo `command.u` mostró el nuevo valor asignado al teléfono.
- El campo `ts` permitió conocer cuándo se ejecutó cada modificación.
- El campo `user` permitió identificar la cuenta que realizó cada cambio.

La diferencia entre `admin@admin` y `app_ventas@comercial` también demostró la importancia de comprobar con qué usuario se ejecutan las operaciones durante una auditoría.

## 7. Preguntas de la actividad

### 1. ¿Qué perdiste de evidencia al aplicar el filtro? ¿Qué ganaste?

Al aplicar el filtro se perdió la posibilidad de registrar las consultas normales que realizan los usuarios. Esto significa que, si posteriormente se necesita investigar quién consultó cierta información, el perfilador no contará con esos registros.

Sin embargo, se ganó un mayor control sobre la información almacenada en la auditoría, ya que ahora se registran principalmente las operaciones que modifican los datos. Esto ayuda a reducir la cantidad de registros, facilita su revisión y evita guardar información innecesaria.

Considero que este filtro es útil cuando el objetivo principal es identificar cambios en la base de datos, aunque no sería suficiente si también se necesitara investigar accesos de lectura.

### 2. ¿Qué filtro usarías si solo interesaran operaciones sobre la colección `clientes`?

Utilizaría un filtro que incluya el campo `ns`, para indicar que solamente se registren las operaciones realizadas sobre la colección `clientes` de la base de datos `comercial`.

El filtro sería el siguiente:

```javascript
db.setProfilingLevel(1, {
  filter: {
    ns: "comercial.clientes",
    op: {
      $in: ["insert", "update", "remove"]
    }
  }
})
```

De esta manera, MongoDB registraría únicamente las inserciones, modificaciones y eliminaciones realizadas en `comercial.clientes`, sin incluir operaciones de otras colecciones.

Este filtro es una propuesta para responder la pregunta; no fue necesario ejecutarlo durante la prueba.

## 8. Análisis

En esta actividad observé que el perfilador de MongoDB puede configurarse para registrar solamente las operaciones que realmente interesan en una investigación. A diferencia del nivel 2, que almacenaba todas las operaciones, el filtro permitió concentrar la evidencia en las modificaciones de los documentos.

La prueba también mostró que es importante identificar correctamente al usuario que ejecuta cada comando. Al principio realicé una modificación desde la sesión del administrador y el perfilador la registró como `admin@admin`. Después repetí la operación desde `app_ventas` y el registro mostró `app_ventas@comercial`.

Esto permitió comprobar que los registros no solo muestran qué información se modificó, sino también la cuenta utilizada para realizar el cambio.

Por otra parte, el filtro tiene una limitación: al excluir las consultas, se pierde información que podría ser necesaria para investigar accesos a datos sensibles. Por eso, su configuración debe depender del tipo de actividad que la organización necesita supervisar.

## 9. Conclusión

Aprendí que utilizar filtros en el perfilador de MongoDB ayuda a reducir la cantidad de información almacenada sin perder el seguimiento de las modificaciones. Durante la práctica pude comprobar que las actualizaciones quedaron registradas con su fecha, usuario y datos modificados, mientras que la consulta normal no apareció.

También comprendí que no siempre es necesario registrar todas las operaciones, pero sí es importante elegir correctamente cuáles conservar. Un filtro adecuado facilita la auditoría, aunque debe configurarse considerando qué información podría necesitarse después para investigar un incidente.
