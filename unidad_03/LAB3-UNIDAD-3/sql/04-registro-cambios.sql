-- Actividad 7: Registro de cambios y conciliación
-- Base de datos: comercial

CREATE SCHEMA gobierno;

REVOKE ALL ON SCHEMA gobierno FROM PUBLIC;

CREATE TABLE gobierno.solicitudes_cambio (
    folio TEXT PRIMARY KEY,
    descripcion TEXT NOT NULL,
    solicitado_por TEXT NOT NULL,
    aprobado_por TEXT,
    ambiente TEXT NOT NULL CHECK (
        ambiente IN ('desarrollo', 'pruebas', 'produccion')
    ),
    fecha_aprobacion TIMESTAMPTZ,
    ventana_inicio TIMESTAMPTZ,
    ventana_fin TIMESTAMPTZ
);

COMMENT ON TABLE gobierno.solicitudes_cambio IS
'Registro de solicitudes de cambio en la base comercial. Propietario: Comité de cambios. Custodio: DBA. Evidencia de POL-06.';

-- Registro de solicitud aprobada

INSERT INTO gobierno.solicitudes_cambio VALUES (
    'CAM-2026-014',
    'Agregar columna canal_alta a clientes',
    'Gerencia Comercial',
    'Comité de cambios',
    'produccion',
    now() - interval '1 day',
    now() - interval '5 minutes',
    now() + interval '1 hour'
);

-- Ejecución del cambio

ALTER TABLE clientes ADD COLUMN canal_alta VARCHAR(20);

COMMENT ON COLUMN clientes.canal_alta IS
'Canal por el que se registró el cliente. Cambio CAM-2026-014.';

-- Verificación de la ventana autorizada

SELECT folio,
       aprobado_por,
       ventana_inicio <= now()
       AND now() <= ventana_fin AS dentro_de_ventana
FROM gobierno.solicitudes_cambio;

-- Extracción de cambios con protección de credenciales

SELECT num,
       substr(linea, 1, 23) AS momento,
       substring(linea FROM 'user=([^, ]+)') AS usuario,
       CASE
           WHEN linea ILIKE '%PASSWORD%'
           THEN '[SENTENCIA CON CREDENCIAL REDACTADA]'
           ELSE substring(linea FROM '(?:statement|sentencia): (.*)')
       END AS sentencia
FROM dba.bitacora
WHERE linea ~* '(statement|sentencia):[[:space:]]*(CREATE|ALTER|DROP|GRANT|REVOKE)'
ORDER BY num;

-- Verificación del cambio en la bitácora

SELECT num, linea
FROM dba.bitacora
WHERE linea ILIKE '%ALTER TABLE clientes ADD COLUMN canal_alta%'
ORDER BY num;

-- Consulta del folio autorizado

SELECT folio, fecha_aprobacion, ventana_inicio, ventana_fin
FROM gobierno.solicitudes_cambio
WHERE folio = 'CAM-2026-014';

-- Inventario de bitácoras

SELECT * FROM pg_ls_logdir()
ORDER BY modification DESC;

-- Estado del disparador

SELECT tgname, tgenabled
FROM pg_trigger
WHERE tgrelid = 'public.clientes'::regclass
AND NOT tgisinternal;

-- Verificación de la columna creada

SELECT column_name,
       data_type,
       character_maximum_length,
       is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'clientes'
AND column_name = 'canal_alta';

-- Total de solicitudes

SELECT COUNT(*) AS total_solicitudes
FROM gobierno.solicitudes_cambio;