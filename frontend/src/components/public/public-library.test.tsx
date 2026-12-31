import {
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { createElement, StrictMode } from "react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from "vitest";

import { PublicLibrary } from "@/components/public/public-library";
import { PublicWorkCard } from "@/components/public/public-work-card";
import { publicApi } from "@/lib/api/client";
import type { PublicCatalogWork } from "@/lib/api/types";

vi.mock("@/lib/api/client", () => ({
  publicApi: {
    autocomplete: vi.fn(),
    categories: vi.fn(),
    featuredWorks: vi.fn(),
    tags: vi.fn(),
    works: vi.fn(),
  },
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    const imageProps = { ...props };
    delete imageProps.fill;
    delete imageProps.unoptimized;
    return createElement("img", imageProps);
  },
}));

const work: PublicCatalogWork = {
  id: "25324c61-89fd-44c2-b803-67d8cf5f203e",
  slug: "di-san-so",
  title: "Di sản số",
  shortDescription: "Mô tả công khai đã được biên tập an toàn.",
  authorDisplayName: "CNS Studio",
  categoryName: "Nghệ thuật số",
  categorySlug: "nghe-thuat-so",
  tags: [{ name: "Đương đại", slug: "duong-dai" }],
  publishedAt: "2026-07-31T10:00:00Z",
  isFeatured: false,
  thumbnailUrl: "https://cdn.example.test/public/work.webp",
  thumbnailAltText: "Tác phẩm nghệ thuật số",
};

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const categoriesFixture = [
  {
    id: "e02bb168-d32a-4ce5-8e2a-bfeef3788bb3",
    parentId: null,
    code: "DIGITAL_ART",
    name: "Nghệ thuật số",
    slug: "nghe-thuat-so",
    description: null,
    assetCount: 1,
  },
];

const tagsFixture = [
  {
    id: "44ecb5a4-41b5-4c99-892b-8c0757af1c68",
    name: "Đương đại",
    slug: "duong-dai",
    isActive: true,
  },
];

beforeEach(() => {
  vi.mocked(publicApi.autocomplete).mockResolvedValue([]);
  vi.mocked(publicApi.works).mockResolvedValue({
    success: true,
    data: [work],
    meta: { page: 2, pageSize: 12, total: 13 },
  });
  vi.mocked(publicApi.featuredWorks).mockResolvedValue([work]);
  vi.mocked(publicApi.categories).mockResolvedValue(categoriesFixture);
  vi.mocked(publicApi.tags).mockResolvedValue(tagsFixture);
});

afterEach(() => {
  window.history.replaceState(null, "");
  vi.resetAllMocks();
});

describe("PublicLibrary", () => {
  it("abandons the previous album and featured request and never reuses a late result", async () => {
    const pending =
      Promise.withResolvers<Awaited<ReturnType<typeof publicApi.works>>>();
    const banners = Promise.withResolvers<(typeof work)[]>();
    const api = vi.mocked(publicApi.works).mockReturnValueOnce(pending.promise);
    const featured = vi
      .mocked(publicApi.featuredWorks)
      .mockReturnValueOnce(banners.promise);
    const { rerender } = render(<PublicLibrary page={1} />, { wrapper });
    await waitFor(() => expect(featured).toHaveBeenCalledTimes(1));
    rerender(<PublicLibrary query="di sản" page={1} />);
    await screen.findByText("Di sản số");
    expect(api.mock.calls[0]?.[1]?.aborted).toBe(true);
    expect(featured.mock.calls[0]?.[1]?.aborted).toBe(true);
    const old = { ...work, title: "Kết quả cũ" };
    await act(async () => {
      pending.resolve({
        success: true,
        data: [old],
        meta: { page: 1, pageSize: 12, total: 1 },
      });
      banners.resolve([old]);
    });
    expect(screen.queryByText(old.title)).toBeNull();
    rerender(<PublicLibrary page={1} />);
    await waitFor(() => expect(api).toHaveBeenCalledTimes(3));
    expect(featured).toHaveBeenCalledTimes(2);
    expect(screen.queryByText(old.title)).toBeNull();
  });
  it("rechecks both warm sections when returning from a filter without a tile click", async () => {
    const meta = { page: 1, pageSize: 12, total: 1 };
    const original = {
      requestedAt: Date.now(),
      works: { success: true as const, data: [work], meta },
      featured: [work],
    };
    const filtered = {
      requestedAt: Date.now(),
      works: { success: true as const, data: [], meta: { ...meta, total: 0 } },
    };
    const album =
      Promise.withResolvers<Awaited<ReturnType<typeof publicApi.works>>>();
    const banner = Promise.withResolvers<PublicCatalogWork[]>();
    vi.mocked(publicApi.works).mockReturnValueOnce(album.promise);
    vi.mocked(publicApi.featuredWorks).mockReturnValueOnce(banner.promise);
    const first = <PublicLibrary page={1} initialData={original} />;
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const { rerender } = render(first, {
      wrapper: ({ children }) => (
        <StrictMode>
          <QueryClientProvider client={client}>{children}</QueryClientProvider>
        </StrictMode>
      ),
    });
    expect(screen.getAllByText(work.title)).toHaveLength(2);
    await screen.findByRole("option", { name: "Nghệ thuật số" });
    expect(publicApi.works).not.toHaveBeenCalled();
    expect(publicApi.featuredWorks).not.toHaveBeenCalled();
    rerender(<PublicLibrary page={1} query="khác" initialData={filtered} />);
    await screen.findByText("Chưa tìm thấy đề cử phù hợp");
    expect(publicApi.works).not.toHaveBeenCalled();
    expect(publicApi.featuredWorks).not.toHaveBeenCalled();
    rerender(first);
    expect(screen.queryAllByText(work.title)).toHaveLength(0);
    await waitFor(() => expect(publicApi.works).toHaveBeenCalledTimes(1));
    expect(publicApi.featuredWorks).toHaveBeenCalledTimes(1);
    banner.resolve([]);
    album.reject(new Error("offline"));
    await screen.findByText("Chưa thể tải danh sách đề cử");
    expect(screen.queryAllByText(work.title)).toHaveLength(0);
  });

  it("does not scroll to results when interacting with the search field", async () => {
    const user = userEvent.setup();
    render(<PublicLibrary page={2} />, { wrapper });
    const heading = await screen.findByRole("heading", {
      name: "Tất cả tác phẩm",
    });
    const scroll = vi.fn();
    heading.scrollIntoView = scroll;
    const field = screen.getByLabelText("Tìm đề cử");
    await user.click(field);
    expect(document.activeElement).toBe(field);
    expect(scroll).not.toHaveBeenCalled();
  });

  it.each(["offline", "tab", "overlap"])(
    "masks a warm album and checks it once on return (%s)",
    async (cause) => {
      const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
      const meta = { page: 1, pageSize: 12, total: 1 };
      const pending =
        Promise.withResolvers<Awaited<ReturnType<typeof publicApi.works>>>();
      vi.mocked(publicApi.works).mockReturnValueOnce(pending.promise);
      vi.mocked(publicApi.featuredWorks).mockResolvedValueOnce([]);
      const visibility = (value: boolean) => {
        hidden.mockReturnValue(value);
        fireEvent(document, new Event("visibilitychange"));
      };
      try {
        render(
          <PublicLibrary
            page={1}
            initialData={{
              requestedAt: Date.now(),
              works: { success: true, data: [work], meta },
              featured: [work],
            }}
          />,
          { wrapper },
        );
        expect(screen.getAllByText(work.title)).toHaveLength(2);
        if (cause !== "offline") visibility(true);
        if (cause !== "tab") fireEvent(window, new Event("offline"));
        expect(screen.queryAllByText(work.title)).toHaveLength(0);
        if (cause !== "tab") {
          expect(screen.getByText(/Chưa có kết nối/)).toBeTruthy();
          fireEvent(window, new Event("online"));
        }
        if (cause === "overlap") expect(publicApi.works).not.toHaveBeenCalled();
        if (cause !== "offline") visibility(false);
        await waitFor(() => expect(publicApi.works).toHaveBeenCalledTimes(1));
        expect(screen.queryAllByText(work.title)).toHaveLength(0);
        pending.resolve({
          success: true,
          data: [],
          meta: { ...meta, total: 0 },
        });
        await screen.findByText("Chưa có tác phẩm nào được công bố");
        expect(publicApi.featuredWorks).toHaveBeenCalledTimes(1);
        expect(screen.queryAllByText(work.title)).toHaveLength(0);
      } finally {
        hidden.mockRestore();
        onlineManager.setOnline(true);
      }
    },
  );

  it("discards a pending filtered response across a tab switch", async () => {
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
    const late =
      Promise.withResolvers<Awaited<ReturnType<typeof publicApi.works>>>();
    const api = vi
      .mocked(publicApi.works)
      .mockReturnValueOnce(late.promise)
      .mockRejectedValueOnce(new Error("timeout"));
    try {
      render(<PublicLibrary page={1} query="di sản" />, { wrapper });
      await waitFor(() => expect(api).toHaveBeenCalledTimes(1));
      hidden.mockReturnValue(true);
      fireEvent(document, new Event("visibilitychange"));
      expect(api.mock.calls[0]?.[1]?.aborted).toBe(true);
      hidden.mockReturnValue(false);
      fireEvent(document, new Event("visibilitychange"));
      await screen.findByText("Chưa thể tải danh sách đề cử");
      await act(async () =>
        late.resolve({
          success: true,
          data: [work],
          meta: { page: 1, pageSize: 12, total: 1 },
        }),
      );
      expect(screen.queryByText(work.title)).toBeNull();
      expect(api).toHaveBeenCalledTimes(2);
      expect(publicApi.featuredWorks).not.toHaveBeenCalled();
    } finally {
      hidden.mockRestore();
    }
  });
  it("conceals a persisted snapshot and checks both lists on restore", async () => {
    const meta = { page: 1, pageSize: 12, total: 1 };
    const pending =
      Promise.withResolvers<Awaited<ReturnType<typeof publicApi.works>>>();
    vi.mocked(publicApi.works).mockReturnValueOnce(pending.promise);
    vi.mocked(publicApi.featuredWorks).mockResolvedValueOnce([]);
    render(
      <PublicLibrary
        page={1}
        initialData={{
          works: { success: true, data: [work], meta },
          featured: [work],
        }}
      />,
      { wrapper },
    );
    const dispatch = (name: string, persisted: boolean) =>
      act(() => {
        window.dispatchEvent(new PageTransitionEvent(name, { persisted }));
      });
    dispatch("pageshow", false);
    expect(screen.getAllByText("Di sản số")).toHaveLength(2);
    expect(publicApi.works).not.toHaveBeenCalled();
    dispatch("pagehide", true);
    expect(screen.queryByText("Di sản số")).toBeNull();
    dispatch("pageshow", true);
    await waitFor(() => expect(publicApi.works).toHaveBeenCalledTimes(1));
    expect(publicApi.featuredWorks).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Di sản số")).toBeNull();
    pending.resolve({ success: true, data: [], meta: { ...meta, total: 0 } });
    expect(
      await screen.findByText("Chưa có tác phẩm nào được công bố"),
    ).toBeTruthy();
  });
  it("keeps the previous page hidden while disconnected and reloads it on reconnect", async () => {
    window.history.replaceState(
      {
        thvWork: {
          path: "/works/di-san-so",
          layout: "catalog-album-tile",
          top: 120,
        },
      },
      "",
    );
    onlineManager.setOnline(false);
    try {
      const meta = { page: 2, pageSize: 12, total: 13 };
      vi.mocked(publicApi.works).mockResolvedValueOnce({
        success: true,
        data: [],
        meta: { ...meta, total: 12 },
      });
      render(
        <PublicLibrary
          page={2}
          query="video"
          initialData={{ works: { success: true, data: [work], meta } }}
        />,
        { wrapper },
      );
      expect(screen.queryByText("Di sản số")).toBeNull();
      expect(screen.getByText(/Chưa có kết nối/)).toBeTruthy();
      expect(publicApi.works).not.toHaveBeenCalled();
      onlineManager.setOnline(true);
      const first = await screen.findByRole("link", { name: "Về trang đầu" });
      expect(first.getAttribute("href")).toBe("/works?query=video");
      expect(publicApi.works).toHaveBeenCalledTimes(1);
    } finally {
      onlineManager.setOnline(true);
    }
  });
  it("checks both projections on return before showing cached cards and focuses results for a missing work", async () => {
    window.history.replaceState(
      {
        thvWork: {
          path: "/works/di-san-so",
          layout: "catalog-album-tile",
          top: 120,
        },
        other: 1,
      },
      "",
    );
    const pending =
      Promise.withResolvers<Awaited<ReturnType<typeof publicApi.works>>>();
    vi.mocked(publicApi.works).mockReturnValueOnce(pending.promise);
    vi.mocked(publicApi.featuredWorks).mockResolvedValueOnce([]);
    const meta = { page: 1, pageSize: 12, total: 1 };
    render(
      <PublicLibrary
        initialData={{
          works: { success: true, data: [work], meta },
          featured: [work],
        }}
        page={1}
      />,
      { wrapper },
    );
    expect(screen.queryByText("Di sản số")).toBeNull();
    await waitFor(() =>
      expect(publicApi.featuredWorks).toHaveBeenCalledTimes(1),
    );
    pending.resolve({ success: true, data: [], meta: { ...meta, total: 0 } });
    await screen.findByText("Chưa có tác phẩm nào được công bố");
    await waitFor(() =>
      expect(document.activeElement?.id).toBe("catalog-results-heading"),
    );
    expect(window.history.state).toEqual({ other: 1 });
    expect(publicApi.works).toHaveBeenCalledTimes(1);
  });

  it("does not fall back to the previous page when rechecking a work fails", async () => {
    window.history.replaceState(
      {
        thvWork: {
          path: "/works/di-san-so",
          layout: "catalog-album-tile",
          top: 120,
        },
      },
      "",
    );
    vi.mocked(publicApi.works).mockRejectedValueOnce(new Error("offline"));
    render(
      <PublicLibrary
        initialData={{
          works: {
            success: true,
            data: [work],
            meta: { page: 2, pageSize: 12, total: 13 },
          },
        }}
        page={2}
      />,
      { wrapper },
    );
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByText("Di sản số")).toBeNull();
    expect(
      screen.queryByRole("navigation", { name: "Phân trang đề cử" }),
    ).toBeNull();
    expect(publicApi.featuredWorks).not.toHaveBeenCalled();
  });
  it("removes only one applied filter, resets the page and synchronizes fields on navigation", async () => {
    const { rerender } = render(
      <PublicLibrary
        page={2}
        query="di sản"
        category="nghe-thuat-so"
        tag="duong-dai"
        publishedFrom="2026-03-01"
        sort="popular"
      />,
      { wrapper },
    );
    const link = await screen.findByRole("link", {
      name: "Bỏ danh mục Nghệ thuật số",
    });
    expect(
      Object.fromEntries(
        new URL((link as HTMLAnchorElement).href).searchParams,
      ),
    ).toEqual({
      query: "di sản",
      tag: "duong-dai",
      publishedFrom: "2026-03-01",
      sort: "popular",
    });
    expect(screen.getByRole("link", { name: "Bỏ thẻ Đương đại" })).toBeTruthy();
    rerender(<PublicLibrary page={1} sort="newest" />);
    for (const field of ["Tìm đề cử", "Từ ngày", "Danh mục", "Thẻ chủ đề"])
      expect((screen.getByLabelText(field) as HTMLInputElement).value).toBe("");
    expect((screen.getByLabelText("Sắp xếp") as HTMLSelectElement).value).toBe(
      "newest",
    );
  });

  it("does not suggest clearing filters for an empty library", async () => {
    vi.mocked(publicApi.works).mockResolvedValueOnce({
      success: true,
      data: [],
      meta: { page: 1, pageSize: 12, total: 0 },
    });
    vi.mocked(publicApi.featuredWorks).mockResolvedValueOnce([]);
    render(<PublicLibrary page={1} />, { wrapper });
    expect(
      await screen.findByText("Chưa có tác phẩm nào được công bố"),
    ).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Xóa bộ lọc" })).toBeNull();
  });
  it("shows visible animated loading feedback while the catalog request is pending", () => {
    vi.mocked(publicApi.works).mockImplementationOnce(
      () => new Promise(() => undefined),
    );
    const { container } = render(<PublicLibrary page={2} />, { wrapper });

    expect(
      screen.getByRole("status", { name: "Đang tải danh sách đề cử" }),
    ).toBeTruthy();
    expect(screen.getByText("Đang tải đề cử…")).toBeTruthy();
    expect(
      container.querySelector(".catalog-loading__progress"),
    ).not.toBeNull();
  });

  it.each([
    { age: 5_000, list: 0, featured: 0 },
    { age: 40_000, list: 0, featured: 1 },
    { age: 70_000, list: 1, featured: 1 },
    { age: -120_000, list: 1, featured: 1 },
  ])(
    "counts time before hydration against the two freshness windows ($age ms)",
    async ({ age, list, featured }) => {
      const album =
        Promise.withResolvers<Awaited<ReturnType<typeof publicApi.works>>>();
      const banner = Promise.withResolvers<PublicCatalogWork[]>();
      vi.mocked(publicApi.works).mockReturnValueOnce(album.promise);
      vi.mocked(publicApi.featuredWorks).mockReturnValueOnce(banner.promise);
      const meta = { page: 1, pageSize: 12, total: 1 };
      render(
        <PublicLibrary
          page={1}
          initialData={{
            requestedAt: Date.now() - age,
            works: { success: true, data: [work], meta },
            featured: [work],
          }}
        />,
        { wrapper },
      );
      await screen.findByRole("option", { name: "Nghệ thuật số" });
      expect(publicApi.works).toHaveBeenCalledTimes(list);
      expect(publicApi.featuredWorks).toHaveBeenCalledTimes(featured);
      expect(Boolean(screen.queryByTestId("public-album-grid"))).toBe(!list);
      expect(Boolean(screen.queryByTestId("catalog-featured"))).toBe(!featured);
      await act(async () => {
        album.resolve({ success: true, data: [], meta: { ...meta, total: 0 } });
        banner.resolve([]);
      });
      if (list) await screen.findByText("Chưa có tác phẩm nào được công bố");
      await waitFor(() =>
        expect(
          screen.queryByRole("status", { name: "Đang tải tác phẩm nổi bật" }),
        ).toBeNull(),
      );
      expect(screen.queryAllByText(work.title)).toHaveLength(
        2 - list - featured,
      );
    },
  );

  it("uses server catalog data without immediately requesting the same list again", async () => {
    render(
      <PublicLibrary
        initialData={{
          works: {
            success: true,
            data: [work],
            meta: { page: 1, pageSize: 12, total: 1 },
          },
        }}
        page={1}
      />,
      { wrapper },
    );

    expect(screen.getByText("Di sản số")).toBeTruthy();
    expect(publicApi.works).not.toHaveBeenCalled();
  });

  it.each(["category", "tag"])(
    "keeps the cleared %s and focus when choices arrive",
    async (field) => {
      const user = userEvent.setup();
      const categories = Promise.withResolvers<typeof categoriesFixture>();
      const tags = Promise.withResolvers<typeof tagsFixture>();
      vi.mocked(publicApi.categories).mockReturnValueOnce(categories.promise);
      vi.mocked(publicApi.tags).mockReturnValueOnce(tags.promise);
      const { rerender } = render(
        <PublicLibrary
          page={2}
          category="nghe-thuat-so"
          tag="duong-dai"
          sort="popular"
        />,
        { wrapper },
      );
      const form = screen
        .getByRole("button", { name: "Áp dụng bộ lọc" })
        .closest("form")!;
      const select = form.elements.namedItem(field) as HTMLSelectElement;
      await user.selectOptions(select, "");
      expect(document.activeElement).toBe(select);
      tags.resolve(tagsFixture);
      await screen.findByRole("option", { name: "Đương đại" });
      categories.resolve(categoriesFixture);
      await screen.findByRole("option", { name: "Nghệ thuật số" });
      expect(Object.fromEntries(new FormData(form))).toMatchObject({
        category: field === "category" ? "" : "nghe-thuat-so",
        tag: field === "tag" ? "" : "duong-dai",
        sort: "popular",
      });
      expect(document.activeElement).toBe(select);
      expect(publicApi.works).toHaveBeenCalledTimes(1);
      rerender(
        <PublicLibrary
          page={1}
          category="nghe-thuat-so"
          tag="duong-dai"
          sort="newest"
        />,
      );
      expect(
        (screen.getByLabelText("Danh mục") as HTMLSelectElement).value,
      ).toBe("nghe-thuat-so");
      expect(
        (screen.getByLabelText("Thẻ chủ đề") as HTMLSelectElement).value,
      ).toBe("duong-dai");
    },
  );

  it("keeps applied category and tag values while their choices are loading", async () => {
    const categories =
      Promise.withResolvers<Awaited<ReturnType<typeof publicApi.categories>>>();
    const tags =
      Promise.withResolvers<Awaited<ReturnType<typeof publicApi.tags>>>();
    vi.mocked(publicApi.categories).mockReturnValueOnce(categories.promise);
    vi.mocked(publicApi.tags).mockReturnValueOnce(tags.promise);
    render(
      <PublicLibrary
        page={2}
        category="nghe-thuat-so"
        tag="duong-dai"
        sort="popular"
      />,
      { wrapper },
    );
    const form = screen
      .getByRole("button", { name: "Áp dụng bộ lọc" })
      .closest("form")!;
    const values = () => Object.fromEntries(new FormData(form));
    const expected = {
      category: "nghe-thuat-so",
      tag: "duong-dai",
      sort: "popular",
    };
    expect(values()).toMatchObject(expected);
    categories.resolve(categoriesFixture);
    await screen.findByRole("option", { name: "Nghệ thuật số" });
    expect(values()).toMatchObject(expected);
    tags.resolve(tagsFixture);
    await screen.findByRole("option", { name: "Đương đại" });
    expect(values()).toMatchObject(expected);
    expect(form.querySelectorAll("option[hidden]")).toHaveLength(0);
  });

  it("keeps URL values missing from the choices without offering them as new options", async () => {
    const user = userEvent.setup();
    render(
      <PublicLibrary page={1} category="missing-category" tag="missing-tag" />,
      { wrapper },
    );
    await screen.findByRole("option", { name: "Nghệ thuật số" });
    await screen.findByRole("option", { name: "Đương đại" });
    const form = screen
      .getByRole("button", { name: "Áp dụng bộ lọc" })
      .closest("form")!;
    expect(Object.fromEntries(new FormData(form))).toMatchObject({
      category: "missing-category",
      tag: "missing-tag",
    });
    expect(screen.queryByRole("option", { name: /missing-/ })).toBeNull();
    await user.selectOptions(screen.getByLabelText("Danh mục"), "");
    await user.selectOptions(screen.getByLabelText("Thẻ chủ đề"), "duong-dai");
    expect(Object.fromEntries(new FormData(form))).toMatchObject({
      category: "",
      tag: "duong-dai",
    });
  });

  it("hydrates deep-link filters and requests the exact API contract", async () => {
    render(
      <PublicLibrary
        category="nghe-thuat-so"
        page={2}
        publishedFrom="2026-01-01"
        query="di sản"
        sort="popular"
        tag="duong-dai"
      />,
      { wrapper },
    );

    expect(await screen.findByText("Di sản số")).toBeTruthy();
    expect(screen.getByTestId("public-album-grid")).toBeTruthy();
    await waitFor(() =>
      expect(publicApi.works).toHaveBeenCalledWith(
        expect.objectContaining({
          category: "nghe-thuat-so",
          page: 2,
          publishedFrom: "2026-01-01",
          query: "di sản",
          sort: "popular",
          tag: "duong-dai",
        }),
        expect.any(AbortSignal),
      ),
    );
    expect((screen.getByLabelText("Tìm đề cử") as HTMLInputElement).value).toBe(
      "di sản",
    );
    await waitFor(() =>
      expect(
        (screen.getByLabelText("Danh mục") as HTMLSelectElement).value,
      ).toBe("nghe-thuat-so"),
    );
    const previousHref = screen
      .getByRole("link", { name: /Trang trước/ })
      .getAttribute("href");
    expect(previousHref).toContain("category=nghe-thuat-so");
    expect(previousHref).not.toContain("page=");
  });

  it("keeps all works in the catalog when no admin-selected feature exists", () => {
    const secondWork = {
      ...work,
      id: "work-2",
      slug: "de-cu-thu-hai",
      title: "Đề cử thứ hai",
    };
    render(
      <PublicLibrary
        initialData={{
          featured: [],
          works: {
            success: true,
            data: [work, secondWork],
            meta: { page: 1, pageSize: 12, total: 2 },
          },
        }}
        page={1}
      />,
      { wrapper },
    );

    expect(screen.queryByTestId("catalog-featured")).toBeNull();
    expect(screen.getByTestId("public-album-grid").textContent).toContain(
      "Đề cử thứ hai",
    );
    expect(screen.getByTestId("public-album-grid").textContent).toContain(
      "Di sản số",
    );
  });

  it.each(["restored", "removed", "grid", "both"])(
    "keeps the correct return target when the featured request fails (%s)",
    async (scenario) => {
      const scroll = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
      onTestFinished(() => {
        scroll.mockRestore();
      });
      const saved = {
        path: "/works/di-san-so",
        layout: scenario === "grid" ? "catalog-album-tile" : "editorial-lead",
        top: 100,
      };
      window.history.replaceState({ thvWork: saved, other: 1 }, "");
      const pending = Promise.withResolvers<PublicCatalogWork[]>();
      const featured = vi
        .mocked(publicApi.featuredWorks)
        .mockRejectedValueOnce(new Error("timeout"))
        .mockReturnValueOnce(pending.promise);
      if (scenario === "both")
        vi.mocked(publicApi.works).mockRejectedValueOnce(new Error("timeout"));
      const user = userEvent.setup();
      render(
        <PublicLibrary
          page={1}
          initialData={{
            works: {
              success: true,
              data: [work],
              meta: { page: 1, pageSize: 12, total: 1 },
            },
            featured: [work],
          }}
        />,
        { wrapper },
      );
      const retry = await screen.findByRole("button", {
        name: "Thử lại phần nổi bật",
      });
      const gridLink = () =>
        screen.getByTestId("public-album-grid").querySelector("a");
      await waitFor(() =>
        expect(document.activeElement).toBe(
          scenario === "grid" ? gridLink() : retry,
        ),
      );
      expect(window.history.state.thvWork).toEqual(saved);
      expect(screen.queryByTestId("catalog-featured")).toBeNull();
      if (scenario === "both")
        expect(screen.getByText("Chưa thể tải danh sách đề cử")).toBeTruthy();
      else expect(gridLink()).toBeTruthy();
      await user.click(retry);
      await screen.findByRole("status", { name: "Đang tải tác phẩm nổi bật" });
      expect(screen.queryByTestId("catalog-featured")).toBeNull();
      if (scenario !== "both") expect(gridLink()).toBeTruthy();
      pending.resolve(scenario === "removed" ? [] : [work]);
      if (scenario === "removed") {
        await waitFor(() =>
          expect(document.activeElement?.id).toBe("catalog-results-heading"),
        );
        expect(window.history.state).toEqual({ other: 1 });
        expect(gridLink()).toBeTruthy();
      } else {
        const section = await screen.findByTestId("catalog-featured");
        await waitFor(() =>
          expect(document.activeElement).toBe(
            scenario === "grid"
              ? screen.getByRole("heading", { name: "Tác phẩm nổi bật" })
              : section.querySelector("a"),
          ),
        );
        expect(window.history.state.thvWork).toEqual(saved);
      }
      expect(publicApi.works).toHaveBeenCalledTimes(1);
      expect(featured).toHaveBeenCalledTimes(2);
    },
  );

  it("places an admin-selected work in the priority banner", () => {
    render(
      <PublicLibrary
        initialData={{
          featured: [{ ...work, isFeatured: true }],
          works: {
            success: true,
            data: [work],
            meta: { page: 1, pageSize: 12, total: 1 },
          },
        }}
        page={1}
      />,
      { wrapper },
    );
    expect(screen.getByTestId("catalog-featured").textContent).toContain(
      "Di sản số",
    );
    expect(screen.getByTestId("public-album-grid").textContent).toContain(
      "Di sản số",
    );
  });

  it("renders an actionable empty state", async () => {
    vi.mocked(publicApi.works).mockResolvedValueOnce({
      success: true,
      data: [],
      meta: { page: 1, pageSize: 12, total: 0 },
    });
    render(<PublicLibrary page={1} query="không tồn tại" sort="newest" />, {
      wrapper,
    });
    expect(await screen.findByText("Chưa tìm thấy đề cử phù hợp")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Xóa bộ lọc" }).getAttribute("href"),
    ).toBe("/works");
  });

  it.each(["present", "gone", "editing"])(
    "retains the return target through a failed check and retry (%s)",
    async (scenario) => {
      const scroll = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
      onTestFinished(() => {
        scroll.mockRestore();
      });
      const saved = {
        path: "/works/di-san-so",
        layout: "catalog-album-tile",
        top: 120,
      };
      window.history.replaceState({ thvWork: saved, other: 1 }, "");
      const retry =
        Promise.withResolvers<Awaited<ReturnType<typeof publicApi.works>>>();
      const api = vi
        .mocked(publicApi.works)
        .mockRejectedValueOnce(new Error("timeout"))
        .mockRejectedValueOnce(new Error("still offline"))
        .mockReturnValueOnce(retry.promise);
      const meta = { page: 2, pageSize: 12, total: 13 };
      const user = userEvent.setup();
      render(
        <PublicLibrary
          page={2}
          query="di sản"
          sort="popular"
          initialData={{ works: { success: true, data: [work], meta } }}
        />,
        { wrapper },
      );
      const button = () => screen.getByRole("button", { name: "Thử lại" });
      await waitFor(() => expect(document.activeElement).toBe(button()));
      expect(window.history.state.thvWork).toEqual(saved);
      await user.keyboard("{Enter}");
      await waitFor(() => expect(api).toHaveBeenCalledTimes(2));
      await waitFor(() => expect(document.activeElement).toBe(button()));
      expect(window.history.state.thvWork).toEqual(saved);
      await user.keyboard("{Enter}");
      await screen.findByRole("status", { name: "Đang tải danh sách đề cử" });
      expect(screen.queryByRole("alert")).toBeNull();
      expect(screen.queryByText("Di sản số")).toBeNull();
      expect(api).toHaveBeenCalledTimes(3);
      expect(
        api.mock.calls.every(
          ([args]) =>
            args?.query === "di sản" &&
            args.page === 2 &&
            args.sort === "popular",
        ),
      ).toBe(true);
      const input = screen.getByRole("combobox", { name: "Tìm đề cử" });
      if (scenario === "editing") await user.click(input);
      const gone = scenario === "gone";
      retry.resolve({
        success: true,
        data: gone ? [] : [work],
        meta: { ...meta, total: gone ? 12 : 13 },
      });
      if (gone) {
        await screen.findByText("Trang này không có tác phẩm");
        await waitFor(() =>
          expect(document.activeElement?.id).toBe("catalog-results-heading"),
        );
        expect(window.history.state).toEqual({ other: 1 });
      } else {
        const tile = await screen.findByRole("link", { name: /Xem đề cử/ });
        await act(
          () =>
            new Promise<void>((resolve) =>
              requestAnimationFrame(() => resolve()),
            ),
        );
        expect(document.activeElement).toBe(
          scenario === "editing" ? input : tile,
        );
        expect(scroll).toHaveBeenCalledTimes(scenario === "editing" ? 0 : 1);
        expect(window.history.state.thvWork).toEqual(saved);
      }
    },
  );

  it("retries an API error without losing filters", async () => {
    vi.mocked(publicApi.works)
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({
        success: true,
        data: [work],
        meta: { page: 1, pageSize: 12, total: 1 },
      });
    const user = userEvent.setup();
    render(<PublicLibrary page={1} query="di sản" sort="newest" />, {
      wrapper,
    });
    await user.click(await screen.findByRole("button", { name: "Thử lại" }));
    expect(await screen.findByText("Di sản số")).toBeTruthy();
    await waitFor(() =>
      expect(document.activeElement?.id).toBe("catalog-results-heading"),
    );
    expect(publicApi.works).toHaveBeenCalledTimes(2);
  });

  it("moves keyboard focus into the mobile filter and closes on Escape", async () => {
    const user = userEvent.setup();
    render(<PublicLibrary page={1} query="di sản" sort="newest" />, {
      wrapper,
    });
    await user.click(screen.getByRole("button", { name: /Bộ lọc/ }));
    const close = screen.getByRole("button", { name: "Đóng bộ lọc" });
    await waitFor(() => expect(document.activeElement).toBe(close));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("dismisses a filter draft on catalog navigation without reopening it on return", async () => {
    const user = userEvent.setup();
    const previous = document.body.style.overflow;
    const { rerender } = render(<PublicLibrary page={1} sort="popular" />, {
      wrapper,
    });
    const trigger = () => screen.getByRole("button", { name: /Bộ lọc/ });
    await user.click(trigger());
    expect(screen.getByRole("dialog")).toBeDefined();
    rerender(<PublicLibrary page={2} sort="popular" />);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe(previous);
    expect(document.activeElement).toBe(trigger());
    rerender(<PublicLibrary page={1} sort="popular" />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("releases the mobile scroll lock and hands focus to desktop filters at lg", async () => {
    const user = userEvent.setup();
    const desktop = Object.assign(new EventTarget(), { matches: false });
    const previous = document.body.style.overflow;
    onTestFinished(() => {
      vi.unstubAllGlobals();
      document.body.style.overflow = previous;
    });
    vi.stubGlobal("matchMedia", () => desktop);
    document.body.style.overflow = "auto";
    render(<PublicLibrary page={1} sort="newest" />, { wrapper });
    const category = screen.getByRole("combobox", { name: "Danh mục" });
    await user.click(screen.getByRole("button", { name: /Bộ lọc/ }));
    expect(document.body.style.overflow).toBe("hidden");

    act(() => {
      desktop.matches = true;
      desktop.dispatchEvent(new Event("change"));
    });
    expect(document.body.style.overflow).toBe("auto");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(category);
  });

  it("keeps keyboard focus inside the mobile filter sheet", async () => {
    const user = userEvent.setup();
    render(<PublicLibrary page={1} />, { wrapper });
    await user.click(screen.getByRole("button", { name: /Bộ lọc/ }));
    const dialog = screen.getByRole("dialog");
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("button", { name: "Đóng bộ lọc" }),
      ),
    );

    await user.tab({ shift: true });
    expect(dialog.contains(document.activeElement)).toBe(true);
  });
});

describe("PublicWorkCard", () => {
  it("uses an editorial lead and fully clickable album tiles for the catalogue", () => {
    const { rerender } = render(
      <PublicWorkCard position={1} source="featured" work={work} />,
    );
    expect(screen.getByRole("article").getAttribute("data-layout")).toBe(
      "editorial-lead",
    );
    expect(
      screen.getByRole("link", { name: "Xem đề cử Di sản số" }),
    ).toBeDefined();
    expect(screen.getAllByRole("link")).toHaveLength(1);

    rerender(<PublicWorkCard position={4} source="list" work={work} />);
    expect(screen.getByRole("article").getAttribute("data-layout")).toBe(
      "catalog-album-tile",
    );
    expect(
      screen
        .getByRole("link", { name: "Xem đề cử Di sản số" })
        .getAttribute("href"),
    ).toBe("/works/di-san-so");
  });

  it("does not hide the cover until the full image response resolves", () => {
    render(<PublicWorkCard position={1} source="list" work={work} />);
    expect(
      screen.getByAltText("Tác phẩm nghệ thuật số").className,
    ).not.toContain("opacity-0");
    expect(screen.queryByTestId("image-loading")).toBeNull();
  });
});
