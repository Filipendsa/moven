"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X, Compass, ShoppingBag, UserCheck } from "lucide-react";
import InstagramIcon from "./InstagramIcon";
import { useDictionary } from "@/i18n/DictionaryContext";
import LanguageSwitcher from "./LanguageSwitcher";
import { ThemeToggle } from "@/components/theme";
import { publicEnv } from "@/shared/config/env";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { locale, dict } = useDictionary();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const desktopLinks = [
    { href: `/${locale}#amazon`, label: dict.nav.amazon, icon: Compass },
    { href: `/${locale}/store`, label: dict.nav.store, icon: ShoppingBag },
    { href: `/${locale}/missionary`, label: dict.nav.panel, icon: UserCheck },
  ];

  const drawerLinks = [
    { href: `/${locale}#about`, label: dict.nav.about },
    { href: `/${locale}#school`, label: dict.nav.school },
    { href: `/${locale}#dates`, label: dict.nav.dates },
    { href: `/${locale}#pricing`, label: dict.nav.pricing },
    { href: `/${locale}#amazon`, label: dict.nav.amazon },
    { href: `/${locale}/store`, label: dict.nav.store },
    { href: `/${locale}/missionary`, label: dict.nav.panel },
  ];

  return (
    <>
      <nav className="sticky top-0 z-30 bg-moven-primary/95 dark:bg-[#0B2422]/95 backdrop-blur-md border-b border-white/15 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 min-h-[64px] flex items-center justify-between gap-3">
          {/* Brand */}
          <Link
            href={`/${locale}`}
            className="text-moven-light font-heading font-bold text-xl tracking-wider flex items-center gap-2.5 flex-shrink-0 group"
          >
            <span className="text-moven-olive group-hover:text-moven-light transition-colors">
              MOVEN
            </span>
            <span className="text-xs text-moven-light/75 font-normal hidden lg:inline border-l border-white/20 pl-2.5">
              {dict.nav.subtitle.replace(/^·\s*/, "")}
            </span>
          </Link>

          {/* Desktop Primary Links */}
          <div className="hidden md:flex items-center gap-1.5">
            {desktopLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-heading font-medium text-moven-light/90 hover:text-moven-olive hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  <Icon className="w-4 h-4 text-moven-olive" strokeWidth={1.75} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-2 flex-shrink-0">
            <a
              href={publicEnv.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram MOVEN"
              title="@moven.nucleodemissoes"
              className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-moven-light/85 hover:text-moven-olive hover:border-moven-olive hover:bg-white/10 transition-colors"
            >
              <InstagramIcon className="w-4 h-4" />
            </a>

            <Suspense fallback={null}>
              <LanguageSwitcher />
            </Suspense>

            <ThemeToggle tone="on-dark" />

            <Link
              href={`/${locale}/enrollment`}
              className="bg-moven-olive text-[#0B2422] px-5 py-2.5 rounded-full font-heading font-bold hover:bg-moven-light transition-colors text-xs uppercase tracking-wider whitespace-nowrap shadow-sm"
            >
              {dict.nav.enroll}
            </Link>
          </div>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center gap-1.5">
            <ThemeToggle tone="on-dark" />
            <Suspense fallback={null}>
              <LanguageSwitcher />
            </Suspense>
            <Link
              href={`/${locale}/enrollment`}
              className="min-h-[40px] inline-flex items-center bg-moven-olive text-[#0B2422] px-3.5 py-2 rounded-full font-bold hover:bg-moven-light transition-colors text-xs uppercase tracking-wide whitespace-nowrap"
            >
              {dict.nav.enroll}
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? dict.nav.closeMenu : dict.nav.openMenu}
              aria-expanded={menuOpen}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-moven-light hover:bg-white/10 transition-colors cursor-pointer"
            >
              {menuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Collapsible Lateral Drawer (Left to Right) */}
      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-50 md:hidden transition-opacity duration-300 ${
          menuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Backdrop */}
        <div
          onClick={() => setMenuOpen(false)}
          className="absolute inset-0 bg-black/55 backdrop-blur-xs"
        />

        {/* Sliding Panel */}
        <aside
          role="dialog"
          aria-modal={menuOpen}
          aria-label="Menu de navegação"
          className={`relative h-full w-72 max-w-[82vw] bg-moven-primary dark:bg-[#0B2422] text-moven-light border-r border-white/15 shadow-2xl flex flex-col justify-between transition-transform duration-300 ease-out ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div>
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/15">
              <div>
                <span className="font-heading font-bold text-lg tracking-wider text-moven-olive block leading-none">
                  MOVEN
                </span>
                <span className="text-[11px] text-moven-light/75">
                  {dict.nav.subtitle}
                </span>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={dict.nav.closeMenu}
                className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-moven-light hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Links */}
            <div className="p-3 flex flex-col gap-1 overflow-y-auto">
              {drawerLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="min-h-[44px] flex items-center px-3.5 rounded-xl text-sm font-heading font-medium text-moven-light/90 hover:bg-white/10 hover:text-moven-olive transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="p-4 border-t border-white/15 space-y-3">
            <div className="flex items-center justify-between gap-2 px-1">
              <a
                href={publicEnv.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] text-xs text-moven-light/85 hover:text-moven-olive font-heading"
              >
                <InstagramIcon className="w-4 h-4 text-moven-olive" />
                @moven.nucleodemissoes
              </a>
              <Suspense fallback={null}>
                <LanguageSwitcher dropUp={true} />
              </Suspense>
            </div>
            <div className="flex items-center justify-between px-1 pt-1">
              <span className="text-xs text-moven-light/70">Aparência</span>
              <ThemeToggle tone="on-dark" showLabel />
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
