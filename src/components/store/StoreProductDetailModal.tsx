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

    onOptimisticReviewAdded(product.id, optimisticReview);
    setReviewAuthor("");
    setReviewComment("");
    setReviewRating(5);
    setReviewThanks(true);
    showToast({ message: t.reviewPublished, variant: "success" });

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
        className="bg-surface text-ink rounded-[28px] max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-line p-5 sm:p-8 space-y-7 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Close Bar */}
        <div className="flex items-center justify-between border-b border-line pb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-moven-secondary dark:text-moven-blue">
            {t.badge}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-10 h-10 rounded-full bg-surface-sunken hover:bg-line text-ink flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Product Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Carousel */}
          <div className="lg:col-span-6 space-y-3">
            <div className="relative aspect-square rounded-[22px] overflow-hidden bg-surface-sunken border border-line">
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
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface/90 text-ink flex items-center justify-center shadow cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={t.nextPhoto}
                    onClick={() => setSlideIdx((s) => (s + 1) % totalImages)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface/90 text-ink flex items-center justify-center shadow cursor-pointer"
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
                    className={`w-14 h-14 rounded-xl overflow-hidden border-2 flex-shrink-0 cursor-pointer ${
                      idx === safeSlide
                        ? "border-moven-primary dark:border-moven-olive"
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
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-status-warning">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  <span>{product.averageRating}</span>
                  <span className="text-ink-muted font-normal">
                    ({product.reviewCount} {t.reviewsCountSuffix})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onLike(product.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    isLiked
                      ? "bg-status-danger/12 text-status-danger border-status-danger/35"
                      : "bg-surface-sunken text-ink border-line hover:border-status-danger/50"
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      isLiked ? "fill-status-danger text-status-danger" : ""
                    }`}
                  />
                  <span>{isLiked ? t.likedLabel : t.likeButton}</span>
                  <span className="font-mono">({product.likesCount})</span>
                </button>
              </div>

              <h2 className="text-2xl font-bold font-heading text-ink">
                {product.title}
              </h2>

              <div className="text-2xl font-heading font-bold text-moven-olive-strong dark:text-moven-olive">
                {formatBrl(product.priceCents * quantity, locale)}
              </div>

              <p className="text-sm text-ink-secondary leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="space-y-4 pt-3 border-t border-line">
              {product.hasSizes && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-ink">
                    {t.sizeLabel}
                  </label>
                  <ShirtSizeSelector value={shirtSize} onChange={setShirtSize} />
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  {t.quantityLabel}
                </span>
                <div className="inline-flex items-center gap-3 bg-surface-sunken rounded-xl px-2 py-1 border border-line">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 rounded-lg hover:bg-line cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-mono font-bold text-sm w-6 text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-2 rounded-lg hover:bg-line cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleAdd(false)}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 bg-surface-sunken hover:bg-line text-ink font-heading font-bold py-3 px-4 rounded-full text-xs sm:text-sm transition-colors border border-line cursor-pointer"
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4 text-status-success" />
                      {t.addedToCart}
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4 text-moven-olive-strong dark:text-moven-olive" />
                      {t.addToCart}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleAdd(true)}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 bg-moven-primary hover:bg-moven-primary-hover text-moven-light dark:bg-moven-olive dark:hover:bg-[#9fb86b] dark:text-[#0B2422] font-heading font-bold py-3 px-4 rounded-full text-xs sm:text-sm transition-colors shadow-md cursor-pointer"
                >
                  <QrCode className="w-4 h-4" />
                  {t.buyNow}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="pt-5 border-t border-line space-y-4">
          <h3 className="font-heading font-bold text-lg text-ink">
            {t.reviewsTitle}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <form
              onSubmit={handlePublishReview}
              className="md:col-span-5 bg-surface-sunken p-4 rounded-2xl border border-line space-y-3 h-fit"
            >
              <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-ink-secondary">
                {t.leaveReviewTitle}
              </h4>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= reviewRating
                          ? "fill-amber-500 text-amber-500"
                          : "text-ink-muted/30"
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
                className="w-full min-h-[42px] bg-surface border border-line-strong rounded-xl px-3 py-2 text-sm text-ink"
              />
              <textarea
                required
                rows={2}
                placeholder={t.reviewCommentPlaceholder}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="w-full bg-surface border border-line-strong rounded-xl px-3 py-2 text-sm text-ink"
              />
              {reviewError && (
                <p className="text-xs font-semibold text-status-danger">
                  {reviewError}
                </p>
              )}
              {reviewThanks && (
                <div className="p-3 rounded-xl bg-status-success/12 border border-status-success/35 text-ink space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-status-success">
                    <Sparkles className="w-4 h-4" />
                    <span>{t.reviewThanksTitle}</span>
                  </div>
                  <p className="text-[11px] text-ink-secondary">
                    {t.reviewThanksBody}
                  </p>
                </div>
              )}
              <button
                type="submit"
                className="w-full min-h-[44px] bg-moven-primary hover:bg-moven-primary-hover text-moven-light dark:bg-moven-olive dark:text-[#0B2422] font-heading font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {t.publishReview}
              </button>
            </form>

            <div className="md:col-span-7 space-y-2.5">
              {product.reviews.length === 0 ? (
                <p className="text-xs text-ink-muted py-6 text-center">
                  {t.noReviewsYet}
                </p>
              ) : (
                product.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-2xl bg-surface-sunken border border-line space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs sm:text-sm text-ink">
                        {rev.authorName}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${
                              s <= rev.rating
                                ? "fill-amber-500 text-amber-500"
                                : "text-ink-muted/30"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-ink-secondary">{rev.comment}</p>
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
