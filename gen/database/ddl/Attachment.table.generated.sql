

CREATE TABLE app.attachment (
		id BIGINT ,
		task_id BIGINT ,
		file_name VARCHAR(255) ,
		file_url VARCHAR(500) ,
		uploaded_by BIGINT ,
		file_size BIGINT ,
		is_active integer ,
		created_by varchar(50) ,
		last_updated timestamp ,
		last_updated_by varchar(50) ,
		txn_id bigint PRIMARY KEY
);
CREATE INDEX ON app.attachment (id, is_active);
