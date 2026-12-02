import { BadgeCheck } from "lucide-react";

import { CertificateList } from "@/components/certificates/certificate-list";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function CertificatesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; dossierId?: string }>;
}) {
  const { page: rawPage, dossierId: rawDossierId } = await searchParams;
  const requestedPage = Number(rawPage);
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;
  const dossierId =
    rawDossierId && uuidPattern.test(rawDossierId) ? rawDossierId : undefined;
  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <header>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-700">
          <BadgeCheck className="size-4" /> Kho bằng xác lập
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Bằng xác lập đã phát hành
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-500">
          Quản lý bản PDF riêng tư và mở thông tin kiểm tra của từng tài sản.
        </p>
      </header>
      <CertificateList dossierId={dossierId} page={page} />
    </div>
  );
}
