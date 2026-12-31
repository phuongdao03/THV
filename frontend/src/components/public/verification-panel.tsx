"use client";

import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  CheckCircle2,
  History,
  LoaderCircle,
  Search,
  ShieldQuestion,
} from "lucide-react";
import { useState } from "react";
import { usePublicPageSession } from "./use-public-page-session";

import { publicApi } from "@/lib/api/client";
import { displayCnsDossierCode } from "@/lib/brand/identifiers";
import { DigitalCertificate } from "@/components/public/digital-certificate";
import { SelectControl } from "@/components/ui/form-controls";
import type { VerificationStatus } from "@/lib/api/types";

import styles from "./verification-panel.module.css";

const resultCopy: Record<
  VerificationStatus,
  { title: string; detail: string; tone: string; icon: typeof CheckCircle2 }
> = {
  VALID: {
    title: "Bằng xác lập đang có hiệu lực",
    detail:
      "Đối chiếu tên tác phẩm, chủ thể và thời điểm xác nhận với thông tin bạn được cung cấp.",
    tone: "text-green-800 dark:text-green-300",
    icon: CheckCircle2,
  },
  MISMATCH: {
    title: "Thông tin tài liệu không khớp với bản đã ghi nhận.",
    detail: "Hãy kiểm tra lại tài liệu hoặc liên hệ đơn vị phát hành.",
    tone: "text-red-800 dark:text-red-300",
    icon: AlertTriangle,
  },
  REVOKED: {
    title: "Bằng xác lập đã được thu hồi",
    detail: "Bằng xác lập không còn hiệu lực sử dụng.",
    tone: "text-red-800 dark:text-red-300",
    icon: AlertTriangle,
  },
  EXPIRED: {
    title: "Bằng xác lập đã hết hạn",
    detail: "Hãy yêu cầu chủ thể cung cấp bằng xác lập còn hiệu lực.",
    tone: "text-amber-900 dark:text-amber-200",
    icon: AlertTriangle,
  },
  PENDING: {
    title: "Đang chờ xác nhận",
    detail: "Thông tin đang được xác nhận. Vui lòng kiểm tra lại sau.",
    tone: "text-amber-900 dark:text-amber-200",
    icon: LoaderCircle,
  },
  NOT_FOUND: {
    title: "Không tìm thấy bằng xác lập",
    detail: "Kiểm tra lại mã hoặc yêu cầu người gửi cung cấp liên kết hợp lệ.",
    tone: "text-[var(--theme-text)]",
    icon: ShieldQuestion,
  },
};

function formatDate(value: string | null) {
  if (!value) return "Chưa có thông tin";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function VerificationPanel({
  token,
  initialLookup = "",
}: {
  token?: string;
  embedded?: boolean;
  initialLookup?: string;
}) {
  const [mode, setMode] = useState<"number" | "transaction">("number");
  const [value, setValue] = useState(initialLookup);
  const [lookup, setLookup] = useState(token ?? initialLookup);
  const { generation, hidden, offline } = usePublicPageSession();
  const active = !offline && !hidden;
  const options = {
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: "always" as const,
  };
  const result = useQuery({
    ...options,
    queryKey: [
      "public-verification",
      token ? "token" : mode,
      lookup,
      generation,
    ],
    queryFn: () =>
      token
        ? publicApi.verifyToken(token)
        : mode === "number"
          ? publicApi.verifyNumber(lookup)
          : publicApi.verifyTransaction(lookup),
    enabled: active && Boolean(lookup),
  });
  const certificateNumber =
    !active ||
    result.isFetching ||
    result.data?.status === "NOT_FOUND" ||
    result.error
      ? undefined
      : result.data?.certificateNumber;
  const history = useQuery({
    ...options,
    queryKey: ["public-certificate-history", certificateNumber, generation],
    queryFn: () => publicApi.certificateVersions(certificateNumber!),
    enabled: Boolean(certificateNumber),
  });

  return (
    <div className={`verification-panel ${styles.panel}`}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>
          {token ? "Thông tin công khai" : "Tra cứu độc lập"}
        </p>
        <h1>{token ? "Bằng xác lập" : "Kiểm tra bằng xác lập"}</h1>
        {!token && (
          <p>
            Nhập số bằng xác lập hoặc mã đối chiếu để xem trạng thái và lịch sử
            xác nhận.
          </p>
        )}
      </header>
      {!token && (
        <form
          action="/verify"
          className={styles.form}
          method="get"
          onSubmit={(event) => {
            event.preventDefault();
            const next = value.trim();
            if (!next) return;
            if (next === lookup) {
              if (active && !result.isFetching) void result.refetch();
            } else setLookup(next);
          }}
        >
          <label>
            Cách tra cứu
            <SelectControl
              value={mode}
              id="verification-mode"
              onChange={(event) => {
                setMode(
                  event.target.value === "transaction"
                    ? "transaction"
                    : "number",
                );
                setLookup("");
                setValue("");
              }}
            >
              <option value="number">Số bằng xác lập</option>
              <option value="transaction">Mã đối chiếu</option>
            </SelectControl>
          </label>
          <label>
            Thông tin cần tra cứu
            <input
              id="verification-value"
              name="lookup"
              value={value}
              required
              pattern=".*\S.*"
              onChange={(event) => {
                setValue(event.target.value);
                if (lookup && event.target.value.trim() !== lookup)
                  setLookup("");
              }}
              placeholder={
                mode === "number"
                  ? "Ví dụ: THV-2026-…"
                  : "Nhập mã được cung cấp"
              }
            />
          </label>
          <button type="submit">
            <Search aria-hidden="true" size={18} /> Kiểm tra
          </button>
        </form>
      )}
      <section aria-live="polite">
        {lookup && (offline || result.isPaused) ? (
          <p role="status" className={styles.notice}>
            Chưa có kết nối. Bằng xác lập sẽ được kiểm tra lại khi có mạng.
          </p>
        ) : hidden ? null : result.isFetching ? (
          <div className="grid min-h-72 place-items-center" role="status">
            <span className="flex items-center gap-2 text-sm text-[var(--theme-text)]">
              <LoaderCircle className="size-5 animate-spin" /> Đang kiểm tra…
            </span>
          </div>
        ) : result.error ? (
          <div className={styles.notice} role="alert">
            <p className="font-semibold">Chưa tải được kết quả tra cứu</p>
            <p className="mt-2 text-sm leading-6 text-[var(--theme-text)]">
              Dịch vụ tra cứu đang gián đoạn. Trạng thái của bằng xác lập chưa
              được kiểm tra trong lần này.
            </p>
            <button
              className={styles.retry}
              onClick={() => void result.refetch()}
              type="button"
            >
              Thử lại
            </button>
          </div>
        ) : result.data ? (
          <div className="space-y-8">
            {result.data.status === "VALID" ? (
              <>
                <DigitalCertificate data={result.data} />
                <VerificationResult data={result.data} />
              </>
            ) : (
              <>
                <VerificationResult data={result.data} />
                {result.data.status !== "NOT_FOUND" ? (
                  <DigitalCertificate data={result.data} />
                ) : null}
              </>
            )}

            {certificateNumber ? (
              <div>
                <section className="border-t border-[var(--theme-border)] pt-6">
                  <div className="flex items-center gap-3">
                    <History className="size-5 text-[var(--theme-accent)]" />
                    <h2 className="text-xl font-bold text-[var(--theme-text)]">
                      Lịch sử xác nhận
                    </h2>
                  </div>
                  {history.isPending || history.isFetching ? (
                    <p className="mt-4 text-sm text-[var(--theme-muted)]">
                      Đang tải lịch sử…
                    </p>
                  ) : history.isError ? (
                    <div role="alert" className={styles.notice}>
                      <p>Chưa tải được lịch sử xác nhận.</p>
                      <button
                        type="button"
                        className={styles.retry}
                        onClick={() => void history.refetch()}
                        disabled={history.isFetching}
                      >
                        Tải lại lịch sử
                      </button>
                    </div>
                  ) : history.data?.length ? (
                    <ol className="mt-5 space-y-4">
                      {history.data.map((item) => (
                        <li
                          className="border-l-2 border-[var(--theme-border)] pl-4"
                          key={item.versionNo}
                        >
                          <p className="font-bold text-[var(--theme-text)]">
                            Phiên bản {item.versionNo}
                          </p>
                          <p className="mt-1 text-sm text-[var(--theme-muted)]">
                            {item.status === "ACTIVE"
                              ? "Đang có hiệu lực"
                              : item.status === "REVOKED"
                                ? "Đã thu hồi"
                                : "Đã được cập nhật"}
                            {" · "}
                            {formatDate(item.confirmedAt)}
                          </p>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="mt-4 text-sm text-[var(--theme-muted)]">
                      Chưa có lịch sử công khai bổ sung.
                    </p>
                  )}
                </section>
              </div>
            ) : null}
          </div>
        ) : (
          <aside className={styles.help}>
            <ShieldQuestion aria-hidden="true" />
            <div>
              <h2>Tìm mã ở đâu?</h2>
              <p>
                {mode === "number"
                  ? "Dùng số ghi trên bằng xác lập. Bạn cũng có thể quét mã QR trên bằng để mở trang tra cứu."
                  : "Dùng mã đối chiếu do đơn vị cấp bằng cung cấp. Nếu chỉ có số bằng, hãy chọn Số bằng xác lập."}
              </p>
            </div>
          </aside>
        )}
      </section>
    </div>
  );
}

function VerificationResult({
  data,
}: {
  data: Awaited<ReturnType<typeof publicApi.verifyNumber>>;
}) {
  const copy =
    data.status === "PENDING" && data.networkAvailable === false
      ? {
          title: "Chưa thể đối chiếu trực tiếp",
          detail:
            "Thông tin bằng đã công bố vẫn hiển thị. Trạng thái mới nhất chưa thể kiểm tra trong lần tra cứu này; vui lòng thử lại sau.",
          tone: "text-amber-900 dark:text-amber-200",
          icon: ShieldQuestion,
        }
      : data.status === "VALID" && data.isCurrentVersion === false
        ? {
            title: "Phiên bản cũ của bằng xác lập",
            detail:
              "Dữ liệu của phiên bản này còn đối chiếu được, nhưng đã có phiên bản mới. Tra cứu bằng số bằng xác lập để xem nội dung hiện hành.",
            tone: "text-amber-900 dark:text-amber-200",
            icon: History,
          }
        : resultCopy[data.status];
  const Icon = copy.icon;
  return (
    <section className="grid gap-6 border-y border-[var(--theme-border)] py-6 sm:py-8 lg:grid-cols-[1fr_1fr]">
      <div>
        <Icon
          className={`size-10 ${copy.tone} ${data.status === "PENDING" && data.networkAvailable !== false ? "animate-spin" : ""}`}
        />
        <p
          className={`mt-5 text-xs font-bold uppercase tracking-[0.18em] ${copy.tone}`}
        >
          Kết quả kiểm tra
        </p>
        <h2 className="mt-2 text-2xl font-bold text-[var(--theme-text)] sm:text-3xl">
          {copy.title}
        </h2>
        <p className="mt-3 text-sm leading-6 text-[var(--theme-muted)]">
          {copy.detail}
        </p>
      </div>
      <div>
        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <Fact label="Bằng xác lập" value={data.certificateNumber} />
          <Fact
            label="Mã hồ sơ đề cử"
            value={displayCnsDossierCode(data.dossierCode)}
          />
          <Fact label="Tài sản" value={data.assetTitle} />
          <Fact
            label="Phiên bản"
            value={data.version ? String(data.version) : null}
          />
          <Fact label="Đơn vị đề cử" value={data.issuerLabel} />
          <Fact
            label="Thời điểm xác nhận"
            value={formatDate(data.confirmedAt)}
          />
        </dl>
      </div>
    </section>
  );
}

function Fact({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="min-w-0">
      <dt className="text-[var(--theme-muted)]">{label}</dt>
      <dd className="mt-1 whitespace-normal break-normal font-bold text-[var(--theme-text)] [overflow-wrap:break-word]">
        {value}
      </dd>
    </div>
  );
}
