import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CartItem } from "../types/store";
import { useI18n } from "../utils/i18n";
import {
  GOVERNORATE_IDS,
  buildDepositReceiptMessage,
  buildOrderMessage,
} from "../data/products";
import {
  buildWhatsAppUrl,
  calculateDepositBreakdown,
  isDepositActive,
  storeConfig,
} from "../config/store";
import { SafeImage } from "./SafeImage";
import { Check, CheckCircle, Copy, MessageCircle, ShieldCheck, Wallet } from "lucide-react";

// Validates Egyptian mobile numbers: 010, 011, 012, 015 followed by 8 digits
const EGYPT_PHONE_REGEX = /^01[0125]\d{8}$/;

function normalizeEgyptianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("20")) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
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

interface CompletedOrder {
  ref: string;
  summaryText: string;
  depositRequired: boolean;
  depositAmount: number;
  remainingAmount: number;
  walletNumber: string;
  walletLabel: string;
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({
  cartItems,
  onClearCart,
}) => {
  const { t, language, formatPrice, getGovernorateLabel, getVariantLabel } = useI18n();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [governorateId, setGovernorateId] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(null);
  const [summaryCopied, setSummaryCopied] = useState(false);
  const [walletCopied, setWalletCopied] = useState(false);

  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  const depositEnabled = isDepositActive();
  const { depositAmount, remainingAmount, depositPercent } =
    calculateDepositBreakdown(subtotal);
  const walletNumber = storeConfig.payments.walletNumber;
  const walletLabel = storeConfig.payments.walletLabel;

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (fullName.trim().length < 3) {
      next.name = t.errName;
    }
    const cleanPhone = normalizeEgyptianMobile(phone);
    if (!EGYPT_PHONE_REGEX.test(cleanPhone)) {
      next.phone = t.errPhone;
    }
    if (!governorateId) {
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
    const governorateLabel = getGovernorateLabel(governorateId);

    const message = buildOrderMessage(
      cartItems.map((i) => ({
        name: language === "ar" ? i.product.nameAr : i.product.nameEn,
        quantity: i.quantity,
        price: i.product.price,
        color: i.selectedColor ? getVariantLabel(i.selectedColor) : undefined,
        size: i.selectedSize,
      })),
      {
        name: fullName.trim(),
        phone: cleanPhone,
        governorate: governorateLabel,
        address: address.trim(),
        notes: notes.trim(),
      },
      ref,
      language,
      depositEnabled
        ? {
            required: true,
            percent: depositPercent,
            depositAmount,
            remainingAmount,
            walletNumber,
            walletLabel,
          }
        : undefined
    );

    setCompletedOrder({
      ref,
      summaryText: message,
      depositRequired: depositEnabled,
      depositAmount,
      remainingAmount,
      walletNumber,
      walletLabel,
    });
    onClearCart();
  };

  const handleCopySummary = async () => {
    if (!completedOrder) return;
    const ok = await copyText(completedOrder.summaryText);
    setSummaryCopied(ok);
    if (ok) window.setTimeout(() => setSummaryCopied(false), 2000);
  };

  const handleCopyWallet = async (value: string) => {
    if (!value) return;
    const ok = await copyText(value);
    setWalletCopied(ok);
    if (ok) window.setTimeout(() => setWalletCopied(false), 2000);
  };

  if (completedOrder) {
    const orderWhatsappHref = buildWhatsAppUrl(completedOrder.summaryText);
    const receiptWhatsappHref = completedOrder.depositRequired
      ? buildWhatsAppUrl(
          buildDepositReceiptMessage(
            completedOrder.ref,
            completedOrder.depositAmount,
            language
          )
        )
      : null;

    return (
      <div className="rounded-[20px] border border-brand/30 bg-surface p-6 sm:p-8 max-w-2xl mx-auto space-y-6 text-start card-shadow">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-brand text-on-brand flex items-center justify-center shrink-0">
            <CheckCircle className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-[20px] font-extrabold text-ink">
              {completedOrder.depositRequired
                ? t.orderReadyDepositTitle
                : t.orderReadyTitle}
            </h2>
            <p className="text-[13.5px] text-muted mt-0.5">
              {t.orderRefLabel}:{" "}
              <span className="font-bold text-brand-text tabular-nums">
                {completedOrder.ref}
              </span>
            </p>
          </div>
        </div>

        <p className="text-[14.5px] text-muted leading-relaxed">
          {completedOrder.depositRequired
            ? receiptWhatsappHref
              ? t.orderReadyDepositWhatsappSub
              : t.orderReadyDepositCopySub
            : orderWhatsappHref
            ? t.orderReadyWhatsappSub
            : t.orderReadyCopySub}
        </p>

        {/* Deposit Transfer Box on Confirmation */}
        {completedOrder.depositRequired && (
          <div className="rounded-[14px] border border-brand/40 bg-brand-50 p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 text-brand-text font-extrabold text-[15px]">
              <Wallet className="w-5 h-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <span>{t.depositBlockTitle}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14px]">
              <div className="rounded-[11px] bg-surface border border-line p-3">
                <p className="text-[12.5px] text-muted">{t.depositAmountLabel}</p>
                <p className="text-[18px] font-extrabold text-brand-text tabular-nums">
                  {formatPrice(completedOrder.depositAmount)}
                </p>
              </div>
              <div className="rounded-[11px] bg-surface border border-line p-3">
                <p className="text-[12.5px] text-muted">{t.remainingCodLabel}</p>
                <p className="text-[18px] font-extrabold text-ink tabular-nums">
                  {formatPrice(completedOrder.remainingAmount)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[11px] bg-surface border border-line p-3">
              <div className="min-w-0">
                <p className="text-[12.5px] text-muted">
                  {completedOrder.walletLabel || t.walletNumberLabel}
                </p>
                <p
                  dir="ltr"
                  className="text-[16px] font-extrabold text-ink tabular-nums select-all"
                >
                  {completedOrder.walletNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyWallet(completedOrder.walletNumber)}
                className="min-h-[44px] px-4 rounded-[10px] bg-brand-50 hover:bg-brand text-brand-text hover:text-on-brand border border-brand/40 text-[13px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {walletCopied ? (
                  <Check className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
                )}
                <span>{walletCopied ? t.copiedWalletBtn : t.copyWalletBtn}</span>
              </button>
            </div>
          </div>
        )}

        <pre className="p-4 rounded-[14px] bg-surface-2 border border-line text-ink text-[13.5px] whitespace-pre-wrap leading-relaxed font-sans overflow-x-auto">
          {completedOrder.summaryText}
        </pre>

        <div className="flex flex-wrap gap-3">
          {completedOrder.depositRequired && receiptWhatsappHref ? (
            <a
              href={receiptWhatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[220px] min-h-[46px] px-5 rounded-[11px] bg-brand hover:bg-brand-600 text-on-brand text-[14px] font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
              <span>{t.sendReceiptWhatsAppBtn}</span>
            </a>
          ) : (
            orderWhatsappHref && (
              <a
                href={orderWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[200px] min-h-[46px] px-5 rounded-[11px] bg-brand hover:bg-brand-600 text-on-brand text-[14px] font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
                <span>{t.sendWhatsAppBtn}</span>
              </a>
            )
          )}

          <button
            type="button"
            onClick={handleCopySummary}
            className={`flex-1 min-w-[180px] min-h-[46px] px-5 rounded-[11px] text-[14px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              orderWhatsappHref || receiptWhatsappHref
                ? "bg-surface-2 border border-line-strong hover:border-brand text-ink"
                : "bg-brand hover:bg-brand-600 text-on-brand"
            }`}
          >
            <Copy className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
            <span>{summaryCopied ? t.copiedSummaryBtn : t.copySummaryBtn}</span>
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
          <p className="text-[13.5px] text-muted mt-1">
            {depositEnabled ? t.depositNotice : t.codNotice}
          </p>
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
            value={governorateId}
            onChange={(e) => {
              setGovernorateId(e.target.value);
              if (errors.governorate)
                setErrors((prev) => ({ ...prev, governorate: undefined }));
            }}
            aria-invalid={!!errors.governorate}
            aria-describedby={errors.governorate ? "checkout-gov-err" : undefined}
            className="w-full min-h-[46px] bg-surface-2 px-4 border border-line-strong rounded-[11px] text-[14px] text-ink focus:outline-none focus:border-brand focus:bg-surface"
          >
            <option value="">{t.selectGovernorate}</option>
            {GOVERNORATE_IDS.map((id) => (
              <option key={id} value={id}>
                {getGovernorateLabel(id)}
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

      {/* Summary & Optional Deposit Block */}
      <aside className="lg:col-span-5 rounded-[14px] border border-line bg-surface p-5 sm:p-6 space-y-5 card-shadow text-start">
        <h2 className="text-[18px] font-extrabold text-ink pb-3 border-b border-line">
          {t.orderSummary}
        </h2>

        <ul className="space-y-3 max-h-72 overflow-y-auto pe-1">
          {cartItems.map((item) => {
            const title =
              language === "ar" ? item.product.nameAr : item.product.nameEn;
            const colorLabel = item.selectedColor
              ? getVariantLabel(item.selectedColor)
              : "";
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
                    {colorLabel ? ` · ${colorLabel}` : ""}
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

        {/* Manual Deposit Block (only when enabled & wallet configured) */}
        {depositEnabled && (
          <div className="rounded-[14px] border border-brand/40 bg-brand-50 p-4 space-y-3">
            <div className="flex items-center gap-2 text-brand-text font-extrabold text-[14.5px]">
              <Wallet className="w-[18px] h-[18px] shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <span>{t.depositBlockTitle}</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-[10px] bg-surface border border-line p-2.5">
                <p className="text-[12px] text-muted">
                  {t.depositAmountLabel} ({depositPercent}%)
                </p>
                <p className="text-[16px] font-extrabold text-brand-text tabular-nums">
                  {formatPrice(depositAmount)}
                </p>
              </div>
              <div className="rounded-[10px] bg-surface border border-line p-2.5">
                <p className="text-[12px] text-muted">{t.remainingCodLabel}</p>
                <p className="text-[16px] font-extrabold text-ink tabular-nums">
                  {formatPrice(remainingAmount)}
                </p>
              </div>
            </div>

            <p className="text-[12px] text-muted">{t.depositPercentNote}</p>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-surface border border-line p-3">
              <div className="min-w-0">
                <p className="text-[12px] text-muted">
                  {walletLabel || t.walletNumberLabel}
                </p>
                <p
                  dir="ltr"
                  className="text-[15px] font-extrabold text-ink tabular-nums select-all"
                >
                  {walletNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyWallet(walletNumber)}
                className="min-h-[44px] px-3.5 rounded-[10px] bg-brand-50 hover:bg-brand text-brand-text hover:text-on-brand border border-brand/40 text-[12.5px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {walletCopied ? (
                  <Check className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
                )}
                <span>{walletCopied ? t.copiedWalletBtn : t.copyWalletBtn}</span>
              </button>
            </div>

            <p className="text-[12.5px] text-ink leading-relaxed">
              {t.depositInstructions}
            </p>
          </div>
        )}

        <button
          type="submit"
          className="w-full min-h-[48px] rounded-[11px] bg-brand hover:bg-brand-600 text-on-brand text-[14.5px] font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <ShieldCheck className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
          <span>
            {depositEnabled ? t.confirmOrderPendingDeposit : t.confirmOrder}
          </span>
        </button>

        <p className="text-[12.5px] text-muted text-center leading-relaxed">
          {t.noCardNotice}
        </p>
      </aside>
    </form>
  );
};
