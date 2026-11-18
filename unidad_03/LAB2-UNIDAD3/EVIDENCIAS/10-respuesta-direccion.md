
# Actividad 10 — Responder a Dirección

## Objetivo

Responder las preguntas relacionadas con el incidente de modificación de datos y cambios de privilegios, utilizando únicamente las evidencias obtenidas durante el laboratorio.

## 1. ¿Quién cambió el RFC de María García en la Actividad 2? ¿Y en la Actividad 3?

### Actividad 2

No hay evidencia con esta edición, debido a que el perfilador se encontraba desactivado, en nivel 0.

Aunque la bitácora permite identificar conexiones y autenticaciones, no se obtuvo un registro de la operación que modificó el RFC. Por lo tanto, no es posible demostrar quién realizó el cambio únicamente con la evidencia disponible.

### Actividad 3

Se identificó que el usuario app_ventas@comercial realizó una operación update sobre el documento de María García, identificado con _id: 3.

El perfilador permitió comprobar que el RFC fue actualizado al valor GAMA780912XYZ.

## 2. ¿Cuándo y desde qué aplicación?

### Actividad 2

No hay evidencia con esta edición que permita identificar el momento exacto de la modificación ni atribuirla a una aplicación específica, debido a que el perfilador estaba desactivado.

### Actividad 3

Mediante system.profile se obtuvo la siguiente información:

| Campo | Resultado |
|---|---|
| Operación | update |
| Usuario | app_ventas@comercial |
| Fecha y hora UTC | 2026-11-16T06:17:48.376Z |
| Aplicación | app-ventas-web |
| Cliente | 127.0.0.1 |
| Colección | comercial.clientes |
| Documentos modificados | 1 |
| Nuevo RFC | GAMA780912XYZ |

Esta información permitió identificar cuándo se realizó la modificación, desde qué aplicación y con qué usuario.

## 3. ¿Qué valor tenía antes?

No hay evidencia con esta edición.

El perfilador registra el comando de actualización y el nuevo valor asignado, pero no almacena automáticamente una copia del documento antes de modificarlo.

Por lo tanto, no fue posible recuperar el RFC anterior mediante los registros del perfilador.

## 4. ¿Cambió alguien los privilegios de app_ventas?

Sí. Mediante las instantáneas de privilegios realizadas en la Actividad 7 se detectó un cambio en los roles asignados al usuario app_ventas.

### Comparación de instantáneas

| Instantánea | Roles |
|---|---|
| Inicial | readWrite |
| Posterior | readWrite, dbAdmin |

La comparación permitió demostrar que se agregó el rol dbAdmin entre ambas instantáneas.

Sin embargo, no hay evidencia con esta edición que permita atribuir el cambio a un usuario específico ni determinar el momento exacto en que ocurrió mediante el perfilador y la bitácora observados.

La información tomada_por solamente identifica al usuario que generó la instantánea, no necesariamente a quien realizó el cambio de privilegios.

Al finalizar la actividad se retiró el rol dbAdmin para restablecer los privilegios originales.

## Análisis

Las evidencias obtenidas permitieron responder algunas de las preguntas de Dirección, principalmente las relacionadas con las modificaciones registradas cuando el perfilador estaba habilitado.

Sin embargo, también se identificaron limitaciones para recuperar valores anteriores y atribuir cambios de privilegios a un usuario específico.

Las instantáneas permitieron detectar cambios, pero no sustituyen a un mecanismo de auditoría nativa.

## Conclusión

En esta actividad aprendí que no todas las preguntas relacionadas con un incidente pueden responderse utilizando únicamente el perfilador y la bitácora de MongoDB Community. Es importante reconocer las limitaciones de las herramientas utilizadas y no presentar información que no pueda demostrarse mediante evidencias.
