-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for SprintStatus (app.sprint_status)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.sprint_status-select',
    'SELECT
        app.sprint_status.id,
            sprint_status.name,
            sprint_status.is_active,
            sprint_status.created_by,
            sprint_status.last_updated,
            sprint_status.last_updated_by,
            sprint_status.txn_id
    FROM app.sprint_status
    WHERE app.sprint_status.is_active = 1
    ORDER BY app.sprint_status.id;',
    'Select all SprintStatus records with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.sprint_status-get',
    'SELECT
        app.sprint_status.id,
            sprint_status.name,
            sprint_status.is_active,
            sprint_status.created_by,
            sprint_status.last_updated,
            sprint_status.last_updated_by,
            sprint_status.txn_id
    FROM app.sprint_status
    WHERE app.sprint_status.id = ^(id) AND app.sprint_status.is_active = 1;',
    'Select single SprintStatus record by ID with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.sprint_status-get-by-rwk',
    'SELECT
        app.sprint_status.id,
            sprint_status.name,
            sprint_status.is_active,
            sprint_status.created_by,
            sprint_status.last_updated,
            sprint_status.last_updated_by,
            sprint_status.txn_id
    FROM app.sprint_status
    WHERE sprint_status.name = ^(name) AND app.sprint_status.is_active = 1;',
    'Select single SprintStatus record by RWK columns with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.sprint_status-get-history',
    'SELECT
        app.sprint_status.*
    FROM app.sprint_status
    WHERE app.sprint_status.id = ^(id)
    ORDER BY app.sprint_status.txn_id DESC;',
    'Select all history records for SprintStatus by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        