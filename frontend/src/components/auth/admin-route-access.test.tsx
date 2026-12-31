import AdminAttendancePage from "@/app/(dashboard)/admin/attendance/page";
import PeoplePage from "@/app/(dashboard)/admin/employees/page";
import DepartmentPage from "@/app/(dashboard)/admin/departments/page";
import AdminLeavePage from "@/app/(dashboard)/admin/leave/page";
import AdminOvertimePage from "@/app/(dashboard)/admin/overtime/page";
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import PayrollPage from "@/app/(dashboard)/admin/payroll/page";
import AuditPage from "@/app/(dashboard)/admin/audit/page";
import CommunityPage from "@/app/(dashboard)/admin/community/page";
import WorksitesPage from "@/app/(dashboard)/admin/attendance/worksites/page";
import { AuthUserProvider } from "@/lib/auth/user-context";
import { resolveAdminEntryPoint } from "@/lib/auth/role-workspaces";

vi.mock("@/components/admin/audit-workspace", () => ({
  AuditWorkspace: () => <p>Audit</p>,
}));
vi.mock("@/components/community/community-admin-workspace", () => ({
  CommunityAdminWorkspace: () => <p>Community</p>,
}));
vi.mock("@/components/hr/attendance-configuration-workspace", () => ({
  AttendanceConfigurationWorkspace: () => <p>Worksites</p>,
}));

vi.mock("@/components/hr/payroll-workspace", () => ({
  PayrollWorkspace: () => <p>Payroll</p>,
}));

vi.mock("@/components/hr/admin-attendance-workspace", () => ({
  AdminAttendanceWorkspace: () => <p>AdminAttendance</p>,
}));
vi.mock("@/components/hr/people-workspace", () => ({
  PeopleWorkspace: () => <p>People</p>,
}));
vi.mock("@/components/hr/department-workspace", () => ({
  DepartmentWorkspace: () => <p>Department</p>,
}));
vi.mock("@/components/hr/admin-leave-workspace", () => ({
  AdminLeaveWorkspace: () => <p>AdminLeave</p>,
}));
vi.mock("@/components/hr/admin-overtime-workspace", () => ({
  AdminOvertimeWorkspace: () => <p>AdminOvertime</p>,
}));

const pages = [
  {
    name: "AdminAttendance",
    permission: "hr.attendance.read",
    page: () => <AdminAttendancePage />,
    delegated: false,
  },
  {
    name: "People",
    permission: "hr.employees.read",
    page: () => PeoplePage({ searchParams: Promise.resolve({}) }),
    delegated: false,
  },
  {
    name: "Department",
    permission: "hr.departments.manage",
    page: () => <DepartmentPage />,
    delegated: false,
  },
  {
    name: "AdminLeave",
    permission: "hr.leave.read",
    page: () => <AdminLeavePage />,
    delegated: false,
  },
  {
    name: "AdminOvertime",
    permission: "hr.overtime.read",
    page: () => <AdminOvertimePage />,
    delegated: false,
  },
  {
    name: "Payroll",
    permission: "hr.payroll.read",
    page: () => <PayrollPage />,
    delegated: false,
  },

  {
    name: "Audit",
    permission: "audit.read",
    page: () => <AuditPage />,
    delegated: false,
  },
  {
    name: "Worksites",
    permission: "hr.attendance.worksites.manage",
    page: () => WorksitesPage({ searchParams: Promise.resolve({}) }),
    delegated: false,
  },
  {
    name: "Community",
    permission: "community.moderate",
    page: () => <CommunityPage />,
    delegated: true,
  },
  {
    name: "Community",
    permission: "community.manage",
    page: () => <CommunityPage />,
    delegated: true,
  },
];

for (const { name, permission, page, delegated } of pages) {
  it.each([
    { role: "SUPER_ADMIN", permissions: [], visible: true },
    { role: "USER", permissions: [permission], visible: delegated },
    { role: "USER", permissions: [], visible: false },
    { role: "MODERATOR", permissions: [permission], visible: delegated },
  ])(
    permission + " direct access for $role with $permissions",
    async ({ role, permissions, visible }) => {
      render(
        <AuthUserProvider
          user={{
            id: "fixture",
            email: "fixture@example.test",
            roles: [role],
            permissions,
            accountType: null,
          }}
        >
          {await page()}
        </AuthUserProvider>,
      );
      expect(Boolean(screen.queryByText(name))).toBe(visible);
      expect(
        Boolean(screen.queryByText("Trang này chưa mở cho tài khoản của bạn")),
      ).toBe(!visible);
      if (delegated && visible && role === "USER") {
        expect(resolveAdminEntryPoint([role], permissions)?.href).toBe(
          "/admin/community",
        );
      }
    },
  );
}
