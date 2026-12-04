import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BankLogo } from "./bank-logo";

describe("BankLogo", () => {
  it("loads the local asset chosen by BIN and falls back if it fails", () => {
    const { rerender } = render(
      <BankLogo bankBin="970436" bankName="Vietcombank" />,
    );
    const logo = screen.getByRole("img", { name: "Logo Vietcombank" });
    expect(new URL((logo as HTMLImageElement).src).pathname).toBe(
      "/banks/970436.webp",
    );
    fireEvent.error(logo);
    expect(
      new URL(
        (
          screen.getByRole("img", {
            name: "Ngân hàng Vietcombank",
          }) as HTMLImageElement
        ).src,
      ).pathname,
    ).toBe("/banks/fallback.svg");
    rerender(<BankLogo bankBin="unknown" bankName="Mẫu" />);
    expect(
      new URL(
        (
          screen.getByRole("img", { name: "Ngân hàng Mẫu" }) as HTMLImageElement
        ).src,
      ).pathname,
    ).toBe("/banks/fallback.svg");
  });
});
