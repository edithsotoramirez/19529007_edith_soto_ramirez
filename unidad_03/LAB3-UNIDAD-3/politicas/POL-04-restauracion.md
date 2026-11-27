# POL-04 — Política de restauración

**Objetivo:** Recuperar la información y restablecer la operación ante una pérdida de datos o falla del sistema.

**Alcance:** Respaldos de PostgreSQL y MongoDB, ambientes de pruebas y producción.

**Regla:** Toda restauración en producción deberá contar con una solicitud aprobada que indique el motivo, alcance y respaldo seleccionado. El DBA verificará la integridad del respaldo y realizará una validación en un ambiente de pruebas antes de restaurar en producción. Se documentará el resultado y se realizará una prueba de restauración mensual.

**Responsable:** El propietario de los datos autoriza la restauración, el DBA la ejecuta y verifica, y el área usuaria valida la recuperación de la información.

**Excepciones:** En situaciones de emergencia, el Comité de Cambios podrá autorizar una restauración prioritaria, dejando evidencia de la decisión.

**Evidencia:** Solicitud de restauración, registro de ejecución y resultado de las pruebas de recuperación. Actualmente no existe evidencia técnica de restauración en el laboratorio.

**Revisión:** Cada seis meses o después de una restauración por incidente.

El procedimiento técnico se definirá en la Unidad V.