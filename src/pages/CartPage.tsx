import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { CartItem } from "../types/store";
import { useI18n } from "../utils/i18n";
import { setPageSeo } from "../utils/seo";
import { SafeImage } from "../components/SafeImage";
import { ShoppingBag, Trash2, ArrowLeft, ArrowRight } from "lucide-react";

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
  const { t, language, dir, formatPrice, getVariantLabel } = useI18n();
  const ArrowIcon = dir === "rtl" ? ArrowLeft : ArrowRight;

  useEffect(() => {
    setPageSeo({
      title: `${t.cartTitle} | ${t.appName}`,
      description:
        language === "ar"
          ? "راجع منتجاتك في سلة التسوق وأكمل طلبك بنظام الدفع عند الاستلام."
          : "Review items in your shopping cart and proceed to cash-on-delivery checkout.",
      path: "/cart",
    });
  }, [language, t]);

  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  return (
    <section className="store-container py-8 space-y-6">
      <h1 className="text-[28px] sm:text-[34px] font-extrabold text-ink">
        {t.cartTitle}
      </h1>

      {cartItems.length === 0 ? (
        <div className="rounded-[20px] border border-line bg-surface p-10 sm:p-12 text-center space-y-4 max-w-lg mx-auto card-shadow">
          <div className="w-16 h-16 rounded-full bg-surface-2 border border-line flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7 text-muted" strokeWidth={1.7} aria-hidden="true" />
          </div>
          <p className="text-[14.5px] text-muted leading-relaxed">{t.emptyCart}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-[11px] bg-brand hover:bg-brand-600 text-on-brand text-[14px] font-bold transition-colors"
          >
            <span>{t.browseProducts}</span>
            <ArrowIcon className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <ul className="lg:col-span-8 space-y-3">
            {cartItems.map((item) => {
              const title =
                language === "ar" ? item.product.nameAr : item.product.nameEn;
              return (
                <li
                  key={`${item.product.id}-${item.selectedColor || ""}-${item.selectedSize || ""}`}
                  className="flex flex-col sm:flex-row gap-4 p-4 rounded-[14px] bg-surface border border-line card-shadow text-start"
                >
                  <Link
                    to={`/product/${item.product.slug}`}
                    className="shrink-0 w-24 h-24 rounded-[11px] overflow-hidden border border-line bg-surface-3"
                  >
                    <SafeImage
                      src={item.product.image}
                      alt={title}
                      width={96}
                      height={96}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <Link
                        to={`/product/${item.product.slug}`}
                        className="text-[15.5px] font-bold text-ink hover:text-brand-text transition-colors"
                      >
                        {title}
                      </Link>
                      {(item.selectedColor || item.selectedSize) && (
                        <p className="text-[12.5px] text-muted">
                          {[
                            item.selectedColor
                              ? `${t.color}: ${getVariantLabel(item.selectedColor)}`
                              : "",
                            item.selectedSize ? `${t.size}: ${item.selectedSize}` : "",
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center bg-surface-2 border border-line-strong rounded-[11px]">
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
                          className="min-w-[44px] min-h-[44px] rounded-s-[11px] hover:bg-surface text-ink font-bold cursor-pointer"
                        >
                          −
                        </button>
                        <span className="text-[14px] font-bold text-ink min-w-[28px] text-center tabular-nums">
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
                          className="min-w-[44px] min-h-[44px] rounded-e-[11px] hover:bg-surface text-ink font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[16px] font-extrabold text-ink tabular-nums">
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
                          className="min-w-[44px] min-h-[44px] rounded-[11px] text-muted hover:text-brand-text hover:bg-brand-50 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="lg:col-span-4 rounded-[14px] border border-line bg-surface p-6 space-y-5 card-shadow text-start">
            <h2 className="text-[18px] font-extrabold text-ink pb-3 border-b border-line">
              {t.orderSummary}
            </h2>
            <div className="space-y-2.5 text-[14px]">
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
              <div className="flex justify-between text-[16.5px] font-extrabold text-ink pt-3 border-t border-line">
                <span>{t.total}</span>
                <span className="text-brand-text tabular-nums">
                  {formatPrice(subtotal)}
                </span>
              </div>
            </div>
            <Link
              to="/checkout"
              className="w-full min-h-[46px] rounded-[11px] bg-brand hover:bg-brand-600 text-on-brand text-[14.5px] font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <span>{t.checkoutBtn}</span>
              <ArrowIcon className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      )}
    </section>
  );
};
