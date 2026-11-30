"use client";

import { useState } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Heart,
  Star,
  Plus,
  Minus,
  ShoppingBag,
  QrCode,
  Send,
  Check,
  Sparkles,
} from "lucide-react";
import { useDictionary } from "@/i18n/DictionaryContext";
import { formatBrl } from "@/i18n/config";
import { ShirtSizeType } from "@/modules/enrollment/domain/value-objects/ShirtSize";
import ShirtSizeSelector from "@/components/enrollment/ShirtSizeSelector";
import { useToast } from "@/components/ui/ToastProvider";
import { StoreProductDto, StoreReviewDto } from "./types";

interface StoreProductDetailModalProps {
  product: StoreProductDto;
  isLiked: boolean;
  onLike: (productId: string) => void;
  onAddToCart: (params: {
    product: StoreProductDto;
    shirtSize?: ShirtSizeType;
    quantity: number;
    openCartImmediately: boolean;
  }) => void;
  onOptimisticReviewAdded: (productId: string, review: StoreReviewDto) => void;
  onReviewAdded: () => Promise<void>;
  onClose: () => void;
}

export default function StoreProductDetailModal({
  product,
  isLiked,
  onLike,
  onAddToCart,
  onOptimisticReviewAdded,
  onReviewAdded,
  onClose,
}: StoreProductDetailModalProps) {
  const { locale, dict } = useDictionary();
  const t = dict.store;
  const { showToast } = useToast();

  const [slideIdx, setSlideIdx] = useState(0);
  const [shirtSize, setShirtSize] = useState<ShirtSizeType | "">("M");
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  // Review state
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewThanks, setReviewThanks] = useState(false);

  const totalImages = product.images.length;
  const safeSlide = totalImages > 0 ? slideIdx % totalImages : 0;

  const handleAdd = (openCartImmediately: boolean) => {
    if (product.hasSizes && !shirtSize) return;
    onAddToCart({
      product,
      shirtSize: product.hasSizes ? (shirtSize as ShirtSizeType) : undefined,
      quantity,
      openCartImmediately,
    });
    if (!openCartImmediately) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1800);
    }
  };

  const handlePublishReview = (e: React.FormEvent) => {
    e.preventDefault();
    const authorName = reviewAuthor.trim();
    const comment = reviewComment.trim();

    if (authorName.length < 2) {
      setReviewError(t.reviewAuthorRequired);
      return;
    }
    if (comment.length < 3) {
      setReviewError(t.reviewCommentRequired);
      return;
    }

    setReviewError(null);
    const eventId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const optimisticReview: StoreReviewDto = {
      id: `local-${eventId}`,
      authorName,
      rating: reviewRating,
      comment,
      createdAt: new Date().toISOString(),
    };

    // Persist in local outbox queue for offline/network resilience
    try {
      const raw = localStorage.getItem("moven_pending_review_events");
      const queue = raw ? (JSON.parse(raw) as Array<Record<string, unknown>>) : [];
      queue.push({
        eventId,
        productId: product.id,
        authorName,
        rating: reviewRating,
        comment,
      });
      localStorage.setItem("moven_pending_review_events", JSON.stringify(queue));
    } catch {
      // Ignore storage errors
    }

    // Immediate optimistic UI + cheerful thank-you feedback (0ms wait)
    onOptimisticReviewAdded(product.id, optimisticReview);
    setReviewAuthor("");
    setReviewComment("");
    setReviewRating(5);
    setReviewThanks(true);
    showToast({ message: t.reviewPublished, variant: "success" });

    // Background async dispatch (never blocks user)
    void (async () => {
      try {
        const res = await fetch("/api/store", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          keepalive: true,
          body: JSON.stringify({
            action: "REVIEW",
            eventId,
            productId: product.id,
            authorName,
            rating: optimisticReview.rating,
            comment,
          }),
        });
        if (res.ok) {
          try {
            const raw = localStorage.getItem("moven_pending_review_events");
            if (raw) {
              const queue = (
                JSON.parse(raw) as Array<{ eventId: string }>
              ).filter((item) => item.eventId !== eventId);
              localStorage.setItem(
                "moven_pending_review_events",
                JSON.stringify(queue)
              );
            }
          } catch {
            // Ignore storage errors
          }
          await onReviewAdded();
        }
      } catch (err) {
        console.warn("Background review dispatch queued:", err);
      }
    })();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white text-[#072119] rounded-[28px] max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-[#e9e1d0] p-5 sm:p-8 space-y-7 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Close Bar */}
        <div className="flex items-center justify-between border-b border-[#e9e1d0] pb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#7b5a40]">
            {t.badge}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-2 rounded-full bg-[#f4efe3] hover:bg-[#e9e1d0] text-[#072119] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Product Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Carousel */}
          <div className="lg:col-span-6 space-y-3">
            <div className="relative aspect-square rounded-[22px] overflow-hidden bg-[#f4efe3] border border-[#e9e1d0]">
              <img
                src={product.images[safeSlide] || product.images[0]}
                alt={`${product.title} - ${safeSlide + 1}`}
                className="w-full h-full object-cover"
              />
              {totalImages > 1 && (
                <>
                  <button
                    type="button"
                    aria-label={t.prevPhoto}
                    onClick={() =>
                      setSlideIdx((s) => (s - 1 + totalImages) % totalImages)
                    }
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 text-[#072119] flex items-center justify-center shadow"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={t.nextPhoto}
                    onClick={() => setSlideIdx((s) => (s + 1) % totalImages)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 text-[#072119] flex items-center justify-center shadow"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {totalImages > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {product.images.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    className={`w-14 h-14 rounded-xl overflow-hidden border-2 flex-shrink-0 ${
                      idx === safeSlide
                        ? "border-[#8fa66a]"
                        : "border-transparent opacity-65"
                    }`}
                  >
                    <img
                      src={url}
                      alt={`Thumb ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Add to Cart */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  <span>{product.averageRating}</span>
                  <span className="text-[#56635c] font-normal">
                    ({product.reviewCount} {t.reviewsCountSuffix})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onLike(product.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                    isLiked
                      ? "bg-rose-50 text-rose-600 border-rose-200"
                      : "bg-[#f4f1ea] text-[#072119] border-[#072119]/10 hover:border-rose-300"
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      isLiked ? "fill-rose-500 text-rose-500" : ""
                    }`}
                  />
                  <span>{isLiked ? t.likedLabel : t.likeButton}</span>
                  <span className="font-mono">({product.likesCount})</span>
                </button>
              </div>

              <h2 className="text-2xl font-bold font-heading text-[#072119]">
                {product.title}
              </h2>

              <div className="text-2xl font-heading font-bold text-[#5a7339]">
                {formatBrl(product.priceCents * quantity, locale)}
              </div>

              <p className="text-sm text-[#3d4a43] leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="space-y-4 pt-3 border-t border-[#072119]/10">
              {product.hasSizes && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-[#072119]">
                    {t.sizeLabel}
                  </label>
                  <ShirtSizeSelector value={shirtSize} onChange={setShirtSize} />
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {t.quantityLabel}
                </span>
                <div className="inline-flex items-center gap-3 bg-[#f4f1ea] rounded-xl px-2 py-1 border border-[#072119]/10">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-1.5 rounded-lg hover:bg-black/5"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-mono font-bold text-sm w-6 text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-1.5 rounded-lg hover:bg-black/5"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleAdd(false)}
                  className="inline-flex items-center justify-center gap-2 bg-[#f4f1ea] hover:bg-[#e8e3d8] text-[#072119] font-heading font-bold py-3 px-4 rounded-full text-xs sm:text-sm transition-colors border border-[#072119]/15"
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      {t.addedToCart}
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4 text-[#5a7339]" />
                      {t.addToCart}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleAdd(true)}
                  className="inline-flex items-center justify-center gap-2 bg-[#8fa66a] hover:bg-[#7d9458] text-[#072119] font-heading font-bold py-3 px-4 rounded-full text-xs sm:text-sm transition-colors shadow-md"
                >
                  <QrCode className="w-4 h-4" />
                  {t.buyNow}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="pt-5 border-t border-[#072119]/10 space-y-4">
          <h3 className="font-heading font-bold text-lg">{t.reviewsTitle}</h3>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <form
              onSubmit={handlePublishReview}
              className="md:col-span-5 bg-[#faf8f3] p-4 rounded-2xl border border-[#072119]/10 space-y-3 h-fit"
            >
              <h4 className="font-heading font-bold text-xs uppercase tracking-wider">
                {t.leaveReviewTitle}
              </h4>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= reviewRating
                          ? "fill-amber-500 text-amber-500"
                          : "text-black/15"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                placeholder={t.reviewNamePlaceholder}
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
                className="w-full bg-white border border-[#072119]/15 rounded-xl px-3 py-2 text-sm"
              />
              <textarea
                required
                rows={2}
                placeholder={t.reviewCommentPlaceholder}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="w-full bg-white border border-[#072119]/15 rounded-xl px-3 py-2 text-sm"
              />
              {reviewError && (
                <p className="text-xs font-semibold text-red-600">
                  {reviewError}
                </p>
              )}
              {reviewThanks && (
                <div className="p-3 rounded-xl bg-[#8fa66a]/20 border border-[#8fa66a]/45 text-[#072119] space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <Sparkles className="w-4 h-4 text-[#5a7339]" />
                    <span>{t.reviewThanksTitle}</span>
                  </div>
                  <p className="text-[11px] text-[#3d4a43]">
                    {t.reviewThanksBody}
                  </p>
                </div>
              )}
              <button
                type="submit"
                className="w-full bg-[#072119] hover:bg-[#12302a] text-[#e9e1d0] font-heading font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
              >
                <Send className="w-3.5 h-3.5 text-[#8fa66a]" />
                {t.publishReview}
              </button>
            </form>

            <div className="md:col-span-7 space-y-2.5">
              {product.reviews.length === 0 ? (
                <p className="text-xs text-[#56635c] py-6 text-center">
                  {t.noReviewsYet}
                </p>
              ) : (
                product.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-2xl bg-[#faf8f3] border border-[#072119]/10 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs sm:text-sm">
                        {rev.authorName}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${
                              s <= rev.rating
                                ? "fill-amber-500 text-amber-500"
                                : "text-black/15"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-[#3d4a43]">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
