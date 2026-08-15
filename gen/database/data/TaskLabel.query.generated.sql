-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for TaskLabel (app.task_label)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task_label-select',
    'SELECT
        app.task_label.id,
            task_label.task_id,
            task_label.label_id,
            task_label.is_active,
            task_label.created_by,
            task_label.last_updated,
            task_label.last_updated_by,
            task_label.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            label.name AS label_name
    FROM app.task_label
        LEFT JOIN app.task task ON task_label.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.label label ON task_label.label_id = label.id AND label.is_active = 1
    WHERE app.task_label.is_active = 1
    ORDER BY app.task_label.id;',
    'Select all TaskLabel records with related Task, Label information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task_label-get',
    'SELECT
        app.task_label.id,
            task_label.task_id,
            task_label.label_id,
            task_label.is_active,
            task_label.created_by,
            task_label.last_updated,
            task_label.last_updated_by,
            task_label.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            label.name AS label_name
    FROM app.task_label
        LEFT JOIN app.task task ON task_label.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.label label ON task_label.label_id = label.id AND label.is_active = 1
    WHERE app.task_label.id = ^(id) AND app.task_label.is_active = 1;',
    'Select single TaskLabel record by ID with related Task, Label information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task_label-get-by-rwk',
    'SELECT
        app.task_label.id,
            task_label.task_id,
            task_label.label_id,
            task_label.is_active,
            task_label.created_by,
            task_label.last_updated,
            task_label.last_updated_by,
            task_label.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            label.name AS label_name
    FROM app.task_label
        LEFT JOIN app.task task ON task_label.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.label label ON task_label.label_id = label.id AND label.is_active = 1
    WHERE task_label.task_id = ^(task_id) AND task_label.label_id = ^(label_id) AND app.task_label.is_active = 1;',
    'Select single TaskLabel record by RWK columns with related Task, Label information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task_label-get-history',
    'SELECT
        app.task_label.*
    FROM app.task_label
    WHERE app.task_label.id = ^(id)
    ORDER BY app.task_label.txn_id DESC;',
    'Select all history records for TaskLabel by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        