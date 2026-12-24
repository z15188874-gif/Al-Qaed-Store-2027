import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useI18n } from "../utils/i18n";
import { CATEGORIES } from "../data/products";
import { storeConfig } from "../config/store";
import { Product } from "../types/store";
import { SafeImage } from "./SafeImage";
import { AlQaedLogo } from "./AlQaedLogo";
import {
  ShoppingBag,
  Search,
  Heart,
  Sun,
  Moon,
  Globe,
  Menu,
  X,
  MessageCircle,
  Phone,
  Mail,
} from "lucide-react";

interface HeaderProps {
  onCartClick: () => void;
  onWishlistClick: () => void;
  cartCount: number;
  wishlistCount: number;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchCategory: string;
  onSearchCategoryChange: (catSlug: string) => void;
  products: Product[];
  hasDeals: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onCartClick,
  onWishlistClick,
  cartCount,
  wishlistCount,
  theme,
  onToggleTheme,
  searchQuery,
  onSearchChange,
  searchCategory,
  onSearchCategoryChange,
  products,
  hasDeals,
}) => {
  const { t, language, toggleLanguage, formatPrice } = useI18n();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const menuCloseRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setSearchOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuCloseRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  const trimmed = searchQuery.trim().toLowerCase();
  const matchedProducts = trimmed
    ? products
        .filter((p) => {
          if (p.status === "hidden") return false;
          if (searchCategory !== "all" && p.categorySlug !== searchCategory) return false;
          return (
            p.nameAr.toLowerCase().includes(trimmed) ||
            p.nameEn.toLowerCase().includes(trimmed) ||
            p.descriptionAr.toLowerCase().includes(trimmed) ||
            p.descriptionEn.toLowerCase().includes(trimmed)
          );
        })
        .slice(0, 5)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    const targetPath = searchCategory !== "all" ? `/category/${searchCategory}` : "/";
    if (location.pathname !== targetPath) {
      navigate(targetPath);
    }
    window.setTimeout(() => {
      document.getElementById("catalog-section")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  const categoryName = (cat: (typeof CATEGORIES)[number]) =>
    language === "ar" ? cat.labelAr : cat.labelEn;

  const isDark = theme === "dark";
  const hasPhone =
    Boolean(storeConfig.payments.whatsappNumber) &&
    Boolean(storeConfig.contact.whatsappHref) &&
    Boolean(storeConfig.contact.telHref);

  return (
    <>
      {/* Non-sticky slim utility strip (scrolls out of view on mobile) */}
      <div className="bg-surface-2 border-b border-line text-muted text-[12px]">
        <div className="store-container h-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 truncate">
            <span className="whitespace-nowrap">{t.utilityDelivery}</span>
            <span aria-hidden="true" className="hidden sm:inline opacity-50">
              ·
            </span>
            <span className="hidden sm:inline whitespace-nowrap">{t.utilityCod}</span>
            <span aria-hidden="true" className="hidden md:inline opacity-50">
              ·
            </span>
            <span className="hidden md:inline whitespace-nowrap">{t.utilityNoAccount}</span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {hasPhone && storeConfig.contact.telHref && (
              <a
                href={storeConfig.contact.telHref}
                className="inline-flex items-center gap-1.5 text-ink hover:opacity-70 transition-opacity whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                <span dir="ltr" className="tabular-nums">
                  {storeConfig.contact.phoneDisplay}
                </span>
              </a>
            )}
            {!hasPhone && storeConfig.contact.hasEmail && storeConfig.contact.mailtoHref && (
              <a
                href={storeConfig.contact.mailtoHref}
                className="inline-flex items-center gap-1.5 text-ink hover:opacity-70 transition-opacity whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                <span>{t.contact}</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Single-Row Sticky Architectural Header (64px mobile / 72px desktop) */}
      <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-line">
        <div className="store-container h-16 lg:h-[72px] flex items-center justify-between gap-3 lg:gap-8">
          {/* Zone 1: Brand Wordmark (single line, never clips) */}
          <Link
            to="/"
            className="flex items-center gap-2.5 min-h-[44px] min-w-0 shrink-0"
            aria-label={`${t.appName} — ${t.home}`}
          >
            <AlQaedLogo size={28} />
            <span className="text-[16px] sm:text-[18px] font-bold tracking-tight text-ink whitespace-nowrap">
              {t.appName}
            </span>
          </Link>

          {/* Zone 2: Desktop Clean Typography Navigation */}
          <nav
            aria-label={t.allCategories}
            className="hidden lg:flex items-center gap-7 text-[14px] font-medium"
          >
            <Link
              to="/"
              className={`min-h-[44px] inline-flex items-center border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                location.pathname === "/"
                  ? "border-brand text-ink font-semibold"
                  : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {t.home}
            </Link>
            {CATEGORIES.map((cat) => {
              const path = `/category/${cat.slug}`;
              const isActive = location.pathname === path;
              return (
                <Link
                  key={cat.slug}
                  to={path}
                  className={`min-h-[44px] inline-flex items-center border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? "border-brand text-ink font-semibold"
                      : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {categoryName(cat)}
                </Link>
              );
            })}
            {hasDeals && (
              <Link
                to="/#deals-section"
                className="min-h-[44px] inline-flex items-center border-b-2 border-transparent text-sale hover:opacity-80 font-semibold transition-opacity whitespace-nowrap shrink-0"
              >
                {t.todayDeals}
              </Link>
            )}
          </nav>

          {/* Zone 3: Minimal Action Icons (strictly fits within 320px on mobile!) */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Search toggle (mobile & desktop) */}
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={t.searchLabel}
              aria-expanded={searchOpen}
              className="w-11 h-11 rounded-[6px] text-ink hover:bg-surface-2 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {searchOpen ? (
                <X className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              ) : (
                <Search className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              )}
            </button>

            {/* Desktop-only secondary utilities (moved to Menu drawer on mobile to prevent overlap) */}
            {hasPhone && storeConfig.contact.whatsappHref && (
              <a
                href={storeConfig.contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.whatsappLabel}
                title={t.whatsappLabel}
                className="hidden lg:flex w-11 h-11 rounded-[6px] text-ink hover:bg-surface-2 items-center justify-center transition-colors shrink-0"
              >
                <MessageCircle className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              </a>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? t.switchToLight : t.switchToDark}
              aria-pressed={isDark}
              title={isDark ? t.switchToLight : t.switchToDark}
              className="hidden lg:flex w-11 h-11 rounded-[6px] text-ink hover:bg-surface-2 items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {isDark ? (
                <Sun className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              ) : (
                <Moon className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={
                language === "ar" ? "Switch language to English" : "تغيير اللغة إلى العربية"
              }
              className="hidden lg:flex min-w-[44px] h-11 px-2.5 rounded-[6px] text-ink hover:bg-surface-2 items-center justify-center gap-1.5 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Globe className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
              <span>{t.switchLangLabel}</span>
            </button>

            <button
              type="button"
              onClick={onWishlistClick}
              aria-label={`${t.openWishlistLabel} (${wishlistCount})`}
              className="hidden lg:flex relative w-11 h-11 rounded-[6px] text-ink hover:bg-surface-2 items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Heart className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              {wishlistCount > 0 && (
                <span className="absolute top-1.5 end-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-brand text-on-brand text-[10px] font-bold flex items-center justify-center tabular-nums leading-none">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Button — compact fixed 44x44 icon + corner badge so it NEVER clips on mobile */}
            <button
              type="button"
              onClick={onCartClick}
              aria-label={`${t.openCartLabel} (${cartCount})`}
              className="relative w-11 h-11 rounded-[6px] text-ink hover:bg-surface-2 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <ShoppingBag className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              <span
                aria-live="polite"
                className="absolute top-1.5 end-1 min-w-[17px] h-[17px] px-1 rounded-full bg-brand text-on-brand text-[10.5px] font-bold flex items-center justify-center tabular-nums leading-none"
              >
                {cartCount}
              </span>
            </button>

            {/* Mobile Menu Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t.menuOpen}
              aria-expanded={menuOpen}
              className="lg:hidden w-11 h-11 rounded-[6px] text-ink hover:bg-surface-2 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Slide-down Search Panel (keeps header slim and prevents mobile overflow) */}
        {searchOpen && (
          <div className="border-t border-line bg-surface">
            <div className="store-container py-3 space-y-3">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-stretch h-11 border border-line-strong bg-surface-2 rounded-[6px] overflow-hidden focus-within:border-brand focus-within:bg-surface transition-colors"
              >
                <label htmlFor="header-search-category" className="sr-only">
                  {t.allCategories}
                </label>
                <select
                  id="header-search-category"
                  value={searchCategory}
                  onChange={(e) => onSearchCategoryChange(e.target.value)}
                  className="hidden sm:block bg-transparent text-ink text-[13px] font-medium ps-3 pe-2 border-e border-line focus:outline-none cursor-pointer max-w-[170px]"
                >
                  <option value="all">{t.allCategories}</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {categoryName(cat)}
                    </option>
                  ))}
                </select>

                <label htmlFor="store-search-input" className="sr-only">
                  {t.searchLabel}
                </label>
                <input
                  ref={searchInputRef}
                  id="store-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="flex-1 min-w-0 bg-transparent px-3.5 text-[14px] text-ink placeholder:text-muted focus:outline-none"
                />

                <button
                  type="submit"
                  className="px-5 bg-brand hover:bg-brand-600 text-on-brand text-[13.5px] font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  {t.searchBtn}
                </button>
              </form>

              {trimmed.length > 0 && (
                <div role="region" aria-label={t.searchLabel} className="max-h-72 overflow-y-auto">
                  {matchedProducts.length > 0 ? (
                    <ul className="divide-y divide-line">
                      {matchedProducts.map((p) => {
                        const title = language === "ar" ? p.nameAr : p.nameEn;
                        return (
                          <li key={p.id}>
                            <button
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                navigate(`/product/${p.slug}`);
                              }}
                              className="w-full min-h-[52px] flex items-center gap-3 py-2 hover:bg-surface-2 px-2 rounded-[6px] transition-colors text-start cursor-pointer"
                            >
                              <SafeImage
                                src={p.image}
                                alt={title}
                                width={44}
                                height={44}
                                className="w-11 h-11 rounded-[4px] object-cover bg-surface-3 border border-line shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-[14px] font-semibold text-ink truncate">
                                  {title}
                                </p>
                                <p className="text-[12.5px] text-muted tabular-nums">
                                  {formatPrice(p.price)}
                                </p>
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="text-[14px] text-muted py-3 text-center">
                      {t.searchNoResults}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t.allCategories}
        >
          <div className="absolute inset-0 bg-black/50" onClick={() => setMenuOpen(false)} />

          <aside className="absolute inset-y-0 start-0 w-[min(320px,86vw)] bg-surface border-e border-line flex flex-col">
            <div className="px-5 h-16 border-b border-line flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <AlQaedLogo size={26} />
                <span className="text-[16px] font-bold text-ink">{t.appName}</span>
              </div>
              <button
                ref={menuCloseRef}
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={t.menuClose}
                className="w-11 h-11 rounded-[6px] text-ink hover:bg-surface-2 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6 text-start">
              <nav className="space-y-1">
                <Link
                  to="/"
                  onClick={() => setMenuOpen(false)}
                  className={`min-h-[44px] flex items-center text-[15px] border-b border-line transition-colors ${
                    location.pathname === "/" ? "text-ink font-bold" : "text-muted hover:text-ink"
                  }`}
                >
                  {t.home}
                </Link>
                {CATEGORIES.map((cat) => {
                  const path = `/category/${cat.slug}`;
                  const isActive = location.pathname === path;
                  return (
                    <Link
                      key={cat.slug}
                      to={path}
                      onClick={() => setMenuOpen(false)}
                      className={`min-h-[44px] flex items-center text-[15px] border-b border-line transition-colors ${
                        isActive ? "text-ink font-bold" : "text-muted hover:text-ink"
                      }`}
                    >
                      {categoryName(cat)}
                    </Link>
                  );
                })}
                {hasDeals && (
                  <Link
                    to="/#deals-section"
                    onClick={() => setMenuOpen(false)}
                    className="min-h-[44px] flex items-center text-[15px] font-semibold text-sale border-b border-line"
                  >
                    {t.todayDeals}
                  </Link>
                )}
              </nav>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onWishlistClick();
                  }}
                  className="w-full min-h-[44px] flex items-center justify-between px-3 rounded-[6px] border border-line hover:bg-surface-2 text-[14px] font-medium text-ink cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Heart className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
                    <span>{t.wishlist}</span>
                  </span>
                  <span className="text-[12.5px] text-muted tabular-nums">{wishlistCount}</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="w-full min-h-[44px] flex items-center justify-between px-3 rounded-[6px] border border-line hover:bg-surface-2 text-[14px] font-medium text-ink cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5">
                    {isDark ? (
                      <Sun className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
                    ) : (
                      <Moon className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
                    )}
                    <span>{isDark ? t.switchToLight : t.switchToDark}</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toggleLanguage();
                    setMenuOpen(false);
                  }}
                  className="w-full min-h-[44px] flex items-center justify-between px-3 rounded-[6px] border border-line hover:bg-surface-2 text-[14px] font-medium text-ink cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Globe className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
                    <span>{language === "ar" ? "English" : "العربية"}</span>
                  </span>
                  <span className="text-[12.5px] text-muted">{t.switchLangLabel}</span>
                </button>
              </div>

              {(hasPhone || storeConfig.contact.hasEmail) && (
                <div className="pt-4 border-t border-line space-y-2 text-[13.5px]">
                  <p className="text-[12px] font-semibold text-muted">{t.footerContact}</p>
                  {hasPhone && storeConfig.contact.whatsappHref && storeConfig.contact.telHref && (
                    <>
                      <a
                        href={storeConfig.contact.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2.5 min-h-[44px] text-ink hover:opacity-75"
                      >
                        <MessageCircle className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
                        <span>{t.whatsappLabel}</span>
                      </a>
                      <a
                        href={storeConfig.contact.telHref}
                        className="flex items-center gap-2.5 min-h-[44px] text-ink hover:opacity-75"
                      >
                        <Phone className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
                        <span dir="ltr" className="tabular-nums">
                          {storeConfig.contact.phoneDisplay}
                        </span>
                      </a>
                    </>
                  )}
                  {storeConfig.contact.hasEmail && storeConfig.contact.mailtoHref && (
                    <a
                      href={storeConfig.contact.mailtoHref}
                      className="flex items-center gap-2.5 min-h-[44px] text-ink hover:opacity-75"
                    >
                      <Mail className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
                      <span dir="ltr">{storeConfig.contact.email}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
