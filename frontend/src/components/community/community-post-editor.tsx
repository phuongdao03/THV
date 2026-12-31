"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Bold,
  Heading2,
  Italic,
  Link2 as LinkIcon,
  List,
  ListOrdered,
  LoaderCircle,
  Quote,
  Redo2,
  Save,
  Send,
  Undo2,
  Eye,
  Pencil,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { CommunityMarkdown } from "@/components/community/community-markdown";
import { CommunityPostImages } from "@/components/community/community-post-images";
import { FileUploader } from "@/components/media/file-uploader";
import { communityApi, communityMemberApi, publicApi } from "@/lib/api/client";
import { useAuthUser } from "@/lib/auth/user-context";
import { communityPostImageLimits } from "@/lib/media/upload";
import type {
  CommunityPostInput,
  CommunityRelatedWork,
  CommunityPostWriteResult,
} from "@/lib/api/community-types";

type EditorProps = {
  postId?: string;
  relatedWork?: CommunityRelatedWork | null;
};

export function CommunityPostEditor(props: EditorProps) {
  const user = useAuthUser();
  if (!user) return <p role="status">Cần đăng nhập để soạn bài.</p>;
  return (
    <OwnedEditor
      key={JSON.stringify([user.id, props.postId])}
      ownerId={user.id}
      {...props}
    />
  );
}

function OwnedEditor({
  ownerId,
  postId,
  relatedWork: initialRelatedWork,
}: EditorProps & { ownerId: string }) {
  const active = useRef(false);
  useLayoutEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  const [unconfirmedId, setUnconfirmedId] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const actionLock = useRef(false);
  const creationKey = useRef<string | null>(null);
  const router = useRouter();
  const queryClient = useQueryClient();
  const categories = useQuery({
    queryKey: ["community", "categories"],
    queryFn: ({ signal }) => communityApi.categories(signal),
    staleTime: 5 * 60_000,
  });
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [relatedWorkSearch, setRelatedWorkSearch] = useState("");
  const [relatedWorkQuery, setRelatedWorkQuery] = useState("");
  const [relatedWork, setRelatedWork] = useState<CommunityRelatedWork | null>(
    initialRelatedWork ?? null,
  );
  const [imageMediaIds, setImageMediaIds] = useState<string[]>([]);
  const [hasQueuedImages, setHasQueuedImages] = useState(false);
  const [uploaderSession, setUploaderSession] = useState(0);
  const [draft, setDraft] = useState<CommunityPostWriteResult | null>(null);
  const [savedInput, setSavedInput] = useState<CommunityPostInput | null>(null);
  const [busy, setBusy] = useState<"save" | "submit" | null>(null);
  const [notice, setNotice] = useState("");
  // Repeated offline attempts can fail synchronously with the same message.
  const [saveError, setSaveError] = useState<{ message: string } | null>(null);
  const [publicationError, setPublicationError] = useState("");
  const error = publicationError || saveError?.message;
  const [previewMode, setPreviewMode] = useState(false);
  const [ownerLoadApplied, setOwnerLoadApplied] = useState(false);
  const [canEditLoadedPost, setCanEditLoadedPost] = useState(true);
  const [autoSaveStatus, setAutoSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [autoSaveRevision, setAutoSaveRevision] = useState(0);
  const [creationUnconfirmed, setCreationUnconfirmed] = useState(false);
  const [composing, setComposing] = useState(false);
  const compositionHandlers = {
    onCompositionStart: () => setComposing(true),
    onCompositionEnd: finishComposition,
    onBlur: finishComposition,
  };
  const [historyCursor, setHistoryCursor] = useState({ index: 0, length: 1 });
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const categorySelect = useRef<HTMLSelectElement>(null);
  const ownerRetryButton = useRef<HTMLButtonElement>(null);
  const categoryRetryButton = useRef<HTMLButtonElement>(null);
  const focusAfterRetry = useRef(false);
  const checkButton = useRef<HTMLButtonElement>(null);
  const noticeSummary = useRef<HTMLDivElement>(null);
  const focusCheckResult = useRef(false);
  const errorSummary = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (busy) return;
    if (focusCheckResult.current) {
      focusCheckResult.current = false;
      // The check button disappeared. Respect focus moved while waiting.
      if (document.activeElement === document.body)
        noticeSummary.current?.focus();
    }
    if (unconfirmedId) checkButton.current?.focus();
    else if (saveError || publicationError) errorSummary.current?.focus();
  }, [unconfirmedId, busy, saveError, publicationError]);
  const autoSavePromiseRef = useRef<Promise<void> | null>(null);
  const lastAutoSaveAttemptRef = useRef<string | null>(null);
  const historyRef = useRef({ values: [""], index: 0 });
  const ownerPost = useQuery({
    queryKey: ["community", "mine", "post", postId, ownerId],
    queryFn: ({ signal }) => communityMemberApi.myPost(postId!, signal),
    enabled: Boolean(postId),
    retry: false,
    gcTime: 0,
  });
  useEffect(() => {
    if (!ownerPost.data || ownerLoadApplied) return;
    startTransition(() => {
      const loaded = ownerPost.data!;
      setCanEditLoadedPost(
        loaded.status === "DRAFT" ||
          loaded.status === "REJECTED" ||
          loaded.status === "PUBLISHED" ||
          loaded.status === "HIDDEN",
      );
      setTitle(loaded.title);
      setContent(loaded.content);
      setCategoryId(loaded.category.id);
      setRelatedWork(loaded.relatedWork);
      setImageMediaIds(loaded.images.map((image) => image.id));
      setDraft(loaded);
      lastAutoSaveAttemptRef.current = null;
      setSavedInput(
        snapshotInput({
          title: loaded.title,
          content: loaded.content,
          categoryId: loaded.category.id,
          relatedWorkId: loaded.relatedWork?.id ?? null,
          imageMediaIds: loaded.images.map((image) => image.id),
        }),
      );
      historyRef.current = { values: [loaded.content], index: 0 };
      setHistoryCursor({ index: 0, length: 1 });
      setOwnerLoadApplied(true);
    });
  }, [ownerPost.data, ownerLoadApplied]);
  const relatedWorks = useQuery({
    queryKey: ["community", "public-work-search", relatedWorkQuery],
    queryFn: () =>
      publicApi.works({
        query: relatedWorkQuery,
        page: 1,
        pageSize: 6,
        sort: "newest",
      }),
    enabled: relatedWorkQuery.length >= 2,
  });
  const input = useMemo<CommunityPostInput>(
    () => ({
      title: title.trim(),
      content: content.trim(),
      categoryId,
      relatedWorkId: relatedWork?.id ?? null,
      imageMediaIds,
    }),
    [categoryId, content, imageMediaIds, relatedWork?.id, title],
  );
  const valid = Boolean(input.title && input.content && input.categoryId);
  const changedSinceSave = !sameInput(input, savedInput);
  const submitted = leaving || draft?.status === "PENDING";
  const editorLocked = busy !== null || submitted || !canEditLoadedPost;
  const ownerLoading =
    Boolean(postId) && !ownerLoadApplied && !ownerPost.isError;
  const ownerNotFoundOrFailed = Boolean(postId) && ownerPost.isError;
  useEffect(() => {
    if (
      !focusAfterRetry.current ||
      categories.fetchStatus !== "idle" ||
      ownerPost.fetchStatus !== "idle" ||
      ownerLoading
    )
      return;
    focusAfterRetry.current = false;
    if (document.activeElement !== document.body) return;
    const target =
      ownerRetryButton.current ??
      categoryRetryButton.current ??
      categorySelect.current;
    target?.focus();
  }, [
    ownerPost.fetchStatus,
    ownerLoading,
    ownerNotFoundOrFailed,
    categories.fetchStatus,
    categories.isError,
  ]);

  function finishComposition(
    event: React.SyntheticEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    if (!composing) return;
    if (event.currentTarget === editorRef.current) {
      setEditorContent(event.currentTarget.value);
    }
    setComposing(false);
  }

  function setEditorContent(next: string) {
    setContent(next);
    const history = historyRef.current;
    // Cancelling composition restores the current entry without discarding redo.
    if (history.values[history.index] === next) return;
    const values = history.values.slice(0, history.index + 1);
    values.push(next);
    const bounded = values.slice(-100);
    historyRef.current = { values: bounded, index: bounded.length - 1 };
    setHistoryCursor({ index: bounded.length - 1, length: bounded.length });
  }

  function moveEditorHistory(direction: -1 | 1) {
    const history = historyRef.current;
    const index = Math.max(
      0,
      Math.min(history.values.length - 1, history.index + direction),
    );
    historyRef.current = { ...history, index };
    setHistoryCursor({ index, length: history.values.length });
    setContent(history.values[index] ?? "");
  }

  function formatSelection(
    kind:
      | "heading"
      | "bold"
      | "italic"
      | "bullet"
      | "numbered"
      | "quote"
      | "link",
  ) {
    const editor = editorRef.current;
    const start = editor?.selectionStart ?? content.length;
    const end = editor?.selectionEnd ?? start;
    const selected = content.slice(start, end);
    let replacement = selected || "văn bản";
    if (kind === "heading") replacement = `## ${selected || "Tiêu đề"}`;
    if (kind === "bold") replacement = `**${replacement}**`;
    if (kind === "italic") replacement = `*${replacement}*`;
    if (kind === "bullet")
      replacement = (selected || "Mục danh sách")
        .split("\n")
        .map((line) => `- ${line}`)
        .join("\n");
    if (kind === "numbered")
      replacement = (selected || "Mục danh sách")
        .split("\n")
        .map((line, index) => `${index + 1}. ${line}`)
        .join("\n");
    if (kind === "quote")
      replacement = (selected || "Trích dẫn")
        .split("\n")
        .map((line) => `> ${line}`)
        .join("\n");
    if (kind === "link") replacement = `[${selected || "văn bản liên kết"}](/)`;
    const next = `${content.slice(0, start)}${replacement}${content.slice(end)}`;
    setEditorContent(next);
    requestAnimationFrame(() => {
      editorRef.current?.focus();
      editorRef.current?.setSelectionRange(
        start + replacement.length,
        start + replacement.length,
      );
    });
  }

  async function persistDraft(): Promise<CommunityPostWriteResult> {
    if (draft) {
      if (changedSinceSave) {
        const updated = await communityApi.updatePost(draft.id, input);
        setDraft(updated);
        setImageMediaIds(updated.images.map((image) => image.id));
        setSavedInput(snapshotInput(input));
        return updated;
      }
      return draft;
    }
    const created = await createDraft(input);
    setDraft(created);
    setImageMediaIds(created.images.map((image) => image.id));
    setSavedInput(snapshotInput(input));
    return created;
  }

  // A changed snapshot is not a new post. A lost create response leaves no ID to PATCH.
  async function createDraft(snapshot: CommunityPostInput) {
    try {
      creationKey.current ??= crypto.randomUUID();
      const created = await communityApi.createPost(
        snapshot,
        creationKey.current,
      );
      setCreationUnconfirmed(false);
      return created;
    } catch (reason) {
      if (
        reason &&
        typeof reason === "object" &&
        "status" in reason &&
        reason.status === 409
      ) {
        setCreationUnconfirmed(true);
        throw new Error(
          "Bản nháp đã thay đổi. Hãy kiểm tra bản đã lưu ở tab mới trước khi tiếp tục.",
        );
      }
      if (hasUncertainResponse(reason)) setCreationUnconfirmed(true);
      throw reason;
    }
  }

  useEffect(() => {
    if (
      composing ||
      creationUnconfirmed ||
      unconfirmedId ||
      !valid ||
      !changedSinceSave ||
      busy ||
      hasQueuedImages ||
      submitted ||
      !canEditLoadedPost ||
      (postId && !ownerLoadApplied)
    )
      return;
    const snapshot = snapshotInput(input);
    const attemptKey = JSON.stringify(snapshot);
    if (lastAutoSaveAttemptRef.current === attemptKey) return;
    const timer = window.setTimeout(() => {
      // A manual offline save can finish synchronously while this timer is queued.
      if (lastAutoSaveAttemptRef.current === attemptKey) return;
      if (!active.current || actionLock.current || autoSavePromiseRef.current)
        return;
      lastAutoSaveAttemptRef.current = attemptKey;
      if (!navigator.onLine) {
        setAutoSaveStatus("error");
        return;
      }
      setAutoSaveStatus("saving");
      const pending = (async () => {
        try {
          const saved = draft
            ? await communityApi.updatePost(draft.id, snapshot)
            : await createDraft(snapshot);
          setDraft(saved);
          setImageMediaIds((ids) =>
            ids.length === snapshot.imageMediaIds?.length &&
            ids.every((id, i) => id === snapshot.imageMediaIds?.[i])
              ? saved.images.map((image) => image.id)
              : ids,
          );
          setSavedInput(snapshot);
          setSaveError(null);
          setNotice("");
          setAutoSaveStatus("saved");
        } catch {
          setAutoSaveStatus("error");
        } finally {
          autoSavePromiseRef.current = null;
          setAutoSaveRevision((revision) => revision + 1);
        }
      })();
      autoSavePromiseRef.current = pending;
    }, COMMUNITY_AUTO_SAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [
    autoSaveRevision,
    composing,
    creationUnconfirmed,
    unconfirmedId,
    busy,
    canEditLoadedPost,
    changedSinceSave,
    draft,
    hasQueuedImages,
    input,
    ownerLoadApplied,
    postId,
    submitted,
    valid,
  ]);

  async function saveDraft() {
    await runAction("save");
  }

  async function submitForReview() {
    await runAction("submit");
  }

  function searchRelatedWorks() {
    const query = relatedWorkSearch.trim();
    if (query.length >= 2) setRelatedWorkQuery(query);
  }

  async function finishPublishing(post: CommunityPostWriteResult) {
    if (!active.current) return;
    setDraft(post);
    setUnconfirmedId(null);
    setLeaving(true);
    await queryClient.invalidateQueries({ queryKey: ["community"] });
    if (!active.current) return;
    router.push(
      post.status === "PUBLISHED"
        ? `/community/posts/${encodeURIComponent(post.slug)}`
        : post.status === "HIDDEN"
          ? "/community/mine?status=HIDDEN"
          : "/community/mine",
    );
  }

  async function checkPublication() {
    if (!unconfirmedId || actionLock.current) return;
    actionLock.current = true;
    setBusy("submit");
    try {
      const current = await communityMemberApi.myPost(unconfirmedId);
      if (!active.current) return;
      if (current.status === "DRAFT" || current.status === "REJECTED") {
        focusCheckResult.current = true;
        setUnconfirmedId(null);
        setPublicationError("");
        setNotice("Bài chưa được đăng. Bạn có thể chỉnh sửa hoặc đăng lại.");
      } else {
        await finishPublishing(current);
      }
    } catch {
      setPublicationError(
        "Chưa kiểm tra được trạng thái. Hãy thử lại khi có kết nối.",
      );
    } finally {
      actionLock.current = false;
      setBusy(null);
    }
  }

  async function runAction(action: "save" | "submit") {
    if (
      composing ||
      !valid ||
      actionLock.current ||
      autoSavePromiseRef.current ||
      submitted ||
      unconfirmedId ||
      hasQueuedImages ||
      !canEditLoadedPost
    )
      return;
    actionLock.current = true;
    setBusy(action);
    setSaveError(null);
    setPublicationError("");
    setNotice("");
    lastAutoSaveAttemptRef.current = JSON.stringify(snapshotInput(input));
    let saved: CommunityPostWriteResult | undefined;
    try {
      if (!navigator.onLine) {
        setAutoSaveStatus("error");
        setSaveError({
          message:
            "Đang ngoại tuyến. Nội dung vẫn ở đây. Hãy thử lại khi có kết nối.",
        });
        return;
      }
      saved = await persistDraft();
      if (!active.current) return;
      setAutoSaveStatus("idle");
      if (action === "save") {
        setNotice(
          saved.status === "PUBLISHED" || saved.status === "HIDDEN"
            ? "Bài viết đã được cập nhật."
            : "Bản nháp đã được lưu.",
        );
        return;
      }
      if (saved.status === "DRAFT" || saved.status === "REJECTED") {
        let published: CommunityPostWriteResult;
        try {
          published = await communityApi.submitPost(saved.id);
        } catch (reason) {
          if (
            reason instanceof Error &&
            "status" in reason &&
            reason.status === 422
          ) {
            throw reason;
          }
          // A lost response does not tell us whether the server published the post.
          setUnconfirmedId(saved.id);
          setPublicationError(
            "Chưa xác nhận được kết quả đăng bài. Kiểm tra trạng thái trước khi thử lại.",
          );
          return;
        }
        await finishPublishing(published);
      } else {
        await finishPublishing(saved);
      }
    } catch (actionError) {
      if (saved) setPublicationError(getErrorMessage(actionError));
      else setSaveError({ message: getErrorMessage(actionError) });
    } finally {
      actionLock.current = false;
      setBusy(null);
    }
  }

  function startAnotherPost() {
    creationKey.current = null;
    setCreationUnconfirmed(false);
    setTitle("");
    setContent("");
    setCategoryId("");
    setRelatedWorkSearch("");
    setRelatedWorkQuery("");
    setRelatedWork(null);
    setImageMediaIds([]);
    setHasQueuedImages(false);
    setUploaderSession((current) => current + 1);
    setDraft(null);
    autoSavePromiseRef.current = null;
    lastAutoSaveAttemptRef.current = null;
    setAutoSaveStatus("idle");
    setSavedInput(null);
    setOwnerLoadApplied(false);
    historyRef.current = { values: [""], index: 0 };
    setHistoryCursor({ index: 0, length: 1 });
    setNotice("");
    setSaveError(null);
    setPublicationError("");
  }

  return (
    <div className="public-theme-surface min-h-[calc(100dvh-5rem)]">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <Link
          className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[var(--theme-muted)] hover:text-[var(--theme-accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--theme-accent)]"
          href="/community"
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> Về cộng đồng
        </Link>
        <header className="mt-6 border-b border-[var(--theme-border)] pb-6 sm:mt-8 sm:pb-8">
          <p className="text-xs font-bold tracking-[0.18em] text-[var(--theme-accent)] uppercase">
            Chia sẻ cùng cộng đồng
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.035em] text-[var(--theme-text)] sm:text-4xl">
            {postId ? "Chỉnh sửa bài viết" : "Viết bài mới"}
          </h1>
          <p className="mt-3 text-sm leading-6 text-[var(--theme-muted)] sm:text-base">
            Bài viết xuất hiện ngay sau khi đăng. Bạn có thể chỉnh sửa bài đã
            đăng.
          </p>
        </header>

        {notice && !changedSinceSave ? (
          <div
            ref={noticeSummary}
            tabIndex={-1}
            className="mt-6 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 text-sm font-semibold text-[var(--theme-text)]"
            role="status"
          >
            <p>{notice}</p>
            {submitted ? (
              <div className="mt-3 flex flex-wrap gap-3">
                <Link
                  className="inline-flex min-h-10 items-center rounded-lg bg-[var(--theme-accent)] px-4 text-sm font-bold text-[var(--theme-accent-contrast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
                  href="/community"
                >
                  Về cộng đồng
                </Link>
                <button
                  className="inline-flex min-h-10 items-center rounded-lg border border-[var(--theme-border)] px-4 text-sm font-bold text-[var(--theme-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
                  onClick={startAnotherPost}
                  type="button"
                >
                  Viết bài khác
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
        {error ? (
          <p
            ref={errorSummary}
            tabIndex={-1}
            className="mt-6 rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-semibold text-red-900"
            role="alert"
          >
            {error}
            {unconfirmedId ? (
              <button
                ref={checkButton}
                type="button"
                className="ml-2 min-h-11 font-bold underline"
                disabled={busy !== null}
                onClick={() => void checkPublication()}
              >
                Kiểm tra trạng thái
              </button>
            ) : null}
          </p>
        ) : null}

        {ownerLoading ? (
          <p
            aria-busy="true"
            className="mt-7 flex items-center gap-2 text-sm text-[var(--theme-muted)]"
            role="status"
          >
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            Đang tải bài viết của bạn…
          </p>
        ) : null}
        {ownerNotFoundOrFailed ? (
          <div
            className="mt-7 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
            role="alert"
          >
            {hasUncertainResponse(ownerPost.error) ? (
              <>
                Chưa tải được bài viết. Hãy thử lại khi có kết nối.
                <button
                  ref={ownerRetryButton}
                  type="button"
                  className="ml-2 min-h-11 font-bold underline"
                  disabled={ownerPost.fetchStatus !== "idle"}
                  onClick={() => {
                    focusAfterRetry.current = true;
                    void ownerPost.refetch({ cancelRefetch: false });
                  }}
                >
                  Thử tải lại bài viết
                </button>
              </>
            ) : (
              "Không thể tải bài viết để chỉnh sửa. Bài viết có thể không thuộc về bạn hoặc đã bị xóa."
            )}
            <Link className="ml-2 font-bold underline" href="/community/mine">
              Quay lại bài viết của tôi
            </Link>
          </div>
        ) : null}
        {postId && ownerLoadApplied && !canEditLoadedPost ? (
          <p
            className="mt-7 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 text-sm leading-6 text-[var(--theme-muted)]"
            role="status"
          >
            Bài viết cũ này đang chờ xử lý hoặc không thể chỉnh sửa.{" "}
            <Link
              className="font-bold text-[var(--theme-accent)] underline"
              href="/community/mine"
            >
              Quay lại bài viết của tôi
            </Link>
          </p>
        ) : null}

        {categories.isPending ? (
          <p
            aria-busy="true"
            className="mt-7 flex items-center gap-2 text-sm text-[var(--theme-muted)]"
            role="status"
          >
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            Đang tải chuyên mục…
          </p>
        ) : null}
        {categories.isError ? (
          <div
            className="mt-7 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
            role="alert"
          >
            {categories.data?.length
              ? "Chưa cập nhật được danh sách chuyên mục. Bạn có thể tiếp tục soạn bài."
              : "Chưa tải được danh sách chuyên mục."}
            {hasUncertainResponse(categories.error) && (
              <button
                ref={categoryRetryButton}
                type="button"
                className="ml-2 min-h-11 font-bold underline"
                disabled={categories.fetchStatus !== "idle"}
                onClick={() => {
                  focusAfterRetry.current = true;
                  void categories.refetch({ cancelRefetch: false });
                }}
              >
                Thử tải lại chuyên mục
              </button>
            )}
          </div>
        ) : null}
        {categories.data?.length === 0 ? (
          <p
            className="mt-7 rounded-xl border border-[var(--theme-border)] p-4 text-sm text-[var(--theme-muted)]"
            role="status"
          >
            Hiện chưa có chuyên mục để đăng bài.
          </p>
        ) : null}

        {categories.data?.length && !ownerLoading && !ownerNotFoundOrFailed ? (
          <form
            inert={Boolean(unconfirmedId)}
            className="mt-7 space-y-6"
            onSubmit={(event) => {
              event.preventDefault();
              void submitForReview();
            }}
          >
            <label
              className="block text-sm font-semibold text-[var(--theme-text)]"
              htmlFor="community-post-category"
            >
              Chuyên mục
              <select
                className={controlClass}
                disabled={editorLocked}
                id="community-post-category"
                ref={categorySelect}
                onChange={(event) => setCategoryId(event.target.value)}
                required
                value={categoryId}
              >
                <option value="">Chọn chuyên mục</option>
                {categories.data.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label
              className="block text-sm font-semibold text-[var(--theme-text)]"
              htmlFor="community-post-title"
            >
              Tiêu đề
              <input
                autoComplete="off"
                className={controlClass}
                disabled={editorLocked}
                id="community-post-title"
                {...compositionHandlers}
                onChange={(event) => setTitle(event.target.value)}
                onKeyDown={(event) => {
                  // Implicit form submission would repeat a create with no known draft ID.
                  if (
                    creationUnconfirmed &&
                    event.key === "Enter" &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();
                  }
                }}
                required
                type="text"
                value={title}
              />
            </label>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label
                  className="block text-sm font-semibold text-[var(--theme-text)]"
                  htmlFor="community-post-content"
                >
                  Nội dung
                </label>
                <div
                  aria-label="Chế độ nội dung"
                  className="inline-flex rounded-lg border border-[var(--theme-border)] p-1"
                  role="group"
                >
                  <button
                    aria-pressed={!previewMode}
                    className="inline-flex min-h-9 items-center gap-2 rounded-md px-3 text-sm font-semibold text-[var(--theme-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
                    disabled={!canEditLoadedPost}
                    onClick={() => setPreviewMode(false)}
                    type="button"
                  >
                    <Pencil aria-hidden="true" className="size-4" />
                    Soạn thảo
                  </button>
                  <button
                    aria-pressed={previewMode}
                    className="inline-flex min-h-9 items-center gap-2 rounded-md px-3 text-sm font-semibold text-[var(--theme-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
                    onClick={() => setPreviewMode(true)}
                    type="button"
                  >
                    <Eye aria-hidden="true" className="size-4" />
                    Xem trước
                  </button>
                </div>
              </div>
              {!previewMode ? (
                <>
                  <div
                    aria-label="Định dạng Markdown"
                    className="mt-2 flex flex-wrap gap-1 rounded-t-xl border border-b-0 border-[var(--theme-border)] bg-[var(--theme-elevated)] p-2"
                    role="toolbar"
                  >
                    <ToolbarButton
                      disabled={editorLocked}
                      label="Tiêu đề cấp 2"
                      onClick={() => formatSelection("heading")}
                    >
                      <Heading2 aria-hidden="true" className="size-4" />
                    </ToolbarButton>
                    <ToolbarButton
                      disabled={editorLocked}
                      label="In đậm"
                      onClick={() => formatSelection("bold")}
                    >
                      <Bold aria-hidden="true" className="size-4" />
                    </ToolbarButton>
                    <ToolbarButton
                      disabled={editorLocked}
                      label="In nghiêng"
                      onClick={() => formatSelection("italic")}
                    >
                      <Italic aria-hidden="true" className="size-4" />
                    </ToolbarButton>
                    <ToolbarButton
                      disabled={editorLocked}
                      label="Danh sách"
                      onClick={() => formatSelection("bullet")}
                    >
                      <List aria-hidden="true" className="size-4" />
                    </ToolbarButton>
                    <ToolbarButton
                      disabled={editorLocked}
                      label="Danh sách có thứ tự"
                      onClick={() => formatSelection("numbered")}
                    >
                      <ListOrdered aria-hidden="true" className="size-4" />
                    </ToolbarButton>
                    <ToolbarButton
                      disabled={editorLocked}
                      label="Trích dẫn"
                      onClick={() => formatSelection("quote")}
                    >
                      <Quote aria-hidden="true" className="size-4" />
                    </ToolbarButton>
                    <ToolbarButton
                      disabled={editorLocked}
                      label="Chèn liên kết nội bộ"
                      onClick={() => formatSelection("link")}
                    >
                      <LinkIcon aria-hidden="true" className="size-4" />
                    </ToolbarButton>
                    <ToolbarButton
                      disabled={editorLocked || historyCursor.index <= 0}
                      label="Hoàn tác"
                      onClick={() => moveEditorHistory(-1)}
                    >
                      <Undo2 aria-hidden="true" className="size-4" />
                    </ToolbarButton>
                    <ToolbarButton
                      disabled={
                        editorLocked ||
                        historyCursor.index >= historyCursor.length - 1
                      }
                      label="Làm lại"
                      onClick={() => moveEditorHistory(1)}
                    >
                      <Redo2 aria-hidden="true" className="size-4" />
                    </ToolbarButton>
                  </div>
                  <textarea
                    className={`${controlClass} mt-0 min-h-64 resize-y rounded-t-none py-3 leading-7`}
                    disabled={editorLocked}
                    id="community-post-content"
                    {...compositionHandlers}
                    aria-describedby="community-post-content-help"
                    onChange={(event) => {
                      if (composing) setContent(event.target.value);
                      else setEditorContent(event.target.value);
                    }}
                    ref={editorRef}
                    required
                    value={content}
                  />
                </>
              ) : (
                <div
                  aria-label="Bản xem trước bài viết"
                  className="mt-3 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 py-6 sm:px-8 sm:py-9"
                  role="region"
                >
                  <p className="text-xs font-bold tracking-[0.18em] text-[var(--theme-accent)] uppercase">
                    {categories.data?.find((item) => item.id === categoryId)
                      ?.name || "Chuyên mục"}
                  </p>
                  <h2 className="mt-3 text-2xl font-bold leading-tight tracking-[-0.035em] text-[var(--theme-text)] sm:text-4xl">
                    {title.trim() || "Tiêu đề bài viết"}
                  </h2>
                  {draft?.status === "DRAFT" ? (
                    <CommunityPostImages
                      images={imageMediaIds.flatMap((id) => {
                        const image = draft.images.find(
                          (item) => item.id === id,
                        );
                        return image ? [image] : [];
                      })}
                      postSlug={draft.slug}
                      postTitle={title || draft.title}
                    />
                  ) : null}
                  {relatedWork ? (
                    <p className="mt-5 text-sm text-[var(--theme-muted)]">
                      Tác phẩm liên quan:{" "}
                      <span className="font-semibold">{relatedWork.title}</span>
                    </p>
                  ) : null}
                  {content.trim() ? (
                    <div className="mt-6 text-base leading-8 sm:text-lg sm:leading-9">
                      <CommunityMarkdown content={content} />
                    </div>
                  ) : (
                    <p className="mt-6 text-sm text-[var(--theme-muted)]">
                      Nội dung bài viết sẽ hiển thị tại đây.
                    </p>
                  )}
                </div>
              )}
              <span
                className="mt-2 block text-xs font-normal leading-5 text-[var(--theme-muted)]"
                id="community-post-content-help"
              >
                Có thể dùng cú pháp Markdown đơn giản. Thẻ HTML sẽ hiển thị như
                văn bản.
              </span>
            </div>
            <section
              aria-labelledby="community-related-work-heading"
              className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 sm:p-5"
            >
              <h2
                className="text-sm font-bold text-[var(--theme-text)]"
                id="community-related-work-heading"
              >
                Tác phẩm liên quan{" "}
                <span className="font-normal text-[var(--theme-muted)]">
                  (không bắt buộc)
                </span>
              </h2>
              <p className="mt-1 text-sm leading-6 text-[var(--theme-muted)]">
                Tìm trong danh mục tác phẩm đã xuất bản rồi chọn kết quả. Không
                nhập liên kết hoặc mã tác phẩm.
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <label
                  className="sr-only"
                  htmlFor="community-related-work-search"
                >
                  Tìm tác phẩm đã xuất bản
                </label>
                <input
                  autoComplete="off"
                  className={searchControlClass}
                  disabled={editorLocked}
                  id="community-related-work-search"
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" &&
                      !event.nativeEvent.isComposing
                    ) {
                      event.preventDefault();
                      searchRelatedWorks();
                    }
                  }}
                  maxLength={120}
                  onChange={(event) => {
                    const value = event.target.value;
                    setRelatedWorkSearch(value);
                    if (value.trim() !== relatedWorkQuery)
                      setRelatedWorkQuery("");
                  }}
                  placeholder="Nhập tên tác phẩm"
                  type="search"
                  value={relatedWorkSearch}
                />
                <button
                  className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg border border-[var(--theme-border)] px-4 text-sm font-bold text-[var(--theme-text)] hover:border-[var(--theme-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={
                    relatedWorkSearch.trim().length < 2 ||
                    busy !== null ||
                    submitted ||
                    !canEditLoadedPost
                  }
                  onClick={searchRelatedWorks}
                  type="button"
                >
                  Tìm tác phẩm
                </button>
              </div>
              {relatedWork ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--theme-border)] p-3">
                  <p className="text-sm text-[var(--theme-text)]" role="status">
                    Đã liên kết:{" "}
                    <span className="font-semibold">{relatedWork.title}</span>
                  </p>
                  <button
                    className="min-h-10 rounded-lg px-3 text-sm font-semibold text-[var(--theme-muted)] underline underline-offset-4 hover:text-[var(--theme-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] disabled:opacity-50"
                    disabled={editorLocked}
                    onClick={() => setRelatedWork(null)}
                    type="button"
                  >
                    Bỏ liên kết
                  </button>
                </div>
              ) : null}
              {relatedWorkQuery ? (
                <div aria-live="polite" className="mt-3">
                  {relatedWorks.isFetching ? (
                    <p
                      className="text-sm text-[var(--theme-muted)]"
                      role="status"
                    >
                      Đang tìm tác phẩm công khai…
                    </p>
                  ) : null}
                  {relatedWorks.isError ? (
                    <div
                      className="flex flex-wrap items-center gap-3"
                      role="alert"
                    >
                      <p className="text-sm text-red-800">
                        Chưa thể tìm tác phẩm. Vui lòng thử lại.
                      </p>
                      <button
                        className="text-sm font-bold underline underline-offset-4"
                        onClick={() => void relatedWorks.refetch()}
                        type="button"
                      >
                        Thử lại
                      </button>
                    </div>
                  ) : null}
                  {relatedWorks.data?.data.length === 0 ? (
                    <p
                      className="text-sm text-[var(--theme-muted)]"
                      role="status"
                    >
                      Không tìm thấy tác phẩm đã xuất bản phù hợp.
                    </p>
                  ) : null}
                  {relatedWorks.data?.data.length ? (
                    <ul
                      aria-label="Kết quả tác phẩm công khai"
                      className="mt-2 divide-y divide-[var(--theme-border)] rounded-lg border border-[var(--theme-border)]"
                    >
                      {relatedWorks.data.data.map((work) => (
                        <li key={work.id}>
                          <button
                            aria-pressed={relatedWork?.id === work.id}
                            aria-label={`Chọn tác phẩm: ${work.title}`}
                            className="flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm font-semibold text-[var(--theme-text)] hover:bg-[var(--theme-elevated)] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--theme-accent)] disabled:opacity-50"
                            disabled={editorLocked}
                            onClick={() =>
                              setRelatedWork({
                                id: work.id,
                                title: work.title,
                                slug: work.slug,
                              })
                            }
                            type="button"
                          >
                            <span className="break-words">{work.title}</span>
                            <span
                              aria-hidden="true"
                              className="shrink-0 text-xs text-[var(--theme-muted)]"
                            >
                              {relatedWork?.id === work.id ? "Đã chọn" : "Chọn"}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ) : null}
            </section>
            <section
              aria-labelledby="community-post-images-heading"
              className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 sm:p-5"
            >
              <h2
                className="text-sm font-bold text-[var(--theme-text)]"
                id="community-post-images-heading"
              >
                Ảnh đính kèm{" "}
                <span className="font-normal text-[var(--theme-muted)]">
                  (không bắt buộc, tối đa {COMMUNITY_IMAGE_MAX_COUNT} ảnh)
                </span>
              </h2>
              <p className="mt-1 text-sm leading-6 text-[var(--theme-muted)]">
                Chọn JPEG, PNG hoặc WebP tối đa{" "}
                {(COMMUNITY_IMAGE_MAX_BYTES / 1_048_576).toLocaleString(
                  "vi-VN",
                  { maximumFractionDigits: 1 },
                )}{" "}
                MB. Ảnh được kiểm tra an toàn trước khi đính kèm.
              </p>
              <div className="mt-4">
                <FileUploader
                  compact
                  cleanupCompletedOnRemove
                  constraints={{
                    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
                    maxBytes: COMMUNITY_IMAGE_MAX_BYTES,
                  }}
                  disabled={editorLocked}
                  key={uploaderSession}
                  label="Ảnh bài viết"
                  maxFiles={Math.max(
                    0,
                    COMMUNITY_IMAGE_MAX_COUNT - imageMediaIds.length,
                  )}
                  multiple
                  onComplete={(asset) => {
                    setImageMediaIds((current) => {
                      if (
                        current.includes(asset.id) ||
                        current.length >= COMMUNITY_IMAGE_MAX_COUNT
                      ) {
                        return current;
                      }
                      return [...current, asset.id];
                    });
                  }}
                  onQueueChange={setHasQueuedImages}
                  purpose="COMMUNITY_POST"
                />
              </div>
              {hasQueuedImages ? (
                <p
                  className="mt-3 text-sm font-semibold text-[var(--theme-muted)]"
                  role="status"
                >
                  Tải xong và chờ kiểm tra ảnh trước khi lưu bài viết.
                </p>
              ) : null}
              {imageMediaIds.length ? (
                <ol
                  aria-label="Ảnh đã tải lên"
                  className="mt-4 divide-y divide-[var(--theme-border)] rounded-lg border border-[var(--theme-border)]"
                >
                  {imageMediaIds.map((mediaId, index) => (
                    <li
                      className="flex flex-wrap items-center gap-2 p-3"
                      key={mediaId}
                    >
                      <span className="min-w-0 flex-1 text-sm font-semibold text-[var(--theme-text)]">
                        Ảnh đã kiểm tra {index + 1}
                      </span>
                      <button
                        aria-label={`Đưa ảnh ${index + 1} lên trước`}
                        className="min-h-10 rounded-lg px-3 text-sm font-semibold text-[var(--theme-muted)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] disabled:opacity-50"
                        disabled={
                          index === 0 ||
                          busy !== null ||
                          hasQueuedImages ||
                          submitted ||
                          !canEditLoadedPost
                        }
                        onClick={() =>
                          setImageMediaIds((current) =>
                            reorderCommunityImages(current, index, -1),
                          )
                        }
                        type="button"
                      >
                        Chuyển lên
                      </button>
                      <button
                        aria-label={`Đưa ảnh ${index + 1} xuống sau`}
                        className="min-h-10 rounded-lg px-3 text-sm font-semibold text-[var(--theme-muted)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] disabled:opacity-50"
                        disabled={
                          index === imageMediaIds.length - 1 ||
                          busy !== null ||
                          hasQueuedImages ||
                          submitted ||
                          !canEditLoadedPost
                        }
                        onClick={() =>
                          setImageMediaIds((current) =>
                            reorderCommunityImages(current, index, 1),
                          )
                        }
                        type="button"
                      >
                        Chuyển xuống
                      </button>
                      <button
                        aria-label={`Xóa ảnh ${index + 1}`}
                        className="min-h-10 rounded-lg px-3 text-sm font-semibold text-red-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] disabled:opacity-50"
                        disabled={
                          busy !== null ||
                          hasQueuedImages ||
                          submitted ||
                          !canEditLoadedPost
                        }
                        onClick={() =>
                          setImageMediaIds((current) =>
                            current.filter((id) => id !== mediaId),
                          )
                        }
                        type="button"
                      >
                        Xóa
                      </button>
                    </li>
                  ))}
                </ol>
              ) : null}
              {draft?.status === "DRAFT" && !previewMode ? (
                <CommunityPostImages
                  images={imageMediaIds.flatMap((id) => {
                    const image = draft.images.find((item) => item.id === id);
                    return image ? [image] : [];
                  })}
                  postSlug={draft.slug}
                  postTitle={draft.title}
                />
              ) : null}
            </section>
            <div className="flex flex-col-reverse gap-3 border-t border-[var(--theme-border)] pt-5 sm:flex-row sm:justify-end">
              <p
                aria-live="polite"
                className="self-center text-sm text-[var(--theme-muted)]"
                role="status"
              >
                {creationUnconfirmed
                  ? "Tạm dừng tự lưu vì chưa nhận được mã bản nháp. Kiểm tra trước khi lưu hoặc đăng lại để tránh tạo bản trùng."
                  : !valid
                    ? "Nhập tiêu đề, nội dung và chuyên mục để bật tự lưu."
                    : unconfirmedId
                      ? ""
                      : autoSaveStatus === "saving"
                        ? "Đang tự lưu bản nháp…"
                        : autoSaveStatus === "saved" && !changedSinceSave
                          ? "Bản nháp đã tự lưu."
                          : autoSaveStatus === "error"
                            ? "Chưa thể tự lưu. Hãy thử lại bằng nút lưu bản nháp."
                            : changedSinceSave
                              ? "Thay đổi sẽ tự lưu khi bạn tạm dừng nhập."
                              : ""}
                {creationUnconfirmed && (
                  <Link
                    href="/community/mine?status=DRAFT"
                    target="_blank"
                    rel="noopener noreferrer"
                    prefetch={false}
                    className="flex min-h-11 w-fit items-center font-bold text-[var(--theme-accent)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
                  >
                    Xem bản nháp ở tab mới
                  </Link>
                )}
              </p>
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--theme-border)] px-5 text-sm font-bold text-[var(--theme-text)] transition hover:border-[var(--theme-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={
                  !valid ||
                  !changedSinceSave ||
                  busy !== null ||
                  autoSaveStatus === "saving" ||
                  hasQueuedImages ||
                  submitted ||
                  !canEditLoadedPost
                }
                onClick={() => void saveDraft()}
                type="button"
              >
                {busy === "save" ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                ) : (
                  <Save aria-hidden="true" className="size-4" />
                )}
                {postId ? "Lưu thay đổi" : "Lưu bản nháp"}
              </button>
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--theme-accent)] px-5 text-sm font-bold text-[var(--theme-accent-contrast)] transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={
                  !valid ||
                  busy !== null ||
                  autoSaveStatus === "saving" ||
                  hasQueuedImages ||
                  submitted ||
                  !canEditLoadedPost
                }
                type="submit"
              >
                {busy === "submit" ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                ) : (
                  <Send aria-hidden="true" className="size-4" />
                )}
                {postId ? "Cập nhật bài viết" : "Đăng bài"}
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  );
}

const controlClass =
  "mt-2 min-h-12 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 text-base font-normal sm:text-sm text-[var(--theme-text)] outline-none transition focus:border-[var(--theme-accent)] focus:ring-2 focus:ring-[var(--theme-accent)]/20 disabled:cursor-not-allowed disabled:opacity-60";
const searchControlClass =
  "min-h-12 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 text-base font-normal sm:text-sm text-[var(--theme-text)] outline-none transition focus:border-[var(--theme-accent)] focus:ring-2 focus:ring-[var(--theme-accent)]/20 disabled:cursor-not-allowed disabled:opacity-60";
const COMMUNITY_IMAGE_MAX_COUNT = communityPostImageLimits.maxCount;
const COMMUNITY_IMAGE_MAX_BYTES = communityPostImageLimits.maxBytes;
const COMMUNITY_AUTO_SAVE_DELAY_MS = 1_200;

function sameInput(
  current: CommunityPostInput,
  saved: CommunityPostInput | null,
): boolean {
  return Boolean(
    saved &&
      current.title === saved.title &&
      current.content === saved.content &&
      current.categoryId === saved.categoryId &&
      current.relatedWorkId === saved.relatedWorkId &&
      sameStringList(current.imageMediaIds ?? [], saved.imageMediaIds ?? []),
  );
}

function hasUncertainResponse(reason: unknown) {
  const status =
    reason && typeof reason === "object" && "status" in reason
      ? reason.status
      : undefined;
  return (
    typeof status !== "number" ||
    status < 400 ||
    status === 408 ||
    status >= 500
  );
}

function snapshotInput(input: CommunityPostInput): CommunityPostInput {
  return {
    ...input,
    imageMediaIds: [...(input.imageMediaIds ?? [])],
  };
}

function ToolbarButton({
  children,
  disabled = false,
  label,
  onClick,
}: {
  children: ReactNode;
  disabled?: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={label}
      className="grid size-11 place-items-center rounded-lg text-[var(--theme-text)] sm:size-10 hover:bg-[var(--theme-surface)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--theme-accent)] disabled:cursor-not-allowed disabled:opacity-40"
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

function sameStringList(current: string[], saved: string[]): boolean {
  return (
    current.length === saved.length &&
    current.every((value, index) => value === saved[index])
  );
}

function reorderCommunityImages(
  imageIds: string[],
  index: number,
  direction: -1 | 1,
): string[] {
  const target = index + direction;
  if (target < 0 || target >= imageIds.length) return imageIds;
  const reordered = [...imageIds];
  [reordered[index], reordered[target]] = [
    reordered[target]!,
    reordered[index]!,
  ];
  return reordered;
}

function getErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return "Không thể lưu bài viết. Vui lòng thử lại.";
}
