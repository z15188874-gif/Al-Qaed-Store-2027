/**
 * Single store contact configuration sourced strictly from build-time env vars.
 * Never hardcode private numbers or developer instructions in UI components.
 * Unconfigured values evaluate to null/empty so callers hide those elements entirely.
 */

const rawWhatsApp = String(import.meta.env.VITE_STORE_WHATSAPP ?? "").trim();
const rawEmail = String(import.meta.env.VITE_STORE_EMAIL ?? "").trim();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeWhatsApp(input: string): {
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

const normalizedPhone = normalizeWhatsApp(rawWhatsApp);
const normalizedEmail = EMAIL_REGEX.test(rawEmail) ? rawEmail : "";

export const STORE_CONTACT = {
  whatsappNumber: normalizedPhone?.waDigits || "",
  phoneDisplay: normalizedPhone?.phoneDisplay || "",
  telHref: normalizedPhone?.telHref || null,
  whatsappHref: normalizedPhone ? `https://wa.me/${normalizedPhone.waDigits}` : null,
  email: normalizedEmail,
  mailtoHref: normalizedEmail ? `mailto:${normalizedEmail}` : null,
  hasPhone: Boolean(normalizedPhone),
  hasEmail: Boolean(normalizedEmail),
  hasAnyContact: Boolean(normalizedPhone || normalizedEmail),
};

export function buildWhatsAppUrl(message: string): string | null {
  if (!STORE_CONTACT.whatsappNumber) return null;
  return `https://wa.me/${STORE_CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
