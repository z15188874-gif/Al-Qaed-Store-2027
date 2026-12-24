import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useParams,
  useLocation,
} from "react-router-dom";
import { LanguageProvider, useI18n } from "./utils/i18n";
import { setPageSeo } from "./utils/seo";
import { PRODUCTS, CATEGORIES, getCategoryBySlug } from "./data/products";
import { Product, CartItem, CategorySlug } from "./types/store";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { DealsCountdown } from "./components/DealsCountdown";
import { ProductCard } from "./components/ProductCard";
import { ProductDetailModal } from "./components/ProductDetailModal";
import { CartDrawer } from "./components/CartDrawer";
import { WishlistDrawer } from "./components/WishlistDrawer";
import { AboutAndSocial } from "./components/AboutAndSocial";
import { Footer } from "./components/Footer";
import { Toast } from "./components/Toast";
import { SafeImage } from "./components/SafeImage";
import { ProductPage } from "./pages/ProductPage";
import { CartPage } from "./pages/CartPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import catElectronicsImg from "./assets/images/cat_electronics_editorial_1798025885759.jpg";
import catAccessoriesImg from "./assets/images/cat_accessories_editorial_1798025886764.jpg";
import catFashionImg from "./assets/images/cat_fashion_editorial_1798025887799.jpg";
import catGeneralImg from "./assets/images/cat_general_editorial_1798025886985.jpg";
import {
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Search,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

const CART_STORAGE_KEY = "alqaed_cart_items";
const WISHLIST_STORAGE_KEY = "alqaed_wishlist_ids";
const THEME_STORAGE_KEY = "alqaed-theme";
const MAX_CATALOG_PRICE =
  PRODUCTS.length > 0 ? Math.max(...PRODUCTS.map((p) => p.price), 500) : 0;

type StoreTheme = "light" | "dark";

const CATEGORY_EDITORIAL_IMAGES: Record<CategorySlug, string> = {
  electronics: catElectronicsImg,
  accessories: catAccessoriesImg,
  fashion: catFashionImg,
  general: catGeneralImg,
};

function loadTheme(): StoreTheme {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function loadGuestCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const productMap = new Map(PRODUCTS.map((p) => [p.id, p]));
    const clean: CartItem[] = [];
    for (const entry of parsed) {
      const id = entry?.product?.id;
      const qty = Number(entry?.quantity);
      const canonical = typeof id === "string" ? productMap.get(id) : undefined;
      if (!canonical || canonical.status === "hidden" || !Number.isFinite(qty) || qty < 1) {
        continue;
      }
      clean.push({
        product: canonical,
        quantity: Math.min(Math.floor(qty), Math.max(1, canonical.stock)),
        selectedColor:
          typeof entry.selectedColor === "string" ? entry.selectedColor : undefined,
        selectedSize:
          typeof entry.selectedSize === "string" ? entry.selectedSize : undefined,
      });
    }
    return clean;
  } catch {
    return [];
  }
}

function loadWishlist(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(PRODUCTS.map((p) => p.id));
    return parsed.filter((id): id is string => typeof id === "string" && validIds.has(id));
  } catch {
    return [];
  }
}

function ScrollHandler() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = hash.replace("#", "");
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 60);
      return;
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname, hash]);
  return null;
}

interface StoreHomePageProps {
  searchQuery: string;
  searchCategory: string;
  onClearSearch: () => void;
  onAddToCart: (p: Product) => void;
  onQuickView: (p: Product, triggerEl: HTMLButtonElement | null) => void;
  wishlistIds: Set<string>;
  onToggleWishlist: (p: Product) => void;
}

const StoreHomePage: React.FC<StoreHomePageProps> = ({
  searchQuery,
  searchCategory,
  onClearSearch,
  onAddToCart,
  onQuickView,
  wishlistIds,
  onToggleWishlist,
}) => {
  const { slug } = useParams<{ slug?: string }>();
  const { t, language, dir, formatPrice } = useI18n();
  const activeCategory = slug ? getCategoryBySlug(slug) : undefined;
  const BackIcon = dir === "rtl" ? ArrowRight : ArrowLeft;
  const ForwardIcon = dir === "rtl" ? ArrowLeft : ArrowRight;

  const [sortBy, setSortBy] = useState<"default" | "low-high" | "high-low">("default");
  const [priceRange, setPriceRange] = useState<number>(MAX_CATALOG_PRICE);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    if (slug && !activeCategory) {
      setPageSeo({
        title: `${t.notFoundTitle} (404) | ${t.appName}`,
        description: t.notFoundSub,
        path: `/category/${slug}`,
        noindex: true,
      });
      return;
    }
    if (activeCategory) {
      setPageSeo({
        title: `${language === "ar" ? activeCategory.labelAr : activeCategory.labelEn} | ${t.appName}`,
        description:
          language === "ar" ? activeCategory.descriptionAr : activeCategory.descriptionEn,
        path: `/category/${activeCategory.slug}`,
      });
    } else {
      setPageSeo({
        title:
          language === "ar"
            ? "القائد ستور | إلكترونيات وساعات وإكسسوارات وأزياء"
            : "Al Qaed Store | Electronics, Watches, Accessories & Apparel",
        description:
          language === "ar"
            ? "تصفح أقسام القائد ستور من الإلكترونيات والساعات والإكسسوارات والأزياء. الدفع عند الاستلام داخل مصر."
            : "Browse Al Qaed Store departments for electronics, watches, accessories, and apparel with cash on delivery across Egypt.",
        path: "/",
      });
    }
  }, [slug, activeCategory, language, t]);

  const visibleProducts = useMemo(
    () => PRODUCTS.filter((p) => p.status !== "hidden"),
    []
  );

  const dealsProducts = useMemo(
    () =>
      [...visibleProducts]
        .filter((p) => (p.discount || 0) > 0)
        .sort((a, b) => (b.discount || 0) - (a.discount || 0))
        .slice(0, 4),
    [visibleProducts]
  );

  const trendingProducts = useMemo(
    () => visibleProducts.filter((p) => p.isTrending),
    [visibleProducts]
  );

  const categoryCards = useMemo(
    () =>
      CATEGORIES.map((cat) => {
        const items = visibleProducts.filter((p) => p.categorySlug === cat.slug);
        return {
          ...cat,
          count: items.length,
          image: items[0]?.image || CATEGORY_EDITORIAL_IMAGES[cat.slug],
        };
      }),
    [visibleProducts]
  );

  const categoryProducts = useMemo(
    () =>
      activeCategory
        ? visibleProducts.filter((p) => p.categorySlug === activeCategory.slug)
        : visibleProducts,
    [visibleProducts, activeCategory]
  );

  const filteredProducts = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    const list = categoryProducts.filter((p) => {
      if (!activeCategory && searchCategory !== "all" && p.categorySlug !== searchCategory) {
        return false;
      }
      if (MAX_CATALOG_PRICE > 0 && p.price > priceRange) return false;
      if (!term) return true;
      return (
        p.nameAr.toLowerCase().includes(term) ||
        p.nameEn.toLowerCase().includes(term) ||
        p.descriptionAr.toLowerCase().includes(term) ||
        p.descriptionEn.toLowerCase().includes(term)
      );
    });

    const sorted = [...list];
    if (sortBy === "low-high") sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === "high-low") sorted.sort((a, b) => b.price - a.price);
    return sorted;
  }, [categoryProducts, activeCategory, searchCategory, searchQuery, priceRange, sortBy]);

  if (slug && !activeCategory) {
    return <NotFoundPage />;
  }

  const isSearching = searchQuery.trim().length > 0;
  const showHomeCatalog =
    !activeCategory && (visibleProducts.length > 0 || isSearching);

  return (
    <div className="store-container py-8 sm:py-12 space-y-12 sm:space-y-16">
      {/* Home-only Sections */}
      {!activeCategory && (
        <>
          <Hero
            products={visibleProducts}
            hasDeals={dealsProducts.length > 0}
            onPrimaryClick={() => {
              const targetId =
                visibleProducts.length > 0 ? "catalog-section" : "categories-section";
              document
                .getElementById(targetId)
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            onExploreDealsClick={() => {
              document
                .getElementById("deals-section")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          />

          {/* Today's Deals — hidden entirely when empty */}
          {dealsProducts.length > 0 && (
            <section
              id="deals-section"
              aria-labelledby="deals-heading"
              className="space-y-6 scroll-mt-24"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <h2 id="deals-heading" className="text-[22px] sm:text-[26px] font-bold tracking-tight text-ink">
                  {t.todayDeals}
                </h2>
                <DealsCountdown />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 min-[1120px]:grid-cols-4 gap-4 sm:gap-6">
                {dealsProducts.map((p) => (
                  <ProductCard
                    key={`deal-${p.id}`}
                    product={p}
                    onAddToCart={onAddToCart}
                    onQuickView={onQuickView}
                    isWishlisted={wishlistIds.has(p.id)}
                    onToggleWishlist={onToggleWishlist}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Best Sellers — hidden entirely when empty */}
          {trendingProducts.length > 0 && (
            <section
              id="trending-section"
              aria-labelledby="trending-heading"
              className="space-y-6 scroll-mt-24"
            >
              <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
                <h2 id="trending-heading" className="text-[22px] sm:text-[26px] font-bold tracking-tight text-ink">
                  {t.bestSellers}
                </h2>
                <a
                  href="#catalog-section"
                  className="text-[13.5px] font-semibold text-ink hover:opacity-70 transition-opacity"
                >
                  {t.viewAll}
                </a>
              </div>

              <div className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory thin-scrollbar pb-2">
                {trendingProducts.map((p) => (
                  <div
                    key={`trend-${p.id}`}
                    className="snap-start shrink-0 basis-[47%] sm:basis-[31%] min-[1120px]:basis-[22.2%]"
                  >
                    <ProductCard
                      product={p}
                      onAddToCart={onAddToCart}
                      onQuickView={onQuickView}
                      isWishlisted={wishlistIds.has(p.id)}
                      onToggleWishlist={onToggleWishlist}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Editorial Departments Showcase */}
          <section
            id="categories-section"
            aria-labelledby="categories-heading"
            className="space-y-6 scroll-mt-24"
          >
            <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
              <h2 id="categories-heading" className="text-[22px] sm:text-[26px] font-bold tracking-tight text-ink">
                {t.browseByCategory}
              </h2>
              <span className="text-[13px] text-muted tabular-nums">
                0{categoryCards.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {categoryCards.map((cat) => {
                const catName = language === "ar" ? cat.labelAr : cat.labelEn;
                const catDesc = language === "ar" ? cat.descriptionAr : cat.descriptionEn;
                return (
                  <Link
                    key={cat.slug}
                    to={`/category/${cat.slug}`}
                    className="group flex flex-col text-start"
                  >
                    <div className="w-full aspect-[4/3] overflow-hidden bg-surface-2 rounded-[6px] border border-line">
                      <SafeImage
                        src={cat.image}
                        alt={catName}
                        width={800}
                        height={600}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="pt-3.5 flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <h3 className="text-[15.5px] font-bold text-ink group-hover:opacity-75 transition-opacity">
                          {catName}
                        </h3>
                        <p className="text-[13px] text-muted leading-snug line-clamp-2">
                          {catDesc}
                        </p>
                        {cat.count > 0 && (
                          <p className="text-[12px] text-muted tabular-nums pt-0.5">
                            {cat.count} {t.productsCountSuffix}
                          </p>
                        )}
                      </div>
                      <ForwardIcon
                        className="w-4 h-4 text-muted group-hover:text-ink shrink-0 mt-1 transition-colors"
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* Category Page Heading (category name printed once inside h1) */}
      {activeCategory && (
        <section className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center border-b border-line pb-8">
            <div className="md:col-span-7 space-y-3 text-start">
              <nav aria-label="breadcrumb" className="text-[13px] text-muted flex items-center gap-2">
                <Link to="/" className="hover:text-ink transition-colors">
                  {t.home}
                </Link>
                <span aria-hidden="true">/</span>
                <span className="text-ink font-medium">
                  {language === "ar" ? activeCategory.labelAr : activeCategory.labelEn}
                </span>
              </nav>
              <h1 className="text-[30px] sm:text-[38px] leading-[1.2] font-bold tracking-tight text-ink">
                {language === "ar" ? activeCategory.labelAr : activeCategory.labelEn}
              </h1>
              <p className="text-[15.5px] text-muted max-w-xl">
                {language === "ar" ? activeCategory.descriptionAr : activeCategory.descriptionEn}
              </p>
            </div>
            <div className="md:col-span-5">
              <div className="w-full aspect-[16/10] overflow-hidden rounded-[6px] border border-line bg-surface-2">
                <SafeImage
                  src={CATEGORY_EDITORIAL_IMAGES[activeCategory.slug]}
                  alt={language === "ar" ? activeCategory.labelAr : activeCategory.labelEn}
                  width={800}
                  height={500}
                  eager
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {categoryProducts.length === 0 && !isSearching ? (
            <div className="py-12 px-6 text-center max-w-lg mx-auto space-y-5">
              <p className="text-[15.5px] text-muted leading-relaxed">
                {t.emptyCategoryMessage}
              </p>
              <Link
                to="/"
                className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-[4px] bg-brand hover:bg-brand-600 text-on-brand text-[14px] font-semibold transition-colors"
              >
                <BackIcon className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
                <span>{t.goHome}</span>
              </Link>
            </div>
          ) : (
            <div id="catalog-section" className="space-y-5 scroll-mt-24">
              {categoryProducts.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[13px] font-medium text-muted tabular-nums">
                    {filteredProducts.length} {t.productsCountSuffix}
                  </span>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setFiltersOpen((v) => !v)}
                      aria-expanded={filtersOpen}
                      aria-controls="price-filter-panel"
                      className="min-h-[44px] px-3.5 rounded-[4px] bg-surface border border-line-strong hover:border-brand text-ink inline-flex items-center gap-1.5 text-[13.5px] font-medium cursor-pointer transition-colors"
                    >
                      <SlidersHorizontal className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                      <span>{t.priceFilter}</span>
                      {filtersOpen ? (
                        <ChevronUp className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                      )}
                    </button>

                    <div className="flex items-center gap-2">
                      <label htmlFor="sort-select" className="text-[13px] text-muted font-medium whitespace-nowrap">
                        {t.sortBy}:
                      </label>
                      <select
                        id="sort-select"
                        value={sortBy}
                        onChange={(e) =>
                          setSortBy(e.target.value as "default" | "low-high" | "high-low")
                        }
                        className="min-h-[44px] bg-surface text-[13.5px] font-medium text-ink border border-line-strong rounded-[4px] px-3 focus:outline-none focus:border-brand"
                      >
                        <option value="default">{t.sortDefault}</option>
                        <option value="low-high">{t.priceLowHigh}</option>
                        <option value="high-low">{t.priceHighLow}</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {filtersOpen && MAX_CATALOG_PRICE > 0 && (
                <div
                  id="price-filter-panel"
                  className="bg-surface-2 border border-line rounded-[6px] p-4 space-y-2.5"
                >
                  <div className="flex justify-between items-center text-[13.5px]">
                    <label htmlFor="max-price-range" className="text-ink font-semibold">
                      {t.priceRange}
                    </label>
                    <span className="text-ink font-bold tabular-nums">
                      {formatPrice(priceRange)}
                    </span>
                  </div>
                  <input
                    id="max-price-range"
                    type="range"
                    min={50}
                    max={MAX_CATALOG_PRICE}
                    step={50}
                    value={priceRange}
                    onChange={(e) => setPriceRange(Number(e.target.value))}
                    className="w-full h-1.5 rounded-lg accent-[var(--brand)] cursor-pointer"
                  />
                </div>
              )}

              {filteredProducts.length === 0 ? (
                <div className="py-12 px-6 text-center max-w-md mx-auto space-y-4">
                  <div className="w-12 h-12 rounded-full bg-surface-2 border border-line flex items-center justify-center mx-auto">
                    <Search className="w-5 h-5 text-muted" strokeWidth={1.6} aria-hidden="true" />
                  </div>
                  <h2 className="text-[17px] font-bold text-ink">
                    {t.noSearchResultsTitle}
                  </h2>
                  <p className="text-[14px] text-muted leading-relaxed">
                    {t.noSearchResultsSub}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClearSearch();
                      setPriceRange(MAX_CATALOG_PRICE);
                      setSortBy("default");
                    }}
                    className="min-h-[44px] px-5 bg-brand hover:bg-brand-600 text-[13.5px] font-semibold rounded-[4px] text-on-brand cursor-pointer transition-colors"
                  >
                    {t.clearSearch}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 min-[1120px]:grid-cols-4 gap-4 sm:gap-6">
                  {filteredProducts.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      onAddToCart={onAddToCart}
                      onQuickView={onQuickView}
                      isWishlisted={wishlistIds.has(p.id)}
                      onToggleWishlist={onToggleWishlist}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Home Product Collection Grid — hidden when empty and not searching */}
      {showHomeCatalog && (
        <section
          id="catalog-section"
          aria-labelledby="catalog-heading"
          className="space-y-6 scroll-mt-24"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-4">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 id="catalog-heading" className="text-[22px] sm:text-[26px] font-bold tracking-tight text-ink">
                {t.featuredProducts}
              </h2>
              {visibleProducts.length > 0 && (
                <span className="text-[13px] font-medium text-muted tabular-nums">
                  {filteredProducts.length} {t.productsCountSuffix}
                </span>
              )}
              {isSearching && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="min-h-[36px] text-[12.5px] font-semibold text-ink border border-line-strong px-3 rounded-[4px] hover:bg-surface-2 cursor-pointer"
                >
                  {t.clearSearch}: «{searchQuery.trim()}» ✕
                </button>
              )}
            </div>

            {visibleProducts.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setFiltersOpen((v) => !v)}
                  aria-expanded={filtersOpen}
                  aria-controls="home-price-filter-panel"
                  className="min-h-[44px] px-3.5 rounded-[4px] bg-surface border border-line-strong hover:border-brand text-ink inline-flex items-center gap-1.5 text-[13.5px] font-medium cursor-pointer transition-colors"
                >
                  <SlidersHorizontal className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  <span>{t.priceFilter}</span>
                  {filtersOpen ? (
                    <ChevronUp className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <label htmlFor="home-sort-select" className="text-[13px] text-muted font-medium whitespace-nowrap">
                    {t.sortBy}:
                  </label>
                  <select
                    id="home-sort-select"
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(e.target.value as "default" | "low-high" | "high-low")
                    }
                    className="min-h-[44px] bg-surface text-[13.5px] font-medium text-ink border border-line-strong rounded-[4px] px-3 focus:outline-none focus:border-brand"
                  >
                    <option value="default">{t.sortDefault}</option>
                    <option value="low-high">{t.priceLowHigh}</option>
                    <option value="high-low">{t.priceHighLow}</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {filtersOpen && MAX_CATALOG_PRICE > 0 && (
            <div
              id="home-price-filter-panel"
              className="bg-surface-2 border border-line rounded-[6px] p-4 space-y-2.5"
            >
              <div className="flex justify-between items-center text-[13.5px]">
                <label htmlFor="home-max-price-range" className="text-ink font-semibold">
                  {t.priceRange}
                </label>
                <span className="text-ink font-bold tabular-nums">
                  {formatPrice(priceRange)}
                </span>
              </div>
              <input
                id="home-max-price-range"
                type="range"
                min={50}
                max={MAX_CATALOG_PRICE}
                step={50}
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full h-1.5 rounded-lg accent-[var(--brand)] cursor-pointer"
              />
            </div>
          )}

          {filteredProducts.length === 0 ? (
            <div className="py-12 px-6 text-center max-w-md mx-auto space-y-4">
              <div className="w-12 h-12 rounded-full bg-surface-2 border border-line flex items-center justify-center mx-auto">
                <Search className="w-5 h-5 text-muted" strokeWidth={1.6} aria-hidden="true" />
              </div>
              <h3 className="text-[17px] font-bold text-ink">
                {t.noSearchResultsTitle}
              </h3>
              <p className="text-[14px] text-muted leading-relaxed">
                {t.noSearchResultsSub}
              </p>
              <button
                type="button"
                onClick={() => {
                  onClearSearch();
                  setPriceRange(MAX_CATALOG_PRICE);
                  setSortBy("default");
                }}
                className="min-h-[44px] px-5 bg-brand hover:bg-brand-600 text-[13.5px] font-semibold rounded-[4px] text-on-brand cursor-pointer transition-colors"
              >
                {t.clearSearch}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 min-[1120px]:grid-cols-4 gap-4 sm:gap-6">
              {filteredProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onAddToCart={onAddToCart}
                  onQuickView={onQuickView}
                  isWishlisted={wishlistIds.has(p.id)}
                  onToggleWishlist={onToggleWishlist}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

function StoreShell() {
  const { t } = useI18n();
  const [theme, setTheme] = useState<StoreTheme>(loadTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove(
      "theme-light",
      "theme-dark",
      "theme-gold",
      "theme-emerald",
      "theme-sapphire",
      "theme-ruby"
    );
    root.classList.add(theme === "dark" ? "theme-dark" : "theme-light");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage restrictions
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const [cartItems, setCartItems] = useState<CartItem[]>(loadGuestCart);
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage restrictions
    }
  }, [cartItems]);

  const [wishlistList, setWishlistList] = useState<string[]>(loadWishlist);
  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistList));
    } catch {
      // Ignore storage restrictions
    }
  }, [wishlistList]);

  const wishlistIds = useMemo(() => new Set(wishlistList), [wishlistList]);
  const wishlistProducts = useMemo(
    () => PRODUCTS.filter((p) => p.status !== "hidden" && wishlistIds.has(p.id)),
    [wishlistIds]
  );

  const hasDeals = useMemo(
    () => PRODUCTS.some((p) => p.status !== "hidden" && (p.discount || 0) > 0),
    []
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [searchCategory, setSearchCategory] = useState("all");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const quickViewTriggerRef = useRef<HTMLButtonElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2000);
  }, []);

  const handleToggleWishlist = useCallback((product: Product) => {
    setWishlistList((prev) =>
      prev.includes(product.id)
        ? prev.filter((id) => id !== product.id)
        : [...prev, product.id]
    );
  }, []);

  const handleOpenQuickView = useCallback(
    (product: Product, triggerEl: HTMLButtonElement | null) => {
      quickViewTriggerRef.current = triggerEl;
      setPreviewProduct(product);
    },
    []
  );

  const handleCloseQuickView = useCallback(() => {
    setPreviewProduct(null);
    const trigger = quickViewTriggerRef.current;
    quickViewTriggerRef.current = null;
    if (trigger) {
      window.setTimeout(() => trigger.focus(), 0);
    }
  }, []);

  const handleAddToCart = useCallback(
    (product: Product, quantity: number = 1, color?: string, size?: string) => {
      if (product.stock <= 0 || product.status === "out_of_stock") return;
      const selectedColor =
        color || (product.colors && product.colors.length > 0 ? product.colors[0] : undefined);
      const selectedSize =
        size || (product.sizes && product.sizes.length > 0 ? product.sizes[0] : undefined);

      setCartItems((prev) => {
        const idx = prev.findIndex(
          (item) =>
            item.product.id === product.id &&
            item.selectedColor === selectedColor &&
            item.selectedSize === selectedSize
        );
        if (idx > -1) {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            quantity: Math.min(next[idx].quantity + quantity, product.stock),
          };
          return next;
        }
        return [
          ...prev,
          {
            product,
            quantity: Math.min(quantity, product.stock),
            selectedColor,
            selectedSize,
          },
        ];
      });

      showToast(t.addedToast);
    },
    [showToast, t.addedToast]
  );

  const handleUpdateQuantity = useCallback(
    (productId: string, quantity: number, color?: string, size?: string) => {
      if (quantity <= 0) {
        setCartItems((prev) =>
          prev.filter(
            (item) =>
              !(
                item.product.id === productId &&
                item.selectedColor === color &&
                item.selectedSize === size
              )
          )
        );
        return;
      }
      setCartItems((prev) =>
        prev.map((item) => {
          if (
            item.product.id === productId &&
            item.selectedColor === color &&
            item.selectedSize === size
          ) {
            return {
              ...item,
              quantity: Math.min(quantity, Math.max(1, item.product.stock)),
            };
          }
          return item;
        })
      );
    },
    []
  );

  const handleRemoveItem = useCallback(
    (productId: string, color?: string, size?: string) => {
      setCartItems((prev) =>
        prev.filter(
          (item) =>
            !(
              item.product.id === productId &&
              item.selectedColor === color &&
              item.selectedSize === size
            )
        )
      );
    },
    []
  );

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  return (
    <div className="min-h-screen flex flex-col justify-between bg-bg text-ink">
      <ScrollHandler />

      <a href="#main-content" className="skip-link">
        {t.skipToContent}
      </a>

      <Header
        onCartClick={() => setIsCartOpen(true)}
        onWishlistClick={() => setIsWishlistOpen(true)}
        cartCount={cartCount}
        wishlistCount={wishlistProducts.length}
        theme={theme}
        onToggleTheme={toggleTheme}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchCategory={searchCategory}
        onSearchCategoryChange={setSearchCategory}
        products={PRODUCTS}
        hasDeals={hasDeals}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 w-full focus:outline-none">
        <Routes>
          <Route
            path="/"
            element={
              <StoreHomePage
                searchQuery={searchQuery}
                searchCategory={searchCategory}
                onClearSearch={() => {
                  setSearchQuery("");
                  setSearchCategory("all");
                }}
                onAddToCart={(p) => handleAddToCart(p, 1)}
                onQuickView={handleOpenQuickView}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
              />
            }
          />
          <Route
            path="/category/:slug"
            element={
              <StoreHomePage
                searchQuery={searchQuery}
                searchCategory={searchCategory}
                onClearSearch={() => {
                  setSearchQuery("");
                  setSearchCategory("all");
                }}
                onAddToCart={(p) => handleAddToCart(p, 1)}
                onQuickView={handleOpenQuickView}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
              />
            }
          />
          <Route
            path="/product/:slug"
            element={
              <ProductPage
                onAddToCart={handleAddToCart}
                onQuickView={handleOpenQuickView}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
              />
            }
          />
          <Route
            path="/cart"
            element={
              <CartPage
                cartItems={cartItems}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
              />
            }
          />
          <Route
            path="/checkout"
            element={
              <CheckoutPage cartItems={cartItems} onClearCart={handleClearCart} />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <AboutAndSocial />
      <Footer hasDeals={hasDeals} />

      {previewProduct && (
        <ProductDetailModal
          product={previewProduct}
          onClose={handleCloseQuickView}
          onAddToCart={handleAddToCart}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        items={wishlistProducts}
        onRemove={(id) =>
          setWishlistList((prev) => prev.filter((itemId) => itemId !== id))
        }
        onAddToCart={(p) => handleAddToCart(p, 1)}
      />

      <Toast message={toastMessage} />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <StoreShell />
      </BrowserRouter>
    </LanguageProvider>
  );
}
