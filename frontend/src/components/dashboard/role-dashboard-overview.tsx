import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { IntentLink } from "@/components/ui/intent-link";

import { ApplicantUpgradeCard } from "@/components/dashboard/applicant-upgrade-card";
import type { AccountType, AuthUser } from "@/lib/api/types";
import type { WorkspacePersona } from "@/lib/auth/role-workspaces";

type RoleWorkspacePersona = WorkspacePersona;

interface Action {
  href: string;
  label: string;
  detail: string;
  icon: typeof BookOpen;
}

const publicAction: Action = {
  href: "/works",
  label: "Thư viện đề cử",
  detail: "Tìm theo tên, chủ đề hoặc danh mục.",
  icon: BookOpen,
};

const staffWorkspaces: Record<
  Exclude<RoleWorkspacePersona, "VIEWER" | "USER">,
  {
    eyebrow: string;
    title: string;
    description: string;
    primaryAction: Action;
  }
> = {
  MODERATOR: {
    eyebrow: "Khu vực thẩm định",
    title: "Hồ sơ chờ thẩm định",
    description:
      "Tập trung vào hồ sơ được phân công, tiêu chí 5T và những thời hạn cần ưu tiên.",
    primaryAction: {
      href: "/reviews",
      label: "Mở danh sách hồ sơ chờ thẩm định",
      detail: "Xem phân công và tiếp tục phiên đánh giá.",
      icon: ClipboardCheck,
    },
  },
  SUPER_ADMIN: {
    eyebrow: "Khu vực điều hành",
    title: "Điều hành toàn hệ thống",
    description:
      "Quan sát vận hành liên phòng ban, kiểm soát ngoại lệ và truy cập các công cụ quản trị được cấp.",
    primaryAction: {
      href: "/admin/dashboard",
      label: "Mở bảng điều hành",
      detail: "Tổng quan vận hành và tín hiệu cần ưu tiên.",
      icon: ShieldCheck,
    },
  },
  DATA_MANAGER: {
    eyebrow: "Không gian quản lý dữ liệu",
    title: "Quản lý dữ liệu lịch sử",
    description:
      "Tiếp nhận, chuẩn hóa và gửi dữ liệu lịch sử để Admin xác minh trước khi công bố.",
    primaryAction: {
      href: "/data-manager",
      label: "Mở không gian quản lý dữ liệu",
      detail: "Truy cập khu vực dành riêng cho chuyên viên quản lý dữ liệu.",
      icon: BookOpen,
    },
  },
};

export function RoleDashboardOverview({
  persona,
  accountType,
  onUpgraded,
}: {
  persona: RoleWorkspacePersona;
  accountType?: AccountType | null;
  onUpgraded?: (user: AuthUser) => void;
}) {
  const isViewer = persona === "VIEWER";
  const isStaff =
    persona === "MODERATOR" ||
    persona === "SUPER_ADMIN" ||
    persona === "DATA_MANAGER";
  const workspace =
    persona === "VIEWER" || persona === "USER"
      ? undefined
      : staffWorkspaces[persona];
  const title = workspace?.title ?? "Chào mừng bạn đến Tinh Hoa Việt";
  const description = isViewer
    ? "Bạn có thể khám phá đề cử, tham gia cộng đồng hoặc bắt đầu hồ sơ của mình. Khi gửi hồ sơ, hãy chọn tư cách cá nhân hoặc đại diện tổ chức."
    : (workspace?.description ?? "");
  const primaryAction = workspace?.primaryAction ?? publicAction;
  const staffShortcuts =
    persona === "MODERATOR"
      ? ([
          ["Hồ sơ cần thẩm định", "/reviews"],
          ["Công việc được giao", "/work-allocations"],
          ["Thư viện đề cử", "/works"],
        ] as const)
      : persona === "DATA_MANAGER"
        ? ([
            ["Không gian quản lý dữ liệu", "/data-manager"],
            ["Thư viện đề cử", "/works"],
            ["Tra cứu bằng xác lập", "/verify"],
          ] as const)
        : ([
            ["Tổng quan vận hành", "/admin/dashboard"],
            ["Phân công hồ sơ", "/admin/work-allocations"],
            ["Quản lý bằng xác lập", "/admin/certificates"],
          ] as const);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <header>
        <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.2em] text-primary-700">
          {isViewer ? "Không gian cá nhân" : "Công việc hôm nay"}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-[-0.04em] sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-neutral-600">
          {description}
        </p>
      </header>

      {isViewer && accountType === "PUBLIC_USER" ? (
        <ApplicantUpgradeCard onUpgraded={onUpgraded} />
      ) : null}

      {isViewer ? (
        <nav
          aria-label="Việc có thể làm với tài khoản tra cứu"
          className="flex flex-wrap gap-3"
        >
          <IntentLink
            className="inline-flex min-h-11 items-center rounded-lg border border-[var(--theme-border)] px-4 text-sm font-bold"
            href="/works"
          >
            Thư viện đề cử
          </IntentLink>
          <IntentLink
            className="inline-flex min-h-11 items-center rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 text-sm font-bold text-[var(--theme-text)]"
            href="/verify"
          >
            Tra cứu bằng xác lập
          </IntentLink>
          <IntentLink
            className="inline-flex min-h-11 items-center rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 text-sm font-bold text-[var(--theme-text)]"
            href="/help"
          >
            Xem hướng dẫn tài khoản
          </IntentLink>
        </nav>
      ) : null}

      {primaryAction && !isViewer ? (
        <section className="hero-grid-surface relative overflow-hidden rounded-2xl bg-neutral-950 px-6 py-8 text-white shadow-[0_24px_70px_rgb(15_15_15/0.16)] sm:px-8 lg:grid lg:min-h-72 lg:grid-cols-[1fr_auto] lg:items-end lg:px-10 lg:py-10">
          <div className="relative z-10 max-w-2xl">
            <span className="grid size-11 place-items-center rounded-lg border border-gold-300/30 bg-gold-300/10 text-gold-300">
              {isViewer ? (
                <Sparkles aria-hidden="true" className="size-5" />
              ) : (
                <ShieldCheck aria-hidden="true" className="size-5" />
              )}
            </span>
            <p className="mt-7 font-mono text-[0.65rem] font-bold uppercase tracking-[0.2em] text-gold-300">
              Bắt đầu tại đây
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
              {primaryAction.label}
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              {primaryAction.detail}
            </p>
          </div>
          <IntentLink
            className="relative z-10 mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary-600 px-5 text-sm font-bold text-white hover:bg-primary-500 lg:mt-0"
            href={primaryAction.href}
          >
            {primaryAction.label}
            <ArrowRight aria-hidden="true" className="size-4" />
          </IntentLink>
        </section>
      ) : null}

      {isStaff ? (
        <nav
          aria-label="Lối tắt công việc"
          className="workspace-shortcut-list grid gap-2 sm:grid-cols-3"
        >
          {staffShortcuts.map(([label, href]) => (
            <IntentLink
              className="flex min-h-12 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 text-center text-sm font-bold text-[var(--theme-text)]"
              href={href}
              key={href}
            >
              {label}
            </IntentLink>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
