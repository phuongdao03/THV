import { describe, expect, it } from "vitest";

import { bankBinForName, searchBanks } from "./bank-search";
import {
  withdrawalAmountSuggestions,
  withdrawalPreview,
} from "./withdrawal-preview";

describe("bank search", () => {
  const mb = { bankBin: "970422", bankName: "Ngân hàng TMCP Quân đội" };
  const other = { bankBin: "999999", bankName: "Ngân hàng mẫu" };
  const banks = [other, mb];

  it.each(["quân đội", "QUAN DOI", "MBBank", "mb", "970422"])(
    "finds the supported bank for %s",
    (term) => {
      expect(searchBanks(banks, term).results).toEqual([mb]);
    },
  );

  it("groups only supported banks and avoids choosing a BIN for ambiguous history", () => {
    expect(searchBanks(banks, "")).toEqual({ popular: [mb], results: [other] });
    expect(searchBanks(banks, "Vietcombank").results).toEqual([]);
    expect(bankBinForName(banks, "Ngan hang TMCP Quan doi")).toBe(mb.bankBin);
    expect(
      bankBinForName([...banks, { ...mb, bankBin: "888888" }], mb.bankName),
    ).toBeUndefined();
  });
});

describe("withdrawal presentation", () => {
  it("uses zero, fixed and rounded-down BPS fees", () => {
    expect(
      withdrawalPreview(100_000, { feeMode: "NONE", feeValue: 50 }),
    ).toEqual({ fee: 0, net: 100_000 });
    expect(
      withdrawalPreview(100_000, { feeMode: "FIXED", feeValue: 5_000 }),
    ).toEqual({ fee: 5_000, net: 95_000 });
    expect(
      withdrawalPreview(100_001, { feeMode: "BPS", feeValue: 175 }),
    ).toEqual({ fee: 1_750, net: 98_251 });
  });

  it("suggests only amounts inside the configured limits and available balance", () => {
    expect(
      withdrawalAmountSuggestions(50_000, 5_000_000, 350_000, 150_000),
    ).toEqual([50_000, 100_000, 150_000]);
    expect(
      withdrawalAmountSuggestions(50_000, 500_000, 49_999, 150_000),
    ).toEqual([]);
  });
});
