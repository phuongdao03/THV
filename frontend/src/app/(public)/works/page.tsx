import styles from "@/components/public/catalog.module.css";
import type { Metadata } from "next";
import {
  type CatalogParameters,
  PublicLibrary,
} from "@/components/public/public-library";
import type { PublicWorkSort } from "@/lib/api/types";
import { loadPublicCatalogInitialData } from "@/lib/api/public-catalog-server";
import { getServerAuthState } from "@/lib/auth/server-session";

export const metadata: Metadata = {
  title: "Danh sách đề cử",
  description:
    "Khám phá các đề cử đã được giới thiệu và công bố minh bạch trên Đề cử Tinh Hoa Việt.",
  alternates: { canonical: "/works" },
  openGraph: {
    type: "website",
    title: "Danh sách đề cử | Đề cử Tinh Hoa Việt",
    description:
      "Khám phá các đề cử đã được giới thiệu và công bố minh bạch trên Đề cử Tinh Hoa Việt.",
    url: "/works",
  },
};

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{
    query?: string;
    category?: string;
    tag?: string;
    publishedFrom?: string;
    publishedTo?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const input = await searchParams;
  const authState = await getServerAuthState();
  const embedded = Boolean(authState.user);
  const parameters: CatalogParameters = {
    query: clean(input.query, 120),
    category: clean(input.category, 160),
    tag: clean(input.tag, 160),
    publishedFrom: date(input.publishedFrom),
    publishedTo: date(input.publishedTo),
    sort: sort(input.sort),
    page: Math.max(1, Math.min(10_000, Number(input.page) || 1)),
  };
  const initialData = await loadPublicCatalogInitialData({
    ...parameters,
    pageSize: 12,
  });

  return (
    <div
      className={
        embedded
          ? "public-theme-surface public-library-page public-theme-surface--embedded overflow-hidden rounded-2xl px-4 py-6 sm:px-7 lg:px-9"
          : "public-theme-surface public-library-page overflow-hidden"
      }
    >
      <div className={embedded ? "mx-auto max-w-[90rem]" : styles.page}>
        <header className={styles.heading}>
          <div>
            <p className={styles.kicker}>Khám phá Tinh Hoa Việt</p>
            <h1>Thư viện đề cử</h1>
          </div>
          <p>
            Khám phá tác phẩm, ý tưởng và câu chuyện đã được giới thiệu tới cộng
            đồng.
          </p>
        </header>
        <div>
          <PublicLibrary {...parameters} initialData={initialData} />
        </div>
      </div>
    </div>
  );
}

function clean(
  value: string | undefined,
  maxLength: number,
): string | undefined {
  const normalized = value?.trim().slice(0, maxLength);
  return normalized || undefined;
}

function date(value: string | undefined): string | undefined {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
}

function sort(value: string | undefined): PublicWorkSort {
  return value === "featured" || value === "popular" ? value : "newest";
}
