import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Product } from "../types/store";
import { useI18n } from "../utils/i18n";
import { SafeImage } from "./SafeImage";
import { ShoppingCart, Check, Heart, Star } from "lucide-react";

interface ProductCardProps {
  product: Product;
  onAddToCart: (p: Product) => void;
  onQuickView: (p: Product, triggerEl: HTMLButtonElement | null) => void;
  isWishlisted: boolean;
  onToggleWishlist: (p: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onQuickView,
  isWishlisted,
  onToggleWishlist,
}) => {
  const { t, language, formatAmount } = useI18n();
  const [isAdded, setIsAdded] = useState(false);

  const title = language === "ar" ? product.nameAr : product.nameEn;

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

  const handleAdd = () => {
    onAddToCart(product);
    setIsAdded(true);
    window.setTimeout(() => setIsAdded(false), 1400);
  };

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) * 100
        )
      : product.discount || 0;

  const outOfStock = product.stock === 0 || product.status === "out_of_stock";

  return (
    <article className="group bg-surface border border-line rounded-[14px] card-shadow card-shadow-hover transition-shadow overflow-hidden flex flex-col h-full">
      {/* Square Media */}
      <div className="relative aspect-square w-full bg-surface-3 overflow-hidden">
        <Link
          to={`/product/${product.slug}`}
          className="block w-full h-full"
          aria-label={title}
        >
          <SafeImage
            src={product.image}
            alt={title}
            width={640}
            height={640}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        </Link>

        {/* Discount Badge — top-start */}
        {discountPercent > 0 && (
          <span className="absolute top-2.5 start-2.5 px-2 py-1 rounded-[7px] bg-sale text-on-sale text-[11.5px] font-bold leading-none tabular-nums pointer-events-none">
            {language === "ar"
              ? `${t.discountBadgePrefix} ${discountPercent}%`
              : `-${discountPercent}%`}
          </span>
        )}

        {/* Best Seller Badge — bottom-start */}
        {product.isTrending && (
          <span className="absolute bottom-2.5 start-2.5 px-2 py-1 rounded-[7px] bg-brand text-on-brand text-[11.5px] font-bold leading-none pointer-events-none">
            {t.bestSellerBadge}
          </span>
        )}

        {/* Wishlist Heart — top-end (44x44 accessible target with crisp 34px white circle) */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product)}
          aria-label={
            isWishlisted
              ? `${t.removeWishlist}: ${title}`
              : `${t.addWishlist}: ${title}`
          }
          aria-pressed={isWishlisted}
          className="absolute top-1 end-1 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full cursor-pointer"
        >
          <span className="w-[34px] h-[34px] rounded-full bg-white text-[#0F172A] border border-[#E3E7EE] flex items-center justify-center card-shadow transition-colors hover:border-[#C81E1E]">
            <Heart
              className={`w-[18px] h-[18px] ${
                isWishlisted ? "fill-[#C81E1E] text-[#C81E1E]" : ""
              }`}
              strokeWidth={1.7}
              aria-hidden="true"
            />
          </span>
        </button>
      </div>

      {/* Body */}
      <div className="p-3 sm:p-3.5 flex-1 flex flex-col gap-2.5 text-start">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-semibold text-muted truncate">
              {categoryLabel()}
            </span>
            <button
              type="button"
              onClick={(e) => onQuickView(product, e.currentTarget)}
              className="text-[11.5px] font-semibold text-brand-text hover:underline shrink-0 cursor-pointer"
            >
              {t.quickView}
            </button>
          </div>

          <h3 className="text-[14.5px] leading-[1.55] font-bold text-ink line-clamp-2 min-h-[45px]">
            <Link
              to={`/product/${product.slug}`}
              className="hover:text-brand-text transition-colors"
            >
              {title}
            </Link>
          </h3>

          {/* Rating Row — render review count ONLY when > 0 */}
          <div className="flex items-center gap-1.5 text-[12px]">
            <div className="flex items-center gap-0.5" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`w-3.5 h-3.5 ${
                    n <= Math.round(product.rating)
                      ? "fill-star text-star"
                      : "text-line-strong"
                  }`}
                  strokeWidth={1.6}
                />
              ))}
            </div>
            <span className="font-bold text-ink tabular-nums">
              {product.rating.toFixed(1)}
            </span>
            {product.reviewsCount > 0 && (
              <span className="text-muted tabular-nums">
                ({product.reviewsCount})
              </span>
            )}
          </div>
        </div>

        <div className="mt-auto space-y-2.5 pt-1">
          {/* Price Row */}
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-[20px] leading-none font-extrabold text-ink tabular-nums">
              {formatAmount(product.price)}{" "}
              <span className="text-[12px] font-semibold text-muted">
                {t.currencyUnit}
              </span>
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-[12.5px] text-muted line-through tabular-nums">
                {formatAmount(product.originalPrice)} {t.currencyUnit}
              </span>
            )}
          </div>

          {/* Full-width Always-Visible Add to Cart Button */}
          {outOfStock ? (
            <div className="w-full min-h-[44px] rounded-[11px] bg-danger-bg text-danger text-[13.5px] font-bold flex items-center justify-center">
              {t.outOfStock}
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className={`w-full min-h-[44px] px-3 rounded-[11px] text-[13.5px] font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                isAdded
                  ? "bg-ok text-on-ok"
                  : "bg-brand hover:bg-brand-600 text-on-brand"
              }`}
            >
              {isAdded ? (
                <>
                  <Check className="w-[18px] h-[18px]" strokeWidth={2.2} aria-hidden="true" />
                  <span>{t.addedToCart}</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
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
