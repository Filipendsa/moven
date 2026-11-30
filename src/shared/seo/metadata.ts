import type { Metadata } from "next";
import { Locale, locales } from "@/i18n/config";
import { publicEnv } from "@/shared/config/env";

const OG_LOCALE_MAP: Record<Locale, string> = {
  pt: "pt_BR",
  es: "es_ES",
  en: "en_US",
};

const HREFLANG_MAP: Record<Locale, string> = {
  pt: "pt-BR",
  es: "es",
  en: "en",
};

export function buildLocalizedMetadata(params: {
  locale: Locale;
  path?: string;
  title: string;
  description: string;
  keywords?: string[];
  noIndex?: boolean;
}): Metadata {
  const baseUrl = publicEnv.appUrl.replace(/\/+$/, "");
  const cleanPath = params.path ? (params.path.startsWith("/") ? params.path : `/${params.path}`) : "";
  const canonicalUrl = `${baseUrl}/${params.locale}${cleanPath}`;

  const languages: Record<string, string> = {};
  for (const loc of locales) {
    languages[HREFLANG_MAP[loc]] = `${baseUrl}/${loc}${cleanPath}`;
  }
  languages["x-default"] = `${baseUrl}/pt${cleanPath}`;

  return {
    title: params.title,
    description: params.description,
    keywords: params.keywords,
    alternates: {
      canonical: canonicalUrl,
      languages,
    },
    openGraph: {
      type: "website",
      siteName: "MOVEN · Núcleo de Missões UNASP-HT",
      title: params.title,
      description: params.description,
      url: canonicalUrl,
      locale: OG_LOCALE_MAP[params.locale],
      alternateLocale: locales
        .filter((l) => l !== params.locale)
        .map((l) => OG_LOCALE_MAP[l]),
      images: [
        {
          url: `${baseUrl}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: params.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: params.title,
      description: params.description,
      images: [`${baseUrl}/opengraph-image`],
    },
    robots: params.noIndex
      ? {
          index: false,
          follow: false,
          googleBot: { index: false, follow: false },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
  };
}
