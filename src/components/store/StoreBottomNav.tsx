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
      className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white/95 backdrop-blur-md border-t border-[#e9e1d0] px-2 pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(7,33,25,0.07)]"
    >
      <div className="max-w-md mx-auto grid grid-cols-5 items-center">
        <Link
          href={`/${locale}`}
          className="flex flex-col items-center justify-center gap-0.5 py-1 text-[#5b6a5f] hover:text-[#072119] transition-colors"
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-medium">{t.navHome}</span>
        </Link>

        <button
          type="button"
          onClick={() => onSelectTab("SHOP")}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
            activeTab === "SHOP"
              ? "text-[#072119] font-bold"
              : "text-[#5b6a5f] hover:text-[#072119]"
          }`}
        >
          <span
            className={`p-1 rounded-full transition-colors ${
              activeTab === "SHOP" ? "bg-[#8fa66a]/25" : ""
            }`}
          >
            <ShoppingBag
              className={`w-5 h-5 ${
                activeTab === "SHOP" ? "fill-[#072119]/15 text-[#072119]" : ""
              }`}
            />
          </span>
          <span className="text-[10px]">{t.navShop}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("WISHLIST")}
          className={`relative flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
            activeTab === "WISHLIST"
              ? "text-[#072119] font-bold"
              : "text-[#5b6a5f] hover:text-[#072119]"
          }`}
        >
          <span
            className={`relative p-1 rounded-full transition-colors ${
              activeTab === "WISHLIST" ? "bg-[#8fa66a]/25" : ""
            }`}
          >
            <Heart
              className={`w-5 h-5 ${
                activeTab === "WISHLIST" ? "fill-[#072119] text-[#072119]" : ""
              }`}
            />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#8fa66a] text-[#072119] text-[10px] font-bold flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </span>
          <span className="text-[10px]">{t.navWishlist}</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className="relative flex flex-col items-center justify-center gap-0.5 py-1 text-[#5b6a5f] hover:text-[#072119] transition-colors"
        >
          <span className="relative p-1">
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#072119] text-[#faf8f3] text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </span>
          <span className="text-[10px] font-medium">{t.navCart}</span>
        </button>

        <Link
          href={`/${locale}/missionary`}
          className="flex flex-col items-center justify-center gap-0.5 py-1 text-[#5b6a5f] hover:text-[#072119] transition-colors"
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] font-medium">{t.navProfile}</span>
        </Link>
      </div>
    </nav>
  );
}
