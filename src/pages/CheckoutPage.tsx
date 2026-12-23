import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { CartItem } from "../types/store";
import { CheckoutForm } from "../components/CheckoutForm";
import { isDepositActive } from "../config/store";
import { useI18n } from "../utils/i18n";
import { setPageSeo } from "../utils/seo";
import { ShoppingBag, ArrowLeft, ArrowRight } from "lucide-react";

interface CheckoutPageProps {
  cartItems: CartItem[];
  onClearCart: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  cartItems,
  onClearCart,
}) => {
  const { t, language, dir } = useI18n();
  const [completed, setCompleted] = React.useState(false);
  const ArrowIcon = dir === "rtl" ? ArrowLeft : ArrowRight;
  const pageTitle = isDepositActive() ? t.checkoutDepositTitle : t.checkoutTitle;

  useEffect(() => {
    setPageSeo({
      title: `${pageTitle} | ${t.appName}`,
      description:
        language === "ar"
          ? "أدخل بيانات التوصيل لتجهيز طلبك من القائد ستور."
          : "Enter delivery details to prepare your order from Al Qaed Store.",
      path: "/checkout",
    });
  }, [language, t.appName, pageTitle]);

  return (
    <section className="store-container py-8 space-y-6">
      <h1 className="text-[28px] sm:text-[34px] font-extrabold text-ink">
        {pageTitle}
      </h1>

      {cartItems.length === 0 && !completed ? (
        <div className="rounded-[20px] border border-line bg-surface p-10 sm:p-12 text-center space-y-4 max-w-lg mx-auto card-shadow">
          <div className="w-16 h-16 rounded-full bg-surface-2 border border-line flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7 text-muted" strokeWidth={1.7} aria-hidden="true" />
          </div>
          <p className="text-[14.5px] text-muted leading-relaxed">
            {t.emptyCheckoutMessage}
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-[11px] bg-brand hover:bg-brand-600 text-on-brand text-[14px] font-bold transition-colors"
          >
            <span>{t.browseProducts}</span>
            <ArrowIcon className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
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
