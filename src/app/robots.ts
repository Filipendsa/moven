import type { MetadataRoute } from "next";
import { publicEnv } from "@/shared/config/env";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = publicEnv.appUrl.replace(/\/+$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/pt",
          "/en",
          "/es",
          "/pt/store",
          "/en/store",
          "/es/store",
          "/pt/enrollment",
          "/en/enrollment",
          "/es/enrollment",
          "/pt/privacy",
          "/en/privacy",
          "/es/privacy",
          "/pt/terms",
          "/en/terms",
          "/es/terms",
        ],
        disallow: [
          "/admin",
          "/admin/",
          "/api/",
          "/*/missionary",
          "/*/panel",
          "/*/enrollment/success",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
