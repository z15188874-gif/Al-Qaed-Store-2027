import React from "react";
import { Users, Video, Compass, ExternalLink } from "lucide-react";
import { SafeImage } from "./SafeImage";

// TODO: Add verified public profile URLs for Instagram and Facebook when available.
// Invite/share-wall links were removed so visitors never hit dead or login-walled pages.
const SOCIAL_LINKS = [
  {
    name: "TikTok",
    labelAr: "تيك توك القائد ستور",
    url: "https://www.tiktok.com/@al_qaed_store",
    icon: Video,
  },
];

export const AboutAndSocial: React.FC = () => {
  return (
    <section
      id="about-us-section"
      aria-labelledby="about-heading"
      className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-12 relative z-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* About Us */}
        <div className="lg:col-span-7 rounded-3xl bg-[#0b1019] border border-slate-800 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#f59e0b]/12 border border-[#f59e0b]/30 text-[#f59e0b]">
                <Users className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#f59e0b]">تعرف علينا</p>
                <h2 id="about-heading" className="text-xl sm:text-2xl font-extrabold text-white">
                  من نحن — القائد ستور
                </h2>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border-r-2 border-[#f59e0b] space-y-1.5">
              <p className="font-bold text-sm sm:text-base text-[#f59e0b]">
                «القائد ستور… كله عندنا على طول»
              </p>
              <p className="font-semibold text-sm text-slate-200">
                «القائد ستور… الجودة من غير غرور»
              </p>
            </div>

            <p className="text-sm text-slate-200 leading-relaxed">
              متجر القائد ستور يقدم تشكيلة مختارة من الإلكترونيات والساعات والإكسسوارات والأزياء. نحرص على وضوح الأسعار وسهولة الطلب بدون تعقيد، مع خيار الدفع عند الاستلام وتأكيد تفاصيل التوصيل مباشرة معك.
            </p>
          </div>

          {/* Founder Mini Card using resized local WebP (528x704 max display ~120px) */}
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-5 border-t border-slate-800">
            <SafeImage
              src="/images/founder.webp"
              alt="م. زياد علي محمد محمد خزيم خاطر"
              width={96}
              height={128}
              className="w-24 h-32 rounded-xl object-cover border border-slate-700 shrink-0"
            />
            <div className="text-center sm:text-right space-y-1">
              <p className="text-xs font-bold text-[#f59e0b]">مؤسس ومطور المتجر</p>
              <h3 className="text-base font-bold text-white">
                م. زياد علي محمد محمد خزيم خاطر
              </h3>
              <p className="text-sm text-slate-300">
                تجربة تسوق بسيطة وواضحة — تفاصيل الشحن والاستبدال تُؤكد عند التواصل معك.
              </p>
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="lg:col-span-5 rounded-3xl bg-[#0b1019] border border-slate-800 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-500/15 border border-indigo-400/30 text-indigo-300">
                <Compass className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#f59e0b]">تواصل معنا</p>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  حسابنا الرسمي
                </h2>
              </div>
            </div>

            <p className="text-sm text-slate-200 leading-relaxed">
              تابع أحدث المنتجات والعروض عبر الحساب الرسمي للقائد ستور.
            </p>

            <div className="space-y-3 pt-1">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-700 hover:border-[#f59e0b] text-slate-100 hover:text-[#f59e0b] transition"
                  >
                    <span className="flex items-center gap-3">
                      <span className="p-2 rounded-xl bg-slate-900 border border-slate-700">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-bold">{social.labelAr}</span>
                    </span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
