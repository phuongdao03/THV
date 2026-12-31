import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  messages: vi.fn(),
  chatAccess: vi.fn(),
  send: vi.fn(),
  removeMessage: vi.fn(),
  editMessage: vi.fn(),
}));

vi.mock("@/lib/api/client", () => ({
  ApiError: class ApiError extends Error {},
  membershipApi: api,
}));
const identity = vi.hoisted(() => ({ id: "member-1" as string | null }));
vi.mock("@/lib/auth/user-context", () => ({
  useAuthUser: () => (identity.id ? { id: identity.id } : null),
}));

import { CommunityChat } from "./community-chat";

describe("community chat tier access", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    identity.id = "member-1";
    api.messages.mockResolvedValue({
      items: [],
      hasMore: false,
      nextCursor: null,
    });
    api.send.mockResolvedValue({});
    api.editMessage.mockImplementation((id: string, body: string) =>
      Promise.resolve({ id, body, editedAt: "2026-10-26T10:00:00Z" }),
    );
    api.removeMessage.mockResolvedValue({ status: "removed" });
    api.chatAccess.mockImplementation((room: string) =>
      Promise.resolve({
        room,
        allowed: room === "MEMBER",
        source: room === "MEMBER" ? "TIER" : "NONE",
      }),
    );
  });

  it("lets Silver use the Member room without adding a Silver room", async () => {
    render(
      <QueryClientProvider
        client={
          new QueryClient({
            defaultOptions: { queries: { retry: false } },
          })
        }
      >
        <CommunityChat />
      </QueryClientProvider>,
    );

    const roomGroup = screen.getByRole("navigation", {
      name: "Các phòng hội viên",
    });
    expect(within(roomGroup).getAllByRole("button")).toHaveLength(3);
    await screen.findByText(/Phòng đang chờ câu chuyện đầu tiên/i);
    expect(api.messages).toHaveBeenCalledWith("MEMBER", {
      cursor: null,
      limit: 50,
    });

    fireEvent.click(
      within(roomGroup).getByRole("button", { name: /Đồng hành/ }),
    );
    expect(
      await screen.findByText(/Phòng này dành cho hạng Vàng trở lên/i),
    ).toBeDefined();
    expect(
      api.messages.mock.calls.some(
        ([requestedRoom]) => requestedRoom === "COMPANION",
      ),
    ).toBe(false);
  });

  it("keeps drafts on refresh but discards them on account switch and logout", async () => {
    const client = new QueryClient();
    const chat = () => (
      <QueryClientProvider client={client}>
        <CommunityChat />
      </QueryClientProvider>
    );
    const view = render(chat());
    const composer = () =>
      screen.findByRole<HTMLTextAreaElement>("textbox", { name: /Tin nhắn/ });
    fireEvent.change(await composer(), { target: { value: "First draft" } });
    view.rerender(chat());
    expect((await composer()).value).toBe("First draft");
    identity.id = "member-2";
    view.rerender(chat());
    expect((await composer()).value).toBe("");
    fireEvent.change(await composer(), { target: { value: "Second draft" } });
    identity.id = null;
    view.rerender(chat());
    expect(screen.queryByRole("textbox", { name: /Tin nhắn/ })).toBeNull();
    identity.id = "member-2";
    view.rerender(chat());
    expect((await composer()).value).toBe("");
    expect(api.send).not.toHaveBeenCalled();
  });

  it("isolates a pending send and its late failure from the next account", async () => {
    let rejectSend!: (error: Error) => void;
    api.send.mockReturnValueOnce(
      new Promise((_, reject) => {
        rejectSend = reject;
      }),
    );
    const client = new QueryClient();
    const chat = () => (
      <QueryClientProvider client={client}>
        <CommunityChat />
      </QueryClientProvider>
    );
    const view = render(chat());
    const composer = () =>
      screen.findByRole<HTMLTextAreaElement>("textbox", { name: /Tin nhắn/ });
    fireEvent.change(await composer(), { target: { value: "Pending text" } });
    fireEvent.click(screen.getByRole("button", { name: "Gửi tin nhắn" }));
    await screen.findByText("Pending text", { selector: "p" });
    identity.id = "member-2";
    view.rerender(chat());
    const next = await composer();
    expect(next.disabled).toBe(false);
    expect(next.value).toBe("");
    expect(screen.queryByText("Pending text")).toBeNull();
    fireEvent.change(next, { target: { value: "New draft" } });
    rejectSend(new Error("offline"));
    await waitFor(() => expect(client.isMutating()).toBe(0));
    expect((await composer()).value).toBe("New draft");
    expect(screen.queryByRole("button", { name: "Thử gửi lại" })).toBeNull();
    expect(api.send).toHaveBeenCalledTimes(1);
  });

  it("treats edited text as a new message after a failed send", async () => {
    api.send.mockRejectedValue(new Error("offline"));
    render(
      <QueryClientProvider client={new QueryClient()}>
        <CommunityChat />
      </QueryClientProvider>,
    );
    const input = await screen.findByRole("textbox", { name: "Tin nhắn" });
    const send = () => screen.getByRole("button", { name: "Gửi tin nhắn" });
    fireEvent.change(input, { target: { value: "First" } });
    fireEvent.click(send());
    await screen.findByRole("alert");
    fireEvent.change(input, { target: { value: "Revised" } });
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.click(send());
    await screen.findByRole("alert");
    const [first, revised] = api.send.mock.calls;
    expect(first?.[2]).toEqual(expect.any(String));
    expect(revised?.[1]).toBe("Revised");
    expect(revised?.[2]).toEqual(expect.any(String));
    expect(revised?.[2]).not.toBe(first?.[2]);
  });

  it("shows a pending message and reuses its request ID after a failed send", async () => {
    let rejectFirstSend!: (error: Error) => void;
    api.send
      .mockReturnValueOnce(
        new Promise((_resolve, reject) => {
          rejectFirstSend = reject;
        }),
      )
      .mockResolvedValueOnce({
        id: "sent-message",
        displayName: "Member",
        avatarUrl: null,
        body: "Send this once",
        tier: "MEMBER",
        createdAt: "2026-11-20T00:00:00Z",
        editedAt: null,
        isAdmin: false,
        canEdit: true,
        canRemove: true,
      });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <CommunityChat />
      </QueryClientProvider>,
    );
    const composer = await screen.findByRole("textbox", { name: /Tin nhắn/ });
    fireEvent.change(composer, { target: { value: "Send this once" } });
    fireEvent.click(screen.getByRole("button", { name: "Gửi tin nhắn" }));
    expect(
      await screen.findByText("Send this once", { selector: "p" }),
    ).toBeDefined();
    rejectFirstSend(new Error("Network connection lost"));
    await screen.findByRole("alert");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Thử gửi lại" }),
    );
    fireEvent.change(composer, { target: { value: "Changed" } });
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.change(composer, { target: { value: " Send this once " } });
    fireEvent.click(screen.getByRole("button", { name: "Thử gửi lại" }));
    await screen.findByText("Send this once", { selector: "p" });
    await waitFor(() => expect(document.activeElement).toBe(composer));
    expect(api.send).toHaveBeenCalledTimes(2);
    expect(api.send.mock.calls[0]).toEqual(api.send.mock.calls[1]);
  });

  it.each(["room", "copy"])(
    "ignores a late clipboard error after a new %s",
    async (next) => {
      api.chatAccess.mockImplementation(async (room: string) => ({
        room,
        allowed: true,
        source: "MANUAL",
      }));
      api.messages.mockResolvedValue({
        items: [
          {
            id: "first",
            displayName: "Member",
            tier: "SILVER",
            body: "Tin thử",
            createdAt: "2026-10-26T10:02:00Z",
          },
        ],
        hasMore: false,
        nextCursor: null,
      });
      let fail!: () => void;
      const pending = new Promise<void>((_, reject) => {
        fail = () => reject(new Error("clipboard unavailable"));
      });
      const writeText = vi
        .fn()
        .mockImplementationOnce(() => pending)
        .mockResolvedValue(undefined);
      vi.stubGlobal(
        "navigator",
        Object.create(navigator, { clipboard: { value: { writeText } } }),
      );
      try {
        render(
          <QueryClientProvider client={new QueryClient()}>
            <CommunityChat />
          </QueryClientProvider>,
        );
        const menu = await screen.findByLabelText(
          "Thao tác tin nhắn của Member",
        );
        const copy = () => {
          fireEvent.click(menu);
          fireEvent.click(screen.getByRole("button", { name: "Sao chép" }));
        };
        copy();
        expect(writeText).toHaveBeenCalledWith("Tin thử");
        if (next === "room") {
          fireEvent.click(
            screen.getByRole("button", { name: "Phòng Đồng hành" }),
          );
          await screen.findByText("Tin thử");
        } else {
          copy();
          await screen.findByText("Đã sao chép tin nhắn.");
        }
        await act(async () => fail());
        expect(screen.queryByText("Không thể sao chép tin nhắn.")).toBeNull();
        if (next === "copy")
          expect(screen.getByText("Đã sao chép tin nhắn.")).toBeDefined();
      } finally {
        vi.unstubAllGlobals();
      }
    },
  );

  it("keeps loaded history while polling and supports owner edits and removes", async () => {
    const newest = {
      id: "new-message",
      displayName: "Member",
      avatarUrl: null,
      body: "Latest message",
      tier: "SILVER",
      createdAt: "2026-10-26T10:02:00Z",
      editedAt: null,
      isAdmin: false,
      canEdit: true,
      canRemove: true,
    };
    const older = {
      ...newest,
      id: "older-message",
      body: "Older history",
      createdAt: "2026-10-26T09:00:00Z",
      canEdit: false,
      canRemove: false,
    };
    const admin = {
      ...newest,
      id: "admin-message",
      displayName: "Quản trị viên THV",
      body: "Admin announcement",
      isAdmin: true,
      canEdit: false,
      canRemove: false,
    };
    api.editMessage.mockResolvedValue({
      ...newest,
      body: "Edited message",
      editedAt: "2026-10-26T10:04:00Z",
    });
    api.messages.mockImplementation(
      (_room: string, options?: { cursor?: string | null }) =>
        Promise.resolve(
          options?.cursor
            ? { items: [older], hasMore: false, nextCursor: null }
            : {
                items: [newest, admin],
                hasMore: true,
                nextCursor: "cursor-older",
              },
        ),
    );
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <CommunityChat />
      </QueryClientProvider>,
    );

    await screen.findByText("Latest message");
    const newestArticle = screen
      .getByText("Latest message")
      .closest<HTMLElement>("article");
    if (!newestArticle) throw new Error("Expected newest chat message article");
    const adminArticle = screen
      .getByText("Admin announcement")
      .closest<HTMLElement>("article");
    if (!adminArticle) throw new Error("Expected admin chat message article");
    expect(within(adminArticle).getByText("Quản trị viên")).toBeDefined();
    expect(within(adminArticle).queryByText("Kim cương")).toBeNull();
    expect(
      adminArticle?.querySelector(
        'img[src*="/assets/membership/avatar-frames/"]',
      ),
    ).toBeNull();
    api.messages.mockRejectedValueOnce(new TypeError("offline"));
    fireEvent.click(screen.getByRole("button", { name: "Tải tin cũ hơn" }));
    const retryHistory = await screen.findByRole("button", {
      name: "Thử tải lại tin cũ",
    });
    expect(screen.getByText("Latest message")).toBeDefined();
    retryHistory.focus();
    fireEvent.click(retryHistory);
    await screen.findByText("Older history");

    const timeline = screen.getByLabelText("Tin nhắn trong phòng");
    expect(document.activeElement).toBe(timeline);
    Object.defineProperties(timeline, {
      scrollHeight: { value: 600 },
      clientHeight: { value: 200 },
    });
    timeline.scrollTop = 110;
    fireEvent.scroll(timeline);
    queryClient.setQueryData(
      ["membership-chat-history", "member-1", "MEMBER", "latest"],
      {
        items: [
          {
            ...newest,
            id: "polled-message",
            body: "Newly polled message",
            createdAt: "2026-10-26T10:03:00Z",
          },
        ],
        hasMore: true,
        nextCursor: "latest-cursor",
      },
    );
    await screen.findByText("Newly polled message");
    expect(screen.getByText("Older history")).toBeDefined();
    expect(timeline.scrollTop).toBe(110);
    fireEvent.click(screen.getByRole("button", { name: "Tin nhắn mới (1)" }));
    expect(timeline.scrollTop).toBe(600);
    expect(screen.queryByRole("button", { name: /Tin nhắn mới/ })).toBeNull();

    fireEvent.click(
      within(newestArticle).getByLabelText("Thao tác tin nhắn của Member"),
    );
    fireEvent.click(
      within(newestArticle).getByRole("button", {
        name: "Sửa tin nhắn của Member",
      }),
    );
    const editor = screen.getByLabelText("Sửa nội dung tin nhắn");
    expect(document.activeElement).toBe(editor);
    fireEvent.change(editor, {
      target: { value: "Edited message" },
    });
    api.editMessage.mockRejectedValueOnce(new Error("offline"));
    const saveEdit = screen.getByRole("button", { name: "Lưu sửa" });
    fireEvent.click(saveEdit);
    await screen.findByText(/Chưa thể sửa tin nhắn/);
    expect(document.activeElement).toBe(saveEdit);
    expect(screen.getByDisplayValue("Edited message")).toBe(editor);
    expect(api.editMessage).toHaveBeenCalledTimes(1);
    fireEvent.click(saveEdit);
    await screen.findByText("Edited message");
    expect(api.editMessage).toHaveBeenCalledTimes(2);
    expect(document.activeElement).toBe(
      within(newestArticle).getByLabelText("Thao tác tin nhắn của Member"),
    );
    expect(api.editMessage).toHaveBeenCalledWith(
      "new-message",
      "Edited message",
    );
    expect(screen.getByText("Đã chỉnh sửa")).toBeDefined();

    api.removeMessage.mockRejectedValueOnce(new Error("offline"));
    const actions = within(newestArticle).getByLabelText(
      "Thao tác tin nhắn của Member",
    );
    fireEvent.click(actions);
    fireEvent.click(
      within(newestArticle).getByRole("button", {
        name: "Gỡ tin nhắn của Member",
      }),
    );
    await within(newestArticle).findByRole("alert");
    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(document.activeElement).toBe(actions);
    expect(api.removeMessage).toHaveBeenCalledTimes(1);
    fireEvent.click(
      within(newestArticle).getByLabelText("Thao tác tin nhắn của Member"),
    );
    fireEvent.click(
      within(newestArticle).getByRole("button", {
        name: "Gỡ tin nhắn của Member",
      }),
    );
    await waitFor(() =>
      expect(screen.queryByText("Edited message")).toBeNull(),
    );
    expect(document.activeElement).toBe(timeline);
    expect(screen.getByText("Older history")).toBeDefined();
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
