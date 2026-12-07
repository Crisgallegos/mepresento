import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/supabase/env";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/profesionales", "/p/", "/terminos", "/privacidad"],
        disallow: [
          "/panel",
          "/admin",
          "/cuenta",
          "/auth",
          "/opinar",
          "/t/",
          "/dev",
          "/login",
          "/registro",
          "/recuperar",
          "/restablecer",
          "/actualizar-contrasena",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
