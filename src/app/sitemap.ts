import type { MetadataRoute } from "next";
import { getSiteUrl, isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicSupabaseClient } from "@/lib/supabase/public";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/profesionales`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/terminos`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/privacidad`, changeFrequency: "yearly", priority: 0.3 },
  ];

  if (!isSupabaseConfigured()) {
    return staticRoutes;
  }

  try {
    const supabase = createPublicSupabaseClient();
    const [categoriesRes, profilesRes] = await Promise.all([
      supabase.from("categories").select("slug").eq("is_active", true),
      supabase
        .from("professional_profiles")
        .select("slug, updated_at")
        .eq("status", "published")
        .is("deleted_at", null)
        .limit(500),
    ]);

    const categoryEntries: MetadataRoute.Sitemap = (categoriesRes.data ?? []).map(
      (c) => ({
        url: `${siteUrl}/profesionales/${c.slug}`,
        changeFrequency: "weekly",
        priority: 0.8,
      })
    );

    const profileEntries: MetadataRoute.Sitemap = (profilesRes.data ?? []).map(
      (p) => ({
        url: `${siteUrl}/p/${p.slug}`,
        lastModified: p.updated_at ? new Date(p.updated_at) : undefined,
        changeFrequency: "weekly",
        priority: 0.7,
      })
    );

    return [...staticRoutes, ...categoryEntries, ...profileEntries];
  } catch {
    return staticRoutes;
  }
}
