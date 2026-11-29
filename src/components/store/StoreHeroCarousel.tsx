"use client";

import { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Ticket,
  Copy,
  Check,
  ArrowRight,
} from "lucide-react";
import { useDictionary } from "@/i18n/DictionaryContext";
import { StoreHighlightDto } from "./types";

interface StoreHeroCarouselProps {
  highlights: StoreHighlightDto[];
  onSelectProduct: (productId: string) => void;
}

export default function StoreHeroCarousel({
  highlights,
  onSelectProduct,
}: StoreHeroCarouselProps) {
  const { dict } = useDictionary();
  const t = dict.store;

  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const total = highlights.length;
  const safeIdx = total > 0 ? activeIdx % total : 0;

  useEffect(() => {
    if (total <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % total);
    }, 3800);
    return () => clearInterval(timer);
  }, [total, isPaused]);

  if (total === 0) return null;

  const current = highlights[safeIdx];

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <section
      className="max-w-3xl mx-auto w-full"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5a7339] mb-2.5">
        <Sparkles className="w-3.5 h-3.5" />
        <span>{t.highlightsTitle}</span>
      </div>

      <div className="relative bg-white rounded-3xl border border-[#072119]/10 shadow-md overflow-hidden p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden bg-[#f4f1ea] border border-[#072119]/10 flex-shrink-0 flex items-center justify-center">
            {current.type === "COUPON" ? (
              <div className="flex flex-col items-center justify-center text-[#072119] p-3">
                <Ticket className="w-9 h-9 text-[#8fa66a] mb-1" />
                <span className="font-mono text-xs font-bold bg-[#8fa66a]/20 px-2 py-0.5 rounded">
                  {current.code}
                </span>
              </div>
            ) : (
              <img
                src={current.image}
                alt={current.title}
                className="w-full h-full object-cover"
              />
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#8fa66a]/20 text-[#072119]">
              {current.type === "COUPON"
                ? t.couponHighlightBadge
                : current.subtitle}
            </span>
            <h2 className="text-lg sm:text-2xl font-bold font-heading text-[#072119] truncate">
              {current.title}
            </h2>
            {current.type === "COUPON" && (
              <p className="text-xs sm:text-sm font-semibold text-[#5a7339]">
                {current.subtitle}
              </p>
            )}

            <div className="pt-1">
              {current.type === "PRODUCT" && current.productId ? (
                <button
                  type="button"
                  onClick={() => onSelectProduct(current.productId!)}
                  className="inline-flex items-center gap-1.5 bg-[#072119] hover:bg-[#12302a] text-[#e9e1d0] text-xs font-heading font-bold px-5 py-2.5 rounded-full transition-colors"
                >
                  {t.viewProductCta}
                  <ArrowRight className="w-3.5 h-3.5 text-[#8fa66a]" />
                </button>
              ) : current.code ? (
                <button
                  type="button"
                  onClick={() => handleCopyCoupon(current.code!)}
                  className="inline-flex items-center gap-1.5 bg-[#8fa66a] hover:bg-[#7d9458] text-[#072119] text-xs font-heading font-bold px-5 py-2.5 rounded-full transition-colors"
                >
                  {copiedCode === current.code ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      {t.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      {t.copyCouponCta}: {current.code}
                    </>
                  )}
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {total > 1 && (
          <>
            <button
              type="button"
              aria-label={t.prevPhoto}
              onClick={() => setActiveIdx((prev) => (prev - 1 + total) % total)}
              className="hidden sm:flex absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#f4f1ea] hover:bg-[#e8e3d8] text-[#072119] items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label={t.nextPhoto}
              onClick={() => setActiveIdx((prev) => (prev + 1) % total)}
              className="hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#f4f1ea] hover:bg-[#e8e3d8] text-[#072119] items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="flex justify-center gap-1.5 mt-4">
              {highlights.map((h, idx) => (
                <button
                  key={h.id}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setActiveIdx(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === safeIdx
                      ? "w-6 bg-[#8fa66a]"
                      : "w-1.5 bg-[#072119]/20"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
