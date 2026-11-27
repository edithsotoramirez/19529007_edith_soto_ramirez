# Actividad 1 — Calidad de datos desde la operación

## Objetivo

Identificar problemas de calidad en los datos de la tabla `clientes` mediante consultas SQL y proponer acciones para su corrección.

## Resultados

Se insertaron dos registros con errores intencionales y se realizaron las verificaciones correspondientes.

| Verificación | Resultado |
|---|---|
| Registros insertados | 2 |
| Correos duplicados | 0 |
| RFC incorrectos o ausentes | 2 |
| Correos con formato inválido | 1 |
| Edades fuera de rango | 1 |
| Total de clientes | 7 |
| Clientes sin teléfono | 0 |
| Clientes sin RFC | 1 |

## Tabla de hallazgos

| ID | Hallazgo | Registros | Regla de calidad | ¿Quién decide la corrección? | Acción propuesta |
|---|---|---|---|---|---|
| C1 | No se encontraron correos duplicados | Ninguno | Unicidad del correo | Gerencia Comercial | Mantener la verificación de duplicados |
| C2 | RFC incompleto | 7 | Formato del RFC | Gerencia Comercial | Solicitar el RFC correcto al cliente |
| C3 | RFC ausente | 8 | Completitud | Gerencia Comercial | Solicitar el dato si es necesario para la finalidad autorizada |
| C4 | Correo inválido | 8 | Formato del correo | Gerencia Comercial | Verificar el correo con el cliente |
| C5 | Edad negativa (-3) | 8 | Rango entre 18 y 120 años | Gerencia Comercial | Confirmar la edad correcta |
| C6 | Teléfono incompleto (667) | 8 | Formato del teléfono | Gerencia Comercial | Verificar el número de contacto |

El teléfono incompleto se identificó al revisar los datos insertados. La consulta de completitud no lo detectó porque únicamente verifica valores nulos.

## Preguntas de reflexión

### 1. ¿Por qué el DBA no debe corregir por su cuenta el RFC del registro 7?

Porque el DBA es el encargado de administrar y proteger los datos, pero no tiene la autoridad para decidir cuál es el RFC correcto. La Gerencia Comercial debe verificar la información y autorizar su modificación.

### 2. ¿Qué restricción (CHECK, UNIQUE) habría evitado cada hallazgo? ¿Quién debería aprobar agregarla?

- UNIQUE: evitaría correos duplicados. Para ignorar mayúsculas y minúsculas se necesitaría un índice único sobre `lower(correo)`.
- CHECK: permitiría validar el formato del RFC, correo y teléfono, así como el rango permitido de edad.
- NOT NULL: evitaría valores ausentes en los campos que se determinen como obligatorios.

Estas restricciones deben ser aprobadas por el propietario de los datos, con asesoría técnica del DBA.

### 3. Si el DBA corrige un dato, ¿qué mecanismo del LAB-01 (Parte B) dejará evidencia del cambio?

El disparador `trg_auditoria_clientes`, que registra las modificaciones en la tabla `auditoria.cambios_clientes`, permitiendo conocer quién realizó el cambio, cuándo ocurrió y cuáles eran los valores anteriores y posteriores.

## Conclusión

Mediante las consultas realizadas pude identificar diferentes problemas de calidad en los datos. También comprendí que el DBA puede detectar estos errores y proponer soluciones, pero las correcciones deben ser autorizadas por el responsable de la información.

No se modificaron ni eliminaron los registros con errores.