"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgeDollarSign,
  CheckCircle2,
  Clock3,
  LoaderCircle,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { startNavigationFeedback } from "@/components/ui/navigation-loading";
import { dossierApi, paymentApi, walletApi } from "@/lib/api/client";
import type { DossierStatus } from "@/lib/api/types";

export function DossierSubmissionFeeNotice({
  submissionFeePaidAt,
  submissionFeeWaivedAt,
  submissionFeeTestExempted = false,
}: {
  submissionFeePaidAt?: string | null;
  submissionFeeWaivedAt?: string | null;
  submissionFeeTestExempted?: boolean;
}) {
  const confirmedAt = submissionFeeWaivedAt ?? submissionFeePaidAt;
  if (!confirmedAt) return null;

  return (
    <section className="dossier-payment-notice dossier-payment-notice--success rounded-2xl p-5">
      <h2 className="font-bold">
        {submissionFeeWaivedAt
          ? submissionFeeTestExempted
            ? "Được miễn phí nộp hồ sơ kiểm thử"
            : "Đã áp dụng miễn giảm phí nộp hồ sơ"
          : "Đã thanh toán phí nộp hồ sơ"}
      </h2>
      <p className="mt-1 text-sm">
        {submissionFeeWaivedAt
          ? "Khoản miễn giảm được áp dụng một lần cho hồ sơ này."
          : "Khoản phí đã được ghi nhận. Bạn không cần nộp lại phí khi bổ sung hoặc khi hồ sơ được phê duyệt."}
      </p>
      <p className="mt-1 text-sm text-[var(--theme-muted)]">
        Ghi nhận lúc{" "}
        <time dateTime={confirmedAt}>
          {new Date(confirmedAt).toLocaleString("vi-VN")}
        </time>
      </p>
    </section>
  );
}

export function DossierPaymentAction({
  dossierId,
  dossierStatus,
  isTest = false,
  submissionFeeRequired = false,
  submissionFeePaidAt,
  submissionFeeWaivedAt,
  submissionFeeTestExempted,
}: {
  dossierId: string;
  dossierStatus: DossierStatus;
  isTest?: boolean;
  submissionFeeRequired?: boolean;
  submissionFeePaidAt?: string | null;
  submissionFeeWaivedAt?: string | null;
  submissionFeeTestExempted?: boolean;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const shouldLoadPayment = dossierStatus === "PAYMENT_PENDING";
  const obligation = useQuery({
    queryKey: ["fee-obligation", dossierId],
    queryFn: () => paymentApi.getFeeObligation(dossierId),
    enabled: shouldLoadPayment && !submissionFeeRequired,
    retry: false,
  });
  const activeOrder = useQuery({
    queryKey: ["active-payment-order", dossierId],
    queryFn: () => paymentApi.getActive(dossierId),
    enabled: shouldLoadPayment,
    retry: false,
  });
  const checkout = useMutation({
    mutationFn: (obligationId: string) =>
      paymentApi.createCheckout(obligationId, crypto.randomUUID()),
    onSuccess: (order) => {
      startNavigationFeedback();
      router.push(`/payments/${order.id}`);
    },
  });
  const retrySubmission = useMutation({
    mutationFn: () =>
      dossierApi.retrySubmissionPayment(dossierId, crypto.randomUUID()),
    onSuccess: (result) => {
      startNavigationFeedback();
      router.push(`/payments/${result.paymentOrderId}`);
    },
  });
  const simulatePayment = useMutation({
    mutationFn: (outcome: "SUCCESS" | "FAILURE") => {
      const orderId = activeOrder.data?.id;
      if (!orderId) throw new Error("TEST payment order is unavailable.");
      return walletApi.simulateTestPayment(orderId, outcome);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["active-payment-order", dossierId],
        }),
        queryClient.invalidateQueries({ queryKey: ["dossiers"] }),
      ]);
    },
  });

  if (submissionFeeRequired && submissionFeeWaivedAt) {
    return (
      <DossierSubmissionFeeNotice
        submissionFeeWaivedAt={submissionFeeWaivedAt}
        submissionFeeTestExempted={submissionFeeTestExempted}
      />
    );
  }

  if (
    submissionFeeRequired &&
    submissionFeePaidAt &&
    ![
      "PAID",
      "ANCHOR_PENDING",
      "ANCHORED",
      "CERTIFICATE_ISSUED",
      "PUBLISHED",
    ].includes(dossierStatus)
  )
    return (
      <DossierSubmissionFeeNotice submissionFeePaidAt={submissionFeePaidAt} />
    );

  if (dossierStatus === "PAID") {
    return (
      <section className="dossier-payment-notice dossier-payment-notice--success flex items-start gap-3 rounded-2xl p-5">
        <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        <div>
          <h2 className="font-bold">Thanh toán đã được xác nhận</h2>
          <p className="mt-1 text-sm leading-6">
            Hồ sơ đang được chuẩn bị để phát hành bằng xác lập.
          </p>
        </div>
      </section>
    );
  }

  if (dossierStatus === "PAYMENT_PENDING") {
    return (
      <section className="dossier-payment-notice dossier-payment-notice--pending flex items-start gap-3 rounded-2xl p-5">
        <Clock3 aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        <div className="min-w-0">
          <h2 className="font-bold">
            {submissionFeeRequired
              ? "Thanh toán phí nộp để bắt đầu thẩm định"
              : "Yêu cầu thanh toán đã được gửi"}
          </h2>
          {activeOrder.data &&
          (!submissionFeeRequired ||
            ["PENDING", "PROCESSING"].includes(activeOrder.data.status)) ? (
            <>
              <p className="mt-1 text-sm leading-6">
                Số tiền:{" "}
                {new Intl.NumberFormat("vi-VN").format(
                  activeOrder.data.amountMinor,
                )}{" "}
                đồng
                {activeOrder.data.description
                  ? ` · ${activeOrder.data.description}`
                  : ""}
              </p>
              <Link
                className="dossier-payment-notice__link mt-3 inline-flex min-h-11 items-center text-sm font-bold underline decoration-2 underline-offset-4"
                href={`/payments/${activeOrder.data.id}`}
              >
                Xem khoản phí và thanh toán
              </Link>
              {isTest && activeOrder.data.isTest ? (
                <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4">
                  <p className="text-sm font-bold">
                    Mô phỏng kết quả thanh toán TEST
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      className="min-h-10 rounded-lg bg-neutral-950 px-3 text-xs font-bold text-white disabled:opacity-50"
                      disabled={simulatePayment.isPending}
                      onClick={() => simulatePayment.mutate("SUCCESS")}
                      type="button"
                    >
                      Mô phỏng thành công
                    </button>
                    <button
                      className="min-h-10 rounded-lg border border-neutral-400 px-3 text-xs font-bold disabled:opacity-50"
                      disabled={simulatePayment.isPending}
                      onClick={() => simulatePayment.mutate("FAILURE")}
                      type="button"
                    >
                      Mô phỏng thất bại
                    </button>
                  </div>
                  {simulatePayment.isError ? (
                    <p className="mt-2 text-xs text-red-700" role="alert">
                      Chưa ghi nhận được kết quả mô phỏng. Hãy tải lại và thử
                      lại.
                    </p>
                  ) : null}
                </div>
              ) : null}
            </>
          ) : submissionFeeRequired && !activeOrder.isPending ? (
            <div>
              <p className="mt-2 text-sm">
                Mở lại thanh toán với mức phí đã chốt khi nộp. Hồ sơ của bạn
                được giữ nguyên.
              </p>
              <button
                type="button"
                className="mt-3 min-h-11 font-bold underline"
                disabled={retrySubmission.isPending}
                onClick={() => retrySubmission.mutate()}
              >
                {retrySubmission.isPending
                  ? "Đang mở thanh toán…"
                  : "Tiếp tục thanh toán phí nộp"}
              </button>
              {retrySubmission.isError ? (
                <p className="mt-2 text-sm" role="alert">
                  Chưa mở được thanh toán. Vui lòng thử lại; thao tác này chưa
                  trừ tiền.
                </p>
              ) : null}
            </div>
          ) : obligation.data ? (
            <>
              <p className="mt-1 text-sm leading-6">
                <strong>
                  {new Intl.NumberFormat("vi-VN").format(
                    obligation.data.amountMinor,
                  )}{" "}
                  {obligation.data.currency}
                </strong>{" "}
                · {obligation.data.description}
              </p>
              <p className="mt-1 text-xs leading-5 opacity-80">
                Hạn thanh toán{" "}
                {new Intl.DateTimeFormat("vi-VN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(obligation.data.dueAt))}
                . Tiếp tục để xem số dư và xác nhận thanh toán bằng ví cá nhân.
              </p>
              <button
                className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary-700 px-5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
                disabled={checkout.isPending}
                onClick={() => checkout.mutate(obligation.data.id)}
                type="button"
              >
                {checkout.isPending ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                ) : (
                  <BadgeDollarSign aria-hidden="true" className="size-4" />
                )}
                {checkout.isPending
                  ? "Đang chuẩn bị thanh toán…"
                  : "Tiếp tục bằng ví"}
              </button>
              {checkout.isError ? (
                <p
                  className="mt-2 text-sm font-semibold text-red-700"
                  role="alert"
                >
                  Chưa thể tải khoản thanh toán bằng ví. Vui lòng thử lại; hệ
                  thống sẽ không tạo trùng giao dịch.
                </p>
              ) : null}
            </>
          ) : activeOrder.isPending || obligation.isPending ? (
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin"
              />
              Đang tải khoản phí…
            </p>
          ) : (
            <p className="mt-2 text-sm font-semibold" role="alert">
              Khoản phí chưa sẵn sàng. Vui lòng tải lại hoặc liên hệ hỗ trợ và
              cung cấp mã hồ sơ.
            </p>
          )}
        </div>
      </section>
    );
  }

  if (dossierStatus !== "APPROVED") return null;

  return (
    <section className="dossier-payment-notice dossier-payment-notice--action rounded-2xl p-5">
      <div className="flex items-start gap-3">
        <BadgeDollarSign
          aria-hidden="true"
          className="dossier-payment-notice__icon mt-0.5 size-5 shrink-0"
        />
        <div>
          <h2 className="font-bold">Hồ sơ đã được phê duyệt</h2>
          <p className="mt-1 text-sm leading-6">
            Bộ phận quản trị đang xác định mức phí. Khi yêu cầu được phát hành,
            bạn sẽ nhận thông báo kèm số tiền và đường dẫn thanh toán.
          </p>
        </div>
      </div>
    </section>
  );
}
