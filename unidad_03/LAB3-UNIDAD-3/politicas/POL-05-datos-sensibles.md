# POL-05 — Política de uso de datos sensibles

**Objetivo:** Proteger los datos personales y la información confidencial contra accesos, modificaciones o divulgaciones no autorizadas.

**Alcance:** Datos personales de clientes, RFC, nombres, correos, teléfonos, bitácoras y registros de auditoría de PostgreSQL y MongoDB.

**Regla:** Únicamente podrán acceder a información personal o confidencial los usuarios autorizados por el propietario del dato y para una finalidad justificada. Se aplicarán controles de mínimo privilegio, enmascaramiento, cifrado o seudonimización según corresponda, evitando utilizar datos personales reales en ambientes de desarrollo y pruebas sin autorización. Las modificaciones deberán registrarse mediante los mecanismos de auditoría disponibles y conservarse conforme a POL-03.

**Responsable:** El propietario del dato autoriza su utilización, el DBA implementa los controles y Seguridad Informática supervisa su cumplimiento.

**Excepciones:** El acceso extraordinario deberá justificarse, contar con autorización y limitarse al tiempo necesario.

**Evidencia:** Tabla auditoria.cambios_clientes del LAB-01, registros de system.profile del LAB-02 y diccionario de datos de la actividad 3. No existe evidencia de auditoría completa de todas las consultas de lectura, lo cual representa una limitación del control.

**Revisión:** Cada seis meses o después de un incidente de exposición de información.