"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  FilePlus2,
  FolderSearch,
  LoaderCircle,
} from "lucide-react";
import Link from "next/link";

import { DossierStatusBadge } from "@/components/dossiers/dossier-status";
import { dossierApi } from "@/lib/api/client";
import { displayCnsDossierCode } from "@/lib/brand/identifiers";
import type { DossierListFilters, DossierStatus } from "@/lib/api/types";
import { dossierKeys } from "@/lib/dossiers/query-keys";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

const nextActions: Record<DossierStatus, string> = {
  DRAFT: "Hoàn thiện thông tin và tài liệu",
  SUBMITTED: "Đã tiếp nhận · Chờ kiểm tra",
  PRECHECK: "Đang kiểm tra tính đầy đủ",
  NEEDS_SUPPLEMENT: "Cần bổ sung hồ sơ",
  UNDER_REVIEW: "Đang thẩm định chuyên môn",
  COUNCIL_REVIEW: "Đang chờ quyết định",
  APPROVED: "Đã duyệt · Theo dõi hoàn thiện bằng xác lập",
  REJECTED: "Xem kết quả thẩm định",
  PAYMENT_PENDING: "Cần thanh toán để tiếp tục",
  PAID: "Đã hoàn tất phí · Chờ ký xác lập",
  ANCHOR_PENDING: "Chờ tổ chức xác nhận ghi nhận trên blockchain",
  ANCHORED: "Đã ghi nhận trên blockchain · Chờ phát hành bằng",
  CERTIFICATE_ISSUED: "Bằng xác lập đã sẵn sàng",
  PUBLISHED: "Đã công bố",
  REVOKED: "Bằng xác lập đã thu hồi",
  CANCELLED: "Hồ sơ đã hủy",
};

export function DossierList({
  page,
  pageSize,
  status,
}: {
  page: number;
  pageSize: number;
  status?: DossierStatus;
}) {
  const filters: DossierListFilters = { page, pageSize, status };
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: dossierKeys.list(filters),
    queryFn: () => dossierApi.list(filters),
    staleTime: 20_000,
  });

  if (isPending) {
    return (
      <div
        aria-busy="true"
        className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-5"
        role="status"
      >
        <p className="flex items-center gap-2 text-sm font-semibold text-neutral-600">
          <LoaderCircle
            aria-hidden="true"
            className="thv-loading-spinner size-5"
          />
          Đang tải hồ sơ…
        </p>
        {[0, 1, 2].map((item) => (
          <div
            aria-hidden="true"
            className="h-16 animate-pulse rounded-xl bg-neutral-100"
            key={item}
          />
        ))}
      </div>
    );
  }
  if (error) {
    return (
      <div
        className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-800"
        role="alert"
      >
        <p>Không thể tải danh sách hồ sơ. Vui lòng thử lại.</p>
        <button
          className="mt-4 min-h-11 rounded-xl border border-red-300 px-4 font-bold disabled:opacity-50"
          disabled={isFetching}
          onClick={() => void refetch()}
          type="button"
        >
          {isFetching ? "Đang tải lại…" : "Thử tải lại"}
        </button>
      </div>
    );
  }
  const totalPages = Math.max(1, Math.ceil((data?.meta.total ?? 0) / pageSize));
  const pageHref = (target: number) =>
    `?${new URLSearchParams({
      ...(status ? { status } : {}),
      page: String(target),
    })}`;

  if (page > totalPages && !data?.data.length) {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-white p-5">
        <h2 className="text-lg font-bold">Trang này không còn hồ sơ</h2>
        <Link
          className="mt-3 inline-flex min-h-11 items-center rounded-xl border border-neutral-200 px-4 text-sm font-semibold"
          href={pageHref(totalPages)}
        >
          Đến trang {totalPages}
        </Link>
      </div>
    );
  }
  if (!data?.data.length) {
    return (
      <div className="relative overflow-hidden rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary-50 text-primary-700">
          <FolderSearch aria-hidden="true" className="size-7" />
        </span>
        <h2 className="mt-5 text-xl font-bold">
          {status ? "Không có hồ sơ ở trạng thái này" : "Bạn chưa có hồ sơ nào"}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--theme-muted)]">
          {status
            ? "Thử xem tất cả trạng thái để tìm hồ sơ cần theo dõi."
            : "Tạo hồ sơ đầu tiên để chuẩn bị dữ liệu và bằng chứng xác lập."}
        </p>
        <Link
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary-600 px-5 text-sm font-bold text-white hover:bg-primary-700"
          href={status ? "/dossiers" : "/dossiers/new"}
        >
          {status ? null : <FilePlus2 aria-hidden="true" className="size-4" />}
          {status ? "Xem tất cả hồ sơ" : "Tạo hồ sơ"}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="dossier-list-surface overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        <div className="divide-y divide-neutral-100">
          {data.data.map((dossier) => (
            <article
              className="dossier-list-item group grid gap-5 p-5 hover:bg-neutral-50/80 md:grid-cols-[minmax(0,1fr)_auto] md:items-center lg:p-6"
              key={dossier.id}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <DossierStatusBadge status={dossier.status} />
                  <span className="font-mono text-xs font-semibold tracking-wide text-[var(--theme-muted)]">
                    {displayCnsDossierCode(dossier.code)}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-bold tracking-tight break-words text-neutral-950">
                  {dossier.title}
                </h2>
                <p className="mt-1 line-clamp-2 text-sm leading-6 text-[var(--theme-muted)]">
                  {dossier.summary ?? "Chưa có mô tả hồ sơ."}
                </p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-[var(--theme-muted)]">
                  {dossier.submittedAt ? (
                    <span>Đã gửi {formatDate(dossier.submittedAt)}</span>
                  ) : null}
                  <span>Cập nhật {formatDate(dossier.updatedAt)}</span>
                  {dossier.currentVersionNo > 0 ? (
                    <span>Phiên bản {dossier.currentVersionNo}</span>
                  ) : null}
                </div>
                <p className="mt-2 text-sm font-semibold text-primary-800">
                  Việc tiếp theo: {nextActions[dossier.status]}
                </p>
              </div>
              <Link
                className="dossier-list-action inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-bold text-neutral-800 group-hover:border-primary-200 group-hover:text-primary-700"
                href={`/dossiers/${dossier.id}`}
              >
                {dossier.canEdit
                  ? "Tiếp tục hoàn thiện"
                  : dossier.status === "PAYMENT_PENDING"
                    ? "Xem khoản phí"
                    : "Xem hồ sơ"}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </article>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-[var(--theme-muted)]">
          {data.meta.total} hồ sơ · Trang {page}/{totalPages}
        </p>
        {totalPages > 1 ? (
          <nav aria-label="Phân trang hồ sơ" className="flex gap-2">
            {page > 1 ? (
              <Link
                className="inline-flex min-h-11 items-center rounded-xl border border-neutral-200 bg-white px-4 font-semibold"
                href={pageHref(page - 1)}
              >
                Trang trước
              </Link>
            ) : null}
            {page < totalPages ? (
              <Link
                className="inline-flex min-h-11 items-center rounded-xl border border-neutral-200 bg-white px-4 font-semibold"
                href={pageHref(page + 1)}
              >
                Trang sau
              </Link>
            ) : null}
          </nav>
        ) : null}
      </div>
    </div>
  );
}
