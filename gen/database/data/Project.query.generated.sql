-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for Project (app.project)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.project-select',
    'SELECT
        app.project.id,
            project.team_id,
            project.name,
            project.description,
            project.status_id,
            project.start_date,
            project.target_date,
            project.is_active,
            project.created_by,
            project.last_updated,
            project.last_updated_by,
            project.txn_id,
            team.name AS team_name,
            status.name AS status_name
    FROM app.project
        LEFT JOIN app.team team ON project.team_id = team.id AND team.is_active = 1
        LEFT JOIN app.project_status status ON project.status_id = status.id AND status.is_active = 1
    WHERE app.project.is_active = 1
    ORDER BY app.project.id;',
    'Select all Project records with related Team, ProjectStatus information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.project-get',
    'SELECT
        app.project.id,
            project.team_id,
            project.name,
            project.description,
            project.status_id,
            project.start_date,
            project.target_date,
            project.is_active,
            project.created_by,
            project.last_updated,
            project.last_updated_by,
            project.txn_id,
            team.name AS team_name,
            status.name AS status_name
    FROM app.project
        LEFT JOIN app.team team ON project.team_id = team.id AND team.is_active = 1
        LEFT JOIN app.project_status status ON project.status_id = status.id AND status.is_active = 1
    WHERE app.project.id = ^(id) AND app.project.is_active = 1;',
    'Select single Project record by ID with related Team, ProjectStatus information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.project-get-by-rwk',
    'SELECT
        app.project.id,
            project.team_id,
            project.name,
            project.description,
            project.status_id,
            project.start_date,
            project.target_date,
            project.is_active,
            project.created_by,
            project.last_updated,
            project.last_updated_by,
            project.txn_id,
            team.name AS team_name,
            status.name AS status_name
    FROM app.project
        LEFT JOIN app.team team ON project.team_id = team.id AND team.is_active = 1
        LEFT JOIN app.project_status status ON project.status_id = status.id AND status.is_active = 1
    WHERE project.team_id = ^(team_id) AND project.name = ^(name) AND app.project.is_active = 1;',
    'Select single Project record by RWK columns with related Team, ProjectStatus information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.project-get-history',
    'SELECT
        app.project.*
    FROM app.project
    WHERE app.project.id = ^(id)
    ORDER BY app.project.txn_id DESC;',
    'Select all history records for Project by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        