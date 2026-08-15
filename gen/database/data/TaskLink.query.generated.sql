-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for TaskLink (app.task_link)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task_link-select',
    'SELECT
        app.task_link.id,
            task_link.task_id,
            task_link.related_task_id,
            task_link.link_type_id,
            task_link.is_active,
            task_link.created_by,
            task_link.last_updated,
            task_link.last_updated_by,
            task_link.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            related_task.project_id AS related_task_project_id,
            related_task.title AS related_task_title,
            link_type.name AS link_type_name
    FROM app.task_link
        LEFT JOIN app.task task ON task_link.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.task related_task ON task_link.related_task_id = related_task.id AND related_task.is_active = 1
        LEFT JOIN app.link_type link_type ON task_link.link_type_id = link_type.id AND link_type.is_active = 1
    WHERE app.task_link.is_active = 1
    ORDER BY app.task_link.id;',
    'Select all TaskLink records with related Task, Task, LinkType information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task_link-get',
    'SELECT
        app.task_link.id,
            task_link.task_id,
            task_link.related_task_id,
            task_link.link_type_id,
            task_link.is_active,
            task_link.created_by,
            task_link.last_updated,
            task_link.last_updated_by,
            task_link.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            related_task.project_id AS related_task_project_id,
            related_task.title AS related_task_title,
            link_type.name AS link_type_name
    FROM app.task_link
        LEFT JOIN app.task task ON task_link.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.task related_task ON task_link.related_task_id = related_task.id AND related_task.is_active = 1
        LEFT JOIN app.link_type link_type ON task_link.link_type_id = link_type.id AND link_type.is_active = 1
    WHERE app.task_link.id = ^(id) AND app.task_link.is_active = 1;',
    'Select single TaskLink record by ID with related Task, Task, LinkType information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task_link-get-by-rwk',
    'SELECT
        app.task_link.id,
            task_link.task_id,
            task_link.related_task_id,
            task_link.link_type_id,
            task_link.is_active,
            task_link.created_by,
            task_link.last_updated,
            task_link.last_updated_by,
            task_link.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            related_task.project_id AS related_task_project_id,
            related_task.title AS related_task_title,
            link_type.name AS link_type_name
    FROM app.task_link
        LEFT JOIN app.task task ON task_link.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.task related_task ON task_link.related_task_id = related_task.id AND related_task.is_active = 1
        LEFT JOIN app.link_type link_type ON task_link.link_type_id = link_type.id AND link_type.is_active = 1
    WHERE task_link.task_id = ^(task_id) AND task_link.related_task_id = ^(related_task_id) AND app.task_link.is_active = 1;',
    'Select single TaskLink record by RWK columns with related Task, Task, LinkType information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task_link-get-history',
    'SELECT
        app.task_link.*
    FROM app.task_link
    WHERE app.task_link.id = ^(id)
    ORDER BY app.task_link.txn_id DESC;',
    'Select all history records for TaskLink by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        