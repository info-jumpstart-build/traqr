-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for EpicStatus (app.epic_status)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.epic_status-select',
    'SELECT
        app.epic_status.id,
            epic_status.name,
            epic_status.is_active,
            epic_status.created_by,
            epic_status.last_updated,
            epic_status.last_updated_by,
            epic_status.txn_id
    FROM app.epic_status
    WHERE app.epic_status.is_active = 1
    ORDER BY app.epic_status.id;',
    'Select all EpicStatus records with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.epic_status-get',
    'SELECT
        app.epic_status.id,
            epic_status.name,
            epic_status.is_active,
            epic_status.created_by,
            epic_status.last_updated,
            epic_status.last_updated_by,
            epic_status.txn_id
    FROM app.epic_status
    WHERE app.epic_status.id = ^(id) AND app.epic_status.is_active = 1;',
    'Select single EpicStatus record by ID with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.epic_status-get-by-rwk',
    'SELECT
        app.epic_status.id,
            epic_status.name,
            epic_status.is_active,
            epic_status.created_by,
            epic_status.last_updated,
            epic_status.last_updated_by,
            epic_status.txn_id
    FROM app.epic_status
    WHERE epic_status.name = ^(name) AND app.epic_status.is_active = 1;',
    'Select single EpicStatus record by RWK columns with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.epic_status-get-history',
    'SELECT
        app.epic_status.*
    FROM app.epic_status
    WHERE app.epic_status.id = ^(id)
    ORDER BY app.epic_status.txn_id DESC;',
    'Select all history records for EpicStatus by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        