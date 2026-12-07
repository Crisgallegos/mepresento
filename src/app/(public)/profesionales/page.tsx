import type { Metadata } from "next";
import { Suspense } from "react";
import {
  DirectorySkeleton,
  DirectoryView,
} from "@/components/directory/DirectoryView";
import { parseDirectorySearchParams } from "@/lib/utils/directory-url";

type SearchParamsPromise = Promise<Record<string, string | string[] | undefined>>;

export const metadata: Metadata = {
  title: "Directorio de profesionales",
  description:
    "Busca trabajadores independientes en Chile por rubro, especialidad y comuna. Revisa sus servicios, opiniones de clientes y contáctalos directo por WhatsApp.",
};

async function DirectoryContent({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  const resolvedSearchParams = await searchParams;
  const filters = parseDirectorySearchParams(resolvedSearchParams);

  return <DirectoryView rawFilters={filters} />;
}

export default function ProfesionalesPage({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  return (
    <Suspense fallback={<DirectorySkeleton />}>
      <DirectoryContent searchParams={searchParams} />
    </Suspense>
  );
}

