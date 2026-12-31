import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RoleUiPreview } from "@/components/preview/role-ui-preview";
import type { WorkspacePersona } from "@/lib/auth/role-workspaces";

const roles = new Set<WorkspacePersona>([
  "VIEWER",
  "USER",
  "MODERATOR",
  "SUPER_ADMIN",
  "DATA_MANAGER",
]);

const roleLabels: Record<WorkspacePersona, string> = {
  VIEWER: "Khách xem",
  USER: "Người dùng",
  MODERATOR: "Người kiểm duyệt",
  SUPER_ADMIN: "Quản trị viên cấp cao",
  DATA_MANAGER: "Chuyên viên quản lý dữ liệu",
};

function resolveRole(requestedRole: string | string[] | undefined) {
  return typeof requestedRole === "string" &&
    roles.has(requestedRole as WorkspacePersona)
    ? (requestedRole as WorkspacePersona)
    : "VIEWER";
}

export async function generateMetadata({
  searchParams,
}: PageProps<"/ui-preview">): Promise<Metadata> {
  const role = resolveRole((await searchParams).role);
  return {
    title: `Xem thử ${roleLabels[role]} | Tinh Hoa Việt`,
    robots: { index: false, follow: false },
  };
}

// Keep existing review links, but let the application own themes, sessions and permissions.
const pilotRoutes = new Map([
  ["home", "/"],
  ["works", "/works"],
  ["detail", "/works"],
  ["community", "/community"],
  ["saved", "/community/saved"],
  ["profile", "/account"],
  ["workspace", "/workspace"],
  ["form", "/dossiers/new"],
  ["wallet", "/wallet"],
  ["review", "/reviews"],
]);

export default async function RoleUiPreviewPage({
  searchParams,
}: PageProps<"/ui-preview">) {
  if (process.env.NODE_ENV === "development") {
    const params = await searchParams;
    if (params.pilot !== undefined) {
      if (typeof params.pilot !== "string") notFound();
      const destination = pilotRoutes.get(params.pilot);
      if (!destination) notFound();
      const q = typeof params.q === "string" ? params.q.slice(0, 90) : "";
      const projectHref =
        params.pilot === "works" && q
          ? `/works?${new URLSearchParams({ query: q })}`
          : destination;
      const { HeritagePilot } = await import(
        "@/components/preview/heritage/pilot"
      );
      return (
        <HeritagePilot
          screen={params.pilot}
          query={params}
          projectHref={projectHref}
        />
      );
    }
    const role = resolveRole(params.role);
    const path = typeof params.path === "string" ? params.path : undefined;
    return <RoleUiPreview role={role} path={path} />;
  }
  notFound();
}
