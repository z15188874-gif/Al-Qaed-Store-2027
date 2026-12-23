import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CartItem } from "../types/store";
import { useI18n } from "../utils/i18n";
import {
  buildWhatsAppOrderMessage,
  STORE_WHATSAPP_NUMBER,
} from "../data/products";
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
  const { t, formatPrice } = useI18n();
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
      next.name = "يرجى إدخال الاسم بالكامل (3 أحرف على الأقل).";
    }
    const cleanPhone = phone.replace(/[\s\-+]/g, "");
    if (!EGYPT_PHONE_REGEX.test(cleanPhone)) {
      next.phone = "يرجى إدخال رقم موبايل مصري صحيح (11 رقماً يبدأ بـ 010 أو 011 أو 012 أو 015).";
    }
    if (!governorate) {
      next.governorate = "يرجى اختيار المحافظة.";
    }
    if (address.trim().length < 8) {
      next.address = "يرجى إدخال عنوان التوصيل بالتفصيل.";
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const cleanPhone = phone.replace(/[\s\-+]/g, "");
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
      setCopied(false);
    }
  };

  if (orderSummaryText && orderRef) {
    const whatsappHref = STORE_WHATSAPP_NUMBER
      ? `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(orderSummaryText)}`
      : null;

    return (
      <div className="rounded-3xl border border-emerald-700/60 bg-[#0b1019] p-6 sm:p-8 max-w-2xl mx-auto space-y-6 text-right">
        <div className="flex items-center gap-3 text-emerald-400">
          <CheckCircle className="w-8 h-8 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="text-xl font-extrabold text-white">
              تم تجهيز ملخص طلبك بنجاح
            </h2>
            <p className="text-sm text-slate-300 mt-0.5">
              رقم المرجع: <span className="font-mono font-bold text-[#f59e0b]">{orderRef}</span>
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-200 leading-relaxed">
          المتجر يعمل حالياً بوضع الكتالوج المباشر بدون قاعدة بيانات على الخادم. انسخ تفاصيل الطلب التالية لإرسالها وتأكيد الشحن والدفع عند الاستلام.
        </p>

        <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-slate-100 text-sm whitespace-pre-wrap leading-relaxed font-sans overflow-x-auto">
          {orderSummaryText}
        </pre>

        <div className="flex flex-wrap gap-3">
          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[200px] py-3 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#070b12] text-sm font-bold flex items-center justify-center gap-2 transition"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>إرسال الطلب عبر واتساب</span>
            </a>
          )}

          <button
            type="button"
            onClick={handleCopySummary}
            className="flex-1 min-w-[180px] py-3 px-5 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-[#070b12] text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            <span>{copied ? "تم نسخ تفاصيل الطلب" : "نسخ تفاصيل الطلب"}</span>
          </button>

          <Link
            to="/"
            className="py-3 px-5 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-500 text-slate-100 text-sm font-semibold text-center transition"
          >
            {t.goHome}
          </Link>
        </div>

        {!whatsappHref && (
          <p className="text-xs text-amber-300 bg-amber-950/30 border border-amber-800/50 rounded-xl p-3">
            ملاحظة للمالك: أضف رقم واتساب المتجر الرسمي في متغير البيئة{" "}
            <span className="font-mono">VITE_STORE_WHATSAPP</span> لتفعيل زر الإرسال المباشر عبر واتساب.
          </p>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
    >
      {/* Customer Details */}
      <div className="lg:col-span-7 rounded-3xl border border-slate-800 bg-[#0b1019] p-6 sm:p-8 space-y-5">
        <div className="pb-4 border-b border-slate-800">
          <h2 className="text-lg font-extrabold text-white">
            {t.shippingAddress}
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            طريقة الدفع المتاحة حالياً: الدفع عند الاستلام فقط.
          </p>
        </div>

        {/* Full Name */}
        <div className="space-y-1.5">
          <label htmlFor="checkout-name" className="block text-sm font-bold text-slate-100">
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
            placeholder="مثال: أحمد محمد علي"
            className="w-full bg-slate-950 px-4 py-3 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#f59e0b]"
          />
          {errors.name && (
            <p id="checkout-name-err" className="text-xs text-red-300 font-semibold">
              {errors.name}
            </p>
          )}
        </div>

        {/* Egyptian Phone */}
        <div className="space-y-1.5">
          <label htmlFor="checkout-phone" className="block text-sm font-bold text-slate-100">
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
            className="w-full bg-slate-950 px-4 py-3 border border-slate-700 rounded-xl text-sm font-mono text-white placeholder-slate-400 text-right focus:outline-none focus:border-[#f59e0b]"
          />
          {errors.phone && (
            <p id="checkout-phone-err" className="text-xs text-red-300 font-semibold">
              {errors.phone}
            </p>
          )}
        </div>

        {/* Governorate */}
        <div className="space-y-1.5">
          <label htmlFor="checkout-gov" className="block text-sm font-bold text-slate-100">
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
            className="w-full bg-slate-950 px-4 py-3 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-[#f59e0b]"
          >
            <option value="">اختر المحافظة</option>
            {EGYPT_GOVERNORATES.map((gov) => (
              <option key={gov} value={gov}>
                {gov}
              </option>
            ))}
          </select>
          {errors.governorate && (
            <p id="checkout-gov-err" className="text-xs text-red-300 font-semibold">
              {errors.governorate}
            </p>
          )}
        </div>

        {/* Detailed Address */}
        <div className="space-y-1.5">
          <label htmlFor="checkout-address" className="block text-sm font-bold text-slate-100">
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
            placeholder="الشارع، رقم المبنى، الدور، علامة مميزة"
            className="w-full bg-slate-950 px-4 py-3 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#f59e0b]"
          />
          {errors.address && (
            <p id="checkout-address-err" className="text-xs text-red-300 font-semibold">
              {errors.address}
            </p>
          )}
        </div>

        {/* Notes */}
        <div className="space-y-1.5">
          <label htmlFor="checkout-notes" className="block text-sm font-bold text-slate-100">
            {t.notes}
          </label>
          <textarea
            id="checkout-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="وقت مناسب للتواصل أو أي تفاصيل أخرى"
            className="w-full bg-slate-950 px-4 py-3 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#f59e0b] resize-none"
          />
        </div>
      </div>

      {/* Summary */}
      <aside className="lg:col-span-5 rounded-3xl border border-slate-800 bg-[#0b1019] p-6 space-y-5">
        <h2 className="text-lg font-extrabold text-white pb-3 border-b border-slate-800">
          ملخص الطلب
        </h2>

        <ul className="space-y-3 max-h-72 overflow-y-auto pl-1">
          {cartItems.map((item) => (
            <li
              key={`${item.product.id}-${item.selectedColor || ""}-${item.selectedSize || ""}`}
              className="flex items-center gap-3"
            >
              <SafeImage
                src={item.product.image}
                alt={item.product.nameAr}
                width={52}
                height={52}
                className="w-13 h-13 rounded-lg object-cover border border-slate-800 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-white truncate">
                  {item.product.nameAr}
                </p>
                <p className="text-xs text-slate-300">
                  الكمية: <span className="font-mono">{item.quantity}</span>
                  {item.selectedColor ? ` · ${item.selectedColor}` : ""}
                  {item.selectedSize ? ` · ${item.selectedSize}` : ""}
                </p>
              </div>
              <span className="text-sm font-mono font-bold text-[#f59e0b] shrink-0">
                {formatPrice(item.product.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="pt-4 border-t border-slate-800 space-y-2 text-sm">
          <div className="flex justify-between text-slate-200">
            <span>{t.subtotal}</span>
            <span className="font-mono font-bold">{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-200">
            <span>{t.shipping}</span>
            <span className="text-xs text-slate-300">{t.shippingTbd}</span>
          </div>
          <div className="flex justify-between text-base font-extrabold text-white pt-2 border-t border-slate-800">
            <span>{t.total}</span>
            <span className="font-mono text-[#f59e0b]">{formatPrice(subtotal)}</span>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-[#070b12] text-sm font-bold transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>{t.confirmOrder}</span>
        </button>

        <p className="text-xs text-slate-300 text-center leading-relaxed">
          لا نطلب أي بيانات بطاقة بنكية. يتم تأكيد الطلب والدفع نقداً عند الاستلام.
        </p>
      </aside>
    </form>
  );
};
