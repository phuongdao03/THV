import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";

import { PublicWorkCard } from "@/components/public/public-work-card";
import type { PublicCatalogWork } from "@/lib/api/types";

const work: PublicCatalogWork = {
  id: "work-1",
  slug: "tac-pham",
  title: "Tác phẩm",
  shortDescription: "Giới thiệu",
  authorDisplayName: "Tác giả",
  categoryName: "Nghệ thuật",
  categorySlug: "nghe-thuat",
  tags: [],
  publishedAt: "2026-10-01T00:00:00Z",
  isFeatured: false,
  thumbnailUrl: "/api/v1/public/works/work-1/media/cover-1?cover=true",
  thumbnailAltText: "Ảnh bìa tác phẩm",
};

it("renders responsive cover URLs for the public catalog", () => {
  render(<PublicWorkCard work={work} position={1} source="list" />);

  const image = screen.getByRole("img", { name: "Ảnh bìa tác phẩm" });
  expect(image.getAttribute("srcset")).toContain("coverWidth=640");
  expect(image.getAttribute("src")).toContain("coverWidth=1280");
});

it("shows cover loading feedback until the poster has loaded", async () => {
  Object.defineProperty(HTMLImageElement.prototype, "decode", {
    configurable: true,
    value: () => Promise.resolve(),
  });
  render(<PublicWorkCard work={work} position={1} source="list" />);
  expect(screen.getByText("Đang tải ảnh bìa…")).toBeDefined();
  fireEvent.load(screen.getByRole("img", { name: "Ảnh bìa tác phẩm" }));
  await waitFor(() =>
    expect(screen.queryByText("Đang tải ảnh bìa…")).toBeNull(),
  );
  Reflect.deleteProperty(HTMLImageElement.prototype, "decode");
});

it("marks historical records in the public catalog", () => {
  render(
    <PublicWorkCard
      work={{ ...work, isHistorical: true, historicalYear: 2018 }}
      position={1}
      source="list"
    />,
  );

  expect(
    screen
      .getByText("Hồ sơ lịch sử · 2018")
      .closest(".catalog-work-card__meta"),
  ).not.toBeNull();
  expect(screen.getByText("Nghệ thuật")).toBeDefined();
});

it("uses the same branded cover when a selected image disappears", () => {
  render(<PublicWorkCard work={work} position={1} source="list" />);
  fireEvent.error(screen.getByRole("img", { name: "Ảnh bìa tác phẩm" }));
  const fallback = screen.getByLabelText("Bìa mặc định: Tác phẩm");
  expect(fallback.textContent).toContain("Nghệ thuật");
  expect(fallback.textContent).toContain("Tinh Hoa Việt");
  expect(screen.getAllByText("Nghệ thuật")).toHaveLength(1);
});
