/**
 * STATIC PRODUCT CATALOGUE (D1 = none)
 * ---------------------------------------------------------------------------
 * This single file is the source of truth for all products and categories.
 * Adding, editing, or removing a product only requires updating this file.
 *
 * TODO (business facts to confirm before public launch):
 * - Confirm exact prices, discounts, and stock counts for all 9 items below.
 * - Confirm official WhatsApp number via VITE_STORE_WHATSAPP env var (digits only).
 * - Confirm shipping fee and free-shipping threshold (currently marked unconfirmed).
 * - Confirm return/exchange window and warranty policy.
 */

import { CategoryInfo, Product } from "../types/store";

export const SITE_URL =
  (import.meta as any).env?.VITE_SITE_URL || "https://alqaed-store.vercel.app";

// Public WhatsApp number (digits only, e.g. "2010XXXXXXXX").
// Leave empty until the official store WhatsApp number is configured.
export const STORE_WHATSAPP_NUMBER: string = String(
  (import.meta as any).env?.VITE_STORE_WHATSAPP || ""
).replace(/\D/g, "");

// TODO: Confirm real shipping fee and free-shipping threshold with the store owner.
export const SHIPPING_CONFIG = {
  isConfirmed: false,
  flatFeeEgp: null as number | null,
  freeThresholdEgp: null as number | null,
};

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: "electronics",
    type: "Electronics",
    labelAr: "إلكترونيات",
    labelEn: "Electronics",
    descriptionAr: "هواتف وحواسيب وسماعات مختارة بعناية.",
    descriptionEn: "Selected smartphones, laptops, and audio gear.",
  },
  {
    slug: "accessories",
    type: "Accessories",
    labelAr: "ساعات وإكسسوارات",
    labelEn: "Watches & Accessories",
    descriptionAr: "ساعات كرونوغراف، حقائب جلدية، ونظارات شمسية.",
    descriptionEn: "Chronograph watches, leather bags, and sunglasses.",
  },
  {
    slug: "fashion",
    type: "Fashion",
    labelAr: "أزياء وملابس",
    labelEn: "Fashion",
    descriptionAr: "هوديهات وجاكيتات بخامات ثقيلة وتشطيب أنيق.",
    descriptionEn: "Heavyweight hoodies and tailored leather outerwear.",
  },
  {
    slug: "general",
    type: "General",
    labelAr: "منتجات عامة",
    labelEn: "General",
    descriptionAr: "إكسسوارات يومية عملية بجودة عالية.",
    descriptionEn: "Durable everyday essentials.",
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "prod-1",
    slug: "alqaed-phone-15-pro-max-edition",
    nameEn: "Al Qaed Phone 15 Pro Max Edition",
    nameAr: "آيفون 15 برو ماكس إصدار القائد",
    descriptionEn:
      "Sleek titanium-frame smartphone with brushed gold accents, pro-grade camera system, and fast flagship performance.",
    descriptionAr:
      "هاتف بإطار تيتانيوم أنيق ولمسات ذهبية مصقولة، مع منظومة كاميرات احترافية وأداء فائق.",
    price: 1899,
    originalPrice: 2200,
    currency: "EGP",
    discount: 14,
    category: "Electronics",
    categorySlug: "electronics",
    image: "/images/prod-1.webp",
    images: ["/images/prod-1.webp"],
    rating: 4.9,
    reviewsCount: 0,
    reviews: [],
    specsEn: [
      "Titanium frame with brushed gold finish",
      "Pro camera system",
      "High-refresh OLED display",
      "Fast NVMe storage",
    ],
    specsAr: [
      "إطار تيتانيوم بتشطيب ذهبي مصقول",
      "منظومة كاميرات احترافية",
      "شاشة OLED بمعدل تحديث عالٍ",
      "سعة تخزين سريعة",
    ],
    colors: ["ذهبي مصقول", "أسود كربوني"],
    isFeatured: true,
    isTrending: true,
    stock: 12,
    status: "available",
  },
  {
    id: "prod-2",
    slug: "orion-stealth-pro-laptop",
    nameEn: "Orion Stealth Pro Laptop",
    nameAr: "لابتوب أوريون ستيلث برو",
    descriptionEn:
      "Matte black performance laptop with subtle gold trim, designed for heavy workloads and quiet cooling.",
    descriptionAr:
      "لابتوب أداء عالٍ بلون أسود مطفي ولمسات ذهبية هادئة، مناسب للمهام الثقيلة مع تبريد صامت.",
    price: 2999,
    originalPrice: 3500,
    currency: "EGP",
    discount: 14,
    category: "Electronics",
    categorySlug: "electronics",
    image: "/images/prod-2.webp",
    images: ["/images/prod-2.webp"],
    rating: 4.8,
    reviewsCount: 0,
    reviews: [],
    specsEn: [
      "High-performance multi-core processor",
      "Dual-channel DDR5 memory",
      "Dedicated workstation graphics",
      "Quiet vapor-chamber cooling",
    ],
    specsAr: [
      "معالج متعدد الأنوية للأعمال الثقيلة",
      "ذاكرة DDR5 سريعة",
      "بطاقة رسوميات مخصصة",
      "نظام تبريد هادئ",
    ],
    colors: ["أسود ذهبي", "أسود مطفي"],
    isFeatured: true,
    isTrending: false,
    stock: 5,
    status: "available",
  },
  {
    id: "prod-3",
    slug: "stealth-anc-wireless-headphones",
    nameEn: "Stealth ANC Wireless Headphones",
    nameAr: "سماعات رأس لاسلكية عازلة للضوضاء ANC",
    descriptionEn:
      "Over-ear wireless headphones with deep bass, memory foam cushions, gold accents, and active noise cancellation.",
    descriptionAr:
      "سماعات رأس لاسلكية بصوت عميق ووسائد ميموري فوم مريحة ولمسات ذهبية مع عزل نشط للضوضاء.",
    price: 349,
    originalPrice: 420,
    currency: "EGP",
    discount: 17,
    category: "Electronics",
    categorySlug: "electronics",
    image: "/images/prod-3.webp",
    images: ["/images/prod-3.webp"],
    rating: 4.9,
    reviewsCount: 0,
    reviews: [],
    specsEn: [
      "45mm custom hybrid drivers",
      "Active noise cancellation",
      "Extended battery life",
      "Comfortable memory-foam earcups",
    ],
    specsAr: [
      "محركات صوت 45 مم واضحة",
      "عزل نشط للضوضاء المحيطة",
      "عمر بطارية طويل",
      "وسائد أذن مريحة من الميموري فوم",
    ],
    colors: ["أسود بلمسة ذهبية", "رمادي داكن"],
    isFeatured: true,
    isTrending: true,
    stock: 25,
    status: "available",
  },
  {
    id: "prod-4",
    slug: "royal-chronograph-gold-watch",
    nameEn: "Royal Chronograph Gold Watch",
    nameAr: "ساعة كرونوغراف رويال الذهبية",
    descriptionEn:
      "Mechanical chronograph wristwatch with a dark textured dial, warm gold bezel, and solid steel link strap.",
    descriptionAr:
      "ساعة كرونوغراف بميناء داكن وإطار ذهبي دافئ وسوار معدني متين مناسب للإطلالات الرسمية واليومية.",
    price: 549,
    originalPrice: 750,
    currency: "EGP",
    discount: 27,
    category: "Accessories",
    categorySlug: "accessories",
    image: "/images/prod-4.webp",
    images: ["/images/prod-4.webp"],
    rating: 4.9,
    reviewsCount: 0,
    reviews: [],
    specsEn: [
      "Mechanical chronograph movement",
      "Scratch-resistant crystal",
      "Brushed steel & gold-tone bezel",
      "Luminous hands",
    ],
    specsAr: [
      "حركة كرونوغراف ميكانيكية",
      "زجاج مقاوم للخدش",
      "إطار ذهبي مع سوار ستيل متين",
      "عقارب مضيئة في الإضاءة المنخفضة",
    ],
    colors: ["ذهبي فاخر", "فضي وذهبي"],
    isFeatured: true,
    isTrending: true,
    stock: 8,
    status: "available",
  },
  {
    id: "prod-5",
    slug: "royale-leather-handbag",
    nameEn: "Royale Leather Handbag",
    nameAr: "حقيبة يد جلد رويال",
    descriptionEn:
      "Structured black leather handbag featuring a polished gold clasp and organized lined interior.",
    descriptionAr:
      "حقيبة يد سوداء بتصميم متماسك من الجلد الفاخر مع قفل معدني ذهبي وتقسيم داخلي مبطن.",
    price: 450,
    currency: "EGP",
    category: "Accessories",
    categorySlug: "accessories",
    image: "/images/prod-5.webp",
    images: ["/images/prod-5.webp"],
    rating: 4.7,
    reviewsCount: 0,
    reviews: [],
    specsEn: [
      "Structured full-grain leather look",
      "Polished gold-tone metal clasp",
      "Soft lined interior compartments",
      "Detachable adjustable strap",
    ],
    specsAr: [
      "جلد أسود فاخر بتصميم ثابت",
      "قفل معدني لامع بلون ذهبي",
      "تقسيمات داخلية مبطنة",
      "حزام كتف قابل للإزالة والتعديل",
    ],
    colors: ["أسود وذهبي", "زمردي"],
    isFeatured: false,
    isTrending: true,
    stock: 14,
    status: "available",
  },
  {
    id: "prod-6",
    slug: "gold-aviator-polarized-sunglasses",
    nameEn: "Gold Aviator Polarized Sunglasses",
    nameAr: "نظارات أفياتور شمسية بإطار ذهبي",
    descriptionEn:
      "Classic polarized aviator sunglasses with lightweight gold-toned metal frames and dark UV-protective lenses.",
    descriptionAr:
      "نظارات شمسية كلاسيكية بإطار معدني ذهبي خفيف وعدسات داكنة مستقطبة للحماية من أشعة الشمس.",
    price: 199,
    originalPrice: 249,
    currency: "EGP",
    discount: 20,
    category: "Accessories",
    categorySlug: "accessories",
    image: "/images/prod-6.webp",
    images: ["/images/prod-6.webp"],
    rating: 4.6,
    reviewsCount: 0,
    reviews: [],
    specsEn: [
      "Polarized dark lenses",
      "Lightweight gold-tone alloy frame",
      "Comfortable nose pads",
    ],
    specsAr: [
      "عدسات داكنة مستقطبة",
      "إطار معدني ذهبي خفيف ومتين",
      "وسادات أنف مريحة للاستخدام الطويل",
    ],
    colors: ["ذهبي لامع", "أسود كربوني"],
    isFeatured: false,
    isTrending: false,
    stock: 30,
    status: "available",
  },
  {
    id: "prod-7",
    slug: "aura-insulated-thermal-flask",
    nameEn: "Aura Insulated Thermal Flask",
    nameAr: "زجاجة أورا الحرارية المعزولة",
    descriptionEn:
      "Matte black double-wall stainless steel flask with a brushed gold cap ring to keep drinks hot or cold on the go.",
    descriptionAr:
      "زجاجة حرارية من الفولاذ المقاوم للصدأ بجدار مزدوج باللون الأسود المطفي وحلقة ذهبية لحفظ الحرارة والبرودة.",
    price: 49,
    originalPrice: 75,
    currency: "EGP",
    discount: 35,
    category: "General",
    categorySlug: "general",
    image: "/images/prod-7.webp",
    images: ["/images/prod-7.webp"],
    rating: 4.8,
    reviewsCount: 0,
    reviews: [],
    specsEn: [
      "Double-wall insulated stainless steel",
      "Leak-resistant cap with carry loop",
      "Scratch-resistant matte finish",
    ],
    specsAr: [
      "فولاذ مقاوم للصدأ بجدار عزل مزدوج",
      "غطاء محكم مانع للتسرب مع حلقة حمل",
      "طلاء خارجي مطفي مقاوم للخدوش",
    ],
    colors: ["أسود مطفي", "أسود بلمسة ذهبية"],
    isFeatured: true,
    isTrending: true,
    stock: 40,
    status: "available",
  },
  {
    id: "prod-8",
    slug: "gold-embroidered-elite-hoodie",
    nameEn: "Gold Embroidered Elite Hoodie",
    nameAr: "هودي القائد المطرز بالذهبي",
    descriptionEn:
      "Heavyweight matte black cotton hoodie featuring refined geometric gold embroidery and a structured fit.",
    descriptionAr:
      "هودي قطن ثقيل باللون الأسود المطفي بتطريز هندسي ذهبي أنيق وقصّة مريحة ومتينة.",
    price: 249,
    currency: "EGP",
    category: "Fashion",
    categorySlug: "fashion",
    image: "/images/prod-8.webp",
    images: ["/images/prod-8.webp"],
    rating: 4.9,
    reviewsCount: 0,
    reviews: [],
    specsEn: [
      "Heavyweight soft cotton fleece",
      "Geometric gold-thread chest embroidery",
      "Front kangaroo pocket",
    ],
    specsAr: [
      "خامة قطنية ثقيلة وناعمة",
      "تطريز هندسي بارز باللون الذهبي",
      "جيب أمامي عملي",
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["أسود بذهبي", "أسود سادة"],
    isFeatured: true,
    isTrending: true,
    stock: 7,
    status: "available",
  },
  {
    id: "prod-9",
    slug: "gilded-leather-bomber-jacket",
    nameEn: "Gilded Leather Bomber Jacket",
    nameAr: "جاكيت بومبر جلدي بسحّابات ذهبية",
    descriptionEn:
      "Tailored matte black leather bomber jacket finished with sturdy gold-tone metal zippers and ribbed cuffs.",
    descriptionAr:
      "جاكيت بومبر جلد أسود مطفي بقصّة أنيقة وسحّابات معدنية ذهبية متينة وأطراف محبوكة.",
    price: 399,
    originalPrice: 499,
    currency: "EGP",
    discount: 20,
    category: "Fashion",
    categorySlug: "fashion",
    image: "/images/prod-9.webp",
    images: ["/images/prod-9.webp"],
    rating: 4.8,
    reviewsCount: 0,
    reviews: [],
    specsEn: [
      "Soft matte black leather exterior",
      "Gold-tone front and pocket zippers",
      "Ribbed collar, cuffs, and hem",
    ],
    specsAr: [
      "جلد أسود مطفي بملمس ناعم",
      "سحّابات أمامية وجانبية معدنية ذهبية",
      "ياقة وأكمام محبوكة لحفظ الدفء",
    ],
    sizes: ["M", "L", "XL", "XXL"],
    colors: ["أسود بذهبي"],
    isFeatured: false,
    isTrending: false,
    stock: 6,
    status: "available",
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug && p.status !== "hidden");
}

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function buildWhatsAppOrderMessage(
  items: { name: string; quantity: number; price: number; color?: string; size?: string }[],
  customer: {
    name: string;
    phone: string;
    governorate: string;
    address: string;
    notes?: string;
  },
  orderRef: string
): string {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const lines = [
    `طلب جديد من القائد ستور — رقم المرجع: ${orderRef}`,
    "────────────────────",
    ...items.map((item, idx) => {
      const opts = [item.color, item.size].filter(Boolean).join(" / ");
      return `${idx + 1}. ${item.name}${opts ? ` (${opts})` : ""} × ${item.quantity} = ${formatEgp(
        item.price * item.quantity
      )}`;
    }),
    "────────────────────",
    `الإجمالي الفرعي: ${formatEgp(subtotal)}`,
    `الشحن: يُحدد عند التأكيد`,
    `طريقة الدفع: الدفع عند الاستلام`,
    "",
    `الاسم: ${customer.name}`,
    `الهاتف: ${customer.phone}`,
    `المحافظة: ${customer.governorate}`,
    `العنوان: ${customer.address}`,
    ...(customer.notes?.trim() ? [`ملاحظات: ${customer.notes.trim()}`] : []),
  ];
  return lines.join("\n");
}

export function formatEgp(amount: number): string {
  return `${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount)} ج.م`;
}
