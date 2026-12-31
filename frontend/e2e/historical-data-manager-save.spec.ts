import { expect, test } from "@playwright/test";
import type { HistoricalNomination } from "../src/lib/api/historical-nomination-types";

test.use({ serviceWorkers: "block" });

const recordId = "e57912cc-714c-4ab5-9fd9-1c5b38cd902b";
const recordCode = "THV-LS-2026-0000000000000001";
const initialUpdatedAt = "2026-11-14T00:00:00Z";
const savedUpdatedAt = "2026-11-16T04:05:00Z";
const envelope = <Data>(data: Data) => ({
  success: true as const,
  data,
  meta: { request_id: "historical-save-e2e" },
});

test("data manager saves historical dates and sees persisted edits after reload", async ({
  context,
  page,
}, info) => {
  await context.addCookies(
    (
      [
        ["cns_access", "e2e-access"],
        ["cns_refresh", "e2e-refresh"],
        ["cns_csrf", "e2e-csrf"],
        ["cns_e2e_persona", "data-manager"],
      ] as const
    ).map(([name, value]) => ({
      name,
      value,
      domain: "127.0.0.1",
      path: "/",
      sameSite: "Lax" as const,
    })),
  );

  let persistedRecord: HistoricalNomination = {
    id: recordId,
    code: recordCode,
    subjectType: "PERSON",
    subjectName: "Nghệ nhân Nguyễn An",
    title: "Gìn giữ nghề thủ công truyền thống",
    summary: "Tư liệu được nhập trong hệ thống lưu trữ.",
    description: null,
    dossierTypeId: null,
    categoryId: null,
    legacyCategoryLabel: null,
    nominationYear: 2020,
    nominatedAt: null,
    historicalResult: null,
    sourceKind: "ARCHIVE",
    sourceLabel: "Tư liệu lưu trữ",
    sourceReference: null,
    sourceRecordedAt: null,
    provenanceNotes: null,
    verificationStatus: "DRAFT",
    archiveStatus: "ACTIVE",
    archiveReason: null,
    publicationStatus: "NOT_PUBLISHED",
    missingFieldsJson: [],
    submittedAt: null,
    verifiedAt: null,
    verificationReason: null,
    createdAt: initialUpdatedAt,
    updatedAt: initialUpdatedAt,
    mediaCount: 0,
    photoVideoCount: 0,
    documentCount: 0,
    awardCount: 0,
  };
  const patchBodies: Record<string, unknown>[] = [];
  const apiRecordUrl = `**/api/v1/historical-nominations/${recordId}`;

  await page.route(apiRecordUrl, async (route) => {
    const method = route.request().method();
    if (method === "GET") {
      await route.fulfill({ json: envelope(persistedRecord) });
      return;
    }
    if (method === "PATCH") {
      const body = route.request().postDataJSON() as Record<string, unknown>;
      patchBodies.push(body);
      if (patchBodies.length === 1) {
        persistedRecord = {
          ...persistedRecord,
          description: "Mô tả bổ sung từ phiên làm việc khác",
          updatedAt: "2026-11-16T04:00:00Z",
        };
        await route.fulfill({
          status: 409,
          json: {
            success: false,
            error: { code: "CONFLICT", message: "Record changed" },
          },
        });
        return;
      }
      persistedRecord = {
        ...persistedRecord,
        subjectName: String(body.subjectName ?? persistedRecord.subjectName),
        title: String(body.title ?? persistedRecord.title),
        nominationYear:
          typeof body.nominationYear === "number"
            ? body.nominationYear
            : persistedRecord.nominationYear,
        nominatedAt:
          typeof body.nominatedAt === "string" ? body.nominatedAt : null,
        updatedAt: savedUpdatedAt,
      };
      await route.fulfill({ json: envelope(persistedRecord) });
      return;
    }
    await route.continue();
  });

  await page.goto(`/data-manager/records/${recordId}`);
  await expect(page.getByText(recordCode)).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Các bước hoàn thiện hồ sơ" }),
  ).toContainText("Lưu từng phần để tiếp tục sau.");
  await expect(
    page.getByRole("button", { name: "Soạn nội dung công khai", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  if (info.project.name === "mobile-chrome") {
    const sectionPicker = page.getByLabel("Chọn mục hồ sơ");
    await expect(sectionPicker).toBeVisible();
    await expect(page.getByRole("tablist")).not.toBeVisible();
    await sectionPicker.selectOption("Bằng xác lập");
    await expect(
      page.getByRole("heading", { name: "Bằng xác lập đã cấp" }),
    ).toBeVisible();
    await sectionPicker.selectOption("Thông tin");
  }
  await page
    .getByRole("button", { name: "Chỉnh sửa hồ sơ", exact: true })
    .click();

  await expect(
    page.getByRole("heading", { name: "Thông tin được lấy từ đâu?" }),
  ).toBeVisible();
  await expect(
    page.getByLabel("Đơn vị / người cung cấp thông tin"),
  ).toBeVisible();
  await page
    .locator('[aria-labelledby="historical-form-source-title"]')
    .screenshot({ path: info.outputPath("historical-source-guidance.png") });

  await page.getByLabel("Tên hồ sơ đề cử").fill("Nghề thủ công truyền thống");
  await expect(page.getByLabel("Năm đề cử (nếu chỉ biết năm)")).toHaveCount(0);
  await page.getByLabel("Thời gian đề cử").fill("15/05/2020");
  await page.getByRole("button", { name: "Lưu thay đổi" }).click();

  const saveStatus = page.getByRole("status");
  await expect(saveStatus).toContainText("Đã lưu thay đổi lúc");
  await expect
    .poll(() =>
      saveStatus.evaluate((element) => element.getBoundingClientRect().top),
    )
    .toBeGreaterThan(80);
  await expect(
    page.getByRole("heading", { name: "Nghề thủ công truyền thống" }),
  ).toBeVisible();
  await page.getByText("Thao tác khác", { exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Ngừng xử lý hồ sơ", exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: info.outputPath("historical-secondary-actions.png"),
  });
  await page.getByText("Thao tác khác", { exact: true }).click();

  await page.getByRole("button", { name: "Soạn nội dung công khai" }).click();
  await expect(
    page.getByRole("heading", { name: "Nội dung dự kiến công bố" }),
  ).toBeVisible();
  const publicTitle = page.getByRole("textbox", { name: "Tiêu đề công khai" });
  await publicTitle.fill("Nghề thủ công truyền thống");
  const publicationPreview = page.getByRole("region", {
    name: "Xem trước trang công khai",
  });
  await expect(
    publicationPreview.getByRole("heading", {
      name: "Nghề thủ công truyền thống",
    }),
  ).toBeVisible();
  await publicationPreview.getByRole("button", { name: "Điện thoại" }).click();
  await expect(
    publicationPreview.getByRole("button", { name: "Điện thoại" }),
  ).toHaveAttribute("aria-pressed", "true");
  await publicationPreview.getByRole("button", { name: "Máy tính" }).click();
  await page.getByRole("radio", { name: "Tải ảnh riêng để công bố" }).check();
  await expect(
    page.getByText("JPEG, PNG hoặc WebP · tối đa 5 MB"),
  ).toBeVisible();
  await page.getByRole("radio", { name: "Tạo ảnh đại diện tự động" }).check();
  await publicationPreview.screenshot({
    path: info.outputPath("publication-page-preview.png"),
  });
  await expect(
    page.getByRole("radio", { name: "Tạo ảnh đại diện tự động" }),
  ).toBeChecked();
  const coverPreview = page.getByLabel(
    "Bìa mặc định: Nghề thủ công truyền thống",
  );
  await expect(coverPreview).toBeVisible();
  await coverPreview.screenshot({
    path: info.outputPath("publication-cover-auto.png"),
  });
  const savePublicDraftButton = page.getByRole("button", {
    name: "Lưu nội dung dự kiến",
  });
  await expect(savePublicDraftButton).toBeVisible();
  const lightButtonBackground = await savePublicDraftButton.evaluate(
    (button) => getComputedStyle(button).backgroundColor,
  );
  expect(lightButtonBackground).not.toBe("rgba(0, 0, 0, 0)");
  if (info.project.name === "mobile-chrome") {
    await page.getByRole("button", { name: "Mở điều hướng workspace" }).click();
  }
  await page.getByRole("button", { name: "Giao diện tối" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(coverPreview).toBeVisible();
  await coverPreview.screenshot({
    path: info.outputPath("publication-cover-auto-dark.png"),
  });
  const darkButtonBackground = await savePublicDraftButton.evaluate(
    (button) => getComputedStyle(button).backgroundColor,
  );
  expect(darkButtonBackground).not.toBe("rgba(0, 0, 0, 0)");
  if (
    info.project.name === "mobile-chrome" &&
    !(await page
      .getByRole("dialog", { name: "Điều hướng workspace" })
      .isVisible())
  ) {
    await page.getByRole("button", { name: "Mở điều hướng workspace" }).click();
  }
  await page.getByRole("button", { name: "Giao diện sáng" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  if (
    info.project.name === "mobile-chrome" &&
    (await page
      .getByRole("dialog", { name: "Điều hướng workspace" })
      .isVisible())
  ) {
    await page
      .getByRole("dialog", { name: "Điều hướng workspace" })
      .getByRole("button", { name: "Đóng điều hướng workspace" })
      .click();
  }
  if (info.project.name === "mobile-chrome") {
    await page.getByLabel("Chọn mục hồ sơ").selectOption("Bằng xác lập");
    await page.getByLabel("Chọn mục hồ sơ").selectOption("Nội dung công khai");
  } else {
    await page.getByRole("tab", { name: "Bằng xác lập" }).click();
    await page.getByRole("tab", { name: "Nội dung công khai" }).click();
  }
  await expect(publicTitle).toHaveValue("Nghề thủ công truyền thống");

  if (info.project.name === "mobile-chrome") {
    await page.getByLabel("Chọn mục hồ sơ").selectOption("Bằng xác lập");
  } else {
    await page.getByRole("tab", { name: "Bằng xác lập" }).click();
  }
  await expect(
    page.getByRole("button", { name: "Thêm bằng cũ" }),
  ).toBeVisible();
  await expect(
    page.getByLabel("Tên bằng xác lập / giải thưởng"),
  ).not.toBeVisible();
  await page.getByRole("button", { name: "Thêm bằng cũ" }).click();
  const awardName = page.getByLabel("Tên bằng xác lập / giải thưởng");
  await expect(awardName).toBeVisible();
  await awardName.fill("Bằng xác lập năm 1998");
  if (info.project.name === "mobile-chrome") {
    await page.getByLabel("Chọn mục hồ sơ").selectOption("Thông tin");
    await page.getByLabel("Chọn mục hồ sơ").selectOption("Bằng xác lập");
  } else {
    await page.getByRole("tab", { name: "Thông tin" }).click();
    await page.getByRole("tab", { name: "Bằng xác lập" }).click();
  }
  await expect(awardName).toHaveValue("Bằng xác lập năm 1998");
  await page.getByRole("button", { name: "Hủy" }).click();
  if (info.project.name === "mobile-chrome") {
    await page.getByLabel("Chọn mục hồ sơ").selectOption("Thông tin");
  } else {
    await page.getByRole("tab", { name: "Thông tin" }).click();
  }
  expect(patchBodies).toHaveLength(2);
  expect(patchBodies[0]).toMatchObject({
    title: "Nghề thủ công truyền thống",
    nominationYear: 2020,
    nominatedAt: "2020-05-15",
    expectedUpdatedAt: initialUpdatedAt,
  });
  expect(patchBodies[1]).toEqual({
    title: "Nghề thủ công truyền thống",
    nominatedAt: "2020-05-15",
    expectedUpdatedAt: "2026-11-16T04:00:00Z",
  });
  expect(persistedRecord.description).toBe(
    "Mô tả bổ sung từ phiên làm việc khác",
  );
  await page.screenshot({
    path: info.outputPath("historical-data-manager-save.png"),
  });

  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Nghề thủ công truyền thống" }),
  ).toBeVisible();
  if (info.project.name === "mobile-chrome") {
    await page.getByLabel("Chọn mục hồ sơ").selectOption("Thông tin");
  } else {
    await page.getByRole("tab", { name: "Thông tin" }).click();
  }
  await expect(page.getByText("15/05/2020", { exact: true })).toBeVisible();
});

test("staff explicitly links a registered account and sees completed steps", async ({
  context,
  page,
}, info) => {
  await context.addCookies(
    (["cns_access", "cns_refresh", "cns_csrf", "cns_e2e_persona"] as const).map(
      (name) => ({
        name,
        value:
          name === "cns_e2e_persona"
            ? "data-manager"
            : name === "cns_access"
              ? "e2e-access"
              : name === "cns_refresh"
                ? "e2e-refresh"
                : "e2e-csrf",
        domain: "127.0.0.1",
        path: "/",
        sameSite: "Lax" as const,
      }),
    ),
  );
  const person = {
    id: "person-1",
    displayName: "Nghệ nhân Nguyễn An",
    role: "NOMINEE",
    organizationName: null,
    email: null,
    phone: null,
    address: null,
    internalNotes: null,
    linkedUserId: null as string | null,
  };
  let linkCount = 0;
  await page.route(
    `**/api/v1/historical-nominations/${recordId}/people`,
    (route) => route.fulfill({ json: envelope([person]) }),
  );
  await page.route(
    `**/api/v1/historical-nominations/${recordId}/awards`,
    (route) =>
      route.fulfill({
        json: envelope([
          {
            id: "award-1",
            awardName: "Nghệ nhân tiêu biểu",
            certificateNumber: "THV-1998-01",
            issuedAt: "1998-11-04",
            issuedBy: "Trung tâm Tinh Hoa Việt",
            verificationStatus: "UNVERIFIED",
            recipientPersonId: "person-1",
            provenanceNotes: null,
            updatedAt: initialUpdatedAt,
          },
        ]),
      }),
  );
  await page.route(
    "**/api/v1/historical-nominations/linkable-account?*",
    (route) =>
      route.fulfill({
        json: envelope({ id: "user-1", email: "recipient@example.test" }),
      }),
  );
  await page.route(
    `**/api/v1/historical-nominations/${recordId}/people/person-1/account`,
    async (route) => {
      expect(route.request().method()).toBe("PUT");
      expect(route.request().postDataJSON()).toEqual({
        userId: "user-1",
        reason: "Đã đối chiếu đúng người nhận",
      });
      linkCount += 1;
      person.linkedUserId = "user-1";
      await route.fulfill({ json: envelope(person) });
    },
  );
  await page.goto(`/data-manager/records/${recordId}`);
  const overview = page.getByRole("region", {
    name: "Các bước hoàn thiện hồ sơ",
  });
  await expect(
    overview.getByText("Đã hoàn thành", { exact: true }).first(),
  ).toBeVisible();
  if (info.project.name === "mobile-chrome")
    await page
      .getByLabel("Chọn mục hồ sơ")
      .selectOption("Người gửi & liên quan");
  else await page.getByRole("tab", { name: "Người gửi & liên quan" }).click();
  await page
    .getByLabel("Email tài khoản đã đăng ký")
    .fill("recipient@example.test");
  await page.getByRole("button", { name: "Tìm tài khoản" }).click();
  await expect(
    page.getByText("recipient@example.test", { exact: true }),
  ).toBeVisible();
  expect(linkCount).toBe(0);
  await page.getByLabel("Căn cứ liên kết").fill("Đã đối chiếu đúng người nhận");
  await page
    .getByRole("button", { name: "Xác nhận liên kết tài khoản" })
    .click();
  await expect(page.getByText(/Đã liên kết tài khoản/)).toBeVisible();
  expect(linkCount).toBe(1);
  await page.reload();
  if (info.project.name === "mobile-chrome")
    await page
      .getByLabel("Chọn mục hồ sơ")
      .selectOption("Người gửi & liên quan");
  else await page.getByRole("tab", { name: "Người gửi & liên quan" }).click();
  await expect(page.getByText(/Đã liên kết tài khoản/)).toBeVisible();
  await page.getByText(/Đã liên kết tài khoản/).scrollIntoViewIfNeeded();
  await page.screenshot({
    path: info.outputPath("historical-account-linked.png"),
  });
  if (info.project.name === "mobile-chrome")
    await page.getByLabel("Chọn mục hồ sơ").selectOption("Bằng xác lập");
  else await page.getByRole("tab", { name: "Bằng xác lập" }).click();
  await page.getByText("Xem bản trình bày số hóa", { exact: true }).click();
  const certificate = page.getByRole("region", {
    name: "Bản trình bày bằng xác lập lịch sử",
  });
  await expect(
    certificate.getByText("Tư liệu lịch sử · Bằng đã cấp"),
  ).toBeVisible();
  await expect(certificate.getByText("04/11/1998")).toBeVisible();
  await certificate
    .getByRole("heading", { name: "Bằng xác lập", exact: true })
    .scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      certificate
        .getByRole("img", { name: "Biểu trưng Tinh Hoa Việt" })
        .evaluate((image) => (image as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  await certificate.screenshot({
    path: info.outputPath("historical-certificate.png"),
  });
});

test("confirms before browser back leaves a dirty historical record", async ({
  context,
  page,
}) => {
  await context.addCookies(
    (
      [
        ["cns_access", "e2e-access"],
        ["cns_refresh", "e2e-refresh"],
        ["cns_csrf", "e2e-csrf"],
        ["cns_e2e_persona", "data-manager"],
      ] as const
    ).map(([name, value]) => ({
      name,
      value,
      domain: "127.0.0.1",
      path: "/",
      sameSite: "Lax" as const,
    })),
  );

  let persistedRecord: HistoricalNomination | null = null;
  const patchBodies: Record<string, unknown>[] = [];
  await page.route(
    `**/api/v1/historical-nominations/${recordId}`,
    async (route) => {
      if (route.request().method() === "GET") {
        if (persistedRecord) {
          await route.fulfill({ json: envelope(persistedRecord) });
          return;
        }
        const response = await route.fetch();
        const payload = (await response.json()) as {
          data: HistoricalNomination;
        };
        persistedRecord = payload.data;
        await route.fulfill({ response });
        return;
      }
      if (route.request().method() === "PATCH" && persistedRecord) {
        const body = route.request().postDataJSON() as Record<string, unknown>;
        patchBodies.push(body);
        persistedRecord = {
          ...persistedRecord,
          title: String(body.title ?? persistedRecord.title),
          updatedAt: savedUpdatedAt,
        };
        await route.fulfill({ json: envelope(persistedRecord) });
        return;
      }
      await route.continue();
    },
  );

  await page.goto("/data-manager");
  await page
    .getByRole("link", { name: /Gìn giữ nghề thủ công truyền thống/ })
    .click();
  await page
    .getByRole("button", { name: "Chỉnh sửa hồ sơ", exact: true })
    .click();
  await page.getByLabel("Tên hồ sơ đề cử").fill("Thay đổi chưa lưu");

  await page.goBack();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await expect(page).toHaveURL(/\/data-manager\/records\//);

  await page.getByRole("button", { name: "Tiếp tục chỉnh sửa" }).click();
  await expect(page.getByLabel("Tên hồ sơ đề cử")).toHaveValue(
    "Thay đổi chưa lưu",
  );
  await page.goBack();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.getByRole("button", { name: "Lưu rồi rời trang" }).click();
  await expect(page).toHaveURL(/\/data-manager\/?$/);
  expect(patchBodies.at(-1)?.title).toBe("Thay đổi chưa lưu");

  await page
    .getByRole("link", { name: /Gìn giữ nghề thủ công truyền thống/ })
    .click();
  await page
    .getByRole("button", { name: "Chỉnh sửa hồ sơ", exact: true })
    .click();
  await page.getByLabel("Tên hồ sơ đề cử").fill("Thay đổi sẽ bỏ");
  await page.goBack();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.getByRole("button", { name: "Bỏ thay đổi" }).click();
  await expect(page).toHaveURL(/\/data-manager\/?$/);
});

test("data manager announces a pending historical record list", async ({
  context,
  page,
}) => {
  const local = { domain: "127.0.0.1", path: "/" };
  await context.addCookies([
    { ...local, name: "cns_access", value: "e2e-access" },
    { ...local, name: "cns_e2e_persona", value: "data-manager" },
  ]);
  let resume!: () => void;
  const pending = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route(
    /\/api\/v1\/historical-nominations(?:\?.*)?$/,
    async (route) => {
      await pending;
      await route.continue();
    },
  );
  try {
    await page.goto("/data-manager");
    await expect(
      page.getByRole("status", { name: "Đang tải hồ sơ" }),
    ).toHaveAttribute("aria-busy", "true");
  } finally {
    resume();
  }
  await expect(page.getByLabel("Đang tải hồ sơ")).toHaveCount(0);
});
