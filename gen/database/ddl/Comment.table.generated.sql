

CREATE TABLE app.comment (
		id BIGINT ,
		task_id BIGINT ,
		author_id BIGINT ,
		body TEXT ,
		is_active integer ,
		created_by varchar(50) ,
		last_updated timestamp ,
		last_updated_by varchar(50) ,
		txn_id bigint PRIMARY KEY
);
CREATE INDEX ON app.comment (id, is_active);
