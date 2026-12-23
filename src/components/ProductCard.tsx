import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Product } from "../types/store";
import { useI18n } from "../utils/i18n";
import { SafeImage } from "./SafeImage";
import { ShoppingCart, Eye, Check, Sparkles } from "lucide-react";

interface ProductCardProps {
  product: Product;
  onAddToCart: (p: Product) => void;
  onQuickView: (p: Product, triggerEl: HTMLButtonElement | null) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onQuickView,
}) => {
  const { t, formatPrice } = useI18n();
  const [isAdded, setIsAdded] = useState(false);

  const categoryLabel = () => {
    switch (product.category) {
      case "Electronics":
        return t.electronics;
      case "Fashion":
        return t.fashion;
      case "Accessories":
        return t.accessories;
      case "General":
        return t.general;
    }
  };

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onAddToCart(product);
    setIsAdded(true);
    window.setTimeout(() => setIsAdded(false), 1600);
  };

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) * 100
        )
      : product.discount || 0;

  return (
    <article className="group relative rounded-2xl bg-[#0b1019] border border-slate-800 hover:border-[#f59e0b]/45 overflow-hidden flex flex-col justify-between h-full transition-colors duration-200">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start pointer-events-none">
        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-950/90 text-slate-100 border border-slate-700">
          {categoryLabel()}
        </span>
        {discountPercent > 0 && (
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#f59e0b] text-[#070b12]">
            خصم {discountPercent}%
          </span>
        )}
      </div>

      {product.isFeatured && (
        <div
          className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-slate-950/90 text-[#f59e0b] border border-[#f59e0b]/35 pointer-events-none"
          title="منتج مميز"
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
        </div>
      )}

      {/* Image */}
      <Link
        to={`/product/${product.slug}`}
        className="block relative aspect-square w-full bg-slate-950 overflow-hidden"
        aria-label={`عرض تفاصيل ${product.nameAr}`}
      >
        <SafeImage
          src={product.image}
          alt={product.nameAr}
          width={640}
          height={640}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
      </Link>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-white leading-snug line-clamp-1">
            <Link
              to={`/product/${product.slug}`}
              className="hover:text-[#f59e0b] transition"
            >
              {product.nameAr}
            </Link>
          </h3>

          <p className="text-sm text-slate-300 line-clamp-2 leading-relaxed">
            {product.descriptionAr}
          </p>
        </div>

        <div className="space-y-3 pt-3 border-t border-slate-800">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-base font-extrabold text-[#f59e0b] font-mono">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-slate-400 line-through font-mono">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={(e) => onQuickView(product, e.currentTarget)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:text-[#f59e0b] hover:border-[#f59e0b]/40 text-xs font-semibold transition cursor-pointer shrink-0"
              aria-label={`معاينة سريعة: ${product.nameAr}`}
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>معاينة</span>
            </button>
          </div>

          {product.stock === 0 || product.status === "out_of_stock" ? (
            <div className="w-full py-2.5 rounded-xl bg-red-950/40 border border-red-800/50 text-red-200 text-sm font-bold text-center">
              {t.outOfStock}
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className={`w-full py-2.5 px-4 rounded-xl text-sm font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                isAdded
                  ? "bg-emerald-500 text-[#070b12]"
                  : "bg-[#f59e0b] hover:bg-amber-400 text-[#070b12]"
              }`}
            >
              {isAdded ? (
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
          )}
        </div>
      </div>
    </article>
  );
};
