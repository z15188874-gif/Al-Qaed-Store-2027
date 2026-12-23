import React from "react";
import {
  Banknote,
  PhoneCall,
  UserCheck,
  Tag,
  Video,
  MessageCircle,
  Phone,
  Mail,
  ExternalLink,
} from "lucide-react";
import { STORE_CONTACT } from "../config/store";
import { useI18n } from "../utils/i18n";

export const AboutAndSocial: React.FC = () => {
  const { t } = useI18n();

  const reasons = [
    { icon: Banknote, title: t.whyCodTitle, sub: t.whyCodSub },
    { icon: PhoneCall, title: t.whyConfirmTitle, sub: t.whyConfirmSub },
    { icon: UserCheck, title: t.whyNoAccountTitle, sub: t.whyNoAccountSub },
    { icon: Tag, title: t.whyPricesTitle, sub: t.whyPricesSub },
  ];

  return (
    <div className="space-y-[30px] sm:space-y-[44px] mt-[30px] sm:mt-[44px]">
      {/* 9. Why Shop With Us */}
      <section aria-labelledby="why-heading" className="store-container">
        <div className="bg-surface border border-line rounded-[14px] p-5 sm:p-7 card-shadow">
          <h2 id="why-heading" className="text-[20px] sm:text-[23px] font-extrabold text-ink mb-5">
            {t.whyTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {reasons.map(({ icon: Icon, title, sub }) => (
              <div key={title} className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-[11px] bg-brand-50 text-brand-text flex items-center justify-center shrink-0">
                  <Icon className="w-[22px] h-[22px]" strokeWidth={1.7} aria-hidden="true" />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <h3 className="text-[14.5px] font-bold text-ink leading-snug">
                    {title}
                  </h3>
                  <p className="text-[12.5px] text-muted leading-relaxed">
                    {sub}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Follow & Contact Brand Band */}
      <section
        id="contact-section"
        aria-labelledby="follow-heading"
        className="store-container scroll-mt-24"
      >
        <div className="bg-brand text-on-brand rounded-[20px] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h2 id="follow-heading" className="text-[20px] sm:text-[23px] font-extrabold">
              {t.followTitle}
            </h2>
            <p className="text-[14px] opacity-90 leading-relaxed">
              {t.followSub}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://www.tiktok.com/@al_qaed_store"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-[11px] bg-surface text-ink hover:bg-surface-2 text-[13.5px] font-bold transition-colors"
            >
              <Video className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
              <span>{t.tiktokLabel}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" strokeWidth={1.7} aria-hidden="true" />
            </a>

            {STORE_CONTACT.hasPhone && STORE_CONTACT.whatsappHref && (
              <a
                href={STORE_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-[11px] bg-surface text-ink hover:bg-surface-2 text-[13.5px] font-bold transition-colors"
              >
                <MessageCircle className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
                <span>{t.whatsappLabel}</span>
                <span dir="ltr" className="tabular-nums opacity-80">
                  {STORE_CONTACT.phoneDisplay}
                </span>
              </a>
            )}

            {STORE_CONTACT.hasPhone && STORE_CONTACT.telHref && (
              <a
                href={STORE_CONTACT.telHref}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-[11px] border border-current/40 hover:bg-surface/15 text-[13.5px] font-bold transition-colors"
              >
                <Phone className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
                <span dir="ltr" className="tabular-nums">
                  {STORE_CONTACT.phoneDisplay}
                </span>
              </a>
            )}

            {STORE_CONTACT.hasEmail && STORE_CONTACT.mailtoHref && (
              <a
                href={STORE_CONTACT.mailtoHref}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-[11px] border border-current/40 hover:bg-surface/15 text-[13.5px] font-bold transition-colors"
              >
                <Mail className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
                <span dir="ltr">{STORE_CONTACT.email}</span>
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
