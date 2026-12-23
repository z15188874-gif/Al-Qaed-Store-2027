import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { getProductBySlug, PRODUCTS } from "../data/products";
import { Product } from "../types/store";
import { useI18n } from "../utils/i18n";
import { setPageSeo } from "../utils/seo";
import { SafeImage } from "../components/SafeImage";
import { ProductCard } from "../components/ProductCard";
import { ArrowRight, ArrowLeft, Check, ShoppingCart, Heart, Star } from "lucide-react";

interface ProductPageProps {
  onAddToCart: (p: Product, quantity: number, color?: string, size?: string) => void;
  onQuickView: (p: Product, triggerEl: HTMLButtonElement | null) => void;
  wishlistIds: Set<string>;
  onToggleWishlist: (p: Product) => void;
}

export const ProductPage: React.FC<ProductPageProps> = ({
  onAddToCart,
  onQuickView,
  wishlistIds,
  onToggleWishlist,
}) => {
  const { slug } = useParams<{ slug: string }>();
  const { t, language, dir, formatAmount } = useI18n();
  const product = slug ? getProductBySlug(slug) : undefined;
  const BackIcon = dir === "rtl" ? ArrowRight : ArrowLeft;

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
      setPageSeo({
        title: `${language === "ar" ? product.nameAr : product.nameEn} | ${t.appName}`,
        description:
          language === "ar" ? product.descriptionAr : product.descriptionEn,
        path: `/product/${product.slug}`,
        ogImage: product.image,
      });
    } else {
      setPageSeo({
        title: `${t.productNotFoundTitle} | ${t.appName}`,
        description: t.productNotFoundSub,
        path: slug ? `/product/${slug}` : "/product",
        noindex: true,
      });
    }
  }, [product, slug, language, t]);

  if (!product) {
    return (
      <section className="store-container py-16 text-center space-y-5 max-w-lg mx-auto">
        <h1 className="text-[28px] font-extrabold text-ink">
          {t.productNotFoundTitle}
        </h1>
        <p className="text-[14.5px] text-muted leading-relaxed">
          {t.productNotFoundSub}
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-[11px] bg-brand hover:bg-brand-600 text-on-brand text-[14px] font-bold transition-colors"
        >
          <BackIcon className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
          <span>{t.goHome}</span>
        </Link>
      </section>
    );
  }

  const title = language === "ar" ? product.nameAr : product.nameEn;
  const description =
    language === "ar" ? product.descriptionAr : product.descriptionEn;
  const specs = language === "ar" ? product.specsAr : product.specsEn;
  const categoryName =
    product.category === "Electronics"
      ? t.electronics
      : product.category === "Fashion"
      ? t.fashion
      : product.category === "Accessories"
      ? t.accessories
      : t.general;

  const related = PRODUCTS.filter(
    (p) =>
      p.status !== "hidden" &&
      p.categorySlug === product.categorySlug &&
      p.id !== product.id
  ).slice(0, 4);

  const isWishlisted = wishlistIds.has(product.id);

  const handleAdd = () => {
    onAddToCart(product, quantity, selectedColor, selectedSize);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="store-container py-6 space-y-[30px] sm:space-y-[44px]">
      {/* Breadcrumb */}
      <nav
        aria-label="breadcrumb"
        className="text-[13px] text-muted flex flex-wrap items-center gap-2"
      >
        <Link to="/" className="hover:text-brand-text transition-colors">
          {t.home}
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          to={`/category/${product.categorySlug}`}
          className="hover:text-brand-text transition-colors"
        >
          {categoryName}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink font-semibold">{title}</span>
      </nav>

      {/* Main Product Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start bg-surface border border-line rounded-[20px] p-5 sm:p-8 card-shadow">
        <div className="lg:col-span-6 rounded-[14px] overflow-hidden border border-line bg-surface-3">
          <SafeImage
            src={product.image}
            alt={title}
            width={640}
            height={640}
            eager
            fetchPriority="high"
            className="w-full aspect-square object-cover"
          />
        </div>

        <div className="lg:col-span-6 space-y-5 text-start">
          <div className="space-y-2.5">
            <span className="text-[12.5px] font-bold text-brand-text">
              {categoryName}
            </span>
            <h1 className="text-[24px] sm:text-[32px] font-extrabold text-ink leading-[1.25]">
              {title}
            </h1>

            {/* Rating (review count shown only when > 0) */}
            <div className="flex items-center gap-1.5 text-[13.5px]">
              <div className="flex items-center gap-0.5" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-4 h-4 ${
                      n <= Math.round(product.rating)
                        ? "fill-star text-star"
                        : "text-line-strong"
                    }`}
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

            <div className="flex items-baseline gap-3 flex-wrap pt-1">
              <span className="text-[30px] font-extrabold text-ink tabular-nums leading-none">
                {formatAmount(product.price)}{" "}
                <span className="text-[15px] font-semibold text-muted">
                  {t.currencyUnit}
                </span>
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-[16px] text-muted line-through tabular-nums">
                  {formatAmount(product.originalPrice)} {t.currencyUnit}
                </span>
              )}
            </div>

            <p className="text-[15px] text-muted leading-relaxed pt-1">
              {description}
            </p>
          </div>

          {product.colors && product.colors.length > 0 && (
            <div className="space-y-2">
              <p className="text-[13.5px] font-bold text-ink">
                {t.color}: <span className="text-brand-text">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    aria-pressed={selectedColor === color}
                    className={`min-h-[44px] px-4 rounded-[11px] border text-[13.5px] font-bold transition-colors cursor-pointer ${
                      selectedColor === color
                        ? "bg-brand text-on-brand border-brand"
                        : "bg-surface-2 border-line-strong text-ink hover:border-brand"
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
              <p className="text-[13.5px] font-bold text-ink">
                {t.size}: <span className="text-brand-text">{selectedSize}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    aria-pressed={selectedSize === size}
                    className={`min-w-[46px] min-h-[44px] px-3 rounded-[11px] border text-[13.5px] font-bold tabular-nums transition-colors cursor-pointer ${
                      selectedSize === size
                        ? "bg-brand text-on-brand border-brand"
                        : "bg-surface-2 border-line-strong text-ink hover:border-brand"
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
              <div className="inline-flex items-center bg-surface-2 border border-line-strong rounded-[11px]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label={t.decreaseQty}
                  className="min-w-[44px] min-h-[46px] rounded-s-[11px] hover:bg-surface text-ink font-bold cursor-pointer"
                >
                  −
                </button>
                <span className="text-[14.5px] font-bold text-ink min-w-[30px] text-center tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label={t.increaseQty}
                  className="min-w-[44px] min-h-[46px] rounded-e-[11px] hover:bg-surface text-ink font-bold cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className={`flex-1 min-w-[200px] min-h-[46px] px-6 rounded-[11px] text-[14.5px] font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                  added
                    ? "bg-ok text-on-ok"
                    : "bg-brand hover:bg-brand-600 text-on-brand"
                }`}
              >
                {added ? (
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

              <button
                type="button"
                onClick={() => onToggleWishlist(product)}
                aria-label={isWishlisted ? t.removeWishlist : t.addWishlist}
                aria-pressed={isWishlisted}
                className="min-w-[46px] min-h-[46px] rounded-[11px] border border-line-strong bg-surface-2 hover:border-sale flex items-center justify-center cursor-pointer transition-colors"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isWishlisted ? "fill-sale text-sale" : "text-ink"
                  }`}
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
              </button>
            </div>
          ) : (
            <div className="min-h-[46px] px-4 rounded-[11px] bg-danger-bg text-danger text-[14px] font-bold flex items-center justify-center">
              {t.outOfStock}
            </div>
          )}

          {specs.length > 0 && (
            <div className="pt-5 border-t border-line space-y-3">
              <h2 className="text-[16px] font-extrabold text-ink">{t.specs}</h2>
              <ul className="space-y-2">
                {specs.map((spec, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-[14px] text-muted bg-surface-2 px-3.5 py-2.5 rounded-[11px] border border-line"
                  >
                    <Check
                      className="w-4 h-4 text-brand-text shrink-0 mt-1"
                      strokeWidth={2}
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

      {/* Related Products */}
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="space-y-4">
          <h2 id="related-heading" className="text-[23px] font-extrabold text-ink">
            {t.relatedProducts}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 min-[1120px]:grid-cols-4 gap-[10px] sm:gap-4">
            {related.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onAddToCart={(item) => onAddToCart(item, 1)}
                onQuickView={onQuickView}
                isWishlisted={wishlistIds.has(p.id)}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
