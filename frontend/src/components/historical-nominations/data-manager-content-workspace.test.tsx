import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import DataManagerPublicContentPage from "@/app/(dashboard)/data-manager/content/page";
import DataManagerPage from "@/app/(dashboard)/data-manager/page";

vi.mock(
  "@/components/historical-nominations/historical-data-manager-workspace",
  () => ({
    HistoricalDataManagerWorkspace: () => (
      <section aria-label="Hồ sơ lịch sử">
        <h2>Tổng quan hồ sơ lịch sử</h2>
        Bổ sung hồ sơ đề cử, người gửi và tài liệu nguồn.
      </section>
    ),
  }),
);
vi.mock("@/components/admin/certificate-correction-list", () => ({
  CertificateCorrectionList: () => <div />,
}));
vi.mock("@/components/admin/certificate-content-correction", () => ({
  CertificateContentCorrection: () => <div />,
}));
vi.mock("@/components/admin/certificate-content-drafts", () => ({
  CertificateContentDrafts: () => <div />,
}));
vi.mock("@/components/certificates/certificate-archive-workspace", () => ({
  CertificateArchiveWorkspace: () => <div />,
}));
vi.mock("@/components/admin/public-work-editor", () => ({
  PublicWorkEditor: () => <div>Trình biên tập nội dung công bố</div>,
}));

it("opens directly on the historical record list without nested tabs", async () => {
  render(await DataManagerPage({ searchParams: Promise.resolve({}) }));

  expect(screen.queryByText("Trình biên tập nội dung công bố")).toBeNull();

  expect(screen.getByRole("region", { name: "Hồ sơ lịch sử" })).toBeTruthy();
  expect(screen.queryByRole("tab")).toBeNull();
});

it("keeps publication editing and certificate tools inside the publication area", () => {
  render(<DataManagerPublicContentPage />);

  expect(screen.queryByRole("region", { name: "Hồ sơ lịch sử" })).toBeNull();

  expect(screen.getByText("Trình biên tập nội dung công bố")).toBeTruthy();
  expect(screen.getByText("Quản lý bằng số và scan lưu trữ")).toBeTruthy();
  expect(screen.queryByRole("tab")).toBeNull();
});

it("opens the historical records route when returning from a source record", async () => {
  render(
    await DataManagerPage({
      searchParams: Promise.resolve({ area: "historical-records" }),
    }),
  );

  expect(screen.getByRole("region", { name: "Hồ sơ lịch sử" })).toBeTruthy();
});

it("redirects legacy publication links to the dedicated route", async () => {
  await expect(
    DataManagerPage({
      searchParams: Promise.resolve({ area: "public-content" }),
    }),
  ).rejects.toMatchObject({
    digest: expect.stringContaining(";/data-manager/content;"),
  });
});
