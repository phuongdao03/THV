import { describe, expect, it } from "vitest";

import type { NotificationItem } from "@/lib/api/types";

import {
  formatNotificationTime,
  presentNotification,
} from "./notification-presentation";

const base: NotificationItem = {
  id: "notification-1",
  type: "review.assignment_created",
  title: "Phân công thẩm định",
  body: "Bạn có một hồ sơ mới.",
  data: { actionPath: "/reviews/assignment-1" },
  readAt: null,
  createdAt: "2026-08-27T10:00:00.000Z",
};

describe("notification presentation", () => {
  it("opens the supplement section from a saved dossier notification", () => {
    expect(
      presentNotification({
        ...base,
        type: "dossier.supplement_requested",
        data: { actionPath: "/dossiers/dossier-1?source=notice" },
      }).actionPath,
    ).toBe("/dossiers/dossier-1?source=notice&section=supplements");
  });

  it("identifies new vouchers and approaching expiry", () => {
    expect(
      presentNotification({ ...base, type: "voucher.issued" }),
    ).toMatchObject({ groupLabel: "Ưu đãi của bạn", tone: "success" });
    expect(
      presentNotification({ ...base, type: "voucher.expiring" }),
    ).toMatchObject({ groupLabel: "Ưu đãi sắp hết hạn", tone: "warning" });
  });
  it("routes existing submitted-dossier notifications to the admin queue", () => {
    expect(
      presentNotification(
        {
          ...base,
          type: "dossier.submitted",
          data: { dossier_id: "dossier-1", actionPath: "/dossiers/dossier-1" },
        },
        { adminDossierLinks: true },
      ).actionPath,
    ).toBe("/admin/reviews/dossier-1");
  });

  it("routes existing completed-review notifications to the admin report", () => {
    expect(
      presentNotification(
        {
          ...base,
          type: "review.completed",
          data: { dossier_id: "dossier-1", actionPath: "/dossiers/dossier-1" },
        },
        { adminDossierLinks: true },
      ).actionPath,
    ).toBe("/admin/reviews/dossier-1");
  });

  it("routes assistance requests to the admin review workspace", () => {
    expect(
      presentNotification(
        {
          ...base,
          type: "review.assistance_requested",
          data: { dossier_id: "dossier-1" },
        },
        { adminDossierLinks: true },
      ),
    ).toMatchObject({
      actionLabel: "Xử lý yêu cầu",
      actionPath: "/admin/reviews/dossier-1",
      tone: "warning",
    });
  });

  it("repairs historical certificate notifications without an action path", () => {
    expect(
      presentNotification({
        ...base,
        type: "certificate.issued",
        data: { certificate_id: "certificate-1" },
      }).actionPath,
    ).toBe("/certificates/certificate-1");
  });

  it("maps a reviewer job to a safe internal action", () => {
    expect(presentNotification(base)).toMatchObject({
      actionLabel: "Bắt đầu thẩm định",
      actionPath: "/reviews/assignment-1",
      groupLabel: "Công việc mới",
    });
  });

  it("rejects external and protocol-relative action paths", () => {
    expect(
      presentNotification({
        ...base,
        data: { actionPath: "https://evil.test" },
      }).actionPath,
    ).toBeNull();
    expect(
      presentNotification({ ...base, data: { actionPath: "//evil.test" } })
        .actionPath,
    ).toBeNull();
    expect(
      presentNotification({
        ...base,
        data: { actionPath: "/\\evil.test/path" },
      }).actionPath,
    ).toBeNull();
    expect(
      presentNotification({
        ...base,
        data: { actionPath: "javascript:alert(1)" },
      }).actionPath,
    ).toBeNull();
  });

  it("labels community notifications and preserves their safe internal actions", () => {
    expect(
      presentNotification({
        ...base,
        type: "COMMUNITY_REPLY",
        data: {
          actionPath: "/community/posts/lang-nghe-xua#community-comments-title",
        },
      }),
    ).toMatchObject({
      actionLabel: "Xem phản hồi",
      groupLabel: "Cộng đồng",
      actionPath: "/community/posts/lang-nghe-xua#community-comments-title",
    });
  });

  it("routes removed-post notifications to the owner's post list", () => {
    expect(
      presentNotification({
        ...base,
        type: "COMMUNITY_POST_REMOVED",
        data: {
          postId: "post-1",
          actionPath: "/community/mine",
        },
      }),
    ).toMatchObject({
      actionLabel: "Xem bài viết của tôi",
      groupLabel: "Cộng đồng",
      actionPath: "/community/mine",
      tone: "warning",
    });
  });

  it("labels community mention notifications", () => {
    expect(
      presentNotification({
        ...base,
        type: "COMMUNITY_MENTION",
        data: { actionPath: "/community/posts/lang-nghe-xua" },
      }),
    ).toMatchObject({
      actionLabel: "Xem nội dung",
      groupLabel: "Được nhắc đến",
      actionPath: "/community/posts/lang-nghe-xua",
    });
  });

  it("presents the payment-to-signing lifecycle with direct actions", () => {
    expect(
      presentNotification({
        ...base,
        type: "PAYMENT_REQUEST_ISSUED",
        data: { actionPath: "/payments/order-1" },
      }),
    ).toMatchObject({
      actionLabel: "Thanh toán ngay",
      actionPath: "/payments/order-1",
      groupLabel: "Thanh toán",
      tone: "action",
    });

    expect(
      presentNotification({
        ...base,
        type: "DOSSIER_READY_FOR_BLOCKCHAIN",
        data: { actionPath: "/blockchain" },
      }),
    ).toMatchObject({
      actionLabel: "Xem bằng xác lập cần ký",
      actionPath: "/blockchain",
      groupLabel: "Bằng xác lập",
      tone: "action",
    });
  });

  it.each(["paymentOrderId", "payment_order_id"])(
    "recovers an older fee request with %s",
    (key) => {
      expect(
        presentNotification({
          ...base,
          type: "PAYMENT_REQUEST_ISSUED",
          data: { [key]: "order-1" },
        }).actionPath,
      ).toBe("/payments/order-1");
    },
  );

  it("uses the supplied workflow destination for a confirmed payment", () => {
    expect(
      presentNotification({
        ...base,
        type: "PAYMENT_CONFIRMED",
        data: { paymentOrderId: "order-1", actionPath: "/dossiers/dossier-1" },
      }).actionPath,
    ).toBe("/dossiers/dossier-1");
  });

  it("formats recent times for quick scanning", () => {
    expect(
      formatNotificationTime(
        "2026-08-27T09:58:00.000Z",
        Date.parse("2026-08-27T10:00:00.000Z"),
      ),
    ).toBe("2 phút trước");
  });
});
