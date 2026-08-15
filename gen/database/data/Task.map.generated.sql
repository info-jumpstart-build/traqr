-- =====================================
-- Generate SELECT queries for many-to-many ("map") relationship checklists
-- =====================================


-- =====================================
-- Map-relationship queries for Task (app.task)
-- =====================================

        
-- Map relationship: Label (label), via app.task_label
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task-map-label-label',
    'SELECT
        label.id AS id,
        CONCAT_WS('' '', label.name) AS label,
        CASE WHEN task_label.id IS NOT NULL THEN 1 ELSE 0 END AS mapped
    FROM app.label
    LEFT JOIN app.task_label ON task_label.label_id = label.id AND task_label.task_id = ^(id) AND task_label.is_active = 1
    WHERE label.is_active = 1
    ORDER BY label.id;',
    'Select Label options for Task, flagged as mapped where a task_label row already links them',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            
-- Map relationship: Task (related_task), via app.task_link
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task-map-task-related_task',
    'SELECT
        task.id AS id,
        CONCAT_WS('' '', task.project_id, task.title) AS label,
        CASE WHEN task_link.id IS NOT NULL THEN 1 ELSE 0 END AS mapped
    FROM app.task
    LEFT JOIN app.task_link ON task_link.related_task_id = task.id AND task_link.task_id = ^(id) AND task_link.is_active = 1
    WHERE task.is_active = 1
    ORDER BY task.id;',
    'Select Task options for Task, flagged as mapped where a task_link row already links them',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            
-- Map relationship: Task (task), via app.task_link
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task-map-task-task',
    'SELECT
        task.id AS id,
        CONCAT_WS('' '', task.project_id, task.title) AS label,
        CASE WHEN task_link.id IS NOT NULL THEN 1 ELSE 0 END AS mapped
    FROM app.task
    LEFT JOIN app.task_link ON task_link.task_id = task.id AND task_link.related_task_id = ^(id) AND task_link.is_active = 1
    WHERE task.is_active = 1
    ORDER BY task.id;',
    'Select Task options for Task, flagged as mapped where a task_link row already links them',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            
-- Map relationship: Member (member), via app.task_watcher
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task-map-member-member',
    'SELECT
        member.id AS id,
        CONCAT_WS('' '', member.team_id, member.first_name, member.last_name) AS label,
        CASE WHEN task_watcher.id IS NOT NULL THEN 1 ELSE 0 END AS mapped
    FROM app.member
    LEFT JOIN app.task_watcher ON task_watcher.member_id = member.id AND task_watcher.task_id = ^(id) AND task_watcher.is_active = 1
    WHERE member.is_active = 1
    ORDER BY member.id;',
    'Select Member options for Task, flagged as mapped where a task_watcher row already links them',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            