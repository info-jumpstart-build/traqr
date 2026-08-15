-- =====================================
-- Generate SELECT queries for child records
-- =====================================


-- =====================================
-- Child queries for Task (app.task)
-- =====================================

        
-- Child relationship: Parent Task (parent_task)
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task-children-task-parent_task',
    'SELECT
        app.task.id,
            task.project_id,
            task.title,
            task.description,
            task.status_id,
            task.priority_id,
            task.assigned_to,
            task.due_date,
            task.estimate_hours,
            task.epic_id,
            task.sprint_id,
            task.parent_task_id,
            task.component_id,
            task.fix_version_id,
            task.is_active,
            task.created_by,
            task.last_updated,
            task.last_updated_by,
            task.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            status.name AS status_name,
            priority.name AS priority_name,
            assigned_to.team_id AS assigned_to_team_id,
            assigned_to.first_name AS assigned_to_first_name,
            assigned_to.last_name AS assigned_to_last_name,
            epic.project_id AS epic_project_id,
            epic.name AS epic_name,
            sprint.project_id AS sprint_project_id,
            sprint.name AS sprint_name,
            parent_task.project_id AS parent_task_project_id,
            parent_task.title AS parent_task_title,
            component.project_id AS component_project_id,
            component.name AS component_name,
            fix_version.project_id AS fix_version_project_id,
            fix_version.name AS fix_version_name
    FROM app.task
        LEFT JOIN app.project project ON task.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.task_status status ON task.status_id = status.id AND status.is_active = 1
        LEFT JOIN app.priority priority ON task.priority_id = priority.id AND priority.is_active = 1
        LEFT JOIN app.member assigned_to ON task.assigned_to = assigned_to.id AND assigned_to.is_active = 1
        LEFT JOIN app.epic epic ON task.epic_id = epic.id AND epic.is_active = 1
        LEFT JOIN app.sprint sprint ON task.sprint_id = sprint.id AND sprint.is_active = 1
        LEFT JOIN app.task parent_task ON task.parent_task_id = parent_task.id AND parent_task.is_active = 1
        LEFT JOIN app.component component ON task.component_id = component.id AND component.is_active = 1
        LEFT JOIN app.version fix_version ON task.fix_version_id = fix_version.id AND fix_version.is_active = 1
    WHERE app.task.parent_task_id = ^(id) AND app.task.is_active = 1
    ORDER BY app.task.id;',
    'Select all Parent Task records for Task with related Project, TaskStatus, Priority, Member, Epic, Sprint, Task, Component, Version information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            
-- Child relationship: Task (task)
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task-children-comment-task',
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
    WHERE app.comment.task_id = ^(id) AND app.comment.is_active = 1
    ORDER BY app.comment.id;',
    'Select all Task records for Task with related Task, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            
-- Child relationship: Task (task)
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task-children-attachment-task',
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
    WHERE app.attachment.task_id = ^(id) AND app.attachment.is_active = 1
    ORDER BY app.attachment.id;',
    'Select all Task records for Task with related Task, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            
-- Child relationship: Task (task)
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task-children-worklog-task',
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
    WHERE app.worklog.task_id = ^(id) AND app.worklog.is_active = 1
    ORDER BY app.worklog.id;',
    'Select all Task records for Task with related Task, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            