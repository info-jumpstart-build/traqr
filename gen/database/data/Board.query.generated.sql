-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for Board (app.board)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.board-select',
    'SELECT
        app.board.id,
            board.project_id,
            board.name,
            board.type_id,
            board.is_active,
            board.created_by,
            board.last_updated,
            board.last_updated_by,
            board.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            type.name AS type_name
    FROM app.board
        LEFT JOIN app.project project ON board.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.board_type type ON board.type_id = type.id AND type.is_active = 1
    WHERE app.board.is_active = 1
    ORDER BY app.board.id;',
    'Select all Board records with related Project, BoardType information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.board-get',
    'SELECT
        app.board.id,
            board.project_id,
            board.name,
            board.type_id,
            board.is_active,
            board.created_by,
            board.last_updated,
            board.last_updated_by,
            board.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            type.name AS type_name
    FROM app.board
        LEFT JOIN app.project project ON board.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.board_type type ON board.type_id = type.id AND type.is_active = 1
    WHERE app.board.id = ^(id) AND app.board.is_active = 1;',
    'Select single Board record by ID with related Project, BoardType information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.board-get-by-rwk',
    'SELECT
        app.board.id,
            board.project_id,
            board.name,
            board.type_id,
            board.is_active,
            board.created_by,
            board.last_updated,
            board.last_updated_by,
            board.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            type.name AS type_name
    FROM app.board
        LEFT JOIN app.project project ON board.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.board_type type ON board.type_id = type.id AND type.is_active = 1
    WHERE board.project_id = ^(project_id) AND board.name = ^(name) AND app.board.is_active = 1;',
    'Select single Board record by RWK columns with related Project, BoardType information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.board-get-history',
    'SELECT
        app.board.*
    FROM app.board
    WHERE app.board.id = ^(id)
    ORDER BY app.board.txn_id DESC;',
    'Select all history records for Board by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        