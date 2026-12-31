import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { CertificatePdfViewer } from "@/components/certificates/certificate-pdf-viewer";

const downloadPdf = vi.hoisted(() => vi.fn());
const getDocument = vi.hoisted(() => vi.fn());

vi.mock("@/lib/api/client", () => ({
  certificateApi: { downloadPdf },
}));

vi.mock("pdfjs-dist", () => ({
  GlobalWorkerOptions: { workerSrc: "" },
  getDocument,
}));

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("offers the original PDF when the canvas renderer cannot read an older file", async () => {
  downloadPdf.mockResolvedValue(
    new Blob(["%PDF-1.4"], { type: "application/pdf" }),
  );
  getDocument.mockImplementation(() => ({
    promise: Promise.reject(new Error("Unsupported PDF")),
    destroy: vi.fn(),
  }));

  render(
    <CertificatePdfViewer
      certificateId="legacy-certificate"
      certificateNumber="CNS-2026-OLD"
      onDownload={vi.fn()}
    />,
  );

  const link = await screen.findByRole("link", {
    name: "Mở bằng xác lập PDF",
  });
  expect(link.getAttribute("href")).toBe(
    "/api/v1/certificates/legacy-certificate/pdf?inline=1",
  );
  expect(
    (
      screen.getByRole("button", {
        name: "Mở PDF trong thẻ mới",
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(false);
});

it("offers a retry when the PDF could not be fetched", async () => {
  downloadPdf.mockRejectedValueOnce(new Error("Unavailable"));
  downloadPdf.mockResolvedValueOnce(
    new Blob(["%PDF-1.4"], { type: "application/pdf" }),
  );
  getDocument.mockImplementation(() => ({
    promise: Promise.reject(new Error("Unsupported PDF")),
    destroy: vi.fn(),
  }));

  render(
    <CertificatePdfViewer
      certificateId="legacy-certificate"
      certificateNumber="CNS-2026-OLD"
      onDownload={vi.fn()}
    />,
  );

  (await screen.findByRole("button", { name: "Tải lại PDF" })).click();
  await waitFor(() => expect(downloadPdf).toHaveBeenCalledTimes(2));
  expect(
    await screen.findByRole("link", { name: "Mở bằng xác lập PDF" }),
  ).toBeDefined();
});

const viewer = (id: string) => (
  <CertificatePdfViewer
    certificateId={id}
    certificateNumber="THV-SAMPLE"
    onDownload={vi.fn()}
  />
);

it("aborts an obsolete download on certificate change and close", async () => {
  downloadPdf.mockImplementation(() => new Promise(() => {}));
  const { rerender, unmount } = render(viewer("first"));
  const first = downloadPdf.mock.calls[0]?.[1] as AbortSignal;
  rerender(viewer("second"));
  const second = downloadPdf.mock.calls[1]?.[1] as AbortSignal;
  expect(first?.aborted).toBe(true);
  expect(second?.aborted).toBe(false);
  unmount();
  expect(second.aborted).toBe(true);
});

it("never starts the PDF worker when closed during byte conversion", async () => {
  const bytes = Promise.withResolvers<ArrayBuffer>();
  const arrayBuffer = vi.fn(() => bytes.promise);
  downloadPdf.mockResolvedValue({ arrayBuffer });
  getDocument.mockReturnValue({
    promise: new Promise(() => {}),
    destroy: vi.fn(),
  });
  const { unmount } = render(viewer("pending"));
  await waitFor(() => expect(arrayBuffer).toHaveBeenCalledOnce());
  unmount();
  await act(async () => {
    bytes.resolve(new ArrayBuffer(8));
    await bytes.promise;
  });
  expect(getDocument).not.toHaveBeenCalled();
});

it("destroys a pending document without fetching its first page after close", async () => {
  const documentReady = Promise.withResolvers<unknown>();
  const getPage = vi.fn();
  const destroy = vi.fn();
  downloadPdf.mockResolvedValue(new Blob(["%PDF-1.4"]));
  getDocument.mockReturnValue({ promise: documentReady.promise, destroy });
  const { unmount } = render(viewer("opening"));
  await waitFor(() => expect(getDocument).toHaveBeenCalledOnce());
  unmount();
  await act(async () => {
    documentReady.resolve({ getPage });
    await documentReady.promise;
  });
  expect(destroy).toHaveBeenCalledOnce();
  expect(getPage).not.toHaveBeenCalled();
});
