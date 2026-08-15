

CREATE TABLE app.component (
		id BIGINT ,
		project_id BIGINT ,
		name VARCHAR(100) ,
		description VARCHAR(500) ,
		default_assignee_id BIGINT ,
		is_active integer ,
		created_by varchar(50) ,
		last_updated timestamp ,
		last_updated_by varchar(50) ,
		txn_id bigint PRIMARY KEY
);
CREATE INDEX ON app.component (id, is_active);
