"use client";

import { WalletPayment } from "@/components/wallet/wallet-payment";
import { CheckoutVoucherSelector } from "@/components/vouchers/checkout-voucher-selector";
import Image from "next/image";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Copy,
  LoaderCircle,
  QrCode,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { paymentApi } from "@/lib/api/client";
import type { PaymentOrder } from "@/lib/api/types";
import { paymentKeys } from "@/lib/payments/query-keys";

const POLLING_STATUSES = new Set(["PENDING", "PROCESSING"]);
const statusLabels: Record<PaymentOrder["status"], string> = {
  PENDING: "Chờ thanh toán",
  PROCESSING: "Đang xác nhận",
  PAID: "Đã thanh toán",
  FAILED: "Chưa thành công",
  CANCELLED: "Đã hủy",
  EXPIRED: "Đã hết hạn",
  REFUNDED: "Đã hoàn tiền",
};

function money(order: PaymentOrder) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: order.currency,
    maximumFractionDigits: 0,
  }).format(order.amountMinor);
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function PaymentWorkspace({ orderId }: { orderId: string }) {
  return <PaymentWorkspaceContent key={orderId} orderId={orderId} />;
}

function PaymentWorkspaceContent({ orderId }: { orderId: string }) {
  const queryClient = useQueryClient();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [qrImageFailed, setQrImageFailed] = useState(false);
  const [copiedDescription, setCopiedDescription] = useState(false);
  const [pollStartedAt] = useState(() => Date.now());

  const order = useQuery({
    queryKey: paymentKeys.detail(orderId),
    queryFn: () => paymentApi.get(orderId),
    refetchInterval: ({ state }) =>
      state.data &&
      POLLING_STATUSES.has(state.data.status) &&
      Date.now() - pollStartedAt < 5 * 60_000
        ? 3_000
        : false,
  });
  const cancel = useMutation({
    mutationFn: () => paymentApi.cancel(orderId, cancelReason.trim()),
    onSuccess: (cancelledOrder) => {
      queryClient.setQueryData(paymentKeys.detail(orderId), cancelledOrder);
      setCancelOpen(false);
    },
  });

  if (order.isPending) {
    return (
      <div
        aria-busy="true"
        className="grid min-h-[26rem] place-items-center rounded-2xl border border-neutral-200 bg-white"
      >
        <span className="flex items-center gap-3 font-semibold text-neutral-600">
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          Đang kiểm tra lệnh thanh toán…
        </span>
      </div>
    );
  }
  if (order.error || !order.data) {
    return (
      <div
        className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800"
        role="alert"
      >
        <p>Không thể tải trạng thái thanh toán.</p>
        <button
          className="mt-4 min-h-11 rounded-lg border border-red-300 px-4 text-sm font-bold"
          onClick={() => void order.refetch()}
          type="button"
        >
          Thử lại
        </button>
        <Link
          className="ml-3 inline-flex min-h-11 items-center text-sm font-bold underline"
          href="/help/huong-dan-theo-doi-ho-so"
        >
          Hướng dẫn kiểm tra phí hồ sơ
        </Link>
      </div>
    );
  }

  const payment = order.data;
  const paid = payment.status === "PAID";
  const zeroFee = paid && payment.amountMinor === 0;
  const refunded = payment.status === "REFUNDED";
  const stopped = ["FAILED", "CANCELLED", "EXPIRED", "REFUNDED"].includes(
    payment.status,
  );

  return (
    <div className="payment-workspace mx-auto max-w-5xl space-y-6">
      <Link
        className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-neutral-500 hover:text-primary-700"
        href={`/dossiers/${payment.dossierId}`}
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Quay lại hồ sơ
      </Link>

      <section className="payment-workspace__surface overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        <div className="payment-workspace__hero border-b border-neutral-200 bg-neutral-950 px-5 py-6 text-white sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs tracking-[0.16em] text-primary-300">
                {payment.orderCode}
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                {zeroFee
                  ? "Đã xác nhận phí 0 ₫"
                  : paid
                    ? "Thanh toán thành công"
                    : refunded
                      ? "Khoản thanh toán đã được hoàn tiền"
                      : stopped
                        ? "Lần thanh toán chưa hoàn tất"
                        : payment.purpose === "SUBMISSION_FEE"
                          ? "Xác nhận phí nộp hồ sơ"
                          : "Xác nhận phí xác lập"}
              </h1>
            </div>
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold">
              {statusLabels[payment.status]}
            </span>
          </div>
        </div>

        <div className="payment-workspace__layout grid gap-8 p-5 sm:p-8 lg:grid-cols-[1fr_20rem]">
          <div className="space-y-6">
            {!paid &&
              !stopped &&
              !payment.providerOrderId &&
              payment.status === "PENDING" && (
                <CheckoutVoucherSelector
                  order
                  resourceId={payment.id}
                  serviceCode={
                    payment.purpose === "SUBMISSION_FEE"
                      ? "DOSSIER_SUBMISSION"
                      : "DOSSIER_APPROVAL"
                  }
                />
              )}
            {!paid &&
              !stopped &&
              !payment.providerOrderId &&
              payment.status === "PENDING" && <WalletPayment order={payment} />}
            <div>
              <p className="text-sm font-medium text-neutral-500">
                {zeroFee || stopped
                  ? "Số tiền của lệnh"
                  : paid
                    ? "Số tiền đã thanh toán"
                    : "Số tiền cần thanh toán"}
              </p>
              <p className="payment-workspace__amount mt-2 text-4xl font-bold tracking-[-0.04em] text-neutral-950">
                {money(payment)}
              </p>
              {!paid && !stopped ? (
                <p className="mt-2 text-sm text-neutral-500">
                  Hết hạn lúc {formatTime(payment.expiresAt)}
                </p>
              ) : null}
              {payment.description ? (
                <p className="mt-3 max-w-xl text-sm leading-6 text-neutral-600">
                  {payment.description}
                </p>
              ) : null}
            </div>

            {paid ? (
              <div
                className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950"
                role="status"
              >
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 size-6 shrink-0"
                />
                <div>
                  <h2 className="font-bold">Khoản phí đã được xác nhận</h2>
                  <p className="mt-1 text-sm leading-6 text-emerald-800">
                    {zeroFee
                      ? "Không cần chuyển tiền cho lệnh này. Khoản phí được xác nhận"
                      : "Thanh toán được ghi nhận"}
                    {payment.paidAt ? ` lúc ${formatTime(payment.paidAt)}` : ""}
                    {payment.purpose === "SUBMISSION_FEE"
                      ? ". Hồ sơ đã được tiếp nhận để kiểm tra và thẩm định. Bạn không cần nộp lại phí khi bổ sung hồ sơ."
                      : ". Tinh Hoa Việt đang chuẩn bị và phát hành bằng xác lập cho hồ sơ của bạn."}
                  </p>
                </div>
              </div>
            ) : stopped ? (
              <div
                className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900"
                role="alert"
              >
                <CircleAlert
                  aria-hidden="true"
                  className="mt-0.5 size-6 shrink-0"
                />
                <div>
                  <h2 className="font-bold">
                    {refunded
                      ? "Đã ghi nhận hoàn tiền"
                      : payment.status === "CANCELLED"
                        ? "Bạn đã hủy lần thanh toán này"
                        : payment.status === "EXPIRED"
                          ? "Lần thanh toán đã hết hạn"
                          : "Lần thanh toán chưa hoàn tất"}
                  </h2>
                  <p className="mt-1 text-sm leading-6">
                    {refunded
                      ? "Quay lại hồ sơ để kiểm tra nghĩa vụ phí hiện tại."
                      : "Quay lại hồ sơ để kiểm tra khoản phí. Nếu tiền đã bị trừ, hãy kiểm tra lệnh hiện tại trước khi thanh toán lại."}
                  </p>
                  <Link
                    className="mt-2 inline-flex min-h-11 items-center text-sm font-bold underline"
                    href="/help/huong-dan-theo-doi-ho-so"
                  >
                    Hướng dẫn kiểm tra phí hồ sơ
                  </Link>
                </div>
              </div>
            ) : (
              <div
                className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950"
                role="status"
              >
                <Clock3 aria-hidden="true" className="mt-0.5 size-6 shrink-0" />
                <div>
                  <h2 className="font-bold">Đang chờ xác nhận</h2>
                  <p className="mt-1 text-sm leading-6 text-amber-800">
                    Giao dịch đang chờ xác nhận. Nếu tiền đã bị trừ, đừng thanh
                    toán lần nữa; hãy kiểm tra trạng thái tại đây trước khi bắt
                    đầu lần mới.
                  </p>
                  <button
                    className="mt-3 min-h-11 text-sm font-bold underline underline-offset-4"
                    onClick={() => void order.refetch()}
                    type="button"
                  >
                    Kiểm tra trạng thái ngay
                  </button>
                </div>
              </div>
            )}

            {!paid && !stopped ? (
              <div className="grid gap-3 sm:flex sm:flex-wrap">
                <Button onClick={() => setCancelOpen(true)} variant="outline">
                  Hủy lần thanh toán
                </Button>
              </div>
            ) : null}
          </div>

          <aside className="payment-workspace__aside space-y-4">
            <div className="payment-workspace__info rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
              {payment.qrPayload && !paid && !stopped && !qrImageFailed ? (
                <>
                  <QrCode
                    aria-hidden="true"
                    className="size-10 text-neutral-900"
                  />
                  <h2 className="mt-4 font-bold">Chuyển khoản bằng mã QR</h2>
                  <p className="mt-2 text-sm leading-6 text-neutral-500">
                    Mở ứng dụng ngân hàng và quét mã QR để chuyển khoản.
                  </p>
                  <div className="mt-4 flex justify-center rounded-xl bg-white p-4">
                    <Image
                      unoptimized
                      alt="Mã QR thanh toán"
                      className="h-56 w-56 max-w-full object-contain"
                      height={224}
                      onError={() => setQrImageFailed(true)}
                      src={`/api/v1/payment-orders/${encodeURIComponent(orderId)}/qr`}
                      width={224}
                    />
                  </div>
                  <p className="mt-3 text-center text-xs text-neutral-500">
                    Kiểm tra đúng số tiền và đơn vị nhận trước khi xác nhận.
                  </p>
                </>
              ) : (
                <>
                  <ReceiptText
                    aria-hidden="true"
                    className="size-10 text-neutral-900"
                  />
                  <h2 className="mt-4 font-bold">Thông tin thanh toán</h2>
                  <p className="mt-2 text-sm leading-6 text-neutral-500">
                    Mã tham chiếu: {payment.orderCode}
                  </p>
                  {!paid && !stopped ? (
                    <p
                      className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
                      role="alert"
                    >
                      Không tải được mã QR. Hãy làm mới trạng thái hoặc liên hệ
                      hỗ trợ trước khi chuyển khoản.
                    </p>
                  ) : null}
                </>
              )}
              {!paid &&
              !stopped &&
              (payment.bankAccountNumber || payment.bankAccountName) ? (
                <div className="mt-4 space-y-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm">
                  <div className="flex items-center gap-2 font-bold text-neutral-900">
                    <Building2 aria-hidden="true" className="size-4" />
                    Thông tin nhận tiền
                  </div>
                  {payment.bankAccountName ? (
                    <p className="text-neutral-700">
                      {payment.bankAccountName}
                    </p>
                  ) : null}
                  {payment.bankAccountNumber ? (
                    <p className="break-all font-mono font-semibold text-neutral-900">
                      {payment.bankAccountNumber}
                    </p>
                  ) : null}
                  {payment.bankBin ? (
                    <p className="text-neutral-600">
                      Mã ngân hàng: {payment.bankBin}
                    </p>
                  ) : null}
                  {payment.transferDescription ? (
                    <div>
                      <p className="text-xs text-neutral-500">
                        Nội dung chuyển khoản
                      </p>
                      <p className="break-words font-mono font-semibold text-neutral-900">
                        {payment.transferDescription}
                      </p>
                      <button
                        className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-primary-700 underline underline-offset-4"
                        onClick={async () => {
                          setCopiedDescription(false);
                          try {
                            await navigator.clipboard.writeText(
                              payment.transferDescription ?? "",
                            );
                            setCopiedDescription(true);
                          } catch {
                            setCopiedDescription(false);
                          }
                        }}
                        type="button"
                      >
                        <Copy aria-hidden="true" className="size-4" />
                        {copiedDescription
                          ? "Đã sao chép"
                          : "Sao chép nội dung"}
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
            <div className="flex gap-3 rounded-2xl border border-neutral-200 p-4 text-sm text-neutral-600">
              <ShieldCheck
                aria-hidden="true"
                className="size-5 shrink-0 text-primary-700"
              />
              Tinh Hoa Việt không yêu cầu mật khẩu hay mã xác nhận ngân hàng của
              bạn.
            </div>
          </aside>
        </div>
      </section>
      <ConfirmationDialog
        confirmLabel="Xác nhận hủy"
        confirmDisabled={cancelReason.trim().length < 5}
        description="Lần thanh toán chưa hoàn tất sẽ được hủy. Hồ sơ quay lại trạng thái đã duyệt để bạn kiểm tra trước khi thanh toán lại."
        isPending={cancel.isPending}
        onCancel={() => setCancelOpen(false)}
        onConfirm={() => cancel.mutate()}
        open={cancelOpen}
        title="Hủy lần thanh toán này?"
      >
        <label className="mt-4 block text-sm font-bold text-neutral-800">
          Lý do hủy
          <textarea
            className="mt-2 min-h-24 w-full resize-y rounded-lg border border-neutral-300 bg-white p-3 font-normal text-neutral-950 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            data-dialog-initial-focus
            maxLength={500}
            minLength={5}
            onChange={(event) => setCancelReason(event.target.value)}
            placeholder="Ví dụ: Tôi cần kiểm tra lại thông tin hồ sơ"
            required
            value={cancelReason}
          />
        </label>
        {cancel.isError ? (
          <p className="mt-3 text-sm font-semibold text-red-700" role="alert">
            Chưa thể hủy lệnh. Có thể khoản thanh toán đã được xử lý; vui lòng
            tải lại trạng thái.
          </p>
        ) : null}
      </ConfirmationDialog>
    </div>
  );
}
