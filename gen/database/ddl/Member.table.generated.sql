

CREATE TABLE app.member (
		id BIGINT ,
		team_id BIGINT ,
		first_name VARCHAR(50) ,
		last_name VARCHAR(50) ,
		email VARCHAR(100) ,
		role_id BIGINT ,
		is_active integer ,
		created_by varchar(50) ,
		last_updated timestamp ,
		last_updated_by varchar(50) ,
		txn_id bigint PRIMARY KEY
);
CREATE INDEX ON app.member (id, is_active);
