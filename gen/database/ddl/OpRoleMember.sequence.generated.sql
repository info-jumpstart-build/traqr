CREATE SEQUENCE core.op_role_member_identity AS BIGINT START WITH 1000 INCREMENT BY 1;
GRANT USAGE, SELECT ON SEQUENCE core.op_role_member_identity TO traqr;
