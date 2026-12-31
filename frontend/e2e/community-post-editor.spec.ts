import { expect, test, type Page } from "@playwright/test";
import {
  expectActiveWorker,
  expectOfflineShellOnly,
  updateWorker,
} from "./pwa-worker";

const category = { id: "heritage", name: "Di sản", slug: "heritage" };
const draft = {
  id: "editor-test",
  title: "Bài viết thử",
  slug: "bai-viet-thu",
  content: "Nội dung ban đầu",
  category,
  status: "DRAFT",
  images: [],
  tags: [],
  relatedWork: null,
};
const envelope = (data: unknown) => ({
  success: true,
  data,
  meta: { requestId: "editor-recovery" },
});

test.beforeEach(async ({ context, page }) => {
  await context.addCookies(
    ["access", "refresh", "csrf", "e2e_persona"].map((name) => ({
      name: "cns_" + name,
      value: name === "e2e_persona" ? "applicant" : "e2e-" + name,
      domain: "127.0.0.1",
      path: "/",
    })),
  );
  await page.route("**/api/v1/community/categories", (route) =>
    route.fulfill({ json: envelope([category]) }),
  );
});

test("related work search waits for Enter after IME confirmation", async ({
  page,
}) => {
  const queries: string[] = [];
  await page.route("**/api/v1/public/works?**", (route) => {
    const query = new URL(route.request().url()).searchParams.get("query");
    queries.push(query ?? "");
    return route.fulfill({ json: envelope([]) });
  });
  await page.goto("/community/new");
  const field = page.getByLabel("Tìm tác phẩm đã xuất bản");
  await field.fill("Gố");
  const allowed = await field.evaluate((input) =>
    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
        isComposing: true,
      }),
    ),
  );
  expect(allowed).toBe(true);
  await field.fill("Gốm");
  await field.press("Enter");
  await expect.poll(() => queries).toEqual(["Gốm"]);
});

test("changing work keywords hides stale results but keeps the linked draft work", async ({
  page,
}) => {
  const queries: string[] = [];
  const writes: string[] = [];
  await page.route("**/api/v1/public/works?**", (route) => {
    const query = new URL(route.request().url()).searchParams.get("query");
    queries.push(query ?? "");
    const item =
      query === "Gốm"
        ? { id: "pottery", title: "Gốm Việt", slug: "gom" }
        : { id: "silk", title: "Lụa Việt", slug: "lua" };
    return route.fulfill({ json: envelope([item]) });
  });
  await page.route("**/api/v1/community/posts**", (route) => {
    const payload = route.request().postDataJSON();
    writes.push(route.request().method() + " " + payload.relatedWorkId);
    return route.fulfill({ json: envelope({ ...draft, ...payload }) });
  });
  await page.goto("/community/new");
  const field = page.getByLabel("Tìm tác phẩm đã xuất bản");
  await field.fill("Gốm");
  await field.press("Enter");
  const old = page.getByRole("button", { name: "Chọn tác phẩm: Gốm Việt" });
  await old.click();
  await field.fill(" Gốm ");
  await expect(old).toBeVisible();
  await field.fill("Lụa");
  await expect(old).toHaveCount(0, { timeout: 3000 });
  expect(queries).toEqual(["Gốm"]);
  await field.press("Enter");
  await expect(
    page.getByRole("button", { name: "Chọn tác phẩm: Lụa Việt" }),
  ).toBeVisible();
  await expect(
    page.getByRole("status").filter({ hasText: "Đã liên kết: Gốm Việt" }),
  ).toBeVisible();
  await page.locator("#community-post-title").fill(draft.title);
  await page.locator("#community-post-content").fill(draft.content);
  await page.locator("#community-post-category").selectOption(category.id);
  await page.getByRole("button", { name: "Lưu bản nháp" }).click();
  await expect(page.getByText("Bản nháp đã được lưu.")).toBeVisible();
  expect(queries).toEqual(["Gốm", "Lụa"]);
  expect(writes).toEqual(["POST pottery"]);
});

for (const field of ["title", "content"] as const) {
  test(`Vietnamese composition pauses draft writes in ${field}`, async ({
    page,
    context,
  }) => {
    await page.clock.install();
    const writes: string[] = [];
    await page.route("**/api/v1/community/posts**", (route) => {
      const payload = route.request().postDataJSON();
      writes.push(route.request().method() + " " + payload[field]);
      return route.fulfill({ json: envelope({ ...draft, ...payload }) });
    });
    await page.goto("/community/new");
    await page.locator("#community-post-category").selectOption(category.id);
    const title = page.locator("#community-post-title");
    const content = page.locator("#community-post-content");
    await (field === "title" ? content : title).fill("Bài viết thử");
    const input = field === "title" ? title : content;
    await input.focus();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Input.imeSetComposition", {
      text: "Việ",
      selectionStart: 3,
      selectionEnd: 3,
    });
    await expect(input).toHaveValue("Việ");
    await page.clock.fastForward(3000);
    await cdp.send("Input.insertText", { text: "Việt Nam" });
    await expect(input).toHaveValue("Việt Nam");
    await page.clock.fastForward(3000);
    await expect(page.getByText("Bản nháp đã tự lưu.")).toBeVisible();
    expect(writes).toEqual(["POST Việt Nam"]);
    await input.fill("");
    await cdp.send("Input.imeSetComposition", {
      text: "Thà",
      selectionStart: 3,
      selectionEnd: 3,
    });
    await expect(input).toHaveValue("Thà");
    await page.clock.fastForward(3000);
    await cdp.send("Input.insertText", { text: "Thành phố" });
    await expect(input).toHaveValue("Thành phố");
    await page.clock.fastForward(3000);
    await expect(page.getByText("Bản nháp đã tự lưu.")).toBeVisible();
    expect(writes).toEqual(["POST Việt Nam", "PATCH Thành phố"]);
  });
}

test("undo and redo save only confirmed Vietnamese composition", async ({
  page,
  context,
}) => {
  await page.clock.install();
  const writes: string[] = [];
  await page.route("**/api/v1/community/posts**", (route) => {
    const payload = route.request().postDataJSON();
    writes.push(route.request().method() + " " + payload.content);
    return route.fulfill({ json: envelope({ ...draft, ...payload }) });
  });
  await page.goto("/community/new");
  await page.locator("#community-post-category").selectOption(category.id);
  await page.locator("#community-post-title").fill("Bài viết thử");
  const input = page.locator("#community-post-content");
  await input.fill("Tinh hoa ");
  const cdp = await context.newCDPSession(page);
  await cdp.send("Input.imeSetComposition", {
    text: "Việ",
    selectionStart: 3,
    selectionEnd: 3,
  });
  await expect(input).toHaveValue("Tinh hoa Việ");
  await cdp.send("Input.insertText", { text: "Việt" });
  await expect(input).toHaveValue("Tinh hoa Việt");
  await page.clock.fastForward(3000);
  await expect(page.getByText("Bản nháp đã tự lưu.")).toBeVisible();
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  await page.clock.fastForward(3000);
  await expect
    .poll(() => writes)
    .toEqual(["POST Tinh hoa Việt", "PATCH Tinh hoa"]);
  await expect(input).toHaveValue("Tinh hoa ");
  await page.getByRole("button", { name: "Làm lại" }).click();
  await page.clock.fastForward(3000);
  await expect
    .poll(() => writes)
    .toEqual(["POST Tinh hoa Việt", "PATCH Tinh hoa", "PATCH Tinh hoa Việt"]);
  await expect(input).toHaveValue("Tinh hoa Việt");
});

async function switchEditorAccount(page: Page) {
  await page.route("**/api/v1/auth/me", async (route) => {
    const response = await route.fetch();
    const current = await response.json();
    current.data.id = "second-account";
    await route.fulfill({ response, json: current });
  });
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
}

test("a late draft response cannot publish or replace the next account's edits", async ({
  page,
  context,
}) => {
  await page.clock.install();
  const writes: string[] = [];
  const payloads: unknown[] = [];
  let releaseDraft!: () => void;
  const pending = new Promise<void>((resolve) => {
    releaseDraft = resolve;
  });
  await page.route("**/api/v1/community/posts**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    writes.push(request.method() + " " + path);
    payloads.push(request.postDataJSON());
    if (writes.length === 1) {
      await pending;
      return route.fulfill({ json: envelope(draft) });
    }
    return route.fulfill({
      json: envelope({
        ...draft,
        ...request.postDataJSON(),
        id: "second-draft",
      }),
    });
  });
  await page.goto("/community/new");
  const title = page.getByLabel("Tiêu đề", { exact: true });
  const content = page.getByLabel("Nội dung", { exact: true });
  const categorySelect = page.locator("#community-post-category");
  await title.fill(draft.title);
  await content.fill(draft.content);
  await categorySelect.selectOption(category.id);
  const [creation] = await Promise.all([
    page.waitForRequest("**/api/v1/community/posts"),
    page.getByRole("button", { name: "Đăng bài" }).press("Enter"),
  ]);
  try {
    await expect(page.getByRole("button", { name: "Đăng bài" })).toBeDisabled();
    await expect(content).toBeDisabled();
    await expect(page.getByRole("button", { name: "In đậm" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Hoàn tác" })).toBeDisabled();
    await expect(content).toHaveValue(draft.content);
    await switchEditorAccount(page);
    await expect(title).toHaveValue("");
    await expect(page.getByRole("button", { name: "In đậm" })).toBeEnabled();
    await expect(content).toHaveValue("");
    await title.fill("Bài của tài khoản sau");
  } finally {
    releaseDraft();
  }
  const lateResponse = await creation.response();
  expect(lateResponse?.ok()).toBe(true);
  await lateResponse?.finished();
  await content.fill("Nội dung của tài khoản sau");
  await categorySelect.selectOption(category.id);
  await page.clock.fastForward(2000);
  await expect(page.getByText("Bản nháp đã tự lưu.")).toBeVisible();
  expect(payloads[1]).toMatchObject({
    title: "Bài của tài khoản sau",
    content: "Nội dung của tài khoản sau",
  });
  await expect(page).toHaveURL("/community/new");
  await expect(title).toHaveValue("Bài của tài khoản sau");
  await expect(content).toHaveValue("Nội dung của tài khoản sau");
  expect(writes).toEqual(Array(2).fill("POST /api/v1/community/posts"));

  await context.clearCookies();
  await page.route("**/api/v1/auth/me", (route) =>
    route.fulfill({ json: envelope(null) }),
  );
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.getByText("Cần đăng nhập để soạn bài.")).toBeVisible();
  await expect(title).toHaveCount(0);
  await expect(content).toHaveCount(0);
});

for (const ownerFails of [false, true]) {
  test(`category retry restores the draft after ${ownerFails ? "both reads failed" : "only categories failed"}`, async ({
    page,
  }) => {
    const events: string[] = [];
    let available = false;
    let attempts = 0;
    await page.route("**/api/v1/community/categories", (route) => {
      attempts++;
      return available
        ? route.fulfill({ json: envelope([category]) })
        : route.abort("connectionreset");
    });
    await page.route(
      "**/api/v1/community/members/me/posts/editor-test",
      (route) => {
        events.push(route.request().method());
        if (ownerFails && events.length === 1)
          return route.abort("connectionreset");
        return route.fulfill({ json: envelope(draft) });
      },
    );
    await page.route("**/api/v1/community/posts**", (route) => {
      events.push(route.request().method());
      return route.fulfill({ json: envelope(draft) });
    });
    await page.goto("/community/new?postId=editor-test");
    const retry = page.getByRole("button", { name: "Thử tải lại chuyên mục" });
    await expect(retry).toBeVisible({ timeout: 5000 });
    await expect(page.locator("#community-post-content")).toHaveCount(0);
    const before = attempts;
    available = true;
    await retry.press("Enter");
    if (ownerFails) {
      const ownerRetry = page.getByRole("button", {
        name: "Thử tải lại bài viết",
      });
      await expect(ownerRetry).toBeFocused();
      await expect(page.locator("#community-post-content")).toHaveCount(0);
      await page.keyboard.press("Enter");
    }
    await expect(page.locator("#community-post-category")).toBeFocused();
    await expect(page.locator("#community-post-category")).toHaveValue(
      category.id,
    );
    await expect(page.locator("#community-post-content")).toHaveValue(
      draft.content,
    );
    await expect(page.locator("#community-post-title")).toHaveValue(
      draft.title,
    );
    expect(attempts).toBe(before + 1);
    expect(events).toEqual(ownerFails ? ["GET", "GET"] : ["GET"]);
  });
}

test("draft read retry recovers the original post without creating a new one", async ({
  page,
}) => {
  const events: string[] = [];
  const path = "**/api/v1/community/members/me/posts/editor-test";
  await page.route(path, (route) => {
    events.push(route.request().method());
    if (events.length === 1) return route.abort("connectionreset");
    return route.fulfill({ json: envelope(draft) });
  });
  await page.route("**/api/v1/community/posts**", (route) => {
    const request = route.request();
    events.push(request.method() + " " + new URL(request.url()).pathname);
    return route.fulfill({
      json: envelope({ ...draft, ...request.postDataJSON() }),
    });
  });
  await page.goto("/community/new?postId=editor-test");
  const content = page.locator("#community-post-content");
  const retry = page.getByRole("button", { name: "Thử tải lại bài viết" });
  await expect(retry).toBeVisible({ timeout: 4000 });
  await expect(content).toHaveCount(0);
  await retry.press("Enter");
  await expect(content).toHaveValue(draft.content);
  await expect(page.locator("#community-post-category")).toBeFocused();
  expect(events).toEqual(["GET", "GET"]);
  await content.fill("Nội dung sau khi tải lại");
  await page.getByRole("button", { name: "Lưu thay đổi" }).click();
  await expect(page.getByText("Bản nháp đã được lưu.")).toBeVisible();
  expect(events).toEqual([
    "GET",
    "GET",
    "PATCH /api/v1/community/posts/editor-test",
  ]);
});

test("keeps an offline edit and updates only its original draft on retry", async ({
  page,
  context,
}) => {
  await page.clock.install();
  const writes: string[] = [];
  await page.route(
    "**/api/v1/community/members/me/posts/editor-test",
    (route) => route.fulfill({ json: envelope(draft) }),
  );
  await page.route("**/api/v1/community/posts**", (route) => {
    writes.push(
      route.request().method() + " " + new URL(route.request().url()).pathname,
    );
    return route.fulfill({
      json: envelope({ ...draft, ...route.request().postDataJSON() }),
    });
  });
  await page.goto("/community/new?postId=editor-test");
  const content = page.getByLabel("Nội dung", { exact: true });
  await expect(content).toHaveValue(draft.content);
  const save = page.getByRole("button", { name: "Lưu thay đổi" });
  await context.setOffline(true);
  try {
    await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(false);
    await content.fill("Đã sửa khi ngoại tuyến");
    await save.click();
    const alert = page.getByText(/Đang ngoại tuyến\. Nội dung/);
    await expect(alert).toBeInViewport({ ratio: 1 });
    await expect(alert).toBeFocused();
    await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
    await page.keyboard.press("Tab");
    await expect(page.locator("#community-post-category")).toBeFocused();
    await save.press("Enter");
    await expect(alert).toBeFocused();
    await expect(alert).toBeInViewport({ ratio: 1 });
    await expect
      .poll(() =>
        alert.evaluate((el) => {
          const rect = el.getBoundingClientRect();
          const x = rect.left + rect.width / 2;
          return [rect.top + 2, rect.bottom - 2].every((y) =>
            el.contains(document.elementFromPoint(x, y)),
          );
        }),
      )
      .toBe(true);
    await expect(content).toHaveValue("Đã sửa khi ngoại tuyến");
    expect(writes).toEqual([]);
  } finally {
    await context.setOffline(false);
  }
  await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(true);
  await page.clock.fastForward(3000);
  await expect(save).toBeEnabled();
  await expect(page.getByRole("button", { name: "Hoàn tác" })).toBeEnabled();
  expect(writes).toEqual([]);
  await save.click();
  await expect(page.getByText("Bản nháp đã được lưu.")).toBeVisible();
  expect(writes).toEqual(["PATCH /api/v1/community/posts/editor-test"]);
  await expect(content).toHaveValue("Đã sửa khi ngoại tuyến");

  await context.setOffline(true);
  try {
    await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(false);
    await content.fill("Bản sửa tiếp theo");
    await expect(page.getByText("Bản nháp đã được lưu.")).toHaveCount(0);
    await save.press("Enter");
    await expect(page.getByText(/Đang ngoại tuyến. Nội dung/)).toBeVisible();
  } finally {
    await context.setOffline(false);
  }
  await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(true);
  await content.fill("Nội dung mới sau khi có mạng");
  await page.clock.fastForward(3000);
  await expect(page.getByText("Bản nháp đã tự lưu.")).toBeVisible();
  await expect(page.getByText(/Đang ngoại tuyến. Nội dung/)).toHaveCount(0);
  await expect(content).toHaveValue("Nội dung mới sau khi có mạng");
  expect(writes).toEqual(
    Array(2).fill("PATCH /api/v1/community/posts/editor-test"),
  );
});

test("worker update during autosave keeps edits on the original community draft", async ({
  page,
  context,
}) => {
  const bodies: string[] = [];
  const release = Promise.withResolvers<void>();
  const writes: string[] = [];
  const revised = "Nội dung mới trong lúc lưu";
  const creationKeys: (string | null)[] = [];
  await page.route("**/api/v1/community/posts**", async (route) => {
    const request = route.request();
    if (request.method() === "POST") {
      creationKeys.push(await request.headerValue("idempotency-key"));
    }
    writes.push(request.method() + " " + new URL(request.url()).pathname);
    bodies.push(request.postDataJSON().content);
    if (writes.length === 1) {
      await release.promise;
    }
    await route.fulfill({
      json: envelope({
        ...draft,
        ...request.postDataJSON(),
        id: creationKeys.length === 1 ? draft.id : "second-draft",
      }),
    });
  });
  await page.goto("/community/new");
  // Start with an installed worker. A tab opened during initial activation
  // can miss clients.claim() before its navigation commits.
  await expectActiveWorker([page], "/sw.js");
  const other = await context.newPage();
  await other.goto("/works");
  await page.bringToFront();
  const content = page.getByLabel("Nội dung", { exact: true });
  await page.getByLabel("Tiêu đề", { exact: true }).fill(draft.title);
  await content.fill(draft.content);
  await page.locator("#community-post-category").selectOption(category.id);
  try {
    await expect.poll(() => writes.length).toBe(1);
    await content.fill(revised);
    await updateWorker(other, page);
    await expect(content).toHaveValue(revised);
    expect(writes).toEqual(["POST /api/v1/community/posts"]);
  } finally {
    release.resolve();
  }
  await expect.poll(() => writes.length).toBe(2);
  await expect(page.getByText("Bản nháp đã tự lưu.")).toBeVisible();
  await expect(content).toHaveValue(revised);
  expect(writes).toEqual([
    "POST /api/v1/community/posts",
    "PATCH /api/v1/community/posts/editor-test",
  ]);
  expect(bodies).toEqual([draft.content, revised]);
  await switchEditorAccount(page);
  const title = page.getByLabel("Tiêu đề", { exact: true });
  await expect(title).toHaveValue("");
  await expect(content).toHaveValue("");
  await title.fill("Bài của tài khoản sau");
  await content.fill("Nội dung của tài khoản sau");
  await page.locator("#community-post-category").selectOption(category.id);
  await expect.poll(() => writes.length).toBe(3);
  await expect(page.getByText("Bản nháp đã tự lưu.")).toBeVisible();
  expect(writes[2]).toBe("POST /api/v1/community/posts");
  expect(bodies[2]).toBe("Nội dung của tài khoản sau");
  expect(creationKeys).toHaveLength(2);
  expect(creationKeys.every(Boolean)).toBe(true);
  expect(creationKeys[1]).not.toBe(creationKeys[0]);
  await content.fill("Bổ sung của tài khoản sau");
  await expect.poll(() => writes.length).toBe(4);
  await expect(page.getByText("Bản nháp đã tự lưu.")).toBeVisible();
  expect(writes[3]).toBe("PATCH /api/v1/community/posts/second-draft");
  expect(bodies[3]).toBe("Bổ sung của tài khoản sau");
  await expectOfflineShellOnly(page);
});

test("retrying an unchanged draft after a lost response resumes the committed draft", async ({
  page,
}) => {
  const attempts: { key: string | null; body: unknown }[] = [];
  const updates: string[] = [];
  await page.route("**/api/v1/community/posts**", async (route) => {
    const request = route.request();
    const key = await request.headerValue("idempotency-key");
    const body = request.postDataJSON();
    if (request.method() === "POST") {
      expect(new URL(request.url()).pathname).toBe("/api/v1/community/posts");
      attempts.push({ key, body });
      // The server saved this snapshot but the first response never arrived.
      if (attempts.length === 1) return route.abort("connectionreset");
      return route.fulfill({ status: 201, json: envelope(draft) });
    }
    expect(request.method()).toBe("PATCH");
    expect(key).toBeNull();
    expect(new URL(request.url()).pathname).toBe(
      `/api/v1/community/posts/${draft.id}`,
    );
    updates.push(body.content);
    return route.fulfill({ json: envelope({ ...draft, ...body }) });
  });

  await page.clock.install();
  await page.goto("/community/new");
  const content = page.getByLabel("Nội dung", { exact: true });
  await page.getByLabel("Tiêu đề", { exact: true }).fill(draft.title);
  await content.fill(draft.content);
  await page.locator("#community-post-category").selectOption(category.id);
  await page.clock.fastForward(2000);
  await expect(page.getByText(/Tạm dừng tự lưu/)).toBeVisible();
  await page.getByRole("button", { name: "Lưu bản nháp" }).click();
  await expect(page.getByText("Bản nháp đã được lưu.")).toBeVisible();
  await expect(page.getByText(/Tạm dừng tự lưu/)).toHaveCount(0);

  const revised = "Bổ sung sau khi nhận lại mã bản nháp";
  await content.fill(revised);
  await page.clock.fastForward(2000);
  await expect(page.getByText("Bản nháp đã tự lưu.")).toBeVisible();
  expect(attempts[0]?.key).toBeTruthy();
  expect(attempts).toHaveLength(2);
  expect(attempts[1]).toEqual(attempts[0]);
  expect(updates).toEqual([revised]);
});

test("cancelling Vietnamese composition after a lost save reuses the original draft", async ({
  page,
  context,
}) => {
  const attempts: { key: string | null; content: string }[] = [];
  await page.route("**/api/v1/community/posts**", async (route) => {
    const request = route.request();
    expect(request.method()).toBe("POST");
    attempts.push({
      key: await request.headerValue("idempotency-key"),
      content: request.postDataJSON().content,
    });
    if (attempts.length === 1) return route.abort("connectionreset");
    return route.fulfill({ status: 201, json: envelope(draft) });
  });
  await page.clock.install();
  await page.goto("/community/new");
  const content = page.locator("#community-post-content");
  await page.locator("#community-post-title").fill(draft.title);
  await page.locator("#community-post-category").selectOption(category.id);
  await content.fill(draft.content);
  await page.clock.fastForward(2000);
  await expect(page.getByText(/Tạm dừng tự lưu/)).toBeVisible();
  const cdp = await context.newCDPSession(page);
  await content.focus();
  await content.press("End");
  await cdp.send("Input.imeSetComposition", {
    text: " Việ",
    selectionStart: 4,
    selectionEnd: 4,
  });
  await expect(content).toHaveValue(draft.content + " Việ");
  await page.clock.fastForward(3000);
  await cdp.send("Input.imeSetComposition", {
    text: "",
    selectionStart: 0,
    selectionEnd: 0,
  });
  await expect(content).toHaveValue(draft.content);
  await page.clock.fastForward(3000);
  expect(attempts).toHaveLength(1);
  await page.getByRole("button", { name: "Lưu bản nháp" }).click();
  await expect(page.getByText("Bản nháp đã được lưu.")).toBeVisible();
  expect(attempts[0]?.key).toBeTruthy();
  expect(attempts[0]?.content).toBe(draft.content);
  expect(attempts).toHaveLength(2);
  expect(attempts[1]).toEqual(attempts[0]);
});

test("draft conflict after a lost response preserves edits without publishing", async ({
  page,
}) => {
  const keys: (string | null)[] = [];
  await page.route("**/api/v1/community/posts**", async (route) => {
    keys.push(await route.request().headerValue("idempotency-key"));
    if (keys.length === 1) return route.abort("connectionreset");
    return route.fulfill({
      status: 409,
      json: {
        success: false,
        error: { code: "COMMUNITY_STATE_CONFLICT", message: "Conflict" },
      },
    });
  });
  await page.clock.install();
  await page.goto("/community/new");
  const content = page.getByLabel("Nội dung", { exact: true });
  await page.getByLabel("Tiêu đề", { exact: true }).fill(draft.title);
  await content.fill(draft.content);
  await page.locator("#community-post-category").selectOption(category.id);
  await page.clock.fastForward(2000);
  await expect(page.getByText(/Tạm dừng tự lưu/)).toBeVisible();
  await content.fill("Giữ phần chỉnh sửa");
  await page.getByRole("button", { name: "Lưu bản nháp" }).click();
  await expect(page.getByText(/Bản nháp đã thay đổi/)).toBeVisible();
  await page.clock.fastForward(3000);
  await expect(content).toHaveValue("Giữ phần chỉnh sửa");
  await expect(
    page.getByRole("link", { name: "Xem bản nháp ở tab mới" }),
  ).toBeVisible();
  await expect(page.getByText("Bản nháp đã được lưu.")).toHaveCount(0);
  expect(keys[0]).toBeTruthy();
  expect(keys).toEqual([keys[0], keys[0]]);
});

test("editing after a lost draft response does not automatically create another draft", async ({
  page,
}) => {
  const writes: string[] = [];
  const keys: (string | null)[] = [];
  await page.route("**/api/v1/community/posts**", async (route) => {
    const request = route.request();
    keys.push(await request.headerValue("idempotency-key"));
    writes.push(request.method() + " " + new URL(request.url()).pathname);
    if (writes.length === 1) return route.abort("connectionreset");
    return route.fulfill({
      json: envelope({ ...draft, ...request.postDataJSON() }),
    });
  });
  await page.clock.install();
  await page.goto("/community/new");
  const content = page.getByLabel("Nội dung", { exact: true });
  await page.getByLabel("Tiêu đề", { exact: true }).fill(draft.title);
  await content.fill(draft.content);
  await page.locator("#community-post-category").selectOption(category.id);
  await page.clock.fastForward(2000);
  await expect.poll(() => writes.length).toBe(1);
  await expect(
    page.getByRole("button", { name: "Lưu bản nháp" }),
  ).toBeEnabled();
  await content.fill("Bổ sung sau khi mất phản hồi");
  const title = page.getByLabel("Tiêu đề", { exact: true });
  await title.fill("Tiêu đề sau khi mất phản hồi");
  const compositionAllowed = await title.evaluate((input) =>
    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        isComposing: true,
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  expect(compositionAllowed).toBe(true);
  await title.press("Enter");
  await page.clock.fastForward(3000);
  await expect(page.getByText(/Tạm dừng tự lưu/)).toBeVisible();
  expect(writes).toEqual(["POST /api/v1/community/posts"]);
  await expect(content).toHaveValue("Bổ sung sau khi mất phản hồi");
  await expect(title).toHaveValue("Tiêu đề sau khi mất phản hồi");
  await page.getByRole("button", { name: "Lưu bản nháp" }).press("Enter");
  await expect(page.getByText("Bản nháp đã được lưu.")).toBeVisible();
  await content.fill("Chỉnh sửa sau khi có mã bản nháp");
  await page.clock.fastForward(2000);
  await expect(page.getByText("Bản nháp đã tự lưu.")).toBeVisible();
  expect(keys[0]).toBeTruthy();
  expect(keys).toEqual([keys[0], keys[0], null]);
  expect(writes).toEqual([
    "POST /api/v1/community/posts",
    "POST /api/v1/community/posts",
    "PATCH /api/v1/community/posts/editor-test",
  ]);
});

test("a lost create response allows inspecting saved drafts without losing new edits", async ({
  page,
  context,
  isMobile,
}) => {
  const writes: string[] = [];
  const filters: (string | null)[] = [];
  await context.route("**/api/v1/community/posts**", (route) => {
    const request = route.request();
    writes.push(request.method() + " " + new URL(request.url()).pathname);
    return route.abort("connectionreset");
  });
  await context.route("**/api/v1/community/members/me/posts?*", (route) => {
    filters.push(new URL(route.request().url()).searchParams.get("status"));
    return route.fulfill({
      json: {
        ...envelope([{ ...draft, updatedAt: "2026-12-14T02:00:00Z" }]),
        meta: { requestId: "draft-list", page: 1, pageSize: 20, total: 1 },
      },
    });
  });
  await context.route(
    "**/api/v1/community/members/me/posts/editor-test",
    (route) => route.fulfill({ json: envelope(draft) }),
  );
  await context.route("**/api/v1/community/categories", (route) =>
    route.fulfill({ json: envelope([category]) }),
  );
  await page.goto("/community/new");
  const content = page.getByLabel("Nội dung", { exact: true });
  await page.getByLabel("Tiêu đề", { exact: true }).fill(draft.title);
  await content.fill(draft.content);
  await page.locator("#community-post-category").selectOption(category.id);
  await page.getByRole("button", { name: "Lưu bản nháp" }).press("Enter");
  const link = page.getByRole("link", { name: /Xem bản nháp ở tab mới/ });
  await expect(link).toBeVisible();
  await content.fill("Chỉnh sửa chưa gửi");
  expect(
    await link.evaluate((node) => node.getBoundingClientRect().height),
  ).toBeGreaterThanOrEqual(44);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
  expect(filters).toEqual([]);
  const [mine] = await Promise.all([
    context.waitForEvent("page"),
    isMobile ? link.tap() : link.press("Enter"),
  ]);
  await expect(mine).toHaveURL("/community/mine?status=DRAFT");
  expect(await mine.evaluate(() => window.opener === null)).toBe(true);
  await mine
    .getByRole("link", { name: /Tiếp tục chỉnh sửa: Bài viết thử/ })
    .click();
  await expect(mine).toHaveURL("/community/new?postId=editor-test");
  await expect(mine.getByLabel("Nội dung", { exact: true })).toHaveValue(
    draft.content,
  );
  await mine.close();
  await page.bringToFront();
  await expect(page).toHaveURL("/community/new");
  await expect(content).toHaveValue("Chỉnh sửa chưa gửi");
  await expect(link).toBeVisible();
  expect(filters).toEqual(["DRAFT"]);
  expect(writes).toEqual(["POST /api/v1/community/posts"]);
});

test("two tabs submitting the same draft reconcile a conflict without a third write", async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  const published = { ...draft, status: "PUBLISHED" };
  const writes: string[] = [];
  let publishedOnServer = false;
  let releaseFirst!: () => void;
  const firstResponse = new Promise<void>((resolve) => {
    releaseFirst = resolve;
  });
  await other.route("**/api/v1/community/categories", (route) =>
    route.fulfill({ json: envelope([category]) }),
  );
  await context.route(
    "**/api/v1/community/members/me/posts/editor-test",
    (route) =>
      route.fulfill({ json: envelope(publishedOnServer ? published : draft) }),
  );
  await context.route("**/api/v1/community/posts**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path === "/api/v1/community/posts/editor-test/views") {
      return route.fulfill({ status: 204 });
    }
    if (request.method() === "GET") {
      return route.fulfill({
        json: envelope({
          ...published,
          author: { id: "demo", displayName: "Thành viên" },
        }),
      });
    }
    writes.push(request.method() + " " + path);
    if (writes.length === 1) {
      await firstResponse;
      return route.fulfill({ json: envelope(published) });
    }
    publishedOnServer = true;
    return route.fulfill({
      status: 409,
      json: {
        success: false,
        error: { code: "COMMUNITY_STATE_CONFLICT", message: "Conflict" },
      },
    });
  });
  const update = (tab: typeof page) =>
    tab.getByRole("button", { name: "Cập nhật bài viết" });
  const target = "/community/posts/bai-viet-thu";
  try {
    for (const tab of [page, other]) {
      await tab.goto("/community/new?postId=editor-test");
      await expect(tab.getByLabel("Nội dung", { exact: true })).toHaveValue(
        draft.content,
      );
    }
    await update(page).click();
    await expect.poll(() => writes.length).toBe(1);
    await expect(update(page)).toBeDisabled();
    await update(other).click();
    const check = other.getByRole("button", { name: "Kiểm tra trạng thái" });
    await expect(check).toBeFocused();
    await expect(other.getByLabel("Nội dung", { exact: true })).toHaveValue(
      draft.content,
    );
    const ownerPath = "**/api/v1/community/members/me/posts/editor-test";
    await other.route(ownerPath, (route) => route.abort("connectionreset"), {
      times: 1,
    });
    await check.press("Enter");
    await expect(
      other.getByText(/Chưa kiểm tra được trạng thái/),
    ).toBeVisible();
    await expect(check).toBeFocused();
    await expect(other.getByLabel("Nội dung", { exact: true })).toHaveValue(
      draft.content,
    );
    expect(writes).toHaveLength(2);
    const ownerRead = other.waitForResponse(ownerPath);
    await check.press("Enter");
    expect((await ownerRead).status()).toBe(200);
    await expect(other).toHaveURL(target);
  } finally {
    releaseFirst();
  }
  await expect(page).toHaveURL(target);
  expect(writes).toEqual(
    Array(2).fill("POST /api/v1/community/posts/editor-test/submit"),
  );
});

for (const status of ["DRAFT", "REJECTED"] as const) {
  test(`keyboard recovery after a lost publish response returns ${status}`, async ({
    page,
  }) => {
    const events: string[] = [];
    await page.route("**/api/v1/community/posts", (route) => {
      events.push("create");
      return route.fulfill({ json: envelope(draft) });
    });
    await page.route(
      "**/api/v1/community/posts/editor-test/submit",
      (route) => {
        events.push("submit");
        return route.abort("connectionreset");
      },
    );
    const ownerPath = "**/api/v1/community/members/me/posts/editor-test";
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(ownerPath, async (route) => {
      events.push("read");
      await pending;
      return route.fulfill({ json: envelope({ ...draft, status }) });
    });
    await page.goto("/community/new");
    const content = page.locator("#community-post-content");
    const categoryInput = page.locator("#community-post-category");
    await page.locator("#community-post-title").fill(draft.title);
    await content.fill(draft.content);
    await categoryInput.selectOption(category.id);
    await page.getByRole("button", { name: "Đăng bài" }).press("Enter");
    const check = page.getByRole("button", { name: "Kiểm tra trạng thái" });
    await expect(check).toBeFocused();
    const back = page
      .locator('main a[href="/community"]')
      .filter({ hasText: "Về cộng đồng" })
      .first();
    try {
      await Promise.all([
        page.waitForRequest(ownerPath),
        page.keyboard.press("Enter"),
      ]);
      if (status === "REJECTED") await back.focus();
    } finally {
      release();
    }
    const result = page
      .getByRole("status")
      .filter({ hasText: "Bài chưa được đăng" });
    await expect(result).toBeVisible();
    if (status === "DRAFT") {
      await expect(result).toBeFocused({ timeout: 3000 });
      await expect(result).toBeInViewport();
      await page.keyboard.press("Tab");
      await expect(categoryInput).toBeFocused();
    } else {
      await expect(back).toBeFocused();
    }
    await expect(content).toBeEditable();
    await expect(content).toHaveValue(draft.content);
    expect(events).toEqual(["create", "submit", "read"]);
  });
}

test("checks the existing post instead of resending a lost publish response", async ({
  page,
}) => {
  const events: string[] = [];
  await page.route("**/api/v1/community/posts", (route) => {
    events.push("create");
    return route.fulfill({ json: envelope(draft) });
  });
  await page.route("**/api/v1/community/posts/editor-test/submit", (route) => {
    events.push("submit");
    return route.abort("connectionreset");
  });
  await page.route(
    "**/api/v1/community/members/me/posts/editor-test",
    (route) => {
      events.push("read");
      return route.fulfill({
        json: envelope({ ...draft, status: "PUBLISHED" }),
      });
    },
  );
  await page.route("**/api/v1/community/posts/bai-viet-thu", (route) =>
    route.fulfill({
      json: envelope({
        ...draft,
        status: "PUBLISHED",
        author: { id: "demo", displayName: "Thành viên" },
      }),
    }),
  );
  await page.goto("/community/new");
  await page.getByLabel("Tiêu đề", { exact: true }).fill(draft.title);
  await page.getByLabel("Nội dung", { exact: true }).fill(draft.content);
  await page.locator("#community-post-category").selectOption(category.id);
  await page.getByRole("button", { name: "Đăng bài" }).click();
  const check = page.getByRole("button", { name: "Kiểm tra trạng thái" });
  await expect(check).toBeFocused();
  await expect(page.getByLabel("Nội dung", { exact: true })).toHaveValue(
    draft.content,
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
  await check.press("Enter");
  await expect(page).toHaveURL(/\/community\/posts\/bai-viet-thu$/);
  expect(events).toEqual(["create", "submit", "read"]);
});
