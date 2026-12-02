"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  CircleAlert,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  LoaderCircle,
  LockKeyhole,
  Save,
  Send,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import {
  dossierStatusLabel,
  DossierStatusBadge,
} from "@/components/dossiers/dossier-status";
import { DossierWorkflowTimeline } from "@/components/dossiers/dossier-workflow-timeline";
import { DossierVersionDocuments } from "@/components/dossiers/dossier-version-documents";
import { DossierClaimsEditor } from "@/components/dossiers/dossier-claims-editor";
import { DossierDynamicFieldControl } from "@/components/dossiers/dossier-dynamic-field";
import { SupplementRequestsPanel } from "@/components/supplements/supplement-requests-panel";
import { FileUploader } from "@/components/media/file-uploader";
import {
  DossierPaymentAction,
  DossierSubmissionFeeNotice,
} from "@/components/payments/dossier-payment-action";
import { PrivateDocumentVerification } from "@/components/documents/private-document-verification";
import { TaskNavigation } from "@/components/ui/task-navigation";
import { Button } from "@/components/ui/button";
import { dossierApi, mediaApi } from "@/lib/api/client";
import { displayCnsDossierCode } from "@/lib/brand/identifiers";
import type {
  DossierDetail,
  DossierDocumentRule,
  DossierEvidence,
  DossierStatus,
  DossierTimelineItem,
  DossierVersion,
  MediaAsset,
} from "@/lib/api/types";
import { dossierKeys } from "@/lib/dossiers/query-keys";
import { cn } from "@/lib/utils";
import { useAuthUser } from "@/lib/auth/user-context";
import { DossierPromotionOptions } from "./dossier-promotion-options";

const infoSchema = z.object({
  title: z.string().trim().min(3).max(255),
  summary: z.string().trim().max(10_000),
  visibility: z.enum(["PRIVATE", "UNLISTED", "PUBLIC"]),
});

type InfoValues = z.infer<typeof infoSchema>;
type Step = "information" | "evidence" | "review";

const steps: Array<{
  id: Step;
  label: string;
}> = [
  {
    id: "information",
    label: "Thông tin đề cử",
  },
  {
    id: "evidence",
    label: "Tài liệu và minh chứng",
  },
  {
    id: "review",
    label: "Kiểm tra và gửi",
  },
];

const dossierGuidance: Record<
  DossierStatus,
  { outcome: string; next: string }
> = {
  DRAFT: {
    outcome: "Hồ sơ đang được bạn chuẩn bị.",
    next: "Hoàn thiện thông tin và thêm ít nhất một tài liệu.",
  },
  SUBMITTED: {
    outcome: "Tinh Hoa Việt đã nhận hồ sơ.",
    next: "Theo dõi thông báo trong khi hồ sơ được kiểm tra.",
  },
  PRECHECK: {
    outcome: "Hồ sơ đang được kiểm tra ban đầu.",
    next: "Bạn chưa cần làm gì thêm lúc này.",
  },
  NEEDS_SUPPLEMENT: {
    outcome: "Hồ sơ cần thêm tài liệu hoặc thông tin.",
    next: "Mở phần được yêu cầu, bổ sung và nộp lại hồ sơ.",
  },
  UNDER_REVIEW: {
    outcome: "Hồ sơ đang được thẩm định.",
    next: "Theo dõi thông báo và phản hồi nếu có yêu cầu mới.",
  },
  COUNCIL_REVIEW: {
    outcome: "Kết quả thẩm định đang được xem xét.",
    next: "Bạn chưa cần làm gì thêm lúc này.",
  },
  APPROVED: {
    outcome: "Hồ sơ đã được phê duyệt.",
    next: "Theo dõi việc hoàn thiện bằng xác lập và các yêu cầu liên quan.",
  },
  REJECTED: {
    outcome: "Hồ sơ hiện chưa đủ điều kiện.",
    next: "Xem thông báo kết quả hoặc liên hệ hỗ trợ khi cần giải thích.",
  },
  PAYMENT_PENDING: {
    outcome: "Hồ sơ đang chờ hoàn tất lệ phí.",
    next: "Mở lại trang thanh toán hoặc chờ trạng thái được cập nhật.",
  },
  PAID: {
    outcome: "Khoản phí đã được xác nhận.",
    next: "Chờ Tinh Hoa Việt chuẩn bị bằng xác lập.",
  },
  ANCHOR_PENDING: {
    outcome: "Tinh Hoa Việt đang xử lý ghi nhận hồ sơ trên blockchain.",
    next: "Chờ Tinh Hoa Việt xác nhận giao dịch. Bạn chưa cần thao tác.",
  },
  ANCHORED: {
    outcome:
      "Hồ sơ đã được xác nhận trên blockchain và đang chờ phát hành bằng.",
    next: "Chờ thông báo tải bằng xác lập.",
  },
  CERTIFICATE_ISSUED: {
    outcome: "Bằng xác lập đã được phát hành.",
    next: "Mở danh sách bằng xác lập để tải xuống.",
  },
  PUBLISHED: {
    outcome: "Bằng xác lập đã được công bố.",
    next: "Tải bằng xác lập hoặc chia sẻ đường dẫn kiểm tra.",
  },
  REVOKED: {
    outcome: "Bằng xác lập không còn hiệu lực.",
    next: "Liên hệ hỗ trợ nếu bạn cần biết thêm lý do.",
  },
  CANCELLED: {
    outcome: "Hồ sơ đã được hủy.",
    next: "Tạo hồ sơ mới nếu bạn muốn bắt đầu lại.",
  },
};

function formatBytes(bytes: number) {
  const megabytes = bytes >= 1_048_576;
  const value = megabytes ? bytes / 1_048_576 : bytes / 1_024;
  const formatted = new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: 1,
  }).format(value);
  return `${formatted} ${megabytes ? "MB" : "KB"}`;
}

function newIdempotencyKey() {
  return globalThis.crypto?.randomUUID?.() ?? `submit-${Date.now()}`;
}

function evidenceScopeLabel(
  scope: DossierEvidence["accessScope"] | null | undefined,
): string {
  return (
    {
      PRIVATE: "Chỉ chủ hồ sơ",
      INTERNAL: "Chỉ người xử lý",
      PUBLIC_PREVIEW: "Có thể dùng cho bản xem trước",
      PUBLIC: "Được công bố khi hồ sơ hợp lệ",
    }[scope ?? "INTERNAL"] ?? "Chỉ người xử lý"
  );
}

function ruleProgress(
  rule: DossierDocumentRule,
  evidences: DossierEvidence[],
): number {
  return evidences.filter((evidence) => evidence.evidenceRole === rule.key)
    .length;
}

function evidenceTypeLabel(
  dossier: DossierDetail,
  evidence: DossierEvidence,
): string {
  return (
    dossier.documentRules.find((rule) => rule.key === evidence.evidenceRole)
      ?.label ??
    {
      OWNERSHIP_DOCUMENT: "Quyền hoặc nguồn gốc",
      CREATIVE_WORK: "Tác phẩm được đề cử",
      OTHER: "Tài liệu khác",
    }[evidence.evidenceType] ??
    "Tài liệu hồ sơ"
  );
}

function evidenceFileType(evidence: DossierEvidence): string {
  const extension = evidence.filename?.split(".").at(-1)?.toUpperCase();
  if (extension && extension !== evidence.filename?.toUpperCase()) {
    return extension;
  }
  if (evidence.mimeType.startsWith("image/")) return "ẢNH";
  if (evidence.mimeType.startsWith("video/")) return "VIDEO";
  if (evidence.mimeType === "application/pdf") return "PDF";
  return "TÀI LIỆU";
}

function EvidenceFileIcon({ mimeType }: { mimeType: string }) {
  if (mimeType.startsWith("image/")) {
    return <FileImage aria-hidden="true" className="size-5" />;
  }
  if (mimeType.startsWith("video/")) {
    return <FileVideo aria-hidden="true" className="size-5" />;
  }
  if (
    mimeType.includes("spreadsheet") ||
    mimeType === "application/vnd.ms-excel"
  ) {
    return <FileSpreadsheet aria-hidden="true" className="size-5" />;
  }
  return <FileText aria-hidden="true" className="size-5" />;
}

function EvidenceItem({
  canEdit,
  documentTypeLabel,
  evidence,
  removing = false,
  onRemove,
}: {
  canEdit: boolean;
  documentTypeLabel: string;
  evidence: DossierEvidence;
  removing?: boolean;
  onRemove: (id: string) => void;
}) {
  const [viewError, setViewError] = useState(false);
  const [viewPending, setViewPending] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const openEvidence = async () => {
    const tab = window.open("about:blank", "_blank");
    if (!tab) {
      setViewError(true);
      return;
    }
    tab.opener = null;
    setViewError(false);
    setViewPending(true);
    try {
      const delivery = await mediaApi.signedUrl(evidence.mediaAssetId);
      tab.location.href = delivery.url;
    } catch {
      tab.close();
      setViewError(true);
    } finally {
      setViewPending(false);
    }
  };

  return (
    <li className="grid min-w-0 gap-3 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center">
      <span className="grid size-10 place-items-center rounded-lg bg-[var(--theme-elevated)] text-[var(--theme-accent)]">
        <EvidenceFileIcon mimeType={evidence.mimeType} />
      </span>
      <div className="min-w-0">
        <h3
          className="break-words text-sm font-bold text-[var(--theme-text)]"
          title={evidence.filename ?? evidence.title}
        >
          {evidence.filename ?? evidence.title}
        </h3>
        <p className="mt-1 text-xs text-[var(--theme-muted)]">
          {evidenceFileType(evidence)} · {formatBytes(evidence.bytes)}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className="font-semibold text-[var(--theme-accent)]">
            {documentTypeLabel}
          </span>
          {evidence.title !== documentTypeLabel &&
          evidence.title !== evidence.filename ? (
            <span className="text-[var(--theme-muted)]">
              · {evidence.title}
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-xs font-medium text-emerald-800 dark:text-emerald-300">
          Đã tải lên và kiểm tra an toàn
        </p>
        <p className="mt-1 text-xs text-[var(--theme-muted)]">
          {evidenceScopeLabel(evidence.accessScope)}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        <Button
          disabled={viewPending}
          onClick={() => void openEvidence()}
          type="button"
          variant="outline"
        >
          {viewPending ? "Đang mở…" : "Xem tệp"}
        </Button>
        {canEdit ? (
          !confirmRemove ? (
            <Button
              aria-label={`Gỡ ${evidence.filename ?? evidence.title} khỏi hồ sơ`}
              className="min-h-10 text-red-700 hover:bg-red-50"
              disabled={removing}
              onClick={() => setConfirmRemove(true)}
              type="button"
              variant="ghost"
            >
              <Trash2 aria-hidden="true" className="size-4" />
              Gỡ
            </Button>
          ) : null
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-600">
            <LockKeyhole aria-hidden="true" className="size-4" />
            Đã khóa
          </span>
        )}
        {viewError ? (
          <p className="basis-full text-xs text-red-700" role="alert">
            Không mở được tệp. Hãy cho phép cửa sổ mới và thử lại.
          </p>
        ) : null}
      </div>
      {confirmRemove ? (
        <div className="rounded-lg bg-amber-50 p-3 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100 sm:col-span-3">
          <p className="text-sm leading-5">
            Gỡ tệp khỏi hồ sơ. Nhận định đang liên kết sẽ được giữ lại và cần
            chọn minh chứng thay thế.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              onClick={() => setConfirmRemove(false)}
              type="button"
              disabled={removing}
              variant="outline"
            >
              Hủy
            </Button>
            <Button
              className="border border-red-700 text-red-800 hover:bg-red-50 dark:text-red-300"
              disabled={removing}
              onClick={() => {
                onRemove(evidence.id);
                setConfirmRemove(false);
              }}
              type="button"
              variant="ghost"
            >
              Gỡ khỏi hồ sơ
            </Button>
          </div>
        </div>
      ) : null}
      <details className="sm:col-span-3">
        <summary className="cursor-pointer text-sm font-semibold text-[var(--theme-muted)]">
          Đối chiếu tính toàn vẹn
        </summary>
        <div className="mt-2">
          <PrivateDocumentVerification mediaId={evidence.mediaAssetId} />
        </div>
      </details>
    </li>
  );
}

function InformationStep({
  dossier,
  onUnsavedChange,
}: {
  dossier: DossierDetail;
  onUnsavedChange: (unsaved: boolean) => void;
}) {
  const form = useForm<InfoValues>({
    resolver: zodResolver(infoSchema),
    defaultValues: {
      title: dossier.title,
      summary: dossier.summary ?? "",
      visibility: dossier.visibility,
    },
  });
  const [formData, setFormData] = useState<Record<string, unknown>>(
    dossier.formData ?? {},
  );
  const [formDataDirty, setFormDataDirty] = useState(false);
  const queryClient = useQueryClient();
  const typeVersionQuery = useQuery({
    queryKey: ["dossier-type-version", dossier.dossierTypeVersionId],
    queryFn: () => dossierApi.getTypeVersion(dossier.dossierTypeVersionId!),
    enabled:
      Boolean(dossier.dossierTypeVersionId) &&
      typeof dossierApi.getTypeVersion === "function",
  });
  const schemaFields = typeVersionQuery.data?.schema.fields ?? [];
  const values = useWatch({ control: form.control });
  const update = useMutation({
    mutationFn: (next: InfoValues & { formData?: Record<string, unknown> }) =>
      dossierApi.update(dossier.id, {
        title: next.title,
        summary: next.summary || null,
        visibility: next.visibility,
        ...(next.formData !== undefined ? { formData: next.formData } : {}),
      }),
    onSuccess: (saved, submitted) => {
      queryClient.setQueryData(dossierKeys.detail(dossier.id), {
        ...dossier,
        ...saved,
        evidences: dossier.evidences,
      });
      const latest = form.getValues();
      if (
        latest.title === submitted.title &&
        latest.summary === submitted.summary &&
        latest.visibility === submitted.visibility
      ) {
        form.reset({
          title: saved.title,
          summary: saved.summary ?? "",
          visibility: saved.visibility,
        });
      }
      if (submitted.formData !== undefined) {
        setFormDataDirty(false);
      }
    },
  });
  const save = update.mutate;
  const hasDirtyChanges = form.formState.isDirty || formDataDirty;

  useEffect(() => {
    onUnsavedChange(dossier.canEdit && (hasDirtyChanges || update.isPending));
  }, [dossier.canEdit, hasDirtyChanges, onUnsavedChange, update.isPending]);

  useEffect(() => {
    if (
      !dossier.canEdit ||
      !hasDirtyChanges ||
      update.isPending ||
      update.isError
    )
      return;
    const parsed = infoSchema.safeParse(values);
    if (!parsed.success) return;
    const timeout = window.setTimeout(
      () =>
        save({
          ...parsed.data,
          ...(formDataDirty ? { formData } : {}),
        }),
      700,
    );
    return () => window.clearTimeout(timeout);
  }, [
    dossier.canEdit,
    formData,
    formDataDirty,
    hasDirtyChanges,
    save,
    update.isError,
    update.isPending,
    values,
  ]);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Thông tin hồ sơ</h2>
          <p className="mt-1 text-sm text-neutral-500">
            Thay đổi hợp lệ được tự động lưu sau vài giây.
          </p>
        </div>
        <span
          className="dossier-autosave-status inline-flex min-h-8 items-center gap-2 rounded-full px-3 text-xs font-bold"
          role="status"
        >
          {update.isPending ? (
            <LoaderCircle
              aria-hidden="true"
              className="size-3.5 animate-spin"
            />
          ) : (
            <Save aria-hidden="true" className="size-3.5" />
          )}
          {update.isPending
            ? "Đang lưu…"
            : hasDirtyChanges
              ? "Chưa lưu"
              : "Đã lưu"}
        </span>
      </div>
      <div>
        <label className="text-sm font-bold" htmlFor="workspace-title">
          Tên hồ sơ
        </label>
        <input
          className="mt-2 min-h-12 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 text-sm text-[var(--theme-text)] outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100 disabled:bg-[var(--theme-elevated)] disabled:text-[var(--theme-muted)]"
          disabled={!dossier.canEdit}
          id="workspace-title"
          {...form.register("title")}
        />
      </div>
      <div>
        <label className="text-sm font-bold" htmlFor="workspace-summary">
          Mô tả
        </label>
        <textarea
          className="mt-2 min-h-40 w-full resize-y rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 py-3 text-sm leading-6 text-[var(--theme-text)] outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100 disabled:bg-[var(--theme-elevated)] disabled:text-[var(--theme-muted)]"
          disabled={!dossier.canEdit}
          id="workspace-summary"
          {...form.register("summary")}
        />
      </div>
      <div>
        <label className="text-sm font-bold" htmlFor="workspace-visibility">
          Chế độ hiển thị
        </label>
        <select
          className="mt-2 min-h-12 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 text-sm text-[var(--theme-text)] outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100 disabled:bg-[var(--theme-elevated)]"
          disabled={!dossier.canEdit}
          id="workspace-visibility"
          {...form.register("visibility")}
        >
          <option value="PRIVATE">Riêng tư</option>
          <option value="UNLISTED">Không niêm yết</option>
          <option value="PUBLIC">Công khai sau cấp bằng xác lập</option>
        </select>
      </div>
      {schemaFields.length > 0 ? (
        <div className="space-y-4 border-t border-[var(--theme-border)] pt-4">
          <h3 className="text-base font-bold">Thông tin theo loại hồ sơ</h3>
          {schemaFields.map((field) => (
            <DossierDynamicFieldControl
              disabled={!dossier.canEdit}
              field={field}
              idPrefix="workspace-field"
              key={field.key}
              onChange={(nextValue) => {
                setFormData((current) => ({
                  ...current,
                  [field.key]: nextValue,
                }));
                setFormDataDirty(true);
              }}
              value={formData[field.key]}
            />
          ))}
        </div>
      ) : null}
      {update.error ? (
        <div
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800"
          role="alert"
        >
          <p>Tự động lưu chưa thành công. Dữ liệu vẫn còn trên biểu mẫu.</p>
          <Button
            className="mt-3"
            onClick={() =>
              void form.handleSubmit((next) =>
                update.mutate({
                  ...next,
                  ...(formDataDirty ? { formData } : {}),
                }),
              )()
            }
            type="button"
            variant="outline"
          >
            Thử lưu lại
          </Button>
        </div>
      ) : null}
    </section>
  );
}

function focusSupplementSection(element: HTMLElement | null) {
  element?.focus();
}

function SubmittedDossier({
  dossier,
  history,
  versions,
  historyError,
  versionsError,
  justSubmitted,
  resubmittedVersion,
  showPromotionOptions,
  openSupplements,
}: {
  dossier: DossierDetail;
  history: readonly DossierTimelineItem[];
  versions: readonly DossierVersion[];
  historyError: boolean;
  versionsError: boolean;
  justSubmitted: boolean;
  resubmittedVersion?: number;
  showPromotionOptions: boolean;
  openSupplements: boolean;
}) {
  const [view, setView] = useState(
    openSupplements ? "supplements" : "overview",
  );
  const canOpenCertificates =
    dossier.status === "CERTIFICATE_ISSUED" || dossier.status === "PUBLISHED";
  return (
    <div className="dossier-workspace mx-auto max-w-7xl space-y-5 text-[var(--theme-text)]">
      {justSubmitted &&
      ["SUBMITTED", "PAYMENT_PENDING"].includes(dossier.status) ? (
        <p
          className="text-sm font-semibold text-[var(--theme-accent)]"
          role="status"
        >
          {dossier.status === "PAYMENT_PENDING"
            ? "Hoàn tất phí nộp hồ sơ để gửi"
            : resubmittedVersion
              ? `Đã tiếp nhận bản bổ sung · Phiên bản ${resubmittedVersion}`
              : "Hồ sơ đã được gửi thành công"}
        </p>
      ) : null}
      <header>
        <Link
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--theme-muted)]"
          href="/dossiers"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Danh sách hồ sơ
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <DossierStatusBadge status={dossier.status} />
          <span className="break-all text-xs text-[var(--theme-muted)]">
            {displayCnsDossierCode(dossier.code)}
          </span>
        </div>
        <h1 className="mt-3 break-words text-2xl font-semibold sm:text-4xl">
          {dossier.title}
        </h1>
        {dossier.submittedAt ? (
          <p className="mt-2 text-sm text-[var(--theme-muted)]">
            Đã nộp:{" "}
            <time dateTime={dossier.submittedAt}>
              {new Date(dossier.submittedAt).toLocaleString("vi-VN")}
            </time>
          </p>
        ) : null}
        <p className="mt-3 text-sm leading-6">
          {dossierGuidance[dossier.status].outcome}
        </p>
        <p className="mt-1 text-sm font-semibold">
          {dossierGuidance[dossier.status].next}
        </p>
        {canOpenCertificates ? (
          <Link
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 text-sm font-bold text-[var(--theme-text)] hover:bg-[var(--theme-elevated)]"
            href={`/certificates?dossierId=${encodeURIComponent(dossier.id)}`}
          >
            Mở kho bằng xác lập
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        ) : null}
      </header>
      {dossier.status === "PAYMENT_PENDING" ? (
        <DossierPaymentAction
          dossierId={dossier.id}
          dossierStatus={dossier.status}
          isTest={dossier.isTest === true}
          submissionFeeRequired={dossier.submissionFeeRequired}
          submissionFeePaidAt={dossier.submissionFeePaidAt}
          submissionFeeWaivedAt={dossier.submissionFeeWaivedAt}
          submissionFeeTestExempted={dossier.submissionFeeTestExempted}
        />
      ) : (
        <DossierSubmissionFeeNotice {...dossier} />
      )}
      <div id="dossier-publication-progress">
        <DossierWorkflowTimeline {...dossier} history={history} />
      </div>
      <TaskNavigation
        label="Nội dung hồ sơ"
        value={view}
        onChange={setView}
        items={[
          { id: "overview", label: "Tổng quan" },
          { id: "documents", label: "Tài liệu đã nộp" },
          { id: "supplements", label: "Yêu cầu bổ sung" },
          { id: "history", label: "Lịch sử xử lý" },
        ]}
      />
      <section hidden={view !== "overview"} className="space-y-4">
        <h2 className="text-lg font-bold">Tổng quan hồ sơ</h2>
        <p className="whitespace-pre-wrap break-words text-sm leading-6">
          {dossier.summary || "Chưa có tóm tắt."}
        </p>
        <p className="text-sm text-[var(--theme-muted)]">
          Bạn có thể xem tài liệu và lịch sử tại đây. Chỉnh sửa sẽ mở khi có yêu
          cầu bổ sung.
        </p>
        <DossierClaimsEditor
          dossierId={dossier.id}
          initialClaims={dossier.claims}
          initialRevision={dossier.claimsRevision}
          criteria={dossier.claimCriteria ?? []}
          evidences={dossier.evidences}
          readOnly
          onSaved={() => undefined}
          onUnsavedChange={() => undefined}
        />
      </section>
      <section hidden={view !== "documents"} className="space-y-3">
        <h2 className="text-lg font-bold">
          Tài liệu đã nộp · {dossier.evidences.length} tệp
        </h2>
        {dossier.evidences.length ? (
          <ul className="divide-y divide-[var(--theme-border)]">
            {dossier.evidences.map((evidence) => (
              <EvidenceItem
                key={evidence.id}
                canEdit={false}
                documentTypeLabel={evidenceTypeLabel(dossier, evidence)}
                evidence={evidence}
                onRemove={() => undefined}
              />
            ))}
          </ul>
        ) : null}
        {!dossier.evidences.length ? (
          <p className="text-sm text-[var(--theme-muted)]">Chưa có tài liệu.</p>
        ) : null}
      </section>
      <section
        hidden={view !== "supplements"}
        ref={openSupplements ? focusSupplementSection : undefined}
        tabIndex={-1}
        aria-label="Yêu cầu bổ sung của hồ sơ"
      >
        <SupplementRequestsPanel
          dossierId={dossier.id}
          mode="applicant"
          canRespond={false}
        />
      </section>
      <section hidden={view !== "history"} className="space-y-4">
        <h2 className="text-lg font-bold">Lịch sử xử lý</h2>
        {historyError ? (
          <p role="alert">Không thể tải lịch sử. Vui lòng tải lại trang.</p>
        ) : !history.length ? (
          <p className="text-sm text-[var(--theme-muted)]">
            Chưa có thay đổi trạng thái.
          </p>
        ) : (
          <ol className="divide-y divide-[var(--theme-border)]">
            {history.map((item) => (
              <li key={item.id} className="py-3 text-sm">
                <p className="font-semibold">
                  {dossierStatusLabel(item.toStatus)}
                </p>
                {item.note ? (
                  <p className="mt-1 whitespace-pre-wrap break-words">
                    {item.note}
                  </p>
                ) : null}
                <time
                  className="text-xs text-[var(--theme-muted)]"
                  dateTime={item.createdAt}
                >
                  {new Date(item.createdAt).toLocaleString("vi-VN")}
                </time>
              </li>
            ))}
          </ol>
        )}
        <details>
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">
            Các phiên bản hồ sơ ({versions.length})
          </summary>
          {versionsError ? (
            <p role="alert">Không thể tải phiên bản hồ sơ.</p>
          ) : (
            versions.map((version) => (
              <details
                key={version.id}
                className="border-t border-[var(--theme-border)] py-2 text-sm"
              >
                <summary className="min-h-11 cursor-pointer py-3">
                  Phiên bản {version.versionNo} ·{" "}
                  {version.submittedAt
                    ? new Date(version.submittedAt).toLocaleString("vi-VN")
                    : "Chưa nộp chính thức"}
                </summary>
                <DossierVersionDocuments snapshot={version.snapshotJson} />
              </details>
            ))
          )}
        </details>
      </section>
      {showPromotionOptions ? (
        <DossierPromotionOptions
          dossierId={dossier.id}
          status={dossier.status}
        />
      ) : null}
    </div>
  );
}

export function DossierWorkspace({
  dossierId,
  justCreated = false,
  openSupplements = false,
}: {
  dossierId: string;
  justCreated?: boolean;
  openSupplements?: boolean;
}) {
  const user = useAuthUser();
  const [step, setStep] = useState<Step>(
    justCreated ? "evidence" : "information",
  );
  const [evidenceTitle, setEvidenceTitle] = useState("");
  const [evidenceType, setEvidenceType] = useState("OWNERSHIP_DOCUMENT");
  const [queueLocked, setQueueLocked] = useState(false);
  const [informationUnsaved, setInformationUnsaved] = useState(false);
  const [claimsUnsaved, setClaimsUnsaved] = useState(false);
  const [supplementsOpen, setSupplementsOpen] = useState(false);
  const [acceptedFeePolicyVersion, setAcceptedFeePolicyVersion] = useState<
    number | null
  >(null);
  const queryClient = useQueryClient();
  const detail = useQuery({
    queryKey: dossierKeys.detail(dossierId),
    queryFn: () => dossierApi.get(dossierId),
  });
  const versions = useQuery({
    queryKey: dossierKeys.versions(dossierId),
    queryFn: () => dossierApi.versions(dossierId),
  });
  const timeline = useQuery({
    queryKey: dossierKeys.timeline(dossierId),
    queryFn: () => dossierApi.timeline(dossierId),
  });
  const documentRules = detail.data?.documentRules ?? [];
  const submissionFee = useQuery({
    queryKey: ["submission-fee", dossierId],
    queryFn: () => dossierApi.submissionFee(dossierId),
    enabled: Boolean(detail.data?.canEdit),
    retry: false,
  });
  const selectedRule =
    documentRules.find((rule) => rule.key === evidenceType) ??
    documentRules.at(0);

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: dossierKeys.detail(dossierId),
      }),
      queryClient.invalidateQueries({
        queryKey: dossierKeys.versions(dossierId),
      }),
      queryClient.invalidateQueries({
        queryKey: dossierKeys.timeline(dossierId),
      }),
      queryClient.invalidateQueries({ queryKey: dossierKeys.lists() }),
    ]);
  };
  const attach = useMutation({
    mutationFn: ({
      asset,
      displayOrder,
    }: {
      asset: MediaAsset;
      displayOrder: number;
    }) =>
      dossierApi.attachEvidence(dossierId, {
        mediaAssetId: asset.id,
        evidenceType: selectedRule?.documentType ?? evidenceType,
        evidenceRole: selectedRule?.key,
        title:
          evidenceTitle.trim() || selectedRule?.label || "Tài liệu chứng minh",
        displayOrder,
      }),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (evidenceId: string) =>
      dossierApi.removeEvidence(dossierId, evidenceId),
    onSuccess: refresh,
  });
  const submit = useMutation({
    mutationFn: async (isResubmission: boolean) => {
      const key = newIdempotencyKey();
      return isResubmission
        ? dossierApi.resubmit(dossierId, key)
        : dossierApi.submit(
            dossierId,
            key,
            acceptedFeePolicyVersion,
            submissionFee.data?.feeWaived === true,
          );
    },
    onError: () => void submissionFee.refetch(),
    onSuccess: refresh,
  });

  if (detail.isPending) {
    return (
      <div className="grid min-h-[60vh] place-items-center" role="status">
        <span className="flex items-center gap-3 font-semibold text-neutral-600">
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          Đang mở hồ sơ…
        </span>
      </div>
    );
  }
  if (detail.error || !detail.data) {
    return (
      <div
        className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800"
        role="alert"
      >
        <p>Không thể mở hồ sơ.</p>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm font-bold">
          <Button
            variant="outline"
            disabled={detail.isFetching}
            onClick={() => void detail.refetch()}
            type="button"
          >
            {detail.isFetching ? "Đang mở lại…" : "Thử mở lại hồ sơ"}
          </Button>
          <Link
            className="inline-flex min-h-11 items-center underline"
            href="/help/huong-dan-theo-doi-ho-so"
          >
            Hướng dẫn theo dõi hồ sơ
          </Link>
        </div>
      </div>
    );
  }

  const dossier =
    submit.data && detail.data.status === "DRAFT"
      ? { ...detail.data, ...submit.data.dossier }
      : detail.data;
  if (!dossier.canEdit) {
    return (
      <SubmittedDossier
        key={dossier.id}
        justSubmitted={submit.isSuccess}
        resubmittedVersion={
          submit.variables ? submit.data?.version.versionNo : undefined
        }
        openSupplements={openSupplements && !submit.isSuccess}
        showPromotionOptions={
          user?.id === dossier.ownerUserId && user.roles.includes("USER")
        }
        dossier={dossier}
        history={timeline.data ?? []}
        versions={versions.data ?? []}
        historyError={timeline.isError}
        versionsError={versions.isError}
      />
    );
  }
  const dossierClaims = dossier.claims ?? [];
  const submissionComplete =
    submit.isSuccess && dossier.status !== "NEEDS_SUPPLEMENT";
  const supplementRequest = timeline.data
    ?.filter(
      (item) => item.toStatus === "NEEDS_SUPPLEMENT" && item.note?.trim(),
    )
    .at(-1)
    ?.note?.trim();
  const missingRequiredRules = documentRules.filter(
    (rule) => rule.required && ruleProgress(rule, dossier.evidences) === 0,
  );
  const selectedRuleCount = selectedRule
    ? ruleProgress(selectedRule, dossier.evidences)
    : dossier.evidences.length;
  const selectedRuleAtCapacity = Boolean(
    selectedRule && selectedRuleCount >= selectedRule.maxCount,
  );
  const claimsReady = (dossier.claims ?? []).every(
    (claim) =>
      claim.statement.trim().length >= 20 &&
      claim.evidenceMediaIds.length > 0 &&
      claim.evidenceMediaIds.every((id) =>
        dossier.evidences.some((evidence) => evidence.mediaAssetId === id),
      ),
  );
  const isComplete =
    claimsReady &&
    dossier.title.length >= 3 &&
    (documentRules.length
      ? missingRequiredRules.length === 0
      : dossier.evidences.length > 0);
  const informationReady = dossier.title.length >= 3;
  const evidenceReady = documentRules.length
    ? missingRequiredRules.length === 0
    : dossier.evidences.length > 0;
  const completedPreparationSteps = [informationReady, evidenceReady].filter(
    Boolean,
  ).length;
  const nextPreparationStep: Step = !informationReady
    ? "information"
    : !evidenceReady || !claimsReady
      ? "evidence"
      : "review";
  return (
    <div className="dossier-workspace mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="min-w-0">
          <Link
            className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-neutral-500 hover:text-primary-700"
            href="/dossiers"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Danh sách hồ sơ
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <DossierStatusBadge status={dossier.status} />
            <span className="font-mono text-xs font-bold tracking-wider text-neutral-400">
              {displayCnsDossierCode(dossier.code)}
            </span>
          </div>
          <h1 className="mt-3 break-words text-2xl font-semibold tracking-[-0.025em] text-neutral-950 sm:text-4xl">
            {dossier.title}
          </h1>
          {dossier.submittedAt ? (
            <p className="mt-2 text-sm text-[var(--theme-muted)]">
              Đã gửi{" "}
              <time dateTime={dossier.submittedAt}>
                {new Date(dossier.submittedAt).toLocaleDateString("vi-VN")}
              </time>
            </p>
          ) : null}
        </div>
        <p className="rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 py-2 text-xs font-bold text-[var(--theme-muted)]">
          Phiên bản: {dossier.currentVersionNo || "Chưa nộp"}
        </p>
      </div>

      {justCreated && dossier.status === "DRAFT" ? (
        <p
          className="dossier-created-note text-sm text-[var(--theme-muted)]"
          role="status"
        >
          Đã lưu bản nháp. Thêm tài liệu cần thiết rồi kiểm tra trước khi gửi.
        </p>
      ) : null}

      {!(justCreated && dossier.status === "DRAFT") && (
        <section className="dossier-state-card">
          <div className="grid gap-5 py-5 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary-700">
                Việc cần làm tiếp theo
              </p>
              <p className="mt-2 text-lg font-bold leading-7 text-neutral-950">
                {dossierGuidance[dossier.status].next}
              </p>
              {dossier.status === "NEEDS_SUPPLEMENT" ? (
                <p className="mt-3 whitespace-pre-wrap rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-medium text-amber-950">
                  {supplementRequest
                    ? `Nội dung cần bổ sung: ${supplementRequest}`
                    : "Chưa có nội dung yêu cầu cụ thể trong lịch sử hồ sơ. Vui lòng kiểm tra thông báo hoặc liên hệ hỗ trợ."}
                </p>
              ) : null}
              {dossier.canEdit && !submissionComplete ? (
                <Button
                  className="mt-4"
                  disabled={
                    (claimsUnsaved && nextPreparationStep !== "evidence") ||
                    (queueLocked && nextPreparationStep !== "evidence") ||
                    (step === "information" &&
                      informationUnsaved &&
                      nextPreparationStep !== "information")
                  }
                  onClick={() => setStep(nextPreparationStep)}
                  type="button"
                >
                  Tiếp tục hoàn thiện
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Button>
              ) : null}
            </div>
            <div
              className={cn(
                "dossier-state-summary border-t border-[var(--theme-border)] pt-4 text-sm text-[var(--theme-text)] lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0",
                dossier.canEdit && "hidden lg:block",
              )}
            >
              <p className="font-bold text-neutral-950">
                {dossierStatusLabel(dossier.status)}
              </p>
              <p className="mt-1 leading-6 text-neutral-600">
                {dossierGuidance[dossier.status].outcome}
              </p>
              {dossier.canEdit ? (
                <p className="mt-3 border-t border-primary-100 pt-3 text-xs font-semibold text-primary-800">
                  Đã xong {completedPreparationSteps}/2 phần chuẩn bị
                </p>
              ) : null}
            </div>
          </div>
        </section>
      )}

      <DossierPaymentAction
        dossierId={dossier.id}
        dossierStatus={dossier.status}
        isTest={dossier.isTest === true}
        submissionFeeRequired={dossier.submissionFeeRequired}
        submissionFeePaidAt={dossier.submissionFeePaidAt}
        submissionFeeWaivedAt={dossier.submissionFeeWaivedAt}
        submissionFeeTestExempted={dossier.submissionFeeTestExempted}
      />
      {dossier.currentVersionNo > 0 ? (
        <section
          ref={openSupplements ? focusSupplementSection : undefined}
          tabIndex={-1}
          aria-label="Yêu cầu bổ sung của hồ sơ"
        >
          <SupplementRequestsPanel
            dossierId={dossier.id}
            mode="applicant"
            canRespond={dossier.status === "NEEDS_SUPPLEMENT"}
            onOpenChange={setSupplementsOpen}
          />
        </section>
      ) : null}

      <div className="space-y-4">
        <nav
          aria-label="Các bước hoàn thiện hồ sơ"
          className="grid gap-2 sm:grid-cols-3"
          id="dossier-steps"
        >
          {steps.map((item, index) => {
            const active = item.id === step;
            return (
              <button
                aria-current={active ? "step" : undefined}
                aria-label={`${index + 1}. ${item.label}`}
                disabled={
                  (claimsUnsaved && item.id !== "evidence") ||
                  (queueLocked && item.id !== "evidence") ||
                  (step === "information" &&
                    informationUnsaved &&
                    item.id !== "information")
                }
                className={cn(
                  "flex min-h-14 min-w-0 w-full items-center gap-2 rounded-lg border px-2 py-2 text-left transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-14 sm:gap-3 sm:px-4",
                  active
                    ? "border-primary-600 bg-primary-50 text-primary-900 dark:bg-primary-950/40 dark:text-primary-100"
                    : "border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-muted)] hover:bg-[var(--theme-elevated)]",
                )}
                key={item.id}
                onClick={() => setStep(item.id)}
                type="button"
              >
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold",
                    active
                      ? "bg-primary-600 text-white"
                      : "bg-[var(--theme-elevated)] text-[var(--theme-muted)]",
                  )}
                >
                  {index + 1}
                </span>
                <span className="min-w-0 text-xs font-bold leading-4 sm:text-sm">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="min-w-0 bg-[var(--theme-surface)] px-1 py-4 text-[var(--theme-text)] sm:px-3 sm:py-5 lg:px-5 lg:py-6">
          {step === "information" ? (
            <InformationStep
              dossier={dossier}
              onUnsavedChange={setInformationUnsaved}
            />
          ) : null}

          <section
            aria-labelledby="dossier-evidence-heading"
            className="dossier-evidence-step space-y-6"
            hidden={step !== "evidence"}
            role="group"
          >
            <h2 className="sr-only" id="dossier-evidence-heading">
              Tài liệu và minh chứng
            </h2>
            {dossier.canEdit && !submissionComplete ? (
              <div className="space-y-4">
                {missingRequiredRules.length ? (
                  <div className="border-l-2 border-amber-500 pl-3 text-sm text-amber-950">
                    <p className="font-semibold">Tài liệu bắt buộc còn thiếu</p>
                    <ul className="mt-1 list-disc space-y-1 pl-5">
                      {missingRequiredRules.map((rule) => (
                        <li key={rule.key}>{rule.label}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {documentRules.length > 0 ? (
                  <fieldset className="space-y-3">
                    <legend className="text-sm font-bold">Loại tài liệu</legend>
                    <select
                      aria-label="Loại tài liệu cần thêm"
                      className="mt-2 min-h-12 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 text-sm font-semibold text-[var(--theme-text)]"
                      disabled={queueLocked || attach.isPending}
                      onChange={(event) => {
                        setEvidenceType(event.target.value);
                        setEvidenceTitle("");
                      }}
                      value={selectedRule?.key ?? evidenceType}
                    >
                      {documentRules.map((rule) => (
                        <option key={rule.key} value={rule.key}>
                          {rule.label} ·{" "}
                          {rule.required ? "Bắt buộc" : "Tùy chọn"} ·{" "}
                          {ruleProgress(rule, dossier.evidences)}/
                          {rule.maxCount} tệp
                        </option>
                      ))}
                    </select>
                  </fieldset>
                ) : null}
                {documentRules.length === 0 ? (
                  <div>
                    <label
                      className="text-sm font-bold"
                      htmlFor="evidence-type"
                    >
                      Loại tài liệu
                    </label>
                    <select
                      className="mt-2 min-h-12 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 text-sm font-semibold text-[var(--theme-text)]"
                      id="evidence-type"
                      onChange={(event) => setEvidenceType(event.target.value)}
                      value={evidenceType}
                      disabled={queueLocked || attach.isPending}
                    >
                      <option value="OWNERSHIP_DOCUMENT">
                        Bằng chứng về quyền hoặc nguồn gốc
                      </option>
                      <option value="CREATIVE_WORK">
                        Nội dung hoặc đối tượng đề cử
                      </option>
                      <option value="OTHER">Tài liệu khác</option>
                    </select>
                  </div>
                ) : null}
                {queueLocked ? (
                  <p
                    className="text-xs font-medium text-primary-800"
                    role="status"
                  >
                    Hoàn tất hoặc xóa tệp đang chọn trước khi đổi loại tài liệu.
                  </p>
                ) : null}
                {selectedRule ? (
                  <p className="text-xs leading-5 text-[var(--theme-muted)]">
                    {selectedRule.required
                      ? "Cần có để nộp hồ sơ"
                      : "Không bắt buộc"}{" "}
                    · {evidenceScopeLabel(selectedRule.defaultVisibility)}.
                  </p>
                ) : null}
                <details className="rounded-lg border border-[var(--theme-border)] px-3 py-2.5">
                  <summary className="cursor-pointer text-sm font-semibold">
                    Đặt tên hiển thị cho tài liệu (tùy chọn)
                  </summary>
                  <div className="mt-3">
                    <label
                      className="text-sm font-bold"
                      htmlFor="evidence-title"
                    >
                      Tên tài liệu
                    </label>
                    <input
                      className="mt-2 min-h-12 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 text-sm text-[var(--theme-text)]"
                      id="evidence-title"
                      disabled={queueLocked || attach.isPending}
                      onChange={(event) => setEvidenceTitle(event.target.value)}
                      placeholder={
                        selectedRule?.label ?? "Ví dụ: Video tác phẩm gốc"
                      }
                      value={evidenceTitle}
                    />
                    <p className="mt-1 text-xs leading-5 text-[var(--theme-muted)]">
                      Có thể để trống; hệ thống sẽ dùng tên loại tài liệu.
                    </p>
                  </div>
                </details>
                <div className="min-w-0">
                  <FileUploader
                    compact
                    chooseButtonLabel="Chọn tệp"
                    constraints={
                      selectedRule
                        ? {
                            allowedMimeTypes: selectedRule.allowedMimeTypes,
                            maxBytes: selectedRule.maxBytes,
                          }
                        : undefined
                    }
                    disabled={attach.isPending || selectedRuleAtCapacity}
                    description="Chọn tệp để bổ sung thông tin và minh chứng cho đề cử."
                    documentTypeLabel={selectedRule?.label ?? "Tài liệu hồ sơ"}
                    existingFiles={dossier.evidences.map((evidence) => ({
                      filename: evidence.filename,
                      bytes: evidence.bytes,
                      mimeType: evidence.mimeType,
                    }))}
                    idleMessage={
                      dossier.evidences.length
                        ? "Tài liệu đã lưu trong hồ sơ."
                        : "Chưa có tài liệu trong hồ sơ."
                    }
                    label="Tài liệu và minh chứng"
                    maxFiles={
                      selectedRule
                        ? selectedRule.maxCount - selectedRuleCount
                        : undefined
                    }
                    multiple
                    onQueueChange={setQueueLocked}
                    onComplete={async (asset, index) => {
                      await attach.mutateAsync({
                        asset,
                        displayOrder: dossier.evidences.length + index,
                      });
                    }}
                    dossierId={dossier.id}
                    purpose="DOSSIER_EVIDENCE"
                  >
                    {dossier.evidences.length ? (
                      dossier.evidences.map((evidence) => (
                        <EvidenceItem
                          canEdit={dossier.canEdit}
                          documentTypeLabel={evidenceTypeLabel(
                            dossier,
                            evidence,
                          )}
                          evidence={evidence}
                          removing={remove.isPending}
                          key={evidence.id}
                          onRemove={(id) => remove.mutate(id)}
                        />
                      ))
                    ) : (
                      <li className="py-3 text-sm text-[var(--theme-muted)]">
                        Chưa có tài liệu trong hồ sơ.
                      </li>
                    )}
                  </FileUploader>
                  {selectedRuleAtCapacity ? (
                    <p
                      className="mt-3 text-sm font-medium text-amber-700"
                      role="status"
                    >
                      Đã đạt số lượng tối đa cho loại tài liệu này.
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}
            {attach.error ? (
              <p
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800"
                role="alert"
              >
                Tệp đã tải lên nhưng chưa gắn được vào hồ sơ. Vui lòng thử lại.
              </p>
            ) : null}
            {remove.error ? (
              <p className="text-sm text-red-700" role="alert">
                Chưa gỡ được tài liệu khỏi hồ sơ. Tài liệu vẫn được giữ lại; vui
                lòng thử lại.
              </p>
            ) : null}
            <DossierClaimsEditor
              key={`${dossier.id}-${dossier.status}`}
              dossierId={dossier.id}
              initialClaims={dossierClaims}
              initialRevision={dossier.claimsRevision}
              criteria={dossier.claimCriteria ?? []}
              evidences={dossier.evidences}
              readOnly={!dossier.canEdit}
              onSaved={() => void refresh()}
              onUnsavedChange={setClaimsUnsaved}
            />
            <div className="flex flex-wrap justify-between gap-3 pt-2">
              <Button
                variant="outline"
                disabled={queueLocked}
                onClick={() => setStep("information")}
              >
                Quay lại thông tin
              </Button>
              <Button disabled={queueLocked} onClick={() => setStep("review")}>
                Tiếp tục kiểm tra →
              </Button>
            </div>
          </section>

          {step === "review" ? (
            <section className="space-y-6">
              {!claimsReady ? (
                <p
                  className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
                  role="alert"
                >
                  Nhận định đã lưu còn thiếu nội dung hoặc minh chứng. Quay lại
                  bước Tài liệu để hoàn thiện trước khi nộp.
                </p>
              ) : null}
              <div>
                <h2 className="text-xl font-bold tracking-tight">
                  Kiểm tra và gửi
                </h2>
                <p className="mt-1 text-sm leading-6 text-neutral-500">
                  Kiểm tra lại thông tin và tài liệu trước khi gửi Tinh Hoa Việt
                  xem xét.
                </p>
              </div>
              {missingRequiredRules.length ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                  <p className="font-bold">Cần bổ sung trước khi nộp</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    {missingRequiredRules.map((rule) => (
                      <li key={rule.key}>{rule.label}</li>
                    ))}
                  </ul>
                  <Button
                    className="mt-3"
                    variant="outline"
                    onClick={() => setStep("evidence")}
                  >
                    Bổ sung tài liệu
                  </Button>
                </div>
              ) : null}
              <div
                aria-label="Kiểm tra trước khi nộp"
                className="divide-y divide-[var(--theme-border)] border-y border-[var(--theme-border)]"
              >
                <section className="py-4" aria-labelledby="review-information">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-bold" id="review-information">
                        Thông tin đề cử
                      </h3>
                      <p className="mt-1 break-words text-sm font-semibold">
                        {dossier.title}
                      </p>
                      <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-[var(--theme-muted)]">
                        {dossier.summary || "Chưa có mô tả."}
                      </p>
                    </div>
                    <Button
                      className="min-h-11 px-2 text-[var(--theme-accent)]"
                      variant="ghost"
                      onClick={() => setStep("information")}
                    >
                      Sửa thông tin
                    </Button>
                  </div>
                </section>
                <section className="py-4" aria-labelledby="review-evidence">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-bold" id="review-evidence">
                        Tài liệu và minh chứng
                      </h3>
                      <p className="mt-1 text-sm text-[var(--theme-muted)]">
                        {evidenceReady
                          ? `${dossier.evidences.length} tệp; đã đáp ứng tài liệu bắt buộc.`
                          : "Chưa đáp ứng đầy đủ tài liệu bắt buộc."}
                      </p>
                    </div>
                    <Button
                      className="min-h-11 px-2 text-[var(--theme-accent)]"
                      variant="ghost"
                      onClick={() => setStep("evidence")}
                    >
                      Sửa tài liệu
                    </Button>
                  </div>
                  {dossier.evidences.length ? (
                    <ul className="mt-3 divide-y divide-[var(--theme-border)]">
                      {dossier.evidences.map((evidence) => (
                        <li
                          className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2 text-sm"
                          key={evidence.id}
                        >
                          <span className="min-w-0 break-words font-medium">
                            {evidence.filename ?? evidence.title}
                          </span>
                          <span className="text-xs text-[var(--theme-muted)]">
                            {evidenceTypeLabel(dossier, evidence)} ·{" "}
                            {evidenceFileType(evidence)} ·{" "}
                            {formatBytes(evidence.bytes)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-[var(--theme-muted)]">
                      Chưa có tài liệu trong hồ sơ.
                    </p>
                  )}
                </section>
                <section className="py-4" aria-labelledby="review-claims">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-bold" id="review-claims">
                        Nhận định và căn cứ
                      </h3>
                      <p className="mt-1 text-sm text-[var(--theme-muted)]">
                        {claimsReady
                          ? `${dossierClaims.length} nhận định đã lưu.`
                          : "Cần hoàn thiện nội dung và tài liệu liên kết."}
                      </p>
                    </div>
                    <Button
                      className="min-h-11 px-2 text-[var(--theme-accent)]"
                      variant="ghost"
                      onClick={() => setStep("evidence")}
                    >
                      Xem nhận định
                    </Button>
                  </div>
                  {dossierClaims.length ? (
                    <ol className="mt-3 list-decimal space-y-3 pl-5">
                      {dossierClaims.map((claim) => {
                        const criterion = dossier.claimCriteria?.find(
                          ({ key }) => key === claim.criterionKey,
                        );
                        const linkedEvidence = dossier.evidences.filter(
                          (evidence) =>
                            claim.evidenceMediaIds.includes(
                              evidence.mediaAssetId,
                            ),
                        );
                        return (
                          <li className="min-w-0 pl-1 text-sm" key={claim.id}>
                            <p className="font-semibold">
                              {criterion?.label ?? claim.criterionKey}
                            </p>
                            <p className="mt-1 whitespace-pre-wrap break-words leading-6">
                              {claim.statement}
                            </p>
                            <p className="mt-1 break-words text-xs text-[var(--theme-muted)]">
                              Tài liệu:{" "}
                              {linkedEvidence.length
                                ? linkedEvidence
                                    .map(
                                      (evidence) =>
                                        evidence.filename ?? evidence.title,
                                    )
                                    .join(", ")
                                : "Chưa liên kết"}
                            </p>
                          </li>
                        );
                      })}
                    </ol>
                  ) : (
                    <p className="mt-2 text-sm text-[var(--theme-muted)]">
                      Chưa thêm nhận định.
                    </p>
                  )}
                </section>
                <div className="flex items-center gap-2 py-4 text-sm">
                  {isComplete ? (
                    <CheckCircle2
                      aria-hidden="true"
                      className="size-5 shrink-0 text-emerald-600"
                    />
                  ) : (
                    <CircleAlert
                      aria-hidden="true"
                      className="size-5 shrink-0 text-amber-600"
                    />
                  )}
                  <span>
                    {isComplete
                      ? "Hồ sơ đã sẵn sàng để gửi."
                      : "Hoàn thiện các mục còn thiếu trước khi gửi."}
                  </span>
                </div>
              </div>
              {dossier.canEdit && !submissionComplete ? (
                <div>
                  <div className="flex items-start gap-3">
                    <BadgeCheck
                      aria-hidden="true"
                      className="mt-0.5 size-5 text-[var(--theme-accent)]"
                    />
                    <div>
                      <p className="font-bold text-[var(--theme-text)]">
                        Xác nhận nộp hồ sơ
                      </p>
                      <p className="mt-1 text-sm leading-6 text-[var(--theme-muted)]">
                        Sau khi nộp, bạn không thể sửa phiên bản này trừ khi có
                        yêu cầu bổ sung.
                      </p>
                    </div>
                  </div>
                  {dossier.status === "DRAFT" ? (
                    <div
                      className="mt-4 border-t border-[var(--theme-border)] pt-4 text-sm"
                      aria-live="polite"
                    >
                      {submissionFee.data?.feeAvailable === false ? (
                        <p className="font-semibold text-amber-700">
                          {submissionFee.data.description} Hồ sơ nháp vẫn được
                          lưu. Vui lòng thử lại sau khi Admin kích hoạt chính
                          sách phí.
                        </p>
                      ) : submissionFee.data?.feeWaived ? (
                        <div className="space-y-1.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950">
                          <p className="font-semibold">
                            {submissionFee.data.description}
                          </p>
                          <div className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
                            <span>Phí nộp hồ sơ</span>
                            <span className="font-semibold sm:text-right">
                              {new Intl.NumberFormat("vi-VN").format(
                                submissionFee.data.grossAmountMinor ?? 0,
                              )}{" "}
                              {submissionFee.data.currency}
                            </span>
                            <span>Miễn phí kiểm thử</span>
                            <span className="font-semibold sm:text-right">
                              −
                              {new Intl.NumberFormat("vi-VN").format(
                                submissionFee.data.waiverAmountMinor ?? 0,
                              )}{" "}
                              {submissionFee.data.currency}
                            </span>
                            <span className="font-bold">Cần thanh toán</span>
                            <span className="font-bold sm:text-right">
                              0 {submissionFee.data.currency}
                            </span>
                          </div>
                          <p className="text-xs leading-5 text-emerald-900">
                            Không tạo khoản phải trả hoặc giao dịch ví cho phí
                            nộp.
                          </p>
                        </div>
                      ) : submissionFee.data?.feeRequired ? (
                        <>
                          <p className="font-bold">
                            Phí nộp hồ sơ:{" "}
                            {new Intl.NumberFormat("vi-VN").format(
                              submissionFee.data.amountMinor,
                            )}{" "}
                            {submissionFee.data.currency}
                          </p>
                          <label className="mt-3 flex items-start gap-3 leading-6">
                            <input
                              checked={
                                acceptedFeePolicyVersion ===
                                submissionFee.data.policyVersionNo
                              }
                              className="mt-1 size-4 accent-[var(--theme-accent)]"
                              onChange={(event) =>
                                setAcceptedFeePolicyVersion(
                                  event.target.checked
                                    ? submissionFee.data.policyVersionNo
                                    : null,
                                )
                              }
                              type="checkbox"
                            />
                            <span>
                              Tôi đồng ý với mức phí hiện tại. Nếu phí thay đổi
                              trước khi nộp, hệ thống sẽ yêu cầu tôi xác nhận
                              lại.
                            </span>
                          </label>
                          <p className="mt-2">
                            Thanh toán bằng ví sau khi nộp, trước khi thẩm định.
                            Bổ sung hoặc phê duyệt không thu lại khoản phí này.
                            Việc nộp phí không bảo đảm hồ sơ được phê duyệt.
                          </p>
                        </>
                      ) : submissionFee.data ? (
                        <p className="text-[var(--theme-muted)]">
                          {submissionFee.data.description}
                        </p>
                      ) : submissionFee.isError ? (
                        <>
                          <p>
                            Chưa tải được phí nộp. Dữ liệu hồ sơ vẫn được giữ.
                          </p>
                          <button
                            type="button"
                            className="min-h-11 font-bold underline"
                            onClick={() => void submissionFee.refetch()}
                          >
                            Tải lại phí nộp
                          </button>
                        </>
                      ) : (
                        "Đang tải phí nộp hồ sơ…"
                      )}
                    </div>
                  ) : null}
                  <Button
                    className="mt-5 w-full sm:w-auto"
                    disabled={
                      !isComplete ||
                      claimsUnsaved ||
                      supplementsOpen ||
                      submit.isPending ||
                      submissionComplete ||
                      (dossier.status === "DRAFT" &&
                        (submissionFee.isPending ||
                          submissionFee.isError ||
                          submissionFee.data?.feeAvailable === false ||
                          (submissionFee.data?.feeRequired === true &&
                            acceptedFeePolicyVersion !==
                              submissionFee.data.policyVersionNo)))
                    }
                    onClick={() =>
                      submit.mutate(dossier.status === "NEEDS_SUPPLEMENT")
                    }
                  >
                    <Send aria-hidden="true" className="size-4" />
                    {submit.isPending
                      ? "Đang tạo phiên bản…"
                      : dossier.status === "NEEDS_SUPPLEMENT"
                        ? "Nộp lại hồ sơ"
                        : "Nộp hồ sơ"}
                  </Button>
                </div>
              ) : null}
              {submit.error ? (
                <p
                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800"
                  role="alert"
                >
                  Chưa thể nộp hồ sơ. Hãy kiểm tra lại checklist và trạng thái
                  tệp.
                </p>
              ) : null}
            </section>
          ) : null}
        </div>
      </div>

      {dossier.currentVersionNo > 0 ? (
        <details className="border-t border-[var(--theme-border)] py-4">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">
            Lịch sử các lần nộp và bổ sung
          </summary>
          <div className="grid min-w-0 gap-5 lg:grid-cols-2">
            <div className="min-w-0">
              <h3 className="font-bold">Phiên bản</h3>
              <div className="mt-3 space-y-2">
                {versions.data?.length ? (
                  versions.data.map((version) => (
                    <div
                      className="min-w-0 overflow-hidden rounded-lg bg-[var(--theme-elevated)] p-3"
                      key={version.id}
                    >
                      <p className="text-sm font-bold">
                        Phiên bản {version.versionNo}
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">
                        {version.submittedAt ? (
                          <>
                            Đã gửi{" "}
                            {new Date(version.submittedAt).toLocaleString(
                              "vi-VN",
                            )}
                          </>
                        ) : (
                          "Chờ hoàn tất thanh toán"
                        )}
                      </p>
                      <details className="mt-3">
                        <summary className="min-h-11 cursor-pointer py-2 text-sm">
                          Xem tài liệu thuộc phiên bản
                        </summary>
                        <DossierVersionDocuments
                          snapshot={version.snapshotJson}
                        />
                      </details>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-neutral-500">
                    Chưa có phiên bản đã nộp.
                  </p>
                )}
              </div>
            </div>
            <div className="min-w-0">
              <h3 className="font-bold">Dòng thời gian</h3>
              <div className="mt-3 space-y-2">
                {timeline.data?.length ? (
                  timeline.data.map((item) => (
                    <div
                      className="flex gap-3 rounded-lg bg-[var(--theme-elevated)] p-3"
                      key={item.id}
                    >
                      <span className="mt-1 size-2 rounded-full bg-primary-600" />
                      <div>
                        <p className="text-sm font-bold">
                          {dossierStatusLabel(item.toStatus)}
                        </p>
                        <p className="mt-1 text-xs text-neutral-500">
                          {new Date(item.createdAt).toLocaleString("vi-VN")}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-neutral-500">
                    Chưa có thay đổi trạng thái.
                  </p>
                )}
              </div>
            </div>
          </div>
        </details>
      ) : null}

      {user?.id === dossier.ownerUserId && user.roles.includes("USER") ? (
        <DossierPromotionOptions
          dossierId={dossier.id}
          status={dossier.status}
        />
      ) : null}
      {dossier.status !== "DRAFT" && (
        <div id="dossier-publication-progress" tabIndex={-1}>
          <DossierWorkflowTimeline
            {...dossier}
            history={timeline.data ?? []}
            status={dossier.status}
            submissionFeeRequired={dossier.submissionFeeRequired}
            submissionFeePaidAt={dossier.submissionFeePaidAt}
            submissionFeeWaivedAt={dossier.submissionFeeWaivedAt}
            isTest={dossier.isTest}
          />
        </div>
      )}
    </div>
  );
}
