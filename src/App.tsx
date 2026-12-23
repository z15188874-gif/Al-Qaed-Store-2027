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
import {
  PRODUCTS,
  CATEGORIES,
  getCategoryBySlug,
} from "./data/products";
import { Product, CartItem } from "./types/store";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { ProductCard } from "./components/ProductCard";
import { ProductDetailModal } from "./components/ProductDetailModal";
import { CartDrawer } from "./components/CartDrawer";
import { AboutAndSocial } from "./components/AboutAndSocial";
import { Footer } from "./components/Footer";
import { ProductPage } from "./pages/ProductPage";
import { CartPage } from "./pages/CartPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import {
  SlidersHorizontal,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Search,
} from "lucide-react";

const CART_STORAGE_KEY = "alqaed_cart_items";
const THEME_STORAGE_KEY = "alqaed-theme";
const VALID_THEMES = new Set(["gold", "emerald", "sapphire", "ruby"]);
const MAX_CATALOG_PRICE = Math.max(
  ...PRODUCTS.map((p) => p.price),
  3500
);

function loadGuestCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    // Rehydrate strictly against the canonical static catalog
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

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

const FAQS = [
  {
    q: "كيف تتم عملية الطلب والدفع؟",
    a: "أضف المنتجات التي تريدها إلى سلة التسوق ثم انتقل لصفحة إتمام الطلب وأدخل بيانات التوصيل. الدفع متاح عند الاستلام فقط دون الحاجة لإنشاء حساب أو إدخال بيانات بطاقة بنكية.",
  },
  {
    q: "كيف يتم تحديد تكلفة وموعد الشحن؟",
    a: "تكلفة الشحن وموعد التوصيل يتم تأكيدهما معك مباشرة حسب المحافظة والعنوان قبل إرسال الطلب.",
  },
  {
    q: "ماذا عن سياسة الاستبدال أو الاسترجاع والضمان؟",
    a: "يتم توضيح وتأكيد شروط الاستبدال والاسترجاع والضمان لكل منتج مباشرة عند تأكيد طلبك.",
  },
];

interface StoreHomePageProps {
  searchQuery: string;
  onClearSearch: () => void;
  onAddToCart: (p: Product) => void;
  onQuickView: (p: Product, triggerEl: HTMLButtonElement | null) => void;
}

const StoreHomePage: React.FC<StoreHomePageProps> = ({
  searchQuery,
  onClearSearch,
  onAddToCart,
  onQuickView,
}) => {
  const { slug } = useParams<{ slug?: string }>();
  const { t, formatPrice } = useI18n();
  const activeCategory = slug ? getCategoryBySlug(slug) : undefined;

  const [sortBy, setSortBy] = useState<"default" | "low-high" | "high-low" | "rating">("default");
  const [priceRange, setPriceRange] = useState<number>(MAX_CATALOG_PRICE);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  useEffect(() => {
    if (slug && !activeCategory) {
      document.title = "القسم غير موجود | القائد ستور";
      return;
    }
    if (activeCategory) {
      document.title = `${activeCategory.labelAr} | القائد ستور`;
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", activeCategory.descriptionAr);
    } else {
      document.title = "القائد ستور | إلكترونيات وساعات وإكسسوارات وأزياء";
      const meta = document.querySelector('meta[name="description"]');
      if (meta) {
        meta.setAttribute(
          "content",
          "تصفح تشكيلة القائد ستور من الإلكترونيات والساعات والإكسسوارات والأزياء. أضف منتجاتك للسلة واطلب بسهولة بنظام الدفع عند الاستلام."
        );
      }
    }
  }, [slug, activeCategory]);

  const filteredProducts = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (p.status === "hidden") return false;
      if (activeCategory && p.categorySlug !== activeCategory.slug) return false;
      if (p.price > priceRange) return false;
      if (!term) return true;
      return (
        p.nameAr.toLowerCase().includes(term) ||
        p.nameEn.toLowerCase().includes(term) ||
        p.descriptionAr.toLowerCase().includes(term)
      );
    });

    const sorted = [...list];
    if (sortBy === "low-high") sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === "high-low") sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [activeCategory, searchQuery, priceRange, sortBy]);

  if (slug && !activeCategory) {
    return <NotFoundPage />;
  }

  return (
    <div className="space-y-10 pb-10">
      {!activeCategory && (
        <Hero
          onShopNowClick={() => {
            document
              .getElementById("products-grid")
              ?.scrollIntoView({ behavior: "smooth" });
          }}
          onExploreDealsClick={() => {
            setSortBy("rating");
            document
              .getElementById("products-grid")
              ?.scrollIntoView({ behavior: "smooth" });
          }}
        />
      )}

      {activeCategory && (
        <section className="pt-6 space-y-2 text-right">
          <nav aria-label="مسار التنقل" className="text-sm text-slate-300 flex items-center gap-2">
            <Link to="/" className="hover:text-[#f59e0b] transition">
              الرئيسية
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-semibold">{activeCategory.labelAr}</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            {activeCategory.labelAr}
          </h1>
          <p className="text-sm text-slate-300">{activeCategory.descriptionAr}</p>
        </section>
      )}

      {/* Category Filter Links */}
      <nav
        aria-label="تصفية حسب القسم"
        className="flex flex-wrap items-center gap-2"
      >
        <Link
          to="/"
          className={`px-4 py-2 rounded-xl text-sm font-bold border transition ${
            !activeCategory
              ? "bg-[#f59e0b] text-[#070b12] border-[#f59e0b]"
              : "bg-[#0b1019] text-slate-200 border-slate-700 hover:border-[#f59e0b]/50"
          }`}
        >
          {t.allCategories}
        </Link>
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory?.slug === cat.slug;
          return (
            <Link
              key={cat.slug}
              to={`/category/${cat.slug}`}
              className={`px-4 py-2 rounded-xl text-sm font-bold border transition ${
                isActive
                  ? "bg-[#f59e0b] text-[#070b12] border-[#f59e0b]"
                  : "bg-[#0b1019] text-slate-200 border-slate-700 hover:border-[#f59e0b]/50"
              }`}
            >
              {cat.labelAr}
            </Link>
          );
        })}
      </nav>

      {/* Filter & Sort Bar */}
      <div className="w-full bg-[#0b1019] p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#f59e0b]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-100">خيارات التصفية والترتيب</h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              aria-expanded={filtersOpen}
              aria-controls="price-filter-panel"
              className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 hover:border-[#f59e0b]/50 text-slate-100 transition flex items-center gap-1.5 text-sm font-semibold cursor-pointer"
            >
              <span>تصفية بالسعر</span>
              {filtersOpen ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-sm text-slate-200 font-semibold">
                {t.sortBy}:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as "default" | "low-high" | "high-low" | "rating"
                  )
                }
                className="bg-slate-950 text-sm text-slate-100 border border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:border-[#f59e0b]"
              >
                <option value="default">الافتراضي</option>
                <option value="low-high">{t.priceLowHigh}</option>
                <option value="high-low">{t.priceHighLow}</option>
                <option value="rating">{t.ratingHighLow}</option>
              </select>
            </div>
          </div>
        </div>

        {filtersOpen && (
          <div id="price-filter-panel" className="pt-4 border-t border-slate-800 space-y-2.5">
            <div className="flex justify-between items-center text-sm">
              <label htmlFor="max-price-range" className="text-slate-200 font-semibold">
                {t.priceRange}
              </label>
              <span className="text-[#f59e0b] font-mono font-bold">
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
              className="w-full h-2 rounded-lg bg-slate-800 accent-amber-500 cursor-pointer"
            />
          </div>
        )}
      </div>

      {/* Product Grid */}
      <section
        id="products-grid"
        aria-labelledby="catalog-heading"
        className="space-y-5 scroll-mt-24"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#f59e0b]" aria-hidden="true" />
            <h2 id="catalog-heading" className="text-xl sm:text-2xl font-extrabold text-white">
              {activeCategory ? activeCategory.labelAr : t.featuredProducts}
            </h2>
            <span className="text-xs font-mono font-bold text-[#f59e0b] bg-[#f59e0b]/12 px-2.5 py-1 rounded-full border border-[#f59e0b]/30">
              {filteredProducts.length} منتج
            </span>
          </div>

          {searchQuery.trim() && (
            <button
              type="button"
              onClick={onClearSearch}
              className="text-xs font-bold text-slate-200 bg-slate-900 border border-slate-700 hover:border-[#f59e0b] px-3 py-1.5 rounded-xl cursor-pointer transition"
            >
              مسح البحث: «{searchQuery.trim()}» ✕
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-[#0b1019] border border-dashed border-slate-700 max-w-md mx-auto space-y-3">
            <Search className="w-10 h-10 text-slate-400 mx-auto" aria-hidden="true" />
            <h3 className="text-base font-bold text-white">
              لا توجد منتجات مطابقة
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              جرّب تعديل كلمة البحث أو رفع الحد الأقصى للسعر.
            </p>
            <button
              type="button"
              onClick={() => {
                onClearSearch();
                setPriceRange(MAX_CATALOG_PRICE);
                setSortBy("default");
              }}
              className="px-5 py-2.5 bg-[#f59e0b] hover:bg-amber-400 text-sm font-bold rounded-xl text-[#070b12] cursor-pointer transition"
            >
              إعادة ضبط التصفية
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onAddToCart={onAddToCart}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        )}
      </section>

      {/* Honest FAQ */}
      <section aria-labelledby="faq-heading" className="pt-10 max-w-4xl mx-auto space-y-5">
        <div className="text-center space-y-1">
          <p className="text-xs font-bold text-[#f59e0b]">معلومات مهمة</p>
          <h2 id="faq-heading" className="text-2xl font-extrabold text-white">
            الأسئلة الشائعة
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isExpanded = expandedFaq === idx;
            const panelId = `faq-panel-${idx}`;
            return (
              <div
                key={faq.q}
                className="rounded-2xl bg-[#0b1019] border border-slate-800 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  className="w-full p-5 text-right font-bold text-sm sm:text-base text-slate-100 hover:text-white flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-[#f59e0b] shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#f59e0b] shrink-0" aria-hidden="true" />
                  )}
                </button>
                {isExpanded && (
                  <div
                    id={panelId}
                    className="px-5 pb-5 text-sm text-slate-200 leading-relaxed border-t border-slate-800 pt-3"
                  >
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

function StoreShell() {
  const { t } = useI18n();
  const [activeTheme, setActiveTheme] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved && VALID_THEMES.has(saved) ? saved : "gold";
    } catch {
      return "gold";
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("theme-gold", "theme-emerald", "theme-sapphire", "theme-ruby");
    root.classList.add(`theme-${activeTheme}`);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, activeTheme);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, [activeTheme]);

  const [cartItems, setCartItems] = useState<CartItem[]>(loadGuestCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage errors
    }
  }, [cartItems]);

  const [searchQuery, setSearchQuery] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);
  const quickViewTriggerRef = useRef<HTMLButtonElement | null>(null);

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
    },
    []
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
    <div className="min-h-screen flex flex-col justify-between text-slate-100">
      <ScrollToTop />

      <a href="#main-content" className="skip-link">
        {t.skipToContent}
      </a>

      <Header
        onCartClick={() => setIsCartOpen(true)}
        cartCount={cartCount}
        activeTheme={activeTheme}
        onChangeTheme={setActiveTheme}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        products={PRODUCTS}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="max-w-7xl mx-auto px-4 sm:px-6 flex-1 w-full focus:outline-none"
      >
        <Routes>
          <Route
            path="/"
            element={
              <StoreHomePage
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery("")}
                onAddToCart={(p) => handleAddToCart(p, 1)}
                onQuickView={handleOpenQuickView}
              />
            }
          />
          <Route
            path="/category/:slug"
            element={
              <StoreHomePage
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery("")}
                onAddToCart={(p) => handleAddToCart(p, 1)}
                onQuickView={handleOpenQuickView}
              />
            }
          />
          <Route
            path="/product/:slug"
            element={
              <ProductPage
                onAddToCart={handleAddToCart}
                onQuickView={handleOpenQuickView}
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
      <Footer />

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
