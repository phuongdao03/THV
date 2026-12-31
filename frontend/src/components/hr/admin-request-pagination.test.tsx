import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { AdminLeaveWorkspace } from "./admin-leave-workspace";
import { AdminOvertimeWorkspace } from "./admin-overtime-workspace";

const list = vi.hoisted(() => vi.fn());
const decide = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/client", () => ({
  ApiError: class extends Error {},
  hrDepartmentApi: {
    list: async () => ({ data: [{ id: "ops", name: "Vận hành" }] }),
  },
  hrAdminLeaveApi: { list, decide },
  hrAdminOvertimeApi: { list, decide },
}));

it.each([
  ["leave", AdminLeaveWorkspace],
  ["overtime", AdminOvertimeWorkspace],
] as const)(
  "paginates %s with the current department and resets on filter changes",
  async (_, Workspace) => {
    list.mockReset().mockImplementation(async ({ page = 1, departmentId }) => ({
      data: [],
      meta: { page, pageSize: 100, total: departmentId ? 201 : 101 },
    }));
    render(
      <QueryClientProvider client={new QueryClient()}>
        <Workspace />
      </QueryClientProvider>,
    );
    const next = () => screen.getByRole("button", { name: "Trang sau" });
    await screen.findByText("Trang 1 / 2");
    fireEvent.click(next());
    await screen.findByText("Trang 2 / 2");
    expect(next().hasAttribute("disabled")).toBe(true);
    expect(document.activeElement?.getAttribute("aria-labelledby")).toMatch(
      /-list-title$/,
    );
    fireEvent.change(screen.getByRole("combobox", { name: "Phòng ban" }), {
      target: { value: "ops" },
    });
    await screen.findByText("Trang 1 / 3");
    fireEvent.click(next());
    await screen.findByText("Trang 2 / 3");
    expect(list).toHaveBeenLastCalledWith(
      expect.objectContaining({ departmentId: "ops", page: 2, pageSize: 100 }),
    );
    fireEvent.change(screen.getByRole("combobox", { name: "Trạng thái" }), {
      target: { value: "PENDING" },
    });
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        expect.objectContaining({
          departmentId: "ops",
          page: 1,
          status: "PENDING",
        }),
      ),
    );
    expect(decide).not.toHaveBeenCalled();
  },
);

it("lets the user return when the last filtered page becomes empty", async () => {
  list.mockReset().mockImplementation(async ({ page = 1 }) => ({
    data: [],
    meta: { page, pageSize: 100, total: page === 1 ? 201 : 100 },
  }));
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AdminLeaveWorkspace />
    </QueryClientProvider>,
  );
  fireEvent.click(await screen.findByRole("button", { name: "Trang sau" }));
  await screen.findByText("Trang này không còn dữ liệu");
  fireEvent.click(screen.getByRole("button", { name: "Trang trước" }));
  await waitFor(() =>
    expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1 })),
  );
});
