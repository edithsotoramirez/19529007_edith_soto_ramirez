
# Evidencia 03 — Activar el perfilador y registrar operaciones

## 1. Objetivo

Comprobar qué información registra el perfilador de MongoDB Community cuando se realizan consultas, actualizaciones y eliminaciones sobre una colección.

## 2. Activación del perfilador

Ingresé a MongoDB con el usuario administrador y ejecuté:

```javascript
db.setProfilingLevel(2)
db.getProfilingStatus()
```

El segundo comando devolvió:

```javascript
{ was: 2, slowms: 100, sampleRate: 1, ok: 1 }
```

**Qué significa:**

- `was: 2`: el perfilador está activado en nivel 2.
- `slowms: 100`: el umbral configurado es de 100 milisegundos.
- `sampleRate: 1`: la tasa de muestreo configurada es del 100 %.
- `ok: 1`: el comando se ejecutó correctamente.

El nivel 2 registra las operaciones admitidas por el perfilador, lo que permite revisar qué instrucciones se ejecutaron.

## 3. Operaciones realizadas

Utilicé el usuario `app_ventas` para ejecutar tres operaciones sobre la colección `clientes`.

### Consulta

```javascript
db.clientes.find(
  { ciudad: "Culiacán" },
  { nombre: 1, ciudad: 1 }
).toArray()
```

Esta consulta buscó los clientes de Culiacán.

### Actualización

```javascript
db.clientes.updateOne(
  { _id: 3 },
  { $set: { rfc: "GAMA780912XYZ" } }
)
```

El resultado mostró `modifiedCount: 1`, confirmando que se modificó el RFC de María García.

### Eliminación

```javascript
db.clientes.deleteOne({ _id: 2 })
```

El resultado mostró `deletedCount: 1`, confirmando que se eliminó el documento de Carlos Pérez.

## 4. Consulta del perfilador

Desde la sesión del administrador ejecuté:

```javascript
db.system.profile.find(
  { ns: "comercial.clientes" },
  {
    op: 1,
    ns: 1,
    command: 1,
    user: 1,
    client: 1,
    appName: 1,
    ts: 1,
    millis: 1,
    nreturned: 1,
    docsExamined: 1,
    nModified: 1,
    ndeleted: 1
  }
).sort({ ts: 1 }).toArray()
```

El resultado mostró tres operaciones: `query`, `update` y `remove`.

## 5. Interpretación de los registros

| # | Operación | Usuario | Cliente | Aplicación | Momento (UTC) | Qué hizo |
|---|---|---|---|---|---|---|
| 1 | query | app_ventas@comercial | 127.0.0.1 | app-ventas-web | 2026-11-16 17:39:39 | Consultó los clientes de Culiacán. |
| 2 | update | app_ventas@comercial | 127.0.0.1 | app-ventas-web | 2026-11-16 17:48:48 | Modificó el RFC del cliente con ID 3. |
| 3 | remove | app_ventas@comercial | 127.0.0.1 | app-ventas-web | 2026-11-16 17:55:24 | Eliminó el cliente con ID 2. |

### Registro 1 — Consulta

El perfilador mostró:

- `docsExamined: 5`
- `nreturned: 3`
- `millis: 2`

**Interpretación:**

MongoDB examinó cinco documentos y devolvió tres que coincidían con la ciudad de Culiacán. La operación tardó aproximadamente dos milisegundos.

### Registro 2 — Actualización

El perfilador mostró:

- `docsExamined: 1`
- `nModified: 1`
- `millis: 0`

**Interpretación:**

MongoDB examinó un documento y modificó el RFC del cliente con ID 3, estableciendo el valor `GAMA780912XYZ`.

El perfilador permitió identificar la operación, el usuario, la aplicación y el nuevo valor asignado.

### Registro 3 — Eliminación

El perfilador mostró:

- `docsExamined: 1`
- `ndeleted: 1`
- `millis: 2`

**Interpretación:**

MongoDB examinó un documento y eliminó el registro con ID 2.

El perfilador muestra cuál fue el documento seleccionado para eliminarse, pero no conserva todos sus datos anteriores.

## 6. Preguntas

### 1. ¿Puedes saber cuál era el RFC antes del cambio con la información de system.profile?

No. El perfilador muestra que se modificó el RFC del cliente con ID 3 y que se estableció el valor `GAMA780912XYZ`, pero no registra automáticamente el valor que tenía antes.

Por eso, aunque puedo identificar quién ejecutó la modificación y qué valor escribió, no puedo recuperar el RFC anterior únicamente con `system.profile`.

### 2. ¿Puedes saber qué datos tenía el documento eliminado?

No completamente. El perfilador muestra que se eliminó el documento con ID 2, pero no guarda automáticamente todos los campos que contenía.

Para recuperar esa información sería necesario contar con un respaldo, una copia anterior o algún mecanismo adicional de seguimiento de cambios.

### 3. A diferencia de log_statement = 'mod' en PostgreSQL, el nivel 2 sí registró la consulta. ¿Qué ventaja y qué riesgo tiene eso?

La ventaja es que permite conocer también las consultas realizadas, no solamente las modificaciones. Esto ayuda a investigar qué información se buscó, qué usuario ejecutó la operación y desde qué aplicación.

El riesgo es que el perfilador puede almacenar filtros de consultas que contengan datos personales o sensibles. Además, registrar muchas operaciones aumenta el volumen de información almacenada y puede afectar el rendimiento.

### 4. ¿Por qué el campo user incluye @comercial?

Porque MongoDB identifica al usuario junto con la base de datos donde fue creado.

En este caso, `app_ventas@comercial` indica que el usuario se llama `app_ventas` y pertenece a la base de datos `comercial`.

Esto permite distinguir usuarios que podrían tener el mismo nombre, pero estar definidos en diferentes bases de datos.

## 7. Análisis

A diferencia de la actividad anterior, ahora sí pude identificar las operaciones realizadas por el usuario `app_ventas`.

El perfilador registró las consultas, actualizaciones y eliminaciones, incluyendo la fecha, el usuario, la dirección del cliente y el nombre de la aplicación.

Sin embargo, también observé que esta información tiene limitaciones, porque no permite recuperar automáticamente los valores anteriores de los documentos modificados o eliminados.

Por lo tanto, el perfilador es útil para obtener trazabilidad de las operaciones, pero no sustituye un sistema de auditoría de seguridad.

## 8. Conclusión

En esta actividad aprendí a activar el perfilador y consultar los registros de las operaciones realizadas en MongoDB.

Comprobé que permite identificar quién ejecutó una operación, cuándo ocurrió y qué instrucción utilizó.

También comprendí que registrar una operación no significa conservar el estado anterior de los datos, por lo que el perfilador tiene limitaciones para reconstruir completamente un incidente.
