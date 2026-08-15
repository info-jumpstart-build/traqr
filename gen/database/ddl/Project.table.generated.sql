

CREATE TABLE app.project (
		id BIGINT ,
		team_id BIGINT ,
		name VARCHAR(200) ,
		description TEXT ,
		status_id BIGINT ,
		start_date DATE ,
		target_date DATE ,
		is_active integer ,
		created_by varchar(50) ,
		last_updated timestamp ,
		last_updated_by varchar(50) ,
		txn_id bigint PRIMARY KEY
);
CREATE INDEX ON app.project (id, is_active);
