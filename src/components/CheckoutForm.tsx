import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CartItem } from "../types/store";
import { useI18n } from "../utils/i18n";
import { buildWhatsAppOrderMessage } from "../data/products";
import { buildWhatsAppUrl } from "../config/store";
import { SafeImage } from "./SafeImage";
import { CheckCircle, Copy, MessageCircle, ShieldCheck } from "lucide-react";

const EGYPT_GOVERNORATES = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "القليوبية",
  "الشرقية",
  "الدقهلية",
  "الغربية",
  "المنوفية",
  "البحيرة",
  "كفر الشيخ",
  "دمياط",
  "بورسعيد",
  "الإسماعيلية",
  "السويس",
  "الفيوم",
  "بني سويف",
  "المنيا",
  "أسيوط",
  "سوهاج",
  "قنا",
  "الأقصر",
  "أسوان",
  "البحر الأحمر",
  "الوادي الجديد",
  "مطروح",
  "شمال سيناء",
  "جنوب سيناء",
];

// Validates Egyptian mobile numbers: 010, 011, 012, 015 followed by 8 digits
const EGYPT_PHONE_REGEX = /^01[0125]\d{8}$/;

function normalizeEgyptianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("20")) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

interface CheckoutFormProps {
  cartItems: CartItem[];
  onClearCart: () => void;
}

interface FormErrors {
  name?: string;
  phone?: string;
  governorate?: string;
  address?: string;
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({
  cartItems,
  onClearCart,
}) => {
  const { t, language, formatPrice } = useI18n();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [governorate, setGovernorate] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const [orderSummaryText, setOrderSummaryText] = useState<string | null>(null);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (fullName.trim().length < 3) {
      next.name = t.errName;
    }
    const cleanPhone = normalizeEgyptianMobile(phone);
    if (!EGYPT_PHONE_REGEX.test(cleanPhone)) {
      next.phone = t.errPhone;
    }
    if (!governorate) {
      next.governorate = t.errGov;
    }
    if (address.trim().length < 8) {
      next.address = t.errAddress;
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const cleanPhone = normalizeEgyptianMobile(phone);
    const ref = `AQ-${Date.now().toString().slice(-6)}`;
    const message = buildWhatsAppOrderMessage(
      cartItems.map((i) => ({
        name: i.product.nameAr,
        quantity: i.quantity,
        price: i.product.price,
        color: i.selectedColor,
        size: i.selectedSize,
      })),
      {
        name: fullName.trim(),
        phone: cleanPhone,
        governorate,
        address: address.trim(),
        notes: notes.trim(),
      },
      ref
    );

    setOrderRef(ref);
    setOrderSummaryText(message);
    onClearCart();
  };

  const handleCopySummary = async () => {
    if (!orderSummaryText) return;
    try {
      await navigator.clipboard.writeText(orderSummaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = orderSummaryText;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } catch {
        setCopied(false);
      }
    }
  };

  if (orderSummaryText && orderRef) {
    const whatsappHref = buildWhatsAppUrl(orderSummaryText);

    return (
      <div className="rounded-[20px] border border-ok/40 bg-surface p-6 sm:p-8 max-w-2xl mx-auto space-y-6 text-start card-shadow">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-ok text-on-ok flex items-center justify-center shrink-0">
            <CheckCircle className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-[20px] font-extrabold text-ink">
              {t.orderReadyTitle}
            </h2>
            <p className="text-[13.5px] text-muted mt-0.5">
              {t.orderRefLabel}:{" "}
              <span className="font-bold text-brand-text tabular-nums">{orderRef}</span>
            </p>
          </div>
        </div>

        <p className="text-[14.5px] text-muted leading-relaxed">
          {whatsappHref ? t.orderReadyWhatsappSub : t.orderReadyCopySub}
        </p>

        <pre className="p-4 rounded-[14px] bg-surface-2 border border-line text-ink text-[13.5px] whitespace-pre-wrap leading-relaxed font-sans overflow-x-auto">
          {orderSummaryText}
        </pre>

        <div className="flex flex-wrap gap-3">
          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[200px] min-h-[46px] px-5 rounded-[11px] bg-ok hover:opacity-95 text-on-ok text-[14px] font-bold flex items-center justify-center gap-2 transition-opacity"
            >
              <MessageCircle className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
              <span>{t.sendWhatsAppBtn}</span>
            </a>
          )}

          <button
            type="button"
            onClick={handleCopySummary}
            className={`flex-1 min-w-[180px] min-h-[46px] px-5 rounded-[11px] text-[14px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              whatsappHref
                ? "bg-surface-2 border border-line-strong hover:border-brand text-ink"
                : "bg-brand hover:bg-brand-600 text-on-brand"
            }`}
          >
            <Copy className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
            <span>{copied ? t.copiedSummaryBtn : t.copySummaryBtn}</span>
          </button>

          <Link
            to="/"
            className="min-h-[46px] px-5 rounded-[11px] bg-surface-2 border border-line-strong hover:border-brand text-ink text-[14px] font-bold inline-flex items-center justify-center transition-colors"
          >
            {t.goHome}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
    >
      {/* Customer Details */}
      <div className="lg:col-span-7 rounded-[14px] border border-line bg-surface p-5 sm:p-7 space-y-5 card-shadow text-start">
        <div className="pb-4 border-b border-line">
          <h2 className="text-[18px] font-extrabold text-ink">
            {t.shippingAddress}
          </h2>
          <p className="text-[13.5px] text-muted mt-1">{t.codNotice}</p>
        </div>

        {/* Full Name */}
        <div className="space-y-1.5">
          <label htmlFor="checkout-name" className="block text-[13.5px] font-bold text-ink">
            {t.fullName}
          </label>
          <input
            id="checkout-name"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "checkout-name-err" : undefined}
            placeholder={t.fullNamePlaceholder}
            className="w-full min-h-[46px] bg-surface-2 px-4 border border-line-strong rounded-[11px] text-[14px] text-ink placeholder:text-muted focus:outline-none focus:border-brand focus:bg-surface"
          />
          {errors.name && (
            <p id="checkout-name-err" role="alert" className="text-[12.5px] text-danger font-semibold">
              {errors.name}
            </p>
          )}
        </div>

        {/* Egyptian Phone */}
        <div className="space-y-1.5">
          <label htmlFor="checkout-phone" className="block text-[13.5px] font-bold text-ink">
            {t.phone}
          </label>
          <input
            id="checkout-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            dir="ltr"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
            }}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "checkout-phone-err" : undefined}
            placeholder="01012345678"
            className="w-full min-h-[46px] bg-surface-2 px-4 border border-line-strong rounded-[11px] text-[14px] tabular-nums text-ink placeholder:text-muted text-start focus:outline-none focus:border-brand focus:bg-surface"
          />
          {errors.phone && (
            <p id="checkout-phone-err" role="alert" className="text-[12.5px] text-danger font-semibold">
              {errors.phone}
            </p>
          )}
        </div>

        {/* Governorate */}
        <div className="space-y-1.5">
          <label htmlFor="checkout-gov" className="block text-[13.5px] font-bold text-ink">
            {t.governorate}
          </label>
          <select
            id="checkout-gov"
            value={governorate}
            onChange={(e) => {
              setGovernorate(e.target.value);
              if (errors.governorate)
                setErrors((prev) => ({ ...prev, governorate: undefined }));
            }}
            aria-invalid={!!errors.governorate}
            aria-describedby={errors.governorate ? "checkout-gov-err" : undefined}
            className="w-full min-h-[46px] bg-surface-2 px-4 border border-line-strong rounded-[11px] text-[14px] text-ink focus:outline-none focus:border-brand focus:bg-surface"
          >
            <option value="">{t.selectGovernorate}</option>
            {EGYPT_GOVERNORATES.map((gov) => (
              <option key={gov} value={gov}>
                {gov}
              </option>
            ))}
          </select>
          {errors.governorate && (
            <p id="checkout-gov-err" role="alert" className="text-[12.5px] text-danger font-semibold">
              {errors.governorate}
            </p>
          )}
        </div>

        {/* Detailed Address */}
        <div className="space-y-1.5">
          <label htmlFor="checkout-address" className="block text-[13.5px] font-bold text-ink">
            {t.address}
          </label>
          <input
            id="checkout-address"
            type="text"
            autoComplete="street-address"
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              if (errors.address)
                setErrors((prev) => ({ ...prev, address: undefined }));
            }}
            aria-invalid={!!errors.address}
            aria-describedby={errors.address ? "checkout-address-err" : undefined}
            placeholder={t.addressPlaceholder}
            className="w-full min-h-[46px] bg-surface-2 px-4 border border-line-strong rounded-[11px] text-[14px] text-ink placeholder:text-muted focus:outline-none focus:border-brand focus:bg-surface"
          />
          {errors.address && (
            <p id="checkout-address-err" role="alert" className="text-[12.5px] text-danger font-semibold">
              {errors.address}
            </p>
          )}
        </div>

        {/* Notes */}
        <div className="space-y-1.5">
          <label htmlFor="checkout-notes" className="block text-[13.5px] font-bold text-ink">
            {t.notes}
          </label>
          <textarea
            id="checkout-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t.notesPlaceholder}
            className="w-full bg-surface-2 px-4 py-3 border border-line-strong rounded-[11px] text-[14px] text-ink placeholder:text-muted focus:outline-none focus:border-brand focus:bg-surface resize-none"
          />
        </div>
      </div>

      {/* Summary */}
      <aside className="lg:col-span-5 rounded-[14px] border border-line bg-surface p-5 sm:p-6 space-y-5 card-shadow text-start">
        <h2 className="text-[18px] font-extrabold text-ink pb-3 border-b border-line">
          {t.orderSummary}
        </h2>

        <ul className="space-y-3 max-h-72 overflow-y-auto pe-1">
          {cartItems.map((item) => {
            const title =
              language === "ar" ? item.product.nameAr : item.product.nameEn;
            return (
              <li
                key={`${item.product.id}-${item.selectedColor || ""}-${item.selectedSize || ""}`}
                className="flex items-center gap-3"
              >
                <SafeImage
                  src={item.product.image}
                  alt={title}
                  width={56}
                  height={56}
                  className="w-14 h-14 rounded-[10px] object-cover bg-surface-3 border border-line shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-bold text-ink truncate">
                    {title}
                  </p>
                  <p className="text-[12px] text-muted">
                    {t.quantity}: <span className="tabular-nums">{item.quantity}</span>
                    {item.selectedColor ? ` · ${item.selectedColor}` : ""}
                    {item.selectedSize ? ` · ${item.selectedSize}` : ""}
                  </p>
                </div>
                <span className="text-[13.5px] font-bold text-ink shrink-0 tabular-nums">
                  {formatPrice(item.product.price * item.quantity)}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="pt-4 border-t border-line space-y-2 text-[14px]">
          <div className="flex justify-between text-muted">
            <span>{t.subtotal}</span>
            <span className="font-bold text-ink tabular-nums">
              {formatPrice(subtotal)}
            </span>
          </div>
          <div className="flex justify-between text-muted">
            <span>{t.shipping}</span>
            <span className="text-[12.5px] text-muted">{t.shippingTbd}</span>
          </div>
          <div className="flex justify-between text-[16px] font-extrabold text-ink pt-2 border-t border-line">
            <span>{t.total}</span>
            <span className="text-brand-text tabular-nums">
              {formatPrice(subtotal)}
            </span>
          </div>
        </div>

        <button
          type="submit"
          className="w-full min-h-[48px] rounded-[11px] bg-brand hover:bg-brand-600 text-on-brand text-[14.5px] font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <ShieldCheck className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
          <span>{t.confirmOrder}</span>
        </button>

        <p className="text-[12.5px] text-muted text-center leading-relaxed">
          {t.noCardNotice}
        </p>
      </aside>
    </form>
  );
};
