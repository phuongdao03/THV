import { describe, expect, it } from "vitest";

import { accountSetupPath } from "@/lib/auth/account-setup";

describe("accountSetupPath", () => {
  it("keeps a safe local destination through onboarding", () => {
    expect(accountSetupPath("/dossiers/new?campaign=autumn")).toBe(
      "/complete-profile?next=%2Fdossiers%2Fnew%3Fcampaign%3Dautumn",
    );
  });

  it("falls back to the workspace for unsafe or recursive destinations", () => {
    expect(accountSetupPath("https://outside.example")).toBe(
      "/complete-profile?next=%2Fworkspace",
    );
    expect(accountSetupPath("/complete-profile?next=%2Fwallet")).toBe(
      "/complete-profile?next=%2Fworkspace",
    );
  });
});
