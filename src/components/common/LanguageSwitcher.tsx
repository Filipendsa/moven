"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Globe, Check, ChevronDown } from "lucide-react";
import { locales, Locale, LOCALE_COOKIE_NAME } from "@/i18n/config";
import { useDictionary } from "@/i18n/DictionaryContext";

const LOCALE_LABELS: Record<Locale, { short: string; name: string }> = {
  pt: { short: "PT", name: "Português" },
  es: { short: "ES", name: "Español" },
  en: { short: "EN", name: "English" },
};

export default function LanguageSwitcher({
  dropUp = false,
}: {
  dropUp?: boolean;
}) {
  const { locale } = useDictionary();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSwitch = (targetLocale: Locale) => {
    setOpen(false);
    if (targetLocale === locale) return;

    document.cookie = `${LOCALE_COOKIE_NAME}=${targetLocale}; path=/; max-age=31536000; SameSite=Lax`;

    const segments = pathname.split("/");
    if (segments.length > 1 && (locales as readonly string[]).includes(segments[1])) {
      segments[1] = targetLocale;
    } else {
      segments.splice(1, 0, targetLocale);
    }

    const nextPath = segments.join("/") || `/${targetLocale}`;
    const query = searchParams.toString();
    router.push(query ? `${nextPath}?${query}` : nextPath);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Selecionar idioma"
        className="inline-flex items-center gap-1.5 min-h-[40px] rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-heading font-semibold text-moven-light hover:border-moven-olive hover:bg-white/15 transition-colors cursor-pointer"
      >
        <Globe className="w-4 h-4 text-moven-olive" strokeWidth={1.75} />
        <span>{LOCALE_LABELS[locale].short}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-moven-olive/90 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute right-0 ${
            dropUp ? "bottom-full mb-2" : "top-full mt-2"
          } w-36 rounded-2xl bg-moven-primary dark:bg-[#0B2422] border border-white/20 shadow-2xl p-1.5 z-50`}
        >
          {locales.map((loc) => {
            const active = loc === locale;
            return (
              <button
                key={loc}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => handleSwitch(loc)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-heading transition-colors cursor-pointer ${
                  active
                    ? "bg-moven-olive/20 text-moven-olive font-bold"
                    : "text-moven-light/90 hover:bg-white/10"
                }`}
              >
                <span>{LOCALE_LABELS[loc].name}</span>
                {active && <Check className="w-3.5 h-3.5 text-moven-olive" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
