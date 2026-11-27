# Actividad 7 — Registro de cambios y conciliación

## Objetivo

Comprobar que los cambios realizados en la base de datos cuenten con una autorización y relacionar las operaciones registradas en la bitácora con la política POL-06.

## Registro de la solicitud

| Campo | Resultado |
|---|---|
| Folio | CAM-2026-014 |
| Descripción | Agregar columna canal_alta a clientes |
| Solicitado por | Gerencia Comercial |
| Aprobado por | Comité de cambios |
| Ambiente | Producción |
| Fecha de aprobación | 25/11/2026 23:08:36 |
| Inicio de ventana | 26/11/2026 23:03:36 |
| Fin de ventana | 27/11/2026 00:08:36 |
| Momento de ejecución | 26/11/2026 23:08:49 |
| Dentro de la ventana | Verdadero |
| Usuario ejecutor | postgres |
| Dirección IP | 127.0.0.1 |
| Línea de bitácora | 96 |

La autorización corresponde a una simulación realizada como parte del laboratorio.

## Tabla de conciliación

| Momento (bitácora) | Usuario | Sentencia | Folio que lo autoriza | ¿Autorizado? | Hallazgo |
|---|---|---|---|---|---|
| 09/11/2026 00:11:38.414 | postgres | REVOKE ALL ON SCHEMA auditoria FROM PUBLIC | Sin folio | No documentado | Preparación de seguridad del LAB-01 |
| 09/11/2026 00:16:21.299 | postgres | REVOKE ALL ON FUNCTION auditoria.registrar_cambio_cliente() | Sin folio | No documentado | Preparación del LAB-01; sentencia recuperada parcialmente |
| 26/11/2026 21:57:48.411 | postgres | ALTER USER postgres PASSWORD [REDACTADO] | Sin folio | No documentado | Recuperación de acceso y exposición de un verificador de contraseña en la bitácora |
| 26/11/2026 23:07:07.147 | postgres | CREATE SCHEMA gobierno | Sin folio | No documentado | Preparación del laboratorio |
| 26/11/2026 23:07:08.301 | postgres | REVOKE ALL ON SCHEMA gobierno FROM PUBLIC | Sin folio | No documentado | Configuración de seguridad |
| 26/11/2026 23:07:41.244 | postgres | CREATE TABLE gobierno.solicitudes_cambio | Sin folio | No documentado | Creación del registro de cambios |
| 26/11/2026 23:08:49.208 | postgres | ALTER TABLE clientes ADD COLUMN canal_alta VARCHAR(20) | CAM-2026-014 | Sí | Sin hallazgo de autorización |

## Verificaciones adicionales

| Verificación | Resultado |
|---|---|
| Archivos de bitácora localizados | 181 |
| Disparador trg_auditoria_clientes | Habilitado (O) |
| Columna canal_alta | Existe |
| Tipo de dato | VARCHAR(20) |
| Permite valores nulos | Sí |
| Solicitudes registradas | 1 |

## Hallazgos y limitaciones

- Se identificaron operaciones anteriores que no cuentan con un folio de autorización documentado.
- Se detectó un verificador de contraseña en la bitácora, el cual debe ocultarse antes de compartir la evidencia.
- No se localizaron las líneas correspondientes a la desactivación y reactivación del disparador en la bitácora actual ni en la exportación revisada del LAB-01.
- El archivo 06-privilegios-estructura.md del LAB-01 hace referencia a las operaciones GRANT UPDATE y REVOKE UPDATE, pero la búsqueda realizada no recuperó sus registros originales con fecha y hora.
- La ausencia de un folio no demuestra por sí sola que un cambio haya sido indebido, especialmente cuando corresponde a la preparación del laboratorio.

## Preguntas de reflexión

### 1. ¿Qué cambios de la bitácora no tienen folio? Clasifícalos: ¿son de preparación del laboratorio o representan hallazgos?

Los cambios relacionados con la creación del esquema gobierno, la tabla de solicitudes y la revocación de permisos corresponden a la preparación del laboratorio. También se encontró una modificación de la contraseña del administrador sin folio. El principal hallazgo de esta operación es que quedó registrado un verificador de contraseña que podría representar un riesgo de seguridad.

### 2. La desactivación del disparador del LAB-01 (Actividad 14), ¿qué tan grave es como hallazgo? ¿Por qué? ¿Qué distingue la línea 163 de la 169?

Es un hallazgo de gravedad alta porque permite que se realicen modificaciones en los datos sin que el disparador registre los cambios.

En el ejemplo de la guía, la línea 163 corresponde al intento de desactivación realizado por app_ventas, mientras que la línea 169 corresponde a la desactivación realizada por postgres, quien cuenta con los privilegios necesarios.

La diferencia es que el primero representa un intento rechazado y el segundo una modificación efectiva del mecanismo de auditoría. Estas líneas corresponden al ejemplo de la guía y no fueron recuperadas en mi bitácora. Actualmente se comprobó que el disparador está habilitado.

### 3. ¿Qué limitación tiene esta conciliación si log_statement estuvo en none durante algún periodo?

No se pueden comprobar todos los cambios realizados durante ese periodo mediante el registro de sentencias. Esto genera un vacío de evidencia y dificulta determinar si existieron modificaciones sin autorización.

### 4. ¿Quién debería realizar la conciliación: el DBA que hizo los cambios u otra persona?

Debería realizarla una persona independiente, como un integrante de auditoría interna. El DBA puede proporcionar las evidencias y explicar los cambios, pero no debería ser el único responsable de revisar sus propias acciones.

## Análisis

Al comparar la solicitud CAM-2026-014 con la línea 96 de la bitácora, se comprobó que la creación de la columna canal_alta ocurrió dentro de la ventana autorizada. También se identificaron operaciones anteriores sin folio y limitaciones en la recuperación de evidencias históricas.

## Conclusión

Esta actividad me permitió comprender que no basta con registrar los cambios de una base de datos, también es necesario comprobar que estén autorizados. La conciliación ayuda a identificar irregularidades, proteger los mecanismos de auditoría y establecer responsabilidades.