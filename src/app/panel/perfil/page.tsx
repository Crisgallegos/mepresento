import type { Metadata } from "next";
import { ProfileForm } from "@/components/panel/ProfileForm";
import { getRealPanelBundle } from "@/lib/data/panel-real";
import type { ProfileFormValues, SocialPlatform } from "@/types";

export const metadata: Metadata = {
  title: "Tu perfil",
};

function findSocialUrl(
  links: { platform: SocialPlatform; url: string }[] | undefined,
  platform: SocialPlatform
): string {
  return links?.find((link) => link.platform === platform)?.url ?? "";
}

export default async function PanelProfilePage() {
  const { professional, coverImageUrl, schedule, limits, catalog } =
    await getRealPanelBundle();

  const initialValues: ProfileFormValues = {
    fullName: professional.fullName,
    avatarUrl: professional.avatarUrl ?? "",
    coverTone: professional.coverTone ?? "brand",
    coverImageUrl,
    headline: professional.headline ?? "",
    categorySlug: professional.category.slug,
    specialtySlug: professional.specialties?.[0]?.slug ?? "",
    yearsExperience:
      professional.yearsExperience !== undefined
        ? String(professional.yearsExperience)
        : "",
    regionSlug: professional.commune.regionSlug,
    communeSlug: professional.commune.slug,
    bio: professional.bio,
    whatsappPhone: professional.whatsappPhone,
    email: professional.email ?? "",
    instagramUrl: findSocialUrl(professional.socialLinks, "instagram"),
    facebookUrl: findSocialUrl(professional.socialLinks, "facebook"),
    tiktokUrl: findSocialUrl(professional.socialLinks, "tiktok"),
    linkedinUrl: findSocialUrl(professional.socialLinks, "linkedin"),
    websiteUrl: findSocialUrl(professional.socialLinks, "website"),
    schedule,
    slug: professional.slug,
  };

  return (
    <ProfileForm
      initialValues={initialValues}
      initials={professional.initials}
      avatarColorClass={professional.avatarColorClass}
      categories={catalog.categories}
      regions={catalog.regions}
      communes={catalog.communes}
      limits={limits}
      takenSlugs={[]}
    />
  );
}
