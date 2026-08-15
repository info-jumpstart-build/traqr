-- Insert parent and child navigation menu items

-- Insert parent menu item
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, 0, 0, 'Projects', '', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;

-- Insert child menu items for Projects
    
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 0, 'Team', '/team', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 1, 'Role', '/role', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 2, 'Member', '/member', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 3, 'Project Status', '/projectstatus', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 4, 'Project', '/project', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 5, 'Component', '/component', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 6, 'Version', '/version', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 7, 'Epic Status', '/epicstatus', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 8, 'Epic', '/epic', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 9, 'Sprint Status', '/sprintstatus', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 10, 'Sprint', '/sprint', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 11, 'Board Type', '/boardtype', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 12, 'Board', '/board', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 13, 'Task Status', '/taskstatus', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 14, 'Priority', '/priority', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 15, 'Task', '/task', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 16, 'Label', '/label', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Projects' AND is_active = 1), 17, 'Link Type', '/linktype', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
-- Insert parent menu item
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, 0, 1, 'Admin', '', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;

-- Insert child menu items for Admin
    
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Admin' AND is_active = 1), 0, 'Organization', '/org', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Admin' AND is_active = 1), 1, 'Principal', '/principal', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Admin' AND is_active = 1), 2, 'Operations', '/operation', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'Admin' AND is_active = 1), 3, 'Role', '/oprole', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
-- Insert parent menu item
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, 0, 2, 'System', '', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;

-- Insert child menu items for System
    
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'System' AND is_active = 1), 0, 'Scripts', '/script', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'System' AND is_active = 1), 1, 'Events', '/eventservice', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'System' AND is_active = 1), 2, 'Execution Log', '/execlog', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'System' AND is_active = 1), 3, 'Process', '/process', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'System' AND is_active = 1), 4, 'Schedule', '/schedule', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'System' AND is_active = 1), 5, 'Workflow', '/core/workflow', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'System' AND is_active = 1), 6, 'Server Node', '/servernode', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'System' AND is_active = 1), 7, 'Query', '/sql', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        
INSERT INTO core.nav_menu(id, txn_id, parent_id, ordinal, name, link, is_active, created_by, last_updated, last_updated_by)
SELECT n, n, (SELECT id FROM core.nav_menu WHERE parent_id = 0 AND name = 'System' AND is_active = 1), 8, 'Data Source', '/datasource', 1, current_user, now(), current_user
FROM (SELECT nextval('core.nav_menu_identity') n) t;
        