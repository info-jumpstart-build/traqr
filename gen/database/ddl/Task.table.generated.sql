

CREATE TABLE app.task (
		id BIGINT ,
		project_id BIGINT ,
		title VARCHAR(255) ,
		description TEXT ,
		status_id BIGINT ,
		priority_id BIGINT ,
		assigned_to BIGINT ,
		due_date DATE ,
		estimate_hours NUMERIC ,
		epic_id BIGINT ,
		sprint_id BIGINT ,
		parent_task_id BIGINT ,
		component_id BIGINT ,
		fix_version_id BIGINT ,
		is_active integer ,
		created_by varchar(50) ,
		last_updated timestamp ,
		last_updated_by varchar(50) ,
		txn_id bigint PRIMARY KEY
);
CREATE INDEX ON app.task (id, is_active);
