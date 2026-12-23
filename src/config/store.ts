/**
 * Single store configuration sourced strictly from build-time environment variables.
 * Never hardcode private phone numbers, wallet numbers, or developer instructions in UI code.
 * Unconfigured values evaluate to empty/null so callers hide those elements cleanly.
 */

const rawWhatsApp = String(import.meta.env.VITE_STORE_WHATSAPP ?? "").trim();
const rawEmail = String(import.meta.env.VITE_STORE_EMAIL ?? "").trim();
const rawDepositEnabled = String(import.meta.env.VITE_DEPOSIT_ENABLED ?? "").trim().toLowerCase();
const rawDepositPercent = Number(String(import.meta.env.VITE_DEPOSIT_PERCENT ?? "").trim());
const rawWalletNumber = String(import.meta.env.VITE_DEPOSIT_WALLET_NUMBER ?? "").trim();
const rawWalletLabel = String(import.meta.env.VITE_DEPOSIT_WALLET_LABEL ?? "").trim();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizePhone(input: string): {
  waDigits: string;
  telHref: string;
  phoneDisplay: string;
} | null {
  const digits = input.replace(/\D/g, "");
  if (!digits || digits.length < 10) return null;

  // Normalize Egyptian local mobile format (01XXXXXXXXX -> 201XXXXXXXXX)
  if (digits.length === 11 && /^01[0125]\d{8}$/.test(digits)) {
    const waDigits = `20${digits.slice(1)}`;
    return {
      waDigits,
      telHref: `tel:+${waDigits}`,
      phoneDisplay: digits,
    };
  }

  // Normalize Egyptian international format (201XXXXXXXXX)
  if (digits.length === 12 && /^201[0125]\d{8}$/.test(digits)) {
    return {
      waDigits: digits,
      telHref: `tel:+${digits}`,
      phoneDisplay: `0${digits.slice(2)}`,
    };
  }

  // Generic international digits
  return {
    waDigits: digits,
    telHref: `tel:+${digits}`,
    phoneDisplay: `+${digits}`,
  };
}

const normalizedPhone = normalizePhone(rawWhatsApp);
const normalizedEmail = EMAIL_REGEX.test(rawEmail) ? rawEmail : "";
const depositPercent =
  Number.isFinite(rawDepositPercent) && rawDepositPercent > 0 && rawDepositPercent <= 100
    ? rawDepositPercent
    : 0;

export const storeConfig = {
  payments: {
    depositEnabled: rawDepositEnabled === "true",
    depositPercent,
    walletNumber: rawWalletNumber,
    walletLabel: rawWalletLabel,
    whatsappNumber: normalizedPhone?.waDigits || "",
  },
  contact: {
    phoneDisplay: normalizedPhone?.phoneDisplay || "",
    telHref: normalizedPhone?.telHref || null,
    whatsappHref: normalizedPhone ? `https://wa.me/${normalizedPhone.waDigits}` : null,
    email: normalizedEmail,
    mailtoHref: normalizedEmail ? `mailto:${normalizedEmail}` : null,
    hasPhone: Boolean(normalizedPhone),
    hasEmail: Boolean(normalizedEmail),
    hasAnyContact: Boolean(normalizedPhone || normalizedEmail),
  },
};

export const STORE_CONTACT = {
  whatsappNumber: storeConfig.payments.whatsappNumber,
  phoneDisplay: storeConfig.contact.phoneDisplay,
  telHref: storeConfig.contact.telHref,
  whatsappHref: storeConfig.contact.whatsappHref,
  email: storeConfig.contact.email,
  mailtoHref: storeConfig.contact.mailtoHref,
  hasPhone: storeConfig.contact.hasPhone,
  hasEmail: storeConfig.contact.hasEmail,
  hasAnyContact: storeConfig.contact.hasAnyContact,
};

export function isDepositActive(): boolean {
  return (
    storeConfig.payments.depositEnabled &&
    storeConfig.payments.depositPercent > 0 &&
    storeConfig.payments.walletNumber.length > 0
  );
}

/**
 * Computes the upfront deposit from the order subtotal ONLY (never shipping),
 * rounded to the nearest whole Egyptian pound.
 */
export function calculateDepositBreakdown(subtotal: number): {
  depositAmount: number;
  remainingAmount: number;
  depositPercent: number;
} {
  const pct = isDepositActive() ? storeConfig.payments.depositPercent : 0;
  const depositAmount = pct > 0 ? Math.round((subtotal * pct) / 100) : 0;
  const remainingAmount = Math.max(0, subtotal - depositAmount);
  return {
    depositAmount,
    remainingAmount,
    depositPercent: pct,
  };
}

export function buildWhatsAppUrl(message: string): string | null {
  if (!storeConfig.payments.whatsappNumber) return null;
  return `https://wa.me/${storeConfig.payments.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
