import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { CartItem } from "../types/store";
import { useI18n } from "../utils/i18n";
import { SafeImage } from "./SafeImage";
import { X, ShoppingBag, Trash2, ArrowLeft } from "lucide-react";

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
  const { t, formatPrice } = useI18n();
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

  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label={t.cartTitle}>
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />

      <aside className="absolute inset-y-0 left-0 max-w-md w-full bg-[#0b1019] border-r border-slate-700 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-[#070b12]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#f59e0b]" aria-hidden="true" />
            <h2 className="text-base font-bold text-white">{t.cartTitle}</h2>
            <span className="text-xs bg-[#f59e0b]/15 text-[#f59e0b] px-2 py-0.5 rounded-full font-mono font-bold">
              {cartItems.reduce((sum, i) => sum + i.quantity, 0)}
            </span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 hover:border-[#f59e0b] text-xs font-bold cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>{t.close}</span>
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
              <div className="p-4 rounded-full bg-slate-950 border border-slate-800">
                <ShoppingBag className="w-10 h-10 text-slate-400" aria-hidden="true" />
              </div>
              <p className="text-sm text-slate-300 max-w-xs leading-relaxed">
                {t.emptyCart}
              </p>
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={`${item.product.id}-${item.selectedColor || ""}-${item.selectedSize || ""}`}
                className="flex gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800"
              >
                <SafeImage
                  src={item.product.image}
                  alt={item.product.nameAr}
                  width={68}
                  height={68}
                  className="w-16 h-16 rounded-lg object-cover border border-slate-800 shrink-0"
                />

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                  <div>
                    <Link
                      to={`/product/${item.product.slug}`}
                      onClick={onClose}
                      className="text-sm font-bold text-white hover:text-[#f59e0b] transition line-clamp-1"
                    >
                      {item.product.nameAr}
                    </Link>

                    {(item.selectedColor || item.selectedSize) && (
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {item.selectedColor && (
                          <span className="text-xs bg-slate-900 text-slate-200 px-2 py-0.5 rounded border border-slate-700">
                            {item.selectedColor}
                          </span>
                        )}
                        {item.selectedSize && (
                          <span className="text-xs bg-slate-900 text-slate-200 px-2 py-0.5 rounded border border-slate-700 font-mono">
                            {item.selectedSize}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-lg px-1 py-0.5">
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
                        aria-label={`تقليل كمية ${item.product.nameAr}`}
                        className="w-7 h-7 rounded hover:bg-slate-800 text-white font-bold cursor-pointer"
                      >
                        −
                      </button>
                      <span className="text-xs font-mono font-bold text-white min-w-5 text-center">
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
                        aria-label={`زيادة كمية ${item.product.nameAr}`}
                        className="w-7 h-7 rounded hover:bg-slate-800 text-white font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold font-mono text-[#f59e0b]">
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
                        aria-label={`حذف ${item.product.nameAr} من السلة`}
                        className="p-1.5 rounded-lg text-slate-300 hover:text-red-300 hover:bg-red-950/40 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="p-5 border-t border-slate-800 bg-[#070b12] space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>{t.subtotal}</span>
                <span className="font-mono font-bold text-white">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>{t.shipping}</span>
                <span className="text-xs text-slate-200">{t.shippingTbd}</span>
              </div>
              <div className="flex justify-between text-white font-bold text-base pt-2 border-t border-slate-800">
                <span>{t.total}</span>
                <span className="font-mono text-[#f59e0b]">
                  {formatPrice(subtotal)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <Link
                to="/checkout"
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-[#070b12] text-sm font-bold transition flex items-center justify-center gap-2"
              >
                <span>{t.checkoutBtn}</span>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/cart"
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-500 text-slate-100 text-sm font-semibold text-center transition"
              >
                عرض صفحة السلة
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
