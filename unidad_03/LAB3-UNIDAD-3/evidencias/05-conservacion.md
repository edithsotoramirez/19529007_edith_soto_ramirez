# Actividad 5 — Criterio de conservación de bitácoras

## Objetivo

Establecer criterios para conservar los registros de auditoría de PostgreSQL y MongoDB, considerando los riesgos de pérdida, la sensibilidad de la información y su utilidad durante una auditoría.

## Criterio de conservación

| Registro | Ubicación actual o prevista | Riesgo de pérdida | Sensibilidad | Periodo propuesto |
|---|---|---|---|---|
| Accesos de PostgreSQL | Archivo del colector, consultado mediante pg_current_logfile() | Rotación de archivos, eliminación o reinstalación del servidor | Alta | 6 meses |
| Cambios de privilegios y estructura | Archivo del colector de PostgreSQL | Rotación o eliminación de registros que demuestran cambios de permisos y estructura | Alta | 12 meses |
| Modificaciones de datos (log_statement = 'mod') | Archivo del colector de PostgreSQL | Pérdida del historial de operaciones INSERT, UPDATE y DELETE | Alta, puede contener datos personales | 6 meses |
| auditoria.cambios_clientes | Tabla de la base comercial | Eliminación, manipulación o pérdida de registros | Alta, contiene datos personales | 12 meses |
| Bitácora de mongod | Archivo mongod.log, configurado en systemLog.path | Rotación, eliminación de archivos y pérdida de registros en memoria | Alta | 6 meses |
| system.profile | Colección comercial.system.profile | Sobrescritura automática de registros antiguos al alcanzar su capacidad | Alta, puede contener datos personales | 3 meses mediante exportaciones |
| Instantáneas de privilegios de MongoDB | auditoria.instantaneas_privilegios | Eliminación o falta de actualización de las instantáneas | Alta | 12 meses |

## Justificación de los periodos

Se propone conservar durante más tiempo los registros relacionados con cambios de privilegios, estructura y auditoría de clientes, debido a su importancia para investigar incidentes y determinar responsabilidades.

Para las bitácoras de accesos y modificaciones generales se propone un periodo de seis meses, mientras que los registros del perfilador se conservarían durante tres meses mediante exportaciones periódicas, evitando depender únicamente de la colección limitada.

Los periodos son propuestas operativas y no representan obligaciones legales.

Plazo a confirmar con el área jurídica: deberán revisarse las obligaciones aplicables de protección de datos personales, conservación documental y atención de auditorías antes de aprobar los periodos definitivos.

La ubicación de las instantáneas de privilegios corresponde al mecanismo indicado en el LAB-02 y queda pendiente de verificación en el entorno actual.

## Medidas de conservación

- Exportar periódicamente las bitácoras antes de que se pierdan por rotación o sobrescritura.
- Calcular un hash SHA-256 de los archivos exportados.
- Almacenar las evidencias en una ubicación protegida.
- Restringir el acceso al personal autorizado.
- Revisar periódicamente los plazos de conservación.
- Solicitar autorización antes de eliminar registros cuyo periodo haya vencido.

## Conflicto entre auditoría y privacidad

La tabla de auditoría puede conservar valores anteriores y posteriores de los datos personales, incluso después de eliminar un registro de la tabla principal.

Esto genera un conflicto entre la necesidad de conservar evidencia y el cumplimiento de las políticas de retención y privacidad.

Por ello, el propietario de los datos, Auditoría Interna y el área jurídica deben determinar qué información debe conservarse, durante cuánto tiempo y cuándo puede eliminarse o anonimizarse, sin comprometer la integridad de las evidencias.

## Preguntas de reflexión

**1. ¿Por qué la bitácora de cambios de privilegios merece más tiempo de conservación que la de consultas rutinarias?**

Porque permite identificar quién otorgó, modificó o retiró permisos. Estos cambios pueden generar riesgos de seguridad y ser relevantes para investigaciones posteriores, mientras que las consultas rutinarias normalmente tienen menor importancia para este propósito.

**2. ¿Qué control de integridad aplicarás a las bitácoras exportadas?**

Se utilizará un hash SHA-256 para verificar que los archivos no hayan sido modificados después de su exportación. El hash deberá conservarse en una ubicación protegida para evitar que sea alterado junto con la evidencia.

**3. ¿Qué diferencia hay entre conservar una bitácora y respaldar una base de datos?**

Conservar una bitácora permite mantener evidencia de las operaciones realizadas, mientras que respaldar una base de datos permite recuperar información ante una pérdida o falla. Ambos mecanismos son importantes, pero tienen diferentes finalidades.

## Análisis

Los mecanismos de auditoría pueden perder información debido a la rotación de archivos, la sobrescritura de registros o su eliminación. Por esta razón, no es suficiente habilitar las bitácoras, también es necesario establecer criterios para conservarlas y protegerlas.

## Conclusión

Esta actividad permitió comprender que la conservación de bitácoras es necesaria para garantizar la disponibilidad de evidencias durante una auditoría. También es importante establecer periodos adecuados para evitar almacenar información personal de manera innecesaria.