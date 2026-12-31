export const SUBMISSION_ROLES = ["USER"] as const;

export type WorkspacePersona =
  | "VIEWER"
  | "USER"
  | "MODERATOR"
  | "SUPER_ADMIN"
  | "DATA_MANAGER";

export function hasAnyRole(
  roles: readonly string[],
  allowed: readonly string[],
): boolean {
  return allowed.some((role) => roles.includes(role));
}

export function isCustomerAccount(
  user:
    | {
        roles: readonly string[];
        permissions?: readonly string[];
        isEmployee?: boolean;
      }
    | null
    | undefined,
): boolean {
  return Boolean(
    user &&
      user.roles.length > 0 &&
      user.roles.every((role) => role === "USER") &&
      !user.isEmployee &&
      !user.permissions?.some(
        (permission) =>
          permission.startsWith("hr.") ||
          ADMIN_ENTRY_POINTS.some(
            ([internalPermission]) => internalPermission === permission,
          ),
      ),
  );
}

type AdminEntryPoint = readonly [
  permission: string,
  href: string,
  allowedRoles?: readonly string[],
];

const ADMIN_ENTRY_POINTS: readonly AdminEntryPoint[] = [
  ["promotions.manage", "/admin/promotions"],
  ["promotions.read", "/admin/promotions"],
  ["review.assign", "/admin/reviews", ["SUPER_ADMIN"]],
  ["work.allocations.manage", "/admin/work-allocations", ["SUPER_ADMIN"]],
  ["hr.overtime.read", "/admin/overtime", ["SUPER_ADMIN"]],
  ["hr.leave.read", "/admin/leave", ["SUPER_ADMIN"]],
  [
    "hr.attendance.worksites.manage",
    "/admin/attendance/worksites",
    ["SUPER_ADMIN"],
  ],
  ["hr.attendance.read", "/admin/attendance", ["SUPER_ADMIN"]],
  ["hr.payroll.read", "/admin/payroll", ["SUPER_ADMIN"]],
  ["hr.employees.read", "/admin/employees", ["SUPER_ADMIN"]],
  ["hr.departments.manage", "/admin/departments", ["SUPER_ADMIN"]],
  ["payments.read", "/admin/payments"],
  ["memberships.manage", "/admin/memberships"],
  ["dashboard.read", "/admin/dashboard", ["SUPER_ADMIN"]],
  ["users.read", "/admin/users"],
  // /admin/staff redirects to employees, which has its own grant above.
  ["staff.read", "/admin/staff", ["SUPER_ADMIN"]],
  ["audit.read", "/admin/audit", ["SUPER_ADMIN"]],
  ["reports.read", "/admin/reports", ["SUPER_ADMIN"]],
  ["public_content.manage", "/admin/content", ["SUPER_ADMIN"]],
  ["community.moderate", "/admin/community"],
  ["community.manage", "/admin/community"],
];

export function resolveDefaultWorkspace(
  roles: readonly string[],
  _permissions: readonly string[] = [],
): string {
  if (roles.includes("DATA_MANAGER")) return "/data-manager";
  void _permissions;
  return "/workspace";
}

export function resolveWorkspacePersona(
  roles: readonly string[],
): WorkspacePersona {
  if (roles.includes("DATA_MANAGER")) return "DATA_MANAGER";
  if (roles.includes("SUPER_ADMIN")) return "SUPER_ADMIN";
  if (roles.includes("MODERATOR")) return "MODERATOR";
  if (hasAnyRole(roles, SUBMISSION_ROLES)) return "USER";
  return "VIEWER";
}

export function resolveAdminEntryPoint(
  roles: readonly string[],
  permissions: readonly string[] = [],
): { href: string; label: string } | null {
  if (roles.includes("DATA_MANAGER")) return null;
  if (roles.includes("SUPER_ADMIN")) {
    return { href: "/admin", label: "Khu vực quản trị" };
  }

  const entryPoint = ADMIN_ENTRY_POINTS.find(
    ([permission, , allowedRoles]) =>
      permissions.includes(permission) &&
      (!allowedRoles || allowedRoles.some((role) => roles.includes(role))),
  );
  if (!entryPoint) return null;

  return {
    href: entryPoint[1],
    label: "Khu vực quản trị",
  };
}
