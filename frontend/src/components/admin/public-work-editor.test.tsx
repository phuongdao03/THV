import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PublicWorkEditor } from "@/components/admin/public-work-editor";
import { ApiError, publicWorkAdminApi } from "@/lib/api/client";
import type { PublicWorkEditor as PublicWorkEditorData } from "@/lib/api/types";

vi.mock("@/components/media/file-uploader", () => ({
  FileUploader: () => <div data-testid="media-uploader" />,
}));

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
    publicWorkAdminApi: {
      assignTags: vi.fn(),
      attachMedia: vi.fn(),
      categories: vi.fn(),
      configureVideo: vi.fn(),
      createTag: vi.fn(),
      deleteDraft: vi.fn(),
      feature: vi.fn(),
      get: vi.fn(),
      list: vi.fn(),
      media: vi.fn(),
      mediaCandidates: vi.fn(),
      preview: vi.fn(),
      publish: vi.fn(),
      removeMedia: vi.fn(),
      reorderMedia: vi.fn(),
      tags: vi.fn(),
      transition: vi.fn(),
      unfeature: vi.fn(),
      update: vi.fn(),
    },
  };
});

const work: PublicWorkEditorData = {
  id: "a96efbb8-fd76-4431-bc21-24caa83d0bda",
  dossierId: "25e0f889-e4af-499b-ab13-a51ba398375a",
  dossierCode: "TMI-2026-0042",
  certificateId: "5b787209-e11d-4a41-a4ea-f4313e211c61",
  slug: "ban-mau",
  title: "Bản mẫu công khai",
  shortDescription: "Mô tả công khai đủ độ dài kiểm tra.",
  fullDescription: "Nội dung giới thiệu.",
  authorDisplayName: "CNS Studio",
  categoryId: "d822f66a-05d4-4829-85a0-4206d050480c",
  categoryName: "Nghệ thuật số",
  tagIds: [],
  thumbnailMediaId: null,
  publicationStatus: "DRAFT",
  visibility: "PUBLIC",
  publishedAt: null,
  scheduledPublishAt: null,
  featuredAt: null,
  featuredUntil: null,
  version: 2,
  checklist: [{ code: "TITLE_REQUIRED", passed: true }],
  sourceVersionNo: 1,
  sourceFields: [
    { key: "title", label: "Tiêu đề hồ sơ", value: "Tiêu đề đã nộp" },
    { key: "summary", label: "Mô tả hồ sơ", value: "Mô tả đã nộp đủ dài" },
  ],
};

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  vi.mocked(publicWorkAdminApi.list).mockResolvedValue({
    success: true,
    data: [work],
    meta: { page: 1, pageSize: 50, total: 1 },
  });
  vi.mocked(publicWorkAdminApi.get).mockResolvedValue(work);
  vi.mocked(publicWorkAdminApi.categories).mockResolvedValue([
    {
      id: work.categoryId,
      parentId: null,
      code: "DIGITAL_ART",
      name: work.categoryName,
      slug: "nghe-thuat-so",
      description: null,
      isActive: true,
      displayOrder: 0,
    },
  ]);
  vi.mocked(publicWorkAdminApi.tags).mockResolvedValue([]);
  vi.mocked(publicWorkAdminApi.createTag).mockResolvedValue({
    id: "abca872b-71ac-4661-b1d1-37674359655f",
    name: "Video thương hiệu",
    slug: "video-thuong-hieu",
    isActive: true,
  });
  vi.mocked(publicWorkAdminApi.media).mockResolvedValue([]);
  vi.mocked(publicWorkAdminApi.mediaCandidates).mockResolvedValue([]);
  vi.mocked(publicWorkAdminApi.attachMedia).mockResolvedValue({
    id: "relation-1",
    mediaAssetId: "asset-1",
    mediaKind: "VIDEO",
    sortOrder: 0,
    caption: "Video source",
    altText: null,
    derivativeStatus: "PENDING",
    derivativeMimeType: null,
    derivativeWidth: null,
    derivativeHeight: null,
    durationMs: null,
    attemptCount: 0,
    failureCode: null,
    posterMediaAssetId: null,
    videoControlsPreset: "FULL",
    videoFitMode: "CONTAIN",
    videoQualityProfile: "BALANCED",
    videoMaxWidth: 1280,
    videoAutoplay: false,
    videoLoop: false,
    videoMuted: false,
  });
  vi.mocked(publicWorkAdminApi.assignTags).mockResolvedValue(undefined);
  vi.mocked(publicWorkAdminApi.update).mockResolvedValue({
    ...work,
    version: 3,
  });
  vi.mocked(publicWorkAdminApi.deleteDraft).mockResolvedValue(undefined);
  vi.mocked(publicWorkAdminApi.preview).mockResolvedValue({
    slug: work.slug,
    title: work.title,
    shortDescription: work.shortDescription,
    fullDescription: work.fullDescription,
    authorDisplayName: work.authorDisplayName,
    categoryName: work.categoryName,
    media: [],
    canPublish: true,
    certificate: {
      certificateNumber: "CNS-2026-0001",
      status: "ACTIVE",
      issuedAt: "2026-09-01T00:00:00Z",
      expiresAt: null,
    },
  });
});

afterEach(() => vi.clearAllMocks());

describe("PublicWorkEditor", () => {
  it("lets an admin prioritize a published work in the lead banner", async () => {
    vi.mocked(publicWorkAdminApi.get).mockResolvedValue({
      ...work,
      publicationStatus: "PUBLISHED",
      publishedAt: "2026-09-01T00:00:00Z",
    });
    vi.mocked(publicWorkAdminApi.feature).mockResolvedValue({
      ...work,
      publicationStatus: "PUBLISHED",
      featuredAt: "2026-10-09T00:00:00Z",
      version: 3,
    });
    const user = userEvent.setup();
    render(<PublicWorkEditor initialSelectedId={work.id} />, { wrapper });

    await user.click(
      await screen.findByRole("button", { name: "Đưa lên banner ưu tiên" }),
    );
    await waitFor(() =>
      expect(publicWorkAdminApi.feature).toHaveBeenCalledWith(
        work.id,
        2,
        expect.any(String),
        expect.any(String),
      ),
    );
  });

  it("lets an admin remove a featured work", async () => {
    vi.mocked(publicWorkAdminApi.get).mockResolvedValue({
      ...work,
      publicationStatus: "PUBLISHED",
      publishedAt: "2026-09-01T00:00:00Z",
      featuredAt: new Date(Date.now() - 60_000).toISOString(),
      featuredUntil: null,
    });
    vi.mocked(publicWorkAdminApi.unfeature).mockResolvedValue({
      ...work,
      publicationStatus: "PUBLISHED",
      version: 3,
    });
    const user = userEvent.setup();
    render(<PublicWorkEditor initialSelectedId={work.id} />, { wrapper });

    await user.click(
      await screen.findByRole("button", { name: "Gỡ khỏi banner ưu tiên" }),
    );
    await waitFor(() =>
      expect(publicWorkAdminApi.unfeature).toHaveBeenCalledWith(work.id, 2),
    );
  });
  it("copies a long dossier description into editable publication fields", async () => {
    const longSummary = "Di sản văn hóa và nghệ thuật Việt Nam. ".repeat(25);
    vi.mocked(publicWorkAdminApi.get).mockResolvedValueOnce({
      ...work,
      sourceFields: [
        { key: "title", label: "Tiêu đề hồ sơ", value: work.title },
        { key: "summary", label: "Mô tả hồ sơ", value: longSummary },
      ],
    });
    const user = userEvent.setup();
    render(<PublicWorkEditor />, { wrapper });
    await user.click(
      await screen.findByRole("button", { name: /Bản mẫu công khai/ }),
    );
    expect(screen.getByText("Xem toàn bộ mô tả gốc")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Dùng mô tả này" }));

    const shortDescription = screen.getByLabelText(
      "Mô tả ngắn",
    ) as HTMLTextAreaElement;
    const fullDescription = screen.getByLabelText(
      "Nội dung giới thiệu",
    ) as HTMLTextAreaElement;
    expect(shortDescription.value.length).toBeLessThanOrEqual(500);
    expect(fullDescription.value).toBe(longSummary.trim());
    await user.clear(shortDescription);
    await user.type(shortDescription, "Mô tả mới có thể chỉnh sửa.");
    await user.click(screen.getByRole("button", { name: "Lưu thay đổi" }));
    await waitFor(() => expect(publicWorkAdminApi.update).toHaveBeenCalled());
    expect(
      vi.mocked(publicWorkAdminApi.update).mock.calls[0]?.[1],
    ).toMatchObject({
      shortDescription: "Mô tả mới có thể chỉnh sửa.",
      fullDescription: longSummary.trim(),
    });
  });

  it("opens the first work and lets administrators browse all pages", async () => {
    const user = userEvent.setup();
    const nextWork = {
      ...work,
      id: "second-work",
      title: "Tác phẩm trang hai",
    };
    vi.mocked(publicWorkAdminApi.list).mockImplementation(async (filters) => ({
      success: true,
      data: filters?.page === 2 ? [nextWork] : [work],
      meta: { page: filters?.page ?? 1, pageSize: 20, total: 21 },
    }));

    render(<PublicWorkEditor />, { wrapper });

    await waitFor(() =>
      expect(publicWorkAdminApi.get).toHaveBeenCalledWith(work.id),
    );
    expect(await screen.findByLabelText("Tiêu đề công khai")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Trang sau" }));
    expect(
      await screen.findByRole("button", { name: /Tác phẩm trang hai/ }),
    ).toBeTruthy();
    expect(publicWorkAdminApi.list).toHaveBeenCalledWith({
      query: undefined,
      status: undefined,
      page: 2,
      pageSize: 20,
    });
  });

  it("does not offer publication transitions for an archived work", async () => {
    vi.mocked(publicWorkAdminApi.get).mockResolvedValue({
      ...work,
      publicationStatus: "ARCHIVED",
    });
    render(<PublicWorkEditor initialSelectedId={work.id} />, { wrapper });

    await screen.findByLabelText("Tiêu đề công khai");
    expect(screen.queryByRole("button", { name: "Xuất bản" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Lưu trữ" })).toBeNull();
  });

  it("archives a test work with an audit reason", async () => {
    vi.mocked(publicWorkAdminApi.transition).mockResolvedValue({
      ...work,
      publicationStatus: "ARCHIVED",
      version: 3,
    });
    const user = userEvent.setup();
    render(<PublicWorkEditor initialSelectedId={work.id} />, { wrapper });

    await screen.findByLabelText("Tiêu đề công khai");
    await user.click(screen.getByRole("button", { name: "Lưu trữ" }));
    await user.type(
      screen.getByRole("textbox", { name: "Lý do" }),
      "Bản thử nghiệm hệ thống",
    );
    await user.click(screen.getByRole("button", { name: "Xác nhận" }));
    await waitFor(() =>
      expect(publicWorkAdminApi.transition).toHaveBeenCalledWith(
        work.id,
        "archive",
        2,
        "Bản thử nghiệm hệ thống",
      ),
    );
  });

  it("keeps unsaved edits open while filtering the list", async () => {
    const user = userEvent.setup();
    vi.mocked(publicWorkAdminApi.list).mockImplementation(async (filters) => ({
      success: true,
      data: filters?.query
        ? [{ ...work, id: "another-work", title: "Tác phẩm khác" }]
        : [work],
      meta: { page: 1, pageSize: 20, total: 1 },
    }));
    render(<PublicWorkEditor />, { wrapper });

    const title = await screen.findByLabelText("Tiêu đề công khai");
    await waitFor(() =>
      expect((title as HTMLInputElement).value).toBe(work.title),
    );
    await user.type(title, " đang sửa");
    await user.type(screen.getByLabelText("Tìm tác phẩm"), "khác");
    await screen.findByRole("button", { name: /Tác phẩm khác/ });
    expect((title as HTMLInputElement).value).toBe(
      "Bản mẫu công khai đang sửa",
    );
    expect(publicWorkAdminApi.get).not.toHaveBeenCalledWith("another-work");
  });

  it("preserves an unsaved public title when work details are refetched", async () => {
    const client = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
    const user = userEvent.setup();
    render(
      <QueryClientProvider client={client}>
        <PublicWorkEditor initialSelectedId={work.id} />
      </QueryClientProvider>,
    );
    const title = await screen.findByLabelText("Tiêu đề công khai");
    await waitFor(() =>
      expect((title as HTMLInputElement).value).toBe(work.title),
    );
    await user.clear(title);
    await user.type(title, "Tiêu đề công khai đang chỉnh sửa");
    vi.mocked(publicWorkAdminApi.get).mockResolvedValue({
      ...work,
      version: 3,
    });

    await act(async () => {
      await client.invalidateQueries({
        queryKey: ["admin", "public-work", work.id],
      });
    });
    await waitFor(() => {
      expect(
        client.getQueryData<PublicWorkEditorData>([
          "admin",
          "public-work",
          work.id,
        ])?.version,
      ).toBe(3);
    });
    await act(async () => {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    });

    await waitFor(() => {
      expect((title as HTMLInputElement).value).toBe(
        "Tiêu đề công khai đang chỉnh sửa",
      );
    });
    client.clear();
  });

  it("shows the selected cover in the editor without opening page preview", async () => {
    const relation = await publicWorkAdminApi.attachMedia(
      work.id,
      "asset-1",
      0,
    );
    vi.mocked(publicWorkAdminApi.media).mockResolvedValue([
      { ...relation, derivativeStatus: "READY" },
    ]);
    const previewData = await publicWorkAdminApi.preview(work.id);
    vi.mocked(publicWorkAdminApi.preview).mockResolvedValue({
      ...previewData,
      media: [
        {
          id: relation.id,
          kind: "VIDEO",
          sortOrder: 0,
          caption: null,
          altText: null,
          url: "/video.mp4",
          mimeType: "video/mp4",
          width: 1280,
          height: 720,
          durationMs: 12000,
          isThumbnail: false,
          posterUrl: "/cover.jpg",
          controlsPreset: "FULL",
          fitMode: "CONTAIN",
          autoplay: false,
          loop: false,
          muted: false,
        },
      ],
    });
    const user = userEvent.setup();
    render(<PublicWorkEditor />, { wrapper });
    await user.click(
      await screen.findByRole("button", { name: /Bản mẫu công khai/ }),
    );
    await user.click(
      await screen.findByRole("button", { name: "Dùng khung video làm bìa" }),
    );
    expect(
      (
        await screen.findByRole("img", { name: "Ảnh bìa đã chọn" })
      ).getAttribute("src"),
    ).toMatch(/\/cover\.jpg$/);
    expect(
      screen
        .getByRole("button", { name: "Đã chọn làm bìa" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("previews a video with the user gallery rather than an image element", async () => {
    vi.mocked(publicWorkAdminApi.preview).mockResolvedValue({
      slug: work.slug,
      title: work.title,
      shortDescription: work.shortDescription,
      fullDescription: work.fullDescription,
      authorDisplayName: work.authorDisplayName,
      categoryName: work.categoryName,
      canPublish: true,
      media: [
        {
          id: "video-preview",
          kind: "VIDEO",
          sortOrder: 0,
          caption: "Video preview",
          altText: null,
          url: "/api/v1/public/works/video/media/preview",
          mimeType: "video/mp4",
          width: 1280,
          height: 720,
          durationMs: 12000,
          isThumbnail: true,
          posterUrl: "/poster.jpg",
          controlsPreset: "FULL",
          fitMode: "CONTAIN",
          autoplay: false,
          loop: false,
          muted: false,
        },
      ],
    });
    const user = userEvent.setup();
    render(<PublicWorkEditor />, { wrapper });
    await user.click(
      await screen.findByRole("button", { name: /Bản mẫu công khai/ }),
    );
    await user.click(screen.getByRole("button", { name: "Xem trước" }));
    await screen.findByRole("region", { name: "Thư viện nội dung đề cử" });
    expect(document.querySelector("video")).not.toBeNull();
    expect(
      document.querySelector(
        'img[src="/api/v1/public/works/video/media/preview"]',
      ),
    ).toBeNull();
  });

  it("reuses an existing tag instead of creating a duplicate", async () => {
    const tag = {
      id: "abca872b-71ac-4661-b1d1-37674359655f",
      name: "Video thương hiệu",
      slug: "video-thuong-hieu",
      isActive: true,
    };
    vi.mocked(publicWorkAdminApi.tags).mockResolvedValue([tag]);
    const user = userEvent.setup();
    render(<PublicWorkEditor />, { wrapper });
    await user.click(
      await screen.findByRole("button", { name: /Bản mẫu công khai/ }),
    );
    await user.type(screen.getByLabelText("Tên thẻ mới"), "Video thương hiệu");
    await user.click(screen.getByRole("button", { name: /Dùng thẻ có sẵn/ }));
    expect(publicWorkAdminApi.createTag).not.toHaveBeenCalled();
    expect(
      screen
        .getByRole("button", { name: tag.name })
        .getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("opens a publication directly from its canonical admin route", async () => {
    render(<PublicWorkEditor initialSelectedId={work.id} />, { wrapper });

    expect(await screen.findByLabelText("Tiêu đề công khai")).toBeTruthy();
    expect(publicWorkAdminApi.get).toHaveBeenCalledWith(work.id);
    expect(screen.getByText(`/works/${work.id}`)).toBeTruthy();
  });

  it("reuses locked dossier fields and does not offer a second upload", async () => {
    const user = userEvent.setup();
    render(<PublicWorkEditor />, { wrapper });
    await user.click(
      await screen.findByRole("button", { name: /Bản mẫu công khai/ }),
    );

    expect(
      await screen.findByText("Dữ liệu hồ sơ gốc · Phiên bản 1"),
    ).toBeTruthy();
    expect(screen.queryByTestId("media-uploader")).toBeNull();
    expect(screen.getByText(`/works/${work.id}`)).toBeTruthy();
    expect(
      screen.queryByRole("textbox", { name: "Đường dẫn công khai" }),
    ).toBeNull();
    expect(screen.queryByText(/20 MB/)).toBeNull();
    expect(screen.getByText("Tài liệu tác phẩm đã nộp")).toBeTruthy();
    expect(screen.getByText(/Không cần tải lại tệp/)).toBeTruthy();
    expect(screen.getByText("Chưa có thẻ phân loại khả dụng.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Dùng tiêu đề này" }));
    expect(
      (screen.getByLabelText("Tiêu đề công khai") as HTMLInputElement).value,
    ).toBe("Tiêu đề đã nộp");
  });

  it("masks legacy dossier codes and creates the first tag inline", async () => {
    vi.mocked(publicWorkAdminApi.tags)
      .mockResolvedValueOnce([])
      .mockResolvedValue([
        {
          id: "abca872b-71ac-4661-b1d1-37674359655f",
          name: "Video thương hiệu",
          slug: "video-thuong-hieu",
          isActive: true,
        },
      ]);
    const user = userEvent.setup();
    render(<PublicWorkEditor />, { wrapper });

    expect(await screen.findByText("THV-2026-0042")).toBeTruthy();
    expect(screen.queryByText("CNS-2026-0042")).toBeNull();
    expect(screen.queryByText("TMI-2026-0042")).toBeNull();
    await user.click(
      await screen.findByRole("button", { name: /Bản mẫu công khai/ }),
    );
    await user.type(screen.getByLabelText("Tên thẻ mới"), "Video thương hiệu");
    await user.click(screen.getByRole("button", { name: "Tạo thẻ" }));

    await waitFor(() =>
      expect(publicWorkAdminApi.createTag).toHaveBeenCalledWith({
        name: "Video thương hiệu",
        slug: "video-thuong-hieu",
        isActive: true,
      }),
    );
    expect(await screen.findByText("Video thương hiệu")).toBeTruthy();
  });

  it("explains pending derivative processing in Vietnamese", async () => {
    vi.mocked(publicWorkAdminApi.media).mockResolvedValueOnce([
      {
        id: "relation-video",
        mediaAssetId: "asset-video",
        mediaKind: "VIDEO",
        sortOrder: 0,
        caption: "Video source",
        altText: null,
        derivativeStatus: "PENDING",
        derivativeMimeType: null,
        derivativeWidth: null,
        derivativeHeight: null,
        durationMs: null,
        attemptCount: 0,
        failureCode: null,
        posterMediaAssetId: null,
        videoControlsPreset: "FULL",
        videoFitMode: "CONTAIN",
        videoQualityProfile: "BALANCED",
        videoMaxWidth: 1280,
        videoAutoplay: false,
        videoLoop: false,
        videoMuted: false,
      },
    ]);
    const user = userEvent.setup();
    render(<PublicWorkEditor />, { wrapper });
    await user.click(await screen.findByRole("button", { name: /Bản mẫu/ }));

    expect(await screen.findByText("Đang chờ xử lý")).toBeTruthy();
    expect(screen.getByText(/Tự động cập nhật trạng thái/)).toBeTruthy();
    expect(
      screen
        .getByText("Đang chờ xử lý")
        .querySelector(".auth-activity-spinner"),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("button", { name: "Chưa thể chọn video làm bìa" })
        .hasAttribute("disabled"),
    ).toBe(true);
    expect(
      screen
        .getByRole("button", { name: "Đang xử lý video…" })
        .hasAttribute("disabled"),
    ).toBe(true);
  });

  it("allows a failed video derivative to be retried without changing settings", async () => {
    vi.mocked(publicWorkAdminApi.media).mockResolvedValueOnce([
      {
        id: "relation-video",
        mediaAssetId: "asset-video",
        mediaKind: "VIDEO",
        sortOrder: 0,
        caption: "Video source",
        altText: null,
        derivativeStatus: "FAILED",
        derivativeMimeType: null,
        derivativeWidth: null,
        derivativeHeight: null,
        durationMs: null,
        attemptCount: 5,
        failureCode: "PROVIDER_UNAVAILABLE",
        posterMediaAssetId: null,
        videoControlsPreset: "FULL",
        videoFitMode: "CONTAIN",
        videoQualityProfile: "BALANCED",
        videoMaxWidth: 1280,
        videoAutoplay: false,
        videoLoop: false,
        videoMuted: false,
      },
    ]);
    const user = userEvent.setup();
    render(<PublicWorkEditor />, { wrapper });
    await user.click(await screen.findByRole("button", { name: /Bản mẫu/ }));

    expect(
      await screen.findByText(/Dịch vụ xử lý video tạm thời không khả dụng/),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("button", { name: "Chưa thể chọn video làm bìa" })
        .hasAttribute("disabled"),
    ).toBe(true);

    await user.click(
      await screen.findByRole("button", { name: "Thử xử lý lại" }),
    );

    await waitFor(() =>
      expect(publicWorkAdminApi.configureVideo).toHaveBeenCalledWith(
        work.id,
        "relation-video",
        {
          posterMediaAssetId: null,
          controlsPreset: "FULL",
          fitMode: "CONTAIN",
          qualityProfile: "BALANCED",
          maxWidth: 1280,
          autoplay: false,
          loop: false,
          muted: false,
        },
      ),
    );
  });

  it("explains a provider-rejected video without calling it a temporary outage", async () => {
    vi.mocked(publicWorkAdminApi.media).mockResolvedValueOnce([
      {
        id: "relation-video",
        mediaAssetId: "asset-video",
        mediaKind: "VIDEO",
        sortOrder: 0,
        caption: "Video source",
        altText: null,
        derivativeStatus: "FAILED",
        derivativeMimeType: null,
        derivativeWidth: null,
        derivativeHeight: null,
        durationMs: null,
        attemptCount: 1,
        failureCode: "PROVIDER_REJECTED",
        posterMediaAssetId: null,
        videoControlsPreset: "FULL",
        videoFitMode: "CONTAIN",
        videoQualityProfile: "BALANCED",
        videoMaxWidth: 1280,
        videoAutoplay: false,
        videoLoop: false,
        videoMuted: false,
      },
    ]);
    render(<PublicWorkEditor />, { wrapper });
    await screen.findByRole("button", { name: /Bản mẫu/ });
    expect(
      await screen.findByText(/Quản trị viên cần kiểm tra lỗi Cloudinary/),
    ).toBeTruthy();
  });

  it("offers signed dossier source media for explicit publication preparation", async () => {
    vi.mocked(publicWorkAdminApi.mediaCandidates).mockResolvedValueOnce([
      {
        mediaAssetId: "asset-1",
        kind: "VIDEO",
        title: "Video source",
        filename: "source.mp4",
        mimeType: "video/mp4",
        bytes: 35 * 1024 * 1024,
        width: 1920,
        height: 1080,
        durationMs: 12000,
        evidenceRole: "PRIMARY_WORK",
        accessScope: "PUBLIC_PREVIEW",
        alreadyAttached: false,
      },
    ]);
    const user = userEvent.setup();
    render(<PublicWorkEditor />, { wrapper });
    await user.click(
      await screen.findByRole("button", { name: /Bản mẫu công khai/ }),
    );
    const sourceRow = (await screen.findByText("Video source")).closest("li");
    expect(sourceRow).not.toBeNull();
    expect(within(sourceRow!).getByText(/35 MB/)).toBeTruthy();
    await user.click(
      within(sourceRow!).getByRole("button", { name: "Chọn để công bố" }),
    );
    await waitFor(() =>
      expect(publicWorkAdminApi.attachMedia).toHaveBeenCalledWith(
        work.id,
        "asset-1",
        0,
        { caption: "Video source", altText: undefined },
      ),
    );
  });

  it("allows a ready video frame to be selected as the public cover", async () => {
    vi.mocked(publicWorkAdminApi.media).mockResolvedValueOnce([
      {
        id: "relation-video",
        mediaAssetId: "asset-video",
        mediaKind: "VIDEO",
        sortOrder: 0,
        caption: "Video source",
        altText: null,
        derivativeStatus: "READY",
        derivativeMimeType: "video/mp4",
        derivativeWidth: 1280,
        derivativeHeight: 720,
        durationMs: 12000,
        attemptCount: 1,
        failureCode: null,
        posterMediaAssetId: null,
        videoControlsPreset: "FULL",
        videoFitMode: "CONTAIN",
        videoQualityProfile: "BALANCED",
        videoMaxWidth: 1280,
        videoAutoplay: false,
        videoLoop: false,
        videoMuted: false,
      },
    ]);
    const user = userEvent.setup();
    render(<PublicWorkEditor />, { wrapper });
    await user.click(
      await screen.findByRole("button", { name: /Bản mẫu công khai/ }),
    );

    await user.click(
      await screen.findByRole("button", {
        name: "Dùng khung video làm bìa",
      }),
    );
    expect(
      screen.getByRole("button", { name: "Đã chọn làm bìa" }),
    ).toBeTruthy();
  });

  it("requires confirmation before preparing private dossier evidence", async () => {
    vi.mocked(publicWorkAdminApi.mediaCandidates).mockResolvedValueOnce([
      {
        mediaAssetId: "private-asset",
        kind: "DOCUMENT",
        title: "Identity document",
        filename: "identity.pdf",
        mimeType: "application/pdf",
        bytes: 1024,
        width: null,
        height: null,
        durationMs: null,
        evidenceRole: "IDENTITY_DOCUMENT",
        accessScope: "PRIVATE",
        alreadyAttached: false,
      },
    ]);
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    const user = userEvent.setup();
    render(<PublicWorkEditor />, { wrapper });
    await user.click(
      await screen.findByRole("button", { name: /Bản mẫu công khai/ }),
    );
    const privateRow = (await screen.findByText("Identity document")).closest(
      "li",
    );
    expect(privateRow).not.toBeNull();
    await user.click(within(privateRow!).getByRole("button"));
    expect(confirm).toHaveBeenCalledOnce();
    expect(publicWorkAdminApi.attachMedia).not.toHaveBeenCalled();
    confirm.mockRestore();
  });

  it("validates metadata and saves the server version contract", async () => {
    const user = userEvent.setup();
    render(<PublicWorkEditor />, { wrapper });

    await user.click(
      await screen.findByRole("button", { name: /Bản mẫu công khai/ }),
    );
    const title = await screen.findByLabelText("Tiêu đề công khai");
    await user.clear(title);
    await user.type(title, "x");
    await user.click(screen.getByRole("button", { name: "Lưu thay đổi" }));
    expect(
      await screen.findByText("Tiêu đề cần ít nhất 3 ký tự."),
    ).toBeTruthy();
    expect(publicWorkAdminApi.update).not.toHaveBeenCalled();

    await user.clear(title);
    await user.type(title, "Tác phẩm đã biên tập");
    await user.click(screen.getByRole("button", { name: "Lưu thay đổi" }));
    await waitFor(() => expect(publicWorkAdminApi.update).toHaveBeenCalled());
    expect(
      vi.mocked(publicWorkAdminApi.update).mock.calls[0]?.[1],
    ).toMatchObject({
      expectedVersion: 2,
      title: "Tác phẩm đã biên tập",
    });
  });

  it("warns on unsaved changes and renders only the preview projection", async () => {
    const user = userEvent.setup();
    render(<PublicWorkEditor />, { wrapper });
    await user.click(
      await screen.findByRole("button", { name: /Bản mẫu công khai/ }),
    );
    const title = await screen.findByLabelText("Tiêu đề công khai");
    await user.type(title, " mới");

    const unload = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(unload);
    expect(unload.defaultPrevented).toBe(true);

    await user.click(screen.getByRole("button", { name: "Xem trước" }));
    expect(await screen.findByText(work.shortDescription)).toBeTruthy();
    expect(
      screen.getByText("Bản xem trước có thay đổi chưa lưu."),
    ).toBeTruthy();
    expect(
      screen.queryByRole("link", { name: "Mở trang khách đang thấy" }),
    ).toBeNull();
    expect(
      screen
        .getByRole("link", { name: /Xem và kiểm tra bằng xác lập/ })
        .getAttribute("href"),
    ).toBe("/verify/CNS-2026-0001");
    expect(
      screen.queryByText("25e0f889-e4af-499b-ab13-a51ba398375a"),
    ).toBeNull();
    expect(screen.getByRole("button", { name: "Xem bản mobile" })).toBeTruthy();
  });

  it("surfaces an optimistic concurrency conflict", async () => {
    vi.mocked(publicWorkAdminApi.update).mockRejectedValueOnce(
      new ApiError("Version conflict", "PUBLIC_WORK_VERSION_CONFLICT", 409),
    );
    const user = userEvent.setup();
    render(<PublicWorkEditor />, { wrapper });
    await user.click(
      await screen.findByRole("button", { name: /Bản mẫu công khai/ }),
    );
    const title = await screen.findByLabelText("Tiêu đề công khai");
    await user.type(title, " mới");
    await user.click(screen.getByRole("button", { name: "Lưu thay đổi" }));
    expect(
      await screen.findByText(/Tác phẩm đã được người khác cập nhật/),
    ).toBeTruthy();
  });

  it("deletes a draft only after confirmation and sends its current version", async () => {
    const user = userEvent.setup();
    render(<PublicWorkEditor />, { wrapper });

    await screen.findByRole("button", { name: /Bản mẫu công khai/ });
    await user.click(screen.getByRole("button", { name: "Xóa bản nháp" }));

    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByText(
        /Hồ sơ nguồn, người gửi, tài liệu và bản scan vẫn được giữ nguyên/,
      ),
    ).toBeTruthy();
    await user.click(
      within(dialog).getByRole("button", { name: "Xóa bản nháp" }),
    );

    await waitFor(() =>
      expect(publicWorkAdminApi.deleteDraft).toHaveBeenCalledWith(
        work.id,
        work.version,
      ),
    );
  });

  it("does not offer draft deletion for published works", async () => {
    const published = { ...work, publicationStatus: "PUBLISHED" as const };
    vi.mocked(publicWorkAdminApi.list).mockResolvedValue({
      success: true,
      data: [published],
      meta: { page: 1, pageSize: 50, total: 1 },
    });
    vi.mocked(publicWorkAdminApi.get).mockResolvedValue(published);
    render(<PublicWorkEditor />, { wrapper });

    await screen.findByRole("button", { name: /Bản mẫu công khai/ });

    expect(
      screen.queryByRole("button", {
        name: "Xóa bản nháp",
      }),
    ).toBeNull();
  });

  it.each([
    ["PUBLIC", "Khách có thể tìm thấy tác phẩm trong danh mục.", true],
    ["UNLISTED", "Khách cần có liên kết để mở tác phẩm.", true],
    ["PRIVATE", "Khách chưa thể mở tác phẩm.", false],
  ] as const)(
    "shows guest access for a saved %s publication",
    async (visibility, message, accessible) => {
      const user = userEvent.setup();
      vi.mocked(publicWorkAdminApi.get).mockResolvedValue({
        ...work,
        publicationStatus: "PUBLISHED",
        visibility,
        publishedAt: "2026-11-27T01:00:00Z",
      });
      render(<PublicWorkEditor />, { wrapper });
      await user.click(
        await screen.findByRole("button", { name: /Bản mẫu công khai/ }),
      );
      await user.click(screen.getByRole("button", { name: "Xem trước" }));
      expect(screen.getByText(message)).toBeDefined();
      const guestLink = screen.queryByRole("link", {
        name: "Mở trang khách đang thấy",
      });
      expect(guestLink?.getAttribute("href") ?? null).toBe(
        accessible ? "/works/ban-mau" : null,
      );
    },
  );

  it("guides a data manager from an empty publication list to historical records", async () => {
    vi.mocked(publicWorkAdminApi.list).mockResolvedValue({
      success: true,
      data: [],
      meta: { page: 1, pageSize: 50, total: 0 },
    });
    render(<PublicWorkEditor managerMode />, { wrapper });

    expect(
      (
        await screen.findByRole("link", { name: "Bổ sung hồ sơ cũ" })
      ).getAttribute("href"),
    ).toBe("/data-manager?area=historical-records");
  });

  it("keeps the empty state after deleting the last draft", async () => {
    let listCalls = 0;
    vi.mocked(publicWorkAdminApi.list).mockImplementation(async () => {
      listCalls += 1;
      return {
        success: true,
        data: listCalls === 1 ? [work] : [],
        meta: { page: 1, pageSize: 50, total: listCalls === 1 ? 1 : 0 },
      };
    });
    const user = userEvent.setup();
    render(<PublicWorkEditor managerMode />, { wrapper });

    await user.click(
      await screen.findByRole("button", { name: "Xóa bản nháp" }),
    );
    const dialog = await screen.findByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: "Xóa bản nháp" }),
    );

    expect(
      await screen.findByRole("link", { name: "Bổ sung hồ sơ cũ" }),
    ).toBeTruthy();
  });
});
