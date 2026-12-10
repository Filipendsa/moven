"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";
import { useDictionary } from "@/i18n/DictionaryContext";

export default function CookieConsentBanner() {
  const [show, setShow] = useState(false);
  const { locale, dict } = useDictionary();

  useEffect(() => {
    const consent = localStorage.getItem("moven_cookie_consent");
    if (!consent) {
      setShow(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("moven_cookie_consent", "accepted");
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-50 bg-moven-primary dark:bg-surface-raised text-moven-light border border-moven-olive/35 p-4 rounded-2xl shadow-2xl backdrop-blur-md flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cookie className="w-5 h-5 text-moven-olive flex-shrink-0" />
          <p className="font-heading font-semibold text-sm">{dict.cookies.title}</p>
        </div>
        <button
          type="button"
          onClick={() => setShow(false)}
          className="text-moven-light/70 hover:text-moven-light p-1.5 rounded-full transition-colors cursor-pointer"
          aria-label={dict.cookies.close}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <p className="text-xs text-moven-light/85 leading-relaxed">
        {dict.cookies.description}{" "}
        <Link
          href={`/${locale}/privacy`}
          className="text-moven-olive underline hover:text-moven-light"
        >
          {dict.cookies.privacyLink}
        </Link>
        .
      </p>
      <div className="flex justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={handleAccept}
          className="min-h-[40px] bg-moven-olive text-[#0B2422] font-semibold text-xs px-4 py-2 rounded-full hover:bg-moven-light transition-colors cursor-pointer"
        >
          {dict.cookies.accept}
        </button>
      </div>
    </div>
  );
}
