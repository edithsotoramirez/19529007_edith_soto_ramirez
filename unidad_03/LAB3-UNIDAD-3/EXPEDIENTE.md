# Expediente de auditoría interna — Base comercial

## 1. Alcance

El presente expediente integra las actividades realizadas durante la Unidad III de Administración de Bases de Datos, relacionadas con las bitácoras, auditoría y gobierno de datos de Comercializadora Norte S.A. de C.V.

**Sistemas revisados:**

| Característica | PostgreSQL | MongoDB |
|---|---|---|
| Versión | 17 | 8.0.4 Community |
| Base de datos | comercial | comercial |
| Sistema operativo | Windows | Windows |
| Despliegue | Instalación local | Instalación local |
| Dirección | 127.0.0.1 | 127.0.0.1 |
| Puerto | 5432 | 27017 |
| Herramienta | psql | mongosh |

**Periodo revisado:** noviembre de 2026, considerando las evidencias disponibles de los laboratorios 01, 02 y 03.

**Responsable del expediente:** Edith Marcela Soto Ramírez.

**Objetivo:** demostrar mediante evidencias verificables qué operaciones se realizaron, quiénes participaron, qué controles existen y cuáles son los principales riesgos relacionados con la administración de los datos.

## 2. Configuración de auditoría (A3)

### 2.1 PostgreSQL

Se verificó la configuración vigente del servidor mediante la consulta de `pg_settings`.

| Parámetro | Valor observado |
|---|---|
| logging_collector | on |
| log_connections | on |
| log_disconnections | on |
| log_statement | mod |
| log_min_error_statement | error |
| log_line_prefix | %m [%p] user=%u db=%d app=%a client=%h |

Esta configuración permite registrar conexiones, desconexiones, errores y sentencias relacionadas con modificaciones de datos y estructuras.

También se verificó que el disparador `trg_auditoria_clientes` se encuentra habilitado sobre la tabla `clientes`, con el estado `O`.

El disparador registra operaciones INSERT, UPDATE y DELETE mediante la función `auditoria.registrar_cambio_cliente()`, conservando información sobre el usuario, fecha, aplicación, dirección IP y valores anteriores y posteriores.

**Evidencias:**

- `evidencias/E1-configuracion-registro.txt`
- `evidencias/E3-disparadores.txt`
- `evidencias/E4-muestra-auditoria.txt`
- `evidencias/E5-bitacora-postgresql.log`

### 2.2 MongoDB

Durante el LAB-02 se utilizó el perfilador de MongoDB para registrar operaciones de modificación sobre la colección `clientes`.

También se revisó la bitácora del servidor para identificar conexiones exitosas e intentos fallidos de autenticación.

Debido a que se utiliza MongoDB Community, no se dispone de la auditoría nativa de MongoDB Enterprise. El perfilador y las bitácoras se utilizaron como controles compensatorios, reconociendo que no ofrecen la misma cobertura.

**Evidencias:**

- `evidencias/E6-mongodb/system-profile.json`
- `evidencias/E6-mongodb/bitacora-mongod.log`
- `evidencias/E6-mongodb/09-comparacion.md`

## 3. Bitácora interpretada (A3, A5)

### Evento 1. Primera modificación del RFC de María García

| Elemento | Resultado |
|---|---|
| Fecha y hora | 09/11/2026 22:55:19.269928 |
| Usuario de sesión | app_ventas |
| Usuario efectivo | postgres |
| Dirección IP | 127.0.0.1 |
| Aplicación | psql |
| Operación | UPDATE |
| Registro afectado | Cliente 3 |
| Tipo de evento | Modificación de datos personales |
| Identificador de auditoría | 4 |

**Interpretación:**

El usuario `app_ventas` realizó una modificación del RFC del cliente identificado con el número 3, correspondiente a María García.

El cambio quedó registrado automáticamente en la tabla de auditoría. La diferencia entre el usuario de sesión y el usuario efectivo se debe a que la función utiliza `SECURITY DEFINER`.

Este evento demuestra que es posible identificar al usuario que inició la modificación y conservar los valores anteriores y posteriores, incluso cuando dicho usuario no tiene acceso directo a la tabla de auditoría.

**Evidencia:** `evidencias/E4-muestra-auditoria.txt`, evento 4; LAB-01, `11-Incidente-Auditado.md`.

### Evento 2. Segunda modificación del RFC

| Elemento | Resultado |
|---|---|
| Fecha y hora | 09/11/2026 22:58:32.260306 |
| Usuario de sesión | app_ventas |
| Usuario efectivo | postgres |
| Dirección IP | 127.0.0.1 |
| Aplicación | psql |
| Operación | UPDATE |
| Registro afectado | Cliente 3 |
| Tipo de evento | Modificación de datos personales |
| Identificador de auditoría | 5 |

**Interpretación:**

El mismo usuario realizó una segunda modificación del RFC. Mediante la comparación de `valores_antes` y `valores_despues` se confirmó que el campo RFC fue modificado nuevamente.

La existencia de ambos eventos permite reconstruir el historial de cambios y determinar cómo recuperar un valor anterior.

No se reproducen los valores completos del RFC en este expediente para evitar la exposición innecesaria de datos personales.

**Evidencia:** `evidencias/E4-muestra-auditoria.txt`, evento 5; LAB-01, `11-Incidente-Auditado.md` y `cronologia.md`.

### Evento 3. Cambio autorizado en la estructura de clientes

| Elemento | Resultado |
|---|---|
| Fecha y hora | 26/11/2026 23:08:49.208 CST |
| Usuario | postgres |
| Dirección IP | 127.0.0.1 |
| Aplicación | psql |
| Operación | ALTER TABLE |
| Objeto afectado | public.clientes |
| Tipo de evento | Cambio de estructura (DDL) |
| Folio | CAM-2026-014 |

**Interpretación:**

El administrador agregó la columna `canal_alta` a la tabla `clientes`.

La operación quedó registrada en la bitácora y se relacionó con una solicitud de cambio previamente registrada y aprobada dentro del escenario simulado del laboratorio.

Este evento demuestra cómo se puede relacionar una operación técnica con su autorización administrativa.

**Evidencia:** `evidencias/06-conciliacion.md` y `evidencias/E5-bitacora-postgresql.log`. Registro número 96 de la vista `dba.bitacora` al momento de la conciliación.

## 4. Elementos de gobierno (A1, A2)

### 4.1 Responsables de los datos

Se estableció una propuesta de responsabilidades para distinguir quién toma decisiones sobre los datos, quién los administra y quién puede utilizarlos.

| Conjunto de datos | Propietario propuesto | Custodio |
|---|---|---|
| PostgreSQL: clientes | Gerencia Comercial | DBA |
| PostgreSQL: cambios_clientes | Auditoría Interna | DBA |
| PostgreSQL: bitácora | Seguridad Informática | DBA |
| MongoDB: clientes | Gerencia Comercial | DBA |
| MongoDB: system.profile | Seguridad Informática | DBA |
| PostgreSQL: solicitudes_cambio | Comité de Cambios | DBA |

El DBA es responsable de administrar y proteger la información, pero no debe decidir por su cuenta cuál es el valor correcto de un dato personal.

**Evidencia:** `evidencias/02-responsables.md`.

### 4.2 Catálogo de datos

Se elaboró un catálogo de seis conjuntos de datos pertenecientes a PostgreSQL y MongoDB.

| ID | Conjunto de datos | Clasificación propuesta |
|---|---|---|
| CAT-01 | public.clientes | Confidencial |
| CAT-02 | auditoria.cambios_clientes | Confidencial |
| CAT-03 | gobierno.solicitudes_cambio | Interna/restringida |
| CAT-04 | MongoDB comercial.clientes | Confidencial |
| CAT-05 | MongoDB comercial.system.profile | Confidencial |
| CAT-06 | dba.bitacora | Confidencial |

El catálogo permite conocer qué información existe, dónde se encuentra y quién debería ser responsable de ella.

**Evidencia:** `evidencias/04-catalogo.md`.

### 4.3 Diccionario de datos

Se documentó la estructura de la tabla `clientes` mediante comentarios SQL y un diccionario que describe los tipos de datos, restricciones, significado, clasificación y finalidad de cada columna.

| Columna | Tipo de dato | Finalidad |
|---|---|---|
| id | BIGINT | Identificar al cliente |
| nombre | VARCHAR(100) | Identificación personal |
| correo | VARCHAR(150) | Contacto |
| telefono | VARCHAR(20) | Contacto |
| rfc | VARCHAR(13) | Identificación fiscal |
| edad | INTEGER | Información demográfica |
| ciudad | VARCHAR(100) | Ubicación general |
| codigo_postal | VARCHAR(10) | Ubicación postal |
| fecha_alta | DATE | Fecha de registro |
| segmento | VARCHAR(30) | Clasificación comercial |
| canal_alta | VARCHAR(20) | Identificar el canal de registro |

La columna `canal_alta` fue incorporada posteriormente mediante el cambio CAM-2026-014.

**Evidencias:**

- `evidencias/03-diccionario.md`
- `evidencias/diccionario-clientes.csv`
- `sql/02-comentarios-diccionario.sql`
- `sql/04-registro-cambios.sql`

## 5. Conservación (A3)

Se propusieron periodos de conservación de acuerdo con la importancia de los registros y su utilidad para investigaciones y auditorías.

| Tipo de registro | Periodo propuesto |
|---|---|
| Accesos de PostgreSQL | 6 meses |
| Cambios de estructura y privilegios | 12 meses |
| Modificaciones de datos en bitácora | 6 meses |
| Tabla de auditoría de clientes | 12 meses |
| Bitácora de MongoDB | 6 meses |
| Perfilador de MongoDB | 3 meses |
| Instantáneas de privilegios de MongoDB | 12 meses |

Estos periodos son propuestas del laboratorio y no representan obligaciones legales confirmadas. Deberán ser revisados por los responsables de los datos y el área jurídica.

Para proteger la integridad de las evidencias exportadas se utilizó el algoritmo SHA-256.

Se verificaron diez archivos de bitácora de PostgreSQL y dos archivos de MongoDB, obteniendo coincidencia en los doce hashes comprobados.

Los hashes de PostgreSQL corresponden a las copias exportadas y depuradas de credenciales, no a los archivos originales del servidor.

**Evidencias:**

- `evidencias/05-conservacion.md`
- `evidencias/E5-bitacora-postgresql.sha256`
- `evidencias/E5-bitacoras-anteriores/`
- `evidencias/E6-mongodb/hashes.sha256`

## 6. Políticas prácticas de datos (A4)

Se elaboraron seis políticas para establecer reglas verificables relacionadas con la administración y protección de la información.

| ID | Política | Regla principal | Evidencia o estado |
|---|---|---|---|
| POL-01 | Acceso | Autorizar accesos según las funciones y revisar privilegios mensualmente. | E2. Privilegios vigentes. |
| POL-02 | Respaldo | Realizar respaldos diarios y comprobar su utilidad. | Política documentada; implementación pendiente. |
| POL-03 | Retención | Conservar los registros durante periodos definidos y autorizados. | Criterio de conservación y hashes. |
| POL-04 | Restauración | Autorizar y verificar las restauraciones antes de aplicarlas en producción. | Política documentada; implementación pendiente. |
| POL-05 | Datos sensibles | Limitar el acceso y aplicar medidas de protección según la finalidad. | E2, E3 y E4. |
| POL-06 | Cambios en producción | Registrar, aprobar y conciliar los cambios realizados. | Solicitud CAM-2026-014 y bitácora. |

Las políticas de respaldo y restauración establecen criterios administrativos. Sus procedimientos técnicos se definirán en la Unidad V.

Las evidencias disponibles demuestran controles específicos, pero no el cumplimiento completo y permanente de todas las políticas.

**Documentos:**

- `politicas/POL-01-acceso.md`
- `politicas/POL-02-respaldo.md`
- `politicas/POL-03-retencion.md`
- `politicas/POL-04-restauracion.md`
- `politicas/POL-05-datos-sensibles.md`
- `politicas/POL-06-cambios-produccion.md`

## 7. Conciliación de cambios (A5)

Se creó el esquema `gobierno` y la tabla `gobierno.solicitudes_cambio` para registrar las solicitudes relacionadas con modificaciones en la base de datos.

### Solicitud registrada

| Campo | Resultado |
|---|---|
| Folio | CAM-2026-014 |
| Descripción | Agregar columna canal_alta a clientes |
| Solicitado por | Gerencia Comercial |
| Aprobado por | Comité de cambios |
| Ambiente | produccion |
| Fecha de aprobación | 25/11/2026 23:08:36 |
| Inicio de ventana | 26/11/2026 23:03:36 |
| Fin de ventana | 27/11/2026 00:08:36 |
| Ejecución | 26/11/2026 23:08:49 |
| Dentro de ventana | Sí |

La solicitud y su aprobación forman parte del escenario simulado de la práctica.

Se compararon las operaciones encontradas en la bitácora con el registro de solicitudes.

| Operación | Resultado de conciliación |
|---|---|
| ALTER USER postgres | Sin folio localizado |
| CREATE SCHEMA gobierno | Sin folio localizado |
| REVOKE sobre esquema gobierno | Sin folio localizado |
| CREATE TABLE gobierno.solicitudes_cambio | Sin folio localizado |
| ALTER TABLE clientes ADD COLUMN canal_alta | Coincide con CAM-2026-014 |
| REVOKE histórico sobre esquema auditoria | Sin folio localizado |
| REVOKE histórico sobre función de auditoría | Sin folio localizado |

Las operaciones sin folio representan diferencias documentales que deben revisarse. La ausencia de una solicitud registrada no demuestra por sí sola que una operación haya sido maliciosa o que careciera de autorización por otros medios.

También se verificó que el disparador de auditoría continúa habilitado.

**Evidencias:**

- `sql/04-registro-cambios.sql`
- `evidencias/06-conciliacion.md`
- `evidencias/E5-bitacora-postgresql.log`
- `evidencias/E5-bitacoras-anteriores/`
- `evidencias/E3-disparadores.txt`

## 8. Hallazgos

| ID | Hallazgo | Fuente | Severidad | Impacto | Recomendación | Decisión requerida de |
|---|---|---|---|---|---|---|
| H01 | RFC incompleto del cliente 7 | 01-calidad.md | Alta | Información fiscal incorrecta | Validar el dato y establecer restricciones | Gerencia Comercial |
| H02 | RFC faltante del cliente 8 | 01-calidad.md | Media | Información incompleta | Solicitar el dato cuando corresponda a la finalidad | Gerencia Comercial |
| H03 | Correo con formato incorrecto | 01-calidad.md | Media | Problemas de comunicación | Validar el formato del correo | Gerencia Comercial |
| H04 | Edad negativa | 01-calidad.md | Media | Información demográfica incorrecta | Incorporar una restricción CHECK aprobada | Gerencia Comercial |
| H05 | Teléfono incompleto | 01-calidad.md | Media | Dificultad para contactar al cliente | Validar el formato del teléfono | Gerencia Comercial |
| H06 | Cambios sin folio localizado | 06-conciliacion.md | Alta | No se puede demostrar su autorización mediante el registro | Investigar y documentar las autorizaciones | Comité de Cambios |
| H07 | Información de credenciales registrada en bitácora | 06-conciliacion.md | Alta | Exposición de información de autenticación | Restringir acceso, revisar credenciales y depurar exportaciones | Seguridad Informática |
| H08 | MongoDB Community sin auditoría nativa | E6-mongodb/09-comparacion.md | Alta | Cobertura limitada de eventos | Fortalecer controles compensatorios | Seguridad Informática |
| H09 | Lecturas no cubiertas completamente por los mecanismos utilizados | E1 y E3 | Alta | Dificultad para detectar consultas indebidas | Evaluar mecanismos adicionales de auditoría | Seguridad Informática |
| H10 | Posibilidad de desactivar la auditoría mediante privilegios administrativos | E3 y diseño del LAB-01 | Alta | Pérdida de trazabilidad | Supervisar cambios en disparadores y separar responsabilidades | Auditoría Interna |
| H11 | Respaldos y restauraciones sin pruebas técnicas en este laboratorio | POL-02 y POL-04 | Alta | Riesgo de no recuperar información | Implementar y probar procedimientos en la Unidad V | Gerencia y DBA |

La consulta de posibles correos duplicados no devolvió registros, por lo que no se confirmó un hallazgo de duplicidad.

Los problemas de calidad identificados se conservaron sin corregir, debido a que forman parte de las evidencias del laboratorio.

## 9. Limitaciones conocidas y riesgos aceptados (A6)

| Limitación | Estado | Responsable que debería aceptar el riesgo |
|---|---|---|
| MongoDB Community no cuenta con auditoría nativa de Enterprise | Limitación identificada; se utilizaron controles compensatorios | Seguridad Informática |
| El disparador no registra operaciones SELECT | Limitación del mecanismo implementado | Seguridad Informática |
| Un administrador puede modificar o desactivar mecanismos de auditoría | Riesgo técnico identificado; no se comprobó una desactivación durante el LAB-03 | Auditoría Interna |
| La configuración actual no demuestra su vigencia durante todo noviembre | Verificación histórica incompleta | Auditoría Interna |
| Las bitácoras pueden contener información confidencial | Riesgo observado; se depuraron referencias a credenciales en las exportaciones de PostgreSQL | Seguridad Informática |
| No se realizaron pruebas técnicas de respaldo y restauración | Documentado, pendiente de la Unidad V | Gerencia |
| No todos los cambios tienen una solicitud asociada | Diferencia identificada durante la conciliación | Comité de Cambios |
| La conservación de registros de auditoría puede entrar en conflicto con la eliminación de datos personales | Riesgo documentado | Área jurídica y propietario de los datos |

Los responsables indicados son una propuesta para el escenario del laboratorio. No se cuenta con una aceptación formal de los riesgos por parte de una organización real.

Se comprobó el funcionamiento del disparador de PostgreSQL, el perfilador de MongoDB, la configuración vigente y la integridad de las evidencias exportadas.

La auditoría nativa de MongoDB Enterprise, la cobertura adicional mediante pgAudit y los procedimientos técnicos de respaldo y restauración no se presentan como mecanismos comprobados en este expediente.

## 10. Índice de evidencias

### Documentación de actividades

| Archivo | Contenido |
|---|---|
| evidencias/01-calidad.md | Hallazgos de calidad |
| evidencias/02-responsables.md | Matriz de responsabilidades |
| evidencias/03-diccionario.md | Diccionario de datos |
| evidencias/04-catalogo.md | Catálogo de conjuntos de datos |
| evidencias/05-conservacion.md | Criterios de conservación |
| evidencias/06-conciliacion.md | Conciliación de cambios |
| evidencias/diccionario-clientes.csv | Estructura exportada de clientes |

### Scripts SQL

| Archivo | Contenido |
|---|---|
| sql/01-verificaciones-calidad.sql | Consultas de calidad |
| sql/02-comentarios-diccionario.sql | Documentación mediante COMMENT |
| sql/03-inventario-tablas.sql | Inventario técnico |
| sql/04-registro-cambios.sql | Registro y conciliación de cambios |

### Evidencias técnicas

| ID | Archivo | Contenido |
|---|---|---|
| E1 | E1-configuracion-registro.txt | Configuración vigente |
| E2 | E2-privilegios.txt | Permisos de usuarios |
| E3 | E3-disparadores.txt | Estado del disparador |
| E4 | E4-muestra-auditoria.txt | Metadatos de eventos auditados |
| E5 | E5-bitacora-postgresql.log | Bitácora exportada |
| E5 | E5-bitacora-postgresql.sha256 | Hash de integridad |
| E5 | E5-bitacoras-anteriores/ | Nueve bitácoras históricas y sus hashes |
| E6 | E6-mongodb/system-profile.json | Registros del perfilador |
| E6 | E6-mongodb/bitacora-mongod.log | Bitácora de MongoDB |
| E6 | E6-mongodb/hashes.sha256 | Hashes históricos del LAB-02 |
| E6 | E6-mongodb/09-comparacion.md | Comparación de mecanismos de auditoría |

### Verificación de integridad SHA-256

**Bitácora principal de PostgreSQL:**

`ba39664ba46efdad8d918a147c72f25121a5faa08cda7d85b3b26633114d2fa2`

**system-profile.json:**

`f476d1709dca545f2c3fc868a9581f875432714cd46f2849b4168968b0121ce7`

**bitacora-mongod.log:**

`bcc7e09969d10a60cddc2ff78938568a78746ee59186715ff7eb6f16ad65d1d9`

Las nueve bitácoras históricas de PostgreSQL cuentan con sus respectivos archivos SHA-256 individuales.

| Archivo | Resultado |
|---|---|
| E5-bitacora-postgresql.log | Integridad verificada |
| postgresql-2026-11-01_000000.log | Integridad verificada |
| postgresql-2026-11-08.log | Integridad verificada |
| postgresql-2026-11-09.log | Integridad verificada |
| postgresql-2026-11-10_000000.log | Integridad verificada |
| postgresql-2026-11-11_000000.log | Integridad verificada |
| postgresql-2026-11-25_003931.log | Integridad verificada |
| postgresql-2026-11-25_004225.log | Integridad verificada |
| postgresql-2026-11-25_004308.log | Integridad verificada |
| postgresql-2026-11-25_222733.log | Integridad verificada |
| system-profile.json | Integridad verificada |
| bitacora-mongod.log | Integridad verificada |

**Resultado:** doce archivos verificados correctamente, sin diferencias respecto a sus hashes de referencia.

El manifiesto histórico de MongoDB contiene dos referencias adicionales a archivos del LAB-02 que no se incorporaron a este expediente y que no se verificaron nuevamente.

---

## Anexo A. Preguntas de la actividad 8

### 1. Compara E2 con la matriz de roles de la Unidad II. ¿Coinciden? Si no, ¿es un hallazgo?

Los resultados muestran que `app_ventas` tiene permisos SELECT y UPDATE, mientras que `soporte_ana` únicamente tiene SELECT.

Estos permisos coinciden con el resultado esperado de la práctica. Sin embargo, queda pendiente confirmar su coincidencia con la matriz original de la Unidad II. Si se encontraran permisos adicionales no autorizados, representarían un hallazgo de seguridad.

### 2. ¿Por qué E4 muestra solo metadatos y no valores_antes ni valores_despues?

Porque es posible demostrar quién realizó una operación, cuándo ocurrió y qué registro fue afectado sin necesidad de exponer los datos personales completos. Esto permite aplicar el principio de minimización.

### 3. ¿Qué evidencia demostraría que E1 estuvo vigente durante todo el periodo revisado y no solo hoy?

Las bitácoras históricas, los registros de cambios de configuración y las evidencias anteriores permitirían comprobar si los parámetros se mantuvieron activos durante el periodo revisado.

---

## Anexo B. Preguntas de reflexión

### 1. ¿Por qué el gobierno de datos no es “burocracia” en el contexto del problema inicial de la unidad?

Porque permite establecer responsabilidades, reglas y controles para administrar correctamente la información. Sin estos elementos sería difícil determinar quién debe responder por un cambio incorrecto o quién puede autorizar una modificación.

### 2. ¿Qué diferencia hay entre el propietario técnico de una tabla en PostgreSQL y el propietario del dato?

El propietario técnico tiene privilegios sobre el objeto dentro del motor de base de datos. El propietario del dato es quien toma las decisiones relacionadas con su finalidad, acceso, corrección y conservación.

### 3. ¿Por qué una política sin evidencia no supera una auditoría?

Porque no basta con establecer una regla por escrito. Se necesitan registros que demuestren que realmente se está cumpliendo, como bitácoras, solicitudes aprobadas o verificaciones de permisos.

### 4. ¿Qué parte del expediente sería la más difícil de mantener actualizada? ¿Cómo lo resolverías?

Considero que la conciliación de cambios sería una de las partes más difíciles, debido a que constantemente pueden realizarse modificaciones en la base de datos. Lo resolvería mediante revisiones periódicas y automatizando la comparación entre las bitácoras y las solicitudes autorizadas.

### 5. ¿Qué hallazgo de tu expediente tiene mayor impacto y por qué?

Considero que la posibilidad de perder la trazabilidad de las operaciones tiene un impacto importante, porque si un administrador desactiva la auditoría o modifica sus registros, sería más difícil investigar un incidente y determinar responsabilidades.

### 6. ¿Por qué documentar una limitación es preferible a ocultarla ante una auditoría?

Porque permite conocer los riesgos reales de los sistemas y establecer acciones para reducirlos. Ocultar una limitación puede generar una falsa sensación de seguridad y ocasionar problemas mayores en el futuro.

## Conclusión general

Durante esta unidad aprendí que administrar una base de datos no consiste únicamente en almacenar y proteger información, sino también en contar con mecanismos que permitan demostrar qué ocurrió y quién realizó cada operación.

Mediante las prácticas de PostgreSQL y MongoDB pude comprender la importancia de las bitácoras, los mecanismos de auditoría, la conservación de evidencias y la verificación de su integridad.

También comprendí que el gobierno de datos permite complementar los controles técnicos mediante responsabilidades, políticas y autorizaciones. Finalmente, reconocí que ningún mecanismo garantiza una seguridad completa, por lo que es importante documentar sus limitaciones y proponer acciones de mejora.