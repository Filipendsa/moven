import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { MessageCircle, ShieldCheck, Compass, Users } from "lucide-react";
import InstagramIcon from "@/components/common/InstagramIcon";
import VisitorTracker from "@/components/common/VisitorTracker";
import MissionsShowcase from "@/components/missions/MissionsShowcase";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import HeroBackgroundVideo from "@/components/common/HeroBackgroundVideo";
import JsonLd from "@/components/seo/JsonLd";
import { ScrollReveal } from "@/components/ui/motion/ScrollReveal";
import { isValidLocale, Locale, formatBrl } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { publicEnv } from "@/shared/config/env";
import { buildLocalizedMetadata } from "@/shared/seo/metadata";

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
    path: "",
    title: dict.metadata.title,
    description: dict.metadata.description,
    keywords: [
      "MOVEN",
      "Núcleo de Missões UNASP-HT",
      "Escola de Missões",
      "Missão Amazonas 2027",
      "Salva-Vidas Amazônia",
    ],
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "pt";
  const dict = getDictionary(locale);

  const whatsappCommunityUrl = publicEnv.communityWhatsappGroupUrl;
  const instagramUrl = publicEnv.instagramUrl;
  const baseUrl = publicEnv.appUrl.replace(/\/+$/, "");

  const homeSchemas = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "MOVEN · Núcleo de Missões · Igreja UNASP-HT",
      url: `${baseUrl}/${locale}`,
      logo: `${baseUrl}/images/moven-logo.png`,
      sameAs: [instagramUrl],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "MOVEN · Núcleo de Missões",
      url: baseUrl,
      inLanguage: ["pt-BR", "es", "en"],
    },
    {
      "@context": "https://schema.org",
      "@type": "Course",
      name: dict.school.title,
      description: dict.school.subtitle,
      provider: {
        "@type": "Organization",
        name: "MOVEN · Igreja UNASP-HT",
      },
      offers: {
        "@type": "Offer",
        price: "170.00",
        priceCurrency: "BRL",
        url: `${baseUrl}/${locale}/enrollment?modality=SCHOOL`,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Event",
      name: "Missão Amazonas 2027 · MOVEN",
      startDate: "2027-07-19",
      endDate: "2027-07-29",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      eventStatus: "https://schema.org/EventScheduled",
      location: {
        "@type": "Place",
        name: "Amazônia / Manaus, AM",
      },
      organizer: {
        "@type": "Organization",
        name: "MOVEN · Igreja UNASP-HT",
        url: baseUrl,
      },
      offers: {
        "@type": "Offer",
        price: "2500.00",
        priceCurrency: "BRL",
        url: `${baseUrl}/${locale}/enrollment?modality=MISSION`,
      },
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-canvas text-ink">
      <JsonLd data={homeSchemas} />
      <Navbar />

      {/* Hero Section */}
      <header className="relative overflow-hidden bg-moven-primary dark:bg-[#0B2422] text-moven-light pt-12 pb-16 text-center border-b border-white/15">
        <HeroBackgroundVideo />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0B2422]/60 via-moven-primary/70 to-[#0B2422]/85"
        />

        <div className="relative z-10 max-w-5xl mx-auto px-5">
          <div className="relative w-full max-w-[460px] h-44 mx-auto mb-5">
            <Image
              src="/images/moven-logo.png"
              alt="MOVEN · UNASP-HT"
              fill
              sizes="(max-width: 640px) 90vw, 460px"
              className="object-contain"
              priority
            />
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight max-w-2xl mx-auto mb-4 leading-tight text-moven-light">
            {dict.hero.tagline}
          </h1>

          <p className="text-base sm:text-lg text-moven-light/85 max-w-xl mx-auto mb-8">
            {dict.hero.subtitle}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 mb-10">
            <Link
              href={`/${locale}/enrollment?modality=SCHOOL`}
              className="min-h-[48px] inline-flex items-center justify-center bg-moven-olive text-[#0B2422] font-heading font-bold px-7 py-3.5 rounded-full hover:bg-moven-light transition-colors shadow-lg"
            >
              {dict.hero.ctaPrimary}
            </Link>
            <Link
              href={`/${locale}/enrollment?modality=MISSION`}
              className="min-h-[48px] inline-flex items-center justify-center text-moven-light font-heading font-semibold px-7 py-3.5 rounded-full border-2 border-moven-olive hover:bg-moven-olive hover:text-[#0B2422] transition-colors"
            >
              {dict.hero.ctaSecondary}
            </Link>
            <a
              href={whatsappCommunityUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center gap-2 text-moven-light font-heading font-semibold px-6 py-3.5 rounded-full border border-white/30 bg-white/10 hover:border-moven-olive hover:bg-white/15 transition-colors"
            >
              <Users className="w-5 h-5 text-moven-olive" />
              {dict.hero.ctaCommunity}
            </a>
          </div>

          <div className="mb-8 flex justify-center">
            <VisitorTracker showBadge={true} source="home" />
          </div>

          {/* Key Facts */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/15 rounded-2xl overflow-hidden border border-white/20 text-left">
            {dict.hero.stats.map((stat, idx) => (
              <div key={idx} className="bg-[#0B2422]/80 backdrop-blur-xs p-4 sm:p-5">
                <b className="block text-xl sm:text-2xl font-heading text-moven-olive">
                  {stat.value}
                </b>
                <span className="text-xs sm:text-sm text-moven-light/85">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Section 1: About */}
      <section id="about" className="py-16 sm:py-20">
        <ScrollReveal className="max-w-5xl mx-auto px-5 grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          <div className="md:col-span-7 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-bold text-ink">
              {dict.about.title}
            </h2>
            <p className="text-ink-secondary leading-relaxed">{dict.about.p1}</p>
            <p className="text-ink-secondary leading-relaxed">{dict.about.p2}</p>
            <p className="text-ink-secondary leading-relaxed">{dict.about.p3}</p>
            <ul className="list-disc pl-5 space-y-2 text-ink pt-1">
              {dict.about.goals.map((goal, idx) => (
                <li key={idx}>{goal}</li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-5 bg-surface p-6 sm:p-7 rounded-3xl border border-line shadow-sm">
            <h3 className="text-xl font-semibold mb-5 text-ink flex items-center gap-2">
              <Compass className="w-5 h-5 text-moven-secondary dark:text-moven-blue" />
              {dict.about.biblicalTitle}
            </h3>
            {dict.about.verses.map((verse, idx) => (
              <div
                key={idx}
                className={`border-l-4 border-moven-secondary dark:border-moven-blue pl-4 ${
                  idx < dict.about.verses.length - 1 ? "mb-5" : ""
                }`}
              >
                <b className="block font-heading text-ink">{verse.ref}</b>
                <span className="text-sm text-ink-muted">{verse.text}</span>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* Section 2: School */}
      <section id="school" className="py-16 sm:py-20 bg-surface-sunken border-y border-line">
        <ScrollReveal className="max-w-5xl mx-auto px-5">
          <h2 className="text-3xl sm:text-4xl font-bold mb-3 text-ink">
            {dict.school.title}
          </h2>
          <p className="max-w-2xl mb-10 text-ink-muted leading-relaxed">
            {dict.school.subtitle}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="bg-surface p-6 rounded-2xl border border-line">
              <h3 className="text-xl font-semibold mb-3 text-ink">
                {dict.school.howItWorksTitle}
              </h3>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-ink-secondary">
                {dict.school.howItWorks.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="bg-surface p-6 rounded-2xl border border-line">
              <h3 className="text-xl font-semibold mb-3 text-ink">
                {dict.school.studyTitle}
              </h3>
              <div className="flex flex-wrap gap-2">
                {dict.school.topics.map((item, idx) => (
                  <span
                    key={idx}
                    className="border border-moven-primary/25 dark:border-moven-olive/35 text-ink rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium bg-surface-sunken"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <h3 className="text-xl font-semibold mb-4 text-ink">
            {dict.school.certTitle}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {dict.school.certItems.map((cert, idx) => (
              <div
                key={idx}
                className="border-t-4 border-moven-secondary dark:border-moven-olive bg-surface p-5 rounded-b-2xl border-x border-b border-line shadow-xs"
              >
                <b className="block text-3xl font-heading text-ink">
                  {cert.value}
                </b>
                <span className="text-sm text-ink-muted">{cert.label}</span>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* Section 3: Dates */}
      <section id="dates" className="py-16 sm:py-20">
        <ScrollReveal className="max-w-5xl mx-auto px-5">
          <h2 className="text-3xl sm:text-4xl font-bold mb-2 text-ink">
            {dict.dates.title}
          </h2>
          <p className="text-ink-muted mb-10">{dict.dates.subtitle}</p>

          <ol className="relative border-l-2 border-moven-olive ml-3 sm:ml-4 space-y-6">
            {dict.dates.items.map((item, idx) => (
              <li key={idx} className="relative pl-6 sm:pl-8">
                <span
                  className={`absolute top-1.5 rounded-full ${
                    item.highlight
                      ? "w-4 h-4 bg-moven-olive -left-[9px] border-2 border-canvas"
                      : "w-3 h-3 bg-canvas -left-[7px] border-2 border-moven-olive"
                  }`}
                />
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
                  <span className="sm:col-span-3 font-heading font-semibold text-moven-secondary dark:text-moven-blue text-sm sm:text-base">
                    {item.date}
                  </span>
                  <div className="sm:col-span-9">
                    <span
                      className={`block text-ink ${
                        item.highlight ? "font-bold text-lg" : "font-medium"
                      }`}
                    >
                      {item.title}
                    </span>
                    {item.desc && (
                      <small className="block text-ink-muted text-xs sm:text-sm">
                        {item.desc}
                      </small>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>

          <p className="mt-8 text-xs sm:text-sm text-ink-muted bg-surface border border-line rounded-2xl px-4 py-3">
            {dict.dates.scheduleNotice}
          </p>
        </ScrollReveal>
      </section>

      {/* Section 4: Pricing */}
      <section id="pricing" className="py-16 sm:py-20 bg-moven-primary dark:bg-[#071917] text-moven-light">
        <ScrollReveal className="max-w-5xl mx-auto px-5">
          <h2 className="text-3xl sm:text-4xl font-bold mb-2">
            {dict.pricing.title}
          </h2>
          <p className="text-moven-light/80 mb-8">{dict.pricing.subtitle}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* School Card */}
            <div className="bg-[#0B2422]/65 dark:bg-surface border border-white/15 rounded-3xl p-8 flex flex-col justify-between shadow-xl">
              <div>
                <span className="text-xs uppercase tracking-wider text-moven-olive font-semibold">
                  {dict.pricing.school.badge}
                </span>
                <h3 className="text-2xl font-bold mt-1 mb-2 text-moven-light">
                  {dict.pricing.school.title}
                </h3>
                <div className="text-4xl font-heading font-bold text-moven-light my-3">
                  {formatBrl(17000, locale)}{" "}
                  <small className="text-sm font-normal text-moven-light/75">
                    {dict.pricing.school.unit}
                  </small>
                </div>
                <p className="text-sm text-moven-light/80 mb-4">
                  {dict.pricing.school.note}
                </p>
                <ul className="list-disc pl-5 space-y-2 text-sm text-moven-light/90 mb-6">
                  {dict.pricing.school.features.map((feat, idx) => (
                    <li key={idx}>{feat}</li>
                  ))}
                </ul>
              </div>
              <Link
                href={`/${locale}/enrollment?modality=SCHOOL`}
                className="w-full min-h-[48px] inline-flex items-center justify-center bg-moven-olive text-[#0B2422] font-heading font-bold py-3.5 rounded-full hover:bg-moven-light transition-colors"
              >
                {dict.pricing.school.cta}
              </Link>
            </div>

            {/* Mission Card */}
            <div className="bg-[#0B2422]/65 dark:bg-surface border border-white/15 rounded-3xl p-8 flex flex-col justify-between shadow-xl">
              <div>
                <span className="text-xs uppercase tracking-wider text-moven-olive font-semibold">
                  {dict.pricing.mission.badge}
                </span>
                <h3 className="text-2xl font-bold mt-1 mb-2 text-moven-light">
                  {dict.pricing.mission.title}
                </h3>
                <div className="text-4xl font-heading font-bold text-moven-light my-3">
                  {formatBrl(250000, locale)}{" "}
                  <small className="text-sm font-normal text-moven-light/75">
                    {dict.pricing.mission.unit}
                  </small>
                </div>
                <p className="text-sm text-moven-light/80 mb-4">
                  {dict.pricing.mission.note}
                </p>
                <ul className="list-disc pl-5 space-y-2 text-sm text-moven-light/90 mb-6">
                  {dict.pricing.mission.features.map((feat, idx) => (
                    <li key={idx}>{feat}</li>
                  ))}
                </ul>
              </div>
              <Link
                href={`/${locale}/enrollment?modality=MISSION`}
                className="w-full min-h-[48px] inline-flex items-center justify-center bg-moven-olive text-[#0B2422] font-heading font-bold py-3.5 rounded-full hover:bg-moven-light transition-colors"
              >
                {dict.pricing.mission.cta}
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Section 5: Mission Details & Dynamic Missions Showcase */}
      <section id="amazon" className="py-16 sm:py-20">
        <ScrollReveal className="max-w-5xl mx-auto px-5 space-y-12">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-2 text-ink">
              {dict.amazon.title}
            </h2>
            <p className="text-ink-muted mb-8">{dict.amazon.subtitle}</p>
            <MissionsShowcase />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pt-4">
            <div className="md:col-span-7 space-y-4">
              <h3 className="text-2xl font-semibold text-ink">
                {dict.amazon.howTitle}
              </h3>
              <p className="text-ink-secondary leading-relaxed">{dict.amazon.p1}</p>
              <p className="text-ink-secondary leading-relaxed">{dict.amazon.p2}</p>
            </div>
            <div className="md:col-span-5 bg-surface p-6 rounded-3xl border border-line shadow-sm">
              <h3 className="text-xl font-semibold mb-4 text-ink flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-moven-secondary dark:text-moven-blue" />
                {dict.amazon.beforeTitle}
              </h3>
              <ul className="list-disc pl-5 space-y-3 text-sm text-ink-secondary">
                {dict.amazon.beforeItems.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Section 6: Enrollment CTA */}
      <section id="enrollment" className="py-16 bg-moven-primary dark:bg-[#0B2422] text-center text-moven-light">
        <div className="max-w-3xl mx-auto px-5">
          <h2 className="text-3xl sm:text-4xl font-bold mb-3">
            {dict.cta.title}
          </h2>
          <p className="text-moven-light/85 mb-8">{dict.cta.subtitle}</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href={`/${locale}/enrollment?modality=SCHOOL`}
              className="min-h-[48px] inline-flex items-center bg-moven-olive text-[#0B2422] font-heading font-bold px-8 py-3.5 rounded-full hover:bg-moven-light transition-colors shadow-lg"
            >
              {dict.cta.school}
            </Link>
            <Link
              href={`/${locale}/enrollment?modality=MISSION`}
              className="min-h-[48px] inline-flex items-center text-moven-light font-heading font-semibold px-8 py-3.5 rounded-full border-2 border-moven-olive hover:bg-moven-olive hover:text-[#0B2422] transition-colors"
            >
              {dict.cta.mission}
            </Link>
            <Link
              href={`/${locale}/enrollment?modality=BOTH`}
              className="min-h-[48px] inline-flex items-center bg-moven-secondary text-moven-light font-heading font-semibold px-8 py-3.5 rounded-full hover:bg-moven-secondary-hover transition-colors shadow-lg"
            >
              {dict.cta.both}
            </Link>
          </div>
        </div>
      </section>

      {/* WhatsApp / Community Section */}
      <section className="py-16 bg-moven-secondary dark:bg-moven-primary text-moven-light text-center border-t border-white/15">
        <div className="max-w-3xl mx-auto px-5">
          <h2 className="text-3xl sm:text-4xl font-bold mb-3">
            {dict.community.title}
          </h2>
          <p className="text-moven-light/85 mb-8 max-w-xl mx-auto">
            {dict.community.subtitle}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href={whatsappCommunityUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center gap-2 bg-[#0B2422] text-moven-light font-heading font-semibold px-7 py-4 rounded-full hover:bg-moven-olive hover:text-[#0B2422] transition-colors shadow-lg text-base sm:text-lg"
            >
              <MessageCircle className="w-5 h-5 text-moven-olive" />
              {dict.community.groupCta}
            </a>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center gap-2 bg-moven-light text-moven-primary font-heading font-semibold px-7 py-4 rounded-full hover:bg-white transition-colors shadow-lg text-base sm:text-lg"
            >
              <InstagramIcon className="w-5 h-5 text-moven-primary" />
              {dict.community.instagramCta}
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
