import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useI18n } from "../utils/i18n";
import { CATEGORIES } from "../data/products";
import { Product } from "../types/store";
import { SafeImage } from "./SafeImage";
import { AlQaedAnimatedLogo } from "./AlQaedAnimatedLogo";
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  Laptop,
  Shirt,
  Watch,
  Package,
  LayoutGrid,
} from "lucide-react";

interface HeaderProps {
  onCartClick: () => void;
  cartCount: number;
  activeTheme: string;
  onChangeTheme: (theme: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  products: Product[];
}

const THEMES = [
  { id: "gold", color: "bg-amber-400", label: "الذهبي الملكي" },
  { id: "emerald", color: "bg-emerald-400", label: "الزمردي" },
  { id: "sapphire", color: "bg-blue-400", label: "الياقوت الأزرق" },
  { id: "ruby", color: "bg-red-400", label: "الياقوت الأحمر" },
];

export const Header: React.FC<HeaderProps> = ({
  onCartClick,
  cartCount,
  activeTheme,
  onChangeTheme,
  searchQuery,
  onSearchChange,
  products,
}) => {
  const { t, formatPrice } = useI18n();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Close search dropdown on outside click or Escape
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchDropdownOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchDropdownOpen(false);
  }, [location.pathname]);

  const categoryIcon = (slug: string) => {
    switch (slug) {
      case "electronics":
        return Laptop;
      case "fashion":
        return Shirt;
      case "accessories":
        return Watch;
      default:
        return Package;
    }
  };

  const trimmed = searchQuery.trim().toLowerCase();
  const matchedProducts = trimmed
    ? products
        .filter(
          (p) =>
            p.status !== "hidden" &&
            (p.nameAr.toLowerCase().includes(trimmed) ||
              p.nameEn.toLowerCase().includes(trimmed) ||
              p.descriptionAr.toLowerCase().includes(trimmed))
        )
        .slice(0, 5)
    : [];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#070b12]/95 backdrop-blur-xl border-b border-slate-800/80 shadow-lg">
      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 shrink-0 group rounded-xl"
          aria-label="القائد ستور — الصفحة الرئيسية"
        >
          <AlQaedAnimatedLogo size={42} />
          <div className="flex flex-col leading-tight">
            <span className="text-base sm:text-lg font-extrabold text-amber-400 tracking-wide">
              القائد ستور
            </span>
            <span className="text-xs text-slate-300 font-medium">
              جودة مختارة بعناية
            </span>
          </div>
        </Link>

        {/* Desktop Category Nav */}
        <nav aria-label="الأقسام الرئيسية" className="hidden lg:flex items-center gap-1">
          <Link
            to="/"
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition ${
              location.pathname === "/"
                ? "bg-[#f59e0b]/15 text-[#f59e0b] border border-[#f59e0b]/30"
                : "text-slate-200 hover:text-white hover:bg-slate-900"
            }`}
          >
            <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            <span>الرئيسية</span>
          </Link>

          {CATEGORIES.map((cat) => {
            const Icon = categoryIcon(cat.slug);
            const path = `/category/${cat.slug}`;
            const isActive = location.pathname === path;
            return (
              <Link
                key={cat.slug}
                to={path}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition ${
                  isActive
                    ? "bg-[#f59e0b]/15 text-[#f59e0b] border border-[#f59e0b]/30"
                    : "text-slate-200 hover:text-white hover:bg-slate-900"
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{cat.labelAr}</span>
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme Switcher */}
          <div
            className="hidden sm:flex items-center gap-1.5 bg-slate-950 border border-slate-800 px-2.5 py-2 rounded-lg"
            role="group"
            aria-label="اختيار لون المظهر"
          >
            {THEMES.map((th) => (
              <button
                key={th.id}
                type="button"
                onClick={() => onChangeTheme(th.id)}
                title={th.label}
                aria-label={`تغيير المظهر إلى ${th.label}`}
                aria-pressed={activeTheme === th.id}
                className={`w-3.5 h-3.5 rounded-full ${th.color} cursor-pointer transition ${
                  activeTheme === th.id
                    ? "ring-2 ring-white scale-110"
                    : "opacity-65 hover:opacity-100"
                }`}
              />
            ))}
          </div>

          {/* Real Working Cart Button */}
          <button
            type="button"
            onClick={onCartClick}
            className="relative flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 hover:border-[#f59e0b] hover:text-[#f59e0b] transition text-sm font-bold cursor-pointer"
            aria-label={`فتح سلة التسوق (${cartCount} منتج)`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t.cart}</span>
            <span
              className={`min-w-5 h-5 px-1.5 rounded-full text-xs font-mono font-bold flex items-center justify-center ${
                cartCount > 0
                  ? "bg-[#f59e0b] text-[#070b12]"
                  : "bg-slate-800 text-slate-200"
              }`}
            >
              {cartCount}
            </span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="p-2 lg:hidden rounded-xl bg-slate-900 border border-slate-700 text-slate-100 hover:border-[#f59e0b] transition cursor-pointer"
            aria-label={mobileMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Search Row */}
      <div className="w-full bg-[#05080c]/70 border-t border-slate-800/70 px-4 sm:px-6 py-2.5">
        <div className="max-w-xl mx-auto relative" ref={searchWrapRef}>
          <label htmlFor="store-search-input" className="sr-only">
            ابحث عن منتج
          </label>
          <input
            id="store-search-input"
            type="search"
            placeholder={t.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setSearchDropdownOpen(true);
            }}
            onFocus={() => setSearchDropdownOpen(true)}
            className="w-full bg-slate-950 pr-11 pl-4 py-2.5 text-sm border border-slate-700 rounded-xl text-slate-100 placeholder-slate-400 focus:outline-none focus:border-[#f59e0b] transition"
          />
          <Search
            className="w-4 h-4 text-slate-300 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />

          {searchDropdownOpen && trimmed.length > 0 && (
            <div
              className="absolute top-full left-0 right-0 mt-2 p-3 bg-slate-950 border border-slate-700 rounded-2xl shadow-2xl z-50 max-h-80 overflow-y-auto"
              role="region"
              aria-label="نتائج البحث"
            >
              {matchedProducts.length > 0 ? (
                <ul className="space-y-1.5">
                  {matchedProducts.map((p) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchDropdownOpen(false);
                          navigate(`/product/${p.slug}`);
                        }}
                        className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-slate-900 border border-transparent hover:border-[#f59e0b]/40 transition text-right cursor-pointer"
                      >
                        <SafeImage
                          src={p.image}
                          alt={p.nameAr}
                          width={44}
                          height={44}
                          className="w-11 h-11 rounded-lg object-cover shrink-0 border border-slate-800"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-slate-100 truncate">
                            {p.nameAr}
                          </p>
                          <p className="text-xs font-mono font-bold text-[#f59e0b]">
                            {formatPrice(p.price)}
                          </p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-300 py-3 text-center">
                  لا توجد منتجات مطابقة لبحثك.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-slate-800 bg-[#070b12] px-4 py-4 space-y-4 max-h-[75vh] overflow-y-auto"
        >
          <nav aria-label="أقسام المتجر" className="space-y-1.5">
            <Link
              to="/"
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                location.pathname === "/"
                  ? "bg-[#f59e0b]/15 text-[#f59e0b] border border-[#f59e0b]/30"
                  : "text-slate-200 hover:bg-slate-900"
              }`}
            >
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              <span>الرئيسية</span>
            </Link>

            {CATEGORIES.map((cat) => {
              const Icon = categoryIcon(cat.slug);
              const path = `/category/${cat.slug}`;
              const isActive = location.pathname === path;
              return (
                <Link
                  key={cat.slug}
                  to={path}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                    isActive
                      ? "bg-[#f59e0b]/15 text-[#f59e0b] border border-[#f59e0b]/30"
                      : "text-slate-200 hover:bg-slate-900"
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{cat.labelAr}</span>
                </Link>
              );
            })}

            <Link
              to="/cart"
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-900"
            >
              <span className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>سلة التسوق</span>
              </span>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-[#f59e0b] text-[#070b12]">
                {cartCount}
              </span>
            </Link>
          </nav>

          <div className="pt-3 border-t border-slate-800">
            <p className="text-xs font-bold text-slate-300 mb-2">لون المظهر</p>
            <div className="grid grid-cols-2 gap-2">
              {THEMES.map((th) => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => onChangeTheme(th.id)}
                  aria-pressed={activeTheme === th.id}
                  className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                    activeTheme === th.id
                      ? "bg-slate-900 border-white text-white"
                      : "bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-600"
                  }`}
                >
                  <span className={`w-3 h-3 rounded-full ${th.color} shrink-0`} />
                  <span>{th.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
