

CREATE TABLE app.worklog (
		id BIGINT ,
		task_id BIGINT ,
		member_id BIGINT ,
		work_date DATE ,
		hours_spent NUMERIC ,
		description VARCHAR(500) ,
		is_active integer ,
		created_by varchar(50) ,
		last_updated timestamp ,
		last_updated_by varchar(50) ,
		txn_id bigint PRIMARY KEY
);
CREATE INDEX ON app.worklog (id, is_active);
