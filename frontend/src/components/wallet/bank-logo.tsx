"use client";

import Image from "next/image";
import { useState } from "react";
import { bankLogoPath } from "@/lib/wallet/bank-logo-map";

const sizes = {
  sm: "h-9 w-12",
  md: "h-11 w-16",
  lg: "h-14 w-20",
};
const fallback = "/banks/fallback.svg";

export function BankLogo({
  bankBin,
  bankName,
  size = "md",
}: {
  bankBin?: string | null;
  // Omit the name when visible text already identifies the bank.
  bankName?: string;
  size?: keyof typeof sizes;
}) {
  const logo = bankLogoPath(bankBin);
  const [failedLogo, setFailedLogo] = useState<string>();
  const src = logo && logo !== failedLogo ? logo : fallback;

  return (
    <span
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-600 ${sizes[size]}`}
    >
      <Image
        alt={
          bankName
            ? src === fallback
              ? `Ngân hàng ${bankName}`
              : `Logo ${bankName}`
            : ""
        }
        className={
          src === fallback
            ? "size-5 object-contain"
            : "h-full w-full object-contain p-1.5"
        }
        height={56}
        onError={() => {
          if (logo) setFailedLogo(logo);
        }}
        src={src}
        unoptimized
        width={80}
      />
    </span>
  );
}
