import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CompleteProfileForm } from "@/components/auth/complete-profile-form";
import type { AuthUser } from "@/lib/api/types";

const mocks = vi.hoisted(() => ({
  currentUser: vi.fn(),
  completeAccountSetup: vi.fn(),
  usernameAvailability: vi.fn(),
  logout: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => mocks }));
vi.mock("@/lib/api/client", () => ({
  authApi: {
    currentUser: mocks.currentUser,
    completeAccountSetup: mocks.completeAccountSetup,
    logout: mocks.logout,
  },
  communityMemberApi: {
    usernameAvailability: mocks.usernameAvailability,
  },
  ApiError: class ApiError extends Error {
    status = 500;
  },
}));

const newPublicUser: AuthUser = {
  id: "user-1",
  email: "minh.anh@gmail.com",
  roles: ["VIEWER"],
  accountType: "PUBLIC_USER",
  accountSetup: {
    required: true,
    usernameRequired: true,
    passwordRequired: true,
  },
};

function renderForm(user: AuthUser | null = newPublicUser) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <CompleteProfileForm initialUser={user} next="/workspace" />
    </QueryClientProvider>,
  );
}

describe("CompleteProfileForm", () => {
  beforeEach(() => {
    mocks.currentUser.mockReset();
    mocks.completeAccountSetup.mockReset();
    mocks.usernameAvailability.mockReset();
    mocks.logout.mockReset();
    mocks.replace.mockReset();
    mocks.refresh.mockReset();
    mocks.usernameAvailability.mockResolvedValue({ available: true });
  });

  afterEach(() => vi.clearAllMocks());

  it("shows Google email as read-only and asks for the missing credentials", () => {
    renderForm();

    expect(screen.getByText("minh.anh@gmail.com")).toBeTruthy();
    expect(screen.getByLabelText("Username")).toBeTruthy();
    expect(screen.getByLabelText("Tạo mật khẩu")).toBeTruthy();
    expect(screen.getByLabelText("Nhập lại mật khẩu")).toBeTruthy();
    expect(screen.queryByLabelText("Email")).toBeNull();
    expect(
      screen.getByText(/không thay đổi mật khẩu Gmail của bạn/),
    ).toBeTruthy();
  });

  it.each([true, false])(
    "saves once and waits for navigation (initial user: %s)",
    async (initial) => {
      const user = userEvent.setup();
      mocks.completeAccountSetup.mockResolvedValue({
        ...newPublicUser,
        accountSetup: {
          required: false,
          usernameRequired: false,
          passwordRequired: false,
        },
      });
      mocks.currentUser.mockResolvedValue(newPublicUser);
      renderForm(initial ? newPublicUser : null);

      await user.type(await screen.findByLabelText("Username"), "Minh_Anh");
      await user.type(
        screen.getByLabelText("Tạo mật khẩu"),
        "Strong app password 2026",
      );
      await user.type(
        screen.getByLabelText("Nhập lại mật khẩu"),
        "Strong app password 2026",
      );
      await waitFor(() =>
        expect(mocks.usernameAvailability).toHaveBeenCalledWith(
          "minh_anh",
          expect.any(AbortSignal),
        ),
      );
      fireEvent.click(
        screen.getByRole("button", { name: "Hoàn tất và tiếp tục" }),
      );

      await waitFor(() =>
        expect(mocks.completeAccountSetup).toHaveBeenCalledWith({
          username: "minh_anh",
          password: "Strong app password 2026",
        }),
      );
      await waitFor(() =>
        expect(mocks.replace).toHaveBeenCalledWith("/workspace"),
      );
      expect(mocks.replace).toHaveBeenCalledOnce();
      expect(mocks.refresh).toHaveBeenCalledOnce();
      expect(
        await screen.findByText("Đã lưu hồ sơ. Đang chuyển trang…"),
      ).toBeTruthy();
      expect(screen.queryByLabelText("Username")).toBeNull();
    },
  );

  it("keeps a failed save editable and navigates only after retry", async () => {
    const user = userEvent.setup();
    const profile = {
      ...newPublicUser,
      accountSetup: {
        required: true,
        usernameRequired: false,
        passwordRequired: true,
      },
    };
    mocks.completeAccountSetup
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({
        ...profile,
        accountSetup: {
          ...profile.accountSetup,
          required: false,
          passwordRequired: false,
        },
      });
    renderForm(profile);
    for (const label of ["Tạo mật khẩu", "Nhập lại mật khẩu"]) {
      await user.type(screen.getByLabelText(label), "Strong app password 2026");
    }
    const submit = screen.getByRole("button", { name: "Hoàn tất và tiếp tục" });
    await user.click(submit);
    expect(await screen.findByText(/Chưa thể lưu thông tin/)).toBeTruthy();
    expect(mocks.replace).not.toHaveBeenCalled();
    expect(mocks.refresh).not.toHaveBeenCalled();
    await user.click(submit);
    expect(await screen.findByText(/Đã lưu hồ sơ/)).toBeTruthy();
    expect(mocks.completeAccountSetup).toHaveBeenCalledTimes(2);
    expect(mocks.replace).toHaveBeenCalledOnce();
    expect(mocks.refresh).toHaveBeenCalledOnce();
  });

  it("renders only fields still required by the account", () => {
    renderForm({
      ...newPublicUser,
      accountSetup: {
        required: true,
        usernameRequired: false,
        passwordRequired: true,
      },
    });

    expect(screen.queryByLabelText("Username")).toBeNull();
    expect(screen.getByLabelText("Tạo mật khẩu")).toBeTruthy();
  });
});
