# POL-01 — Política de acceso

**Objetivo:** Evitar el acceso no autorizado y la asignación de permisos innecesarios.

**Alcance:** Bases de datos PostgreSQL y MongoDB, usuarios, roles, tablas, colecciones y ambientes de desarrollo, pruebas y producción.

**Regla:** Todo usuario que necesite acceso deberá presentar una solicitud justificada y aprobada por el propietario del dato. El DBA otorgará únicamente los permisos necesarios para realizar sus funciones y revisará los privilegios mensualmente, retirando aquellos que ya no estén justificados.

**Responsable:** El propietario del dato aprueba los accesos y el DBA ejecuta y revisa la asignación de permisos.

**Excepciones:** Los accesos de emergencia deberán ser autorizados por Seguridad Informática y tendrán una duración limitada.

**Evidencia:** Registros GRANT y REVOKE del LAB-01, instantáneas de privilegios del LAB-02 y archivo E2-privilegios.txt, pendiente de generación en la actividad 8. Las actas de revisión mensual todavía no existen.

**Revisión:** Cada seis meses o cuando cambien las funciones de los usuarios.