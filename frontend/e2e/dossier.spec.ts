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
  await page.route(
    "**/api/v1/media/complete",
    async (route) => {
      const response = await route.fetch();
      const json = await response.json();
      json.data.status = "REJECTED";
      await route.fulfill({ response, json });
    },
    { times: 1 },
  );
  await page.getByLabel("Chọn tài liệu và minh chứng").setInputFiles({
    name: "rejected.png",
    mimeType: "image/png",
    buffer: evidenceImage,
  });
  await page
    .getByRole("button", { name: "Tải lên 1 tệp", exact: true })
    .click();
  await expect(
    page.getByText(/không vượt qua bước xác minh an toàn/),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Thử lại rejected.png" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Bản gốc nhận diện" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Xóa rejected.png" }).click();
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

const supplementScenarios = {
  normal:
    "applicant adds evidence, resubmits and receives a version confirmation",
  interrupted: "applicant retries interrupted evidence before resubmission",
  lost: "lost confirmation resumes inspection without uploading the file twice",
};
for (const [scenario, title] of Object.entries(supplementScenarios)) {
  test(title, async ({ page, request }) => {
    const interrupted = scenario === "interrupted";
    const reset = await request.post(
      `${mockApi}/api/e2e/reset-needs-supplement`,
    );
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
    const sessions: string[] = [];
    let transfers = 0;
    let transferredBytes = 0;
    let attachments = 0;
    let inspections = 0;
    let completed = 0;
    let submissions = 0;
    page.on("response", (response) => {
      if (new URL(response.url()).pathname.endsWith("/cloudinary/upload")) {
        transferredBytes = Number(response.headers()["x-e2e-upload-bytes"]);
      }
    });
    page.on("request", (request) => {
      if (request.method() !== "POST") return;
      const path = new URL(request.url()).pathname;
      if (path.endsWith("/media/upload-signature"))
        sessions.push(request.postDataJSON().sessionId);
      if (path.endsWith("/media/complete")) completed++;
      if (path.endsWith("/cloudinary/upload")) transfers++;
      if (path.endsWith("/evidences")) attachments++;
      if (path.endsWith("/resubmit")) submissions++;
    });
    if (interrupted) {
      await page.route(
        "**/api/v1/media/upload-signature",
        async (route) => {
          const response = await route.fetch();
          const json = await response.json();
          json.data.uploadUrl = "/api/cloudinary/interrupt-upload";
          await route.fulfill({ response, json });
        },
        { times: 1 },
      );
    }
    const scan = Promise.withResolvers<void>();
    if (scenario === "lost") {
      await page.route(
        "**/api/v1/media/complete",
        async (route) => {
          const response = await route.fetch();
          const asset = await response.json();
          await page.route(
            `**/api/v1/media/${asset.data.id}`,
            async (lookup) => {
              inspections++;
              if (inspections > 1) await scan.promise;
              const status = inspections === 1 ? "QUARANTINED" : "ACTIVE";
              await lookup.fulfill({
                json: { ...asset, data: { ...asset.data, status } },
              });
            },
          );
          await route.abort("connectionreset");
        },
        { times: 1 },
      );
    }
    const payload = interrupted
      ? Buffer.concat([evidenceImage, Buffer.alloc(1024 * 1024)])
      : evidenceImage;
    await page.getByLabel("Chọn tài liệu và minh chứng").setInputFiles({
      name: "supplement.png",
      mimeType: "image/png",
      buffer: payload,
    });
    await page
      .getByRole("button", { name: "Tải lên 1 tệp", exact: true })
      .click();
    if (scenario !== "normal") {
      const retry = page.getByRole("button", {
        name: "Thử lại supplement.png",
      });
      await expect(retry).toBeVisible();
      if (interrupted) {
        const sample = await request.get(
          `${mockApi}/api/e2e/interrupted-upload`,
        );
        expect(sample.ok()).toBeTruthy();
        const { received } = await sample.json();
        expect(received).toBeGreaterThanOrEqual(16384);
        expect(received).toBeLessThan(payload.length);
      }
      expect(completed).toBe(interrupted ? 0 : 1);
      expect(attachments).toBe(0);
      expect(submissions).toBe(0);
      await expect(
        page.getByRole("heading", { name: "Minh chứng bổ sung" }),
      ).toHaveCount(0);
      await retry.click();
      if (scenario === "lost") {
        try {
          await expect(
            page.getByText("Tệp đã gửi xong, đang kiểm tra an toàn"),
          ).toBeVisible();
          expect(attachments).toBe(0);
          expect(submissions).toBe(0);
        } finally {
          scan.resolve();
        }
      }
    }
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
    expect(completed).toBe(1);
    expect(transfers).toBe(1);
    // Multipart framing adds a small overhead to the full file.
    expect(transferredBytes).toBeGreaterThan(payload.length);
    expect(attachments).toBe(1);
    expect(inspections).toBe(scenario === "lost" ? 2 : 0);
    expect(submissions).toBe(1);
    expect(sessions).toHaveLength(interrupted ? 2 : 1);
    expect(sessions[0]).toBeTruthy();
    expect(new Set(sessions).size).toBe(1);
  });
}
