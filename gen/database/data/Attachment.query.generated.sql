-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for Attachment (app.attachment)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.attachment-select',
    'SELECT
        app.attachment.id,
            attachment.task_id,
            attachment.file_name,
            attachment.file_url,
            attachment.uploaded_by,
            attachment.file_size,
            attachment.is_active,
            attachment.created_by,
            attachment.last_updated,
            attachment.last_updated_by,
            attachment.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            uploaded_by.team_id AS uploaded_by_team_id,
            uploaded_by.first_name AS uploaded_by_first_name,
            uploaded_by.last_name AS uploaded_by_last_name
    FROM app.attachment
        LEFT JOIN app.task task ON attachment.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.member uploaded_by ON attachment.uploaded_by = uploaded_by.id AND uploaded_by.is_active = 1
    WHERE app.attachment.is_active = 1
    ORDER BY app.attachment.id;',
    'Select all Attachment records with related Task, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.attachment-get',
    'SELECT
        app.attachment.id,
            attachment.task_id,
            attachment.file_name,
            attachment.file_url,
            attachment.uploaded_by,
            attachment.file_size,
            attachment.is_active,
            attachment.created_by,
            attachment.last_updated,
            attachment.last_updated_by,
            attachment.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            uploaded_by.team_id AS uploaded_by_team_id,
            uploaded_by.first_name AS uploaded_by_first_name,
            uploaded_by.last_name AS uploaded_by_last_name
    FROM app.attachment
        LEFT JOIN app.task task ON attachment.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.member uploaded_by ON attachment.uploaded_by = uploaded_by.id AND uploaded_by.is_active = 1
    WHERE app.attachment.id = ^(id) AND app.attachment.is_active = 1;',
    'Select single Attachment record by ID with related Task, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.attachment-get-by-rwk',
    'SELECT
        app.attachment.id,
            attachment.task_id,
            attachment.file_name,
            attachment.file_url,
            attachment.uploaded_by,
            attachment.file_size,
            attachment.is_active,
            attachment.created_by,
            attachment.last_updated,
            attachment.last_updated_by,
            attachment.txn_id,
            task.project_id AS task_project_id,
            task.title AS task_title,
            uploaded_by.team_id AS uploaded_by_team_id,
            uploaded_by.first_name AS uploaded_by_first_name,
            uploaded_by.last_name AS uploaded_by_last_name
    FROM app.attachment
        LEFT JOIN app.task task ON attachment.task_id = task.id AND task.is_active = 1
        LEFT JOIN app.member uploaded_by ON attachment.uploaded_by = uploaded_by.id AND uploaded_by.is_active = 1
    WHERE attachment.task_id = ^(task_id) AND attachment.file_name = ^(file_name) AND app.attachment.is_active = 1;',
    'Select single Attachment record by RWK columns with related Task, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.attachment-get-history',
    'SELECT
        app.attachment.*
    FROM app.attachment
    WHERE app.attachment.id = ^(id)
    ORDER BY app.attachment.txn_id DESC;',
    'Select all history records for Attachment by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        