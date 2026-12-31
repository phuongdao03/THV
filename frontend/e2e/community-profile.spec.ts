import { expect, test } from "@playwright/test";

const username = "member-50000000000000000000000000000002";
const author = {
  id: "50000000-0000-0000-0000-000000000002",
  username,
  displayName: "Quản trị viên THV",
  avatarUrl: null,
  isAdmin: true,
  roleLabel: "Quản trị viên",
  membershipTier: "MEMBER",
};
const category = { id: "heritage", slug: "heritage", name: "Di sản" };
const post = {
  id: "public-post",
  slug: "di-san-lang-viet",
  title: "Di sản làng Việt",
  excerpt: "Một chuyến đi tìm hiểu nghề truyền thống.",
  publishedAt: "2026-11-12T00:00:00Z",
  author,
  category,
  images: [],
  likeCount: 0,
  commentCount: 0,
  viewCount: 0,
};
const envelope = (data: unknown) => ({
  success: true,
  data,
  meta: { requestId: "community-e2e", page: 1, pageSize: 20, total: 1 },
});

const member = {
  ...author,
  bio: "Chia sẻ câu chuyện di sản Việt.",
  joinedAt: "2026-01-01T00:00:00Z",
  publishedPostCount: 1,
  followerCount: 0,
  followingCount: 0,
  viewerIsFollowing: false,
  professionalLinks: [],
};

test("Back restores the filtered third page and reading position with broken images", async ({
  page,
}) => {
  let failedImages = 0;
  const prefetchedPosts = new Set<string>();
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (!url.searchParams.has("_rsc")) return;
    const destination = url.searchParams.get("next") ?? url.pathname;
    if (destination.startsWith("/community/posts/di-san-"))
      prefetchedPosts.add(destination);
  });
  await page.route("**/api/v1/community/**", (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith("/categories"))
      return route.fulfill({ json: envelope([category]) });
    if (url.pathname.includes("/media/")) {
      failedImages++;
      return route.fulfill({ status: 404 });
    }
    if (url.pathname.endsWith("/posts")) {
      const current = Number(url.searchParams.get("page") || 1);
      const items = Array.from({ length: 20 }, (_, index) => {
        const slug = `di-san-${current}-${index}`;
        return {
          ...post,
          id: slug,
          slug,
          title: `Di sản ${current} · ${index}`,
          images: [
            { id: "cover", url: `/api/v1/community/posts/${slug}/media/cover` },
          ],
        };
      });
      const result = envelope(items);
      return route.fulfill({
        json: { ...result, meta: { ...result.meta, page: current, total: 60 } },
      });
    }
    if (url.pathname.endsWith(`/members/${username}`))
      return route.fulfill({ json: envelope(member) });
    return route.fallback();
  });
  await page.goto("/community?category=heritage&q=Di&page=1");
  for (const current of [1, 2]) {
    await expect(page.getByText(`Trang ${current} / 3`)).toBeVisible();
    await page.getByRole("link", { name: "Trang sau" }).click();
  }
  const article = page.locator("article").filter({ hasText: "Di sản 3 · 12" });
  const trigger = article.getByRole("link", {
    name: author.displayName,
    exact: true,
  });
  await trigger.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect.poll(() => failedImages).toBeGreaterThan(0);
  // A pointer may land on a card while scrolling, but never warm the entire feed.
  expect(prefetchedPosts.size).toBeLessThanOrEqual(3);
  await trigger.click();
  await page.getByRole("link", { name: "Xem hồ sơ", exact: true }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: author.displayName }),
  ).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL("/community?category=heritage&q=Di&page=3");
  await expect(trigger).toBeInViewport();
});

test("saved posts stay consistent after failed save and removal, Back and reload", async ({
  page,
  context,
}) => {
  await context.addCookies(
    ["access", "csrf"].map((key) => ({
      name: "cns_" + key,
      value: "e2e-" + key,
      domain: "127.0.0.1",
      path: "/",
    })),
  );
  let saved = false;
  const writes: string[] = [];
  const release = Promise.withResolvers<void>();
  await page.route("**/api/v1/community/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    const item = {
      ...post,
      viewerHasLiked: false,
      viewerHasBookmarked: saved,
      tags: [],
      relatedWork: null,
    };
    if (path.endsWith("/members/me/bookmarks"))
      return route.fulfill({ json: envelope(saved ? [item] : []) });
    if (path.endsWith("/categories"))
      return route.fulfill({ json: envelope([category]) });
    if (path.endsWith("/posts"))
      return route.fulfill({ json: envelope([item]) });
    if (!path.endsWith("/posts/" + post.id + "/bookmark"))
      return route.fallback();
    writes.push(route.request().method());
    if (writes.length === 1) await release.promise;
    if (writes.length === 1 || writes.length === 3)
      return route.fulfill({
        status: 503,
        json: {
          success: false,
          error: { code: "UNAVAILABLE", message: "Unavailable" },
        },
      });
    saved = route.request().method() === "PUT";
    return route.fulfill({
      json: envelope({ postId: post.id, isBookmarked: saved }),
    });
  });
  await page.goto("/community/saved");
  const empty = page.getByRole("heading", {
    name: "Bạn chưa lưu bài viết nào.",
  });
  await expect(empty).toBeVisible();
  await page.getByRole("link", { name: "Khám phá bài viết" }).click();
  const save = page.getByRole("button", { name: "Lưu bài viết", exact: true });
  try {
    await save.click();
    await expect(save).toBeDisabled();
    await save.evaluate((el) => (el as HTMLButtonElement).click());
  } finally {
    release.resolve();
  }
  await expect(page.getByText(/Chưa thể cập nhật tương tác/)).toBeVisible();
  await expect(save).toHaveAttribute("aria-pressed", "false");
  await save.click();
  const marked = page.getByRole("button", { name: "Đã lưu", exact: true });
  await expect(marked).toHaveAttribute("aria-pressed", "true");
  await page.goBack();
  const remove = page.getByRole("button", {
    name: "Bỏ lưu bài viết: " + post.title,
  });
  await expect(remove).toBeVisible();
  await page.reload();
  await remove.click();
  await expect(page.getByText(/Chưa thể bỏ lưu bài viết/)).toBeVisible();
  await expect(marked).toHaveAttribute("aria-pressed", "true");
  await remove.click();
  await expect(empty).toBeVisible();
  await page.reload();
  await expect(empty).toBeVisible();
  await page.goto("/community");
  await expect(save).toHaveAttribute("aria-pressed", "false");
  expect(writes).toEqual(["PUT", "PUT", "DELETE", "DELETE"]);
});

test("follow failure keeps the original count and retry survives reload", async ({
  page,
  context,
}) => {
  await context.addCookies(
    ["access", "csrf"].map((key) => ({
      name: "cns_" + key,
      value: "e2e-" + key,
      domain: "127.0.0.1",
      path: "/",
    })),
  );
  let following = false;
  const writes: string[] = [];
  const release = Promise.withResolvers<void>();
  await page.route("**/api/v1/community/members/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith(`/${author.id}/follow`)) {
      writes.push(route.request().method());
      if (writes.length === 1) {
        await release.promise;
        return route.fulfill({
          status: 503,
          json: {
            success: false,
            error: { code: "UNAVAILABLE", message: "Unavailable" },
          },
        });
      }
      following = route.request().method() === "PUT";
      return route.fulfill({
        json: envelope({
          isFollowing: following,
          followerCount: Number(following),
        }),
      });
    }
    if (path.endsWith("/" + username))
      return route.fulfill({
        json: envelope({
          ...member,
          viewerIsFollowing: following,
          followerCount: Number(following),
        }),
      });
    return route.fulfill({ json: envelope([]) });
  });
  await page.goto("/community/members/" + username);
  const follow = page.getByRole("button", { name: "Theo dõi", exact: true });
  const count = page.getByRole("link", { name: /^Người theo dõi \d+$/ });
  try {
    await follow.click();
    await expect(follow).toBeDisabled();
    await follow.evaluate((el) => (el as HTMLButtonElement).click());
  } finally {
    release.resolve();
  }
  await expect(page.getByText(/Chưa thể cập nhật theo dõi/)).toBeVisible();
  await expect(follow).toHaveAttribute("aria-pressed", "false");
  await expect(count).toHaveText("Người theo dõi 0");
  await follow.click();
  await expect(count).toHaveText("Người theo dõi 1");
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Đang theo dõi", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(count).toHaveText("Người theo dõi 1");
  await page
    .getByRole("button", { name: "Đang theo dõi", exact: true })
    .click();
  await expect(count).toHaveText("Người theo dõi 0");
  await page.reload();
  await expect(follow).toHaveAttribute("aria-pressed", "false");
  await expect(count).toHaveText("Người theo dõi 0");
  expect(writes).toEqual(["PUT", "PUT", "DELETE"]);
});

test("community Admin card and public profile work from mobile to desktop", async ({
  page,
  request,
}, info) => {
  const requests: string[] = [];
  await page.route("**/api/v1/community/**", (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname.endsWith("/categories"))
      return route.fulfill({ json: envelope([category]) });
    if (pathname.endsWith("/posts"))
      return route.fulfill({ json: envelope([post]) });
    if (pathname.endsWith(`/members/${username}`)) {
      requests.push(pathname);
      return route.fulfill({
        json: envelope(member),
      });
    }
    return route.fallback();
  });
  // Compile the profile route without affecting browser request assertions.
  await request.get(`/community/members/${username}`, { maxRedirects: 0 });
  await page.goto("/community");
  const trigger = page.getByRole("link", {
    name: author.displayName,
    exact: true,
  });
  await expect(trigger).toBeVisible();
  expect(requests).toEqual([]);

  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme });
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    for (const width of [320, 375, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      if (theme === "light" && width === 390) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({
          path: info.outputPath("community-feed-light-390.png"),
        });
      }
      await trigger.focus();
      await trigger.press("Enter");
      const card = page.getByRole("dialog", { name: author.displayName });
      await expect(card).toBeVisible();
      await expect(card.getByText(`@${username}`, { exact: true })).toHaveCount(
        0,
      );
      await expect(page.locator("html")).not.toHaveAttribute(
        "data-navigation-pending",
        "true",
      );
      await expect(
        card.getByText("Chia sẻ câu chuyện di sản Việt."),
      ).toBeVisible();
      await expect(
        card.getByRole("button", { name: "Đóng hồ sơ nhanh" }),
      ).toBeFocused();
      const bounds = await card.boundingBox();
      expect(bounds?.x).toBeGreaterThanOrEqual(0);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width + 1);
      expect(bounds?.y).toBeGreaterThanOrEqual(0);
      expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(851);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width + 1);
      if (width === 390 || width === 1440) {
        await page.screenshot({
          path: info.outputPath(`community-admin-${theme}-${width}.png`),
        });
      }
      await page.keyboard.press("Escape");
      await expect(card).toBeHidden();
      await expect(trigger).toBeFocused();
    }
  }

  await trigger.click();
  await page.getByRole("button", { name: "Đóng hồ sơ nhanh" }).press("Tab");
  const profileLink = page.getByRole("link", {
    name: "Xem hồ sơ",
    exact: true,
  });
  await expect(profileLink).toBeFocused();
  await profileLink.press("Enter");
  await expect(page).toHaveURL(new RegExp(`/community/members/${username}$`));
  await expect(
    page.getByRole("heading", { name: author.displayName, level: 1 }),
  ).toBeVisible();
  await expect(page.getByText(`@${username}`, { exact: true })).toHaveCount(0);
});

test("old vanity usernames redirect to the same member's current handle", async ({
  page,
}) => {
  const current = "lan_anh";
  await page.route("**/api/v1/community/members/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/posts")) return route.fulfill({ json: envelope([]) });
    if (path.endsWith("/featured-certificates"))
      return route.fulfill({
        json: envelope([
          { id: "certificate-1", workSlug: "gom-lang", workTitle: "Gốm làng" },
        ]),
      });
    return route.fulfill({
      json: envelope({
        ...author,
        username: current,
        displayName: "Lan Anh",
        bio: null,
        joinedAt: "2026-01-01T00:00:00Z",
        publishedPostCount: 0,
        followerCount: 0,
        followingCount: 0,
        viewerIsFollowing: false,
      }),
    });
  });
  await page.goto("/u/ten_cu");
  await expect(page).toHaveURL(/\/u\/lan_anh$/);
  await expect(
    page.getByRole("heading", { name: "Lan Anh", level: 1 }),
  ).toBeVisible();
  await expect(page.getByText("@lan_anh", { exact: true })).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "Bằng xác lập nổi bật", exact: true })
      .getByRole("link", { name: "Gốm làng" }),
  ).toHaveAttribute("href", "/works/gom-lang");
  await expect(
    page.getByRole("link", { name: "Đăng nhập để theo dõi" }),
  ).toHaveAttribute("href", "/login?next=%2Fu%2Flan_anh");
});

test("the owner edits featured works and certificates independently", async ({
  context,
  page,
}) => {
  const first = {
    id: "work-1",
    slug: "nghe-truyen-thong",
    title: "Nghề truyền thống",
  };
  const second = {
    id: "work-2",
    slug: "gom-lang",
    title: "Gốm làng",
  };
  let saved = { workIds: [first.id], works: [first] };
  const certificate = {
    id: "certificate-1",
    workSlug: first.slug,
    workTitle: first.title,
  };
  let savedCertificates: (typeof certificate)[] = [];
  let certificateIsPublic = true;
  let coverUrl: string | null = "/api/v1/community/covers/cover-e2e";
  const memberProfile = () => ({
    id: "c57912cc-714c-4ab5-9fd9-1c5b38cd902b",
    username: "lan_anh",
    displayName: "Lan Anh",
    avatarUrl: null,
    coverUrl,
    membershipTier: "SILVER",
    bio: "Ghi chép về nghề truyền thống.",
    joinedAt: "2026-01-01T00:00:00Z",
    publishedPostCount: 0,
    followerCount: 0,
    followingCount: 0,
    viewerIsFollowing: false,
    professionalLinks: [
      "old-profile",
      "http://legacy.example",
      "https://studio.example/works",
    ],
  });
  await context.addCookies([
    {
      name: "cns_access",
      value: "e2e-access",
      domain: "127.0.0.1",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);
  await page.route("**/api/v1/community/covers/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 1"><path fill="#355b53" d="M0 0h4v1H0z"/></svg>',
    }),
  );
  await page.route("**/api/v1/community/members/**", (route) => {
    const { pathname, searchParams } = new URL(route.request().url());
    if (
      pathname.endsWith("/members/me") &&
      route.request().method() === "PATCH"
    ) {
      expect(route.request().postDataJSON()).toHaveProperty(
        "coverMediaId",
        null,
      );
      coverUrl = null;
      return route.fulfill({ json: envelope(memberProfile()) });
    }
    if (pathname.endsWith("/me/featured-certificates/eligible"))
      return route.fulfill({ json: envelope([certificate]) });
    if (pathname.endsWith("/me/featured-certificates")) {
      if (route.request().method() === "PUT") {
        expect(route.request().postDataJSON()).toEqual({
          certificateIds: [certificate.id],
        });
        savedCertificates = [certificate];
      }
      return route.fulfill({
        json: envelope({
          certificateIds: savedCertificates.map(({ id }) => id),
          certificates: savedCertificates,
        }),
      });
    }
    if (pathname.endsWith("/featured-certificates"))
      return route.fulfill({
        json: envelope(certificateIsPublic ? savedCertificates : []),
      });
    if (pathname.endsWith("/me/portfolio/eligible-works")) {
      const works = searchParams.has("hasPublicCertificate")
        ? [first]
        : [first, second];
      return route.fulfill({ json: envelope(works) });
    }
    if (pathname.endsWith("/me/portfolio")) {
      if (route.request().method() === "PUT") {
        expect(route.request().postDataJSON()).toEqual({
          workIds: [second.id, first.id],
        });
        saved = { workIds: [second.id, first.id], works: [second, first] };
      }
      return route.fulfill({ json: envelope(saved) });
    }
    if (pathname.endsWith("/portfolio"))
      return route.fulfill({ json: envelope(saved.works) });
    if (pathname.endsWith("/posts"))
      return route.fulfill({ json: envelope([]) });
    return route.fulfill({ json: envelope(memberProfile()) });
  });

  await page.goto("/u/lan_anh");
  await expect(
    page.getByRole("link", { name: "Nghề truyền thống", exact: true }),
  ).toHaveAttribute("href", "/works/nghe-truyen-thong");
  await expect(
    page.getByRole("link", { name: "studio.example", exact: true }),
  ).toHaveAttribute("href", "https://studio.example/works");
  await expect(page.getByRole("link", { name: "legacy.example" })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Chỉnh sửa hồ sơ" }).click();
  await expect(
    page.getByRole("textbox", { name: "Giới thiệu" }),
  ).toHaveAccessibleDescription(/hiển thị trên hồ sơ công khai sau khi lưu/i);
  const coverImages = page.locator('img[src*="community/covers/cover-e2e"]');
  await expect(coverImages.first()).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
  await page.getByRole("button", { name: "Xóa ảnh bìa" }).click();
  await expect(coverImages).toHaveCount(0);
  await page.getByRole("button", { name: "Lưu hồ sơ" }).click();
  await expect(coverImages).toHaveCount(0);
  await page
    .getByRole("button", { name: "Chỉnh sửa tác phẩm nổi bật" })
    .click();
  const certificateFilter = page.getByRole("checkbox", {
    name: "Có bằng xác lập đang hiển thị công khai",
  });
  await certificateFilter.check();
  await expect(
    page.getByRole("button", { name: "Đã chọn: Nghề truyền thống" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Chọn: Gốm làng", exact: true }),
  ).toHaveCount(0);
  await certificateFilter.uncheck();
  await page.getByRole("button", { name: "Chọn: Gốm làng" }).click();
  await page.getByRole("button", { name: "Đưa lên: Gốm làng" }).press("Enter");
  await page.getByRole("button", { name: "Xem trước tác phẩm" }).click();
  const editor = page.getByRole("region", {
    name: "Chỉnh sửa tác phẩm nổi bật",
  });
  await expect(editor.getByRole("link").first()).toHaveText(second.title);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
  await editor.getByRole("button", { name: "Lưu tác phẩm nổi bật" }).click();
  await expect(editor.getByText("Đã lưu tác phẩm nổi bật.")).toBeVisible();
  const published = page.getByRole("region", {
    name: "Tác phẩm nổi bật",
    exact: true,
  });
  await expect(published.getByRole("link").first()).toHaveText(second.title);
  await editor.getByRole("button", { name: "Đóng trình chỉnh sửa" }).click();
  await page
    .getByRole("button", { name: "Chỉnh sửa bằng xác lập nổi bật" })
    .click();
  await page.getByRole("button", { name: "Chọn: Nghề truyền thống" }).click();
  await page.getByRole("button", { name: "Xem trước bằng xác lập" }).click();
  const certificateEditor = page.getByRole("region", {
    name: "Chỉnh sửa bằng xác lập nổi bật",
  });
  await expect(certificateEditor.getByRole("link")).toHaveText(first.title);
  await certificateEditor
    .getByRole("button", { name: "Lưu bằng xác lập nổi bật" })
    .click();
  const featuredCertificates = page.getByRole("region", {
    name: "Bằng xác lập nổi bật",
    exact: true,
  });
  await expect(featuredCertificates.getByRole("link")).toHaveText(first.title);
  certificateIsPublic = false;
  await page.reload();
  await expect(published.getByRole("link").first()).toHaveText(second.title);
  await expect(featuredCertificates).toHaveCount(0);
});
