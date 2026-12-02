"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgeCheck,
  BookOpenText,
  Eye,
  ImageIcon,
  LayoutTemplate,
  Send,
  Tags,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { PublicWorkEditor } from "@/components/admin/public-work-editor";
import { WorkspacePageHeader } from "@/components/layout/workspace-page-header";
import { cmsApi } from "@/lib/api/client";

type CmsSection = "publicWorks" | "posts" | "pages" | "banners" | "categories";

const sections = [
  { id: "publicWorks", label: "Tác phẩm", icon: Eye },
  { id: "posts", label: "Bài viết", icon: BookOpenText },
  { id: "pages", label: "Trang", icon: LayoutTemplate },
  { id: "banners", label: "Banner", icon: ImageIcon },
  { id: "categories", label: "Danh mục", icon: Tags },
] as const;

const inputClass =
  "min-h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100";

export function CmsWorkspace({
  initialWorkId,
}: { initialWorkId?: string } = {}) {
  const [section, setSection] = useState<CmsSection>("publicWorks");

  return (
    <div className="cms-workspace workspace-screen mx-auto max-w-7xl space-y-6 pb-8">
      <WorkspacePageHeader
        action={
          <Link
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 text-sm font-semibold text-[var(--theme-text)] transition-colors hover:bg-[var(--theme-elevated)]"
            href="/admin/certificates"
          >
            <BadgeCheck className="size-4" aria-hidden="true" /> Quản lý bằng
            xác lập
          </Link>
        }
        description="Kiểm tra bản nháp, quản lý nội dung đang hiển thị và lưu trữ bản thử nghiệm kèm lý do để giữ lịch sử minh bạch."
        icon={BookOpenText}
        section="Quản trị công bố"
        title="Nội dung công bố"
      />

      <nav
        aria-label="Nhóm nội dung"
        className="flex gap-5 overflow-x-auto border-b border-[var(--theme-border)]"
      >
        {sections.map((item) => {
          const Icon = item.icon;
          return (
            <button
              aria-current={section === item.id ? "page" : undefined}
              className={`inline-flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-1 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] ${section === item.id ? "border-[var(--theme-accent)] text-[var(--theme-accent)]" : "border-transparent text-[var(--theme-muted)] hover:text-[var(--theme-text)]"}`}
              key={item.id}
              onClick={() => setSection(item.id)}
              type="button"
            >
              <Icon className="size-4" /> {item.label}
            </button>
          );
        })}
      </nav>

      {section === "publicWorks" ? (
        <PublicWorkEditor
          key={initialWorkId}
          initialSelectedId={initialWorkId}
        />
      ) : null}
      {section === "posts" ? <PostManager /> : null}
      {section === "pages" ? <PageManager /> : null}
      {section === "banners" ? <BannerManager /> : null}
      {section === "categories" ? <CategoryManager /> : null}
    </div>
  );
}

function PostManager() {
  const queryClient = useQueryClient();
  const [previewId, setPreviewId] = useState<string>();
  const [form, setForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    bodyHtml: "<p></p>",
  });
  const posts = useQuery({
    queryKey: ["cms", "posts"],
    queryFn: () => cmsApi.list(),
  });
  const create = useMutation({
    mutationFn: cmsApi.create,
    onSuccess: async () => {
      setForm({ title: "", slug: "", excerpt: "", bodyHtml: "<p></p>" });
      await queryClient.invalidateQueries({ queryKey: ["cms", "posts"] });
    },
  });
  const publish = useMutation({
    mutationFn: cmsApi.publish,
    onSuccess: async () =>
      queryClient.invalidateQueries({ queryKey: ["cms", "posts"] }),
  });
  const selected = posts.data?.data.find((item) => item.id === previewId);

  return (
    <div className="grid gap-6 xl:grid-cols-[24rem_minmax(0,1fr)]">
      <form
        className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5"
        onSubmit={(event) => {
          event.preventDefault();
          create.mutate({ ...form, excerpt: form.excerpt || null });
        }}
      >
        <h2 className="text-lg font-bold">Bài viết mới</h2>
        <TextField
          label="Tiêu đề"
          onChange={(value) =>
            setForm((current) => ({ ...current, title: value }))
          }
          value={form.title}
        />
        <TextField
          label="Đường dẫn công khai"
          onChange={(value) =>
            setForm((current) => ({ ...current, slug: value }))
          }
          value={form.slug}
        />
        <TextField
          label="Mô tả ngắn"
          onChange={(value) =>
            setForm((current) => ({ ...current, excerpt: value }))
          }
          required={false}
          value={form.excerpt}
        />
        <HtmlField
          onChange={(value) =>
            setForm((current) => ({ ...current, bodyHtml: value }))
          }
          value={form.bodyHtml}
        />
        <MutationFeedback error={create.error} />
        <Button className="w-full" disabled={create.isPending} type="submit">
          Lưu bản nháp
        </Button>
      </form>
      <ContentList
        emptyMessage="Chưa có bài viết nào."
        error={posts.isError}
        errorMessage="Không tải được danh sách bài viết."
        hasData={posts.data !== undefined}
        hasItems={Boolean(posts.data?.data.length)}
        loading={posts.isPending}
        onRetry={() => void posts.refetch()}
        title="Bài viết gần đây"
      >
        {posts.data?.data.map((post) => (
          <ContentRow
            key={post.id}
            onPreview={() => setPreviewId(post.id)}
            onPublish={() => publish.mutate(post.id)}
            published={post.status === "PUBLISHED"}
            slug={post.slug}
            status={post.status}
            title={post.title}
            version={post.version}
          />
        ))}
      </ContentList>
      {selected ? (
        <Preview bodyHtml={selected.bodyHtml} title={selected.title} />
      ) : null}
    </div>
  );
}

function PageManager() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    title: "",
    slug: "",
    bodyHtml: "<p></p>",
  });
  const pages = useQuery({
    queryKey: ["cms", "pages"],
    queryFn: cmsApi.listPages,
  });
  const create = useMutation({
    mutationFn: cmsApi.createPage,
    onSuccess: async () => {
      setForm({ title: "", slug: "", bodyHtml: "<p></p>" });
      await queryClient.invalidateQueries({ queryKey: ["cms", "pages"] });
    },
  });
  const publish = useMutation({
    mutationFn: cmsApi.publishPage,
    onSuccess: async () =>
      queryClient.invalidateQueries({ queryKey: ["cms", "pages"] }),
  });
  return (
    <div className="grid gap-6 xl:grid-cols-[24rem_minmax(0,1fr)]">
      <form
        className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5"
        onSubmit={(event) => {
          event.preventDefault();
          create.mutate(form);
        }}
      >
        <h2 className="text-lg font-bold">Trang mới</h2>
        <TextField
          label="Tiêu đề"
          value={form.title}
          onChange={(value) =>
            setForm((current) => ({ ...current, title: value }))
          }
        />
        <TextField
          label="Đường dẫn công khai"
          value={form.slug}
          onChange={(value) =>
            setForm((current) => ({ ...current, slug: value }))
          }
        />
        <HtmlField
          value={form.bodyHtml}
          onChange={(value) =>
            setForm((current) => ({ ...current, bodyHtml: value }))
          }
        />
        <MutationFeedback error={create.error} />
        <Button className="w-full" disabled={create.isPending} type="submit">
          Lưu trang
        </Button>
      </form>
      <ContentList
        emptyMessage="Chưa có trang nội dung nào."
        error={pages.isError}
        errorMessage="Không tải được danh sách trang."
        hasData={pages.data !== undefined}
        hasItems={Boolean(pages.data?.length)}
        loading={pages.isPending}
        onRetry={() => void pages.refetch()}
        title="Trang nội dung"
      >
        {pages.data?.map((page) => (
          <ContentRow
            key={page.id}
            onPublish={() => publish.mutate(page.id)}
            published={page.status === "PUBLISHED"}
            slug={page.slug}
            status={page.status}
            title={page.title}
            version={page.version}
          />
        ))}
      </ContentList>
    </div>
  );
}

function BannerManager() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    title: "",
    slug: "",
    imageUrl: "",
    linkUrl: "",
  });
  const banners = useQuery({
    queryKey: ["cms", "banners"],
    queryFn: cmsApi.listBanners,
  });
  const create = useMutation({
    mutationFn: cmsApi.createBanner,
    onSuccess: async () => {
      setForm({ title: "", slug: "", imageUrl: "", linkUrl: "" });
      await queryClient.invalidateQueries({ queryKey: ["cms", "banners"] });
    },
  });
  const publish = useMutation({
    mutationFn: cmsApi.publishBanner,
    onSuccess: async () =>
      queryClient.invalidateQueries({ queryKey: ["cms", "banners"] }),
  });
  return (
    <div className="grid gap-6 xl:grid-cols-[24rem_minmax(0,1fr)]">
      <form
        className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5"
        onSubmit={(event) => {
          event.preventDefault();
          create.mutate({ ...form, linkUrl: form.linkUrl || null });
        }}
      >
        <h2 className="text-lg font-bold">Banner mới</h2>
        <TextField
          label="Tiêu đề"
          value={form.title}
          onChange={(value) =>
            setForm((current) => ({ ...current, title: value }))
          }
        />
        <TextField
          label="Đường dẫn công khai"
          value={form.slug}
          onChange={(value) =>
            setForm((current) => ({ ...current, slug: value }))
          }
        />
        <TextField
          label="URL hình ảnh"
          value={form.imageUrl}
          onChange={(value) =>
            setForm((current) => ({ ...current, imageUrl: value }))
          }
        />
        <TextField
          label="URL liên kết"
          required={false}
          value={form.linkUrl}
          onChange={(value) =>
            setForm((current) => ({ ...current, linkUrl: value }))
          }
        />
        <MutationFeedback error={create.error} />
        <Button className="w-full" disabled={create.isPending} type="submit">
          Lưu banner
        </Button>
      </form>
      <ContentList
        emptyMessage="Chưa có banner chiến dịch nào."
        error={banners.isError}
        errorMessage="Không tải được danh sách banner."
        hasData={banners.data !== undefined}
        hasItems={Boolean(banners.data?.length)}
        loading={banners.isPending}
        onRetry={() => void banners.refetch()}
        title="Banner chiến dịch"
      >
        {banners.data?.map((banner) => (
          <ContentRow
            key={banner.id}
            onPublish={() => publish.mutate(banner.id)}
            published={banner.status === "PUBLISHED"}
            slug={banner.slug}
            status={banner.status}
            title={banner.title}
            version={banner.version}
          />
        ))}
      </ContentList>
    </div>
  );
}

function CategoryManager() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: "", slug: "", description: "" });
  const categories = useQuery({
    queryKey: ["cms", "categories"],
    queryFn: cmsApi.listCategories,
  });
  const create = useMutation({
    mutationFn: cmsApi.createCategory,
    onSuccess: async () => {
      setForm({ name: "", slug: "", description: "" });
      await queryClient.invalidateQueries({ queryKey: ["cms", "categories"] });
    },
  });
  return (
    <div className="grid gap-6 xl:grid-cols-[24rem_minmax(0,1fr)]">
      <form
        className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5"
        onSubmit={(event) => {
          event.preventDefault();
          create.mutate({ ...form, description: form.description || null });
        }}
      >
        <h2 className="text-lg font-bold">Danh mục mới</h2>
        <TextField
          label="Tên danh mục"
          value={form.name}
          onChange={(value) =>
            setForm((current) => ({ ...current, name: value }))
          }
        />
        <TextField
          label="Đường dẫn công khai"
          value={form.slug}
          onChange={(value) =>
            setForm((current) => ({ ...current, slug: value }))
          }
        />
        <TextField
          label="Mô tả"
          required={false}
          value={form.description}
          onChange={(value) =>
            setForm((current) => ({ ...current, description: value }))
          }
        />
        <MutationFeedback error={create.error} />
        <Button className="w-full" disabled={create.isPending} type="submit">
          Lưu danh mục
        </Button>
      </form>
      <ContentList
        emptyMessage="Chưa có danh mục nào."
        error={categories.isError}
        errorMessage="Không tải được danh mục."
        hasData={categories.data !== undefined}
        hasItems={Boolean(categories.data?.length)}
        loading={categories.isPending}
        onRetry={() => void categories.refetch()}
        title="Danh mục hiện có"
      >
        {categories.data?.map((category) => (
          <article className="p-5" key={category.id}>
            <h3 className="font-bold">{category.name}</h3>
            <p className="mt-1 text-sm text-neutral-500">/{category.slug}</p>
          </article>
        ))}
      </ContentList>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  required = true,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold">{label}</span>
      <input
        className={inputClass}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        value={value}
      />
    </label>
  );
}

function HtmlField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold">
        Nội dung HTML giới hạn
      </span>
      <textarea
        className={`${inputClass} min-h-44 py-3 font-mono`}
        onChange={(event) => onChange(event.target.value)}
        required
        value={value}
      />
    </label>
  );
}

function MutationFeedback({ error }: { error: Error | null }) {
  return error ? (
    <p className="text-sm font-semibold text-error" role="alert">
      Không thể lưu. Vui lòng kiểm tra đường dẫn công khai và nội dung đã nhập.
    </p>
  ) : null;
}

function ContentList({
  title,
  loading,
  error,
  errorMessage,
  onRetry,
  hasData,
  hasItems,
  emptyMessage,
  children,
}: {
  title: string;
  loading: boolean;
  error: boolean;
  errorMessage: string;
  onRetry: () => void;
  hasData: boolean;
  hasItems: boolean;
  emptyMessage: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="border-b border-neutral-200 px-5 py-4">
        <h2 className="font-bold">{title}</h2>
      </div>
      {loading ? (
        <p className="p-6 text-sm text-neutral-500" role="status">
          Đang tải nội dung...
        </p>
      ) : null}
      {error ? (
        <div className="border-b border-neutral-100 p-5" role="alert">
          <p className="text-sm text-error">{errorMessage}</p>
          <Button className="mt-3" onClick={onRetry} variant="outline">
            Thử lại
          </Button>
        </div>
      ) : null}
      {hasData ? (
        <div className="divide-y divide-neutral-100">
          {hasItems ? (
            children
          ) : (
            <p className="p-5 text-sm text-neutral-500">{emptyMessage}</p>
          )}
        </div>
      ) : null}
    </section>
  );
}

function ContentRow({
  title,
  slug,
  status,
  version,
  published,
  onPublish,
  onPreview,
}: {
  title: string;
  slug: string;
  status: string;
  version: number;
  published: boolean;
  onPublish: () => void;
  onPreview?: () => void;
}) {
  return (
    <article className="grid gap-4 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-bold">{title}</h3>
          <span className="rounded-md bg-neutral-100 px-2 py-1 text-xs font-bold">
            {status}
          </span>
        </div>
        <p className="mt-1 text-sm text-neutral-500">
          /{slug} · phiên bản {version}
        </p>
      </div>
      <div className="flex gap-2">
        {onPreview ? (
          <button
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-neutral-200 px-3 text-sm font-bold"
            onClick={onPreview}
            type="button"
          >
            <Eye className="size-4" />
            Xem trước
          </button>
        ) : null}
        {!published ? (
          <button
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-neutral-950 px-3 text-sm font-bold text-white"
            onClick={onPublish}
            type="button"
          >
            <Send className="size-4" />
            Xuất bản
          </button>
        ) : null}
      </div>
    </article>
  );
}

function Preview({ title, bodyHtml }: { title: string; bodyHtml: string }) {
  return (
    <section
      aria-label="Xem trước nội dung"
      className="rounded-2xl border border-neutral-200 bg-white p-6 xl:col-span-2"
    >
      <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
        Bản xem trước đã được làm sạch
      </p>
      <h2 className="mt-3 text-2xl font-bold">{title}</h2>
      <div
        className="prose mt-4 max-w-none text-neutral-700"
        dangerouslySetInnerHTML={{ __html: bodyHtml }}
      />
    </section>
  );
}
