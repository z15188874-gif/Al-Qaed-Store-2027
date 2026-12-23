import React, { useState } from "react";
import { Product, Order, CategoryType } from "../types/store";
import { useI18n } from "../utils/i18n";
import { 
  X, 
  Trash2, 
  Plus, 
  ShoppingBag, 
  TrendingUp, 
  Package, 
  Save, 
  Sparkles, 
  Check, 
  Store, 
  ShieldAlert, 
  CreditCard,
  Building,
  ArrowRight,
  Phone,
  Mail,
  User,
  PlusCircle,
  Clock
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface StorePartnerPanelProps {
  products: Product[];
  orders: Order[];
  currentUser: any;
  onClose: () => void;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: "pending" | "processing" | "shipped" | "delivered") => void;
  activeTheme?: string;
}

export const StorePartnerPanel: React.FC<StorePartnerPanelProps> = ({
  products,
  orders,
  currentUser,
  onClose,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  activeTheme = "gold"
}) => {
  const { language, dir, formatPrice } = useI18n();
  const [activeTab, setActiveTab] = useState<"products" | "orders" | "settings">("products");

  // State to manage adding a brand new product
  const [isAdding, setIsAdding] = useState(false);
  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [descEn, setDescEn] = useState("");
  const [descAr, setDescAr] = useState("");
  const [price, setPrice] = useState<number>(0);
  const [stock, setStock] = useState<number>(10);
  const [category, setCategory] = useState<CategoryType>("Electronics");
  const [image, setImage] = useState("");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const customStore = currentUser?.customStoreData || {
    storeNameAr: language === 'ar' ? "متجر القائد المعتمد" : "AlQaed Authorized Store",
    storeNameEn: "AlQaed Authorized Store",
    id10Digit: currentUser?.storeId || "1028472918",
    securityPass: "qaed-9982",
    descriptionAr: "شريك رسمي في كابينة مبيعات القائد الفخمة.",
    descriptionEn: "Official merchant partner in AlQaed's network."
  };

  // Filter products to simulate store specific products
  // E.g. we can show all products or items matching our store or tagged for our store, or just allow full catalog visibility
  const storeProducts = products.filter(p => p.price > 0); // Display master products we can co-manage or append

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn || !nameAr || price <= 0 || !image) {
      alert(language === 'ar' ? "يرجى ملء كافة الحقول الأساسية مع السعر!" : "Please fill out major product parameters!");
      return;
    }

    const newPremiumProd: Product = {
      id: "prod-" + Date.now(),
      nameEn: `${customStore.storeNameEn} - ( ${nameEn} )`,
      nameAr: `${customStore.storeNameAr} - ( ${nameAr} )`,
      descriptionEn: descEn || `${nameEn} - sourced by ${customStore.storeNameEn}`,
      descriptionAr: descAr || `${nameAr} - مقدم خصيصاً عبر ${customStore.storeNameAr}`,
      price,
      stock,
      category,
      image,
      rating: 5.0,
      reviewsCount: 0,
      reviews: [],
      specsEn: ["Merchant Partner Guaranteed Item"],
      specsAr: ["سلعة معتمدة ومضمونة من الشريك المعتمد"],
      isFeatured: true
    };

    onAddProduct(newPremiumProd);
    setSuccessMsg(language === 'ar' ? "تهانينا! تم إطلاق المنتج حياً في معرض القائد العام بنجاح! 🎉" : "Success! Your luxurious item is now rendering live in the catalogs! 🎉");
    
    // Reset Form
    setNameEn("");
    setNameAr("");
    setDescAr("");
    setDescEn("");
    setPrice(0);
    setImage("");
    setIsAdding(false);

    setTimeout(() => {
      setSuccessMsg(null);
    }, 4000);
  };

  const getThemeTextClass = () => {
    if (activeTheme === "emerald") return "text-emerald-400";
    if (activeTheme === "sapphire") return "text-blue-400";
    if (activeTheme === "ruby") return "text-red-400";
    return "text-amber-500";
  };

  const getThemeBgClass = () => {
    if (activeTheme === "emerald") return "bg-emerald-500 hover:bg-emerald-600 text-[#070b12]";
    if (activeTheme === "sapphire") return "bg-blue-500 hover:bg-blue-600 text-[#070b12]";
    if (activeTheme === "ruby") return "bg-red-500 hover:bg-red-600 text-[#070b12]";
    return "bg-[#f59e0b] hover:bg-amber-500 text-[#070b12]";
  };

  const getThemeTabClass = (tab: typeof activeTab) => {
    if (activeTab === tab) {
      if (activeTheme === "emerald") return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25";
      if (activeTheme === "sapphire") return "bg-blue-500/10 text-blue-400 border border-blue-500/25";
      if (activeTheme === "ruby") return "bg-red-500/10 text-red-500 text-red-400 border border-red-500/25";
      return "bg-amber-500/10 text-amber-500 border border-amber-500/25";
    }
    return "text-slate-400 hover:text-white border border-transparent";
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl" dir={dir}>
      
      <div className="relative w-full max-w-5xl rounded-3xl border border-slate-900 bg-[#070b12]/90 text-slate-100 shadow-2xl backdrop-blur-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-950 border border-slate-900 text-slate-450 hover:text-white transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Dynamic Partner Header Ribbon */}
        <div className="p-6 border-b border-slide-900 bg-slate-950/80 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Store className={`w-5 h-5 ${getThemeTextClass()}`} />
              <h2 className="text-lg font-black text-white font-arabic tracking-wide uppercase">
                {language === 'ar' ? `بوابة الشريك: ${customStore.storeNameAr}` : `Vendor Workspace: ${customStore.storeNameEn}`}
              </h2>
            </div>
            <p className="text-[11px] font-mono text-slate-400 font-bold block">
              {language === 'ar' ? 'معرف الموظف المشرف الفريد: ' : 'CR REGISTERED PARTNER ID: '}
              <span className={`font-black ${getThemeTextClass()}`}>{customStore.id10Digit}</span>
            </p>
          </div>

          <div className="flex bg-[#070b12] border border-slate-900 p-1 rounded-xl gap-1 shrink-0">
            <button
              onClick={() => { setActiveTab("products"); setIsAdding(false); }}
              className={`px-4 py-2 rounded-lg text-xs font-bold font-arabic transition flex items-center gap-1.5 cursor-pointer ${getThemeTabClass("products")}`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'إدارة المعروضات' : 'My Showcase'}</span>
            </button>
            <button
              onClick={() => { setActiveTab("orders"); setIsAdding(false); }}
              className={`px-4 py-2 rounded-lg text-xs font-bold font-arabic transition flex items-center gap-1.5 cursor-pointer ${getThemeTabClass("orders")}`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'حجوزات العملاء الفخمة' : 'Client Orders'}</span>
            </button>
            <button
              onClick={() => { setActiveTab("settings"); setIsAdding(false); }}
              className={`px-4 py-2 rounded-lg text-xs font-bold font-arabic transition flex items-center gap-1.5 cursor-pointer ${getThemeTabClass("settings")}`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'تهيئة المتجر' : 'Booth profile'}</span>
            </button>
          </div>
        </div>

        {/* Success Alert Ticker */}
        {successMsg && (
          <div className="bg-emerald-500/15 border-y border-emerald-500/20 px-6 py-2.5 text-xs text-emerald-400 font-arabic text-center animate-pulse">
            {successMsg}
          </div>
        )}

        {/* Inner Content Grid */}
        <div className="p-6 md:p-8 space-y-6 max-h-[70vh] overflow-y-auto">
          
          {activeTab === "products" && (
            <div className="space-y-6">
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white font-arabic">
                    {language === 'ar' ? 'تعديل وعرض منتجات متجرك' : 'Display & Deploy Boutique Products'}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-arabic mt-0.5">
                    {language === 'ar' ? 'المنتجات التي تنشئها هنا تظهر فوراً لآلاف الزوار ممهورة بقسم متجرك الفخم.' : 'Seamlessly configure visual parameters for your stock line.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsAdding(!isAdding)}
                  className={`px-3 py-2 text-xs font-black rounded-lg cursor-pointer transition flex items-center gap-1 bg-[#f59e0b] hover:bg-amber-500 text-[#070b12] font-arabic`}
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>{isAdding ? (language === 'ar' ? 'عرض السلع الحالية' : 'View Showcase') : (language === 'ar' ? 'إرسال منتج فخم للمنصة' : 'Add Luxury Product')}</span>
                </button>
              </div>

              {isAdding ? (
                <motion.form 
                  onSubmit={handleCreateProduct}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-5 rounded-2xl bg-slate-950 border border-slate-900 space-y-4 max-w-2xl mx-auto"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 font-arabic mb-1">اسم المنتج باللغة الإنجليزية *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. Premium Wool Coat"
                        value={nameEn}
                        onChange={(e) => setNameEn(e.target.value)}
                        className="w-full bg-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-800 text-white focus:outline-none focus:border-[#f59e0b] font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 font-arabic mb-1">اسم المنتج بالعربية *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="مثال: معطف صوف القائد الراق"
                        value={nameAr}
                        onChange={(e) => setNameAr(e.target.value)}
                        className="w-full bg-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-800 text-white focus:outline-none focus:border-[#f59e0b] font-arabic"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 font-arabic mb-1">سعر المنتج (EGP / ج.م) *</label>
                      <input 
                        type="number" 
                        required
                        min="1"
                        placeholder="99"
                        value={price || ""}
                        onChange={(e) => setPrice(Number(e.target.value))}
                        className="w-full bg-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-800 text-white focus:outline-none focus:border-[#f59e0b] font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 font-arabic mb-1">الكمية المتاحة بالمخزن</label>
                      <input 
                        type="number" 
                        min="1"
                        value={stock}
                        onChange={(e) => setStock(Number(e.target.value))}
                        className="w-full bg-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-800 text-white focus:outline-none focus:border-[#f59e0b] font-mono"
                      />
                    </div>
                    <div className="col-span-2 md:col-span-1">
                      <label className="block text-xs text-slate-400 font-arabic mb-1">فئة السلعة</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as CategoryType)}
                        className="w-full bg-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-800 text-slate-300 focus:outline-none focus:border-[#f59e0b] font-arabic"
                      >
                        <option value="Electronics">{language === 'ar' ? "إلكترونيات فخمة" : "Electronics"}</option>
                        <option value="Fashion">{language === 'ar' ? "أزياء رفيعة" : "Fashion"}</option>
                        <option value="Accessories">{language === 'ar' ? "إكسسوارات" : "Accessories"}</option>
                        <option value="General">{language === 'ar' ? "منتجات عامة" : "General"}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 font-arabic mb-1">رابط صورة المنتج الفخم *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="https://images.unsplash.com/... (Image URL)"
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      className="w-full bg-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-800 text-white focus:outline-none focus:border-[#f59e0b] font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 font-arabic mb-1">وصف المنتج (عربي)</label>
                      <textarea 
                        rows={2}
                        placeholder="أدخل مواصفات ومزايا قطعة الصفوة..."
                        value={descAr}
                        onChange={(e) => setDescAr(e.target.value)}
                        className="w-full bg-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-800 text-white focus:outline-none focus:border-[#f59e0b] font-arabic resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 font-arabic mb-1">Description (English)</label>
                      <textarea 
                        rows={2}
                        placeholder="Enter features of this verified item..."
                        value={descEn}
                        onChange={(e) => setDescEn(e.target.value)}
                        className="w-full bg-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-800 text-white focus:outline-none focus:border-[#f59e0b] font-mono resize-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-[#f59e0b] hover:bg-amber-500 text-slate-950 text-xs font-black rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer font-arabic shadow-md"
                  >
                    <Check className="w-4 h-4" />
                    <span>{language === 'ar' ? 'عقد نشر السلعة في المتجر حياً 🌐' : 'Publish Product to Live Showcase 🌐'}</span>
                  </button>
                </motion.form>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {storeProducts.map((p) => (
                    <div 
                      key={p.id}
                      className="p-4 rounded-2xl bg-slate-950 border border-slate-900 flex gap-4 hover:border-slate-800 transition duration-300 relative group overflow-hidden"
                    >
                      <img 
                        src={p.image} 
                        alt="" 
                        className="w-16 h-16 rounded-xl object-cover bg-slate-900 border border-slate-850 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0 pr-1 text-right flex flex-col justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-white font-arabic truncate leading-snug">
                            {language === 'ar' ? p.nameAr : p.nameEn}
                          </h4>
                          <span className="text-[9px] font-mono text-slate-500 font-bold tracking-wider block mt-0.5">
                            {p.category}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs font-mono font-bold text-[#f59e0b]">
                            {formatPrice(p.price)}
                          </span>
                          <span className="text-[10px] text-slate-500 font-arabic">
                            {language === 'ar' ? `المخزن: ${p.stock} وحدة` : `Stock: ${p.stock} units`}
                          </span>
                        </div>
                      </div>

                      {/* Delete button from catalog */}
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(language === 'ar' ? 'هل تود حذف هذه السلعة من المتجر؟' : 'Remove product?')) {
                            onDeleteProduct(p.id);
                          }
                        }}
                        className="absolute top-2 left-2 p-1.5 rounded-lg bg-red-500/10 hover:bg-red-550 border border-red-500/20 text-red-400 hover:text-[#070b12] opacity-0 group-hover:opacity-100 transition duration-200 cursor-pointer"
                        title={language === 'ar' ? 'حذف من المنصة' : 'Delete item'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "orders" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-slate-900/60 pb-4">
                <div>
                  <h3 className="text-sm font-bold text-white font-arabic">
                    {language === 'ar' ? 'طلبات الحجز وصفقات الصفوة القادمة' : 'Incoming Strategic Reserved Purchases'}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-arabic mt-0.5">
                    {language === 'ar' ? 'رصد حي ومؤمن لكافة طلبات ومعاملات حجز البضاعة في الخادم.' : 'Strict SSL verified list of buyer transactions mapping your store credit.'}
                  </p>
                </div>
                
                <span className="text-[10px] font-mono bg-[#f59e0b]/10 text-[#f59e0b] px-2.5 py-1 rounded-xl border border-[#f59e0b]/20 font-bold uppercase">
                  {orders.length} ACTIVE ORDERS
                </span>
              </div>

              {orders.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-slate-950/20 border border-dashed border-slate-900 max-w-sm mx-auto space-y-2">
                  <Clock className="w-8 h-8 text-slate-650 mx-auto animate-spin" />
                  <h4 className="text-xs font-bold text-white font-arabic">
                    {language === 'ar' ? 'في انتظار طلبات حجز المبيعات المباشرة' : 'Waiting for incoming client spot deals'}
                  </h4>
                  <p className="text-[10px] text-slate-500 font-arabic">
                    {language === 'ar' ? 'ستنعكس تفاصيل مشتريات الزوار تلقائياً هنا في اللحظة التي يتم فيها إرسال طلب سلة.' : 'Incoming transactions render automatically in this telemetry board.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <div 
                      key={ord.id}
                      className="p-5 rounded-2xl bg-slate-950 border border-slate-900 space-y-4 text-right"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-900/60 pb-3" dir={dir}>
                        <div>
                          <span className="text-[10px] font-mono text-slate-500 block">TRANSACTION ID: {ord.id}</span>
                          <span className="text-xs font-bold text-white font-arabic">{ord.customerName}</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">{ord.customerPhone} ({ord.customerAddress})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold bg-[#f59e0b]/10 text-[#f59e0b] px-2.5 py-1 rounded border border-[#f59e0b]/15">
                            {formatPrice(ord.total)}
                          </span>
                          <select
                            value={ord.status}
                            onChange={(e) => onUpdateOrderStatus(ord.id, e.target.value as any)}
                            className="bg-slate-900 border border-slate-850 text-[10px] font-bold font-arabic px-2.5 py-1.5 rounded-lg text-slate-350 focus:outline-[#f59e0b] focus:border-[#f59e0b]"
                          >
                            <option value="pending">{language === 'ar' ? '⏳ قيد المراجعة الفنية' : 'Pending'}</option>
                            <option value="processing">{language === 'ar' ? '⚙️ جاري التجهيز والشحن' : 'Processing'}</option>
                            <option value="shipped">{language === 'ar' ? '🚚 تم التسليم للشحن المباشر' : 'Shipped'}</option>
                            <option value="delivered">{language === 'ar' ? '✓ تم التوصيل يد بيد' : 'Delivered'}</option>
                          </select>
                        </div>
                      </div>

                      {/* Display items contained inside the order */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" dir={dir}>
                        {ord.items.map((it, j) => (
                          <div key={j} className="flex gap-2.5 items-center p-2 rounded-xl bg-slate-900/30 border border-slate-900">
                            <img src={it.image} className="w-8 h-8 rounded-lg object-cover bg-slate-950 shrink-0" referrerPolicy="referrer" />
                            <div className="flex-1 min-w-0 text-right">
                              <p className="text-[11px] font-bold text-white truncate font-arabic">{it.productName}</p>
                              <span className="text-[10px] font-mono text-slate-500 block">QTY: {it.quantity} × {formatPrice(it.price)}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "settings" && (
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-900 space-y-6 max-w-xl mx-auto text-right">
              <div>
                <h3 className="text-sm font-bold text-white font-arabic">
                  {language === 'ar' ? 'البيانات الأمنية وهوية المعمل التجاري' : 'Security Audit & Credential Matrix'}
                </h3>
                <p className="text-[11px] text-slate-500 font-arabic mt-1">
                  {language === 'ar' ? 'احتفظ بهذه المفاتيح الرقمية المشفرة المضمونة للاتصال الآمن وبوابة ترخيص متجر وعقد مع القائد.' : 'These keys are deployed and hard-coded on top of AlQaed network protocols.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-970 border border-slate-900 space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center border-b border-slate-900/40 pb-2">
                  <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">SECURE 10-DIGIT ID</span>
                  <span className="text-white font-bold tracking-widest bg-amber-500/15 text-[#f59e0b] px-2 py-0.5 rounded">{customStore.id10Digit}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-900/40 pb-2">
                  <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">SECRET PASS CODE</span>
                  <span className="text-[#f59e0b] font-bold tracking-wider font-mono">{customStore.securityPass}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-900/40 pb-2">
                  <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">PHONE LINK</span>
                  <span className="text-slate-350">{currentUser?.customStoreData?.contactPhone || currentUser?.email}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">SYSTEM SSL CERTIFICATE</span>
                  <span className="text-green-500 font-bold font-arabic text-[11px]">✓ مؤمن ونشط</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/15 text-[11px] text-amber-400 font-arabic leading-relaxed flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <strong>{language === 'ar' ? 'إعلان كابينة أمن المشرفين:' : 'Merchant Protocol Advisory:'}</strong>
                  <p className="mt-0.5">
                    {language === 'ar' 
                      ? 'هذا الحساب تم توليده وترخيصه آلياً بالدفع بنقرة واحدة عبر بوابة Stripe وبوت التخزين الذكي القائد الأتوماتيكي. لا تشارك كلمة المرور مع أي متجر آخر.' 
                      : 'This strategic slot is verified. Do not share credentials or credentials tokens to guard listing state on this client session.'
                    }
                  </p>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
