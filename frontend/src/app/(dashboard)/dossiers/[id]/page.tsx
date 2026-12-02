import { DossierWorkspace } from "@/components/dossiers/dossier-workspace";

export default async function DossierDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; section?: string }>;
}) {
  const { id } = await params;
  const { created, section } = await searchParams;
  return (
    <DossierWorkspace
      dossierId={id}
      justCreated={created === "1"}
      openSupplements={section === "supplements"}
    />
  );
}
