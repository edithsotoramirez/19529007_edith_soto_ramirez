
# Informe — LAB-02: Trazabilidad en MongoDB Community

## Introducción

En este laboratorio se analizaron los mecanismos que ofrece MongoDB Community para obtener información sobre las operaciones realizadas en una base de datos. Se trabajó con el perfilador y la bitácora de mongod para identificar qué eventos pueden registrarse, cuáles son sus limitaciones y qué controles adicionales pueden implementarse para mejorar la trazabilidad.

## 1. Despliegue, edición y limitación

Para realizar esta práctica utilicé MongoDB Community 8.0.4, instalado directamente en Windows como un servicio, y Mongosh 2.14.2 para ejecutar los comandos.

Se trabajó con la base de datos comercial y la colección clientes, utilizando las cuentas admin y app_ventas.

Mediante el comando `db.adminCommand({ buildInfo: 1 }).modules` obtuve un arreglo vacío, lo que, junto con la instalación utilizada, permitió identificar que estaba trabajando con la edición Community.

Esta edición no cuenta con auditoría nativa de seguridad. Aunque dispone del perfilador y la bitácora del servidor, estos mecanismos no permiten registrar todos los eventos necesarios para una auditoría completa.

## 2. Perfilador

Inicialmente, el perfilador estaba desactivado en nivel 0. Se realizó una modificación del RFC de María García y posteriormente se buscó evidencia de la operación, pero no se encontraron registros en system.profile.

Después activé el nivel 2 y ejecuté tres operaciones con la cuenta app_ventas:

- Una consulta de clientes de Culiacán.
- Una modificación del RFC de María García.
- Una eliminación del cliente con identificador 2.

Las tres operaciones quedaron registradas en system.profile, lo que permitió identificar el tipo de operación, la cuenta utilizada, la dirección del cliente, la aplicación y el momento de ejecución.

Sin embargo, el perfilador no registró automáticamente el valor anterior del RFC ni el contenido completo del documento eliminado.

Posteriormente configuré el nivel 1 con un filtro para registrar únicamente operaciones insert, update y remove. Esto permitió reducir el volumen de información, aunque se perdió la evidencia de las consultas.

El nivel 2 puede generar un mayor consumo de almacenamiento y recursos, además de registrar información personal incluida en las operaciones.

## 3. Bitácora de mongod

La bitácora del servidor se encuentra en la siguiente ruta:

`C:\Program Files\MongoDB\Server\8.0\log\mongod.log`

Esta ubicación se identificó mediante el comando `db.serverCmdLineOpts().parsed`.

Durante la práctica realicé intentos de autenticación con una contraseña incorrecta y con un usuario inexistente. La bitácora permitió identificar los siguientes resultados:

- Código 0: autenticación exitosa.
- Código 18: autenticación fallida por credenciales incorrectas.
- Código 11: usuario inexistente.

También se identificaron los cambios realizados en la configuración del perfilador. Mediante el campo `ctx`, específicamente el contexto conn24, fue posible relacionar estos cambios con la autenticación de la cuenta admin.

Esta correlación permitió identificar la cuenta responsable del cambio de configuración, siempre que los eventos correspondieran a la misma ejecución del servidor.

## 4. Privilegios

Una de las principales limitaciones identificadas fue la falta de evidencia directa sobre los cambios de privilegios.

Se otorgó temporalmente el rol dbAdmin a la cuenta app_ventas. A pesar de tener el perfilador en nivel 2, no se encontraron registros del comando grantRolesToUser en system.profile ni coincidencias de grantRoles en la bitácora consultada.

Como control compensatorio, guardé dos instantáneas de privilegios en la colección auditoria.instantaneas_privilegios.

La primera mostraba que app_ventas tenía únicamente el rol readWrite, mientras que la segunda mostraba los roles readWrite y dbAdmin.

Al comparar ambas instantáneas fue posible detectar el cambio, pero no identificar mediante ellas quién otorgó el privilegio ni el momento exacto en que ocurrió.

Finalmente, se revocó el rol adicional y se restableció el filtro del perfilador.

## 5. Conservación

Después de reiniciar el servicio de MongoDB, comprobé que el perfilador regresó al nivel 0. Sin embargo, los tres documentos que estaban almacenados en system.profile permanecieron disponibles.

También se comprobó que la bitácora consultada mediante getLog corresponde a eventos recientes del servidor, por lo que no debe utilizarse como único mecanismo de conservación.

Para conservar las evidencias se generaron los siguientes archivos:

- system-profile.json
- system-profile-conservacion.json
- bitacora-mongod.log
- mongod-original.log
- hashes.sha256

Se utilizaron hashes SHA-256 para comprobar la integridad de los archivos de conservación. La verificación realizada confirmó que los hashes calculados coincidían con los registrados.

Esta actividad permitió comprender que las evidencias deben exportarse y protegerse antes de que puedan perderse por reinicios, sobrescritura o eliminación de registros.

## 6. Comparación

Al comparar PostgreSQL, MongoDB Community y MongoDB Enterprise/Atlas, identifiqué diferencias importantes en los mecanismos utilizados para registrar eventos.

| Característica | PostgreSQL | MongoDB Community | MongoDB Enterprise/Atlas |
|---|---|---|---|
| Accesos exitosos y fallidos | Mediante bitácoras configuradas | Mediante la bitácora de mongod | Auditoría nativa |
| Cambios de privilegios | Mediante registro de sentencias DDL | Detección parcial mediante instantáneas | Auditoría nativa |
| Modificación de datos | Bitácoras y triggers | Perfilador | Auditoría configurada |
| Valores anteriores | Mediante triggers de auditoría | No se registran automáticamente | No están garantizados por la auditoría nativa |
| Lecturas de datos | Registro según configuración | Perfilador según configuración | Según configuración de auditoría |

En PostgreSQL fue posible implementar triggers para conservar los valores anteriores y posteriores de los datos modificados.

En MongoDB Community se obtuvo información de las operaciones mediante el perfilador, pero se identificaron limitaciones importantes respecto a los cambios de privilegios y la recuperación de valores anteriores.

Las capacidades de auditoría de MongoDB Enterprise y Atlas se revisaron mediante documentación oficial, pero no fueron practicadas durante este laboratorio.

## 7. Recomendación

Para una organización que necesite auditar los cambios de privilegios en MongoDB, recomendaría evaluar MongoDB Enterprise o Atlas, ya que estas opciones disponen de auditoría nativa.

Antes de tomar una decisión, la organización debería considerar los costos, los requisitos de seguridad, el almacenamiento de las evidencias y la configuración necesaria para registrar los eventos que le interesan.

Lo que pude comprobar durante la práctica es que MongoDB Community no ofrece evidencia directa de los cambios de privilegios analizados, incluso con el perfilador activado.

Las instantáneas pueden utilizarse como un control complementario, pero no deben considerarse un sustituto de la auditoría nativa.

# Preguntas de reflexión

## 1. ¿Por qué el perfilador no debe presentarse como un mecanismo de auditoría de seguridad?

Porque su función principal es registrar información sobre las operaciones para analizar el rendimiento de la base de datos. Aunque proporciona información útil, no registra todos los eventos de seguridad, como los cambios de privilegios observados en esta práctica.

## 2. ¿Por qué el perfilador sí aporta trazabilidad aunque no sea auditoría?

Porque permite identificar qué operaciones se realizaron, qué cuenta las ejecutó, desde qué cliente y en qué momento. Esta información ayuda a reconstruir determinados eventos dentro de la base de datos.

## 3. ¿Qué riesgo introduce el nivel 2 al registrar filtros de consultas que pueden contener datos personales?

Existe el riesgo de almacenar información personal, como RFC, nombres o números telefónicos, dentro de los registros del perfilador. Si una persona no autorizada obtiene acceso a estos registros, podría consultar información que debería estar protegida.

## 4. ¿Qué diferencia hay entre detectar un cambio y atribuirlo a alguien?

Detectar un cambio significa comprobar que existió una modificación. Atribuirlo significa contar con evidencia suficiente para identificar quién realizó esa modificación.

Durante el laboratorio, las instantáneas permitieron detectar un cambio de privilegios, pero no identificar quién lo realizó.

## 5. ¿Por qué reconocer una limitación técnica es parte del trabajo profesional del DBA?

Porque el DBA debe conocer las capacidades reales de las herramientas que administra. Reconocer sus limitaciones permite evitar conclusiones incorrectas, comunicar los riesgos a la organización y proponer soluciones adecuadas para proteger la información.

# Conclusión

Durante este laboratorio aprendí que la trazabilidad y la auditoría no son lo mismo. MongoDB Community cuenta con herramientas que permiten identificar diferentes operaciones y eventos, pero estas no son suficientes para una auditoría completa de seguridad.

También comprendí la importancia de conservar las evidencias, verificar su integridad y utilizar controles adicionales para detectar cambios que no quedan registrados directamente. Como futura administradora de bases de datos, considero importante conocer estas limitaciones para tomar decisiones adecuadas y no afirmar algo que no pueda demostrar mediante evidencias.

# Referencias

- MongoDB. (s. f.). Auditing. https://www.mongodb.com/docs/manual/core/auditing/
- MongoDB. (s. f.). Database Profiler. https://www.mongodb.com/docs/manual/core/database-profiler/
- MongoDB. (s. f.). Configure the Database Profiler. https://www.mongodb.com/docs/manual/tutorial/manage-the-database-profiler/
