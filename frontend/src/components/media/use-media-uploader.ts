"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ApiError, mediaApi } from "@/lib/api/client";
import type {
  MediaAsset,
  MediaPurpose,
  MediaUploadCompletion,
} from "@/lib/api/types";
import {
  MediaInspectionRejectedError,
  type MediaFileConstraints,
  createMediaUploadSessionId,
  uploadMedia,
  validateMediaFile,
} from "@/lib/media/upload";

export type UploadStatus =
  | "idle"
  | "selected"
  | "signing"
  | "uploading"
  | "verifying"
  | "inspecting"
  | "complete"
  | "rejected"
  | "failed";

export interface UploadQueueItem {
  completion: MediaUploadCompletion | null;
  error: string | null;
  file: File;
  id: string;
  inspectionStartedAt: number | null;
  progress: number;
  status: Exclude<UploadStatus, "idle" | "complete">;
  uploadSessionId: string;
}

interface UseMediaUploaderOptions {
  cleanupCompletedOnRemove: boolean;
  constraints?: MediaFileConstraints;
  disabled: boolean;
  dossierId?: string;
  existingFiles?: readonly {
    filename: string | null | undefined;
    bytes: number;
    mimeType: string;
  }[];
  maxFiles?: number;
  onComplete: (asset: MediaAsset, index: number) => void | Promise<void>;
  purpose: MediaPurpose;
}

const BUSY_STATUSES: readonly UploadQueueItem["status"][] = [
  "signing",
  "uploading",
  "verifying",
  "inspecting",
];

function attachmentKey(filename: string, bytes: number, mimeType: string) {
  return [
    filename.toLocaleLowerCase("en"),
    bytes,
    mimeType.toLocaleLowerCase("en"),
  ].join("\u0000");
}

function fileKey(file: File): string {
  return `${attachmentKey(file.name, file.size, file.type)}\u0000${file.lastModified}`;
}

function uploadErrorMessage(error: unknown, canResume: boolean): string {
  if (error instanceof ApiError) {
    if (error.code === "UNAUTHENTICATED" || error.status === 401) {
      return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.";
    }
    if (
      error.code === "MEDIA_UPLOAD_METADATA_MISMATCH" ||
      error.code === "MEDIA_SIGNATURE_INVALID"
    ) {
      return "Không thể tiếp tục tải tệp này. Vui lòng thử tải lại.";
    }
    if (error.code === "MEDIA_FORBIDDEN") {
      return "Bạn không có quyền thêm tệp vào hồ sơ này.";
    }
    if (error.code === "MEDIA_VALIDATION_ERROR") {
      const message = error.message.toLocaleLowerCase("en");
      if (message.includes("size")) {
        return "Tệp vượt quá dung lượng cho phép.";
      }
      if (message.includes("mime") || message.includes("extension")) {
        return "Định dạng tệp này chưa được hỗ trợ. Vui lòng chọn tệp thuộc danh sách cho phép.";
      }
      return "Tệp chưa đáp ứng yêu cầu tải lên. Vui lòng kiểm tra định dạng và dung lượng.";
    }
    if (error.code === "MEDIA_PROVIDER_UNAVAILABLE") {
      return canResume
        ? "Dịch vụ lưu trữ tạm gián đoạn. Tệp đã được gửi; bấm Thử lại để tiếp tục, không cần tải lại."
        : "Dịch vụ lưu trữ tạm gián đoạn. Vui lòng thử lại sau ít phút.";
    }
    if (canResume) {
      return "Tệp đã tải lên nhưng chưa thể hoàn tất lưu vào hồ sơ. Bấm Thử lại để tiếp tục, không cần tải lại.";
    }
    return "Không thể hoàn tất tải lên. Vui lòng kiểm tra kết nối và thử lại.";
  }
  if (!(error instanceof Error)) {
    return "Không thể hoàn tất tải lên. Vui lòng kiểm tra kết nối và thử lại.";
  }
  if (error.message === "Không thể kết nối đến dịch vụ tải tệp.") {
    return "Không thể hoàn tất tải lên. Vui lòng kiểm tra kết nối và thử lại.";
  }
  if (
    error.message === "Tệp tải lên không khớp với phiên bảo mật hiện tại." ||
    error.message === "Phản hồi từ dịch vụ lưu trữ không hợp lệ."
  ) {
    return "Không thể tiếp tục tải tệp này. Vui lòng thử tải lại.";
  }
  if (
    error.message === "Mạng không ổn định." ||
    error.message === "Kết nối bị gián đoạn."
  ) {
    return error.message;
  }
  if (error.message.startsWith("Đã dừng chờ kiểm tra tệp")) {
    return "Đã dừng chờ kiểm tra tệp. Bấm Thử lại để tiếp tục.";
  }
  if (
    error.message.toLocaleLowerCase("en").includes("provider is unavailable")
  ) {
    return canResume
      ? "Dịch vụ lưu trữ tạm gián đoạn. Tệp đã được gửi; bấm Thử lại để tiếp tục, không cần tải lại."
      : "Dịch vụ lưu trữ tạm gián đoạn. Vui lòng thử lại sau ít phút.";
  }
  return "Không thể hoàn tất tải lên. Vui lòng kiểm tra kết nối và thử lại.";
}

export function useMediaUploader({
  cleanupCompletedOnRemove,
  constraints,
  disabled,
  dossierId,
  existingFiles,
  maxFiles,
  onComplete,
  purpose,
}: UseMediaUploaderOptions) {
  const nextId = useRef(0);
  const activeAbortController = useRef<AbortController | null>(null);
  const processingRef = useRef(false);
  const completedFileKeys = useRef(new Map<string, string>());
  const [items, setItems] = useState<UploadQueueItem[]>([]);
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const [completedCount, setCompletedCount] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const attachedFileKeys = useMemo(
    () =>
      new Set(
        existingFiles?.flatMap(({ filename, bytes, mimeType }) =>
          filename == null ? [] : [attachmentKey(filename, bytes, mimeType)],
        ),
      ),
    [existingFiles],
  );

  useEffect(() => {
    // Once the saved list includes a file, it also reflects subsequent removal.
    for (const [key, attachment] of completedFileKeys.current) {
      if (attachedFileKeys.has(attachment))
        completedFileKeys.current.delete(key);
    }
  }, [attachedFileKeys, completedCount]);

  const updateItem = useCallback(
    (id: string, update: Partial<UploadQueueItem>) => {
      setItems((current) =>
        current.map((item) => (item.id === id ? { ...item, ...update } : item)),
      );
    },
    [],
  );

  const selectFiles = useCallback(
    (nextFiles: readonly File[]) => {
      if (!nextFiles.length || processingRef.current || disabled) return;

      const seenKeys = new Set(items.map((item) => fileKey(item.file)));
      const additions: File[] = [];
      let duplicateCount = 0;
      for (const file of nextFiles) {
        const key = fileKey(file);
        const alreadyAttached = attachedFileKeys.has(
          attachmentKey(file.name, file.size, file.type),
        );
        if (
          seenKeys.has(key) ||
          completedFileKeys.current.has(key) ||
          alreadyAttached
        ) {
          duplicateCount += 1;
          continue;
        }
        seenKeys.add(key);
        additions.push(file);
      }
      if (additions.length === 0) {
        setSelectionError("Tệp này đã có trong danh sách hồ sơ.");
        return;
      }

      const available =
        maxFiles === undefined
          ? Number.POSITIVE_INFINITY
          : maxFiles - items.length;
      if (additions.length > available) {
        setSelectionError(
          available > 0
            ? `Bạn chỉ có thể thêm ${available} tệp nữa.`
            : "Đã đạt số lượng tệp tối đa cho mục này.",
        );
        return;
      }

      try {
        additions.forEach((file) =>
          validateMediaFile(file, purpose, constraints),
        );
      } catch (error) {
        setSelectionError(
          error instanceof Error ? error.message : "Tệp đã chọn không hợp lệ.",
        );
        return;
      }

      const queueItems = additions.map<UploadQueueItem>((file) => ({
        completion: null,
        error: null,
        file,
        id: `upload-${nextId.current++}`,
        inspectionStartedAt: null,
        progress: 0,
        status: "selected",
        uploadSessionId: createMediaUploadSessionId(),
      }));
      setItems((current) => [...current, ...queueItems]);
      setSelectionError(
        duplicateCount > 0 ? "Tệp đã có trong hồ sơ nên được bỏ qua." : null,
      );
      setCompletedCount(0);
    },
    [attachedFileKeys, constraints, disabled, items, maxFiles, purpose],
  );

  const selectFile = useCallback(
    (file: File | undefined) => selectFiles(file ? [file] : []),
    [selectFiles],
  );

  const removeFile = useCallback(
    async (id: string) => {
      if (processingRef.current || disabled) return;
      const item = items.find((candidate) => candidate.id === id);
      if (cleanupCompletedOnRemove && item?.completion) {
        try {
          await mediaApi.deleteAsset(item.completion.mediaId);
        } catch {
          setSelectionError(
            "Chưa xóa được tệp đã tải lên. Hãy thử lại hoặc giữ tệp trong danh sách đã chọn.",
          );
          return;
        }
      }
      setItems((current) => current.filter((item) => item.id !== id));
      setSelectionError(null);
    },
    [cleanupCompletedOnRemove, disabled, items],
  );

  const startUpload = useCallback(
    async (itemIds?: readonly string[]) => {
      if (processingRef.current || disabled) return;
      const pending = items.filter((item) =>
        itemIds
          ? itemIds.includes(item.id) &&
            (item.status === "selected" || item.status === "failed")
          : item.status === "selected",
      );
      if (!pending.length) return;

      processingRef.current = true;
      setIsProcessing(true);
      setSelectionError(null);
      let newlyCompleted = 0;

      for (const queued of pending) {
        let completion = queued.completion;
        const controller = new AbortController();
        activeAbortController.current = controller;
        updateItem(queued.id, {
          error: null,
          inspectionStartedAt: null,
          progress: completion ? 100 : 0,
          status: completion ? "verifying" : "signing",
        });
        try {
          const asset = await uploadMedia(
            queued.file,
            purpose,
            {
              dossierId,
              onProgress: (progress) => updateItem(queued.id, { progress }),
              onStage: (status) =>
                updateItem(queued.id, {
                  status,
                  inspectionStartedAt:
                    status === "inspecting" ? Date.now() : null,
                }),
              onTransferred: (transferred) => {
                completion = transferred;
                updateItem(queued.id, {
                  completion: transferred,
                  progress: 100,
                });
              },
              resumeCompletion: completion ?? undefined,
              uploadSessionId: queued.uploadSessionId,
              signal: controller.signal,
            },
            constraints,
          );
          await onComplete(asset, newlyCompleted);
          newlyCompleted += 1;
          completedFileKeys.current.set(
            fileKey(queued.file),
            attachmentKey(queued.file.name, queued.file.size, queued.file.type),
          );
          setItems((current) =>
            current.filter((item) => item.id !== queued.id),
          );
        } catch (error) {
          const rejected = error instanceof MediaInspectionRejectedError;
          updateItem(queued.id, {
            completion,
            error: rejected
              ? error.message
              : uploadErrorMessage(error, completion !== null),
            status: rejected ? "rejected" : "failed",
          });
        }
        activeAbortController.current = null;
      }

      if (newlyCompleted > 0) {
        setCompletedCount((current) => current + newlyCompleted);
      }
      processingRef.current = false;
      setIsProcessing(false);
    },
    [constraints, disabled, dossierId, items, onComplete, purpose, updateItem],
  );

  const failedCount = items.filter(
    (item) => item.status === "failed" || item.status === "rejected",
  ).length;
  const pendingCount = items.filter(
    (item) => item.status === "selected",
  ).length;
  const activeItem = items.find((item) => BUSY_STATUSES.includes(item.status));
  const stopWaiting = useCallback(
    () => activeAbortController.current?.abort(),
    [],
  );
  const status = useMemo<UploadStatus>(() => {
    if (activeItem) return activeItem.status;
    if (failedCount > 0) return "failed";
    if (items.length > 0) return "selected";
    if (completedCount > 0) return "complete";
    return "idle";
  }, [activeItem, completedCount, failedCount, items.length]);

  return {
    completedCount,
    error: selectionError,
    failedCount,
    file: items[0]?.file ?? null,
    files: items.map((item) => item.file),
    isBusy: isProcessing,
    items,
    pendingCount,
    progress: activeItem?.progress ?? (completedCount > 0 ? 100 : 0),
    removeFile,
    selectFile,
    selectFiles,
    startUpload,
    stopWaiting,
    status,
  };
}
