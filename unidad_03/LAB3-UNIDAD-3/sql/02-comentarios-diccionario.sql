-- Actividad 3: Diccionario de datos operativo

-- Documentacion de la tabla
COMMENT ON TABLE clientes IS
'Clientes de Comercializadora Norte. Propietario: Gerencia Comercial. Custodio: DBA. Clasificacion: confidencial (contiene datos personales).';

-- Documentacion de las columnas
COMMENT ON COLUMN clientes.id IS
'Identificador interno del cliente. Generado por el sistema.';

COMMENT ON COLUMN clientes.nombre IS
'Nombre completo. Dato personal identificador directo.';

COMMENT ON COLUMN clientes.correo IS
'Correo de contacto. Dato personal. Uso: notificaciones al cliente.';

COMMENT ON COLUMN clientes.rfc IS
'RFC del cliente. Dato personal. Uso: facturacion. Cambios auditados en auditoria.cambios_clientes.';

COMMENT ON COLUMN clientes.edad IS
'Edad en años cumplidos. Dato personal. Uso: analitica agregada.';

COMMENT ON COLUMN clientes.telefono IS
'Numero telefonico de contacto. Dato personal. Uso: comunicacion con el cliente.';

COMMENT ON COLUMN clientes.ciudad IS
'Ciudad de residencia del cliente. Uso: analisis geografico.';

COMMENT ON COLUMN clientes.codigo_postal IS
'Codigo postal del domicilio del cliente. Uso: ubicacion geografica.';

COMMENT ON COLUMN clientes.fecha_alta IS
'Fecha de registro del cliente en el sistema.';

COMMENT ON COLUMN clientes.segmento IS
'Clasificacion comercial del cliente. Uso: segmentacion comercial.';

-- Consulta del diccionario
SELECT c.ordinal_position AS pos,
       c.column_name AS columna,
       c.data_type AS tipo,
       c.character_maximum_length AS longitud,
       c.is_nullable AS acepta_nulos,
       c.column_default AS valor_por_defecto,
       col_description('public.clientes'::regclass,
       c.ordinal_position) AS descripcion
FROM information_schema.columns c
WHERE c.table_schema = 'public'
  AND c.table_name = 'clientes'
ORDER BY c.ordinal_position;

-- Verificacion del nivel de registro
SHOW log_statement;

-- Verificacion de los comentarios en la bitacora
SELECT num, linea
FROM dba.bitacora
WHERE linea ILIKE '%COMMENT%'
ORDER BY num;

-- Identificacion de la bitacora activa
SELECT pg_current_logfile();