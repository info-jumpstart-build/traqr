-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for BoardType (app.board_type)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.board_type-select',
    'SELECT
        app.board_type.id,
            board_type.name,
            board_type.is_active,
            board_type.created_by,
            board_type.last_updated,
            board_type.last_updated_by,
            board_type.txn_id
    FROM app.board_type
    WHERE app.board_type.is_active = 1
    ORDER BY app.board_type.id;',
    'Select all BoardType records with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.board_type-get',
    'SELECT
        app.board_type.id,
            board_type.name,
            board_type.is_active,
            board_type.created_by,
            board_type.last_updated,
            board_type.last_updated_by,
            board_type.txn_id
    FROM app.board_type
    WHERE app.board_type.id = ^(id) AND app.board_type.is_active = 1;',
    'Select single BoardType record by ID with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.board_type-get-by-rwk',
    'SELECT
        app.board_type.id,
            board_type.name,
            board_type.is_active,
            board_type.created_by,
            board_type.last_updated,
            board_type.last_updated_by,
            board_type.txn_id
    FROM app.board_type
    WHERE board_type.name = ^(name) AND app.board_type.is_active = 1;',
    'Select single BoardType record by RWK columns with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.board_type-get-history',
    'SELECT
        app.board_type.*
    FROM app.board_type
    WHERE app.board_type.id = ^(id)
    ORDER BY app.board_type.txn_id DESC;',
    'Select all history records for BoardType by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        