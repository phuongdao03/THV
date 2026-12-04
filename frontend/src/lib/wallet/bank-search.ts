import type { WalletBank } from "@/lib/api/types";

// Display/search aliases only. The available options always come from THV.
const popularBanks = new Map([
  ["970436", ["Vietcombank", "VCB", "Ngoại thương Việt Nam"]],
  ["970422", ["MB Bank", "MB", "Quân đội"]],
  ["970407", ["Techcombank", "TCB", "Kỹ thương Việt Nam"]],
  ["970418", ["BIDV", "Đầu tư và Phát triển Việt Nam"]],
  ["970415", ["VietinBank", "ICB", "Công thương Việt Nam"]],
  [
    "970405",
    ["Agribank", "VBA", "Nông nghiệp và Phát triển Nông thôn Việt Nam"],
  ],
  ["970416", ["ACB", "Á Châu"]],
  ["970423", ["TPBank", "TPB", "Tiên Phong"]],
  ["970432", ["VPBank", "VPB", "Việt Nam Thịnh Vượng"]],
  ["970403", ["Sacombank", "STB", "Sài Gòn Thương Tín"]],
]);

const bankAliases = new Map([
  ...popularBanks,
  ["970400", ["SaigonBank", "SGICB"]],
  ["970409", ["Bac A Bank", "BAB"]],
  ["970412", ["PVcomBank", "PVCB"]],
  ["970414", ["MBV"]],
  ["970419", ["NCB"]],
  ["970424", ["Shinhan Bank", "SHBVN"]],
  ["970425", ["ABBANK", "ABB"]],
  ["970426", ["MSB"]],
  ["970427", ["VietABank", "VAB"]],
  ["970428", ["Nam A Bank", "NAB"]],
  ["970429", ["SCB"]],
  ["970430", ["PGBank", "PGB"]],
  ["970431", ["Eximbank", "EIB"]],
  ["970433", ["VietBank"]],
  ["970437", ["HDBank", "HDB"]],
  ["970438", ["BaoVietBank", "BVB"]],
  ["970440", ["SeABank", "SEAB"]],
  ["970441", ["VIB"]],
  ["970442", ["Hong Leong", "HLBVN"]],
  ["970443", ["SHB"]],
  ["970444", ["CBBank", "Vietcombank Neo"]],
  ["970446", ["Co-opBank", "COOPBANK"]],
  ["970448", ["OCB"]],
  ["970449", ["LPBank", "LPB"]],
  ["970452", ["KienLongBank", "KLB"]],
  ["970454", ["BVBank", "VietCapitalBank", "VCCB"]],
  ["458761", ["HSBC"]],
  ["546034", ["CAKE"]],
  ["546035", ["UBank"]],
  ["668888", ["KBank", "Kasikornbank"]],
  ["963388", ["Timo"]],
  ["971133", ["PVcomBank Pay", "PVDB"]],
]);

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .trim()
    .replace(/\s+/g, " ");
}

export function bankShortName(bankBin: string) {
  return bankAliases.get(bankBin)?.[0];
}

export function searchBanks(banks: WalletBank[], query: string) {
  const term = normalize(query);
  if (!term) {
    const byBin = new Map(banks.map((bank) => [bank.bankBin, bank]));
    return {
      popular: Array.from(popularBanks.keys()).flatMap((bin) => {
        const bank = byBin.get(bin);
        return bank ? [bank] : [];
      }),
      results: banks.filter((bank) => !popularBanks.has(bank.bankBin)),
    };
  }
  return {
    popular: [],
    results: banks.filter((bank) =>
      [bank.bankBin, bank.bankName, ...(bankAliases.get(bank.bankBin) ?? [])]
        .map(normalize)
        .some(
          (label) =>
            label.includes(term) ||
            label.replaceAll(" ", "").includes(term.replaceAll(" ", "")),
        ),
    ),
  };
}

export function bankBinForName(banks: WalletBank[], bankName: string) {
  const name = normalize(bankName);
  const matches = banks.filter((bank) => normalize(bank.bankName) === name);
  return matches.length === 1 ? matches[0]?.bankBin : undefined;
}
