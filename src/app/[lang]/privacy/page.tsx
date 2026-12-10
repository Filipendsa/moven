import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";
import { isValidLocale, Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { publicEnv } from "@/shared/config/env";
import { buildLocalizedMetadata } from "@/shared/seo/metadata";
import { ThemeToggle } from "@/components/theme";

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
    path: "/privacy",
    title: dict.seo.privacyTitle,
    description: dict.seo.privacyDescription,
  });
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "pt";
  const dict = getDictionary(locale);
  const t = dict.privacy;

  return (
    <div className="min-h-screen bg-canvas text-ink py-12 px-5">
      <div className="max-w-3xl mx-auto bg-surface p-8 sm:p-12 rounded-3xl border border-line shadow-xl">
        <div className="flex items-center justify-between gap-3 mb-6">
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-2 min-h-[44px] text-sm text-moven-secondary dark:text-moven-blue font-semibold hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> {t.backHome}
          </Link>
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-8 h-8 text-moven-primary dark:text-moven-olive flex-shrink-0" />
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-ink">
            {t.title}
          </h1>
        </div>

        <p className="text-xs text-ink-muted mb-4">{t.updated}</p>

        {t.legalNotice && (
          <div className="mb-6 p-3.5 rounded-xl bg-status-warning/12 border border-status-warning/35 text-xs text-ink">
            {t.legalNotice}
          </div>
        )}

        <div className="space-y-6 text-sm sm:text-base leading-relaxed text-ink-secondary">
          <section>
            <h2 className="text-lg font-bold font-heading text-moven-primary dark:text-moven-olive mb-2">
              {t.s1Title}
            </h2>
            <p>{t.s1Intro}</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              {t.s1Items.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold font-heading text-moven-primary dark:text-moven-olive mb-2">
              {t.s2Title}
            </h2>
            <p>{t.s2Body}</p>
          </section>

          <section>
            <h2 className="text-lg font-bold font-heading text-moven-primary dark:text-moven-olive mb-2">
              {t.s3Title}
            </h2>
            <p>{t.s3Body}</p>
            <p className="mt-2 font-medium text-ink">
              {t.s3ContactLabel}{" "}
              <a
                href={`https://wa.me/${publicEnv.communityWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-moven-secondary dark:text-moven-blue underline"
              >
                +{publicEnv.communityWhatsapp}
              </a>{" "}
              ({publicEnv.communityContactName} / {t.s3Leadership}).
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold font-heading text-moven-primary dark:text-moven-olive mb-2">
              {t.s4Title}
            </h2>
            <p>{t.s4Body}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
