-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for Comment (app.comment)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.comment-select',
    'SELECT
        app.comment.id,
            comment.task_id,
            comment.author_id,
            comment.body,
            comment.is_active,
            comment.created_by,
            comment.last_updated,
            comment.last_updated_by,
            comment.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            author.team_id AS author_team_id,
            author.first_name AS author_first_name,
            author.last_name AS author_last_name
    FROM app.comment
        LEFT JOIN app.task task ON comment.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.member author ON comment.author_id = author.id AND author.is_active = 1
    WHERE app.comment.is_active = 1
    ORDER BY app.comment.id;',
    'Select all Comment records with related Task, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.comment-get',
    'SELECT
        app.comment.id,
            comment.task_id,
            comment.author_id,
            comment.body,
            comment.is_active,
            comment.created_by,
            comment.last_updated,
            comment.last_updated_by,
            comment.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            author.team_id AS author_team_id,
            author.first_name AS author_first_name,
            author.last_name AS author_last_name
    FROM app.comment
        LEFT JOIN app.task task ON comment.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.member author ON comment.author_id = author.id AND author.is_active = 1
    WHERE app.comment.id = ^(id) AND app.comment.is_active = 1;',
    'Select single Comment record by ID with related Task, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.comment-get-by-rwk',
    'SELECT
        app.comment.id,
            comment.task_id,
            comment.author_id,
            comment.body,
            comment.is_active,
            comment.created_by,
            comment.last_updated,
            comment.last_updated_by,
            comment.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            author.team_id AS author_team_id,
            author.first_name AS author_first_name,
            author.last_name AS author_last_name
    FROM app.comment
        LEFT JOIN app.task task ON comment.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.member author ON comment.author_id = author.id AND author.is_active = 1
    WHERE comment.task_id = ^(task_id) AND app.comment.is_active = 1;',
    'Select single Comment record by RWK columns with related Task, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.comment-get-history',
    'SELECT
        app.comment.*
    FROM app.comment
    WHERE app.comment.id = ^(id)
    ORDER BY app.comment.txn_id DESC;',
    'Select all history records for Comment by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        