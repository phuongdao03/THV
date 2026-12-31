import { expect, test } from "@playwright/test";

const avatarPng = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nXsAAAAASUVORK5CYII=",
  "base64",
);

test.beforeEach(async ({ context }) => {
  await context.addCookies([
    {
      name: "cns_access",
      value: "e2e-access",
      domain: "127.0.0.1",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
    {
      name: "cns_refresh",
      value: "e2e-refresh",
      domain: "127.0.0.1",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
    {
      name: "cns_csrf",
      value: "e2e-csrf",
      domain: "127.0.0.1",
      path: "/",
      httpOnly: false,
      sameSite: "Lax",
    },
  ]);
});

test("account page presents profile and permission-aware organization UI", async ({
  page,
}) => {
  await page.goto("/account");

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
  await expect(
    page.getByRole("heading", { level: 1, name: "Tài khoản của bạn" }),
  ).toBeVisible();
  await expect(page.getByLabel("Họ và tên")).toHaveValue("Nguyễn Minh Anh");
  await page
    .locator("summary")
    .filter({ hasText: "Thay ảnh đại diện" })
    .click();
  await page.getByLabel("Chọn ảnh đại diện").setInputFiles({
    name: "avatar.png",
    mimeType: "image/png",
    buffer: avatarPng,
  });
  await page.getByRole("button", { name: "Tải lên 1 tệp" }).click();
  await expect(page.getByText("Ảnh đại diện đã được liên kết")).toBeVisible();
  await expect(
    page.getByText("Tệp đã tải lên và được kiểm tra an toàn."),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Tổ chức" }).click();
  await expect(page.getByLabel("Tên hiển thị")).toHaveValue("THV Lab");
  await expect(
    page.getByRole("button", { name: "Mời thành viên" }),
  ).toBeVisible();
  await expect(page.getByText("member@tinhhoaviet.org.vn")).toBeVisible();
});

test("account settings link to the saved public profile", async ({ page }) => {
  await page.route("**/api/v1/community/members/me", (route) =>
    route.fulfill({
      json: {
        success: true,
        data: { username: "lan_anh" },
        meta: { requestId: "account-public-profile" },
      },
    }),
  );
  await page.goto("/account");
  const publicProfile = page.getByRole("link", { name: "Xem hồ sơ công khai" });
  await expect(publicProfile).toBeVisible();
  await expect(publicProfile).toHaveAttribute("href", "/u/lan_anh");
});

test("profile and header retain only the saved identity after reload", async ({
  page,
}) => {
  const savedName = "Thành viên mới";
  const identity = page.locator(".dashboard-context-header__identity");
  let otherUser: { id: string; email: string } | null = null;
  const changes: { displayName?: string; avatarMediaId?: string } = {};
  let uploads = 0;
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/v1/media/upload-signature")
      uploads++;
  });
  await page.route("**/api/v1/users/me", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    if (otherUser) {
      return route.fulfill({
        response,
        json: {
          ...body,
          data: {
            ...body.data,
            userId: otherUser.id,
            email: otherUser.email,
            fullName: "Hồ sơ khác",
            displayName: "Thành viên khác",
            avatarMediaId: null,
          },
        },
      });
    }
    if (route.request().method() === "PATCH" && response.ok()) {
      const patch = route.request().postDataJSON();
      if (patch.displayName) changes.displayName = patch.displayName;
      if (patch.avatarMediaId) changes.avatarMediaId = patch.avatarMediaId;
    }
    await route.fulfill({
      response,
      json: {
        ...body,
        data: {
          ...body.data,
          ...changes,
          avatarMediaId: changes.avatarMediaId ?? null,
        },
      },
    });
  });
  await page.route("**/api/v1/community/avatars/*", (route) =>
    route.fulfill({ contentType: "image/png", body: avatarPng }),
  );
  await page.goto("/account");
  const displayName = page.getByLabel("Tên hiển thị công khai");
  await displayName.fill(savedName);
  await expect(identity).not.toContainText(savedName);
  await page.getByRole("button", { name: "Lưu hồ sơ" }).click();
  await expect(page.getByText("Hồ sơ đã được cập nhật.")).toBeVisible();
  await expect(identity).toContainText(savedName);
  await page
    .locator("summary")
    .filter({ hasText: "Thay ảnh đại diện" })
    .click();
  const input = page.getByLabel("Chọn ảnh đại diện");
  await input.setInputFiles({
    name: "invalid.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("fixture"),
  });
  await expect(page.getByText(/Định dạng tệp không được hỗ trợ/)).toBeVisible();
  const file = { name: "avatar.png", mimeType: "image/png", buffer: avatarPng };
  await input.setInputFiles(file);
  await page.getByRole("button", { name: "Xóa avatar.png" }).click();
  await expect(page.getByRole("button", { name: "Tải lên 1 tệp" })).toHaveCount(
    0,
  );
  expect(uploads).toBe(0);
  expect(changes.avatarMediaId).toBeUndefined();
  await input.setInputFiles(file);
  await page.getByRole("button", { name: "Tải lên 1 tệp" }).click();
  const linked = page.getByText("Ảnh đại diện đã được liên kết");
  await expect(linked).toBeVisible();
  expect(uploads).toBe(1);
  expect(changes.avatarMediaId).toBeTruthy();
  const avatar = identity.locator('img[src*="/api/v1/community/avatars/"]');
  const src = "/api/v1/community/avatars/" + changes.avatarMediaId;
  const checkIdentity = async () => {
    await expect(displayName).toHaveValue(savedName);
    await expect(identity).toContainText(savedName);
    await expect(linked).toBeVisible();
    await expect
      .poll(
        async () =>
          new URL((await avatar.getAttribute("src")) ?? "", page.url())
            .pathname,
      )
      .toBe(src);
  };
  await checkIdentity();
  await page.reload();
  await checkIdentity();

  const current = await page.request.get("/api/v1/auth/me");
  await page.context().addCookies([
    {
      name: "cns_e2e_persona",
      value: "applicant",
      domain: "127.0.0.1",
      path: "/",
    },
  ]);
  const second = await page.request.get("/api/v1/auth/me");
  expect(current.ok() && second.ok()).toBe(true);
  const nextUser = (await second.json()).data;
  expect(nextUser.id).not.toBe((await current.json()).data.id);
  otherUser = nextUser;
  await page.reload();
  await expect(displayName).toHaveValue("Thành viên khác");
  await expect(identity).toContainText("Thành viên khác");
  await expect(identity).not.toContainText(savedName);
  await expect(avatar).toHaveCount(0);
  await expect(linked).toHaveCount(0);
});
