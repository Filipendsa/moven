"use client";

import { useEffect, useState } from "react";
import { useDictionary } from "@/i18n/DictionaryContext";

export default function SchoolTopicsCard() {
  const { dict, locale } = useDictionary();
  const [dynamicTopics, setDynamicTopics] = useState<string[] | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/schedule")
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!active || !payload) return;
        if (Array.isArray(payload.classTopics) && payload.classTopics.length > 0) {
          setDynamicTopics(payload.classTopics);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const topics: string[] = (() => {
    const base = dict.school.topics || [];
    if (locale !== "pt" || !dynamicTopics || dynamicTopics.length === 0) {
      return base;
    }

    const seen = new Set(dynamicTopics.map((t) => t.toLowerCase()));
    const merged = [...dynamicTopics];
    for (const topic of base) {
      const key = topic.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(topic);
      }
    }
    return merged;
  })();

  return (
    <div className="bg-surface p-6 rounded-2xl border border-line">
      <h3 className="text-xl font-semibold mb-3 text-ink">
        {dict.school.studyTitle}
      </h3>
      <div className="flex flex-wrap gap-2">
        {topics.map((item, idx) => (
          <span
            key={idx}
            className="border border-moven-primary/25 dark:border-moven-olive/35 text-ink rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium bg-surface-sunken"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
