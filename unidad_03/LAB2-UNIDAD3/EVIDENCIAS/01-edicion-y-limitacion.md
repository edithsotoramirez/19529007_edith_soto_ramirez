
# Evidencia 01 — Edición de MongoDB y limitación de la auditoría

## 1. Cómo preparé el servidor

Para realizar esta práctica instalé MongoDB Community Server directamente en Windows, junto con MongoDB Shell (mongosh), que permite ejecutar comandos y administrar las bases de datos.

Primero comprobé que el servicio de MongoDB estuviera funcionando. Después me conecté al servidor local mediante mongosh.

Creé dos usuarios:

- **admin:** usuario administrador con el rol `root`.
- **app_ventas:** usuario de la aplicación con el rol `readWrite` sobre la base de datos `comercial`.

También inserté cinco registros en la colección `clientes`, que se utilizarán durante las siguientes actividades.

Para proteger el acceso al servidor, modifiqué el archivo de configuración `mongod.cfg` y habilité la autenticación:

```yaml
security:
  authorization: enabled
```

Después reinicié el servicio de MongoDB para aplicar el cambio.

Para conectarme como administradora utilicé:

```cmd
mongosh "mongodb://127.0.0.1:27017/comercial?authSource=admin" -u admin -p
```

La contraseña se introduce de manera interactiva para evitar escribirla directamente en el comando.

## 2. Versión del servidor

Ejecuté:

```javascript
db.version()
```

Resultado:

```text
8.0.4
```

**Qué significa:**

El servidor tiene instalada la versión 8.0.4 de MongoDB. Aunque el documento de la práctica muestra ejemplos de MongoDB 7, en mi equipo estoy utilizando la versión 8.0.4.

Este comando permite conocer la versión del servidor, pero por sí solo no identifica si se trata de Community o Enterprise.

## 3. Edición de MongoDB

Ejecuté:

```javascript
db.adminCommand({ buildInfo: 1 }).modules
```

Resultado:

```javascript
[]
```

**Qué significa:**

El resultado fue un arreglo vacío. Esto indica que el servidor no tiene cargados módulos de Enterprise.

Por lo tanto, estoy utilizando MongoDB Community Edition, que no incluye el sistema de auditoría nativa disponible en las ediciones compatibles.

Esta diferencia es importante porque Community permite consultar registros y utilizar el perfilador de operaciones, pero estas herramientas no ofrecen las mismas funciones que la auditoría nativa.

## 4. Configuración con la que inició MongoDB

Ejecuté:

```javascript
db.serverCmdLineOpts().parsed
```

En la configuración se identificaron los siguientes elementos:

| Configuración | Valor | Significado |
|---|---|---|
| `net.port` | `27017` | Puerto utilizado por MongoDB. |
| `net.bindIp` | `127.0.0.1` | El servidor acepta conexiones locales. |
| `security.authorization` | `enabled` | La autenticación y el control de acceso están habilitados. |
| `systemLog.destination` | `file` | La bitácora se almacena en un archivo. |
| `systemLog.logAppend` | `true` | Los nuevos registros se agregan al archivo existente. |
| `operationProfiling` | Sin configuración explícita en el archivo inicial | No se configuró el perfilador al preparar el servidor. |
| `auditLog` | No configurado | No se habilitó auditoría nativa. |

**Qué significa:**

La configuración muestra que MongoDB utiliza el puerto 27017 y está limitado a conexiones locales.

También confirma que el control de acceso está habilitado, por lo que los usuarios deben autenticarse y sus permisos dependen de los roles asignados.

No se configuró auditoría nativa, lo cual coincide con las limitaciones de MongoDB Community.

## 5. Ubicación de la bitácora

Al revisar el archivo `mongod.cfg`, identifiqué la siguiente configuración:

```yaml
systemLog:
  destination: file
  logAppend: true
  path: C:\Program Files\MongoDB\Server\8.0\log\mongod.log
```

**Qué significa:**

MongoDB guarda los eventos del servidor en el archivo `mongod.log`, ubicado en la carpeta de instalación.

A diferencia de una instalación en Docker que utiliza la salida estándar, mi instalación de Windows está configurada para guardar los registros directamente en un archivo.

La bitácora puede contener información sobre conexiones, autenticaciones, errores y otros eventos del funcionamiento del servidor.

Sin embargo, esto no significa que registre automáticamente todas las operaciones realizadas sobre los documentos.

## 6. Preguntas

### 1. ¿Qué edición de MongoDB estoy usando? ¿Qué evidencia lo demuestra?

Estoy utilizando MongoDB 8.0.4 Community Edition.

Lo comprobé mediante el comando `db.version()`, que mostró la versión 8.0.4, y con `db.adminCommand({ buildInfo: 1 }).modules`, que devolvió un arreglo vacío `[]`.

Esto indica que no tengo cargados módulos de Enterprise. Además, en la configuración del servidor no aparece habilitada la auditoría nativa.

### 2. ¿A dónde escribe mi servidor su bitácora? ¿Cómo lo sé?

Mi servidor guarda la bitácora en el archivo:

`C:\Program Files\MongoDB\Server\8.0\log\mongod.log`

Lo comprobé al revisar el archivo `mongod.cfg`, donde aparece `systemLog.destination: file` junto con la ruta de almacenamiento.

Esto significa que los eventos del servidor se conservan en un archivo de registro, en lugar de depender únicamente de la salida de la consola.

### 3. Según REF-U3-04, ¿qué cuatro categorías de eventos registraría la auditoría nativa?

La auditoría nativa puede registrar cuatro categorías principales:

1. **Cambios de esquema (DDL):** operaciones relacionadas con la creación, modificación o eliminación de estructuras.
2. **Eventos de conjuntos de réplicas y clústeres fragmentados:** actividades relacionadas con la configuración y administración de estas arquitecturas.
3. **Autenticación y autorización:** intentos de acceso y comprobaciones de permisos.
4. **Operaciones CRUD:** consultas, inserciones, actualizaciones y eliminaciones de documentos.

Para registrar las operaciones CRUD mediante auditoría de autorización exitosa, se requiere configurar `auditAuthorizationSuccess: true` en una edición compatible.

Estas funciones de auditoría nativa no están disponibles en MongoDB Community Edition.

### 4. ¿Qué tendría que evaluar una organización antes de licenciar Enterprise o migrar a Atlas solo para obtener auditoría?

Antes de tomar esa decisión, la organización tendría que analizar varios aspectos:

- **Necesidad:** determinar si requiere auditoría nativa por motivos de seguridad, cumplimiento o políticas internas.
- **Costo:** comparar el precio de la licencia o del servicio con los beneficios que obtendría.
- **Rendimiento:** considerar que registrar una gran cantidad de eventos puede consumir recursos.
- **Almacenamiento:** definir cuánto tiempo se conservarán las bitácoras y cuánto espacio necesitarán.
- **Administración:** establecer quién tendrá acceso a los registros y quién será responsable de revisarlos.
- **Migración:** evaluar el trabajo necesario para cambiar de edición o plataforma.
- **Alternativas:** analizar si las herramientas disponibles en Community pueden cubrir parcialmente sus necesidades.

Considero que no todas las organizaciones necesitan contratar una edición más avanzada únicamente para obtener auditoría. Primero deben identificar sus riesgos y determinar qué nivel de trazabilidad necesitan.

## 7. Análisis

Durante esta actividad pude comprobar que MongoDB Community tiene herramientas que permiten observar parte del funcionamiento del servidor, pero no incluye la auditoría nativa de seguridad.

También identifiqué que tener la autenticación habilitada no significa que todas las acciones de los usuarios queden registradas.

La bitácora del servidor y el perfilador pueden ayudar a investigar determinados eventos, pero tienen limitaciones y no sustituyen una auditoría completa.

## 8. Conclusión

En esta actividad aprendí a identificar la versión y edición de MongoDB, revisar su configuración y localizar la bitácora del servidor.

También comprendí que MongoDB Community permite obtener cierta trazabilidad, pero no ofrece todas las funciones de auditoría de Enterprise. Por eso, en las siguientes actividades será importante comprobar qué información realmente se puede recuperar y cuáles son sus limitaciones.
