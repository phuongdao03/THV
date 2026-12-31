import { expect, test, type BrowserContext, type Page } from "@playwright/test";

async function setRolePreviewCookie(
  context: BrowserContext,
  role: "reviewer" | "super-admin" | "attendance-only",
) {
  const superAdmin = role === "super-admin";
  await context.addCookies([
    {
      name: "cns_access",
      value: superAdmin ? "e2e-super-admin-access" : "e2e-access",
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
    {
      name: "cns_e2e_persona",
      value: role,
      domain: "127.0.0.1",
      path: "/",
      httpOnly: false,
      sameSite: "Lax",
    },
  ]);
}

async function expectNoHorizontalOverflow(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth + 1,
      ),
    )
    .toBe(true);
}

test("HR overview shows role-scoped counts and links to the employee directory", async ({
  context,
  page,
}) => {
  await setRolePreviewCookie(context, "super-admin");
  await page.goto("/admin/hr");

  await expect(
    page.getByRole("heading", { name: "Yêu cầu cần xử lý" }),
  ).toBeVisible();
  const employees = page.getByRole("link", {
    name: "8 Nhân viên đang hoạt động",
  });
  await expect(employees).toHaveAttribute(
    "href",
    "/admin/employees?view=employees&status=active",
  );
  await expectNoHorizontalOverflow(page);
});

test("moderator attendance preview shows a populated current workday", async ({
  context,
  page,
}) => {
  await setRolePreviewCookie(context, "reviewer");

  await page.goto("/attendance");

  await expect(
    page.getByRole("heading", { level: 1, name: "Chấm công cá nhân" }),
  ).toBeVisible();
  await expect(page.getByText("Bạn đang trong ca")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Chấm công ra" }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test("moderator dashboard shows personal HR summary and self-service links", async ({
  context,
  page,
}) => {
  await setRolePreviewCookie(context, "reviewer");

  await page.goto("/dashboard");

  const personalSummary = page.locator(
    'section[aria-labelledby="moderator-hr-dashboard-title"]',
  );
  await expect(personalSummary).toBeVisible();
  await expect(personalSummary.locator('a[href="/leave"]')).toContainText("1");
  await expect(personalSummary.locator('a[href="/overtime"]')).toContainText(
    "2",
  );
  await expectNoHorizontalOverflow(page);
});

test("moderator assignment notice routes to the work allocation safely", async ({
  context,
  page,
}) => {
  await setRolePreviewCookie(context, "reviewer");
  await page.goto("/notifications");

  const notice = page.locator(
    '.notification-center__list a[href="/work-allocations"]',
  );
  await expect(notice).toBeVisible();
  await expect(notice).not.toContainText("PRIVATE_DOSSIER_SENTINEL");
});

test("super admin previews the populated attendance feed and circle worksite map", async ({
  context,
  page,
}) => {
  test.setTimeout(150_000);
  await setRolePreviewCookie(context, "super-admin");

  await page.goto("/admin/attendance");

  await expect(
    page.getByRole("heading", { level: 1, name: "Chấm công toàn đội" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Vị trí cần xét duyệt" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Jordan Lee.*DEMO-002/ }),
  ).toBeVisible({ timeout: 45_000 });
  await expectNoHorizontalOverflow(page);

  await page.goto("/admin/attendance/worksites");

  await expect(
    page.getByRole("heading", { level: 1, name: "Chấm công theo địa điểm" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /DEMO-SG.*Singapore/ }),
  ).toBeVisible();
  await page.getByText("GPS · Cấu hình vùng chấm công").click();
  await page.getByRole("button", { name: "Sửa vị trí đã lưu" }).click();
  await expect(
    page.locator('[aria-label="Bản đồ cấu hình vùng chấm công"]'),
  ).toBeVisible();
  await expect(page.getByLabel("Lý do điều chỉnh")).toBeVisible();
  const latitudeBeforeCitySearch = await page.getByLabel("Vĩ độ").inputValue();
  await page.getByLabel("Đến thành phố").fill("Bangkok");
  await page.getByRole("button", { name: "Tìm thành phố" }).click();
  await page.getByRole("button", { name: "Bangkok, Thái Lan" }).click();
  await expect(page.getByLabel("Vĩ độ")).toHaveValue(latitudeBeforeCitySearch);
  await expectNoHorizontalOverflow(page);

  await page.goto("/admin/attendance");
  await page.locator(".notification-bell__trigger").click();
  const notificationDialog = page.getByRole("dialog", {
    name: "Thông báo gần đây",
  });
  await expect(
    notificationDialog.getByRole("link", { name: /Cần xác minh chấm công/ }),
  ).toBeVisible();
  await expect(notificationDialog).not.toContainText("1.356500");
});

test("admin notification center routes leave requests without sensitive details", async ({
  context,
  page,
}) => {
  await setRolePreviewCookie(context, "super-admin");
  await page.goto("/notifications");

  const notificationList = page.locator(".notification-center__list");
  const leaveNotice = notificationList.locator('a[href="/admin/leave"]');
  const overtimeNotice = notificationList.locator('a[href="/admin/overtime"]');
  await expect(leaveNotice).toBeVisible();
  await expect(overtimeNotice).toBeVisible();
  await expect(leaveNotice).not.toContainText("PRIVATE_REASON_SENTINEL");
  await expect(overtimeNotice).not.toContainText("PRIVATE_REASON_SENTINEL");
  await expect(leaveNotice).not.toContainText("EMPLOYEE_IDENTITY_SENTINEL");
  await expect(overtimeNotice).not.toContainText("EMPLOYEE_IDENTITY_SENTINEL");
});

async function mockAdminProfile(page: Page) {
  await page.route("**/api/v1/users/me", (route) =>
    route.fulfill({
      json: {
        success: true,
        data: {
          userId: "attendance-admin",
          email: "admin@example.test",
          fullName: "Quản trị mẫu",
          phone: null,
          avatarMediaId: null,
          locale: "vi",
          timezone: "Asia/Ho_Chi_Minh",
        },
      },
    }),
  );
}

test("attendance pagination returns focus to the new records and resets on department change", async ({
  context,
  page,
}) => {
  await setRolePreviewCookie(context, "super-admin");
  await mockAdminProfile(page);
  await page.route("**/admin/hr/departments?*", (route) =>
    route.fulfill({
      json: {
        success: true,
        data: [{ id: "ops", name: "Phòng vận hành" }],
        meta: { page: 1, pageSize: 100, total: 1 },
      },
    }),
  );
  const calls: string[] = [];
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/admin/hr/attendance?*", async (route) => {
    const params = new URL(route.request().url()).searchParams;
    const department = params.get("departmentId");
    const current = Number(params.get("page"));
    calls.push(
      [department ?? "all", current, params.get("pageSize")].join("/"),
    );
    if (department) await pending;
    const total = department ? 1 : 120;
    const data = Array.from(
      { length: Math.min(100, total - (current - 1) * 100) },
      (_, i) => {
        const id = String((current - 1) * 100 + i + 1);
        return {
          id,
          employeeId: id,
          employeeName: department ? "Nhân viên vận hành" : "Nhân viên " + id,
          employeeCode: "NV-" + id,
          departmentName: department ? "Phòng vận hành" : "Phòng mẫu",
          workDate: "2026-12-01",
          checkInAt: null,
          checkOutAt: null,
          status: "INCOMPLETE",
          lateMinutes: 0,
          earlyLeaveMinutes: 0,
          note: null,
        };
      },
    );
    await route.fulfill({
      json: {
        success: true,
        data,
        meta: { page: current, pageSize: 100, total },
      },
    });
  });
  await page.goto("/admin/attendance");
  const list = page.getByRole("region", {
    name: "Lịch sử chấm công nhân viên",
  });
  await expect(list.getByText("Nhân viên 100", { exact: true })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  const next = list.getByRole("button", { name: "Trang sau" });
  await next.focus();
  await next.press("Enter");
  const first = list.getByText("Nhân viên 101", { exact: true });
  await expect(first).toBeVisible();
  await expect(list).toBeFocused();
  await expect(first).toBeInViewport();
  const department = page.getByRole("combobox", { name: "Phòng ban" });
  try {
    await department.focus();
    await department.selectOption("ops");
    await expect(list.getByLabel("Đang tải chấm công")).toBeVisible();
    await expect(list).toHaveAttribute("aria-busy", "true");
    await expect(first).toHaveCount(0);
  } finally {
    release();
  }
  await expect(list.getByText("Nhân viên vận hành")).toBeVisible();
  await expect(list).toHaveAttribute("aria-busy", "false");
  await expect(department).toBeFocused();
  await expect(next).toHaveCount(0);
  expect(calls).toEqual(["all/1/100", "all/2/100", "ops/1/100"]);
  await expectNoHorizontalOverflow(page);
});

async function mockTransfer(page: Page, userId: string) {
  const source = { id: "ops", name: "Vận hành" };
  const target = { id: "eng", name: "Kỹ thuật" };
  const employee = {
    id: "member",
    employeeCode: "NV-023",
    userId,
    fullName: "Nhân viên mẫu",
    email: "member@example.test",
    phone: null,
    position: "Reviewer",
    employmentStatus: "ACTIVE",
    joinDate: "2026-09-01",
    contractType: "FULL_TIME",
    baseSalary: null,
  };
  let department = source;
  const currentEmployee = () => ({
    ...employee,
    departmentId: department.id,
    departmentName: department.name,
  });
  const list = (data: unknown[]) => ({
    json: {
      success: true,
      data,
      meta: { page: 1, pageSize: 100, total: data.length },
    },
  });
  await page.route("**/admin/hr/departments?*", (route) =>
    route.fulfill(list([source, target])),
  );
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/admin/hr/employees?*", async (route) => {
    const filter = new URL(route.request().url()).searchParams.get(
      "departmentId",
    );
    if (filter === source.id && department === target) await pending;
    await route.fulfill(
      list(!filter || filter === department.id ? [currentEmployee()] : []),
    );
  });
  await page.route("**/admin/hr/employees/member", async (route) => {
    expect(route.request().method()).toBe("PATCH");
    expect(route.request().postDataJSON().departmentId).toBe(target.id);
    department = target;
    await route.fulfill({ json: { success: true, data: currentEmployee() } });
  });
  return { source, target, employee, currentEmployee, release };
}

test("employee transfer never restores the former roster during a slow read", async ({
  context,
  page,
}) => {
  await setRolePreviewCookie(context, "super-admin");
  await mockAdminProfile(page);
  const { source, target, employee, release } = await mockTransfer(
    page,
    "user",
  );
  await page.goto("/admin/employees?view=employees");
  const filter = page.getByRole("combobox", { name: "Phòng ban" }).first();
  const row = page.getByRole("row").filter({ hasText: employee.fullName });
  await expect(row).toContainText(source.name);
  await filter.selectOption(source.id);
  await expect(row).toContainText(source.name);
  await filter.selectOption("");
  await row.getByRole("button", { name: "Chỉnh sửa" }).click();
  const form = page.locator("form").filter({ hasText: "Lưu thay đổi" });
  await form
    .getByRole("combobox", { name: "Phòng ban" })
    .selectOption(target.id);
  await form.getByRole("button", { name: "Lưu thay đổi" }).click();
  await expect(row).toContainText(target.name);
  try {
    const request = page.waitForRequest(
      (req) =>
        new URL(req.url()).searchParams.get("departmentId") === source.id,
    );
    await filter.selectOption(source.id);
    await request;
    await expect(row).toHaveCount(0);
  } finally {
    release();
  }
  await expect(page.getByText("Chưa có nhân viên phù hợp")).toBeVisible();
  await filter.selectOption(target.id);
  await expect(row).toContainText(target.name);
  await expectNoHorizontalOverflow(page);
});

test("employee transfer updates a separate profile on return without discarding edits", async ({
  browser,
  baseURL,
  context,
  page,
}) => {
  await setRolePreviewCookie(context, "super-admin");
  await mockAdminProfile(page);
  const staff = await browser.newContext({
    baseURL,
    viewport: page.viewportSize(),
  });
  try {
    await setRolePreviewCookie(staff, "reviewer");
    const session = await staff.request.get("/api/v1/auth/me");
    expect(session.ok()).toBeTruthy();
    const { data: user } = await session.json();
    expect(user.roles).toEqual(["MODERATOR"]);
    const { source, target, employee, currentEmployee, release } =
      await mockTransfer(page, user.id);
    release();
    const account = await staff.newPage();
    let reads = 0;
    await account.route("**/api/v1/users/me", (route) => {
      expect(route.request().method()).toBe("GET");
      reads++;
      return route.fulfill({
        json: {
          success: true,
          data: {
            userId: user.id,
            email: employee.email,
            fullName: employee.fullName,
            phone: null,
            avatarMediaId: null,
            locale: "vi",
            timezone: "Asia/Ho_Chi_Minh",
            employment: currentEmployee(),
          },
        },
      });
    });
    await account.goto("/account");
    await expect(account.getByText(source.name, { exact: true })).toBeVisible();
    const name = account.getByLabel("Họ và tên");
    await name.fill("Bản nháp nhân viên");
    await page.goto("/admin/employees?view=employees");
    await page.getByRole("button", { name: "Chỉnh sửa" }).click();
    const form = page.locator("form").filter({ hasText: "Lưu thay đổi" });
    await form
      .getByRole("combobox", { name: "Phòng ban" })
      .selectOption(target.id);
    await form.getByRole("button", { name: "Lưu thay đổi" }).click();
    await expect(
      page.getByRole("row").filter({ hasText: employee.fullName }),
    ).toContainText(target.name);
    const before = reads;
    await account.evaluate(() =>
      window.dispatchEvent(new Event("visibilitychange")),
    );
    await expect(account.getByText(target.name, { exact: true })).toBeVisible();
    await expect(name).toHaveValue("Bản nháp nhân viên");
    expect(reads).toBe(before + 1);
    await expect(account.locator('a[href="/admin/payroll"]')).toHaveCount(0);
    await expectNoHorizontalOverflow(account);
  } finally {
    await staff.close();
  }
});

test("attendance-only staff cannot open team attendance or payroll by direct URL", async ({
  context,
  page,
}) => {
  await setRolePreviewCookie(context, "attendance-only");
  const identity = await context.request.get("/api/v1/auth/me");
  expect(identity.ok()).toBeTruthy();
  expect((await identity.json()).data.permissions).toEqual([
    "hr.attendance.read",
  ]);
  const adminRequests: string[] = [];
  page.on("request", (req) => {
    if (new URL(req.url()).pathname.startsWith("/api/v1/admin/hr/"))
      adminRequests.push(req.method());
  });
  for (const path of [
    "/admin/attendance",
    "/admin/attendance/worksites",
    "/admin/payroll",
  ]) {
    await page.goto(path);
    await expect(
      page.getByRole("heading", {
        name: "Trang này chưa mở cho tài khoản của bạn",
      }),
    ).toBeVisible();
    await expect(page.locator(`a[href="${path}"]`)).toHaveCount(0);
    await expect(
      page.getByRole("navigation", { name: "Đường dẫn" }).getByRole("link"),
    ).toHaveAttribute("href", "/workspace");
  }
  await page.getByRole("link", { name: "Về khu vực của tôi" }).click();
  await expect(page).toHaveURL(/\/workspace$/);
  await page.goto("/attendance");
  await expect(
    page.getByRole("heading", { level: 1, name: "Chấm công cá nhân" }),
  ).toBeVisible();
  expect(adminRequests).toEqual([]);
});

for (const kind of ["leave", "overtime"] as const) {
  test(`request pagination for ${kind} keeps keyboard focus and resets the page when filtering`, async ({
    context,
    page,
  }) => {
    await setRolePreviewCookie(context, "super-admin");
    await mockAdminProfile(page);
    const calls: string[] = [];
    await page.route("**/admin/hr/departments?*", (route) =>
      route.fulfill({
        json: {
          success: true,
          data: [{ id: "ops", name: "Vận hành" }],
          meta: { page: 1, pageSize: 100, total: 1 },
        },
      }),
    );
    await page.route(`**/admin/hr/${kind}-requests**`, async (route) => {
      const request = route.request();
      const params = new URL(request.url()).searchParams;
      const current = Number(params.get("page"));
      const size = Number(params.get("pageSize"));
      const filter = params.get("departmentId");
      calls.push([request.method(), current, size, filter ?? "all"].join("/"));
      const total = filter ? 1 : 101;
      const data = Array.from(
        { length: Math.max(0, Math.min(size, total - (current - 1) * size)) },
        (_, index) => {
          const id = String((current - 1) * size + index + 1);
          return {
            id,
            employeeId: id,
            employeeCode: "NV-" + id,
            employeeName: filter ? "Nhân viên vận hành" : "Nhân viên " + id,
            departmentName: "Vận hành",
            status: "PENDING",
            reason: "Kiểm thử",
            decisionNote: null,
            ...(kind === "leave"
              ? {
                  leaveType: "Nghỉ phép",
                  startDate: "2026-12-14",
                  endDate: "2026-12-15",
                }
              : {
                  startAt: "2026-12-14T11:00:00Z",
                  endAt: "2026-12-14T13:00:00Z",
                }),
          };
        },
      );
      await route.fulfill({
        json: {
          success: true,
          data,
          meta: { page: current, pageSize: size, total },
        },
      });
    });
    await page.goto("/admin/" + kind);
    const list = page.getByRole("region", {
      name: kind === "leave" ? "Danh sách đơn nghỉ" : "Danh sách yêu cầu",
      exact: true,
    });
    await expect(
      list.getByText("Nhân viên 100", { exact: true }),
    ).toBeVisible();
    await expectNoHorizontalOverflow(page);
    const next = list.getByRole("button", { name: "Trang sau" });
    await next.focus();
    await next.press("Enter");
    await expect(
      list.getByText("Nhân viên 101", { exact: true }),
    ).toBeInViewport();
    await expect(list).toBeFocused();
    await expect(next).toBeDisabled();
    const department = page.getByRole("combobox", { name: "Phòng ban" });
    await department.focus();
    await department.selectOption("ops");
    await expect(list.getByText("Nhân viên vận hành")).toBeVisible();
    await expect(department).toBeFocused();
    await expect(next).toHaveCount(0);
    expect(calls).toEqual(["GET/1/100/all", "GET/2/100/all", "GET/1/100/ops"]);
    await expectNoHorizontalOverflow(page);
  });
}
