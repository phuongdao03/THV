const CERTIFICATE_NUMBER = /^(?:THV|CNS|TMI)-\d{4}-[A-Z0-9-]{4,64}$/i;
const VERIFICATION_PATH = /^\/verify\/[A-Za-z0-9_~-][A-Za-z0-9_~.-]*$/;

export function isCertificateNumber(value: string): boolean {
  return CERTIFICATE_NUMBER.test(value.trim());
}

export function certificateVerificationPath(
  qrPayload: string | null | undefined,
  certificateNumber: string,
): string {
  const fallback = `/verify/${encodeURIComponent(certificateNumber)}`;
  if (!qrPayload || /[\s\\\u0000-\u001f\u007f]/.test(qrPayload))
    return fallback;
  if (VERIFICATION_PATH.test(qrPayload)) return qrPayload;
  if (!/^https?:\/\//i.test(qrPayload)) return fallback;

  try {
    const url = new URL(qrPayload);
    if (
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      VERIFICATION_PATH.test(url.pathname)
    ) {
      return url.pathname;
    }
  } catch {
    // Older data may not contain a verification URL.
  }
  return fallback;
}
