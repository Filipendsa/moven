"use client";

import { BookOpen, Compass } from "lucide-react";

interface ModalityBadgesProps {
  modality: "SCHOOL" | "MISSION" | "BOTH";
  missionTitle?: string | null;
}

export default function ModalityBadges({
  modality,
  missionTitle,
}: ModalityBadgesProps) {
  const resolvedMission = missionTitle || "Missão Amazonas 2027";
  const showSchool = modality === "SCHOOL" || modality === "BOTH";
  const showMission = modality === "MISSION" || modality === "BOTH";

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {showSchool && (
        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-moven-primary/10 text-moven-primary dark:bg-moven-olive/20 dark:text-moven-olive border border-moven-primary/25 dark:border-moven-olive/30 whitespace-nowrap">
          <BookOpen className="w-3 h-3" />
          Escola
        </span>
      )}
      {showMission && (
        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-moven-secondary/12 text-moven-secondary dark:bg-moven-blue/15 dark:text-moven-blue border border-moven-secondary/25 dark:border-moven-blue/30 whitespace-nowrap">
          <Compass className="w-3 h-3" />
          {resolvedMission}
        </span>
      )}
    </div>
  );
}
