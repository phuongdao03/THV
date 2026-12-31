import Link from "next/link";
import type { useDossierPreparation } from "./use-dossier-preparation";

export function PreparationRecoveryNotice({
  recovery,
}: {
  recovery: ReturnType<typeof useDossierPreparation>;
}) {
  if (recovery.conflict)
    return (
      <section
        className="rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4"
        role="alert"
      >
        <h2 className="font-bold">Có thay đổi từ thiết bị hoặc tab khác</h2>
        <p className="mt-2 text-sm">
          Nội dung bạn đang nhập vẫn được giữ. Chọn bản muốn tiếp tục trước khi
          lưu hoặc tạo nháp.
        </p>
        <p className="mt-2 break-words text-sm">
          {recovery.conflict.payload
            ? `Bản trên tài khoản: ${recovery.conflict.payload.values.title || "Chưa có tên hồ sơ"}`
            : "Tài khoản không còn dữ liệu chuẩn bị này; nếu đã tạo nháp, hãy kiểm tra Hồ sơ của tôi."}
        </p>
        <div className="mt-3 flex flex-wrap gap-3 text-sm font-bold">
          <button
            type="button"
            className="min-h-11 underline"
            onClick={recovery.keepLocal}
          >
            Giữ bản đang nhập
          </button>
          <button
            type="button"
            className="min-h-11 underline"
            onClick={recovery.useServer}
          >
            Dùng bản trên tài khoản
          </button>
          <Link
            className="inline-flex min-h-11 items-center underline"
            href="/dossiers"
          >
            Hồ sơ của tôi
          </Link>
        </div>
      </section>
    );
  const savedAt = recovery.savedAt ? new Date(recovery.savedAt) : null;
  return (
    <div className="rounded-lg border border-[var(--theme-border)] px-4 py-3 text-sm text-[var(--theme-muted)]">
      <p role="status" aria-live="polite">
        {recovery.saving
          ? "Đang lưu lên tài khoản…"
          : recovery.dirty
            ? "Một số thay đổi chưa được lưu."
            : recovery.revision
              ? "Đã lưu phần chuẩn bị trên tài khoản."
              : "Phần chuẩn bị sẽ được lưu vào tài khoản."}
        {recovery.revision && savedAt && Number.isFinite(savedAt.getTime()) ? (
          <>
            {" "}
            <time dateTime={savedAt.toISOString()}>
              {savedAt.toLocaleString("vi-VN", {
                dateStyle: "short",
                timeStyle: "short",
              })}
            </time>
          </>
        ) : null}
      </p>
      {recovery.recovered ? (
        <p className="mt-1">
          Đã khôi phục nội dung đang chuẩn bị để bạn tiếp tục.
        </p>
      ) : null}
      {recovery.error ? (
        <div className="mt-2" role="alert">
          <p>{recovery.error}</p>
          <button
            className="min-h-11 font-bold underline"
            type="button"
            onClick={() => void recovery.flush()}
          >
            Thử lưu lại
          </button>
        </div>
      ) : null}
      {recovery.storageError ? (
        <p className="mt-2">
          Trình duyệt chưa lưu được bản nháp tạm. Hãy chờ lưu lên tài khoản
          trước khi đóng trang.
        </p>
      ) : null}
    </div>
  );
}
