"use client";

import {
  BadgeCheck,
  BadgeDollarSign,
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Clock3,
  FileCheck2,
  FileText,
  Eye,
  Gauge,
  CircleHelp,
  House,
  History,
  Inbox,
  Network,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Signature,
  UsersRound,
  Building2,
  MapPinned,
  Wallet,
  CreditCard,
  Database,
  Megaphone,
  Ticket,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IntentLink } from "@/components/ui/intent-link";

import { useAuthUser } from "@/lib/auth/user-context";
import {
  isCustomerAccount,
  resolveWorkspacePersona,
  resolveAdminEntryPoint,
  type WorkspacePersona,
} from "@/lib/auth/role-workspaces";
import { cn } from "@/lib/utils";
import { IconFrame } from "@/components/ui/icon-frame";
import { isPreviewRelease, isPreviewRestrictedPath } from "@/lib/release-mode";

type NavigationItem = {
  href: string;
  label: string;
  icon: typeof Gauge;
  permission?: string;
  permissions?: readonly string[];
  allowedRoles?: readonly string[];
  excludedRoles?: readonly string[];
};

type NavigationSection = {
  label: string;
  items: NavigationItem[];
};

const discoveryItems: NavigationItem[] = [
  { href: "/workspace", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/", label: "Trang chủ", icon: House },
  { href: "/works", label: "Thư viện đề cử", icon: BookOpen },
  { href: "/community", label: "Cộng đồng", icon: UsersRound },
  { href: "/events", label: "Sự kiện", icon: CalendarDays },
  { href: "/verify", label: "Tra cứu bằng xác lập", icon: ShieldCheck },
];

const personalItems: NavigationItem[] = [
  { href: "/vouchers", label: "Ưu đãi của tôi", icon: Ticket },
  {
    href: "/advertising",
    label: "Quảng cáo của tôi",
    icon: Megaphone,
    allowedRoles: ["USER", "SUPER_ADMIN"],
  },
  { href: "/notifications", label: "Thông báo", icon: Bell },
  { href: "/account", label: "Tài khoản", icon: Settings },
  { href: "/activity", label: "Hoạt động gần đây", icon: History },
  { href: "/membership", label: "Thẻ thành viên", icon: CreditCard },
  { href: "/wallet", label: "Ví của tôi", icon: Wallet },
];

const affiliateItem: NavigationItem = {
  href: "/affiliate",
  label: "Tiếp thị liên kết",
  icon: UsersRound,
  allowedRoles: ["USER"],
  excludedRoles: ["MODERATOR", "SUPER_ADMIN"],
};

const publicSupportItem: NavigationItem = {
  href: "/help",
  label: "Hướng dẫn",
  icon: CircleHelp,
};

const adminSupportItem: NavigationItem = {
  href: "/admin/guide",
  label: "Hướng dẫn",
  icon: CircleHelp,
};

const userItems: NavigationItem[] = [
  { href: "/dossiers", label: "Hồ sơ của tôi", icon: FileText },
  { href: "/certificates", label: "Bằng xác lập", icon: FileCheck2 },
];

const reviewerItems: NavigationItem[] = [
  { href: "/reviews", label: "Việc thẩm định", icon: ClipboardCheck },
  {
    href: "/work-allocations",
    label: "Công việc được giao",
    icon: ClipboardCheck,
  },
  { href: "/attendance", label: "Chấm công", icon: Clock3 },
  { href: "/leave", label: "Nghỉ phép", icon: CalendarDays },
  { href: "/overtime", label: "Tăng ca", icon: Clock3 },
];

const employeeItems: NavigationItem[] = reviewerItems.slice(2);

const adminItems: NavigationItem[] = [
  {
    href: "/admin/nomination-records",
    label: "Hồ sơ đề cử",
    icon: FileText,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/promotions",
    label: "Tiếp thị & khuyến mại",
    icon: Ticket,
    permissions: ["promotions.manage", "promotions.read"],
  },
  {
    href: "/admin/advertising",
    label: "Quản trị quảng cáo",
    icon: Megaphone,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/memberships",
    label: "Gói thành viên",
    icon: CreditCard,
    permissions: ["memberships.manage"],
  },
  {
    href: "/admin/events",
    label: "Sự kiện cộng đồng",
    icon: CalendarDays,
    permissions: ["memberships.manage"],
  },
  {
    href: "/admin/reviews",
    label: "Tiếp nhận hồ sơ",
    icon: FileText,
    permission: "review.assign",
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/work-allocations",
    label: "Phân công công việc",
    icon: ClipboardCheck,
    permission: "work.allocations.manage",
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/hr",
    label: "Tổng quan nhân sự",
    icon: LayoutDashboard,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/employees",
    label: "Nhân sự",
    icon: UsersRound,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/departments",
    label: "Phòng ban",
    icon: Building2,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/overtime",
    label: "Duyệt tăng ca",
    icon: Clock3,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/leave",
    label: "Duyệt nghỉ phép",
    icon: CalendarDays,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/attendance",
    label: "Chấm công",
    icon: Clock3,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/attendance/worksites",
    label: "Điểm chấm công",
    icon: MapPinned,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/payroll",
    label: "Bảng lương",
    icon: BadgeDollarSign,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/payments",
    label: "Quản lý phí hồ sơ",
    icon: BadgeDollarSign,
    permissions: [
      "billing.fees.read",
      "billing.fees.policies.create",
      "billing.fees.policies.approve",
      "billing.fees.policies.cancel",
      "billing.fees.waivers.request",
      "billing.fees.waivers.approve",
      "payments.read",
      "payments.issue",
      "payments.reconcile",
    ],
  },
  {
    href: "/admin/payments/history",
    label: "Lịch sử thanh toán",
    icon: History,
    permission: "payments.read",
  },
  {
    href: "/admin/withdrawals",
    label: "Duyệt yêu cầu rút",
    icon: Wallet,
    permission: "finance.read",
  },
  {
    href: "/admin/affiliate",
    label: "Tiếp thị liên kết",
    icon: UsersRound,
    permissions: [
      "affiliate.profiles.manage",
      "affiliate.commissions.approve",
      "affiliate.rules.manage",
    ],
  },
  {
    href: "/admin/dashboard",
    label: "Tổng quan vận hành",
    icon: Gauge,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/users",
    label: "Người dùng",
    icon: UsersRound,
    permission: "users.read",
  },
  {
    href: "/admin/notifications",
    label: "Gửi thông báo",
    icon: Bell,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/content",
    label: "Nội dung công bố",
    icon: FileText,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/historical-nominations",
    label: "Xác minh hồ sơ lịch sử",
    icon: Database,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/certificates",
    label: "Quản lý bằng xác lập",
    icon: BadgeCheck,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/audit",
    label: "Lịch sử hoạt động",
    icon: History,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/reports",
    label: "Báo cáo",
    icon: FileCheck2,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/community",
    label: "Kiểm duyệt cộng đồng",
    icon: UsersRound,
    permissions: ["community.moderate", "community.manage"],
  },
];

const blockchainSignerItems: NavigationItem[] = [
  {
    href: "/admin/registry",
    label: "Ghi nhận hồ sơ",
    icon: Signature,
    allowedRoles: ["SUPER_ADMIN"],
  },
];

const adminNavigationGroups = [
  { label: "Tiếp thị & khuyến mại", hrefs: ["/admin/promotions"] },
  {
    label: "Hồ sơ & thẩm định",
    hrefs: [
      "/admin/reviews",
      "/admin/work-allocations",
      "/admin/certificates",
      "/admin/historical-nominations",
    ],
  },
  {
    label: "Cộng đồng & chương trình",
    hrefs: [
      "/admin/advertising",
      "/admin/memberships",
      "/admin/events",
      "/admin/community",
    ],
  },
  {
    label: "Tài chính & vận hành",
    hrefs: [
      "/admin/dashboard",
      "/admin/payments",
      "/admin/payments/history",
      "/admin/withdrawals",
      "/admin/affiliate",
      "/admin/reports",
    ],
  },
  {
    label: "Quản trị nhân sự",
    hrefs: [
      "/admin/hr",
      "/admin/employees",
      "/admin/departments",
      "/admin/attendance/worksites",
      "/admin/attendance",
      "/admin/leave",
      "/admin/overtime",
      "/admin/payroll",
    ],
  },
  {
    label: "Nội dung & hệ thống",
    hrefs: [
      "/admin/users",
      "/admin/notifications",
      "/admin/content",
      "/admin/audit",
    ],
  },
] satisfies Array<{ label: string; hrefs: string[] }>;

const hrRows = [
  { label: "Tổng quan nhân sự", paths: ["/admin/hr"], icon: LayoutDashboard },
  { label: "Nhân viên", paths: ["/admin/employees"], icon: UsersRound },
  {
    label: "Tổ chức",
    paths: ["/admin/departments", "/admin/attendance/worksites"],
    icon: Network,
  },
  { label: "Chấm công", paths: ["/admin/attendance"], icon: Clock3 },
  {
    label: "Phê duyệt",
    paths: ["/admin/leave", "/admin/overtime"],
    icon: Inbox,
  },
  { label: "Tiền lương", paths: ["/admin/payroll"], icon: Wallet },
];

function navigationRows(
  section: NavigationSection,
  activeHref?: string,
): Array<
  NavigationItem & { grouped?: boolean; expanded?: boolean; child?: boolean }
> {
  if (section.label !== "Quản trị nhân sự") return section.items;

  return hrRows.flatMap(({ label, paths, icon }) => {
    const destinations = paths.flatMap((path) =>
      section.items.filter((item) => item.href === path),
    );
    const first = destinations[0];
    if (!first) return [];

    const grouped = destinations.length > 1;
    const expanded =
      grouped && destinations.some((item) => item.href === activeHref);
    return [
      { ...first, label, icon, grouped, expanded },
      ...(expanded
        ? destinations.map((item) => ({ ...item, child: true }))
        : []),
    ];
  });
}

function canAccess(
  item: NavigationItem,
  roles: readonly string[],
  permissions: readonly string[],
): boolean {
  return (
    (!item.allowedRoles ||
      item.allowedRoles.some((role) => roles.includes(role))) &&
    (!item.excludedRoles ||
      !item.excludedRoles.some((role) => roles.includes(role))) &&
    (!item.permission ||
      roles.includes("SUPER_ADMIN") ||
      permissions.includes(item.permission)) &&
    (!item.permissions ||
      roles.includes("SUPER_ADMIN") ||
      item.permissions.some((permission) => permissions.includes(permission)))
  );
}

function sectionsFor(
  persona: WorkspacePersona,
  roles: readonly string[],
  permissions: readonly string[],
  isEmployee: boolean,
  area: "workspace" | "admin",
): NavigationSection[] {
  if (roles.includes("DATA_MANAGER")) {
    return [
      {
        label: "Quản lý dữ liệu",
        items: [
          {
            href: "/data-manager",
            label: "Hồ sơ đề cử",
            icon: BookOpen,
          },
          {
            href: "/admin/nomination-records",
            label: "Kho hồ sơ đề cử",
            icon: FileText,
          },
          {
            href: "/data-manager/content",
            label: "Nội dung công bố",
            icon: Eye,
          },
        ],
      },
    ];
  }

  const operationalItems = adminItems.filter((item) =>
    canAccess(item, roles, permissions),
  );
  const operationalSections = adminNavigationGroups
    .map((group) => ({
      label: group.label,
      items: operationalItems.filter((item) => group.hrefs.includes(item.href)),
    }))
    .filter((section) => section.items.length > 0);
  const adminEntryPoint = resolveAdminEntryPoint(roles, permissions);
  const adminEntryItems: NavigationItem[] = adminEntryPoint
    ? [
        {
          href: adminEntryPoint.href,
          label: adminEntryPoint.label,
          icon: ShieldCheck,
        },
      ]
    : [];

  if (area === "admin") {
    return [
      {
        label: "Điều hướng",
        items: [
          {
            href: "/workspace",
            label: "Không gian cá nhân",
            icon: LayoutDashboard,
          },
          ...(roles.includes("SUPER_ADMIN")
            ? [{ href: "/admin", label: "Tổng quan quản trị", icon: Gauge }]
            : []),
          { href: "/", label: "Trang chủ", icon: House },
          { href: "/community", label: "Cộng đồng", icon: UsersRound },
          ...(roles.includes("MODERATOR")
            ? [
                {
                  href: "/reviews",
                  label: "Không gian thẩm định",
                  icon: ClipboardCheck,
                },
              ]
            : []),
          ...(roles.includes("USER")
            ? [{ href: "/dossiers", label: "Hồ sơ cá nhân", icon: FileText }]
            : []),
        ],
      },
      ...operationalSections,
      ...(canAccess(blockchainSignerItems[0]!, roles, permissions)
        ? [{ label: "Xác lập", items: blockchainSignerItems }]
        : []),
      {
        label: "Hỗ trợ",
        items: [
          roles.includes("SUPER_ADMIN") ? adminSupportItem : publicSupportItem,
        ],
      },
    ];
  }

  if (roles.includes("MODERATOR")) {
    return [
      { label: "Thẩm định", items: reviewerItems.slice(0, 2) },
      ...(roles.includes("USER")
        ? [{ label: "Hồ sơ cá nhân", items: userItems }]
        : []),
      {
        label: "Nhân sự",
        items: isEmployee ? employeeItems : employeeItems.slice(0, 1),
      },
      { label: "Khám phá", items: discoveryItems },
      { label: "Tài chính & dịch vụ", items: personalItems.slice(0, 2) },
      {
        label: "Tài khoản",
        items: personalItems.filter((item) =>
          ["/notifications", "/account", "/activity"].includes(item.href),
        ),
      },
      ...(adminEntryItems.length
        ? [{ label: "Quản trị", items: adminEntryItems }]
        : []),
      ...(canAccess(blockchainSignerItems[0]!, roles, permissions)
        ? [{ label: "Xác lập", items: blockchainSignerItems }]
        : []),
      { label: "Hỗ trợ", items: [publicSupportItem] },
    ];
  }

  return [
    { label: "Tổng quan", items: discoveryItems.slice(0, 1) },
    ...(roles.includes("USER")
      ? [{ label: "Hồ sơ & xác lập", items: userItems }]
      : []),
    ...(roles.includes("USER") && isEmployee
      ? [{ label: "Nhân sự", items: employeeItems }]
      : []),
    {
      label: "Tài chính & dịch vụ",
      items: [...personalItems, affiliateItem].filter((item) =>
        [
          "/vouchers",
          "/advertising",
          "/membership",
          "/wallet",
          "/affiliate",
        ].includes(item.href),
      ),
    },
    {
      label: "Tài khoản",
      items: personalItems.filter((item) =>
        ["/notifications", "/account", "/activity"].includes(item.href),
      ),
    },
    { label: "Khám phá", items: discoveryItems.slice(1) },
    ...(adminEntryItems.length
      ? [{ label: "Quản trị", items: adminEntryItems }]
      : []),
    ...(canAccess(blockchainSignerItems[0]!, roles, permissions)
      ? [{ label: "Xác lập", items: blockchainSignerItems }]
      : []),
    { label: "Hỗ trợ", items: [publicSupportItem] },
  ];
}

function isActive(pathname: string, href: string) {
  if (href === "/data-manager") {
    return pathname === href || pathname.startsWith("/data-manager/records/");
  }
  if (href === "/workspace")
    return pathname === href || pathname === "/dashboard";
  if (href === "/") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function mobileItemsFor(
  persona: WorkspacePersona,
  items: NavigationItem[],
): NavigationItem[] {
  const operational = items.filter((item) => item.href.startsWith("/admin/"));
  const priorities: Record<WorkspacePersona, string[]> = {
    VIEWER: ["/workspace", "/works", "/community"],
    USER: ["/workspace", "/dossiers", "/community", "/wallet"],
    MODERATOR: ["/reviews", "/attendance", "/community", "/work-allocations"],
    SUPER_ADMIN: ["/workspace", "/community", "/works"],
    DATA_MANAGER: ["/data-manager", "/data-manager/content"],
  };
  const byHref = new globalThis.Map(items.map((item) => [item.href, item]));
  const prioritized = [
    ...priorities[persona].map((href) => byHref.get(href)),
    ...operational.filter((item) => !item.href.startsWith("/admin/")),
  ].filter((item): item is NavigationItem => item !== undefined);
  const uniquePrioritized = prioritized.filter(
    (item, index) =>
      prioritized.findIndex((candidate) => candidate.href === item.href) ===
      index,
  );
  const remaining = items.filter(
    (item) =>
      !uniquePrioritized.some((candidate) => candidate.href === item.href),
  );
  return [...uniquePrioritized, ...remaining].slice(0, 4);
}

export function DashboardNavigation({
  roles,
  area,
  className,
  showPrimaryNavigation = true,
  showQuickNavigation = true,
  previewRole,
  previewPathname,
  onNavigate,
}: {
  roles?: readonly string[];
  area?: "workspace" | "admin";
  className?: string;
  tone?: "light" | "dark";
  showPrimaryNavigation?: boolean;
  showQuickNavigation?: boolean;
  previewRole?: WorkspacePersona;
  previewPathname?: string;
  onNavigate?: () => void;
  onOpenMenu?: (trigger: HTMLButtonElement) => void;
}) {
  const pathname = usePathname();
  const activePathname = previewRole ? (previewPathname ?? pathname) : pathname;
  const authUser = useAuthUser();
  const effectiveRoles = roles ?? authUser?.roles ?? [];
  const effectivePermissions = authUser?.permissions ?? [];
  const isEmployee = authUser?.isEmployee ?? false;
  const persona = resolveWorkspacePersona(effectiveRoles);
  const navigationArea =
    area ?? (pathname.startsWith("/admin") ? "admin" : "workspace");
  const preview = isPreviewRelease();
  const sections = [
    ...sectionsFor(
      persona,
      effectiveRoles,
      effectivePermissions,
      isEmployee,
      navigationArea,
    ),
  ].map((section) => ({
    ...section,
    items: section.items.filter(
      (item) =>
        canAccess(item, effectiveRoles, effectivePermissions) &&
        (!["/vouchers", "/wallet", "/membership", "/affiliate"].includes(
          item.href,
        ) ||
          isCustomerAccount({
            roles: effectiveRoles,
            permissions: effectivePermissions,
            isEmployee,
          })) &&
        (!preview || !isPreviewRestrictedPath(item.href)),
    ),
  }));

  const allNavigationItems = sections.flatMap((section) => section.items);
  const activeHref = allNavigationItems
    .filter((item) => isActive(activePathname, item.href))
    .sort((left, right) => right.href.length - left.href.length)[0]?.href;
  const mobileItems =
    navigationArea === "admin"
      ? []
      : mobileItemsFor(persona, allNavigationItems);

  return (
    <>
      {showPrimaryNavigation ? (
        <nav
          className={cn("dashboard-navigation", className)}
          aria-label="Điều hướng"
        >
          {sections.map((section) =>
            section.items.length ? (
              <section
                className="dashboard-navigation__section"
                key={section.label}
              >
                <p className="dashboard-navigation__label">{section.label}</p>
                <div className="dashboard-navigation__links">
                  {navigationRows(section, activeHref).map((item) => {
                    const Icon = item.icon;
                    const active = !item.grouped && item.href === activeHref;
                    const content = (
                      <>
                        {section.label === "Quản trị nhân sự" ? (
                          <Icon
                            aria-hidden="true"
                            className="size-4 shrink-0"
                            strokeWidth={1.75}
                          />
                        ) : (
                          <IconFrame
                            icon={Icon}
                            size="sm"
                            tone={active ? "inverse" : "neutral"}
                          />
                        )}
                        <span>{item.label}</span>
                      </>
                    );
                    return (
                      <IntentLink
                        title={item.label}
                        aria-label={item.label}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "dashboard-navigation__link",
                          active && "dashboard-navigation__link--active",
                          item.expanded && "font-semibold",
                          item.child && "dashboard-navigation__link--hr-child",
                        )}
                        href={
                          previewRole
                            ? `/ui-preview?role=${previewRole}&path=${encodeURIComponent(item.href)}`
                            : item.href
                        }
                        key={item.child ? `child-${item.href}` : item.href}
                        onClick={onNavigate}
                      >
                        {content}
                      </IntentLink>
                    );
                  })}
                </div>
              </section>
            ) : null,
          )}
        </nav>
      ) : null}

      {showQuickNavigation && navigationArea !== "admin" ? (
        <nav
          className="dashboard-mobile-navigation"
          aria-label="Điều hướng nhanh"
        >
          {mobileItems.map((item) => {
            const Icon = item.icon;
            const active = item.href === activeHref;
            const content = (
              <>
                <IconFrame
                  className="dashboard-mobile-navigation__icon"
                  icon={Icon}
                  size="sm"
                  tone={active ? "brand" : "neutral"}
                />
                <span className="dashboard-mobile-navigation__label">
                  {item.label}
                </span>
              </>
            );
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={cn(
                  "dashboard-mobile-navigation__link",
                  active && "dashboard-mobile-navigation__link--active",
                )}
                href={
                  previewRole
                    ? `/ui-preview?role=${previewRole}&path=${encodeURIComponent(item.href)}`
                    : item.href
                }
                key={item.href}
                onClick={onNavigate}
              >
                {content}
              </Link>
            );
          })}
        </nav>
      ) : null}
    </>
  );
}
