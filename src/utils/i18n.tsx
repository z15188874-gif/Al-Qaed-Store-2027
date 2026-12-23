import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { GovernorateId } from "../types/store";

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
  emptyCategoryMessage: string;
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
  emptyCheckoutMessage: string;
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
  checkoutDepositTitle: string;
  shippingAddress: string;
  codNotice: string;
  depositNotice: string;
  depositBlockTitle: string;
  depositAmountLabel: string;
  remainingCodLabel: string;
  depositPercentNote: string;
  walletNumberLabel: string;
  copyWalletBtn: string;
  copiedWalletBtn: string;
  depositInstructions: string;
  confirmOrder: string;
  confirmOrderPendingDeposit: string;
  noCardNotice: string;
  fullName: string;
  fullNamePlaceholder: string;
  phone: string;
  governorate: string;
  selectGovernorate: string;
  address: string;
  addressPlaceholder: string;
  notes: string;
  notesPlaceholder: string;
  orderReadyTitle: string;
  orderReadyDepositTitle: string;
  orderRefLabel: string;
  orderReadyWhatsappSub: string;
  orderReadyCopySub: string;
  orderReadyDepositWhatsappSub: string;
  orderReadyDepositCopySub: string;
  sendWhatsAppBtn: string;
  sendReceiptWhatsAppBtn: string;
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
  governorates: Record<GovernorateId, string>;
  variants: Record<string, string>;
}

const translationsAr: Translations = {
  appName: "القائد ستور",
  tagline: "إلكترونيات وساعات وإكسسوارات وأزياء",
  utilityDelivery: "توصيل داخل مصر",
  utilityCod: "الدفع عند الاستلام",
  utilityNoAccount: "بدون إنشاء حساب",
  utilityDeals: "عروض اليوم",
  searchPlaceholder: "ابحث عن منتج في المتجر...",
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
  heroPill: "متجر القائد",
  heroTitle: "كل ما تحتاجه من منتجات يومية في مكان واحد",
  heroSub:
    "تسوّق الإلكترونيات والساعات والإكسسوارات والأزياء بأسعار واضحة بالجنيه المصري مع الدفع عند الاستلام.",
  shopNow: "تصفّح الأقسام",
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
  wishlistEmpty: "قائمة المفضلة فارغة حالياً.",
  noSearchResultsTitle: "لا توجد نتائج",
  noSearchResultsSub: "لم نعثر على منتجات مطابقة لبحثك.",
  emptyCategoryMessage: "لا توجد منتجات متاحة في هذا القسم حالياً.",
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
  followSub: "تابع أحدث التحديثات عبر قنوات القائد ستور الرسمية.",
  whatsappLabel: "واتساب المتجر",
  callLabel: "اتصال هاتفي",
  emailLabel: "البريد الإلكتروني",
  tiktokLabel: "تيك توك القائد ستور",
  footerAbout:
    "إلكترونيات وساعات وإكسسوارات وأزياء بتجربة شراء مباشرة وبسيطة بنظام الدفع عند الاستلام.",
  footerShop: "الأقسام",
  footerHelp: "روابط سريعة",
  footerContact: "التواصل",
  footerCodBadge: "الدفع عند الاستلام",
  footerCopyright: "القائد ستور — جميع الحقوق محفوظة.",
  home: "الرئيسية",
  faqTitle: "الأسئلة الشائعة",
  cartTitle: "سلة التسوق",
  emptyCart: "سلة التسوق فارغة حالياً.",
  emptyCheckoutMessage: "لا يمكن إتمام الطلب لأن سلة التسوق فارغة.",
  browseProducts: "العودة للمتجر",
  orderSummary: "ملخص الطلب",
  subtotal: "المجموع الفرعي",
  shipping: "الشحن",
  shippingTbd: "يُحدد عند التأكيد",
  total: "الإجمالي (قبل الشحن)",
  checkoutBtn: "إتمام الطلب",
  viewCartPage: "عرض صفحة السلة",
  removeItem: "حذف",
  checkoutTitle: "إتمام الطلب — الدفع عند الاستلام",
  checkoutDepositTitle: "إتمام الطلب — عربون + الدفع عند الاستلام",
  shippingAddress: "بيانات التوصيل",
  codNotice: "طريقة الدفع المتاحة حالياً: الدفع عند الاستلام فقط.",
  depositNotice: "يتطلب تأكيد الطلب دفع عربون مسبقاً وتحصيل المتبقي عند الاستلام.",
  depositBlockTitle: "العربون المطلوب قبل الشحن",
  depositAmountLabel: "قيمة العربون",
  remainingCodLabel: "المتبقي نقداً عند الاستلام",
  depositPercentNote: "يُحسب العربون من المجموع الفرعي فقط (لا يشمل الشحن).",
  walletNumberLabel: "رقم المحفظة للتحويل",
  copyWalletBtn: "نسخ الرقم",
  copiedWalletBtn: "تم النسخ",
  depositInstructions:
    "حوّل العربون، ثم أرسل إيصال التحويل إلى واتساب المتجر؛ يتم تأكيد الطلب بعد استلام العربون.",
  confirmOrder: "تجهيز طلب الدفع عند الاستلام",
  confirmOrderPendingDeposit: "تقديم الطلب (بانتظار العربون)",
  noCardNotice: "لا نطلب أي بيانات بطاقة بنكية. يتم تأكيد الطلب بعد المراجعة.",
  fullName: "الاسم بالكامل",
  fullNamePlaceholder: "مثال: أحمد محمد علي",
  phone: "رقم الموبايل المصري",
  governorate: "المحافظة",
  selectGovernorate: "اختر المحافظة",
  address: "العنوان بالتفصيل",
  addressPlaceholder: "الشارع، رقم المبنى، الدور، علامة مميزة",
  notes: "ملاحظات إضافية (اختياري)",
  notesPlaceholder: "وقت مناسب للتواصل أو أي تفاصيل أخرى",
  orderReadyTitle: "تم تجهيز ملخص طلبك بنجاح",
  orderReadyDepositTitle: "تم تسجيل الطلب بانتظار تحويل العربون",
  orderRefLabel: "رقم المرجع",
  orderReadyWhatsappSub:
    "راجع ملخص الطلب التالي ثم اضغط على «أرسل الطلب على واتساب» لتأكيد التوصيل والدفع عند الاستلام.",
  orderReadyCopySub: "راجع ملخص الطلب التالي ويمكنك نسخه للاحتفاظ بتفاصيل طلبك كاملة.",
  orderReadyDepositWhatsappSub:
    "حوّل مبلغ العربون إلى المحفظة الموضحة ثم أرسل إيصال التحويل عبر واتساب لتأكيد طلبك.",
  orderReadyDepositCopySub:
    "احتفظ بملخص الطلب ورقم المرجع، وحوّل مبلغ العربون إلى المحفظة الموضحة لإتمام التأكيد.",
  sendWhatsAppBtn: "أرسل الطلب على واتساب",
  sendReceiptWhatsAppBtn: "إرسال إيصال العربون على واتساب",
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
    "الرابط الذي تحاول الوصول إليه غير متاح حالياً. يمكنك العودة إلى الصفحة الرئيسية.",
  productNotFoundTitle: "المنتج غير موجود",
  productNotFoundSub: "الرابط الذي فتحته غير متاح أو تم إزالة المنتج.",
  currencyUnit: "ج.م",
  errName: "يرجى إدخال الاسم بالكامل (3 أحرف على الأقل).",
  errPhone: "يرجى إدخال رقم موبايل مصري صحيح (11 رقماً يبدأ بـ 010 أو 011 أو 012 أو 015).",
  errGov: "يرجى اختيار المحافظة.",
  errAddress: "يرجى إدخال عنوان التوصيل بالتفصيل.",
  decreaseQty: "تقليل الكمية",
  increaseQty: "زيادة الكمية",
  openCartLabel: "فتح سلة التسوق",
  openWishlistLabel: "فتح قائمة المفضلة",
  searchNoResults: "لا توجد نتائج مطابقة لبحثك.",
  governorates: {
    cairo: "القاهرة",
    giza: "الجيزة",
    alexandria: "الإسكندرية",
    qalyubia: "القليوبية",
    sharqia: "الشرقية",
    dakahlia: "الدقهلية",
    gharbia: "الغربية",
    menoufia: "المنوفية",
    beheira: "البحيرة",
    "kafr-el-sheikh": "كفر الشيخ",
    damietta: "دمياط",
    "port-said": "بورسعيد",
    ismailia: "الإسماعيلية",
    suez: "السويس",
    faiyum: "الفيوم",
    "beni-suef": "بني سويف",
    minya: "المنيا",
    assiut: "أسيوط",
    sohag: "سوهاج",
    qena: "قنا",
    luxor: "الأقصر",
    aswan: "أسوان",
    "red-sea": "البحر الأحمر",
    "new-valley": "الوادي الجديد",
    matrouh: "مطروح",
    "north-sinai": "شمال سيناء",
    "south-sinai": "جنوب سيناء",
  },
  variants: {},
};

const translationsEn: Translations = {
  appName: "Al Qaed Store",
  tagline: "Electronics, watches, accessories & apparel",
  utilityDelivery: "Delivery across Egypt",
  utilityCod: "Cash on delivery",
  utilityNoAccount: "No account required",
  utilityDeals: "Today's Deals",
  searchPlaceholder: "Search products in store...",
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
  heroPill: "Al Qaed Store",
  heroTitle: "Everything you need in one modern store",
  heroSub:
    "Shop electronics, watches, accessories, and apparel with clear EGP pricing and cash on delivery.",
  shopNow: "Browse Categories",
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
  wishlistEmpty: "Your wishlist is currently empty.",
  noSearchResultsTitle: "No results found",
  noSearchResultsSub: "No products matched your search query.",
  emptyCategoryMessage: "No products are available in this category yet.",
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
  followSub: "Follow updates on Al Qaed Store's official channels.",
  whatsappLabel: "Store WhatsApp",
  callLabel: "Call Us",
  emailLabel: "Email",
  tiktokLabel: "Al Qaed Store on TikTok",
  footerAbout:
    "Electronics, watches, accessories, and apparel with straightforward cash-on-delivery ordering.",
  footerShop: "Categories",
  footerHelp: "Quick Links",
  footerContact: "Contact",
  footerCodBadge: "Cash on Delivery",
  footerCopyright: "Al Qaed Store — All rights reserved.",
  home: "Home",
  faqTitle: "Frequently Asked Questions",
  cartTitle: "Shopping Cart",
  emptyCart: "Your cart is currently empty.",
  emptyCheckoutMessage: "Checkout is unavailable because your cart is empty.",
  browseProducts: "Back to Store",
  orderSummary: "Order Summary",
  subtotal: "Subtotal",
  shipping: "Shipping",
  shippingTbd: "Confirmed with order",
  total: "Total (excl. shipping)",
  checkoutBtn: "Proceed to Checkout",
  viewCartPage: "View Cart Page",
  removeItem: "Remove",
  checkoutTitle: "Checkout — Cash on Delivery",
  checkoutDepositTitle: "Checkout — Deposit + Cash on Delivery",
  shippingAddress: "Delivery Details",
  codNotice: "Available payment method: Cash on delivery only.",
  depositNotice: "An upfront deposit is required to confirm this order; the rest is paid on delivery.",
  depositBlockTitle: "Upfront Deposit Before Shipping",
  depositAmountLabel: "Deposit amount",
  remainingCodLabel: "Remaining cash on delivery",
  depositPercentNote: "Deposit is calculated from the subtotal only (excludes shipping).",
  walletNumberLabel: "Wallet number",
  copyWalletBtn: "Copy number",
  copiedWalletBtn: "Copied",
  depositInstructions:
    "Transfer the deposit, then send the transfer receipt to the store's WhatsApp; the order is confirmed after the deposit is received.",
  confirmOrder: "Prepare Cash on Delivery Order",
  confirmOrderPendingDeposit: "Place Order (Pending Deposit)",
  noCardNotice: "We never ask for bank card details. Orders are confirmed after review.",
  fullName: "Full Name",
  fullNamePlaceholder: "Example: Ahmed Mohamed Ali",
  phone: "Egyptian Mobile Number",
  governorate: "Governorate",
  selectGovernorate: "Select governorate",
  address: "Detailed Address",
  addressPlaceholder: "Street, building number, floor, landmark",
  notes: "Additional Notes (optional)",
  notesPlaceholder: "Preferred contact time or extra directions",
  orderReadyTitle: "Your order summary is ready",
  orderReadyDepositTitle: "Order placed pending deposit transfer",
  orderRefLabel: "Reference",
  orderReadyWhatsappSub:
    "Review the summary below, then tap \"Send Order on WhatsApp\" to confirm delivery and payment on arrival.",
  orderReadyCopySub: "Review the order summary below and copy it for your records.",
  orderReadyDepositWhatsappSub:
    "Transfer the deposit amount to the wallet shown below, then send your transfer receipt on WhatsApp to confirm the order.",
  orderReadyDepositCopySub:
    "Keep the order summary and reference number, and transfer the deposit amount to the wallet shown below.",
  sendWhatsAppBtn: "Send Order on WhatsApp",
  sendReceiptWhatsAppBtn: "Send Deposit Receipt on WhatsApp",
  copySummaryBtn: "Copy Order Summary",
  copiedSummaryBtn: "Order Summary Copied",
  goHome: "Back to Home",
  close: "Close",
  skipToContent: "Skip to content",
  menuOpen: "Open menu",
  menuClose: "Close menu",
  relatedProducts: "Related Products",
  notFoundTitle: "Page Not Found",
  notFoundSub: "The page you requested is not available. Return to the homepage.",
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
  governorates: {
    cairo: "Cairo",
    giza: "Giza",
    alexandria: "Alexandria",
    qalyubia: "Qalyubia",
    sharqia: "Sharqia",
    dakahlia: "Dakahlia",
    gharbia: "Gharbia",
    menoufia: "Menoufia",
    beheira: "Beheira",
    "kafr-el-sheikh": "Kafr El Sheikh",
    damietta: "Damietta",
    "port-said": "Port Said",
    ismailia: "Ismailia",
    suez: "Suez",
    faiyum: "Faiyum",
    "beni-suef": "Beni Suef",
    minya: "Minya",
    assiut: "Assiut",
    sohag: "Sohag",
    qena: "Qena",
    luxor: "Luxor",
    aswan: "Aswan",
    "red-sea": "Red Sea",
    "new-valley": "New Valley",
    matrouh: "Matrouh",
    "north-sinai": "North Sinai",
    "south-sinai": "South Sinai",
  },
  variants: {},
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
  getGovernorateLabel: (id: string) => string;
  getVariantLabel: (variantKey: string) => string;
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

  const getGovernorateLabel = useCallback(
    (id: string) => {
      const map = t.governorates as Record<string, string>;
      return map[id] || id;
    },
    [t]
  );

  const getVariantLabel = useCallback(
    (variantKey: string) => {
      return t.variants[variantKey] || variantKey;
    },
    [t]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        t,
        setLanguage,
        toggleLanguage,
        dir,
        formatAmount,
        formatPrice,
        getGovernorateLabel,
        getVariantLabel,
      }}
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
