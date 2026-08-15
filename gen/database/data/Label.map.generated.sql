-- =====================================
-- Generate SELECT queries for many-to-many ("map") relationship checklists
-- =====================================


-- =====================================
-- Map-relationship queries for Label (app.label)
-- =====================================

        
-- Map relationship: Task (task), via app.task_label
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.label-map-task-task',
    'SELECT
        task.id AS id,
        CONCAT_WS('' '', task.project_id, task.title) AS label,
        CASE WHEN task_label.id IS NOT NULL THEN 1 ELSE 0 END AS mapped
    FROM app.task
    LEFT JOIN app.task_label ON task_label.task_id = task.id AND task_label.label_id = ^(id) AND task_label.is_active = 1
    WHERE task.is_active = 1
    ORDER BY task.id;',
    'Select Task options for Label, flagged as mapped where a task_label row already links them',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            