-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for Role (app.role)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.role-select',
    'SELECT
        app.role.id,
            role.name,
            role.is_active,
            role.created_by,
            role.last_updated,
            role.last_updated_by,
            role.txn_id
    FROM app.role
    WHERE app.role.is_active = 1
    ORDER BY app.role.id;',
    'Select all Role records with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.role-get',
    'SELECT
        app.role.id,
            role.name,
            role.is_active,
            role.created_by,
            role.last_updated,
            role.last_updated_by,
            role.txn_id
    FROM app.role
    WHERE app.role.id = ^(id) AND app.role.is_active = 1;',
    'Select single Role record by ID with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.role-get-by-rwk',
    'SELECT
        app.role.id,
            role.name,
            role.is_active,
            role.created_by,
            role.last_updated,
            role.last_updated_by,
            role.txn_id
    FROM app.role
    WHERE role.name = ^(name) AND app.role.is_active = 1;',
    'Select single Role record by RWK columns with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.role-get-history',
    'SELECT
        app.role.*
    FROM app.role
    WHERE app.role.id = ^(id)
    ORDER BY app.role.txn_id DESC;',
    'Select all history records for Role by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        