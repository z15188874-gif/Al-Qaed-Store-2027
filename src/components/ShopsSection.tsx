import React, { useState } from "react";
import { useI18n } from "../utils/i18n";
import { 
  Store, 
  Bot, 
  Send, 
  ShieldCheck, 
  Key, 
  Check, 
  Lock, 
  User, 
  Sparkles, 
  ArrowRight, 
  Clock, 
  Smartphone, 
  Building, 
  CreditCard,
  Crown,
  MapPin,
  ExternalLink,
  ChevronRight,
  Plus,
  Compass
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { StoreShop } from "../types/store";

interface ShopsSectionProps {
  onLoginSuccess: (user: { name: string; email: string; role: "admin" | "customer" | "store"; storeId?: string; customStoreData?: any }) => void;
  activeTheme: string;
}

export const INITIAL_SHOPS: StoreShop[] = [
  {
    id: "shop-1",
    nameEn: "AlQaed Elite Electronics",
    nameAr: "القائد للنظم وحواسب الصفوة",
    ownerName: "م. زياد القائد",
    ownerEmail: "tech@alqaed.com",
    descriptionEn: "The official home for luxury computing systems, customizable server stacks, and elite hardware items sourced directly from licensed global channels.",
    descriptionAr: "المقر الرسمي للأجهزة الحاسوبية الفاخرة، خوادم الشبكات القابلة للتخصيص الكامل، وقطع الخردوات والمعدات الإلكترونية المستلمة مباشرة من قنوات التصنيع العالمية ممهورة بختم القائد.",
    logo: "https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=200&auto=format&fit=crop&q=80",
    coverImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80",
    categoryEn: "Tech & Accessories",
    categoryAr: "إلكترونيات وأنظمة متقدمة",
    status: "open",
    id10Digit: "1098472819",
    securityPass: "tech9921",
    contactPhone: "+966 50 123 4567"
  },
  {
    id: "shop-2",
    nameEn: "Boutique AlQaed Royal Wear",
    nameAr: "بوتيك أثواب وأزياء القائد الملكية",
    ownerName: "الحاج أحمد القائد",
    ownerEmail: "fashion@alqaed.com",
    descriptionEn: "Traditional regal cloaks, modern velvet shirts, and custom-tailored masterpieces crafted exceptionally with high-density threads.",
    descriptionAr: "العباءات والمشالح الملكية التقليدية، الأثواب وقمصان المخمل العصرية المنسوجة بخيوط الحرير الذهبي عالية الكثافة، والمفصلة خصيصاً لأصحاب المعالي والذوق الرفيع.",
    logo: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=200&auto=format&fit=crop&q=80",
    coverImage: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&auto=format&fit=crop&q=80",
    categoryEn: "Regal Fashion",
    categoryAr: "ملابس وأزياء ومخمليات",
    status: "open",
    id10Digit: "1028394851",
    securityPass: "wear2026",
    contactPhone: "+20 10 9988 7766"
  },
  {
    id: "shop-3",
    nameEn: "Diamond Accents & Watchmaking",
    nameAr: "بيت المجوهرات المذهبة وساعات القائد",
    ownerName: "الشيخ فهد بن خالد",
    ownerEmail: "jewels@alqaed.com",
    descriptionEn: "Exquisite 21-carat gold rings, timepieces with diamond-encrusted dials, and custom high-contrast accessory pairings indicating sheer leadership.",
    descriptionAr: "خواتم الذهب عيار 21 المصاغة بدقة متناهية، ساعات اليد ذات الموانئ المرصعة بالألماس النقي، ومجموعات الحلي الفاخرة التي تدل على القيادة والريادة المطلقة.",
    logo: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=200&auto=format&fit=crop&q=80",
    coverImage: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&auto=format&fit=crop&q=80",
    categoryEn: "Jewelry & Horology",
    categoryAr: "مجوهرات وساعات صفوة مذهُبة",
    status: "open",
    id10Digit: "1047192837",
    securityPass: "gold8831",
    contactPhone: "+971 4 123 4567"
  }
];

export function translateArabicStoreNameToEn(arName: string): string {
  if (!arName) return "";
  const name = arName.trim();
  
  const keywords: Record<string, string> = {
    "القائد": "AlQaed",
    "بوتيك": "Boutique",
    "متجر": "Store",
    "محل": "Shop",
    "الذهبي": "Golden",
    "الملكي": "Royal",
    "الفخم": "Luxury",
    "الفاخر": "Luxury",
    "للإلكترونيات": "Electronics",
    "الكترونيات": "Electronics",
    "للنظم": "Systems",
    "أنظمة": "Systems",
    "تقنية": "Tech",
    "أزياء": "Fashion",
    "ملابس": "Wear",
    "ساعات": "Watches",
    "مجوهرات": "Jewelry",
    "نخبة": "Elite",
    "الصفوة": "Elite",
    "العالمية": "Global",
    "الرسمي": "Official",
    "للتقنية": "for Tech",
    "للهواتف": "for Phones",
    "قطع": "Parts",
    "سوق": "Market",
    "حلفاء": "Allies",
    "شركة": "Company",
    "مجموعة": "Group",
  };

  const words = name.split(/\s+/);
  const mappedWords = words.map(w => {
    const cleanWord = w.replace(/^[والمبلو]+/, "");
    if (keywords[w]) return keywords[w];
    if (keywords[cleanWord]) return keywords[cleanWord];

    let t = "";
    const letters: Record<string, string> = {
      'أ': 'A', 'ا': 'A', 'ب': 'B', 'ت': 'T', 'ث': 'Th', 'ج': 'J', 'ح': 'H', 'خ': 'Kh',
      'د': 'D', 'ذ': 'Dh', 'ر': 'R', 'ز': 'Z', 'س': 'S', 'ش': 'Sh', 'ص': 'S', 'ض': 'D',
      'ط': 'T', 'ظ': 'Zh', 'ع': 'A', 'غ': 'Gh', 'ف': 'F', 'ق': 'Q', 'ك': 'K', 'ل': 'L',
      'م': 'M', 'ن': 'N', 'ه': 'H', 'و': 'W', 'ي': 'Y', 'ى': 'A', 'ة': 'h', 'ئ': 'e',
      'ء': 'a', 'ؤ': 'o', 'لا': 'La'
    };
    for (let i = 0; i < w.length; i++) {
      const char = w[i];
      t += letters[char] || char;
    }
    return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
  });

  return mappedWords.join(" ");
}

export const ShopsSection: React.FC<ShopsSectionProps> = ({ onLoginSuccess, activeTheme }) => {
  const { language, dir } = useI18n();
  const [shops, setShops] = useState<StoreShop[]>(() => {
    const saved = localStorage.getItem("alqaed_partner_shops");
    return saved ? JSON.parse(saved) : INITIAL_SHOPS;
  });

  // Registration form inputs
  const [storeNameAr, setStoreNameAr] = useState("");
  const [storeNameEn, setStoreNameEn] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");

  const [ownerName, setOwnerName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [categoryAr, setCategoryAr] = useState("");
  const [categoryEn, setCategoryEn] = useState("");
  const [descAr, setDescAr] = useState("");
  const [descEn, setDescEn] = useState("");

  const [formSubmitted, setFormSubmitted] = useState(false);

  // Chatbot state
  const [botChatMessages, setBotChatMessages] = useState<Array<{
    sender: "bot" | "user";
    textAr: string;
    textEn: string;
    timestamp: Date;
    actionType?: "pay" | "credentials" | "login";
  }>>([
    {
      sender: "bot",
      textAr: "مرحباً بك في وحدة بوت المساعد الآلي لتسجيل وهندسة المتاجر! 🤖 أنا مستشار القائد الفني والمالي لمراجعة التراخيص.",
      textEn: "Welcome to the Automated Merchant Configurator & Licensing Bot! 🤖 I am AlQaed's tech and financial advisor here to grant directory spots.",
      timestamp: new Date()
    },
    {
      sender: "bot",
      textAr: "لحجز مساحة استراتيجية حية لمتجرك داخل موقعنا وتوليد بيانات المشرف الفخم، من فضلك املأ النموذج المكتوب بجواري أولاً لتحديث قاعدة البيانات الفنية.",
      textEn: "To reserve a premium strategic spot for your shop in our directory and generate super admin credentials, please fill out the registration form adjacent to me first.",
      timestamp: new Date()
    }
  ]);

  const [botTyping, setBotTyping] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);
  const [generatedCredentials, setGeneratedCredentials] = useState<{ id10: string; pass: string } | null>(null);

  // Auto scroll chat to bottom helper
  const chatBottomRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [botChatMessages, botTyping]);

  React.useEffect(() => {
    const handleSync = () => {
      const saved = localStorage.getItem("alqaed_partner_shops");
      if (saved) {
        try {
          setShops(JSON.parse(saved));
        } catch (e) {
          console.error("Error synchronizing shops list in ShopsSection: ", e);
        }
      }
    };
    window.addEventListener("alqaed_shops_updated", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("alqaed_shops_updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // Pricing parameters
  const isPromo = shops.length < 10;
  const currentMonthlyPrice = isPromo ? 250 : 310;
  const currentYearlyPrice = isPromo ? 2500 : 3200;

  // Handle Booking form submission
  const handleBookingRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeNameAr || !ownerName || !contactEmail || !contactPhone || !ownerPhone) {
      alert(language === 'ar' ? "يرجى ملء الحقول الأساسية أولاً (الاسم، المالك، الهواتف، البريد)!" : "Please fill out major fields first!");
      return;
    }

    setFormSubmitted(true);
    setBotTyping(true);

    const checkMsgUser: typeof botChatMessages[0] = {
      sender: "user",
      textAr: `لقد ملأت البيانات لحجز متجر باسم (${storeNameAr}) وأريد معالجة حجز مكاني الآن.`,
      textEn: `I have entered details to book a store named "${storeNameEn}". I would like to process my spot booking.`,
      timestamp: new Date()
    };

    setBotChatMessages(prev => [...prev, checkMsgUser]);

    setTimeout(() => {
      setBotTyping(false);
      const respBot: typeof botChatMessages[0] = {
        sender: "bot",
        textAr: `رائع يا سيد ${ownerName}! تم فحص وقبول البيانات المرسلة لمتجرك (${storeNameAr}) بنجاح في السجلات المؤقتة للشبكة.`,
        textEn: `Form validation successful, Mr. ${ownerName}! Store parameters for "${storeNameEn}" are verified and cached.`,
        timestamp: new Date()
      };

      const payInstructBot: typeof botChatMessages[0] = {
        sender: "bot",
        textAr: isPromo 
          ? `المشتركون الحاليون: ${shops.length} متاجر (العرض الترويجي نشط! 🔥 متبقي ${10 - shops.length} أماكن). يرجى استكمال معاملة ترخيص الإيجار لتنشيط المتجر:
- الإيجار الشهري: 250 جنيه مصري للشهر
- الإيجار السنوي: 2500 جنيه مصري للسنة (عرض مميز)`
          : `المشتركون الحاليون: ${shops.length} متاجر (انتهت فترة العرض الترويجي للأول 10). يرجى استكمال ترخيص الإيجار القياسي ومكافئ الدفع الآمن بنقرة واحدة:
- الإيجار الشهري: 310 جنيه مصري للشهر
- الإيجار السنوي: 3200 جنيه مصري للسنة (توفير إضافي)`,
        textEn: isPromo
          ? `Current shops occupancy: ${shops.length}/10 (Special Promo Active! 🔥 ${10 - shops.length} spots remaining). Select your rental package:
- Monthly plan: 250 EGP per month
- Yearly plan: 2500 EGP per year (Best value)`
          : `Current shops occupancy: ${shops.length} (Promo ended). Please select your standard rental package:
- Monthly plan: 310 EGP per month
- Yearly plan: 3200 EGP per year (Best value)`,
        timestamp: new Date(),
        actionType: "pay"
      };

      setBotChatMessages(prev => [...prev, respBot, payInstructBot]);
    }, 1200);
  };

  const handleSimulatedPayment = (priceSelected: number, planKey: string) => {
    setBotTyping(true);
    
    // Add payment message from user
    const payMsgUser: typeof botChatMessages[0] = {
      sender: "user",
      textAr: `تأكيد واستكمال الدفع الفعلي بقيمة ${priceSelected} ج.م للاشتراك في الإيجار (${planKey === "monthly" ? "الشهري" : "السنوي"}) لنشر متجري`,
      textEn: `Authorized ${priceSelected} EGP payment for the ${planKey} store rental plan subscription.`,
      timestamp: new Date()
    };

    setBotChatMessages(prev => [...prev, payMsgUser]);

    setTimeout(() => {
      setBotTyping(false);
      setPaymentDone(true);
      
      // Generate components
      const random10DigitID = Math.floor(1000000000 + Math.random() * 9000000000).toString();
      const generatedPass = "qaed-" + Math.floor(1000 + Math.random() * 9000);
      setGeneratedCredentials({ id10: random10DigitID, pass: generatedPass });

      // Save store in local database
      const newStore: StoreShop = {
        id: "shop-" + Math.floor(Math.random() * 10000),
        nameEn: storeNameEn || translateArabicStoreNameToEn(storeNameAr),
        nameAr: storeNameAr,
        ownerName,
        ownerEmail: contactEmail,
        descriptionEn: descEn || "Elite retail collections under premium deployment.",
        descriptionAr: descAr || "تشكيلات حصرية فاخرة تعرض تبعا لسياسة جودة وموثوقية متجر القائد.",
        logo: logoUrl || "https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=200&auto=format&fit=crop&q=80",
        coverImage: coverUrl || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=80",
        categoryEn: categoryEn || "Luxury Retailer",
        categoryAr: categoryAr || "علامة تجارية فاخرة",
        status: "open",
        id10Digit: random10DigitID,
        securityPass: generatedPass,
        contactPhone,
        ownerPhone
      };

      const updatedShops = [newStore, ...shops];
      setShops(updatedShops);
      localStorage.setItem("alqaed_partner_shops", JSON.stringify(updatedShops));

      // Dispatch custom update event for real-time reactivity in other components
      window.dispatchEvent(new Event("alqaed_shops_updated"));

      const successBot: typeof botChatMessages[0] = {
        sender: "bot",
        textAr: `تم دفع ${priceSelected} ج.م بنجاح وحجز مكان شريكنا الفاخر ورسمه حياً على الخريطة! 🎉 لقد تم توليد التراخيص وبطاقة أمن المتجر بصفة نهائية ومؤمنة في النظام الإلكتروني. الخطة المفعلة: الإيجار ${planKey === 'monthly' ? 'الشهري' : 'السنوي'}.`,
        textEn: `Payment of ${priceSelected} EGP captured successfully! 🎉 Your luxury booth is permanently reserved and rendered live in the master catalog under ${planKey} billing. Administrative credentials registered.`,
        timestamp: new Date()
      };

      const credentialBot: typeof botChatMessages[0] = {
        sender: "bot",
        textAr: `إليك المفاتيح السرية المشفرة لاستلام المتجر:\n🔑 المعرف الرقمي (ID): ${random10DigitID}\n🔒 الرمز السري (Pass): ${generatedPass}`,
        textEn: `Use the following generated security keys to claim and manage state:\n🔑 Store ID (10-Digit): ${random10DigitID}\n🔒 Secure passkey: ${generatedPass}`,
        timestamp: new Date(),
        actionType: "credentials"
      };

      setBotChatMessages(prev => [...prev, successBot, credentialBot]);
    }, 1500);
  };

  const executeDirectStoreLogin = () => {
    if (!generatedCredentials) return;
    onLoginSuccess({
      name: language === 'ar' ? `المتجر: ${storeNameAr}` : `Store: ${storeNameEn}`,
      email: contactEmail,
      role: "store",
      storeId: generatedCredentials.id10,
      customStoreData: {
        storeNameAr,
        storeNameEn,
        id10Digit: generatedCredentials.id10,
        securityPass: generatedCredentials.pass,
        descriptionAr: descAr,
        descriptionEn: descEn,
        coverPhoto: coverUrl,
        logoPhoto: logoUrl
      }
    });

    // Notify user of immediate redirect
    alert(language === 'ar' ? "تم تسجيل الدخول التلقائي والعبور الآمن كشريك!" : "Signed in instantly onto your vendor dashboard console!");
  };

  const currentThemeTextClass = () => {
    if (activeTheme === "emerald") return "text-emerald-400";
    if (activeTheme === "sapphire") return "text-blue-400";
    if (activeTheme === "ruby") return "text-red-400";
    return "text-amber-500";
  };

  const currentThemeBgClass = () => {
    if (activeTheme === "emerald") return "bg-emerald-500/10 hover:bg-emerald-500 hover:text-[#070b12] text-emerald-400 border border-emerald-500/20";
    if (activeTheme === "sapphire") return "bg-blue-500/10 hover:bg-blue-500 hover:text-[#070b12] text-blue-400 border border-blue-500/20";
    if (activeTheme === "ruby") return "bg-red-500/10 hover:bg-red-500 hover:text-[#070b12] text-red-500/20 text-red-400 border border-red-500/20";
    return "bg-amber-500/10 hover:bg-[#f59e0b] hover:text-[#070b12] text-[#f59e0b] border border-[#f59e0b]/20";
  };

  const currentThemeBtnClass = () => {
    if (activeTheme === "emerald") return "bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 hover:from-emerald-500 hover:to-emerald-400";
    if (activeTheme === "sapphire") return "bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 hover:from-blue-500 hover:to-blue-400";
    if (activeTheme === "ruby") return "bg-gradient-to-r from-red-600 via-red-500 to-red-600 hover:from-red-500 hover:to-red-400";
    return "bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-500";
  };

  return (
    <div className="w-full space-y-12 animate-in fade-in zoom-in-95 duration-200 mt-6" dir={dir}>
      
      {/* Immersive Store Introduction Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950 border border-slate-900 shadow-inner">
          <Store className={`w-4.5 h-4.5 ${currentThemeTextClass()}`} />
          <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-slate-400">
            {language === 'ar' ? 'سوق وحلفاء القائد الفخم' : 'AlQaed Authorized Vendors'}
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white font-arabic">
          {language === 'ar' ? 'قسم الشركاء والمتاجر المعتمدة' : 'Partner Booths & Verified Stores'}
        </h1>
        <p className="text-xs text-slate-400 max-w-2xl mx-auto font-arabic leading-relaxed">
          {language === 'ar' 
            ? 'تصفح باقة من النخبة والمتاجر المسجلة والمعتمدة مباشرة داخل منصتنا الفخمة للتسوق. أو احجز مكانك الاستراتيجي وامتلك متجر لتجارتك الخاصة بضغطة زر وتوظيف بوت الترخيص التلقائي.'
            : 'Explore prestigious boutique outlets deployed directly within the AlQaed hub. Alternatively, book your physical shelf space instantly via our integrated licensing BOT network.'
          }
        </p>
      </div>

      {/* Dynamic Luxury Pricing Table Badge */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-[#070b12]/90 border border-slate-900 rounded-2xl p-6 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#f59e0b]/5 rounded-full blur-2xl"></div>
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
            <div className="space-y-1 text-right md:text-left">
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="text-xs font-bold text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/15">
                  {language === 'ar' ? 'تحديث الأسعار التلقائي' : 'Auto Pricing Status'}
                </span>
                {isPromo && (
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-full border border-emerald-400/15">
                    {language === 'ar' ? `متبقي ${10 - shops.length} أماكن بالعرض الخاص!` : `${10 - shops.length} Promo Spots Left!`}
                  </span>
                )}
              </div>
              <h2 className="text-sm font-black text-slate-100 font-arabic pt-2">
                {language === 'ar' ? 'خطط رخص الإيجار السحابي للمتاجر الشريكة' : 'Accredited Partner Store Lease Plans'}
              </h2>
              <p className="text-[11px] text-slate-400 font-arabic">
                {language === 'ar'
                  ? `بناءً على حجم الإشغال الحالي (${shops.length} متاجر حليفة)، يتم احتساب الاشتراكات تالياً بموثوقية:`
                  : `Calculated dynamically based on current tenancy (${shops.length} linked boutiques):`}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full md:w-auto shrink-0 font-sans">
              {/* Monthly Box */}
              <div className="bg-slate-950/70 border border-slate-900 rounded-xl p-4 text-center hover:border-amber-500/25 transition">
                <span className="block text-[9px] uppercase font-bold tracking-wider text-slate-500">
                  {language === 'ar' ? 'الإيجار الشهري' : 'MONTHLY RENT'}
                </span>
                <div className="mt-1 flex items-baseline justify-center gap-1">
                  <span className="text-2xl font-black text-[#f59e0b] tracking-tight">{currentMonthlyPrice}</span>
                  <span className="text-[10px] text-slate-400 font-medium">{language === 'ar' ? 'ج.م/شهر' : 'EGP/mo'}</span>
                </div>
                {isPromo && (
                  <span className="inline-block text-[9px] text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded mt-1.5 border border-emerald-400/15">
                    {language === 'ar' ? 'سعر خاص لأول 10' : 'Promo Active'}
                  </span>
                )}
              </div>

              {/* Yearly Box */}
              <div className="bg-slate-950/70 border border-amber-500/30 rounded-xl p-4 text-center hover:border-amber-500/50 transition shadow-md shadow-amber-500/5">
                <span className="block text-[9px] uppercase font-bold tracking-wider text-amber-500">
                  {language === 'ar' ? 'الإيجار السنوي' : 'YEARLY RENT'}
                </span>
                <div className="mt-1 flex items-baseline justify-center gap-1">
                  <span className="text-2xl font-black text-[#f59e0b] tracking-tight">{currentYearlyPrice}</span>
                  <span className="text-[10px] text-slate-400 font-medium">{language === 'ar' ? 'ج.م/سنة' : 'EGP/yr'}</span>
                </div>
                <span className="inline-block text-[9px] text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded mt-1.5 border border-amber-400/15">
                  {language === 'ar' ? 'شهران مجاناً 🎁' : '2 Months Free 🎁'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Existing Live Shops on site */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 pl-1">
          <Compass className="w-5 h-5 text-amber-500 stroke-[1.5]" />
          <h2 className="text-lg font-bold text-white font-arabic">
            {language === 'ar' ? 'المتاجر المفعلة حالياً' : 'Live Registered Stores'}
          </h2>
          <span className="text-[10px] font-mono font-bold bg-[#f59e0b]/10 text-[#f59e0b] px-2 py-0.5 rounded border border-[#f59e0b]/15 ml-1">
            {shops.length} {language === 'ar' ? 'شريك مرخص' : 'Verified'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {shops.map((shop) => (
            <div 
              key={shop.id}
              className="group relative rounded-2xl bg-slate-950/40 border border-slate-900 overflow-hidden hover:border-[#f59e0b]/30 hover:-translate-y-1 transition-all duration-300 backdrop-blur-md flex flex-col justify-between"
            >
              {/* Cover Photo */}
              <div className="relative h-32 overflow-hidden bg-slate-900 border-b border-slate-905">
                <img 
                  src={shop.coverImage} 
                  alt={shop.nameEn}
                  className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition duration-500" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-3 right-3 bg-green-500/10 text-green-400 border border-green-500/20 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full font-arabic">
                  {language === 'ar' ? 'مفتوح ونشط' : 'Active Shop'}
                </div>
                <div className="absolute -bottom-6 left-4 font-mono text-[9px] text-[#f59e0b] font-bold bg-[#070b12] border border-[#f59e0b]/20 px-2.5 py-1 rounded">
                  ID: {shop.id10Digit}
                </div>
              </div>

              {/* Logo & Content details */}
              <div className="p-5 pt-8 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-start gap-3">
                    <img 
                      src={shop.logo} 
                      alt="" 
                      className="w-11 h-11 rounded-xl object-cover bg-slate-900 border border-slate-800 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h3 className="text-sm font-bold text-white group-hover:text-[#f59e0b] transition font-arabic leading-tight">
                        {language === 'ar' ? shop.nameAr : shop.nameEn}
                      </h3>
                      <span className="text-[10px] font-mono text-slate-500 font-bold block mt-0.5">
                        {language === 'ar' ? shop.categoryAr : shop.categoryEn}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 font-arabic leading-relaxed line-clamp-3">
                    {language === 'ar' ? shop.descriptionAr : shop.descriptionEn}
                  </p>
                </div>

                {/* Footer specs of card */}
                <div className="pt-3 border-t border-slate-900/60 grid grid-cols-2 gap-2 text-[10px] text-slate-500 font-arabic">
                  <div>
                    <span className="block text-slate-650 text-[9px] uppercase font-mono tracking-wider">{language === 'ar' ? 'مالك التراخيص:' : 'License Holder:'}</span>
                    <span className="font-bold text-slate-300 truncate block">{shop.ownerName}</span>
                  </div>
                  <div>
                    <span className="block text-slate-650 text-[9px] uppercase font-mono tracking-wider">{language === 'ar' ? 'أرقام الاتصال:' : 'Contact Phone:'}</span>
                    <span className="font-bold text-slate-300 truncate block">{shop.contactPhone}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Booking Form + Automated Intelligent BOT Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t border-slate-900">
        
        {/* Left Side: Store registration Parameters Form */}
        <div className="lg:col-span-6 space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <Building className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-extrabold text-white font-arabic uppercase tracking-wide">
                {language === 'ar' ? 'بوابة ملء طلب حجز متجر فخم' : 'Lease a Prestigious Shelf'}
              </h2>
            </div>
            <p className="text-xs text-slate-500 font-arabic">
              {language === 'ar'
                ? "املأ نموذج البيانات أدناه واضغط لحجز مساحة لترسله فوراً إلى بوت الترخيص للتأمين وتوفير الخلافة الفنية."
                : "Input your store credentials below and press register to coordinate with our virtual API assistant for dynamic launch keys."
              }
            </p>
          </div>

          <form onSubmit={handleBookingRequest} className="p-6 rounded-2xl bg-slate-950/40 border border-slate-900 space-y-4 backdrop-blur-md">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs text-slate-400 font-arabic mb-1">
                  {language === 'ar' ? 'اسم المتجر باللغة العربية *' : 'Store Name (Arabic) *'}
                </label>
                <input 
                  type="text" 
                  required
                  placeholder={language === 'ar' ? "مثال: القائد لقطع التقنية" : "e.g. AlQaed Tech Gear"}
                  value={storeNameAr}
                  onChange={(e) => {
                    const val = e.target.value;
                    setStoreNameAr(val);
                    setStoreNameEn(translateArabicStoreNameToEn(val));
                  }}
                  disabled={formSubmitted}
                  className="w-full bg-slate-950 text-xs text-white px-3 py-2.5 rounded-xl border border-slate-900 focus:outline-none focus:border-[#f59e0b] font-arabic"
                />
                {storeNameEn && (
                  <div className="mt-1 text-[10px] text-slate-500 font-mono flex items-center gap-1.5 animate-pulse">
                    <span>{language === 'ar' ? '⚙️ الاسم المقابل بالإنجليزية (توليد تلقائي يتغير مع اللغة):' : '⚙️ Translated Name (Autogenerated on Lang change):'}</span>
                    <span className="text-amber-500 font-bold">{storeNameEn}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 font-arabic mb-1">اسم المالك بالكامل *</label>
                <input 
                  type="text" 
                  required
                  placeholder="مثال: أحمد مبارك سالم"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  disabled={formSubmitted}
                  className="w-full bg-slate-950 text-xs text-white px-3 py-2.5 rounded-xl border border-slate-900 focus:outline-none focus:border-[#f59e0b] font-arabic"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-arabic mb-1">البريد الإلكتروني للتواصل *</label>
                <input 
                  type="email" 
                  required
                  placeholder="owner@example.com"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  disabled={formSubmitted}
                  className="w-full bg-slate-950 text-xs text-white px-3 py-2.5 rounded-xl border border-slate-900 focus:outline-none focus:border-[#f59e0b] font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 font-arabic mb-1">
                  {language === 'ar' ? 'رقم هاتف المتجر (يفضل الواتساب) *' : 'Store Phone (WhatsApp preferred) *'}
                </label>
                <input 
                  type="text" 
                  required
                  placeholder="+966 50 123 4567"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  disabled={formSubmitted}
                  className="w-full bg-slate-950 text-xs text-white px-3 py-2.5 rounded-xl border border-slate-900 focus:outline-none focus:border-[#f59e0b] font-mono"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-arabic mb-1">
                  {language === 'ar' ? 'رقم هاتف مالك المتجر (سري وخاص) *' : 'Owner Phone (Internal/Private) *'}
                </label>
                <input 
                  type="text" 
                  required
                  placeholder="+20 10 9988 7766"
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  disabled={formSubmitted}
                  className="w-full bg-slate-950 text-xs text-white px-3 py-2.5 rounded-xl border border-slate-900 focus:outline-none focus:border-[#f59e0b] font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs text-slate-400 font-arabic mb-1">فئة المتجر الرئيسية</label>
                <input 
                  type="text" 
                  placeholder="مثال: ملابس فخمة / أجهزة ذكية"
                  value={categoryAr}
                  onChange={(e) => {
                    setCategoryAr(e.target.value);
                    setCategoryEn(e.target.value);
                  }}
                  disabled={formSubmitted}
                  className="w-full bg-slate-950 text-xs text-white px-3 py-2.5 rounded-xl border border-slate-900 focus:outline-none focus:border-[#f59e0b] font-arabic"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 font-arabic mb-1">نبذة عن النشاط التجاري (عربي)</label>
              <textarea 
                rows={2}
                placeholder="تفاصيل التشكيلات والمنتجات الفخمة التي تود عرضها في المنصة..."
                value={descAr}
                onChange={(e) => setDescAr(e.target.value)}
                disabled={formSubmitted}
                className="w-full bg-slate-950 text-xs text-white px-3 py-2.5 rounded-xl border border-slate-900 focus:outline-none focus:border-[#f59e0b] font-arabic resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs text-slate-400 font-arabic mb-1">
                  {language === 'ar' ? 'صورة شعار المتجر (تحميل من جهازك) *' : 'Logo Photo (Upload from device) *'}
                </label>
                <div className="relative border border-dashed border-slate-900 bg-slate-950 hover:border-amber-500/40 rounded-xl p-3 text-center transition cursor-pointer flex flex-col items-center justify-center min-h-[90px]">
                  <input
                    type="file"
                    accept="image/*"
                    disabled={formSubmitted}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          if (event.target?.result) {
                            setLogoUrl(event.target.result as string);
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {logoUrl ? (
                    <div className="flex items-center gap-2.5 w-full">
                      <img 
                        src={logoUrl} 
                        className="w-10 h-10 rounded-lg object-cover border border-slate-850 shrink-0" 
                        alt="Logo Preview" 
                        referrerPolicy="no-referrer"
                      />
                      <div className="text-right text-[10px] text-slate-400 truncate flex-1 min-w-0">
                        <span className="text-emerald-400 block font-bold">✓ {language === 'ar' ? 'تم اختيار الشعار' : 'Logo Selected'}</span>
                        {language === 'ar' ? 'اضغط للتغيير' : 'Click to change'}
                      </div>
                    </div>
                  ) : (
                    <div className="py-2">
                      <span className="text-lg block">📁</span>
                      <span className="text-[10px] text-slate-500 font-arabic block mt-1">
                        {language === 'ar' ? 'اسحب شعارك هنا أو اضغط للتصفح' : 'Drag & drop or Click to browse'}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs text-slate-400 font-arabic mb-1">
                  {language === 'ar' ? 'صورة غلاف المتجر (تحميل من جهازك)' : 'Cover Image (Upload from device)'}
                </label>
                <div className="relative border border-dashed border-slate-900 bg-slate-950 hover:border-amber-500/40 rounded-xl p-3 text-center transition cursor-pointer flex flex-col items-center justify-center min-h-[90px]">
                  <input
                    type="file"
                    accept="image/*"
                    disabled={formSubmitted}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          if (event.target?.result) {
                            setCoverUrl(event.target.result as string);
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {coverUrl ? (
                    <div className="flex items-center gap-2.5 w-full">
                      <img 
                        src={coverUrl} 
                        className="w-10 h-10 rounded-lg object-cover border border-slate-850 shrink-0" 
                        alt="Cover Preview" 
                        referrerPolicy="no-referrer"
                      />
                      <div className="text-right text-[10px] text-slate-400 truncate flex-1 min-w-0">
                        <span className="text-emerald-400 block font-bold">✓ {language === 'ar' ? 'تم اختيار الغلاف' : 'Cover Selected'}</span>
                        {language === 'ar' ? 'اضغط للتغيير' : 'Click to change'}
                      </div>
                    </div>
                  ) : (
                    <div className="py-2">
                      <span className="text-lg block">🖼️</span>
                      <span className="text-[10px] text-slate-500 font-arabic block mt-1">
                        {language === 'ar' ? 'اسحب غلافك هنا أو اضغط للتصفح' : 'Drag & drop or Click to browse'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={formSubmitted}
              className={`w-full py-3.5 rounded-xl text-xs font-bold font-arabic transition flex items-center justify-center gap-1.5 mt-2 cursor-pointer shadow-md ${
                formSubmitted 
                  ? "bg-slate-900 text-slate-600 border border-slate-850 cursor-not-allowed" 
                  : `${currentThemeBtnClass()} text-[#070b12]`
              }`}
            >
              <Send className="w-4 h-4" />
              <span>{language === 'ar' ? "حجز مكان لمتجري الآن وإرسال البيانات للبوت" : "Reserve Physical Spot & Inform Security Bot"}</span>
            </button>
          </form>
        </div>

        {/* Right Side: Interactive premium System Bot Terminal */}
        <div className="lg:col-span-6 flex flex-col justify-between h-[510px] md:h-auto min-h-[460px] rounded-2xl bg-slate-970 border border-slate-900 overflow-hidden shadow-xl relative backdrop-blur-md">
          
          {/* Bot Title Header */}
          <div className="bg-slate-950 border-b border-slate-900 px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="absolute inset-0 bg-amber-500/20 rounded-full blur-md animate-pulse"></div>
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/20 flex items-center justify-center text-[#f59e0b] relative z-10 shrink-0">
                  <Bot className="w-5 h-5 animate-bounce" />
                </div>
              </div>
              <div>
                <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                  AlQaed Autopilot Licensing Bot
                </h3>
                <span className="flex items-center gap-1 text-[10px] text-green-400 font-arabic font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping"></span>
                  {language === 'ar' ? 'البوت متصل بالخادم الفني' : 'Autonomous AI Unit Active'}
                </span>
              </div>
            </div>
            
            <div className="text-[10px] font-mono bg-slate-950 border border-slate-850 text-slate-400 px-2 py-0.5 rounded uppercase">
              API Sandbox
            </div>
          </div>

          {/* Bot Conversation Logs Window */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[380px] bg-slate-950/20">
            {botChatMessages.map((msg, idx) => {
              const isBot = msg.sender === "bot";
              return (
                <div 
                  key={idx}
                  className={`flex gap-3 max-w-[85%] ${isBot ? "" : "ml-auto flex-row-reverse"}`}
                >
                  {isBot && (
                    <div className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-[#f59e0b] shrink-0 text-xs">
                      🤖
                    </div>
                  )}
                  <div className="space-y-3">
                    <div className={`p-3.5 rounded-2xl text-xs font-arabic leading-relaxed ${
                      isBot 
                        ? "bg-slate-950 border border-slate-900 text-slate-300" 
                        : "bg-amber-500 text-[#070b12] font-semibold rounded-br-none"
                    }`}>
                      {language === 'ar' ? msg.textAr : msg.textEn}

                      {/* Payment Interactive Buttons rendered inline */}
                      {isBot && msg.actionType === "pay" && !paymentDone && (
                        <div className="mt-3.5 pt-3 border-t border-slate-900/60 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSimulatedPayment(currentMonthlyPrice, "monthly")}
                            className="px-3.5 py-2 text-[11px] font-black rounded-xl cursor-pointer shadow-md flex items-center gap-1.5 bg-slate-900 border border-slate-800 text-slate-100 hover:bg-slate-850 duration-200"
                          >
                            <CreditCard className="w-3.5 h-3.5 text-amber-500" />
                            <span>
                              {language === 'ar' 
                                ? `💳 إيجار شهري (${currentMonthlyPrice} ج.م)` 
                                : `💳 Monthly (${currentMonthlyPrice} EGP)`}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSimulatedPayment(currentYearlyPrice, "yearly")}
                            className={`px-3.5 py-2 text-[11px] font-black rounded-xl cursor-pointer shadow-md flex items-center gap-1.5 ${currentThemeBtnClass()} text-[#070b12] hover:scale-105 duration-200`}
                          >
                            <Crown className="w-3.5 h-3.5" />
                            <span>
                              {language === 'ar' 
                                ? `👑 إيجار سنوي (${currentYearlyPrice} ج.م)` 
                                : `👑 Yearly (${currentYearlyPrice} EGP)`}
                            </span>
                          </button>
                        </div>
                      )}

                      {/* Credentials Display with actions */}
                      {isBot && msg.actionType === "credentials" && generatedCredentials && (
                        <div className="mt-4 pt-3 border-t border-slate-900/60 space-y-3">
                          <div className="grid grid-cols-2 gap-2 text-[11px] text-[#070b12]">
                            <div className="p-2 bg-amber-100/90 rounded-lg border border-amber-200 shadow-inner font-mono text-center">
                              <span className="block text-[9px] uppercase tracking-wider text-amber-800 font-bold">{language === 'ar' ? 'معرف المجر الاستراتيجي' : 'SYSTEM SHOP ID'}</span>
                              <span className="font-extrabold text-[#070b12] leading-relaxed selection:bg-amber-300">{generatedCredentials.id10}</span>
                            </div>
                            <div className="p-2 bg-slate-900 rounded-lg border border-slate-850 shadow-inner font-mono text-center text-white">
                              <span className="block text-[9px] uppercase tracking-wider text-slate-500 font-bold">{language === 'ar' ? 'كلمة المرور المشفرة' : 'DEVEL PASS'}</span>
                              <span className="font-extrabold text-[#f59e0b] leading-relaxed selection:bg-amber-900">{generatedCredentials.pass}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={executeDirectStoreLogin}
                            className="w-full py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-[#070b12] text-[11px] font-black transition flex items-center justify-center gap-1.5 cursor-pointer shadow-lg outline-none"
                          >
                            <Check className="w-4 h-4" />
                            <span>{language === 'ar' ? 'تسجيل دخول فوري كمدير للمتجر' : 'Instant Login as Store Administrator'}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Simulated typing status */}
            {botTyping && (
              <div className="flex gap-3 max-w-[80%]">
                <div className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-[#f59e0b] shrink-0 text-[10px] animate-pulse">
                  🤖
                </div>
                <div className="bg-slate-950 border border-slate-900 p-2.5 px-4 rounded-xl text-slate-400 text-xs flex items-center gap-1.5 animate-pulse font-arabic">
                  <span>جاري الاتصال والتحقق...</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce"></span>
                </div>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* Quick sandbox instruction footer inside chat */}
          <div className="bg-slate-950 border-t border-slate-900 p-3 text-center">
            <div className="flex items-center gap-1 justify-center text-[10px] text-slate-500 font-arabic">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>
                {language === 'ar' 
                  ? 'رخصة معتمدة وصالحة للدمج والتحقق الفوري كأحد شركاء متجر القائد.' 
                  : 'Valid license key signed under AlQaed cryptographic security systems.'
                }
              </span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
