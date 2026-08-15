-- =====================================
-- Generate SELECT queries for all objects
-- =====================================


-- =====================================
-- Query for Member (app.member)
-- =====================================


INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.member-select',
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
    WHERE app.member.is_active = 1
    ORDER BY app.member.id;',
    'Select all Member records with related Team, Role information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.member-get',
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
    WHERE app.member.id = ^(id) AND app.member.is_active = 1;',
    'Select single Member record by ID with related Team, Role information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.member-get-by-rwk',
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
    WHERE member.team_id = ^(team_id) AND member.first_name = ^(first_name) AND member.last_name = ^(last_name) AND app.member.is_active = 1;',
    'Select single Member record by RWK columns with related Team, Role information',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;

INSERT INTO core.sql (id, txn_id, name, sql_text, description, last_updated, last_updated_by, is_active, data_source_id)
SELECT n, n,
    'app.member-get-history',
    'SELECT
        app.member.*
    FROM app.member
    WHERE app.member.id = ^(id)
    ORDER BY app.member.txn_id DESC;',
    'Select all history records for Member by id, ordered newest first',
    NOW(),
    CURRENT_USER,
    1,
    (SELECT id FROM core.data_source WHERE name = 'default' AND is_active = 1)
FROM (SELECT nextval('core.sql_identity') n) t;


        