"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  Heart,
  Star,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  User,
} from "lucide-react";
import { useDictionary } from "@/i18n/DictionaryContext";
import { formatBrl } from "@/i18n/config";
import { ShirtSizeType } from "@/modules/enrollment/domain/value-objects/ShirtSize";
import { Skeleton } from "@/components/ui/Skeleton";
import ProgressiveImage from "@/components/ui/ProgressiveImage";
import { useToast } from "@/components/ui/ToastProvider";
import {
  CartItem,
  StoreHighlightDto,
  StoreProductDto,
  StoreReviewDto,
} from "./types";
import StoreHeroCarousel from "./StoreHeroCarousel";
import StoreBottomNav, { StoreTab } from "./StoreBottomNav";

const StoreProductDetailModal = dynamic(
  () => import("./StoreProductDetailModal"),
  { ssr: false }
);

const StoreCartDrawer = dynamic(() => import("./StoreCartDrawer"), {
  ssr: false,
});

type CategoryFilter = "ALL" | "SHIRTS" | "OTHERS";
type SortOption = "FEATURED" | "PRICE_ASC" | "PRICE_DESC" | "MOST_LIKED";

export default function StoreShowcase() {
  const { locale, dict } = useDictionary();
  const t = dict.store;
  const { showToast } = useToast();

  const [products, setProducts] = useState<StoreProductDto[]>([]);
  const [highlights, setHighlights] = useState<StoreHighlightDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [serverLikedIds, setServerLikedIds] = useState<Record<string, boolean>>(
    {}
  );

  // Navigation, Filter & Sort state
  const [activeTab, setActiveTab] = useState<StoreTab>("SHOP");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("FEATURED");
  const [showSortMenu, setShowSortMenu] = useState(false);

  // Detail Modal & Cart Drawer state
  const [detailProductId, setDetailProductId] = useState<string | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const reloadStore = useCallback(async () => {
    try {
      const res = await fetch("/api/store");
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
        setHighlights(data.highlights || []);
      }
    } catch (err) {
      console.error("Error loading store:", err);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/store")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setProducts(data.products || []);
        setHighlights(data.highlights || []);
        try {
          const rawLikes = localStorage.getItem("moven_store_likes");
          if (rawLikes) {
            const parsed = JSON.parse(rawLikes);
            setLikedIds(parsed);
            setServerLikedIds(parsed);
          }
          const rawCart = localStorage.getItem("moven_store_cart");
          if (rawCart) setCartItems(JSON.parse(rawCart));

          const rawPending = localStorage.getItem("moven_pending_review_events");
          if (rawPending) {
            const pending = JSON.parse(rawPending) as Array<{
              eventId: string;
              productId: string;
              authorName: string;
              rating: number;
              comment: string;
            }>;
            pending.forEach((ev) => {
              void fetch("/api/store", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "REVIEW", ...ev }),
              }).then((r) => {
                if (r.ok) {
                  try {
                    const cur = JSON.parse(
                      localStorage.getItem("moven_pending_review_events") || "[]"
                    ) as Array<{ eventId: string }>;
                    localStorage.setItem(
                      "moven_pending_review_events",
                      JSON.stringify(cur.filter((x) => x.eventId !== ev.eventId))
                    );
                  } catch {
                    // Ignore storage error
                  }
                }
              });
            });
          }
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

  const persistCart = (next: CartItem[]) => {
    setCartItems(next);
    try {
      localStorage.setItem("moven_store_cart", JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  const handleToggleFavorite = async (productId: string) => {
    const currentlyLiked = Boolean(likedIds[productId]);
    const nextLiked = { ...likedIds, [productId]: !currentlyLiked };
    if (!nextLiked[productId]) {
      delete nextLiked[productId];
    }
    setLikedIds(nextLiked);
    try {
      localStorage.setItem("moven_store_likes", JSON.stringify(nextLiked));
    } catch {
      // Ignore storage error
    }

    showToast({
      message: currentlyLiked ? t.toastUnfavorited : t.toastFavorited,
      variant: currentlyLiked ? "info" : "favorite",
    });

    if (currentlyLiked || serverLikedIds[productId]) {
      return;
    }

    setServerLikedIds((prev) => ({ ...prev, [productId]: true }));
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

  const handleAddToCart = ({
    product,
    shirtSize,
    quantity,
    openCartImmediately,
  }: {
    product: StoreProductDto;
    shirtSize?: ShirtSizeType;
    quantity: number;
    openCartImmediately: boolean;
  }) => {
    const key = `${product.id}_${shirtSize || "STD"}`;
    const existing = cartItems.find((i) => i.key === key);
    const next = existing
      ? cartItems.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + quantity } : i
        )
      : [
          ...cartItems,
          {
            key,
            productId: product.id,
            title: product.title,
            image: product.images[0] || "/images/moven-logo.jpg",
            priceCents: product.priceCents,
            shirtSize,
            quantity,
          },
        ];

    persistCart(next);
    if (openCartImmediately) {
      setDetailProductId(null);
      setCartOpen(true);
    } else {
      showToast({
        message: t.toastAddedToCart,
        variant: "success",
        actionLabel: t.toastViewCart,
        onAction: () => setCartOpen(true),
      });
    }
  };

  const handleQuickCartClick = (
    e: React.MouseEvent,
    product: StoreProductDto
  ) => {
    e.stopPropagation();
    if (product.hasSizes) {
      setDetailProductId(product.id);
      return;
    }
    handleAddToCart({
      product,
      quantity: 1,
      openCartImmediately: false,
    });
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    const next = cartItems
      .map((i) =>
        i.key === key ? { ...i, quantity: i.quantity + delta } : i
      )
      .filter((i) => i.quantity > 0);
    persistCart(next);
  };

  const handleRemoveItem = (key: string) => {
    persistCart(cartItems.filter((i) => i.key !== key));
  };

  const handleOptimisticReviewAdded = (
    productId: string,
    review: StoreReviewDto
  ) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const nextReviews = [review, ...p.reviews];
        const nextCount = nextReviews.length;
        const nextAvg = Number(
          (
            nextReviews.reduce((sum, r) => sum + r.rating, 0) / nextCount
          ).toFixed(1)
        );
        return {
          ...p,
          reviews: nextReviews,
          reviewCount: nextCount,
          averageRating: nextAvg,
        };
      })
    );
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      if (activeTab === "WISHLIST" && !likedIds[p.id]) return false;
      if (categoryFilter === "SHIRTS" && !p.hasSizes) return false;
      if (categoryFilter === "OTHERS" && p.hasSizes) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "PRICE_ASC") {
      list = [...list].sort((a, b) => a.priceCents - b.priceCents);
    } else if (sortBy === "PRICE_DESC") {
      list = [...list].sort((a, b) => b.priceCents - a.priceCents);
    } else if (sortBy === "MOST_LIKED") {
      list = [...list].sort((a, b) => b.likesCount - a.likesCount);
    }
    return list;
  }, [products, searchQuery, categoryFilter, sortBy, activeTab, likedIds]);

  const detailProduct =
    products.find((p) => p.id === detailProductId) || null;
  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const wishlistCount = Object.values(likedIds).filter(Boolean).length;

  return (
    <div className="bg-[#faf8f3] text-[#072119] pt-5 pb-12 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-5 sm:space-y-6">
        {/* App-Style Top Bar */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <Link
              href={`/${locale}`}
              aria-label={t.backHome}
              className="w-10 h-10 flex-shrink-0 rounded-full bg-white border border-[#e9e1d0] flex items-center justify-center text-[#072119] hover:border-[#8fa66a] transition-colors shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-2xl font-extrabold font-heading tracking-tight text-[#072119] leading-none truncate">
                MOVEN STORE
              </h1>
              <p className="text-[11px] sm:text-xs text-[#5b6a5f] mt-0.5 truncate">
                {t.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() =>
                setActiveTab((prev) => (prev === "WISHLIST" ? "SHOP" : "WISHLIST"))
              }
              aria-label={t.navWishlist}
              className={`hidden sm:inline-flex relative w-10 h-10 rounded-full border items-center justify-center transition-colors ${
                activeTab === "WISHLIST"
                  ? "bg-[#8fa66a] border-[#8fa66a] text-[#072119]"
                  : "bg-white border-[#e9e1d0] text-[#072119] hover:border-[#8fa66a]"
              }`}
            >
              <Heart
                className={`w-4 h-4 ${
                  activeTab === "WISHLIST" ? "fill-[#072119]" : ""
                }`}
              />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#d9483b] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={t.cartTitle}
              className="relative w-10 h-10 rounded-full bg-white border border-[#e9e1d0] hover:border-[#8fa66a] text-[#072119] flex items-center justify-center transition-colors shadow-2xs"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#8fa66a] text-[#072119] font-mono text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <Link
              href={`/${locale}/missionary`}
              aria-label={t.navProfile}
              className="hidden sm:inline-flex w-10 h-10 rounded-full bg-[#072119] text-[#faf8f3] items-center justify-center hover:bg-[#12302a] transition-colors"
            >
              <User className="w-4 h-4 text-[#8fa66a]" />
            </Link>
          </div>
        </header>

        {/* Pill Search Bar + Filter Toggle */}
        <div className="relative flex items-center gap-2.5">
          <div className="flex-1 flex items-center bg-white border border-[#e9e1d0] rounded-full pl-4 pr-1.5 py-1.5 shadow-2xs focus-within:border-[#8fa66a] transition-colors">
            <Search className="w-4 h-4 text-[#5b6a5f] flex-shrink-0 mr-2.5" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-sm text-[#072119] placeholder:text-[#5b6a5f] focus:outline-none"
            />
            <span className="w-8 h-8 rounded-full bg-[#8fa66a] text-[#072119] flex items-center justify-center flex-shrink-0">
              <Search className="w-4 h-4" />
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowSortMenu((prev) => !prev)}
            aria-label="Sort options"
            className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors shadow-2xs flex-shrink-0 ${
              showSortMenu || sortBy !== "FEATURED"
                ? "bg-[#072119] border-[#072119] text-[#faf8f3]"
                : "bg-white border-[#e9e1d0] text-[#072119] hover:border-[#8fa66a]"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          {showSortMenu && (
            <div className="absolute right-0 top-13 z-30 w-48 bg-white rounded-2xl border border-[#e9e1d0] shadow-xl p-1.5 space-y-0.5">
              {(
                [
                  { id: "FEATURED", label: t.sortFeatured },
                  { id: "PRICE_ASC", label: t.sortLowestPrice },
                  { id: "PRICE_DESC", label: t.sortHighestPrice },
                  { id: "MOST_LIKED", label: t.sortMostLiked },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSortBy(opt.id);
                    setShowSortMenu(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    sortBy === opt.id
                      ? "bg-[#8fa66a] text-[#072119]"
                      : "text-[#072119] hover:bg-[#f4efe3]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(
            [
              { id: "ALL", label: t.filterAll },
              { id: "SHIRTS", label: t.filterShirts },
              { id: "OTHERS", label: t.filterOthers },
            ] as const
          ).map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setCategoryFilter(chip.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                categoryFilter === chip.id
                  ? "bg-[#8fa66a] text-[#072119] font-bold shadow-2xs"
                  : "bg-white text-[#5b6a5f] border border-[#e9e1d0] hover:border-[#8fa66a]"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Stacked Always-Moving Highlights Carousel (Shop Tab) */}
        {activeTab === "SHOP" &&
          (loading ? (
            <Skeleton className="h-48 sm:h-56 max-w-3xl mx-auto rounded-[28px]" />
          ) : (
            <StoreHeroCarousel
              highlights={highlights}
              onSelectProduct={(productId) => setDetailProductId(productId)}
            />
          ))}

        {/* Section Title Row */}
        <div className="flex items-center justify-between pt-1">
          <h2 className="font-heading font-bold text-base sm:text-lg text-[#072119]">
            {activeTab === "WISHLIST" ? t.navWishlist : t.recommendedTitle}
          </h2>
          {activeTab === "WISHLIST" ? (
            <button
              type="button"
              onClick={() => setActiveTab("SHOP")}
              className="text-xs font-semibold text-[#7b5a40] hover:underline"
            >
              {t.seeAll} ›
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setCategoryFilter("ALL");
                setSearchQuery("");
              }}
              className="text-xs font-semibold text-[#5b6a5f] hover:text-[#072119]"
            >
              {t.seeAll} ›
            </button>
          )}
        </div>

        {/* Product Catalog Grid (2-col mobile app style) */}
        {loading ? (
          <div
            aria-busy="true"
            aria-label={t.loading}
            className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5"
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-[24px] border border-[#e9e1d0] p-2.5 sm:p-3 space-y-3"
              >
                <Skeleton className="aspect-square rounded-[18px]" />
                <div className="space-y-2 px-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <div className="flex items-center justify-between pt-1">
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="w-8 h-8 rounded-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white p-10 rounded-[24px] border border-[#e9e1d0] text-center text-sm text-[#5b6a5f]">
            {activeTab === "WISHLIST" ? t.wishlistEmpty : t.empty}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {filteredProducts.map((p) => {
              const inCart = cartItems.some((item) => item.productId === p.id);
              const isFav = Boolean(likedIds[p.id]);
              return (
                <div
                  key={p.id}
                  onClick={() => setDetailProductId(p.id)}
                  className="cursor-pointer bg-white rounded-[24px] border border-[#e9e1d0] p-2.5 sm:p-3 shadow-2xs hover:shadow-lg active:scale-[0.98] transition-all flex flex-col justify-between group"
                >
                  <div className="aspect-square rounded-[18px] bg-[#f4efe3] relative overflow-hidden">
                    <ProgressiveImage
                      src={p.images[0] || "/images/moven-logo.jpg"}
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <button
                      type="button"
                      aria-label={t.likeButton}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFavorite(p.id);
                      }}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs text-[#072119] flex items-center justify-center shadow-xs hover:scale-110 active:scale-90 transition-transform"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFav ? "fill-[#d9483b] text-[#d9483b]" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div className="pt-2.5 px-1 space-y-1 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-heading font-bold text-sm sm:text-base text-[#072119] line-clamp-1">
                        {p.title}
                      </h3>
                      <div className="flex items-center gap-1 text-[11px] sm:text-xs text-[#5b6a5f] mt-0.5">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500 flex-shrink-0" />
                        <span className="font-semibold text-[#072119]">
                          {p.averageRating}
                        </span>
                        <span>({p.reviewCount})</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="font-heading font-extrabold text-sm sm:text-base text-[#072119]">
                        {formatBrl(p.priceCents, locale)}
                      </span>
                      <button
                        type="button"
                        aria-label={t.addToCart}
                        onClick={(e) => handleQuickCartClick(e, p)}
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-colors ${
                          inCart
                            ? "bg-[#8fa66a] text-[#072119]"
                            : "bg-[#f4efe3] hover:bg-[#8fa66a] text-[#072119]"
                        }`}
                      >
                        <ShoppingCart className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <StoreBottomNav
        activeTab={activeTab}
        wishlistCount={wishlistCount}
        cartCount={cartCount}
        onSelectTab={(tab) => setActiveTab(tab)}
        onOpenCart={() => setCartOpen(true)}
      />

      {/* Product Detail Modal */}
      {detailProduct && (
        <StoreProductDetailModal
          product={detailProduct}
          isLiked={Boolean(likedIds[detailProduct.id])}
          onLike={handleToggleFavorite}
          onAddToCart={handleAddToCart}
          onOptimisticReviewAdded={handleOptimisticReviewAdded}
          onReviewAdded={reloadStore}
          onClose={() => setDetailProductId(null)}
        />
      )}

      {/* Shopping Cart & Pix Checkout Drawer */}
      <StoreCartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => persistCart([])}
      />
    </div>
  );
}
