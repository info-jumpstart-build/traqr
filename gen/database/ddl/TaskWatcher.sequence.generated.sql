CREATE SEQUENCE app.task_watcher_identity AS BIGINT START WITH 1000 INCREMENT BY 1;
GRANT USAGE, SELECT ON SEQUENCE app.task_watcher_identity TO traqr;
