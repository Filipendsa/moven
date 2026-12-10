"use client";

import Link from "next/link";
import InstagramIcon from "./InstagramIcon";
import { useDictionary } from "@/i18n/DictionaryContext";
import { publicEnv } from "@/shared/config/env";
import { APP_VERSION, APP_VERSION_LABEL } from "@/shared/config/version";

interface FooterProps {
  withMobileBottomNavOffset?: boolean;
}

export default function Footer({
  withMobileBottomNavOffset = false,
}: FooterProps) {
  const { locale, dict } = useDictionary();

  return (
    <footer
      className={`bg-moven-primary dark:bg-[#071917] text-moven-light/80 pt-8 border-t border-white/15 text-center text-sm ${
        withMobileBottomNavOffset ? "pb-24 md:pb-8" : "pb-8"
      }`}
    >
      <div className="max-w-5xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <div className="font-heading font-semibold text-moven-light">
            {dict.footer.brand}
          </div>
          <div className="text-xs text-moven-light/75">{dict.footer.tagline}</div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
          <a
            href={publicEnv.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-moven-olive transition-colors"
          >
            <InstagramIcon className="w-3.5 h-3.5" />
            {dict.footer.instagram}
          </a>
          <span aria-hidden="true">•</span>
          <Link
            href={`/${locale}/privacy`}
            className="hover:text-moven-olive transition-colors"
          >
            {dict.footer.privacy}
          </Link>
          <span aria-hidden="true">•</span>
          <Link
            href={`/${locale}/terms`}
            className="hover:text-moven-olive transition-colors"
          >
            {dict.footer.terms}
          </Link>
          <span aria-hidden="true">•</span>
          <Link
            href="/admin/login"
            className="hover:text-moven-olive transition-colors opacity-80 hover:opacity-100"
          >
            {dict.footer.admin}
          </Link>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-5 mt-6 pt-4 border-t border-white/15 text-xs text-moven-light/70 flex flex-wrap items-center justify-center gap-2">
        <span>
          {dict.footer.poweredBy}{" "}
          <a
            href={publicEnv.poweredByUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-moven-olive font-semibold hover:underline"
          >
            Yesode
          </a>
        </span>
        <span aria-hidden="true">•</span>
        <span
          className="font-mono text-[11px] opacity-85"
          title={APP_VERSION_LABEL}
        >
          v{APP_VERSION}
        </span>
      </div>
    </footer>
  );
}
