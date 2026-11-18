
# LAB-02 — Trazabilidad en MongoDB Community

## Objetivo

Identificar los mecanismos de trazabilidad disponibles en MongoDB Community, configurar el perfilador, interpretar la bitácora del servidor y reconocer las limitaciones de esta edición respecto a la auditoría de seguridad.

## Entorno de trabajo

- Sistema operativo: Windows.
- Despliegue: instalación local como servicio de Windows.
- MongoDB Community: 8.0.4.
- Mongosh: 2.14.2.
- Base de datos: comercial.
- Colección principal: clientes.
- Autenticación: habilitada.
- Puerto: 27017.

## Actividades realizadas

1. Identificación de la edición y sus limitaciones.
2. Incidente sin perfilado.
3. Activación del perfilador.
4. Reducción del volumen mediante filtros.
5. Registro de accesos exitosos y fallidos.
6. Correlación de cambios de configuración.
7. Cambios de privilegios y control compensatorio.
8. Conservación e integridad de evidencias.
9. Comparación de escenarios.
10. Respuesta a Dirección.

## Estructura del laboratorio

```text
LAB2-UNIDAD3/
├── README.md
├── informe.md
├── EVIDENCIAS/
│   ├── 01-edicion-y-limitacion.md
│   ├── 02-incidente-sin-perfilado.md
│   ├── 03-perfilador.md
│   ├── 04-filtro.md
│   ├── 05-accesos-mongod.md
│   ├── 06-correlacion.md
│   ├── 07-privilegios-control-compensatorio.md
│   ├── 08-conservacion.md
│   ├── 09-comparacion.md
│   ├── 10-respuesta-direccion.md
│   ├── system-profile.json
│   ├── system-profile-conservacion.json
│   ├── bitacora-mongod.log
│   ├── mongod-original.log
│   └── hashes.sha256
└── scripts/
    └── comandos-mongosh.js
```

## Resultados

Durante el laboratorio se comprobó que MongoDB Community permite obtener información sobre las operaciones realizadas mediante el perfilador y la bitácora del servidor. Sin embargo, estos mecanismos tienen limitaciones y no sustituyen a la auditoría nativa.

Se utilizaron instantáneas de privilegios como control compensatorio para detectar cambios en los roles de los usuarios. También se exportaron las evidencias y se verificó la integridad de los archivos de conservación mediante SHA-256.

## Conclusión

Esta práctica permitió comprender la importancia de la trazabilidad en la administración de bases de datos, así como reconocer las limitaciones de las herramientas disponibles en MongoDB Community y la necesidad de implementar controles adicionales.
