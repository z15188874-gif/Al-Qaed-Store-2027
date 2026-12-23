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
  const { t, formatPrice } = useI18n();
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

  // Lock background scroll, manage initial focus, Esc key, and focus trap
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-3xl max-h-[90dvh] rounded-2xl border border-slate-700 bg-[#0b1019] text-slate-100 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Sticky Header — close button always visible at 390 / 768 / 1440 */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-slate-800 bg-[#070b12] shrink-0">
          <h2 id={titleId} className="text-base sm:text-lg font-bold text-white truncate">
            {product.nameAr}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-600 text-white hover:border-[#f59e0b] hover:text-[#f59e0b] text-sm font-bold transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>{t.close}</span>
          </button>
        </div>

        {/* Scrollable Body — image always visible on 390px mobile */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
              <SafeImage
                src={product.image}
                alt={product.nameAr}
                width={640}
                height={640}
                eager
                className="w-full aspect-square object-cover"
              />
            </div>

            <div className="space-y-4 text-right">
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <span className="text-2xl font-extrabold text-[#f59e0b] font-mono">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-sm text-slate-400 line-through font-mono">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-200 leading-relaxed">
                {product.descriptionAr}
              </p>

              {/* Color Options */}
              {product.colors && product.colors.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-200">
                    {t.color}: <span className="text-[#f59e0b]">{selectedColor}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        aria-pressed={selectedColor === color}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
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

              {/* Size Options */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-200">
                    {t.size}: <span className="text-[#f59e0b]">{selectedSize}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        aria-pressed={selectedSize === size}
                        className={`min-w-10 h-10 px-2 rounded-xl border text-xs font-bold font-mono transition cursor-pointer ${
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

              {/* Quantity */}
              {product.stock > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-200">الكمية</p>
                  <div className="inline-flex items-center gap-3 bg-slate-950 border border-slate-700 rounded-xl px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="تقليل الكمية"
                      className="w-8 h-8 rounded-lg hover:bg-slate-800 text-white font-bold cursor-pointer"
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
                      className="w-8 h-8 rounded-lg hover:bg-slate-800 text-white font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Specs */}
              {product.specsAr.length > 0 && (
                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <h3 className="text-xs font-bold text-[#f59e0b]">{t.specs}</h3>
                  <ul className="space-y-1.5">
                    {product.specsAr.map((spec, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-sm text-slate-200"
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
          </div>
        </div>

        {/* Sticky Footer — Add to cart + full product page + close button */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-6 py-3.5 border-t border-slate-800 bg-[#070b12] shrink-0">
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            {product.stock > 0 ? (
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, quantity, selectedColor, selectedSize);
                  onClose();
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-[#070b12] text-sm font-bold transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                <span>{t.addToCart}</span>
              </button>
            ) : (
              <span className="flex-1 py-2.5 px-4 rounded-xl bg-red-950/40 text-red-200 border border-red-800 text-sm font-bold text-center">
                {t.outOfStock}
              </span>
            )}

            <Link
              to={`/product/${product.slug}`}
              onClick={onClose}
              className="py-2.5 px-3.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 hover:border-[#f59e0b] text-sm font-semibold transition inline-flex items-center gap-1.5 shrink-0"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span>صفحة المنتج</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-4 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:text-white hover:border-slate-500 text-sm font-semibold transition cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
