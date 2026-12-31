"use client";

import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { type PropsWithChildren, useRef, useState } from "react";

import { ThemeToggle } from "@/components/theme/theme-toggle";
import { LogoutButton } from "@/components/auth/logout-button";
import { VoucherSummaryBanner } from "@/components/vouchers/voucher-summary-banner";
import { DisplayNameSetupNotice } from "@/components/account/display-name-setup-notice";
import {
  isCustomerAccount,
  resolveDefaultWorkspace,
} from "@/lib/auth/role-workspaces";
import { useAuthUser } from "@/lib/auth/user-context";

import { BrandMark } from "./brand-mark";
import { DashboardContextHeader } from "./dashboard-context-header";
import { DashboardNavigation } from "./dashboard-navigation";
import { useNavigationOverlay } from "./use-navigation-overlay";
import { NavigationBreadcrumb } from "./navigation-breadcrumb";
import { SiteMobileNavigation } from "./site-mobile-navigation";
import "./navigation.css";

export function DashboardShell({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const adminArea = pathname.startsWith("/admin");
  const user = useAuthUser();
  const roles = user?.roles ?? [];
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const navigationButtonRef = useRef<HTMLButtonElement>(null);
  const navigationPanelRef = useRef<HTMLDivElement>(null);
  const navigationReturnFocusRef = useRef<HTMLElement | null>(null);

  function openNavigation(trigger: HTMLElement | null) {
    navigationReturnFocusRef.current = trigger;
    setNavigationOpen(true);
  }

  function closeNavigation({ restoreFocus = true } = {}) {
    setNavigationOpen(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() =>
        navigationReturnFocusRef.current?.focus(),
      );
    }
  }

  useNavigationOverlay(
    navigationOpen,
    navigationPanelRef,
    (restoreFocus = true) => closeNavigation({ restoreFocus }),
    `${user?.id ?? ""}:${roles.join(",")}:${user?.permissions?.join(",") ?? ""}`,
  );

  return (
    <div
      className={[
        adminArea
          ? "dashboard-shell dashboard-shell--admin"
          : "dashboard-shell dashboard-shell--workspace",
        sidebarCollapsed ? "dashboard-shell--collapsed" : "",
      ].join(" ")}
    >
      <aside className="dashboard-sidebar">
        <div className="dashboard-sidebar__header">
          <BrandMark compact />
          <button
            aria-label={
              sidebarCollapsed
                ? "Mở rộng thanh điều hướng"
                : "Thu gọn thanh điều hướng"
            }
            aria-expanded={!sidebarCollapsed}
            className="dashboard-sidebar__toggle"
            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
            title={
              sidebarCollapsed
                ? "Mở rộng thanh điều hướng"
                : "Thu gọn thanh điều hướng"
            }
            type="button"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen aria-hidden="true" size={20} />
            ) : (
              <PanelLeftClose aria-hidden="true" size={20} />
            )}
          </button>
        </div>
        <DashboardNavigation
          area={adminArea ? "admin" : "workspace"}
          roles={roles}
          showQuickNavigation={false}
        />
      </aside>
      <div className="dashboard-shell__content">
        <DashboardContextHeader
          navigationButtonRef={navigationButtonRef}
          navigationOpen={navigationOpen}
          onOpenNavigation={() => openNavigation(navigationButtonRef.current)}
          user={user}
        />
        {!adminArea &&
          ["/workspace", "/dashboard"].includes(pathname) &&
          user &&
          isCustomerAccount(user) && <VoucherSummaryBanner userId={user.id} />}
        <DisplayNameSetupNotice />
        <main className="dashboard-main" id="main-content">
          <NavigationBreadcrumb />
          <div className="dashboard-page-stage" key={pathname}>
            {children}
          </div>
        </main>
      </div>
      {!adminArea ? (
        <SiteMobileNavigation
          pathname={pathname}
          personalHref={resolveDefaultWorkspace(roles, user?.permissions ?? [])}
          canSubmit={roles.includes("USER") && !roles.includes("DATA_MANAGER")}
          reviewer={
            roles.includes("MODERATOR") && !roles.includes("DATA_MANAGER")
          }
          dataManager={roles.includes("DATA_MANAGER")}
        />
      ) : null}
      {navigationOpen ? (
        <div className="dashboard-workspace-drawer">
          <button
            aria-label={`Đóng điều hướng ${adminArea ? "quản trị" : "workspace"}`}
            className="dashboard-workspace-drawer__backdrop"
            onClick={() => closeNavigation()}
            type="button"
          />
          <div
            aria-label={
              adminArea ? "Điều hướng quản trị" : "Điều hướng workspace"
            }
            aria-modal="true"
            className="dashboard-workspace-drawer__panel"
            id="dashboard-workspace-navigation"
            ref={navigationPanelRef}
            role="dialog"
          >
            <div className="dashboard-workspace-drawer__header">
              <div>
                <p>Đề cử Tinh Hoa Việt</p>
                <h2>{adminArea ? "Khu vực quản trị" : "Không gian cá nhân"}</h2>
              </div>
              <button
                aria-label={`Đóng điều hướng ${adminArea ? "quản trị" : "workspace"}`}
                onClick={() => closeNavigation()}
                type="button"
              >
                <X
                  aria-hidden="true"
                  focusable="false"
                  size={20}
                  strokeWidth={1.75}
                />
              </button>
            </div>
            <DashboardNavigation
              area={adminArea ? "admin" : "workspace"}
              onNavigate={() => closeNavigation({ restoreFocus: false })}
              roles={roles}
              showQuickNavigation={false}
            />
            <div className="dashboard-workspace-drawer__account">
              <ThemeToggle />
              <LogoutButton />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
