
// ======================================================
// LAB-02 — Trazabilidad en MongoDB Community
// Base de datos: comercial
// MongoDB Community 8.0.4
// Despliegue: Windows
// ======================================================

// Archivo de evidencia de comandos.
// No ejecutar todo el archivo de manera automática.
// No contiene contraseñas.

// Seleccionar la base de datos
use comercial

// Función auxiliar para consultar la bitácora
function bitacora() {
    return db.adminCommand({ getLog: "global" })
        .log.map(l => JSON.parse(l))
}

// ======================================================
// ACTIVIDAD 1 — Lo que no existe en esta edición
// Sesión: admin
// ======================================================

db.version()

db.adminCommand({ buildInfo: 1 }).modules

db.serverCmdLineOpts().parsed

// ======================================================
// ACTIVIDAD 2 — Incidente sin perfilado
// ======================================================

// Sesión: admin
db.getProfilingStatus()

// Sesión: app_ventas
db.clientes.updateOne(
    { _id: 3 },
    { $set: { rfc: "GAMA780912XXX" } }
)

// Sesión: admin
db.system.profile.countDocuments()

bitacora().filter(
    e => JSON.stringify(e).includes("GAMA780912XXX")
).length

bitacora().filter(
    e => JSON.stringify(e).includes("app-ventas-web")
).map(e => ({
    t: e.t,
    c: e.c,
    ctx: e.ctx,
    msg: e.msg
}))

// ======================================================
// ACTIVIDAD 3 — Activar el perfilador
// ======================================================

// Sesión: admin
db.setProfilingLevel(2)

db.getProfilingStatus()

// Sesión: app_ventas
db.clientes.find(
    { ciudad: "Culiacán" },
    { nombre: 1, ciudad: 1 }
).toArray()

db.clientes.updateOne(
    { _id: 3 },
    { $set: { rfc: "GAMA780912XYZ" } }
)

db.clientes.deleteOne({ _id: 2 })

// Sesión: admin
db.system.profile.find(
    { ns: "comercial.clientes" },
    {
        op: 1,
        ns: 1,
        command: 1,
        user: 1,
        client: 1,
        appName: 1,
        ts: 1,
        millis: 1,
        nreturned: 1,
        docsExamined: 1,
        nModified: 1,
        ndeleted: 1
    }
).sort({ ts: 1 })

// ======================================================
// ACTIVIDAD 4 — Reducir el volumen con un filtro
// ======================================================

// Sesión: admin
db.setProfilingLevel(0)

// Se exportaron los registros antes de eliminar la colección.
db.system.profile.drop()

db.setProfilingLevel(1, {
    filter: {
        op: { $in: ["insert", "update", "remove"] }
    }
})

db.getProfilingStatus()

// Actualización realizada inicialmente como admin
db.clientes.updateOne(
    { _id: 1 },
    { $set: { telefono: "6670000000" } }
)

// Sesión: app_ventas
db.clientes.find({ _id: 1 }).toArray()

db.clientes.updateOne(
    { _id: 1 },
    { $set: { telefono: "6670000001" } }
)

// Sesión: admin
db.system.profile.find({}, {
    op: 1,
    ns: 1,
    user: 1,
    appName: 1,
    "command.q": 1,
    "command.u": 1,
    ts: 1
})

// ======================================================
// ACTIVIDAD 5 — Accesos en la bitácora
// ======================================================

// Desde CMD se realizaron dos pruebas de autenticación:
// 1. Acceso con contraseña incorrecta.
// 2. Acceso con usuario inexistente.

// Sesión: admin
bitacora()
    .filter(e =>
        e.c === "ACCESS" &&
        e.msg === "Failed to authenticate"
    )
    .map(e => ({
        t: e.t,
        id: e.id,
        ctx: e.ctx,
        user: e.attr.user,
        client: e.attr.client,
        error: e.attr.error,
        result: e.attr.result,
        app: e.attr?.doc?.application?.name
    }))

// Cantidad de eventos fallidos
bitacora().filter(
    e => e.msg === "Failed to authenticate"
).length

// Último acceso exitoso de app_ventas
bitacora()
    .filter(e =>
        e.msg === "Successfully authenticated" &&
        e.attr.user === "app_ventas"
    )
    .slice(-1)
    .map(e => ({
        t: e.t,
        id: e.id,
        ctx: e.ctx,
        client: e.attr.client,
        result: e.attr.result,
        app: e.attr?.doc?.application?.name
    }))

// ======================================================
// ACTIVIDAD 6 — Correlación de eventos
// Sesión: admin
// ======================================================

// Identificar cambios del perfilador
bitacora()
    .filter(e => e.msg === "Profiler settings changed")
    .map(e => ({
        t: e.t,
        ctx: e.ctx,
        msg: e.msg,
        attr: e.attr
    }))

// Relacionar el contexto observado con la autenticación
bitacora()
    .filter(e =>
        e.ctx === "conn24" &&
        e.msg === "Successfully authenticated"
    )
    .map(e => ({
        t: e.t,
        ctx: e.ctx,
        user: e.attr.user,
        db: e.attr.db,
        client: e.attr.client
    }))

// ======================================================
// ACTIVIDAD 7 — Cambios de privilegios
// Sesión: admin
// ======================================================

// Primera instantánea de privilegios
db.getSiblingDB("auditoria")
    .instantaneas_privilegios.insertOne({
        momento: new Date(),
        tomada_por: db.runCommand({
            connectionStatus: 1
        }).authInfo.authenticatedUsers,
        usuarios: db.getUsers().users.map(u => ({
            user: u.user,
            db: u.db,
            roles: u.roles
        }))
    })

// Activar el nivel 2
db.setProfilingLevel(2)

// Eliminar el filtro anterior
db.setProfilingLevel(2, {
    filter: "unset"
})

db.getProfilingStatus()

// Otorgar un privilegio adicional
db.grantRolesToUser("app_ventas", [
    { role: "dbAdmin", db: "comercial" }
])

// Buscar evidencia en el perfilador
db.system.profile.countDocuments({
    "command.grantRolesToUser": {
        $exists: true
    }
})

// Buscar evidencia en la bitácora
bitacora().filter(
    e => JSON.stringify(e).includes("grantRoles")
).length

// Segunda instantánea de privilegios
db.getSiblingDB("auditoria")
    .instantaneas_privilegios.insertOne({
        momento: new Date(),
        tomada_por: db.runCommand({
            connectionStatus: 1
        }).authInfo.authenticatedUsers,
        usuarios: db.getUsers().users.map(u => ({
            user: u.user,
            db: u.db,
            roles: u.roles
        }))
    })

// Comparar las instantáneas
db.getSiblingDB("auditoria")
    .instantaneas_privilegios.find(
        {},
        { _id: 0 }
    ).sort({ momento: 1 })

// Revocar el privilegio adicional
db.revokeRolesFromUser("app_ventas", [
    { role: "dbAdmin", db: "comercial" }
])

// Restablecer el filtro
db.setProfilingLevel(1, {
    filter: {
        op: { $in: ["insert", "update", "remove"] }
    }
})

db.getProfilingStatus()

// ======================================================
// ACTIVIDAD 8 — Conservación de evidencias
// Sesión: admin
// ======================================================

// Se reinició el servicio MongoDB en Windows.

// Verificar el nivel después del reinicio
db.getProfilingStatus()

// Consultar los documentos conservados
db.system.profile.countDocuments()

// Consultar los eventos en memoria
db.adminCommand({ getLog: "global" }).log.length

// Consultar la configuración del servidor
db.serverCmdLineOpts().parsed

// Expresión utilizada para exportar system.profile
EJSON.stringify(
    db.system.profile.find({}, {
        op: 1,
        ns: 1,
        user: 1,
        client: 1,
        appName: 1,
        ts: 1,
        "command.q": 1,
        "command.u": 1
    }).toArray(),
    null,
    2
)

// Expresión utilizada para exportar la bitácora
db.adminCommand({ getLog: "global" }).log.join("\n")

// Desde CMD se generaron los siguientes archivos:
// EVIDENCIAS/system-profile-conservacion.json
// EVIDENCIAS/bitacora-mongod.log
// EVIDENCIAS/mongod-original.log
// EVIDENCIAS/hashes.sha256

// Se verificó la integridad de los tres archivos
// utilizando Get-FileHash con SHA-256.

// ======================================================
// ACTIVIDAD 9 — Comparación de escenarios
// Documentada en 09-comparacion.md.
// No requiere comandos adicionales.
// ======================================================

// ======================================================
// ACTIVIDAD 10 — Respuesta a Dirección
// Documentada en 10-respuesta-direccion.md.
// No requiere comandos adicionales.
// ======================================================

// FIN DEL ARCHIVO
