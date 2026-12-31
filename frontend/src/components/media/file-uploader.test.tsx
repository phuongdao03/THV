import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { FileUploader } from "@/components/media/file-uploader";
import { MediaInspectionRejectedError } from "@/lib/media/upload";
import type { MediaAsset } from "@/lib/api/types";

const uploadMediaMock = vi.hoisted(() => vi.fn());
const deleteAssetMock = vi.hoisted(() => vi.fn());

vi.mock("@/lib/media/upload", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/media/upload")>();
  return {
    ...actual,
    uploadMedia: uploadMediaMock,
  };
});

vi.mock("@/lib/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/client")>();
  return {
    ...actual,
    mediaApi: { ...actual.mediaApi, deleteAsset: deleteAssetMock },
  };
});

const activeAsset: MediaAsset = {
  id: "6a0bb388-3c26-4417-aed8-3ca05c212d1f",
  status: "ACTIVE",
  mimeType: "image/png",
  bytes: 2_048,
  width: 512,
  height: 512,
  durationMs: null,
};

describe("FileUploader", () => {
  beforeEach(() => {
    uploadMediaMock.mockReset();
    deleteAssetMock.mockReset();
  });

  it("explains the upload policy before a file is selected", () => {
    render(
      <FileUploader
        label="Bằng chứng hồ sơ"
        onComplete={vi.fn()}
        purpose="DOSSIER_EVIDENCE"
      />,
    );

    expect(screen.getByText(/Mỗi tệp tối đa 300 MB/)).toBeDefined();
    expect(screen.getByText(/kiểm tra an toàn/)).toBeDefined();
    expect(screen.getByRole("button", { name: "Thêm tệp" })).toBeDefined();
  });

  it("announces progress and returns the verified media asset", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    let finishUpload: ((asset: MediaAsset) => void) | undefined;
    uploadMediaMock.mockImplementation(
      async (
        _file: File,
        _purpose: string,
        callbacks: {
          onProgress: (progress: number) => void;
          onStage: (stage: string) => void;
        },
      ) => {
        callbacks.onStage("uploading");
        callbacks.onProgress(64);
        return new Promise<MediaAsset>((resolve) => {
          finishUpload = resolve;
        });
      },
    );
    render(
      <FileUploader
        label="Ảnh đại diện"
        onComplete={onComplete}
        purpose="AVATAR"
      />,
    );

    const file = new File(["avatar"], "avatar.png", { type: "image/png" });
    await user.upload(screen.getByLabelText("Chọn ảnh đại diện"), file);
    expect(screen.getByText("avatar.png")).toBeDefined();
    expect(screen.getByRole("status").textContent).toContain(
      "Sẵn sàng tải lên",
    );

    await user.click(screen.getByRole("button", { name: "Tải lên 1 tệp" }));
    expect(screen.getByRole("progressbar").getAttribute("value")).toBe("64");
    expect(screen.getByRole("button", { name: "Đang xử lý" })).toBeDefined();
    expect(screen.getByRole("status").textContent).toContain(
      "Đang tải tệp · 64%",
    );
    expect(screen.queryByText(/Cloudinary/i)).toBeNull();

    finishUpload?.(activeAsset);
    await vi.waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain(
        "Tệp đã tải lên và được kiểm tra an toàn.",
      );
    });
    expect(onComplete).toHaveBeenCalledWith(activeAsset, 0);
  });

  it("keeps the selected file and retries with a fresh upload attempt", async () => {
    const user = userEvent.setup();
    uploadMediaMock
      .mockRejectedValueOnce(new Error("Mạng không ổn định."))
      .mockResolvedValueOnce(activeAsset);
    render(
      <FileUploader
        label="Ảnh đại diện"
        onComplete={vi.fn()}
        purpose="AVATAR"
      />,
    );

    await user.upload(
      screen.getByLabelText("Chọn ảnh đại diện"),
      new File(["avatar"], "avatar.png", { type: "image/png" }),
    );
    await user.click(screen.getByRole("button", { name: "Tải lên 1 tệp" }));

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Mạng không ổn định.",
    );
    await user.click(
      screen.getByRole("button", { name: "Thử lại avatar.png" }),
    );

    await vi.waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain(
        "Tệp đã tải lên và được kiểm tra an toàn.",
      );
    });
    expect(uploadMediaMock).toHaveBeenCalledTimes(2);
    expect(uploadMediaMock.mock.calls[0]?.[0]).toBe(
      uploadMediaMock.mock.calls[1]?.[0],
    );
    expect(uploadMediaMock.mock.calls[0]?.[2]?.uploadSessionId).toBe(
      uploadMediaMock.mock.calls[1]?.[2]?.uploadSessionId,
    );
  });

  it("requires replacement after inspection rejects dossier evidence", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    uploadMediaMock
      .mockRejectedValueOnce(new MediaInspectionRejectedError())
      .mockResolvedValueOnce(activeAsset);
    render(
      <FileUploader
        label="Minh chứng"
        purpose="DOSSIER_EVIDENCE"
        onComplete={onComplete}
      />,
    );
    const select = async (name: string) => {
      await user.upload(
        screen.getByLabelText("Chọn minh chứng"),
        new File(["pdf"], name, { type: "application/pdf" }),
      );
      await user.click(screen.getByRole("button", { name: "Tải lên 1 tệp" }));
    };
    await select("bad.pdf");
    expect((await screen.findByRole("alert")).textContent).toContain(
      "chọn tệp khác",
    );
    expect(onComplete).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: /Thử lại/ })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Xóa bad.pdf" }));
    await select("new.pdf");
    await vi.waitFor(() => expect(onComplete).toHaveBeenCalledTimes(1));
    expect(uploadMediaMock.mock.calls[1]?.[0].name).toBe("new.pdf");
  });

  it("retries only the failed file and keeps successful files out of the retry", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    uploadMediaMock
      .mockResolvedValueOnce(activeAsset)
      .mockRejectedValueOnce(new Error("Kết nối bị gián đoạn."))
      .mockResolvedValueOnce(activeAsset);
    render(
      <FileUploader
        label="Tài liệu và minh chứng"
        multiple
        onComplete={onComplete}
        purpose="DOSSIER_EVIDENCE"
      />,
    );

    const input = screen.getByLabelText("Chọn tài liệu và minh chứng");
    const firstFile = new File(["pdf one"], "first.pdf", {
      type: "application/pdf",
    });
    const failedFile = new File(["pdf two"], "failed.pdf", {
      type: "application/pdf",
    });
    await user.upload(input, [firstFile, failedFile]);
    await user.click(screen.getByRole("button", { name: "Tải lên 2 tệp" }));

    expect(
      await screen.findByRole("button", { name: "Thử lại failed.pdf" }),
    ).toBeDefined();
    expect(uploadMediaMock).toHaveBeenCalledTimes(2);
    expect(onComplete).toHaveBeenCalledTimes(1);

    await user.click(
      screen.getByRole("button", { name: "Thử lại failed.pdf" }),
    );
    await vi.waitFor(() => expect(uploadMediaMock).toHaveBeenCalledTimes(3));

    expect(uploadMediaMock.mock.calls[2]?.[0]).toBe(failedFile);
    expect(uploadMediaMock.mock.calls[2]?.[0]).not.toBe(firstFile);
    expect(onComplete).toHaveBeenCalledTimes(2);
  });

  it("keeps the uploaded checkpoint and explains a temporary provider failure", async () => {
    const user = userEvent.setup();
    const checkpoint = {
      mediaId: activeAsset.id,
      publicId: "uploads/evidence",
      version: 17,
      signature: "b".repeat(40),
    };
    uploadMediaMock
      .mockImplementationOnce(async (_file, _purpose, callbacks) => {
        callbacks.onTransferred(checkpoint);
        throw new Error("Media provider is unavailable.");
      })
      .mockResolvedValueOnce(activeAsset);
    render(
      <FileUploader
        label="Bằng chứng hồ sơ"
        onComplete={vi.fn()}
        purpose="DOSSIER_EVIDENCE"
      />,
    );
    await user.upload(
      screen.getByLabelText("Chọn bằng chứng hồ sơ"),
      new File(["video"], "evidence.mp4", { type: "video/mp4" }),
    );
    await user.click(screen.getByRole("button", { name: "Tải lên 1 tệp" }));

    expect((await screen.findByRole("alert")).textContent).toContain(
      "không cần tải lại",
    );
    await user.click(
      screen.getByRole("button", { name: "Thử lại evidence.mp4" }),
    );
    await vi.waitFor(() => expect(uploadMediaMock).toHaveBeenCalledTimes(2));
    expect(uploadMediaMock.mock.calls[1]?.[2]?.resumeCompletion).toEqual(
      checkpoint,
    );
  });

  it("shows a localized message for unexpected upload errors", async () => {
    const user = userEvent.setup();
    uploadMediaMock.mockRejectedValueOnce(
      new Error("ECONNRESET from media worker"),
    );
    render(
      <FileUploader
        label="Bằng chứng hồ sơ"
        onComplete={vi.fn()}
        purpose="DOSSIER_EVIDENCE"
      />,
    );
    await user.upload(
      screen.getByLabelText("Chọn bằng chứng hồ sơ"),
      new File(["video"], "evidence.mp4", { type: "video/mp4" }),
    );
    await user.click(screen.getByRole("button", { name: "Tải lên 1 tệp" }));

    expect((await screen.findByRole("alert")).textContent).toBe(
      "Không thể hoàn tất tải lên. Vui lòng kiểm tra kết nối và thử lại.",
    );
    expect(screen.queryByText("ECONNRESET from media worker")).toBeNull();
  });

  it("deletes a transferred community image when its canceled upload is removed", async () => {
    const user = userEvent.setup();
    const checkpoint = {
      mediaId: activeAsset.id,
      publicId: "uploads/community-image",
      version: 17,
      signature: "b".repeat(40),
    };
    deleteAssetMock.mockResolvedValue({ status: "deleted" });
    uploadMediaMock.mockImplementationOnce(
      async (_file, _purpose, callbacks) => {
        callbacks.onTransferred(checkpoint);
        throw new Error("Việc kiểm tra hình ảnh bị gián đoạn.");
      },
    );
    render(
      <FileUploader
        cleanupCompletedOnRemove
        label="Ảnh bài viết"
        onComplete={vi.fn()}
        purpose="COMMUNITY_POST"
      />,
    );

    await user.upload(
      screen.getByLabelText("Chọn ảnh bài viết"),
      new File(["image"], "community.png", { type: "image/png" }),
    );
    await user.click(screen.getByRole("button", { name: "Tải lên 1 tệp" }));
    expect(await screen.findByRole("alert")).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Xóa community.png" }));

    await vi.waitFor(() =>
      expect(deleteAssetMock).toHaveBeenCalledWith(activeAsset.id),
    );
    expect(screen.queryByText("community.png")).toBeNull();
  });

  it("allows stopping a long inspection and resuming without a second transfer", async () => {
    const user = userEvent.setup();
    const checkpoint = {
      mediaId: activeAsset.id,
      publicId: "uploads/evidence",
      version: 17,
      signature: "b".repeat(40),
    };
    uploadMediaMock.mockImplementationOnce(
      async (_file, _purpose, callbacks) => {
        callbacks.onTransferred(checkpoint);
        callbacks.onStage("inspecting");
        await new Promise<void>((_resolve, reject) => {
          callbacks.signal.addEventListener("abort", () => {
            reject(new Error("Đã dừng chờ kiểm tra tệp."));
          });
        });
      },
    );
    render(
      <FileUploader
        label="Bằng chứng hồ sơ"
        onComplete={vi.fn()}
        purpose="DOSSIER_EVIDENCE"
      />,
    );
    await user.upload(
      screen.getByLabelText("Chọn bằng chứng hồ sơ"),
      new File(["video"], "evidence.mp4", { type: "video/mp4" }),
    );
    await user.click(screen.getByRole("button", { name: "Tải lên 1 tệp" }));
    expect(await screen.findByText(/giữ trang này mở/i)).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Dừng chờ" }));
    expect((await screen.findByRole("alert")).textContent).toContain(
      "Đã dừng chờ",
    );
  });

  it("rejects an invalid selected file before starting an upload", () => {
    render(
      <FileUploader
        label="Ảnh đại diện"
        onComplete={vi.fn()}
        purpose="AVATAR"
      />,
    );

    fireEvent.change(screen.getByLabelText("Chọn ảnh đại diện"), {
      target: {
        files: [
          new File(["document"], "document.pdf", {
            type: "application/pdf",
          }),
        ],
      },
    });

    expect(screen.getByRole("alert").textContent).toContain(
      "Định dạng tệp không được hỗ trợ",
    );
    expect(uploadMediaMock).not.toHaveBeenCalled();
  });

  it("accepts a valid file dropped onto the upload zone", () => {
    render(
      <FileUploader
        label="Bằng chứng hồ sơ"
        onComplete={vi.fn()}
        purpose="DOSSIER_EVIDENCE"
      />,
    );
    const file = new File(["document"], "evidence.pdf", {
      type: "application/pdf",
    });

    fireEvent.drop(
      screen.getByRole("group", { name: "Vùng tải bằng chứng hồ sơ" }),
      {
        dataTransfer: { files: [file] },
      },
    );

    expect(screen.getByText("evidence.pdf")).toBeDefined();
    expect(screen.getByRole("button", { name: "Tải lên 1 tệp" })).toBeDefined();
  });

  it("skips a duplicate file already queued", async () => {
    const user = userEvent.setup();
    render(
      <FileUploader
        label="Bằng chứng hồ sơ"
        multiple
        onComplete={vi.fn()}
        purpose="DOSSIER_EVIDENCE"
      />,
    );
    const input = screen.getByLabelText("Chọn bằng chứng hồ sơ");
    const file = new File(["same"], "same.pdf", {
      type: "application/pdf",
      lastModified: 123,
    });

    await user.upload(input, file);
    await user.upload(
      input,
      new File(["same"], "same.pdf", {
        type: "application/pdf",
        lastModified: 123,
      }),
    );

    expect(screen.getByRole("button", { name: "Tải lên 1 tệp" })).toBeDefined();
    expect(screen.getByRole("alert").textContent).toContain(
      "Tệp này đã có trong danh sách hồ sơ",
    );
  });

  it("does not queue a file that is already attached to the dossier", async () => {
    const user = userEvent.setup();
    const file = new File(["same"], "same.pdf", {
      type: "application/pdf",
      lastModified: 123,
    });
    render(
      <FileUploader
        existingFiles={[
          { filename: "same.pdf", bytes: file.size, mimeType: file.type },
        ]}
        label="Tệp cần thêm"
        multiple
        onComplete={vi.fn()}
        purpose="DOSSIER_EVIDENCE"
      />,
    );

    await user.upload(screen.getByLabelText("Chọn tệp cần thêm"), file);

    expect(screen.getByRole("alert").textContent).toContain(
      "Tệp này đã có trong danh sách hồ sơ",
    );
    expect(screen.queryByText("same.pdf")).toBeNull();
  });

  it("allows a completed file to be selected again after the attachment is removed", async () => {
    const user = userEvent.setup();
    const file = new File(["sample"], "evidence.pdf", {
      type: "application/pdf",
    });
    const onComplete = vi.fn();
    uploadMediaMock.mockResolvedValue(activeAsset);
    const uploader = (
      existingFiles: { filename: string; bytes: number; mimeType: string }[],
    ) => (
      <FileUploader
        existingFiles={existingFiles}
        label="Tệp cần thêm"
        multiple
        onComplete={onComplete}
        purpose="DOSSIER_EVIDENCE"
      />
    );
    const { rerender } = render(uploader([]));
    const input = screen.getByLabelText("Chọn tệp cần thêm");
    await user.upload(input, file);
    await user.click(screen.getByRole("button", { name: "Tải lên 1 tệp" }));
    expect(onComplete).toHaveBeenCalledOnce();
    await user.upload(input, file);
    expect(screen.getByRole("alert").textContent).toContain("Tệp này đã có");

    rerender(
      uploader([
        { filename: file.name, bytes: file.size, mimeType: file.type },
      ]),
    );
    await user.upload(input, file);
    expect(screen.getByRole("alert").textContent).toContain("Tệp này đã có");

    rerender(uploader([]));
    await user.upload(input, file);
    expect(screen.getByRole("button", { name: "Tải lên 1 tệp" })).toBeDefined();
  });

  it("uses the selected dossier rule for the picker and browser validation", () => {
    render(
      <FileUploader
        constraints={{
          allowedMimeTypes: ["application/pdf"],
          maxBytes: 1_048_576,
        }}
        label="Giấy tờ quyền sở hữu"
        onComplete={vi.fn()}
        purpose="DOSSIER_EVIDENCE"
      />,
    );

    const input = screen.getByLabelText("Chọn giấy tờ quyền sở hữu");
    expect(input.getAttribute("accept")).toBe("application/pdf");
    fireEvent.change(input, {
      target: {
        files: [new File(["image"], "ownership.png", { type: "image/png" })],
      },
    });

    expect(screen.getByRole("alert").textContent).toContain(
      "Định dạng tệp không phù hợp",
    );
  });

  it("uploads a selected dossier evidence batch in order", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    const secondAsset = { ...activeAsset, id: "asset-2" };
    uploadMediaMock
      .mockResolvedValueOnce(activeAsset)
      .mockResolvedValueOnce(secondAsset);

    render(
      <FileUploader
        label="Bằng chứng hồ sơ"
        multiple
        onComplete={onComplete}
        purpose="DOSSIER_EVIDENCE"
      />,
    );

    const files = [
      new File(["one"], "one.pdf", { type: "application/pdf" }),
      new File(["two"], "two.pdf", { type: "application/pdf" }),
    ];
    await user.upload(screen.getByLabelText("Chọn bằng chứng hồ sơ"), files);

    expect(screen.getByText("one.pdf")).toBeDefined();
    expect(screen.getByText("two.pdf")).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Tải lên 2 tệp" }));

    await vi.waitFor(() => expect(uploadMediaMock).toHaveBeenCalledTimes(2));
    expect(uploadMediaMock.mock.calls[0]?.[0]).toBe(files[0]);
    expect(uploadMediaMock.mock.calls[1]?.[0]).toBe(files[1]);
    expect(onComplete).toHaveBeenNthCalledWith(1, activeAsset, 0);
    expect(onComplete).toHaveBeenNthCalledWith(2, secondAsset, 1);
  });

  it("rejects a batch larger than the remaining evidence capacity", async () => {
    const user = userEvent.setup();
    render(
      <FileUploader
        label="Báº±ng chá»©ng há»“ sÆ¡"
        maxFiles={1}
        multiple
        onComplete={vi.fn()}
        purpose="DOSSIER_EVIDENCE"
      />,
    );

    const input = document.querySelector('input[type="file"]');
    expect(input).not.toBeNull();
    await user.upload(input as HTMLInputElement, [
      new File(["one"], "one.pdf", { type: "application/pdf" }),
      new File(["two"], "two.pdf", { type: "application/pdf" }),
    ]);

    expect(screen.getByRole("alert").textContent).toContain("1");
    expect(uploadMediaMock).not.toHaveBeenCalled();
  });

  it("appends files selected in separate batches and lets the user remove one", async () => {
    const user = userEvent.setup();
    render(
      <FileUploader
        label="Bằng chứng hồ sơ"
        maxFiles={4}
        multiple
        onComplete={vi.fn()}
        purpose="DOSSIER_EVIDENCE"
      />,
    );

    const input = screen.getByLabelText("Chọn bằng chứng hồ sơ");
    await user.upload(
      input,
      new File(["one"], "one.pdf", { type: "application/pdf" }),
    );
    await user.upload(
      input,
      new File(["two"], "two.pdf", { type: "application/pdf" }),
    );

    expect(screen.getByText("one.pdf")).toBeDefined();
    expect(screen.getByText("two.pdf")).toBeDefined();
    expect(screen.getByRole("button", { name: "Thêm tệp" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Tải lên 2 tệp" })).toBeDefined();

    await user.click(screen.getByRole("button", { name: "Xóa one.pdf" }));
    expect(screen.queryByText("one.pdf")).toBeNull();
    expect(screen.getByText("two.pdf")).toBeDefined();
  });

  it("continues after one file fails and retries only that file", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    const secondAsset = { ...activeAsset, id: "asset-2" };
    uploadMediaMock
      .mockRejectedValueOnce(new Error("Kết nối bị gián đoạn."))
      .mockResolvedValueOnce(secondAsset)
      .mockResolvedValueOnce(activeAsset);
    render(
      <FileUploader
        label="Bằng chứng hồ sơ"
        multiple
        onComplete={onComplete}
        purpose="DOSSIER_EVIDENCE"
      />,
    );

    const files = [
      new File(["one"], "one.pdf", { type: "application/pdf" }),
      new File(["two"], "two.pdf", { type: "application/pdf" }),
    ];
    await user.upload(screen.getByLabelText("Chọn bằng chứng hồ sơ"), files);
    await user.click(screen.getByRole("button", { name: "Tải lên 2 tệp" }));

    await vi.waitFor(() => expect(uploadMediaMock).toHaveBeenCalledTimes(2));
    expect(onComplete).toHaveBeenCalledWith(secondAsset, 0);
    expect(screen.getByText("Kết nối bị gián đoạn.")).toBeDefined();

    await user.click(screen.getByRole("button", { name: "Thử lại one.pdf" }));
    await vi.waitFor(() => expect(uploadMediaMock).toHaveBeenCalledTimes(3));
    expect(uploadMediaMock.mock.calls[2]?.[0]).toBe(files[0]);
    expect(onComplete).toHaveBeenCalledTimes(2);
  });
});
