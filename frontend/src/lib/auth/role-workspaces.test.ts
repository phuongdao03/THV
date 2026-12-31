import { describe, expect, it } from "vitest";

import {
  hasAnyRole,
  isCustomerAccount,
  resolveDefaultWorkspace,
  resolveAdminEntryPoint,
  resolveWorkspacePersona,
} from "@/lib/auth/role-workspaces";

describe("role workspaces", () => {
  it("opens each role in its default workspace", () => {
    for (const roles of [
      ["VIEWER"],
      ["USER"],
      ["MODERATOR"],
      ["SUPER_ADMIN"],
      ["USER", "SUPER_ADMIN"],
    ]) {
      expect(resolveDefaultWorkspace(roles)).toBe("/workspace");
    }
    expect(resolveDefaultWorkspace(["USER"], ["payments.read"])).toBe(
      "/workspace",
    );
    expect(resolveDefaultWorkspace(["USER"], ["users.read"])).toBe(
      "/workspace",
    );
    expect(resolveDefaultWorkspace(["DATA_MANAGER"])).toBe("/data-manager");
  });

  it("exposes an explicit permitted admin entry point", () => {
    expect(resolveAdminEntryPoint(["USER"], ["payments.read"])).toEqual({
      href: "/admin/payments",
      label: "Khu vực quản trị",
    });
    expect(resolveAdminEntryPoint(["SUPER_ADMIN"])).toEqual({
      href: "/admin",
      label: "Khu vực quản trị",
    });
    expect(resolveAdminEntryPoint(["USER"], [])).toBeNull();
    expect(resolveAdminEntryPoint(["USER"], ["review.assign"])).toBeNull();
  });

  it.each([
    "hr.attendance.read",
    "hr.employees.read",
    "hr.departments.manage",
    "hr.leave.read",
    "hr.overtime.read",
    "hr.payroll.read",
    "hr.attendance.worksites.manage",
    "dashboard.read",
    "staff.read",
    "audit.read",
    "reports.read",
    "public_content.manage",
  ])(
    "skips inaccessible destinations without reclassifying staff with %s",
    (grant) => {
      const roles = ["USER"];
      expect(isCustomerAccount({ roles, permissions: [grant] })).toBe(false);
      expect(resolveAdminEntryPoint(roles, [grant])).toBeNull();
      expect(
        resolveAdminEntryPoint(roles, [grant, "community.moderate"])?.href,
      ).toBe("/admin/community");
      expect(resolveAdminEntryPoint(["SUPER_ADMIN"], [grant])?.href).toBe(
        "/admin",
      );
    },
  );

  it("exposes moderator administration only with its permission", () => {
    expect(resolveAdminEntryPoint(["MODERATOR"])).toBeNull();
    expect(
      resolveAdminEntryPoint(["MODERATOR"], ["community.moderate"]),
    ).toEqual({
      href: "/admin/community",
      label: "Khu vực quản trị",
    });
  });

  it("keeps submission actions restricted to users", () => {
    expect(hasAnyRole(["USER"], ["USER"])).toBe(true);
    expect(hasAnyRole(["VIEWER"], ["USER"])).toBe(false);
  });

  it("resolves each supported product persona", () => {
    expect(resolveWorkspacePersona(["VIEWER"])).toBe("VIEWER");
    expect(resolveWorkspacePersona(["USER"])).toBe("USER");
    expect(resolveWorkspacePersona(["MODERATOR"])).toBe("MODERATOR");
    expect(resolveWorkspacePersona(["SUPER_ADMIN"])).toBe("SUPER_ADMIN");
    expect(resolveWorkspacePersona(["DATA_MANAGER"])).toBe("DATA_MANAGER");
  });

  it("keeps data managers in their dedicated workspace", () => {
    expect(resolveDefaultWorkspace(["DATA_MANAGER"])).toBe("/data-manager");
    expect(resolveWorkspacePersona(["DATA_MANAGER"])).toBe("DATA_MANAGER");
    expect(resolveAdminEntryPoint(["DATA_MANAGER"])).toBeNull();
    expect(
      resolveWorkspacePersona(["DATA_MANAGER", "MODERATOR", "SUPER_ADMIN"]),
    ).toBe("DATA_MANAGER");
    expect(resolveDefaultWorkspace(["DATA_MANAGER", "SUPER_ADMIN"])).toBe(
      "/data-manager",
    );
    expect(resolveAdminEntryPoint(["DATA_MANAGER", "SUPER_ADMIN"])).toBeNull();
  });
});
