
# Actividad 9 — Comparar los tres escenarios

## Objetivo

Comparar los mecanismos de trazabilidad y auditoría disponibles en PostgreSQL, MongoDB Community y MongoDB Enterprise/Atlas, identificando sus capacidades y limitaciones.

## 1. Tabla comparativa

| Evento auditable | PostgreSQL (bitácora + disparador) | MongoDB Community (perfilador + bitácora) | MongoDB Enterprise/Atlas (auditoría nativa) |
|---|---|---|---|
| Acceso exitoso | Sí. Mediante la bitácora de conexiones. | Sí (observado). Mediante Successfully authenticated. | Documentado, no practicado. Registra eventos de autenticación. |
| Acceso fallido | Sí (observado). La bitácora registra errores de autenticación. | Sí (observado). Mediante Failed to authenticate. | Documentado, no practicado. Registra intentos fallidos de autenticación. |
| Cambio de privilegios | Sí. Mediante el registro de instrucciones GRANT y REVOKE con la configuración adecuada. | Parcial. Se detectó mediante instantáneas de privilegios, pero no se identificó al autor ni el momento exacto del cambio. | Documentado, no practicado. Registra cambios administrativos de usuarios y roles. |
| Cambio de estructura | Sí (observado). Mediante el registro de instrucciones DDL. | Parcial. Algunos cambios pueden aparecer en los registros del servidor o del perfilador, pero no se cuenta con auditoría nativa. | Documentado, no practicado. Registra operaciones DDL. |
| Modificación de datos | Sí (observado). Mediante la bitácora y los disparadores. | Sí (observado). Mediante operaciones update y remove en system.profile. | Documentado, no practicado. Registra operaciones CRUD con la configuración correspondiente. |
| Valor anterior del dato | Sí (observado). El disparador almacena los valores anteriores mediante OLD. | No. El perfilador registra la operación, pero no almacena automáticamente el valor anterior del documento. | No. La auditoría nativa por sí sola no garantiza el registro del valor anterior del dato. |
| Lectura de datos sensibles | Parcial. Puede registrarse mediante la configuración de la bitácora, pero los disparadores no registran SELECT. | Parcial. Se observaron consultas con el perfilador en nivel 2, pero las lecturas se excluyeron al aplicar el filtro de escrituras. | Documentado, no practicado. Puede registrar lecturas con auditAuthorizationSuccess habilitado. |
| Cambio de configuración del registro | Parcial. Pueden registrarse instrucciones administrativas dependiendo de la configuración de la bitácora. | Sí (observado). Se identificó el evento Profiler settings changed y se relacionó con la conexión del administrador mediante ctx. | Parcial. La auditoría cubre eventos administrativos compatibles, pero no se verificó este caso específico. |

## 2. Resultados

En PostgreSQL se utilizaron las bitácoras y los disparadores para registrar operaciones realizadas sobre la base de datos comercial. Los disparadores permitieron identificar los valores anteriores y posteriores de los registros modificados.

En MongoDB Community se utilizaron el perfilador y la bitácora de mongod. Estos mecanismos permitieron identificar operaciones, accesos exitosos, accesos fallidos y cambios en la configuración del perfilador.

Sin embargo, no fue posible registrar directamente los cambios de privilegios mediante estos mecanismos, por lo que se utilizaron instantáneas como control compensatorio.

MongoDB Enterprise y Atlas cuentan con auditoría nativa, pero estas capacidades solamente se analizaron mediante la documentación y no se comprobaron de manera práctica.

## 3. Análisis

Al comparar los tres escenarios, se identificó que PostgreSQL permite obtener información detallada sobre las modificaciones de los datos mediante disparadores, incluyendo los valores anteriores y posteriores.

MongoDB Community proporciona información útil para investigar operaciones y eventos del servidor, pero presenta limitaciones importantes al momento de auditar cambios de privilegios y recuperar los valores anteriores de los documentos.

La auditoría nativa de MongoDB Enterprise y Atlas ofrece mecanismos especializados para registrar eventos de seguridad. Sin embargo, también requiere una configuración adecuada y una política de conservación de evidencias.

## 4. Conclusión

En esta actividad comprendí que los mecanismos de trazabilidad dependen de las características y la configuración de cada sistema gestor de bases de datos. MongoDB Community permite obtener información útil mediante el perfilador y la bitácora, pero no sustituye a un sistema de auditoría nativa. Por ello, una organización debe evaluar sus necesidades de seguridad antes de seleccionar una tecnología.

## Referencia

MongoDB. (s. f.). Auditing. MongoDB Documentation.
https://www.mongodb.com/docs/manual/core/auditing/

Referencia del laboratorio: REF-U3-04.
