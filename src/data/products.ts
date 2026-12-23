/**
 * PRODUCT CATALOGUE DATA LAYER
 * ---------------------------------------------------------------------------
 * The demo catalogue has been intentionally removed.
 * Populate `PRODUCTS` only with verified real supplier listings.
 */

import { CategoryInfo, GovernorateId, Product } from "../types/store";

export const SITE_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SITE_URL) ||
  "https://alqaed-store.vercel.app";

export const SHIPPING_CONFIG = {
  isConfirmed: false,
  flatFeeEgp: null as number | null,
  freeThresholdEgp: null as number | null,
};

export const GOVERNORATE_IDS: GovernorateId[] = [
  "cairo",
  "giza",
  "alexandria",
  "qalyubia",
  "sharqia",
  "dakahlia",
  "gharbia",
  "menoufia",
  "beheira",
  "kafr-el-sheikh",
  "damietta",
  "port-said",
  "ismailia",
  "suez",
  "faiyum",
  "beni-suef",
  "minya",
  "assiut",
  "sohag",
  "qena",
  "luxor",
  "aswan",
  "red-sea",
  "new-valley",
  "matrouh",
  "north-sinai",
  "south-sinai",
];

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: "electronics",
    type: "Electronics",
    labelAr: "إلكترونيات",
    labelEn: "Electronics",
    descriptionAr: "هواتف وحواسيب وسماعات مختارة.",
    descriptionEn: "Selected smartphones, laptops, and audio gear.",
  },
  {
    slug: "accessories",
    type: "Accessories",
    labelAr: "ساعات وإكسسوارات",
    labelEn: "Watches & Accessories",
    descriptionAr: "ساعات، حقائب، ونظارات شمسية.",
    descriptionEn: "Watches, bags, and sunglasses.",
  },
  {
    slug: "fashion",
    type: "Fashion",
    labelAr: "أزياء وملابس",
    labelEn: "Fashion",
    descriptionAr: "ملابس وإطلالات يومية.",
    descriptionEn: "Everyday apparel and outerwear.",
  },
  {
    slug: "general",
    type: "General",
    labelAr: "منتجات عامة",
    labelEn: "General",
    descriptionAr: "مستلزمات يومية عملية.",
    descriptionEn: "Practical everyday essentials.",
  },
];

export const PRODUCTS: Product[] = [];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug && p.status !== "hidden");
}

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function formatEgp(amount: number, lang: "ar" | "en" = "ar"): string {
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount);
  return lang === "ar" ? `${formatted} ج.م` : `${formatted} EGP`;
}

export interface OrderMessageDeposit {
  required: boolean;
  percent: number;
  depositAmount: number;
  remainingAmount: number;
  walletNumber: string;
  walletLabel?: string;
}

export function buildOrderMessage(
  items: { name: string; quantity: number; price: number; color?: string; size?: string }[],
  customer: {
    name: string;
    phone: string;
    governorate: string;
    address: string;
    notes?: string;
  },
  orderRef: string,
  lang: "ar" | "en" = "ar",
  deposit?: OrderMessageDeposit
): string {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const fmt = (n: number) => formatEgp(n, lang);

  if (lang === "en") {
    const lines = [
      "New Order — Al Qaed Store",
      `Reference: ${orderRef}`,
      "────────────────────",
      ...items.map((item, idx) => {
        const opts = [item.color, item.size].filter(Boolean).join(" / ");
        return `${idx + 1}. ${item.name}${opts ? ` (${opts})` : ""} — Qty: ${item.quantity} x ${fmt(
          item.price
        )} = ${fmt(item.price * item.quantity)}`;
      }),
      "────────────────────",
      `Subtotal: ${fmt(subtotal)}`,
      "Shipping: Confirmed with order",
      `Total (excl. shipping): ${fmt(subtotal)}`,
      deposit?.required
        ? `Payment Method: Upfront deposit (${deposit.percent}%) + Cash on Delivery`
        : "Payment Method: Cash on Delivery",
      ...(deposit?.required
        ? [
            `Deposit Required: Yes (${deposit.percent}%)`,
            `Deposit Amount: ${fmt(deposit.depositAmount)}`,
            `Remaining Cash on Delivery: ${fmt(deposit.remainingAmount)}`,
            `Transfer Wallet: ${deposit.walletLabel ? `${deposit.walletLabel} — ` : ""}${deposit.walletNumber}`,
            "Deposit receipt status: Not verified yet",
          ]
        : []),
      "",
      `Name: ${customer.name}`,
      `Phone: ${customer.phone}`,
      `Governorate: ${customer.governorate}`,
      `Address: ${customer.governorate} - ${customer.address}`,
      ...(customer.notes?.trim() ? [`Notes: ${customer.notes.trim()}`] : []),
    ];
    return lines.join("\n");
  }

  const lines = [
    "طلب جديد من القائد ستور",
    `رقم المرجع: ${orderRef}`,
    "────────────────────",
    ...items.map((item, idx) => {
      const opts = [item.color, item.size].filter(Boolean).join(" / ");
      return `${idx + 1}. ${item.name}${opts ? ` (${opts})` : ""} — الكمية: ${item.quantity} × ${fmt(
        item.price
      )} = ${fmt(item.price * item.quantity)}`;
    }),
    "────────────────────",
    `الإجمالي الفرعي: ${fmt(subtotal)}`,
    "الشحن: يُحدد عند التأكيد",
    `الإجمالي (قبل الشحن): ${fmt(subtotal)}`,
    deposit?.required
      ? `طريقة الدفع: عربون (${deposit.percent}%) + الدفع عند الاستلام`
      : "طريقة الدفع: الدفع عند الاستلام",
    ...(deposit?.required
      ? [
          `مطلوب عربون: نعم (${deposit.percent}%)`,
          `قيمة العربون: ${fmt(deposit.depositAmount)}`,
          `المتبقي عند الاستلام: ${fmt(deposit.remainingAmount)}`,
          `محفظة التحويل: ${deposit.walletLabel ? `${deposit.walletLabel} — ` : ""}${deposit.walletNumber}`,
          "حالة إيصال العربون: لم يتم التحقق منه بعد",
        ]
      : []),
    "",
    `الاسم: ${customer.name}`,
    `الهاتف: ${customer.phone}`,
    `المحافظة: ${customer.governorate}`,
    `العنوان: ${customer.governorate} - ${customer.address}`,
    ...(customer.notes?.trim() ? [`ملاحظات: ${customer.notes.trim()}`] : []),
  ];
  return lines.join("\n");
}

export function buildDepositReceiptMessage(
  orderRef: string,
  depositAmount: number,
  lang: "ar" | "en" = "ar"
): string {
  const formatted = formatEgp(depositAmount, lang);
  if (lang === "en") {
    return `Hello, I transferred the deposit of ${formatted} for order ${orderRef}. Here is the transfer receipt.`;
  }
  return `مرحباً، تم تحويل العربون بقيمة ${formatted} لطلب رقم ${orderRef}. مرفق إيصال التحويل.`;
}
