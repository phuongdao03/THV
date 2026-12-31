import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LoginForm } from "@/components/auth/login-form";
import { ApiError, authApi, communityMemberApi } from "@/lib/api/client";
import { saveSignupIdentity } from "@/lib/auth/username";

const replace = vi.fn();
const refresh = vi.fn();
const { signInWithEmailAndPassword, signOut } = vi.hoisted(() => ({
  signInWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock("@/lib/firebase/client", () => ({
  firebaseConfigured: () => true,
  getFirebaseAuth: () => ({ name: "firebase-auth" }),
  prepareGooglePopup: async () => undefined,
  usesSameOriginFirebaseAuth: () => false,
}));
vi.mock("firebase/auth", () => ({
  getRedirectResult: vi.fn(async () => null),
  GoogleAuthProvider: class {
    setCustomParameters = vi.fn();
  },
  signInWithEmailAndPassword,
  signInWithPopup: vi.fn(),
  signInWithRedirect: vi.fn(),
  signOut,
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, refresh }),
}));

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={new QueryClient()}>
      {children}
    </QueryClientProvider>
  );
}

describe("LoginForm", () => {
  it("places Google sign-in below the email sign-in button", async () => {
    render(<LoginForm />, { wrapper: Wrapper });

    const emailButton = screen.getByRole("button", { name: "Đăng nhập" });
    const googleButton = await screen.findByRole("button", {
      name: "Tiếp tục với Google",
    });
    expect(
      emailButton.compareDocumentPosition(googleButton) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    replace.mockReset();
    refresh.mockReset();
    signInWithEmailAndPassword.mockReset();
    signOut.mockReset();
  });

  it("shows accessible field errors before making a request", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    render(<LoginForm />, { wrapper: Wrapper });

    await userEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect(
      await screen.findByText("Vui lòng nhập email hoặc tên đăng nhập."),
    ).toBeDefined();
    expect(screen.getByText("Vui lòng nhập mật khẩu.")).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps account routing and staff provisioning details out of the form", async () => {
    render(<LoginForm />, { wrapper: Wrapper });

    expect(
      screen.getByText(
        "Đăng nhập để theo dõi hồ sơ, phản hồi yêu cầu bổ sung và xem bằng xác lập.",
      ),
    ).toBeDefined();
    expect(screen.queryByText(/một tài khoản cho mọi hành trình/i)).toBeNull();
    expect(screen.queryByText(/nhân sự chỉ được tạo qua lời mời/i)).toBeNull();
    expect(
      await screen.findByRole("button", { name: "Tiếp tục với Google" }),
    ).toBeDefined();
  });

  it("signs in with Firebase email and exchanges its ID token", async () => {
    signInWithEmailAndPassword.mockResolvedValue({
      user: {
        emailVerified: true,
        getIdToken: vi.fn(async () => "firebase-email-token"),
      },
    });
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: {
            user: {
              id: "c57912cc-714c-4ab5-9fd9-1c5b38cd902b",
              email: "owner@cnsgroup.vn",
              roles: ["USER"],
            },
          },
          meta: { request_id: "request-1" },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    render(<LoginForm next="/dashboard" />, { wrapper: Wrapper });

    await userEvent.type(
      screen.getByRole("textbox", { name: /^Email/ }),
      "owner@cnsgroup.vn",
    );
    await userEvent.type(
      screen.getByLabelText("Mật khẩu"),
      "correct horse battery staple",
    );
    await userEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/dashboard"));
    expect(replace).toHaveBeenCalledOnce();
    expect(screen.getByRole("status").textContent).toContain(
      "Đang mở không gian làm việc",
    );
    expect(refresh).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("/api/v1/auth/firebase/exchange");
    expect(init?.credentials).toBe("include");
    expect(JSON.parse(String(init?.body))).toEqual({
      idToken: "firebase-email-token",
      accountType: "PUBLIC_USER",
      next: "/dashboard",
    });
    expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
      expect.objectContaining({ name: "firebase-auth", languageCode: "vi" }),
      "owner@cnsgroup.vn",
      "correct horse battery staple",
    );
  });

  it("defaults a direct login to the personal workspace", async () => {
    signInWithEmailAndPassword.mockResolvedValue({
      user: {
        emailVerified: true,
        getIdToken: vi.fn(async () => "firebase-email-token"),
      },
    });
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: {
            user: {
              id: "admin-user",
              email: "admin@example.com",
              roles: ["SUPER_ADMIN"],
            },
          },
          meta: { request_id: "request-direct-login" },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    render(<LoginForm />, { wrapper: Wrapper });

    await userEvent.type(
      screen.getByRole("textbox", { name: /^Email/ }),
      "admin@example.com",
    );
    await userEvent.type(
      screen.getByLabelText("Mật khẩu"),
      "correct horse battery staple",
    );
    await userEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/workspace"));
  });

  it("claims the signup username only after the verified Firebase exchange", async () => {
    saveSignupIdentity("firebase-new", {
      username: "minh_anh",
      displayName: "Minh Anh",
    });
    signInWithEmailAndPassword.mockResolvedValue({
      user: {
        uid: "firebase-new",
        emailVerified: true,
        getIdToken: async () => "verified-token",
      },
    });
    const exchange = vi
      .spyOn(authApi, "exchangeFirebaseToken")
      .mockResolvedValue({
        user: {
          id: "new-user",
          email: "mine@example.com",
          roles: ["USER"],
          accountType: null,
        },
      });
    const claim = vi
      .spyOn(communityMemberApi, "updateProfile")
      .mockImplementation(async () => {
        expect(exchange).toHaveBeenCalledOnce();
        throw new ApiError("Unavailable", "COMMUNITY_CONFLICT", 409);
      });
    render(<LoginForm />, { wrapper: Wrapper });
    await userEvent.type(
      screen.getByRole("textbox", { name: /^Email/ }),
      "mine@example.com",
    );
    await userEvent.type(screen.getByLabelText("Mật khẩu"), "correct password");
    await userEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));
    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith("/account#username-title"),
    );
    expect(claim).toHaveBeenCalledWith({
      username: "minh_anh",
      displayName: "Minh Anh",
      usernameClaimOnly: true,
    });
  });

  it("routes a data manager to the dedicated workspace after direct login", async () => {
    vi.spyOn(authApi, "loginWithUsername").mockResolvedValue({
      user: {
        id: "data-manager-user",
        email: "archive@cnsgroup.vn",
        roles: ["DATA_MANAGER"],
        accountType: null,
      },
    });
    render(<LoginForm />, { wrapper: Wrapper });

    await userEvent.type(
      screen.getByRole("textbox", { name: /^Email/ }),
      "archive",
    );
    await userEvent.type(screen.getByLabelText("Mật khẩu"), "valid password");
    await userEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/data-manager"));
  });

  it("requires account setup after a verified Gmail sign-in", async () => {
    signInWithEmailAndPassword.mockResolvedValue({
      user: {
        uid: "new-google-user",
        emailVerified: true,
        getIdToken: async () => "verified-google-token",
      },
    });
    vi.spyOn(authApi, "exchangeFirebaseToken").mockResolvedValue({
      user: {
        id: "new-user",
        email: "new.member@gmail.com",
        roles: ["USER"],
        accountType: "PUBLIC_USER",
        accountSetup: {
          required: true,
          usernameRequired: true,
          passwordRequired: true,
        },
      },
    });
    render(<LoginForm next="/dossiers/new?campaign=autumn" />, {
      wrapper: Wrapper,
    });

    await userEvent.type(
      screen.getByRole("textbox", { name: /^Email/ }),
      "new.member@gmail.com",
    );
    await userEvent.type(
      screen.getByLabelText("M\u1eadt kh\u1ea9u"),
      "valid password",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "\u0110\u0103ng nh\u1eadp" }),
    );

    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith(
        "/complete-profile?next=%2Fdossiers%2Fnew%3Fcampaign%3Dautumn",
      ),
    );
  });

  it("sends a verification email instead of exchanging an unverified Firebase identity", async () => {
    const firebaseUser = {
      emailVerified: false,
      getIdToken: vi.fn(async () => "unverified-firebase-token"),
    };
    signInWithEmailAndPassword.mockResolvedValue({ user: firebaseUser });
    const sendEmail = vi
      .spyOn(authApi, "sendFirebaseVerificationEmail")
      .mockResolvedValue({ message: "sent" });
    signOut.mockResolvedValue(undefined);
    const fetchMock = vi.spyOn(globalThis, "fetch");
    render(<LoginForm next="/community/mine?status=DRAFT&page=2" />, {
      wrapper: Wrapper,
    });

    await userEvent.type(
      screen.getByRole("textbox", { name: /^Email/ }),
      "blockchainadmin@gmail.com",
    );
    await userEvent.type(screen.getByLabelText("Mật khẩu"), "valid password");
    await userEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Email chưa được xác minh",
    );
    expect(sendEmail).toHaveBeenCalledWith(
      "unverified-firebase-token",
      "/community/mine?status=DRAFT&page=2",
    );
    expect(signOut).toHaveBeenCalledWith(
      expect.objectContaining({ name: "firebase-auth", languageCode: "vi" }),
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("turns backend credential details into an actionable user message", async () => {
    const legacyLogin = vi
      .spyOn(authApi, "loginWithEmail")
      .mockRejectedValue(
        new ApiError("Invalid credentials", "INVALID_CREDENTIALS", 401),
      );
    signInWithEmailAndPassword.mockRejectedValue({
      code: "auth/invalid-credential",
    });
    render(<LoginForm />, { wrapper: Wrapper });

    await userEvent.type(
      screen.getByRole("textbox", { name: /^Email/ }),
      "owner@cnsgroup.vn",
    );
    await userEvent.type(screen.getByLabelText("Mật khẩu"), "wrong password");
    await userEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect(
      await screen.findByText("Email/tên đăng nhập hoặc mật khẩu chưa đúng."),
    ).toBeDefined();
    expect(legacyLogin).toHaveBeenCalledWith(
      "owner@cnsgroup.vn",
      "wrong password",
    );
  });

  it("explains when Firebase email sign-in is disabled", async () => {
    signInWithEmailAndPassword.mockRejectedValue({
      code: "auth/operation-not-allowed",
    });
    render(<LoginForm />, { wrapper: Wrapper });

    await userEvent.type(
      screen.getByRole("textbox", { name: /^Email/ }),
      "owner@cnsgroup.vn",
    );
    await userEvent.type(screen.getByLabelText("Mật khẩu"), "valid password");
    await userEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Đăng nhập bằng email hiện chưa khả dụng",
    );
  });

  it("explains when a Firebase account is not linked to the platform account", async () => {
    signInWithEmailAndPassword.mockResolvedValue({
      user: {
        emailVerified: true,
        getIdToken: vi.fn(async () => "firebase-admin-token"),
      },
    });
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          error: {
            code: "OAUTH_ACCOUNT_LINK_REQUIRED",
            message: "Existing account must be linked explicitly.",
          },
          meta: { request_id: "request-admin-link" },
        }),
        { status: 409, headers: { "Content-Type": "application/json" } },
      ),
    );
    render(<LoginForm />, { wrapper: Wrapper });

    await userEvent.type(
      screen.getByRole("textbox", { name: /^Email/ }),
      "admin@example.vn",
    );
    await userEvent.type(screen.getByLabelText("Mật khẩu"), "valid password");
    await userEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect(
      await screen.findByText(
        "Tài khoản này chưa thể dùng để đăng nhập. Vui lòng liên hệ bộ phận hỗ trợ.",
      ),
    ).toBeDefined();
  });

  it("distinguishes a rejected Firebase identity from an inactive account", async () => {
    signInWithEmailAndPassword.mockResolvedValue({
      user: {
        emailVerified: true,
        getIdToken: vi.fn(async () => "firebase-invalid-token"),
      },
    });
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          error: {
            code: "OAUTH_IDENTITY_INVALID",
            message: "Firebase identity validation failed.",
          },
          meta: { request_id: "request-firebase-invalid" },
        }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      ),
    );
    render(<LoginForm />, { wrapper: Wrapper });

    await userEvent.type(
      screen.getByRole("textbox", { name: /^Email/ }),
      "admin@example.vn",
    );
    await userEvent.type(screen.getByLabelText("Mật khẩu"), "valid password");
    await userEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Không xác minh được tài khoản",
    );
    expect(screen.getByRole("alert").textContent).not.toContain("Firebase");
  });
});
