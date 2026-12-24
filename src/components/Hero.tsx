import React from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../utils/i18n";
import { Product } from "../types/store";
import { SafeImage } from "./SafeImage";
import heroEditorialImg from "../assets/images/hero_flagship_editorial_1798025885211.jpg";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface HeroProps {
  products: Product[];
  hasDeals: boolean;
  onPrimaryClick: () => void;
  onExploreDealsClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  products,
  hasDeals,
  onPrimaryClick,
  onExploreDealsClick,
}) => {
  const { t, language, dir, formatAmount } = useI18n();
  const ArrowIcon = dir === "rtl" ? ArrowLeft : ArrowRight;

  // Empty-catalogue flagship editorial hero
  if (products.length === 0) {
    return (
      <section aria-labelledby="hero-heading" className="w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-5 space-y-6 text-start order-2 lg:order-1">
            <p className="text-[12.5px] font-medium text-muted tracking-wide">
              {t.heroPill}
              <span className="mx-2 opacity-50" aria-hidden="true">
                ·
              </span>
              {t.utilityDelivery}
            </p>

            <h1
              id="hero-heading"
              className="text-[30px] sm:text-[38px] xl:text-[44px] leading-[1.22] font-bold tracking-tight text-ink text-balance"
            >
              {t.heroTitle}
            </h1>

            <p className="text-[15.5px] leading-[1.75] text-muted max-w-lg">
              {t.heroSub}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onPrimaryClick}
                className="min-h-[48px] px-7 rounded-[4px] bg-brand hover:bg-brand-600 text-on-brand text-[14.5px] font-semibold inline-flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <span>{t.shopNow}</span>
                <ArrowIcon className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
              </button>
            </div>

            {/* Quiet unboxed metadata line */}
            <div className="pt-5 border-t border-line flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-muted">
              <span>{t.utilityCod}</span>
              <span aria-hidden="true" className="opacity-40">
                ·
              </span>
              <span>{t.utilityNoAccount}</span>
              <span aria-hidden="true" className="opacity-40">
                ·
              </span>
              <span>{t.whyConfirmTitle}</span>
            </div>
          </div>

          {/* Full Editorial Visual Column */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="w-full aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-surface-2 rounded-[6px] border border-line">
              <img
                src={heroEditorialImg}
                alt={t.appName}
                width={1408}
                height={768}
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Active-catalogue editorial hero with featured real product
  const featured = products.find((p) => p.isFeatured) || products[0];
  const featuredTitle = language === "ar" ? featured.nameAr : featured.nameEn;

  return (
    <section aria-labelledby="hero-heading" className="w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-6 text-start">
          <p className="text-[12.5px] font-medium text-muted tracking-wide">
            {t.heroPill}
            <span className="mx-2 opacity-50" aria-hidden="true">
              ·
            </span>
            {t.utilityDelivery}
          </p>

          <h1
            id="hero-heading"
            className="text-[30px] sm:text-[38px] xl:text-[44px] leading-[1.22] font-bold tracking-tight text-ink text-balance"
          >
            {t.heroTitle}
          </h1>

          <p className="text-[15.5px] leading-[1.75] text-muted max-w-lg">
            {t.heroSub}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onPrimaryClick}
              className="min-h-[48px] px-7 rounded-[4px] bg-brand hover:bg-brand-600 text-on-brand text-[14.5px] font-semibold inline-flex items-center gap-2.5 transition-colors cursor-pointer"
            >
              <span>{t.shopNow}</span>
              <ArrowIcon className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
            </button>

            {hasDeals && (
              <button
                type="button"
                onClick={onExploreDealsClick}
                className="min-h-[48px] px-6 rounded-[4px] bg-surface hover:bg-surface-2 text-ink border border-line-strong text-[14.5px] font-semibold transition-colors cursor-pointer"
              >
                {t.exploreDeals}
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-6">
          <Link
            to={`/product/${featured.slug}`}
            className="group relative block rounded-[6px] overflow-hidden bg-surface-2 border border-line card-shadow-hover"
          >
            <SafeImage
              src={featured.image}
              alt={featuredTitle}
              width={640}
              height={640}
              eager
              fetchPriority="high"
              className="w-full aspect-[4/3] object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="p-4 flex items-center justify-between gap-4 border-t border-line bg-surface">
              <span className="text-[14.5px] font-semibold text-ink truncate">
                {featuredTitle}
              </span>
              <span className="text-[14.5px] font-bold text-ink whitespace-nowrap tabular-nums">
                {formatAmount(featured.price)}{" "}
                <span className="text-[12px] font-medium text-muted">
                  {t.currencyUnit}
                </span>
              </span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
};
