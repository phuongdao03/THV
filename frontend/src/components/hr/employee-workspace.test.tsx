import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { hrEmployeeApi } from "@/lib/api/client";
import { EmployeeWorkspace } from "./employee-workspace";

const listAccounts = vi.hoisted(() => vi.fn());
const createEmployee = vi.hoisted(() => vi.fn());

vi.mock("@/lib/api/client", () => ({
  ApiError: class ApiError extends Error {},
  adminUsersApi: { list: listAccounts },
  employeeInvitationsApi: { create: vi.fn() },
  hrDepartmentApi: {
    list: vi.fn().mockResolvedValue({
      data: [
        { id: "department-1", name: "Kiểm duyệt" },
        { id: "department-2", name: "Vận hành" },
      ],
    }),
  },
  hrEmployeeApi: {
    list: vi.fn().mockResolvedValue({ data: [], meta: { total: 0 } }),
    create: createEmployee,
    update: vi.fn(),
    exportXlsx: vi.fn(),
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  listAccounts.mockResolvedValue({
    data: [
      {
        id: "moderator-1",
        email: "reviewer@example.com",
        fullName: "Nguyễn Kiểm Duyệt",
        status: "ACTIVE",
        isEmailVerified: true,
        isTestAccount: false,
        roles: ["MODERATOR"],
      },
    ],
  });
  createEmployee.mockResolvedValue({ id: "employee-1" });
});

describe("EmployeeWorkspace", () => {
  it("drops outdated department data after a transfer without clearing unrelated departments", async () => {
    const employee = {
      id: "employee-1",
      employeeCode: "NV-1",
      userId: "user-1",
      fullName: "Nhân viên mẫu",
      email: "staff@example.test",
      departmentId: "department-1",
      departmentName: "Kiểm duyệt",
      position: "Reviewer",
      employmentStatus: "ACTIVE" as const,
      contractType: null,
      baseSalary: null,
      phone: null,
      joinDate: "2026-09-01",
      createdAt: "2026-09-01T00:00:00Z",
      updatedAt: "2026-09-01T00:00:00Z",
    };
    const moved = {
      ...employee,
      departmentId: "department-2",
      departmentName: "Vận hành",
    };
    vi.mocked(hrEmployeeApi.list).mockResolvedValueOnce({
      success: true,
      data: [employee],
      meta: { request_id: "fixture", page: 1, pageSize: 100, total: 1 },
    });
    vi.mocked(hrEmployeeApi.update)
      .mockRejectedValueOnce(new Error("fixture"))
      .mockResolvedValueOnce(moved);
    const client = new QueryClient();
    const affected = [
      ["hr", "department-overview", "department-1", "2026-12"],
      ["hr", "department-overview", "department-2", "2026-11"],
      ["hr", "department-employees", "department-1"],
      ["hr", "department-employees", "department-2"],
      ["hr", "departments", "search"],
      ["hr", "dashboard-summary"],
      ["hr", "employees", "", "department-1", ""],
      ["hr", "admin-attendance", 2, "", "department-2", "", "", ""],
      ["hr", "admin-overtime-requests", "", "", ""],
      ["hr", "admin-leave-requests", "", "department-1", "", "", ""],
    ];
    const unrelated = ["hr", "department-overview", "department-3", "2026-12"];
    for (const key of [...affected, unrelated])
      client.setQueryData(key, "cached");
    render(
      <QueryClientProvider client={client}>
        <EmployeeWorkspace />
      </QueryClientProvider>,
    );
    fireEvent.click(await screen.findByRole("button", { name: "Chỉnh sửa" }));
    const form = screen
      .getByRole("button", { name: "Lưu thay đổi" })
      .closest("form")!;
    fireEvent.change(
      within(form).getByRole("combobox", { name: "Phòng ban" }),
      { target: { value: "department-2" } },
    );
    const save = within(form).getByRole("button", { name: "Lưu thay đổi" });
    fireEvent.click(save);
    expect(
      await screen.findByText("Không thể cập nhật nhân viên."),
    ).toBeTruthy();
    for (const key of affected) expect(client.getQueryData(key)).toBe("cached");
    expect(hrEmployeeApi.list).toHaveBeenCalledTimes(1);
    fireEvent.click(save);
    await waitFor(() =>
      expect(hrEmployeeApi.update).toHaveBeenCalledWith(
        employee.id,
        expect.objectContaining({ departmentId: moved.departmentId }),
      ),
    );
    await waitFor(() => expect(screen.queryByText("Lưu thay đổi")).toBeNull());
    for (const key of affected)
      expect(client.getQueryData(key)).toBeUndefined();
    expect(client.getQueryData(unrelated)).toBe("cached");
    expect(hrEmployeeApi.list).toHaveBeenCalledTimes(2);
  });

  it("requires a linked account when opened from attendance setup", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <EmployeeWorkspace initialAccountSearch="reviewer@example.com" />
      </QueryClientProvider>,
    );
    expect(await screen.findByText(/Đang tìm tài khoản/)).toBeDefined();
    expect(
      (screen.getByRole("button", { name: "Tạo hồ sơ" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    await screen.findByRole("option", { name: /reviewer@example.com/ });
    fireEvent.change(screen.getByLabelText("Liên kết tài khoản"), {
      target: { value: "moderator-1" },
    });
    expect(
      (screen.getByRole("button", { name: "Tạo hồ sơ" }) as HTMLButtonElement)
        .disabled,
    ).toBe(false);
  });

  it("creates a linked employee profile from an existing moderator account", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <EmployeeWorkspace
          linkedAccount={{ id: "moderator-1", email: "reviewer@example.com" }}
        />
      </QueryClientProvider>,
    );

    expect(
      await screen.findByText(/Đang thiết lập công việc cho/),
    ).toBeDefined();
    expect(
      (screen.getByLabelText("Email tài khoản") as HTMLInputElement).value,
    ).toBe("reviewer@example.com");
    expect(screen.getByText(/Mã nhân viên được tạo tự động/)).toBeDefined();
    await screen.findAllByRole("option", { name: "Kiểm duyệt" });
    const form = screen
      .getByRole("button", { name: "Tạo hồ sơ" })
      .closest("form") as HTMLFormElement;
    fireEvent.change(form.querySelector("select[required]")!, {
      target: { value: "department-1" },
    });
    fireEvent.change(screen.getByLabelText("Vị trí"), {
      target: { value: "Kiểm duyệt viên" },
    });
    fireEvent.change(screen.getByLabelText("Ngày vào làm"), {
      target: { value: "2026-09-29" },
    });
    fireEvent.change(screen.getByLabelText("Lương cơ bản"), {
      target: { value: "7000000" },
    });
    expect(
      (screen.getByLabelText("Lương cơ bản") as HTMLInputElement).value,
    ).toBe("7.000.000");
    expect(
      (screen.getByRole("button", { name: "Tạo hồ sơ" }) as HTMLButtonElement)
        .disabled,
    ).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Tạo hồ sơ" }));

    expect(await screen.findByText("Đã tạo hồ sơ nhân viên.")).toBeDefined();

    await waitFor(() =>
      expect(createEmployee).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: "moderator-1",
          email: "reviewer@example.com",
          departmentId: "department-1",
          joinDate: "2026-09-29",
          baseSalary: "7000000",
        }),
      ),
    );
  });
});
