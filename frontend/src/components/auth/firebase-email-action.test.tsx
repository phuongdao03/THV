import { render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { FirebaseEmailAction } from "@/components/auth/firebase-email-action";

const mocks = vi.hoisted(() => ({
  applyActionCode: vi.fn(),
  auth: { languageCode: "en" },
}));

vi.mock("firebase/auth", () => ({ applyActionCode: mocks.applyActionCode }));
vi.mock("@/lib/firebase/client", () => ({
  firebaseConfigured: () => true,
  getFirebaseAuth: () => mocks.auth,
}));

describe("FirebaseEmailAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.languageCode = "en";
  });

  it("verifies the Firebase code once and confirms success in Vietnamese", async () => {
    mocks.applyActionCode.mockResolvedValue(undefined);
    render(
      <StrictMode>
        <FirebaseEmailAction
          mode="verifyEmail"
          oobCode="valid-code"
          next="/community/mine?status=DRAFT&page=2"
        />
      </StrictMode>,
    );

    expect(
      await screen.findByText(
        "Email đã được xác minh thành công. Bạn có thể đăng nhập ngay.",
      ),
    ).toBeDefined();
    expect(mocks.applyActionCode).toHaveBeenCalledOnce();
    expect(mocks.applyActionCode).toHaveBeenCalledWith(
      mocks.auth,
      "valid-code",
    );
    expect(
      screen
        .getByRole("link", { name: "Đến trang đăng nhập" })
        .getAttribute("href"),
    ).toBe("/login?next=%2Fcommunity%2Fmine%3Fstatus%3DDRAFT%26page%3D2");
    expect(mocks.auth.languageCode).toBe("vi");
  });

  it("keeps expired codes out of the login link and reports the error once", async () => {
    mocks.applyActionCode.mockRejectedValueOnce(
      new Error("auth/expired-action-code"),
    );
    render(
      <StrictMode>
        <FirebaseEmailAction mode="verifyEmail" oobCode="expired-fixture" />
      </StrictMode>,
    );
    expect((await screen.findByRole("alert")).textContent).toContain(
      "đã hết hạn",
    );
    expect(
      screen
        .getByRole("link", { name: "Đến trang đăng nhập" })
        .getAttribute("href"),
    ).toBe("/login");
    expect(mocks.applyActionCode).toHaveBeenCalledOnce();
  });

  it("does not apply an unknown or missing action code", () => {
    render(<FirebaseEmailAction mode="unknown" oobCode="" />);
    expect(screen.getByRole("alert").textContent).toContain(
      "không hợp lệ hoặc đã hết hạn",
    );
    expect(mocks.applyActionCode).not.toHaveBeenCalled();
  });
});
