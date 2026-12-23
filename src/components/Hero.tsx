import React from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../utils/i18n";
import { Product } from "../types/store";
import { SafeImage } from "./SafeImage";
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

  if (products.length === 0) {
    return (
      <section
        aria-labelledby="hero-heading"
        className="bg-brand-50 border border-line rounded-[20px] p-6 sm:p-10 lg:p-12 text-start"
      >
        <div className="space-y-4 max-w-2xl">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface border border-line text-[12.5px] font-bold text-brand-text">
            {t.heroPill}
          </span>

          <h1
            id="hero-heading"
            className="text-[28px] sm:text-[36px] lg:text-[40px] leading-[1.25] font-extrabold text-ink text-balance"
          >
            {t.heroTitle}
          </h1>

          <p className="text-[15px] leading-[1.7] text-muted max-w-xl">
            {t.heroSub}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onPrimaryClick}
              className="min-h-[46px] px-6 rounded-[11px] bg-brand hover:bg-brand-600 text-on-brand text-[14.5px] font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>{t.shopNow}</span>
              <ArrowIcon className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  const featured = products.find((p) => p.isFeatured) || products[0];
  const featuredTitle = language === "ar" ? featured.nameAr : featured.nameEn;

  const usedIds = new Set<string>([featured.id]);
  const pickDistinct = (candidate?: Product): Product | undefined => {
    if (candidate && !usedIds.has(candidate.id)) {
      usedIds.add(candidate.id);
      return candidate;
    }
    return undefined;
  };

  const dealsCandidate = [...products]
    .filter((p) => (p.discount || 0) > 0)
    .sort((a, b) => (b.discount || 0) - (a.discount || 0))[0];
  const dealsPick = pickDistinct(dealsCandidate);
  const trendingPick = pickDistinct(products.find((p) => p.isTrending && !usedIds.has(p.id)));
  const newestPick = pickDistinct(products.find((p) => !usedIds.has(p.id)));

  const promoCards = [
    dealsPick
      ? {
          title: t.promoDealsTitle,
          sub: t.promoDealsSub,
          product: dealsPick,
          href: "#deals-section",
          badgeClass: "text-sale",
        }
      : null,
    trendingPick
      ? {
          title: t.promoTrendingTitle,
          sub: t.promoTrendingSub,
          product: trendingPick,
          href: "#trending-section",
          badgeClass: "text-brand-text",
        }
      : null,
    newestPick
      ? {
          title: t.promoNewTitle,
          sub: t.promoNewSub,
          product: newestPick,
          href: "#catalog-section",
          badgeClass:
            "inline-block bg-brand-50 text-brand-text border border-brand/25 px-2 py-0.5 rounded-[7px]",
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <section
      aria-labelledby="hero-heading"
      className={`grid grid-cols-1 gap-4 items-stretch ${
        promoCards.length > 0 ? "lg:grid-cols-[1fr_300px]" : ""
      }`}
    >
      {/* Main Hero Panel */}
      <div className="bg-brand-50 border border-line rounded-[20px] p-6 sm:p-10 grid grid-cols-1 md:grid-cols-[1fr_280px] lg:grid-cols-[1fr_310px] gap-6 items-center">
        <div className="space-y-4 text-start min-w-0">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface border border-line text-[12.5px] font-bold text-brand-text">
            {t.heroPill}
          </span>

          <h1
            id="hero-heading"
            className="text-[28px] sm:text-[36px] lg:text-[40px] leading-[1.25] font-extrabold text-ink text-balance"
          >
            {t.heroTitle}
          </h1>

          <p className="text-[15px] leading-[1.7] text-muted max-w-xl">
            {t.heroSub}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onPrimaryClick}
              className="min-h-[46px] px-6 rounded-[11px] bg-brand hover:bg-brand-600 text-on-brand text-[14.5px] font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>{t.shopNow}</span>
              <ArrowIcon className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
            </button>

            {hasDeals && (
              <button
                type="button"
                onClick={onExploreDealsClick}
                className="min-h-[46px] px-6 rounded-[11px] bg-surface hover:bg-surface-2 text-ink border border-line-strong text-[14.5px] font-bold transition-colors cursor-pointer"
              >
                {t.exploreDeals}
              </button>
            )}
          </div>
        </div>

        {/* Featured Product LCP Image */}
        <Link
          to={`/product/${featured.slug}`}
          className="group relative block rounded-[16px] overflow-hidden bg-surface-3 border border-line card-shadow card-shadow-hover transition-shadow mx-auto w-full max-w-[310px]"
        >
          <SafeImage
            src={featured.image}
            alt={featuredTitle}
            width={640}
            height={640}
            eager
            fetchPriority="high"
            className="w-full aspect-square object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
          <div className="absolute bottom-3 start-3 end-3 flex items-center justify-between gap-2 px-3 py-2 rounded-[11px] bg-surface/95 border border-line">
            <span className="text-[13px] font-bold text-ink truncate">
              {featuredTitle}
            </span>
            <span className="text-[13.5px] font-extrabold text-brand-text whitespace-nowrap tabular-nums">
              {formatAmount(featured.price)}{" "}
              <span className="text-[11px] font-semibold text-muted">
                {t.currencyUnit}
              </span>
            </span>
          </div>
        </Link>
      </div>

      {/* Side Promo Column (distinct products only, never duplicated) */}
      {promoCards.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
          {promoCards.map((card) => {
            const itemTitle =
              language === "ar" ? card.product.nameAr : card.product.nameEn;
            return (
              <a
                key={card.title}
                href={card.href}
                className="group bg-surface border border-line rounded-[14px] p-4 card-shadow card-shadow-hover transition-shadow flex items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0 text-start">
                  <p className={`text-[12.5px] font-bold ${card.badgeClass}`}>
                    {card.title}
                  </p>
                  <p className="text-[14.5px] font-bold text-ink leading-snug line-clamp-2">
                    {card.sub}
                  </p>
                </div>
                <div className="w-[84px] h-[84px] rounded-[11px] overflow-hidden bg-surface-3 border border-line shrink-0">
                  <SafeImage
                    src={card.product.image}
                    alt={itemTitle}
                    width={168}
                    height={168}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.05]"
                  />
                </div>
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
};
