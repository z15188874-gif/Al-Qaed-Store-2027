import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useI18n } from "../utils/i18n";
import { CATEGORIES } from "../data/products";
import { storeConfig } from "../config/store";
import { Product } from "../types/store";
import { SafeImage } from "./SafeImage";
import { AlQaedLogo } from "./AlQaedLogo";
import {
  ShoppingCart,
  Search,
  Heart,
  Sun,
  Moon,
  Globe,
  Flame,
  LayoutGrid,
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
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    setDropdownOpen(false);
  }, [location.pathname]);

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
    setDropdownOpen(false);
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
      {/* 1. Utility Bar (36px, brand background) */}
      <div className="bg-brand text-on-brand text-[12.5px] font-semibold">
        <div className="store-container h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-3 truncate">
            <span className="whitespace-nowrap">{t.utilityDelivery}</span>
            <span className="hidden sm:inline opacity-60" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline whitespace-nowrap">{t.utilityCod}</span>
            <span className="hidden sm:inline opacity-60" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline whitespace-nowrap">{t.utilityNoAccount}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {hasDeals && (
              <Link
                to="/#deals-section"
                className="whitespace-nowrap underline-offset-4 hover:underline"
              >
                {t.utilityDeals}
              </Link>
            )}
            {hasPhone && storeConfig.contact.telHref && (
              <a
                href={storeConfig.contact.telHref}
                className="inline-flex items-center gap-1 whitespace-nowrap underline-offset-4 hover:underline"
              >
                <Phone className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                <span dir="ltr" className="tabular-nums">
                  {storeConfig.contact.phoneDisplay}
                </span>
              </a>
            )}
            {!hasPhone && storeConfig.contact.hasEmail && storeConfig.contact.mailtoHref && (
              <a
                href={storeConfig.contact.mailtoHref}
                className="inline-flex items-center gap-1 whitespace-nowrap underline-offset-4 hover:underline"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                <span>{t.contact}</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* 2. Sticky Header */}
      <header className="sticky top-0 z-40 bg-surface border-b border-line">
        <div className="store-container py-3 min-[900px]:py-0 min-[900px]:min-h-[88px] flex flex-col min-[900px]:flex-row min-[900px]:items-center justify-between gap-3 min-[900px]:gap-6">
          {/* Row 1 on mobile: Logo + Action icons */}
          <div className="flex items-center justify-between gap-3 min-[900px]:contents">
            {/* Brand Logo */}
            <Link
              to="/"
              className="flex items-center gap-2.5 shrink-0 rounded-[11px] min-h-[44px] order-1"
              aria-label={`${t.appName} — ${t.home}`}
            >
              <AlQaedLogo size={42} />
              <div className="flex flex-col leading-tight">
                <span className="text-[18px] font-extrabold text-ink whitespace-nowrap">
                  {t.appName}
                </span>
                <span className="text-[11.5px] text-muted hidden sm:block whitespace-nowrap">
                  {t.tagline}
                </span>
              </div>
            </Link>

            {/* Action Icons */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 order-2 min-[900px]:order-3">
              {/* WhatsApp Contact Icon (only when configured, >= 44x44) */}
              {hasPhone && storeConfig.contact.whatsappHref && (
                <a
                  href={storeConfig.contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.whatsappLabel}
                  title={t.whatsappLabel}
                  className="min-w-[44px] min-h-[44px] rounded-[11px] border border-line bg-surface-2 text-ink hover:border-brand hover:text-brand-text flex items-center justify-center transition-colors"
                >
                  <MessageCircle className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
                </a>
              )}

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? t.switchToLight : t.switchToDark}
                aria-pressed={isDark}
                title={isDark ? t.switchToLight : t.switchToDark}
                className="min-w-[44px] min-h-[44px] rounded-[11px] border border-line bg-surface-2 text-ink hover:border-brand hover:text-brand-text flex items-center justify-center transition-colors cursor-pointer"
              >
                {isDark ? (
                  <Sun className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
                ) : (
                  <Moon className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
                )}
              </button>

              {/* Language Toggle (AR / EN) */}
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label={
                  language === "ar" ? "Switch language to English" : "تغيير اللغة إلى العربية"
                }
                className="min-w-[44px] min-h-[44px] px-2.5 rounded-[11px] border border-line bg-surface-2 text-ink hover:border-brand hover:text-brand-text flex items-center justify-center gap-1 text-[12.5px] font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Globe className="w-4 h-4 hidden sm:block" strokeWidth={1.7} aria-hidden="true" />
                <span>{t.switchLangLabel}</span>
              </button>

              {/* Wishlist */}
              <button
                type="button"
                onClick={onWishlistClick}
                aria-label={`${t.openWishlistLabel} (${wishlistCount})`}
                className="relative min-w-[44px] min-h-[44px] rounded-[11px] border border-line bg-surface-2 text-ink hover:border-brand hover:text-brand-text flex items-center justify-center transition-colors cursor-pointer"
              >
                <Heart className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 end-0 min-w-[19px] h-[19px] px-1 rounded-full bg-brand text-on-brand text-[11px] font-bold flex items-center justify-center tabular-nums">
                    {wishlistCount}
                  </span>
                )}
              </button>

              {/* Cart */}
              <button
                type="button"
                onClick={onCartClick}
                aria-label={`${t.openCartLabel} (${cartCount})`}
                className="relative min-w-[44px] min-h-[44px] px-3 rounded-[11px] border border-brand bg-brand text-on-brand hover:bg-brand-600 flex items-center justify-center gap-2 text-[13.5px] font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShoppingCart className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
                <span className="hidden sm:inline">{t.cart}</span>
                <span
                  aria-live="polite"
                  className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-surface text-ink text-[12px] font-extrabold flex items-center justify-center tabular-nums"
                >
                  {cartCount}
                </span>
              </button>
            </div>
          </div>

          {/* Central Search Bar */}
          <div className="relative flex-1 min-w-0 order-3 min-[900px]:order-2" ref={searchWrapRef}>
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-stretch h-[46px] rounded-[11px] border border-line-strong bg-surface-2 focus-within:border-brand focus-within:bg-surface transition-colors overflow-hidden"
            >
              <label htmlFor="header-search-category" className="sr-only">
                {t.allCategories}
              </label>
              <select
                id="header-search-category"
                value={searchCategory}
                onChange={(e) => onSearchCategoryChange(e.target.value)}
                className="hidden sm:block bg-transparent text-ink text-[13px] font-semibold ps-3 pe-2 border-e border-line focus:outline-none cursor-pointer max-w-[165px]"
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
                id="store-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setDropdownOpen(true);
                }}
                onFocus={() => setDropdownOpen(true)}
                placeholder={t.searchPlaceholder}
                className="flex-1 min-w-0 bg-transparent px-3.5 text-[14px] text-ink placeholder:text-muted focus:outline-none"
              />

              <button
                type="submit"
                aria-label={t.searchBtn}
                className="min-w-[46px] min-h-[44px] px-4 bg-brand hover:bg-brand-600 text-on-brand flex items-center justify-center gap-1.5 text-[13.5px] font-bold transition-colors cursor-pointer shrink-0"
              >
                <Search className="w-[18px] h-[18px]" strokeWidth={1.9} aria-hidden="true" />
                <span className="hidden xl:inline">{t.searchBtn}</span>
              </button>
            </form>

            {dropdownOpen && trimmed.length > 0 && (
              <div
                role="region"
                aria-label={t.searchLabel}
                className="absolute top-full inset-x-0 mt-1.5 p-2.5 bg-surface border border-line rounded-[14px] card-shadow z-50 max-h-80 overflow-y-auto"
              >
                {matchedProducts.length > 0 ? (
                  <ul className="space-y-1">
                    {matchedProducts.map((p) => {
                      const title = language === "ar" ? p.nameAr : p.nameEn;
                      return (
                        <li key={p.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setDropdownOpen(false);
                              navigate(`/product/${p.slug}`);
                            }}
                            className="w-full min-h-[48px] flex items-center gap-3 p-2 rounded-[11px] hover:bg-surface-2 transition-colors text-start cursor-pointer"
                          >
                            <SafeImage
                              src={p.image}
                              alt={title}
                              width={44}
                              height={44}
                              className="w-11 h-11 rounded-[8px] object-cover bg-surface-3 border border-line shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-[14px] font-bold text-ink truncate">
                                {title}
                              </p>
                              <p className="text-[12.5px] font-bold text-brand-text tabular-nums">
                                {formatPrice(p.price)}
                              </p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-[14px] text-muted py-4 text-center">
                    {t.searchNoResults}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 3. Category Bar (52px, horizontally scrollable on mobile) */}
      <nav aria-label={t.allCategories} className="bg-surface border-b border-line">
        <div className="store-container h-[52px] flex items-center gap-2 overflow-x-auto no-scrollbar">
          <Link
            to="/"
            className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-[9px] text-[13.5px] font-bold whitespace-nowrap shrink-0 transition-colors ${
              location.pathname === "/"
                ? "bg-brand-50 text-brand-text"
                : "text-ink hover:text-brand-text hover:bg-surface-2"
            }`}
          >
            <LayoutGrid className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
            <span>{t.allCategories}</span>
          </Link>

          <span className="h-5 w-px bg-line shrink-0" aria-hidden="true" />

          {CATEGORIES.map((cat) => {
            const path = `/category/${cat.slug}`;
            const isActive = location.pathname === path;
            return (
              <Link
                key={cat.slug}
                to={path}
                className={`min-h-[44px] inline-flex items-center px-3 rounded-[9px] text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? "bg-brand-50 text-brand-text font-bold"
                    : "text-ink hover:text-brand-text hover:bg-surface-2"
                }`}
              >
                {categoryName(cat)}
              </Link>
            );
          })}

          {hasDeals && (
            <>
              <span className="h-5 w-px bg-line shrink-0 ms-auto" aria-hidden="true" />
              <Link
                to="/#deals-section"
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-[9px] text-[13.5px] font-bold text-sale hover:bg-surface-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <Flame className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
                <span>{t.todayDeals}</span>
              </Link>
            </>
          )}
        </div>
      </nav>
    </>
  );
};
