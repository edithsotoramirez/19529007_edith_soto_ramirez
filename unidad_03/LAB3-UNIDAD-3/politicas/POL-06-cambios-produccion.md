# POL-06 — Política de cambios en producción

**Objetivo:** Evitar modificaciones no autorizadas que afecten la seguridad, integridad o disponibilidad de las bases de datos.

**Alcance:** Cambios de estructura, privilegios, configuraciones y componentes de PostgreSQL y MongoDB.

## Ambientes

- Desarrollo: ambiente destinado a crear y modificar soluciones sin afectar la operación real.
- Pruebas: ambiente utilizado para comprobar el funcionamiento y los efectos de los cambios.
- Producción: ambiente donde operan los sistemas y datos utilizados en las actividades reales de la organización.

**Regla:** Antes de realizar un cambio en producción, deberá existir una solicitud aprobada que indique su descripción, responsable, ambiente y ventana de ejecución, además de las pruebas correspondientes y un plan de reversión. Durante el cambio, el DBA deberá respetar la ventana autorizada y conservar evidencia de las operaciones realizadas. Después del cambio, deberá verificar el resultado y conciliar mensualmente las modificaciones registradas en la bitácora con las solicitudes aprobadas.

**Responsable:** El propietario del dato aprueba los cambios relacionados con su información, el Comité de Cambios autoriza su ejecución y el DBA implementa y verifica las modificaciones.

**Excepciones:** Los cambios de emergencia deberán contar con autorización del Comité de Cambios y documentarse para su revisión posterior.

**Evidencia:** Registros de operaciones DDL, GRANT y REVOKE del LAB-01, tabla gobierno.solicitudes_cambio y archivo evidencias/06-conciliacion.md, pendientes de generación en la actividad 7.

**Revisión:** Cada seis meses o después de un cambio no autorizado.