import { Suspense } from "react";
import type { Metadata } from "next";
import EnrollmentForm from "@/components/enrollment/EnrollmentForm";
import VisitorTracker from "@/components/common/VisitorTracker";
import JsonLd from "@/components/seo/JsonLd";
import { Loader2 } from "lucide-react";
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
    path: "/enrollment",
    title: dict.seo.enrollmentTitle,
    description: dict.seo.enrollmentDescription,
    keywords: [
      "Inscrição MOVEN",
      "Escola de Missões UNASP",
      "Missão Amazonas 2027",
    ],
  });
}

export default async function EnrollmentPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "pt";
  const dict = getDictionary(locale);
  const baseUrl = publicEnv.appUrl.replace(/\/+$/, "");

  const breadcrumbJsonLd = {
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
        name: dict.seo.enrollmentTitle,
        item: `${baseUrl}/${locale}/enrollment`,
      },
    ],
  };

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-canvas">
          <Loader2 className="w-8 h-8 animate-spin text-moven-primary dark:text-moven-olive" />
        </div>
      }
    >
      <JsonLd data={breadcrumbJsonLd} />
      <VisitorTracker
        source="enrollment_page"
        autoInterestSource="enrollment_page"
      />
      <EnrollmentForm />
    </Suspense>
  );
}
