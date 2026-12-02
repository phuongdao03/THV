"use client";

import type { DossierTypeField } from "@/lib/api/types";

function stringFieldValue(value: unknown): string {
  return typeof value === "string" || typeof value === "number"
    ? String(value)
    : "";
}

function multiSelectFieldValue(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

export function displayFieldValue(value: unknown): string {
  if (Array.isArray(value)) return value.join(", ") || "Chưa điền";
  if (typeof value === "boolean") return value ? "Có" : "Không";
  if (typeof value === "string" || typeof value === "number") {
    return String(value).trim() || "Chưa điền";
  }
  return "Chưa điền";
}

export function displayFieldLabel(
  label: string | undefined,
  key: string,
): string {
  if (key === "registrationNumber" && (!label || label === "Mã số đăng ký")) {
    return "Số đăng ký của tổ chức/doanh nghiệp";
  }
  return label === "Tác giả sáng kiến" ? "Tác giả" : label || key;
}

export function displayFieldHelp(
  key: string,
  helpText?: string,
  required = false,
): string | undefined {
  if (helpText) return helpText;
  if (key === "registrationNumber") {
    return (
      "Số ghi trên giấy tờ đăng ký của tổ chức/doanh nghiệp. Không phải mã hồ sơ do hệ thống cấp." +
      (required ? "" : " Chưa có số này, bạn có thể để trống.")
    );
  }
  return undefined;
}

/** Shared dynamic schema field control for dossier creation and draft editing. */
export function DossierDynamicFieldControl({
  disabled = false,
  field,
  idPrefix = "field",
  onChange,
  value,
}: {
  disabled?: boolean;
  field: DossierTypeField;
  idPrefix?: string;
  onChange: (nextValue: unknown) => void;
  value: unknown;
}) {
  const inputId = `${idPrefix}-${field.key}`;
  const helpText = displayFieldHelp(field.key, field.helpText, field.required);
  const helpId = helpText ? `${inputId}-help` : undefined;

  return (
    <div>
      <label className="text-sm font-bold text-neutral-900" htmlFor={inputId}>
        {displayFieldLabel(field.label, field.key)}
        {field.required ? " *" : " (không bắt buộc)"}
      </label>
      {helpText ? (
        <p
          id={helpId}
          className="mt-1 text-sm leading-6 text-[var(--theme-muted)]"
        >
          {helpText}
        </p>
      ) : null}
      {field.type === "textarea" ? (
        <textarea
          aria-describedby={helpId}
          className="mt-2 min-h-28 w-full resize-y rounded-xl border border-neutral-200 bg-white px-4 py-3 text-base leading-6 sm:text-sm disabled:bg-[var(--theme-elevated)] disabled:text-[var(--theme-muted)]"
          disabled={disabled}
          id={inputId}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          required={field.required}
          value={stringFieldValue(value)}
        />
      ) : field.type === "select" ? (
        <select
          aria-describedby={helpId}
          className="mt-2 min-h-12 w-full rounded-xl border border-neutral-200 bg-white px-4 text-base sm:text-sm disabled:bg-[var(--theme-elevated)]"
          disabled={disabled}
          id={inputId}
          onChange={(event) => onChange(event.target.value)}
          required={field.required}
          value={stringFieldValue(value)}
        >
          <option value="">Chọn phương án</option>
          {(field.options ?? []).map((option) => {
            const optionValue =
              typeof option === "string" ? option : option.value;
            const label =
              typeof option === "string"
                ? option
                : (option.label ?? option.value);
            return (
              <option key={optionValue} value={optionValue}>
                {label}
              </option>
            );
          })}
        </select>
      ) : field.type === "multiselect" ? (
        <select
          aria-describedby={helpId}
          className="mt-2 min-h-28 w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-base sm:text-sm disabled:bg-[var(--theme-elevated)]"
          disabled={disabled}
          id={inputId}
          multiple
          onChange={(event) =>
            onChange(
              Array.from(
                event.target.selectedOptions,
                (option) => option.value,
              ),
            )
          }
          required={field.required}
          value={multiSelectFieldValue(value)}
        >
          {(field.options ?? []).map((option) => {
            const optionValue =
              typeof option === "string" ? option : option.value;
            const label =
              typeof option === "string"
                ? option
                : (option.label ?? option.value);
            return (
              <option key={optionValue} value={optionValue}>
                {label}
              </option>
            );
          })}
        </select>
      ) : field.type === "radio" ? (
        <fieldset className="mt-2 grid gap-2 sm:grid-cols-2">
          <legend className="sr-only">
            {displayFieldLabel(field.label, field.key)}
          </legend>
          {(field.options ?? []).map((option) => {
            const optionValue =
              typeof option === "string" ? option : option.value;
            const label =
              typeof option === "string"
                ? option
                : (option.label ?? option.value);
            return (
              <label className="dossier-choice-option" key={optionValue}>
                <input
                  checked={value === optionValue}
                  disabled={disabled}
                  name={inputId}
                  onChange={() => onChange(optionValue)}
                  required={field.required}
                  type="radio"
                  value={optionValue}
                />
                <span>{label}</span>
              </label>
            );
          })}
        </fieldset>
      ) : field.type === "checkbox" ? (
        <input
          aria-describedby={helpId}
          checked={value === true}
          className="ml-3 accent-primary-600"
          disabled={disabled}
          id={inputId}
          onChange={(event) => onChange(event.target.checked)}
          type="checkbox"
        />
      ) : (
        <input
          aria-describedby={helpId}
          className="mt-2 min-h-12 w-full rounded-xl border border-neutral-200 bg-white px-4 text-base sm:text-sm disabled:bg-[var(--theme-elevated)] disabled:text-[var(--theme-muted)]"
          disabled={disabled}
          id={inputId}
          onChange={(event) =>
            onChange(
              field.type === "number" || field.type === "currency"
                ? event.target.value === ""
                  ? ""
                  : Number(event.target.value)
                : event.target.value,
            )
          }
          placeholder={field.placeholder}
          required={field.required}
          type={
            field.type === "phone"
              ? "tel"
              : field.type === "currency"
                ? "number"
                : field.type === "address" ||
                    field.type === "person" ||
                    field.type === "organization" ||
                    field.type === "file"
                  ? "text"
                  : field.type
          }
          value={
            typeof value === "string" || typeof value === "number"
              ? String(value)
              : ""
          }
        />
      )}
    </div>
  );
}
