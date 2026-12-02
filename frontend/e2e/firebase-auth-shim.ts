type E2EUser = {
  email: string;
  emailVerified: boolean;
  getIdToken(forceRefresh?: boolean): Promise<string>;
};

type E2EAuth = {
  currentUser: E2EUser | null;
  authStateReady(): Promise<void>;
  _popupRedirectResolver: { _initialize(): Promise<void> };
};

const auth: E2EAuth = {
  currentUser: null,
  authStateReady: async () => undefined,
  _popupRedirectResolver: { _initialize: async () => undefined },
};

function user(email: string, token: string, emailVerified = true): E2EUser {
  return { email, emailVerified, getIdToken: async () => token };
}

function authError(code: string): Error & { code: string } {
  return Object.assign(new Error(code), { code });
}

export class GoogleAuthProvider {
  setCustomParameters(): void {}
}

export function getAuth(): E2EAuth {
  return auth;
}

export function connectAuthEmulator(): void {}

export async function createUserWithEmailAndPassword(
  target: E2EAuth,
  email: string,
): Promise<{ user: E2EUser }> {
  const created = user(email, "e2e-unverified-token", false);
  target.currentUser = created;
  return { user: created };
}

export async function sendEmailVerification(): Promise<void> {}

export async function sendPasswordResetEmail(
  _target: E2EAuth,
  email: string,
): Promise<void> {
  if (email === "failure@tinhhoaviet.org.vn")
    throw authError("auth/too-many-requests");
}

export async function confirmPasswordReset(
  _target: E2EAuth,
  code: string,
): Promise<void> {
  if (code !== "e2e-valid-reset-code-123456789012") {
    throw authError("auth/expired-action-code");
  }
}

export async function signInWithEmailAndPassword(
  target: E2EAuth,
  email: string,
  password: string,
): Promise<{ user: E2EUser }> {
  if (password !== "correct horse battery staple") {
    throw authError("auth/invalid-credential");
  }
  const signedIn = user(
    email,
    email === "superadmin@tinhhoaviet.org.vn"
      ? "e2e-super-admin-token"
      : email === "reviewer@tinhhoaviet.org.vn"
        ? "e2e-reviewer-token"
        : email === "owner@tinhhoaviet.org.vn"
          ? "e2e-admin-token"
          : "e2e-applicant-token",
  );
  target.currentUser = signedIn;
  return { user: signedIn };
}

export async function signInWithPopup(
  target: E2EAuth,
): Promise<{ user: E2EUser }> {
  const isInvitation = window.location.pathname.includes("staff-invitation");
  const signedIn = isInvitation
    ? user("reviewer@tinhhoaviet.org.vn", "e2e-staff-invitation-token")
    : googleSignInUser();
  target.currentUser = signedIn;
  return { user: signedIn };
}

export async function signInWithRedirect(): Promise<never> {
  const callback = new URL(window.location.href);
  callback.searchParams.set("__cns_e2e_firebase_redirect", "1");
  window.location.assign(callback);
  return new Promise<never>(() => undefined);
}

export async function getRedirectResult(
  target: E2EAuth,
): Promise<{ user: E2EUser } | null> {
  const callback = new URL(window.location.href);
  if (callback.searchParams.get("__cns_e2e_firebase_redirect") !== "1") {
    return null;
  }
  callback.searchParams.delete("__cns_e2e_firebase_redirect");
  window.history.replaceState(null, "", callback);
  const signedIn = googleSignInUser();
  target.currentUser = signedIn;
  return { user: signedIn };
}

export async function signOut(target: E2EAuth): Promise<void> {
  target.currentUser = null;
}

export type User = E2EUser;

function googleSignInUser(): E2EUser {
  return new URLSearchParams(window.location.search).get("e2e_onboarding") ===
    "1"
    ? user("new.member@gmail.com", "e2e-onboarding-token")
    : user("applicant@tinhhoaviet.org.vn", "e2e-applicant-token");
}
