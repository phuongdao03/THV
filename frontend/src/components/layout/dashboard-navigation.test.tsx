import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AuthUserProvider } from "@/lib/auth/user-context";

import { DashboardNavigation } from "./dashboard-navigation";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
}));

describe("DashboardNavigation work-allocation migration", () => {
  it("only lists reachable admin links for delegated staff", () => {
    const { container } = render(
      <AuthUserProvider
        user={{
          id: "staff",
          email: "staff@example.test",
          roles: ["USER"],
          isEmployee: true,
          accountType: null,
          permissions: [
            "hr.attendance.worksites.manage",
            "dashboard.read",
            "audit.read",
            "reports.read",
            "public_content.manage",
            "staff.read",
            "blockchain.sign",
            "users.read",
          ],
        }}
      >
        <DashboardNavigation area="admin" showQuickNavigation={false} />
      </AuthUserProvider>,
    );
    expect(container.querySelector('a[href="/admin/users"]')).toBeTruthy();
    expect(container.querySelector('a[href="/help"]')).toBeTruthy();
    for (const path of [
      "attendance/worksites",
      "dashboard",
      "staff",
      "content",
      "reports",
      "audit",
      "certificates",
      "guide",
      "registry",
    ]) {
      expect(container.querySelector(`a[href="/admin/${path}"]`)).toBeNull();
    }
  });

  it("keeps all authorized contexts for a multi-role account", () => {
    render(
      <DashboardNavigation
        roles={["USER", "MODERATOR", "SUPER_ADMIN"]}
        showQuickNavigation={false}
      />,
    );
    expect(screen.getByRole("link", { name: "Việc thẩm định" })).toBeDefined();
    expect(screen.getByRole("link", { name: "Hồ sơ của tôi" })).toBeDefined();
    expect(
      screen.getByRole("link", { name: "Khu vực quản trị" }),
    ).toBeDefined();
  });
  it("shows six HR destinations and expands the current approval group", () => {
    render(
      <DashboardNavigation
        roles={["SUPER_ADMIN"]}
        area="admin"
        previewRole="SUPER_ADMIN"
        previewPathname="/admin/overtime"
        showQuickNavigation={false}
      />,
    );
    const hr = screen.getByText("Quản trị nhân sự").closest("section")!;
    expect(
      within(hr)
        .getByRole("link", { name: "Tổng quan nhân sự" })
        .getAttribute("href"),
    ).toContain(encodeURIComponent("/admin/hr"));
    expect(within(hr).getByRole("link", { name: "Phê duyệt" })).toBeDefined();
    expect(within(hr).queryByRole("link", { name: "Phòng ban" })).toBeNull();
    expect(
      within(hr)
        .getByRole("link", { name: "Duyệt tăng ca" })
        .getAttribute("aria-current"),
    ).toBe("page");
  });

  it("drops revoked user management and keeps team pages out of delegated HR navigation", () => {
    const menu = (permissions: string[]) => (
      <AuthUserProvider
        user={{
          id: "employee",
          email: "employee@example.test",
          roles: ["USER"],
          permissions,
          isEmployee: true,
          accountType: null,
        }}
      >
        <DashboardNavigation area="admin" showQuickNavigation={false} />
      </AuthUserProvider>
    );
    const view = render(menu(["users.read", "hr.attendance.read"]));
    expect(view.container.querySelector('a[href="/admin/users"]')).toBeTruthy();
    view.rerender(
      menu([
        "hr.payroll.read",
        "hr.attendance.read",
        "hr.departments.manage",
        "hr.employees.read",
        "hr.leave.read",
        "hr.overtime.read",
      ]),
    );
    for (const path of [
      "users",
      "hr",
      "attendance",
      "payroll",
      "employees",
      "departments",
      "leave",
      "overtime",
    ]) {
      expect(
        view.container.querySelector(`a[href="/admin/${path}"]`),
      ).toBeNull();
    }
  });

  it("adds archive access to data-manager navigation without admin operations", () => {
    const view = render(
      <DashboardNavigation
        area="admin"
        roles={["DATA_MANAGER", "USER", "MODERATOR", "SUPER_ADMIN"]}
        showQuickNavigation={false}
      />,
    );

    expect(
      screen.getByRole("link", { name: "Hồ sơ đề cử" }).getAttribute("href"),
    ).toBe("/data-manager");
    expect(
      screen
        .getByRole("link", { name: "Nội dung công bố" })
        .getAttribute("href"),
    ).toBe("/data-manager/content");
    expect(
      view.container.querySelector('a[href="/admin/nomination-records"]'),
    ).not.toBeNull();
    expect(view.container.querySelector('a[href="/admin"]')).toBeNull();
    expect(
      view.container.querySelector('a[href="/admin/payments"]'),
    ).toBeNull();
    expect(view.container.querySelector('a[href="/reviews"]')).toBeNull();
    expect(view.container.querySelector('a[href="/affiliate"]')).toBeNull();
  });
  it("keeps inactive admin group links visible and marks the active page", () => {
    render(
      <DashboardNavigation
        roles={["SUPER_ADMIN"]}
        area="admin"
        previewRole="SUPER_ADMIN"
        previewPathname="/admin/users"
        showQuickNavigation={false}
      />,
    );
    expect(
      screen.getByRole("link", { name: "Kiểm duyệt cộng đồng" }),
    ).toBeDefined();
    expect(
      screen
        .getByRole("link", { name: "Người dùng" })
        .getAttribute("aria-current"),
    ).toBe("page");
  });

  it("separates reviewer HR from assessment and exposes account tasks", () => {
    render(
      <DashboardNavigation roles={["MODERATOR"]} showQuickNavigation={false} />,
    );
    const reviewSection = screen.getByText("Thẩm định").closest("section")!;
    expect(
      within(reviewSection).queryByRole("link", { name: "Chấm công" }),
    ).toBeNull();
    expect(screen.getByRole("link", { name: "Chấm công" })).toBeDefined();
    expect(screen.getByRole("link", { name: "Thông báo" })).toHaveProperty(
      "href",
      expect.stringContaining("/notifications"),
    );
    expect(screen.getByRole("link", { name: "Tài khoản" })).toBeDefined();
  });

  it("puts applicant dossiers before discovery and separates account from services", () => {
    render(
      <DashboardNavigation roles={["USER"]} showQuickNavigation={false} />,
    );
    const navigation = screen.getByRole("navigation", { name: "Điều hướng" });
    const links = within(navigation).getAllByRole("link");
    expect(
      links.findIndex((link) => link.getAttribute("href") === "/dossiers"),
    ).toBeLessThan(
      links.findIndex((link) => link.getAttribute("href") === "/works"),
    );
    expect(navigation.querySelector('a[href="/affiliate"]')).not.toBeNull();
    const accountSection = screen
      .getByRole("link", { name: "Tài khoản" })
      .closest("section")!;
    expect(
      within(accountSection).queryByRole("link", { name: "Ví của tôi" }),
    ).toBeNull();
  });
  it.each<[string[], boolean]>([
    [["SUPER_ADMIN"], false],
    [["USER", "SUPER_ADMIN"], false],
    [["USER"], true],
  ])(
    "hides customer-only navigation for internal accounts %j",
    (roles, isEmployee) => {
      const view = render(
        <AuthUserProvider
          user={{
            id: "internal",
            email: "internal@example.vn",
            roles,
            isEmployee,
            accountType: null,
          }}
        >
          <DashboardNavigation area="workspace" showQuickNavigation={false} />
        </AuthUserProvider>,
      );
      expect(view.container.querySelector('a[href="/vouchers"]')).toBeNull();
      expect(view.container.querySelector('a[href="/wallet"]')).toBeNull();
      expect(view.container.querySelector('a[href="/membership"]')).toBeNull();
      expect(view.container.querySelector('a[href="/affiliate"]')).toBeNull();
    },
  );
  it("shows community moderation only to users with its explicit capability", () => {
    render(
      <AuthUserProvider
        user={{
          id: "community-moderator",
          email: "moderator@example.com",
          roles: ["MODERATOR"],
          permissions: ["community.moderate"],
          isEmployee: false,
          accountType: null,
        }}
      >
        <DashboardNavigation
          area="admin"
          roles={["MODERATOR"]}
          showQuickNavigation={false}
        />
      </AuthUserProvider>,
    );

    expect(
      screen
        .getByRole("link", { name: "Kiểm duyệt cộng đồng" })
        .getAttribute("href"),
    ).toBe("/admin/community");
  });

  it("shows affiliate administration only with an affiliate capability", () => {
    const view = render(
      <AuthUserProvider
        user={{
          id: "affiliate-manager",
          email: "manager@example.com",
          roles: ["MODERATOR"],
          permissions: ["affiliate.profiles.manage"],
          isEmployee: false,
          accountType: null,
        }}
      >
        <DashboardNavigation area="admin" showQuickNavigation={false} />
      </AuthUserProvider>,
    );

    expect(
      view.container.querySelector('a[href="/admin/affiliate"]'),
    ).not.toBeNull();
  });

  it("does not show community moderation to a moderator without the capability", () => {
    render(
      <AuthUserProvider
        user={{
          id: "regular-moderator",
          email: "moderator@example.com",
          roles: ["MODERATOR"],
          permissions: [],
          isEmployee: false,
          accountType: null,
        }}
      >
        <DashboardNavigation
          area="admin"
          roles={["MODERATOR"]}
          showQuickNavigation={false}
        />
      </AuthUserProvider>,
    );

    expect(
      screen.queryByRole("link", { name: "Kiểm duyệt cộng đồng" }),
    ).toBeNull();
  });

  it("shows community administration to users with the management capability", () => {
    const { container } = render(
      <AuthUserProvider
        user={{
          id: "community-manager",
          email: "manager@example.com",
          roles: [],
          permissions: ["community.manage"],
          isEmployee: false,
          accountType: null,
        }}
      >
        <DashboardNavigation area="admin" showQuickNavigation={false} />
      </AuthUserProvider>,
    );

    expect(
      container.querySelector('a[href="/admin/community"]'),
    ).not.toBeNull();
  });

  it("keeps community in the mobile quick navigation for signed-in members", () => {
    render(
      <AuthUserProvider
        user={{
          id: "member-with-community",
          email: "member@example.com",
          roles: ["USER"],
          permissions: [],
          isEmployee: false,
          accountType: "PUBLIC_USER",
        }}
      >
        <DashboardNavigation roles={["USER"]} showPrimaryNavigation={false} />
      </AuthUserProvider>,
    );

    expect(
      screen
        .getByRole("navigation", { name: "Điều hướng nhanh" })
        .querySelector('a[href="/community"]'),
    ).not.toBeNull();
  });

  it("gives Super Admin one unified work-allocation destination", () => {
    render(
      <DashboardNavigation
        area="admin"
        roles={["SUPER_ADMIN"]}
        showQuickNavigation={false}
      />,
    );

    expect(
      screen
        .getByRole("link", { name: "Phân công công việc" })
        .getAttribute("href"),
    ).toBe("/admin/work-allocations");
    expect(
      screen.queryByRole("link", { name: "Phân công thẩm định" }),
    ).toBeNull();
    expect(screen.queryByRole("link", { name: "Công việc" })).toBeNull();
    expect(
      screen.getByRole("link", { name: "Tiền lương" }).getAttribute("href"),
    ).toBe("/admin/payroll");
  });

  it("gives Moderator the personal allocation workspace", () => {
    render(
      <AuthUserProvider
        user={{
          id: "regular-moderator",
          email: "moderator@example.com",
          roles: ["MODERATOR"],
          isEmployee: false,
          accountType: null,
        }}
      >
        <DashboardNavigation
          roles={["MODERATOR"]}
          showQuickNavigation={false}
        />
      </AuthUserProvider>,
    );

    expect(
      screen
        .getByRole("link", { name: "Công việc được giao" })
        .getAttribute("href"),
    ).toBe("/work-allocations");
    expect(screen.queryByRole("link", { name: "Hồ sơ đánh giá" })).toBeNull();
    expect(
      screen.getByRole("link", { name: "Việc thẩm định" }).getAttribute("href"),
    ).toBe("/reviews");
    expect(
      screen.getByRole("link", { name: "Chấm công" }).getAttribute("href"),
    ).toBe("/attendance");
    expect(screen.queryByRole("link", { name: "Nghỉ phép" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Tăng ca" })).toBeNull();
  });

  it("shows Moderator HR self-service only with a linked employee profile", () => {
    render(
      <AuthUserProvider
        user={{
          id: "employee-moderator",
          email: "moderator@example.com",
          roles: ["MODERATOR"],
          isEmployee: true,
          accountType: null,
        }}
      >
        <DashboardNavigation
          roles={["MODERATOR"]}
          showQuickNavigation={false}
        />
      </AuthUserProvider>,
    );

    expect(
      screen.getByRole("link", { name: "Chấm công" }).getAttribute("href"),
    ).toBe("/attendance");
    expect(
      screen.getByRole("link", { name: "Nghỉ phép" }).getAttribute("href"),
    ).toBe("/leave");
    expect(
      screen.getByRole("link", { name: "Tăng ca" }).getAttribute("href"),
    ).toBe("/overtime");
  });

  it("exposes the admin dossier intake queue beside other work", () => {
    render(
      <DashboardNavigation
        area="admin"
        roles={["SUPER_ADMIN"]}
        showQuickNavigation={false}
      />,
    );

    expect(
      screen
        .getByRole("link", { name: "Tiếp nhận hồ sơ" })
        .getAttribute("href"),
    ).toBe("/admin/reviews");
  });

  it("shows HR self-service links to USER employees without reviewer actions", () => {
    render(
      <AuthUserProvider
        user={{
          id: "employee-user",
          email: "employee@example.com",
          roles: ["USER"],
          isEmployee: true,
          accountType: null,
        }}
      >
        <DashboardNavigation roles={["USER"]} showQuickNavigation={false} />
      </AuthUserProvider>,
    );

    expect(
      screen.getByRole("link", { name: "Chấm công" }).getAttribute("href"),
    ).toBe("/attendance");
    expect(
      screen.getByRole("link", { name: "Nghỉ phép" }).getAttribute("href"),
    ).toBe("/leave");
    expect(
      screen.getByRole("link", { name: "Tăng ca" }).getAttribute("href"),
    ).toBe("/overtime");
    expect(
      screen.queryByRole("link", { name: "Công việc được giao" }),
    ).toBeNull();
  });

  it("hides HR self-service links until USER is configured as an employee", () => {
    render(
      <AuthUserProvider
        user={{
          id: "regular-user",
          email: "user@example.com",
          roles: ["USER"],
          isEmployee: false,
          accountType: null,
        }}
      >
        <DashboardNavigation roles={["USER"]} showQuickNavigation={false} />
      </AuthUserProvider>,
    );

    expect(screen.queryByRole("link", { name: "Chấm công" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Nghỉ phép" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Tăng ca" })).toBeNull();
  });

  it("shows the applicant preview without employee functions", () => {
    render(
      <DashboardNavigation
        previewRole="USER"
        roles={["USER"]}
        showQuickNavigation={false}
      />,
    );

    expect(screen.getByRole("link", { name: "Hồ sơ của tôi" })).toBeDefined();
    expect(screen.queryByRole("link", { name: "Chấm công" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Nghỉ phép" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Tăng ca" })).toBeNull();
  });

  it("does not expose allocation administration from a misassigned permission", () => {
    render(
      <AuthUserProvider
        user={{
          id: "moderator-with-misassigned-permission",
          email: "moderator@example.com",
          roles: ["MODERATOR"],
          permissions: ["work.allocations.manage"],
          accountType: null,
        }}
      >
        <DashboardNavigation
          roles={["MODERATOR"]}
          showQuickNavigation={false}
        />
      </AuthUserProvider>,
    );

    expect(
      screen.queryByRole("link", { name: "Phân công công việc" }),
    ).toBeNull();
    expect(
      screen
        .getByRole("link", { name: "Công việc được giao" })
        .getAttribute("href"),
    ).toBe("/work-allocations");
  });
});
