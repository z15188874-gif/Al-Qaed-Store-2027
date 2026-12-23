import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { CartItem } from "../types/store";
import { useI18n } from "../utils/i18n";
import { SafeImage } from "../components/SafeImage";
import { ShoppingBag, Trash2, ArrowLeft } from "lucide-react";

interface CartPageProps {
  cartItems: CartItem[];
  onUpdateQuantity: (
    productId: string,
    quantity: number,
    color?: string,
    size?: string
  ) => void;
  onRemoveItem: (productId: string, color?: string, size?: string) => void;
}

export const CartPage: React.FC<CartPageProps> = ({
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
}) => {
  const { t, formatPrice } = useI18n();

  useEffect(() => {
    document.title = "سلة التسوق | القائد ستور";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        "content",
        "راجع منتجاتك في سلة التسوق وأكمل طلبك بنظام الدفع عند الاستلام."
      );
    }
  }, []);

  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  return (
    <section className="py-8 space-y-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
        {t.cartTitle}
      </h1>

      {cartItems.length === 0 ? (
        <div className="rounded-3xl border border-slate-800 bg-[#0b1019] p-12 text-center space-y-4 max-w-lg mx-auto">
          <ShoppingBag className="w-12 h-12 text-slate-400 mx-auto" aria-hidden="true" />
          <p className="text-sm text-slate-200 leading-relaxed">{t.emptyCart}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-[#070b12] text-sm font-bold transition"
          >
            <span>تصفح المنتجات</span>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <ul className="lg:col-span-8 space-y-4">
            {cartItems.map((item) => (
              <li
                key={`${item.product.id}-${item.selectedColor || ""}-${item.selectedSize || ""}`}
                className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-[#0b1019] border border-slate-800"
              >
                <Link
                  to={`/product/${item.product.slug}`}
                  className="shrink-0 w-24 h-24 rounded-xl overflow-hidden border border-slate-800"
                >
                  <SafeImage
                    src={item.product.image}
                    alt={item.product.nameAr}
                    width={96}
                    height={96}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <Link
                      to={`/product/${item.product.slug}`}
                      className="text-base font-bold text-white hover:text-[#f59e0b] transition"
                    >
                      {item.product.nameAr}
                    </Link>
                    {(item.selectedColor || item.selectedSize) && (
                      <p className="text-xs text-slate-300">
                        {item.selectedColor ? `اللون: ${item.selectedColor}` : ""}
                        {item.selectedColor && item.selectedSize ? " · " : ""}
                        {item.selectedSize ? `المقاس: ${item.selectedSize}` : ""}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2 bg-slate-950 border border-slate-700 rounded-xl px-1.5 py-1">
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
                        className="w-8 h-8 rounded-lg hover:bg-slate-800 text-white font-bold cursor-pointer"
                      >
                        −
                      </button>
                      <span className="text-sm font-mono font-bold text-white min-w-6 text-center">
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
                        className="w-8 h-8 rounded-lg hover:bg-slate-800 text-white font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-base font-mono font-extrabold text-[#f59e0b]">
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
                        aria-label={`حذف ${item.product.nameAr}`}
                        className="p-2 rounded-lg text-slate-300 hover:text-red-300 hover:bg-red-950/40 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="lg:col-span-4 rounded-3xl border border-slate-800 bg-[#0b1019] p-6 space-y-5">
            <h2 className="text-lg font-extrabold text-white pb-3 border-b border-slate-800">
              ملخص الطلب
            </h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-200">
                <span>{t.subtotal}</span>
                <span className="font-mono font-bold">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-200">
                <span>{t.shipping}</span>
                <span className="text-xs text-slate-300">{t.shippingTbd}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-white pt-3 border-t border-slate-800">
                <span>{t.total}</span>
                <span className="font-mono text-[#f59e0b]">
                  {formatPrice(subtotal)}
                </span>
              </div>
            </div>
            <Link
              to="/checkout"
              className="w-full py-3.5 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-[#070b12] text-sm font-bold flex items-center justify-center gap-2 transition"
            >
              <span>{t.checkoutBtn}</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      )}
    </section>
  );
};
