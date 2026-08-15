-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for Priority (app.priority)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.priority-select',
    'SELECT
        app.priority.id,
            priority.name,
            priority.is_active,
            priority.created_by,
            priority.last_updated,
            priority.last_updated_by,
            priority.txn_id
    FROM app.priority
    WHERE app.priority.is_active = 1
    ORDER BY app.priority.id;',
    'Select all Priority records with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.priority-get',
    'SELECT
        app.priority.id,
            priority.name,
            priority.is_active,
            priority.created_by,
            priority.last_updated,
            priority.last_updated_by,
            priority.txn_id
    FROM app.priority
    WHERE app.priority.id = ^(id) AND app.priority.is_active = 1;',
    'Select single Priority record by ID with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.priority-get-by-rwk',
    'SELECT
        app.priority.id,
            priority.name,
            priority.is_active,
            priority.created_by,
            priority.last_updated,
            priority.last_updated_by,
            priority.txn_id
    FROM app.priority
    WHERE priority.name = ^(name) AND app.priority.is_active = 1;',
    'Select single Priority record by RWK columns with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.priority-get-history',
    'SELECT
        app.priority.*
    FROM app.priority
    WHERE app.priority.id = ^(id)
    ORDER BY app.priority.txn_id DESC;',
    'Select all history records for Priority by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        