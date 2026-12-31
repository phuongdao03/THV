"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Bookmark, Heart, Share2 } from "lucide-react";
import { useState } from "react";

import { CommunityPostImages } from "@/components/community/community-post-images";
import { CommunityRelatedWorkLink } from "@/components/community/community-related-work-link";
import { CommunityUserIdentity } from "@/components/community/community-user-identity";
import { IntentLink } from "@/components/ui/intent-link";
import { communityApi } from "@/lib/api/client";
import { useAuthUser } from "@/lib/auth/user-context";
import type {
  CommunityPageResponse,
  CommunityPostSummary,
} from "@/lib/api/community-types";

export function CommunityPostCard(props: {
  post: CommunityPostSummary;
  editorial?: boolean;
}) {
  const user = useAuthUser();
  const viewerKey = user?.id ?? "anonymous";
  const interactionKey = `${props.post.id}:${viewerKey}:${props.post.likeCount}:${props.post.viewerHasLiked}:${props.post.viewerHasBookmarked}`;
  return (
    <CommunityPostCardContent
      {...props}
      authenticated={Boolean(user)}
      key={interactionKey}
      viewerKey={viewerKey}
    />
  );
}

function CommunityPostCardContent({
  post,
  authenticated,
  viewerKey,
  editorial = false,
}: {
  post: CommunityPostSummary;
  authenticated: boolean;
  viewerKey: string;
  editorial?: boolean;
}) {
  const queryClient = useQueryClient();
  const [liked, setLiked] = useState(post.viewerHasLiked);
  const [bookmarked, setBookmarked] = useState(post.viewerHasBookmarked);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [shareMessage, setShareMessage] = useState("");
  const [shareFallback, setShareFallback] = useState(false);
  const like = useMutation({
    mutationFn: () =>
      liked ? communityApi.unlikePost(post.id) : communityApi.likePost(post.id),
    onSuccess: (result) => {
      setLiked(result.isLiked);
      setLikeCount(result.likeCount);
      updatePostCaches(queryClient, post, viewerKey, {
        likeCount: result.likeCount,
        viewerHasLiked: result.isLiked,
      });
    },
  });
  const bookmark = useMutation({
    mutationFn: () =>
      bookmarked
        ? communityApi.unbookmarkPost(post.id)
        : communityApi.bookmarkPost(post.id),
    onSuccess: (result) => {
      setBookmarked(result.isBookmarked);
      updatePostCaches(queryClient, post, viewerKey, {
        viewerHasBookmarked: result.isBookmarked,
      });
      void queryClient.invalidateQueries({
        queryKey: ["community", "bookmarks"],
        predicate: ({ queryKey }) => queryKey[3] === viewerKey,
      });
    },
  });
  const displayedLiked = like.isPending ? !liked : liked;
  const displayedLikeCount = like.isPending
    ? Math.max(0, likeCount + (liked ? -1 : 1))
    : likeCount;

  async function sharePost() {
    const url = `${window.location.origin}/community/posts/${encodeURIComponent(post.slug)}`;
    setShareMessage("");
    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, url });
      } catch {
        /* User cancelled the native share sheet. */
      }
      return;
    }
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        setShareMessage("Đã sao chép liên kết bài viết.");
      } catch {
        setShareFallback(true);
      }
      return;
    }
    setShareFallback(true);
  }

  const postHref = `/community/posts/${encodeURIComponent(post.slug)}`;
  return (
    <article
      className={
        editorial
          ? "group flex min-w-0 flex-col py-5 sm:py-6"
          : "group flex h-full min-w-0 flex-col overflow-hidden rounded-[var(--radius-surface)] border border-[var(--theme-border)] bg-[var(--theme-surface)] shadow-sm"
      }
    >
      {!editorial ? (
        <CommunityPostImages
          images={post.images ?? []}
          postSlug={post.slug}
          postTitle={post.title}
          presentation="feed"
        />
      ) : null}
      <div
        className={
          editorial
            ? "flex min-w-0 flex-col"
            : "flex flex-1 flex-col p-4 sm:p-5"
        }
      >
        {editorial ? (
          <div className="mb-3">
            <CommunityUserIdentity size={36} user={post.author} />
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2 text-xs font-semibold text-[var(--theme-muted)]">
          <span className="rounded-full bg-[var(--theme-elevated)] px-2.5 py-1 text-[var(--theme-accent)]">
            {post.category.name}
          </span>
          <time dateTime={post.publishedAt}>
            {formatPublishedDate(post.publishedAt)}
          </time>
        </div>
        <h2 className="mt-3 line-clamp-2 break-words text-lg font-semibold leading-snug tracking-tight text-[var(--theme-text)] sm:text-xl">
          <IntentLink
            className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--theme-accent)] hover:text-[var(--theme-accent)]"
            href={postHref}
          >
            {post.title}
          </IntentLink>
        </h2>
        {post.excerpt ? (
          <p className="mt-2 line-clamp-2 whitespace-pre-wrap break-words text-sm leading-6 text-[var(--theme-muted)]">
            {post.excerpt}
          </p>
        ) : null}
        {!editorial ? (
          <IntentLink
            className="mt-1 inline-flex min-h-10 w-fit items-center text-sm font-bold text-[var(--theme-accent)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--theme-accent)]"
            href={postHref}
          >
            Xem thêm{" "}
            <span aria-hidden="true" className="ml-1">
              →
            </span>
          </IntentLink>
        ) : null}
        <CommunityRelatedWorkLink work={post.relatedWork} />
        {editorial && post.images?.length ? (
          <div className="mt-4 overflow-hidden rounded-xl">
            <CommunityPostImages
              images={post.images}
              postSlug={post.slug}
              postTitle={post.title}
              presentation="feed"
            />
          </div>
        ) : null}
        {!editorial ? (
          <div className="mt-auto flex items-center gap-3 border-t border-[var(--theme-border)] pt-4">
            <CommunityUserIdentity size={32} user={post.author} />
          </div>
        ) : null}
        <div
          aria-label="Tương tác bài viết"
          className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[var(--theme-border)] pt-3 sm:gap-2"
        >
          {authenticated ? (
            <>
              <button
                aria-label={`${displayedLiked ? "Bỏ thích" : "Thích"} bài viết (${displayedLikeCount})`}
                aria-pressed={displayedLiked}
                className={quickActionClass(displayedLiked)}
                disabled={like.isPending || bookmark.isPending}
                onClick={() => like.mutate()}
                type="button"
              >
                <Heart
                  aria-hidden="true"
                  className={displayedLiked ? "size-4 fill-current" : "size-4"}
                />
                <span className="sm:hidden">{displayedLikeCount} thích</span>
                <span className="hidden sm:inline">
                  {displayedLiked ? "Bỏ thích" : "Thích"} bài viết (
                  {displayedLikeCount})
                </span>
              </button>
              <button
                aria-label={bookmarked ? "Đã lưu" : "Lưu bài viết"}
                aria-pressed={bookmarked}
                className={quickActionClass(bookmarked)}
                disabled={like.isPending || bookmark.isPending}
                onClick={() => bookmark.mutate()}
                type="button"
              >
                <Bookmark
                  aria-hidden="true"
                  className={bookmarked ? "size-4 fill-current" : "size-4"}
                />
                <span className="sm:hidden">Lưu</span>
                <span className="hidden sm:inline">
                  {bookmarked ? "Đã lưu" : "Lưu bài viết"}
                </span>
              </button>
            </>
          ) : (
            <IntentLink
              className={quickActionClass(false)}
              href={`/login?next=${encodeURIComponent(postHref)}`}
            >
              Đăng nhập để tương tác
            </IntentLink>
          )}
          <IntentLink
            aria-label={`${post.commentCount} bình luận`}
            className={quickActionClass(false)}
            href={`${postHref}#community-comments-title`}
          >
            {post.commentCount} bình luận
          </IntentLink>
          <span className="hidden px-2 text-xs text-[var(--theme-muted)] sm:inline">
            {post.viewCount} lượt xem
          </span>
          <button
            aria-label="Chia sẻ bài viết"
            className={quickActionClass(false)}
            onClick={() => void sharePost()}
            type="button"
          >
            <Share2 aria-hidden="true" className="size-4" />
            <span className="sr-only sm:not-sr-only">Chia sẻ</span>
          </button>
          {shareMessage ? (
            <span className="text-xs text-[var(--theme-muted)]" role="status">
              {shareMessage}
            </span>
          ) : null}
          {shareFallback ? (
            <label className="basis-full text-xs text-[var(--theme-muted)]">
              Sao chép liên kết bài viết
              <input
                aria-label="Liên kết bài viết"
                className="mt-1 min-h-10 w-full rounded border border-[var(--theme-border)] bg-[var(--theme-surface)] px-2 text-[var(--theme-text)]"
                onFocus={(event) => event.currentTarget.select()}
                readOnly
                value={
                  typeof window === "undefined"
                    ? postHref
                    : `${window.location.origin}${postHref}`
                }
              />
            </label>
          ) : null}
          {like.isError || bookmark.isError ? (
            <span
              className="basis-full text-sm font-semibold text-red-700"
              role="alert"
            >
              Chưa thể cập nhật tương tác. Vui lòng thử lại.
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function updatePostCaches(
  queryClient: ReturnType<typeof useQueryClient>,
  post: CommunityPostSummary,
  viewerKey: string,
  change: Partial<
    Pick<
      CommunityPostSummary,
      "likeCount" | "viewerHasLiked" | "viewerHasBookmarked"
    >
  >,
) {
  queryClient.setQueryData(
    ["community", "post", post.slug, viewerKey],
    (current: unknown) =>
      current && typeof current === "object"
        ? { ...current, ...change }
        : current,
  );
  queryClient.setQueriesData<CommunityPageResponse<CommunityPostSummary[]>>(
    { queryKey: ["community", "posts"] },
    (current) =>
      current
        ? {
            ...current,
            data: current.data.map((item) =>
              item.id === post.id ? { ...item, ...change } : item,
            ),
          }
        : current,
  );
}

function quickActionClass(active: boolean): string {
  return `inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition-[color,background-color,border-color,transform] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] motion-safe:enabled:active:scale-[0.96] motion-reduce:transition-none disabled:opacity-60 sm:min-h-9 sm:border sm:px-2.5 ${active ? "text-[var(--theme-accent)] sm:border-[var(--theme-accent)] sm:bg-[var(--theme-accent)]/10" : "text-[var(--theme-muted)] hover:text-[var(--theme-text)] sm:border-[var(--theme-border)] sm:hover:border-[var(--theme-accent)]"}`;
}

function formatPublishedDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium" }).format(date);
}
