import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { publicEnv } from "@/shared/config/env";

const PUBLIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "", changeFrequency: "weekly", priority: 1.0 },
  { path: "/store", changeFrequency: "daily", priority: 0.9 },
  { path: "/enrollment", changeFrequency: "weekly", priority: 0.9 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
];

const HREFLANG_MAP: Record<string, string> = {
  pt: "pt-BR",
  es: "es",
  en: "en",
};

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = publicEnv.appUrl.replace(/\/+$/, "");
  const lastModified = new Date();

  const entries: MetadataRoute.Sitemap = [];

  for (const route of PUBLIC_ROUTES) {
    const languages: Record<string, string> = {};
    for (const loc of locales) {
      languages[HREFLANG_MAP[loc] || loc] = `${baseUrl}/${loc}${route.path}`;
    }
    languages["x-default"] = `${baseUrl}/pt${route.path}`;

    for (const locale of locales) {
      entries.push({
        url: `${baseUrl}/${locale}${route.path}`,
        lastModified,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: {
          languages,
        },
      });
    }
  }

  return entries;
}
