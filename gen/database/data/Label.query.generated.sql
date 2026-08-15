-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for Label (app.label)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.label-select',
    'SELECT
        app.label.id,
            label.name,
            label.is_active,
            label.created_by,
            label.last_updated,
            label.last_updated_by,
            label.txn_id
    FROM app.label
    WHERE app.label.is_active = 1
    ORDER BY app.label.id;',
    'Select all Label records with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.label-get',
    'SELECT
        app.label.id,
            label.name,
            label.is_active,
            label.created_by,
            label.last_updated,
            label.last_updated_by,
            label.txn_id
    FROM app.label
    WHERE app.label.id = ^(id) AND app.label.is_active = 1;',
    'Select single Label record by ID with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.label-get-by-rwk',
    'SELECT
        app.label.id,
            label.name,
            label.is_active,
            label.created_by,
            label.last_updated,
            label.last_updated_by,
            label.txn_id
    FROM app.label
    WHERE label.name = ^(name) AND app.label.is_active = 1;',
    'Select single Label record by RWK columns with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.label-get-history',
    'SELECT
        app.label.*
    FROM app.label
    WHERE app.label.id = ^(id)
    ORDER BY app.label.txn_id DESC;',
    'Select all history records for Label by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        