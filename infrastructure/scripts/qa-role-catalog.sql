BEGIN READ ONLY;

COPY (
    SELECT
        role.code AS role_code,
        permission.code AS permission_code,
        (grant_row.role_id IS NOT NULL) AS granted_by_default
    FROM roles AS role
    CROSS JOIN permissions AS permission
    LEFT JOIN role_permissions AS grant_row
        ON grant_row.role_id = role.id
        AND grant_row.permission_id = permission.id
    ORDER BY role.code, permission.code
) TO STDOUT WITH CSV HEADER;

COMMIT;
