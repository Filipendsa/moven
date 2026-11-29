"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Heart,
  Star,
  Loader2,
  ShoppingBag,
  Search,
  ShoppingCart,
  ArrowRight,
} from "lucide-react";
import { useDictionary } from "@/i18n/DictionaryContext";
import { formatBrl } from "@/i18n/config";
import { ShirtSizeType } from "@/modules/enrollment/domain/value-objects/ShirtSize";
import {
  CartItem,
  StoreHighlightDto,
  StoreProductDto,
} from "./types";
import StoreHeroCarousel from "./StoreHeroCarousel";
import StoreProductDetailModal from "./StoreProductDetailModal";
import StoreCartDrawer from "./StoreCartDrawer";

type CategoryFilter = "ALL" | "SHIRTS" | "OTHERS";
type SortOption = "FEATURED" | "PRICE_ASC" | "PRICE_DESC" | "MOST_LIKED";

export default function StoreShowcase() {
  const { locale, dict } = useDictionary();
  const t = dict.store;

  const [products, setProducts] = useState<StoreProductDto[]>([]);
  const [highlights, setHighlights] = useState<StoreHighlightDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

  // Filter & Sort state
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("FEATURED");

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
          if (rawLikes) setLikedIds(JSON.parse(rawLikes));
          const rawCart = localStorage.getItem("moven_store_cart");
          if (rawCart) setCartItems(JSON.parse(rawCart));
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
    }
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

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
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
  }, [products, searchQuery, categoryFilter, sortBy]);

  const detailProduct =
    products.find((p) => p.id === detailProductId) || null;
  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen bg-[#faf8f3] text-[#072119] py-8 sm:py-10 px-4 sm:px-5">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Light Store Top Bar + Cart Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href={`/${locale}`}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#5a7339] font-semibold hover:underline mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> {t.backHome}
            </Link>
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#8fa66a]" />
              <h1 className="text-2xl sm:text-3xl font-bold font-heading text-[#072119]">
                {t.title}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#56635c] mt-0.5">
              {t.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 bg-[#072119] hover:bg-[#12302a] text-[#e9e1d0] font-heading font-bold text-xs sm:text-sm px-4 py-2.5 rounded-full shadow-md transition-colors"
          >
            <ShoppingCart className="w-4 h-4 text-[#8fa66a]" />
            <span>{t.cartTitle}</span>
            {cartCount > 0 && (
              <span className="bg-[#8fa66a] text-[#072119] font-mono text-xs px-2 py-0.5 rounded-full">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* Centered Always-Moving Highlights Carousel */}
        {!loading && (
          <StoreHeroCarousel
            highlights={highlights}
            onSelectProduct={(productId) => setDetailProductId(productId)}
          />
        )}

        {/* Filter & Search Bar */}
        <div className="bg-white rounded-2xl border border-[#072119]/10 p-3.5 sm:p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#56635c] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#faf8f3] border border-[#072119]/10 rounded-xl pl-10 pr-4 py-2 text-sm text-[#072119] focus:outline-none focus:border-[#8fa66a]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  categoryFilter === chip.id
                    ? "bg-[#8fa66a] text-[#072119]"
                    : "bg-[#faf8f3] text-[#56635c] border border-[#072119]/10 hover:border-[#8fa66a]"
                }`}
              >
                {chip.label}
              </button>
            ))}

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-[#faf8f3] border border-[#072119]/10 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#072119] focus:outline-none"
            >
              <option value="FEATURED">{t.sortFeatured}</option>
              <option value="PRICE_ASC">{t.sortLowestPrice}</option>
              <option value="PRICE_DESC">{t.sortHighestPrice}</option>
              <option value="MOST_LIKED">{t.sortMostLiked}</option>
            </select>
          </div>
        </div>

        {/* Product Catalog Grid */}
        {loading ? (
          <div className="py-16 text-center text-sm text-[#56635c] flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#8fa66a]" />
            {t.loading}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white p-10 rounded-3xl border border-[#072119]/10 text-center text-sm text-[#56635c]">
            {t.empty}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProducts.map((p) => (
              <div
                key={p.id}
                onClick={() => setDetailProductId(p.id)}
                className="cursor-pointer bg-white rounded-3xl border border-[#072119]/10 shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col justify-between group"
              >
                <div className="aspect-square bg-[#f4f1ea] relative overflow-hidden">
                  <img
                    src={p.images[0] || "/images/moven-logo.jpg"}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLike(p.id);
                    }}
                    className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 text-[#072119] text-xs font-semibold shadow-sm"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        likedIds[p.id] ? "fill-rose-500 text-rose-500" : ""
                      }`}
                    />
                    <span className="font-mono">{p.likesCount}</span>
                  </button>
                </div>

                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1 text-xs font-semibold text-amber-600">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span>{p.averageRating}</span>
                      <span className="text-[#56635c] font-normal">
                        ({p.reviewCount})
                      </span>
                    </div>
                    <h3 className="font-heading font-bold text-lg text-[#072119]">
                      {p.title}
                    </h3>
                    <p className="text-xs text-[#56635c] line-clamp-2">
                      {p.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#072119]/10">
                    <span className="font-heading font-bold text-xl text-[#5a7339]">
                      {formatBrl(p.priceCents, locale)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-heading font-bold bg-[#072119] text-[#e9e1d0] px-3.5 py-2 rounded-full group-hover:bg-[#8fa66a] group-hover:text-[#072119] transition-colors">
                      {t.viewProductCta}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      {detailProduct && (
        <StoreProductDetailModal
          product={detailProduct}
          isLiked={Boolean(likedIds[detailProduct.id])}
          onLike={handleLike}
          onAddToCart={handleAddToCart}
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
