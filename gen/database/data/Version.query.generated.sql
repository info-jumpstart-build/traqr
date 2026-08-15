-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for Version (app.version)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.version-select',
    'SELECT
        app.version.id,
            version.project_id,
            version.name,
            version.description,
            version.release_date,
            version.released,
            version.is_active,
            version.created_by,
            version.last_updated,
            version.last_updated_by,
            version.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name
    FROM app.version
        LEFT JOIN app.project project ON version.project_id = project.id AND project.is_active = 1
    WHERE app.version.is_active = 1
    ORDER BY app.version.id;',
    'Select all Version records with related Project information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.version-get',
    'SELECT
        app.version.id,
            version.project_id,
            version.name,
            version.description,
            version.release_date,
            version.released,
            version.is_active,
            version.created_by,
            version.last_updated,
            version.last_updated_by,
            version.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name
    FROM app.version
        LEFT JOIN app.project project ON version.project_id = project.id AND project.is_active = 1
    WHERE app.version.id = ^(id) AND app.version.is_active = 1;',
    'Select single Version record by ID with related Project information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.version-get-by-rwk',
    'SELECT
        app.version.id,
            version.project_id,
            version.name,
            version.description,
            version.release_date,
            version.released,
            version.is_active,
            version.created_by,
            version.last_updated,
            version.last_updated_by,
            version.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name
    FROM app.version
        LEFT JOIN app.project project ON version.project_id = project.id AND project.is_active = 1
    WHERE version.project_id = ^(project_id) AND version.name = ^(name) AND app.version.is_active = 1;',
    'Select single Version record by RWK columns with related Project information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.version-get-history',
    'SELECT
        app.version.*
    FROM app.version
    WHERE app.version.id = ^(id)
    ORDER BY app.version.txn_id DESC;',
    'Select all history records for Version by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        