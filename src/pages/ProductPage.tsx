import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { getProductBySlug, PRODUCTS } from "../data/products";
import { Product } from "../types/store";
import { useI18n } from "../utils/i18n";
import { SafeImage } from "../components/SafeImage";
import { ProductCard } from "../components/ProductCard";
import { ArrowRight, Check, ShoppingCart } from "lucide-react";

interface ProductPageProps {
  onAddToCart: (p: Product, quantity: number, color?: string, size?: string) => void;
  onQuickView: (p: Product, triggerEl: HTMLButtonElement | null) => void;
}

export const ProductPage: React.FC<ProductPageProps> = ({
  onAddToCart,
  onQuickView,
}) => {
  const { slug } = useParams<{ slug: string }>();
  const { t, formatPrice } = useI18n();
  const product = slug ? getProductBySlug(slug) : undefined;

  const [selectedColor, setSelectedColor] = useState(product?.colors?.[0] || "");
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setSelectedColor(product?.colors?.[0] || "");
    setSelectedSize(product?.sizes?.[0] || "");
    setQuantity(1);
    setAdded(false);

    if (product) {
      document.title = `${product.nameAr} | القائد ستور`;
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", product.descriptionAr);
    } else {
      document.title = "المنتج غير موجود | القائد ستور";
    }
  }, [product]);

  if (!product) {
    return (
      <section className="py-16 text-center space-y-5 max-w-lg mx-auto">
        <h1 className="text-2xl font-extrabold text-white">المنتج غير موجود</h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          يبدو أن الرابط الذي فتحته غير متاح أو تم إزالة المنتج.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-[#070b12] text-sm font-bold transition"
        >
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
          <span>العودة للرئيسية</span>
        </Link>
      </section>
    );
  }

  const related = PRODUCTS.filter(
    (p) =>
      p.status !== "hidden" &&
      p.categorySlug === product.categorySlug &&
      p.id !== product.id
  ).slice(0, 4);

  const handleAdd = () => {
    onAddToCart(product, quantity, selectedColor, selectedSize);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div className="space-y-14 py-6">
      {/* Breadcrumb */}
      <nav aria-label="مسار التنقل" className="text-sm text-slate-300 flex flex-wrap items-center gap-2">
        <Link to="/" className="hover:text-[#f59e0b] transition">
          الرئيسية
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          to={`/category/${product.categorySlug}`}
          className="hover:text-[#f59e0b] transition"
        >
          {product.category === "Electronics"
            ? t.electronics
            : product.category === "Fashion"
            ? t.fashion
            : product.category === "Accessories"
            ? t.accessories
            : t.general}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-white font-semibold">{product.nameAr}</span>
      </nav>

      {/* Main Product Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-slate-800 bg-[#0b1019]">
          <SafeImage
            src={product.image}
            alt={product.nameAr}
            width={640}
            height={640}
            eager
            fetchPriority="high"
            className="w-full aspect-square object-cover"
          />
        </div>

        <div className="lg:col-span-6 space-y-6 text-right">
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {product.nameAr}
            </h1>
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl font-extrabold text-[#f59e0b] font-mono">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-base text-slate-400 line-through font-mono">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {product.descriptionAr}
            </p>
          </div>

          {product.colors && product.colors.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-bold text-slate-100">
                {t.color}: <span className="text-[#f59e0b]">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    aria-pressed={selectedColor === color}
                    className={`px-4 py-2 rounded-xl border text-sm font-bold transition cursor-pointer ${
                      selectedColor === color
                        ? "bg-[#f59e0b] text-[#070b12] border-[#f59e0b]"
                        : "bg-slate-950 border-slate-700 text-slate-200 hover:border-slate-500"
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.sizes && product.sizes.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-bold text-slate-100">
                {t.size}: <span className="text-[#f59e0b]">{selectedSize}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    aria-pressed={selectedSize === size}
                    className={`min-w-11 h-11 px-3 rounded-xl border text-sm font-bold font-mono transition cursor-pointer ${
                      selectedSize === size
                        ? "bg-[#f59e0b] text-[#070b12] border-[#f59e0b]"
                        : "bg-slate-950 border-slate-700 text-slate-200 hover:border-slate-500"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.stock > 0 ? (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="inline-flex items-center gap-3 bg-slate-950 border border-slate-700 rounded-xl px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="تقليل الكمية"
                  className="w-9 h-9 rounded-lg hover:bg-slate-800 text-white font-bold cursor-pointer"
                >
                  −
                </button>
                <span className="text-sm font-mono font-bold text-white min-w-6 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="زيادة الكمية"
                  className="w-9 h-9 rounded-lg hover:bg-slate-800 text-white font-bold cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className={`flex-1 min-w-[200px] py-3.5 px-6 rounded-xl text-sm font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                  added
                    ? "bg-emerald-500 text-[#070b12]"
                    : "bg-[#f59e0b] hover:bg-amber-400 text-[#070b12]"
                }`}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>{t.addedToCart}</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                    <span>{t.addToCart}</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="py-3 px-4 rounded-xl bg-red-950/40 border border-red-800 text-red-200 text-sm font-bold text-center">
              {t.outOfStock}
            </div>
          )}

          {product.specsAr.length > 0 && (
            <div className="pt-5 border-t border-slate-800 space-y-3">
              <h2 className="text-base font-bold text-white">{t.specs}</h2>
              <ul className="space-y-2">
                {product.specsAr.map((spec, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-200 bg-[#0b1019] p-3 rounded-xl border border-slate-800"
                  >
                    <Check
                      className="w-4 h-4 text-[#f59e0b] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="space-y-5 pt-8 border-t border-slate-800">
          <h2 id="related-heading" className="text-xl font-extrabold text-white">
            منتجات مشابهة
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onAddToCart={(item) => onAddToCart(item, 1)}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
