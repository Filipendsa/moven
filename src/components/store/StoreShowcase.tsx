"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Heart,
  Star,
  QrCode,
  Copy,
  Check,
  MessageCircle,
  Loader2,
  AlertCircle,
  ShoppingBag,
  Send,
  Plus,
  Minus,
} from "lucide-react";
import { useDictionary } from "@/i18n/DictionaryContext";
import { formatBrl } from "@/i18n/config";
import { publicEnv } from "@/shared/config/env";
import { ShirtSizeType } from "@/modules/enrollment/domain/value-objects/ShirtSize";
import ShirtSizeSelector from "@/components/enrollment/ShirtSizeSelector";

interface StoreReviewDto {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface StoreProductDto {
  id: string;
  slug: string;
  title: string;
  description: string;
  priceCents: number;
  priceFormatted: string;
  images: string[];
  hasSizes: boolean;
  likesCount: number;
  averageRating: number;
  reviewCount: number;
  reviews: StoreReviewDto[];
}

interface PixOrderResult {
  orderId: string;
  protocol: string;
  productTitle: string;
  shirtSize: string | null;
  quantity: number;
  amountFormatted: string;
  pixCode: string;
  offerMessage: string;
}

export default function StoreShowcase() {
  const { locale, dict } = useDictionary();
  const t = dict.store;

  const [products, setProducts] = useState<StoreProductDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSlideByProduct, setActiveSlideByProduct] = useState<
    Record<string, number>
  >({});
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

  // Order state per selected product
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [shirtSize, setShirtSize] = useState<ShirtSizeType | "">("M");
  const [quantity, setQuantity] = useState(1);
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [ordering, setOrdering] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [pixResult, setPixResult] = useState<PixOrderResult | null>(null);
  const [pixQrUrl, setPixQrUrl] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  // Review state
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/store");
      if (res.ok) {
        const data = await res.json();
        const list: StoreProductDto[] = data.products || [];
        setProducts(list);
        if (list.length > 0) {
          setSelectedProductId((prev) => prev || list[0].id);
        }
      }
    } catch (err) {
      console.error("Error loading store:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/store")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        const list: StoreProductDto[] = data.products || [];
        setProducts(list);
        if (list.length > 0) {
          setSelectedProductId((prev) => prev || list[0].id);
        }
        try {
          const raw = localStorage.getItem("moven_store_likes");
          if (raw) setLikedIds(JSON.parse(raw));
        } catch {
          // Ignore storage error
        }
      })
      .catch((err) => console.error("Error loading store:", err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!pixResult?.pixCode) return;
    QRCode.toDataURL(pixResult.pixCode, {
      width: 220,
      margin: 2,
      color: { dark: "#072119", light: "#ffffff" },
    })
      .then((url) => setPixQrUrl(url))
      .catch((err) => console.error("QR generation error:", err));
  }, [pixResult]);

  const activeProduct =
    products.find((p) => p.id === selectedProductId) || products[0] || null;

  const activeSlide = activeProduct
    ? activeSlideByProduct[activeProduct.id] || 0
    : 0;

  const handleSlide = (productId: string, total: number, delta: number) => {
    setActiveSlideByProduct((prev) => {
      const current = prev[productId] || 0;
      const next = (current + delta + total) % total;
      return { ...prev, [productId]: next };
    });
  };

  const handleLike = async (productId: string) => {
    if (likedIds[productId]) return;
    const nextLiked = { ...likedIds, [productId]: true };
    setLikedIds(nextLiked);
    try {
      localStorage.setItem("moven_store_likes", JSON.stringify(nextLiked));
    } catch {
      // Ignore storage error
    }

    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, likesCount: p.likesCount + 1 } : p
      )
    );

    try {
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "LIKE", productId }),
      });
      if (res.ok) {
        const data = await res.json();
        setProducts((prev) =>
          prev.map((p) =>
            p.id === productId ? { ...p, likesCount: data.likesCount } : p
          )
        );
      }
    } catch (err) {
      console.error("Error liking product:", err);
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value.replace(/\D/g, "");
    if (v.length > 11) v = v.slice(0, 11);
    if (v.length > 10) {
      v = `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
    } else if (v.length > 6) {
      v = `(${v.slice(0, 2)}) ${v.slice(2, 6)}-${v.slice(6)}`;
    } else if (v.length > 2) {
      v = `(${v.slice(0, 2)}) ${v.slice(2)}`;
    }
    setBuyerPhone(v);
  };

  const handleCheckoutPix = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProduct) return;
    setOrderError(null);
    setOrdering(true);

    try {
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CHECKOUT_PIX",
          productId: activeProduct.id,
          shirtSize: activeProduct.hasSizes ? shirtSize : undefined,
          quantity,
          buyerName,
          buyerEmail,
          buyerPhone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao gerar Pix.");
      }
      setPixResult(data);
    } catch (err: unknown) {
      setOrderError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setOrdering(false);
    }
  };

  const handlePublishReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProduct) return;
    setSubmittingReview(true);
    setReviewFeedback(null);

    try {
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REVIEW",
          productId: activeProduct.id,
          authorName: reviewAuthor,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao publicar avaliação.");
      }
      setReviewAuthor("");
      setReviewComment("");
      setReviewRating(5);
      setReviewFeedback(t.reviewPublished);
      await loadProducts();
    } catch (err: unknown) {
      setReviewFeedback(
        err instanceof Error ? err.message : "Erro ao publicar."
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  const receiptWhatsappUrl = pixResult
    ? `https://wa.me/${publicEnv.receiptWhatsapp}?text=${encodeURIComponent(
        `Olá ${publicEnv.receiptContactName}! Segue o comprovante do meu pedido na Lojinha MOVEN:\n` +
          `• Protocolo: #${pixResult.protocol}\n` +
          `• Produto: ${pixResult.productTitle}${
            pixResult.shirtSize ? ` (${pixResult.shirtSize})` : ""
          }\n` +
          `• Quantidade: ${pixResult.quantity}\n` +
          `• Valor: ${pixResult.amountFormatted}`
      )}`
    : "#";

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] py-8 sm:py-12 px-4 sm:px-5">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-2 text-sm text-[var(--terra)] font-semibold hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> {t.backHome}
          </Link>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8fa66a] mb-1">
                <ShoppingBag className="w-3.5 h-3.5" />
                {t.badge}
              </span>
              <h1 className="text-2xl sm:text-4xl font-bold font-heading">
                {t.title}
              </h1>
              <p className="text-sm text-[var(--mut)] mt-1 max-w-xl">
                {t.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Product Tabs when multiple products exist */}
        {products.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {products.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedProductId(p.id);
                  setPixResult(null);
                  setOrderError(null);
                }}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-heading font-semibold whitespace-nowrap transition-colors ${
                  activeProduct?.id === p.id
                    ? "bg-[#8fa66a] text-[#072119]"
                    : "bg-[var(--card)] border border-black/10 dark:border-white/10 hover:border-[#8fa66a]"
                }`}
              >
                {p.title} · {formatBrl(p.priceCents, locale)}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-sm text-[var(--mut)] flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#8fa66a]" />
            {t.loading}
          </div>
        ) : !activeProduct ? (
          <div className="bg-[var(--card)] p-10 rounded-3xl border border-[var(--terra)]/20 text-center text-sm text-[var(--mut)]">
            {t.empty}
          </div>
        ) : (
          <>
            {/* Product Main Card (Mobile-First Grid) */}
            <div className="bg-[var(--card)] rounded-3xl border border-[var(--terra)]/20 shadow-xl p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7">
              {/* Photo Carousel */}
              <div className="lg:col-span-6 space-y-3">
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#072119]/10 dark:bg-black/30 border border-black/10 dark:border-white/10">
                  <img
                    src={
                      activeProduct.images[activeSlide] ||
                      activeProduct.images[0]
                    }
                    alt={`${activeProduct.title} - ${activeSlide + 1}`}
                    className="w-full h-full object-cover"
                  />

                  {activeProduct.images.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label={t.prevPhoto}
                        onClick={() =>
                          handleSlide(
                            activeProduct.id,
                            activeProduct.images.length,
                            -1
                          )
                        }
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#072119]/80 text-[#e9e1d0] flex items-center justify-center hover:bg-[#072119] transition-colors shadow-lg"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        aria-label={t.nextPhoto}
                        onClick={() =>
                          handleSlide(
                            activeProduct.id,
                            activeProduct.images.length,
                            1
                          )
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#072119]/80 text-[#e9e1d0] flex items-center justify-center hover:bg-[#072119] transition-colors shadow-lg"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>

                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 bg-[#072119]/70 px-2.5 py-1 rounded-full">
                        {activeProduct.images.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              setActiveSlideByProduct((prev) => ({
                                ...prev,
                                [activeProduct.id]: idx,
                              }))
                            }
                            className={`w-2 h-2 rounded-full transition-all ${
                              idx === activeSlide
                                ? "bg-[#8fa66a] w-4"
                                : "bg-white/50"
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Thumbnails */}
                {activeProduct.images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {activeProduct.images.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setActiveSlideByProduct((prev) => ({
                            ...prev,
                            [activeProduct.id]: idx,
                          }))
                        }
                        className={`w-16 h-16 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                          idx === activeSlide
                            ? "border-[#8fa66a]"
                            : "border-transparent opacity-65 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`Thumb ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Details & Pix Checkout */}
              <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                      <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                      <span>{activeProduct.averageRating}</span>
                      <span className="text-[var(--mut)] font-normal">
                        ({activeProduct.reviewCount} {t.reviewsCountSuffix})
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLike(activeProduct.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                        likedIds[activeProduct.id]
                          ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30"
                          : "bg-black/5 dark:bg-white/5 text-[var(--ink)] border-black/10 dark:border-white/10 hover:border-rose-500/40"
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          likedIds[activeProduct.id]
                            ? "fill-rose-500 text-rose-500"
                            : ""
                        }`}
                      />
                      <span>
                        {likedIds[activeProduct.id]
                          ? t.likedLabel
                          : t.likeButton}
                      </span>
                      <span className="font-mono">
                        ({activeProduct.likesCount})
                      </span>
                    </button>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold font-heading">
                    {activeProduct.title}
                  </h2>

                  <div className="text-2xl sm:text-3xl font-heading font-bold text-[#8fa66a]">
                    {formatBrl(activeProduct.priceCents * quantity, locale)}
                  </div>

                  <p className="text-sm text-[var(--ink)]/85 leading-relaxed">
                    {activeProduct.description}
                  </p>
                </div>

                {pixResult ? (
                  /* Pix Generated View */
                  <div className="bg-black/5 dark:bg-white/5 rounded-2xl border border-[#8fa66a]/40 p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-heading font-bold text-base text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                        <QrCode className="w-5 h-5" />
                        {t.pixSuccessTitle}
                      </span>
                      <span className="font-mono text-xs bg-[#8fa66a]/20 px-2.5 py-0.5 rounded-full">
                        {t.protocolLabel}: #{pixResult.protocol}
                      </span>
                    </div>

                    {pixQrUrl && (
                      <div className="flex justify-center">
                        <div className="bg-white p-2.5 rounded-2xl border border-black/10">
                          <img
                            src={pixQrUrl}
                            alt="QR Code Pix"
                            className="w-44 h-44 object-contain"
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 bg-white/80 dark:bg-black/30 p-2.5 rounded-xl border border-black/10 dark:border-white/10">
                      <span className="font-mono text-[11px] truncate text-[var(--mut)]">
                        {pixResult.pixCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(pixResult.pixCode);
                          setCopiedCode(true);
                          setTimeout(() => setCopiedCode(false), 2500);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold bg-[#8fa66a] text-[#072119] px-3 py-1.5 rounded-lg flex-shrink-0"
                      >
                        {copiedCode ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> {t.copied}
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> {t.copyPixCode}
                          </>
                        )}
                      </button>
                    </div>

                    <a
                      href={receiptWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#072119] text-[#e9e1d0] font-heading font-bold py-3 px-4 rounded-xl hover:bg-[var(--terra)] transition-colors text-sm"
                    >
                      <MessageCircle className="w-4 h-4 text-[#8fa66a]" />
                      {t.sendReceiptWhatsapp}
                    </a>

                    <button
                      type="button"
                      onClick={() => setPixResult(null)}
                      className="w-full text-xs text-[var(--mut)] hover:text-[var(--ink)] underline"
                    >
                      {t.newOrderButton}
                    </button>
                  </div>
                ) : (
                  /* Checkout Form (Pix Only) */
                  <form onSubmit={handleCheckoutPix} className="space-y-4 pt-2 border-t border-black/10 dark:border-white/10">
                    {activeProduct.hasSizes && (
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider mb-2">
                          {t.sizeLabel}
                        </label>
                        <ShirtSizeSelector
                          value={shirtSize}
                          onChange={setShirtSize}
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs font-semibold uppercase tracking-wider">
                        {t.quantityLabel}
                      </span>
                      <div className="inline-flex items-center gap-3 bg-white/70 dark:bg-black/30 border border-black/15 dark:border-white/15 rounded-xl px-2 py-1">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          className="p-1.5 rounded-lg hover:bg-black/10"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-mono font-bold text-sm w-6 text-center">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => q + 1)}
                          className="p-1.5 rounded-lg hover:bg-black/10"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#8fa66a] flex items-center gap-1.5">
                        <QrCode className="w-3.5 h-3.5" />
                        {t.pixOnlyBadge}
                      </p>
                      <input
                        type="text"
                        required
                        placeholder={t.namePlaceholder}
                        value={buyerName}
                        onChange={(e) => setBuyerName(e.target.value)}
                        className="w-full bg-white/70 dark:bg-black/30 border border-black/15 dark:border-white/15 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#8fa66a]"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="email"
                          required
                          placeholder={t.emailPlaceholder}
                          value={buyerEmail}
                          onChange={(e) => setBuyerEmail(e.target.value)}
                          className="w-full bg-white/70 dark:bg-black/30 border border-black/15 dark:border-white/15 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#8fa66a]"
                        />
                        <input
                          type="text"
                          required
                          placeholder={t.phonePlaceholder}
                          value={buyerPhone}
                          onChange={handlePhoneChange}
                          className="w-full bg-white/70 dark:bg-black/30 border border-black/15 dark:border-white/15 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#8fa66a]"
                        />
                      </div>
                    </div>

                    {orderError && (
                      <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-400 text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        <span>{orderError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={ordering}
                      className="w-full bg-[#8fa66a] hover:bg-[#8fa66a]/90 text-[#072119] font-heading font-bold py-3.5 rounded-full transition-colors flex items-center justify-center gap-2 shadow-xl disabled:opacity-50"
                    >
                      {ordering ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          {t.generatingPix}
                        </>
                      ) : (
                        <>
                          <QrCode className="w-5 h-5" />
                          <span>{t.buyPixButton}</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Ratings & Comments Area */}
            <div className="bg-[var(--card)] rounded-3xl border border-[var(--terra)]/20 shadow-lg p-5 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 dark:border-white/10 pb-4">
                <h3 className="text-xl font-bold font-heading">
                  {t.reviewsTitle}
                </h3>
                <div className="inline-flex items-center gap-1.5 text-sm font-bold">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  <span>{activeProduct.averageRating}</span>
                  <span className="text-xs text-[var(--mut)] font-normal">
                    ({activeProduct.reviewCount} {t.reviewsCountSuffix})
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Review Form */}
                <form
                  onSubmit={handlePublishReview}
                  className="lg:col-span-5 space-y-3 bg-black/5 dark:bg-white/5 p-4 rounded-2xl border border-black/10 dark:border-white/10 h-fit"
                >
                  <h4 className="font-heading font-bold text-sm">
                    {t.leaveReviewTitle}
                  </h4>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--mut)]">
                      {t.ratingLabel}
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-0.5"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= reviewRating
                                ? "fill-amber-500 text-amber-500"
                                : "text-black/20 dark:text-white/20"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <input
                    type="text"
                    required
                    placeholder={t.reviewNamePlaceholder}
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    className="w-full bg-white/70 dark:bg-black/30 border border-black/15 dark:border-white/15 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#8fa66a]"
                  />

                  <textarea
                    required
                    rows={3}
                    placeholder={t.reviewCommentPlaceholder}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full bg-white/70 dark:bg-black/30 border border-black/15 dark:border-white/15 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#8fa66a]"
                  />

                  {reviewFeedback && (
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {reviewFeedback}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full bg-[#072119] hover:bg-[var(--terra)] text-[#e9e1d0] font-heading font-bold py-2.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 text-xs sm:text-sm disabled:opacity-50"
                  >
                    {submittingReview ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4 text-[#8fa66a]" />
                    )}
                    {submittingReview ? t.publishingReview : t.publishReview}
                  </button>
                </form>

                {/* Comments List */}
                <div className="lg:col-span-7 space-y-3">
                  {activeProduct.reviews.length === 0 ? (
                    <p className="text-sm text-[var(--mut)] py-6 text-center">
                      {t.noReviewsYet}
                    </p>
                  ) : (
                    activeProduct.reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm">
                            {rev.authorName}
                          </span>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-3.5 h-3.5 ${
                                  s <= rev.rating
                                    ? "fill-amber-500 text-amber-500"
                                    : "text-black/15 dark:text-white/15"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs sm:text-sm text-[var(--ink)]/90">
                          {rev.comment}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
