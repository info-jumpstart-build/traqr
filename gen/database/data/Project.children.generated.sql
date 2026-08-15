-- =====================================
-- Generate SELECT queries for child records
-- =====================================


-- =====================================
-- Child queries for Project (app.project)
-- =====================================

        
-- Child relationship: Project (project)
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.project-children-component-project',
    'SELECT
        app.component.id,
            component.project_id,
            component.name,
            component.description,
            component.default_assignee_id,
            component.is_active,
            component.created_by,
            component.last_updated,
            component.last_updated_by,
            component.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            default_assignee.team_id AS default_assignee_team_id,
            default_assignee.first_name AS default_assignee_first_name,
            default_assignee.last_name AS default_assignee_last_name
    FROM app.component
        LEFT JOIN app.project project ON component.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.member default_assignee ON component.default_assignee_id = default_assignee.id AND default_assignee.is_active = 1
    WHERE app.component.project_id = ^(id) AND app.component.is_active = 1
    ORDER BY app.component.id;',
    'Select all Project records for Project with related Project, Member information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            
-- Child relationship: Project (project)
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.project-children-version-project',
    'SELECT
        app.version.id,
            version.project_id,
            version.name,
            version.description,
            version.release_date,
            version.released,
            version.is_active,
            version.created_by,
            version.last_updated,
            version.last_updated_by,
            version.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name
    FROM app.version
        LEFT JOIN app.project project ON version.project_id = project.id AND project.is_active = 1
    WHERE app.version.project_id = ^(id) AND app.version.is_active = 1
    ORDER BY app.version.id;',
    'Select all Project records for Project with related Project information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            
-- Child relationship: Project (project)
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.project-children-epic-project',
    'SELECT
        app.epic.id,
            epic.project_id,
            epic.name,
            epic.description,
            epic.status_id,
            epic.color,
            epic.start_date,
            epic.target_date,
            epic.is_active,
            epic.created_by,
            epic.last_updated,
            epic.last_updated_by,
            epic.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            status.name AS status_name
    FROM app.epic
        LEFT JOIN app.project project ON epic.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.epic_status status ON epic.status_id = status.id AND status.is_active = 1
    WHERE app.epic.project_id = ^(id) AND app.epic.is_active = 1
    ORDER BY app.epic.id;',
    'Select all Project records for Project with related Project, EpicStatus information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            
-- Child relationship: Project (project)
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.project-children-sprint-project',
    'SELECT
        app.sprint.id,
            sprint.project_id,
            sprint.name,
            sprint.goal,
            sprint.start_date,
            sprint.end_date,
            sprint.status_id,
            sprint.is_active,
            sprint.created_by,
            sprint.last_updated,
            sprint.last_updated_by,
            sprint.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            status.name AS status_name
    FROM app.sprint
        LEFT JOIN app.project project ON sprint.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.sprint_status status ON sprint.status_id = status.id AND status.is_active = 1
    WHERE app.sprint.project_id = ^(id) AND app.sprint.is_active = 1
    ORDER BY app.sprint.id;',
    'Select all Project records for Project with related Project, SprintStatus information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            
-- Child relationship: Project (project)
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.project-children-board-project',
    'SELECT
        app.board.id,
            board.project_id,
            board.name,
            board.type_id,
            board.is_active,
            board.created_by,
            board.last_updated,
            board.last_updated_by,
            board.txn_id,
            project.team_id AS project_team_id,
            project.name AS project_name,
            type.name AS type_name
    FROM app.board
        LEFT JOIN app.project project ON board.project_id = project.id AND project.is_active = 1
        LEFT JOIN app.board_type type ON board.type_id = type.id AND type.is_active = 1
    WHERE app.board.project_id = ^(id) AND app.board.is_active = 1
    ORDER BY app.board.id;',
    'Select all Project records for Project with related Project, BoardType information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            
-- Child relationship: Project (project)
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.project-children-task-project',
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
    WHERE app.task.project_id = ^(id) AND app.task.is_active = 1
    ORDER BY app.task.id;',
    'Select all Project records for Project with related Project, TaskStatus, Priority, Member, Epic, Sprint, Task, Component, Version information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            