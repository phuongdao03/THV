import { expect, test, type Page, type BrowserContext } from "@playwright/test";

const envelope = (data: unknown) => ({
  success: true,
  data,
  meta: { requestId: "chat-redesign" },
});
const username = "chat-admin";
const screenshotStyle = "nextjs-portal { display: none !important; }";
const author = {
  id: "chat-admin-id",
  username,
  displayName: "Quản trị viên THV",
  avatarUrl: null,
  isAdmin: true,
};
const history = {
  items: [
    {
      id: "message-0",
      username: null,
      displayName: "Lan Anh",
      avatarUrl: null,
      tier: "COMPANION",
      body: "Mọi người có gợi ý làng nghề nào để tham quan cuối tuần không?",
      createdAt: "2026-11-19T08:00:00Z",
      editedAt: null,
      isAdmin: false,
      canEdit: false,
      canRemove: false,
    },
    {
      ...author,
      id: "message-1",
      tier: "MEMBER",
      body: "Chào mừng đến phòng Đồng hành.",
      createdAt: "2026-11-20T02:00:00Z",
      editedAt: null,
      canEdit: false,
      canRemove: false,
    },
  ],
  hasMore: false,
  nextCursor: null as string | null,
};

test("guest browses room list with one sign-in link and no history requests", async ({
  page,
}) => {
  const requests: string[] = [];
  await page.route("**/api/v1/community/chat/**/messages*", (route) => {
    requests.push(route.request().url());
    return route.fulfill({ status: 401, json: { success: false } });
  });
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto("/community/chat");
  await expect(
    page.getByRole("heading", { level: 1, name: "Trò chuyện hội viên" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Đăng nhập để trò chuyện" }),
  ).toHaveCount(1);
  await page.getByRole("button", { name: "Phòng Đồng hành" }).click();
  await expect(
    page.getByRole("navigation", { name: "Các phòng hội viên" }),
  ).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Tin nhắn" })).toHaveCount(0);
  expect(requests).toEqual([]);
});

async function mockChat(
  page: Page,
  context: BrowserContext,
  roomHistory = history,
) {
  await context.addCookies([
    {
      name: "cns_access",
      value: "e2e-access",
      domain: "127.0.0.1",
      path: "/",
      httpOnly: true,
    },
    {
      name: "cns_refresh",
      value: "e2e-refresh",
      domain: "127.0.0.1",
      path: "/",
      httpOnly: true,
    },
    { name: "cns_csrf", value: "e2e-csrf", domain: "127.0.0.1", path: "/" },
  ]);
  const historyRooms: string[] = [];
  await page.route("**/api/v1/community/chat/**", (route) => {
    const parts = new URL(route.request().url()).pathname.split("/");
    const room = parts.at(-2);
    if (parts.at(-1) === "access") {
      return route.fulfill({
        json: envelope({
          room,
          allowed: room !== "PRESTIGE",
          source: room === "PRESTIGE" ? "NONE" : "MANUAL",
        }),
      });
    }
    historyRooms.push(room ?? "");
    return route.fulfill({ json: envelope(roomHistory) });
  });
  await page.route(`**/api/v1/community/members/${username}`, (route) =>
    route.fulfill({
      json: envelope({
        ...author,
        bio: "Hồ sơ công khai.",
        publishedPostCount: 1,
        followerCount: 0,
      }),
    }),
  );

  return historyRooms;
}

for (const moveFocus of [false, true]) {
  test(`keyboard send failure ${moveFocus ? "respects focus in history" : "allows immediate retry"}`, async ({
    page,
    context,
  }) => {
    await mockChat(page, context);
    let fail!: () => void;
    const pending = new Promise<void>((resolve) => {
      fail = resolve;
    });
    const ids: string[] = [];
    await page.route(
      "**/api/v1/community/chat/COMPANION/messages",
      async (route) => {
        if (route.request().method() !== "POST") return route.fallback();
        const payload = route.request().postDataJSON();
        ids.push(payload.clientMessageId);
        if (ids.length === 1) {
          await pending;
          return route.abort("connectionreset");
        }
        return route.fulfill({
          json: envelope({
            ...history.items[0],
            id: "keyboard-retry",
            body: payload.body,
          }),
        });
      },
    );
    await page.goto("/community/chat?room=COMPANION");
    const input = page.getByRole("textbox", { name: "Tin nhắn" });
    const timeline = page.locator(".member-chat__messages");
    await input.fill("Gửi bằng bàn phím");
    await input.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Đang gửi" })).toBeDisabled();
    if (moveFocus) await timeline.focus();
    fail();
    const retry = page.getByRole("button", { name: "Thử gửi lại" });
    await expect(retry).toBeEnabled();
    await expect(input).toHaveValue("Gửi bằng bàn phím");
    if (moveFocus) {
      await expect(timeline).toBeFocused();
      return;
    }
    await expect(retry).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(input).toHaveValue("");
    await expect(input).toBeFocused();
    expect(ids[0]).toBeTruthy();
    expect(ids).toEqual([ids[0], ids[0]]);
  });
}

test("returning to a room restores only its own failed message and retry ID", async ({
  page,
  context,
  isMobile,
}) => {
  await mockChat(page, context);
  const attempts: { body: string; clientMessageId: string }[] = [];
  await page.route("**/api/v1/community/chat/COMPANION/messages", (route) => {
    const request = route.request();
    if (request.method() !== "POST") return route.fallback();
    const payload = request.postDataJSON();
    attempts.push(payload);
    if (attempts.length === 1) return route.abort("connectionreset");
    return route.fulfill({
      json: envelope({
        ...history.items[0],
        id: "retry-success",
        body: payload.body,
      }),
    });
  });
  await page.goto("/community/chat?room=COMPANION");
  const input = page.getByRole("textbox", { name: "Tin nhắn" });
  const retry = page.getByRole("button", { name: "Thử gửi lại" });
  const send = page.getByRole("button", { name: "Gửi tin nhắn" });
  const switchRoom = async (name: string) => {
    if (isMobile)
      await page
        .getByRole("button", { name: "Quay lại danh sách phòng" })
        .click();
    await page.getByRole("button", { name, exact: true }).click();
  };
  await input.fill("Tin nhắn cần gửi lại");
  await send.click();
  await expect(retry).toBeVisible();
  await switchRoom("Sảnh cộng đồng");
  await expect(input).toHaveValue("");
  await expect(retry).toHaveCount(0);
  await input.fill("Nháp ở sảnh");
  await switchRoom("Phòng Đồng hành");
  await expect(input).toHaveValue("Tin nhắn cần gửi lại");
  await expect(retry).toBeVisible();
  if (isMobile) {
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(retry).toBeInViewport({ ratio: 1 });
    await retry.tap();
  } else {
    await retry.press("Enter");
  }
  await expect(input).toHaveValue("");
  await expect(retry).toHaveCount(0);
  await expect(page.locator('[data-message-id="retry-success"]')).toHaveCount(
    1,
  );
  expect(attempts).toHaveLength(2);
  expect(attempts[0]?.clientMessageId).toBeTruthy();
  expect(attempts[1]).toEqual(attempts[0]);
  if (isMobile) await page.setViewportSize({ width: 390, height: 844 });
  await switchRoom("Sảnh cộng đồng");
  await expect(input).toHaveValue("Nháp ở sảnh");
});

test("switching accounts clears room drafts and the previous send retry", async ({
  page,
  context,
}) => {
  await mockChat(page, context);
  const writes: string[] = [];
  await page.route("**/api/v1/community/chat/COMPANION/messages", (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    writes.push(route.request().method());
    return route.abort("connectionreset");
  });
  await page.goto("/community/chat?room=COMPANION");
  const input = page.getByRole("textbox", { name: "Tin nhắn" });
  await input.fill("Bản nháp của phiên đầu");
  await page.getByRole("button", { name: "Gửi tin nhắn" }).click();
  const retry = page.getByRole("button", { name: "Thử gửi lại" });
  await expect(retry).toBeVisible();
  await page.route("**/api/v1/auth/me", async (route) => {
    const response = await route.fetch();
    const current = await response.json();
    current.data.id = "another-chat-member";
    await route.fulfill({ response, json: current });
  });
  const access = page.waitForResponse(
    "**/api/v1/community/chat/COMPANION/access",
  );
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await access;
  await expect(input).toHaveValue("");
  await expect(retry).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Gửi tin nhắn" }),
  ).toBeDisabled();
  expect(writes).toEqual(["POST"]);
});

test("chat separates mobile screens, preserves drafts, and opens the shared Admin card", async ({
  page,
  context,
}, info) => {
  const historyRooms = await mockChat(page, context);
  await page.setViewportSize({ width: 390, height: 820 });
  await page.goto("/community/chat");
  const list = page.getByRole("navigation", { name: "Các phòng hội viên" });
  const companion = list.getByRole("button", { name: "Phòng Đồng hành" });
  const prestige = list.getByRole("button", { name: "Phòng Tinh hoa" });
  const back = page.getByRole("button", { name: "Quay lại danh sách phòng" });
  const composer = page.getByRole("textbox", { name: "Tin nhắn" });
  const bottomNav = page.locator(".site-mobile-navigation");
  await expect(companion).toBeVisible();
  await expect(composer).toBeHidden();
  await expect(bottomNav).toBeVisible();
  await page.screenshot({
    path: info.outputPath("chat-rooms-mobile.png"),
    style: screenshotStyle,
  });

  await companion.click();
  await expect(list).toBeHidden();
  await expect(bottomNav).toBeHidden();
  await expect(composer).toBeVisible();
  await composer.fill("Bản nháp phòng Đồng hành");
  await page
    .getByRole("link", { name: author.displayName, exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: author.displayName }),
  ).toContainText("Hồ sơ công khai.");
  await page.keyboard.press("Escape");
  await back.click();
  await expect(companion).toBeFocused();
  await expect(bottomNav).toBeVisible();
  await prestige.click();
  await expect(
    page.getByText(/Phòng này dành cho hạng Kim cương/),
  ).toBeVisible();
  await expect(composer).toHaveCount(0);
  expect(historyRooms).not.toContain("PRESTIGE");
  await back.click();
  await companion.click();
  await expect(composer).toHaveValue("Bản nháp phòng Đồng hành");

  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme });
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    for (const width of [320, 375, 390, 400, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: width < 768 ? 530 : 900 });
      await expect(composer).toBeInViewport();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width + 1);
      if (width === 390 || width === 1440) {
        await page.screenshot({
          path: info.outputPath(`chat-${theme}-${width}.png`),
          style: screenshotStyle,
        });
      }
    }
  }
});

test("a filtered chat notice can be marked read without opening a room", async ({
  page,
  context,
}) => {
  const historyRooms = await mockChat(page, context);
  const notice = {
    id: "10b23da3-6f07-46c5-b234-9b0639f210bb",
    type: "fixture.chat",
    title: "Cập nhật phòng hội viên",
    body: "Cộng đồng",
    data: {},
    createdAt: "2026-09-22T00:42:00Z",
  };
  let readAt: string | null = null;
  await page.route("**/api/v1/notifications?*", (route) =>
    route.fulfill({
      json: {
        ...envelope([{ ...notice, readAt }]),
        meta: { requestId: "filtered", page: 1, pageSize: 20, total: 1 },
      },
    }),
  );
  const updates: unknown[] = [];
  await page.route(`**/api/v1/notifications/${notice.id}`, (route) => {
    updates.push([route.request().method(), route.request().postDataJSON()]);
    readAt = "2026-09-22T00:45:00Z";
    return route.fulfill({ json: envelope({ ...notice, readAt }) });
  });
  await page.goto("/notifications");
  const item = page.getByRole("button", { name: /Cập nhật phòng hội viên/ });
  await expect(item).toHaveClass(/is-unread/);
  await item.click();
  await expect(item).not.toHaveClass(/is-unread/);
  await expect(item).toBeVisible();
  await expect(page).toHaveURL("/notifications");
  expect(updates).toEqual([["PATCH", { read: true }]]);
  expect(historyRooms).toEqual([]);
});

// The current API filters query strings. Exercise the client link handler in isolation.
test("synthetic notification links open the requested room and respect its access decision", async ({
  page,
  context,
}) => {
  const historyRooms = await mockChat(page, context);
  const items = ["COMPANION", "PRESTIGE"].map((room) => ({
    id: `notice-${room}`,
    type: "announcement",
    title: `Thông báo phòng ${room}`,
    body: "Xem phòng hội viên",
    data: { actionPath: `/community/chat?room=${room}` },
    readAt: "2026-09-22T00:45:00Z",
    createdAt: "2026-09-22T00:42:00Z",
  }));
  await page.route("**/api/v1/notifications?*", (route) =>
    route.fulfill({
      json: {
        ...envelope(items),
        meta: {
          requestId: "chat-notices",
          page: 1,
          pageSize: 20,
          total: items.length,
        },
      },
    }),
  );
  let releaseAccess!: () => void;
  const pendingAccess = new Promise<void>((resolve) => {
    releaseAccess = resolve;
  });
  await page.route(
    "**/api/v1/community/chat/COMPANION/access",
    async (route) => {
      await pendingAccess;
      await route.fallback();
    },
  );
  await page.goto("/notifications");
  const composer = page.getByRole("textbox", { name: "Tin nhắn" });
  const openRoom = async (room: string) => {
    const path = `/community/chat?room=${room}`;
    await page.locator(`main a[href="${path}"]`).click();
    await expect(page).toHaveURL(path);
  };
  try {
    await openRoom("COMPANION");
    await expect(
      page.getByRole("status", { name: "Đang kiểm tra quyền vào phòng" }),
    ).toBeVisible();
    await expect(composer).toHaveCount(0);
    expect(historyRooms).toEqual([]);
  } finally {
    releaseAccess();
  }
  await expect(composer).toBeInViewport();
  const message = page.locator('[data-message-id="message-0"]');
  await expect(message).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL("/notifications");
  await openRoom("PRESTIGE");
  await expect(page.getByText(/Phòng này dành cho hạng/)).toBeVisible();
  await expect(composer).toHaveCount(0);
  await expect(message).toHaveCount(0);
  expect([...new Set(historyRooms)]).toEqual(["COMPANION"]);
});

for (const status of [503, 408, 429, "offline", 403] as const) {
  test(`older history failure ${status} respects room access and the current draft`, async ({
    page,
    context,
  }) => {
    await mockChat(page, context, {
      ...history,
      hasMore: true,
      nextCursor: "older",
    });
    const cursors: string[] = [];
    await page.route("**/community/chat/COMPANION/messages?*", (route) => {
      const cursor = new URL(route.request().url()).searchParams.get("cursor");
      if (!cursor) return route.fallback();
      cursors.push(cursor);
      if (cursors.length === 1) {
        if (status === "offline") return route.abort("connectionreset");
        return route.fulfill({
          status,
          json: { success: false, error: { message: "Fixture" } },
        });
      }
      return route.fulfill({
        json: envelope({
          items: [
            {
              ...history.items[0]!,
              id: "older",
              createdAt: "2026-11-01T00:00:00Z",
            },
          ],
          hasMore: false,
          nextCursor: null,
        }),
      });
    });
    await page.goto("/community/chat?room=COMPANION");
    const composer = page.getByRole("textbox", {
      name: "Tin nhắn",
      exact: true,
    });
    await composer.fill("Nháp đang viết");
    const load = page.getByRole("button", { name: "Tải tin cũ hơn" });
    await load.press("Enter");
    const messages = page.locator("[data-message-id]");
    if (status === 403) {
      await expect(
        page.getByText(/Chưa thể tải cuộc trò chuyện/),
      ).toBeVisible();
      await expect(messages).toHaveCount(0);
      await expect(load).toHaveCount(0);
      expect(cursors).toEqual(["older"]);
      return;
    }
    await expect.poll(() => cursors.length).toBe(1);
    const retry = page.getByRole("button", { name: "Thử tải lại tin cũ" });
    await expect(retry).toBeFocused();
    await expect(messages).toHaveCount(2);
    await page.keyboard.press("Enter");
    await expect(messages).toHaveCount(3);
    await expect(page.locator('[data-message-id="older"]')).toHaveCount(1);
    await expect(page.getByLabel("Tin nhắn trong phòng")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(
      page.locator('[data-message-id="older"] summary'),
    ).toBeFocused();
    await expect(composer).toHaveValue("Nháp đang viết");
    expect(cursors).toEqual(["older", "older"]);
  });
}

async function mockLongChat(
  page: Page,
  context: BrowserContext,
  editable = false,
  nextCursor: string | null = null,
) {
  await mockChat(page, context, {
    ...history,
    hasMore: nextCursor !== null,
    nextCursor,
    items: Array.from({ length: 24 }, (_, index) => ({
      ...history.items[0]!,
      id: `message-${index}`,
      canEdit: editable && index === 23,
      body: `Tin thử nghiệm ${index}`,
      createdAt: new Date(1700000000000 + index * 60000).toISOString(),
    })),
  });
}

test("slow history preserves the reader's new position while older messages load", async ({
  page,
  context,
}) => {
  await mockLongChat(page, context, false, "older");
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const path = "**/community/chat/COMPANION/messages?*cursor=older";
  await page.route(path, async (route) => {
    await pending;
    await route.fulfill({
      json: envelope({
        items: [
          {
            ...history.items[0]!,
            id: "older",
            createdAt: "2023-11-01T00:00:00Z",
          },
        ],
        hasMore: false,
        nextCursor: null,
      }),
    });
  });
  await page.goto("/community/chat?room=COMPANION");
  const list = page.locator(".member-chat__messages");
  const current = page.locator('[data-message-id="message-10"]');
  const composer = page.getByRole("textbox", { name: "Tin nhắn", exact: true });
  const position = () =>
    current.evaluate((el) => el.getBoundingClientRect().top);
  let before: number;
  try {
    await Promise.all([
      page.waitForRequest(path),
      page.getByRole("button", { name: "Tải tin cũ hơn" }).click(),
    ]);
    await composer.fill("Đang soạn khi chờ tin cũ");
    await current.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await expect(current).toBeInViewport({ ratio: 1 });
    expect(await list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    before = await position();
  } finally {
    release();
  }
  await expect(page.locator('[data-message-id="older"]')).toHaveCount(1);
  await expect(composer).toBeFocused();
  await expect(composer).toHaveValue("Đang soạn khi chờ tin cũ");
  await expect
    .poll(async () => Math.abs((await position()) - before))
    .toBeLessThanOrEqual(1);
});

test("failed removal warns only on the selected message and supports keyboard retry", async ({
  page,
  context,
}) => {
  await mockChat(page, context, {
    ...history,
    items: history.items.map((item, index) => ({
      ...item,
      canRemove: index === 1,
    })),
  });
  const requests: string[] = [];
  await page.route("**/api/v1/community/chat/messages/message-1", (route) => {
    requests.push(route.request().method());
    if (requests.length === 1) return route.abort("connectionreset");
    return route.fulfill({ json: envelope({ status: "removed" }) });
  });
  await page.goto("/community/chat?room=COMPANION");
  const messages = page.locator("[data-message-id]");
  const target = page.locator('[data-message-id="message-1"]');
  const menu = target.locator("summary");
  const remove = target.getByRole("button", { name: /Gỡ tin nhắn/ });
  await menu.press("Enter");
  await remove.press("Enter");
  await expect(target.getByRole("alert")).toBeInViewport({ ratio: 1 });
  await expect(messages.getByRole("alert")).toHaveCount(1);
  await expect(menu).toBeFocused();
  expect(requests).toEqual(["DELETE"]);
  await page.keyboard.press("Enter");
  await remove.press("Enter");
  await expect(target).toHaveCount(0);
  await expect(messages).toHaveCount(1);
  await expect(messages.getByRole("alert")).toHaveCount(0);
  await expect(page.locator(".member-chat__messages")).toBeFocused();
  expect(requests).toEqual(["DELETE", "DELETE"]);
});

for (const outcome of ["error", "success"] as const) {
  test(`a delayed removal ${outcome} does not interrupt a new draft`, async ({
    page,
    context,
  }) => {
    await mockChat(page, context, {
      ...history,
      items: [{ ...history.items[0]!, canRemove: true }],
    });
    const path = "**/api/v1/community/chat/messages/message-0";
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(path, async (route) => {
      await pending;
      if (outcome === "success") {
        return route.fulfill({ json: envelope({ status: "removed" }) });
      }
      await route.abort("connectionreset");
    });
    await page.goto("/community/chat?room=COMPANION");
    const target = page.locator('[data-message-id="message-0"]');
    const composer = page.getByRole("textbox", {
      name: "Tin nhắn",
      exact: true,
    });
    await target.locator("summary").press("Enter");
    try {
      await Promise.all([
        page.waitForRequest(path),
        target.getByRole("button", { name: /Gỡ tin nhắn/ }).press("Enter"),
      ]);
      await composer.fill("Nháp đang viết");
    } finally {
      release();
    }
    if (outcome === "success") await expect(target).toHaveCount(0);
    else await expect(target.getByRole("alert")).toBeVisible();
    await expect(composer).toBeFocused();
    await expect(composer).toHaveValue("Nháp đang viết");
  });
}

test("editing the last message keeps keyboard focus and the save action in view", async ({
  page,
  context,
}) => {
  await mockLongChat(page, context, true);
  await page.goto("/community/chat?room=COMPANION");
  const last = page.locator('[data-message-id="message-23"]');
  const menu = last.locator("summary");
  await menu.press("Enter");
  await last.getByRole("button", { name: /Sửa tin nhắn/ }).press("Enter");
  const editor = last.getByRole("textbox", { name: "Sửa nội dung tin nhắn" });
  await expect(editor).toBeFocused();
  await expect(editor).toHaveValue("Tin thử nghiệm 23");
  await expect(last.getByRole("button", { name: "Lưu sửa" })).toBeInViewport({
    ratio: 1,
  });
  await editor.fill("Chỉnh sửa thử");
  await page.keyboard.press("Tab");
  await expect(last.getByRole("button", { name: "Hủy" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(menu).toBeFocused();
  await expect(last.getByText("Tin thử nghiệm 23")).toBeVisible();
});

test("a failed edit keeps the warning and keyboard retry visible", async ({
  page,
  context,
}) => {
  await mockLongChat(page, context, true);
  const writes: string[] = [];
  await page.route("**/api/v1/community/chat/messages/message-23", (route) => {
    writes.push(route.request().postDataJSON().body);
    return route.abort("connectionreset");
  });
  await page.goto("/community/chat?room=COMPANION");
  const last = page.locator('[data-message-id="message-23"]');
  await last.locator("summary").press("Enter");
  await last.getByRole("button", { name: /Sửa tin nhắn/ }).press("Enter");
  const editor = last.getByRole("textbox");
  const save = last.getByRole("button", { name: "Lưu sửa" });
  const warning = last.getByRole("alert");
  await editor.fill("Nội dung chưa lưu");
  await save.press("Enter");
  for (const attempt of [1, 2]) {
    await expect.poll(() => writes.length).toBe(attempt);
    await expect(warning).toBeInViewport({ ratio: 1 });
    await expect(save).toBeFocused();
    await expect(save).toBeInViewport({ ratio: 1 });
    await expect(editor).toHaveValue("Nội dung chưa lưu");
    if (attempt === 1) await page.keyboard.press("Enter");
  }
  expect(writes).toEqual(["Nội dung chưa lưu", "Nội dung chưa lưu"]);
});

for (const outcome of ["success", "failure"]) {
  test(`a late edit response leaves focus and unsent text in the composer (${outcome})`, async ({
    page,
    context,
  }) => {
    await mockLongChat(page, context, true);
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const path = "**/api/v1/community/chat/messages/message-23";
    await page.route(path, async (route) => {
      await pending;
      if (outcome === "failure") return route.abort("connectionreset");
      await route.fulfill({
        json: envelope({
          ...history.items[0]!,
          id: "message-23",
          createdAt: new Date(1700000000000 + 23 * 60000).toISOString(),
          editedAt: "2026-11-20T02:00:00Z",
          body: route.request().postDataJSON().body,
          canEdit: true,
        }),
      });
    });
    await page.goto("/community/chat?room=COMPANION");
    const last = page.locator('[data-message-id="message-23"]');
    await last.locator("summary").press("Enter");
    await last.getByRole("button", { name: /Sửa tin nhắn/ }).press("Enter");
    await last.getByRole("textbox").fill("Tin đã sửa");
    const composer = page.getByRole("textbox", {
      name: "Tin nhắn",
      exact: true,
    });
    try {
      const [request] = await Promise.all([
        page.waitForRequest(path),
        last.getByRole("button", { name: "Lưu sửa" }).press("Enter"),
      ]);
      expect(request.method()).toBe("PATCH");
      await composer.fill("Nháp mới");
    } finally {
      release();
    }
    if (outcome === "failure") {
      await expect(last.getByRole("alert")).toBeVisible();
      await expect(last.getByRole("textbox")).toHaveValue("Tin đã sửa");
    } else {
      await expect(last.getByText("Tin đã sửa", { exact: true })).toBeVisible();
    }
    await expect(composer).toBeFocused();
    await expect(composer).toHaveValue("Nháp mới");
  });
}

test("keyboard copy returns to the menu and clears previous feedback while pending", async ({
  page,
  context,
}) => {
  await mockChat(page, context);
  await page.addInitScript(() => {
    let first = true;
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async () => {
          if (first) {
            first = false;
            return;
          }
          await new Promise<void>((resolve) =>
            window.addEventListener("finish-copy", () => resolve(), {
              once: true,
            }),
          );
          throw new Error("clipboard unavailable");
        },
      },
    });
  });
  await page.goto("/community/chat?room=COMPANION");
  const message = page.locator('[data-message-id="message-0"]');
  const menu = message.locator("summary");
  const copy = message.getByRole("button", { name: "Sao chép" });
  await menu.press("Enter");
  await copy.press("Enter");
  const success = page.getByText("Đã sao chép tin nhắn.");
  await expect(success).toBeVisible();
  await expect(menu).toBeFocused();
  await page.keyboard.press("Enter");
  await copy.press("Enter");
  await expect(success).toHaveCount(0);
  const composer = page.getByRole("textbox", { name: "Tin nhắn", exact: true });
  await composer.fill("Nháp đang viết");
  await page.evaluate(() => window.dispatchEvent(new Event("finish-copy")));
  await expect(page.getByText("Không thể sao chép tin nhắn.")).toBeVisible();
  await expect(composer).toBeFocused();
  await expect(composer).toHaveValue("Nháp đang viết");
});

test("copy feedback keeps a long chat pinned only for readers at the latest message", async ({
  page,
  context,
}) => {
  await mockLongChat(page, context);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async () => {} },
    });
  });
  const list = page.locator(".member-chat__messages");
  const distance = () =>
    list.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop);
  for (const atEnd of [true, false]) {
    await page.goto("/community/chat?room=COMPANION");
    await expect(page.locator('[data-message-id="message-23"]')).toBeVisible();
    await expect.poll(distance).toBeLessThanOrEqual(1);
    if (!atEnd) await list.evaluate((el) => (el.scrollTop = 0));
    const message = page.locator(
      `[data-message-id="message-${atEnd ? 22 : 0}"]`,
    );
    await message.locator("summary").click();
    await message.getByRole("button", { name: "Sao chép" }).click();
    await expect(page.getByText("Đã sao chép tin nhắn.")).toBeVisible();
    if (atEnd) await expect.poll(distance).toBeLessThanOrEqual(1);
    else await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBe(0);
  }
});

test("chat controls stay inside changing safe areas on rotation", async ({
  page,
  context,
}) => {
  await mockLongChat(page, context);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/community/chat?room=COMPANION");
  const input = page.getByRole("textbox", { name: "Tin nhắn", exact: true });
  await input.fill("Nháp khi xoay màn hình");
  const cdp = await context.newCDPSession(page);
  const controls = page.locator(
    '.member-chat__back, .member-chat__composer textarea, .member-chat__composer button, [data-message-id="message-23"]',
  );
  await expect(controls).toHaveCount(4);
  for (const [width, height, top, right, bottom, left] of [
    [844, 390, 24, 47, 21, 47],
    [667, 375, 0, 0, 21, 44],
    [667, 375, 0, 44, 21, 0],
    [390, 844, 44, 0, 34, 0],
    [320, 568, 0, 0, 0, 0],
  ] as const) {
    await page.setViewportSize({ width, height });
    const insets = { top, right, bottom, left };
    await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets });
    const shell = page.locator(".member-chat[data-conversation-open]");
    await expect(shell).toHaveCSS("height", height + "px");
    await expect(shell).toHaveCSS("padding-left", left + "px");
    await expect(shell).toHaveCSS("padding-right", right + "px");
    await expect
      .poll(
        () =>
          controls.evaluateAll((nodes, safe) => {
            if (nodes.length !== 4) return ["Missing chat controls"];
            const viewport = window.visualViewport!;
            return nodes.flatMap((node) => {
              const { x, y, right, bottom } = node.getBoundingClientRect();
              if (
                x >= safe.left &&
                right <= viewport.width - safe.right + 1 &&
                y >= viewport.offsetTop + safe.top &&
                bottom <= viewport.offsetTop + viewport.height - safe.bottom + 1
              )
                return [];
              return [{ node: node.tagName, x, y, right, bottom }];
            });
          }, insets),
        { message: `Safe area at ${width}×${height}`, timeout: 4000 },
      )
      .toEqual([]);
    await expect(input).toHaveValue("Nháp khi xoay màn hình");
  }
});

test("chat respects reading position when only the bottom safe area grows above the keyboard", async ({
  page,
  context,
}) => {
  await mockLongChat(page, context);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/community/chat?room=COMPANION");
  const input = page.getByRole("textbox", { name: "Tin nhắn", exact: true });
  await input.fill("Nháp khi mở bàn phím");
  const cdp = await context.newCDPSession(page);
  const list = page.locator(".member-chat__messages");
  const composer = page.locator(".member-chat__composer");
  const last = page.locator('[data-message-id="message-23"]');
  await expect(last).toBeVisible();
  await page.evaluate(() => {
    const viewport = window.visualViewport!;
    Object.defineProperties(viewport, {
      height: { configurable: true, value: 260 },
      offsetTop: { configurable: true, value: 36 },
    });
    viewport.dispatchEvent(new Event("resize"));
  });
  const shell = page.locator(".member-chat[data-conversation-open]");
  await expect(shell).toHaveCSS("top", "36px");
  await expect(shell).toHaveCSS("height", "260px");
  const distance = () =>
    list.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop);
  const changeInset = async (bottom: number) => {
    await cdp.send("Emulation.setSafeAreaInsetsOverride", {
      insets: { left: 47, right: 47, bottom },
    });
    await expect(composer).toHaveCSS("padding-bottom", bottom + "px");
    // Allow the resize observer and any resulting scroll event to run.
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
  };
  await changeInset(8);
  await expect.poll(distance).toBeLessThanOrEqual(1);
  await changeInset(34);
  await expect.poll(distance, { timeout: 3000 }).toBeLessThanOrEqual(1);
  await expect
    .poll(() =>
      last.evaluate(
        (el) =>
          el.getBoundingClientRect().bottom <=
          el.closest(".member-chat__messages")!.getBoundingClientRect().bottom +
            1,
      ),
    )
    .toBe(true);
  const sendBottom = await composer
    .locator("button")
    .evaluate((el) => el.getBoundingClientRect().bottom);
  expect(sendBottom).toBeLessThanOrEqual(36 + 260 - 34 + 1);
  await changeInset(8);
  await list.evaluate(
    (el) =>
      new Promise<void>((resolve) => {
        el.addEventListener("scroll", () => resolve(), { once: true });
        el.scrollTop = 100;
      }),
  );
  await expect.poll(distance).toBeGreaterThan(100);
  await changeInset(34);
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBe(100);
  await expect(input).toHaveValue("Nháp khi mở bàn phím");
});

test("large text leaves room for both composer focus outlines on desktop", async ({
  page,
  context,
}) => {
  await mockLongChat(page, context);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/community/chat?room=COMPANION");
  const input = page.getByRole("textbox", { name: "Tin nhắn", exact: true });
  await input.fill("Việt Nam");
  await page.evaluate(async () => {
    document.documentElement.style.fontSize = "200%";
    await document.fonts.ready;
    window.scrollTo(0, 0);
  });
  const send = page.locator(".member-chat__composer button");
  for (const [key, control] of [
    ["Tab", send],
    ["Shift+Tab", input],
  ] as const) {
    await page.keyboard.press(key);
    await expect(control).toBeFocused();
    await expect
      .poll(() =>
        page
          .locator(".member-chat__composer")
          .evaluate(
            (el) => el.getBoundingClientRect().bottom <= window.innerHeight,
          ),
      )
      .toBe(true);
  }
});

test("send errors stay above the keyboard and safe area at large text", async ({
  page,
  context,
}) => {
  await mockLongChat(page, context);
  await page.route("**/api/v1/community/chat/COMPANION/messages", (route) =>
    route.request().method() === "POST"
      ? route.abort("connectionreset")
      : route.fallback(),
  );
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/community/chat?room=COMPANION");
  const last = page.getByText("Tin thử nghiệm 23", { exact: true });
  await expect(last).toBeVisible();
  const input = page.getByRole("textbox", { name: "Tin nhắn" });
  await input.fill("Tin nhắn thử");
  await input.press("Tab");
  await page.keyboard.press("Enter");
  const retry = page.getByRole("button", { name: "Thử gửi lại" });
  const warning = page.locator('.member-chat__feedback[role="alert"]');
  await expect(retry).toBeFocused();
  const cdp = await context.newCDPSession(page);
  for (const [width, height, visible, side, bottom, top] of [
    [320, 568, 285, 0, 34, 0],
    [844, 390, 260, 47, 21, 24],
  ] as const) {
    await page.setViewportSize({ width, height });
    await cdp.send("Emulation.setSafeAreaInsetsOverride", {
      insets: { left: side, right: side, bottom, top },
    });
    await page.evaluate(async (h) => {
      document.documentElement.style.fontSize = "200%";
      Object.defineProperty(window.visualViewport!, "height", {
        configurable: true,
        value: h,
      });
      window.visualViewport!.dispatchEvent(new Event("resize"));
      await document.fonts.ready;
    }, visible);
    await expect(page.locator(".member-chat[data-dedicated]")).toHaveCSS(
      "height",
      visible + "px",
    );
    await expect
      .poll(() =>
        warning.evaluate((el) => {
          const box = el.getBoundingClientRect();
          return box.bottom + el.scrollHeight - el.clientHeight;
        }),
      )
      .toBeLessThanOrEqual(visible - bottom + 1);
    // Keep room for a short word, even when the retry label scales up.
    const usableWidthInEm = await input.evaluate((el) => {
      const style = getComputedStyle(el);
      return (
        (el.clientWidth -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight)) /
        parseFloat(style.fontSize)
      );
    });
    expect(usableWidthInEm).toBeGreaterThanOrEqual(3);
    await expect(retry).toHaveText("Thử gửi lại");
    await expect(input).toHaveValue("Tin nhắn thử");
    await expect(retry).toBeFocused();
    await expect(last).toBeInViewport({ ratio: 0.99 });
  }
});

test("large text during keyboard resize keeps the latest line and send control reachable", async ({
  page,
  context,
}) => {
  await mockLongChat(page, context, true);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/community/chat?room=COMPANION");
  const last = page.getByText("Tin thử nghiệm 23", { exact: true });
  await expect(last).toBeVisible();
  const input = page.getByRole("textbox", { name: "Tin nhắn", exact: true });
  await input.fill("Việt Nam");
  const send = page.locator(".member-chat__composer button");
  const list = page.locator(".member-chat__messages");
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setSafeAreaInsetsOverride", {
    insets: { bottom: 34 },
  });
  // Change text size between the list resize and delivery of its scroll event.
  await list.evaluate(async (el) => {
    await document.fonts.ready;
    await new Promise<void>((resolve) => {
      const observer = new ResizeObserver(() => {
        observer.disconnect();
        document.documentElement.style.fontSize = "200%";
        resolve();
      });
      observer.observe(el);
      Object.defineProperty(window.visualViewport!, "height", {
        configurable: true,
        value: 420,
      });
      window.visualViewport!.dispatchEvent(new Event("resize"));
    });
  });
  for (const [width, height, visible, side, bottom, top] of [
    [320, 568, 285, 0, 34, 0],
    [844, 390, 260, 47, 21, 24],
    [390, 844, 390, 0, 34, 44],
  ] as const) {
    await page.setViewportSize({ width, height });
    await cdp.send("Emulation.setSafeAreaInsetsOverride", {
      insets: { left: side, right: side, bottom, top },
    });
    await page.evaluate((h) => {
      Object.defineProperty(window.visualViewport!, "height", {
        configurable: true,
        value: h,
      });
      window.visualViewport!.dispatchEvent(new Event("resize"));
    }, visible);
    await expect(page.locator(".member-chat[data-dedicated]")).toHaveCSS(
      "height",
      visible + "px",
    );
    await expect
      .poll(() =>
        last.evaluate((el) => {
          const bounds = el
            .closest(".member-chat__messages")!
            .getBoundingClientRect();
          const line = el.getBoundingClientRect();
          return line.top >= bounds.top - 1 && line.bottom <= bounds.bottom + 1;
        }),
      )
      .toBe(true);
    await expect(input).toHaveValue("Việt Nam");
    await expect(input).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(send).toBeFocused();
    for (const control of [input, send]) {
      const box = (await control.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.y + box.height).toBeLessThanOrEqual(visible - bottom + 1);
      expect(box.x).toBeGreaterThanOrEqual(side);
      expect(box.x + box.width).toBeLessThanOrEqual(width - side + 1);
    }
    await page.keyboard.press("Shift+Tab");
  }
});

test("large text keeps the reader position across tablet and phone layouts", async ({
  page,
  context,
}) => {
  await mockLongChat(page, context);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/community/chat?room=COMPANION");
  await expect(page.locator('[data-message-id="message-23"]')).toBeVisible();
  const list = page.locator(".member-chat__messages");
  await page.evaluate(async () => {
    document.documentElement.style.fontSize = "200%";
    await document.fonts.ready;
  });
  const gap = () =>
    list.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop);
  await expect.poll(gap).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(page.locator(".member-chat__rooms")).toBeVisible();
  await expect.poll(gap).toBeLessThanOrEqual(1);
  await list.evaluate(
    (el) =>
      new Promise<void>((resolve) => {
        el.addEventListener("scroll", () => resolve(), { once: true });
        el.scrollTop = 100;
      }),
  );
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.locator(".member-chat__rooms")).toBeHidden();
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBe(100);
});

test("chat deep link preserves Vietnamese composition and the last message on rotation", async ({
  page,
  context,
}) => {
  await mockLongChat(page, context);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/community/chat?room=COMPANION");
  const input = page.getByRole("textbox", { name: "Tin nhắn" });
  await input.focus();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Input.imeSetComposition", {
    text: "Việ",
    selectionStart: 3,
    selectionEnd: 3,
  });
  await cdp.send("Input.insertText", { text: "Việt Nam" });
  await expect(input).toHaveValue("Việt Nam");
  const send = page.locator(".member-chat__composer button");
  const last = page.locator('[data-message-id="message-23"]');
  await expect(last).toBeVisible();
  for (const [width, height, visible] of [
    [844, 390, 390],
    [844, 390, 260],
    [390, 844, 390],
    [390, 844, 844],
  ] as const) {
    if (page.viewportSize()?.width !== width)
      await page.setViewportSize({ width, height });
    await page.evaluate((h) => {
      const viewport = window.visualViewport!;
      Object.defineProperty(viewport, "height", {
        configurable: true,
        value: h,
      });
      viewport.dispatchEvent(new Event("resize"));
    }, visible);
    await expect(page.locator(".member-chat[data-dedicated]")).toHaveCSS(
      "height",
      visible + "px",
    );
    await expect
      .poll(async () =>
        send.evaluate((el) => {
          const b = el.getBoundingClientRect();
          return (
            b.top >= 0 &&
            b.bottom <= window.visualViewport!.height + 1 &&
            el.contains(
              document.elementFromPoint(
                b.left + b.width / 2,
                b.top + b.height / 2,
              ),
            )
          );
        }),
      )
      .toBe(true);
    await expect
      .poll(async () =>
        last.evaluate((el) => {
          const list = el.closest(".member-chat__messages")!;
          return (
            Math.abs(list.scrollHeight - list.clientHeight - list.scrollTop) <=
              1 &&
            el.getBoundingClientRect().bottom <=
              list.getBoundingClientRect().bottom + 1
          );
        }),
      )
      .toBe(true);
    await expect(input).toHaveValue("Việt Nam");
  }
});
