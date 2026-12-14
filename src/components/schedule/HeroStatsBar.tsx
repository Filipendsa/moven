"use client";

import { useEffect, useState } from "react";
import { useDictionary } from "@/i18n/DictionaryContext";
import {
  formatCompactDate,
  formatCompactDateRange,
} from "@/lib/dateFormat";

interface HeroSchedulePayload {
  openCohort?: {
    id: string;
    name: string;
    startDate: string;
  };
  summary?: {
    isAllCompleted: boolean;
    nextClass: {
      dateLabel: string;
      startDate?: string;
      endDate?: string | null;
      title: string;
      resolvedStatus: string;
    } | null;
  };
}

interface HeroMissionItem {
  id: string;
  slug: string;
  title: string;
  startDate: string;
  endDate: string;
  maxSlots: number;
  paidCount: number;
  isWaitlistMode: boolean;
  isFeatured: boolean;
}

export default function HeroStatsBar() {
  const { dict, locale } = useDictionary();
  const [scheduleData, setScheduleData] =
    useState<HeroSchedulePayload | null>(null);
  const [featuredMission, setFeaturedMission] =
    useState<HeroMissionItem | null>(null);

  useEffect(() => {
    let active = true;

    Promise.all([
      fetch("/api/schedule")
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
      fetch("/api/missions")
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
    ]).then(([schedulePayload, missionsPayload]) => {
      if (!active) return;
      if (schedulePayload) {
        setScheduleData(schedulePayload);
      }
      const list: HeroMissionItem[] = Array.isArray(missionsPayload?.missions)
        ? missionsPayload.missions
        : [];
      if (list.length > 0) {
        const picked =
          list.find((m) => m.isFeatured) ||
          list.find((m) => m.slug.includes("amazonas")) ||
          list[0];
        setFeaturedMission(picked);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const cohortName = scheduleData?.openCohort?.name || "Turma 1 · 2026/2027";
  const nextClass = scheduleData?.summary?.nextClass;
  const isAllDone = Boolean(scheduleData?.summary?.isAllCompleted);

  const firstCardValue = isAllDone
    ? scheduleData?.openCohort?.startDate
      ? formatCompactDate(scheduleData.openCohort.startDate, locale)
      : dict.hero.statsBar.comingSoon
    : nextClass?.startDate
      ? formatCompactDateRange(nextClass.startDate, nextClass.endDate, locale)
      : nextClass?.dateLabel || formatCompactDate("2027-02-07", locale);

  const firstCardLabel = `${
    isAllDone
      ? dict.hero.statsBar.nextCohortLabel
      : dict.hero.statsBar.nextClassLabel
  } · ${cohortName}`;

  const firstCardSub = !isAllDone && nextClass?.title ? nextClass.title : null;

  const schoolCard = dict.hero.stats[0];

  const missionDateFallback = dict.hero.stats[1];
  const missionDateValue = featuredMission?.startDate
    ? formatCompactDateRange(
        featuredMission.startDate,
        featuredMission.endDate,
        locale
      )
    : missionDateFallback?.value || formatCompactDateRange("2027-07-19", "2027-07-29", locale);
  const missionDateLabel = missionDateFallback?.label || "";

  const spotsFallback = dict.hero.stats[2];
  let spotsValue = spotsFallback?.value || "";
  let spotsLabel = spotsFallback?.label || "";

  if (featuredMission) {
    const remaining = Math.max(
      0,
      featuredMission.maxSlots - featuredMission.paidCount
    );
    if (remaining === 0 || featuredMission.isWaitlistMode) {
      spotsValue = dict.hero.statsBar.waitlistTitle;
      spotsLabel = dict.hero.statsBar.waitlistSubtitle;
    } else {
      const template =
        remaining === 1
          ? dict.hero.statsBar.spotsSingular
          : dict.hero.statsBar.spotsPlural;
      spotsValue = template.replace("{count}", String(remaining));
      spotsLabel = dict.hero.statsBar.spotsSubtitle.replace(
        "{total}",
        String(featuredMission.maxSlots)
      );
    }
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/15 rounded-2xl overflow-hidden border border-white/20 text-left">
      {/* Card 1: Dynamic Next Class & Open Cohort */}
      <div className="bg-[#0B2422]/85 backdrop-blur-xs p-4 sm:p-5 flex flex-col justify-between">
        <div>
          <b className="block text-lg sm:text-xl lg:text-2xl font-heading text-moven-olive leading-tight tracking-tight">
            {firstCardValue}
          </b>
          <span className="block text-xs sm:text-sm text-moven-light font-medium mt-0.5">
            {firstCardLabel}
          </span>
        </div>
        {firstCardSub && (
          <span className="text-[11px] text-moven-light/70 line-clamp-1 mt-1">
            {firstCardSub}
          </span>
        )}
      </div>

      {/* Card 2: School Format (8 classes per cohort) */}
      {schoolCard && (
        <div className="bg-[#0B2422]/80 backdrop-blur-xs p-4 sm:p-5">
          <b className="block text-lg sm:text-xl lg:text-2xl font-heading text-moven-olive leading-tight tracking-tight">
            {schoolCard.value}
          </b>
          <span className="block text-xs sm:text-sm text-moven-light/85 mt-0.5">
            {schoolCard.label}
          </span>
        </div>
      )}

      {/* Card 3: Featured Mission Dates (Compact format) */}
      <div className="bg-[#0B2422]/80 backdrop-blur-xs p-4 sm:p-5">
        <b className="block text-lg sm:text-xl lg:text-2xl font-heading text-moven-olive leading-tight tracking-tight">
          {missionDateValue}
        </b>
        <span className="block text-xs sm:text-sm text-moven-light/85 mt-0.5">
          {missionDateLabel}
        </span>
      </div>

      {/* Card 4: Real Mission Remaining Spots */}
      <div className="bg-[#0B2422]/80 backdrop-blur-xs p-4 sm:p-5">
        <b className="block text-lg sm:text-xl lg:text-2xl font-heading text-moven-olive leading-tight tracking-tight">
          {spotsValue}
        </b>
        <span className="block text-xs sm:text-sm text-moven-light/85 mt-0.5">
          {spotsLabel}
        </span>
      </div>
    </div>
  );
}
