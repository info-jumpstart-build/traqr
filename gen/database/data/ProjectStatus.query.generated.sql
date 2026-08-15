-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for ProjectStatus (app.project_status)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.project_status-select',
    'SELECT
        app.project_status.id,
            project_status.name,
            project_status.is_active,
            project_status.created_by,
            project_status.last_updated,
            project_status.last_updated_by,
            project_status.txn_id
    FROM app.project_status
    WHERE app.project_status.is_active = 1
    ORDER BY app.project_status.id;',
    'Select all ProjectStatus records with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.project_status-get',
    'SELECT
        app.project_status.id,
            project_status.name,
            project_status.is_active,
            project_status.created_by,
            project_status.last_updated,
            project_status.last_updated_by,
            project_status.txn_id
    FROM app.project_status
    WHERE app.project_status.id = ^(id) AND app.project_status.is_active = 1;',
    'Select single ProjectStatus record by ID with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.project_status-get-by-rwk',
    'SELECT
        app.project_status.id,
            project_status.name,
            project_status.is_active,
            project_status.created_by,
            project_status.last_updated,
            project_status.last_updated_by,
            project_status.txn_id
    FROM app.project_status
    WHERE project_status.name = ^(name) AND app.project_status.is_active = 1;',
    'Select single ProjectStatus record by RWK columns with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.project_status-get-history',
    'SELECT
        app.project_status.*
    FROM app.project_status
    WHERE app.project_status.id = ^(id)
    ORDER BY app.project_status.txn_id DESC;',
    'Select all history records for ProjectStatus by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        