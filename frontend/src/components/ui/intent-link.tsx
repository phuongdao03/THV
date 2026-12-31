"use client";

import Link from "next/link";
import { type ComponentProps, useState } from "react";

// Warm only the destination selected by pointer or keyboard.
export function IntentLink(
  props: Omit<
    ComponentProps<typeof Link>,
    "prefetch" | "onFocus" | "onMouseEnter"
  >,
) {
  const [selectedHref, setSelectedHref] = useState<typeof props.href>();
  return (
    <Link
      {...props}
      prefetch={selectedHref === props.href ? null : false}
      onFocus={() => setSelectedHref(props.href)}
      onMouseEnter={() => setSelectedHref(props.href)}
    />
  );
}
