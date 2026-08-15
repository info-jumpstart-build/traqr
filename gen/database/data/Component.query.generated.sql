-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for Component (app.component)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.component-select',
    'SELECT
        app.component.id,
            component.project_id,
            component.name,
            component.description,
            component.default_assignee_id,
            component.is_active,
            component.created_by,
            component.last_updated,
            component.last_updated_by,
            component.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            default_assignee.team_id AS default_assignee_team_id,
            default_assignee.first_name AS default_assignee_first_name,
            default_assignee.last_name AS default_assignee_last_name
    FROM app.component
        LEFT JOIN app.project project ON component.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.member default_assignee ON component.default_assignee_id = default_assignee.id AND default_assignee.is_active = 1
    WHERE app.component.is_active = 1
    ORDER BY app.component.id;',
    'Select all Component records with related Project, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.component-get',
    'SELECT
        app.component.id,
            component.project_id,
            component.name,
            component.description,
            component.default_assignee_id,
            component.is_active,
            component.created_by,
            component.last_updated,
            component.last_updated_by,
            component.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            default_assignee.team_id AS default_assignee_team_id,
            default_assignee.first_name AS default_assignee_first_name,
            default_assignee.last_name AS default_assignee_last_name
    FROM app.component
        LEFT JOIN app.project project ON component.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.member default_assignee ON component.default_assignee_id = default_assignee.id AND default_assignee.is_active = 1
    WHERE app.component.id = ^(id) AND app.component.is_active = 1;',
    'Select single Component record by ID with related Project, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.component-get-by-rwk',
    'SELECT
        app.component.id,
            component.project_id,
            component.name,
            component.description,
            component.default_assignee_id,
            component.is_active,
            component.created_by,
            component.last_updated,
            component.last_updated_by,
            component.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            default_assignee.team_id AS default_assignee_team_id,
            default_assignee.first_name AS default_assignee_first_name,
            default_assignee.last_name AS default_assignee_last_name
    FROM app.component
        LEFT JOIN app.project project ON component.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.member default_assignee ON component.default_assignee_id = default_assignee.id AND default_assignee.is_active = 1
    WHERE component.project_id = ^(project_id) AND component.name = ^(name) AND app.component.is_active = 1;',
    'Select single Component record by RWK columns with related Project, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.component-get-history',
    'SELECT
        app.component.*
    FROM app.component
    WHERE app.component.id = ^(id)
    ORDER BY app.component.txn_id DESC;',
    'Select all history records for Component by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        