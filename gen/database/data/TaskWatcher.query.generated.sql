-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for TaskWatcher (app.task_watcher)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task_watcher-select',
    'SELECT
        app.task_watcher.id,
            task_watcher.task_id,
            task_watcher.member_id,
            task_watcher.is_active,
            task_watcher.created_by,
            task_watcher.last_updated,
            task_watcher.last_updated_by,
            task_watcher.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            member.team_id AS member_team_id,
            member.first_name AS member_first_name,
            member.last_name AS member_last_name
    FROM app.task_watcher
        LEFT JOIN app.task task ON task_watcher.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.member member ON task_watcher.member_id = member.id AND member.is_active = 1
    WHERE app.task_watcher.is_active = 1
    ORDER BY app.task_watcher.id;',
    'Select all TaskWatcher records with related Task, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task_watcher-get',
    'SELECT
        app.task_watcher.id,
            task_watcher.task_id,
            task_watcher.member_id,
            task_watcher.is_active,
            task_watcher.created_by,
            task_watcher.last_updated,
            task_watcher.last_updated_by,
            task_watcher.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            member.team_id AS member_team_id,
            member.first_name AS member_first_name,
            member.last_name AS member_last_name
    FROM app.task_watcher
        LEFT JOIN app.task task ON task_watcher.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.member member ON task_watcher.member_id = member.id AND member.is_active = 1
    WHERE app.task_watcher.id = ^(id) AND app.task_watcher.is_active = 1;',
    'Select single TaskWatcher record by ID with related Task, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task_watcher-get-by-rwk',
    'SELECT
        app.task_watcher.id,
            task_watcher.task_id,
            task_watcher.member_id,
            task_watcher.is_active,
            task_watcher.created_by,
            task_watcher.last_updated,
            task_watcher.last_updated_by,
            task_watcher.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            member.team_id AS member_team_id,
            member.first_name AS member_first_name,
            member.last_name AS member_last_name
    FROM app.task_watcher
        LEFT JOIN app.task task ON task_watcher.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.member member ON task_watcher.member_id = member.id AND member.is_active = 1
    WHERE task_watcher.task_id = ^(task_id) AND task_watcher.member_id = ^(member_id) AND app.task_watcher.is_active = 1;',
    'Select single TaskWatcher record by RWK columns with related Task, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task_watcher-get-history',
    'SELECT
        app.task_watcher.*
    FROM app.task_watcher
    WHERE app.task_watcher.id = ^(id)
    ORDER BY app.task_watcher.txn_id DESC;',
    'Select all history records for TaskWatcher by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        