-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for Epic (app.epic)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.epic-select',
    'SELECT
        app.epic.id,
            epic.project_id,
            epic.name,
            epic.description,
            epic.status_id,
            epic.color,
            epic.start_date,
            epic.target_date,
            epic.is_active,
            epic.created_by,
            epic.last_updated,
            epic.last_updated_by,
            epic.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            status.name AS status_name
    FROM app.epic
        LEFT JOIN app.project project ON epic.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.epic_status status ON epic.status_id = status.id AND status.is_active = 1
    WHERE app.epic.is_active = 1
    ORDER BY app.epic.id;',
    'Select all Epic records with related Project, EpicStatus information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.epic-get',
    'SELECT
        app.epic.id,
            epic.project_id,
            epic.name,
            epic.description,
            epic.status_id,
            epic.color,
            epic.start_date,
            epic.target_date,
            epic.is_active,
            epic.created_by,
            epic.last_updated,
            epic.last_updated_by,
            epic.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            status.name AS status_name
    FROM app.epic
        LEFT JOIN app.project project ON epic.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.epic_status status ON epic.status_id = status.id AND status.is_active = 1
    WHERE app.epic.id = ^(id) AND app.epic.is_active = 1;',
    'Select single Epic record by ID with related Project, EpicStatus information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.epic-get-by-rwk',
    'SELECT
        app.epic.id,
            epic.project_id,
            epic.name,
            epic.description,
            epic.status_id,
            epic.color,
            epic.start_date,
            epic.target_date,
            epic.is_active,
            epic.created_by,
            epic.last_updated,
            epic.last_updated_by,
            epic.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            status.name AS status_name
    FROM app.epic
        LEFT JOIN app.project project ON epic.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.epic_status status ON epic.status_id = status.id AND status.is_active = 1
    WHERE epic.project_id = ^(project_id) AND epic.name = ^(name) AND app.epic.is_active = 1;',
    'Select single Epic record by RWK columns with related Project, EpicStatus information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.epic-get-history',
    'SELECT
        app.epic.*
    FROM app.epic
    WHERE app.epic.id = ^(id)
    ORDER BY app.epic.txn_id DESC;',
    'Select all history records for Epic by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        