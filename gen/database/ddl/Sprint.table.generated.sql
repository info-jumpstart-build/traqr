

CREATE TABLE app.sprint (
		id BIGINT ,
		project_id BIGINT ,
		name VARCHAR(100) ,
		goal VARCHAR(500) ,
		start_date DATE ,
		end_date DATE ,
		status_id BIGINT ,
		is_active integer ,
		created_by varchar(50) ,
		last_updated timestamp ,
		last_updated_by varchar(50) ,
		txn_id bigint PRIMARY KEY
);
CREATE INDEX ON app.sprint (id, is_active);
