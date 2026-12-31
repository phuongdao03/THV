"use client";

import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowLeft,
  Blocks,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  ExternalLink,
  FileCheck2,
  FileText,
  RotateCcw,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { HistoricalCertificatePresentation } from "@/components/certificates/historical-certificate-presentation";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { usePublicPageSession } from "./use-public-page-session";

import { AdaptiveVideo } from "@/components/public/adaptive-video";
import { ImageLoadingStatus } from "@/components/media/image-loading-status";
import { CommunityWorkDiscussions } from "@/components/community/community-work-discussions";
import { WorkCoverPlaceholder } from "@/components/public/work-cover-placeholder";
import { PublicationCover } from "@/components/public/publication-cover";
import { PublicWorkCard } from "@/components/public/public-work-card";
import { PublicContentReportDialog } from "./public-content-report-dialog";
import { PublicWorkShareControls } from "@/components/public/public-work-share-controls";
import { Button } from "@/components/ui/button";
import { ApiError, publicApi } from "@/lib/api/client";
import type {
  PublicWorkDetail,
  PublicWorkDetailMedia,
  Verification,
} from "@/lib/api/types";
import {
  cloudinaryPublicImageLoader,
  isCloudinaryPublicImage,
} from "@/lib/media/cloudinary-image-loader";

export function PublicWorkDetailPage({
  disableViewTracking = false,
  initialDetail,
  slug,
}: {
  disableViewTracking?: boolean;
  initialDetail?: PublicWorkDetail;
  slug: string;
}) {
  const { generation, hidden, offline } = usePublicPageSession();
  const active = !hidden && !offline;
  const detail = useQuery({
    queryKey: ["public-work-detail", slug, generation],
    queryFn: ({ signal }) => publicApi.work(slug, signal),
    initialData: generation === 0 ? initialDetail : undefined,
    enabled: active,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const error = detail.error as ApiError | null;
  const visible = active && !error ? detail.data : undefined;
  // The browser tab and the BFCache snapshot must not retain a revoked title.
  const title = visible?.title ?? "Thông tin đề cử";
  useLayoutEffect(() => {
    document.title = `${title} | Đề cử Tinh Hoa Việt`;
  }, [title]);

  // Remounting the presentation after a refresh is still the same visit.
  const viewed = useRef<string | null>(null);
  const canonicalSlug = visible?.canonicalSlug;
  useEffect(() => {
    if (
      !canonicalSlug ||
      disableViewTracking ||
      viewed.current === canonicalSlug ||
      document.hidden ||
      !navigator.onLine
    )
      return;
    viewed.current = canonicalSlug;
    void publicApi.recordView(canonicalSlug).catch(() => undefined);
  }, [canonicalSlug, disableViewTracking]);

  // Keep an unfinished report in this visit only. A different work or a
  // definitive withdrawal must never inherit its fields.
  const [reportId, setReportId] = useState<string | null>(null);
  const closeReport = useCallback(() => setReportId(null), []);
  const keepReport =
    reportId !== null &&
    error?.status !== 404 &&
    (!visible || visible.id === reportId);
  return (
    <>
      {renderWork()}
      {keepReport && (
        <div className="public-theme-surface">
          <PublicContentReportDialog
            key={reportId}
            workId={reportId}
            title={visible?.title}
            onClose={closeReport}
          />
        </div>
      )}
    </>
  );

  function renderWork() {
    if (offline)
      return (
        <div className="public-status-layout">
          <p className="public-status-panel" role="status">
            Chưa có kết nối. Tác phẩm sẽ tải lại khi có mạng.
          </p>
        </div>
      );
    if (hidden || detail.isPending) return <DetailSkeleton />;
    if (error?.status === 404) return <UnavailableWork />;
    if (detail.error || !detail.data) {
      return (
        <div className="public-status-layout">
          <section
            aria-labelledby="work-load-error-title"
            className="public-status-panel"
            role="status"
          >
            <CircleHelp
              aria-hidden="true"
              className="public-status-panel__icon mx-auto size-9"
            />
            <h1
              className="public-status-panel__title mt-5 text-2xl font-bold"
              id="work-load-error-title"
            >
              Chưa thể tải tác phẩm
            </h1>
            <p className="public-status-panel__copy mt-2 text-sm leading-6">
              Dịch vụ công khai đang gián đoạn. Hãy thử lại sau ít phút.
            </p>
            <Button className="mt-5" onClick={() => detail.refetch()}>
              <RotateCcw className="size-4" /> Thử lại
            </Button>
          </section>
        </div>
      );
    }
    return (
      <PublicWorkPresentation
        detail={detail.data}
        generation={generation}
        onReport={() => setReportId(detail.data.id)}
      />
    );
  }
}

export function PublicWorkPresentation({
  detail,
  onReport,
  generation = 0,
  preview = false,
}: {
  detail: PublicWorkDetail;
  onReport?: () => void;
  generation?: number;
  preview?: boolean;
}) {
  const verification = useQuery({
    queryKey: [
      "public-work-verification",
      detail.certificate?.certificateNumber,
      generation,
    ],
    gcTime: 0,
    queryFn: () =>
      publicApi.verifyNumber(detail.certificate!.certificateNumber),
    enabled: !preview && Boolean(detail.certificate?.certificateNumber),
    retry: false,
    staleTime: 60_000,
  });
  return (
    <article className="public-theme-surface @container/work relative isolate min-w-0 overflow-hidden">
      <header className="border-b border-white/10 px-4 py-7 @min-[40rem]/work:px-6 @min-[64rem]/work:py-14">
        <div className="mx-auto max-w-[90rem]">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm leading-6 text-slate-500"
          >
            <Link
              className="inline-flex min-h-11 items-center gap-1 hover:text-white"
              href="/works"
            >
              <ArrowLeft className="size-4" /> Danh sách đề cử
            </Link>
            <span aria-hidden="true">/</span>
            <span>{detail.categoryName}</span>
          </nav>
          <div className="mt-5 grid grid-cols-1 gap-6 @min-[64rem]/work:mt-9 @min-[64rem]/work:grid-cols-[minmax(0,1fr)_22rem] @min-[64rem]/work:items-end">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.2em] text-gold-300 uppercase">
                {detail.categoryName}
              </p>
              {detail.isHistorical ? (
                <p className="mt-3 inline-flex rounded-full border border-gold-300/30 bg-gold-300/10 px-3 py-1.5 text-xs font-bold text-gold-200">
                  Hồ sơ đề cử lịch sử
                  {detail.historicalYear ? ` · ${detail.historicalYear}` : ""}
                </p>
              ) : null}
              <h1 className="mt-3 max-w-5xl text-3xl leading-tight font-bold break-words tracking-[-0.035em] text-white @min-[40rem]/work:text-5xl @min-[64rem]/work:text-6xl">
                {detail.title}
              </h1>
              <p className="mt-4 max-w-3xl text-base leading-7 break-words text-slate-300 @min-[40rem]/work:text-lg">
                {detail.shortDescription}
              </p>
            </div>
            <dl className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm @min-[64rem]/work:rounded-none @min-[64rem]/work:border-y-0 @min-[64rem]/work:border-r-0 @min-[64rem]/work:border-l @min-[64rem]/work:bg-transparent @min-[64rem]/work:p-0 @min-[64rem]/work:pl-5">
              <div className="col-span-2">
                <dt className="text-xs tracking-wide text-slate-500 uppercase">
                  Tác giả công khai
                </dt>
                <dd className="mt-1 flex items-start gap-2 leading-6 font-bold text-white">
                  <UserRound className="mt-1 size-4 shrink-0 text-gold-300" />
                  <span className="min-w-0 break-words">
                    {detail.authorDisplayName || "Chưa công bố"}
                  </span>
                </dd>
              </div>
              {detail.organizationDisplayName ? (
                <div className="col-span-2">
                  <dt className="text-xs tracking-wide text-slate-500 uppercase">
                    Tổ chức
                  </dt>
                  <dd className="mt-1 font-bold text-white">
                    {detail.organizationDisplayName}
                  </dd>
                </div>
              ) : null}
              <div className="col-span-2 @min-[30rem]/work:col-span-1">
                <dt className="text-xs tracking-wide text-slate-500 uppercase">
                  Ngày công bố
                </dt>
                <dd className="mt-1 flex items-start gap-2 leading-6 text-white">
                  <CalendarDays className="mt-1 size-4 shrink-0 text-gold-300" />
                  {preview ? (
                    <span>Chưa công bố · bản xem trước</span>
                  ) : (
                    <time dateTime={detail.publishedAt}>
                      {new Intl.DateTimeFormat("vi-VN", {
                        dateStyle: "long",
                      }).format(new Date(detail.publishedAt))}
                    </time>
                  )}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[90rem] px-4 py-6 @min-[40rem]/work:px-6 @min-[64rem]/work:px-8 @min-[64rem]/work:py-12">
        {!detail.media.some((item) => item.isThumbnail) ? (
          <div className="aspect-video overflow-hidden rounded-xl">
            <PublicationCover
              title={detail.title}
              category={detail.categoryName}
            />
          </div>
        ) : null}
        {detail.media.length > 0 ? (
          <PublicGallery
            media={detail.media}
            title={detail.title}
            coverCategory={detail.categoryName}
          />
        ) : null}
        <div className="mt-8 grid grid-cols-1 gap-8 @min-[64rem]/work:mt-12 @min-[64rem]/work:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="min-w-0">
            <section
              aria-labelledby="about-work-heading"
              className="border-t border-white/10 pt-7"
            >
              <p className="text-xs font-bold tracking-[0.2em] text-primary-400 uppercase">
                Câu chuyện đề cử
              </p>
              <h2
                className="mt-2 text-3xl font-bold text-white"
                id="about-work-heading"
              >
                Về tác phẩm
              </h2>
              {detail.fullDescription ? (
                <p className="mt-6 max-w-4xl whitespace-pre-wrap break-words text-base leading-8 text-slate-300">
                  {detail.fullDescription}
                </p>
              ) : (
                <p className="mt-5 text-sm text-slate-500">
                  Tác phẩm chưa có phần giới thiệu mở rộng.
                </p>
              )}
              <div className="mt-8 flex flex-wrap gap-2">
                {detail.tags.map((tag) => (
                  <Link
                    className="rounded-full border border-white/10 px-3 py-1.5 text-xs font-bold text-slate-300 hover:border-gold-300"
                    href={`/works?tag=${encodeURIComponent(tag.slug)}`}
                    key={tag.slug}
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            </section>
            {!preview && onReport ? (
              <PublicWorkShareControls detail={detail} onReport={onReport} />
            ) : null}
          </div>
          <aside className="h-fit min-w-0 divide-y divide-white/10 border-y border-white/10">
            <CertificatePanel
              certificate={detail.certificate}
              isHistorical={detail.isHistorical ?? false}
            />
            {detail.certificateArchives?.map((archive) => (
              <CertificateArchivePanel archive={archive} key={archive.id} />
            ))}
            <ProofPanel
              proof={detail.proof}
              isHistorical={detail.isHistorical ?? false}
              verification={verification.data}
              verificationPending={
                verification.isPending &&
                verification.fetchStatus === "fetching"
              }
            />
          </aside>
        </div>

        {detail.relatedWorks.length ? (
          <section
            aria-labelledby="related-heading"
            className="mt-16 border-t border-white/10 pt-10"
          >
            <p className="text-xs font-bold tracking-[0.2em] text-gold-300 uppercase">
              Khám phá tiếp
            </p>
            <h2
              className="mt-2 text-3xl font-bold text-white"
              id="related-heading"
            >
              Tác phẩm liên quan
            </h2>
            <div className="mt-6 grid gap-4 @min-[40rem]/work:grid-cols-2 @min-[64rem]/work:grid-cols-3">
              {detail.relatedWorks.map((work, index) => (
                <PublicWorkCard
                  key={work.id}
                  position={index + 1}
                  source="list"
                  work={work}
                />
              ))}
            </div>
          </section>
        ) : null}
        {!preview ? (
          <CommunityWorkDiscussions
            workId={detail.id}
            workSlug={detail.canonicalSlug}
            workTitle={detail.title}
          />
        ) : null}
      </div>
    </article>
  );
}

function PublicGallery({
  media,
  title,
  coverCategory,
}: {
  media: PublicWorkDetailMedia[];
  title: string;
  coverCategory?: string;
}) {
  const [selectedId, setSelectedId] = useState<string>();
  const [loadedImageId, setLoadedImageId] = useState<string>();
  const [failedImageId, setFailedImageId] = useState<string>();
  const selected =
    media.find((item) => item.id === selectedId) ??
    media.find((item) => item.isThumbnail) ??
    media[0];
  if (!selected)
    return (
      <WorkCoverPlaceholder title={title} label="Tác phẩm được ghi nhận" />
    );
  const imageUrl =
    coverCategory && selected.isThumbnail
      ? (selected.posterUrl ?? selected.url)
      : selected.url;
  return (
    <section aria-label="Thư viện nội dung đề cử">
      <div className="relative grid aspect-video min-h-0 place-items-center overflow-hidden rounded-xl border border-white/10 bg-ink-900 @min-[40rem]/work:aspect-auto @min-[40rem]/work:min-h-[28rem] @min-[40rem]/work:rounded-3xl">
        {selected.kind === "IMAGE" &&
        imageUrl &&
        failedImageId === selected.id ? (
          coverCategory && selected.isThumbnail ? (
            <PublicationCover title={title} category={coverCategory} />
          ) : (
            <WorkCoverPlaceholder
              title={title}
              label="Ảnh chưa tải được"
              kind="IMAGE"
            />
          )
        ) : null}
        {selected.kind === "IMAGE" &&
        imageUrl &&
        failedImageId !== selected.id ? (
          <Image
            alt={selected.altText || title}
            className={`object-contain ${loadedImageId === selected.id ? "" : "opacity-0"}`}
            fill
            key={selected.id}
            loader={
              isCloudinaryPublicImage(imageUrl)
                ? cloudinaryPublicImageLoader
                : undefined
            }
            onError={() => setFailedImageId(selected.id)}
            onLoad={() => setLoadedImageId(selected.id)}
            priority
            sizes="100vw"
            src={imageUrl}
            unoptimized={!isCloudinaryPublicImage(imageUrl)}
          />
        ) : null}
        {selected.kind === "IMAGE" &&
        imageUrl &&
        loadedImageId !== selected.id &&
        failedImageId !== selected.id ? (
          <ImageLoadingStatus />
        ) : null}
        {selected.kind === "VIDEO" && selected.url ? (
          <AdaptiveVideo
            key={selected.id}
            className={`max-h-[42rem] w-full ${selected.fitMode === "COVER" ? "object-cover" : "object-contain"}`}
            controls={selected.controlsPreset !== "NONE"}
            controlsList={
              selected.controlsPreset === "MINIMAL"
                ? "nodownload noplaybackrate"
                : undefined
            }
            loop={selected.loop}
            muted={selected.muted}
            poster={selected.posterUrl ?? undefined}
            streamingUrl={selected.streamingUrl}
            fallbackUrl={selected.url}
          />
        ) : null}
        {selected.kind === "AUDIO" && selected.url ? (
          <audio
            className="w-[min(90%,40rem)]"
            controls
            preload="metadata"
            src={selected.url}
          />
        ) : null}
        {selected.kind === "DOCUMENT" && selected.url ? (
          <a
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 px-5 font-bold text-white"
            href={selected.url}
            rel="noreferrer"
            target="_blank"
          >
            <FileText className="size-5" /> Mở tài liệu công khai{" "}
            <ExternalLink className="size-4" />
          </a>
        ) : null}
        {!selected.url ? (
          <div className="text-center text-slate-500">
            <FileText className="mx-auto size-9" />
            <p className="mt-3 text-sm">
              Nội dung này chưa có bản xem trước công khai.
            </p>
          </div>
        ) : null}
      </div>
      {selected.caption ? (
        <p className="mt-3 text-center text-sm text-slate-500">
          {selected.caption}
        </p>
      ) : null}
      {media.length > 1 ? (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
          {media.map((item, index) => (
            <button
              aria-label={`Xem nội dung ${index + 1}`}
              aria-pressed={item.id === selected?.id}
              className={`min-h-12 shrink-0 rounded-xl border px-4 text-sm font-bold ${item.id === selected?.id ? "border-gold-300 text-gold-300" : "border-white/10 text-slate-400"}`}
              key={item.id}
              onClick={() => setSelectedId(item.id)}
              type="button"
            >
              {item.kind} {index + 1}
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function CertificatePanel({
  certificate,
  isHistorical,
}: {
  certificate: PublicWorkDetail["certificate"];
  isHistorical: boolean;
}) {
  return (
    <section className="py-6">
      <FileCheck2 className="size-7 text-gold-300" />
      <h2 className="mt-4 font-bold text-white">Bằng xác lập</h2>
      {certificate ? (
        <>
          <dl className="mt-4 space-y-3 text-sm">
            <DataRow
              label="Số bằng xác lập"
              value={certificate.certificateNumber}
              mono
            />
            <DataRow
              label="Trạng thái bằng xác lập"
              value={certificate.status}
            />
          </dl>
          <Link
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-4 text-sm font-bold text-white"
            href={`/verify/${encodeURIComponent(certificate.certificateNumber)}`}
          >
            Xem và kiểm tra bằng xác lập <ExternalLink className="size-4" />
          </Link>
        </>
      ) : (
        <p className="mt-3 text-sm leading-6 text-slate-500">
          {isHistorical
            ? "Đây là hồ sơ lưu trữ lịch sử, không phát hành bằng xác lập mới."
            : "Chưa có chứng nhận được phép công bố."}
        </p>
      )}
    </section>
  );
}

function CertificateArchivePanel({
  archive,
}: {
  archive: NonNullable<PublicWorkDetail["certificateArchives"]>[number];
}) {
  return (
    <section className="space-y-4 border-t border-white/10 py-6">
      <div>
        <p className="text-xs font-bold tracking-[0.16em] text-gold-300 uppercase">
          Tư liệu lưu trữ
        </p>
        <h2 className="mt-2 text-lg font-bold text-white">
          Bằng xác lập lưu trữ
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Bản scan tư liệu lịch sử. Bản này không có xác thực blockchain.
        </p>
      </div>
      <HistoricalCertificatePresentation
        title={archive.awardName || archive.title}
        recipient={archive.recipientDisplayName}
        number={archive.certificateNumber}
        issuer={archive.issuerName}
        issuedAt={
          archive.issuedAt
            ? new Intl.DateTimeFormat("vi-VN").format(
                new Date(archive.issuedAt),
              )
            : archive.issuedYear?.toString()
        }
      />
      <dl className="space-y-3 text-sm">
        <DataRow label="Tên bằng" value={archive.title} />
        <DataRow
          label="Danh hiệu"
          value={archive.awardName ?? "Chưa ghi nhận"}
        />
        <DataRow
          label="Số bằng"
          value={archive.certificateNumber ?? "Chưa ghi nhận"}
          mono
        />
        <DataRow
          label="Người được ghi nhận"
          value={archive.recipientDisplayName ?? "Chưa ghi nhận"}
        />
        <DataRow
          label="Đơn vị cấp"
          value={archive.issuerName ?? "Chưa ghi nhận"}
        />
        <DataRow
          label="Hạng / loại"
          value={archive.awardClass ?? "Chưa ghi nhận"}
        />
        <DataRow
          label="Ngày cấp"
          value={
            archive.issuedAt
              ? new Intl.DateTimeFormat("vi-VN", { dateStyle: "long" }).format(
                  new Date(archive.issuedAt),
                )
              : (archive.issuedYear?.toString() ?? "Chưa ghi nhận")
          }
        />
      </dl>
      {archive.publicNote ? (
        <p className="whitespace-pre-wrap text-sm leading-6 text-slate-300">
          {archive.publicNote}
        </p>
      ) : null}
      <div className="space-y-4">
        {archive.pages.map((page, index) => (
          <figure
            className="overflow-hidden rounded-xl border border-white/10 bg-black/20"
            key={page.id}
          >
            <a href={page.url} rel="noreferrer" target="_blank">
              <Image
                alt={page.altText}
                className="h-auto max-h-[34rem] w-full object-contain"
                height={page.height ?? 1200}
                src={page.url}
                unoptimized
                width={page.width ?? 900}
              />
            </a>
            {page.caption ? (
              <figcaption className="px-3 py-2 text-xs text-slate-400">
                Trang {index + 1}: {page.caption}
              </figcaption>
            ) : (
              <figcaption className="sr-only">
                Trang scan bằng xác lập {index + 1}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </section>
  );
}

function ProofPanel({
  proof,
  isHistorical,
  verification,
  verificationPending,
}: {
  proof: PublicWorkDetail["proof"];
  isHistorical: boolean;
  verification?: Verification;
  verificationPending: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const fieldsId = useId();
  const state =
    isHistorical && !proof
      ? {
          label: "Hồ sơ lưu trữ lịch sử",
          description:
            "Nội dung này được xác minh theo nguồn tư liệu lịch sử; không tạo giao dịch blockchain mới.",
          color: "text-slate-400",
          icon: <CircleHelp className="size-5 text-slate-500" />,
        }
      : verificationState(proof, verification, verificationPending);
  return (
    <section className="py-6">
      <div className="flex items-start justify-between gap-3">
        <Blocks className="size-7 text-gold-300" />
        {state.icon}
      </div>
      <h2 className="mt-4 font-bold text-white">Thông tin minh bạch</h2>
      <p className={`mt-2 text-sm font-bold ${state.color}`}>{state.label}</p>
      <p className="mt-2 text-xs leading-5 text-slate-500">
        {state.description}
      </p>
      {proof ? (
        <>
          <button
            aria-controls={fieldsId}
            aria-expanded={expanded}
            className="mt-4 flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border border-[var(--theme-border)] px-3 text-left text-sm font-semibold text-[var(--theme-text)] focus-visible:outline-2 focus-visible:outline-[var(--theme-accent)] sm:hidden"
            onClick={() => setExpanded((value) => !value)}
            type="button"
          >
            Chi tiết đối chiếu
            <ChevronDown
              aria-hidden="true"
              className={expanded ? "size-4 rotate-180" : "size-4"}
            />
          </button>
          <dl
            className={`mt-5 space-y-3 text-sm ${expanded ? "" : "max-sm:hidden"}`}
            id={fieldsId}
          >
            <DataRow label="Nơi ghi nhận" value={proof.network} mono />
            <DataRow
              label="Mã đối chiếu"
              value={proof.transactionHash || "Đang cập nhật"}
              mono
            />
            <DataRow label="Xác nhận" value={String(proof.confirmations)} />
          </dl>
        </>
      ) : null}
      {verification?.explorerUrl ? (
        <a
          className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-gold-300"
          href={verification.explorerUrl}
          rel="noreferrer"
          target="_blank"
        >
          Xem bản ghi độc lập <ExternalLink className="size-4" />
        </a>
      ) : null}
    </section>
  );
}

const verificationStatusLabels: Record<string, string> = {
  MISMATCH: "Thông tin chưa khớp",
  REVOKED: "Bằng đã bị thu hồi",
  EXPIRED: "Bằng đã hết hạn",
  NOT_FOUND: "Không tìm thấy bằng",
};

function verificationState(
  proof: PublicWorkDetail["proof"],
  verification: Verification | undefined,
  pending: boolean,
) {
  if (!proof)
    return {
      label: "Chưa có thông tin đối chiếu",
      description:
        "Thông tin xác nhận độc lập chưa được công bố cho đề cử này.",
      color: "text-slate-400",
      icon: <CircleHelp className="size-5 text-slate-500" />,
    };
  if (pending)
    return {
      label: "Đang kiểm tra trạng thái",
      description: "Hệ thống đang đọc thông tin xác nhận mới nhất.",
      color: "text-amber-300",
      icon: <RotateCcw className="size-5 animate-spin text-amber-300" />,
    };
  if (!verification || verification.status === "PENDING")
    return {
      label: "Chưa thể đối chiếu lúc này",
      description:
        "Thông tin công khai vẫn được hiển thị, nhưng trạng thái xác nhận đang tạm thời gián đoạn.",
      color: "text-amber-300",
      icon: <AlertTriangle className="size-5 text-amber-300" />,
    };
  if (verification.status === "VALID")
    return {
      label: "Thông tin đã được đối chiếu",
      description: "Nội dung công khai khớp với bản ghi xác nhận độc lập.",
      color: "text-emerald-300",
      icon: <ShieldCheck className="size-5 text-emerald-300" />,
    };
  return {
    label: `Cần kiểm tra: ${verificationStatusLabels[verification.status] ?? "trạng thái chưa xác định"}`,
    description:
      "Trạng thái hiện tại chưa đủ điều kiện xác nhận. Vui lòng kiểm tra lại trước khi sử dụng thông tin.",
    color: "text-red-300",
    icon: <AlertTriangle className="size-5 text-red-300" />,
  };
}

function DataRow({
  label,
  mono = false,
  value,
}: {
  label: string;
  mono?: boolean;
  value: string;
}) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd
        className={`mt-1 break-all text-white ${mono ? "font-mono text-xs" : "font-semibold"}`}
      >
        {value}
      </dd>
    </div>
  );
}

function UnavailableWork() {
  return (
    <div className="public-status-layout">
      <section
        aria-labelledby="unavailable-work-title"
        className="public-status-panel"
        role="status"
      >
        <AlertTriangle
          aria-hidden="true"
          className="public-status-panel__icon mx-auto size-9"
        />
        <h1
          className="public-status-panel__title mt-5 text-2xl font-bold"
          id="unavailable-work-title"
        >
          Tác phẩm không còn công khai
        </h1>
        <p className="public-status-panel__copy mt-2 text-sm leading-6">
          Nội dung có thể đã được ẩn hoặc tạm ngưng sau khi bạn mở trang.
        </p>
        <Link
          className="public-status-panel__action mt-6 inline-flex min-h-11 gap-2 px-5 text-sm font-bold"
          href="/works"
        >
          <ArrowLeft className="size-4" /> Trở lại danh sách đề cử
        </Link>
      </section>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div
      aria-label="Đang tải tác phẩm"
      className="mx-auto min-h-[70dvh] max-w-[90rem] animate-pulse px-4 py-16"
      role="status"
    >
      <div aria-hidden="true" className="thv-skeleton h-5 w-32 rounded" />
      <div
        aria-hidden="true"
        className="thv-skeleton mt-6 h-16 max-w-3xl rounded"
      />
      <div
        aria-hidden="true"
        className="thv-skeleton mt-12 aspect-[16/7] rounded-3xl"
      />
    </div>
  );
}
