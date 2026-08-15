CREATE SEQUENCE app.task_status_identity AS BIGINT START WITH 1000 INCREMENT BY 1;
GRANT USAGE, SELECT ON SEQUENCE app.task_status_identity TO traqr;
