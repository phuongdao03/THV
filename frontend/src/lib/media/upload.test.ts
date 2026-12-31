import { beforeEach, describe, expect, it, vi } from "vitest";

import { mediaApi } from "@/lib/api/client";
import type {
  MediaAsset,
  MediaUploadAuthorization,
  MediaUploadCompletion,
} from "@/lib/api/types";
import {
  MediaInspectionRejectedError,
  communityPostImageLimits,
  mediaPolicies,
  MediaUploadValidationError,
  uploadMedia,
  validateMediaFile,
} from "@/lib/media/upload";

const authorization: MediaUploadAuthorization = {
  mediaId: "6a0bb388-3c26-4417-aed8-3ca05c212d1f",
  publicId:
    "ip-certificate/local/owner/avatar/6a0bb388-3c26-4417-aed8-3ca05c212d1f",
  uploadUrl: "https://api.cloudinary.test/v1_1/demo/image/upload",
  cloudName: "demo",
  apiKey: "public-api-key",
  signature: "a".repeat(40),
  parameters: {
    allowed_formats: "png",
    overwrite: "false",
    public_id:
      "ip-certificate/local/owner/avatar/6a0bb388-3c26-4417-aed8-3ca05c212d1f",
    timestamp: "1785398400",
    type: "authenticated",
  },
  expiresAt: 1_785_402_000,
};

const activeAsset: MediaAsset = {
  id: authorization.mediaId,
  status: "ACTIVE",
  mimeType: "image/png",
  bytes: 2_048,
  width: 512,
  height: 512,
  durationMs: null,
};
const quarantinedAsset: MediaAsset = {
  ...activeAsset,
  status: "QUARANTINED",
};

class FakeXMLHttpRequest extends EventTarget {
  static instances: FakeXMLHttpRequest[] = [];
  static latest: FakeXMLHttpRequest | undefined;
  static status = 200;
  static response: unknown = {
    public_id: authorization.publicId,
    version: 17,
    signature: "b".repeat(40),
  };

  readonly upload = new EventTarget();
  readonly open = vi.fn();
  readonly setRequestHeader = vi.fn();
  readonly sent = vi.fn();
  response: unknown = FakeXMLHttpRequest.response;
  responseType: XMLHttpRequestResponseType = "";
  status = FakeXMLHttpRequest.status;

  constructor() {
    super();
    FakeXMLHttpRequest.latest = this;
    FakeXMLHttpRequest.instances.push(this);
  }

  send(body: Document | XMLHttpRequestBodyInit | null) {
    this.sent(body);
    this.upload.dispatchEvent(
      new ProgressEvent("progress", {
        lengthComputable: true,
        loaded: 1_024,
        total: 2_048,
      }),
    );
    queueMicrotask(() => this.dispatchEvent(new Event("load")));
  }
}

function sizedFile(name: string, type: string, size: number) {
  const file = new File(["content"], name, { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
}

describe("media upload policy", () => {
  it("allows dossier video evidence up to 300 MB", () => {
    expect(mediaPolicies.DOSSIER_EVIDENCE.maxBytes).toBe(314_572_800);
    expect(mediaPolicies.DOSSIER_EVIDENCE.maxMegabytes).toBe(300);
  });

  it("restricts community post uploads to inspected web images at five megabytes", () => {
    expect(mediaPolicies.COMMUNITY_POST.maxBytes).toBe(5_242_880);
    expect(communityPostImageLimits.maxCount).toBe(5);
    expect(communityPostImageLimits.maxBytes).toBe(5_242_880);
    const acceptedFiles = [
      ["community.jpg", "image/jpeg"],
      ["community.png", "image/png"],
      ["community.webp", "image/webp"],
    ] as const;
    for (const [name, mimeType] of acceptedFiles) {
      expect(() =>
        validateMediaFile(sizedFile(name, mimeType, 2_048), "COMMUNITY_POST"),
      ).not.toThrow();
    }
    expect(() =>
      validateMediaFile(
        sizedFile("community.gif", "image/gif", 2_048),
        "COMMUNITY_POST",
      ),
    ).toThrow(MediaUploadValidationError);
    expect(() =>
      validateMediaFile(
        sizedFile("community.png", "image/png", 5_242_881),
        "COMMUNITY_POST",
      ),
    ).toThrow(/5 MB/);
  });

  it("rejects disallowed MIME, excessive size and mismatched extension", () => {
    expect(() =>
      validateMediaFile(
        sizedFile("document.pdf", "application/pdf", 2_048),
        "AVATAR",
      ),
    ).toThrow(MediaUploadValidationError);
    expect(() =>
      validateMediaFile(
        sizedFile("avatar.png", "image/png", 5_242_881),
        "AVATAR",
      ),
    ).toThrow(/5 MB/);
    expect(() =>
      validateMediaFile(sizedFile("avatar.jpg", "image/png", 2_048), "AVATAR"),
    ).toThrow(/phần mở rộng/i);
  });

  it("applies the server-provided document rule before creating an upload signature", () => {
    const documentRule = {
      allowedMimeTypes: [
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ],
      maxBytes: 1_048_576,
    };

    expect(() =>
      validateMediaFile(
        sizedFile(
          "ownership.docx",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          2_048,
        ),
        "DOSSIER_EVIDENCE",
        documentRule,
      ),
    ).not.toThrow();
    expect(() =>
      validateMediaFile(
        sizedFile("ownership.pdf", "application/pdf", 2_048),
        "DOSSIER_EVIDENCE",
        documentRule,
      ),
    ).toThrow(MediaUploadValidationError);
    expect(() =>
      validateMediaFile(
        sizedFile(
          "ownership.docx",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          1_048_577,
        ),
        "DOSSIER_EVIDENCE",
        documentRule,
      ),
    ).toThrow(MediaUploadValidationError);
  });

  it.each([
    ["document.pdf", "application/pdf"],
    ["document.doc", "application/msword"],
    [
      "document.docx",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    ["sheet.xls", "application/vnd.ms-excel"],
    [
      "sheet.xlsx",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ],
    ["slides.ppt", "application/vnd.ms-powerpoint"],
    [
      "slides.pptx",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ],
    ["notes.txt", "text/plain"],
    ["photo.jpg", "image/jpeg"],
    ["photo.png", "image/png"],
    ["photo.webp", "image/webp"],
    ["clip.mp4", "video/mp4"],
    ["clip.mov", "video/quicktime"],
    ["clip.webm", "video/webm"],
  ])("accepts approved dossier format %s", (filename, mimeType) => {
    expect(() =>
      validateMediaFile(
        sizedFile(filename, mimeType, 2_048),
        "DOSSIER_EVIDENCE",
      ),
    ).not.toThrow();
  });
});

describe("uploadMedia", () => {
  beforeEach(() => {
    FakeXMLHttpRequest.latest = undefined;
    FakeXMLHttpRequest.instances = [];
    FakeXMLHttpRequest.status = 200;
    FakeXMLHttpRequest.response = {
      public_id: authorization.publicId,
      version: 17,
      signature: "b".repeat(40),
    };
    vi.restoreAllMocks();
    vi.stubGlobal(
      "XMLHttpRequest",
      FakeXMLHttpRequest as unknown as typeof XMLHttpRequest,
    );
  });

  it("waits for trusted inspection before returning the uploaded asset", async () => {
    const signatureSpy = vi
      .spyOn(mediaApi, "createUploadSignature")
      .mockResolvedValue(authorization);
    const completeSpy = vi
      .spyOn(mediaApi, "completeUpload")
      .mockResolvedValue(quarantinedAsset);
    const statusSpy = vi
      .spyOn(mediaApi, "getAsset")
      .mockResolvedValueOnce(quarantinedAsset)
      .mockResolvedValueOnce(activeAsset);
    const onProgress = vi.fn();
    const onStage = vi.fn();
    const file = sizedFile("avatar.png", "image/png", 2_048);

    await expect(
      uploadMedia(file, "AVATAR", {
        inspectionPollIntervalMs: 0,
        onProgress,
        onStage,
      }),
    ).resolves.toEqual(activeAsset);

    expect(signatureSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        confidentiality: "PRIVATE",
        purpose: "AVATAR",
        filename: "avatar.png",
        mimeType: "image/png",
        size: 2_048,
      }),
    );
    expect(signatureSpy.mock.calls[0]?.[0].sessionId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(onStage.mock.calls.map(([stage]) => stage)).toEqual([
      "uploading",
      "verifying",
      "inspecting",
    ]);
    expect(onProgress).toHaveBeenCalledWith(50);

    const xhr = FakeXMLHttpRequest.latest;
    expect(xhr?.open).toHaveBeenCalledWith(
      "POST",
      authorization.uploadUrl,
      true,
    );
    const body = xhr?.sent.mock.calls[0]?.[0];
    expect(body).toBeInstanceOf(FormData);
    const form = body as FormData;
    expect(form.get("file")).toBe(file);
    expect(form.get("api_key")).toBe("public-api-key");
    expect(form.get("signature")).toBe("a".repeat(40));
    expect(form.get("public_id")).toBe(authorization.publicId);
    expect(completeSpy).toHaveBeenCalledWith({
      mediaId: authorization.mediaId,
      publicId: authorization.publicId,
      version: 17,
      signature: "b".repeat(40),
    });
    expect(statusSpy).toHaveBeenCalledTimes(2);
  });

  it("completes a raw DOCX upload when Cloudinary returns its signed ID", async () => {
    const rawPublicId = `${authorization.publicId}.docx`;
    const documentMimeType =
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    const rawAuthorization: MediaUploadAuthorization = {
      ...authorization,
      publicId: rawPublicId,
      uploadUrl: "https://api.cloudinary.test/v1_1/demo/raw/upload",
      parameters: {
        ...authorization.parameters,
        allowed_formats: "docx",
        public_id: rawPublicId,
      },
    };
    const uploadedAsset: MediaAsset = {
      ...activeAsset,
      mimeType: documentMimeType,
      bytes: 5_600_000,
      width: null,
      height: null,
    };
    FakeXMLHttpRequest.response = {
      public_id: rawPublicId,
      version: 17,
      signature: "b".repeat(40),
    };
    const signatureSpy = vi
      .spyOn(mediaApi, "createUploadSignature")
      .mockResolvedValue(rawAuthorization);
    const completeSpy = vi
      .spyOn(mediaApi, "completeUpload")
      .mockResolvedValue(uploadedAsset);
    const file = sizedFile("Báo cáo Proteus.docx", documentMimeType, 5_600_000);

    await expect(
      uploadMedia(file, "DOSSIER_EVIDENCE", {
        uploadSessionId: "6a0bb388-3c26-4417-aed8-3ca05c212d1f",
      }),
    ).resolves.toEqual(uploadedAsset);

    expect(signatureSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        filename: "Báo cáo Proteus.docx",
        size: 5_600_000,
      }),
    );
    expect(FakeXMLHttpRequest.latest?.open).toHaveBeenCalledWith(
      "POST",
      rawAuthorization.uploadUrl,
      true,
    );
    expect(completeSpy).toHaveBeenCalledWith(
      expect.objectContaining({ publicId: rawPublicId }),
    );
  });

  it("reuses a stable upload session and skips a provider transfer after recovery", async () => {
    const sessionId = "6a0bb388-3c26-4417-aed8-3ca05c212d1f";
    const signatureSpy = vi
      .spyOn(mediaApi, "createUploadSignature")
      .mockResolvedValue({ ...authorization, existingAsset: activeAsset });

    await expect(
      uploadMedia(sizedFile("avatar.png", "image/png", 2_048), "AVATAR", {
        uploadSessionId: sessionId,
      }),
    ).resolves.toEqual(activeAsset);

    expect(signatureSpy).toHaveBeenCalledWith(
      expect.objectContaining({ sessionId }),
    );
    expect(FakeXMLHttpRequest.instances).toHaveLength(0);
  });

  it("uses the community post purpose and waits for ACTIVE inspection", async () => {
    const signatureSpy = vi
      .spyOn(mediaApi, "createUploadSignature")
      .mockResolvedValue(authorization);
    vi.spyOn(mediaApi, "completeUpload").mockResolvedValue(quarantinedAsset);
    vi.spyOn(mediaApi, "getAsset")
      .mockResolvedValueOnce(quarantinedAsset)
      .mockResolvedValueOnce(activeAsset);

    await expect(
      uploadMedia(
        sizedFile("community.png", "image/png", 2_048),
        "COMMUNITY_POST",
        { inspectionPollIntervalMs: 0 },
      ),
    ).resolves.toEqual(activeAsset);

    expect(signatureSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        confidentiality: "PRIVATE",
        purpose: "COMMUNITY_POST",
        filename: "community.png",
        mimeType: "image/png",
        size: 2_048,
      }),
    );
  });

  it("uploads supported 50 MB video evidence in a single request", async () => {
    vi.spyOn(mediaApi, "createUploadSignature").mockResolvedValue({
      ...authorization,
      uploadUrl: "https://api.cloudinary.test/v1_1/demo/video/upload",
    });
    vi.spyOn(mediaApi, "completeUpload").mockResolvedValue(activeAsset);
    const file = sizedFile("evidence.mp4", "video/mp4", 52_574_976);

    await uploadMedia(file, "DOSSIER_EVIDENCE");

    expect(FakeXMLHttpRequest.instances).toHaveLength(1);
    expect(
      FakeXMLHttpRequest.instances[0]?.setRequestHeader,
    ).not.toHaveBeenCalled();
    const body = FakeXMLHttpRequest.instances[0]?.sent.mock.calls[0]?.[0];
    expect((body as FormData).get("file")).toBe(file);
  });

  it("resumes confirmation after a provider failure without uploading the file again", async () => {
    const signatureSpy = vi
      .spyOn(mediaApi, "createUploadSignature")
      .mockResolvedValue(authorization);
    const completeSpy = vi
      .spyOn(mediaApi, "completeUpload")
      .mockRejectedValueOnce(new Error("Media provider is unavailable."))
      .mockResolvedValueOnce(activeAsset);
    const getAssetSpy = vi
      .spyOn(mediaApi, "getAsset")
      .mockResolvedValue({ ...activeAsset, status: "PENDING" });
    let checkpoint: MediaUploadCompletion | undefined;
    const file = sizedFile("evidence.mp4", "video/mp4", 52_574_976);

    await expect(
      uploadMedia(file, "DOSSIER_EVIDENCE", {
        onTransferred: (completion) => {
          checkpoint = completion;
        },
      }),
    ).rejects.toThrow("Media provider is unavailable.");
    expect(checkpoint).toEqual({
      mediaId: authorization.mediaId,
      publicId: authorization.publicId,
      version: 17,
      signature: "b".repeat(40),
    });

    await expect(
      uploadMedia(file, "DOSSIER_EVIDENCE", {
        resumeCompletion: checkpoint,
      }),
    ).resolves.toEqual(activeAsset);
    expect(signatureSpy).toHaveBeenCalledTimes(1);
    expect(FakeXMLHttpRequest.instances).toHaveLength(1);
    expect(getAssetSpy).toHaveBeenCalledWith(authorization.mediaId);
    expect(completeSpy).toHaveBeenCalledTimes(2);
  });

  it("resumes inspection without scheduling another server scan", async () => {
    const completeSpy = vi.spyOn(mediaApi, "completeUpload");
    vi.spyOn(mediaApi, "getAsset")
      .mockResolvedValueOnce(quarantinedAsset)
      .mockResolvedValueOnce(activeAsset);
    const onStage = vi.fn();

    await expect(
      uploadMedia(
        sizedFile("evidence.mp4", "video/mp4", 52_574_976),
        "DOSSIER_EVIDENCE",
        {
          resumeCompletion: {
            mediaId: authorization.mediaId,
            publicId: authorization.publicId,
            version: 17,
            signature: "b".repeat(40),
          },
          inspectionPollIntervalMs: 0,
          onStage,
        },
      ),
    ).resolves.toEqual(activeAsset);
    expect(completeSpy).not.toHaveBeenCalled();
    expect(onStage).toHaveBeenCalledWith("inspecting");
  });

  it("lets the visitor stop waiting after transfer while inspection continues on the server", async () => {
    vi.spyOn(mediaApi, "createUploadSignature").mockResolvedValue(
      authorization,
    );
    vi.spyOn(mediaApi, "completeUpload").mockResolvedValue(quarantinedAsset);
    const statusSpy = vi.spyOn(mediaApi, "getAsset");
    const controller = new AbortController();

    await expect(
      uploadMedia(
        sizedFile("evidence.mp4", "video/mp4", 52_574_976),
        "DOSSIER_EVIDENCE",
        {
          signal: controller.signal,
          onStage: (stage) => {
            if (stage === "inspecting") controller.abort();
          },
        },
      ),
    ).rejects.toThrow(/dừng chờ/i);
    expect(statusSpy).not.toHaveBeenCalled();
  });

  it("uploads videos larger than 100 MB in sequential 20 MB chunks", async () => {
    vi.spyOn(mediaApi, "createUploadSignature").mockResolvedValue({
      ...authorization,
      uploadUrl: "https://api.cloudinary.test/v1_1/demo/video/upload",
    });
    vi.spyOn(mediaApi, "completeUpload").mockResolvedValue(activeAsset);
    const file = sizedFile(
      "large-evidence.mp4",
      "video/mp4",
      120 * 1024 * 1024,
    );
    const sessionId = "6a0bb388-3c26-4417-aed8-3ca05c212d1f";

    await uploadMedia(file, "DOSSIER_EVIDENCE", {
      uploadSessionId: sessionId,
    });

    expect(FakeXMLHttpRequest.instances).toHaveLength(6);
    const ranges = FakeXMLHttpRequest.instances.map(
      (request) =>
        request.setRequestHeader.mock.calls.find(
          ([name]) => name === "Content-Range",
        )?.[1],
    );
    expect(ranges).toEqual([
      "bytes 0-20971519/125829120",
      "bytes 20971520-41943039/125829120",
      "bytes 41943040-62914559/125829120",
      "bytes 62914560-83886079/125829120",
      "bytes 83886080-104857599/125829120",
      "bytes 104857600-125829119/125829120",
    ]);
    const uploadIds = FakeXMLHttpRequest.instances.map(
      (request) =>
        request.setRequestHeader.mock.calls.find(
          ([name]) => name === "X-Unique-Upload-Id",
        )?.[1],
    );
    expect(new Set(uploadIds).size).toBe(1);
    expect(uploadIds[0]).toBe(sessionId.replaceAll("-", ""));
  });

  it("keeps waiting for large video inspection beyond the former one-minute limit", async () => {
    vi.spyOn(mediaApi, "createUploadSignature").mockResolvedValue({
      ...authorization,
      uploadUrl: "https://api.cloudinary.test/v1_1/demo/video/upload",
    });
    vi.spyOn(mediaApi, "completeUpload").mockResolvedValue(quarantinedAsset);
    let polls = 0;
    const statusSpy = vi
      .spyOn(mediaApi, "getAsset")
      .mockImplementation(async () => {
        polls += 1;
        return polls <= 40 ? quarantinedAsset : activeAsset;
      });

    await expect(
      uploadMedia(
        sizedFile("evidence.mp4", "video/mp4", 52_574_976),
        "DOSSIER_EVIDENCE",
        { inspectionPollIntervalMs: 0 },
      ),
    ).resolves.toEqual(activeAsset);
    expect(statusSpy).toHaveBeenCalledTimes(41);
  });

  it("rejects an invalid storage response before completion", async () => {
    vi.spyOn(mediaApi, "createUploadSignature").mockResolvedValue(
      authorization,
    );
    const completeSpy = vi.spyOn(mediaApi, "completeUpload");
    FakeXMLHttpRequest.response = {
      public_id: authorization.publicId,
      version: "invalid",
    };

    await expect(
      uploadMedia(sizedFile("avatar.png", "image/png", 2_048), "AVATAR"),
    ).rejects.toThrow(/dịch vụ lưu trữ/i);
    expect(completeSpy).not.toHaveBeenCalled();
  });

  it("turns an upstream size rejection into a provider-neutral action", async () => {
    vi.spyOn(mediaApi, "createUploadSignature").mockResolvedValue(
      authorization,
    );
    FakeXMLHttpRequest.status = 413;
    FakeXMLHttpRequest.response = {
      error: { message: "File size too large for the configured account" },
    };

    const upload = uploadMedia(
      sizedFile("evidence.mp4", "video/mp4", 52_533_658),
      "DOSSIER_EVIDENCE",
    );

    await expect(upload).rejects.toThrow(/kích thước/i);
    await expect(upload).rejects.not.toThrow(/Cloudinary/i);
  });

  it("does not complete when Cloudinary returns another public asset", async () => {
    vi.spyOn(mediaApi, "createUploadSignature").mockResolvedValue(
      authorization,
    );
    const completeSpy = vi.spyOn(mediaApi, "completeUpload");
    FakeXMLHttpRequest.response = {
      public_id: "another-owner/avatar",
      version: 17,
      signature: "b".repeat(40),
    };

    await expect(
      uploadMedia(sizedFile("avatar.png", "image/png", 2_048), "AVATAR"),
    ).rejects.toThrow(/không khớp/i);
    expect(completeSpy).not.toHaveBeenCalled();
  });

  it("treats immediate inspection rejection as final without polling", async () => {
    vi.spyOn(mediaApi, "createUploadSignature").mockResolvedValue(
      authorization,
    );
    vi.spyOn(mediaApi, "completeUpload").mockResolvedValue({
      ...activeAsset,
      status: "REJECTED",
    });
    const poll = vi.spyOn(mediaApi, "getAsset");
    await expect(
      uploadMedia(sizedFile("avatar.png", "image/png", 2048), "AVATAR"),
    ).rejects.toThrow(MediaInspectionRejectedError);
    expect(poll).not.toHaveBeenCalled();
  });

  it("rejects files that do not pass trusted inspection", async () => {
    vi.spyOn(mediaApi, "createUploadSignature").mockResolvedValue(
      authorization,
    );
    vi.spyOn(mediaApi, "completeUpload").mockResolvedValue({
      ...activeAsset,
      status: "QUARANTINED",
    });
    vi.spyOn(mediaApi, "getAsset").mockResolvedValue({
      ...activeAsset,
      status: "REJECTED",
      inspectionReasonCode: "MALWARE_DETECTED",
    });

    await expect(
      uploadMedia(sizedFile("avatar.png", "image/png", 2_048), "AVATAR", {
        inspectionPollIntervalMs: 0,
      }),
    ).rejects.toThrow(/xác minh/i);
  });
});
