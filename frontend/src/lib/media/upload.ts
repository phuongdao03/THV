import { z } from "zod";

import { ApiError, mediaApi } from "@/lib/api/client";
import type {
  MediaAsset,
  MediaPurpose,
  MediaUploadAuthorization,
  MediaUploadCompletion,
} from "@/lib/api/types";

type UploadStage = "uploading" | "verifying" | "inspecting";

interface UploadCallbacks {
  dossierId?: string;
  inspectionPollIntervalMs?: number;
  onProgress?: (progress: number) => void;
  onStage?: (stage: UploadStage) => void;
  onTransferred?: (completion: MediaUploadCompletion) => void;
  uploadSessionId?: string;
  resumeCompletion?: MediaUploadCompletion;
  signal?: AbortSignal;
}

/**
 * Server-owned dossier document rules passed to the browser for early feedback.
 * The upload signature and the dossier API remain authoritative.
 */
export interface MediaFileConstraints {
  allowedMimeTypes?: readonly string[];
  maxBytes?: number;
}

const DEFAULT_INSPECTION_POLL_INTERVAL_MS = 1_500;
const MAX_SINGLE_UPLOAD_BYTES = 100 * 1024 * 1024;
const UPLOAD_CHUNK_BYTES = 20 * 1024 * 1024;
// Large private files are downloaded, scanned, encrypted and uploaded in parts.
// Keep polling for up to twenty minutes instead of reporting a false failure
// while a large video is downloaded, scanned and encrypted.
const MAX_INSPECTION_POLLS = 800;
const COMMUNITY_IMAGE_MAX_BYTES_HARD_LIMIT = 20_971_520;
const COMMUNITY_IMAGE_MAX_COUNT_HARD_LIMIT = 10;

function publicLimit(
  value: string | undefined,
  fallback: number,
  max: number,
  min = 1,
): number {
  const configured = Number(value);
  return Number.isSafeInteger(configured) &&
    configured >= min &&
    configured <= max
    ? configured
    : fallback;
}

export const communityPostImageLimits = {
  maxBytes: publicLimit(
    process.env.NEXT_PUBLIC_COMMUNITY_POST_IMAGE_MAX_BYTES,
    5_242_880,
    COMMUNITY_IMAGE_MAX_BYTES_HARD_LIMIT,
    1_048_576,
  ),
  maxCount: publicLimit(
    process.env.NEXT_PUBLIC_COMMUNITY_POST_IMAGE_MAX_COUNT,
    5,
    COMMUNITY_IMAGE_MAX_COUNT_HARD_LIMIT,
  ),
};

const wait = (milliseconds: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));

async function waitForInspection(
  mediaId: string,
  intervalMs: number,
  signal?: AbortSignal,
): Promise<MediaAsset> {
  for (let attempt = 0; attempt < MAX_INSPECTION_POLLS; attempt += 1) {
    if (signal?.aborted) {
      throw new Error(
        "Đã dừng chờ kiểm tra tệp. Bạn có thể thử lại để tiếp tục từ bước xác nhận.",
      );
    }
    const asset = await mediaApi.getAsset(mediaId);
    if (asset.status === "ACTIVE") {
      return asset;
    }
    if (asset.status === "REJECTED") {
      throw new MediaInspectionRejectedError();
    }
    if (asset.status !== "PENDING" && asset.status !== "QUARANTINED") {
      throw new Error("Tệp không còn ở trạng thái có thể xử lý.");
    }
    await wait(intervalMs);
  }
  throw new Error(
    "Việc kiểm tra tệp đang mất nhiều thời gian hơn dự kiến. Vui lòng thử lại sau.",
  );
}

interface MediaPolicy {
  accept: string;
  maxBytes: number;
  maxMegabytes: number;
  formats: Readonly<Record<string, readonly string[]>>;
}

export const mediaPolicies: Record<MediaPurpose, MediaPolicy> = {
  COMMUNITY_POST: {
    accept: "image/jpeg,image/png,image/webp",
    maxBytes: communityPostImageLimits.maxBytes,
    maxMegabytes: communityPostImageLimits.maxBytes / 1_048_576,
    formats: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
  },
  PUBLIC_COVER: {
    accept: "image/jpeg,image/png,image/webp",
    maxBytes: 5_242_880,
    maxMegabytes: 5,
    formats: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
  },
  COMMUNITY_COVER: {
    accept: "image/jpeg,image/png,image/webp",
    maxBytes: 5_242_880,
    maxMegabytes: 5,
    formats: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
  },
  CERTIFICATE_ARCHIVE_SCAN: {
    accept: "image/jpeg,image/png,image/webp",
    maxBytes: 5_242_880,
    maxMegabytes: 5,
    formats: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
  },
  AVATAR: {
    accept: "image/jpeg,image/png,image/webp",
    maxBytes: 5_242_880,
    maxMegabytes: 5,
    formats: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
  },
  DOSSIER_EVIDENCE: {
    accept:
      "image/jpeg,image/png,image/webp,application/pdf,audio/mpeg,audio/mp4,audio/ogg,audio/wav,audio/x-wav,video/mp4,video/quicktime,video/webm,application/msword,application/vnd.ms-excel,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain,application/zip",
    maxBytes: 314_572_800,
    maxMegabytes: 300,
    formats: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.ms-excel": [".xls"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
        ".xlsx",
      ],
      "application/vnd.ms-powerpoint": [".ppt"],
      "application/vnd.openxmlformats-officedocument.presentationml.presentation":
        [".pptx"],
      "text/plain": [".txt"],
      "application/zip": [".zip"],
      "audio/mpeg": [".mp3"],
      "audio/mp4": [".m4a", ".mp4"],
      "audio/ogg": [".ogg"],
      "audio/wav": [".wav"],
      "audio/x-wav": [".wav"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "video/mp4": [".mp4"],
      "video/quicktime": [".mov"],
      "video/webm": [".webm"],
    },
  },
  HISTORICAL_NOMINATION: {
    accept:
      "image/jpeg,image/png,image/webp,application/pdf,audio/mpeg,audio/mp4,audio/ogg,audio/wav,audio/x-wav,video/mp4,video/webm,application/msword,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/zip",
    maxBytes: 314_572_800,
    maxMegabytes: 300,
    formats: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.ms-excel": [".xls"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
        ".xlsx",
      ],
      "application/zip": [".zip"],
      "audio/mpeg": [".mp3"],
      "audio/mp4": [".m4a", ".mp4"],
      "audio/ogg": [".ogg"],
      "audio/wav": [".wav"],
      "audio/x-wav": [".wav"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "video/mp4": [".mp4"],
      "video/webm": [".webm"],
    },
  },
};

const cloudinaryResponseSchema = z.object({
  public_id: z.string().min(1),
  signature: z.string().regex(/^[a-fA-F0-9]{40}$/),
  version: z.number().int().nonnegative(),
});

export class MediaInspectionRejectedError extends Error {
  constructor() {
    super("Tệp không vượt qua bước xác minh an toàn. Vui lòng chọn tệp khác.");
  }
}

export class MediaUploadValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MediaUploadValidationError";
  }
}

export function validateMediaFile(
  file: File,
  purpose: MediaPurpose,
  constraints?: MediaFileConstraints,
): void {
  const policy = mediaPolicies[purpose];
  const extensions = policy.formats[file.type];
  if (!extensions) {
    throw new MediaUploadValidationError(
      "Định dạng tệp không được hỗ trợ cho mục đích này.",
    );
  }
  if (file.size <= 0) {
    throw new MediaUploadValidationError("Tệp không được để trống.");
  }
  if (
    constraints?.allowedMimeTypes?.length &&
    !constraints.allowedMimeTypes.includes(file.type)
  ) {
    throw new MediaUploadValidationError(
      "Định dạng tệp không phù hợp với loại tài liệu đã chọn.",
    );
  }
  const maxBytes = constraints?.maxBytes ?? policy.maxBytes;
  if (file.size > maxBytes) {
    throw new MediaUploadValidationError(
      `Tệp vượt quá giới hạn ${formatMegabytes(maxBytes)} MB.`,
    );
  }
  const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  if (!extensions.includes(extension)) {
    throw new MediaUploadValidationError(
      "Phần mở rộng của tệp không khớp với định dạng đã chọn.",
    );
  }
}

function formatMegabytes(bytes: number): string {
  return (bytes / 1_048_576).toLocaleString("vi-VN", {
    maximumFractionDigits: 1,
  });
}

function rejectedUploadMessage(status: number, response: unknown): string {
  const upstreamMessage = z
    .object({ error: z.object({ message: z.string() }) })
    .safeParse(response);
  const reason = upstreamMessage.success
    ? upstreamMessage.data.error.message.toLocaleLowerCase("en")
    : "";
  if (
    status === 413 ||
    reason.includes("file size") ||
    reason.includes("too large") ||
    reason.includes("maximum")
  ) {
    return "Tệp bị từ chối vì kích thước vượt giới hạn của hệ thống lưu trữ. Hãy nén tệp hoặc chọn tệp nhỏ hơn.";
  }
  if (status === 408 || status === 504) {
    return "Tải tệp mất quá nhiều thời gian. Vui lòng kiểm tra kết nối và thử lại.";
  }
  if (status === 429) {
    return "Hệ thống đang nhận nhiều lượt tải tệp. Vui lòng đợi một lát rồi thử lại.";
  }
  return "Dịch vụ lưu trữ chưa thể nhận tệp này. Vui lòng thử lại hoặc chọn tệp khác.";
}

function sendUploadRequest(
  payload: Blob,
  filename: string,
  authorization: MediaUploadAuthorization,
  onProgress?: (progress: number) => void,
  headers: Readonly<Record<string, string>> = {},
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const form = new FormData();
    if (payload instanceof File) {
      form.append("file", payload);
    } else {
      form.append("file", payload, filename);
    }
    form.append("api_key", authorization.apiKey);
    form.append("signature", authorization.signature);
    for (const [name, value] of Object.entries(authorization.parameters)) {
      form.append(name, value);
    }

    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress?.(
          Math.min(100, Math.round((event.loaded / event.total) * 100)),
        );
      }
    });
    xhr.addEventListener("error", () => {
      reject(new Error("Không thể kết nối đến dịch vụ tải tệp."));
    });
    xhr.addEventListener("abort", () => {
      reject(new Error("Quá trình tải tệp đã bị hủy."));
    });
    xhr.addEventListener("timeout", () => {
      reject(new Error("Quá trình tải tệp đã hết thời gian chờ."));
    });
    xhr.addEventListener("load", () => {
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new Error(rejectedUploadMessage(xhr.status, xhr.response)));
        return;
      }
      resolve(xhr.response);
    });
    xhr.responseType = "json";
    xhr.timeout = 600_000;
    xhr.open("POST", authorization.uploadUrl, true);
    for (const [name, value] of Object.entries(headers)) {
      xhr.setRequestHeader(name, value);
    }
    xhr.send(form);
  });
}

export function createMediaUploadSessionId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = Array.from(bytes, (value) =>
    value.toString(16).padStart(2, "0"),
  ).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

async function sendChunkedUpload(
  file: File,
  authorization: MediaUploadAuthorization,
  uploadId: string,
  onProgress?: (progress: number) => void,
): Promise<unknown> {
  const cloudinaryUploadId = uploadId.replaceAll("-", "");
  let response: unknown;
  for (let start = 0; start < file.size; start += UPLOAD_CHUNK_BYTES) {
    const endExclusive = Math.min(start + UPLOAD_CHUNK_BYTES, file.size);
    const chunk = file.slice(start, endExclusive, file.type);
    response = await sendUploadRequest(
      chunk,
      file.name,
      authorization,
      (chunkProgress) => {
        const uploadedBytes =
          start + ((endExclusive - start) * chunkProgress) / 100;
        onProgress?.(
          Math.min(100, Math.round((uploadedBytes / file.size) * 100)),
        );
      },
      {
        "Content-Range": `bytes ${start}-${endExclusive - 1}/${file.size}`,
        "X-Unique-Upload-Id": cloudinaryUploadId,
      },
    );
    onProgress?.(Math.round((endExclusive / file.size) * 100));
  }
  return response;
}

async function uploadToCloudinary(
  file: File,
  authorization: MediaUploadAuthorization,
  uploadSessionId: string,
  onProgress?: (progress: number) => void,
): Promise<z.infer<typeof cloudinaryResponseSchema>> {
  const response =
    file.size > MAX_SINGLE_UPLOAD_BYTES
      ? await sendChunkedUpload(
          file,
          authorization,
          uploadSessionId,
          onProgress,
        )
      : await sendUploadRequest(file, file.name, authorization, onProgress);

  const result = cloudinaryResponseSchema.safeParse(response);
  if (!result.success) {
    throw new Error("Phản hồi từ dịch vụ lưu trữ không hợp lệ.");
  }
  return result.data;
}

export async function uploadMedia(
  file: File,
  purpose: MediaPurpose,
  callbacks: UploadCallbacks = {},
  constraints?: MediaFileConstraints,
): Promise<MediaAsset> {
  validateMediaFile(file, purpose, constraints);
  let completion = callbacks.resumeCompletion;
  if (!completion) {
    const uploadSessionId =
      callbacks.uploadSessionId ?? createMediaUploadSessionId();
    const authorization = await mediaApi.createUploadSignature({
      confidentiality: "PRIVATE",
      ...(callbacks.dossierId ? { dossierId: callbacks.dossierId } : {}),
      sessionId: uploadSessionId,
      purpose,
      filename: file.name,
      mimeType: file.type,
      size: file.size,
    });
    if (authorization.existingAsset) {
      const existing = authorization.existingAsset;
      if (existing.status === "ACTIVE") return existing;
      if (existing.status === "REJECTED") {
        throw new MediaInspectionRejectedError();
      }
      if (existing.status === "QUARANTINED") {
        callbacks.onStage?.("verifying");
        callbacks.onStage?.("inspecting");
        return waitForInspection(
          existing.id,
          callbacks.inspectionPollIntervalMs ??
            DEFAULT_INSPECTION_POLL_INTERVAL_MS,
          callbacks.signal,
        );
      }
    }
    callbacks.onStage?.("uploading");
    const result = await uploadToCloudinary(
      file,
      authorization,
      uploadSessionId,
      callbacks.onProgress,
    );
    if (result.public_id !== authorization.publicId) {
      throw new Error("Tệp tải lên không khớp với phiên bảo mật hiện tại.");
    }
    completion = {
      mediaId: authorization.mediaId,
      publicId: result.public_id,
      version: result.version,
      signature: result.signature,
    };
    callbacks.onTransferred?.(completion);
  }
  callbacks.onStage?.("verifying");
  if (callbacks.resumeCompletion) {
    const existing = await mediaApi.getAsset(completion.mediaId);
    if (existing.status === "ACTIVE") return existing;
    if (existing.status === "REJECTED") {
      throw new MediaInspectionRejectedError();
    }
    if (existing.status === "QUARANTINED") {
      callbacks.onStage?.("inspecting");
      return waitForInspection(
        existing.id,
        callbacks.inspectionPollIntervalMs ??
          DEFAULT_INSPECTION_POLL_INTERVAL_MS,
        callbacks.signal,
      );
    }
  }
  let asset: MediaAsset;
  try {
    asset = await mediaApi.completeUpload(completion);
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 503) throw error;
    await wait(1500);
    callbacks.signal?.throwIfAborted();
    // Retry confirmation only; the file is already stored by the provider.
    asset = await mediaApi.completeUpload(completion);
  }
  if (asset.status === "ACTIVE") {
    return asset;
  }
  if (asset.status === "REJECTED") throw new MediaInspectionRejectedError();
  if (asset.status !== "QUARANTINED") {
    throw new Error("Tệp chưa hoàn tất xác minh. Vui lòng thử lại.");
  }
  callbacks.onStage?.("inspecting");
  return waitForInspection(
    asset.id,
    callbacks.inspectionPollIntervalMs ?? DEFAULT_INSPECTION_POLL_INTERVAL_MS,
    callbacks.signal,
  );
}
