import type { NotificationItem } from "@/lib/api/types";

export type NotificationTone = "action" | "success" | "warning" | "info";

export interface NotificationPresentation {
  actionLabel: string;
  actionPath: string | null;
  groupLabel: string;
  tone: NotificationTone;
}

const EVENT_PRESENTATION: Record<
  string,
  Omit<NotificationPresentation, "actionPath">
> = {
  "voucher.issued": {
    actionLabel: "Xem ưu đãi",
    groupLabel: "Ưu đãi của bạn",
    tone: "success",
  },
  "voucher.expiring": {
    actionLabel: "Xem ưu đãi sắp hết hạn",
    groupLabel: "Ưu đãi sắp hết hạn",
    tone: "warning",
  },
  "admin.announcement": {
    actionLabel: "Xem thông báo",
    groupLabel: "Từ quản trị hệ thống",
    tone: "info",
  },
  "dossier.submitted": {
    actionLabel: "Xem hồ sơ",
    groupLabel: "Hồ sơ",
    tone: "info",
  },
  "dossier.supplement_requested": {
    actionLabel: "Bổ sung hồ sơ",
    groupLabel: "Cần xử lý",
    tone: "warning",
  },
  "review.assignment_created": {
    actionLabel: "Bắt đầu thẩm định",
    groupLabel: "Công việc mới",
    tone: "action",
  },
  "review.completed": {
    actionLabel: "Xem kết quả",
    groupLabel: "Thẩm định",
    tone: "success",
  },
  "review.assistance_requested": {
    actionLabel: "Xử lý yêu cầu",
    groupLabel: "Cần phối hợp",
    tone: "warning",
  },
  "review.assistance_resolved": {
    actionLabel: "Xem phản hồi",
    groupLabel: "Thẩm định",
    tone: "info",
  },
  WORK_TASK_ASSIGNED: {
    actionLabel: "Mở công việc",
    groupLabel: "Công việc",
    tone: "action",
  },
  WORK_ALLOCATION_ASSIGNED: {
    actionLabel: "Mở công việc",
    groupLabel: "Công việc",
    tone: "action",
  },
  "certificate.issued": {
    actionLabel: "Xem bằng xác lập",
    groupLabel: "Bằng xác lập",
    tone: "success",
  },
  "certificate.revoked": {
    actionLabel: "Xem chi tiết",
    groupLabel: "Bằng xác lập",
    tone: "warning",
  },
  "blockchain.anchored": {
    actionLabel: "Xem xác lập",
    groupLabel: "Bằng xác lập",
    tone: "success",
  },
  "content_report.created": {
    actionLabel: "Kiểm tra nội dung",
    groupLabel: "Cần xử lý",
    tone: "warning",
  },
  "staff.reviewer_invited": {
    actionLabel: "Xem lời mời",
    groupLabel: "Quyền kiểm duyệt",
    tone: "action",
  },
  "staff.data_manager_invited": {
    actionLabel: "Xem lời mời",
    groupLabel: "Quyền quản lý dữ liệu",
    tone: "action",
  },
  PAYMENT_REQUEST_ISSUED: {
    actionLabel: "Thanh toán ngay",
    groupLabel: "Thanh toán",
    tone: "action",
  },
  PAYMENT_WAIVED: {
    actionLabel: "Xem hồ sơ",
    groupLabel: "Thanh toán",
    tone: "success",
  },
  PAYMENT_CONFIRMED: {
    actionLabel: "Xem tiến trình",
    groupLabel: "Thanh toán",
    tone: "success",
  },
  DOSSIER_READY_FOR_BLOCKCHAIN: {
    actionLabel: "Xem bằng xác lập cần ký",
    groupLabel: "Bằng xác lập",
    tone: "action",
  },
  HR_ATTENDANCE_LOCATION_REVIEW_REQUIRED: {
    actionLabel: "Xem yêu cầu xác minh vị trí",
    groupLabel: "Chấm công",
    tone: "warning",
  },
  COMMUNITY_COMMENT: {
    actionLabel: "Xem bình luận",
    groupLabel: "Cộng đồng",
    tone: "action",
  },
  COMMUNITY_REPLY: {
    actionLabel: "Xem phản hồi",
    groupLabel: "Cộng đồng",
    tone: "action",
  },
  COMMUNITY_MENTION: {
    actionLabel: "Xem nội dung",
    groupLabel: "Được nhắc đến",
    tone: "action",
  },
  COMMUNITY_FOLLOW: {
    actionLabel: "Xem thành viên",
    groupLabel: "Cộng đồng",
    tone: "info",
  },
  COMMUNITY_POST_LIKED: {
    actionLabel: "Xem bài viết",
    groupLabel: "Cộng đồng",
    tone: "info",
  },
  COMMUNITY_POST_PUBLISHED: {
    actionLabel: "Xem bài viết",
    groupLabel: "Cộng đồng",
    tone: "success",
  },
  COMMUNITY_POST_REJECTED: {
    actionLabel: "Chỉnh sửa bài viết",
    groupLabel: "Cộng đồng",
    tone: "warning",
  },
  COMMUNITY_POST_REMOVED: {
    actionLabel: "Xem bài viết của tôi",
    groupLabel: "Cộng đồng",
    tone: "warning",
  },
};

const INTERNAL_BASE = "https://app.invalid";

function safeInternalPath(
  value: unknown,
  openSupplements = false,
): string | null {
  if (typeof value !== "string") return null;
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(value)
  )
    return null;
  try {
    const parsed = new URL(value, INTERNAL_BASE);
    if (parsed.origin !== INTERNAL_BASE || !parsed.pathname.startsWith("/")) {
      return null;
    }
    if (openSupplements && /^\/dossiers\/[\w-]+\/?$/.test(parsed.pathname)) {
      parsed.searchParams.set("section", "supplements");
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}

export function presentNotification(
  item: NotificationItem,
  options: { adminDossierLinks?: boolean } = {},
): NotificationPresentation {
  const configured = EVENT_PRESENTATION[item.type] ?? {
    actionLabel: "Xem thông báo",
    groupLabel: "Cập nhật",
    tone: "info" as const,
  };
  const submittedDossierId =
    options.adminDossierLinks &&
    [
      "dossier.submitted",
      "review.completed",
      "review.assistance_requested",
    ].includes(item.type)
      ? (item.data.dossierId ?? item.data.dossier_id)
      : null;
  const certificateId = ["certificate.issued", "certificate.revoked"].includes(
    item.type,
  )
    ? (item.data.certificateId ?? item.data.certificate_id)
    : null;
  const feeOrderId =
    item.type === "PAYMENT_REQUEST_ISSUED"
      ? (item.data.paymentOrderId ?? item.data.payment_order_id)
      : null;
  const feePath =
    typeof feeOrderId === "string" && /^[\w-]+$/.test(feeOrderId)
      ? `/payments/${feeOrderId}`
      : null;
  const actionPath =
    typeof submittedDossierId === "string"
      ? `/admin/reviews/${encodeURIComponent(submittedDossierId)}`
      : typeof certificateId === "string"
        ? `/certificates/${encodeURIComponent(certificateId)}`
        : (safeInternalPath(
            item.data.actionPath,
            item.type === "dossier.supplement_requested",
          ) ?? feePath);
  return {
    ...configured,
    actionPath,
  };
}

export function formatNotificationTime(
  value: string,
  now = Date.now(),
): string {
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return "";
  const elapsedMinutes = Math.max(0, Math.floor((now - timestamp) / 60_000));
  if (elapsedMinutes < 1) return "Vừa xong";
  if (elapsedMinutes < 60) return `${elapsedMinutes} phút trước`;
  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return `${elapsedHours} giờ trước`;
  const elapsedDays = Math.floor(elapsedHours / 24);
  if (elapsedDays < 7) return `${elapsedDays} ngày trước`;
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(timestamp));
}
