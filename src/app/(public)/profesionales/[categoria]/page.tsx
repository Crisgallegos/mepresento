import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  DirectorySkeleton,
  DirectoryView,
} from "@/components/directory/DirectoryView";
import { getCategories, getCategoryBySlug } from "@/lib/data/professionals";
import { parseDirectorySearchParams } from "@/lib/utils/directory-url";

type ParamsPromise = Promise<{ categoria: string }>;
type SearchParamsPromise = Promise<Record<string, string | string[] | undefined>>;

export function generateStaticParams() {
  return getCategories().map((category) => ({
    categoria: category.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: ParamsPromise;
}): Promise<Metadata> {
  const { categoria } = await params;
  const category = getCategoryBySlug(categoria);

  if (!category) {
    notFound();
  }

  const label = category.pluralName ?? category.name;
  const description =
    category.description ??
    `Encuentra perfiles de ${label.toLowerCase()} independientes y contáctalos directo por WhatsApp.`;

  return {
    title: `${label} en el directorio`,
    description,
    openGraph: {
      title: `${label} | mepresento`,
      description,
      locale: "es_CL",
    },
  };
}

async function CategoryDirectoryContent({
  params,
  searchParams,
}: {
  params: ParamsPromise;
  searchParams: SearchParamsPromise;
}) {
  const [{ categoria }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);

  const category = getCategoryBySlug(categoria);
  if (!category) {
    notFound();
  }

  const filters = parseDirectorySearchParams(
    resolvedSearchParams,
    category.slug
  );

  return <DirectoryView rawFilters={filters} routeCategory={category} />;
}

export default function CategoriaProfesionalesPage({
  params,
  searchParams,
}: {
  params: ParamsPromise;
  searchParams: SearchParamsPromise;
}) {
  return (
    <Suspense fallback={<DirectorySkeleton />}>
      <CategoryDirectoryContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

