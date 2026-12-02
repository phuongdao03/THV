import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CommunityMemberProfile } from "@/components/community/community-member-profile";

const api = vi.hoisted(() => ({
  profile: vi.fn(),
  portfolio: vi.fn(),
  featuredCertificates: vi.fn(),
  ownFeaturedCertificates: vi.fn(),
  eligibleFeaturedCertificates: vi.fn(),
  saveFeaturedCertificates: vi.fn(),
  ownPortfolio: vi.fn(),
  eligiblePortfolioWorks: vi.fn(),
  savePortfolio: vi.fn(),
  posts: vi.fn(),
  follow: vi.fn(),
  unfollow: vi.fn(),
  updateProfile: vi.fn(),
  followers: vi.fn(),
  following: vi.fn(),
}));
const auth = vi.hoisted((): { user: { id: string } | null } => ({
  user: { id: "viewer-1" },
}));

vi.mock("@/lib/api/client", () => ({ communityMemberApi: api }));
vi.mock("@/lib/auth/user-context", () => ({
  useAuthUser: () => auth.user,
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }) }));

const member = {
  id: "member-2",
  username: "lan-anh",
  displayName: "Lan Anh",
  avatarUrl: null,
  bio: "Ghi lại chuyện làng và những người tôi gặp.",
  joinedAt: "2024-06-01T09:00:00Z",
  publishedPostCount: 21,
  followerCount: 9,
  followingCount: 4,
  viewerIsFollowing: false,
};

const memberPost = {
  id: "post-1",
  slug: "ky-uc-lang-co",
  title: "Ký ức làng cổ",
  excerpt: "Một câu chuyện.",
  category: { id: "cat-1", name: "Di sản", slug: "heritage-culture" },
  author: { displayName: "Lan Anh" },
  publishedAt: "2026-10-13T09:00:00Z",
  likeCount: 3,
  commentCount: 2,
  viewerHasLiked: false,
  viewerHasBookmarked: false,
};

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  vi.clearAllMocks();
  auth.user = { id: "viewer-1" };
  api.profile.mockResolvedValue(member);
  api.portfolio.mockResolvedValue([]);
  api.featuredCertificates.mockResolvedValue([]);
  api.ownPortfolio.mockResolvedValue({ workIds: [], works: [] });
  api.eligiblePortfolioWorks.mockResolvedValue({
    data: [],
    meta: { page: 1, pageSize: 20, total: 0 },
  });
  api.posts.mockResolvedValue({
    success: true,
    data: [memberPost],
    meta: { requestId: "member-posts", page: 1, pageSize: 20, total: 21 },
  });
  api.follow.mockResolvedValue({
    memberId: "member-2",
    isFollowing: true,
    followerCount: 10,
  });
  api.unfollow.mockResolvedValue({
    memberId: "member-2",
    isFollowing: false,
    followerCount: 9,
  });
  api.updateProfile.mockImplementation((input) =>
    Promise.resolve({ ...member, ...input }),
  );
  api.followers.mockResolvedValue({
    success: true,
    data: [
      {
        id: "member-3",
        username: "minh",
        displayName: "Minh",
        avatarUrl: null,
        viewerIsFollowing: false,
      },
    ],
    meta: { requestId: "followers", page: 1, pageSize: 20, total: 1 },
  });
  api.following.mockResolvedValue({
    success: true,
    data: [],
    meta: { requestId: "following", page: 1, pageSize: 20, total: 0 },
  });
});

describe("CommunityMemberProfile", () => {
  it("saves featured certificate IDs independently and keeps the draft on error", async () => {
    auth.user = { id: member.id };
    const first = {
      id: "certificate-1",
      workSlug: "gom-lang",
      workTitle: "Gốm làng",
    };
    const second = {
      id: "certificate-2",
      workSlug: "son-mai",
      workTitle: "Sơn mài",
    };
    api.ownFeaturedCertificates.mockResolvedValue({
      certificateIds: [first.id],
      certificates: [first],
    });
    api.eligibleFeaturedCertificates.mockResolvedValue({
      data: [first, second],
      meta: { page: 1, pageSize: 20, total: 2 },
    });
    api.saveFeaturedCertificates
      .mockRejectedValueOnce(new Error("temporary"))
      .mockImplementationOnce(async () => {
        api.featuredCertificates.mockResolvedValue([second, first]);
        return {
          certificateIds: [second.id, first.id],
          certificates: [second, first],
        };
      });

    const user = userEvent.setup();
    render(<CommunityMemberProfile username="lan-anh" />, { wrapper });
    await user.click(
      await screen.findByRole("button", {
        name: "Chỉnh sửa bằng xác lập nổi bật",
      }),
    );
    await user.click(
      await screen.findByRole("button", { name: "Chọn: Sơn mài" }),
    );
    await user.click(screen.getByRole("button", { name: "Đưa lên: Sơn mài" }));
    await user.click(
      screen.getByRole("button", { name: "Xem trước bằng xác lập" }),
    );
    const save = screen.getByRole("button", {
      name: "Lưu bằng xác lập nổi bật",
    });
    await user.click(save);
    expect(await screen.findByText(/bản nháp vẫn còn/i)).toBeDefined();
    expect(
      screen.getByRole("link", { name: "Sơn mài" }).getAttribute("href"),
    ).toBe("/works/son-mai");
    await user.click(save);
    await screen.findByText("Đã lưu bằng xác lập nổi bật.");
    expect(api.saveFeaturedCertificates).toHaveBeenNthCalledWith(2, [
      second.id,
      first.id,
    ]);
    expect(api.savePortfolio).not.toHaveBeenCalled();
    expect(
      await screen.findByRole("heading", { name: "Bằng xác lập nổi bật" }),
    ).toBeDefined();
  });

  it("links featured certificates to their public work pages", async () => {
    auth.user = null;
    api.featuredCertificates.mockResolvedValue([
      { id: "certificate", workSlug: "gom-lang", workTitle: "Gốm làng" },
    ]);
    render(<CommunityMemberProfile username="lan-anh" />, { wrapper });

    await screen.findByRole("heading", { name: "Bằng xác lập nổi bật" });
    expect(
      screen.getByRole("link", { name: "Gốm làng" }).getAttribute("href"),
    ).toBe("/works/gom-lang");
  });

  it("keeps the preview order after a failed save and publishes after retry", async () => {
    auth.user = { id: member.id };
    const first = { id: "first", slug: "art-first", title: "Nghề thứ nhất" };
    const second = { id: "second", slug: "art-second", title: "Nghề thứ hai" };
    api.ownPortfolio.mockResolvedValue({ workIds: [first.id], works: [first] });
    api.eligiblePortfolioWorks.mockResolvedValue({
      data: [first, second],
      meta: { page: 1, pageSize: 20, total: 2 },
    });
    api.savePortfolio
      .mockRejectedValueOnce(new Error("temporary"))
      .mockImplementationOnce(async () => {
        api.portfolio.mockResolvedValue([second, first]);
        return { workIds: [second.id, first.id], works: [second, first] };
      });

    const user = userEvent.setup();
    render(<CommunityMemberProfile username="lan-anh" />, { wrapper });
    await user.click(
      await screen.findByRole("button", { name: "Chỉnh sửa tác phẩm nổi bật" }),
    );
    const certificateFilter = await screen.findByRole("checkbox", {
      name: "Có bằng xác lập đang hiển thị công khai",
    });
    await user.click(certificateFilter);
    expect(api.eligiblePortfolioWorks).toHaveBeenLastCalledWith(
      1,
      true,
      expect.any(AbortSignal),
    );
    await user.click(certificateFilter);
    await user.click(
      await screen.findByRole("button", { name: "Chọn: Nghề thứ hai" }),
    );
    const move = screen.getByRole("button", { name: "Đưa lên: Nghề thứ hai" });
    move.focus();
    await user.keyboard("{Enter}");
    await user.click(
      screen.getByRole("button", { name: "Xem trước tác phẩm" }),
    );
    const save = screen.getByRole("button", { name: "Lưu tác phẩm nổi bật" });
    await user.click(save);
    expect(await screen.findByText(/bản nháp vẫn còn/i)).toBeDefined();
    expect(
      screen
        .getAllByRole("link", { name: /^Nghề thứ/ })
        .map((link) => link.textContent),
    ).toEqual([second.title, first.title]);
    await user.click(save);
    expect(await screen.findByText("Đã lưu tác phẩm nổi bật.")).toBeDefined();
    expect(api.savePortfolio).toHaveBeenNthCalledWith(2, [second.id, first.id]);
    expect(
      await screen.findByRole("heading", {
        name: "Tác phẩm nổi bật",
      }),
    ).toBeDefined();
  });

  it("discards changes and restores focus without saving", async () => {
    auth.user = { id: member.id };
    api.ownPortfolio.mockResolvedValue({ workIds: ["withdrawn"], works: [] });
    const user = userEvent.setup();
    render(<CommunityMemberProfile username="lan-anh" />, { wrapper });
    const trigger = await screen.findByRole("button", {
      name: "Chỉnh sửa tác phẩm nổi bật",
    });
    await user.click(trigger);
    await user.click(
      await screen.findByRole("button", {
        name: "Bỏ chọn: Tác phẩm không còn công khai",
      }),
    );
    await user.click(screen.getByRole("button", { name: "Hủy thay đổi" }));
    expect(document.activeElement).toBe(trigger);
    expect(api.savePortfolio).not.toHaveBeenCalled();
    await user.click(trigger);
    expect(
      await screen.findByText("Tác phẩm không còn công khai", { exact: true }),
    ).toBeDefined();
  });

  it("shows only the works returned for the public portfolio, in saved order", async () => {
    api.portfolio.mockResolvedValue([
      { id: "second", slug: "second-work", title: "Nghề thứ hai" },
      { id: "first", slug: "first-work", title: "Nghề thứ nhất" },
    ]);
    render(<CommunityMemberProfile username="lan-anh" />, { wrapper });

    await screen.findByRole("heading", { name: "Tác phẩm nổi bật" });
    expect(
      screen
        .getAllByRole("link", { name: /^Nghề thứ/ })
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/works/second-work", "/works/first-work"]);
  });

  it("returns guests to the canonical profile after signing in to follow", async () => {
    auth.user = null;
    render(<CommunityMemberProfile username="lan-anh" vanityRoute />, {
      wrapper,
    });
    const signIn = await screen.findByRole("link", {
      name: "Đăng nhập để theo dõi",
    });

    expect(signIn.getAttribute("href")).toBe("/login?next=%2Fu%2Flan-anh");
    expect(
      screen.queryByRole("button", { name: "Chỉnh sửa tác phẩm nổi bật" }),
    ).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Chỉnh sửa bằng xác lập nổi bật" }),
    ).toBeNull();
    expect(api.ownPortfolio).not.toHaveBeenCalled();
  });

  it("keeps valid professional links visible when legacy links are invalid", async () => {
    api.profile.mockResolvedValue({
      ...member,
      professionalLinks: [
        "old-profile",
        "http://legacy.example",
        "https://user:secret@private.example",
        "https://studio.example/works",
      ],
    });
    render(<CommunityMemberProfile username="lan-anh" />, { wrapper });

    expect(
      (
        await screen.findByRole("link", { name: "studio.example" })
      ).getAttribute("href"),
    ).toBe("https://studio.example/works");
    expect(screen.queryByRole("link", { name: /legacy|private/ })).toBeNull();
  });

  it("explains public visibility before the owner edits their introduction", async () => {
    auth.user = { id: member.id };
    const user = userEvent.setup();
    render(<CommunityMemberProfile username="lan-anh" />, { wrapper });
    await user.click(
      await screen.findByRole("button", { name: "Chỉnh sửa hồ sơ" }),
    );

    expect(
      screen.getByRole("textbox", {
        name: "Giới thiệu",
        description: /hiển thị trên hồ sơ công khai/i,
      }),
    ).toBeDefined();
  });

  it("shows the safe community profile, published posts, and follow state", async () => {
    const user = userEvent.setup();
    render(<CommunityMemberProfile username="lan-anh" />, { wrapper });

    expect(
      await screen.findByRole("heading", { name: "Lan Anh" }),
    ).toBeDefined();
    expect(
      screen.getByText("Ghi lại chuyện làng và những người tôi gặp."),
    ).toBeDefined();
    expect(screen.getAllByText("Người theo dõi").length).toBeGreaterThan(0);
    expect(
      screen.getByRole("link", { name: "Người theo dõi 9" }),
    ).toBeDefined();
    expect(
      await screen.findByRole("heading", { name: "Ký ức làng cổ" }),
    ).toBeDefined();
    expect(screen.queryByText(/@example\.com|Số điện thoại/i)).toBeNull();
    expect(api.profile).toHaveBeenCalledWith(
      "lan-anh",
      expect.any(AbortSignal),
    );
    expect(api.posts).toHaveBeenCalledWith(
      "lan-anh",
      1,
      expect.any(AbortSignal),
    );

    await user.click(screen.getByRole("button", { name: "Theo dõi" }));
    expect(
      await screen.findByRole("button", { name: "Đang theo dõi" }),
    ).toBeDefined();
    expect(api.follow).toHaveBeenCalledWith("member-2");
    expect(
      screen.getByRole("link", { name: "Người theo dõi 10" }),
    ).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Chia sẻ hồ sơ" }));
    expect(await navigator.clipboard.readText()).toBe(
      new URL("/u/lan-anh", window.location.origin).href,
    );
  });

  it("renders a profile cover and saves its removal", async () => {
    const user = userEvent.setup();
    auth.user = { id: member.id };
    api.profile.mockResolvedValue({
      ...member,
      coverUrl: "/api/v1/community/covers/cover-1",
    });
    render(<CommunityMemberProfile username="lan-anh" />, { wrapper });

    await screen.findByRole("heading", { name: "Lan Anh" });
    expect(
      document.querySelector(
        'img[src^="/api/v1/community/covers/cover-1?width=1440"]',
      ),
    ).not.toBeNull();

    await user.click(
      screen.getByRole("button", { name: "Chỉnh sửa hồ sơ" }),
    );
    await user.click(screen.getByRole("button", { name: "Xóa ảnh bìa" }));
    await user.click(screen.getByRole("button", { name: "Lưu hồ sơ" }));

    expect(api.updateProfile).toHaveBeenCalledWith(
      expect.objectContaining({ coverMediaId: null }),
    );
  });

  it("paginates only the member's published posts", async () => {
    api.posts.mockImplementation((_username: string, page: number) =>
      Promise.resolve({
        success: true,
        data: [memberPost],
        meta: {
          requestId: `member-page-${page}`,
          page,
          pageSize: 20,
          total: 21,
        },
      }),
    );
    render(<CommunityMemberProfile username="lan-anh" />, { wrapper });

    const nextPage = await screen.findByRole("link", { name: "Trang sau" });
    expect(nextPage.getAttribute("href")).toBe(
      "/community/members/lan-anh?page=2",
    );
  });

  it("does not offer a self-follow action", async () => {
    auth.user = { id: "member-2" };
    api.profile.mockResolvedValue({ ...member, viewerIsFollowing: false });
    render(<CommunityMemberProfile username="lan-anh" />, { wrapper });

    expect(
      await screen.findByRole("heading", { name: "Lan Anh" }),
    ).toBeDefined();
    expect(screen.queryByRole("button", { name: /theo dõi/i })).toBeNull();
  });

  it("lets the owner edit only community identity fields", async () => {
    const user = userEvent.setup();
    auth.user = { id: "member-2" };
    render(<CommunityMemberProfile username="lan-anh" />, { wrapper });

    await user.click(
      await screen.findByRole("button", { name: "Chỉnh sửa hồ sơ" }),
    );
    await user.clear(screen.getByRole("textbox", { name: "Tên hiển thị" }));
    await user.type(
      screen.getByRole("textbox", { name: "Tên hiển thị" }),
      "Lan Anh mới",
    );
    await user.click(screen.getByRole("button", { name: "Lưu hồ sơ" }));

    expect(api.updateProfile).toHaveBeenCalledWith(
      expect.objectContaining({ displayName: "Lan Anh mới" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Lan Anh mới" }),
    ).toBeDefined();
  });

  it("shows the public follower list and exposes follower/following links", async () => {
    render(<CommunityMemberProfile username="lan-anh" view="followers" />, {
      wrapper,
    });

    expect(
      await screen.findByRole("heading", {
        name: "Người theo dõi của Lan Anh",
      }),
    ).toBeDefined();
    expect(await screen.findByRole("link", { name: "Minh" })).toBeDefined();
    expect(api.followers).toHaveBeenCalledWith(
      "lan-anh",
      1,
      expect.any(AbortSignal),
    );
    expect(screen.getByRole("link", { name: "Đang theo dõi 4" })).toBeDefined();
  });
});
