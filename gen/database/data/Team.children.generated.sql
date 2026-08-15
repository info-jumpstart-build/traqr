-- =====================================
-- Generate SELECT queries for child records
-- =====================================


-- =====================================
-- Child queries for Team (app.team)
-- =====================================

        
-- Child relationship: Team (team)
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.team-children-member-team',
    'SELECT
        app.member.id,
            member.team_id,
            member.first_name,
            member.last_name,
            member.email,
            member.role_id,
            member.is_active,
            member.created_by,
            member.last_updated,
            member.last_updated_by,
            member.txn_id,
            team.name AS team_name,
            role.name AS role_name
    FROM app.member
        LEFT JOIN app.team team ON member.team_id = team.id AND team.is_active = 1
        LEFT JOIN app.role role ON member.role_id = role.id AND role.is_active = 1
    WHERE app.member.team_id = ^(id) AND app.member.is_active = 1
    ORDER BY app.member.id;',
    'Select all Team records for Team with related Team, Role information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            
-- Child relationship: Team (team)
INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.team-children-project-team',
    'SELECT
        app.project.id,
            project.team_id,
            project.name,
            project.description,
            project.status_id,
            project.start_date,
            project.target_date,
            project.is_active,
            project.created_by,
            project.last_updated,
            project.last_updated_by,
            project.txn_id,
            team.name AS team_name,
            status.name AS status_name
    FROM app.project
        LEFT JOIN app.team team ON project.team_id = team.id AND team.is_active = 1
        LEFT JOIN app.project_status status ON project.status_id = status.id AND status.is_active = 1
    WHERE app.project.team_id = ^(id) AND app.project.is_active = 1
    ORDER BY app.project.id;',
    'Select all Team records for Team with related Team, ProjectStatus information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

            