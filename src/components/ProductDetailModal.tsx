import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Product } from "../types/store";
import { useI18n } from "../utils/i18n";
import { SafeImage } from "./SafeImage";
import { X, Check, ShoppingCart, ExternalLink } from "lucide-react";

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (p: Product, quantity: number, color?: string, size?: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const { t, language, formatAmount, getVariantLabel } = useI18n();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || "");
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || "");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedColor(product.colors?.[0] || "");
    setSelectedSize(product.sizes?.[0] || "");
    setQuantity(1);
  }, [product.id, product.colors, product.sizes]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (e.shiftKey) {
          if (active === first || !dialogRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (active === last || !dialogRef.current.contains(active)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const titleId = `quickview-title-${product.id}`;
  const title = language === "ar" ? product.nameAr : product.nameEn;
  const description = language === "ar" ? product.descriptionAr : product.descriptionEn;
  const specs = language === "ar" ? product.specsAr : product.specsEn;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/55"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-3xl max-h-[90dvh] rounded-[20px] border border-line bg-surface text-ink card-shadow flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-line bg-surface shrink-0">
          <h2 id={titleId} className="text-[17px] font-extrabold text-ink truncate">
            {title}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-w-[44px] min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-[11px] bg-surface-2 border border-line text-ink hover:border-brand text-[13.5px] font-bold transition-colors cursor-pointer shrink-0"
          >
            <X className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
            <span>{t.close}</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="w-full rounded-[14px] overflow-hidden border border-line bg-surface-3">
              <SafeImage
                src={product.image}
                alt={title}
                width={640}
                height={640}
                eager
                className="w-full aspect-square object-cover"
              />
            </div>

            <div className="space-y-4 text-start">
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <span className="text-[24px] font-extrabold text-ink tabular-nums">
                  {formatAmount(product.price)}{" "}
                  <span className="text-[13px] font-semibold text-muted">
                    {t.currencyUnit}
                  </span>
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-[14px] text-muted line-through tabular-nums">
                    {formatAmount(product.originalPrice)} {t.currencyUnit}
                  </span>
                )}
              </div>

              <p className="text-[14.5px] text-muted leading-relaxed">
                {description}
              </p>

              {/* Colors */}
              {product.colors && product.colors.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[13px] font-bold text-ink">
                    {t.color}:{" "}
                    <span className="text-brand-text">
                      {getVariantLabel(selectedColor)}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        aria-pressed={selectedColor === color}
                        className={`min-h-[44px] px-3.5 rounded-[11px] border text-[13px] font-bold transition-colors cursor-pointer ${
                          selectedColor === color
                            ? "bg-brand text-on-brand border-brand"
                            : "bg-surface-2 border-line-strong text-ink hover:border-brand"
                        }`}
                      >
                        {getVariantLabel(color)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[13px] font-bold text-ink">
                    {t.size}: <span className="text-brand-text">{selectedSize}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        aria-pressed={selectedSize === size}
                        className={`min-w-[44px] min-h-[44px] px-3 rounded-[11px] border text-[13px] font-bold tabular-nums transition-colors cursor-pointer ${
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

              {/* Quantity */}
              {product.stock > 0 && (
                <div className="space-y-2">
                  <p className="text-[13px] font-bold text-ink">{t.quantity}</p>
                  <div className="inline-flex items-center gap-2 bg-surface-2 border border-line-strong rounded-[11px] p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label={t.decreaseQty}
                      className="min-w-[44px] min-h-[44px] rounded-[9px] hover:bg-surface text-ink font-bold cursor-pointer"
                    >
                      −
                    </button>
                    <span className="text-[14.5px] font-bold text-ink min-w-[28px] text-center tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      aria-label={t.increaseQty}
                      className="min-w-[44px] min-h-[44px] rounded-[9px] hover:bg-surface text-ink font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Specs */}
              {specs.length > 0 && (
                <div className="pt-3 border-t border-line space-y-2">
                  <h3 className="text-[13.5px] font-bold text-ink">{t.specs}</h3>
                  <ul className="space-y-1.5">
                    {specs.map((spec, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-[13.5px] text-muted"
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
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-6 py-3.5 border-t border-line bg-surface shrink-0">
          <div className="flex items-center gap-2 flex-1 min-w-[220px]">
            {product.stock > 0 ? (
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, quantity, selectedColor, selectedSize);
                  onClose();
                }}
                className="flex-1 min-h-[44px] px-4 rounded-[11px] bg-brand hover:bg-brand-600 text-on-brand text-[14px] font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingCart className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
                <span>{t.addToCart}</span>
              </button>
            ) : (
              <span className="flex-1 min-h-[44px] px-4 rounded-[11px] bg-danger-bg text-danger text-[14px] font-bold flex items-center justify-center">
                {t.outOfStock}
              </span>
            )}

            <Link
              to={`/product/${product.slug}`}
              onClick={onClose}
              className="min-h-[44px] px-3.5 rounded-[11px] bg-surface-2 border border-line-strong text-ink hover:border-brand text-[13.5px] font-bold transition-colors inline-flex items-center gap-1.5 shrink-0"
            >
              <ExternalLink className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
              <span>{t.fullPage}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
