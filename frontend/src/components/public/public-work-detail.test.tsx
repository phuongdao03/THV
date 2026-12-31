import {
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PublicWorkDetailPage } from "@/components/public/public-work-detail";
import {
  PUBLIC_WORK_ACTION_EVENT,
  type PublicWorkActionEvent,
} from "@/lib/analytics/public-work-actions";
import { ApiError, publicApi } from "@/lib/api/client";
import type { PublicWorkDetail } from "@/lib/api/types";

vi.mock("@/lib/api/client", () => {
  class TestApiError extends Error {
    constructor(
      message: string,
      readonly code: string,
      readonly status: number,
    ) {
      super(message);
    }
  }
  return {
    ApiError: TestApiError,
    publicApi: {
      recordShare: vi.fn(),
      recordView: vi.fn(),
      reportWork: vi.fn(),
      verifyNumber: vi.fn(),
      work: vi.fn(),
    },
    communityApi: {
      posts: vi.fn().mockResolvedValue({
        data: [],
        meta: { requestId: "work-discussions", page: 1, pageSize: 5, total: 0 },
      }),
    },
  };
});

const detail: PublicWorkDetail = {
  id: "03f15dce-f57b-4ec8-9960-1fefbd4ff307",
  slug: "di-san-so",
  title: "Di sản số CNS",
  shortDescription: "Mô tả công khai đã được duyệt.",
  fullDescription: "Nội dung dài\nđược giữ đúng định dạng văn bản.",
  authorDisplayName: "CNS Studio",
  organizationDisplayName: "CNS Group",
  categoryName: "Nghệ thuật số",
  categorySlug: "nghe-thuat-so",
  tags: [{ name: "Đương đại", slug: "duong-dai" }],
  publishedAt: "2026-07-31T10:00:00Z",
  visibility: "PUBLIC",
  certificate: {
    certificateNumber: "CNS-2026-0001",
    status: "ACTIVE",
    issuedAt: "2026-07-31T09:00:00Z",
    expiresAt: null,
  },
  proof: {
    network: "local",
    transactionHash: `0x${"12".repeat(32)}`,
    status: "CONFIRMED",
    confirmations: 4,
    confirmedAt: "2026-07-31T10:02:00Z",
  },
  media: [],
  relatedWorks: [],
  canonicalSlug: "di-san-so",
  redirected: false,
};

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  vi.mocked(publicApi.recordShare).mockResolvedValue({ accepted: true });
  vi.mocked(publicApi.recordView).mockResolvedValue(undefined);
  vi.mocked(publicApi.work).mockResolvedValue(detail);
  vi.mocked(publicApi.verifyNumber).mockResolvedValue({
    status: "PENDING",
    checkedAt: "2026-07-31T10:03:00Z",
    certificateNumber: detail.certificate!.certificateNumber,
    assetTitle: detail.title,
    categoryName: detail.categoryName,
    issuedAt: detail.certificate!.issuedAt,
    expiresAt: null,
    version: 1,
    network: "local",
    contractAddress: null,
    transactionHash: detail.proof!.transactionHash,
    confirmations: 4,
    confirmedAt: detail.proof!.confirmedAt,
    explorerUrl: null,
  });
  vi.mocked(publicApi.reportWork).mockResolvedValue({
    id: "2855298e-5b1a-4e50-b9fd-277aca988b34",
    status: "OPEN",
  });
});

afterEach(() => {
  onlineManager.setOnline(true);
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe("PublicWorkDetailPage", () => {
  it("records a non-blocking view when the public work becomes visible", async () => {
    render(<PublicWorkDetailPage initialDetail={detail} slug={detail.slug} />, {
      wrapper,
    });

    await waitFor(() => {
      expect(publicApi.recordView).toHaveBeenCalledWith(detail.canonicalSlug);
    });
  });

  it("does not send a view event disabled by preview mode", () => {
    render(
      <PublicWorkDetailPage
        disableViewTracking
        initialDetail={detail}
        slug={detail.slug}
      />,
      { wrapper },
    );
    expect(publicApi.recordView).not.toHaveBeenCalled();
  });

  it("renders a deliberate no-media state", async () => {
    render(<PublicWorkDetailPage initialDetail={detail} slug={detail.slug} />, {
      wrapper,
    });
    expect(screen.getByRole("heading", { name: detail.title })).toBeTruthy();
    expect(screen.getByLabelText(`Bìa mặc định: ${detail.title}`)).toBeTruthy();
  });

  it("renders an approved public video without loading it before a tap", () => {
    const videoDetail: PublicWorkDetail = {
      ...detail,
      media: [
        {
          id: "video-1",
          kind: "VIDEO",
          sortOrder: 0,
          caption: "Video chào mừng Tinh hoa Việt",
          altText: null,
          url: "https://res.cloudinary.com/demo/video/upload/welcome.mp4",
          streamingUrl:
            "https://res.cloudinary.com/demo/video/upload/sp_auto/welcome.m3u8",
          mimeType: "video/mp4",
          width: 1920,
          height: 1080,
          durationMs: 12_000,
          isThumbnail: false,
          posterUrl: "https://res.cloudinary.com/demo/image/upload/poster.webp",
          controlsPreset: "MINIMAL",
          fitMode: "COVER",
          autoplay: false,
          loop: true,
          muted: true,
        },
      ],
    };

    const { container } = render(
      <PublicWorkDetailPage initialDetail={videoDetail} slug={detail.slug} />,
      { wrapper },
    );

    const video = container.querySelector("video");
    expect(video?.controls).toBe(false);
    expect(video?.loop).toBe(true);
    expect(video?.muted).toBe(true);
    expect(video?.poster).toContain("poster.webp");
    expect(video?.getAttribute("controlslist")).toContain("nodownload");
    expect(video?.preload).toBe("none");
    expect(video?.playsInline).toBe(true);
    expect(video?.getAttribute("src")).toBeNull();
    expect(video?.querySelectorAll("source")).toHaveLength(0);
    expect(
      screen.getByRole("button", { name: "Phát video tác phẩm" }),
    ).toBeDefined();
    expect(screen.getByText("Video chào mừng Tinh hoa Việt")).toBeDefined();
  });

  it("mounts audio only when selected and releases it when returning to video", async () => {
    const user = userEvent.setup();
    const common = {
      caption: null,
      altText: null,
      width: null,
      height: null,
      durationMs: 5000,
      isThumbnail: false,
      posterUrl: null,
      controlsPreset: "FULL",
      fitMode: "CONTAIN",
      autoplay: false,
      loop: false,
      muted: false,
    } as const;
    const mixed: PublicWorkDetail = {
      ...detail,
      media: [
        {
          ...common,
          id: "clip",
          kind: "VIDEO",
          sortOrder: 0,
          url: "/clip.mp4",
          streamingUrl: "/clip.m3u8",
          mimeType: "video/mp4",
        },
        {
          ...common,
          id: "voice",
          kind: "AUDIO",
          sortOrder: 1,
          url: "/voice.mp3",
          streamingUrl: null,
          mimeType: "audio/mpeg",
        },
      ],
    };
    vi.mocked(publicApi.work).mockResolvedValue(mixed);
    const { container } = render(
      <PublicWorkDetailPage initialDetail={mixed} slug={detail.slug} />,
      { wrapper },
    );
    expect(container.querySelector("audio")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Xem nội dung 2" }));
    const audio = container.querySelector("audio");
    expect(audio?.controls).toBe(true);
    expect(audio?.getAttribute("src")).toBe("/voice.mp3");
    expect(container.querySelector("video")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Xem nội dung 1" }));
    expect(audio?.isConnected).toBe(false);
    expect(container.querySelector("video")?.getAttribute("src")).toBeNull();
  });

  it("keeps image loading feedback visible until the selected image loads", () => {
    const imageDetail: PublicWorkDetail = {
      ...detail,
      media: [
        {
          id: "image-1",
          kind: "IMAGE",
          sortOrder: 0,
          caption: null,
          altText: "Ảnh tác phẩm",
          url: "/api/v1/public/works/work-1/media/image-1",
          streamingUrl: null,
          mimeType: "image/webp",
          width: 1200,
          height: 800,
          durationMs: null,
          isThumbnail: true,
          posterUrl: null,
          controlsPreset: "FULL",
          fitMode: "CONTAIN",
          autoplay: false,
          loop: false,
          muted: false,
        },
      ],
    };
    render(
      <PublicWorkDetailPage initialDetail={imageDetail} slug={detail.slug} />,
      {
        wrapper,
      },
    );

    expect(screen.getByText("Đang tải hình ảnh…")).toBeDefined();
    fireEvent.load(screen.getByAltText("Ảnh tác phẩm"));
    return waitFor(() =>
      expect(screen.queryByText("Đang tải hình ảnh…")).toBeNull(),
    );
  });

  it("distinguishes published proof from temporarily unavailable verification", async () => {
    render(<PublicWorkDetailPage initialDetail={detail} slug={detail.slug} />, {
      wrapper,
    });
    expect(await screen.findByText("Chưa thể đối chiếu lúc này")).toBeTruthy();
    expect(screen.getByText(detail.proof!.transactionHash!)).toBeTruthy();
    expect(screen.getByText("Trạng thái bằng xác lập")).toBeTruthy();
  });

  it("does not fetch or link a certificate that is not public", async () => {
    const unpublished = { ...detail, certificate: null, proof: null };
    vi.mocked(publicApi.work).mockResolvedValue(unpublished);
    render(
      <PublicWorkDetailPage initialDetail={unpublished} slug={detail.slug} />,
      { wrapper },
    );
    expect(
      await screen.findByText("Chưa có chứng nhận được phép công bố."),
    ).toBeTruthy();
    expect(
      screen.queryByRole("link", { name: "Xem và kiểm tra bằng xác lập" }),
    ).toBeNull();
    expect(publicApi.verifyNumber).not.toHaveBeenCalled();
  });

  it("links a published nomination to its public certificate", () => {
    render(<PublicWorkDetailPage initialDetail={detail} slug={detail.slug} />, {
      wrapper,
    });

    expect(
      screen
        .getByRole("link", { name: "Xem và kiểm tra bằng xác lập" })
        .getAttribute("href"),
    ).toBe(
      `/verify/${encodeURIComponent(detail.certificate!.certificateNumber)}`,
    );
  });

  it("renders long untrusted-looking content as plain text", () => {
    const unsafeLooking = {
      ...detail,
      fullDescription: `Mở đầu\n${"Nội dung an toàn. ".repeat(80)}<script>alert(1)</script>`,
    };
    const { container } = render(
      <PublicWorkDetailPage initialDetail={unsafeLooking} slug={detail.slug} />,
      { wrapper },
    );
    expect(screen.getByText(/<script>alert\(1\)<\/script>/)).toBeTruthy();
    expect(container.querySelector("script")).toBeNull();
  });

  it("rejects late reads and rechecks the proof without recording another view", async () => {
    const old = Promise.withResolvers<PublicWorkDetail>();
    const fresh = Promise.withResolvers<PublicWorkDetail>();
    vi.mocked(publicApi.work)
      .mockReturnValueOnce(old.promise)
      .mockReturnValueOnce(fresh.promise);
    render(<PublicWorkDetailPage initialDetail={detail} slug={detail.slug} />, {
      wrapper,
    });
    await waitFor(() => expect(publicApi.work).toHaveBeenCalledTimes(1));
    fireEvent(window, new Event("offline"));
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.getByText(/Chưa có kết nối/)).toBeTruthy();
    expect(document.title).not.toContain(detail.title);
    fireEvent(window, new Event("online"));
    await waitFor(() => expect(publicApi.work).toHaveBeenCalledTimes(2));
    old.resolve(detail);
    await old.promise;
    expect(screen.queryByRole("article")).toBeNull();
    fresh.resolve({ ...detail, title: "Nội dung cập nhật" });
    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "Nội dung cập nhật",
      }),
    ).toBeTruthy();
    expect(screen.queryByText(detail.title)).toBeNull();
    expect(publicApi.recordView).toHaveBeenCalledTimes(1);
    expect(publicApi.verifyNumber).toHaveBeenCalledTimes(2);
    expect(document.title).toContain("Nội dung cập nhật");
  });

  it("keeps the previous work out of an error and retry", async () => {
    render(<PublicWorkDetailPage initialDetail={detail} slug={detail.slug} />, {
      wrapper,
    });
    await waitFor(() => expect(publicApi.work).toHaveBeenCalledTimes(1));
    vi.mocked(publicApi.work).mockRejectedValueOnce(new Error("network"));
    fireEvent(window, new PageTransitionEvent("pagehide", { persisted: true }));
    expect(screen.queryByRole("article")).toBeNull();
    fireEvent(window, new PageTransitionEvent("pageshow", { persisted: true }));
    expect(await screen.findByText("Chưa thể tải tác phẩm")).toBeTruthy();
    expect(screen.queryByText(detail.title)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Thử lại/ }));
    expect(
      await screen.findByRole("heading", { level: 1, name: detail.title }),
    ).toBeTruthy();
    expect(publicApi.recordView).toHaveBeenCalledTimes(1);
  });

  it("replaces stale content when the work becomes suspended", async () => {
    render(<PublicWorkDetailPage initialDetail={detail} slug={detail.slug} />, {
      wrapper,
    });
    await waitFor(() => expect(publicApi.work).toHaveBeenCalled());
    vi.mocked(publicApi.work).mockRejectedValue(
      new ApiError("Not found", "PUBLIC_WORK_NOT_FOUND", 404),
    );
    fireEvent.click(screen.getByRole("button", { name: "Báo cáo" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    const visibility = vi.spyOn(document, "hidden", "get");
    visibility.mockReturnValue(true);
    fireEvent(document, new Event("visibilitychange"));
    expect(screen.queryByText(detail.title)).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    visibility.mockReturnValue(false);
    fireEvent(document, new Event("visibilitychange"));
    expect(
      await screen.findByText("Tác phẩm không còn công khai"),
    ).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(
      screen
        .getByRole("status", { name: "Tác phẩm không còn công khai" })
        .classList.contains("public-status-panel"),
    ).toBe(true);
    expect(
      screen
        .getByRole("link", { name: "Trở lại danh sách đề cử" })
        .classList.contains("public-status-panel__action"),
    ).toBe(true);
  });

  it("emits typed QR/report hook events", async () => {
    const events: PublicWorkActionEvent[] = [];
    const listener = (event: Event) =>
      events.push((event as CustomEvent<PublicWorkActionEvent>).detail);
    window.addEventListener(PUBLIC_WORK_ACTION_EVENT, listener);
    const user = userEvent.setup();
    render(<PublicWorkDetailPage initialDetail={detail} slug={detail.slug} />, {
      wrapper,
    });
    await user.click(screen.getByRole("button", { name: "QR" }));
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Báo cáo" }));
    expect(events.map((event) => event.action)).toEqual([
      "qr_requested",
      "report_requested",
    ]);
    window.removeEventListener(PUBLIC_WORK_ACTION_EVENT, listener);
  });

  it("submits an accessible public content report", async () => {
    const user = userEvent.setup();
    render(<PublicWorkDetailPage initialDetail={detail} slug={detail.slug} />, {
      wrapper,
    });
    await user.click(screen.getByRole("button", { name: "Báo cáo" }));
    expect(
      screen.getByRole("dialog", { name: "Báo cáo nội dung" }),
    ).toBeTruthy();
    await user.selectOptions(
      screen.getByLabelText(/Lý do/),
      "INCORRECT_INFORMATION",
    );
    await user.type(
      screen.getByLabelText("Mô tả bổ sung"),
      "Thông tin cần được kiểm tra.",
    );
    await user.type(
      screen.getByLabelText(/Email liên hệ/),
      "reporter@example.test",
    );
    fireEvent(window, new Event("offline"));
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent(window, new Event("online"));
    await user.click(
      await screen.findByRole("button", { name: "Gửi báo cáo" }),
    );
    await waitFor(() =>
      expect(publicApi.reportWork).toHaveBeenCalledWith(detail.id, {
        reason: "INCORRECT_INFORMATION",
        description: "Thông tin cần được kiểm tra.",
        reporterEmail: "reporter@example.test",
      }),
    );
    expect(await screen.findByText("Đã tiếp nhận báo cáo")).toBeTruthy();
  });

  it("copies only the canonical work URL", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    window.history.replaceState({}, "", "/works/old-slug?tracking=secret");
    render(<PublicWorkDetailPage initialDetail={detail} slug={detail.slug} />, {
      wrapper,
    });
    await user.click(screen.getByRole("button", { name: "Sao chép liên kết" }));
    expect(writeText).toHaveBeenCalledWith(
      "http://localhost:3000/works/di-san-so",
    );
    expect(
      await screen.findByText("Đã sao chép liên kết chính thức."),
    ).toBeTruthy();
  });

  it("opens an accessible downloadable QR dialog", async () => {
    const user = userEvent.setup();
    render(<PublicWorkDetailPage initialDetail={detail} slug={detail.slug} />, {
      wrapper,
    });
    await user.click(screen.getByRole("button", { name: "QR" }));
    const dialog = screen.getByRole("dialog", { name: "Quét để mở tác phẩm" });
    expect(dialog).toBeTruthy();
    expect(screen.getByRole("button", { name: "Đóng mã QR" })).toBe(
      document.activeElement,
    );
    expect(
      screen
        .getByRole("img", { name: /Mã QR mở tác phẩm/ })
        .getAttribute("src"),
    ).toContain("/api/v1/public/works/di-san-so/qr");
    expect(
      screen.getByRole("link", { name: "Mở tác phẩm" }).getAttribute("href"),
    ).toBe(`${window.location.origin}/works/di-san-so`);
    expect(
      screen.getByRole("link", { name: "Tải ảnh QR" }).getAttribute("href"),
    ).toBe("/api/v1/public/works/di-san-so/qr");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
