import React from "react";
import { Link } from "react-router-dom";
import { Phone, MessageCircle, Mail, Banknote } from "lucide-react";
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
    <footer className="mt-11 bg-surface border-t border-line">
      <div className="store-container py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-start">
        {/* Column 1: About + Payment Chip */}
        <div className="space-y-3">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <AlQaedLogo size={36} />
            <span className="text-[18px] font-extrabold text-ink">{t.appName}</span>
          </Link>
          <p className="text-[13.5px] text-muted leading-relaxed">
            {t.footerAbout}
          </p>
          <div className="pt-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] bg-surface-2 border border-line text-[12.5px] font-semibold text-ink">
              <Banknote className="w-4 h-4 text-brand-text" strokeWidth={1.7} aria-hidden="true" />
              <span>{t.footerCodBadge}</span>
            </span>
          </div>
        </div>

        {/* Column 2: Shop Links */}
        <div className="space-y-3">
          <h2 className="text-[15px] font-extrabold text-ink">{t.footerShop}</h2>
          <ul className="space-y-1 text-[13.5px]">
            {CATEGORIES.map((cat) => (
              <li key={cat.slug}>
                <Link
                  to={`/category/${cat.slug}`}
                  className="inline-flex items-center min-h-[36px] text-muted hover:text-brand-text transition-colors"
                >
                  {language === "ar" ? cat.labelAr : cat.labelEn}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Customer Links */}
        <div className="space-y-3">
          <h2 className="text-[15px] font-extrabold text-ink">{t.footerHelp}</h2>
          <ul className="space-y-1 text-[13.5px]">
            <li>
              <Link
                to="/"
                className="inline-flex items-center min-h-[36px] text-muted hover:text-brand-text transition-colors"
              >
                {t.home}
              </Link>
            </li>
            {hasDeals && (
              <li>
                <Link
                  to="/#deals-section"
                  className="inline-flex items-center min-h-[36px] text-muted hover:text-brand-text transition-colors"
                >
                  {t.todayDeals}
                </Link>
              </li>
            )}
            <li>
              <Link
                to="/cart"
                className="inline-flex items-center min-h-[36px] text-muted hover:text-brand-text transition-colors"
              >
                {t.cartTitle}
              </Link>
            </li>
            <li>
              <Link
                to="/checkout"
                className="inline-flex items-center min-h-[36px] text-muted hover:text-brand-text transition-colors"
              >
                {t.checkoutBtn}
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Contact (shows only real configured values) */}
        <div className="space-y-3">
          <h2 className="text-[15px] font-extrabold text-ink">{t.footerContact}</h2>
          <div className="space-y-2 text-[13.5px]">
            {hasPhone && storeConfig.contact.whatsappHref && storeConfig.contact.telHref && (
              <>
                <a
                  href={storeConfig.contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 min-h-[36px] text-muted hover:text-brand-text transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-brand-text shrink-0" strokeWidth={1.7} aria-hidden="true" />
                  <span>{t.whatsappLabel}</span>
                </a>
                <a
                  href={storeConfig.contact.telHref}
                  className="flex items-center gap-2 min-h-[36px] text-muted hover:text-brand-text transition-colors"
                >
                  <Phone className="w-4 h-4 text-brand-text shrink-0" strokeWidth={1.7} aria-hidden="true" />
                  <span dir="ltr" className="tabular-nums">
                    {storeConfig.contact.phoneDisplay}
                  </span>
                </a>
              </>
            )}

            {storeConfig.contact.hasEmail && storeConfig.contact.mailtoHref && (
              <a
                href={storeConfig.contact.mailtoHref}
                className="flex items-center gap-2 min-h-[36px] text-muted hover:text-brand-text transition-colors"
              >
                <Mail className="w-4 h-4 text-brand-text shrink-0" strokeWidth={1.7} aria-hidden="true" />
                <span dir="ltr">{storeConfig.contact.email}</span>
              </a>
            )}

            <a
              href="https://www.tiktok.com/@al_qaed_store"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[36px] text-muted hover:text-brand-text transition-colors"
            >
              {t.tiktokLabel}
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-line bg-surface-2">
        <div className="store-container py-4 text-center text-[12.5px] text-muted">
          © {new Date().getFullYear()} {t.footerCopyright}
        </div>
      </div>
    </footer>
  );
};
