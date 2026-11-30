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
      className={`bg-[#072119] text-[#cfc9b8] pt-8 border-t border-[#8fa66a]/20 text-center text-sm ${
        withMobileBottomNavOffset ? "pb-24 md:pb-8" : "pb-8"
      }`}
    >
      <div className="max-w-5xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <div className="font-semibold text-[#e9e1d0]">
            {dict.footer.brand}
          </div>
          <div className="text-xs text-[#cfc9b8]/80">{dict.footer.tagline}</div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
          <a
            href={publicEnv.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-[#8fa66a] transition-colors"
          >
            <InstagramIcon className="w-3.5 h-3.5" />
            {dict.footer.instagram}
          </a>
          <span>•</span>
          <Link
            href={`/${locale}/privacy`}
            className="hover:text-[#8fa66a] transition-colors"
          >
            {dict.footer.privacy}
          </Link>
          <span>•</span>
          <Link
            href={`/${locale}/terms`}
            className="hover:text-[#8fa66a] transition-colors"
          >
            {dict.footer.terms}
          </Link>
          <span>•</span>
          <Link
            href="/admin/login"
            className="hover:text-[#8fa66a] transition-colors opacity-70 hover:opacity-100"
          >
            {dict.footer.admin}
          </Link>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-5 mt-6 pt-4 border-t border-white/10 text-xs text-[#cfc9b8]/70 flex flex-wrap items-center justify-center gap-2">
        <span>
          {dict.footer.poweredBy}{" "}
          <a
            href={publicEnv.poweredByUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#8fa66a] font-semibold hover:underline"
          >
            Yesode
          </a>
        </span>
        <span>•</span>
        <span
          className="font-mono text-[11px] opacity-80"
          title={APP_VERSION_LABEL}
        >
          v{APP_VERSION}
        </span>
      </div>
    </footer>
  );
}
