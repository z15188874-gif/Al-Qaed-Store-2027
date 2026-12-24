import React from "react";
import { Video, MessageCircle, Phone, Mail, ExternalLink } from "lucide-react";
import { storeConfig } from "../config/store";
import { useI18n } from "../utils/i18n";

export const AboutAndSocial: React.FC = () => {
  const { t } = useI18n();

  const reasons = [
    { index: "01", title: t.whyCodTitle, sub: t.whyCodSub },
    { index: "02", title: t.whyConfirmTitle, sub: t.whyConfirmSub },
    { index: "03", title: t.whyNoAccountTitle, sub: t.whyNoAccountSub },
    { index: "04", title: t.whyPricesTitle, sub: t.whyPricesSub },
  ];

  const hasPhone =
    Boolean(storeConfig.payments.whatsappNumber) &&
    Boolean(storeConfig.contact.whatsappHref) &&
    Boolean(storeConfig.contact.telHref);

  return (
    <div className="space-y-12 sm:space-y-16 mt-12 sm:mt-16">
      {/* Editorial Values Band (whitespace + hairline rules, zero nested cards) */}
      <section aria-labelledby="why-heading" className="store-container">
        <div className="border-t border-b border-line py-10 sm:py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
            <h2 id="why-heading" className="text-[22px] sm:text-[26px] font-bold tracking-tight text-ink">
              {t.whyTitle}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {reasons.map(({ index, title, sub }) => (
              <div key={title} className="space-y-2 text-start">
                <p className="text-[12px] font-semibold text-muted tabular-nums">
                  {index}
                </p>
                <h3 className="text-[15.5px] font-bold text-ink leading-snug">
                  {title}
                </h3>
                <p className="text-[13.5px] text-muted leading-relaxed">
                  {sub}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Monochrome Architectural Contact Band */}
      <section
        id="contact-section"
        aria-labelledby="follow-heading"
        className="store-container scroll-mt-24"
      >
        <div className="bg-brand text-on-brand rounded-[6px] px-6 py-9 sm:px-10 sm:py-11 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
          <div className="space-y-2 max-w-xl text-start">
            <h2 id="follow-heading" className="text-[22px] sm:text-[26px] font-bold tracking-tight">
              {t.followTitle}
            </h2>
            <p className="text-[14.5px] opacity-80 leading-relaxed">
              {t.followSub}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://www.tiktok.com/@al_qaed_store"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] inline-flex items-center gap-2 px-5 rounded-[4px] bg-on-brand text-brand hover:opacity-90 text-[13.5px] font-semibold transition-opacity"
            >
              <Video className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
              <span>{t.tiktokLabel}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-60" strokeWidth={1.7} aria-hidden="true" />
            </a>

            {hasPhone && storeConfig.contact.whatsappHref && (
              <a
                href={storeConfig.contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] inline-flex items-center gap-2 px-5 rounded-[4px] border border-on-brand/35 hover:bg-on-brand/10 text-[13.5px] font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
                <span>{t.whatsappLabel}</span>
              </a>
            )}

            {hasPhone && storeConfig.contact.telHref && (
              <a
                href={storeConfig.contact.telHref}
                className="min-h-[46px] inline-flex items-center gap-2 px-5 rounded-[4px] border border-on-brand/35 hover:bg-on-brand/10 text-[13.5px] font-semibold transition-colors"
              >
                <Phone className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
                <span dir="ltr" className="tabular-nums">
                  {storeConfig.contact.phoneDisplay}
                </span>
              </a>
            )}

            {storeConfig.contact.hasEmail && storeConfig.contact.mailtoHref && (
              <a
                href={storeConfig.contact.mailtoHref}
                className="min-h-[46px] inline-flex items-center gap-2 px-5 rounded-[4px] border border-on-brand/35 hover:bg-on-brand/10 text-[13.5px] font-semibold transition-colors"
              >
                <Mail className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
                <span dir="ltr">{storeConfig.contact.email}</span>
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
