import React, { createContext, useContext, useState, useEffect } from "react";

export type Language = "ar" | "en";

export interface Translations {
  appName: string;
  tagline: string;
  heroTitle: string;
  heroSub: string;
  shopNow: string;
  exploreDeals: string;
  electronics: string;
  fashion: string;
  accessories: string;
  general: string;
  allCategories: string;
  searchPlaceholder: string;
  cart: string;
  categories: string;
  featuredProducts: string;
  sortBy: string;
  priceLowHigh: string;
  priceHighLow: string;
  ratingHighLow: string;
  all: string;
  priceRange: string;
  addToCart: string;
  addedToCart: string;
  specs: string;
  outOfStock: string;
  inStock: string;
  size: string;
  color: string;
  cartTitle: string;
  emptyCart: string;
  subtotal: string;
  shipping: string;
  shippingTbd: string;
  total: string;
  checkoutBtn: string;
  removeItem: string;
  checkoutTitle: string;
  shippingAddress: string;
  fullName: string;
  phone: string;
  governorate: string;
  address: string;
  notes: string;
  confirmOrder: string;
  goHome: string;
  close: string;
  skipToContent: string;
  codOnly: string;
}

const translationsAr: Translations = {
  appName: "القائد ستور",
  tagline: "إلكترونيات وساعات وإكسسوارات وأزياء مختارة بعناية",
  heroTitle: "كل ما تحتاجه في مكان واحد",
  heroSub:
    "اكتشف تشكيلة القائد ستور من الإلكترونيات والساعات والإكسسوارات والأزياء. أضف منتجاتك للسلة وأكمل طلبك بسهولة مع الدفع عند الاستلام.",
  shopNow: "تصفح المنتجات",
  exploreDeals: "الأكثر تميزاً",
  electronics: "إلكترونيات",
  fashion: "أزياء وملابس",
  accessories: "ساعات وإكسسوارات",
  general: "منتجات عامة",
  allCategories: "كل الأقسام",
  searchPlaceholder: "ابحث عن منتج أو قسم...",
  cart: "السلة",
  categories: "الأقسام",
  featuredProducts: "تشكيلة المنتجات",
  sortBy: "الترتيب",
  priceLowHigh: "السعر: من الأقل للأعلى",
  priceHighLow: "السعر: من الأعلى للأقل",
  ratingHighLow: "الأعلى تقييماً",
  all: "الكل",
  priceRange: "الحد الأقصى للسعر",
  addToCart: "أضف إلى السلة",
  addedToCart: "تمت الإضافة",
  specs: "المواصفات",
  outOfStock: "نفد من المخزون",
  inStock: "متوفر",
  size: "المقاس",
  color: "اللون",
  cartTitle: "سلة التسوق",
  emptyCart: "سلة التسوق فارغة حالياً. تصفح المنتجات وأضف ما يناسبك.",
  subtotal: "المجموع الفرعي",
  shipping: "الشحن",
  shippingTbd: "يُحدد عند التأكيد",
  total: "الإجمالي (قبل الشحن)",
  checkoutBtn: "إتمام الطلب",
  removeItem: "حذف",
  checkoutTitle: "إتمام الطلب — الدفع عند الاستلام",
  shippingAddress: "بيانات التوصيل",
  fullName: "الاسم بالكامل",
  phone: "رقم الهاتف المصري",
  governorate: "المحافظة",
  address: "العنوان بالتفصيل",
  notes: "ملاحظات إضافية (اختياري)",
  confirmOrder: "تجهيز طلب الدفع عند الاستلام",
  goHome: "العودة للرئيسية",
  close: "إغلاق",
  skipToContent: "تخطي إلى المحتوى",
  codOnly: "الدفع عند الاستلام فقط",
};

const translationsEn: Translations = {
  appName: "Al Qaed Store",
  tagline: "Curated electronics, watches, accessories, and apparel",
  heroTitle: "Everything You Need In One Place",
  heroSub:
    "Explore Al Qaed Store's curated collection of electronics, watches, accessories, and apparel. Add items to your cart and place a cash-on-delivery order.",
  shopNow: "Browse Products",
  exploreDeals: "Featured Picks",
  electronics: "Electronics",
  fashion: "Fashion",
  accessories: "Watches & Accessories",
  general: "General",
  allCategories: "All Categories",
  searchPlaceholder: "Search products or categories...",
  cart: "Cart",
  categories: "Categories",
  featuredProducts: "Product Collection",
  sortBy: "Sort by",
  priceLowHigh: "Price: Low to High",
  priceHighLow: "Price: High to Low",
  ratingHighLow: "Top Rated",
  all: "All",
  priceRange: "Max Price",
  addToCart: "Add to Cart",
  addedToCart: "Added",
  specs: "Specifications",
  outOfStock: "Out of stock",
  inStock: "Available",
  size: "Size",
  color: "Color",
  cartTitle: "Shopping Cart",
  emptyCart: "Your cart is currently empty. Browse products and add your picks.",
  subtotal: "Subtotal",
  shipping: "Shipping",
  shippingTbd: "Confirmed with order",
  total: "Total (excl. shipping)",
  checkoutBtn: "Proceed to Checkout",
  removeItem: "Remove",
  checkoutTitle: "Checkout — Cash on Delivery",
  shippingAddress: "Delivery Details",
  fullName: "Full Name",
  phone: "Mobile Number",
  governorate: "Governorate",
  address: "Detailed Address",
  notes: "Notes (optional)",
  confirmOrder: "Prepare Cash on Delivery Order",
  goHome: "Back to Home",
  close: "Close",
  skipToContent: "Skip to content",
  codOnly: "Cash on delivery only",
};

interface LanguageContextType {
  language: Language;
  t: Translations;
  setLanguage: (lang: Language) => void;
  dir: "ltr" | "rtl";
  formatPrice: (amount: number) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language] = useState<Language>("ar");
  const dir: "ltr" | "rtl" = "rtl";

  // Keep HTML locked to Arabic RTL as required by Y1 & P2
  useEffect(() => {
    document.documentElement.dir = "rtl";
    document.documentElement.lang = "ar";
  }, []);

  const setLanguage = (_lang: Language) => {
    // Single Arabic voice per Y1
  };

  const formatPrice = (amount: number) => {
    const formatted = new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 0,
    }).format(amount);
    return `${formatted} ج.م`;
  };

  const t = language === "ar" ? translationsAr : translationsEn;

  return (
    <LanguageContext.Provider value={{ language, t, setLanguage, dir, formatPrice }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useI18n = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useI18n must be nested inside a LanguageProvider");
  }
  return context;
};
