import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { DigitalCertificate } from "@/components/public/digital-certificate";
import type { Verification } from "@/lib/api/types";

const data: Verification = {
  status: "VALID",
  checkedAt: "2026-10-06T00:00:00Z",
  certificateNumber: "THV-2026-TEST",
  assetTitle: "Đồng diễn múa Saravan",
  assetSummary: "Mô tả trên bằng",
  categoryName: "Tài sản trí tuệ số",
  issuedAt: "2026-10-06T00:00:00Z",
  expiresAt: null,
  version: 1,
  network: "polygon",
  contractAddress: null,
  transactionHash: null,
  confirmations: 0,
  confirmedAt: null,
  explorerUrl: null,
  recognizedSubject: "Chưa công bố",
  publicAuthorDisplayName: "Trường Đại học Trà Vinh (TVU)",
};

it("loads one responsive drum on verification and defers historical illustrations", () => {
  const { container, rerender } = render(<DigitalCertificate data={data} />);
  const drums = container.querySelectorAll('img[src*="trong-dong"]');
  expect(drums).toHaveLength(1);
  expect(drums.item(0).getAttribute("alt")).toBe("");
  expect(drums.item(0).getAttribute("sizes")).toBe(
    "(min-width: 40rem) 512px, 320px",
  );
  expect(drums.item(0).getAttribute("loading")).toBe("eager");

  rerender(<DigitalCertificate data={data} historicalFacts={{}} />);
  expect(
    container.querySelector('img[src*="trong-dong"]')?.getAttribute("loading"),
  ).toBe("lazy");
});

it("shows only the subject frozen in certificate metadata", () => {
  const { rerender } = render(<DigitalCertificate data={data} />);

  expect(screen.getByText("Chưa công bố")).toBeTruthy();
  expect(screen.getByText("Mô tả trên bằng")).toBeTruthy();
  expect(screen.queryByText("Trường Đại học Trà Vinh (TVU)")).toBeNull();
  rerender(<DigitalCertificate data={{ ...data, isCurrentVersion: false }} />);
  expect(screen.getByText("Phiên bản cũ · đã có bản cập nhật")).toBeTruthy();
});

afterEach(() => vi.unstubAllGlobals());

it("prioritizes revocation over the older-version label and shares status", async () => {
  const share = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { share });
  render(
    <DigitalCertificate
      data={{ ...data, status: "REVOKED", isCurrentVersion: false }}
    />,
  );

  expect(screen.getByText("Đã thu hồi", { exact: true })).toBeDefined();
  expect(screen.queryByText("Phiên bản cũ · đã có bản cập nhật")).toBeNull();
  fireEvent.click(
    screen.getByRole("button", { name: "Chia sẻ trạng thái thu hồi" }),
  );
  await waitFor(() =>
    expect(share).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Bằng xác lập THV-2026-TEST · Đã thu hồi",
        url: `${window.location.origin}/verify/THV-2026-TEST`,
      }),
    ),
  );
});

it("explains that sharing an older version opens the current lookup", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  render(<DigitalCertificate data={{ ...data, isCurrentVersion: false }} />);

  expect(
    screen.getByText(/Liên kết chia sẻ mở kết quả tra cứu hiện hành/),
  ).toBeDefined();
  fireEvent.click(
    screen.getByRole("button", { name: "Chia sẻ tra cứu hiện hành" }),
  );
  await waitFor(() =>
    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}/verify/THV-2026-TEST`,
    ),
  );
});

it("acknowledges clipboard success with the canonical verification URL", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  render(<DigitalCertificate data={data} />);
  fireEvent.click(screen.getByRole("button", { name: "Chia sẻ" }));
  expect(
    await screen.findByText("Đã sao chép liên kết tra cứu."),
  ).toBeDefined();
  expect(writeText).toHaveBeenCalledWith(
    `${window.location.origin}/verify/THV-2026-TEST`,
  );
});

it("offers a selectable link when clipboard permission is denied", async () => {
  vi.stubGlobal("navigator", {
    clipboard: {
      writeText: vi
        .fn()
        .mockRejectedValue(new DOMException("denied", "NotAllowedError")),
    },
  });
  render(<DigitalCertificate data={data} />);
  fireEvent.click(screen.getByRole("button", { name: "Chia sẻ" }));
  expect(
    await screen.findByLabelText("Liên kết tra cứu để sao chép"),
  ).toHaveProperty("value", `${window.location.origin}/verify/THV-2026-TEST`);
});

it("treats cancellation as a normal action and allows another share", async () => {
  const share = vi
    .fn()
    .mockRejectedValueOnce(new DOMException("cancelled", "AbortError"))
    .mockResolvedValueOnce(undefined);
  vi.stubGlobal("navigator", { share });
  render(<DigitalCertificate data={data} />);
  fireEvent.click(screen.getByRole("button", { name: "Chia sẻ" }));
  await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Chia sẻ" })).toHaveProperty(
      "disabled",
      false,
    ),
  );
  expect(screen.queryByRole("alert")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Chia sẻ" }));
  expect(
    await screen.findByText("Đã mở chia sẻ liên kết tra cứu."),
  ).toBeDefined();
});
