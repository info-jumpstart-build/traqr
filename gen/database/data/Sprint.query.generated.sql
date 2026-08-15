-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for Sprint (app.sprint)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.sprint-select',
    'SELECT
        app.sprint.id,
            sprint.project_id,
            sprint.name,
            sprint.goal,
            sprint.start_date,
            sprint.end_date,
            sprint.status_id,
            sprint.is_active,
            sprint.created_by,
            sprint.last_updated,
            sprint.last_updated_by,
            sprint.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            status.name AS status_name
    FROM app.sprint
        LEFT JOIN app.project project ON sprint.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.sprint_status status ON sprint.status_id = status.id AND status.is_active = 1
    WHERE app.sprint.is_active = 1
    ORDER BY app.sprint.id;',
    'Select all Sprint records with related Project, SprintStatus information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.sprint-get',
    'SELECT
        app.sprint.id,
            sprint.project_id,
            sprint.name,
            sprint.goal,
            sprint.start_date,
            sprint.end_date,
            sprint.status_id,
            sprint.is_active,
            sprint.created_by,
            sprint.last_updated,
            sprint.last_updated_by,
            sprint.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            status.name AS status_name
    FROM app.sprint
        LEFT JOIN app.project project ON sprint.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.sprint_status status ON sprint.status_id = status.id AND status.is_active = 1
    WHERE app.sprint.id = ^(id) AND app.sprint.is_active = 1;',
    'Select single Sprint record by ID with related Project, SprintStatus information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.sprint-get-by-rwk',
    'SELECT
        app.sprint.id,
            sprint.project_id,
            sprint.name,
            sprint.goal,
            sprint.start_date,
            sprint.end_date,
            sprint.status_id,
            sprint.is_active,
            sprint.created_by,
            sprint.last_updated,
            sprint.last_updated_by,
            sprint.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            status.name AS status_name
    FROM app.sprint
        LEFT JOIN app.project project ON sprint.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.sprint_status status ON sprint.status_id = status.id AND status.is_active = 1
    WHERE sprint.project_id = ^(project_id) AND sprint.name = ^(name) AND app.sprint.is_active = 1;',
    'Select single Sprint record by RWK columns with related Project, SprintStatus information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.sprint-get-history',
    'SELECT
        app.sprint.*
    FROM app.sprint
    WHERE app.sprint.id = ^(id)
    ORDER BY app.sprint.txn_id DESC;',
    'Select all history records for Sprint by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        