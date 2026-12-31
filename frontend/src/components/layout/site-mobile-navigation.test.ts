import { expect, it } from "vitest";
import { publicNavPrefetch } from "./site-mobile-navigation";

it.each(["/works", "/verify/demo-token"])(
  "defers submission only for guests on %s",
  (path) => {
    expect(publicNavPrefetch(path, "/dossiers/new", true)).toBe(false);
    expect(publicNavPrefetch(path, "/dossiers/new", false)).toBeUndefined();
  },
);

it("keeps the library as the only home prefetch target", () => {
  expect(publicNavPrefetch("/", "/works")).toBeUndefined();
  expect(publicNavPrefetch("/", "/dossiers/new", false)).toBe(false);
});
