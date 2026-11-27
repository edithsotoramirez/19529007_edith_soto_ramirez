# Actividad 3 — Diccionario de datos operativo dentro del motor

## Objetivo

Documentar el significado y las características de las columnas de la tabla clientes, relacionando los metadatos técnicos con la clasificación, finalidad, seguridad y calidad de los datos.

## Resultado

Se utilizó la instrucción COMMENT para documentar la tabla clientes y sus diez columnas. Posteriormente, se consultaron los metadatos mediante information_schema.columns y col_description.

El resultado se exportó al archivo `diccionario-clientes.csv`, el cual contiene las diez columnas con sus tipos de datos, longitudes, aceptación de valores nulos y descripciones.

## Diccionario de datos complementario

| Columna | Clasificación | Finalidad | Control aplicado o previsto | ¿Cambios auditados? | Regla de calidad |
|---|---|---|---|---|---|
| id | Identificador interno | Identificar al cliente | Generación mediante secuencia y NOT NULL | Sí, LAB-01 | Identificador único y no nulo |
| nombre | Dato personal | Identificar al cliente | Acceso restringido por roles | Sí, LAB-01 | Nombre completo y no vacío |
| correo | Dato personal | Contacto y notificaciones | Acceso limitado según la finalidad | Sí, LAB-01 | Formato válido y sin duplicados |
| telefono | Dato personal | Comunicación con el cliente | Acceso limitado según la finalidad | Sí, LAB-01 | Número telefónico válido |
| rfc | Dato personal | Facturación | Vista enmascarada para soporte (Unidad II) | Sí, LAB-01 | Formato válido de RFC |
| edad | Dato personal | Analítica agregada | Minimización de datos | Sí, LAB-01 | Rango de 18 a 120 años |
| ciudad | Dato personal | Análisis geográfico | Acceso según la finalidad | Sí, LAB-01 | Nombre de ciudad válido |
| codigo_postal | Dato personal | Ubicación geográfica | Acceso según la finalidad | Sí, LAB-01 | Cinco dígitos para México |
| fecha_alta | Dato interno | Identificar la fecha de registro | Valor predeterminado CURRENT_DATE | Sí, LAB-01 | Fecha válida y no futura |
| segmento | Dato comercial interno | Clasificación comercial | Acceso restringido por roles | Sí, LAB-01 | Valor perteneciente a una categoría autorizada |

Los controles de protección corresponden a los mecanismos trabajados en las unidades anteriores o a controles previstos para el gobierno de datos. Su implementación actual deberá verificarse mediante las evidencias técnicas correspondientes.

Las reglas de calidad representan criterios esperados y no necesariamente restricciones implementadas en la tabla.

## Verificación en la bitácora

Se comprobó que las once instrucciones COMMENT quedaron registradas en PostgreSQL.

- Usuario: postgres.
- Base de datos: comercial.
- Aplicación: psql.
- Dirección IP: 127.0.0.1.
- Fecha: 26 de noviembre de 2026.
- Hora registrada: 22:32:00 a 22:32:01 CST.
- Nivel de registro: mod.
- Líneas de referencia: 36 a 56.
- Archivo: `log/postgresql-2026-11-26_000000.log`.

Ejemplo de registro obtenido:

`2026-11-26 22:32:00.678 CST [24444] user=postgres db=comercial app=psql client=127.0.0.1 LOG: sentencia: COMMENT ON COLUMN clientes.rfc IS`

## Preguntas de reflexión

**1. ¿Qué ventaja tiene guardar el significado en COMMENT en lugar de solo en un documento aparte?**

Permite consultar el significado de las tablas y columnas directamente desde la base de datos, facilitando su comprensión y mantenimiento sin depender únicamente de documentos externos.

**2. ¿Quedaron registrados los COMMENT en la bitácora? ¿Con qué nivel de log_statement?**

Sí, quedaron registradas las once instrucciones COMMENT con el nivel log_statement = 'mod', debido a que son instrucciones DDL. Esto permite identificar quién realizó la documentación y cuándo se hizo.

**3. ¿Qué información del diccionario debe mantenerse fuera del motor? ¿Por qué?**

La información relacionada con las responsabilidades, políticas, finalidades autorizadas y reglas de calidad que requieren decisiones de la organización. Esto se debe a que el motor no conoce por sí mismo las necesidades del negocio ni las decisiones administrativas.

## Análisis

Se identificó que únicamente la columna id tiene la restricción NOT NULL, mientras que las demás permiten valores nulos. Esto puede afectar la calidad de los datos cuando se omite información necesaria.

La documentación permite identificar estas características y establecer reglas de calidad que posteriormente deberán ser aprobadas por el propietario de los datos.

## Conclusión

Esta actividad permitió comprender la importancia de documentar los datos directamente en el motor y complementar la información técnica con criterios de gobierno, seguridad y calidad. También se comprobó que los cambios de documentación quedan registrados en la bitácora.