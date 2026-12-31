import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CommunityPostEditor } from "@/components/community/community-post-editor";
import type { MediaAsset, MediaPurpose } from "@/lib/api/types";

type MockUploaderProps = {
  constraints?: { allowedMimeTypes?: readonly string[]; maxBytes?: number };
  disabled?: boolean;
  label: string;
  maxFiles?: number;
  multiple?: boolean;
  onComplete: (asset: MediaAsset, index: number) => void | Promise<void>;
  purpose: MediaPurpose;
};

const api = vi.hoisted(() => ({
  categories: vi.fn(),
  createPost: vi.fn(),
  updatePost: vi.fn(),
  submitPost: vi.fn(),
  myPost: vi.fn(),
  works: vi.fn(),
}));
const auth = vi.hoisted(() => ({ id: "member-1" as string | null }));
vi.mock("@/lib/auth/user-context", () => ({
  useAuthUser: () => (auth.id ? { id: auth.id } : null),
}));
const router = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("@/lib/api/client", () => ({
  communityApi: api,
  communityMemberApi: api,
  publicApi: { works: api.works },
}));
vi.mock("@/components/media/file-uploader", () => ({
  FileUploader: ({
    constraints,
    disabled,
    label,
    maxFiles,
    multiple,
    onComplete,
    purpose,
  }: MockUploaderProps) => (
    <section
      aria-label={label}
      data-testid="community-image-uploader"
      data-allowed-mime-types={constraints?.allowedMimeTypes?.join(",")}
      data-max-bytes={constraints?.maxBytes}
      data-max-files={maxFiles}
      data-multiple={multiple}
      data-purpose={purpose}
    >
      <button
        disabled={disabled}
        onClick={() => void onComplete(activeImage("image-1"), 0)}
        type="button"
      >
        Upload inspected image 1
      </button>
      <button
        disabled={disabled}
        onClick={() => void onComplete(activeImage("image-2"), 1)}
        type="button"
      >
        Upload inspected image 2
      </button>
    </section>
  ),
}));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  vi.clearAllMocks();
  api.myPost.mockReset();
  auth.id = "member-1";
  api.categories.mockResolvedValue([
    {
      id: "cat-1",
      name: "Di sản và văn hóa",
      slug: "heritage-culture",
      description: null,
      icon: null,
      sortOrder: 1,
    },
  ]);
  api.createPost.mockResolvedValue({
    id: "post-1",
    slug: "ky-uc-lang-co",
    title: "Ký ức làng cổ",
    content: "Nội dung ban đầu.",
    status: "DRAFT",
    images: [],
    category: {
      id: "cat-1",
      name: "Di sản và văn hóa",
      slug: "heritage-culture",
    },
    createdAt: "2026-10-13T09:00:00Z",
    updatedAt: "2026-10-13T09:00:00Z",
  });
  api.updatePost.mockResolvedValue({
    id: "post-1",
    slug: "ky-uc-lang-co",
    title: "Ký ức làng cổ",
    content: "Nội dung đã chỉnh sửa.",
    status: "DRAFT",
    images: [],
    category: {
      id: "cat-1",
      name: "Di sản và văn hóa",
      slug: "heritage-culture",
    },
    createdAt: "2026-10-13T09:00:00Z",
    updatedAt: "2026-10-13T09:10:00Z",
  });
  api.submitPost.mockResolvedValue({
    id: "post-1",
    slug: "ky-uc-lang-co",
    status: "PUBLISHED",
  });
  api.myPost.mockResolvedValue(null);
  api.works.mockResolvedValue({
    success: true,
    data: [],
    meta: { page: 1, pageSize: 6, total: 0 },
  });
});

describe("CommunityPostEditor", () => {
  async function fillPost() {
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText("Tiêu đề"), "Bài mới");
    await user.type(screen.getByLabelText("Nội dung"), "Nội dung thử.");
    await user.selectOptions(screen.getByLabelText("Chuyên mục"), "cat-1");
    return user;
  }

  it("leaves Enter to the IME before searching for a related work", async () => {
    render(<CommunityPostEditor />, { wrapper });
    const field = await screen.findByLabelText("Tìm tác phẩm đã xuất bản");
    fireEvent.change(field, { target: { value: "Gố" } });
    expect(fireEvent.keyDown(field, { key: "Enter", isComposing: true })).toBe(
      true,
    );
    expect(api.works).not.toHaveBeenCalled();
    fireEvent.change(field, { target: { value: "Gốm" } });
    expect(fireEvent.keyDown(field, { key: "Enter" })).toBe(false);
    await waitFor(() => expect(api.works).toHaveBeenCalledTimes(1));
    expect(api.works).toHaveBeenCalledWith(
      expect.objectContaining({ query: "Gốm" }),
    );
  });

  it("discards a pending work search when the keyword changes", async () => {
    let finish!: () => void;
    const pending = new Promise<void>((resolve) => {
      finish = resolve;
    });
    api.works.mockImplementationOnce(async () => {
      await pending;
      return { data: [{ id: "old", title: "Gốm cũ", slug: "gom-cu" }] };
    });
    render(<CommunityPostEditor />, { wrapper });
    const field = await screen.findByLabelText("Tìm tác phẩm đã xuất bản");
    fireEvent.change(field, { target: { value: "Gốm" } });
    fireEvent.keyDown(field, { key: "Enter" });
    await screen.findByText(/Đang tìm tác phẩm/);
    fireEvent.change(field, { target: { value: "Lụa" } });
    await act(async () => {
      finish();
      await pending;
    });
    await waitFor(() =>
      expect(screen.queryByText(/Đang tìm tác phẩm/)).toBeNull(),
    );
    expect(
      screen.queryByRole("button", { name: "Chọn tác phẩm: Gốm cũ" }),
    ).toBeNull();
    expect(api.works).toHaveBeenCalledTimes(1);
  });

  it("hides a failed work search and its retry when the field is cleared", async () => {
    api.works.mockRejectedValueOnce(new TypeError("offline"));
    render(<CommunityPostEditor />, { wrapper });
    const field = await screen.findByLabelText("Tìm tác phẩm đã xuất bản");
    fireEvent.change(field, { target: { value: "Gốm" } });
    fireEvent.keyDown(field, { key: "Enter" });
    await screen.findByRole("button", { name: "Thử lại" });
    fireEvent.change(field, { target: { value: "" } });
    expect(screen.queryByRole("button", { name: "Thử lại" })).toBeNull();
    expect(api.works).toHaveBeenCalledTimes(1);
  });

  it.each([408, 503, 422])(
    "handles draft creation failure %i before the next edit",
    async (status) => {
      api.createPost.mockRejectedValueOnce(
        Object.assign(new Error("failed"), { status }),
      );
      render(<CommunityPostEditor />, { wrapper });
      const user = await fillPost();
      await user.click(screen.getByRole("button", { name: "Lưu bản nháp" }));
      expect(api.createPost).toHaveBeenCalledTimes(1);
      if (status !== 422) {
        await user.click(screen.getByLabelText("Tiêu đề"));
        await user.keyboard("{Enter}");
        expect(api.createPost).toHaveBeenCalledTimes(1);
        expect(api.submitPost).not.toHaveBeenCalled();
      }
      vi.useFakeTimers();
      try {
        fireEvent.change(screen.getByLabelText("Nội dung"), {
          target: { value: "Nội dung đã sửa." },
        });
        await act(async () => {
          await vi.advanceTimersByTimeAsync(3000);
        });
        const recovery = screen.queryByRole("link", {
          name: /Xem bản nháp ở tab mới/,
        });
        if (status === 422) {
          expect(recovery).toBeNull();
          expect(api.createPost).toHaveBeenCalledTimes(2);
          expect(screen.queryByText(/Tạm dừng tự lưu/)).toBeNull();
        } else {
          expect(api.createPost).toHaveBeenCalledTimes(1);
          expect(screen.getByText(/Tạm dừng tự lưu/)).toBeDefined();
          expect(recovery?.getAttribute("href")).toBe(
            "/community/mine?status=DRAFT",
          );
          expect(recovery?.getAttribute("target")).toBe("_blank");
          expect(recovery?.getAttribute("rel")).toContain("noopener");
        }
        expect(api.submitPost).not.toHaveBeenCalled();
      } finally {
        vi.useRealTimers();
      }
    },
  );

  it("checks the owner copy after losing a publish response without posting twice", async () => {
    api.submitPost.mockRejectedValueOnce(new Error("offline"));
    api.myPost
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({
        id: "post-1",
        slug: "published",
        status: "PUBLISHED",
        images: [],
      });
    render(<CommunityPostEditor />, { wrapper });
    const user = await fillPost();
    await user.click(screen.getByRole("button", { name: "Đăng bài" }));
    const check = await screen.findByRole("button", {
      name: "Kiểm tra trạng thái",
    });
    await user.click(check);
    expect(screen.getByDisplayValue("Nội dung thử.")).toBeTruthy();
    await user.click(check);
    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith("/community/posts/published"),
    );
    expect(api.submitPost).toHaveBeenCalledTimes(1);
    expect(api.createPost).toHaveBeenCalledTimes(1);
  });

  it("allows explicit retry only after the owner copy confirms a draft", async () => {
    api.submitPost.mockRejectedValueOnce(new Error("offline"));
    api.myPost.mockResolvedValueOnce({ id: "post-1", status: "DRAFT" });
    render(<CommunityPostEditor />, { wrapper });
    const user = await fillPost();
    await user.click(screen.getByRole("button", { name: "Đăng bài" }));
    await user.click(
      await screen.findByRole("button", { name: "Kiểm tra trạng thái" }),
    );
    const result = await screen.findByText(/Bài chưa được đăng/);
    expect(document.activeElement).toBe(result.closest('[role="status"]'));
    expect(api.submitPost).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: "Đăng bài" }));
    expect(api.submitPost).toHaveBeenCalledTimes(2);
    expect(api.createPost).toHaveBeenCalledTimes(1);
  });

  it("never republishes an already pending post on recovery", async () => {
    api.submitPost.mockRejectedValueOnce(new Error("offline"));
    api.myPost.mockResolvedValueOnce({ id: "post-1", status: "PENDING" });
    render(<CommunityPostEditor />, { wrapper });
    const user = await fillPost();
    await user.click(screen.getByRole("button", { name: "Đăng bài" }));
    const check = await screen.findByRole("button", {
      name: "Kiểm tra trạng thái",
    });
    expect(document.activeElement).toBe(check);
    await user.click(check);
    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith("/community/mine"),
    );
    expect(api.submitPost).toHaveBeenCalledTimes(1);
  });

  it("ignores the queued autosave after a manual offline save until explicit retry", async () => {
    render(<CommunityPostEditor />, { wrapper });
    await fillPost();
    const online = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    vi.useFakeTimers();
    try {
      fireEvent.change(screen.getByLabelText("Nội dung"), {
        target: { value: "Nội dung ngoại tuyến" },
      });
      const save = screen.getByRole("button", { name: "Lưu bản nháp" });
      fireEvent.click(save);
      const alert = screen.getByText(/Đang ngoại tuyến/);
      expect(document.activeElement).toBe(alert);
      save.focus();
      fireEvent.click(save);
      expect(document.activeElement).toBe(alert);
      online.mockReturnValue(true);
      await act(async () => {
        await vi.advanceTimersByTimeAsync(3000);
      });
      expect(api.createPost).not.toHaveBeenCalled();
      await act(async () => {
        fireEvent.click(save);
      });
      expect(api.createPost).toHaveBeenCalledTimes(1);
      expect(screen.queryByText(/Đang ngoại tuyến/)).toBeNull();
    } finally {
      vi.useRealTimers();
      online.mockRestore();
    }
  });

  it("clears a failed manual save only after a newer edit autosaves", async () => {
    api.createPost.mockRejectedValueOnce(
      Object.assign(new Error("Không thể lưu bản nháp"), { status: 422 }),
    );
    render(<CommunityPostEditor />, { wrapper });
    const user = await fillPost();
    await user.click(screen.getByRole("button", { name: "Lưu bản nháp" }));
    await screen.findByText("Không thể lưu bản nháp");
    vi.useFakeTimers();
    try {
      fireEvent.change(screen.getByLabelText("Nội dung"), {
        target: { value: "Đã sửa bản nháp" },
      });
      expect(screen.getByText("Không thể lưu bản nháp")).toBeDefined();
      await act(async () => {
        await vi.advanceTimersByTimeAsync(3000);
      });
      expect(screen.getByText("Bản nháp đã tự lưu.")).toBeDefined();
      expect(screen.queryByText("Không thể lưu bản nháp")).toBeNull();
      expect(api.submitPost).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps a failed edit in memory and retries the existing post only", async () => {
    api.myPost.mockResolvedValueOnce({
      id: "post-1",
      status: "DRAFT",
      title: "Old",
      content: "Draft",
      category: { id: "cat-1" },
      relatedWork: null,
      images: [],
    });
    api.updatePost.mockRejectedValueOnce(new Error("offline"));
    render(<CommunityPostEditor postId="post-1" />, { wrapper });
    const user = userEvent.setup();
    const field = await screen.findByDisplayValue("Draft");
    await user.type(field, " edited");
    const save = screen.getByRole("button", { name: "Lưu thay đổi" });
    await user.click(save);
    await screen.findByText("offline");
    expect(screen.getByDisplayValue("Draft edited")).toBeTruthy();
    await user.click(save);
    await screen.findByText("Bản nháp đã được lưu.");
    expect(api.updatePost).toHaveBeenCalledTimes(2);
    expect(api.updatePost).toHaveBeenLastCalledWith(
      "post-1",
      expect.objectContaining({ content: "Draft edited" }),
    );
    expect(api.createPost).not.toHaveBeenCalled();
    expect(api.submitPost).not.toHaveBeenCalled();
  });

  it("keeps validation errors editable without a status check", async () => {
    api.submitPost.mockRejectedValueOnce(
      Object.assign(new Error("Cần sửa nội dung"), { status: 422 }),
    );
    render(<CommunityPostEditor />, { wrapper });
    const user = await fillPost();
    await user.click(screen.getByRole("button", { name: "Đăng bài" }));
    await screen.findByText("Cần sửa nội dung");
    await user.type(screen.getByLabelText("Nội dung"), " edit");
    expect(screen.getByDisplayValue("Nội dung thử. edit")).toBeTruthy();
    await screen.findByText("Bản nháp đã tự lưu.", {}, { timeout: 4000 });
    expect(screen.getByText("Cần sửa nội dung")).toBeDefined();
    expect(api.submitPost).toHaveBeenCalledTimes(1);
    expect(api.myPost).not.toHaveBeenCalled();
  });

  it("ignores another form submit while a save is pending", async () => {
    let resolve!: (post: unknown) => void;
    api.createPost.mockReturnValueOnce(
      new Promise((done) => {
        resolve = done;
      }),
    );
    render(<CommunityPostEditor />, { wrapper });
    await fillPost();
    const form = screen.getByLabelText("Tiêu đề").closest("form")!;
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(api.createPost).toHaveBeenCalledTimes(1);
    const toolbar = screen.getByRole("toolbar", { name: "Định dạng Markdown" });
    expect(toolbar.querySelectorAll("button:enabled")).toHaveLength(0);
    resolve({ id: "post-1", status: "DRAFT", images: [] });
    await waitFor(() => expect(api.submitPost).toHaveBeenCalledTimes(1));
  });

  it("drops unsaved edits on account switch and hides the editor after logout", async () => {
    const view = render(<CommunityPostEditor />, { wrapper });
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText("Tiêu đề"), "Private A");
    auth.id = "member-2";
    view.rerender(<CommunityPostEditor />);
    expect(screen.queryByDisplayValue("Private A")).toBeNull();
    auth.id = null;
    view.rerender(<CommunityPostEditor />);
    expect(screen.queryByLabelText("Tiêu đề")).toBeNull();
  });

  it("does not chain a publish request after a different account takes over", async () => {
    let resolve!: (post: unknown) => void;
    api.createPost.mockReturnValueOnce(
      new Promise((done) => {
        resolve = done;
      }),
    );
    const view = render(<CommunityPostEditor />, { wrapper });
    const user = await fillPost();
    await user.click(screen.getByRole("button", { name: "Đăng bài" }));
    auth.id = "member-2";
    view.rerender(<CommunityPostEditor />);
    resolve({ id: "post-1", status: "DRAFT", images: [] });
    await screen.findByLabelText("Tiêu đề");
    expect(api.submitPost).not.toHaveBeenCalled();
    expect(router.push).not.toHaveBeenCalled();
  });

  it("formats and previews safely without exposing tags in the editor", async () => {
    const user = userEvent.setup();
    render(
      <CommunityPostEditor
        relatedWork={{
          id: "work-1",
          title: "Gốm làng cổ",
          slug: "gom-lang-co",
        }}
      />,
      { wrapper },
    );

    const content = await screen.findByLabelText("Nội dung");
    await user.type(content, "Hello");
    (content as HTMLTextAreaElement).setSelectionRange(0, 5);
    await user.click(screen.getByRole("button", { name: "In đậm" }));
    expect((content as HTMLTextAreaElement).value).toBe("**Hello**");

    await user.click(screen.getByRole("button", { name: "Xem trước" }));
    expect((await screen.findByText("Hello")).tagName).toBe("STRONG");
    expect(screen.getByText(/Đã liên kết:/).textContent).toContain(
      "Gốm làng cổ",
    );
    expect(screen.queryByLabelText(/Thẻ chủ đề/)).toBeNull();

    await user.type(await screen.findByLabelText("Tiêu đề"), "Câu chuyện");
    await user.selectOptions(screen.getByLabelText("Chuyên mục"), "cat-1");
    await user.click(screen.getByRole("button", { name: "Lưu bản nháp" }));

    await waitFor(() =>
      expect(api.createPost).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Câu chuyện",
          content: "**Hello**",
          relatedWorkId: "work-1",
        }),
        expect.any(String),
      ),
    );
    expect(api.createPost.mock.calls[0]?.[0]).not.toHaveProperty("tags");
  });

  it.each([403, 404])(
    "keeps the editor closed for owner read status %i",
    async (status) => {
      api.myPost.mockRejectedValueOnce(
        Object.assign(new Error("Unavailable"), { status }),
      );
      render(<CommunityPostEditor postId="draft-1" />, { wrapper });
      await screen.findByText(/Bài viết có thể không thuộc về/);
      expect(
        screen.queryByRole("button", { name: "Thử tải lại bài viết" }),
      ).toBeNull();
      expect(screen.queryByLabelText("Nội dung")).toBeNull();
      expect(api.myPost).toHaveBeenCalledTimes(1);
    },
  );

  it("allows another attempt when a draft read fails repeatedly", async () => {
    api.myPost
      .mockRejectedValueOnce(new TypeError("offline"))
      .mockRejectedValueOnce(
        Object.assign(new Error("Unavailable"), { status: 503 }),
      );
    render(<CommunityPostEditor postId="draft-1" />, { wrapper });
    const retry = () =>
      screen.findByRole("button", { name: "Thử tải lại bài viết" });
    fireEvent.click(await retry());
    await waitFor(() => expect(api.myPost).toHaveBeenCalledTimes(2));
    expect(await retry()).toBeDefined();
    expect(screen.queryByLabelText("Nội dung")).toBeNull();
    expect(api.createPost).not.toHaveBeenCalled();
    expect(api.submitPost).not.toHaveBeenCalled();
  });

  it("keeps unsaved content during a category refresh failure and retry", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <CommunityPostEditor />
      </QueryClientProvider>,
    );
    const content =
      await screen.findByLabelText<HTMLTextAreaElement>("Nội dung");
    fireEvent.change(content, { target: { value: "Nháp cục bộ" } });
    api.categories.mockRejectedValueOnce(new TypeError("offline"));
    await act(async () => {
      await client.invalidateQueries({ queryKey: ["community", "categories"] });
    });
    const retry = await screen.findByRole("button", {
      name: "Thử tải lại chuyên mục",
    });
    expect(content.value).toBe("Nháp cục bộ");
    fireEvent.click(retry);
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(screen.getByLabelText("Nội dung")).toBe(content);
    expect(content.value).toBe("Nháp cục bộ");
    expect(api.categories).toHaveBeenCalledTimes(3);
    expect(api.createPost).not.toHaveBeenCalled();
    expect(api.submitPost).not.toHaveBeenCalled();
  });

  it("loads and resumes an editable owned draft", async () => {
    const user = userEvent.setup();
    api.myPost.mockResolvedValue({
      id: "draft-1",
      slug: "ban-nhap",
      title: "Bản nháp",
      content: "Nội dung cũ.",
      status: "DRAFT",
      category: { id: "cat-1", name: "Di sản", slug: "di-san" },
      tags: [{ id: "tag-1", name: "làng nghề", slug: "lang-nghe" }],
      relatedWork: null,
      images: [],
      moderationReason: null,
      createdAt: "2026-10-13T09:00:00Z",
      updatedAt: "2026-10-14T09:00:00Z",
    });
    render(<CommunityPostEditor postId="draft-1" />, { wrapper });

    const title = await screen.findByLabelText("Tiêu đề");
    await waitFor(() =>
      expect((title as HTMLInputElement).value).toBe("Bản nháp"),
    );
    expect(
      (screen.getByLabelText("Nội dung") as HTMLTextAreaElement).value,
    ).toBe("Nội dung cũ.");
    expect(screen.queryByText("làng nghề")).toBeNull();
    await user.clear(title);
    await user.type(title, "Bản nháp đã sửa");
    await user.click(screen.getByRole("button", { name: "Lưu thay đổi" }));

    await waitFor(() =>
      expect(api.updatePost).toHaveBeenCalledWith(
        "draft-1",
        expect.objectContaining({
          title: "Bản nháp đã sửa",
        }),
      ),
    );
    expect(api.updatePost.mock.calls[0]?.[1]).not.toHaveProperty("tags");
  });

  it("lets the owner update a published post without sending it for review", async () => {
    const user = userEvent.setup();
    api.myPost.mockResolvedValue({
      id: "published-1",
      slug: "bai-da-dang",
      title: "Bài đã đăng",
      content: "Nội dung đã đăng.",
      status: "PUBLISHED",
      category: { id: "cat-1", name: "Di sản", slug: "di-san" },
      tags: [],
      relatedWork: null,
      images: [],
      moderationReason: null,
      createdAt: "2026-10-13T09:00:00Z",
      updatedAt: "2026-10-14T09:00:00Z",
    });
    api.updatePost.mockResolvedValue({
      id: "published-1",
      slug: "bai-da-dang",
      status: "PUBLISHED",
      images: [],
    });
    render(<CommunityPostEditor postId="published-1" />, { wrapper });

    const title = await screen.findByLabelText("Tiêu đề");
    await waitFor(() =>
      expect((title as HTMLInputElement).value).toBe("Bài đã đăng"),
    );
    await user.clear(title);
    await user.type(title, "Bài đã cập nhật");
    await user.click(screen.getByRole("button", { name: "Cập nhật bài viết" }));

    await waitFor(() =>
      expect(api.updatePost).toHaveBeenCalledWith(
        "published-1",
        expect.objectContaining({ title: "Bài đã cập nhật" }),
      ),
    );
    expect(api.submitPost).not.toHaveBeenCalled();
    expect(router.push).toHaveBeenCalledWith("/community/posts/bai-da-dang");
  });

  it("saves and edits a draft, then publishes it and opens its public page", async () => {
    const user = userEvent.setup();
    render(<CommunityPostEditor />, { wrapper });

    await user.type(await screen.findByLabelText("Tiêu đề"), "Ký ức làng cổ");
    await user.type(screen.getByLabelText("Nội dung"), "Nội dung ban đầu.");
    await user.selectOptions(screen.getByLabelText("Chuyên mục"), "cat-1");
    await user.click(screen.getByRole("button", { name: "Lưu bản nháp" }));

    await waitFor(() =>
      expect(api.createPost).toHaveBeenCalledWith(
        {
          title: "Ký ức làng cổ",
          content: "Nội dung ban đầu.",
          categoryId: "cat-1",
          relatedWorkId: null,
          imageMediaIds: [],
        },
        expect.any(String),
      ),
    );
    expect(await screen.findByText("Bản nháp đã được lưu.")).toBeDefined();

    const content = screen.getByLabelText("Nội dung");
    await user.clear(content);
    await user.type(content, "Nội dung đã chỉnh sửa.");
    await user.click(screen.getByRole("button", { name: "Đăng bài" }));

    await waitFor(() =>
      expect(api.updatePost).toHaveBeenCalledWith("post-1", {
        title: "Ký ức làng cổ",
        content: "Nội dung đã chỉnh sửa.",
        categoryId: "cat-1",
        relatedWorkId: null,
        imageMediaIds: [],
      }),
    );
    expect(api.submitPost).toHaveBeenCalledWith("post-1");
    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith(
        "/community/posts/ky-uc-lang-co",
      ),
    );
  });

  it("creates the draft before publishing when the user skips saving", async () => {
    const user = userEvent.setup();
    render(<CommunityPostEditor />, { wrapper });

    await user.type(await screen.findByLabelText("Tiêu đề"), "Chia sẻ mới");
    await user.type(screen.getByLabelText("Nội dung"), "Một trải nghiệm.");
    await user.selectOptions(screen.getByLabelText("Chuyên mục"), "cat-1");
    await user.click(screen.getByRole("button", { name: "Đăng bài" }));

    await waitFor(() => expect(api.createPost).toHaveBeenCalledTimes(1));
    expect(api.submitPost).toHaveBeenCalledWith("post-1");
    expect(router.push).toHaveBeenCalledWith("/community/posts/ky-uc-lang-co");
  });

  it("searches public works and attaches a selected work id to a saved draft", async () => {
    const user = userEvent.setup();
    api.works.mockResolvedValueOnce({
      success: true,
      data: [
        {
          id: "public-work-1",
          title: "Nghề gốm truyền thống",
          slug: "nghe-gom-truyen-thong",
          shortDescription: "Thông tin catalog không hiển thị trong liên kết.",
          authorDisplayName: "Tác giả",
          categoryName: "Di sản",
          categorySlug: "di-san",
          tags: [],
          publishedAt: "2026-10-10T00:00:00Z",
          isFeatured: false,
          thumbnailUrl: null,
          thumbnailAltText: null,
        },
      ],
      meta: { page: 1, pageSize: 6, total: 1 },
    });
    render(<CommunityPostEditor />, { wrapper });

    await user.type(
      await screen.findByLabelText("Tiêu đề"),
      "Câu chuyện làng nghề",
    );
    await user.type(
      screen.getByLabelText("Nội dung"),
      "Một câu chuyện về nghề gốm.",
    );
    await user.selectOptions(screen.getByLabelText("Chuyên mục"), "cat-1");
    await user.type(screen.getByLabelText("Tìm tác phẩm đã xuất bản"), "gốm");
    await user.type(
      screen.getByLabelText("Tìm tác phẩm đã xuất bản"),
      "{Enter}",
    );

    expect(
      await screen.findByRole("button", {
        name: "Chọn tác phẩm: Nghề gốm truyền thống",
      }),
    ).toBeDefined();
    expect(api.works).toHaveBeenCalledWith({
      query: "gốm",
      page: 1,
      pageSize: 6,
      sort: "newest",
    });
    expect(api.submitPost).not.toHaveBeenCalled();
    await user.click(
      screen.getByRole("button", {
        name: "Chọn tác phẩm: Nghề gốm truyền thống",
      }),
    );
    await user.click(screen.getByRole("button", { name: "Lưu bản nháp" }));

    await waitFor(() =>
      expect(api.createPost).toHaveBeenCalledWith(
        {
          title: "Câu chuyện làng nghề",
          content: "Một câu chuyện về nghề gốm.",
          categoryId: "cat-1",
          relatedWorkId: "public-work-1",
          imageMediaIds: [],
        },
        expect.any(String),
      ),
    );
    expect(screen.getAllByText("Nghề gốm truyền thống").length).toBe(2);
  });

  it("treats changing the selected work as an edit to an already saved draft", async () => {
    const user = userEvent.setup();
    api.works.mockResolvedValue({
      success: true,
      data: [
        { id: "public-work-2", title: "Áo dài Việt", slug: "ao-dai-viet" },
      ],
      meta: { page: 1, pageSize: 6, total: 1 },
    });
    render(<CommunityPostEditor />, { wrapper });

    await user.type(await screen.findByLabelText("Tiêu đề"), "Ký ức áo dài");
    await user.type(
      screen.getByLabelText("Nội dung"),
      "Câu chuyện về trang phục.",
    );
    await user.selectOptions(screen.getByLabelText("Chuyên mục"), "cat-1");
    await user.click(screen.getByRole("button", { name: "Lưu bản nháp" }));
    await waitFor(() => expect(api.createPost).toHaveBeenCalled());

    await user.type(
      screen.getByLabelText("Tìm tác phẩm đã xuất bản"),
      "áo dài",
    );
    await user.click(screen.getByRole("button", { name: "Tìm tác phẩm" }));
    await user.click(
      await screen.findByRole("button", { name: "Chọn tác phẩm: Áo dài Việt" }),
    );
    await user.click(screen.getByRole("button", { name: "Lưu bản nháp" }));

    await waitFor(() =>
      expect(api.updatePost).toHaveBeenCalledWith(
        "post-1",
        expect.objectContaining({
          relatedWorkId: "public-work-2",
        }),
      ),
    );
  });

  it("uploads inspected community images and previews only backend attachment DTOs", async () => {
    const user = userEvent.setup();
    api.createPost.mockImplementation(
      async (input: { imageMediaIds: string[] }) => ({
        id: "post-1",
        slug: "ky-uc-lang-co",
        title: "Ký ức làng cổ",
        content: "Nội dung.",
        status: "DRAFT",
        category: { id: "cat-1", name: "Di sản", slug: "di-san" },
        relatedWork: null,
        images: input.imageMediaIds.map((id) => ({
          id,
          url: `/api/v1/community/posts/ky-uc-lang-co/media/${id}`,
        })),
        createdAt: "2026-10-14T09:00:00Z",
        updatedAt: "2026-10-14T09:00:00Z",
      }),
    );
    api.updatePost.mockImplementation(
      async (_id: string, input: { imageMediaIds: string[] }) => ({
        id: "post-1",
        slug: "ky-uc-lang-co",
        title: "Ký ức làng cổ",
        content: "Nội dung.",
        status: "DRAFT",
        category: { id: "cat-1", name: "Di sản", slug: "di-san" },
        relatedWork: null,
        images: input.imageMediaIds.map((id) => ({
          id,
          url: `/api/v1/community/posts/ky-uc-lang-co/media/${id}`,
        })),
        createdAt: "2026-10-14T09:00:00Z",
        updatedAt: "2026-10-14T09:00:00Z",
      }),
    );
    render(<CommunityPostEditor />, { wrapper });

    const uploader = await screen.findByTestId("community-image-uploader");
    expect(uploader.getAttribute("data-purpose")).toBe("COMMUNITY_POST");
    expect(uploader.getAttribute("data-max-files")).toBe("5");
    expect(uploader.getAttribute("data-max-bytes")).toBe("5242880");
    expect(uploader.getAttribute("data-allowed-mime-types")).toBe(
      "image/jpeg,image/png,image/webp",
    );
    expect(uploader.getAttribute("data-multiple")).toBe("true");

    await user.type(await screen.findByLabelText("Tiêu đề"), "Ký ức làng cổ");
    await user.type(screen.getByLabelText("Nội dung"), "Nội dung.");
    await user.selectOptions(screen.getByLabelText("Chuyên mục"), "cat-1");
    await user.click(
      screen.getByRole("button", { name: "Upload inspected image 1" }),
    );
    await user.click(screen.getByRole("button", { name: "Lưu bản nháp" }));

    await waitFor(() =>
      expect(api.createPost).toHaveBeenCalledWith(
        expect.objectContaining({
          imageMediaIds: ["image-1"],
        }),
        expect.any(String),
      ),
    );
    const preview = await screen.findByRole("img", {
      name: "Ký ức làng cổ — ảnh đính kèm 1",
    });
    expect(preview.getAttribute("src")).toBe(
      "/api/v1/community/posts/ky-uc-lang-co/media/image-1?width=960",
    );
  });

  it("persists attachment order and removal in the ordered image ID list", async () => {
    const user = userEvent.setup();
    api.createPost.mockImplementation(
      async (input: { imageMediaIds: string[] }) => ({
        id: "post-1",
        slug: "ky-uc-lang-co",
        title: "Ký ức làng cổ",
        content: "Nội dung.",
        status: "DRAFT",
        category: { id: "cat-1", name: "Di sản", slug: "di-san" },
        relatedWork: null,
        images: input.imageMediaIds.map((id) => ({
          id,
          url: `/api/v1/community/posts/ky-uc-lang-co/media/${id}`,
        })),
        createdAt: "2026-10-14T09:00:00Z",
        updatedAt: "2026-10-14T09:00:00Z",
      }),
    );
    api.updatePost.mockImplementation(
      async (_id: string, input: { imageMediaIds: string[] }) => ({
        id: "post-1",
        slug: "ky-uc-lang-co",
        title: "Ký ức làng cổ",
        content: "Nội dung.",
        status: "DRAFT",
        category: { id: "cat-1", name: "Di sản", slug: "di-san" },
        relatedWork: null,
        images: input.imageMediaIds.map((id) => ({
          id,
          url: `/api/v1/community/posts/ky-uc-lang-co/media/${id}`,
        })),
        createdAt: "2026-10-14T09:00:00Z",
        updatedAt: "2026-10-14T09:00:00Z",
      }),
    );
    render(<CommunityPostEditor />, { wrapper });

    await user.type(await screen.findByLabelText("Tiêu đề"), "Ký ức làng cổ");
    await user.type(screen.getByLabelText("Nội dung"), "Nội dung.");
    await user.selectOptions(screen.getByLabelText("Chuyên mục"), "cat-1");
    await user.click(
      screen.getByRole("button", { name: "Upload inspected image 1" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Upload inspected image 2" }),
    );
    await user.click(screen.getByRole("button", { name: "Lưu bản nháp" }));
    await waitFor(() =>
      expect(api.createPost).toHaveBeenCalledWith(
        expect.objectContaining({
          imageMediaIds: ["image-1", "image-2"],
        }),
        expect.any(String),
      ),
    );

    await user.click(
      screen.getByRole("button", { name: "Đưa ảnh 2 lên trước" }),
    );
    await user.click(screen.getByRole("button", { name: "Lưu bản nháp" }));
    await waitFor(() =>
      expect(api.updatePost).toHaveBeenLastCalledWith(
        "post-1",
        expect.objectContaining({
          imageMediaIds: ["image-2", "image-1"],
        }),
      ),
    );

    await user.click(screen.getByRole("button", { name: "Xóa ảnh 1" }));
    await user.click(screen.getByRole("button", { name: "Lưu bản nháp" }));
    await waitFor(() =>
      expect(api.updatePost).toHaveBeenLastCalledWith(
        "post-1",
        expect.objectContaining({
          imageMediaIds: ["image-1"],
        }),
      ),
    );
  });

  it.each(["confirm", "blur", "cancel"])(
    "keeps composition out of undo history on %s",
    async (outcome) => {
      render(<CommunityPostEditor />, { wrapper });
      const field =
        await screen.findByLabelText<HTMLTextAreaElement>("Nội dung");
      const undo = screen.getByRole("button", { name: "Hoàn tác" });
      const redo = screen.getByRole("button", { name: "Làm lại" });
      const change = (value: string) =>
        fireEvent.change(field, { target: { value } });
      change("Bản đầu");
      change("Bản sau");
      fireEvent.click(undo);
      fireEvent.compositionStart(field);
      change("Bản đầu Việ");
      change(outcome === "cancel" ? "Bản đầu" : "Bản đầu Việt");
      if (outcome === "blur") fireEvent.blur(field);
      else fireEvent.compositionEnd(field);
      if (outcome === "cancel") {
        fireEvent.click(redo);
        expect(field.value).toBe("Bản sau");
      } else {
        fireEvent.click(undo);
        expect(field.value).toBe("Bản đầu");
        fireEvent.click(redo);
        expect(field.value).toBe("Bản đầu Việt");
      }
    },
  );

  it.each(["Tiêu đề", "Nội dung"])(
    "waits for composition to finish in %s before saving",
    async (label) => {
      render(<CommunityPostEditor />, { wrapper });
      await fillPost();
      const field = screen.getByLabelText(label);
      vi.useFakeTimers();
      try {
        fireEvent.compositionStart(field);
        fireEvent.change(field, { target: { value: "Việ" } });
        await act(async () => {
          await vi.advanceTimersByTimeAsync(3000);
        });
        expect(api.createPost).not.toHaveBeenCalled();
        fireEvent.submit(field.closest("form")!);
        expect(api.createPost).not.toHaveBeenCalled();
        fireEvent.change(field, { target: { value: "Việt" } });
        fireEvent.compositionEnd(field);
        await act(async () => {
          await vi.advanceTimersByTimeAsync(3000);
        });
        expect(api.createPost).toHaveBeenCalledTimes(1);
        expect(api.createPost).toHaveBeenCalledWith(
          expect.objectContaining({
            [label === "Tiêu đề" ? "title" : "content"]: "Việt",
          }),
          expect.any(String),
        );
        expect(api.submitPost).not.toHaveBeenCalled();
      } finally {
        vi.useRealTimers();
      }
    },
  );

  it("automatically saves a complete draft after editing pauses", async () => {
    const user = userEvent.setup();
    render(<CommunityPostEditor />, { wrapper });

    await user.type(await screen.findByLabelText("Tiêu đề"), "Auto save title");
    await user.type(screen.getByLabelText("Nội dung"), "Auto save content");
    await user.selectOptions(screen.getByLabelText("Chuyên mục"), "cat-1");

    await waitFor(
      () =>
        expect(api.createPost).toHaveBeenCalledWith(
          expect.objectContaining({
            title: "Auto save title",
            content: "Auto save content",
            categoryId: "cat-1",
          }),
          expect.any(String),
        ),
      { timeout: 4_000 },
    );
    expect(await screen.findByText("Bản nháp đã tự lưu.")).toBeDefined();
  });
});

function activeImage(id: string): MediaAsset {
  return {
    id,
    status: "ACTIVE",
    mimeType: "image/png",
    bytes: 2_048,
    width: 512,
    height: 512,
    durationMs: null,
  };
}
