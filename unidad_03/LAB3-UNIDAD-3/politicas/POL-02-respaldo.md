# POL-02 — Política de respaldo

**Objetivo:** Reducir el riesgo de pérdida de información ante fallas, errores humanos o incidentes de seguridad.

**Alcance:** Bases de datos PostgreSQL y MongoDB, configuraciones, registros de auditoría y datos necesarios para la operación.

**Regla:** Se realizará un respaldo diario de las bases de datos de producción y se conservará en una ubicación protegida y separada del servidor principal. El DBA verificará diariamente el resultado del respaldo y realizará una prueba de restauración mensual.

**Responsable:** El propietario de los datos aprueba los criterios de respaldo, el DBA ejecuta y verifica los respaldos, y Auditoría Interna revisa las evidencias.

**Excepciones:** Cualquier modificación en la frecuencia de respaldo deberá ser autorizada y documentada por el propietario de los datos.

**Evidencia:** Registro de respaldos realizados, fecha, resultado de ejecución y pruebas de restauración. Actualmente no existe evidencia técnica de estos respaldos en el laboratorio.

**Revisión:** Cada seis meses o después de un incidente de pérdida de información.

El procedimiento técnico se definirá en la Unidad V.