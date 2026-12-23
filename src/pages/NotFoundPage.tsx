import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { setPageSeo } from "../utils/seo";
import { useI18n } from "../utils/i18n";

export const NotFoundPage: React.FC = () => {
  const { pathname } = useLocation();
  const { t, dir } = useI18n();
  const BackIcon = dir === "rtl" ? ArrowRight : ArrowLeft;

  useEffect(() => {
    setPageSeo({
      title: `${t.notFoundTitle} (404) | ${t.appName}`,
      description: t.notFoundSub,
      path: pathname || "/404",
      noindex: true,
    });
  }, [pathname, t]);

  return (
    <section className="store-container py-20 text-center space-y-5 max-w-lg mx-auto">
      <p className="text-[64px] leading-none font-extrabold text-brand-text tabular-nums">
        404
      </p>
      <h1 className="text-[28px] font-extrabold text-ink">{t.notFoundTitle}</h1>
      <p className="text-[15px] text-muted leading-relaxed">{t.notFoundSub}</p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-[11px] bg-brand hover:bg-brand-600 text-on-brand text-[14px] font-bold transition-colors"
      >
        <BackIcon className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
        <span>{t.goHome}</span>
      </Link>
    </section>
  );
};
