import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Product } from "../types/store";
import { useI18n } from "../utils/i18n";
import { SafeImage } from "./SafeImage";
import { X, Heart, Trash2, ShoppingCart } from "lucide-react";

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: Product[];
  onRemove: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onRemove,
  onAddToCart,
}) => {
  const { t, language, formatPrice } = useI18n();
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={t.wishlistTitle}
    >
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <aside className="absolute inset-y-0 end-0 max-w-md w-full bg-surface border-s border-line card-shadow flex flex-col">
        <div className="px-5 py-3.5 border-b border-line flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-brand-text" strokeWidth={1.7} aria-hidden="true" />
            <h2 className="text-[17px] font-extrabold text-ink">{t.wishlistTitle}</h2>
            <span className="text-[12px] bg-brand-50 text-brand-text px-2 py-0.5 rounded-full font-bold tabular-nums">
              {items.length}
            </span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-w-[44px] min-h-[44px] rounded-[11px] bg-surface-2 border border-line text-ink hover:border-brand flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
              <div className="w-16 h-16 rounded-full bg-surface-2 border border-line flex items-center justify-center">
                <Heart className="w-7 h-7 text-muted" strokeWidth={1.7} aria-hidden="true" />
              </div>
              <p className="text-[14px] text-muted max-w-xs leading-relaxed">
                {t.wishlistEmpty}
              </p>
            </div>
          ) : (
            items.map((product) => {
              const title = language === "ar" ? product.nameAr : product.nameEn;
              return (
                <div
                  key={product.id}
                  className="flex gap-3 p-3 rounded-[14px] bg-surface-2 border border-line"
                >
                  <SafeImage
                    src={product.image}
                    alt={title}
                    width={72}
                    height={72}
                    className="w-[72px] h-[72px] rounded-[10px] object-cover bg-surface-3 border border-line shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <Link
                      to={`/product/${product.slug}`}
                      onClick={onClose}
                      className="text-[14px] font-bold text-ink hover:text-brand-text line-clamp-2 leading-snug"
                    >
                      {title}
                    </Link>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14.5px] font-extrabold text-ink tabular-nums">
                        {formatPrice(product.price)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {product.stock > 0 && product.status !== "out_of_stock" && (
                          <button
                            type="button"
                            onClick={() => onAddToCart(product)}
                            aria-label={`${t.addToCart}: ${title}`}
                            className="min-w-[44px] min-h-[44px] px-3 rounded-[10px] bg-brand hover:bg-brand-600 text-on-brand text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <ShoppingCart className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemove(product.id)}
                          aria-label={`${t.removeWishlist}: ${title}`}
                          className="min-w-[44px] min-h-[44px] rounded-[10px] border border-line bg-surface text-muted hover:text-brand-text hover:border-brand inline-flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};
