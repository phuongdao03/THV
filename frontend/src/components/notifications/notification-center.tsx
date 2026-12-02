"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Bell,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Inbox,
} from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

import {
  ApiError,
  notificationApi,
  staffInvitationsApi,
} from "@/lib/api/client";
import type { NotificationItem } from "@/lib/api/types";
import { useAuthUser } from "@/lib/auth/user-context";
import { notificationKeys } from "@/lib/notification-query-keys";

import {
  formatNotificationTime,
  presentNotification,
} from "./notification-presentation";

const PAGE_SIZE = 12;
const subscribeToHydration = () => () => undefined;
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function NotificationCenter() {
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    clientSnapshot,
    serverSnapshot,
  );
  // The header may have cached counts before this streamed page hydrates.
  // Render the same loading state on the server and first client render.
  if (!hydrated)
    return (
      <section role="status" className="p-6" aria-label="Đang tải thông báo">
        Đang tải thông báo…
      </section>
    );
  return <NotificationInbox />;
}

function NotificationInbox() {
  const user = useAuthUser();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const notifications = useQuery({
    queryKey: notificationKeys.list(user?.id, page, unreadOnly),
    queryFn: () => notificationApi.list(page, PAGE_SIZE, unreadOnly),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });
  const unread = useQuery({
    queryKey: notificationKeys.unread(user?.id),
    queryFn: notificationApi.unreadCount,
    staleTime: 30_000,
  });
  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };
  const markRead = useMutation({
    mutationFn: notificationApi.markRead,
    onSuccess: refresh,
  });
  const markAllRead = useMutation({
    mutationFn: notificationApi.markAllRead,
    onSuccess: refresh,
  });
  const decideInvitation = useMutation<
    { status: "ACCEPTED" | "DECLINED" },
    Error,
    { invitationId: string; decision: "accept" | "decline" }
  >({
    mutationFn: async ({
      invitationId,
      decision,
    }: {
      invitationId: string;
      decision: "accept" | "decline";
    }) => {
      const result =
        decision === "accept"
          ? await staffInvitationsApi.accept(invitationId)
          : await staffInvitationsApi.decline(invitationId);
      return { status: result.status };
    },
    onSuccess: async (_, variables) => {
      await refresh();
      if (variables.decision === "accept") {
        await queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      }
    },
  });
  const total = notifications.data?.meta.total ?? 0;
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageUnavailable = !notifications.isPlaceholderData && page > lastPage;

  function selectFilter(nextUnreadOnly: boolean) {
    setUnreadOnly(nextUnreadOnly);
    setPage(1);
  }

  function openItem(item: NotificationItem) {
    if (!item.readAt) markRead.mutate(item.id);
  }

  return (
    <div className="notification-center">
      <header className="notification-center__hero">
        <div>
          <p className="notification-center__eyebrow">
            <Bell
              aria-hidden="true"
              className="size-4"
              focusable="false"
              strokeWidth={1.75}
            />
            Trung tâm cập nhật
          </p>
          <h1>Thông báo của bạn</h1>
          <p>
            Cập nhật về hồ sơ, ưu đãi và các hoạt động liên quan đến tài khoản
            của bạn.
          </p>
        </div>
        <div
          className="notification-center__summary"
          aria-label="Tóm tắt thông báo"
        >
          <strong>
            {unread.isPending ? "—" : (unread.data?.unreadCount ?? 0)}
          </strong>
          <span>chưa đọc</span>
        </div>
      </header>

      <section
        className="notification-center__workspace"
        aria-busy={notifications.isFetching}
      >
        {(markRead.isError || markAllRead.isError) && (
          <p role="alert" className="notification-center__feedback">
            Chưa cập nhật được trạng thái đã đọc. Bạn có thể thử lại; thông báo
            vẫn được giữ nguyên.
          </p>
        )}
        <div className="notification-center__toolbar">
          <div
            aria-label="Lọc thông báo"
            className="notification-center__filters"
          >
            <button
              aria-pressed={!unreadOnly}
              className={!unreadOnly ? "is-active" : ""}
              onClick={() => selectFilter(false)}
              type="button"
            >
              Tất cả
            </button>
            <button
              aria-pressed={unreadOnly}
              className={unreadOnly ? "is-active" : ""}
              onClick={() => selectFilter(true)}
              type="button"
            >
              Chưa đọc
              {(unread.data?.unreadCount ?? 0) > 0 ? (
                <span>{unread.data?.unreadCount}</span>
              ) : null}
            </button>
          </div>
          {(unread.data?.unreadCount ?? 0) > 0 ? (
            <button
              className="notification-center__read-all"
              disabled={markAllRead.isPending}
              onClick={() => markAllRead.mutate()}
              type="button"
            >
              <CheckCheck
                aria-hidden="true"
                className="size-4"
                focusable="false"
                strokeWidth={1.75}
              />
              Đánh dấu tất cả đã đọc
            </button>
          ) : null}
        </div>

        {notifications.isPending ? (
          <p className="notification-center__state" role="status">
            Đang tải thông báo…
          </p>
        ) : null}
        {notifications.isError ? (
          <div className="notification-center__state" role="alert">
            <Inbox aria-hidden="true" />
            <h2>Chưa thể tải thông báo</h2>
            <p>Vui lòng kiểm tra kết nối và thử lại.</p>
            <button onClick={() => notifications.refetch()} type="button">
              Thử lại
            </button>
            <Link
              className="inline-flex min-h-11 items-center text-sm font-bold underline"
              href="/help/huong-dan-theo-doi-ho-so"
            >
              Hướng dẫn theo dõi hồ sơ
            </Link>
          </div>
        ) : null}
        {notifications.data?.data.length === 0 ? (
          <div className="notification-center__state">
            <Bell aria-hidden="true" focusable="false" strokeWidth={1.75} />
            {pageUnavailable ? (
              <>
                <h2>Trang này không còn thông báo.</h2>
                <button onClick={() => setPage(lastPage)} type="button">
                  Về trang {lastPage}
                </button>
              </>
            ) : (
              <>
                <h2>
                  {unreadOnly
                    ? "Bạn đã đọc hết thông báo"
                    : "Chưa có thông báo"}
                </h2>
                <p>
                  {unreadOnly
                    ? "Các cập nhật mới cần chú ý sẽ xuất hiện tại đây."
                    : "Khi hồ sơ hoặc công việc thay đổi, bạn sẽ nhận được cập nhật tại đây."}
                </p>
              </>
            )}
          </div>
        ) : null}

        <div className="notification-center__list">
          {notifications.data?.data.map((item) => {
            const presentation = presentNotification(item, {
              adminDossierLinks: user?.roles.includes("SUPER_ADMIN") ?? false,
            });
            const invitationId =
              ["staff.reviewer_invited", "staff.data_manager_invited"].includes(
                item.type,
              ) && typeof item.data.invitationId === "string"
                ? item.data.invitationId
                : null;
            const invitedRoleLabel =
              item.data.role === "DATA_MANAGER"
                ? "Chuyên viên quản lý dữ liệu"
                : "Người kiểm duyệt";
            if (invitationId) {
              const decision =
                item.data.decision === "ACCEPTED" ||
                item.data.decision === "DECLINED" ||
                item.data.decision === "REVOKED" ||
                item.data.decision === "REPLACED"
                  ? item.data.decision
                  : null;
              return (
                <article
                  className={`notification-center__item${item.readAt ? "" : " is-unread"}`}
                  key={item.id}
                >
                  <span
                    aria-hidden="true"
                    className="notification-center__indicator notification-center__indicator--action"
                  />
                  <span className="notification-center__content">
                    <span className="notification-center__meta">
                      {presentation.groupLabel} ·{" "}
                      {formatNotificationTime(item.createdAt)}
                    </span>
                    <strong>{item.title}</strong>
                    <span>{item.body}</span>
                    {decideInvitation.isError ? (
                      <span className="mt-2 text-sm text-red-700" role="alert">
                        {decideInvitation.error instanceof ApiError
                          ? decideInvitation.error.message
                          : "Không thể xử lý lời mời. Vui lòng thử lại."}
                      </span>
                    ) : null}
                    {decision ? (
                      <span className="mt-3 text-sm font-bold text-emerald-700">
                        {decision === "ACCEPTED"
                          ? "Bạn đã chấp nhận lời mời."
                          : decision === "DECLINED"
                            ? "Bạn đã từ chối lời mời."
                            : "Lời mời này không còn hiệu lực."}
                      </span>
                    ) : (
                      <span className="mt-3 flex flex-wrap gap-2">
                        <button
                          className="min-h-10 rounded-lg bg-neutral-950 px-4 text-sm font-bold text-white disabled:opacity-50"
                          disabled={decideInvitation.isPending}
                          onClick={() =>
                            decideInvitation.mutate({
                              invitationId,
                              decision: "accept",
                            })
                          }
                          type="button"
                        >
                          Chấp nhận và trở thành {invitedRoleLabel}
                        </button>
                        <button
                          className="min-h-10 rounded-lg border border-neutral-300 px-4 text-sm font-bold disabled:opacity-50"
                          disabled={decideInvitation.isPending}
                          onClick={() =>
                            decideInvitation.mutate({
                              invitationId,
                              decision: "decline",
                            })
                          }
                          type="button"
                        >
                          Từ chối
                        </button>
                      </span>
                    )}
                  </span>
                </article>
              );
            }
            const inner = (
              <>
                <span
                  aria-hidden="true"
                  className={`notification-center__indicator notification-center__indicator--${presentation.tone}`}
                />
                <span className="notification-center__content">
                  <span className="notification-center__meta">
                    {presentation.groupLabel} ·{" "}
                    {formatNotificationTime(item.createdAt)}
                  </span>
                  <strong>{item.title}</strong>
                  <span>{item.body}</span>
                </span>
                <span className="notification-center__action">
                  {presentation.actionLabel}
                  <ChevronRight
                    aria-hidden="true"
                    className="size-4"
                    focusable="false"
                    strokeWidth={1.75}
                  />
                </span>
              </>
            );
            const className = `notification-center__item${item.readAt ? "" : " is-unread"}`;
            return presentation.actionPath ? (
              <Link
                className={className}
                href={presentation.actionPath}
                key={item.id}
                onClick={() => openItem(item)}
              >
                {inner}
              </Link>
            ) : (
              <button
                className={className}
                key={item.id}
                onClick={() => openItem(item)}
                type="button"
              >
                {inner}
              </button>
            );
          })}
        </div>

        {total > PAGE_SIZE && !pageUnavailable ? (
          <nav
            aria-label="Phân trang thông báo"
            className="notification-center__pagination"
          >
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              type="button"
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
              Trước
            </button>
            <span>
              Trang {page} / {lastPage}
            </span>
            <button
              disabled={page >= lastPage}
              onClick={() => setPage(page + 1)}
              type="button"
            >
              Sau
              <ChevronRight
                aria-hidden="true"
                className="size-4"
                focusable="false"
                strokeWidth={1.75}
              />
            </button>
          </nav>
        ) : null}
      </section>
    </div>
  );
}
