"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

import { communityMemberApi } from "@/lib/api/client";
import type {
  CommunityFeaturedCertificate,
  CommunityFeaturedCertificates,
  CommunityPortfolioWork,
} from "@/lib/api/community-types";

const limit = 6;
const buttonClass =
  "min-h-11 rounded-lg border border-[var(--theme-border)] px-3 py-2 text-sm font-semibold text-[var(--theme-text)] disabled:opacity-50";

export function CommunityFeaturedWorks({
  works,
}: {
  works: CommunityPortfolioWork[];
}) {
  return (
    <ul className="mt-3 divide-y divide-[var(--theme-border)]">
      {works.map((work) => (
        <li key={work.id}>
          <Link
            className="flex min-h-11 items-center py-2 font-semibold break-words text-[var(--theme-accent)] underline underline-offset-4 [overflow-wrap:anywhere]"
            href={`/works/${encodeURIComponent(work.slug)}`}
          >
            {work.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

type Selection = { id: string; work?: CommunityPortfolioWork };
export type CommunityPortfolioSection = "works" | "certificates";

export function featuredCertificateLink(
  certificate: CommunityFeaturedCertificate,
): CommunityPortfolioWork {
  return {
    id: certificate.id,
    slug: certificate.workSlug,
    title: certificate.workTitle,
  };
}

function certificateSelection(result: CommunityFeaturedCertificates) {
  return {
    workIds: result.certificateIds,
    works: result.certificates.map(featuredCertificateLink),
  };
}

export function CommunityPortfolioEditor({
  ownerId,
  section,
  onClose,
}: {
  ownerId: string;
  section: CommunityPortfolioSection;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [hasPublicCertificate, setHasPublicCertificate] = useState(false);
  const [preview, setPreview] = useState(false);
  const [draft, setDraft] = useState<Selection[] | null>(null);
  const certificates = section === "certificates";
  const itemLabel = certificates ? "bằng xác lập" : "tác phẩm";
  const itemTitle = certificates ? "Bằng xác lập" : "Tác phẩm";
  const ownKey = ["community", "own-portfolio", ownerId, section] as const;
  const own = useQuery({
    queryKey: ownKey,
    queryFn: async ({ signal }) =>
      certificates
        ? certificateSelection(
            await communityMemberApi.ownFeaturedCertificates(signal),
          )
        : communityMemberApi.ownPortfolio(signal),
    gcTime: 0,
  });
  const eligible = useQuery({
    queryKey: [
      "community",
      "portfolio-eligible",
      ownerId,
      section,
      page,
      hasPublicCertificate,
    ] as const,
    queryFn: async ({ signal }) => {
      if (certificates) {
        const result = await communityMemberApi.eligibleFeaturedCertificates(
          page,
          signal,
        );
        return { ...result, data: result.data.map(featuredCertificateLink) };
      }
      return communityMemberApi.eligiblePortfolioWorks(
        page,
        hasPublicCertificate,
        signal,
      );
    },
    gcTime: 0,
  });
  const save = useMutation({
    mutationFn: async (ids: string[]) =>
      certificates
        ? certificateSelection(
            await communityMemberApi.saveFeaturedCertificates(ids),
          )
        : communityMemberApi.savePortfolio(ids),
    onSuccess: (result) => {
      queryClient.setQueryData(ownKey, result);
      setDraft(null);
      void queryClient.invalidateQueries({
        queryKey: [
          "community",
          certificates ? "member-featured-certificates" : "member-portfolio",
        ],
      });
      void queryClient.invalidateQueries({
        queryKey: ["community", "portfolio-eligible", ownerId, section],
      });
    },
  });

  const selection =
    draft ??
    own.data?.workIds.map((id) => ({
      id,
      work: own.data.works.find((work) => work.id === id),
    })) ??
    [];
  const visibleWorks = selection.flatMap(({ work }) => (work ? [work] : []));
  const needsRemoval = visibleWorks.length !== selection.length;
  const dirty =
    own.data !== undefined &&
    (selection.length !== own.data.workIds.length ||
      selection.some(({ id }, index) => id !== own.data?.workIds[index]));

  function update(next: Selection[]) {
    save.reset();
    setDraft(next);
  }

  function move(index: number, offset: number) {
    const entry = selection[index];
    if (!entry) return;
    const next = [...selection];
    next.splice(index, 1);
    next.splice(index + offset, 0, entry);
    update(next);
  }

  return (
    <section
      aria-labelledby="portfolio-editor-title"
      className="mt-6 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 sm:p-5"
    >
      <h2
        id="portfolio-editor-title"
        className="text-xl font-bold text-[var(--theme-text)]"
      >
        Chỉnh sửa {itemLabel} nổi bật
      </h2>
      <p className="mt-2 text-sm text-[var(--theme-muted)]">
        Chọn tối đa {limit} {itemLabel} đang công khai để hiển thị trên hồ sơ.
      </p>
      {own.isPending ? (
        <p role="status" className="mt-3 text-sm">
          Đang tải danh sách đã lưu…
        </p>
      ) : null}
      {own.isError ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p role="alert">Chưa tải được danh sách đã lưu.</p>
          <button
            type="button"
            className={buttonClass}
            onClick={() => void own.refetch()}
          >
            Thử lại
          </button>
        </div>
      ) : null}
      {own.isSuccess ? (
        <>
          <h3 className="mt-4 font-semibold">
            Đã chọn ({selection.length}/{limit})
          </h3>
          {selection.length ? (
            <ol className="mt-2 space-y-2">
              {selection.map(({ id, work }, index) => {
                const title = work?.title ?? `${itemTitle} không còn công khai`;
                return (
                  <li
                    key={id}
                    className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--theme-border)] p-2"
                  >
                    <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                      {title}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        className={buttonClass}
                        aria-label={`Đưa lên: ${title}`}
                        disabled={save.isPending || index === 0}
                        onClick={() => move(index, -1)}
                      >
                        Lên
                      </button>
                      <button
                        type="button"
                        className={buttonClass}
                        aria-label={`Đưa xuống: ${title}`}
                        disabled={
                          save.isPending || index === selection.length - 1
                        }
                        onClick={() => move(index, 1)}
                      >
                        Xuống
                      </button>
                      <button
                        type="button"
                        className={buttonClass}
                        aria-label={`Bỏ chọn: ${title}`}
                        disabled={save.isPending}
                        onClick={() =>
                          update(selection.filter((item) => item.id !== id))
                        }
                      >
                        Bỏ chọn
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="mt-2 text-sm text-[var(--theme-muted)]">
              Chưa chọn {itemLabel}.
            </p>
          )}
          {needsRemoval ? (
            <p className="mt-2 text-sm text-[var(--theme-muted)]">
              Bỏ chọn các {itemLabel} không còn công khai trước khi lưu.
            </p>
          ) : null}

          <h3 className="mt-5 font-semibold">{itemTitle} có thể chọn</h3>
          {!certificates ? (
            <label className="mt-1 flex min-h-11 w-fit items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-[var(--theme-accent)]"
                checked={hasPublicCertificate}
                onChange={(event) => {
                  setPage(1);
                  setHasPublicCertificate(event.currentTarget.checked);
                }}
              />
              Có bằng xác lập đang hiển thị công khai
            </label>
          ) : null}
          {eligible.isPending ? (
            <p role="status" className="mt-2 text-sm">
              Đang tải {itemLabel}…
            </p>
          ) : null}
          {eligible.isError ? (
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <p role="alert">Chưa tải được {itemLabel}.</p>
              <button
                type="button"
                className={buttonClass}
                onClick={() => void eligible.refetch()}
              >
                Thử tải {itemLabel}
              </button>
            </div>
          ) : null}
          {eligible.isSuccess ? (
            <>
              {eligible.data.data.length ? (
                <ul className="mt-2 divide-y divide-[var(--theme-border)]">
                  {eligible.data.data.map((work) => {
                    const selected = selection.some(({ id }) => id === work.id);
                    return (
                      <li
                        key={work.id}
                        className="flex items-center justify-between gap-2 py-2"
                      >
                        <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                          {work.title}
                        </span>
                        <button
                          type="button"
                          className={buttonClass}
                          aria-label={`${selected ? "Đã chọn" : "Chọn"}: ${work.title}`}
                          disabled={
                            save.isPending ||
                            selected ||
                            selection.length >= limit
                          }
                          onClick={() =>
                            update([...selection, { id: work.id, work }])
                          }
                        >
                          {selected ? "Đã chọn" : "Chọn"}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-[var(--theme-muted)]">
                  {hasPublicCertificate
                    ? "Chưa có tác phẩm có bằng xác lập đang hiển thị ở trang này."
                    : `Chưa có ${itemLabel} công khai ở trang này.`}
                </p>
              )}
              {page > 1 ||
              eligible.data.meta.total > eligible.data.meta.pageSize ? (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className={buttonClass}
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                  >
                    Trang trước
                  </button>
                  <span className="text-sm">Trang {page}</span>
                  <button
                    type="button"
                    className={buttonClass}
                    disabled={
                      page * eligible.data.meta.pageSize >=
                      eligible.data.meta.total
                    }
                    onClick={() => setPage(page + 1)}
                  >
                    Trang sau
                  </button>
                </div>
              ) : null}
            </>
          ) : null}
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              className={buttonClass}
              aria-expanded={preview}
              aria-controls="portfolio-draft-preview"
              onClick={() => setPreview(!preview)}
            >
              {preview ? "Ẩn xem trước" : `Xem trước ${itemLabel}`}
            </button>
            <button
              type="button"
              className={buttonClass}
              disabled={!dirty || needsRemoval || save.isPending}
              onClick={() => save.mutate(selection.map(({ id }) => id))}
            >
              {save.isPending ? "Đang lưu…" : `Lưu ${itemLabel} nổi bật`}
            </button>
          </div>
          <div
            id="portfolio-draft-preview"
            hidden={!preview}
            className="mt-4 rounded-lg border border-[var(--theme-border)] p-3"
          >
            <h3 className="font-semibold">Xem trước trên hồ sơ công khai</h3>
            {visibleWorks.length ? (
              <CommunityFeaturedWorks works={visibleWorks} />
            ) : (
              <p className="mt-2 text-sm">
                Mục {itemLabel} nổi bật sẽ được ẩn.
              </p>
            )}
          </div>
          {save.isSuccess ? (
            <p role="status" className="mt-3 text-sm">
              Đã lưu {itemLabel} nổi bật.
            </p>
          ) : null}
          {save.isError ? (
            <p role="alert" className="mt-3 text-sm">
              Chưa lưu được {itemLabel} nổi bật. Bản nháp vẫn còn, bạn có thể
              thử lại.
            </p>
          ) : null}
        </>
      ) : null}
      <button
        type="button"
        className={`${buttonClass} mt-4`}
        disabled={save.isPending}
        onClick={onClose}
      >
        {dirty ? "Hủy thay đổi" : "Đóng trình chỉnh sửa"}
      </button>
    </section>
  );
}
