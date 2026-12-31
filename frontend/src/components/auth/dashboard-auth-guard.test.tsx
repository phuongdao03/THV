import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
import { AUTH_SESSION_CHANGE_KEY } from "@/lib/auth/session-sync";
import { authApi } from "@/lib/api/client";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import PayrollPage from "@/app/(dashboard)/admin/payroll/page";
import { DashboardAuthGuard } from "@/components/auth/dashboard-auth-guard";

vi.mock("@/components/hr/payroll-workspace", () => ({
  PayrollWorkspace: () => <p>Payroll records</p>,
}));

const replace = vi.fn();
const navigationState = vi.hoisted(() => ({ search: "" }));

vi.mock("next/navigation", () => ({
  usePathname: () => "/reviews/assignment-1",
  useRouter: () => ({ replace }),
  useSearchParams: () => new URLSearchParams(navigationState.search),
}));

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: { queries: { retry: false } },
        })
      }
    >
      {children}
    </QueryClientProvider>
  );
}

describe("DashboardAuthGuard", () => {
  it("hides protected content when another tab changes the session", async () => {
    render(
      <DashboardAuthGuard
        initialUser={{
          id: "owner",
          email: "owner@example.vn",
          roles: ["USER"],
          accountType: "INDIVIDUAL_APPLICANT",
        }}
      >
        <p>Protected wallet content</p>
      </DashboardAuthGuard>,
      { wrapper: Wrapper },
    );
    expect(screen.getByText("Protected wallet content")).toBeDefined();
    act(() =>
      window.dispatchEvent(
        new StorageEvent("storage", { key: AUTH_SESSION_CHANGE_KEY }),
      ),
    );
    await waitFor(() =>
      expect(screen.queryByText("Protected wallet content")).toBeNull(),
    );
    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith(
        "/login?next=%2Freviews%2Fassignment-1",
      ),
    );
  });
  beforeEach(() => {
    replace.mockReset();
    navigationState.search = "";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          error: { code: "AUTH_REQUIRED", message: "unauthorized" },
        }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      ),
    );
  });

  it("keeps the previous workspace hidden throughout a delayed refresh", async () => {
    let finish!: (response: null) => void;
    const refresh = vi.spyOn(authApi, "currentUser").mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    render(
      <DashboardAuthGuard
        initialUser={{
          id: "old",
          email: "old@example.test",
          roles: ["USER"],
          accountType: "INDIVIDUAL_APPLICANT",
        }}
      >
        <p>Private workspace</p>
      </DashboardAuthGuard>,
      { wrapper: Wrapper },
    );
    expect(screen.getByText("Private workspace")).toBeTruthy();
    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", { key: AUTH_SESSION_CHANGE_KEY }),
      );
    });
    await waitFor(() =>
      expect(screen.queryByText("Private workspace")).toBeNull(),
    );
    expect(screen.getByRole("status").textContent).toContain(
      "Đang xác thực phiên",
    );
    expect(replace).not.toHaveBeenCalled();
    expect(refresh).toHaveBeenCalledOnce();
    finish(null);
    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith(
        "/login?next=%2Freviews%2Fassignment-1",
      ),
    );
    expect(replace).toHaveBeenCalledOnce();
    refresh.mockRestore();
    expect(screen.queryByText("Private workspace")).toBeNull();
  });

  it("keeps payroll hidden through a session refresh that removes SUPER_ADMIN but retains payroll grants", async () => {
    const employee = {
      id: "employee",
      email: "employee@example.test",
      roles: ["SUPER_ADMIN"],
      accountType: null,
      isEmployee: true,
      permissions: ["hr.attendance.read", "hr.payroll.read"],
    };
    let finish!: (user: typeof employee) => void;
    const pending = new Promise<typeof employee>((resolve) => {
      finish = resolve;
    });
    const refresh = vi
      .spyOn(authApi, "currentUser")
      .mockReturnValueOnce(pending);
    try {
      render(
        <DashboardAuthGuard initialUser={employee}>
          <PayrollPage />
        </DashboardAuthGuard>,
        { wrapper: Wrapper },
      );
      expect(screen.getByText("Payroll records")).toBeTruthy();
      act(() => {
        window.dispatchEvent(
          new StorageEvent("storage", { key: AUTH_SESSION_CHANGE_KEY }),
        );
      });
      expect(await screen.findByRole("status")).toBeTruthy();
      expect(screen.queryByText("Payroll records")).toBeNull();
      finish({ ...employee, roles: ["USER"] });
      expect(
        await screen.findByText("Trang này chưa mở cho tài khoản của bạn"),
      ).toBeTruthy();
      expect(screen.queryByText("Payroll records")).toBeNull();
      expect(refresh).toHaveBeenCalledOnce();
      expect(replace).not.toHaveBeenCalled();
    } finally {
      refresh.mockRestore();
    }
  });

  it("preserves the protected destination when redirecting to login", async () => {
    render(
      <DashboardAuthGuard initialUser={null}>
        <div>protected</div>
      </DashboardAuthGuard>,
      { wrapper: Wrapper },
    );

    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith(
        "/login?next=%2Freviews%2Fassignment-1",
      ),
    );
  });

  it("hides the dashboard and sends incomplete accounts to setup", async () => {
    render(
      <DashboardAuthGuard
        initialUser={{
          id: "new-member",
          email: "new.member@gmail.com",
          roles: ["USER"],
          accountType: "PUBLIC_USER",
          accountSetup: {
            required: true,
            usernameRequired: true,
            passwordRequired: true,
          },
        }}
      >
        <p>Protected wallet content</p>
      </DashboardAuthGuard>,
      { wrapper: Wrapper },
    );

    expect(screen.queryByText("Protected wallet content")).toBeNull();
    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith(
        "/complete-profile?next=%2Freviews%2Fassignment-1",
      ),
    );
  });

  it("preserves a protected destination query when redirecting to login", async () => {
    navigationState.search = "tab=history&page=3";
    render(
      <DashboardAuthGuard initialUser={null}>
        <div>protected</div>
      </DashboardAuthGuard>,
      { wrapper: Wrapper },
    );

    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith(
        "/login?next=%2Freviews%2Fassignment-1%3Ftab%3Dhistory%26page%3D3",
      ),
    );
  });
});
