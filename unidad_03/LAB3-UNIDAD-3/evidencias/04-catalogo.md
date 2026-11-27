# Actividad 4 — Catálogo mínimo de datos

## Objetivo

Identificar los principales conjuntos de datos de PostgreSQL y MongoDB, su ubicación, sus responsables, su clasificación y la finalidad para la que se utilizan.

## 1. Inventario de PostgreSQL

Se realizó una consulta para identificar las tablas existentes en la base de datos comercial, su propietario técnico, cantidad estimada de registros, tamaño y descripción.

| Esquema | Tabla | Propietario técnico | Registros estimados | Tamaño |
|---|---|---|---|---|
| public | clientes | postgres | 7 | 24 kB |
| auditoria | cambios_clientes | postgres | 7 | 32 kB |

También se verificó la existencia de la vista `dba.bitacora`, cuyo propietario técnico es postgres y que contenía 65 líneas al momento de la consulta.

Posteriormente, durante la actividad 7, se creó la tabla `gobierno.solicitudes_cambio` y se verificó que contiene una solicitud registrada.

## 2. Inventario de MongoDB

Se realizó la consulta de las colecciones existentes en la base de datos comercial utilizando MongoDB versión 8.0.4.

| Base de datos | Colección | Cantidad de documentos |
|---|---|---|
| comercial | clientes | 4 |
| comercial | system.profile | 3 |

## 3. Catálogo de datos

| ID | Conjunto de datos | Motor | Ubicación | Propietario del dato | Custodio | Clasificación | Finalidad |
|---|---|---|---|---|---|---|---|
| CAT-01 | public.clientes | PostgreSQL 17 | 127.0.0.1:5432/comercial | Gerencia Comercial | DBA | Confidencial | Almacenar información personal y comercial de los clientes. |
| CAT-02 | auditoria.cambios_clientes | PostgreSQL 17 | 127.0.0.1:5432/comercial | Auditoría Interna | DBA | Confidencial | Registrar las modificaciones realizadas sobre los datos de clientes. |
| CAT-03 | gobierno.solicitudes_cambio | PostgreSQL 17 | 127.0.0.1:5432/comercial | Comité de cambios | DBA | Interna de acceso restringido | Registrar las solicitudes y autorizaciones de cambios en la base de datos. |
| CAT-04 | comercial.clientes | MongoDB 8.0.4 | 127.0.0.1:27017/comercial | Gerencia Comercial | DBA | Confidencial | Almacenar información de los clientes mediante documentos. |
| CAT-05 | comercial.system.profile | MongoDB 8.0.4 | 127.0.0.1:27017/comercial | Seguridad Informática | DBA | Confidencial | Registrar operaciones de la base de datos para su análisis y seguimiento. |
| CAT-06 | dba.bitacora | PostgreSQL 17 | 127.0.0.1:5432/comercial | Seguridad Informática | DBA | Confidencial | Facilitar la consulta de los eventos registrados en la bitácora de PostgreSQL. |

Los propietarios del dato y las clasificaciones corresponden a las responsabilidades propuestas para la organización del escenario del laboratorio.

## 4. Estado de los conjuntos de datos

| ID | Estado | Cantidad observada |
|---|---|---|
| CAT-01 | Existente y verificado | 7 registros |
| CAT-02 | Existente y verificado | 7 registros |
| CAT-03 | Creado y verificado en la actividad 7 | 1 registro |
| CAT-04 | Existente y verificado | 4 documentos |
| CAT-05 | Existente y verificado | 3 documentos |
| CAT-06 | Existente y verificado | 65 líneas de bitácora |

Las cantidades corresponden al momento en que se realizaron las consultas y pueden cambiar conforme se ejecuten nuevas operaciones.

## 5. Preguntas de reflexión

### 1. ¿Por qué CAT-02 y CAT-05 contienen datos personales aunque su propósito sea la auditoría?

Porque al registrar las operaciones realizadas en una base de datos también pueden almacenarse los valores anteriores y posteriores de los registros o los datos incluidos en las consultas. Por esta razón, las evidencias de auditoría también deben protegerse mediante controles de acceso.

### 2. ¿Qué pasa si CAT-01 y CAT-04 tienen propietarios distintos y el RFC de un cliente difiere entre ambos motores?

Se puede generar un problema de inconsistencia en la información y de responsabilidad, ya que no estaría claro quién debe decidir cuál es el RFC correcto. Se debe establecer un responsable del dato y determinar cuál es la fuente oficial de información antes de realizar una corrección.

### 3. ¿Qué información del catálogo cambia con más frecuencia y quién debe actualizarla?

La cantidad de registros, el tamaño de las tablas, la estructura de los datos y su ubicación pueden cambiar conforme se realizan nuevas operaciones. El DBA debe mantener actualizada la información técnica del catálogo, mientras que el propietario del dato debe aprobar los cambios relacionados con su finalidad, clasificación y responsabilidades.

## 6. Análisis

Mediante las consultas realizadas se identificaron seis conjuntos de datos distribuidos entre PostgreSQL y MongoDB. También se comprobó que las bitácoras y los registros de auditoría pueden contener información sensible, por lo que requieren medidas de protección.

Durante la actividad 7 se actualizó el catálogo para incorporar la tabla gobierno.solicitudes_cambio, la cual permite relacionar los cambios realizados con sus autorizaciones.

Se identificó como oportunidad de mejora la falta de una descripción en la tabla auditoria.cambios_clientes.

## 7. Conclusión

Esta actividad me permitió comprender la importancia de contar con un catálogo de datos actualizado, ya que facilita identificar qué información existe, dónde se encuentra, quién es responsable de ella y qué medidas de protección necesita.