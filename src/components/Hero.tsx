import React from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../utils/i18n";
import { SafeImage } from "./SafeImage";
import { ArrowLeft, ShieldCheck, Truck, CreditCard, Sparkles } from "lucide-react";

interface HeroProps {
  onShopNowClick: () => void;
  onExploreDealsClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onShopNowClick,
  onExploreDealsClick,
}) => {
  const { t } = useI18n();

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative w-full rounded-3xl border border-slate-800 bg-[#070b12] overflow-hidden my-6"
    >
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 w-96 h-96 rounded-full blur-[120px] bg-[#f59e0b]/12 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full blur-[110px] bg-indigo-500/10 pointer-events-none"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center p-6 sm:p-10 lg:p-14">
        {/* Text Column */}
        <div className="lg:col-span-6 flex flex-col items-start space-y-5 text-right">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f59e0b]/12 border border-[#f59e0b]/30 text-[#f59e0b] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>أهلاً بك في القائد ستور</span>
          </div>

          <h1
            id="hero-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.2] tracking-tight"
          >
            كل ما تحتاجه{" "}
            <span className="text-[#f59e0b]">في مكان واحد</span>
          </h1>

          <p className="text-slate-200 text-sm sm:text-base max-w-xl leading-relaxed">
            {t.heroSub}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onShopNowClick}
              className="px-6 py-3 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-[#070b12] font-bold text-sm transition flex items-center gap-2 cursor-pointer"
            >
              <span>{t.shopNow}</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onExploreDealsClick}
              className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-100 font-semibold text-sm border border-slate-700 transition cursor-pointer"
            >
              {t.exploreDeals}
            </button>
          </div>

          {/* Honest Service Perks (no invented numbers or thresholds) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 w-full border-t border-slate-800">
            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded-lg bg-[#f59e0b]/12 text-[#f59e0b] border border-[#f59e0b]/25 shrink-0">
                <CreditCard className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">الدفع عند الاستلام</p>
                <p className="text-xs text-slate-300 mt-0.5">
                  عاين طلبك وادفع نقداً عند التوصيل
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded-lg bg-[#f59e0b]/12 text-[#f59e0b] border border-[#f59e0b]/25 shrink-0">
                <Truck className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">توصيل داخل مصر</p>
                <p className="text-xs text-slate-300 mt-0.5">
                  تكلفة وموعد الشحن تُؤكد معك قبل الإرسال
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded-lg bg-[#f59e0b]/12 text-[#f59e0b] border border-[#f59e0b]/25 shrink-0">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">طلب واضح ومباشر</p>
                <p className="text-xs text-slate-300 mt-0.5">
                  بدون تسجيل حساب أو بيانات بطاقة بنكية
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Visual Grid Column — Non-overlapping, responsive, self-hosted WebP */}
        <div className="lg:col-span-6">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {/* Primary LCP Featured Product */}
            <Link
              to="/product/royal-chronograph-gold-watch"
              className="col-span-2 sm:col-span-1 sm:row-span-2 group relative rounded-2xl overflow-hidden border border-[#f59e0b]/35 bg-slate-950 flex flex-col justify-between"
            >
              <SafeImage
                src="/images/prod-4.webp"
                alt="ساعة كرونوغراف رويال الذهبية"
                width={640}
                height={640}
                eager
                fetchPriority="high"
                className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="p-3 bg-[#070b12] border-t border-slate-800">
                <p className="text-xs font-bold text-[#f59e0b]">قطعة مميزة</p>
                <h2 className="text-sm font-bold text-white mt-0.5 truncate">
                  ساعة كرونوغراف رويال
                </h2>
              </div>
            </Link>

            <Link
              to="/product/alqaed-phone-15-pro-max-edition"
              className="group rounded-2xl overflow-hidden border border-slate-800 hover:border-[#f59e0b]/40 bg-slate-950 transition"
            >
              <SafeImage
                src="/images/prod-1.webp"
                alt="آيفون 15 برو ماكس إصدار القائد"
                width={640}
                height={640}
                className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <p className="p-2.5 text-xs font-bold text-slate-100 text-center truncate border-t border-slate-800">
                إلكترونيات فاخرة
              </p>
            </Link>

            <Link
              to="/product/stealth-anc-wireless-headphones"
              className="group rounded-2xl overflow-hidden border border-slate-800 hover:border-[#f59e0b]/40 bg-slate-950 transition"
            >
              <SafeImage
                src="/images/prod-3.webp"
                alt="سماعات رأس لاسلكية عازلة للضوضاء"
                width={640}
                height={640}
                className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <p className="p-2.5 text-xs font-bold text-slate-100 text-center truncate border-t border-slate-800">
                صوتيات عالية النقاء
              </p>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
