"use client";

import Link from "next/link";
import { Home, ShoppingBag, Heart, ShoppingCart, User } from "lucide-react";
import { useDictionary } from "@/i18n/DictionaryContext";

export type StoreTab = "SHOP" | "WISHLIST";

interface StoreBottomNavProps {
  activeTab: StoreTab;
  wishlistCount: number;
  cartCount: number;
  onSelectTab: (tab: StoreTab) => void;
  onOpenCart: () => void;
}

export default function StoreBottomNav({
  activeTab,
  wishlistCount,
  cartCount,
  onSelectTab,
  onOpenCart,
}: StoreBottomNavProps) {
  const { locale, dict } = useDictionary();
  const t = dict.store;

  return (
    <nav
      aria-label="Store navigation"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-surface/95 backdrop-blur-md border-t border-line px-2 pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(11,36,34,0.12)]"
    >
      <div className="max-w-md mx-auto grid grid-cols-5 items-center">
        <Link
          href={`/${locale}`}
          className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 py-1 text-ink-muted hover:text-ink transition-colors"
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-medium">{t.navHome}</span>
        </Link>

        <button
          type="button"
          onClick={() => onSelectTab("SHOP")}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 py-1 transition-colors cursor-pointer ${
            activeTab === "SHOP"
              ? "text-moven-primary dark:text-moven-olive font-bold"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <span
            className={`p-1 rounded-full transition-colors ${
              activeTab === "SHOP"
                ? "bg-moven-primary/12 dark:bg-moven-olive/20"
                : ""
            }`}
          >
            <ShoppingBag className="w-5 h-5" />
          </span>
          <span className="text-[10px]">{t.navShop}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("WISHLIST")}
          className={`min-h-[44px] relative flex flex-col items-center justify-center gap-0.5 py-1 transition-colors cursor-pointer ${
            activeTab === "WISHLIST"
              ? "text-moven-primary dark:text-moven-olive font-bold"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <span
            className={`relative p-1 rounded-full transition-colors ${
              activeTab === "WISHLIST"
                ? "bg-moven-primary/12 dark:bg-moven-olive/20"
                : ""
            }`}
          >
            <Heart
              className={`w-5 h-5 ${
                activeTab === "WISHLIST" ? "fill-current" : ""
              }`}
            />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-moven-olive text-[#0B2422] text-[10px] font-bold flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </span>
          <span className="text-[10px]">{t.navWishlist}</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className="min-h-[44px] relative flex flex-col items-center justify-center gap-0.5 py-1 text-ink-muted hover:text-ink transition-colors cursor-pointer"
        >
          <span className="relative p-1">
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-moven-primary text-moven-light dark:bg-moven-olive dark:text-[#0B2422] text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </span>
          <span className="text-[10px] font-medium">{t.navCart}</span>
        </button>

        <Link
          href={`/${locale}/missionary`}
          className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 py-1 text-ink-muted hover:text-ink transition-colors"
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] font-medium">{t.navProfile}</span>
        </Link>
      </div>
    </nav>
  );
}
