import { fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { expect, it, vi } from "vitest";

import { IntentLink } from "./intent-link";

vi.mock("next/link", () => ({
  default: ({
    prefetch,
    ...props
  }: ComponentProps<"a"> & { prefetch: boolean | null }) => (
    <a
      {...props}
      data-prefetch={prefetch === null ? "auto" : String(prefetch)}
    />
  ),
}));

it.each(["focus", "mouseEnter"] as const)(
  "enables Next prefetch only for the link receiving %s",
  (event) => {
    render(
      <>
        <IntentLink href="/reviews">Review</IntentLink>
        <IntentLink href="/works">Library</IntentLink>
      </>,
    );
    const selected = screen.getByRole("link", { name: "Review" });
    const sibling = screen.getByRole("link", { name: "Library" });
    expect(selected.getAttribute("data-prefetch")).toBe("false");
    fireEvent[event](selected);
    expect(selected.getAttribute("data-prefetch")).toBe("auto");
    expect(sibling.getAttribute("data-prefetch")).toBe("false");
    expect(selected.getAttribute("href")).toBe("/reviews");
  },
);

it("does not prefetch a replacement destination until selected", () => {
  const { rerender } = render(<IntentLink href="/admin">Parent</IntentLink>);
  const link = screen.getByRole("link", { name: "Parent" });
  fireEvent.mouseEnter(link);
  expect(link.getAttribute("data-prefetch")).toBe("auto");
  rerender(<IntentLink href="/admin/reviews">Parent</IntentLink>);
  expect(link.getAttribute("href")).toBe("/admin/reviews");
  expect(link.getAttribute("data-prefetch")).toBe("false");
  fireEvent.focus(link);
  expect(link.getAttribute("data-prefetch")).toBe("auto");
});
