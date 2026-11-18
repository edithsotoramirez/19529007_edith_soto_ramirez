
# Actividad 8 — Conservación: exportar antes de perder

## Objetivo

Comprobar qué sucede con los registros del perfilador y la bitácora después de reiniciar MongoDB, así como exportar las evidencias y verificar su integridad mediante hashes SHA-256.

## 1. Comportamiento después del reinicio

Se reinició el servicio MongoDB desde el administrador de servicios de Windows. Posteriormente, se inició sesión como administrador y se ejecutaron los siguientes comandos:

```javascript
db.getProfilingStatus()
db.system.profile.countDocuments()
```

### Resultado

```text
{ was: 0, slowms: 100, sampleRate: 1, ok: 1 }

3
```

El perfilador regresó al nivel 0 después del reinicio, pero los tres documentos almacenados en system.profile se conservaron.

También se consultó la cantidad de eventos de la bitácora en memoria:

```javascript
db.adminCommand({ getLog: "global" }).log.length
```

Resultado:

```text
122
```

Se encontraron 122 eventos en la memoria después del reinicio. Estos corresponden a los registros disponibles en ese momento y no a todo el historial del servidor. No se realizó una comparación numérica con la cantidad anterior al reinicio.

## 2. Configuración del servidor

Se ejecutó:

```javascript
db.serverCmdLineOpts().parsed
```

Se identificaron los siguientes parámetros:

| Parámetro | Valor |
|---|---|
| security.authorization | enabled |
| systemLog.destination | file |
| systemLog.logAppend | true |
| Puerto | 27017 |

La ubicación del archivo original de la bitácora es:

```text
C:\Program Files\MongoDB\Server\8.0\log\mongod.log
```

Se comprobó que MongoDB guarda su bitácora en un archivo y que los registros nuevos se agregan al contenido existente.

No se modificó el archivo de configuración para establecer un nivel permanente de perfilado, debido a que esta modificación era opcional.

## 3. Exportación de evidencias

Se exportaron los documentos de system.profile y los eventos de la bitácora en memoria. También se realizó una copia del archivo original mongod.log.

Los archivos generados fueron:

| Archivo | Contenido |
|---|---|
| system-profile-conservacion.json | Registros conservados del perfilador |
| bitacora-mongod.log | Eventos disponibles en memoria |
| mongod-original.log | Copia de la bitácora almacenada en disco |

El archivo system-profile-conservacion.json tuvo un tamaño de 956 bytes y bitacora-mongod.log tuvo un tamaño de 70,704 bytes.

Se utilizó un nombre diferente para la exportación del perfilador con la finalidad de conservar la evidencia de las actividades anteriores.

## 4. Integridad de los archivos

Se utilizó PowerShell y el comando Get-FileHash con el algoritmo SHA-256 para generar una huella digital de cada archivo.

Los resultados se guardaron en hashes.sha256.

### Hashes obtenidos

```text
3DE708A56D2EB1523C8B91972ACBF4597DFDEBA63E123B5FF451947DC38CA3BD  system-profile-conservacion.json

BCC7E09969D10A60CDDC2FF78938568A78746EE59186715FF7EB6F16AD65D1D9  bitacora-mongod.log

4761E7FE5B498DA5FF62604BE729D023AD1E41B5E2D84D7587972D283DB3107F  mongod-original.log
```

Posteriormente, se calcularon nuevamente los hashes y se compararon con los valores guardados.

### Resultado de la verificación

```text
INTEGRIDAD VERIFICADA: system-profile-conservacion.json
INTEGRIDAD VERIFICADA: bitacora-mongod.log
INTEGRIDAD VERIFICADA: mongod-original.log
```

Los tres hashes coincidieron, lo que demuestra que los archivos no fueron modificados entre la generación de los hashes y su verificación.

## 5. Preguntas

### 1. Menciona tres formas en que la evidencia del perfilador o de la bitácora puede perderse sin que nadie la borre deliberadamente.

- Al reiniciar MongoDB, los eventos de la bitácora almacenados en memoria dejan de estar disponibles.
- Cuando system.profile alcanza su capacidad máxima, los registros más antiguos son reemplazados por los nuevos.
- Cuando la memoria de getLog alcanza su límite de eventos, los registros antiguos son desplazados por los más recientes.

### 2. ¿Por qué el tamaño de 1 MB de system.profile es un problema de conservación y no solo de espacio?

Porque al tratarse de una colección de tamaño limitado, cuando alcanza su capacidad máxima comienza a reemplazar los registros antiguos. Esto puede provocar que se pierda información necesaria para investigar un incidente antes de que el administrador tenga oportunidad de revisarla o exportarla.

### 3. ¿Por qué getLog sirve para interpretar pero no para conservar?

Porque permite consultar y analizar eventos recientes del servidor, pero su almacenamiento en memoria es limitado y se pierde al reiniciar MongoDB. Para conservar la evidencia es necesario exportar los registros o utilizar una bitácora almacenada en disco.

## 6. Análisis

Durante la actividad se comprobó que no todos los mecanismos de trazabilidad de MongoDB conservan la información de la misma manera. El perfilador perdió su configuración después del reinicio, aunque los documentos almacenados permanecieron disponibles.

Por otro lado, la bitácora en memoria tiene limitaciones de conservación, mientras que el archivo almacenado en disco permite mantener registros históricos.

También se comprobó la importancia de exportar las evidencias oportunamente y generar hashes para detectar posibles modificaciones posteriores.

## 7. Conclusión

En esta actividad aprendí que generar registros de auditoría no es suficiente si no existen mecanismos para conservarlos. Es importante realizar exportaciones periódicas, mantener respaldos y verificar la integridad de los archivos para contar con evidencia disponible y confiable al momento de investigar un incidente.
