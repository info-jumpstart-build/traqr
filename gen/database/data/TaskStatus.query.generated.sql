-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for TaskStatus (app.task_status)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task_status-select',
    'SELECT
        app.task_status.id,
            task_status.name,
            task_status.is_active,
            task_status.created_by,
            task_status.last_updated,
            task_status.last_updated_by,
            task_status.txn_id
    FROM app.task_status
    WHERE app.task_status.is_active = 1
    ORDER BY app.task_status.id;',
    'Select all TaskStatus records with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task_status-get',
    'SELECT
        app.task_status.id,
            task_status.name,
            task_status.is_active,
            task_status.created_by,
            task_status.last_updated,
            task_status.last_updated_by,
            task_status.txn_id
    FROM app.task_status
    WHERE app.task_status.id = ^(id) AND app.task_status.is_active = 1;',
    'Select single TaskStatus record by ID with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task_status-get-by-rwk',
    'SELECT
        app.task_status.id,
            task_status.name,
            task_status.is_active,
            task_status.created_by,
            task_status.last_updated,
            task_status.last_updated_by,
            task_status.txn_id
    FROM app.task_status
    WHERE task_status.name = ^(name) AND app.task_status.is_active = 1;',
    'Select single TaskStatus record by RWK columns with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task_status-get-history',
    'SELECT
        app.task_status.*
    FROM app.task_status
    WHERE app.task_status.id = ^(id)
    ORDER BY app.task_status.txn_id DESC;',
    'Select all history records for TaskStatus by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        