"use client";

import { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Ticket,
  Copy,
  Check,
  ArrowRight,
} from "lucide-react";
import { useDictionary } from "@/i18n/DictionaryContext";
import ProgressiveImage from "@/components/ui/ProgressiveImage";
import { useToast } from "@/components/ui/ToastProvider";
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
  const { showToast } = useToast();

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
    showToast({ message: `${t.toastCouponCopied} (${code})`, variant: "success" });
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <section
      className="max-w-3xl mx-auto w-full pt-1"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div className="relative pb-3 px-0.5">
        {/* Angled stacked layer behind (matches reference bottom-peeking card) */}
        <div
          aria-hidden="true"
          className="absolute inset-x-2 bottom-0.5 top-3 rounded-[28px] bg-[#7b5a40] -rotate-[1.6deg] shadow-md"
        />

        {/* Main Editorial Banner Card */}
        <div className="relative min-h-[195px] sm:min-h-[230px] rounded-[28px] overflow-hidden bg-gradient-to-br from-[#a3bb7c] via-[#8fa66a] to-[#748c50] shadow-xl flex items-stretch">
          {/* Left Content Column */}
          <div className="relative z-10 w-[60%] sm:w-[56%] p-5 sm:p-8 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <span className="inline-block text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#072119]/75">
                {current.type === "COUPON"
                  ? t.couponHighlightBadge
                  : t.highlightsTitle}
              </span>

              <h2 className="text-2xl sm:text-4xl font-black font-heading text-[#072119] leading-[1.06] tracking-tight line-clamp-2">
                {current.title}
              </h2>

              <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#072119]/80 pt-0.5">
                {current.subtitle}
              </p>
            </div>

            <div className="pt-1">
              {current.type === "PRODUCT" && current.productId ? (
                <button
                  type="button"
                  onClick={() => onSelectProduct(current.productId!)}
                  className="inline-flex items-center gap-2 bg-[#072119] hover:bg-[#12302a] text-[#faf8f3] text-xs sm:text-sm font-heading font-bold px-5 py-2.5 sm:px-6 sm:py-3 rounded-full shadow-md transition-transform active:scale-95"
                >
                  <span>{t.viewProductCta}</span>
                  <ArrowRight className="w-4 h-4 text-[#8fa66a]" />
                </button>
              ) : current.code ? (
                <button
                  type="button"
                  onClick={() => handleCopyCoupon(current.code!)}
                  className="inline-flex items-center gap-2 bg-[#072119] hover:bg-[#12302a] text-[#faf8f3] text-xs sm:text-sm font-heading font-bold px-5 py-2.5 sm:px-6 sm:py-3 rounded-full shadow-md transition-transform active:scale-95"
                >
                  {copiedCode === current.code ? (
                    <>
                      <Check className="w-4 h-4 text-[#8fa66a]" />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[#8fa66a]" />
                      <span>{current.code}</span>
                    </>
                  )}
                </button>
              ) : null}
            </div>
          </div>

          {/* Right Full-Bleed Visual Column */}
          <div className="relative w-[40%] sm:w-[44%] flex-shrink-0 overflow-hidden">
            {current.type === "COUPON" ? (
              <div className="h-full w-full flex items-center justify-center p-3 sm:p-5">
                <div className="w-full max-w-[155px] aspect-square rounded-[24px] bg-[#072119] text-[#faf8f3] -rotate-6 shadow-2xl border border-[#e9e1d0]/20 flex flex-col items-center justify-center p-3 text-center">
                  <Ticket className="w-10 h-10 sm:w-12 sm:h-12 text-[#8fa66a] mb-2" />
                  <span className="font-mono text-xs sm:text-sm font-extrabold tracking-wider bg-[#8fa66a] text-[#072119] px-3 py-1 rounded-full">
                    {current.code}
                  </span>
                </div>
              </div>
            ) : (
              <>
                <ProgressiveImage
                  src={current.image}
                  alt={current.title}
                  priority={true}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                {/* Soft left-edge blend into olive banner */}
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-10 sm:w-14 bg-gradient-to-r from-[#8fa66a] via-[#8fa66a]/45 to-transparent"
                />
              </>
            )}
          </div>

          {/* Desktop Prev / Next Arrows */}
          {total > 1 && (
            <>
              <button
                type="button"
                aria-label={t.prevPhoto}
                onClick={() =>
                  setActiveIdx((prev) => (prev - 1 + total) % total)
                }
                className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-[#072119] items-center justify-center shadow-sm transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label={t.nextPhoto}
                onClick={() => setActiveIdx((prev) => (prev + 1) % total)}
                className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-[#072119] items-center justify-center shadow-sm transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Loading Progress Bar Indicator */}
      {total > 1 ? (
        <div className="flex justify-center items-center gap-1.5 mt-3">
          {highlights.map((h, idx) => {
            const isCurrent = idx === safeIdx;
            return (
              <button
                key={h.id}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setActiveIdx(idx)}
                className={`relative h-1.5 rounded-full overflow-hidden bg-[#072119]/20 transition-all ${
                  isCurrent ? "w-11 sm:w-14" : "w-3 hover:bg-[#072119]/35"
                }`}
              >
                {isCurrent && (
                  <span
                    key={`progress-${safeIdx}`}
                    style={{
                      animation: "storeProgressFill 3.8s linear forwards",
                      animationPlayState: isPaused ? "paused" : "running",
                    }}
                    className="block h-full bg-[#072119] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex justify-center mt-3">
          <span className="block w-12 h-1.5 rounded-full bg-[#072119]/20 overflow-hidden">
            <span className="block w-full h-full bg-[#072119] rounded-full" />
          </span>
        </div>
      )}

      <style jsx>{`
        @keyframes storeProgressFill {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }
      `}</style>
    </section>
  );
}
