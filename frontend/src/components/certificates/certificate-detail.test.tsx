import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CertificateDetail } from "@/components/certificates/certificate-detail";

const getMock = vi.hoisted(() => vi.fn());
const versionsMock = vi.hoisted(() => vi.fn());
const dossierVersionsMock = vi.hoisted(() => vi.fn());

vi.mock("@/lib/api/client", () => ({
  certificateApi: {
    get: getMock,
    versions: versionsMock,
    requestVersion: vi.fn(),
    downloadPdf: vi.fn(),
  },
  dossierApi: { versions: dossierVersionsMock },
}));

vi.mock("@/components/certificates/certificate-pdf-viewer", () => ({
  CertificatePdfViewer: ({
    certificateNumber,
  }: {
    certificateNumber: string;
  }) => <div aria-label="Bằng xác lập PDF">{certificateNumber}.pdf</div>,
}));

describe("CertificateDetail", () => {
  it("explains version history with user language", async () => {
    getMock.mockResolvedValue({
      certificate: {
        id: "certificate-1",
        dossierId: "dossier-1",
        certificateNumber: "THV-2026-0001",
        assetTitle: "Video chào mừng Tinh Hoa Việt",
        currentVersionNo: 2,
        status: "ACTIVE",
        pdfReady: true,
        network: "polygon",
        transactionHash: "0x1234",
        confirmations: 64,
      },
      metadataHash: "a".repeat(64),
      metadata: {
        asset: {
          title: "Video chào mừng Tinh Hoa Việt",
          summary: "Tác phẩm lan tỏa vẻ đẹp văn hóa Việt.",
          subject: "Trung tâm Đề cử Tinh Hoa Việt",
          category: "Tài sản trí tuệ số",
        },
      },
      qrPayload: "https://decu.tinhhoaviet.org.vn/verify/opaque-version-two",
    });
    versionsMock.mockResolvedValue([
      {
        id: "version-2",
        certificateId: "certificate-1",
        versionNo: 2,
        dossierVersionId: "dossier-version-2",
        predecessorVersionId: "version-1",
        status: "ACTIVE",
        changeReason: "Cập nhật thông tin chủ thể theo hồ sơ đã duyệt.",
        requestedAt: "2026-08-11T09:00:00Z",
        createdAt: "2026-08-11T09:00:00Z",
        qrPayload: "https://decu.tinhhoaviet.org.vn/verify/opaque-version-two",
      },
      {
        id: "version-1",
        certificateId: "certificate-1",
        versionNo: 1,
        dossierVersionId: "dossier-version-1",
        predecessorVersionId: null,
        status: "SUPERSEDED",
        changeReason: null,
        requestedAt: null,
        createdAt: "2026-08-01T09:00:00Z",
        qrPayload: "https://decu.tinhhoaviet.org.vn/verify/opaque-version-one",
      },
    ]);
    dossierVersionsMock.mockResolvedValue([
      { id: "dossier-version-2", versionNo: 2 },
      { id: "dossier-version-1", versionNo: 1 },
    ]);
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <CertificateDetail id="certificate-1" />
      </QueryClientProvider>,
    );

    expect(
      await screen.findByText("Video chào mừng Tinh Hoa Việt"),
    ).toBeDefined();
    expect(screen.getAllByText("Đang có hiệu lực").length).toBeGreaterThan(0);
    expect(screen.getByText("Đã được cập nhật")).toBeDefined();
    expect(screen.getByText("Chưa có thay đổi cần cập nhật")).toBeDefined();
    expect(screen.queryByText("ACTIVE")).toBeNull();
    expect(
      screen.getByRole("button", { name: /Tải bằng xác lập PDF/i }),
    ).toBeDefined();
    expect(screen.getByLabelText("Bằng xác lập PDF")).toBeDefined();
    expect(screen.getByText("THV-2026-0001.pdf")).toBeDefined();
    expect(screen.getByAltText("Mã QR kiểm tra bằng xác lập")).toBeDefined();
    expect(
      screen
        .getByRole("link", { name: "Mở trang tra cứu" })
        .getAttribute("href"),
    ).toBe("/verify/opaque-version-two");
    expect(
      screen
        .getByRole("link", { name: "Trang tra cứu phiên bản 2" })
        .getAttribute("href"),
    ).toBe("/verify/opaque-version-two");
    expect(screen.getByText("Khớp mã QR hiện tại")).toBeDefined();
    expect(
      screen
        .getByRole("link", { name: "Trang tra cứu phiên bản 1" })
        .getAttribute("href"),
    ).toBe("/verify/opaque-version-one");
    expect(screen.getByText("Liên kết riêng của phiên bản")).toBeDefined();
    expect(screen.queryByText(/blockchain|Polygon/i)).toBeNull();
    expect(screen.queryByTitle("Bằng xác lập THV-2026-0001")).toBeNull();
    expect(screen.queryByText(/Có thể cuộn và phóng to/)).toBeNull();
    expect(screen.queryByText("polygon")).toBeNull();
    expect(
      screen.queryByText(/SUPER_ADMIN|database|schema|endpoint/i),
    ).toBeNull();
  });
});
