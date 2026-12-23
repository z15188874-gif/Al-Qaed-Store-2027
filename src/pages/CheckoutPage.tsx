import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { CartItem } from "../types/store";
import { CheckoutForm } from "../components/CheckoutForm";
import { useI18n } from "../utils/i18n";
import { ShoppingBag, ArrowLeft } from "lucide-react";

interface CheckoutPageProps {
  cartItems: CartItem[];
  onClearCart: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  cartItems,
  onClearCart,
}) => {
  const { t } = useI18n();
  const [completed, setCompleted] = React.useState(false);

  useEffect(() => {
    document.title = "إتمام الطلب | القائد ستور";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        "content",
        "أدخل بيانات التوصيل لتجهيز طلب الدفع عند الاستلام من القائد ستور."
      );
    }
  }, []);

  return (
    <section className="py-8 space-y-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
        {t.checkoutTitle}
      </h1>

      {cartItems.length === 0 && !completed ? (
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
        <CheckoutForm
          cartItems={cartItems}
          onClearCart={() => {
            setCompleted(true);
            onClearCart();
          }}
        />
      )}
    </section>
  );
};
