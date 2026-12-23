import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export type Language = "ar" | "en";

export interface Translations {
  appName: string;
  tagline: string;
  utilityDelivery: string;
  utilityCod: string;
  utilityNoAccount: string;
  utilityDeals: string;
  searchPlaceholder: string;
  searchLabel: string;
  searchBtn: string;
  allCategories: string;
  todayDeals: string;
  bestSellers: string;
  browseByCategory: string;
  featuredProducts: string;
  viewAll: string;
  cart: string;
  wishlist: string;
  contact: string;
  switchToLight: string;
  switchToDark: string;
  switchLangLabel: string;
  heroPill: string;
  heroTitle: string;
  heroSub: string;
  shopNow: string;
  exploreDeals: string;
  promoDealsTitle: string;
  promoDealsSub: string;
  promoTrendingTitle: string;
  promoTrendingSub: string;
  promoNewTitle: string;
  promoNewSub: string;
  dealsEndsIn: string;
  hours: string;
  minutes: string;
  seconds: string;
  electronics: string;
  fashion: string;
  accessories: string;
  general: string;
  productsCountSuffix: string;
  sortBy: string;
  sortDefault: string;
  priceLowHigh: string;
  priceHighLow: string;
  ratingHighLow: string;
  priceFilter: string;
  priceRange: string;
  addToCart: string;
  addedToCart: string;
  addedToast: string;
  quickView: string;
  fullPage: string;
  specs: string;
  outOfStock: string;
  inStock: string;
  size: string;
  color: string;
  quantity: string;
  bestSellerBadge: string;
  discountBadgePrefix: string;
  addWishlist: string;
  removeWishlist: string;
  wishlistTitle: string;
  wishlistEmpty: string;
  noSearchResultsTitle: string;
  noSearchResultsSub: string;
  resetFilters: string;
  clearSearch: string;
  whyTitle: string;
  whyCodTitle: string;
  whyCodSub: string;
  whyConfirmTitle: string;
  whyConfirmSub: string;
  whyNoAccountTitle: string;
  whyNoAccountSub: string;
  whyPricesTitle: string;
  whyPricesSub: string;
  followTitle: string;
  followSub: string;
  whatsappLabel: string;
  callLabel: string;
  emailLabel: string;
  tiktokLabel: string;
  footerAbout: string;
  footerShop: string;
  footerHelp: string;
  footerContact: string;
  footerCodBadge: string;
  footerCopyright: string;
  home: string;
  faqTitle: string;
  cartTitle: string;
  emptyCart: string;
  browseProducts: string;
  orderSummary: string;
  subtotal: string;
  shipping: string;
  shippingTbd: string;
  total: string;
  checkoutBtn: string;
  viewCartPage: string;
  removeItem: string;
  checkoutTitle: string;
  shippingAddress: string;
  codNotice: string;
  fullName: string;
  fullNamePlaceholder: string;
  phone: string;
  governorate: string;
  selectGovernorate: string;
  address: string;
  addressPlaceholder: string;
  notes: string;
  notesPlaceholder: string;
  confirmOrder: string;
  noCardNotice: string;
  orderReadyTitle: string;
  orderRefLabel: string;
  orderReadyWhatsappSub: string;
  orderReadyCopySub: string;
  sendWhatsAppBtn: string;
  copySummaryBtn: string;
  copiedSummaryBtn: string;
  goHome: string;
  close: string;
  skipToContent: string;
  menuOpen: string;
  menuClose: string;
  relatedProducts: string;
  notFoundTitle: string;
  notFoundSub: string;
  productNotFoundTitle: string;
  productNotFoundSub: string;
  currencyUnit: string;
  errName: string;
  errPhone: string;
  errGov: string;
  errAddress: string;
  decreaseQty: string;
  increaseQty: string;
  openCartLabel: string;
  openWishlistLabel: string;
  searchNoResults: string;
}

const translationsAr: Translations = {
  appName: "القائد ستور",
  tagline: "إلكترونيات وساعات وإكسسوارات وأزياء",
  utilityDelivery: "توصيل داخل مصر",
  utilityCod: "الدفع عند الاستلام",
  utilityNoAccount: "بدون إنشاء حساب",
  utilityDeals: "عروض اليوم",
  searchPlaceholder: "ابحث عن هاتف، ساعة، سماعة أو ملابس...",
  searchLabel: "ابحث في المتجر",
  searchBtn: "بحث",
  allCategories: "كل الأقسام",
  todayDeals: "عروض اليوم",
  bestSellers: "الأكثر مبيعًا",
  browseByCategory: "تصفّح بالأقسام",
  featuredProducts: "تشكيلة المنتجات",
  viewAll: "عرض الكل",
  cart: "السلة",
  wishlist: "المفضلة",
  contact: "تواصل",
  switchToLight: "التبديل إلى الوضع الفاتح",
  switchToDark: "التبديل إلى الوضع الداكن",
  switchLangLabel: "EN",
  heroPill: "تشكيلة مختارة بعناية",
  heroTitle: "كل ما تحتاجه من منتجات يومية في مكان واحد",
  heroSub:
    "تسوّق الإلكترونيات والساعات والإكسسوارات والأزياء بأسعار واضحة بالجنيه المصري مع الدفع عند الاستلام.",
  shopNow: "تصفّح المنتجات",
  exploreDeals: "عروض اليوم",
  promoDealsTitle: "خصومات اليوم",
  promoDealsSub: "أعلى نسب خصم متاحة الآن",
  promoTrendingTitle: "الأكثر مبيعًا",
  promoTrendingSub: "اختيارات العملاء المفضلة",
  promoNewTitle: "وصل حديثًا",
  promoNewSub: "استكشف التشكيلة الكاملة",
  dealsEndsIn: "ينتهي اليوم خلال",
  hours: "ساعة",
  minutes: "دقيقة",
  seconds: "ثانية",
  electronics: "إلكترونيات",
  fashion: "أزياء وملابس",
  accessories: "ساعات وإكسسوارات",
  general: "منتجات عامة",
  productsCountSuffix: "منتج",
  sortBy: "الترتيب",
  sortDefault: "الافتراضي",
  priceLowHigh: "السعر: من الأقل للأعلى",
  priceHighLow: "السعر: من الأعلى للأقل",
  ratingHighLow: "الأعلى تقييماً",
  priceFilter: "تصفية بالسعر",
  priceRange: "الحد الأقصى للسعر",
  addToCart: "أضف للسلة",
  addedToCart: "تمت الإضافة",
  addedToast: "تمت إضافة المنتج إلى السلة",
  quickView: "معاينة سريعة",
  fullPage: "صفحة المنتج",
  specs: "المواصفات",
  outOfStock: "نفد من المخزون",
  inStock: "متوفر",
  size: "المقاس",
  color: "اللون",
  quantity: "الكمية",
  bestSellerBadge: "الأكثر مبيعًا",
  discountBadgePrefix: "خصم",
  addWishlist: "أضف للمفضلة",
  removeWishlist: "إزالة من المفضلة",
  wishlistTitle: "المفضلة",
  wishlistEmpty: "قائمة المفضلة فارغة حالياً. اضغط على علامة القلب لحفظ المنتجات التي تعجبك.",
  noSearchResultsTitle: "لا توجد منتجات مطابقة",
  noSearchResultsSub: "جرّب تعديل كلمة البحث أو رفع الحد الأقصى للسعر.",
  resetFilters: "إعادة ضبط التصفية",
  clearSearch: "مسح البحث",
  whyTitle: "لماذا تشتري مننا",
  whyCodTitle: "الدفع عند الاستلام",
  whyCodSub: "ادفع نقداً عند استلام طلبك دون الحاجة لبطاقة بنكية.",
  whyConfirmTitle: "تأكيد قبل الشحن",
  whyConfirmSub: "نؤكد معك تكلفة وموعد التوصيل قبل إرسال الطلب.",
  whyNoAccountTitle: "بدون إنشاء حساب",
  whyNoAccountSub: "أضف منتجاتك للسلة وأكمل الطلب مباشرة بخطوة واحدة.",
  whyPricesTitle: "أسعار واضحة بالجنيه",
  whyPricesSub: "جميع الأسعار معروضة بوضوح بالجنيه المصري دون رسوم مخفية.",
  followTitle: "تابعنا وتواصل معنا",
  followSub: "تابع أحدث المنتجات والعروض عبر قنوات القائد ستور الرسمية.",
  whatsappLabel: "واتساب المتجر",
  callLabel: "اتصال هاتفي",
  emailLabel: "البريد الإلكتروني",
  tiktokLabel: "تيك توك القائد ستور",
  footerAbout:
    "إلكترونيات وساعات وإكسسوارات وأزياء مختارة بعناية، مع تجربة شراء مباشرة وبسيطة بنظام الدفع عند الاستلام.",
  footerShop: "الأقسام",
  footerHelp: "روابط سريعة",
  footerContact: "التواصل",
  footerCodBadge: "الدفع عند الاستلام",
  footerCopyright: "القائد ستور — جميع الحقوق محفوظة.",
  home: "الرئيسية",
  faqTitle: "الأسئلة الشائعة",
  cartTitle: "سلة التسوق",
  emptyCart: "سلة التسوق فارغة حالياً. تصفّح المنتجات وأضف ما يناسبك.",
  browseProducts: "تصفّح المنتجات",
  orderSummary: "ملخص الطلب",
  subtotal: "المجموع الفرعي",
  shipping: "الشحن",
  shippingTbd: "يُحدد عند التأكيد",
  total: "الإجمالي (قبل الشحن)",
  checkoutBtn: "إتمام الطلب",
  viewCartPage: "عرض صفحة السلة",
  removeItem: "حذف",
  checkoutTitle: "إتمام الطلب — الدفع عند الاستلام",
  shippingAddress: "بيانات التوصيل",
  codNotice: "طريقة الدفع المتاحة حالياً: الدفع عند الاستلام فقط.",
  fullName: "الاسم بالكامل",
  fullNamePlaceholder: "مثال: أحمد محمد علي",
  phone: "رقم الموبايل المصري",
  governorate: "المحافظة",
  selectGovernorate: "اختر المحافظة",
  address: "العنوان بالتفصيل",
  addressPlaceholder: "الشارع، رقم المبنى، الدور، علامة مميزة",
  notes: "ملاحظات إضافية (اختياري)",
  notesPlaceholder: "وقت مناسب للتواصل أو أي تفاصيل أخرى",
  confirmOrder: "تجهيز طلب الدفع عند الاستلام",
  noCardNotice: "لا نطلب أي بيانات بطاقة بنكية. يتم تأكيد الطلب والدفع نقداً عند الاستلام.",
  orderReadyTitle: "تم تجهيز ملخص طلبك بنجاح",
  orderRefLabel: "رقم المرجع",
  orderReadyWhatsappSub:
    "راجع ملخص الطلب التالي ثم اضغط على «أرسل الطلب على واتساب» لتأكيد التوصيل والدفع عند الاستلام.",
  orderReadyCopySub: "راجع ملخص الطلب التالي ويمكنك نسخه للاحتفاظ بتفاصيل طلبك كاملة.",
  sendWhatsAppBtn: "أرسل الطلب على واتساب",
  copySummaryBtn: "نسخ تفاصيل الطلب",
  copiedSummaryBtn: "تم نسخ تفاصيل الطلب",
  goHome: "العودة للرئيسية",
  close: "إغلاق",
  skipToContent: "تخطي إلى المحتوى",
  menuOpen: "فتح القائمة",
  menuClose: "إغلاق القائمة",
  relatedProducts: "منتجات مشابهة",
  notFoundTitle: "الصفحة غير موجودة",
  notFoundSub:
    "الرابط الذي تحاول الوصول إليه غير متاح حالياً. يمكنك العودة إلى الصفحة الرئيسية وتصفّح المنتجات.",
  productNotFoundTitle: "المنتج غير موجود",
  productNotFoundSub: "يبدو أن الرابط الذي فتحته غير متاح أو تم إزالة المنتج.",
  currencyUnit: "ج.م",
  errName: "يرجى إدخال الاسم بالكامل (3 أحرف على الأقل).",
  errPhone: "يرجى إدخال رقم موبايل مصري صحيح (11 رقماً يبدأ بـ 010 أو 011 أو 012 أو 015).",
  errGov: "يرجى اختيار المحافظة.",
  errAddress: "يرجى إدخال عنوان التوصيل بالتفصيل.",
  decreaseQty: "تقليل الكمية",
  increaseQty: "زيادة الكمية",
  openCartLabel: "فتح سلة التسوق",
  openWishlistLabel: "فتح قائمة المفضلة",
  searchNoResults: "لا توجد منتجات مطابقة لبحثك.",
};

const translationsEn: Translations = {
  appName: "Al Qaed Store",
  tagline: "Electronics, watches, accessories & apparel",
  utilityDelivery: "Delivery across Egypt",
  utilityCod: "Cash on delivery",
  utilityNoAccount: "No account required",
  utilityDeals: "Today's Deals",
  searchPlaceholder: "Search phones, watches, headphones, or apparel...",
  searchLabel: "Search store",
  searchBtn: "Search",
  allCategories: "All Categories",
  todayDeals: "Today's Deals",
  bestSellers: "Best Sellers",
  browseByCategory: "Browse by Category",
  featuredProducts: "Product Collection",
  viewAll: "View all",
  cart: "Cart",
  wishlist: "Wishlist",
  contact: "Contact",
  switchToLight: "Switch to light theme",
  switchToDark: "Switch to dark theme",
  switchLangLabel: "عربي",
  heroPill: "Curated everyday selection",
  heroTitle: "Everything you need in one modern store",
  heroSub:
    "Shop electronics, watches, accessories, and apparel with clear EGP pricing and cash on delivery.",
  shopNow: "Browse Products",
  exploreDeals: "Today's Deals",
  promoDealsTitle: "Daily Discounts",
  promoDealsSub: "Highest current markdowns",
  promoTrendingTitle: "Best Sellers",
  promoTrendingSub: "Popular customer picks",
  promoNewTitle: "New Arrivals",
  promoNewSub: "Explore the full catalog",
  dealsEndsIn: "Ends today in",
  hours: "hrs",
  minutes: "min",
  seconds: "sec",
  electronics: "Electronics",
  fashion: "Fashion",
  accessories: "Watches & Accessories",
  general: "General",
  productsCountSuffix: "items",
  sortBy: "Sort by",
  sortDefault: "Featured",
  priceLowHigh: "Price: Low to High",
  priceHighLow: "Price: High to Low",
  ratingHighLow: "Top Rated",
  priceFilter: "Price filter",
  priceRange: "Max Price",
  addToCart: "Add to Cart",
  addedToCart: "Added",
  addedToast: "Added item to your cart",
  quickView: "Quick view",
  fullPage: "Product page",
  specs: "Specifications",
  outOfStock: "Out of stock",
  inStock: "In stock",
  size: "Size",
  color: "Color",
  quantity: "Quantity",
  bestSellerBadge: "Best Seller",
  discountBadgePrefix: "Off",
  addWishlist: "Add to wishlist",
  removeWishlist: "Remove from wishlist",
  wishlistTitle: "Wishlist",
  wishlistEmpty: "Your wishlist is empty. Tap the heart icon on any product to save it here.",
  noSearchResultsTitle: "No matching products",
  noSearchResultsSub: "Try adjusting your search query or increasing the maximum price.",
  resetFilters: "Reset filters",
  clearSearch: "Clear search",
  whyTitle: "Why Shop With Us",
  whyCodTitle: "Cash on Delivery",
  whyCodSub: "Pay in cash when your order arrives with no bank card needed.",
  whyConfirmTitle: "Confirmed Before Shipping",
  whyConfirmSub: "Shipping cost and timing are confirmed with you prior to dispatch.",
  whyNoAccountTitle: "No Account Needed",
  whyNoAccountSub: "Add products to your cart and place your order directly.",
  whyPricesTitle: "Clear EGP Pricing",
  whyPricesSub: "Every product price is listed clearly in Egyptian pounds.",
  followTitle: "Follow & Reach Us",
  followSub: "Follow the latest releases and offers on Al Qaed Store's official channels.",
  whatsappLabel: "Store WhatsApp",
  callLabel: "Call Us",
  emailLabel: "Email",
  tiktokLabel: "Al Qaed Store on TikTok",
  footerAbout:
    "Curated electronics, watches, accessories, and apparel with straightforward cash-on-delivery ordering.",
  footerShop: "Categories",
  footerHelp: "Quick Links",
  footerContact: "Contact",
  footerCodBadge: "Cash on Delivery",
  footerCopyright: "Al Qaed Store — All rights reserved.",
  home: "Home",
  faqTitle: "Frequently Asked Questions",
  cartTitle: "Shopping Cart",
  emptyCart: "Your cart is currently empty. Browse products and add your favorites.",
  browseProducts: "Browse Products",
  orderSummary: "Order Summary",
  subtotal: "Subtotal",
  shipping: "Shipping",
  shippingTbd: "Confirmed with order",
  total: "Total (excl. shipping)",
  checkoutBtn: "Proceed to Checkout",
  viewCartPage: "View Cart Page",
  removeItem: "Remove",
  checkoutTitle: "Checkout — Cash on Delivery",
  shippingAddress: "Delivery Details",
  codNotice: "Available payment method: Cash on delivery only.",
  fullName: "Full Name",
  fullNamePlaceholder: "Example: Ahmed Mohamed Ali",
  phone: "Egyptian Mobile Number",
  governorate: "Governorate",
  selectGovernorate: "Select governorate",
  address: "Detailed Address",
  addressPlaceholder: "Street, building number, floor, landmark",
  notes: "Additional Notes (optional)",
  notesPlaceholder: "Preferred contact time or extra directions",
  confirmOrder: "Prepare Cash on Delivery Order",
  noCardNotice: "We never ask for card details. Payment is cash upon delivery.",
  orderReadyTitle: "Your order summary is ready",
  orderRefLabel: "Reference",
  orderReadyWhatsappSub:
    "Review the summary below, then tap \"Send Order on WhatsApp\" to confirm delivery and payment on arrival.",
  orderReadyCopySub: "Review the order summary below and copy it for your records.",
  sendWhatsAppBtn: "Send Order on WhatsApp",
  copySummaryBtn: "Copy Order Summary",
  copiedSummaryBtn: "Order Summary Copied",
  goHome: "Back to Home",
  close: "Close",
  skipToContent: "Skip to content",
  menuOpen: "Open menu",
  menuClose: "Close menu",
  relatedProducts: "Related Products",
  notFoundTitle: "Page Not Found",
  notFoundSub:
    "The page you requested is not available. Return to the homepage to keep browsing.",
  productNotFoundTitle: "Product Not Found",
  productNotFoundSub: "This product link is unavailable or the item was removed.",
  currencyUnit: "EGP",
  errName: "Please enter your full name (at least 3 characters).",
  errPhone: "Please enter a valid Egyptian mobile number (11 digits starting with 010, 011, 012, or 015).",
  errGov: "Please select a governorate.",
  errAddress: "Please enter your detailed delivery address.",
  decreaseQty: "Decrease quantity",
  increaseQty: "Increase quantity",
  openCartLabel: "Open shopping cart",
  openWishlistLabel: "Open wishlist",
  searchNoResults: "No products match your search.",
};

const LANG_STORAGE_KEY = "alqaed-lang";

interface LanguageContextType {
  language: Language;
  t: Translations;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  dir: "ltr" | "rtl";
  formatAmount: (amount: number) => string;
  formatPrice: (amount: number) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === "en" ? "en" : "ar";
    } catch {
      return "ar";
    }
  });

  const dir: "ltr" | "rtl" = language === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage restrictions
    }
  }, [language, dir]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => (prev === "ar" ? "en" : "ar"));
  }, []);

  const formatAmount = useCallback((amount: number) => {
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 0,
    }).format(amount);
  }, []);

  const formatPrice = useCallback(
    (amount: number) => {
      const formatted = formatAmount(amount);
      return language === "ar" ? `${formatted} ج.م` : `${formatted} EGP`;
    },
    [language, formatAmount]
  );

  const t = language === "ar" ? translationsAr : translationsEn;

  return (
    <LanguageContext.Provider
      value={{ language, t, setLanguage, toggleLanguage, dir, formatAmount, formatPrice }}
    >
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
