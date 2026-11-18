
# Actividad 7 — Cambios de privilegios: el límite más importante

## Objetivo

Comprobar si MongoDB Community registra los cambios de privilegios de los usuarios y analizar cómo las instantáneas pueden utilizarse como un control compensatorio cuando no se encuentra evidencia de estos cambios en los mecanismos de registro consultados.

## 1. Instantánea inicial de privilegios

Primero se guardó una copia de los permisos actuales de los usuarios de la base de datos `comercial`, antes de realizar modificaciones.

Se ejecutó el siguiente comando desde la sesión del administrador:

```javascript
db.getSiblingDB("auditoria").instantaneas_privilegios.insertOne({
  momento: new Date(),
  tomada_por: db.runCommand({ connectionStatus: 1 }).authInfo.authenticatedUsers,
  usuarios: db.getUsers().users.map(u => ({
    user: u.user,
    db: u.db,
    roles: u.roles
  }))
})
```

La instantánea se almacenó en la colección `auditoria.instantaneas_privilegios`.

### Resultado obtenido

La primera instantánea mostró lo siguiente:

```javascript
{
  momento: ISODate('2026-11-17T06:32:54.276Z'),
  tomada_por: [
    { user: 'admin', db: 'admin' }
  ],
  usuarios: [
    {
      user: 'app_ventas',
      db: 'comercial',
      roles: [
        { role: 'readWrite', db: 'comercial' }
      ]
    }
  ]
}
```

Esto permitió comprobar que inicialmente `app_ventas` solamente tenía el rol `readWrite`, que le permite realizar operaciones de lectura y escritura sobre la base de datos.

## 2. Activación del perfilador y modificación de privilegios

Se activó el perfilador en nivel 2 mediante el siguiente comando:

```javascript
db.setProfilingLevel(2)
```

Posteriormente se verificó que todavía existía un filtro de la actividad anterior, por lo que se eliminó:

```javascript
db.setProfilingLevel(2, { filter: "unset" })
```

La configuración se comprobó mediante:

```javascript
db.getProfilingStatus()
```

Resultado:

```javascript
{ was: 2, slowms: 100, sampleRate: 1, ok: 1 }
```

Una vez confirmado el nivel 2 sin filtro, se agregó un rol adicional al usuario `app_ventas`:

```javascript
db.grantRolesToUser("app_ventas", [
  { role: "dbAdmin", db: "comercial" }
])
```

Resultado:

```javascript
{ ok: 1 }
```

El comando se ejecutó correctamente y agregó el rol `dbAdmin`, que proporciona capacidades administrativas sobre la base de datos `comercial`.

## 3. Búsqueda de evidencia del cambio

Después de modificar los privilegios se revisó si la operación había quedado registrada en `system.profile`.

Se ejecutó:

```javascript
db.system.profile.countDocuments({
  "command.grantRolesToUser": { $exists: true }
})
```

Resultado:

```text
0
```

Posteriormente se buscó el cambio en la bitácora de MongoDB:

```javascript
db.adminCommand({ getLog: "global" }).log
  .map(l => JSON.parse(l))
  .filter(e => JSON.stringify(e).includes("grantRoles"))
  .length
```

Resultado:

```text
0
```

### Interpretación

En las dos consultas se obtuvo el resultado `0`, lo que significa que no se encontraron registros del cambio de privilegios en las fuentes revisadas.

Sin embargo, el comando `grantRolesToUser` había devuelto `{ ok: 1 }`, por lo que era necesario utilizar otro mecanismo para comprobar la modificación.

Estos resultados muestran que los mecanismos de registro consultados no proporcionaron evidencia directa de quién otorgó el nuevo rol.

## 4. Segunda instantánea y comparación

Se guardó una segunda instantánea después de modificar los permisos:

```javascript
db.getSiblingDB("auditoria").instantaneas_privilegios.insertOne({
  momento: new Date(),
  tomada_por: db.runCommand({ connectionStatus: 1 }).authInfo.authenticatedUsers,
  usuarios: db.getUsers().users.map(u => ({
    user: u.user,
    db: u.db,
    roles: u.roles
  }))
})
```

Resultado:

```javascript
{
  acknowledged: true,
  insertedId: ObjectId('6afbf65f30ea5109073b212d')
}
```

Para comparar las instantáneas se ejecutó:

```javascript
db.getSiblingDB("auditoria").instantaneas_privilegios.find(
  {},
  { _id: 0 }
).sort({ momento: 1 })
```

### Resultado obtenido

**Primera instantánea:**

```javascript
{
  momento: ISODate('2026-11-17T06:32:54.276Z'),
  tomada_por: [
    { user: 'admin', db: 'admin' }
  ],
  usuarios: [
    {
      user: 'app_ventas',
      db: 'comercial',
      roles: [
        { role: 'readWrite', db: 'comercial' }
      ]
    }
  ]
}
```

**Segunda instantánea:**

```javascript
{
  momento: ISODate('2026-11-17T06:38:23.099Z'),
  tomada_por: [
    { user: 'admin', db: 'admin' }
  ],
  usuarios: [
    {
      user: 'app_ventas',
      db: 'comercial',
      roles: [
        { role: 'readWrite', db: 'comercial' },
        { role: 'dbAdmin', db: 'comercial' }
      ]
    }
  ]
}
```

### Comparación de resultados

| Pregunta | Resultado |
|---|---|
| ¿Cambiaron los privilegios de `app_ventas`? | Sí |
| ¿Qué rol se agregó? | `dbAdmin` |
| ¿Quién lo agregó? | Las instantáneas no permiten identificarlo directamente |
| ¿Cuándo exactamente? | No se conoce el momento exacto; ocurrió entre ambas instantáneas |

Las instantáneas muestran que el cambio ocurrió entre las `06:32:54` y las `06:38:23` UTC del 17 de noviembre de 2026.

Aunque ambas fueron tomadas por `admin`, esto no demuestra por sí solo que ese usuario haya realizado el cambio de privilegios.

## 5. Restablecimiento de la configuración

Después de comprobar la modificación se retiró el rol adicional:

```javascript
db.revokeRolesFromUser("app_ventas", [
  { role: "dbAdmin", db: "comercial" }
])
```

Resultado:

```javascript
{ ok: 1 }
```

Posteriormente se restableció el perfilador al nivel 1 con el filtro de la Actividad 4:

```javascript
db.setProfilingLevel(1, {
  filter: {
    op: { $in: ["insert", "update", "remove"] }
  }
})
```

El comando devolvió `ok: 1` y se realizó la verificación de la configuración.

De esta manera se restablecieron los permisos originales de `app_ventas` y la configuración utilizada antes de comenzar la actividad.

## 6. Preguntas de la actividad

### 1. ¿Por qué un cambio de privilegios es uno de los eventos auditables más importantes?

Porque los privilegios determinan qué acciones puede realizar cada usuario dentro de la base de datos.

Si alguien recibe permisos que no necesita, podría acceder a información restringida, modificar datos o realizar tareas administrativas sin autorización.

Por eso es importante registrar estos cambios, ya que permiten detectar modificaciones indebidas y comprobar si se está respetando el principio de mínimo privilegio.

### 2. ¿Con qué frecuencia tomarías instantáneas? ¿Qué factores influyen?

Considero que las instantáneas deberían realizarse diariamente y también después de cambios importantes en los permisos.

La frecuencia dependería de la cantidad de usuarios, la sensibilidad de la información, los riesgos de seguridad y la frecuencia con la que se modifican los privilegios.

En una organización que maneja información sensible o realiza muchos cambios de permisos, sería conveniente tomar instantáneas con mayor frecuencia y conservarlas de manera segura.

### 3. ¿Quién debería poder escribir en auditoria.instantaneas_privilegios?

Solamente un usuario o proceso autorizado que tenga la responsabilidad de administrar la auditoría.

Los usuarios de aplicaciones, como `app_ventas`, no deberían tener permisos para modificar o eliminar estas instantáneas, porque podrían alterar la evidencia de los cambios realizados.

También sería conveniente separar los permisos de administración de los permisos de auditoría, para reducir el riesgo de manipulación de los registros.

### 4. Redacta en tres líneas cómo comunicarías esta limitación a Dirección.

Se identificó que MongoDB Community no mostró evidencia directa del cambio de privilegios en los registros consultados.
Como medida compensatoria, se utilizaron instantáneas que permitieron comprobar qué permisos cambiaron, aunque no quién realizó la modificación.
Se recomienda implementar controles adicionales de auditoría y restringir el acceso a los registros para mejorar la trazabilidad.

## 7. Análisis

Durante esta actividad comprobé que un cambio de privilegios puede realizarse correctamente sin que aparezca evidencia directa en el perfilador o en la bitácora consultada.

Primero guardé los permisos originales de `app_ventas` y después agregué el rol `dbAdmin`. Aunque el cambio se realizó correctamente, las consultas de búsqueda devolvieron cero registros.

Al comparar las dos instantáneas pude comprobar que el usuario pasó de tener solamente `readWrite` a tener también `dbAdmin`.

Sin embargo, las instantáneas no permiten saber exactamente quién realizó el cambio ni el momento preciso en que ocurrió. Solamente muestran el estado de los permisos en dos momentos diferentes.

Esto me permitió comprender que las instantáneas son útiles como control compensatorio, pero no sustituyen un mecanismo de auditoría que registre directamente las acciones administrativas.

## 8. Conclusión

Esta actividad me permitió comprender la importancia de auditar los cambios de privilegios, ya que estos determinan el nivel de acceso que tienen los usuarios a la información.

Aprendí que no siempre es suficiente revisar el perfilador o la bitácora, porque algunas operaciones administrativas pueden no aparecer en las consultas realizadas.

También comprendí que comparar instantáneas ayuda a detectar modificaciones, aunque tiene limitaciones para identificar al responsable y conocer el momento exacto del cambio.

Por eso considero importante complementar los registros de MongoDB con controles de acceso y mecanismos adicionales de auditoría.
