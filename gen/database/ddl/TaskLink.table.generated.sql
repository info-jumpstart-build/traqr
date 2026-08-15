

CREATE TABLE app.task_link (
		id BIGINT ,
		task_id BIGINT ,
		related_task_id BIGINT ,
		link_type_id BIGINT ,
		is_active integer ,
		created_by varchar(50) ,
		last_updated timestamp ,
		last_updated_by varchar(50) ,
		txn_id bigint PRIMARY KEY
);
CREATE INDEX ON app.task_link (id, is_active);
