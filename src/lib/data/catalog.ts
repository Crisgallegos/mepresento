import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Category, Commune, Region, Specialty } from "@/types";

export interface RealCatalog {
  regions: Region[];
  communes: Commune[];
  categories: Category[];
}

/**
 * Lee geografía (regiones y comunas activas) y catálogo (categorías y especialidades activas)
 * directamente desde PostgreSQL en Supabase.
 */
export async function getRealCatalog(): Promise<RealCatalog> {
  const supabase = await createServerSupabaseClient();

  const [regionsRes, communesRes, categoriesRes, specialtiesRes] =
    await Promise.all([
      supabase
        .from("regions")
        .select("id, slug, name, short_name")
        .eq("is_active", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("communes")
        .select("id, slug, name, region_id")
        .eq("is_active", true)
        .order("name", { ascending: true }),
      supabase
        .from("categories")
        .select("id, slug, name, plural_name, description")
        .eq("is_active", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("specialties")
        .select("id, slug, name, category_id")
        .eq("is_active", true)
        .order("display_order", { ascending: true }),
    ]);

  const regions: Region[] = (regionsRes.data ?? []).map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    shortName: r.short_name,
  }));

  const regionById = new Map(regions.map((r) => [r.id, r]));

  const communes: Commune[] = (communesRes.data ?? []).flatMap((c) => {
    const region = regionById.get(c.region_id);
    if (!region) return [];
    return [
      {
        id: c.id,
        slug: c.slug,
        name: c.name,
        regionSlug: region.slug,
        region: region.shortName,
      },
    ];
  });

  const specialtiesByCategoryId = new Map<string, Specialty[]>();
  const categorySlugById = new Map(
    (categoriesRes.data ?? []).map((c) => [c.id, c.slug])
  );

  for (const s of specialtiesRes.data ?? []) {
    const catSlug = categorySlugById.get(s.category_id);
    if (!catSlug) continue;
    const list = specialtiesByCategoryId.get(s.category_id) ?? [];
    list.push({
      id: s.id,
      slug: s.slug,
      categorySlug: catSlug,
      name: s.name,
    });
    specialtiesByCategoryId.set(s.category_id, list);
  }

  const categories: Category[] = (categoriesRes.data ?? []).map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    pluralName: c.plural_name ?? undefined,
    description: c.description ?? undefined,
    specialties: specialtiesByCategoryId.get(c.id) ?? [],
  }));

  return { regions, communes, categories };
}
