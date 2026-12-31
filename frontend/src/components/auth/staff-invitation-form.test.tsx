import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { StaffInvitationForm } from "@/components/auth/staff-invitation-form";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

const firebaseUser = { getIdToken: vi.fn(async () => "firebase-token") };
vi.mock("@/lib/firebase/client", () => ({
  firebaseConfigured: () => true,
  getFirebaseAuth: () => ({}),
}));
vi.mock("firebase/auth", () => ({
  GoogleAuthProvider: vi.fn(),
  signInWithPopup: vi.fn(async () => ({ user: firebaseUser })),
}));

describe("StaffInvitationForm", () => {
  it("activates staff after the invited Firebase email is verified", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: { status: "ACTIVE" },
          meta: { request_id: "request-2" },
        }),
        { status: 202, headers: { "Content-Type": "application/json" } },
      ),
    );
    render(<StaffInvitationForm token={"a".repeat(48)} />);

    await userEvent.click(
      screen.getByRole("button", {
        name: "Xác minh email và kích hoạt tài khoản",
      }),
    );

    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith(
        "/login?invitation=accepted&next=%2Faccount",
      ),
    );
    expect(screen.queryByText(/mã xác minh/i)).toBeNull();
  });

  it.each([false, true])(
    "offers safe recovery for invalid invitations (employee %s)",
    async (employee) => {
      replace.mockClear();
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        Response.json(
          {
            success: false,
            error: {
              code: "STAFF_INVITATION_INVALID",
              message: "private@example.invalid",
            },
          },
          { status: 400 },
        ),
      );
      render(
        <StaffInvitationForm employee={employee} token={"a".repeat(48)} />,
      );
      await userEvent.click(
        screen.getByRole("button", { name: /Xác minh email/ }),
      );
      const alert = await screen.findByRole("alert");
      expect(alert.textContent).not.toContain("private@example.invalid");
      expect(alert.textContent).toContain(
        employee ? "bộ phận nhân sự" : "người quản trị",
      );
      expect(replace).not.toHaveBeenCalled();
    },
  );
});
