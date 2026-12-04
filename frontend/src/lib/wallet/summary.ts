export const formatVnd = (value: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
export const walletKey = (userId?: string) => ["wallet", userId] as const;

export function formatAmountDigits(digits: string) {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function caretAfterDigitCount(value: string, digitCount: number) {
  if (digitCount <= 0) return 0;
  let seen = 0;
  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];
    if (character && /\d/.test(character)) seen += 1;
    if (seen === digitCount) {
      return value[index + 1] === "." ? index + 2 : index + 1;
    }
  }
  return value.length;
}
