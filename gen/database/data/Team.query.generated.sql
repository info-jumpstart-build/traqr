-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for Team (app.team)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.team-select',
    'SELECT
        app.team.id,
            team.name,
            team.description,
            team.is_active,
            team.created_by,
            team.last_updated,
            team.last_updated_by,
            team.txn_id
    FROM app.team
    WHERE app.team.is_active = 1
    ORDER BY app.team.id;',
    'Select all Team records with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.team-get',
    'SELECT
        app.team.id,
            team.name,
            team.description,
            team.is_active,
            team.created_by,
            team.last_updated,
            team.last_updated_by,
            team.txn_id
    FROM app.team
    WHERE app.team.id = ^(id) AND app.team.is_active = 1;',
    'Select single Team record by ID with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.team-get-by-rwk',
    'SELECT
        app.team.id,
            team.name,
            team.description,
            team.is_active,
            team.created_by,
            team.last_updated,
            team.last_updated_by,
            team.txn_id
    FROM app.team
    WHERE team.name = ^(name) AND app.team.is_active = 1;',
    'Select single Team record by RWK columns with related  information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.team-get-history',
    'SELECT
        app.team.*
    FROM app.team
    WHERE app.team.id = ^(id)
    ORDER BY app.team.txn_id DESC;',
    'Select all history records for Team by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        