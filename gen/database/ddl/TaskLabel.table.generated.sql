

CREATE TABLE app.task_label (
		id BIGINT ,
		task_id BIGINT ,
		label_id BIGINT ,
		is_active integer ,
		created_by varchar(50) ,
		last_updated timestamp ,
		last_updated_by varchar(50) ,
		txn_id bigint PRIMARY KEY
);
CREATE INDEX ON app.task_label (id, is_active);
