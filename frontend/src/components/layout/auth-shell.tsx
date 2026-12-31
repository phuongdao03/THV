"use client";

import Link from "next/link";
import { type PropsWithChildren } from "react";

import { ThemeToggle } from "@/components/theme/theme-toggle";

import { BrandMark } from "./brand-mark";
import "./navigation.css";

export function AuthShell({ children }: PropsWithChildren) {
  return (
    <div className="auth-shell">
      <header className="auth-header">
        <div className="auth-header__identity">
          <BrandMark />
        </div>
        <ThemeToggle />
      </header>
      <main id="main-content" aria-label="Khu vực tài khoản">
        {children}
      </main>
      <footer className="auth-footer">
        <nav aria-label="Liên kết cuối trang">
          <Link href="/policies">Điều khoản sử dụng</Link>
          <Link href="/policies#privacy">Chính sách quyền riêng tư</Link>
        </nav>
        <span className="developer-credit">
          Đơn vị phát triển · Trung tâm An ninh Công nghệ số - CNS
        </span>
      </footer>
    </div>
  );
}
