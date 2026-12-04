// BINs with a corresponding WebP in public/banks.
const localLogoBins = new Set([
  "970403",
  "970405",
  "970407",
  "970415",
  "970416",
  "970418",
  "970422",
  "970423",
  "970432",
  "970436",
]);

export function bankLogoPath(bankBin?: string | null) {
  return bankBin && localLogoBins.has(bankBin)
    ? `/banks/${bankBin}.webp`
    : undefined;
}
