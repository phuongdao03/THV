"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, Share2, UserRound, UserRoundCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import { CommunityPostCard } from "@/components/community/community-post-card";
import {
  CommunityFeaturedWorks,
  CommunityPortfolioEditor,
  featuredCertificateLink,
  type CommunityPortfolioSection,
} from "@/components/community/community-portfolio";
import {
  CommunityMembershipBadge,
  CommunityProfilePreview,
  CommunityPublicHandle,
  CommunityRoleBadge,
  communityProfileHref,
  hasPublicUsername,
  isMembershipStaffIdentity,
  useCommunityFollow,
} from "@/components/community/community-user-identity";
import { MembershipAvatar } from "@/components/ui/membership-avatar";
import { communityMemberApi, mediaApi } from "@/lib/api/client";
import { useAuthUser } from "@/lib/auth/user-context";
import { usernamePattern } from "@/lib/auth/username";
import { mediaPolicies, uploadMedia } from "@/lib/media/upload";
import type { CommunityMemberCard } from "@/lib/api/community-types";

const PAGE_SIZE = 20;
const profileTierRank = {
  MEMBER: 0,
  SILVER: 1,
  COMPANION: 2,
  PRESTIGE: 3,
} as const;

export function CommunityMemberProfile({
  username,
  page = 1,
  view = "posts",
  vanityRoute = false,
}: {
  username: string;
  page?: number;
  view?: "posts" | "followers" | "following";
  vanityRoute?: boolean;
}) {
  const user = useAuthUser();
  const viewerKey = user?.id ?? "anonymous";
  const router = useRouter();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [portfolioEditor, setPortfolioEditor] = useState<{
    ownerId: string;
    section: CommunityPortfolioSection;
  } | null>(null);
  const portfolioEditorTrigger = useRef<HTMLButtonElement>(null);
  const [profileError, setProfileError] = useState(false);
  const [shareStatus, setShareStatus] = useState<"idle" | "copied" | "manual">(
    "idle",
  );
  const [avatarMediaId, setAvatarMediaId] = useState<string | null | undefined>(
    undefined,
  );
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [coverMediaId, setCoverMediaId] = useState<string | null | undefined>(
    undefined,
  );
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [avatarUpload, setAvatarUpload] = useState({
    busy: false,
    progress: 0,
    stage: "",
    error: "",
  });
  const [coverUpload, setCoverUpload] = useState({
    busy: false,
    progress: 0,
    stage: "",
    error: "",
  });
  const [draft, setDraft] = useState({
    username: "",
    displayName: "",
    bio: "",
    professionalTitle: "",
    organization: "",
    activityFields: "",
    professionalLinks: "",
  });
  useEffect(
    () => () => {
      if (avatarPreviewUrl?.startsWith("blob:"))
        URL.revokeObjectURL(avatarPreviewUrl);
    },
    [avatarPreviewUrl],
  );
  useEffect(
    () => () => {
      if (coverPreviewUrl?.startsWith("blob:"))
        URL.revokeObjectURL(coverPreviewUrl);
    },
    [coverPreviewUrl],
  );
  const profileKey = ["community", "member", username, viewerKey] as const;
  const postsKey = [
    "community",
    "member-posts",
    username,
    page,
    viewerKey,
  ] as const;
  const membersKey = [
    "community",
    "member-list",
    username,
    view,
    page,
    viewerKey,
  ] as const;
  const profile = useQuery({
    queryKey: profileKey,
    queryFn: ({ signal }) => communityMemberApi.profile(username, signal),
    staleTime: 30_000,
  });
  const posts = useQuery({
    queryKey: postsKey,
    queryFn: ({ signal }) => communityMemberApi.posts(username, page, signal),
    enabled: view === "posts",
    staleTime: 30_000,
  });
  const canonicalUsername = profile.data?.username;
  const portfolio = useQuery({
    queryKey: ["community", "member-portfolio", username] as const,
    queryFn: ({ signal }) => communityMemberApi.portfolio(username, signal),
    enabled: profile.isSuccess,
    gcTime: 0,
  });
  const featuredCertificates = useQuery({
    queryKey: ["community", "member-featured-certificates", username] as const,
    queryFn: ({ signal }) =>
      communityMemberApi.featuredCertificates(username, signal),
    enabled: profile.isSuccess,
    gcTime: 0,
  });
  useEffect(() => {
    if (!vanityRoute || !canonicalUsername || canonicalUsername === username)
      return;
    router.replace(
      `/u/${encodeURIComponent(canonicalUsername)}${window.location.search}`,
    );
  }, [canonicalUsername, router, username, vanityRoute]);
  const members = useQuery({
    queryKey: membersKey,
    queryFn: ({ signal }) =>
      view === "followers"
        ? communityMemberApi.followers(username, page, signal)
        : communityMemberApi.following(username, page, signal),
    enabled: view !== "posts",
    staleTime: 30_000,
  });
  const follow = useCommunityFollow(profileKey);
  const updateProfile = useMutation({
    mutationFn: () =>
      communityMemberApi.updateProfile({
        ...(draft.username ? { username: draft.username } : {}),
        displayName: draft.displayName.trim() || null,
        ...(avatarMediaId !== undefined ? { avatarMediaId } : {}),
        ...(coverMediaId !== undefined ? { coverMediaId } : {}),
        bio: draft.bio.trim() || null,
        ...(profileTierRank[profile.data?.membershipTier ?? "MEMBER"] >= 1
          ? {
              professionalTitle: draft.professionalTitle.trim() || null,
              organization: draft.organization.trim() || null,
              activityFields: draft.activityFields.trim() || null,
              professionalLinks: draft.professionalLinks
                .split(/\r?\n/)
                .map((link) => link.trim())
                .filter(Boolean),
            }
          : {}),
      }),
    onSuccess: (result) => {
      setProfileError(false);
      setEditing(false);
      setAvatarMediaId(undefined);
      setAvatarPreviewUrl(null);
      setAvatarUpload({ busy: false, progress: 0, stage: "", error: "" });
      setCoverMediaId(undefined);
      setCoverPreviewUrl(null);
      setCoverUpload({ busy: false, progress: 0, stage: "", error: "" });
      queryClient.setQueryData(profileKey, result);
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
      void queryClient.invalidateQueries({
        queryKey: ["community"],
        predicate: (query) =>
          query.queryKey[1] !== "member" || query.queryKey[2] !== username,
      });
      if (!vanityRoute && result.username !== username)
        router.replace(
          `/community/members/${encodeURIComponent(result.username)}`,
        );
    },
    onError: () => setProfileError(true),
  });
  const totalPages = Math.max(
    1,
    Math.ceil(
      (posts.data?.meta.total ?? 0) / (posts.data?.meta.pageSize || PAGE_SIZE),
    ),
  );
  const memberTotalPages = Math.max(
    1,
    Math.ceil(
      (members.data?.meta.total ?? 0) /
        (members.data?.meta.pageSize || PAGE_SIZE),
    ),
  );

  if (profile.isPending) {
    return (
      <div
        aria-label="Đang tải hồ sơ thành viên"
        className="public-theme-surface min-h-[calc(100dvh-5rem)] px-4 py-12 sm:px-6"
        role="status"
      >
        <div
          aria-hidden="true"
          className="mx-auto max-w-5xl animate-pulse space-y-5"
        >
          <div className="h-28 rounded-2xl bg-[var(--theme-elevated)]" />
          <div className="h-7 w-1/3 rounded bg-[var(--theme-elevated)]" />
          <div className="h-20 rounded-xl bg-[var(--theme-elevated)]" />
        </div>
      </div>
    );
  }

  if (profile.isError || !profile.data) {
    return (
      <div className="public-theme-surface min-h-[calc(100dvh-5rem)] px-4 py-16 sm:px-6">
        <section
          className="mx-auto max-w-2xl rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-7 text-center"
          role="alert"
        >
          <h1 className="text-2xl font-bold text-[var(--theme-text)]">
            Không tìm thấy thành viên
          </h1>
          <p className="mt-3 text-sm text-[var(--theme-muted)]">
            Hồ sơ này có thể đã ngừng hoạt động hoặc không tồn tại.
          </p>
          <Link
            className="mt-5 inline-flex min-h-10 items-center rounded-lg bg-[var(--theme-accent)] px-4 text-sm font-bold text-[var(--theme-accent-contrast)]"
            href="/community"
          >
            Về cộng đồng
          </Link>
        </section>
      </div>
    );
  }

  const member = profile.data;
  const isMembershipStaff = isMembershipStaffIdentity(member);
  const isSelf = user?.id === member.id;
  const safeAvatarUrl = getSafeAvatarUrl(member.avatarUrl);
  const safeCoverUrl = getSafeAvatarUrl(member.coverUrl ?? null);
  const profileCoverImage =
    editing && coverMediaId === null ? null : coverPreviewUrl || safeCoverUrl;
  const total = posts.data?.meta.total ?? member.publishedPostCount;

  function beginProfileEdit() {
    setDraft({
      username: hasPublicUsername(member.username) ? member.username : "",
      displayName: member.displayName || "",
      bio: member.bio || "",
      professionalTitle: member.professionalTitle || "",
      organization: member.organization || "",
      activityFields: member.activityFields || "",
      professionalLinks: member.professionalLinks?.join("\n") || "",
    });
    setAvatarMediaId(undefined);
    setAvatarPreviewUrl(null);
    setAvatarUpload({ busy: false, progress: 0, stage: "", error: "" });
    setCoverMediaId(undefined);
    setCoverPreviewUrl(null);
    setCoverUpload({ busy: false, progress: 0, stage: "", error: "" });
    setProfileError(false);
    setEditing(true);
  }

  async function selectAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    const previousMediaId = avatarMediaId;
    const preview = URL.createObjectURL(file);
    setAvatarPreviewUrl(preview);
    setAvatarMediaId(undefined);
    setAvatarUpload({
      busy: true,
      progress: 0,
      stage: "Đang tải ảnh lên…",
      error: "",
    });
    if (typeof previousMediaId === "string") {
      await mediaApi.deleteAsset(previousMediaId).catch(() => undefined);
    }
    try {
      const asset = await uploadMedia(file, "AVATAR", {
        onProgress: (progress) =>
          setAvatarUpload((current) => ({ ...current, progress })),
        onStage: (stage) =>
          setAvatarUpload((current) => ({
            ...current,
            stage:
              stage === "inspecting"
                ? "Đang kiểm tra ảnh an toàn…"
                : stage === "verifying"
                  ? "Đang xác nhận ảnh…"
                  : "Đang tải ảnh lên…",
          })),
      });
      setAvatarMediaId(asset.id);
      setAvatarUpload({
        busy: false,
        progress: 100,
        stage: "Ảnh đã tải lên và được xác minh.",
        error: "",
      });
    } catch (error) {
      setAvatarPreviewUrl(null);
      setAvatarUpload({
        busy: false,
        progress: 0,
        stage: "",
        error:
          error instanceof Error
            ? error.message
            : "Không thể tải ảnh. Vui lòng thử lại.",
      });
    }
  }

  async function clearAvatar() {
    if (typeof avatarMediaId === "string") {
      await mediaApi.deleteAsset(avatarMediaId).catch(() => undefined);
    }
    setAvatarMediaId(null);
    setAvatarPreviewUrl(null);
    setAvatarUpload({ busy: false, progress: 0, stage: "", error: "" });
  }

  async function selectCover(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    const previousMediaId = coverMediaId;
    const preview = URL.createObjectURL(file);
    setCoverPreviewUrl(preview);
    setCoverMediaId(undefined);
    setCoverUpload({
      busy: true,
      progress: 0,
      stage: "Đang tải ảnh lên…",
      error: "",
    });
    if (typeof previousMediaId === "string") {
      await mediaApi.deleteAsset(previousMediaId).catch(() => undefined);
    }
    try {
      const asset = await uploadMedia(file, "COMMUNITY_COVER", {
        onProgress: (progress) =>
          setCoverUpload((current) => ({ ...current, progress })),
        onStage: (stage) =>
          setCoverUpload((current) => ({
            ...current,
            stage:
              stage === "inspecting"
                ? "Đang kiểm tra ảnh an toàn…"
                : stage === "verifying"
                  ? "Đang xác nhận ảnh…"
                  : "Đang tải ảnh lên…",
          })),
      });
      setCoverMediaId(asset.id);
      setCoverUpload({
        busy: false,
        progress: 100,
        stage: "Ảnh đã tải lên và được xác minh.",
        error: "",
      });
    } catch (error) {
      setCoverPreviewUrl(null);
      setCoverUpload({
        busy: false,
        progress: 0,
        stage: "",
        error:
          error instanceof Error
            ? error.message
            : "Không thể tải ảnh. Vui lòng thử lại.",
      });
    }
  }

  async function clearCover() {
    if (typeof coverMediaId === "string") {
      await mediaApi.deleteAsset(coverMediaId).catch(() => undefined);
    }
    setCoverMediaId(null);
    setCoverPreviewUrl(null);
    setCoverUpload({ busy: false, progress: 0, stage: "", error: "" });
  }

  async function cancelProfileEdit() {
    if (typeof avatarMediaId === "string") {
      await mediaApi.deleteAsset(avatarMediaId).catch(() => undefined);
    }
    setAvatarMediaId(undefined);
    setAvatarPreviewUrl(null);
    setAvatarUpload({ busy: false, progress: 0, stage: "", error: "" });
    if (typeof coverMediaId === "string") {
      await mediaApi.deleteAsset(coverMediaId).catch(() => undefined);
    }
    setCoverMediaId(undefined);
    setCoverPreviewUrl(null);
    setCoverUpload({ busy: false, progress: 0, stage: "", error: "" });
    setEditing(false);
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateProfile.mutate();
  }

  const publicPath = communityProfileHref(member.username);
  const professionalLinks = (member.professionalLinks ?? [])
    .map(getPublicProfessionalLink)
    .filter((link) => link !== null);
  async function shareProfile() {
    const url = new URL(publicPath, window.location.origin).href;
    if (navigator.share) {
      try {
        await navigator.share({ title: member.displayName, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareStatus("copied");
    } catch {
      setShareStatus("manual");
    }
  }

  return (
    <div className="public-theme-surface min-h-[calc(100dvh-5rem)]">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <Link
          className="inline-flex min-h-10 items-center text-sm font-semibold text-[var(--theme-muted)] hover:text-[var(--theme-accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--theme-accent)]"
          href="/community"
        >
          ← Về cộng đồng
        </Link>
        <section
          aria-labelledby="community-member-name"
          className="relative mt-5 overflow-hidden rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 pt-40 sm:p-7 sm:pt-48"
          id="community-member-about"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-32 overflow-hidden bg-[var(--theme-accent)] sm:h-40"
          >
            {profileCoverImage ? (
              <Image
                alt=""
                className="object-cover"
                fill
                sizes="(max-width: 768px) 100vw, 960px"
                src={
                  profileCoverImage.startsWith("blob:")
                    ? profileCoverImage
                    : `${profileCoverImage}${profileCoverImage.includes("?") ? "&" : "?"}width=1440`
                }
                unoptimized
              />
            ) : (
              <Image
                alt=""
                src="/assets/brand/trong-dong.png"
                width={240}
                height={240}
                className="absolute -top-24 right-0 size-60 opacity-30 sm:right-8"
              />
            )}
          </div>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-4 sm:gap-5">
              <MembershipAvatar
                displayName={member.displayName}
                size={80}
                showFrame={!isMembershipStaff}
                src={member.avatarUrl}
                tier={member.membershipTier ?? "MEMBER"}
              />
              <div className="min-w-0">
                <h1
                  id="community-member-name"
                  className="mt-2 break-words text-3xl font-bold tracking-tight text-[var(--theme-text)] sm:text-4xl"
                >
                  {member.displayName || "Thành viên"}
                </h1>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <CommunityRoleBadge
                    isAdmin={member.isAdmin}
                    roleLabel={member.roleLabel}
                  />
                  <CommunityMembershipBadge
                    tier={member.membershipTier ?? "MEMBER"}
                    isMembershipStaff={isMembershipStaff}
                  />
                </div>
                <CommunityPublicHandle
                  username={member.username}
                  className="mt-1 block text-sm break-all text-[var(--theme-muted)]"
                />
                {member.bio ? (
                  <p className="mt-4 max-w-2xl whitespace-pre-wrap break-words text-sm leading-6 text-[var(--theme-text)] sm:text-base">
                    {member.bio}
                  </p>
                ) : null}
                {member.professionalTitle ||
                member.organization ||
                member.activityFields ? (
                  <div className="mt-3 space-y-1 text-sm text-[var(--theme-muted)]">
                    {member.professionalTitle ? (
                      <p>{member.professionalTitle}</p>
                    ) : null}
                    {member.organization ? <p>{member.organization}</p> : null}
                    {member.activityFields ? (
                      <p>Lĩnh vực: {member.activityFields}</p>
                    ) : null}
                  </div>
                ) : null}
                {professionalLinks.length ? (
                  <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                    {professionalLinks.map((link) => (
                      <li key={link.href}>
                        <a
                          className="inline-flex min-h-10 items-center font-semibold text-[var(--theme-accent)] underline underline-offset-4"
                          href={link.href}
                          rel="noreferrer"
                          target="_blank"
                        >
                          {link.hostname}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className={followClass(false)}
                onClick={() => void shareProfile()}
                type="button"
              >
                <Share2 aria-hidden="true" className="size-4" />
                Chia sẻ hồ sơ
              </button>
              {isSelf ? (
                <button
                  className={followClass(false)}
                  onClick={beginProfileEdit}
                  type="button"
                >
                  Chỉnh sửa hồ sơ
                </button>
              ) : user ? (
                <button
                  aria-pressed={member.viewerIsFollowing}
                  className={followClass(member.viewerIsFollowing)}
                  disabled={follow.isPending}
                  onClick={() => follow.mutate(member)}
                  type="button"
                >
                  {follow.isPending ? (
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-4 animate-spin"
                    />
                  ) : member.viewerIsFollowing ? (
                    <UserRoundCheck aria-hidden="true" className="size-4" />
                  ) : (
                    <UserRound aria-hidden="true" className="size-4" />
                  )}
                  {member.viewerIsFollowing ? "Đang theo dõi" : "Theo dõi"}
                </button>
              ) : (
                <Link
                  className={followClass(false)}
                  href={`/login?next=${encodeURIComponent(publicPath)}`}
                >
                  Đăng nhập để theo dõi
                </Link>
              )}
            </div>
          </div>
          {shareStatus === "copied" ? (
            <p className="mt-3 text-sm text-[var(--theme-muted)]" role="status">
              Đã sao chép liên kết hồ sơ.
            </p>
          ) : null}
          {shareStatus === "manual" ? (
            <label className="mt-3 block text-sm text-[var(--theme-muted)]">
              Liên kết hồ sơ
              <input
                className={profileInputClass}
                readOnly
                value={new URL(publicPath, window.location.origin).href}
                onFocus={(event) => event.currentTarget.select()}
              />
            </label>
          ) : null}
          {follow.isError ? (
            <p className="mt-4 text-sm font-semibold text-red-700" role="alert">
              Chưa thể cập nhật theo dõi. Vui lòng thử lại.
            </p>
          ) : null}
          {editing ? (
            <form
              aria-label="Chỉnh sửa hồ sơ cộng đồng"
              className="mt-6 grid gap-4 border-t border-[var(--theme-border)] pt-5 sm:grid-cols-2"
              onSubmit={saveProfile}
            >
              <label className="text-sm font-semibold text-[var(--theme-text)]">
                Tên người dùng
                <input
                  autoComplete="username"
                  className={profileInputClass}
                  maxLength={24}
                  minLength={3}
                  onChange={(event) =>
                    setDraft({ ...draft, username: event.target.value })
                  }
                  pattern={
                    draft.username === member.username
                      ? undefined
                      : usernamePattern.source
                  }
                  value={draft.username}
                />
              </label>
              <label className="text-sm font-semibold text-[var(--theme-text)]">
                Tên hiển thị
                <input
                  className={profileInputClass}
                  maxLength={120}
                  onChange={(event) =>
                    setDraft({ ...draft, displayName: event.target.value })
                  }
                  value={draft.displayName}
                />
              </label>
              <div className="text-sm font-semibold text-[var(--theme-text)]">
                <label htmlFor="community-avatar-upload">Ảnh đại diện</label>
                <div className="mt-2 flex flex-wrap items-center gap-4">
                  <div
                    className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border border-[var(--theme-border)] bg-[var(--theme-elevated)] text-sm font-bold text-[var(--theme-accent)]"
                    aria-hidden="true"
                  >
                    {avatarPreviewUrl ||
                    (avatarMediaId !== null ? safeAvatarUrl : null) ? (
                      <Image
                        alt=""
                        className="size-full object-cover"
                        height={64}
                        src={avatarPreviewUrl || safeAvatarUrl || ""}
                        unoptimized
                        width={64}
                      />
                    ) : (
                      getInitials(draft.displayName || member.displayName)
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <input
                      accept={mediaPolicies.AVATAR.accept}
                      className="block min-h-11 w-full text-sm text-[var(--theme-muted)] file:mr-3 file:min-h-10 file:rounded-lg file:border-0 file:bg-[var(--theme-accent)] file:px-4 file:font-bold file:text-[var(--theme-accent-contrast)]"
                      disabled={
                        avatarUpload.busy ||
                        coverUpload.busy ||
                        updateProfile.isPending
                      }
                      id="community-avatar-upload"
                      onChange={selectAvatar}
                      type="file"
                    />
                    <p className="mt-1 text-xs font-normal text-[var(--theme-muted)]">
                      JPEG, PNG hoặc WebP · tối đa 5 MB
                    </p>
                    {avatarUpload.busy ? (
                      <p
                        className="mt-2 text-xs font-semibold text-[var(--theme-accent)]"
                        role="status"
                      >
                        {avatarUpload.stage}{" "}
                        {avatarUpload.progress > 0
                          ? `${avatarUpload.progress}%`
                          : ""}
                      </p>
                    ) : avatarUpload.stage ? (
                      <p
                        className="mt-2 text-xs font-semibold text-emerald-700"
                        role="status"
                      >
                        {avatarUpload.stage}
                      </p>
                    ) : null}
                    {avatarUpload.error ? (
                      <p
                        className="mt-2 text-xs font-semibold text-red-700"
                        role="alert"
                      >
                        {avatarUpload.error}
                      </p>
                    ) : null}
                    {avatarPreviewUrl ||
                    (avatarMediaId !== null && safeAvatarUrl) ? (
                      <button
                        className="mt-2 text-xs font-bold text-[var(--theme-accent)] underline underline-offset-4"
                        disabled={
                          avatarUpload.busy ||
                          coverUpload.busy ||
                          updateProfile.isPending
                        }
                        onClick={() => void clearAvatar()}
                        type="button"
                      >
                        Xóa ảnh
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
              <div className="text-sm font-semibold text-[var(--theme-text)] sm:col-span-2">
                <label htmlFor="community-cover-upload">Ảnh bìa hồ sơ</label>
                <div className="mt-2 grid gap-3 sm:grid-cols-[minmax(0,24rem)_1fr] sm:items-center">
                  <div className="relative h-28 overflow-hidden rounded-xl border border-[var(--theme-border)] bg-[var(--theme-elevated)]">
                    {coverPreviewUrl ||
                    (coverMediaId !== null ? safeCoverUrl : null) ? (
                      <Image
                        alt=""
                        className="object-cover"
                        fill
                        sizes="(max-width: 640px) 100vw, 384px"
                        src={coverPreviewUrl || safeCoverUrl || ""}
                        unoptimized
                      />
                    ) : (
                      <div className="grid size-full place-items-center bg-[var(--theme-accent)] text-xs font-bold text-[var(--theme-accent-contrast)]">
                        Chưa có ảnh bìa
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <input
                      accept={mediaPolicies.COMMUNITY_COVER.accept}
                      className="block min-h-11 w-full text-sm text-[var(--theme-muted)] file:mr-3 file:min-h-10 file:rounded-lg file:border-0 file:bg-[var(--theme-accent)] file:px-4 file:font-bold file:text-[var(--theme-accent-contrast)]"
                      disabled={
                        coverUpload.busy ||
                        avatarUpload.busy ||
                        updateProfile.isPending
                      }
                      id="community-cover-upload"
                      onChange={selectCover}
                      type="file"
                    />
                    <p className="mt-1 text-xs font-normal text-[var(--theme-muted)]">
                      JPEG, PNG hoặc WebP · tối đa 5 MB
                    </p>
                    {coverUpload.busy ? (
                      <p
                        className="mt-2 text-xs font-semibold text-[var(--theme-accent)]"
                        role="status"
                      >
                        {coverUpload.stage}{" "}
                        {coverUpload.progress > 0
                          ? `${coverUpload.progress}%`
                          : ""}
                      </p>
                    ) : coverUpload.stage ? (
                      <p
                        className="mt-2 text-xs font-semibold text-emerald-700"
                        role="status"
                      >
                        {coverUpload.stage}
                      </p>
                    ) : null}
                    {coverUpload.error ? (
                      <p
                        className="mt-2 text-xs font-semibold text-red-700"
                        role="alert"
                      >
                        {coverUpload.error}
                      </p>
                    ) : null}
                    {coverPreviewUrl ||
                    (coverMediaId !== null && safeCoverUrl) ? (
                      <button
                        className="mt-2 text-xs font-bold text-[var(--theme-accent)] underline underline-offset-4"
                        disabled={
                          coverUpload.busy ||
                          avatarUpload.busy ||
                          updateProfile.isPending
                        }
                        onClick={() => void clearCover()}
                        type="button"
                      >
                        Xóa ảnh bìa
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
              <label className="text-sm font-semibold text-[var(--theme-text)] sm:col-span-2">
                Giới thiệu
                <textarea
                  aria-describedby="community-profile-public-visibility"
                  className={profileInputClass}
                  maxLength={500}
                  onChange={(event) =>
                    setDraft({ ...draft, bio: event.target.value })
                  }
                  rows={4}
                  value={draft.bio}
                />
              </label>
              <p
                className="text-sm text-[var(--theme-muted)] sm:col-span-2"
                id="community-profile-public-visibility"
              >
                Giới thiệu và thông tin chuyên môn hiển thị trên hồ sơ công khai
                sau khi lưu.
              </p>
              {!isMembershipStaff &&
              profileTierRank[member.membershipTier ?? "MEMBER"] >= 1 ? (
                <div className="grid gap-4 border-t border-[var(--theme-border)] pt-4 sm:col-span-2 sm:grid-cols-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--theme-accent)] sm:col-span-2">
                    Hồ sơ chuyên môn · quyền lợi hạng Bạc trở lên
                  </p>
                  <label className="text-sm font-semibold text-[var(--theme-text)]">
                    Chức danh chuyên môn
                    <input
                      className={profileInputClass}
                      maxLength={120}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          professionalTitle: event.target.value,
                        })
                      }
                      value={draft.professionalTitle}
                    />
                  </label>
                  <label className="text-sm font-semibold text-[var(--theme-text)]">
                    Tổ chức
                    <input
                      className={profileInputClass}
                      maxLength={160}
                      onChange={(event) =>
                        setDraft({ ...draft, organization: event.target.value })
                      }
                      value={draft.organization}
                    />
                  </label>
                  <label className="text-sm font-semibold text-[var(--theme-text)] sm:col-span-2">
                    Lĩnh vực hoạt động
                    <input
                      className={profileInputClass}
                      maxLength={300}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          activityFields: event.target.value,
                        })
                      }
                      value={draft.activityFields}
                    />
                  </label>
                  <label className="text-sm font-semibold text-[var(--theme-text)] sm:col-span-2">
                    Liên kết chuyên môn (mỗi dòng một địa chỉ HTTPS, tối đa 5)
                    <textarea
                      className={profileInputClass}
                      maxLength={2500}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          professionalLinks: event.target.value,
                        })
                      }
                      rows={3}
                      value={draft.professionalLinks}
                    />
                  </label>
                </div>
              ) : null}
              {profileError ? (
                <p
                  className="text-sm font-semibold text-red-700 sm:col-span-2"
                  role="alert"
                >
                  Chưa thể lưu hồ sơ. Vui lòng kiểm tra tên người dùng và thử
                  lại.
                </p>
              ) : null}
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <button
                  className={followClass(false)}
                  disabled={
                    updateProfile.isPending ||
                    avatarUpload.busy ||
                    coverUpload.busy
                  }
                  type="submit"
                >
                  {updateProfile.isPending ? (
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-4 animate-spin"
                    />
                  ) : null}
                  Lưu hồ sơ
                </button>
                <button
                  className={editCancelClass}
                  disabled={
                    avatarUpload.busy ||
                    coverUpload.busy ||
                    updateProfile.isPending
                  }
                  onClick={() => void cancelProfileEdit()}
                  type="button"
                >
                  Hủy
                </button>
              </div>
            </form>
          ) : null}
          <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-[var(--theme-border)] pt-5 text-sm sm:grid-cols-4">
            <Stat label="Bài viết" value={member.publishedPostCount} />
            <StatLink
              label="Người theo dõi"
              value={member.followerCount}
              href={memberPageHref(username, 1, "followers")}
            />
            <StatLink
              label="Đang theo dõi"
              value={member.followingCount}
              href={memberPageHref(username, 1, "following")}
            />
            <div>
              <dt className="text-[var(--theme-muted)]">Tham gia</dt>
              <dd className="mt-1 font-semibold text-[var(--theme-text)]">
                {formatDate(member.joinedAt)}
              </dd>
            </div>
          </dl>
        </section>

        {isSelf ? (
          <div className="mt-6 flex flex-wrap gap-2">
            {(["works", "certificates"] as const).map((section) => {
              const editorOpen = portfolioEditor?.ownerId === member.id;
              const selected =
                editorOpen && portfolioEditor.section === section;
              return (
                <button
                  key={section}
                  className={`${followClass(false)} disabled:opacity-50`}
                  aria-expanded={selected}
                  disabled={editorOpen && !selected}
                  onClick={(event) => {
                    portfolioEditorTrigger.current = event.currentTarget;
                    setPortfolioEditor({ ownerId: member.id, section });
                  }}
                  type="button"
                >
                  {section === "works"
                    ? "Chỉnh sửa tác phẩm nổi bật"
                    : "Chỉnh sửa bằng xác lập nổi bật"}
                </button>
              );
            })}
          </div>
        ) : null}
        {isSelf && portfolioEditor?.ownerId === member.id ? (
          <CommunityPortfolioEditor
            key={`${member.id}:${portfolioEditor.section}`}
            ownerId={member.id}
            section={portfolioEditor.section}
            onClose={() => {
              setPortfolioEditor(null);
              portfolioEditorTrigger.current?.focus();
            }}
          />
        ) : null}
        {portfolio.isSuccess && portfolio.data.length > 0 ? (
          <section
            aria-labelledby="community-member-featured-works"
            className="mt-6 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5"
          >
            <h2
              id="community-member-featured-works"
              className="text-xl font-bold text-[var(--theme-text)]"
            >
              Tác phẩm nổi bật
            </h2>
            <CommunityFeaturedWorks works={portfolio.data} />
          </section>
        ) : null}

        {featuredCertificates.isSuccess &&
        featuredCertificates.data.length > 0 ? (
          <section
            aria-labelledby="community-member-featured-certificates"
            className="mt-6 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5"
          >
            <h2
              id="community-member-featured-certificates"
              className="text-xl font-bold text-[var(--theme-text)]"
            >
              Bằng xác lập nổi bật
            </h2>
            <CommunityFeaturedWorks
              works={featuredCertificates.data.map(featuredCertificateLink)}
            />
          </section>
        ) : null}

        <nav
          aria-label="Nội dung hồ sơ"
          className="mt-8 flex flex-wrap gap-2 border-b border-[var(--theme-border)]"
        >
          <Link
            aria-current={view === "posts" ? "page" : undefined}
            className={profileTabClass(view === "posts")}
            href={memberPageHref(username, 1, "posts")}
          >
            Bài viết
          </Link>
          <Link
            className={profileTabClass(false)}
            href="#community-member-about"
          >
            Giới thiệu
          </Link>
          <Link
            aria-current={view === "followers" ? "page" : undefined}
            className={profileTabClass(view === "followers")}
            href={memberPageHref(username, 1, "followers")}
          >
            Người theo dõi
          </Link>
          <Link
            aria-current={view === "following" ? "page" : undefined}
            className={profileTabClass(view === "following")}
            href={memberPageHref(username, 1, "following")}
          >
            Đang theo dõi
          </Link>
        </nav>

        {view === "posts" ? (
          <section
            aria-labelledby="community-member-posts-title"
            className="mt-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--theme-border)] pb-4">
              <h2
                id="community-member-posts-title"
                className="text-2xl font-bold text-[var(--theme-text)]"
              >
                Bài viết đã đăng
              </h2>
              <p className="text-sm text-[var(--theme-muted)]">
                {total} bài viết
              </p>
            </div>
            {posts.isPending ? (
              <p
                className="py-7 text-sm text-[var(--theme-muted)]"
                role="status"
              >
                Đang tải bài viết…
              </p>
            ) : null}
            {posts.isError ? (
              <p
                className="py-7 text-sm font-semibold text-red-700"
                role="alert"
              >
                Chưa thể tải bài viết của thành viên này.
              </p>
            ) : null}
            {posts.data?.data.length === 0 ? (
              <p className="py-9 text-center text-sm text-[var(--theme-muted)]">
                Thành viên chưa có bài viết công khai.
              </p>
            ) : null}
            {posts.data?.data.length ? (
              <div className="divide-y divide-[var(--theme-border)]">
                {posts.data.data.map((post) => (
                  <CommunityPostCard key={post.id} post={post} />
                ))}
              </div>
            ) : null}
            {totalPages > 1 ? (
              <nav
                aria-label="Phân trang bài viết thành viên"
                className="flex items-center justify-between gap-3 border-t border-[var(--theme-border)] py-5"
              >
                {page > 1 ? (
                  <Link
                    className={paginationClass}
                    href={memberPageHref(username, page - 1)}
                  >
                    Trang trước
                  </Link>
                ) : (
                  <span aria-disabled="true" className={paginationClass}>
                    Trang trước
                  </span>
                )}
                <p
                  aria-live="polite"
                  className="text-sm text-[var(--theme-muted)]"
                >
                  Trang {page} / {totalPages}
                </p>
                {page < totalPages ? (
                  <Link
                    className={paginationClass}
                    href={memberPageHref(username, page + 1)}
                  >
                    Trang sau
                  </Link>
                ) : (
                  <span aria-disabled="true" className={paginationClass}>
                    Trang sau
                  </span>
                )}
              </nav>
            ) : null}
          </section>
        ) : (
          <section
            aria-labelledby="community-member-list-title"
            className="mt-5"
          >
            <div className="flex items-baseline justify-between gap-3 border-b border-[var(--theme-border)] pb-4">
              <h2
                className="text-2xl font-bold text-[var(--theme-text)]"
                id="community-member-list-title"
              >
                {view === "followers"
                  ? `Người theo dõi của ${member.displayName || "thành viên"}`
                  : `${member.displayName || "Thành viên"} đang theo dõi`}
              </h2>
              <p className="text-sm text-[var(--theme-muted)]">
                {members.data?.meta.total ?? 0} thành viên
              </p>
            </div>
            {members.isPending ? (
              <p
                className="py-7 text-sm text-[var(--theme-muted)]"
                role="status"
              >
                Đang tải danh sách…
              </p>
            ) : null}
            {members.isError ? (
              <p
                className="py-7 text-sm font-semibold text-red-700"
                role="alert"
              >
                Chưa thể tải danh sách thành viên.
              </p>
            ) : null}
            {members.data?.data.length === 0 ? (
              <p className="py-9 text-center text-sm text-[var(--theme-muted)]">
                Danh sách này chưa có thành viên.
              </p>
            ) : null}
            {members.data?.data.length ? (
              <ul className="divide-y divide-[var(--theme-border)]">
                {members.data.data.map((item) => (
                  <MemberRow key={item.id} member={item} />
                ))}
              </ul>
            ) : null}
            {memberTotalPages > 1 ? (
              <nav
                aria-label="Phân trang danh sách thành viên"
                className="flex items-center justify-between gap-3 border-t border-[var(--theme-border)] py-5"
              >
                {page > 1 ? (
                  <Link
                    className={paginationClass}
                    href={memberPageHref(username, page - 1, view)}
                  >
                    Trang trước
                  </Link>
                ) : (
                  <span aria-disabled="true" className={paginationClass}>
                    Trang trước
                  </span>
                )}
                <p
                  aria-live="polite"
                  className="text-sm text-[var(--theme-muted)]"
                >
                  Trang {page} / {memberTotalPages}
                </p>
                {page < memberTotalPages ? (
                  <Link
                    className={paginationClass}
                    href={memberPageHref(username, page + 1, view)}
                  >
                    Trang sau
                  </Link>
                ) : (
                  <span aria-disabled="true" className={paginationClass}>
                    Trang sau
                  </span>
                )}
              </nav>
            ) : null}
          </section>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-[var(--theme-muted)]">{label}</dt>
      <dd className="mt-1 font-semibold text-[var(--theme-text)]">{value}</dd>
    </div>
  );
}

function StatLink({
  label,
  value,
  href,
}: {
  label: string;
  value: number;
  href: string;
}) {
  return (
    <div>
      <dt className="text-[var(--theme-muted)]">{label}</dt>
      <dd className="mt-1">
        <Link
          className="font-semibold text-[var(--theme-accent)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
          href={href}
        >
          {label} {value}
        </Link>
      </dd>
    </div>
  );
}

function MemberRow({ member }: { member: CommunityMemberCard }) {
  return (
    <li className="flex min-w-0 items-center gap-3 py-4">
      <CommunityProfilePreview
        user={member}
        className="shrink-0"
        label={`Xem nhanh hồ sơ ${member.displayName}`}
      >
        <MembershipAvatar
          displayName={member.displayName || "Thành viên"}
          size={44}
          showFrame={!isMembershipStaffIdentity(member)}
          src={member.avatarUrl}
          tier={member.membershipTier ?? "MEMBER"}
        />
      </CommunityProfilePreview>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <CommunityProfilePreview
            className="truncate font-bold text-[var(--theme-text)] hover:text-[var(--theme-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
            user={member}
          >
            {member.displayName || "Thành viên"}
          </CommunityProfilePreview>
          <CommunityRoleBadge
            isAdmin={member.isAdmin}
            roleLabel={member.roleLabel}
          />
        </div>
        <CommunityPublicHandle
          username={member.username}
          className="block truncate text-sm text-[var(--theme-muted)]"
        />
      </div>
      {member.viewerIsFollowing ? (
        <span className="shrink-0 text-xs font-semibold text-[var(--theme-muted)]">
          Đang theo dõi
        </span>
      ) : null}
    </li>
  );
}

function getPublicProfessionalLink(value: string): URL | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password
      ? url
      : null;
  } catch {
    return null;
  }
}

function getSafeAvatarUrl(value: string | null): string | null {
  if (!value) return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? value : null;
  } catch {
    return null;
  }
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part.charAt(0))
    .join("")
    .toLocaleUpperCase("vi-VN");
}

function memberPageHref(
  username: string,
  page: number,
  view: "posts" | "followers" | "following" = "posts",
): string {
  const parameters = new URLSearchParams({ page: String(page) });
  if (view !== "posts") parameters.set("view", view);
  return `/community/members/${encodeURIComponent(username)}?${parameters.toString()}`;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Chưa rõ";
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium" }).format(date);
}

function followClass(active: boolean): string {
  return [
    "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] disabled:cursor-not-allowed disabled:opacity-60",
    active
      ? "border border-[var(--theme-border)] text-[var(--theme-text)]"
      : "bg-[var(--theme-accent)] text-[var(--theme-accent-contrast)]",
  ].join(" ");
}

const profileInputClass =
  "mt-1 min-h-11 w-full rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 py-2 text-sm font-normal text-[var(--theme-text)] outline-none focus:border-[var(--theme-accent)] focus:ring-2 focus:ring-[var(--theme-accent)]/20";
const editCancelClass =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--theme-border)] px-4 text-sm font-bold text-[var(--theme-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]";
const profileTabClass = (active: boolean) =>
  `inline-flex min-h-11 items-center border-b-2 px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] ${active ? "border-[var(--theme-accent)] text-[var(--theme-accent)]" : "border-transparent text-[var(--theme-muted)] hover:text-[var(--theme-text)]"}`;

const paginationClass =
  "inline-flex min-h-10 items-center rounded-lg border border-[var(--theme-border)] px-3 text-sm font-bold text-[var(--theme-text)] hover:border-[var(--theme-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] disabled:cursor-not-allowed disabled:opacity-50";
