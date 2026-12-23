import React, { useState } from "react";
import { CartItem, User } from "../types/store";
import { useI18n } from "../utils/i18n";
import { X, ShieldCheck, CheckCircle, CreditCard, ArrowLeft, Loader2, Sparkles, Tag, Check } from "lucide-react";
import { soundSynth } from "../services/soundSynth";

interface CheckoutOverlayProps {
  cartItems: CartItem[];
  currentUser: User | null;
  onClose: () => void;
  onOrderCompleted: (shippingAddress: string, paymentMethod: string) => void;
}

export const CheckoutOverlay: React.FC<CheckoutOverlayProps> = ({
  cartItems,
  currentUser,
  onClose,
  onOrderCompleted
}) => {
  const { language, t, dir, formatPrice } = useI18n();

  // Shipping details state
  const [fullName, setFullName] = useState(currentUser?.name || "");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  
  // Payment Method: "card" or "cod"
  const [method, setMethod] = useState<"card" | "cod">("card");
  
  // Card details state
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Discount Coupons states
  const [couponInput, setCouponInput] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0); // percentage
  const [appliedCode, setAppliedCode] = useState("");
  const [couponError, setCouponError] = useState("");
  const [earnedCoins, setEarnedCoins] = useState(0);

  const subtotal = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const discountAmount = Math.round(subtotal * (appliedDiscount / 100));
  const shippingCost = subtotal > 3000 ? 0 : 250;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingCost);

  const applyCouponCode = () => {
    soundSynth.init();
    const cleanCode = couponInput.trim().toUpperCase();
    if (!cleanCode) return;

    if (cleanCode === "ALQAED50") {
      setAppliedDiscount(50);
      setAppliedCode("ALQAED50");
      setCouponError("");
      soundSynth.playLofiChord(true);
    } else if (cleanCode === "ZEYAD15") {
      setAppliedDiscount(15);
      setAppliedCode("ZEYAD15");
      setCouponError("");
      soundSynth.playLofiChord(true);
    } else if (cleanCode === "GOLD10") {
      setAppliedDiscount(10);
      setAppliedCode("GOLD10");
      setCouponError("");
      soundSynth.playLofiChord(true);
    } else if (cleanCode.startsWith("REDEEM")) {
      const parts = cleanCode.split("REDEEM");
      const val = parseInt(parts[1]);
      if (val && (val === 10 || val === 25)) {
        setAppliedDiscount(val);
        setAppliedCode(cleanCode);
        setCouponError("");
        soundSynth.playLofiChord(true);
      } else {
        setCouponError(language === 'ar' ? "الكود الترويجي منتهي الصلاحية أو غير صحيح" : "Invalid coupon or expired code");
      }
    } else {
      setCouponError(language === 'ar' ? "كود الخصم غير صحيح أو منتهي الصلاحية" : "Incorrect or expired promo code");
    }
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (method === "card") {
      if (!fullName || !address || !city || !phone || !cardNumber || !expiry || !cvv) return;
    } else {
      if (!fullName || !address || !city || !phone) return;
    }

    setIsLoading(true);

    const calculatedCoins = Math.round(grandTotal / 10);
    setEarnedCoins(calculatedCoins);
    if (currentUser?.email) {
      const storedCoinsStr = localStorage.getItem(`alqaed_user_coins_${currentUser.email.toLowerCase()}`) || "0";
      const currentCoins = parseInt(storedCoinsStr) || 0;
      const newCoins = currentCoins + calculatedCoins;
      localStorage.setItem(`alqaed_user_coins_${currentUser.email.toLowerCase()}`, newCoins.toString());
    }

    if (method === "card") {
      // Simulate Stripe payment processing time
      setTimeout(() => {
        setIsLoading(false);
        setIsSuccess(true);
        soundSynth.playLofiChord(true);
        
        // Complete order flow after splash
        setTimeout(() => {
          onOrderCompleted(`${address}, ${city} (هاتف: ${phone})`, `Card ending in ${(cardNumber || "").slice(-4) || '4242'}`);
        }, 3500);
      }, 2000);
    } else {
      // Simulate Cash on Delivery registration
      setTimeout(() => {
        setIsLoading(false);
        setIsSuccess(true);
        soundSynth.playLofiChord(true);
        
        // Complete order flow after splash
        setTimeout(() => {
          onOrderCompleted(`${address}, ${city} (هاتف: ${phone})`, language === 'ar' ? 'الدفع عند الاستلام (COD)' : 'Cash on Delivery (COD)');
        }, 3542);
      }, 1500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xl" dir={dir}>
      
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-900 bg-[#070b12]/80 text-slate-100 shadow-2xl backdrop-blur-xl overflow-hidden p-6 md:p-8">
        
        {/* Dynamic loading splash cover */}
        {isLoading && (
          <div className="absolute inset-0 z-55 bg-slate-950/95 flex flex-col items-center justify-center text-center">
            <Loader2 className="w-12 h-12 text-[#f59e0b] animate-spin mb-4" />
            <h3 className="text-md font-bold text-white font-arabic">
              {method === 'card' 
                ? (language === 'ar' ? 'جاري معالجة الدفع عبر قنوات Stripe الآمنة...' : 'Securing transaction connection with Stripe...')
                : (language === 'ar' ? 'جاري تسجيل طلب الدفع عند الاستلام فوريًا...' : 'Registering your Cash on Delivery order details...')
              }
            </h3>
            <p className="text-xs text-slate-500 font-arabic mt-1">
              {language === 'ar' ? 'يرجى عدم إغلاق هذه الصفحة أو التحديث' : 'Please do not refresh or close this view'}
            </p>
          </div>
        )}

        {/* Dynamic Success splash screen */}
        {isSuccess && (
          <div className="absolute inset-0 z-55 bg-slate-950/95 flex flex-col items-center justify-center text-center p-6 bg-gradient-to-b from-[#070b12] to-slate-950">
            <div className="p-4 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mb-4 animate-bounce">
              <CheckCircle className="w-12 h-12" />
            </div>
            <h3 className="text-lg font-bold text-white font-arabic">
              {t.orderCompleted}
            </h3>
            <p className="text-xs text-slate-400 font-arabic mt-2 max-w-sm leading-loose">
              {method === 'card' 
                ? t.orderCompletedDesc
                : (language === 'ar' 
                     ? 'شكرًا لثقتك بمتجر القائد. تم تأكيد اختيار الدفع عند الاستلام بنجاح، وسنتواصل معك للشحن السريع الحصري.'
                     : 'Thank you for choosing Al_Qaed. Your Cash on Delivery order is complete and will be shipped swiftly to your doorstep.'
                  )
              }
            </p>

            {earnedCoins > 0 && (
              <div className="mt-4 p-3 rounded-2xl bg-gradient-to-br from-[#f59e0b]/10 to-amber-500/5 border border-amber-500/20 text-[#f59e0b] max-w-xs mx-auto animate-pulse flex items-center justify-center gap-2">
                <span className="text-xl">⭐️</span>
                <div className="text-left font-arabic">
                  <span className="text-xs font-bold block">
                    {language === 'ar' ? 'حصلت على مكافأة ولاء!' : 'Loyalty Reward Active!'}
                  </span>
                  <span className="text-[10px] text-slate-350">
                    {language === 'ar' 
                      ? `تمت إضافة +${earnedCoins} عملات قائد ذهبية إلى رصيدك!` 
                      : `Earned +${earnedCoins} Al-Qaed Gold Coins!`}
                  </span>
                </div>
              </div>
            )}

            <div className="mt-6 text-[11px] text-slate-600 font-mono flex items-center gap-1.5 justify-center bg-slate-950/60 px-4 py-2 rounded-xl border border-slate-900">
              {method === 'card' ? (
                <>
                  <CreditCard className="w-3.5 h-3.5 text-[#f59e0b]" />
                  <span>Stripe Gateway Success: txn_qaed_{Math.floor(Math.random() * 90000 + 10000)}</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  <span>COD Authorization Secured: order_{Math.floor(Math.random() * 900000 + 100000)}</span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-950 border border-slate-900 text-slate-400 hover:text-white transition"
        >
          <X className="w-4.5 h-4.5" />
        </button>

        <div className="flex items-center gap-2 pb-4 border-b border-slate-900">
          <CreditCard className="w-5 h-5 text-[#f59e0b]" />
          <h2 className="text-lg font-extrabold text-white font-arabic">
            {t.checkoutTitle}
          </h2>
        </div>

        {/* Main interactive form */}
        <form onSubmit={handlePaySubmit} className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-6">
          
          {/* Shipping Coordinates form (7 columns) */}
          <div className="md:col-span-7 space-y-4">
            
            <span className="block text-[11px] uppercase tracking-wider text-slate-450 font-bold font-arabic border-b border-slate-950 pb-1">
              {t.shippingAddress}
            </span>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 font-arabic mb-1">{t.fullName}</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-slate-950 p-2.5 border border-slate-900 rounded-xl text-xs font-arabic text-white focus:outline-none focus:border-[#f59e0b]"
                  placeholder={language === 'ar' ? 'م. زياد خاطر' : 'User name'}
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 font-arabic mb-1">{t.address}</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-950 p-2.5 border border-slate-900 rounded-xl text-xs font-arabic text-white focus:outline-none focus:border-[#f59e0b]"
                  placeholder="Street address info"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 font-arabic mb-1">{t.city}</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-slate-950 p-2.5 border border-slate-900 rounded-xl text-xs font-arabic text-white focus:outline-none focus:border-[#f59e0b]"
                  placeholder="Giza / Cairo"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 font-arabic mb-1">
                  {language === 'ar' ? 'رقم الهاتف (للتواصل السريع لتأكيد الأوردر)' : 'Mobile Phone Number (For order verification)'}
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-950 p-2.5 border border-slate-900 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-[#f59e0b]"
                  placeholder={language === 'ar' ? 'مثال: 01012345678' : 'e.g., +20 101 234 5678'}
                />
              </div>
            </div>

            {/* Payment Method Selector */}
            <span className="block text-[11px] uppercase tracking-wider text-slate-450 font-bold font-arabic border-b border-slate-900 pb-1 pt-2">
              {language === 'ar' ? 'طريقة الدفع في المتجر' : 'Payment Method Selection'}
            </span>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <button
                type="button"
                onClick={() => setMethod("card")}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-all duration-300 ${
                  method === "card"
                    ? "bg-[#f59e0b]/10 border-[#f59e0b] text-[#f59e0b] shadow-[0_0_15px_rgba(245,158,11,0.1)]"
                    : "bg-slate-950/65 border-slate-900 text-slate-400 hover:text-slate-200"
                }`}
              >
                <CreditCard className="w-4.5 h-4.5" />
                <span className="text-[11px] font-bold font-arabic">
                  {language === 'ar' ? 'بطاقة الائتمان' : 'Credit Card'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMethod("cod")}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-all duration-300 ${
                  method === "cod"
                    ? "bg-[#f59e0b]/10 border-[#f59e0b] text-[#f59e0b] shadow-[0_0_15px_rgba(245,158,11,0.1)]"
                    : "bg-slate-950/65 border-slate-900 text-slate-400 hover:text-slate-200"
                }`}
              >
                <span className="text-lg">💵</span>
                <span className="text-[11px] font-bold font-arabic">
                  {language === 'ar' ? 'الدفع عند الاستلام' : 'Cash on Delivery'}
                </span>
              </button>
            </div>

            {/* Render conditional payment detail inputs */}
            {method === "card" ? (
              <div className="space-y-3 mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <span className="block text-[11px] uppercase tracking-wider text-slate-450 font-bold font-arabic border-b border-slate-950 pb-1">
                  {t.cardInfo}
                </span>

                <div>
                  <label className="block text-[11px] text-slate-400 font-mono mb-1">{t.cardNumber}</label>
                  <input
                    type="text"
                    required
                    maxLength={16}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ""))}
                    className="w-full bg-slate-950 p-2.5 border border-slate-900 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-[#f59e0b]"
                    placeholder="4242 4242 4242 4242"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 font-mono mb-1">{t.expiry}</label>
                    <input
                      type="text"
                      required
                      maxLength={5}
                      placeholder="MM/YY"
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      className="w-full bg-slate-950 p-2.5 border border-slate-900 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-[#f59e0b] text-center"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 font-mono mb-1">{t.cvv}</label>
                    <input
                      type="password"
                      required
                      maxLength={3}
                      placeholder="CVV"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, ""))}
                      className="w-full bg-slate-950 p-2.5 border border-slate-900 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-[#f59e0b] text-center"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 text-slate-300 text-xs font-arabic leading-relaxed flex items-start gap-2.5 mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <span className="text-lg">📢</span>
                <div>
                  <span className="font-bold text-amber-400 block mb-0.5">
                    {language === 'ar' ? 'مميزات الدفع عند الاستلام' : 'Cash on Delivery (COD) Advantage'}
                  </span>
                  <span>
                    {language === 'ar' 
                      ? 'مرحباً بك! هذه الطريقة تتيح لك الشراء بكل ثقة وأمان. ستدفع للمندوب نقدًا عند باب منزلك فور فحص واستلام شحنتك.'
                      : 'You pay zero upfront. The shipping agent will present the shipment to you, you inspect it at your door, and settle only upon receiving your items.'}
                  </span>
                </div>
              </div>
            )}

          </div>

          {/* Checkout Item List & Totals summary (5 columns) */}
          <div className="md:col-span-5 flex flex-col justify-between bg-slate-950 p-4 rounded-2xl border border-slate-900">
            <div className="space-y-4">
              <span className="block text-[11px] uppercase tracking-wider text-[#f59e0b] font-bold font-arabic pb-1.5 border-b border-slate-900">
                {language === 'ar' ? 'التحف المطلوبة' : 'Luxury Cart Order'}
              </span>

              {/* Items feed list */}
              <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                {cartItems.map((item, id) => (
                  <div key={id} className="flex justify-between items-center text-xs text-slate-300">
                    <span className="font-arabic truncate max-w-[120px]">
                      {language === 'ar' ? item.product.nameAr : item.product.nameEn} (x{item.quantity})
                    </span>
                    <span className="font-mono text-[#f59e0b] font-bold">{formatPrice(item.product.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              {/* Interactive Coupon Code Entry */}
              <div className="pt-3 border-t border-slate-900 space-y-2">
                <span className="block text-[10px] text-slate-400 font-arabic font-bold">
                  {language === 'ar' ? '🏷️ هل لديك كود خصم؟' : '🏷️ Have a promo code?'}
                </span>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder={language === 'ar' ? "مثال: GOLD10" : "Promo code"}
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-800 text-xs font-mono p-1.5 rounded-lg text-white focus:outline-none focus:border-[#f59e0b]"
                  />
                  <button
                    type="button"
                    onClick={applyCouponCode}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[#f59e0b] text-[11px] font-bold font-arabic hover:bg-amber-500/20 transition cursor-pointer"
                  >
                    {language === 'ar' ? "تطبيق" : "Apply"}
                  </button>
                </div>
                {couponError && (
                  <p className="text-[10px] text-red-400 font-arabic font-bold">{couponError}</p>
                )}
                {appliedCode && (
                  <div className="p-1 px-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-arabic flex items-center justify-between">
                    <span>{language === 'ar' ? `✓ تم تطبيق كود (${appliedCode})` : `✓ Code (${appliedCode}) active`}</span>
                    <span className="font-bold">-{appliedDiscount}%</span>
                  </div>
                )}
                
                {/* Available Coupons Hint Slider */}
                {!appliedCode && (
                  <div className="pt-1">
                    <span className="text-[9px] text-slate-500 font-arabic block mb-1">
                      {language === 'ar' ? 'الأكواد المتاحة للتجربة (اضغط للنسخ):' : 'Available sandbox coupons:'}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => { setCouponInput("GOLD10"); soundSynth.triggerKeyboardClick(); }}
                        className="text-[9px] font-mono bg-slate-900 hover:bg-slate-850 px-1.5 py-0.5 rounded border border-slate-800 text-[#f59e0b] font-bold"
                      >
                        GOLD10 (-10%)
                      </button>
                      <button
                        type="button"
                        onClick={() => { setCouponInput("ZEYAD15"); soundSynth.triggerKeyboardClick(); }}
                        className="text-[9px] font-mono bg-slate-900 hover:bg-slate-850 px-1.5 py-0.5 rounded border border-slate-800 text-amber-500 font-bold"
                      >
                        ZEYAD15 (-15%)
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-900 space-y-2 text-xs">
                <div className="flex justify-between text-slate-450">
                  <span className="font-arabic">{t.subtotal}</span>
                  <span className="font-mono">{formatPrice(subtotal)}</span>
                </div>
                {appliedDiscount > 0 && (
                  <div className="flex justify-between text-emerald-400 font-bold">
                    <span className="font-arabic">{language === 'ar' ? `الخصم النشط (-${appliedDiscount}%)` : `Discount (-${appliedDiscount}%)`}</span>
                    <span className="font-mono">-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-450">
                  <span className="font-arabic">{t.shipping}</span>
                  <span className="font-mono">{shippingCost === 0 ? 'FREE' : formatPrice(shippingCost)}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-910">
              <div className="flex justify-between items-baseline mb-4">
                <span className="text-xs font-bold text-white font-arabic">{t.total}</span>
                <span className="text-xl font-extrabold text-[#f59e0b] font-mono">{formatPrice(grandTotal)}</span>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 text-[#070b12] text-xs font-bold transition flex items-center justify-center gap-1.5 font-arabic group"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {method === 'card' 
                    ? t.payBtn 
                    : (language === 'ar' ? 'تأكيد الطلب والدفع عند الاستلام' : 'Confirm Cash on Delivery Order')
                  }
                </span>
              </button>

              <div className="mt-3 text-[10px] text-slate-500 text-center flex items-center justify-center gap-1.5 font-mono">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>
                  {method === 'card' 
                    ? '100% Encrypted Stripe Gateway' 
                    : (language === 'ar' ? 'دفع آمن 100% عند الاستلام والتحقق' : '100% Secure Order - Checked at Your Doorstep')
                  }
                </span>
              </div>
            </div>

          </div>

        </form>

      </div>
    </div>
  );
};
