-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for Worklog (app.worklog)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.worklog-select',
    'SELECT
        app.worklog.id,
            worklog.task_id,
            worklog.member_id,
            worklog.work_date,
            worklog.hours_spent,
            worklog.description,
            worklog.is_active,
            worklog.created_by,
            worklog.last_updated,
            worklog.last_updated_by,
            worklog.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            member.team_id AS member_team_id,
            member.first_name AS member_first_name,
            member.last_name AS member_last_name
    FROM app.worklog
        LEFT JOIN app.task task ON worklog.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.member member ON worklog.member_id = member.id AND member.is_active = 1
    WHERE app.worklog.is_active = 1
    ORDER BY app.worklog.id;',
    'Select all Worklog records with related Task, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.worklog-get',
    'SELECT
        app.worklog.id,
            worklog.task_id,
            worklog.member_id,
            worklog.work_date,
            worklog.hours_spent,
            worklog.description,
            worklog.is_active,
            worklog.created_by,
            worklog.last_updated,
            worklog.last_updated_by,
            worklog.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            member.team_id AS member_team_id,
            member.first_name AS member_first_name,
            member.last_name AS member_last_name
    FROM app.worklog
        LEFT JOIN app.task task ON worklog.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.member member ON worklog.member_id = member.id AND member.is_active = 1
    WHERE app.worklog.id = ^(id) AND app.worklog.is_active = 1;',
    'Select single Worklog record by ID with related Task, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.worklog-get-by-rwk',
    'SELECT
        app.worklog.id,
            worklog.task_id,
            worklog.member_id,
            worklog.work_date,
            worklog.hours_spent,
            worklog.description,
            worklog.is_active,
            worklog.created_by,
            worklog.last_updated,
            worklog.last_updated_by,
            worklog.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            member.team_id AS member_team_id,
            member.first_name AS member_first_name,
            member.last_name AS member_last_name
    FROM app.worklog
        LEFT JOIN app.task task ON worklog.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.member member ON worklog.member_id = member.id AND member.is_active = 1
    WHERE worklog.task_id = ^(task_id) AND worklog.work_date = ^(work_date) AND app.worklog.is_active = 1;',
    'Select single Worklog record by RWK columns with related Task, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.worklog-get-history',
    'SELECT
        app.worklog.*
    FROM app.worklog
    WHERE app.worklog.id = ^(id)
    ORDER BY app.worklog.txn_id DESC;',
    'Select all history records for Worklog by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        