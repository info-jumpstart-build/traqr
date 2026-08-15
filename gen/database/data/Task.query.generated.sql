-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for Task (app.task)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task-select',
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
    WHERE app.task.is_active = 1
    ORDER BY app.task.id;',
    'Select all Task records with related Project, TaskStatus, Priority, Member, Epic, Sprint, Task, Component, Version information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task-get',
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
    WHERE app.task.id = ^(id) AND app.task.is_active = 1;',
    'Select single Task record by ID with related Project, TaskStatus, Priority, Member, Epic, Sprint, Task, Component, Version information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task-get-by-rwk',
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
    WHERE task.project_id = ^(project_id) AND task.title = ^(title) AND app.task.is_active = 1;',
    'Select single Task record by RWK columns with related Project, TaskStatus, Priority, Member, Epic, Sprint, Task, Component, Version information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.task-get-history',
    'SELECT
        app.task.*
    FROM app.task
    WHERE app.task.id = ^(id)
    ORDER BY app.task.txn_id DESC;',
    'Select all history records for Task by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        