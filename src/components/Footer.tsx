import React from "react";
import { Link } from "react-router-dom";
import { Phone, MessageCircle, Mail } from "lucide-react";
import { CATEGORIES } from "../data/products";
import { storeConfig } from "../config/store";
import { useI18n } from "../utils/i18n";
import { AlQaedLogo } from "./AlQaedLogo";

interface FooterProps {
  hasDeals?: boolean;
}

export const Footer: React.FC<FooterProps> = ({ hasDeals = false }) => {
  const { t, language } = useI18n();
  const hasPhone =
    Boolean(storeConfig.payments.whatsappNumber) &&
    Boolean(storeConfig.contact.whatsappHref) &&
    Boolean(storeConfig.contact.telHref);

  return (
    <footer className="mt-16 bg-surface-2 border-t border-line">
      <div className="store-container py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 text-start">
        {/* Column 1: Brand */}
        <div className="space-y-4">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <AlQaedLogo size={28} />
            <span className="text-[17px] font-bold tracking-tight text-ink">
              {t.appName}
            </span>
          </Link>
          <p className="text-[13.5px] text-muted leading-relaxed max-w-xs">
            {t.footerAbout}
          </p>
          <p className="text-[12.5px] font-medium text-ink">
            {t.footerCodBadge}
          </p>
        </div>

        {/* Column 2: Departments */}
        <div className="space-y-3">
          <h2 className="text-[13.5px] font-bold text-ink">{t.footerShop}</h2>
          <ul className="space-y-1 text-[13.5px]">
            {CATEGORIES.map((cat) => (
              <li key={cat.slug}>
                <Link
                  to={`/category/${cat.slug}`}
                  className="inline-flex items-center min-h-[38px] text-muted hover:text-ink transition-colors"
                >
                  {language === "ar" ? cat.labelAr : cat.labelEn}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Navigation */}
        <div className="space-y-3">
          <h2 className="text-[13.5px] font-bold text-ink">{t.footerHelp}</h2>
          <ul className="space-y-1 text-[13.5px]">
            <li>
              <Link
                to="/"
                className="inline-flex items-center min-h-[38px] text-muted hover:text-ink transition-colors"
              >
                {t.home}
              </Link>
            </li>
            {hasDeals && (
              <li>
                <Link
                  to="/#deals-section"
                  className="inline-flex items-center min-h-[38px] text-muted hover:text-ink transition-colors"
                >
                  {t.todayDeals}
                </Link>
              </li>
            )}
            <li>
              <Link
                to="/cart"
                className="inline-flex items-center min-h-[38px] text-muted hover:text-ink transition-colors"
              >
                {t.cartTitle}
              </Link>
            </li>
            <li>
              <Link
                to="/checkout"
                className="inline-flex items-center min-h-[38px] text-muted hover:text-ink transition-colors"
              >
                {t.checkoutBtn}
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Contact */}
        <div className="space-y-3">
          <h2 className="text-[13.5px] font-bold text-ink">{t.footerContact}</h2>
          <div className="space-y-1 text-[13.5px]">
            {hasPhone && storeConfig.contact.whatsappHref && storeConfig.contact.telHref && (
              <>
                <a
                  href={storeConfig.contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 min-h-[38px] text-muted hover:text-ink transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span>{t.whatsappLabel}</span>
                </a>
                <a
                  href={storeConfig.contact.telHref}
                  className="flex items-center gap-2 min-h-[38px] text-muted hover:text-ink transition-colors"
                >
                  <Phone className="w-4 h-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span dir="ltr" className="tabular-nums">
                    {storeConfig.contact.phoneDisplay}
                  </span>
                </a>
              </>
            )}

            {storeConfig.contact.hasEmail && storeConfig.contact.mailtoHref && (
              <a
                href={storeConfig.contact.mailtoHref}
                className="flex items-center gap-2 min-h-[38px] text-muted hover:text-ink transition-colors"
              >
                <Mail className="w-4 h-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span dir="ltr">{storeConfig.contact.email}</span>
              </a>
            )}

            <a
              href="https://www.tiktok.com/@al_qaed_store"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[38px] text-muted hover:text-ink transition-colors"
            >
              {t.tiktokLabel}
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="store-container py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12.5px] text-muted">
          <p>
            © {new Date().getFullYear()} {t.footerCopyright}
          </p>
          <p>{t.utilityDelivery}</p>
        </div>
      </div>
    </footer>
  );
};
