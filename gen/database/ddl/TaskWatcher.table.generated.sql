

CREATE TABLE app.task_watcher (
		id BIGINT ,
		task_id BIGINT ,
		member_id BIGINT ,
		is_active integer ,
		created_by varchar(50) ,
		last_updated timestamp ,
		last_updated_by varchar(50) ,
		txn_id bigint PRIMARY KEY
);
CREATE INDEX ON app.task_watcher (id, is_active);
