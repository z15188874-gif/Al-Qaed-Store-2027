import React, { useState } from "react";
import { User, Order } from "../types/store";
import { useI18n } from "../utils/i18n";
import { 
  X, 
  User as UserIcon, 
  Mail, 
  MapPin, 
  ShieldCheck, 
  ShoppingBag, 
  Calendar, 
  ChevronRight, 
  Edit3, 
  Save, 
  Clock, 
  CheckCircle, 
  Truck, 
  Package, 
  ShieldAlert,
  Sparkles,
  Crown,
  Briefcase
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { soundSynth } from "../services/soundSynth";
import { signInWithEmail } from "../services/firebase";

interface MyAccountModalProps {
  onClose: () => void;
  currentUser: User | null;
  orders: Order[];
  onUpdateProfile: (updatedUser: User) => void;
  onAuthClick: () => void;
}

export const MyAccountModal: React.FC<MyAccountModalProps> = ({
  onClose,
  currentUser,
  orders,
  onUpdateProfile,
  onAuthClick
}) => {
  const { language, dir, t, formatPrice } = useI18n();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(currentUser?.name || "");
  const [editEmail, setEditEmail] = useState(currentUser?.email || "");

  // Al-Qaed Gold Coins Loyalty System State
  const [coins, setCoins] = useState<number>(() => {
    if (!currentUser || !currentUser.email) return 0;
    const stored = localStorage.getItem(`alqaed_user_coins_${currentUser.email.toLowerCase()}`);
    if (stored) return parseInt(stored) || 0;
    // Default starting loyalty points for new users is 0
    const initVal = 0; 
    localStorage.setItem(`alqaed_user_coins_${currentUser.email.toLowerCase()}`, initVal.toString());
    return initVal;
  });
  const [redeemedCoupon, setRedeemedCoupon] = useState("");
  const [redeemError, setRedeemError] = useState("");

  const handleRedeemCoins = (coinsNeeded: number, couponToGive: string) => {
    soundSynth.init();
    if (coins < coinsNeeded) {
      setRedeemError(language === 'ar' ? 'عذراً، رصيد العملات الذهبية غير كافٍ!' : 'Sorry, insufficient Gold Coins balance!');
      return;
    }
    const nextCoins = coins - coinsNeeded;
    setCoins(nextCoins);
    if (currentUser && currentUser.email) {
      localStorage.setItem(`alqaed_user_coins_${currentUser.email.toLowerCase()}`, nextCoins.toString());
    }
    setRedeemedCoupon(couponToGive);
    setRedeemError("");
    soundSynth.playLofiChord(true);
  };

  // Filter orders related to this user
  const userOrders = currentUser 
    ? orders.filter(o => o.userEmail === currentUser.email || o.userId === currentUser.id)
    : [];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !editName.trim() || !editEmail.trim()) return;

    onUpdateProfile({
      ...currentUser,
      name: editName,
      email: editEmail
    });
    setIsEditing(false);
  };

  const getOrderStatusBadge = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return {
          bg: "bg-amber-500/10 text-amber-500 border-amber-500/20",
          icon: <Clock className="w-3.5 h-3.5" />,
          labelAr: "قيد المراجعة",
          labelEn: "Pending Review"
        };
      case "processing":
        return {
          bg: "bg-sky-500/10 text-sky-400 border-sky-500/20",
          icon: <Package className="w-3.5 h-3.5" />,
          labelAr: "جاري التجهيز",
          labelEn: "Processing"
        };
      case "shipped":
        return {
          bg: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
          icon: <Truck className="w-3.5 h-3.5 animate-pulse" />,
          labelAr: "تم الشحن",
          labelEn: "Shipped"
        };
      case "delivered":
        return {
          bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
          icon: <CheckCircle className="w-3.5 h-3.5" />,
          labelAr: "تم التوصيل",
          labelEn: "Delivered Successfully"
        };
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xl" dir={dir}>
      
      <div className="relative w-full max-w-4xl rounded-3xl border border-slate-900 bg-[#070b12]/80 text-slate-100 shadow-2xl backdrop-blur-xl overflow-hidden p-6 md:p-8">
        
        {/* Aesthetic radial ambient aura */}
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full filter blur-[80px] bg-gradient-to-br from-[#f59e0b]/10 to-transparent pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-950 border border-slate-900 text-slate-400 hover:text-white transition z-10"
        >
          <X className="w-4.5 h-4.5" />
        </button>

        {/* Modal Title Banner */}
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-900 mb-6">
          <div className="p-2 rounded-xl bg-amber-500/10 text-[#f59e0b] border border-amber-500/20">
            <UserIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white font-arabic">
              {language === "ar" ? "الصفحة الشخصية لحسابي" : "My Luxury Account"}
            </h2>
            <p className="text-[11px] text-slate-500 font-arabic">
              {language === "ar" ? "تعديل تفاصيل حسابك الشخصي ومراقبة مشترياتك الجارية" : "Manage administrative specs & order tracking statistics"}
            </p>
          </div>
        </div>

        {/* Case: No user login */}
        {!currentUser ? (
          <div className="py-12 text-center max-w-md mx-auto space-y-4">
            <div className="p-4 rounded-full bg-amber-500/10 text-[#f59e0b] border border-amber-500/20 inline-flex">
              <ShieldAlert className="w-10 h-10 animate-bounce" />
            </div>
            <h3 className="text-lg font-bold text-white font-arabic">
              {language === "ar" ? "يرجى تسجيل الدخول أولاً" : "Authentication Required"}
            </h3>
            <p className="text-xs text-slate-400 font-arabic leading-relaxed">
              {language === "ar" ? "قم بولوج حسابك الآن للاستفادة الكاملة من تتبع تاريخ صفقاتك ومشترياتك الحصرية." : "You must connect to an elite sandbox account profile to view past orders."}
            </p>
            <button
              onClick={() => {
                onClose();
                onAuthClick();
              }}
              className="px-6 py-2.5 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-slate-950 text-xs font-bold font-arabic transition shadow-lg"
            >
              {language === "ar" ? "تسجيل الدخول الفوري" : "Register / Sign In"}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* LEFT PROFILE CARD (5 columns) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-900 space-y-4 relative overflow-hidden">
                <div className="absolute top-2 right-2">
                  <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded border ${
                    currentUser.role === "admin" 
                      ? "bg-amber-500/15 text-[#f59e0b] border-[#f59e0b]/20" 
                      : "bg-blue-500/15 text-blue-400 border-blue-500/19"
                  }`}>
                    {currentUser.role === "admin" ? (language === "ar" ? "مدير المتجر" : "Store Admin") : (language === "ar" ? "عميل مميز" : "VIP Customer")}
                  </span>
                </div>

                {/* Avatar Placeholder */}
                <div className="flex flex-col items-center text-center pt-2">
                  <div className="w-20 h-20 rounded-full border-2 border-[#f59e0b]/40 bg-slate-900 flex items-center justify-center text-[#f59e0b] font-bold text-xl mb-3 shadow-lg">
                    {(currentUser.name || "U").slice(0, 2).toUpperCase()}
                  </div>
                  {!isEditing ? (
                    <>
                      <h3 className="text-sm font-bold text-white font-arabic">{currentUser.name || (language === "ar" ? "عميل" : "Customer")}</h3>
                      <p className="text-[11px] font-mono text-slate-405 mt-0.5">{currentUser.email || ""}</p>
                      
                      <button
                        onClick={() => {
                          setEditName(currentUser.name || "");
                          setEditEmail(currentUser.email || "");
                          setIsEditing(true);
                        }}
                        className="mt-4 px-3 py-1.5 rounded-lg border border-slate-800 text-slate-300 hover:text-white hover:border-[#f59e0b]/40 transition text-[11px] font-arabic inline-flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>{language === "ar" ? "تعديل البيانات" : "Edit Profile"}</span>
                      </button>
                    </>
                  ) : (
                    <form onSubmit={handleSaveProfile} className="w-full text-left space-y-3 mt-2 pr-1">
                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-1">{language === "ar" ? "الاسم" : "Name"}</label>
                        <input
                          type="text"
                          required
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-arabic text-white focus:outline-none focus:border-[#f59e0b]/50"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 font-mono mb-1">{language === "ar" ? "البريد الإلكتروني" : "Email"}</label>
                        <input
                          type="email"
                          required
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-[#f59e0b]/50"
                        />
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button
                          type="submit"
                          className="flex-1 py-1.5 rounded-lg bg-[#f59e0b] text-[#070b12] text-xs font-bold transition flex items-center justify-center gap-1 font-arabic"
                        >
                          <Save className="w-3 h-3" />
                          <span>{language === "ar" ? "حفظ" : "Save"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditing(false)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-slate-400 text-xs hover:text-white"
                        >
                          {language === "ar" ? "إلغاء" : "Cancel"}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>

              {/* VIP TRUST BLOCK / LOYALTY CARD */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#f59e0b]/10 to-amber-500/5 border border-[#f59e0b]/20 text-xs leading-relaxed space-y-3 text-slate-100">
                <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                  <div className="flex items-center gap-1.5 text-[#f59e0b] font-bold font-arabic">
                    <Sparkles className="w-4 h-4 animate-spin-slow" />
                    <span>{language === "ar" ? "نادي القائد للمكافآت 🪙" : "Al-Qaed Rewards Club 🪙"}</span>
                  </div>
                  <span className="text-[10px] font-bold bg-[#f59e0b]/20 text-[#f59e0b] px-2 py-0.5 rounded border border-[#f59e0b]/20">
                    {coins >= 2500 ? (language === "ar" ? "الفخامة البلاتينية" : "Platinum Class") : (language === "ar" ? "الفخامة الذهبية" : "Royal Gold Class")}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1">
                  <span className="text-[11px] text-slate-400 font-arabic">{language === "ar" ? "عملات القائد الذهبية للولاء:" : "Al-Qaed Loyalty Coins:"}</span>
                  <span className="text-base font-extrabold text-[#f59e0b] font-mono animate-pulse">{coins} 🪙</span>
                </div>

                {/* Redeem buttons */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] text-slate-400 font-arabic block mb-1">
                    {language === "ar" ? "استبدال العملات بأكواد خصم حصرية:" : "Redeem coins for promo codes:"}
                  </span>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={coins < 1000}
                      onClick={() => handleRedeemCoins(1000, "REDEEM10")}
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-arabic font-bold border transition ${
                        coins >= 1000
                          ? "bg-amber-500/10 hover:bg-amber-500/20 border-[#f59e0b]/30 text-[#f59e0b] cursor-pointer"
                          : "bg-slate-950/40 border-slate-900 text-slate-600 cursor-not-allowed"
                      }`}
                    >
                      {language === "ar" ? "خصم 10% (1,000 🪙)" : "10% Off (1k 🪙)"}
                    </button>

                    <button
                      type="button"
                      disabled={coins < 2500}
                      onClick={() => handleRedeemCoins(2500, "REDEEM25")}
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-arabic font-bold border transition ${
                        coins >= 2500
                          ? "bg-amber-550/15 hover:bg-amber-500/20 border-amber-500/40 text-amber-400 cursor-pointer"
                          : "bg-slate-950/40 border-slate-900 text-slate-600 cursor-not-allowed"
                      }`}
                    >
                      {language === "ar" ? "خصم 25% (2,500 🪙)" : "25% Off (2.5k 🪙)"}
                    </button>
                  </div>
                </div>

                {redeemError && (
                  <p className="text-[10px] text-red-400 font-arabic text-center font-bold animate-pulse mt-2">{redeemError}</p>
                )}

                {redeemedCoupon && (
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 space-y-1 animate-in fade-in zoom-in-95 duration-300 mt-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-arabic font-bold">{language === "ar" ? "✓ تم التوليد بنجاح!" : "✓ Coupon Generated!"}</span>
                      <span className="text-[9px] bg-emerald-500/20 px-1 py-0.2 rounded font-mono font-bold">READY</span>
                    </div>
                    <div className="flex items-center justify-between bg-slate-950/80 p-1.5 px-2 rounded-lg border border-emerald-500/20 mt-1">
                      <span className="font-mono text-xs font-bold text-white tracking-widest">{redeemedCoupon}</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(redeemedCoupon);
                          soundSynth.triggerKeyboardClick();
                        }}
                        className="text-[9px] bg-emerald-500 text-slate-950 font-arabic font-bold px-1.5 py-0.5 rounded hover:bg-emerald-400 transition"
                      >
                        {language === "ar" ? "نسخ" : "Copy"}
                      </button>
                    </div>
                  </div>
                )}

                {/* STAFF/ADMIN SPECIAL PANEL (Only visible after logging in to manager or employee accounts!) */}
                {(currentUser.role === "admin" || currentUser.role === "employee") && (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs leading-relaxed space-y-3 text-slate-100 mt-4">
                    <div className="flex items-center gap-1.5 text-[#f59e0b] font-bold font-arabic pb-1 border-b border-amber-500/20">
                      <Crown className="w-4 h-4 text-[#f59e0b]" />
                      <span>{language === "ar" ? "لوحة التبادل السريع للطاقم" : "Staff Switch Console"}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-arabic leading-tight">
                      {language === "ar" 
                        ? "أنت متصل بالهوية الإدارية. يمكنك التبديل السريع بين حساب المدير وحساب الموظف الشريك للتجربة السريعة."
                        : "You are logged in as staff. Switch instantly below."}
                    </p>
                    <div className="space-y-2 mt-1">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const user = await signInWithEmail("z15188874@gmail.com", "zeyad011");
                            onUpdateProfile(user);
                            soundSynth.triggerDrum("synth");
                          } catch (e) {
                            console.error(e);
                          }
                        }}
                        className="w-full flex items-center justify-between p-2 rounded-lg bg-amber-500/10 hover:bg-[#f59e0b] hover:text-[#070b12] text-amber-400 font-bold transition font-arabic border border-amber-500/20 cursor-pointer text-[10.5px]"
                      >
                        <span>{language === "ar" ? "التحول لمدير عام 👑" : "Switch to Gen Admin 👑"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const user = await signInWithEmail("ssss1@gmail.com", "zeyad#12");
                            onUpdateProfile(user);
                            soundSynth.triggerDrum("synth");
                          } catch (e) {
                            console.error(e);
                          }
                        }}
                        className="w-full flex items-center justify-between p-2 rounded-lg bg-blue-500/10 hover:bg-blue-500 hover:text-white text-blue-400 font-bold transition font-arabic border border-blue-500/20 cursor-pointer text-[10.5px]"
                      >
                        <span>{language === "ar" ? "التحول لموظف شريك 💼" : "Switch to Staff Ally 💼"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT ORDER STREAM (8 columns) */}
            <div className="lg:col-span-8 flex flex-col h-full space-y-3">
              <div className="flex justify-between items-center pb-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-arabic flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-[#f59e0b]" />
                  <span>{language === "ar" ? "سجل طلباتي ومشترياتي" : "My Luxury Order History"}</span>
                </h3>
                <span className="text-[10px] font-mono text-[#f59e0b] bg-[#f59e0b]/5 px-2 py-0.5 rounded border border-[#f59e0b]/10">
                  {userOrders.length} {language === "ar" ? "طلب" : "orders"}
                </span>
              </div>

              {/* Order Streams list container */}
              <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
                {userOrders.length === 0 ? (
                  <div className="p-8 text-center rounded-2xl bg-slate-950/40 border border-slate-900 space-y-2">
                    <Package className="w-10 h-10 text-slate-700 stroke-[1.2] mx-auto animate-pulse" />
                    <p className="text-xs text-slate-500 font-arabic">
                      {language === "ar" ? "لم تقم بتسجيل أي مشتريات أو صفقات بعد." : "No orders purchased yet with this account."}
                    </p>
                  </div>
                ) : (
                  userOrders.map((ord) => {
                    const badge = getOrderStatusBadge(ord.status);
                    return (
                      <div 
                        key={ord.id} 
                        className="p-3.5 rounded-2xl bg-slate-950 border border-slate-900 hover:border-slate-800 transition text-xs space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-white font-bold">#{ord.id}</span>
                            <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1 text-[11px]">
                              <Calendar className="w-3 h-3" />
                              <span>{ord.date}</span>
                            </span>
                          </div>

                          <div className={`px-2.5 py-0.5 text-[10px] uppercase font-bold rounded-full border flex items-center gap-1.5 ${badge.bg}`}>
                            {badge.icon}
                            <span className="font-arabic">{language === "ar" ? badge.labelAr : badge.labelEn}</span>
                          </div>
                        </div>

                        {/* List items composing this purchase */}
                        <div className="pl-3 pr-3 py-2 bg-slate-900/30 rounded-xl space-y-1">
                          {ord.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-slate-350 select-none">
                              <span className="truncate max-w-[240px] font-arabic">
                                • {item.productName} (x{item.quantity})
                              </span>
                              <span className="text-[#f59e0b] font-mono font-bold">{formatPrice(item.price * item.quantity)}</span>
                            </div>
                          ))}
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-910">
                          <div>
                            <span className="font-arabic font-semibold">{language === "ar" ? "جهة النقل:" : "Method:"}</span>
                            <span className="text-slate-400 font-mono ml-1">{ord.paymentMethod}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-arabic text-xs font-bold text-white pr-1">{language === "ar" ? "الإجمالي:" : "Subtotal:"}</span>
                            <span className="text-base font-extrabold text-[#f59e0b] font-mono">{formatPrice(ord.total)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
