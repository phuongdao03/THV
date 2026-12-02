"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  BadgeCheck,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

import { certificateApi } from "@/lib/api/client";
import type { CertificateStatus } from "@/lib/api/types";
import { displayCnsDossierCode } from "@/lib/brand/identifiers";

const PAGE_SIZE = 12;

const certificateStatusLabel: Record<CertificateStatus, string> = {
  ACTIVE: "Có hiệu lực",
  EXPIRED: "Đã hết hiệu lực",
  REVOKED: "Đã thu hồi",
};

function pageHref(page: number, dossierId?: string) {
  const parameters = new URLSearchParams({ page: String(page) });
  if (dossierId) parameters.set("dossierId", dossierId);
  return `?${parameters.toString()}`;
}

export function CertificateList({
  page,
  dossierId,
}: {
  page: number;
  dossierId?: string;
}) {
  const query = useQuery({
    queryKey: ["certificates", page, dossierId ?? null],
    queryFn: () => certificateApi.list(page, PAGE_SIZE, dossierId),
  });
  if (query.isPending) {
    return (
      <div className="grid min-h-64 place-items-center rounded-3xl border bg-white">
        <span className="flex items-center gap-2 text-sm font-semibold text-neutral-600">
          <LoaderCircle className="size-5 animate-spin" /> Đang tải bằng xác
          lập…
        </span>
      </div>
    );
  }
  if (query.error) {
    return (
      <div
        className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-semibold text-red-800"
        role="alert"
      >
        <p>Không thể tải danh sách bằng xác lập.</p>
        <button
          className="mt-3 min-h-11 rounded-xl border border-red-300 px-4 font-bold"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
          type="button"
        >
          {query.isFetching ? "Đang tải lại…" : "Thử tải lại"}
        </button>
      </div>
    );
  }
  const total = query.data.meta.total;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (page > totalPages && !query.data.data.length) {
    return (
      <div className="rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5">
        <h2 className="text-lg font-bold">Trang này không còn bằng xác lập</h2>
        <Link
          className="mt-3 inline-flex min-h-11 items-center rounded-xl border border-[var(--theme-border)] px-4 text-sm font-semibold"
          href={pageHref(totalPages, dossierId)}
        >
          Đến trang {totalPages}
        </Link>
      </div>
    );
  }
  if (!query.data.data.length) {
    return (
      <div className="rounded-3xl border border-dashed border-[var(--theme-border)] bg-[var(--theme-surface)] px-6 py-12 text-center text-[var(--theme-text)]">
        <ShieldCheck className="mx-auto size-10 text-primary-700" />
        <h2 className="mt-4 text-xl font-bold">
          {dossierId
            ? "Chưa có bằng xác lập cho hồ sơ này"
            : "Chưa có bằng xác lập được phát hành"}
        </h2>
        <p className="mt-2 text-sm text-neutral-500">
          {dossierId
            ? "Bằng xác lập sẽ xuất hiện tại đây sau khi hồ sơ được phát hành."
            : "Bằng xác lập sẽ xuất hiện sau khi hồ sơ hoàn tất lệ phí và được phát hành."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {dossierId ? (
            <Link
              className="inline-flex min-h-11 items-center rounded-xl border border-[var(--theme-border)] px-5 text-sm font-bold"
              href="/certificates"
            >
              Xem tất cả bằng xác lập
            </Link>
          ) : null}
          <Link
            className="inline-flex min-h-11 items-center rounded-xl bg-primary-700 px-5 text-sm font-bold text-white"
            href={dossierId ? `/dossiers/${dossierId}` : "/dossiers"}
          >
            {dossierId ? "Quay lại hồ sơ" : "Theo dõi hồ sơ của tôi"}
          </Link>
        </div>
      </div>
    );
  }
  const ordered = [...query.data.data].sort(
    (left, right) =>
      Number(right.status === "ACTIVE") - Number(left.status === "ACTIVE"),
  );
  return (
    <>
      {dossierId ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 py-3 text-sm">
          <p className="font-semibold text-[var(--theme-text)]">
            Đang lọc bằng xác lập theo hồ sơ đã chọn.
          </p>
          <Link
            className="font-bold text-primary-700 underline"
            href="/certificates"
          >
            Xem tất cả bằng xác lập
          </Link>
        </div>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-2">
        {ordered.map((certificate) => (
          <article
            className="group relative overflow-hidden rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 text-[var(--theme-text)] shadow-sm transition hover:shadow-lg sm:p-6"
            key={certificate.id}
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary-700 via-primary-500 to-accent-gold" />
            <div className="flex items-start justify-between gap-4">
              <span className="grid size-11 place-items-center rounded-2xl bg-primary-50 text-primary-700">
                <BadgeCheck className="size-6" />
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${certificate.status === "ACTIVE" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`}
              >
                {certificateStatusLabel[certificate.status]}
              </span>
            </div>
            <p className="mt-6 font-mono text-xs font-bold tracking-wider text-primary-700">
              {certificate.certificateNumber}
            </p>
            <h2 className="mt-2 text-xl font-bold tracking-tight">
              {certificate.assetTitle}
            </h2>
            {certificate.dossierCode ? (
              <p className="mt-2 text-sm text-[var(--theme-muted)]">
                Mã hồ sơ{" "}
                <span className="font-mono break-all">
                  {displayCnsDossierCode(certificate.dossierCode)}
                </span>
              </p>
            ) : null}
            {certificate.status === "REVOKED" ? (
              <p className="mt-2 text-sm leading-6 text-[var(--theme-muted)]">
                Mã cũ được giữ để đối chiếu lịch sử. Hãy dùng bằng THV mới nếu
                đã được tái cấp.
              </p>
            ) : null}
            <div className="mt-5 grid grid-cols-2 gap-4 border-t pt-4 text-sm">
              <div>
                <p className="text-xs text-neutral-400">Danh mục</p>
                <p className="mt-1 font-semibold">{certificate.categoryName}</p>
              </div>
              <div>
                <p className="text-xs text-neutral-400">Phiên bản</p>
                <p className="mt-1 font-semibold">
                  {certificate.currentVersionNo}
                </p>
              </div>
            </div>
            <Link
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-700 px-4 text-sm font-bold text-white sm:w-auto"
              href={`/certificates/${certificate.id}`}
            >
              {certificate.status === "ACTIVE"
                ? "Xem và tải bằng"
                : "Xem lịch sử"}{" "}
              <ArrowUpRight className="size-4" />
            </Link>
          </article>
        ))}
      </div>
      {totalPages > 1 ? (
        <nav
          aria-label="Phân trang kho bằng"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm"
        >
          <p className="text-[var(--theme-muted)]">
            {total} bằng · Trang {page}/{totalPages}
          </p>
          <div className="flex flex-wrap gap-2">
            {page > 1 ? (
              <Link
                className="inline-flex min-h-11 items-center rounded-xl border border-[var(--theme-border)] px-4 font-semibold"
                href={pageHref(page - 1, dossierId)}
              >
                Trang trước
              </Link>
            ) : null}
            {page < totalPages ? (
              <Link
                className="inline-flex min-h-11 items-center rounded-xl border border-[var(--theme-border)] px-4 font-semibold"
                href={pageHref(page + 1, dossierId)}
              >
                Trang sau
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </>
  );
}
