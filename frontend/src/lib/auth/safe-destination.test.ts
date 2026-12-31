import { describe, expect, it } from "vitest";

import {
  emailDestination,
  safeLocalDestination,
} from "@/lib/auth/safe-destination";

describe("safeLocalDestination", () => {
  it("keeps a local path and query", () => {
    expect(
      safeLocalDestination("/community/new?category=heritage", "/workspace"),
    ).toBe("/community/new?category=heritage");
  });

  it("preserves encoded query delimiters without decoding them", () => {
    expect(
      safeLocalDestination(
        "/community/search?q=folk%26jazz&tag=sea%20salt",
        "/workspace",
      ),
    ).toBe("/community/search?q=folk%26jazz&tag=sea%20salt");
  });

  it.each([
    "https://outside.example/path",
    "//outside.example/path",
    "/%2f%2foutside.example/path",
    "/\\outside.example/path",
    "/bad%encoding",
    "/community#editor",
  ])("rejects unsafe destination %s", (value) => {
    expect(safeLocalDestination(value, "/workspace")).toBe("/workspace");
  });
});

describe("emailDestination", () => {
  it("keeps only destinations that fit the Firebase exchange after URL encoding", () => {
    const limit = "/" + "a".repeat(511);
    expect(emailDestination(limit)).toBe(limit);
    expect(emailDestination(limit + "b")).toBeUndefined();
    expect(emailDestination("/works?q=" + "ệ".repeat(56))).toBeUndefined();
  });
  it("preserves encoded filter values", () => {
    const path = "/community/search?q=folk%26jazz&page=2";
    expect(emailDestination(path)).toBe(path);
  });
  it.each([
    "//outside.invalid",
    "/%2fother.invalid",
    "/works?%74oken=fixture",
    "/works?OobCode=fixture",
    "/works?next=/login",
    "/works#fragment",
    "/works?code=fixture",
    "/" + "a".repeat(2048),
  ])("omits unsafe or oversized destinations %#", (value) => {
    expect(emailDestination(value)).toBeUndefined();
  });
});
