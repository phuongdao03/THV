"use client";

import {
  CircleAlert,
  FileCheck2,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  LoaderCircle,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import {
  type ChangeEvent,
  type DragEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { FileUploaderActions } from "@/components/media/file-uploader-actions";
import {
  type UploadQueueItem,
  type UploadStatus,
  useMediaUploader,
} from "@/components/media/use-media-uploader";
import type { MediaAsset, MediaPurpose } from "@/lib/api/types";
import { type MediaFileConstraints, mediaPolicies } from "@/lib/media/upload";
import { cn } from "@/lib/utils";

interface FileUploaderProps {
  cleanupCompletedOnRemove?: boolean;
  chooseButtonLabel?: string;
  compact?: boolean;
  constraints?: MediaFileConstraints;
  description?: string;
  documentTypeLabel?: string;
  disabled?: boolean;
  dossierId?: string;
  existingFiles?: readonly {
    filename: string | null | undefined;
    bytes: number;
    mimeType: string;
  }[];
  idleMessage?: string;
  label: string;
  maxFiles?: number;
  multiple?: boolean;
  onComplete: (asset: MediaAsset, index: number) => void | Promise<void>;
  onQueueChange?: (hasQueuedFiles: boolean) => void;
  purpose: MediaPurpose;
  children?: ReactNode;
}

const statusText: Record<UploadQueueItem["status"], string> = {
  rejected: "Tệp bị từ chối",
  failed: "Tải tệp chưa thành công",
  inspecting: "Đang kiểm tra an toàn…",
  selected: "Sẵn sàng tải lên",
  signing: "Đang chuẩn bị tải tệp…",
  uploading: "Đang tải tệp",
  verifying: "Đang xác nhận tệp…",
};

function formatBytes(bytes: number): string {
  if (bytes < 1_048_576) {
    return `${Math.max(1, Math.round(bytes / 1_024))} KB`;
  }
  return `${(bytes / 1_048_576).toLocaleString("vi-VN", {
    maximumFractionDigits: 1,
  })} MB`;
}

function supportedFormatLabel(
  mimeTypes: readonly string[],
  policy: (typeof mediaPolicies)[MediaPurpose],
): string {
  const extensions = mimeTypes.flatMap(
    (mimeType) => policy.formats[mimeType] ?? [],
  );
  return [
    ...new Set(extensions.map((extension) => extension.slice(1).toUpperCase())),
  ].join(", ");
}

function FileTypeIcon({ mimeType }: { mimeType: string }) {
  if (mimeType.startsWith("image/")) {
    return <FileImage aria-hidden="true" className="size-4" />;
  }
  if (mimeType.startsWith("video/") || mimeType.startsWith("audio/")) {
    return <FileVideo aria-hidden="true" className="size-4" />;
  }
  if (
    mimeType.includes("spreadsheet") ||
    mimeType === "application/vnd.ms-excel"
  ) {
    return <FileSpreadsheet aria-hidden="true" className="size-4" />;
  }
  return <FileText aria-hidden="true" className="size-4" />;
}

function fileTypeLabel(mimeType: string): string {
  const labels: Record<string, string> = {
    "application/pdf": "PDF",
    "application/msword": "DOC",
    "application/vnd.ms-excel": "XLS",
    "application/vnd.ms-powerpoint": "PPT",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      "DOCX",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation":
      "PPTX",
    "text/plain": "TXT",
    "video/quicktime": "MOV",
    "video/mp4": "MP4",
    "video/webm": "WEBM",
    "image/jpeg": "JPG",
    "image/png": "PNG",
    "image/webp": "WEBP",
  };
  return labels[mimeType] ?? mimeType.split("/").at(-1)?.toUpperCase() ?? "Tệp";
}

function itemStatus(item: UploadQueueItem): string {
  if (item.status === "uploading") {
    return `${statusText.uploading} · ${item.progress}%`;
  }
  return statusText[item.status];
}

function overallStatus(
  status: UploadStatus,
  count: number,
  completedCount: number,
  idleMessage?: string,
): string {
  if (status === "complete") {
    return completedCount === 1
      ? "Tệp đã tải lên và được kiểm tra an toàn."
      : `Đã tải lên và kiểm tra an toàn ${completedCount} tệp.`;
  }
  if (status === "failed") {
    return "Có tệp chưa tải thành công. Xem hướng dẫn bên cạnh từng tệp.";
  }
  if (status === "idle") return idleMessage ?? "Chưa chọn tệp.";
  if (count > 0 && status === "selected") {
    return `${count} tệp · Sẵn sàng tải lên.`;
  }
  return "Đang tải và kiểm tra tệp…";
}

export function FileUploader({
  cleanupCompletedOnRemove = false,
  chooseButtonLabel = "Thêm tệp",
  compact = false,
  constraints,
  description,
  documentTypeLabel,
  disabled = false,
  dossierId,
  existingFiles,
  idleMessage,
  label,
  maxFiles,
  multiple = false,
  onComplete,
  onQueueChange,
  purpose,
  children,
}: FileUploaderProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const policy = mediaPolicies[purpose];
  const allowedMimeTypes = constraints?.allowedMimeTypes?.length
    ? constraints.allowedMimeTypes
    : Object.keys(policy.formats);
  const maxBytes = constraints?.maxBytes ?? policy.maxBytes;
  const supportedFormats = supportedFormatLabel(allowedMimeTypes, policy);
  const {
    completedCount,
    error,
    isBusy,
    items,
    pendingCount,
    removeFile,
    selectFile,
    selectFiles,
    startUpload,
    stopWaiting,
    status,
  } = useMediaUploader({
    cleanupCompletedOnRemove,
    constraints,
    disabled,
    dossierId,
    existingFiles,
    maxFiles,
    onComplete,
    purpose,
  });
  const [clock, setClock] = useState(0);

  useEffect(() => {
    onQueueChange?.(items.length > 0);
  }, [items.length, onQueueChange]);

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    if (multiple) selectFiles(selected);
    else selectFile(selected[0]);
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const dropped = Array.from(event.dataTransfer.files);
    if (multiple) selectFiles(dropped);
    else selectFile(dropped[0]);
  };

  const canChoose = multiple
    ? maxFiles === undefined || items.length < maxFiles
    : items.length === 0;
  const activeItem = items.find((item) =>
    ["signing", "uploading", "verifying", "inspecting"].includes(item.status),
  );
  useEffect(() => {
    if (activeItem?.status !== "inspecting") return;
    const timer = window.setInterval(() => setClock(Date.now()), 1_000);
    return () => window.clearInterval(timer);
  }, [activeItem?.id, activeItem?.status]);
  const inspectionSeconds = activeItem?.inspectionStartedAt
    ? Math.max(0, Math.floor((clock - activeItem.inspectionStartedAt) / 1_000))
    : 0;
  const openPicker = () => inputRef.current?.click();
  const descriptionId = `${inputId}-description`;
  const documentCount = (existingFiles?.length ?? 0) + items.length;
  const hasDocumentRows = children !== undefined || items.length > 0;

  return (
    <section
      aria-labelledby={`${inputId}-label`}
      className={cn(
        "media-uploader",
        !compact &&
          "bg-[var(--theme-surface)] sm:border-y sm:border-[var(--theme-border)]",
      )}
    >
      <div
        className={cn(
          "flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-3",
          compact
            ? "sm:py-2"
            : "sm:border-b sm:border-[var(--theme-border)] sm:py-4",
        )}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="hidden size-8 shrink-0 place-items-center rounded-lg bg-success/10 text-success sm:grid">
              <ShieldCheck aria-hidden="true" className="size-4" />
            </span>
            <h3
              className="text-base font-bold text-[var(--theme-text)]"
              id={`${inputId}-label`}
            >
              {label}
            </h3>
          </div>
          <p
            className="mt-2 text-sm leading-6 text-[var(--theme-muted)]"
            id={descriptionId}
          >
            {description ??
              `Mỗi tệp tối đa ${formatBytes(maxBytes)}. Tệp được kiểm tra an toàn trước khi thêm vào hồ sơ.`}
          </p>
        </div>
        {maxFiles !== undefined ? (
          <span className="w-fit shrink-0 text-xs font-bold text-[var(--theme-muted)] sm:rounded-full sm:bg-[var(--theme-elevated)] sm:px-3 sm:py-1">
            Còn {Math.max(0, maxFiles - items.length)} tệp
          </span>
        ) : null}
      </div>

      <div className={cn("space-y-4 py-2", compact ? "sm:py-2" : "sm:py-4")}>
        <input
          accept={allowedMimeTypes.join(",") || policy.accept}
          aria-describedby={descriptionId}
          aria-label={`Chọn ${label.toLocaleLowerCase("vi")}`}
          className="sr-only"
          disabled={disabled || isBusy || !canChoose}
          id={inputId}
          multiple={multiple}
          onChange={handleInput}
          ref={inputRef}
          tabIndex={-1}
          type="file"
        />

        <div
          aria-label={`Vùng tải ${label.toLocaleLowerCase("vi")}`}
          className={cn(
            "media-uploader__dropzone rounded-xl p-0 sm:border sm:border-dashed sm:p-5",
            isDragging
              ? "border-primary-600 bg-primary-50"
              : "sm:border-[var(--theme-border)] sm:bg-[var(--theme-elevated)]",
            disabled && "opacity-60",
          )}
          onDragEnter={(event) => {
            event.preventDefault();
            if (canChoose && !isBusy && !disabled) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
          role="group"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <span className="hidden size-11 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-700 ring-1 ring-primary-100 sm:grid">
              <Upload aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-[var(--theme-text)]">
                Chọn tệp hoặc kéo thả vào đây
              </p>
              <p className="mt-1 text-xs leading-5 text-[var(--theme-muted)]">
                Định dạng và dung lượng hỗ trợ
              </p>
              <details className="mt-1 text-xs text-[var(--theme-muted)] sm:mt-2">
                <summary className="w-fit cursor-pointer underline underline-offset-2">
                  Xem danh sách
                </summary>
                <p className="mt-1 leading-5">
                  {supportedFormats} · tối đa {formatBytes(maxBytes)} mỗi tệp
                </p>
              </details>
            </div>
            <FileUploaderActions
              canChoose={canChoose}
              chooseButtonLabel={chooseButtonLabel}
              disabled={disabled}
              isBusy={isBusy}
              onChoose={openPicker}
              onUpload={() => void startUpload()}
              pendingCount={pendingCount}
            />
          </div>
        </div>

        {hasDocumentRows ? (
          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="text-sm font-bold text-[var(--theme-text)]">
                Tài liệu trong hồ sơ ({documentCount})
              </p>
              {items.length ? (
                <p className="text-xs text-[var(--theme-muted)]">
                  Tệp mới và tệp đã lưu cùng trong danh sách
                </p>
              ) : null}
            </div>
            <ul className="divide-y divide-[var(--theme-border)] border-y border-[var(--theme-border)]">
              {children}
              {items.map((item) => {
                const hasError =
                  item.status === "failed" || item.status === "rejected";
                const isItemBusy = [
                  "signing",
                  "uploading",
                  "verifying",
                  "inspecting",
                ].includes(item.status);
                return (
                  <li className="media-uploader__item py-3" key={item.id}>
                    <div className="flex items-start gap-3">
                      <span
                        className={cn(
                          "mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg",
                          hasError
                            ? "bg-error/10 text-error"
                            : "bg-[var(--theme-elevated)] text-[var(--theme-muted)]",
                        )}
                      >
                        {hasError ? (
                          <CircleAlert aria-hidden="true" className="size-4" />
                        ) : isItemBusy ? (
                          <LoaderCircle
                            aria-hidden="true"
                            className="size-4 animate-spin text-primary-700"
                          />
                        ) : (
                          <FileTypeIcon mimeType={item.file.type} />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="[overflow-wrap:anywhere] text-sm font-bold text-[var(--theme-text)]">
                          {item.file.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--theme-muted)]">
                          {fileTypeLabel(item.file.type)} ·{" "}
                          {formatBytes(item.file.size)}
                          {documentTypeLabel
                            ? ` · ${documentTypeLabel}`
                            : ""} · {itemStatus(item)}
                        </p>
                        {item.status === "uploading" ? (
                          <progress
                            aria-label={`Tiến độ tải ${item.file.name}`}
                            className="media-uploader__progress mt-2 h-1.5 w-full accent-primary-600"
                            max={100}
                            value={item.progress}
                          />
                        ) : null}
                        {item.error ? (
                          <p
                            className="mt-2 text-xs font-semibold leading-5 text-error"
                            role="alert"
                          >
                            {item.error}
                          </p>
                        ) : null}
                      </div>
                      {!isBusy && !isItemBusy ? (
                        <div className="flex shrink-0 items-center gap-1">
                          {item.status === "failed" ? (
                            <button
                              aria-label={`Thử lại ${item.file.name}`}
                              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-primary-800 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 dark:text-primary-300 dark:hover:bg-primary-900/40"
                              onClick={() => void startUpload([item.id])}
                              type="button"
                            >
                              <RotateCcw
                                aria-hidden="true"
                                className="size-4"
                              />
                              Thử lại
                            </button>
                          ) : null}
                          <button
                            aria-label={`Xóa ${item.file.name}`}
                            className="grid size-10 shrink-0 place-items-center rounded-lg text-[var(--theme-muted)] transition-colors hover:bg-error/10 hover:text-error focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
                            onClick={() => void removeFile(item.id)}
                            type="button"
                          >
                            <Trash2 aria-hidden="true" className="size-4" />
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        <p
          aria-live="polite"
          className={cn(
            "flex items-center gap-2 text-sm font-medium",
            status === "complete"
              ? "text-success"
              : "text-[var(--theme-muted)]",
          )}
          role="status"
        >
          {status === "complete" ? (
            <FileCheck2 aria-hidden="true" className="size-4 shrink-0" />
          ) : null}
          {activeItem
            ? itemStatus(activeItem)
            : overallStatus(status, items.length, completedCount, idleMessage)}
        </p>

        {activeItem?.status === "inspecting" ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary-200 bg-primary-50 p-4 text-sm text-primary-950">
            <div>
              <p className="font-bold">
                Tệp đã gửi xong, đang kiểm tra an toàn
              </p>
              <p className="mt-1 leading-6">
                Video lớn có thể mất vài phút. Giữ trang này mở đến khi tệp xuất
                hiện trong danh sách đã thêm.
              </p>
              <p className="mt-1 text-xs font-medium">
                Đã chờ {Math.floor(inspectionSeconds / 60)} phút{" "}
                {inspectionSeconds % 60} giây
              </p>
            </div>
            <button
              className="min-h-10 rounded-lg border border-primary-300 px-3 font-semibold hover:bg-primary-100"
              onClick={stopWaiting}
              type="button"
            >
              Dừng chờ
            </button>
          </div>
        ) : null}

        {error ? (
          <p
            className="media-uploader__error flex items-start gap-2 rounded-xl border border-error/30 bg-error/5 p-3 text-sm font-medium text-error"
            role="alert"
          >
            <CircleAlert
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            {error}
          </p>
        ) : null}
      </div>
    </section>
  );
}
