import "server-only";

import type {
  PublicCatalogFilters,
  PublicCatalogInitialData,
  PublicCatalogPage,
  PublicCatalogWork,
  SuccessEnvelope,
} from "@/lib/api/types";
import { resolveServerApiBaseUrl } from "@/lib/api/server-base-url";

export async function loadPublicCatalogInitialData(
  filters: PublicCatalogFilters,
): Promise<PublicCatalogInitialData> {
  const apiBaseUrl = resolveServerApiBaseUrl();
  const parameters = catalogParameters(filters);
  const requestedAt = Date.now();
  const [works, featured] = await Promise.all([
    readCatalogResponse<PublicCatalogPage>(
      `${apiBaseUrl}/api/v1/public/works?${parameters}`,
    ),
    filters.page === 1 && !hasFilters(filters)
      ? readCatalogResponse<SuccessEnvelope<PublicCatalogWork[]>>(
          `${apiBaseUrl}/api/v1/public/works/featured?limit=3`,
        )
      : undefined,
  ]);
  return {
    requestedAt,
    works: works?.success && Array.isArray(works.data) ? works : undefined,
    featured:
      featured?.success && Array.isArray(featured.data)
        ? featured.data
        : undefined,
  };
}

// Each section can hydrate and retry independently if the other read fails.
async function readCatalogResponse<T>(url: string): Promise<T | undefined> {
  try {
    const response = await fetch(url, { cache: "no-store" });
    return response.ok ? ((await response.json()) as T) : undefined;
  } catch {
    return undefined;
  }
}

function catalogParameters(filters: PublicCatalogFilters): string {
  const parameters = new URLSearchParams({
    page: String(filters.page ?? 1),
    pageSize: String(filters.pageSize ?? 12),
    sort: filters.sort ?? "newest",
  });
  for (const [name, value] of Object.entries({
    query: filters.query,
    category: filters.category,
    tag: filters.tag,
  })) {
    if (value) parameters.set(name, value);
  }
  if (filters.publishedFrom) {
    parameters.set("publishedFrom", `${filters.publishedFrom}T00:00:00Z`);
  }
  if (filters.publishedTo) {
    parameters.set("publishedTo", `${filters.publishedTo}T23:59:59Z`);
  }
  return parameters.toString();
}

function hasFilters(filters: PublicCatalogFilters): boolean {
  return Boolean(
    filters.query ||
      filters.category ||
      filters.tag ||
      filters.publishedFrom ||
      filters.publishedTo ||
      (filters.sort && filters.sort !== "newest"),
  );
}
