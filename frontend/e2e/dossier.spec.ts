import { expect, test } from "@playwright/test";

const mockApi = `http://127.0.0.1:${process.env.E2E_MOCK_PORT ?? "4010"}`;
const evidenceImage = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nXsAAAAASUVORK5CYII=",
  "base64",
);

test.beforeEach(async ({ context, request }) => {
  await request.post(`${mockApi}/api/e2e/reset-preparation`);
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

test("applicant creates, uploads evidence and submits an immutable dossier", async ({
  page,
}, testInfo) => {
  const consoleIssues: string[] = [];
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) {
      consoleIssues.push(`${message.type()}: ${message.text()}`);
    }
  });

  await page.goto("/dossiers");
  await expect(
    page.getByRole("heading", { level: 1, name: "Hồ sơ xác lập" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Tạo hồ sơ mới" }).click();
  await page
    .locator(".dossier-type-option")
    .filter({ hasText: "Tác phẩm văn hóa" })
    .click();
  await page.getByRole("button", { name: "Tiếp tục nhập thông tin" }).click();
  await page
    .getByLabel("Tên tài sản hoặc tác phẩm")
    .fill("Video chào mừng thương hiệu Đề cử Tinh Hoa Việt E2E");
  await page.getByLabel("Mô tả ngắn").fill("Hồ sơ kiểm thử luồng xác lập.");
  await page
    .getByRole("button", { name: "Tiếp tục thông tin theo loại" })
    .click();
  await page
    .getByLabel("Chủ sở hữu hoặc tác giả")
    .fill("Trung tâm an ninh công nghệ số - THV");
  await page.getByLabel("Loại hình tác phẩm").selectOption("VISUAL_IDENTITY");
  await page.getByRole("button", { name: "Xem lại bản nháp" }).click();
  await page.getByRole("button", { name: "Tạo hồ sơ nháp" }).click();
  await expect(page).toHaveURL(/\/dossiers\/9155dbf5-/);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Video chào mừng thương hiệu Đề cử Tinh Hoa Việt E2E",
    }),
  ).toBeVisible();

  await page.getByRole("button", { name: /Tài liệu/ }).click();
  await page.getByText("Đặt tên hiển thị cho tài liệu (tùy chọn)").click();
  await page.getByLabel("Tên tài liệu").fill("Bản gốc nhận diện");
  await page.getByLabel("Chọn tài liệu và minh chứng").setInputFiles({
    name: "evidence.png",
    mimeType: "image/png",
    buffer: evidenceImage,
  });
  const signatureRequest = page.waitForRequest(
    (request) =>
      request.method() === "POST" &&
      new URL(request.url()).pathname.endsWith("/media/upload-signature"),
  );
  await page
    .getByRole("button", { name: "Tải lên 1 tệp", exact: true })
    .click();
  expect((await signatureRequest).postDataJSON()).toMatchObject({
    dossierId: new URL(page.url()).pathname.split("/").at(-1),
    purpose: "DOSSIER_EVIDENCE",
  });
  await expect(
    page.getByRole("heading", { name: "Bản gốc nhận diện" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "3. Kiểm tra và gửi" }).click();
  const submit = page.getByRole("button", { name: "Nộp hồ sơ" });
  await expect(submit).toBeDisabled();
  await page
    .getByRole("checkbox", { name: /Tôi đồng ý với mức phí hiện tại/ })
    .check();
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect(page.getByText("Hồ sơ đã được gửi thành công")).toBeVisible();
  const overflow = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    return Array.from(document.querySelectorAll<HTMLElement>("body *"))
      .map((element) => ({
        className: element.className,
        right: Math.round(element.getBoundingClientRect().right),
        tag: element.tagName,
        text: element.textContent?.trim().slice(0, 60),
      }))
      .filter(({ right }) => right > width + 1)
      .slice(0, 8);
  });
  expect(overflow).toEqual([]);
  await page.screenshot({
    fullPage: false,
    path: testInfo.outputPath("dossier-submitted.png"),
  });
  expect(consoleIssues).toEqual([]);
});

test("applicant adds evidence, resubmits and receives a version confirmation", async ({
  page,
  request,
}) => {
  const reset = await request.post(`${mockApi}/api/e2e/reset-needs-supplement`);
  expect(reset.ok()).toBeTruthy();
  await page.goto(
    "/dossiers/9155dbf5-bb3e-449d-8bf0-9572cc642cac?section=supplements",
  );

  await page.getByRole("button", { name: "3. Kiểm tra và gửi" }).click();
  await expect(
    page.getByRole("button", { name: "Nộp lại hồ sơ" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: /Tài liệu/ }).click();
  await page.getByText("Đặt tên hiển thị cho tài liệu (tùy chọn)").click();
  await page.getByLabel("Tên tài liệu").fill("Minh chứng bổ sung");
  await page.getByLabel("Chọn tài liệu và minh chứng").setInputFiles({
    name: "supplement.png",
    mimeType: "image/png",
    buffer: evidenceImage,
  });
  await page
    .getByRole("button", { name: "Tải lên 1 tệp", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Minh chứng bổ sung" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "3. Kiểm tra và gửi" }).click();
  const response = page.waitForResponse(
    (item) =>
      item.url().endsWith("/resubmit") && item.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Nộp lại hồ sơ" }).click();
  expect((await response).ok()).toBeTruthy();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Đã tiếp nhận bản bổ sung · Phiên bản 2" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Tài liệu đã nộp" }).click();
  await expect(
    page.getByRole("heading", { name: "Minh chứng bổ sung" }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Tài liệu đã nộp" }).click();
  await expect(
    page.getByRole("heading", { name: "Minh chứng bổ sung" }),
  ).toBeVisible();
});
