import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { CartItem } from "../types/store";
import { useI18n } from "../utils/i18n";
import { SafeImage } from "./SafeImage";
import { X, ShoppingBag, Trash2, ArrowLeft, ArrowRight } from "lucide-react";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (
    productId: string,
    quantity: number,
    color?: string,
    size?: string
  ) => void;
  onRemoveItem: (productId: string, color?: string, size?: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
}) => {
  const { t, language, dir, formatPrice, getVariantLabel } = useI18n();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const ArrowIcon = dir === "rtl" ? ArrowLeft : ArrowRight;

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

  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={t.cartTitle}
    >
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <aside className="absolute inset-y-0 end-0 max-w-md w-full bg-surface border-s border-line card-shadow flex flex-col">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-line flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-text" strokeWidth={1.7} aria-hidden="true" />
            <h2 className="text-[17px] font-extrabold text-ink">{t.cartTitle}</h2>
            <span className="text-[12px] bg-brand-50 text-brand-text px-2 py-0.5 rounded-full font-bold tabular-nums">
              {cartItems.reduce((sum, i) => sum + i.quantity, 0)}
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

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
              <div className="w-16 h-16 rounded-full bg-surface-2 border border-line flex items-center justify-center">
                <ShoppingBag className="w-7 h-7 text-muted" strokeWidth={1.7} aria-hidden="true" />
              </div>
              <p className="text-[14px] text-muted max-w-xs leading-relaxed">
                {t.emptyCart}
              </p>
            </div>
          ) : (
            cartItems.map((item) => {
              const title =
                language === "ar" ? item.product.nameAr : item.product.nameEn;
              return (
                <div
                  key={`${item.product.id}-${item.selectedColor || ""}-${item.selectedSize || ""}`}
                  className="flex gap-3 p-3 rounded-[14px] bg-surface-2 border border-line"
                >
                  <SafeImage
                    src={item.product.image}
                    alt={title}
                    width={72}
                    height={72}
                    className="w-[72px] h-[72px] rounded-[10px] object-cover bg-surface-3 border border-line shrink-0"
                  />

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div>
                      <Link
                        to={`/product/${item.product.slug}`}
                        onClick={onClose}
                        className="text-[14px] font-bold text-ink hover:text-brand-text line-clamp-1"
                      >
                        {title}
                      </Link>
                      {(item.selectedColor || item.selectedSize) && (
                        <p className="text-[12px] text-muted mt-0.5">
                          {[
                            item.selectedColor
                              ? getVariantLabel(item.selectedColor)
                              : "",
                            item.selectedSize,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center bg-surface border border-line-strong rounded-[10px]">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(
                              item.product.id,
                              item.quantity - 1,
                              item.selectedColor,
                              item.selectedSize
                            )
                          }
                          aria-label={`${t.decreaseQty}: ${title}`}
                          className="min-w-[44px] min-h-[44px] rounded-s-[10px] hover:bg-surface-2 text-ink font-bold cursor-pointer"
                        >
                          −
                        </button>
                        <span className="text-[13.5px] font-bold text-ink min-w-[24px] text-center tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(
                              item.product.id,
                              item.quantity + 1,
                              item.selectedColor,
                              item.selectedSize
                            )
                          }
                          aria-label={`${t.increaseQty}: ${title}`}
                          className="min-w-[44px] min-h-[44px] rounded-e-[10px] hover:bg-surface-2 text-ink font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[13.5px] font-extrabold text-ink tabular-nums">
                          {formatPrice(item.product.price * item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onRemoveItem(
                              item.product.id,
                              item.selectedColor,
                              item.selectedSize
                            )
                          }
                          aria-label={`${t.removeItem}: ${title}`}
                          className="min-w-[44px] min-h-[44px] rounded-[10px] text-muted hover:text-brand-text hover:bg-brand-50 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="p-5 border-t border-line bg-surface space-y-4">
            <div className="space-y-2 text-[14px]">
              <div className="flex justify-between text-muted">
                <span>{t.subtotal}</span>
                <span className="font-bold text-ink tabular-nums">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-muted">
                <span>{t.shipping}</span>
                <span className="text-[12.5px] text-muted">{t.shippingTbd}</span>
              </div>
              <div className="flex justify-between text-ink font-extrabold text-[16px] pt-2 border-t border-line">
                <span>{t.total}</span>
                <span className="text-brand-text tabular-nums">
                  {formatPrice(subtotal)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <Link
                to="/checkout"
                onClick={onClose}
                className="w-full min-h-[46px] rounded-[11px] bg-brand hover:bg-brand-600 text-on-brand text-[14.5px] font-bold transition-colors flex items-center justify-center gap-2"
              >
                <span>{t.checkoutBtn}</span>
                <ArrowIcon className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
              </Link>
              <Link
                to="/cart"
                onClick={onClose}
                className="w-full min-h-[44px] rounded-[11px] bg-surface-2 border border-line-strong hover:border-brand text-ink text-[14px] font-bold flex items-center justify-center transition-colors"
              >
                {t.viewCartPage}
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
