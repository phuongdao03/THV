"use client";

import {
  useQueries,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  LoaderCircle,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  type Ref,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";

import styles from "./catalog.module.css";
import { PublicWorkCard } from "@/components/public/public-work-card";
import { SearchAutocomplete } from "@/components/search/search-autocomplete";
import { Button } from "@/components/ui/button";
import { trackPublicCatalog } from "@/lib/analytics/public-catalog";
import { publicApi } from "@/lib/api/client";
import type {
  PublicCatalogInitialData,
  PublicCatalogWork,
  PublicWorkSort,
} from "@/lib/api/types";

export interface CatalogParameters {
  query?: string;
  category?: string;
  tag?: string;
  publishedFrom?: string;
  publishedTo?: string;
  sort?: PublicWorkSort;
  page: number;
}

// Match the catalog grid, including the desktop filter column (14rem)
// and the gaps between the two covers and the sidebar (1.75rem + 2.25rem).
const albumSizes =
  "(max-width: 680px) 94vw, (max-width: 1023px) calc(46.8vw - 0.875rem), (max-width: 1660px) calc(46.8vw - 9rem), 640px";
const singleCoverSizes =
  "(max-width: 767px) 94vw, (max-width: 1023px) max(28rem, 50vw), (max-width: 1660px) max(28rem, calc(50.1vw - 8.6rem)), 700px";

const controlClass =
  "min-h-12 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 text-base text-[var(--theme-text)] outline-none lg:text-sm transition focus:border-[var(--theme-accent)] focus:ring-2 focus:ring-[var(--theme-accent)]/20";

const subscribeToHydration = () => () => undefined;

function catalogWorksKey(locationKey: string) {
  return ["public-catalog-works", locationKey];
}

// A warm query can still contain a work removed while its detail was open.
function refetchOnCatalogMount({
  state,
}: {
  state: { dataUpdatedAt: number };
}): true | "always" {
  if (typeof window === "undefined") return true;
  // Recheck on clock skew rather than extending the freshness window.
  if (state.dataUpdatedAt > Date.now()) return "always";
  if (window.history.state?.thvWork) return "always";
  // A history traversal may reload this document instead of restoring it.
  const navigation = window.performance.getEntriesByType?.("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;
  return navigation?.type === "back_forward" &&
    navigation.name === window.location.href
    ? "always"
    : true;
}

// A hidden tab remains mounted. Cancel outstanding reads before invalidating
// so their late responses cannot clear the invalidation. Re-enabling a stale
// query on return starts a single read, even across overlapping events.
function useCatalogAvailability(locationKey: string, showFeatured: boolean) {
  const client = useQueryClient();
  const [availability, setAvailability] = useState<
    "active" | "hidden" | "offline"
  >("active");
  useEffect(() => {
    let frozen = false;
    let offline = !navigator.onLine;
    function suspend(queryKey: string[]) {
      void client.cancelQueries({ queryKey, exact: true });
      void client.invalidateQueries({
        queryKey,
        exact: true,
        refetchType: "none",
      });
    }
    function update() {
      const hidden = frozen || document.hidden;
      if (offline || hidden) {
        suspend(catalogWorksKey(locationKey));
        if (showFeatured) suspend(["public-catalog-featured"]);
      }
      setAvailability(offline ? "offline" : hidden ? "hidden" : "active");
    }
    function hide(event: PageTransitionEvent) {
      if (!event.persisted) return;
      frozen = true;
      flushSync(update);
    }
    function show(event: PageTransitionEvent) {
      if (!event.persisted) return;
      frozen = false;
      offline = !navigator.onLine;
      update();
    }
    function connection(event: Event) {
      offline = event.type === "offline";
      update();
    }
    update();
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", show);
    window.addEventListener("online", connection);
    window.addEventListener("offline", connection);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", show);
      window.removeEventListener("online", connection);
      window.removeEventListener("offline", connection);
      document.removeEventListener("visibilitychange", update);
    };
  }, [client, locationKey, showFeatured]);
  return availability;
}

export function PublicLibrary({
  initialData,
  ...parameters
}: CatalogParameters & { initialData?: PublicCatalogInitialData }) {
  const locationKey = catalogHref(parameters);
  const [filterLocation, setFilterLocation] = useState<string | null>(null);
  const filterOpen = filterLocation === locationKey;
  // Back/Forward can reuse this page. Discard the draft before rendering the
  // new URL so returning to the previous entry cannot reopen the sheet.
  if (filterLocation !== null && !filterOpen) setFilterLocation(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const filterTrigger = useRef<HTMLButtonElement>(null);
  const filterPanel = useRef<HTMLDivElement>(null);
  const desktopCategory = useRef<HTMLSelectElement>(null);
  const filters = { ...parameters, pageSize: 12 };
  const client = useQueryClient();
  const showFeatured = parameters.page === 1 && !hasFilters(parameters);
  // Wait for observers to detach. Strict Mode immediately resubscribes on
  // initial mount, so only a real departure should make a snapshot stale.
  useEffect(() => {
    return () => {
      queueMicrotask(() => {
        const invalidate = (queryKey: string[]) =>
          client.invalidateQueries({
            queryKey,
            type: "inactive",
            refetchType: "none",
          });
        void invalidate(catalogWorksKey(locationKey));
        if (showFeatured) void invalidate(["public-catalog-featured"]);
      });
    };
  }, [locationKey, client, showFeatured]);
  const initialDataUpdatedAt = initialData?.requestedAt;
  const availability = useCatalogAvailability(locationKey, showFeatured);
  const catalogOptions = {
    enabled: availability === "active",
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: refetchOnCatalogMount,
  };
  const works = useQuery({
    queryKey: catalogWorksKey(locationKey),
    queryFn: ({ signal }) => publicApi.works(filters, signal),
    initialData: initialData?.works,
    initialDataUpdatedAt,
    staleTime: 60_000,
    ...catalogOptions,
  });
  // Unsubscribe when filters hide the banner so a pending request can stop.
  const featuredQueries: UseQueryOptions<PublicCatalogWork[]>[] = showFeatured
    ? [
        {
          queryKey: ["public-catalog-featured"],
          queryFn: ({ signal }) => publicApi.featuredWorks(3, signal),
          initialData: initialData?.featured,
          initialDataUpdatedAt,
          staleTime: 30_000,
          ...catalogOptions,
        },
      ]
    : [];
  const [featured] = useQueries({ queries: featuredQueries });
  const categories = useQuery({
    queryKey: ["public-categories"],
    queryFn: publicApi.categories,
  });
  const tags = useQuery({
    queryKey: ["public-tags"],
    queryFn: publicApi.tags,
  });

  useEffect(() => {
    if (!filterOpen) return;
    // Match lg:hidden. A hidden dialog must not keep its scroll lock or Tab trap.
    const desktop = window.matchMedia?.("(min-width: 64rem)");
    const closeOnDesktop = () => {
      if (!desktop?.matches) return;
      setFilterLocation(null);
      desktopCategory.current?.focus();
    };
    desktop?.addEventListener("change", closeOnDesktop);
    const trigger = filterTrigger.current;
    const focusTrigger = (options?: FocusOptions) =>
      filterTrigger.current?.focus(options);
    closeButton.current?.focus();
    const previousOverflow = document.body.style.overflow;
    const handleKeyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFilterLocation(null);
        focusTrigger();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        filterPanel.current?.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled])",
        ) ?? [],
      );
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyboard);
    return () => {
      desktop?.removeEventListener("change", closeOnDesktop);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyboard);
      // The keyed search form replaces the trigger on catalog navigation.
      // Leave focus to tile restoration or a control already chosen by the user.
      if (
        trigger &&
        !trigger.isConnected &&
        document.activeElement === document.body &&
        !window.history.state?.thvWork
      ) {
        focusTrigger({ preventScroll: true });
      }
    };
  }, [filterOpen]);

  const catalog = useRef<HTMLDivElement>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const retryButton = useRef<HTMLButtonElement>(null);
  const featuredHeading = useRef<HTMLHeadingElement>(null);
  const featuredRetry = useRef<HTMLButtonElement>(null);
  const retryTarget = useRef<{ location: string; featured: boolean } | null>(
    null,
  );
  const checkingSnapshot = availability !== "active";
  // A hard Back can start a refresh during hydration. Keep its first render
  // consistent with the server, then mask results until the request settles.
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
  const waitingForWorks =
    checkingSnapshot || works.isPending || (hydrated && works.isFetching);
  const waitingForFeatured =
    featured &&
    (checkingSnapshot ||
      featured.isPending ||
      (hydrated && featured.isFetching));
  const offline =
    hydrated &&
    (availability === "offline" ||
      works.isPaused ||
      Boolean(featured?.isPaused));
  const restoring = waitingForWorks || waitingForFeatured || offline;
  useEffect(() => {
    if (!hydrated || restoring) return;
    const saved = window.history.state?.thvWork;
    const retry =
      retryTarget.current?.location === locationKey
        ? retryTarget.current
        : null;
    if (!saved && !retry) return;
    // A work can appear in both sections. Only its original section can
    // confirm whether the saved tile still exists.
    const fromFeatured =
      saved?.layout === "editorial-lead" ||
      saved?.layout === "editorial-support";
    const targetFeatured = retry?.featured ?? fromFeatured;
    const restoreTile = saved && fromFeatured === targetFeatured;

    // Keep the entry for Forward → Back. The same work can also appear in two layouts.
    const frame = requestAnimationFrame(() => {
      const state = { ...window.history.state };
      if (
        state.thvWork?.path !== saved?.path ||
        state.thvWork?.layout !== saved?.layout
      )
        return;
      retryTarget.current = null;
      // A failed check says nothing about whether the saved work still exists.
      // Leave the history entry intact and respect focus moved during the wait.
      const focused = document.activeElement;
      if (focused && catalog.current?.contains(focused)) return;
      if (targetFeatured ? featured?.isError : works.isError) {
        const button = targetFeatured ? featuredRetry : retryButton;
        button.current?.focus();
        return;
      }
      const links = catalog.current?.querySelectorAll<HTMLAnchorElement>(
        ".catalog-work-card__link",
      );
      const link = restoreTile
        ? Array.from(links ?? []).find(
            (item) =>
              item.pathname === saved.path &&
              item.closest("article")?.dataset.layout === saved.layout,
          )
        : undefined;
      if (!link) {
        if (restoreTile) {
          delete state.thvWork;
          window.history.replaceState(state, "");
        }
        const heading =
          (targetFeatured && featuredHeading.current) || resultsHeading.current;
        heading?.focus({ preventScroll: true });
        heading?.scrollIntoView?.({
          block: "center",
          behavior: "instant",
        });
        return;
      }
      link.focus({ preventScroll: true });
      const top = link.getBoundingClientRect().top;
      if (
        saved.top >= window.innerHeight ||
        saved.top + link.offsetHeight <= 0
      ) {
        link.scrollIntoView({ block: "center", behavior: "instant" });
      } else {
        window.scrollBy({ top: top - saved.top, behavior: "instant" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [hydrated, locationKey, restoring, works.isError, featured?.isError]);

  const total =
    waitingForWorks || offline || works.error
      ? 0
      : (works.data?.meta.total ?? 0);
  const totalPages = Math.max(1, Math.ceil(total / 12));
  const outOfRange = total > 0 && parameters.page > totalPages;
  const applied = [
    ["query", "từ khóa", parameters.query],
    [
      "category",
      "danh mục",
      categories.data?.find((item) => item.slug === parameters.category)
        ?.name ?? parameters.category,
    ],
    [
      "tag",
      "thẻ",
      tags.data?.find((item) => item.slug === parameters.tag)?.name ??
        parameters.tag,
    ],
    ["publishedFrom", "từ ngày", parameters.publishedFrom],
    ["publishedTo", "đến ngày", parameters.publishedTo],
  ] as const;
  const activeFilterCount = countFilters(parameters);
  const clearFilters = activeFilterCount > 0 && !outOfRange;
  const featuredWorks =
    featured && !waitingForFeatured && !offline && !featured.error
      ? (featured.data ?? [])
      : [];
  const leadWork = featuredWorks[0];
  const resultWorks = works.data?.data ?? [];

  return (
    <div
      className={`public-theme-surface ${styles.catalog}`}
      ref={catalog}
      onClickCapture={(event) => {
        if (
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          !(event.target instanceof Element)
        )
          return;
        const link = event.target.closest<HTMLAnchorElement>(
          ".catalog-work-card__link",
        );
        if (!link) return;
        window.history.replaceState(
          {
            ...window.history.state,
            thvWork: {
              path: link.pathname,
              layout: link.closest("article")?.dataset.layout,
              top: link.getBoundingClientRect().top,
            },
          },
          "",
        );
      }}
    >
      <div id="catalog-search" className={styles.search} tabIndex={-1}>
        <form
          key={locationKey}
          role="search"
          className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 min-[440px]:grid-cols-2 sm:gap-3 lg:flex"
          method="get"
          onSubmit={() =>
            trackPublicCatalog({
              name: "catalog_filter_applied",
              properties: {
                activeFilterCount,
                sort: parameters.sort ?? "newest",
              },
            })
          }
        >
          <div className="col-span-2 grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2 lg:contents">
            <SearchAutocomplete
              defaultValue={parameters.query}
              placeholder="Tìm đề cử"
            />
            <Button
              className="min-h-12 shrink-0 px-3 max-sm:w-12 sm:px-4 lg:px-6"
              type="submit"
            >
              <Search aria-hidden="true" className="size-4" />{" "}
              <span className="max-sm:sr-only">Tìm kiếm</span>
            </Button>
          </div>
          <label className="col-span-1 min-w-0 lg:min-w-48">
            <span className="sr-only">Sắp xếp</span>
            <select
              className={`${controlClass} max-[440px]:px-2`}
              defaultValue={parameters.sort ?? "newest"}
              name="sort"
            >
              <option value="newest">Mới công bố</option>
              <option value="featured">Nổi bật</option>
              <option value="popular">Được xem nhiều</option>
            </select>
          </label>
          <input
            name="category"
            type="hidden"
            value={parameters.category ?? ""}
          />
          <input name="tag" type="hidden" value={parameters.tag ?? ""} />
          <input
            name="publishedFrom"
            type="hidden"
            value={parameters.publishedFrom ?? ""}
          />
          <input
            name="publishedTo"
            type="hidden"
            value={parameters.publishedTo ?? ""}
          />
          <Button
            className="col-span-1 min-h-12 w-full max-[440px]:px-2 lg:hidden"
            onClick={() => setFilterLocation(locationKey)}
            ref={filterTrigger}
            variant="outline"
          >
            <Filter className="size-4 max-[360px]:hidden" /> Bộ lọc{" "}
            {activeFilterCount ? `(${activeFilterCount})` : ""}
          </Button>
        </form>

        {activeFilterCount > 0 && (
          <ul className={styles.filters} aria-label="Bộ lọc đang áp dụng">
            {applied.map(
              ([key, label, value]) =>
                parameters[key] && (
                  <li key={key}>
                    <Link
                      href={catalogHref({
                        ...parameters,
                        [key]: undefined,
                        page: 1,
                      })}
                      prefetch={false}
                      aria-label={`Bỏ ${label} ${value}`}
                    >
                      <span>
                        {label} · {value}
                      </span>
                      <X aria-hidden="true" className="size-4 shrink-0" />
                    </Link>
                  </li>
                ),
            )}
          </ul>
        )}
      </div>
      {waitingForWorks && !offline ? (
        <div
          aria-label="Đang tải danh sách đề cử"
          className="catalog-loading"
          role="status"
        >
          <span className="catalog-loading__message">
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            Đang tải đề cử…
          </span>
          <span aria-hidden="true" className="catalog-loading__track">
            <span className="catalog-loading__progress" />
          </span>
        </div>
      ) : null}
      {featured &&
        !offline &&
        (waitingForFeatured ? (
          <p
            className="py-5 text-center text-[var(--theme-muted)]"
            role="status"
            aria-label="Đang tải tác phẩm nổi bật"
          >
            Đang tải tác phẩm nổi bật…
          </p>
        ) : featured.isError ? (
          <CatalogLoadError
            featured
            buttonRef={featuredRetry}
            onRetry={() => {
              retryTarget.current = { location: locationKey, featured: true };
              void featured.refetch({ cancelRefetch: false });
            }}
          />
        ) : null)}
      {leadWork ? (
        <section
          aria-labelledby="featured-heading"
          data-testid="catalog-featured"
        >
          <div className="mb-5 pt-6 sm:pt-8">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-[var(--theme-accent)] uppercase">
                Vị trí ưu tiên
              </p>
              <h2
                className="text-[var(--theme-text)]"
                id="featured-heading"
                tabIndex={-1}
                ref={featuredHeading}
              >
                Tác phẩm nổi bật
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--theme-muted)]">
                Những tác phẩm được chọn để giới thiệu trước trong Thư viện đề
                cử.
              </p>
            </div>
          </div>
          <div
            className={
              featuredWorks.length > 1
                ? "grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(17rem,.45fr)] xl:gap-4"
                : ""
            }
          >
            <PublicWorkCard position={1} source="featured" work={leadWork} />
            {featuredWorks.length > 1 ? (
              <div className="grid content-start gap-3">
                {featuredWorks.slice(1).map((work, index) => (
                  <PublicWorkCard
                    key={work.id}
                    position={index + 2}
                    source="featured"
                    work={work}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="catalog-results-heading">
        <div className="mt-7 grid gap-7 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-9">
          <div aria-label="Bộ lọc kết quả" className="hidden lg:block">
            <div className={styles.sidebar}>
              <div className="flex items-center gap-2 text-white">
                <SlidersHorizontal className="size-4 text-gold-300" />
                <h2 className="text-sm font-bold">Bộ lọc đề cử</h2>
              </div>
              <FilterForm
                key={locationKey}
                categories={categories.data ?? []}
                categoryRef={desktopCategory}
                compact
                parameters={parameters}
                tags={tags.data ?? []}
              />
            </div>
          </div>

          <div className="min-w-0">
            <div className={styles.results}>
              <div>
                <h2
                  className="mt-2 text-2xl font-bold text-white"
                  id="catalog-results-heading"
                  tabIndex={-1}
                  ref={resultsHeading}
                >
                  {activeFilterCount
                    ? "Kết quả phù hợp"
                    : parameters.sort === "popular"
                      ? "Được xem nhiều"
                      : parameters.sort === "featured"
                        ? "Đề cử nổi bật"
                        : "Tất cả tác phẩm"}
                </h2>
              </div>
              {!waitingForWorks && !offline && !works.error ? (
                <p aria-live="polite" className="text-sm text-slate-400">
                  {total.toLocaleString("vi-VN")} đề cử
                </p>
              ) : null}
            </div>

            {offline ? (
              <p role="status" className={styles.empty}>
                Chưa có kết nối. Thư viện sẽ tải lại khi có mạng.
              </p>
            ) : waitingForWorks ? (
              <CatalogSkeleton />
            ) : works.error ? (
              <CatalogLoadError
                buttonRef={retryButton}
                onRetry={() => {
                  retryTarget.current = {
                    location: locationKey,
                    featured: false,
                  };
                  void works.refetch({ cancelRefetch: false });
                }}
              />
            ) : !works.data?.data.length ? (
              <div className={styles.empty}>
                <Search className="mx-auto size-8 text-slate-600" />
                <h3 className="mt-4 text-xl font-bold text-white">
                  {clearFilters
                    ? "Chưa tìm thấy đề cử phù hợp"
                    : parameters.page > 1
                      ? "Trang này không có tác phẩm"
                      : "Chưa có tác phẩm nào được công bố"}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                  {clearFilters
                    ? "Thử rút gọn từ khóa hoặc bỏ bớt điều kiện lọc."
                    : parameters.page > 1
                      ? "Quay lại trang đầu để xem các tác phẩm hiện có."
                      : "Các đề cử sẽ xuất hiện tại đây sau khi được công bố."}
                </p>
                {clearFilters || parameters.page > 1 ? (
                  <Link
                    className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm font-bold text-white"
                    href={
                      clearFilters
                        ? "/works"
                        : catalogHref({ ...parameters, page: 1 })
                    }
                  >
                    {clearFilters ? (
                      <>
                        <X className="size-4" /> Xóa bộ lọc
                      </>
                    ) : (
                      "Về trang đầu"
                    )}
                  </Link>
                ) : null}
              </div>
            ) : resultWorks.length ? (
              <div
                className={`grid gap-7 ${resultWorks.length === 1 ? "catalog-results--single" : "min-[681px]:grid-cols-2"}`}
                data-testid="public-album-grid"
              >
                {resultWorks.map((work, index) => (
                  <PublicWorkCard
                    key={work.id}
                    position={(parameters.page - 1) * 12 + index + 1}
                    coverSizes={
                      resultWorks.length === 1 ? singleCoverSizes : albumSizes
                    }
                    source="list"
                    work={work}
                  />
                ))}
              </div>
            ) : null}

            {totalPages > 1 ? (
              <Pagination
                current={parameters.page}
                parameters={parameters}
                total={totalPages}
              />
            ) : null}
          </div>
        </div>
      </section>

      {filterOpen ? (
        <div
          aria-labelledby="mobile-filter-title"
          aria-modal="true"
          className="fixed inset-0 z-[100] bg-black/70 lg:hidden"
          role="dialog"
        >
          <div
            className="catalog-filter-sheet absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-2xl border-t border-white/10 bg-[var(--theme-surface)] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            ref={filterPanel}
          >
            <div className="sticky top-0 z-10 -mt-5 flex items-center justify-between bg-[var(--theme-surface)] py-3">
              <h2
                className="text-xl font-bold text-white"
                id="mobile-filter-title"
              >
                Bộ lọc đề cử
              </h2>
              <button
                aria-label="Đóng bộ lọc"
                className="grid size-11 place-items-center rounded-full border border-white/10 text-white"
                onClick={() => {
                  setFilterLocation(null);
                  filterTrigger.current?.focus();
                }}
                ref={closeButton}
                type="button"
              >
                <X className="size-5" />
              </button>
            </div>
            <FilterForm
              key={locationKey}
              onClear={() => setFilterLocation(null)}
              categories={categories.data ?? []}
              parameters={parameters}
              tags={tags.data ?? []}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

// Keep each option's identity when its label arrives. Replacing the select
// would reset unsaved edits and focus, including changes made before hydration.
function filterOptions(
  items: { slug?: string | null; name: string }[],
  applied?: string,
) {
  const options = [];
  let hasApplied = false;
  for (const { slug, name } of items) {
    if (!slug) continue;
    if (slug === applied) hasApplied = true;
    options.push(
      <option key={slug} value={slug}>
        {name}
      </option>,
    );
  }
  if (applied && !hasApplied) {
    options.unshift(
      <option key={applied} hidden value={applied}>
        {applied}
      </option>,
    );
  }
  return options;
}

function FilterForm({
  categoryRef,
  onClear,
  categories,
  compact = false,
  parameters,
  tags,
}: {
  categories: Awaited<ReturnType<typeof publicApi.categories>>;
  categoryRef?: Ref<HTMLSelectElement>;
  onClear?: () => void;
  compact?: boolean;
  parameters: CatalogParameters;
  tags: Awaited<ReturnType<typeof publicApi.tags>>;
}) {
  const fieldClass = compact
    ? "min-h-10 w-full rounded-lg border border-white/10 bg-ink-950 px-3 text-sm text-white outline-none transition focus:border-gold-300 focus:ring-2 focus:ring-gold-300/20"
    : controlClass;
  return (
    <form
      className={compact ? "mt-4 space-y-4" : "mt-5 space-y-5"}
      method="get"
    >
      <input name="query" type="hidden" value={parameters.query ?? ""} />
      <input name="sort" type="hidden" value={parameters.sort ?? "newest"} />
      <label className="block text-sm font-bold text-slate-300">
        Danh mục
        <select
          className={`${fieldClass} mt-2`}
          defaultValue={parameters.category ?? ""}
          name="category"
          ref={categoryRef}
        >
          <option value="">Tất cả danh mục</option>
          {filterOptions(categories, parameters.category)}
        </select>
      </label>
      <label className="block text-sm font-bold text-slate-300">
        Thẻ chủ đề
        <select
          className={`${fieldClass} mt-2`}
          defaultValue={parameters.tag ?? ""}
          name="tag"
        >
          <option value="">Tất cả chủ đề</option>
          {filterOptions(
            tags.filter((item) => item.isActive),
            parameters.tag,
          )}
        </select>
      </label>
      <div
        className={compact ? "space-y-3" : "grid gap-3 min-[440px]:grid-cols-2"}
      >
        <label className="text-sm font-bold text-slate-300">
          Từ ngày
          <input
            className={`${fieldClass} mt-2 px-3`}
            defaultValue={parameters.publishedFrom}
            name="publishedFrom"
            type="date"
          />
        </label>
        <label className="text-sm font-bold text-slate-300">
          Đến ngày
          <input
            className={`${fieldClass} mt-2 px-3`}
            defaultValue={parameters.publishedTo}
            name="publishedTo"
            type="date"
          />
        </label>
      </div>
      <Button className="w-full" type="submit">
        <Filter className="size-4" /> Áp dụng bộ lọc
      </Button>
      {hasFilters(parameters) ? (
        <Link
          className="flex min-h-11 items-center justify-center gap-2 text-sm font-bold text-slate-400 hover:text-white"
          href="/works"
          onClick={onClear}
        >
          <X className="size-4" /> Xóa tất cả
        </Link>
      ) : null}
    </form>
  );
}

function CatalogLoadError({
  featured = false,
  buttonRef,
  onRetry,
}: {
  featured?: boolean;
  buttonRef: React.Ref<HTMLButtonElement>;
  onRetry: () => void;
}) {
  return (
    <div
      className="rounded-3xl border border-red-400/20 bg-red-400/10 px-6 py-14 text-center"
      role="alert"
    >
      <p className="font-bold text-[var(--theme-text)]">
        {featured
          ? "Chưa thể tải tác phẩm nổi bật"
          : "Chưa thể tải danh sách đề cử"}
      </p>
      <p className="mt-2 text-sm text-[var(--theme-muted)]">
        {featured
          ? "Bạn có thể tải lại riêng phần này."
          : "Kết nối có thể đang gián đoạn. Bạn có thể thử lại mà không mất bộ lọc."}
      </p>
      <Button className="mt-5" ref={buttonRef} onClick={onRetry}>
        <RotateCcw className="size-4" />{" "}
        {featured ? "Thử lại phần nổi bật" : "Thử lại"}
      </Button>
    </div>
  );
}

function CatalogSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-7 min-[681px]:grid-cols-2">
      {Array.from({ length: 6 }, (_, index) => (
        <div
          className="overflow-hidden rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)]"
          key={index}
        >
          <div className="aspect-[4/3] bg-[var(--theme-elevated)]" />
          <div className="space-y-3 p-5">
            <div className="h-4 w-1/3 rounded bg-[var(--theme-elevated)]" />
            <div className="h-6 w-5/6 rounded bg-[var(--theme-elevated)]" />
            <div className="h-4 w-2/3 rounded bg-[var(--theme-elevated)]" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Pagination({
  current,
  parameters,
  total,
}: {
  current: number;
  parameters: CatalogParameters;
  total: number;
}) {
  return (
    <nav
      aria-label="Phân trang đề cử"
      className="mt-8 flex items-center justify-between border-t border-white/10 pt-6"
    >
      <PageLink
        disabled={current <= 1}
        label="Trang trước"
        page={current - 1}
        parameters={parameters}
      >
        <ChevronLeft className="size-4" />
      </PageLink>
      <span className="text-sm text-slate-400">
        Trang <strong className="text-white">{current}</strong> / {total}
      </span>
      <PageLink
        disabled={current >= total}
        label="Trang sau"
        page={current + 1}
        parameters={parameters}
      >
        <ChevronRight className="size-4" />
      </PageLink>
    </nav>
  );
}

function PageLink({
  children,
  disabled,
  label,
  page,
  parameters,
}: {
  children: React.ReactNode;
  disabled: boolean;
  label: string;
  page: number;
  parameters: CatalogParameters;
}) {
  const href = catalogHref({ ...parameters, page });
  if (disabled)
    return (
      <span
        aria-disabled="true"
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/5 px-4 text-sm text-slate-700"
      >
        {label}
        {children}
      </span>
    );
  return (
    <Link
      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm font-bold text-white hover:border-gold-300"
      href={href}
      onClick={() =>
        trackPublicCatalog({
          name: "catalog_page_changed",
          properties: { page },
        })
      }
    >
      {page < parameters.page ? children : null}
      {label}
      {page > parameters.page ? children : null}
    </Link>
  );
}

function catalogHref(parameters: CatalogParameters): string {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(parameters)) {
    if (value && !(name === "page" && value === 1))
      query.set(name, String(value));
  }
  const suffix = query.toString();
  return suffix ? `/works?${suffix}` : "/works";
}

function countFilters(parameters: CatalogParameters): number {
  return [
    parameters.query,
    parameters.category,
    parameters.tag,
    parameters.publishedFrom,
    parameters.publishedTo,
  ].filter(Boolean).length;
}

function hasFilters(parameters: CatalogParameters): boolean {
  return (
    countFilters(parameters) > 0 ||
    (parameters.sort !== undefined && parameters.sort !== "newest")
  );
}
