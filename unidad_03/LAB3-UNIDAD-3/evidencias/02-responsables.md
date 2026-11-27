# Actividad 2 — Propietarios, custodios y usuarios

## Objetivo

Identificar las responsabilidades relacionadas con la administración, protección, utilización y corrección de los datos en PostgreSQL y MongoDB.

## Matriz de responsabilidades

| Conjunto de datos | Propietario | Custodio | Usuarios autorizados | Quién aprueba accesos | Quién aprueba correcciones |
|---|---|---|---|---|---|
| comercial.public.clientes (PostgreSQL) | Gerencia Comercial | DBA | Aplicación de ventas y soporte | Gerencia Comercial | Gerencia Comercial |
| auditoria.cambios_clientes (PostgreSQL) | Auditoría Interna | DBA | Auditoría Interna y DBA autorizado | Auditoría Interna | Auditoría Interna, sin alterar los registros originales |
| Bitácora de PostgreSQL | Seguridad Informática | DBA | DBA, Seguridad Informática y Auditoría Interna | Seguridad Informática | Seguridad Informática, preservando la evidencia original |
| comercial.clientes (MongoDB) | Gerencia Comercial | DBA | Aplicación de ventas | Gerencia Comercial | Gerencia Comercial |
| comercial.system.profile (MongoDB) | Seguridad Informática | DBA | DBA y Auditoría Interna autorizados | Seguridad Informática | Seguridad Informática, sin modificar los eventos originales |

## Preguntas de reflexión

### 1. ¿Por qué el propietario de auditoria.cambios_clientes no debería ser el mismo que opera clientes?

Porque debe existir una separación de responsabilidades. Si la misma área que realiza las modificaciones controla la auditoría, podría ocultar cambios indebidos o manipular las evidencias. Por eso es importante que Auditoría Interna tenga independencia.

### 2. ¿Quién debería poder leer las bitácoras y la vista dba.bitacora? Relaciónalo con lo observado en el LAB-01 (secretos en la bitácora).

Únicamente el DBA y el personal autorizado de Seguridad Informática y Auditoría Interna. Como se analizó en el LAB-01, las bitácoras pueden contener contraseñas, datos personales y sentencias SQL, por lo que su acceso debe estar restringido y las evidencias deben revisarse antes de compartirse.

### 3. ¿Qué ocurre con la responsabilidad sobre un dato cuando nadie la tiene asignada? Relaciónalo con el problema inicial de la unidad.

Cuando no existe un responsable definido, no se sabe quién debe autorizar los accesos, corregir errores o responder ante un incidente. Esto dificulta las auditorías, ya que no basta con conocer qué ocurrió, también es necesario identificar quién es responsable y qué reglas deben cumplirse.

## Conclusión

Esta actividad me permitió comprender que el DBA es el custodio de los datos, pero no necesariamente su propietario. Es importante definir las responsabilidades de cada área para evitar accesos indebidos, proteger las evidencias y garantizar que las decisiones sobre los datos sean autorizadas correctamente.