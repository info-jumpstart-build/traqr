-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for LinkType (app.link_type)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.link_type-select',
    'SELECT
        app.link_type.id,
            link_type.name,
            link_type.is_active,
            link_type.created_by,
            link_type.last_updated,
            link_type.last_updated_by,
            link_type.txn_id
    FROM app.link_type
    WHERE app.link_type.is_active = 1
    ORDER BY app.link_type.id;',
    'Select all LinkType records with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.link_type-get',
    'SELECT
        app.link_type.id,
            link_type.name,
            link_type.is_active,
            link_type.created_by,
            link_type.last_updated,
            link_type.last_updated_by,
            link_type.txn_id
    FROM app.link_type
    WHERE app.link_type.id = ^(id) AND app.link_type.is_active = 1;',
    'Select single LinkType record by ID with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.link_type-get-by-rwk',
    'SELECT
        app.link_type.id,
            link_type.name,
            link_type.is_active,
            link_type.created_by,
            link_type.last_updated,
            link_type.last_updated_by,
            link_type.txn_id
    FROM app.link_type
    WHERE link_type.name = ^(name) AND app.link_type.is_active = 1;',
    'Select single LinkType record by RWK columns with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.link_type-get-history',
    'SELECT
        app.link_type.*
    FROM app.link_type
    WHERE app.link_type.id = ^(id)
    ORDER BY app.link_type.txn_id DESC;',
    'Select all history records for LinkType by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        