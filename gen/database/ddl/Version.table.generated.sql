

CREATE TABLE app.version (
		id BIGINT ,
		project_id BIGINT ,
		name VARCHAR(50) ,
		description VARCHAR(500) ,
		release_date DATE ,
		released BOOLEAN ,
		is_active integer ,
		created_by varchar(50) ,
		last_updated timestamp ,
		last_updated_by varchar(50) ,
		txn_id bigint PRIMARY KEY
);
CREATE INDEX ON app.version (id, is_active);
