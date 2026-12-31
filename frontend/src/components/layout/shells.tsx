"use client";

import {
  BadgeCheck,
  BookOpen,
  ClipboardCheck,
  LogIn,
  Menu,
  Mail,
  MapPin,
  Music2,
  Phone,
  UserPlus,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { usePathname, useSearchParams } from "next/navigation";
import { type PropsWithChildren, useEffect, useRef, useState } from "react";

import { ThemeToggle } from "@/components/theme/theme-toggle";
import { PwaInstallButton } from "@/components/pwa/pwa-install-button";
import { LogoutButton } from "@/components/auth/logout-button";
import { DisplayNameSetupNotice } from "@/components/account/display-name-setup-notice";
import {
  CommunityRoleBadge,
  getAuthenticatedCommunityIdentity,
} from "@/components/community/community-user-identity";
import { MembershipAccountAvatar } from "@/components/membership/membership-account-avatar";
import { profileApi } from "@/lib/api/client";
import {
  isCustomerAccount,
  resolveDefaultWorkspace,
  resolveAdminEntryPoint,
} from "@/lib/auth/role-workspaces";
import { safeLocalDestination } from "@/lib/auth/safe-destination";
import { useAuthStatus, useAuthUser } from "@/lib/auth/user-context";

import { BrandMark } from "./brand-mark";
import { navigationGroups, activeNavigationHref } from "./navigation-config";
import { useNavigationOverlay } from "./use-navigation-overlay";
import { useNavigationAnchor } from "./use-navigation-anchor";
import { NavigationSearch } from "./navigation-search";
import { NavigationBreadcrumb } from "./navigation-breadcrumb";
import { isPreviewRelease } from "@/lib/release-mode";
import {
  SiteMobileNavigation,
  publicNavPrefetch,
} from "./site-mobile-navigation";
import "./navigation.css";

const publicLinks = navigationGroups.flatMap((group) => group.items);
const desktopLinks = publicLinks.filter((item) =>
  ["/", "/works", "/community", "/process", "/verify"].includes(item.href),
);

export function PublicShell({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const contextUser = useAuthUser();
  const authStatus = useAuthStatus();
  const activeUser = authStatus === "authenticated" ? contextUser : null;
  const customer = isCustomerAccount(activeUser);
  const profile = useQuery({
    queryKey: ["profile"],
    queryFn: profileApi.get,
    enabled: Boolean(activeUser),
    staleTime: 60_000,
  });
  const accountIdentity = getAuthenticatedCommunityIdentity({
    displayName: profile.data?.displayName,
    roles: activeUser?.roles,
    permissions: activeUser?.permissions,
  });
  const accountAvatarUrl = profile.data?.avatarMediaId
    ? `/api/v1/community/avatars/${encodeURIComponent(profile.data.avatarMediaId)}`
    : profile.data?.avatarUrl;
  const query = searchParams.toString();
  const currentDestination = safeLocalDestination(
    `${pathname}${query ? `?${query}` : ""}`,
    "/",
  );
  const loginHref = `/login?next=${encodeURIComponent(currentDestination)}`;
  const registerHref = `/register?next=${encodeURIComponent(currentDestination)}`;
  const adminEntryPoint = activeUser
    ? resolveAdminEntryPoint(activeUser.roles, activeUser.permissions ?? [])
    : null;
  const isDataManager = Boolean(activeUser?.roles.includes("DATA_MANAGER"));
  const workspaceHref = activeUser
    ? resolveDefaultWorkspace(activeUser.roles, activeUser.permissions ?? [])
    : "/workspace";
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuReturnFocusRef = useRef<HTMLButtonElement | null>(null);
  const mobileNavigationRef = useRef<HTMLElement>(null);
  const hash = useNavigationAnchor(pathname, query);
  const headerRef = useRef<HTMLElement>(null);
  const canSubmit =
    authStatus === "unauthenticated" ||
    Boolean(activeUser?.roles.includes("USER") && !isDataManager);
  const visibleGroups = navigationGroups.map((group) => ({
    ...group,
    label: group.label === "Khám phá" ? "Tra cứu" : group.label,
    items: group.items.filter(
      (item) =>
        (group.label !== "Khám phá" || item.href === "/verify") &&
        item.href !== "/dossiers/new",
    ),
  }));
  const activePublicHref = activeNavigationHref(
    pathname,
    publicLinks.map((item) => item.href),
    hash,
  );

  const closeMenu = (restoreFocus = true) => {
    setMenuOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() =>
        (menuReturnFocusRef.current ?? menuButtonRef.current)?.focus(),
      );
    }
  };

  const renderMobileLink = (item: (typeof publicLinks)[number]) => {
    const active = item.href === activePublicHref;
    const Icon = item.icon;
    return (
      <Link
        aria-current={active ? "page" : undefined}
        className="public-mobile-nav__link"
        key={item.href}
        href={item.href}
        onClick={() => closeMenu(false)}
      >
        <Icon aria-hidden="true" className="public-mobile-nav__icon" />
        <span>{item.label}</span>
      </Link>
    );
  };

  useNavigationOverlay(
    menuOpen,
    mobileNavigationRef,
    closeMenu,
    `${authStatus}:${activeUser?.id ?? ""}:${activeUser?.roles.join(",") ?? ""}:${activeUser?.permissions?.join(",") ?? ""}`,
  );
  useEffect(() => {
    const closeDetails = (event: Event) => {
      const target = event.target;
      headerRef.current
        ?.querySelectorAll<HTMLDetailsElement>("details[open]")
        .forEach((details) => {
          if (event instanceof KeyboardEvent && event.key === "Escape") {
            details.open = false;
            details.querySelector("summary")?.focus();
          } else if (
            event.type === "click" &&
            target instanceof Node &&
            (!details.contains(target) ||
              (target instanceof Element && target.closest("a,button")))
          )
            details.open = false;
        });
    };
    document.addEventListener("click", closeDetails);
    document.addEventListener("keydown", closeDetails);
    return () => {
      document.removeEventListener("click", closeDetails);
      document.removeEventListener("keydown", closeDetails);
    };
  }, []);
  useEffect(() => {
    headerRef.current
      ?.querySelectorAll<HTMLDetailsElement>("details[open]")
      .forEach((details) => {
        details.open = false;
      });
  }, [pathname, query, authStatus, activeUser?.id]);

  return (
    <div
      className={
        activeUser ? "public-shell public-shell--workspace" : "public-shell"
      }
    >
      <a className="skip-link" href="#main-content">
        Chuyển đến nội dung chính
      </a>
      <header className="public-header" ref={headerRef}>
        <BrandMark variant="public-wordmark" />
        <nav className="public-nav" aria-label="Điều hướng chính">
          {desktopLinks.map((item) => {
            const active = item.href === activePublicHref;
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className="public-nav__link"
                key={item.href}
                href={item.href}
                prefetch={publicNavPrefetch(pathname, item.href)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="public-header__actions">
          <NavigationSearch
            identity={`${authStatus}:${activeUser?.id ?? ""}`}
          />
          <PwaInstallButton
            prefetch={publicNavPrefetch(pathname, "/install")}
          />
          <ThemeToggle />
          {activeUser ? (
            <details className="public-user-menu">
              <summary aria-label="Mở điều hướng tài khoản">
                <MembershipAccountAvatar
                  className="public-user-menu__avatar"
                  displayName={accountIdentity.displayName}
                  size={40}
                  src={accountAvatarUrl}
                  user={activeUser}
                />
                <span className="public-user-menu__identity">
                  <span className="public-user-menu__display-name">
                    {accountIdentity.displayName}
                  </span>
                  <CommunityRoleBadge
                    isAdmin={accountIdentity.isAdmin}
                    roleLabel={accountIdentity.roleLabel}
                  />
                </span>
              </summary>
              <nav
                aria-label="Điều hướng tài khoản"
                className="public-user-menu__panel"
              >
                <Link href={workspaceHref}>
                  {isDataManager ? "Không gian dữ liệu" : "Không gian cá nhân"}
                </Link>
                {activeUser.roles.includes("USER") &&
                  !isDataManager &&
                  !isPreviewRelease() && (
                    <Link href="/dossiers">Hồ sơ của tôi</Link>
                  )}
                {activeUser.roles.includes("MODERATOR") &&
                  !isDataManager &&
                  !isPreviewRelease() && (
                    <Link href="/reviews">Không gian thẩm định</Link>
                  )}
                <Link href="/community/mine">Bài viết của tôi</Link>
                {!isPreviewRelease() && (
                  <Link href="/notifications">Thông báo</Link>
                )}
                {customer && <Link href="/vouchers">Ưu đãi của tôi</Link>}
                {adminEntryPoint && !isPreviewRelease() ? (
                  <Link href={adminEntryPoint.href}>
                    {adminEntryPoint.label}
                  </Link>
                ) : null}
                <Link href="/account">Tài khoản</Link>
                {customer && <Link href="/membership">Thẻ thành viên</Link>}
                {customer && !isPreviewRelease() && (
                  <Link href="/wallet">Ví của tôi</Link>
                )}
                <LogoutButton />
              </nav>
            </details>
          ) : authStatus === "unauthenticated" ? (
            <>
              <Link
                className="public-header__auth-link public-header__login"
                href={loginHref}
                prefetch={publicNavPrefetch(pathname, loginHref)}
              >
                <LogIn aria-hidden="true" />
                <span>Đăng nhập</span>
              </Link>
              <Link
                className="public-header__auth-link public-header__register"
                href={registerHref}
                prefetch={publicNavPrefetch(pathname, registerHref)}
              >
                <UserPlus aria-hidden="true" />
                <span>Đăng ký</span>
              </Link>
            </>
          ) : (
            <span className="public-header__session-status" role="status">
              {authStatus === "loading"
                ? "Đang xác minh tài khoản"
                : "Không thể xác minh phiên"}
            </span>
          )}
          <button
            ref={menuButtonRef}
            type="button"
            className="public-header__menu"
            aria-label="Mở điều hướng"
            aria-expanded={menuOpen}
            aria-controls="public-mobile-navigation"
            onClick={(event) => {
              if (menuOpen) closeMenu();
              else {
                menuReturnFocusRef.current = event.currentTarget;
                setMenuOpen(true);
              }
            }}
          >
            {menuOpen ? (
              <X aria-hidden="true" focusable="false" strokeWidth={1.75} />
            ) : (
              <Menu aria-hidden="true" focusable="false" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </header>
      {menuOpen ? (
        <div className="public-mobile-drawer">
          <button
            type="button"
            className="public-mobile-drawer__backdrop"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => closeMenu()}
          />
          <nav
            ref={mobileNavigationRef}
            id="public-mobile-navigation"
            className="public-mobile-nav"
            aria-label="Điều hướng công khai"
            role="dialog"
            aria-modal="true"
          >
            <div className="navigation-drawer-heading">
              <h2>Điều hướng</h2>
              <button
                aria-label="Đóng điều hướng"
                className="navigation-icon-button"
                type="button"
                onClick={() => closeMenu()}
              >
                <X aria-hidden="true" />
              </button>
            </div>
            {visibleGroups.map((group) => (
              <div
                key={group.label}
                aria-label={group.label}
                className="public-mobile-nav__section"
                role="group"
              >
                <span className="public-mobile-nav__section-label">
                  {group.label}
                </span>
                {group.items.map(renderMobileLink)}
              </div>
            ))}
            <div className="public-mobile-nav__theme">
              <span>Giao diện</span>
              <ThemeToggle />
            </div>
            {activeUser ? (
              <div className="public-mobile-nav__account-links">
                {activeUser.roles.includes("USER") &&
                  !isDataManager &&
                  !isPreviewRelease() && (
                    <Link
                      className="public-mobile-nav__link"
                      href="/dossiers"
                      onClick={() => closeMenu(false)}
                    >
                      <BookOpen
                        aria-hidden="true"
                        className="public-mobile-nav__icon"
                      />
                      <span>Hồ sơ của tôi</span>
                    </Link>
                  )}
                {activeUser.roles.includes("MODERATOR") &&
                  !isDataManager &&
                  !isPreviewRelease() && (
                    <Link
                      className="public-mobile-nav__link"
                      href="/reviews"
                      onClick={() => closeMenu(false)}
                    >
                      <ClipboardCheck
                        aria-hidden="true"
                        className="public-mobile-nav__icon"
                      />
                      <span>Không gian thẩm định</span>
                    </Link>
                  )}
                <Link
                  className="public-mobile-nav__link"
                  href={workspaceHref}
                  onClick={() => closeMenu(false)}
                >
                  <UserRound
                    aria-hidden="true"
                    className="public-mobile-nav__icon"
                  />
                  <span>
                    {isDataManager
                      ? "Không gian dữ liệu"
                      : "Không gian cá nhân"}
                  </span>
                </Link>
                <Link
                  className="public-mobile-nav__link"
                  href="/community/mine"
                  onClick={() => closeMenu(false)}
                >
                  <UsersRound
                    aria-hidden="true"
                    className="public-mobile-nav__icon"
                  />
                  <span>Bài viết của tôi</span>
                </Link>
                {!isPreviewRelease() && (
                  <Link
                    className="public-mobile-nav__link"
                    href="/notifications"
                    onClick={() => closeMenu(false)}
                  >
                    <Mail
                      aria-hidden="true"
                      className="public-mobile-nav__icon"
                    />
                    <span>Thông báo</span>
                  </Link>
                )}
                {adminEntryPoint && !isPreviewRelease() ? (
                  <Link
                    className="public-mobile-nav__link"
                    href={adminEntryPoint.href}
                    onClick={() => closeMenu(false)}
                  >
                    <BadgeCheck
                      aria-hidden="true"
                      className="public-mobile-nav__icon"
                    />
                    <span>{adminEntryPoint.label}</span>
                  </Link>
                ) : null}
                <Link
                  className="public-mobile-nav__link"
                  href="/account"
                  onClick={() => closeMenu(false)}
                >
                  <UserRound
                    aria-hidden="true"
                    className="public-mobile-nav__icon"
                  />
                  <span>Tài khoản</span>
                </Link>
                <LogoutButton />
              </div>
            ) : authStatus === "unauthenticated" ? (
              <div
                aria-label="Tài khoản"
                className="public-mobile-nav__account"
                role="group"
              >
                <Link
                  className="public-mobile-nav__login"
                  href={loginHref}
                  onClick={() => closeMenu(false)}
                >
                  <LogIn aria-hidden="true" />
                  <span>Đăng nhập</span>
                </Link>
                <Link
                  className="public-mobile-nav__register"
                  href={registerHref}
                  onClick={() => closeMenu(false)}
                >
                  <UserPlus aria-hidden="true" />
                  <span>Đăng ký</span>
                </Link>
              </div>
            ) : (
              <p className="public-mobile-nav__session-status" role="status">
                {authStatus === "loading"
                  ? "Đang xác minh tài khoản"
                  : "Không thể xác minh phiên"}
              </p>
            )}
          </nav>
        </div>
      ) : null}
      <DisplayNameSetupNotice />
      <main id="main-content">
        <NavigationBreadcrumb />
        {children}
      </main>
      <SiteMobileNavigation
        pathname={pathname}
        personalHref={activeUser ? workspaceHref : "/login?next=%2Fworkspace"}
        canSubmit={canSubmit}
        guest={authStatus === "unauthenticated"}
        reviewer={Boolean(
          activeUser?.roles.includes("MODERATOR") && !isDataManager,
        )}
        dataManager={isDataManager}
      />
      <footer id="lien-he" className="public-footer public-footer--legal">
        <div className="public-footer__inner">
          <div className="public-footer__identity">
            <BrandMark variant="public-seal" />
            <div>
              <p className="public-footer__name">
                Trung tâm Đề cử và Xác lập Tinh Hoa Việt
              </p>
            </div>
          </div>
          <nav aria-label="Liên kết cuối trang">
            <Link href="/policies">Điều khoản sử dụng</Link>
            <Link href="/policies#privacy">Chính sách quyền riêng tư</Link>
          </nav>
        </div>
        <div className="public-footer__details">
          <div className="public-footer__organizations">
            <h2>Đơn vị đồng hành</h2>
            <div className="public-footer__partners">
              <div className="public-footer__partner">
                <Image
                  alt="Viện Những Vấn đề Phát triển (VIDS)"
                  height={72}
                  sizes="72px"
                  src="/assets/institution/logo-vids.webp"
                  width={72}
                />
                <p>
                  Viện Những Vấn đề Phát triển <span>VIDS · A-228</span>
                </p>
              </div>
              <div className="public-footer__partner">
                <Image
                  alt="Báo chí Online"
                  height={72}
                  sizes="72px"
                  src="/assets/institution/logo-baochi.webp"
                  width={72}
                />
                <p>
                  BAOCHI.ONLINE · MXH ·{" "}
                  <a
                    href="http://ankt.vn/"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    ANKT.VN
                  </a>
                  <span>392/GP-BTTTT</span>
                </p>
              </div>
            </div>
          </div>
          <div className="public-footer__contact">
            <h2>Thông tin liên hệ</h2>
            <p>
              <MapPin aria-hidden="true" size={18} />
              <span>
                <strong>Địa chỉ</strong>181 Đề Thám, P. Bến Thành, TP. Hồ Chí
                Minh.
              </span>
            </p>
            <p>
              <MapPin aria-hidden="true" size={18} />
              <span>
                <strong>Văn phòng đại diện</strong>Lô 51, đường N1, KDC Mai
                Linh, phường Long Bình, TP. Đồng Nai.
              </span>
            </p>
            <p>
              <Phone aria-hidden="true" size={18} />
              <span>
                <strong>Ban Đề cử và Xác lập</strong>
                <a href="tel:0834112288">0834.11.22.88</a>
                <a href="tel:0989553535">0989.55.3535</a>
              </span>
            </p>
            <p>
              <Mail aria-hidden="true" size={18} />
              <a href="mailto:decu@tinhhoaviet.org.vn">
                decu@tinhhoaviet.org.vn
              </a>
            </p>
          </div>
        </div>
        <div className="public-footer__developer">
          <h2>Đơn vị phát triển</h2>
          <div className="developer-credit">
            <Image
              alt="Biểu trưng Trung tâm An ninh Công nghệ số"
              className="developer-credit__logo"
              height={40}
              src="/assets/institution/logo-cns.png"
              width={40}
            />
            <strong>Trung tâm An ninh Công nghệ số - CNS</strong>
          </div>
        </div>
        <div className="public-footer__bottom">
          <p>TINH HOA VIỆT · SUY TÔN TRÍ TUỆ – LƯU TRUYỀN DI SẢN</p>
          <div
            aria-label="Mạng xã hội Tinh Hoa Việt"
            className="public-footer__social"
          >
            <a
              aria-label="Facebook Tổ chức Tinh Hoa Việt"
              href="https://www.facebook.com/profile.php?id=61582707560694"
              rel="noopener noreferrer"
              target="_blank"
            >
              <span aria-hidden="true">f</span>
            </a>
            <a
              aria-label="YouTube Tổ chức Tinh Hoa Việt"
              href="https://www.youtube.com/@tochuctinhhoaviet"
              rel="noopener noreferrer"
              target="_blank"
            >
              <span aria-hidden="true">▶</span>
            </a>
            <a
              aria-label="TikTok Tổ chức Tinh Hoa Việt"
              href="https://www.tiktok.com/@tochuctinhhoaviet"
              rel="noopener noreferrer"
              target="_blank"
            >
              <Music2 aria-hidden="true" size={19} />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
