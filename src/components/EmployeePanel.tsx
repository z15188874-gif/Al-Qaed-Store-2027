import React, { useState } from "react";
import { Product, Order, User, StoreShop } from "../types/store";
import { useI18n } from "../utils/i18n";
import { 
  Lock, 
  Shield, 
  Briefcase, 
  Clock, 
  Package, 
  Store, 
  DollarSign, 
  Plus, 
  Edit, 
  Trash2, 
  Check, 
  AlertCircle,
  CheckCircle,
  Heart,
  TrendingUp
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface EmployeePanelProps {
  products: Product[];
  orders: Order[];
  currentUser: User;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: any) => void;
  activeTheme?: string;
}

export const EmployeePanel: React.FC<EmployeePanelProps> = ({
  products,
  orders,
  currentUser,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  activeTheme = "gold"
}) => {
  const { language, t, formatPrice } = useI18n();
  const empData = currentUser.employeeData || {
    tasks: ["product_control"],
    workingHours: "09:00 - 17:00",
    assignedStoreId: ""
  };

  const tasks = empData.tasks || [];
  const hours = empData.workingHours || "09:00 - 17:00";

  // Check clearances
  const hasStoreTask = tasks.includes("manage_store");
  const hasProductTask = tasks.includes("product_control");
  const hasAffiliateTask = tasks.includes("affiliate_products");

  // Local Tab Selection inside employee workspace
  const [empActiveTab, setEmpActiveTab] = useState<"overview" | "stores" | "products" | "affiliate">("overview");

  // Products Editing / New Form state
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [descEn, setDescEn] = useState("");
  const [descAr, setDescAr] = useState("");
  const [price, setPrice] = useState(0);
  const [stock, setStock] = useState(1);
  const [category, setCategory] = useState<string>("Electronics");
  const [image, setImage] = useState("");
  const [isAffiliate, setIsAffiliate] = useState(false);
  const [commissionRate, setCommissionRate] = useState(15); // e.g. 15%

  // Partner Shops configuration inside employee workspace
  const [shops, setShops] = useState<StoreShop[]>(() => {
    const saved = localStorage.getItem("alqaed_partner_shops");
    try {
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const handleToggleShopStatus = (shopId: string, currentStatus: "open" | "closed" | "pending") => {
    if (!hasStoreTask) return;
    const nextStatus = currentStatus === "open" ? "closed" : "open";
    const updated = shops.map(s => s.id === shopId ? { ...s, status: nextStatus } as StoreShop : s);
    setShops(updated);
    localStorage.setItem("alqaed_partner_shops", JSON.stringify(updated));
    window.dispatchEvent(new Event("alqaed_shops_updated"));
    alert(language === "ar" ? "تم تعديل حالة المتجر بنجاح!" : "Store status updated successfully!");
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasProductTask) {
      alert("No Product Control clearance!");
      return;
    }
    if (!nameEn || !nameAr || price <= 0 || stock < 0) {
      alert(language === "ar" ? "برجاء استيفاء البيانات!" : "Please fill in all core fields!");
      return;
    }

    const item: Product = {
      id: editingId || "prod-" + Math.floor(Math.random() * 900000 + 100000),
      nameEn,
      nameAr,
      descriptionEn: descEn || "Premium Luxury curated product.",
      descriptionAr: descAr || "منتج فاخر ومنتقى بعناية فائقة تليق بك.",
      price: Number(price),
      stock: Number(stock),
      category: category as any,
      image: image || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80",
      rating: 5,
      reviewsCount: 0,
      reviews: [],
      specsEn: [],
      specsAr: [],
      isAffiliate: isAffiliate || hasAffiliateTask, // If they only have affiliate access, force it
      commissionPercentage: isAffiliate ? Number(commissionRate) : undefined,
      clientOwnerEmail: currentUser.email
    };

    if (editingId) {
      onUpdateProduct(item);
    } else {
      onAddProduct(item);
    }

    // Reset Form
    setIsAdding(false);
    setEditingId(null);
    setNameEn("");
    setNameAr("");
    setDescEn("");
    setDescAr("");
    setPrice(0);
    setStock(1);
    setImage("");
    setIsAffiliate(false);
    setCommissionRate(15);
  };

  const enterEditProduct = (prod: Product) => {
    setEditingId(prod.id);
    setNameEn(prod.nameEn);
    setNameAr(prod.nameAr);
    setDescEn(prod.descriptionEn);
    setDescAr(prod.descriptionAr);
    setPrice(prod.price);
    setStock(prod.stock);
    setCategory(prod.category);
    setImage(prod.image);
    setIsAffiliate(prod.isAffiliate || false);
    setCommissionRate(prod.commissionPercentage || 15);
    setIsAdding(true);
  };

  return (
    <div className="bg-slate-950/80 border border-slate-900 rounded-3xl p-6 backdrop-blur-xl shadow-2xl relative" dir="rtl">
      {/* Upper Status Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-6 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold tracking-widest text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md uppercase font-mono">
                {language === "ar" ? "رتبة موظف" : "STAFF MEMBER"}
              </span>
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                <span>{hours}</span>
              </span>
            </div>
            <h1 className="text-lg font-black text-slate-100 font-arabic mt-1">
              {currentUser.name}
            </h1>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-1.5 p-1 bg-[#070b12] border border-slate-900 rounded-xl overflow-x-auto">
          <button
            onClick={() => setEmpActiveTab("overview")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold font-arabic transition shrink-0 ${
              empActiveTab === "overview" ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-white"
            }`}
          >
            {language === "ar" ? "عموميات المكتب" : "Overview"}
          </button>
          
          <button
            onClick={() => setEmpActiveTab("stores")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold font-arabic transition shrink-0 flex items-center gap-1 ${
              empActiveTab === "stores" ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-white"
            }`}
          >
            <Store className="w-3 h-3" />
            <span>{language === "ar" ? "إمرية المتاجر" : "Partner Stores"}</span>
            {!hasStoreTask && <Lock className="w-3 h-3 text-red-500" />}
          </button>

          <button
            onClick={() => setEmpActiveTab("products")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold font-arabic transition shrink-0 flex items-center gap-1 ${
              empActiveTab === "products" ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-white"
            }`}
          >
            <Package className="w-3 h-3" />
            <span>{language === "ar" ? "تحكم السلع" : "Product Catalog"}</span>
            {!hasProductTask && <Lock className="w-3 h-3 text-red-500" />}
          </button>

          <button
            onClick={() => setEmpActiveTab("affiliate")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold font-arabic transition shrink-0 flex items-center gap-1 ${
              empActiveTab === "affiliate" ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-white"
            }`}
          >
            <DollarSign className="w-3 h-3" />
            <span>{language === "ar" ? "سلع العمولات" : "Affiliate Ops"}</span>
            {!hasAffiliateTask && <Lock className="w-3 h-3 text-red-500" />}
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* OVERVIEW TAB */}
        {empActiveTab === "overview" && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: Shift Tracker */}
              <div className="bg-[#070b12] border border-slate-900 p-5 rounded-2xl flex flex-col gap-2">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">حالة المناوبة الحالية (Current Shift)</span>
                <span className="text-2xl font-black text-amber-500 font-arabic">{hours}</span>
                <p className="text-[11px] text-slate-400 mt-2 font-arabic">يرجى الالتزام بساعات الحضور لتفادي الإحكام والمحاسبات.</p>
              </div>

              {/* Card 2: Permissions Badge */}
              <div className="bg-[#070b12] border border-slate-900 p-5 rounded-2xl flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">مستوى الوصول الوظيفي</span>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {hasStoreTask && <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold py-0.5 px-2 rounded font-arabic">إدارة المتاجر</span>}
                    {hasProductTask && <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-bold py-0.5 px-2 rounded font-arabic">التحكم بالمنتجات</span>}
                    {hasAffiliateTask && <span className="bg-pink-500/10 text-pink-400 border border-pink-500/20 text-[10px] font-bold py-0.5 px-2 rounded font-arabic">العمولة والتسويق</span>}
                    {!hasStoreTask && !hasProductTask && !hasAffiliateTask && <span className="bg-red-500/10 text-red-400 text-[10px] py-1 px-2 rounded font-arabic">لا توجد مهام حالية</span>}
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 font-arabic mt-4">يمكن تعديل هذه الصلاحيات فورياً بواسطة المدير العام.</p>
              </div>

              {/* Card 3: Performance summary */}
              <div className="bg-[#070b12] border border-slate-900 p-5 rounded-2xl flex flex-col gap-1">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">المبيعات والعمولات الشاملة</span>
                <span className="text-2xl font-extrabold text-slate-200 mt-2 font-arabic">تحت الفحص</span>
                <p className="text-[11px] text-slate-400 font-arabic mt-1">يظهر هنا السجل الكامل للعمولات بمجرد الشحن من المتجر العام.</p>
              </div>
            </div>

            {/* General instructions */}
            <div className="p-4 bg-amber-555/5 bg-amber-500/5 border border-amber-500/10 rounded-2xl flex gap-3 text-slate-400 text-xs font-arabic leading-relaxed">
              <Shield className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-200 block mb-1">تعليمات الأمن والسلامة الحوسبية للقائد:</strong>
                أنت مسؤول بالكامل عن أي تعديل أو حظر برمز الموظف الخاص بك. لا تقم بمشاركة هذا الحساب أو كلمة المرور للموظف مع من ليس لديه صلاحية. كافة الإجراءات يتم رصدها وتسجيلها لحظياً في قاعدة البيانات.
              </div>
            </div>
          </motion.div>
        )}

        {/* PARTNER STORES TAB */}
        {empActiveTab === "stores" && (
          <motion.div
            key="stores"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {!hasStoreTask ? (
              <div className="p-12 text-center rounded-2xl border border-dashed border-red-900/30 bg-red-950/5">
                <Lock className="w-10 h-10 text-red-500 mx-auto mb-3" />
                <h3 className="font-extrabold text-red-400 font-arabic">مغلق - صلاحية غير كافية</h3>
                <p className="text-xs text-slate-400 font-arabic mt-1.5 max-w-md mx-auto">
                  حسابك لا يحتوي على تفويض <strong>(إدارة المتاجر الشريكة)</strong>. يرجى التواصل مع المدير العام "السيد زياد" لمنحك الصلاحيات اللازمة للوصول.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-[#070b12] border border-slate-900 p-4 rounded-xl">
                  <h3 className="text-xs font-bold text-slate-200 font-arabic">المتاجر الشريكة المسجلة</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5 font-arabic">يمكنك إيقاف أو تنشيط المتاجر الشريكة ومراجعة تداولاتها.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {shops.map((shop) => (
                    <div key={shop.id} className="bg-[#070b12] border border-slate-900 p-4 rounded-xl flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <img src={shop.logo} className="w-11 h-11 rounded-full object-cover bg-slate-950 border border-slate-800" alt="" />
                        <div>
                          <h4 className="text-xs font-bold text-white font-arabic">{shop.nameAr}</h4>
                          <p className="text-[10px] text-slate-400 mt-1 font-arabic">المالك: {shop.ownerName}</p>
                          <p className="text-[10px] text-slate-400 font-mono">📱 هاتف المتجر: {shop.contactPhone}</p>
                          {shop.ownerPhone && (
                            <p className="text-[10px] text-amber-500 font-mono">🔒 هاتف المالك الخاص: {shop.ownerPhone}</p>
                          )}
                          <span className={`inline-block mt-1.5 font-arabic text-[9px] px-1.5 py-0.5 rounded ${
                            shop.status === "open" ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                          }`}>
                            {shop.status === "open" ? "نشط ومفتوح" : "مغلق حالياً"}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleToggleShopStatus(shop.id, shop.status)}
                        className={`text-[10.5px] font-black py-2 px-3.5 rounded-lg transition font-arabic ${
                          shop.status === "open" 
                            ? "bg-red-500/10 border border-red-900/30 text-red-450 hover:bg-red-500 hover:text-slate-950"
                            : "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                        }`}
                      >
                        {shop.status === "open" ? "إغلاق المتجر المؤقت" : "تنشيط وفتح المتجر"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* PRODUCTS CATALOG TAB */}
        {empActiveTab === "products" && (
          <motion.div
            key="products"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {!hasProductTask ? (
              <div className="p-12 text-center rounded-2xl border border-dashed border-red-900/30 bg-red-950/5">
                <Lock className="w-10 h-10 text-red-500 mx-auto mb-3" />
                <h3 className="font-extrabold text-red-400 font-arabic">مغلق - صلاحية غير كافية</h3>
                <p className="text-xs text-slate-400 font-arabic mt-1.5 max-w-md mx-auto">
                  حسابك لا يحتوي على تفويض <strong>(التحكم الكامل بالمنتجات)</strong>. تواصل مع المشرف العام للحصول على الأثر المباشر.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Form Controls */}
                {isAdding ? (
                  <form onSubmit={handleProductSubmit} className="bg-[#070b12] border border-slate-900 p-5 rounded-2xl space-y-4">
                    <h3 className="text-xs font-bold text-[#f59e0b] font-arabic border-b border-slate-900 pb-2">
                      {editingId ? "تعديل تفاصيل السلعة" : "إضافة منتج جديد للمستودع"}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10.5px] text-slate-400 mb-1 font-arabic">اسم الـمنتج (العربية)</label>
                        <input
                          type="text"
                          required
                          value={nameAr}
                          onChange={e => setNameAr(e.target.value)}
                          className="w-full text-xs block p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10.5px] text-slate-400 mb-1 font-arabic">اسم المنتج (الإنجليزية)</label>
                        <input
                          type="text"
                          required
                          value={nameEn}
                          onChange={e => setNameEn(e.target.value)}
                          className="w-full text-xs block p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-left"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-[10.5px] text-slate-400 mb-1 font-arabic">الوصف العربي</label>
                        <textarea
                          value={descAr}
                          onChange={e => setDescAr(e.target.value)}
                          className="w-full text-xs block p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[10.5px] text-slate-400 mb-1 font-arabic">السعر (المنظومة)</label>
                        <input
                          type="number"
                          required
                          min="1"
                          value={price}
                          onChange={e => setPrice(Number(e.target.value))}
                          className="w-full text-xs block p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[10.5px] text-slate-400 mb-1 font-arabic">المخزون المتوفر</label>
                        <input
                          type="number"
                          required
                          min="0"
                          value={stock}
                          onChange={e => setStock(Number(e.target.value))}
                          className="w-full text-xs block p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[10.5px] text-slate-400 mb-1 font-arabic">الفئة</label>
                        <select
                          value={category}
                          onChange={e => setCategory(e.target.value)}
                          className="w-full text-xs block p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white"
                        >
                          <option value="Electronics">أجهزة إلكترونية</option>
                          <option value="Apparel">ملابس وأزياء</option>
                          <option value="Jewelry">مجوهرات وأواشي</option>
                          <option value="Watches">ساعات يدوية فاخرة</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10.5px] text-slate-400 mb-1 font-arabic">صورة السلعة (رابط URL)</label>
                        <input
                          type="text"
                          value={image}
                          onChange={e => setImage(e.target.value)}
                          placeholder="https://images.unsplash.com/..."
                          className="w-full text-xs block p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-left"
                        />
                      </div>
                    </div>

                    {hasAffiliateTask && (
                      <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="isAff"
                            checked={isAffiliate}
                            onChange={e => setIsAffiliate(e.target.checked)}
                            className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-amber-500 accent-amber-500"
                          />
                          <label htmlFor="isAff" className="text-[11px] font-bold text-slate-350 cursor-pointer font-arabic">منتج بالعمولة (Affiliate Product)</label>
                        </div>
                        {isAffiliate && (
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-slate-500 font-arabic">نسبة عمولة المسوق</span>
                            <input
                              type="number"
                              min="1"
                              max="100"
                              value={commissionRate}
                              onChange={e => setCommissionRate(Number(e.target.value))}
                              className="w-16 text-center text-xs p-1.5 bg-slate-950 border border-slate-800 rounded text-amber-500"
                            />
                            <span className="text-xs text-amber-500">%</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex gap-2 justify-end border-t border-slate-900 pt-3">
                      <button
                        type="button"
                        onClick={() => setIsAdding(false)}
                        className="px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400 text-xs font-arabic"
                      >
                        إلغاء الأمر
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded bg-amber-500 text-slate-950 text-xs font-bold font-arabic"
                      >
                        {editingId ? "تحديث السلعة" : "إدراج السلعة الآن"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex justify-between items-center bg-[#070b12] border border-slate-900 p-4 rounded-xl">
                    <div>
                      <h3 className="text-xs font-bold text-slate-200 font-arabic">إدارة المعروض</h3>
                      <p className="text-[10px] text-slate-500 mt-0.5 font-arabic">المجموع الإجمالي: ({products.length}) منتج نشط بالمنصات.</p>
                    </div>

                    <button
                      onClick={() => {
                        setEditingId(null);
                        setNameEn("");
                        setNameAr("");
                        setDescEn("");
                        setDescAr("");
                        setPrice(0);
                        setStock(5);
                        setImage("");
                        setIsAffiliate(false);
                        setIsAdding(true);
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold font-arabic transition shadow-md"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>إضافة منتج جديد</span>
                    </button>
                  </div>
                )}

                {/* Slabs Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.map(prod => (
                    <div key={prod.id} className="bg-[#070b12] border border-slate-900 p-3.5 rounded-xl flex flex-col justify-between gap-3">
                      <div className="flex gap-3">
                        <img src={prod.image} className="w-12 h-12 rounded-lg object-cover bg-slate-950 border border-slate-800 shrink-0" alt="" />
                        <div>
                          <h4 className="text-xs font-bold text-white font-arabic line-clamp-1">{prod.nameAr}</h4>
                          <span className="text-[10px] text-slate-500">{prod.category}</span>
                        <div className="text-xs font-bold text-amber-500 font-arabic mt-1">{formatPrice(prod.price)}</div>
                          {prod.isClientProduct && (
                            <div className="bg-slate-950 p-2 rounded-lg border border-slate-900/50 text-[10px] space-y-0.5 mt-2">
                              <div className="text-amber-500 font-bold font-arabic">🛍️ منتج عمولة / عميل</div>
                              <div className="text-slate-400 font-arabic">العميل المسجل: <span className="text-white font-mono">{prod.clientOwnerName || "Anonymous"}</span></div>
                              <div className="text-slate-400 font-arabic">الهاتف السري: <span className="text-emerald-400 font-bold font-mono">{prod.clientPhone || "N/A"}</span></div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-900 pt-2 text-[11px] text-slate-400">
                        <span className="font-arabic">المخزون: {prod.stock > 0 ? `${prod.stock} قطعة` : "نفذت الكمية"}</span>
                        
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => enterEditProduct(prod)}
                            className="p-1 px-2 rounded bg-slate-900 border border-slate-800 text-slate-350 hover:bg-slate-800 hover:text-white transition"
                            title="تعديل السلعة"
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(language === "ar" ? "هل ترغب بحذف هذه السلعة نهائياً؟" : "Purge product?")) {
                                onDeleteProduct(prod.id);
                              }
                            }}
                            className="p-1 px-2 rounded bg-red-950/20 border border-red-900/30 text-red-400 hover:bg-red-800 hover:text-white transition"
                            title="حذف نهائي"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* COMMISSION PRODUCTS TAB */}
        {empActiveTab === "affiliate" && (
          <motion.div
            key="affiliate"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {!hasAffiliateTask ? (
              <div className="p-12 text-center rounded-2xl border border-dashed border-red-900/30 bg-red-950/5">
                <Lock className="w-10 h-10 text-red-500 mx-auto mb-3" />
                <h3 className="font-extrabold text-red-400 font-arabic">مغلق - صلاحية غير كافية</h3>
                <p className="text-xs text-slate-400 font-arabic mt-1.5 max-w-md mx-auto">
                  حسابك لا يحتوي على تفويض <strong>(المنتجات التي بالعمولة)</strong>. يرجى مراجعة وتحديث مهامك مع المدير العام.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-[#070b12] border border-slate-900 p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-white font-arabic">سجل منتجات العمولة المشتركة</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5 font-arabic">المنتجات المؤهلة للتسويق المباشر بنسب عمولات محددة مسبقاً.</p>
                  </div>
                  <div className="p-1.5 px-3 bg-pink-500/10 border border-pink-500/20 text-pink-400 rounded-lg text-xs font-bold font-arabic">
                    مسوق بالعمولة معتمد
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {products.filter(p => p.isAffiliate).length === 0 ? (
                    <div className="p-8 text-center rounded-xl bg-[#070b12] border border-slate-900 md:col-span-2">
                      <AlertCircle className="w-6 h-6 text-slate-700 mx-auto mb-2" />
                      <p className="text-xs text-slate-500 font-arabic">لا توجد سلع بالعمولة حالية بالمنظومة.</p>
                    </div>
                  ) : (
                    products.filter(p => p.isAffiliate).map((prod) => {
                      const rate = prod.commissionPercentage || 10;
                      const earnings = prod.price * (rate / 100);
                      return (
                        <div key={prod.id} className="bg-[#070b12] border border-slate-900 p-4 rounded-xl flex flex-col justify-between gap-3">
                          <div className="flex gap-3">
                            <img src={prod.image} className="w-12 h-12 rounded-lg object-cover bg-slate-950 border border-slate-800" alt="" />
                            <div>
                              <h4 className="text-xs font-bold text-white font-arabic line-clamp-1">{prod.nameAr}</h4>
                              <div className="text-xs text-slate-400 mt-1">سعر البيع: <span className="font-extrabold text-white">{formatPrice(prod.price)}</span></div>
                            </div>
                          </div>

                          <div className="p-2 bg-pink-500/5 rounded-lg border border-pink-500/10 flex items-center justify-between text-xs font-arabic">
                            <span className="text-slate-400">العمولة المكتسبة ({rate}%):</span>
                            <span className="font-exrabold text-pink-400 font-bold">{formatPrice(earnings)}</span>
                          </div>

                          <div className="flex items-center gap-2 justify-end">
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(`${window.location.host}/?ref=${currentUser.id}&p=${prod.id}`);
                                alert(language === "ar" ? "تم نسخ رابط الترويج بالعمولة المخصص لك!" : "Affiliate promo link copied!");
                              }}
                              className="text-[10px] font-bold shrink-0 bg-pink-500 hover:bg-pink-400 text-slate-950 py-1 px-2.5 rounded transition font-arabic flex items-center gap-1"
                            >
                              <span>🔗</span>
                              <span>نسخ رابط تسييج المشترين</span>
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
