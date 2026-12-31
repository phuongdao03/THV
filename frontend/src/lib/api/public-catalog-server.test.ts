import { afterEach, describe, expect, it, vi } from "vitest";
import { loadPublicCatalogInitialData } from "./public-catalog-server";

vi.mock("server-only", () => ({}));
vi.mock("./server-base-url", () => ({
  resolveServerApiBaseUrl: () => "https://api.example.test",
}));
afterEach(() => vi.unstubAllGlobals());

describe("initial public catalog", () => {
  const page = {
    success: true,
    data: [],
    meta: { page: 1, pageSize: 12, total: 0 },
  };
  const featured = [{ slug: "synthetic" }];

  it("timestamps the snapshot before either public read starts", async () => {
    const clock = vi.spyOn(Date, "now").mockReturnValue(1000);
    try {
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => {
          clock.mockReturnValue(5000);
          return Response.json(page);
        }),
      );
      const data = await loadPublicCatalogInitialData({ page: 1 });
      expect(data.requestedAt).toBe(1000);
    } finally {
      clock.mockRestore();
    }
  });

  it.each(["network", "invalid JSON"])(
    "keeps the album after a featured failure (%s)",
    async (reason) => {
      const fetchMock = vi.fn().mockResolvedValueOnce(Response.json(page));
      if (reason === "network")
        fetchMock.mockRejectedValueOnce(new Error("timeout"));
      else fetchMock.mockResolvedValueOnce(new Response("invalid"));
      vi.stubGlobal("fetch", fetchMock);
      expect(await loadPublicCatalogInitialData({ page: 1 })).toEqual({
        requestedAt: expect.any(Number),
        works: page,
        featured: undefined,
      });
      expect(fetchMock).toHaveBeenLastCalledWith(
        expect.stringContaining("/works/featured?limit=3"),
        { cache: "no-store" },
      );
    },
  );
  it("keeps featured works if only the album fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockRejectedValueOnce(new Error("timeout"))
        .mockResolvedValueOnce(
          Response.json({ success: true, data: featured }),
        ),
    );
    expect(await loadPublicCatalogInitialData({ page: 1 })).toEqual({
      requestedAt: expect.any(Number),
      works: undefined,
      featured,
    });
  });
  it("skips featured reads on filtered pages", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json(page));
    vi.stubGlobal("fetch", fetchMock);
    expect(
      await loadPublicCatalogInitialData({ page: 1, query: "gốm" }),
    ).toEqual({
      requestedAt: expect.any(Number),
      works: page,
      featured: undefined,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("/works?"), {
      cache: "no-store",
    });
  });
});
