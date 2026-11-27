# POL-03 — Política de retención

**Objetivo:** Evitar la conservación innecesaria de información y garantizar la disponibilidad de evidencias durante una auditoría.

**Alcance:** Datos personales, registros operativos, respaldos y bitácoras de PostgreSQL y MongoDB.

**Regla:** Las bitácoras deberán conservarse conforme a los periodos establecidos en la actividad 5. Al vencer el periodo autorizado, el DBA deberá eliminar o anonimizar la información de manera segura, previa aprobación del propietario y del área jurídica. Los registros relacionados con investigaciones activas deberán conservarse hasta que exista autorización para su eliminación.

## Periodos propuestos

| Registro | Periodo |
|---|---|
| Accesos de PostgreSQL | 6 meses |
| Cambios de privilegios y estructura | 12 meses |
| Modificaciones de datos | 6 meses |
| auditoria.cambios_clientes | 12 meses |
| Bitácora de mongod | 6 meses |
| system.profile | 3 meses |
| Instantáneas de privilegios de MongoDB | 12 meses |

Para los datos personales de clientes se conservará únicamente la información necesaria para cumplir las finalidades autorizadas. El plazo definitivo deberá confirmarse con el área jurídica, considerando las obligaciones aplicables.

**Responsable:** El propietario del dato y el área jurídica aprueban los periodos. El DBA ejecuta la conservación y eliminación autorizada.

**Excepciones:** Investigaciones, auditorías pendientes u obligaciones legales que requieran conservar temporalmente la información.

**Evidencia:** Archivo evidencias/05-conservacion.md, bitácoras exportadas y archivos SHA-256 de los laboratorios anteriores. Los registros de eliminación autorizada todavía no existen.

**Revisión:** Cada seis meses o cuando cambien las obligaciones aplicables.