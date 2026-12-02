import { describe, expect, it } from "vitest";

import {
  certificateVerificationPath,
  isCertificateNumber,
} from "@/lib/verification/certificate-route";

describe("isCertificateNumber", () => {
  it("routes public certificate numbers through number verification", () => {
    expect(isCertificateNumber("CNS-2026-7EAEC2D2C99A")).toBe(true);
    expect(isCertificateNumber("THV-2026-000001")).toBe(true);
    expect(isCertificateNumber("TMI-2026-7EAEC2D2C99A")).toBe(true);
  });

  it("keeps opaque QR tokens on token verification", () => {
    expect(isCertificateNumber("fV4yY5SjdTqLkPMsx8u2Qh8Y4Jk")).toBe(false);
  });
});

describe("certificateVerificationPath", () => {
  it.each([
    "/verify/opaque-version-2",
    "https://decu.tinhhoaviet.org.vn/verify/opaque-version-2",
  ])("uses the QR identifier on the app origin for %s", (payload) => {
    expect(certificateVerificationPath(payload, "THV-2026-000001")).toBe(
      "/verify/opaque-version-2",
    );
  });

  it.each([
    null,
    "javascript:alert(1)",
    "//example.test/verify/opaque",
    "/verify/..",
    "/verify/a%2Fb",
    "/verify/opaque?next=/account",
    "https://example.test/account",
  ])("falls back to the certificate number for %s", (payload) => {
    expect(certificateVerificationPath(payload, "THV-2026-000001")).toBe(
      "/verify/THV-2026-000001",
    );
  });
});
