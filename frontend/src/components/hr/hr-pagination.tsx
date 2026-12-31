import type { RefObject } from "react";
import type { ListResponseMeta } from "@/lib/api/api-contract-types";

type Props = {
  label: string;
  listRef: RefObject<HTMLElement | null>;
  meta: ListResponseMeta;
  onPageChange: (page: number) => void;
};

const buttonClass =
  "min-h-11 rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50";

export function HrPagination({ label, listRef, meta, onPageChange }: Props) {
  const { page, total, pageSize } = meta;
  const last = Math.max(1, Math.ceil(total / pageSize));
  if (page === 1 && last === 1) return null;
  function changePage(target: number) {
    const list = listRef.current;
    if (list) {
      list.focus({ preventScroll: true });
      list.scrollLeft = 0;
      list.scrollIntoView?.({ block: "start" });
    }
    onPageChange(target);
  }

  return (
    <nav
      aria-label={label}
      className="flex flex-wrap items-center justify-end gap-3 border-t border-neutral-200 px-5 py-4"
    >
      <button
        className={buttonClass}
        disabled={page === 1}
        onClick={() => changePage(Math.min(page - 1, last))}
        type="button"
      >
        Trang trước
      </button>
      <span className="text-sm text-neutral-600" aria-live="polite">
        {page > last
          ? "Trang này không còn dữ liệu"
          : `Trang ${page} / ${last}`}
      </span>
      <button
        className={buttonClass}
        disabled={page >= last}
        onClick={() => changePage(page + 1)}
        type="button"
      >
        Trang sau
      </button>
    </nav>
  );
}
