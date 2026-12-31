"use client";

import {
  BookOpen,
  FilePlus2,
  Bell,
  ClipboardCheck,
  Database,
  House,
  UserRound,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { activeNavigationHref } from "./navigation-config";
import { isPreviewRelease, isPreviewRestrictedPath } from "@/lib/release-mode";

function isWorkspacePath(pathname: string) {
  return [
    "/vouchers",
    "/workspace",
    "/dashboard",
    "/account",
    "/activity",
    "/attendance",
    "/blockchain",
    "/certificates",
    "/dossiers",
    "/data-manager",
    "/help",
    "/leave",
    "/notifications",
    "/overtime",
    "/payments",
    "/wallet",
    "/membership",
    "/advertising",
    "/reviews",
    "/work-allocations",
    "/admin",
  ].some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

// On the home page reserve speculative navigation for the primary library CTA.
export function publicNavPrefetch(
  pathname: string,
  href: string,
  guest = false,
) {
  if (guest && href === "/dossiers/new") return false;
  return pathname === "/" && href !== "/works" ? false : undefined;
}

export function SiteMobileNavigation({
  pathname,
  personalHref,
  canSubmit,
  guest = false,
  reviewer = false,
  dataManager = false,
}: {
  pathname: string;
  personalHref: string;
  canSubmit: boolean;
  guest?: boolean;
  reviewer?: boolean;
  dataManager?: boolean;
}) {
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = bar.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    // Enlarged labels can wrap beyond the CSS fallback. The border box
    // already includes the safe area, so reserve its height only once.
    const root = document.documentElement.style;
    const observer = new ResizeObserver(([entry]) => {
      const height = entry?.borderBoxSize?.[0]?.blockSize ?? node.offsetHeight;
      if (height)
        root.setProperty("--mobile-navigation-inset", Math.ceil(height) + "px");
      else root.removeProperty("--mobile-navigation-inset");
    });
    observer.observe(node, { box: "border-box" });
    return () => {
      observer.disconnect();
      root.removeProperty("--mobile-navigation-inset");
    };
  }, []);

  const submission = pathname === "/dossiers/new";
  const items = (
    dataManager
      ? [
          { href: "/data-manager", label: "Dữ liệu", icon: Database },
          { href: "/notifications", label: "Thông báo", icon: Bell },
          { href: "/account", label: "Tài khoản", icon: UserRound },
          { href: "/works", label: "Thư viện", icon: BookOpen },
        ]
      : reviewer
        ? [
            { href: "/reviews", label: "Thẩm định", icon: ClipboardCheck },
            { href: "/work-allocations", label: "Công việc", icon: BookOpen },
            { href: "/works", label: "Thư viện", icon: BookOpen },
            { href: "/notifications", label: "Thông báo", icon: Bell },
            { href: "/account", label: "Tài khoản", icon: UserRound },
          ]
        : [
            { href: "/", label: "Trang chủ", icon: House },
            { href: "/works", label: "Khám phá", icon: BookOpen },
            ...(canSubmit && !isPreviewRelease()
              ? [
                  {
                    href: "/dossiers/new",
                    label: "Gửi hồ sơ",
                    icon: FilePlus2,
                  },
                ]
              : []),
            { href: "/community", label: "Cộng đồng", icon: UsersRound },
            { href: personalHref, label: "Cá nhân", icon: UserRound },
          ]
  ).filter(
    (item) => !isPreviewRelease() || !isPreviewRestrictedPath(item.href),
  );
  const activeHref =
    reviewer || dataManager
      ? activeNavigationHref(
          pathname,
          items.map((item) => item.href),
        )
      : undefined;
  return (
    <nav
      aria-label={
        dataManager
          ? "Điều hướng dữ liệu"
          : reviewer
            ? "Điều hướng công việc"
            : "Điều hướng di động"
      }
      ref={bar}
      className="site-mobile-navigation"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map(({ href, label, icon: Icon }) => {
        const active =
          reviewer || dataManager
            ? href === activeHref
            : label === "Cá nhân"
              ? isWorkspacePath(pathname) &&
                !(submission && canSubmit && !isPreviewRelease())
              : href === "/"
                ? pathname === "/"
                : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className="site-mobile-navigation__item"
            prefetch={
              href === "/account"
                ? false
                : publicNavPrefetch(pathname, href, guest)
            }
            href={href}
            key={href}
          >
            <Icon aria-hidden="true" className="site-mobile-navigation__icon" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
