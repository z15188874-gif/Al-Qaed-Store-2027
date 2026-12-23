import React, { useState, useEffect } from "react";
import { Product, Order, User } from "../types/store";
import { useI18n } from "../utils/i18n";
import { 
  auth, 
  signInWithEmail, 
  signInWithGoogle, 
  logOut, 
  syncUserProfile,
  subscribeProducts, 
  subscribeOrders,
  dbAddProduct,
  dbUpdateProduct,
  dbDeleteProduct,
  dbUpdateOrderStatus
} from "../services/firebase";
import { AdminPanel } from "./AdminPanel";
import { StorePartnerPanel } from "./StorePartnerPanel";
import { EmployeePanel } from "./EmployeePanel";
import { AmbientBackground } from "./AmbientBackground";
import { AlQaedAnimatedLogo } from "./AlQaedAnimatedLogo";
import { 
  LogIn, 
  ShieldCheck, 
  Mail, 
  Lock, 
  LogOut, 
  ArrowLeft, 
  ArrowRight, 
  Languages, 
  LayoutDashboard,
  Loader2,
  AlertCircle,
  Briefcase,
  Clock,
  ShieldAlert,
  Crown
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function StandaloneAdmin() {
  const { t, language, dir, setLanguage } = useI18n();
  const [activeTheme, setActiveTheme] = useState<string>(() => localStorage.getItem("alqaed-theme") || "gold");

  // Dynamic luxury theme applicator for the Admin session
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("theme-gold", "theme-emerald", "theme-sapphire", "theme-ruby");
    root.classList.add(`theme-${activeTheme}`);
    localStorage.setItem("alqaed-theme", activeTheme);
  }, [activeTheme]);

  // Auth & Subscriptions State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // General Manager secondary password lock state
  const [isManagerUnlocked, setIsManagerUnlocked] = useState(() => {
    return sessionStorage.getItem("alqaed_gm_sec_unlocked") === "true";
  });
  const [gmSecretInput, setGmSecretInput] = useState("");
  const [gmSecretError, setGmSecretError] = useState("");
  const [adminActiveView, setAdminActiveView] = useState<"admin" | "employee">("admin");

  const handleUnlockGM = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInput = gmSecretInput.trim();
    if (cleanInput === "2026" || cleanInput === "1997") {
      setIsManagerUnlocked(true);
      sessionStorage.setItem("alqaed_gm_sec_unlocked", "true");
      setGmSecretError("");
    } else {
      setGmSecretError(
        language === "ar" 
          ? "رمز الأمان الإضافي غير صحيح! يرجى إعادة المحاولة." 
          : "Incorrect secondary secure key! Please retry."
      );
    }
  };

  // Form Fields & UX Feedback
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // 1. Auth Status Tracker
  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged(async (firebaseUser) => {
      setIsAuthChecking(true);
      if (firebaseUser) {
        try {
          const syncedUser = await syncUserProfile(firebaseUser);
          setCurrentUser(syncedUser);
        } catch (err) {
          console.error("Auth sync error: ", err);
          setCurrentUser(null);
        }
      } else {
        setCurrentUser(null);
        setIsManagerUnlocked(false);
        sessionStorage.removeItem("alqaed_gm_sec_unlocked");
      }
      setIsAuthChecking(false);
    });

    return () => unsubscribeAuth();
  }, [language]);

  // 2. Data Subscriptions inside admin context
  useEffect(() => {
    if (currentUser && (currentUser.role === "admin" || currentUser.role === "employee")) {
      // Subscribe to products in real-time
      const unsubscribeProducts = subscribeProducts((items) => {
        setProducts(items);
      });

      // Subscribe to orders in real-time
      const unsubscribeOrders = subscribeOrders((items) => {
        setOrders(items);
      }, currentUser);

      return () => {
        unsubscribeProducts();
        unsubscribeOrders();
      };
    } else {
      setProducts([]);
      setOrders([]);
    }
  }, [currentUser]);

  // Handlers for Admin changes (communicating directly to Firebase services)
  const handleAddProduct = async (product: Product) => {
    try {
      await dbAddProduct(product);
    } catch (err) {
      console.error("Failed to add product: ", err);
    }
  };

  const handleUpdateProduct = async (product: Product) => {
    try {
      await dbUpdateProduct(product);
    } catch (err) {
      console.error("Failed to update product: ", err);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await dbDeleteProduct(productId);
    } catch (err) {
      console.error("Failed to delete product: ", err);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: "pending" | "processing" | "shipped" | "delivered") => {
    try {
      await dbUpdateOrderStatus(orderId, status);
    } catch (err) {
      console.error("Failed to update order status: ", err);
    }
  };

  const handleFormLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg(language === "ar" ? "برجاء ملء كافة الحقول للدخول" : "Please fill in all fields to login");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");
    try {
      const user = await signInWithEmail(email, password);
      if (user.role === "admin" || user.role === "employee") {
        setCurrentUser(user);
      } else {
        setErrorMsg(
          language === "ar" 
            ? "غير مسموح لك بالدخول، هذه البوابة للرؤساء وطاقم العمل فقط" 
            : "Unauthorized access: You are not designated as an admin or staff member"
        );
        await logOut();
      }
    } catch (error: any) {
      console.error("Login failure: ", error);
      // Clean up readable UI errors
      if (error.message?.includes("auth/invalid-credential") || error.message?.includes("auth/user-not-found") || error.message?.includes("auth/wrong-password")) {
        setErrorMsg(
          language === "ar"
            ? "البريد الإلكتروني أو كلمة المرور غير صحيحة"
            : "Invalid credentials. Please verify your details."
        );
      } else {
        setErrorMsg(
          language === "ar"
            ? "حدث خطأ أثناء محاولة تسجيل الدخول. يرجى المحاولة لاحقاً"
            : "System error during authentication. Please retry shortly."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsSubmitting(true);
    setErrorMsg("");
    try {
      const user = await signInWithGoogle();
      if (user.role === "admin" || user.role === "employee") {
        setCurrentUser(user);
      } else {
        setErrorMsg(
          language === "ar" 
            ? "غير مسموح لك بالدخول، هذه البوابة للرؤساء وطاقم العمل فقط" 
            : "Unauthorized access. This area is reserved for company managers or certified staff."
        );
        await logOut();
      }
    } catch (error) {
      console.error("Google login failure: ", error);
      setErrorMsg(
        language === "ar"
          ? "فشل تسجيل الدخول بواسطة جوجل"
          : "Google single sign-on verification failed."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStorefrontRouting = () => {
    if (
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.hostname.includes("run.app") ||
      window.location.hostname.includes("aistudio") ||
      window.location.hostname.includes("cloudshell") ||
      window.location.hostname.includes("vercel.app") ||
      window.location.href.includes("3000")
    ) {
      window.history.pushState({}, "", "/");
    } else {
      window.location.href = "https://alqaed-store.vercel.app";
    }
  };

  // Auth Checking Loading Mask
  if (isAuthChecking) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#030712] text-slate-100 font-sans">
        <AmbientBackground activeTheme={activeTheme} />
        <div className="relative z-10 flex flex-col items-center gap-4">
          <AlQaedAnimatedLogo size={140} className="mb-4 animate-pulse" />
          <Loader2 className="w-8 h-8 text-[#f59e0b] animate-spin" />
          <p className="text-xs font-mono tracking-widest text-slate-400">
            {language === "ar" ? "تحميل بوابة القائد الآمنة..." : "LOADING AL_QAED SECURE PORTAL..."}
          </p>
        </div>
      </div>
    );
  }

  // Not Logged In, show exquisite Admin Gateway
  if (!currentUser || (currentUser.role !== "admin" && currentUser.role !== "employee")) {
    return (
      <div className="min-h-screen bg-[#030712] relative overflow-hidden flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans" dir={dir}>
        {/* Aesthetic Background */}
        <AmbientBackground activeTheme={activeTheme} />
        
        {/* Animated Watermark */}
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden select-none">
          <AlQaedAnimatedLogo size={600} className="opacity-[0.025] filter blur-[1px] scale-[1.3] transition-all duration-700" />
        </div>

        {/* Global Floating Actions (Localization & Back) */}
        <div className="absolute top-6 left-6 right-6 z-20 flex justify-between items-center">
          <button
            onClick={handleStorefrontRouting}
            className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-[#f59e0b] border border-slate-900 bg-slate-950/80 px-4 py-2 rounded-xl backdrop-blur transition-all duration-300 group cursor-pointer"
          >
            {language === "ar" ? (
              <>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                <span className="font-arabic font-semibold">العودة للمتجر</span>
              </>
            ) : (
              <>
                <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                <span>Back to Store</span>
              </>
            )}
          </button>

          <button
            onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
            className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-[#f59e0b] border border-slate-900 bg-slate-950/80 px-4 py-2 rounded-xl backdrop-blur transition backdrop-all cursor-pointer"
          >
            <Languages className="w-4 h-4" />
            <span>{language === "ar" ? "English" : "العربية"}</span>
          </button>
        </div>

        {/* Exquisite Card Console Container */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative z-10 w-full max-w-md"
        >
          {/* Outer glow aura */}
          <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-[#f59e0b]/20 via-slate-950 to-[#f59e0b]/10 blur-xl opacity-75" />

          <div className="relative bg-slate-950/90 border border-slate-900/80 backdrop-blur-2xl px-8 py-10 rounded-3xl shadow-2xl flex flex-col">
            
            {/* Header / Logo */}
            <div className="flex flex-col items-center text-center mb-8">
              <AlQaedAnimatedLogo size={100} className="mb-4 text-[#f59e0b]" />
              <div className="flex items-center gap-2 text-[10px] tracking-widest font-mono text-[#f59e0b] uppercase">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>AL_QAED COMPLIANCE GATE</span>
              </div>
              <h1 className="mt-2 text-2xl font-extrabold text-slate-100 tracking-tight font-arabic">
                {language === "ar" ? "بوابة تحكم المشرفين" : "Administrator Gateway"}
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                {language === "ar" ? "أدخل مستندات تعريف المدير للوصول لكافة الصلاحيات" : "Access authorization credentials required"}
              </p>
            </div>

            {/* Error notifications */}
            <AnimatePresence mode="wait">
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="mb-5 flex items-start gap-2 text-xs text-red-400 bg-red-950/30 border border-red-900/40 p-3 rounded-xl"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="font-arabic leading-relaxed">{errorMsg}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Auth Form */}
            <form onSubmit={handleFormLogin} className="space-y-4">
              {/* Email Address */}
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 font-arabic">
                  {language === "ar" ? "البريد الإلكتروني للإدارة" : "Admin Email Address"}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@alqaed-store.com"
                    className="w-full text-sm block pl-10 pr-4 py-3 bg-[#070b12] border border-slate-900/90 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-[#f59e0b]/70 focus:ring-1 focus:ring-[#f59e0b]/20 transition"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 font-arabic">
                  {language === "ar" ? "كلمة المرور الخاصة" : "Master Password"}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full text-sm block pl-10 pr-4 py-3 bg-[#070b12] border border-slate-900/90 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-[#f59e0b]/70 focus:ring-1 focus:ring-[#f59e0b]/20 transition"
                  />
                </div>
              </div>

              {/* Secure Login Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-6 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-[#f59e0b] to-[#d97706] hover:from-[#fbbf24] hover:to-[#f59e0b] text-slate-950 text-sm font-bold font-arabic rounded-xl shadow-lg border-t border-[#fef08a]/30 hover:scale-[1.01] active:scale-[0.99] transition duration-300 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>{language === "ar" ? "تأكيد الهوية والدخول لبوابة التحكم" : "Verify Compliance & Load Dashboard"}</span>
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex items-center my-6">
              <div className="grow border-t border-slate-900"></div>
              <span className="shrink mx-4 text-[10px] font-mono tracking-widest text-slate-600 uppercase">
                {language === "ar" ? "أو الدخول عبر الحساب المرتبط" : "OR SINGLE SIGN-ON"}
              </span>
              <div className="grow border-t border-slate-900"></div>
            </div>

            {/* Google Single Sign-On */}
            <button
              onClick={handleGoogleLogin}
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3 bg-[#070b12] border border-slate-900 text-slate-300 hover:text-white hover:bg-slate-900 hover:border-slate-800 text-xs font-bold rounded-xl transition duration-350 disabled:opacity-50 cursor-pointer"
            >
              <svg className="w-4 h-4 whitespace-nowrap" viewBox="0 0 24 24" width="24" height="24">
                <g transform="matrix(1, 0, 0, 1, 0, 0)">
                  <path fill="#EA4335" d="M20.64,12.2C20.64,11.5 20.58,10.8 20.47,10.15H12V14.12H16.85C16.64,15.22 16.02,16.16 15.08,16.79V19.38H18C19.68,17.83 20.64,15.22 20.64,12.2Z" />
                  <path fill="#4285F4" d="M12,21C14.43,21 16.47,20.19 17.96,18.8L15.08,16.21C14.28,16.75 13.23,17.07 12,17.07C9.66,17.07 7.68,15.49 6.97,13.36H4.03V15.64C5.51,18.59 8.57,21 12,21Z" />
                  <path fill="#FBBC05" d="M6.97,13.36C6.79,12.83 6.69,12.26 6.69,11.68C6.69,11.1 6.79,10.53 6.97,10V7.72H4.03C3.41,8.96 3.06,10.37 3.06,11.85C3.06,13.33 3.41,14.74 4.03,15.98L6.97,13.36Z" />
                  <path fill="#34A853" d="M12,6.93C13.32,6.93 14.51,7.38 15.45,8.27L18.36,5.36C16.6,3.72 14.52,2.72 12,2.72C8.57,2.72 5.51,5.13 4.03,8.08L6.97,10.36C7.68,8.23 9.66,6.93 12,6.93Z" />
                </g>
              </svg>
              <span>{language === "ar" ? "تسجيل الدخول الدبلوماسي بجوجل" : "Authenticate via Google Enterprise"}</span>
            </button>

            {/* Quick Demo Staff Accents */}
            <div className="mt-4 p-4 rounded-2xl bg-slate-900/20 border border-slate-900/50 space-y-2.5">
              <div className="flex items-center gap-1.5 justify-center text-[9.5px] font-bold text-amber-500 uppercase tracking-wider font-arabic">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{language === "ar" ? "تسجيل دخول سريع للطاقم" : "STAFF QUICK ACCESS"}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    setEmail("z15188874@gmail.com");
                    setPassword("zeyad011");
                    setIsSubmitting(true);
                    setErrorMsg("");
                    try {
                      const user = await signInWithEmail("z15188874@gmail.com", "zeyad011");
                      setCurrentUser(user);
                    } catch (err) {
                      setErrorMsg(language === "ar" ? "فشل الدخول السريع للمدير" : "Failed to quick login admin");
                    } finally {
                      setIsSubmitting(false);
                    }
                  }}
                  className="py-2 px-2 rounded-lg bg-amber-500/10 hover:bg-amber-500 hover:text-[#070b12] text-[#f59e0b] border border-[#f59e0b]/20 text-[10.5px] font-extrabold transition font-arabic flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>{language === "ar" ? "المدير العام" : "Gen Admin"}</span>
                </button>
                
                <button
                  type="button"
                  onClick={async () => {
                    setEmail("ssss1@gmail.com");
                    setPassword("zeyad#12");
                    setIsSubmitting(true);
                    setErrorMsg("");
                    try {
                      const user = await signInWithEmail("ssss1@gmail.com", "zeyad#12");
                      setCurrentUser(user);
                    } catch (err: any) {
                      setErrorMsg(language === "ar" ? "فشل الدخول السريع للموظف: " + (err.message || "") : "Failed to quick login employee: " + (err.message || ""));
                    } finally {
                      setIsSubmitting(false);
                    }
                  }}
                  className="py-2 px-2 rounded-lg bg-blue-500/10 hover:bg-blue-500 hover:text-white text-blue-400 border border-blue-500/20 text-[10.5px] font-extrabold transition font-arabic flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>{language === "ar" ? "الموظف الحليف" : "Staff Ally"}</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Logged in & is admin/store, render the exact original system dashboard standalone!
  return (
    <div className="min-h-screen bg-[#030712] relative overflow-hidden text-slate-100 font-sans" dir={dir}>
      <AmbientBackground activeTheme={activeTheme} />

      {/* Embedded Dashboards loaded inside secure full-screen standalone routing container */}
      <AnimatePresence mode="wait">
        {currentUser?.role === "admin" && !isManagerUnlocked ? (
          <motion.div
            key="admin-lock"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="w-full relative z-15 min-h-screen flex items-center justify-center p-4 animate-in fade-in zoom-in-95 duration-350"
          >
            <div className="bg-slate-950/80 border border-slate-900 rounded-3xl p-8 max-w-md w-full backdrop-blur-xl shadow-2xl text-center space-y-6" dir="rtl">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 mx-auto mb-2 animate-pulse">
                <Lock className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h2 className="text-xl font-black text-slate-100 font-arabic">بوابة التحقق الثنائي للقائد</h2>
                <p className="text-xs text-slate-300 font-arabic leading-relaxed">
                  تم تفعيل طبقة حماية إضافية لتأكيد صلاحيات المدير العام "السيد زياد". يرجى إدخال رمز الأمان الفريد لمتابعة الدخول.
                </p>
                <div className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-md py-1 px-3 mt-2 inline-block font-arabic">
                  رمز المرور الافتراضي للفحص: <strong className="font-mono text-xs">2026</strong>
                </div>
              </div>

              <form onSubmit={handleUnlockGM} className="space-y-4">
                <div>
                  <input
                    type="password"
                    autoFocus
                    value={gmSecretInput}
                    onChange={(e) => setGmSecretInput(e.target.value)}
                    placeholder="أدخل رمز المرور الإضافي"
                    className="w-full text-center tracking-widest text-lg p-3 bg-slate-900/60 border border-slate-800 rounded-2xl text-white focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition font-mono"
                  />
                  {gmSecretError && (
                    <p className="text-[11px] text-red-500 font-arabic mt-2 animate-bounce">{gmSecretError}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs tracking-wider transition uppercase font-arabic shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>تأكيد الصلاحية وإلغاء القفل</span>
                </button>
              </form>

              <div className="border-t border-slate-900 pt-4 flex justify-between items-center text-[10.5px] text-slate-500">
                <span className="font-arabic">الاسم: {currentUser.name}</span>
                <button
                  onClick={() => logOut()}
                  className="text-red-400 hover:underline cursor-pointer font-arabic"
                >
                  تسجيل الخروج
                </button>
              </div>
            </div>
          </motion.div>
        ) : currentUser?.role === "admin" ? (
          <motion.div
            key="admin-dash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full relative z-15 min-h-screen"
          >
            <div className="max-w-7xl mx-auto p-4 md:p-8">
              {/* Standalone Logout or return Header bar */}
              <div className="flex justify-between items-center mb-6 bg-slate-950/70 border border-slate-900/60 p-4 rounded-2xl backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <AlQaedAnimatedLogo size={35} className="text-[#f59e0b]" />
                  <div>
                    <h3 className="text-xs font-bold font-mono tracking-widest text-[#f59e0b] uppercase">
                      SYSTEM ADMIN CONSOLE
                    </h3>
                    <p className="text-[11px] text-slate-400 font-arabic font-medium">
                      {language === "ar" ? `مرحباً بالقائد زياد (${currentUser.name})` : `Welcome, Admin ${currentUser.name}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleStorefrontRouting}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold font-arabic rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition select-none cursor-pointer"
                  >
                    {language === "ar" ? "← المتجر" : "← Storefront"}
                  </button>

                  <button
                    onClick={() => logOut()}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold font-arabic rounded-xl bg-red-950/30 border border-red-900/40 text-red-400 hover:text-white hover:bg-red-800 transition select-none cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{language === "ar" ? "الخروج" : "Log out"}</span>
                  </button>
                </div>
              </div>

              {/* Premium Segmented Switcher for Admin (Manager) */}
              <div className="flex gap-2 mb-6 p-1.5 bg-slate-950/70 border border-slate-900/60 rounded-2xl max-w-sm sm:max-w-md backdrop-blur-xl">
                <button
                  onClick={() => setAdminActiveView("admin")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold font-arabic transition-all duration-300 cursor-pointer ${
                    adminActiveView === "admin"
                      ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/10 font-extrabold"
                      : "text-slate-400 hover:text-white hover:bg-slate-900/40"
                  }`}
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>{language === "ar" ? "لوحة تحكم المدير" : "Admin Panel"}</span>
                </button>
                <button
                  onClick={() => setAdminActiveView("employee")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold font-arabic transition-all duration-300 cursor-pointer ${
                    adminActiveView === "employee"
                      ? "bg-blue-500/15 text-blue-400 border border-blue-500/20 font-extrabold"
                      : "text-slate-400 hover:text-white hover:bg-slate-900/40"
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5 animate-pulse" />
                  <span>{language === "ar" ? "قسم الموظفين" : "Employee Portal"}</span>
                </button>
              </div>

              {/* Render Admin/Employee Dashboard dynamically */}
              <div className="relative">
                {adminActiveView === "admin" ? (
                  <AdminPanel
                    products={products}
                    orders={orders}
                    onClose={handleStorefrontRouting}
                    onAddProduct={handleAddProduct}
                    onUpdateProduct={handleUpdateProduct}
                    onDeleteProduct={handleDeleteProduct}
                    onUpdateOrderStatus={handleUpdateOrderStatus}
                    activeTheme={activeTheme}
                    onThemeChange={setActiveTheme}
                    currentUser={currentUser}
                  />
                ) : (
                  <EmployeePanel
                    products={products}
                    orders={orders}
                    currentUser={currentUser}
                    onAddProduct={handleAddProduct}
                    onUpdateProduct={handleUpdateProduct}
                    onDeleteProduct={handleDeleteProduct}
                    onUpdateOrderStatus={handleUpdateOrderStatus}
                    activeTheme={activeTheme}
                  />
                )}
              </div>
            </div>
          </motion.div>
        ) : currentUser?.role === "employee" ? (
          <motion.div
            key="employee-dash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full relative z-15 min-h-screen"
          >
            <div className="max-w-7xl mx-auto p-4 md:p-8">
              {/* Standalone Employee logout banner */}
              <div className="flex justify-between items-center mb-6 bg-slate-950/70 border border-slate-900/60 p-4 rounded-2xl backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <Briefcase className="w-6 h-6 text-amber-500 animate-pulse" />
                  <div>
                    <h3 className="text-xs font-bold font-mono tracking-widest text-amber-500 uppercase">
                      EMPLOYEE PORTAL
                    </h3>
                    <p className="text-[11px] text-slate-400 font-arabic font-medium">
                      {language === "ar" ? `مرحباً بالموظف الحليف (${currentUser.name})` : `Staff: ${currentUser.name}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleStorefrontRouting}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold font-arabic rounded-xl bg-slate-900 border border-slate-800 text-slate-350 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                  >
                    {language === "ar" ? "← المتجر" : "← Storefront"}
                  </button>

                  <button
                    onClick={() => logOut()}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold font-arabic rounded-xl bg-red-950/30 border border-red-900/40 text-red-400 hover:text-white hover:bg-red-800 transition cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{language === "ar" ? "الخروج" : "Log out"}</span>
                  </button>
                </div>
              </div>

              {/* Render Employee Dashboard component with customized props */}
              <div className="relative">
                <EmployeePanel
                  products={products}
                  orders={orders}
                  currentUser={currentUser}
                  onAddProduct={handleAddProduct}
                  onUpdateProduct={handleUpdateProduct}
                  onDeleteProduct={handleDeleteProduct}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                  activeTheme={activeTheme}
                />
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="store-dash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full relative z-15 min-h-screen"
          >
            <div className="max-w-7xl mx-auto p-4 md:p-8">
              {/* Standalone Partner logout banner */}
              <div className="flex justify-between items-center mb-6 bg-slate-950/70 border border-slate-900/60 p-4 rounded-2xl backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <LayoutDashboard className="w-6 h-6 text-[#10b981]" />
                  <div>
                    <h3 className="text-xs font-bold font-mono tracking-widest text-[#10b981] uppercase">
                      PARTNER CONSOLE
                    </h3>
                    <p className="text-[11px] text-slate-400 font-arabic font-medium">
                      {language === "ar" ? `مرحباً بالفرع الحليف (${currentUser.name})` : `Partner: ${currentUser.name}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleStorefrontRouting}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold font-arabic rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                  >
                    {language === "ar" ? "← المتجر" : "← Storefront"}
                  </button>

                  <button
                    onClick={() => logOut()}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold font-arabic rounded-xl bg-red-950/30 border border-red-900/40 text-red-400 hover:text-white hover:bg-red-800 transition cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{language === "ar" ? "الخروج" : "Log out"}</span>
                  </button>
                </div>
              </div>

              {/* Render Partner Dashboard component */}
              <div className="relative">
                <StorePartnerPanel
                  products={products}
                  orders={orders}
                  currentUser={currentUser}
                  onClose={handleStorefrontRouting}
                  onAddProduct={handleAddProduct}
                  onUpdateProduct={handleUpdateProduct}
                  onDeleteProduct={handleDeleteProduct}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                  activeTheme={activeTheme}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
