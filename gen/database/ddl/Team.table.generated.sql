

CREATE TABLE app.team (
		id BIGINT ,
		name VARCHAR(100) ,
		description VARCHAR(500) ,
		is_active integer ,
		created_by varchar(50) ,
		last_updated timestamp ,
		last_updated_by varchar(50) ,
		txn_id bigint PRIMARY KEY
);
CREATE INDEX ON app.team (id, is_active);
