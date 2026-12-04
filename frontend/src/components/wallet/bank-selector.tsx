"use client";

import { Check, ChevronDown, Search, X } from "lucide-react";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import type { WalletBank } from "@/lib/api/types";
import { bankShortName, searchBanks } from "@/lib/wallet/bank-search";

import { BankLogo } from "./bank-logo";

export function BankSelector({
  banks,
  value,
  onChange,
  disabled,
  errorId,
}: {
  banks: WalletBank[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  errorId?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const selected = banks.find((bank) => bank.bankBin === value);
  const { popular, results } = searchBanks(banks, query);

  useEffect(() => {
    if (!open) return;
    const viewport = window.visualViewport;
    const panel = dialog.current;
    const previousOverflow = document.body.style.overflow;
    function resize() {
      if (!viewport || !panel) return;
      panel.style.setProperty("--bank-viewport", `${viewport.height}px`);
      panel.style.setProperty(
        "--bank-keyboard",
        `${Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)}px`,
      );
    }
    viewport?.addEventListener("resize", resize);
    viewport?.addEventListener("scroll", resize);
    resize();
    document.body.style.overflow = "hidden";
    return () => {
      viewport?.removeEventListener("resize", resize);
      viewport?.removeEventListener("scroll", resize);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  function handleNavigation(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.current?.close();
      return;
    }
    if (event.key === "Enter" && event.target === search.current) {
      event.preventDefault();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const options = Array.from(
      dialog.current?.querySelectorAll<HTMLButtonElement>(
        "[data-bank-option]",
      ) ?? [],
    );
    if (!options.length) return;
    event.preventDefault();
    const index = options.findIndex(
      (option) => option === document.activeElement,
    );
    if (event.key === "ArrowUp" && index === 0) {
      search.current?.focus();
    } else {
      const next =
        event.key === "ArrowDown"
          ? Math.min(index + 1, options.length - 1)
          : index < 0
            ? options.length - 1
            : index - 1;
      options[next]?.focus();
    }
  }

  function group(label: string, options: WalletBank[]) {
    if (!options.length) return null;
    return (
      <section aria-label={label} className="space-y-1">
        <h3 className="px-2 pb-1 text-xs font-semibold text-[var(--theme-muted)]">
          {label}
        </h3>
        <ul className="space-y-1">
          {options.map((bank) => {
            const shortName = bankShortName(bank.bankBin);
            const isSelected = value === bank.bankBin;
            return (
              <li key={bank.bankBin}>
                <button
                  aria-pressed={isSelected}
                  className="flex min-h-14 w-full items-center gap-3 rounded-lg px-2 py-2 text-start hover:bg-[var(--theme-elevated)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] aria-pressed:bg-[var(--theme-elevated)]"
                  data-bank-option
                  onClick={() => {
                    onChange(bank.bankBin);
                    dialog.current?.close();
                  }}
                  type="button"
                >
                  <BankLogo bankBin={bank.bankBin} size="sm" />
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <span className="block text-sm font-semibold">
                      {shortName ?? bank.bankName}
                    </span>
                    {shortName && shortName !== bank.bankName ? (
                      <span className="block text-xs text-[var(--theme-muted)]">
                        {bank.bankName}
                      </span>
                    ) : null}
                  </span>
                  {isSelected ? (
                    <Check aria-hidden="true" className="size-4 shrink-0" />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  return (
    <>
      <button
        aria-describedby={errorId}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={
          selected ? `Ngân hàng: ${selected.bankName}` : "Chọn ngân hàng"
        }
        className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 py-2 text-start text-base disabled:opacity-50 data-[invalid=true]:border-red-500"
        data-invalid={Boolean(errorId)}
        disabled={disabled}
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
          search.current?.focus();
        }}
        ref={trigger}
        type="button"
      >
        {selected ? <BankLogo bankBin={selected.bankBin} size="sm" /> : null}
        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
          {selected?.bankName ?? "Chọn ngân hàng"}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-[var(--theme-muted)]"
        />
      </button>
      <dialog
        aria-labelledby={titleId}
        className="fixed inset-x-0 top-auto bottom-[var(--bank-keyboard,0px)] m-0 max-h-[calc(var(--bank-viewport,100dvh)-0.5rem)] w-full max-w-none overflow-hidden rounded-t-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text)] backdrop:bg-black/55 sm:inset-0 sm:m-auto sm:max-w-md sm:rounded-2xl"
        onClose={() => {
          setOpen(false);
          setQuery("");
          trigger.current?.focus();
        }}
        onKeyDown={handleNavigation}
        ref={dialog}
      >
        <div className="flex max-h-[min(32rem,calc(var(--bank-viewport,100dvh)-0.5rem))] flex-col">
          <div className="shrink-0 space-y-3 border-b border-[var(--theme-border)] p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold" id={titleId}>
                Chọn ngân hàng
              </h2>
              <Button
                aria-label="Đóng danh sách ngân hàng"
                className="size-11 p-0"
                onClick={() => dialog.current?.close()}
                type="button"
                variant="ghost"
              >
                <X aria-hidden="true" className="size-5" />
              </Button>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-elevated)] px-3 focus-within:outline-2">
              <Search
                aria-hidden="true"
                className="size-4 shrink-0 text-[var(--theme-muted)]"
              />
              <input
                aria-label="Tìm ngân hàng"
                className="min-h-11 min-w-0 flex-1 bg-transparent text-base outline-none"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Tên ngân hàng hoặc mã BIN"
                ref={search}
                type="search"
                value={query}
              />
            </div>
          </div>
          <div className="min-h-0 space-y-3 overflow-y-auto overscroll-contain p-3">
            {group("Ngân hàng phổ biến", popular)}
            {group(
              query.trim() ? "Kết quả tìm kiếm" : "Các ngân hàng khác",
              results,
            )}
            {!popular.length && !results.length ? (
              <p
                className="px-2 py-5 text-sm text-[var(--theme-muted)]"
                role="status"
              >
                Không tìm thấy ngân hàng.
              </p>
            ) : null}
          </div>
        </div>
      </dialog>
    </>
  );
}
