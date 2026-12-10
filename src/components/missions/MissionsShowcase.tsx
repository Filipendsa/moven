"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Anchor, Calendar, MapPin, Sparkles, Clock, ArrowRight } from "lucide-react";
import { useDictionary } from "@/i18n/DictionaryContext";
import { formatBrl } from "@/i18n/config";
import { Skeleton } from "@/components/ui/Skeleton";

export interface PublicMissionDto {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  description: string;
  location: string;
  startDate: string;
  endDate: string;
  priceCents: number;
  priceFormatted: string;
  minSlots: number;
  maxSlots: number | null;
  paidCount: number;
  waitlistCount: number;
  pendingCount: number;
  isWaitlistMode: boolean;
  canEnroll: boolean;
  isFeatured: boolean;
  status: string;
}

export default function MissionsShowcase() {
  const [missions, setMissions] = useState<PublicMissionDto[]>([]);
  const [loading, setLoading] = useState(true);
  const { locale, dict } = useDictionary();
  const t = dict.missionsShowcase;

  useEffect(() => {
    fetch("/api/missions")
      .then((res) => res.json())
      .then((data) => {
        setMissions(data.missions || []);
      })
      .catch((err) => console.error("Error loading missions:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-8" aria-busy="true" aria-label={t.loading}>
        <div className="bg-surface border border-line rounded-3xl p-6 sm:p-10 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-6 w-32 rounded-full" />
            <Skeleton className="h-6 w-36 rounded-full" />
          </div>
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-full max-w-xl" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <Skeleton className="h-16 rounded-2xl" />
            <Skeleton className="h-16 rounded-2xl" />
            <Skeleton className="h-16 rounded-2xl" />
          </div>
          <Skeleton className="h-12 w-48 rounded-full" />
        </div>
      </div>
    );
  }

  if (missions.length === 0) {
    return null;
  }

  const featured = missions.find((m) => m.isFeatured) || missions[0];
  const others = missions.filter((m) => m.id !== featured.id);

  return (
    <div className="space-y-10">
      {/* Featured Mission */}
      <div className="bg-surface border border-line-strong rounded-3xl p-6 sm:p-10 shadow-sm relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-moven-olive text-[#0B2422] px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            {t.featuredBadge}
          </span>
          {featured.isWaitlistMode ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-status-warning/15 text-status-warning border border-status-warning/30 px-3 py-1 rounded-full">
              <Clock className="w-3.5 h-3.5" />
              {t.waitlistBadge}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-status-success/15 text-status-success border border-status-success/30 px-3 py-1 rounded-full">
              {t.openSpotsPrefix} ({featured.paidCount} / {featured.minSlots} {t.openSpotsSuffix})
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8">
            <h3 className="text-2xl sm:text-3xl font-bold font-heading text-ink mb-1">
              {featured.title}
            </h3>
            {featured.subtitle && (
              <p className="text-sm font-semibold text-moven-secondary dark:text-moven-blue mb-3">
                {featured.subtitle}
              </p>
            )}
            <p className="text-sm sm:text-base text-ink-secondary mb-5 leading-relaxed">
              {featured.description}
            </p>

            <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-moven-olive-strong dark:text-moven-olive" />
                {featured.startDate} {t.toLabel} {featured.endDate}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-moven-olive-strong dark:text-moven-olive" />
                {featured.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Anchor className="w-4 h-4 text-moven-olive-strong dark:text-moven-olive" />
                {t.minSlotsPrefix} {featured.minSlots} {t.minSlotsSuffix}
              </span>
            </div>
          </div>

          <div className="md:col-span-4 bg-moven-primary dark:bg-surface-sunken text-moven-light p-6 rounded-2xl text-center flex flex-col justify-between gap-4 border border-white/10">
            <div>
              <span className="text-xs uppercase tracking-wider text-moven-olive font-semibold">
                {t.investment}
              </span>
              <div className="text-3xl font-heading font-bold mt-1">
                {formatBrl(featured.priceCents, locale)}
              </div>
              <span className="text-xs text-moven-light/80">
                {featured.isWaitlistMode ? t.waitlistNote : t.installmentsNote}
              </span>
            </div>

            <Link
              href={`/${locale}/enrollment?modality=MISSION&mission=${featured.id}`}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-moven-olive text-[#0B2422] font-heading font-bold py-3 px-5 rounded-full hover:bg-moven-light transition-colors text-sm"
            >
              <span>
                {featured.isWaitlistMode ? t.joinWaitlist : t.enrollMission}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Other Active / Upcoming Missions */}
      {others.length > 0 && (
        <div>
          <h3 className="text-xl font-bold font-heading text-ink mb-4">
            {t.otherMissions}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {others.map((m) => (
              <div
                key={m.id}
                className="bg-surface border border-line rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold text-moven-secondary dark:text-moven-blue uppercase tracking-wider">
                      {m.startDate} – {m.endDate}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-surface-sunken text-ink border border-line">
                      {m.isWaitlistMode ? t.waitlistShort : t.openShort}
                    </span>
                  </div>
                  <h4 className="text-xl font-bold font-heading text-ink mb-1">
                    {m.title}
                  </h4>
                  <p className="text-xs text-ink-muted mb-3 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-moven-olive-strong dark:text-moven-olive" />
                    {m.location}
                  </p>
                  <p className="text-sm text-ink-secondary line-clamp-3">
                    {m.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-line">
                  <span className="font-heading font-bold text-lg text-ink">
                    {formatBrl(m.priceCents, locale)}
                  </span>
                  <Link
                    href={`/${locale}/enrollment?modality=MISSION&mission=${m.id}`}
                    className="min-h-[40px] inline-flex items-center gap-1.5 bg-moven-primary text-moven-light dark:bg-moven-olive dark:text-[#0B2422] font-heading font-semibold text-xs px-4 py-2 rounded-full hover:opacity-90 transition-opacity"
                  >
                    {m.isWaitlistMode ? t.waitlistShort : t.enrollShort}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
