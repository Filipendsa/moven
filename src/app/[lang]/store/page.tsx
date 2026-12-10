import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import StoreShowcase from "@/components/store/StoreShowcase";
import JsonLd from "@/components/seo/JsonLd";
import { isValidLocale, Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { buildLocalizedMetadata } from "@/shared/seo/metadata";
import { publicEnv } from "@/shared/config/env";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "pt";
  const dict = getDictionary(locale);

  return buildLocalizedMetadata({
    locale,
    path: "/store",
    title: dict.seo.storeTitle,
    description: dict.seo.storeDescription,
    keywords: [
      "Lojinha MOVEN",
      "Camisa MOVEN",
      "UNASP-HT",
      "Produtos Missionários",
      "Pix",
    ],
  });
}

export default async function StorePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "pt";
  const dict = getDictionary(locale);
  const baseUrl = publicEnv.appUrl.replace(/\/+$/, "");

  const storeJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Store",
      name: dict.seo.storeTitle,
      description: dict.seo.storeDescription,
      url: `${baseUrl}/${locale}/store`,
      image: `${baseUrl}/images/moven-logo.png`,
      currenciesAccepted: "BRL",
      paymentAccepted: "Pix",
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "MOVEN",
          item: `${baseUrl}/${locale}`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: dict.seo.storeTitle,
          item: `${baseUrl}/${locale}/store`,
        },
      ],
    },
  ];

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-canvas">
          <Loader2 className="w-8 h-8 animate-spin text-moven-primary dark:text-moven-olive" />
        </div>
      }
    >
      <JsonLd data={storeJsonLd} />
      <div className="flex flex-col min-h-screen bg-canvas text-ink">
        <Navbar />
        <main className="flex-1">
          <StoreShowcase />
        </main>
        <Footer withMobileBottomNavOffset={true} />
      </div>
    </Suspense>
  );
}
