"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { ApiError, withdrawalApi } from "@/lib/api/client";
import type { WalletBank, WalletBankAccount } from "@/lib/api/types";

import { BankAccountCard } from "./bank-account-card";
import { BankSelector } from "./bank-selector";

const inputClass =
  "min-h-12 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 text-base aria-invalid:border-red-500";
const errorClass = "text-sm text-red-700 dark:text-red-300";
const fieldErrorByCode: Record<string, keyof FieldErrors> = {
  BANK_IDENTIFIER_INVALID: "bank",
  BANK_NOT_SUPPORTED: "bank",
  BANK_ACCOUNT_INVALID: "number",
  BANK_ACCOUNT_NAME_INVALID: "name",
};
const fieldMessages = {
  bank: "Chọn một ngân hàng được hỗ trợ.",
  number: "Nhập số tài khoản từ 6 đến 32 chữ số.",
  name: "Nhập tên chủ tài khoản từ 2 đến 120 ký tự.",
};
type FieldErrors = Partial<Record<keyof typeof fieldMessages, string>>;

export function BankAccountsPanel({
  banks,
  accounts,
  isLoading,
  isError,
  onRetry,
}: {
  banks: WalletBank[];
  accounts: WalletBankAccount[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}) {
  const client = useQueryClient();
  const id = useId();
  const [bankBin, setBankBin] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState("");
  const saving = useRef(false);
  const refresh = () =>
    client.invalidateQueries({ queryKey: ["wallet", "bank-accounts"] });
  const add = useMutation({
    mutationFn: () =>
      withdrawalApi.addBankAccount({
        bankBin,
        accountNumber: accountNumber.trim(),
        accountName: accountName.trim(),
        isDefault: accounts.every((item) => !item.isActive),
      }),
    onSuccess: async () => {
      setAccountNumber("");
      setAccountName("");
      setBankBin("");
      setNotice("Đã lưu tài khoản ngân hàng.");
      await refresh();
    },
    onError: (error) => {
      const field =
        error instanceof ApiError ? fieldErrorByCode[error.code] : undefined;
      if (field) setErrors({ [field]: fieldMessages[field] });
    },
    onSettled: () => {
      saving.current = false;
    },
  });
  const setDefault = useMutation({
    mutationFn: withdrawalApi.setDefaultBankAccount,
    onSuccess: refresh,
  });
  const disable = useMutation({
    mutationFn: withdrawalApi.disableBankAccount,
    onSuccess: refresh,
  });
  const updating = setDefault.isPending || disable.isPending || add.isPending;

  function clearField(field: keyof FieldErrors) {
    setErrors((current) => ({ ...current, [field]: undefined }));
    setNotice("");
    if (add.isError) add.reset();
  }

  return (
    <section
      aria-labelledby="bank-accounts-title"
      className="min-w-0 space-y-5 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 sm:p-6"
    >
      <div>
        <h2 id="bank-accounts-title" className="text-xl font-bold">
          Tài khoản ngân hàng
        </h2>
        <p className="mt-1 text-sm text-[var(--theme-muted)]">
          Quản lý tài khoản nhận hoa hồng. Số tài khoản đã lưu được hiển thị
          dạng che.
        </p>
      </div>
      {isLoading ? (
        <p aria-busy="true" className="text-sm" role="status">
          Đang tải tài khoản ngân hàng…
        </p>
      ) : isError ? (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-300 p-4"
          role="alert"
        >
          <p className={errorClass}>Chưa tải được thông tin ngân hàng.</p>
          <Button
            className="min-h-11"
            onClick={onRetry}
            type="button"
            variant="outline"
          >
            Tải lại
          </Button>
        </div>
      ) : accounts.length ? (
        <ul className="grid gap-3 lg:grid-cols-2">
          {accounts.map((account) => (
            <li className="min-w-0" key={account.id}>
              <BankAccountCard account={account}>
                {account.isActive ? (
                  <>
                    {!account.isDefault ? (
                      <Button
                        className="min-h-11"
                        disabled={updating}
                        onClick={() => {
                          disable.reset();
                          setDefault.mutate(account.id);
                        }}
                        type="button"
                        variant="outline"
                      >
                        {setDefault.isPending &&
                        setDefault.variables === account.id
                          ? "Đang cập nhật…"
                          : "Đặt mặc định"}
                      </Button>
                    ) : null}
                    <Button
                      className="min-h-11"
                      disabled={updating}
                      onClick={() => {
                        setDefault.reset();
                        disable.mutate(account.id);
                      }}
                      type="button"
                      variant="ghost"
                    >
                      {disable.isPending && disable.variables === account.id
                        ? "Đang vô hiệu hóa…"
                        : "Vô hiệu hóa"}
                    </Button>
                  </>
                ) : null}
              </BankAccountCard>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-[var(--theme-border)] p-4 text-sm text-[var(--theme-muted)]">
          Bạn chưa thêm tài khoản nhận tiền.
        </p>
      )}
      {setDefault.isError || disable.isError ? (
        <p role="alert" className={errorClass}>
          Chưa cập nhật được tài khoản. Vui lòng thử lại.
        </p>
      ) : null}

      <form
        aria-labelledby="add-bank-account"
        className="grid scroll-mt-24 gap-4 border-t border-[var(--theme-border)] pt-5 sm:grid-cols-2"
        id="bank-account-form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (saving.current || updating || isLoading || isError) return;
          const validation: FieldErrors = {};
          const number = accountNumber.trim();
          const name = accountName.trim().replace(/\s+/g, " ");
          if (!banks.some((bank) => bank.bankBin === bankBin))
            validation.bank = fieldMessages.bank;
          if (!/^\p{Decimal_Number}{6,32}$/u.test(number))
            validation.number = fieldMessages.number;
          if (name.length < 2 || name.length > 120)
            validation.name = fieldMessages.name;
          setErrors(validation);
          setNotice("");
          if (Object.keys(validation).length) return;
          saving.current = true;
          add.mutate();
        }}
      >
        <h3
          className="font-semibold sm:col-span-2"
          id="add-bank-account"
          tabIndex={-1}
        >
          Thêm tài khoản
        </h3>
        <div className="min-w-0 space-y-1.5 sm:col-span-2">
          <p className="text-sm font-semibold">Ngân hàng</p>
          <BankSelector
            banks={banks}
            disabled={updating || isLoading || isError || !banks.length}
            errorId={errors.bank ? `${id}-bank-error` : undefined}
            onChange={(value) => {
              setBankBin(value);
              clearField("bank");
            }}
            value={bankBin}
          />
          {errors.bank ? (
            <p className={errorClass} id={`${id}-bank-error`} role="alert">
              {errors.bank}
            </p>
          ) : null}
        </div>
        <div className="min-w-0 space-y-1.5">
          <label className="text-sm font-semibold" htmlFor={`${id}-number`}>
            Số tài khoản
          </label>
          <input
            aria-describedby={errors.number ? `${id}-number-error` : undefined}
            aria-invalid={Boolean(errors.number)}
            autoComplete="off"
            className={inputClass}
            disabled={add.isPending}
            id={`${id}-number`}
            inputMode="numeric"
            maxLength={32}
            onChange={(event) => {
              setAccountNumber(event.target.value);
              clearField("number");
            }}
            required
            value={accountNumber}
          />
          {errors.number ? (
            <p className={errorClass} id={`${id}-number-error`} role="alert">
              {errors.number}
            </p>
          ) : null}
        </div>
        <div className="min-w-0 space-y-1.5">
          <label className="text-sm font-semibold" htmlFor={`${id}-name`}>
            Tên chủ tài khoản
          </label>
          <input
            aria-describedby={errors.name ? `${id}-name-error` : undefined}
            aria-invalid={Boolean(errors.name)}
            autoComplete="off"
            className={inputClass}
            disabled={add.isPending}
            id={`${id}-name`}
            maxLength={120}
            onChange={(event) => {
              setAccountName(event.target.value);
              clearField("name");
            }}
            required
            value={accountName}
          />
          {errors.name ? (
            <p className={errorClass} id={`${id}-name-error`} role="alert">
              {errors.name}
            </p>
          ) : null}
        </div>
        <p className="text-xs text-[var(--theme-muted)] sm:col-span-2">
          Nhập đúng tên đã đăng ký với ngân hàng. Tài khoản mới có thể cần xác
          minh trước khi yêu cầu rút được duyệt.
        </p>
        {add.isError && !Object.values(errors).some(Boolean) ? (
          <p role="alert" className={`${errorClass} sm:col-span-2`}>
            Chưa thêm được tài khoản. Hãy kiểm tra thông tin rồi thử lại.
          </p>
        ) : null}
        {notice ? (
          <p
            role="status"
            className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 sm:col-span-2"
          >
            {notice}
          </p>
        ) : null}
        <Button
          className="min-h-11 sm:col-span-2 sm:justify-self-start"
          disabled={updating || isLoading || isError || !banks.length}
          type="submit"
        >
          {add.isPending ? "Đang lưu…" : "Lưu tài khoản"}
        </Button>
      </form>
    </section>
  );
}
