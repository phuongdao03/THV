"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";
import { FileCheck2, Bookmark, Expand, FileUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import s from "./pilot.module.css";

const subscribe = () => () => {};
function useInteractive() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

type Entry = {
  id: string;
  title: string;
  story: string;
  author: string;
  image: StaticImageData;
  alt: string;
  place: string;
};
export function Viewer({
  image,
  alt,
}: {
  image: StaticImageData;
  alt: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const interactive = useInteractive();
  return (
    <div>
      <button
        disabled={!interactive}
        className={s.zoom}
        aria-label="Phóng to ảnh"
        onClick={() => dialog.current?.showModal()}
      >
        <Image
          alt={alt}
          src={image}
          sizes="(max-width: 760px) 90vw, 50vw"
          loading="eager"
        />
        <Expand />
      </button>
      <dialog ref={dialog} aria-label={alt}>
        <button aria-label="Đóng ảnh" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <Image alt={alt} src={image} sizes="90vw" />
      </dialog>
    </div>
  );
}

function showCertificate(dialog: HTMLDialogElement | null) {
  if (dialog && !dialog.open) dialog.showModal();
}

export function CertificateViewer({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const interactive = useInteractive();
  return (
    <>
      <button
        type="button"
        disabled={!interactive}
        className={s.action}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <FileCheck2 aria-hidden="true" size={20} /> Xem bằng xác lập
      </button>
      {open &&
        createPortal(
          <dialog
            className={s.certificateDialog}
            ref={showCertificate}
            onClose={() => setOpen(false)}
            aria-label="Bằng xác lập minh họa"
          >
            <div className={s.certificateBar}>
              <strong>Bản minh họa · Không có giá trị xác thực</strong>
              <form method="dialog">
                <button aria-label="Đóng bằng xác lập">
                  <X aria-hidden="true" />
                </button>
              </form>
            </div>
            {children}
            <Link href="/verify" prefetch={false}>
              Tra cứu bằng xác lập
            </Link>
          </dialog>,
          document.body,
        )}
    </>
  );
}

const savedKey = "thv-pilot-saved";
export function Feed({ screen, items }: { screen: string; items: Entry[] }) {
  const [saved, setSaved] = useState<string[] | null>(null);
  useEffect(() => {
    const next =
      sessionStorage.getItem(savedKey)?.split(",").filter(Boolean) ?? [];
    queueMicrotask(() => setSaved(next));
  }, []);
  const profile = screen === "profile";
  const list =
    screen === "saved" ? items.filter((w) => saved?.includes(w.id)) : items;
  return (
    <section className={s.feed}>
      {profile && <Link href="?pilot=community">← Cộng đồng</Link>}
      <h1>{profile ? items[0]?.author : "Cộng đồng"}</h1>
      {profile ? (
        <p>{items[0]?.place} · Tác giả trong bộ sưu tập di sản</p>
      ) : (
        <div className={s.tabs}>
          <Link
            href="?pilot=community"
            aria-current={screen === "community" ? "page" : undefined}
          >
            Mới nhất
          </Link>
          <Link
            href="?pilot=saved"
            aria-current={screen === "saved" ? "page" : undefined}
          >
            Đã lưu
          </Link>
        </div>
      )}
      {!list.length && (
        <p role="status">
          {saved ? "Bạn chưa lưu bài nào." : "Đang đọc bài đã lưu…"}
        </p>
      )}
      {list.map((w) => (
        <article key={w.id}>
          <div className={s.row}>
            {profile ? (
              <strong>Bài viết của tác giả</strong>
            ) : (
              <Link href={"?pilot=profile&id=" + w.id}>{w.author}</Link>
            )}
            <button
              aria-pressed={!!saved?.includes(w.id)}
              disabled={!saved}
              aria-label={saved?.includes(w.id) ? "Bỏ lưu" : "Lưu bài"}
              onClick={() => {
                const next = saved?.includes(w.id)
                  ? saved.filter((id) => id !== w.id)
                  : [...(saved ?? []), w.id];
                sessionStorage.setItem(savedKey, next.join(","));
                setSaved(next);
              }}
            >
              <Bookmark
                fill={saved?.includes(w.id) ? "currentColor" : "none"}
              />
            </button>
          </div>
          <h2>{w.title}</h2>
          <p>{w.story}</p>
          <Link href={"?pilot=detail&id=" + w.id}>
            <Image
              alt={w.alt}
              src={w.image}
              sizes="(max-width: 720px) 94vw, 680px"
            />
          </Link>
        </article>
      ))}
    </section>
  );
}
export function ReviewQueue({ items }: { items: Entry[] }) {
  const [query, setQuery] = useState("");
  const interactive = useInteractive();
  const list = items.filter((item) =>
    (item.title + " " + item.place)
      .toLocaleLowerCase("vi")
      .includes(query.trim().toLocaleLowerCase("vi")),
  );
  return (
    <section className={s.narrow}>
      <Link href="?pilot=workspace">← Hồ sơ của tôi</Link>
      <h1>Thẩm định</h1>
      <p>Hồ sơ mẫu được phân công · Chỉ xem</p>
      <label>
        Tìm trong hàng đợi
        <input
          disabled={!interactive}
          type="search"
          placeholder="Tên đề cử hoặc địa danh"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      {!list.length && (
        <p role="status">Không tìm thấy hồ sơ. Hãy đổi từ khóa.</p>
      )}
      {list.map((w) => (
        <details key={w.id}>
          <summary>
            <span>
              {w.title}
              <small>{w.place}</small>
            </span>
            <span>Chờ xem</span>
          </summary>
          <p>{w.story}</p>
          <Link href={"?pilot=detail&id=" + w.id}>Xem đề cử →</Link>
        </details>
      ))}
    </section>
  );
}
const draftKey = "thv-pilot-draft";
export function DraftForm() {
  const [title, setTitle] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState(false);
  const reader = useRef<FileReader | null>(null);
  useEffect(() => {
    const initial = sessionStorage.getItem(draftKey) ?? "";
    queueMicrotask(() => setTitle(initial));
    return () => reader.current?.abort();
  }, []);
  function select(file?: File) {
    reader.current?.abort();
    setBusy(false);
    setMessage("");
    setError("");
    setFileName("");
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "application/pdf"].includes(file.type) ||
      file.size > 5 * 1024 * 1024 ||
      file.size === 0
    ) {
      setError("Chọn tệp PDF, JPG hoặc PNG có nội dung, tối đa 5 MB.");
      return;
    }
    const current = new FileReader();
    reader.current = current;
    setBusy(true);
    current.onload = () => {
      setFileName(file.name);
      setBusy(false);
    };
    current.onerror = () => {
      setError("Không đọc được tệp. Hãy chọn lại.");
      setBusy(false);
    };
    current.readAsArrayBuffer(file);
  }
  return (
    <section className={s.narrow}>
      <Link href="?pilot=workspace">← Hồ sơ của tôi</Link>
      <h1>Hồ sơ đề cử</h1>
      <p>
        Chỉ thử với dữ liệu mẫu. Tên được lưu trong tab này. Tệp chỉ được đọc
        trên máy, không gửi lên máy chủ.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!title?.trim()) {
            setError("Nhập tên đề cử.");
            return;
          }
          sessionStorage.setItem(draftKey, title.trim());
          setMessage(
            "Đã lưu tên đề cử trong tab này. Tệp cần chọn lại khi mở lại trang.",
          );
        }}
      >
        <label>
          Tên đề cử
          <input
            required
            maxLength={120}
            disabled={title === null}
            value={title ?? ""}
            placeholder="Ví dụ, nghề dệt truyền thống"
            onChange={(e) => {
              setTitle(e.target.value);
              setMessage("");
              if (error === "Nhập tên đề cử.") setError("");
            }}
          />
        </label>
        <label className={s.file}>
          <FileUp />
          Minh chứng · PDF, JPG, PNG đến 5 MB
          <input
            disabled={title === null}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            aria-describedby="file-note"
            onChange={(e) => select(e.target.files?.[0])}
          />
        </label>
        <div id="file-note">
          {busy ? (
            <progress aria-label="Đang đọc tệp" />
          ) : (
            fileName && <p>Đã đọc {fileName} trên máy.</p>
          )}
        </div>
        {error && <p role="alert">{error}</p>}
        <Button
          type="submit"
          className={s.action}
          disabled={title === null || busy || !!error}
        >
          Lưu nháp
        </Button>
        {message && <p role="status">{message}</p>}
      </form>
    </section>
  );
}
