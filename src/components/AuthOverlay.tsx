import React, { useState, useEffect } from "react";
import { useI18n } from "../utils/i18n";
import { X, ShieldCheck, Mail, Lock, User as UserIcon, LogIn, Crown, Sparkles, KeyRound, ShieldAlert, ArrowLeft } from "lucide-react";
import { signInWithGoogle, signUpWithEmail, signInWithEmail } from "../services/firebase";
import { AlQaedAnimatedLogo } from "./AlQaedAnimatedLogo";

interface AuthOverlayProps {
  onClose: () => void;
  onLoginSuccess: (user: any) => void;
}

export const AuthOverlay: React.FC<AuthOverlayProps> = ({ onClose, onLoginSuccess }) => {
  const { language, t, dir } = useI18n();

  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [authError, setAuthError] = useState("");

  // Secure Administrative PIN states
  const [showAdminPin, setShowAdminPin] = useState(false);
  const [adminPinCode, setAdminPinCode] = useState("");
  const [pinError, setPinError] = useState("");

  // Email verification states
  const [verificationCode, setVerificationCode] = useState("");
  const [enteredCode, setEnteredCode] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [logoClicks, setLogoClicks] = useState(0);

  // Email Verification Countdown Cooldown Effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [resendCooldown]);

  const handleSendVerificationCode = async () => {
    if (!email || !password || !name) {
      setAuthError(language === 'ar' 
        ? "يرجى ملء الاسم والبريد وكلمة المرور أولاً قبل طلب الرمز." 
        : "Please fill Name, Email, and Password first before requesting code.");
      return;
    }
    // Simple email format verification
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setAuthError(language === 'ar'
        ? "يرجى إدخال بريد إلكتروني صالح."
        : "Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setAuthError(language === 'ar'
        ? "كلمة المرور يجب أن لا تقل عن 6 أحرف."
        : "Password must be at least 6 characters.");
      return;
    }

    setAuthError("");
    try {
      const response = await fetch("/api/db/auth/send-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(language === "ar" ? (data.messageAr || data.error) : (data.messageEn || data.error));
      }

      if (data.previewMode) {
        setVerificationCode(data.code);
        console.warn("[AL QAED PREVIEW] Generated simulated verification code: ", data.code);
      } else {
        // Real email sent successfully! Code is stored on the server side
        setVerificationCode(""); 
      }

      setIsCodeSent(true);
      setResendCooldown(60); // 1 minute cooldown
    } catch (err: any) {
      setAuthError(err.message || String(err));
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError("");
    
    try {
      const user = await signInWithGoogle();
      onLoginSuccess(user);
      onClose();
    } catch (err: any) {
      console.error("Google sign in failed: ", err);
      
      const errMsgStr = err instanceof Error ? err.message : String(err);
      
      let friendlyError = "";
      if (language === 'ar') {
        if (errMsgStr.includes("auth/unauthorized-domain")) {
          friendlyError = `⚠️ النطاق الحالي غير مصرح به في إعدادات Firebase!
يرجى إضافة النطاق الحالي في لوحة تحكم Firebase لحل المشكلة نهائياً:
1. اذهب إلى Firebase Console لمشروعك (civic-buckeye-m07pf).
2. من القائمة الجانبية اذهب إلى Authentication ثم علامة تبويب Settings.
3. اختر من القائمة الجانبية للإعدادات "Authorized domains".
4. اضغط على زر "Add domain" ثم قم بإدخال النطاق الحالي تماماً:
👉 ${window.location.hostname}
5. اضغط حفظ (Save) وأعد المحاولة.`;
        } else if (errMsgStr.includes("auth/operation-not-allowed")) {
          friendlyError = `⚠️ خيار تسجيل الدخول بجوجل غير مفعّل في Firebase!
لتفعيله وحل المشكلة نهائياً:
1. اذهب إلى Firebase Console لمشروعك (civic-buckeye-m07pf).
2. من القائمة الجانبية اذهب إلى Build ثم Authentication.
3. اضغط على علامة تبويب "Sign-in method" في الأعلى.
4. اضغط على زر "Add new provider" واختر Google.
5. قم بتفعيل الخيار (Enable)، واختر بريدك الإلكتروني ليكون بريد دعم المشروع ثم اضغط حفظ (Save).`;
        } else if (errMsgStr.includes("auth/popup-blocked") || errMsgStr.includes("auth/popup-closed-by-user") || errMsgStr.includes("auth/network-request-failed")) {
          friendlyError = `🔒 تم حظر النافذة المنبثقة لمصادقة Google!
لحل هذه المشكلة:
1. تأكد من أن متصفحك لا يقوم بحظر النوافذ المنبثقة (Popups).
2. إذا كنت داخل إطار AI Studio، افتح التطبيق في علامة تبويب جديدة لكامل الصلاحيات.
3. يمكنك دائماً تسجيل مستخدم جديد بالبريد الإلكتروني وكلمة المرور، أو استخدام "حساب المدير الفخم" مع الرمز السري السريع (1518).`;
        } else {
          friendlyError = `⚠️ حدث خطأ أثناء الاتصال بـ Firebase:
الخطأ التقني: ${errMsgStr.slice(0, 180)}

يرجى التحقق من:
1. تفعيل خيار Google في صفحة "Sign-in method" بمشروع Firebase.
2. إضافة النطاق الحالي (${window.location.hostname}) إلى قائمة Authorized Domains في إعدادات الـ Authentication.`;
        }
      } else {
        if (errMsgStr.includes("auth/unauthorized-domain")) {
          friendlyError = `⚠️ Unauthorized Domain in Firebase Settings!
To fix this permanently:
1. Go to Firebase Console for project (civic-buckeye-m07pf).
2. Navigate to Authentication -> Settings -> Authorized domains.
3. Click "Add domain" and enter exact hostname:
👉 ${window.location.hostname}
4. Click Save and try again.`;
        } else if (errMsgStr.includes("auth/operation-not-allowed")) {
          friendlyError = `⚠️ Google Sign-In is disabled in Firebase!
To enable it:
1. Go to Firebase Console for project (civic-buckeye-m07pf).
2. Navigate to Authentication -> Sign-in method.
3. Click "Add new provider" and choose Google.
4. Toggle "Enable", select your support email, and click Save.`;
        } else if (errMsgStr.includes("auth/popup-blocked") || errMsgStr.includes("auth/popup-closed-by-user") || errMsgStr.includes("auth/network-request-failed")) {
          friendlyError = `🔒 Popup blocked!
To fix:
1. Ensure your browser is not blocking popup windows.
2. Open the page in a new full tab if you are inside the preview sandbox frame.
3. Or sign up/in using email and password, or use the Luxury Admin PIN (1518) for instant login.`;
        } else {
          friendlyError = `⚠️ Firebase Error: ${errMsgStr.slice(0, 180)}
Ensure Google is enabled as a Sign-in method and your domain (${window.location.hostname}) is listed under Authorized Domains in settings.`;
        }
      }
      setAuthError(friendlyError);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setAuthError("");

    try {
      if (isRegistering) {
        if (!isCodeSent) {
          await handleSendVerificationCode();
          return;
        }

        if (!enteredCode || enteredCode.length !== 5) {
          setAuthError(language === 'ar'
            ? "يرجى إدخال رمز التحقق المكون من 5 أرقام."
            : "Please enter the 5-digit verification code.");
          return;
        }

        // Pass enteredCode directly to server signup handler
        const user = await signUpWithEmail(email, password, name || email.split("@")[0], enteredCode);
        onLoginSuccess(user);
      } else {
        const user = await signInWithEmail(email, password);
        onLoginSuccess(user);
      }
      onClose();
    } catch (err: any) {
      console.error("Authentication failed: ", err);
      let errMsg = language === 'ar' ? "فشلت عملية التحقق. تأكد من صحة البيانات." : "Authentication failed. Please verify your credentials.";
      
      const errMsgStr = err instanceof Error ? err.message : String(err);
      if (errMsgStr.includes("auth/email-already-in-use")) {
        errMsg = language === "ar" ? "هذا البريد الإلكتروني مسجل بالفعل." : "This email is already in use.";
      } else if (errMsgStr.includes("auth/invalid-credential") || errMsgStr.includes("auth/wrong-password") || errMsgStr.includes("auth/user-not-found") || errMsgStr.includes("auth/invalid-email")) {
        errMsg = language === "ar" ? "البريد الإلكتروني أو كلمة المرور غير صحيحة." : "Invalid email or password credential.";
      } else if (errMsgStr.includes("auth/weak-password")) {
        errMsg = language === "ar" ? "كلمة المرور ضعيفة للغاية (يجب ألا تقل عن 6 أحرف)." : "Weak password (must be at least 6 characters).";
      } else if (errMsgStr.includes("auth/invalid-verification-code")) {
        errMsg = language === "ar" ? "رمز التحقق المكون من 5 أرقام الذي أدخلته غير صحيح أو منتهي الصلاحية." : "The 5-digit verification code is incorrect or expired.";
      }
      setAuthError(errMsg);
    }
  };

  // Preset accounts with safe PIN gateway
  const handleQuickLogin = async (role: "admin" | "customer" | "employee") => {
    if (role === "admin") {
      setShowAdminPin(true);
      setPinError("");
      setAdminPinCode("");
    } else if (role === "employee") {
      setAuthError("");
      try {
        const user = await signInWithEmail("ssss1@gmail.com", "zeyad#12");
        onLoginSuccess(user);
        onClose();
      } catch (err: any) {
        setAuthError(language === "ar" ? "خطأ في الولوج المسبق لحساب الموظف: " + (err.message || "") : "Failed to pre-auth employee: " + (err.message || ""));
      }
    } else {
      onLoginSuccess({
        name: language === 'ar' ? "أحمد مبارك" : "Ahmed Mubarak",
        email: "ahmed@customer.com",
        role: "customer"
      });
      onClose();
    }
  };

  const handleKeypadPress = (digit: string) => {
    if (adminPinCode.length < 4) {
      const newVal = adminPinCode + digit;
      setAdminPinCode(newVal);
      setPinError("");
      
      // Auto-validate once 4 digits are completed
      if (newVal === "1518") {
        setTimeout(() => {
          onLoginSuccess({
            name: language === 'ar' ? "م.زياد القائد (مدير)" : "Eng. Ziad AlQaed (Admin)",
            email: "ziad_admin@alqaed.com",
            role: "admin"
          });
          onClose();
        }, 150);
      } else if (newVal.length === 4) {
        setTimeout(() => {
          setPinError(language === 'ar' ? "رمز المرور خاطئ! غير مصرح بالعبور كمدير." : "Administrative passcode incorrect! Access denied.");
          setAdminPinCode("");
        }, 200);
      }
    }
  };

  const handleKeypadClear = () => {
    setAdminPinCode("");
    setPinError("");
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xl" dir={dir}>
      
      <div className="relative w-full max-w-md rounded-2xl border border-slate-900 bg-[#070b12]/80 text-slate-100 shadow-2xl backdrop-blur-xl p-6 md:p-8">
        
        {/* Glow effects */}
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full filter blur-[50px] bg-[#f59e0b]/10 pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-950 border border-slate-900 text-slate-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>

        {showAdminPin ? (
          /* Secure Administrative PIN Digit Keypad Panel */
          <div className="space-y-6 pt-2 animate-in fade-in zoom-in-95 duration-200">
            <div className="text-center pb-4 border-b border-slate-900">
              <div className="inline-flex items-center justify-center p-3 rounded-full bg-amber-500/10 border border-amber-500/20 mb-3 text-amber-500 shadow-inner">
                <KeyRound className="w-6 h-6 animate-pulse" />
              </div>
              <h3 className="text-sm font-extrabold text-white tracking-widest font-mono uppercase">
                {language === 'ar' ? "بوابة التحقق الاستراتيجية للمدير" : "STRATEGIC ADMIN GATEWAY"}
              </h3>
              <p className="text-[11px] text-slate-400 font-arabic mt-1">
                {language === 'ar' ? "الرجاء إدخال الرمز السري المكون من 4 أرقام للموافقة على التراخيص" : "Please input the 4-digit Deluxe PIN for terminal clearance"}
              </p>
            </div>

            {/* Error Indicators */}
            {pinError && (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/25 text-red-400 text-center font-arabic text-[11px] flex items-center justify-center gap-1.5 animate-bounce">
                <ShieldAlert className="w-4 h-4" />
                <span>{pinError}</span>
              </div>
            )}

            {/* Simulated Digital Vault Code Dots indicator */}
            <div className="flex justify-center gap-3 py-2">
              {[0, 1, 2, 3].map((idx) => {
                const filled = adminPinCode.length > idx;
                return (
                  <div
                    key={idx}
                    className={`w-4 h-4 rounded-full border transition-all duration-150 ${
                      filled 
                        ? "bg-amber-500 border-amber-400 shadow-[0_0_10px_#f59e0b] scale-110" 
                        : "bg-slate-950 border-slate-850"
                    }`}
                  />
                );
              })}
            </div>

            {/* Integrated PIN Keypad Grid */}
            <div className="grid grid-cols-3 gap-3 max-w-[270px] mx-auto">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleKeypadPress(digit)}
                  className="w-16 h-16 rounded-2xl bg-slate-950 hover:bg-slate-900 active:scale-95 border border-slate-900 hover:border-amber-500/35 text-white font-extrabold text-base transition duration-100 flex items-center justify-center cursor-pointer select-none"
                >
                  {digit}
                </button>
              ))}
              
              {/* Back / Reset Option */}
              <button
                type="button"
                onClick={handleKeypadClear}
                className="w-16 h-16 rounded-2xl bg-red-950/20 hover:bg-red-900/20 hover:border-red-900/40 border border-slate-900 text-red-400 font-bold text-xs transition flex items-center justify-center cursor-pointer font-arabic"
              >
                {language === 'ar' ? "تجاوز" : "Reset"}
              </button>
              
              <button
                type="button"
                onClick={() => handleKeypadPress("0")}
                className="w-16 h-16 rounded-2xl bg-slate-950 hover:bg-slate-900 active:scale-95 border border-slate-900 hover:border-amber-500/35 text-white font-extrabold text-base transition flex items-center justify-center cursor-pointer"
              >
                0
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setShowAdminPin(false);
                  setAdminPinCode("");
                  setPinError("");
                }}
                className="w-16 h-16 rounded-2xl bg-slate-900/45 hover:bg-slate-850 border border-slate-850 text-slate-400 hover:text-white text-xs transition flex flex-col items-center justify-center cursor-pointer font-arabic"
              >
                <ArrowLeft className="w-4 h-4 mb-0.5" />
                <span>{language === 'ar' ? "رجوع" : "Back"}</span>
              </button>
            </div>

            <p className="text-[10px] text-slate-500 text-center font-arabic leading-relaxed pt-1 select-none">
              {language === 'ar' 
                ? "رمز المرور الاسترشادي للتحقق من المالك الأصلي هو الرمز المكون من الأرقام الأربعة الأولى من بريدك الإلكتروني."
                : "The default developer passcode represents the four administrative figures of your verification mail."}
            </p>
          </div>
        ) : (
          /* Standard Sign-In Form */
          <>
            <div className="text-center pb-4 border-b border-slate-900">
              <div 
                onClick={() => setLogoClicks(prev => prev + 1)}
                className="inline-flex items-center justify-center p-1 rounded-full bg-slate-950/80 border border-[#f59e0b]/20 mb-3 shadow-inner shadow-black cursor-pointer active:scale-95 transition-transform"
                title={language === "ar" ? "اضغط 3 مرات لكشف لوحة المطورين السرية" : "Click 3 times to reveal secret developer console"}
              >
                <AlQaedAnimatedLogo size={80} />
              </div>
              <h2 className="text-xl font-extrabold text-white font-arabic">
                {isRegistering ? t.register : t.login}
              </h2>
              <p className="text-xs text-slate-400 font-arabic mt-1">
                {language === 'ar' ? 'سجل دخولك لاكتشاف لوحة تحكم القائد المذهبة' : 'Enter standard credentials to place luxury orders'}
              </p>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 mt-6">
              
              {authError && (
                <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-200 text-right font-arabic text-xs space-y-2 animate-in fade-in duration-200">
                  <div className="flex items-center gap-1.5 text-red-400 font-bold border-b border-red-500/20 pb-1.5">
                    <ShieldAlert className="w-5 h-5 shrink-0" />
                    <span>تنبيه خطأ التحقق والمصادقة</span>
                  </div>
                  <div className="whitespace-pre-line leading-relaxed text-[11px] text-slate-300">
                    {authError}
                  </div>
                </div>
              )}
              
              {isRegistering && (
                <div>
                  <label className="block text-xs text-slate-400 font-arabic mb-1">{t.name}</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-950 pl-10 pr-4 py-2.5 text-xs text-white border border-slate-900 rounded-xl focus:outline-none focus:border-[#f59e0b] font-arabic"
                      placeholder="Ziad Ali"
                    />
                    <UserIcon className={`absolute ${dir === 'rtl' ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500`} />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs text-slate-400 font-mono mb-1">Email / البريد الإلكتروني</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 pl-10 pr-4 py-2.5 text-xs text-white border border-slate-900 rounded-xl focus:outline-none focus:border-[#f59e0b] font-mono"
                    placeholder="developer@alqaed.com"
                  />
                  <Mail className={`absolute ${dir === 'rtl' ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500`} />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 font-mono mb-1">Password / كلمة المرور</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950 pl-10 pr-4 py-2.5 text-xs text-white border border-slate-900 rounded-xl focus:outline-none focus:border-[#f59e0b] font-mono"
                    placeholder="••••••••"
                  />
                  <Lock className={`absolute ${dir === 'rtl' ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500`} />
                </div>
              </div>

              {isRegistering && isCodeSent && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="flex justify-between items-center">
                    <label className="block text-xs text-[#f59e0b] font-bold font-arabic mb-1">
                      {language === "ar" ? "رمز التحقق (5 أرقام)" : "Verification Code (5 digits)"}
                    </label>
                    {resendCooldown > 0 ? (
                      <span className="text-[10px] text-slate-500 font-mono">
                        {language === "ar" ? `طلب جديد خلال ${resendCooldown}ث` : `Request new in ${resendCooldown}s`}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSendVerificationCode}
                        className="text-[11px] text-amber-500 hover:text-white transition font-bold font-arabic underline cursor-pointer"
                      >
                        {language === "ar" ? "إعادة إرسال الرمز" : "Resend Code"}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      maxLength={5}
                      required
                      value={enteredCode}
                      onChange={(e) => setEnteredCode(e.target.value.replace(/\D/g, "").slice(0, 5))}
                      className="w-full bg-slate-950 pl-10 pr-4 py-3 text-xs text-white border border-amber-500/30 rounded-xl focus:outline-none focus:border-[#f59e0b] text-center font-mono font-extrabold text-sm tracking-[0.4em]"
                      placeholder="•••••"
                    />
                    <KeyRound className={`absolute ${dir === 'rtl' ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-[#f59e0b]`} />
                  </div>
                  
                  {/* Glowing Preview Notification Card with Code */}
                  <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-center text-[11px] space-y-1.5 select-none">
                    <div className="flex items-center justify-center gap-1.5 text-amber-500 font-extrabold text-[10px] uppercase tracking-wider font-arabic">
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                      <span>{language === "ar" ? "محاكاة خادم بريد القائد الآمن" : "AL-QAED SECURE MAIL SIMULATION"}</span>
                    </div>
                    <p className="text-slate-400 font-arabic text-[10.5px]">
                      {language === "ar" 
                        ? "أهلاً بك في المعاينة! تم توليد الرمز السري وإرساله تفاعلياً لبريدك:" 
                        : "Welcome! To facilitate preview, here is your generated secure sign-up key:"}
                    </p>
                    <div className="inline-block px-3 py-1 bg-slate-950 border border-amber-500/30 text-white font-extrabold text-xs rounded-lg font-mono tracking-widest shadow-inner">
                      {verificationCode}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-500 text-[#070b12] text-xs font-bold transition flex items-center justify-center gap-1.5 font-arabic mt-2"
              >
                <LogIn className="w-4 h-4" />
                <span>
                  {isRegistering 
                    ? (isCodeSent ? t.register : (language === "ar" ? "إرسال رمز التحقق" : "Send Verification Code"))
                    : t.login
                  }
                </span>
              </button>
            </form>

             {/* Quick Sandbox Login Toggles with PIN verification - Hidden before login by default, revealed only by secret tap combo! */}
             {logoClicks >= 3 && (
               <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-amber-500/30 space-y-2.5 animate-in fade-in zoom-in-95 duration-300">
                 <div className="flex items-center gap-1.5 justify-center text-[10px] font-bold text-amber-500 uppercase tracking-wider font-arabic">
                   <ShieldCheck className="w-3.5 h-3.5" />
                   <span>{language === 'ar' ? "الولوج التجريبي السريع والآمن" : "SECURE STAFF PLAYGROUND"}</span>
                 </div>
                 <div className="grid grid-cols-2 gap-2">
                   <button
                     onClick={() => handleQuickLogin("admin")}
                     type="button"
                     className="py-2 px-3 rounded-lg bg-amber-500/10 hover:bg-amber-500 hover:text-[#070b12] text-[#f59e0b] border border-[#f59e0b]/20 hover:border-transparent text-[11px] font-extrabold transition font-arabic flex items-center justify-center gap-1 cursor-pointer"
                   >
                     <Crown className="w-3.5 h-3.5" />
                     <span>{language === 'ar' ? "المدير الفخم" : "Luxury Admin"}</span>
                   </button>
                   <button
                     onClick={() => handleQuickLogin("employee")}
                     type="button"
                     className="py-2 px-3 rounded-lg bg-blue-500/10 hover:bg-blue-500 hover:text-white text-blue-400 border border-blue-500/20 hover:border-transparent text-[11px] font-extrabold transition font-arabic flex items-center justify-center gap-1 cursor-pointer"
                   >
                     <UserIcon className="w-3.5 h-3.5" />
                     <span>{language === 'ar' ? "موظف حليف" : "Staff Partner"}</span>
                   </button>
                 </div>
                 <p className="text-[10px] text-slate-500 text-center font-arabic leading-tight">
                   {language === 'ar' 
                     ? "اضغط للدخول فوراً بصفة مدير أو موظف حليف مبرمج (عبر ssss1@gmail.com)."
                     : "Authenticate instantly as company manager or corporate staff partner."}
                 </p>
               </div>
             )}

            {/* Google Auth Integration option */}
            <div className="relative flex py-4 items-center">
              <div className="flex-grow border-t border-slate-900"></div>
              <span className="flex-shrink mx-4 text-[10px] font-mono text-slate-500 uppercase">
                {language === 'ar' ? 'أو عبر حساب غوغل' : 'OR via Google'}
              </span>
              <div className="flex-grow border-t border-slate-900"></div>
            </div>

            <div className="space-y-2">
              <button
                onClick={handleGoogleLogin}
                type="button"
                className="w-full py-3 rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-900 text-slate-200 text-xs font-bold transition flex items-center justify-center gap-2 font-arabic cursor-pointer hover:border-amber-500/20"
              >
                <svg className="w-4 h-4 text-amber-500" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>{language === 'ar' ? "تسجيل دخول بواسطة حساب Google" : "Sign-In with Google"}</span>
              </button>


            </div>

            {/* Change Mode selector */}
            <div className="mt-4 text-center">
              <button
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setAuthError("");
                  setEmail("");
                  setPassword("");
                  setName("");
                  setVerificationCode("");
                  setEnteredCode("");
                  setIsCodeSent(false);
                  setResendCooldown(0);
                }}
                className="text-xs text-[#f59e0b] hover:text-white transition font-arabic font-semibold"
              >
                {isRegistering 
                  ? (language === 'ar' ? "تملك حساب بالفعل؟ سجل دخولك" : "Already have an account? Login here") 
                  : (language === 'ar' ? "لا تملك حساب؟ أنشئ حساباً جديداً" : "Don't have an account? Register now")
                }
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
};
