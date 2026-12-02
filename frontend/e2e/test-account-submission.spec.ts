import { expect, test } from "@playwright/test";

test("existing USER with the scoped exemption submits without a payment", async ({
  context,
  page,
}, testInfo) => {
  const id = "9155dbf5-bb3e-449d-8bf0-9572cc642cac";
  const now = "2026-11-13T08:00:00Z";
  const evidence = {
    id: "evidence-1",
    dossierId: id,
    dossierVersionId: null,
    mediaAssetId: "media-1",
    evidenceType: "OWNERSHIP_DOCUMENT",
    evidenceRole: "OWNERSHIP_DOCUMENT",
    accessScope: "INTERNAL",
    title: "Bằng chứng quyền sở hữu",
    filename: "proof.pdf",
    description: null,
    issuedAt: null,
    displayOrder: 0,
    isPublic: false,
    mimeType: "application/pdf",
    bytes: 2048,
    sha256: "a".repeat(64),
  };
  const dossier = {
    id,
    code: "THV-2026-TEST",
    ownerUserId: "e57912cc-714c-4ab5-9fd9-1c5b38cd902b",
    organizationId: null,
    categoryId: "category-1",
    dossierTypeId: "type-1",
    dossierTypeVersionId: "type-version-1",
    formData: {},
    title: "Hồ sơ tài khoản kiểm thử",
    slug: null,
    summary: "Hồ sơ E2E TEST",
    status: "DRAFT",
    visibility: "PRIVATE",
    currentVersionNo: 0,
    submittedAt: null,
    createdAt: now,
    updatedAt: now,
    canEdit: true,
    claims: [],
    evidences: [evidence],
    documentRules: [
      {
        key: "OWNERSHIP_DOCUMENT",
        label: "Tài liệu quyền sở hữu",
        documentType: "OWNERSHIP_DOCUMENT",
        required: true,
        allowedMimeTypes: ["application/pdf"],
        maxBytes: 31_457_280,
        maxCount: 3,
        defaultVisibility: "INTERNAL",
      },
    ],
  };
  const envelope = (data: unknown) => ({
    success: true,
    data,
    meta: { request_id: "test-account-submission" },
  });
  await context.addCookies(
    (
      [
        ["cns_access", "e2e-access"],
        ["cns_refresh", "e2e-refresh"],
        ["cns_csrf", "e2e-csrf"],
        ["cns_e2e_persona", "test-applicant"],
      ] as const
    ).map(([name, value]) => ({
      name,
      value,
      domain: "127.0.0.1",
      path: "/",
      sameSite: "Lax" as const,
    })),
  );

  let submitted = false;
  const tracked = {
    ...dossier,
    status: "SUBMITTED",
    canEdit: false,
    currentVersionNo: 1,
    submittedAt: now,
    submissionFeePolicyMode: "DYNAMIC",
    submissionFeeWaivedAt: now,
    submissionFeeTestExempted: true,
  };
  await page.route(`**/api/v1/dossiers/${id}`, (route) =>
    route.fulfill({ json: envelope(submitted ? tracked : dossier) }),
  );
  await page.route(`**/api/v1/dossiers/${id}/versions`, (route) =>
    route.fulfill({ json: envelope([]) }),
  );
  await page.route(`**/api/v1/dossiers/${id}/timeline`, (route) =>
    route.fulfill({ json: envelope([]) }),
  );
  await page.route(`**/api/v1/dossiers/${id}/submission-fee`, (route) =>
    route.fulfill({
      json: envelope({
        feeRequired: false,
        feeAvailable: true,
        amountMinor: 0,
        currency: "VND",
        policyId: "policy-1",
        policyVersionNo: 1,
        description: "Phí nộp hồ sơ được miễn theo quyền kiểm thử.",
        feeWaived: true,
        grossAmountMinor: 5_000_000,
        waiverAmountMinor: 5_000_000,
        waiverReason: "TEST_SUBMISSION_FEE_EXEMPTION",
      }),
    }),
  );
  let paymentRequests = 0;
  page.on("request", (request) => {
    if (
      /\/api\/v1\/(?:payment-orders|payments|dossiers\/[^/]+\/submission-payment)/.test(
        request.url(),
      )
    ) {
      paymentRequests += 1;
    }
  });
  await page.route(`**/api/v1/dossiers/${id}/submit`, async (route) => {
    expect(route.request().headers()["x-submission-fee-test-exemption"]).toBe(
      "true",
    );
    expect(route.request().headers()["x-test-payment-mode"]).toBeUndefined();
    expect(route.request().headers()["x-fee-policy-version"]).toBeUndefined();
    submitted = true;
    await route.fulfill({
      json: envelope({
        dossier: tracked,
        version: { id: "version-test", submittedAt: now },
      }),
    });
  });

  await page.goto(`/dossiers/${id}`);
  await expect(
    page.getByRole("heading", { level: 1, name: dossier.title }),
  ).toBeVisible();
  await page.getByRole("button", { name: /2\. Tài liệu/ }).click();
  await expect(page.getByText(/Tài liệu trong hồ sơ/)).toBeVisible();
  const originalViewport = page.viewportSize();
  for (const width of [320, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 960 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
      `Dossier upload layout should fit at ${width}px`,
    ).toBe(true);
    await page.screenshot({
      path: testInfo.outputPath(`dossier-upload-${width}.png`),
      fullPage: true,
    });
  }
  if (originalViewport) await page.setViewportSize(originalViewport);
  await page.getByRole("button", { name: "3. Kiểm tra và gửi" }).click();
  await expect(
    page.getByText("Phí nộp hồ sơ được miễn theo quyền kiểm thử."),
  ).toBeVisible();
  await expect(page.getByText("Cần thanh toán")).toBeVisible();
  await expect(page.getByText("0 VND", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Chế độ kiểm thử" }),
  ).toHaveCount(0);
  const submitButton = page.getByRole("button", { name: "Nộp hồ sơ" });
  if (testInfo.project.name === "mobile-chrome") {
    await submitButton.press("Enter");
  } else {
    await submitButton.click();
  }
  await expect(
    page.getByRole("heading", { name: "Tổng quan hồ sơ" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Được miễn phí nộp hồ sơ kiểm thử" }),
  ).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Các bước hoàn thiện hồ sơ" }),
  ).toHaveCount(0);
  await page.getByText("Xem toàn bộ tiến độ", { exact: true }).click();
  await expect(
    page.getByText("Được miễn phí kiểm thử", { exact: true }),
  ).toBeVisible();
  for (const width of [320, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 960 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: testInfo.outputPath(`submitted-progress-${width}.png`),
      fullPage: true,
    });
  }
  await page
    .getByRole("button", { name: "Tài liệu đã nộp", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Xem tệp", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /Xóa/ })).toHaveCount(0);
  expect(paymentRequests).toBe(0);
});
