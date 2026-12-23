import React, { useState, useEffect } from "react";
import { Product, Order, CategoryType, StoreShop, User } from "../types/store";
import { useI18n } from "../utils/i18n";
import { 
  X, 
  Trash2, 
  Edit, 
  Plus, 
  ShoppingBag, 
  TrendingUp, 
  Package, 
  Users, 
  Save, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  FileText,
  Sparkles,
  Code2,
  Terminal,
  Brain,
  Lightbulb,
  Send,
  Loader2,
  Compass,
  Sliders,
  Database,
  RefreshCw,
  Play,
  Copy,
  Check,
  Star,
  Eye,
  Settings,
  Store
} from "lucide-react";
import { INITIAL_PRODUCTS } from "../data/mockData";
import { INITIAL_SHOPS } from "./ShopsSection";
import { db, dbAddProduct, dbDeleteProduct, dbAddReview, doc, setDoc, dbGetUsers, dbSaveUser, dbDeleteUser } from "../services/firebase";

interface AdminPanelProps {
  products: Product[];
  orders: Order[];
  onClose: () => void;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: "pending" | "processing" | "shipped" | "delivered") => void;
  activeTheme?: string;
  onThemeChange?: (theme: string) => void;
  currentUser?: any;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  products,
  orders,
  onClose,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  activeTheme = "gold",
  onThemeChange,
  currentUser
}) => {
  const { language, t, dir, formatPrice } = useI18n();

  const [activeSubTab, setActiveSubTab] = useState<"products" | "orders" | "ai-companion" | "system-control" | "control-stores" | "client-approvals" | "employee-management">("products");
  const [orderFilter, setOrderFilter] = useState<"all" | "pending" | "processing" | "shipped" | "delivered">("all");
  const [currentAnalyticsMetric, setCurrentAnalyticsMetric] = useState<"revenue" | "orders" | "catalog" | "trends">("revenue");

  // AI Companion States
  const [currentCompanionTab, setCurrentCompanionTab] = useState<"motivate" | "refine">("motivate");
  
  // Clipboard copy and Simulation states
  const [copiedStates, setCopiedStates] = useState<{[key: string]: boolean}>({});
  const [dbStatusMsg, setDbStatusMsg] = useState<{ text: string, type: "success" | "error" | "info" } | null>(null);
  
  // Database seed / purge states
  const [isSeeding, setIsSeeding] = useState(false);
  const [isPurging, setIsPurging] = useState(false);
  const [isSimulatingOrders, setIsSimulatingOrders] = useState(false);
  const [mockOrdersCount, setMockOrdersCount] = useState<number>(5);

  // Custom VIP Reviews Injector states
  const [selectedReviewProduct, setSelectedReviewProduct] = useState<string>("");
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewName, setReviewName] = useState<string>("");
  const [reviewComment, setReviewComment] = useState<string>("");
  const [isInjectingReview, setIsInjectingReview] = useState(false);

  // Dynamic promo announcement ticker states
  const [customAnnouncementAr, setCustomAnnouncementAr] = useState(() => 
    localStorage.getItem("alqaed_announcement_ar") || "شحن مجاني فخم لكافة المحافظات للطلبات الأكثر من 3000 ج.م والدفع عند الاستلام!"
  );
  const [customAnnouncementEn, setCustomAnnouncementEn] = useState(() => 
    localStorage.getItem("alqaed_announcement_en") || "Premium VIP free delivery worldwide on orders over 3000 EGP!"
  );

  // 1. Motivate States
  const [bugDescription, setBugDescription] = useState("");
  const [codeSnippet, setCodeSnippet] = useState("");
  const [currentMood, setCurrentMood] = useState("Tired but building");
  const [devLanguage, setDevLanguage] = useState("TypeScript");
  const [isLoadingMotivate, setIsLoadingMotivate] = useState(false);
  const [motivationResult, setMotivationResult] = useState<{
    encouragement: string;
    solution: string;
    motivationalRap: string;
    suggestedAction: string;
  } | null>(null);

  // 2. Refine States
  const [rawIdea, setRawIdea] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [techPreferences, setTechPreferences] = useState("");
  const [isLoadingIdea, setIsLoadingIdea] = useState(false);
  const [ideaResult, setIdeaResult] = useState<{
    refinedName: string;
    elevatorPitch: string;
    architectureOverview: string;
    recommendedStack: string[];
    roadmap: string;
    architectMessage: string;
  } | null>(null);

  const [aiError, setAiError] = useState<string | null>(null);

  // Shops State
  const [shops, setShops] = useState<StoreShop[]>(() => {
    const saved = localStorage.getItem("alqaed_partner_shops");
    try {
      return saved ? JSON.parse(saved) : INITIAL_SHOPS;
    } catch (e) {
      return INITIAL_SHOPS;
    }
  });

  // Shops Editing / Adding States
  const [isAddingShop, setIsAddingShop] = useState(false);
  const [editingShopId, setEditingShopId] = useState<string | null>(null);

  // Form parameters
  const [shopNameAr, setShopNameAr] = useState("");
  const [shopNameEn, setShopNameEn] = useState("");
  const [shopOwnerName, setShopOwnerName] = useState("");
  const [shopOwnerEmail, setShopOwnerEmail] = useState("");
  const [shopPhone, setShopPhone] = useState("");
  const [shopOwnerPhone, setShopOwnerPhone] = useState("");
  const [shopLogo, setShopLogo] = useState("");
  const [shopCover, setShopCover] = useState("");
  const [shopCategoryAr, setShopCategoryAr] = useState("");
  const [shopCategoryEn, setShopCategoryEn] = useState("");
  const [shopDescAr, setShopDescAr] = useState("");
  const [shopDescEn, setShopDescEn] = useState("");
  const [shopID10Digit, setShopID10Digit] = useState("");
  const [shopSecurityPass, setShopSecurityPass] = useState("");
  const [shopStatus, setShopStatus] = useState<"open" | "closed" | "pending">("open");

  // Employee Management States
  const [employeesList, setEmployeesList] = useState<User[]>([]);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(false);
  const [empFormName, setEmpFormName] = useState("");
  const [empFormEmail, setEmpFormEmail] = useState("");
  const [empFormPassword, setEmpFormPassword] = useState("");
  const [empFormWorkingHours, setEmpFormWorkingHours] = useState("09:00 - 17:00");
  const [empFormTasks, setEmpFormTasks] = useState<("manage_store" | "product_control" | "affiliate_products")[]>(["product_control"]);
  const [empFormStoreId, setEmpFormStoreId] = useState("");
  const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(null);

  const fetchEmployees = async () => {
    setIsLoadingEmployees(true);
    try {
      const allUsers = await dbGetUsers();
      setEmployeesList(allUsers.filter(u => u.role === "employee"));
    } catch (e) {
      console.error("Error fetching employees:", e);
    } finally {
      setIsLoadingEmployees(false);
    }
  };

  useEffect(() => {
    if (activeSubTab === "employee-management") {
      fetchEmployees();
    }
  }, [activeSubTab]);

  const handleSaveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empFormName || !empFormEmail || (!editingEmployeeId && !empFormPassword)) {
      alert(language === 'ar' ? "يرجى تعبئة الحقول المطلوبة!" : "Please fill out required fields!");
      return;
    }

    const employeeObj: User = {
      id: editingEmployeeId || "usr-" + Math.floor(Math.random() * 900000 + 100000),
      name: empFormName,
      email: empFormEmail.trim().toLowerCase(),
      role: "employee",
      password: empFormPassword ? empFormPassword : (employeesList.find(emp => emp.id === editingEmployeeId)?.password || "123456"),
      employeeData: {
        tasks: empFormTasks,
        workingHours: empFormWorkingHours,
        assignedStoreId: empFormStoreId || undefined
      }
    };

    try {
      await dbSaveUser(employeeObj);
      alert(language === 'ar' ? "تم حفظ بيانات الموظف بنجاح!" : "Employee saved successfully!");
      // Reset form
      setEmpFormName("");
      setEmpFormEmail("");
      setEmpFormPassword("");
      setEmpFormWorkingHours("09:00 - 17:00");
      setEmpFormTasks(["product_control"]);
      setEmpFormStoreId("");
      setEditingEmployeeId(null);
      fetchEmployees();
    } catch (err: any) {
      alert(language === 'ar' ? `فشل الحفظ: ${err.message}` : `Save failed: ${err.message}`);
    }
  };

  const handleDeleteEmployee = async (empId: string) => {
    if (!confirm(language === 'ar' ? "هل أنت متأكد من حذف حساب هذا الموظف نهائياً؟" : "Are you sure you want to delete this employee?")) return;
    try {
      await dbDeleteUser(empId);
      alert(language === 'ar' ? "تم إزالة الموظف بنجاح." : "Employee removed successfully.");
      fetchEmployees();
    } catch (err: any) {
      console.error(err);
    }
  };

  // Save changes callback helper
  const handleSaveShopChanges = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopNameAr || !shopNameEn || !shopOwnerName || !shopOwnerEmail) {
      alert(language === 'ar' ? "يرجى ملء الحقول الأساسية أولاً!" : "Please fill out major fields first!");
      return;
    }

    const generatedId10 = shopID10Digit || Math.floor(1000000000 + Math.random() * 9000000000).toString();
    const generatedPass = shopSecurityPass || "qaed-" + Math.floor(1000 + Math.random() * 9000);

    const targetId = editingShopId || "shop-" + Math.floor(Math.random() * 100000);

    const storeObj: StoreShop = {
      id: targetId,
      nameEn: shopNameEn,
      nameAr: shopNameAr,
      ownerName: shopOwnerName,
      ownerEmail: shopOwnerEmail,
      descriptionEn: shopDescEn || "Elite retail collections under premium deployment.",
      descriptionAr: shopDescAr || "تشكيلات حصرية فاخرة تعرض تبعا لسياسة جودة وموثوقية متجر القائد.",
      logo: shopLogo || "https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=200&auto=format&fit=crop&q=80",
      coverImage: shopCover || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=80",
      categoryEn: shopCategoryEn || "Luxury Retailer",
      categoryAr: shopCategoryAr || "علامة تجارية فاخرة",
      status: shopStatus,
      id10Digit: generatedId10,
      securityPass: generatedPass,
      contactPhone: shopPhone || "+20 10 0000 0000",
      ownerPhone: shopOwnerPhone
    };

    let updatedList: StoreShop[];
    if (editingShopId) {
      updatedList = shops.map(s => s.id === editingShopId ? storeObj : s);
    } else {
      updatedList = [storeObj, ...shops];
    }

    setShops(updatedList);
    localStorage.setItem("alqaed_partner_shops", JSON.stringify(updatedList));
    window.dispatchEvent(new Event("alqaed_shops_updated"));

    // Reset Form
    handleResetShopForm();

    setDbStatusMsg({
      text: language === 'ar' ? "تم حفظ بيانات المتجر بنجاح وتعميم التحديثات المذهبة!" : "Store details saved successfully and synchronized live!",
      type: "success"
    });
    setTimeout(() => setDbStatusMsg(null), 4000);
  };

  const handleResetShopForm = () => {
    setIsAddingShop(false);
    setEditingShopId(null);
    setShopNameAr("");
    setShopNameEn("");
    setShopOwnerName("");
    setShopOwnerEmail("");
    setShopPhone("");
    setShopOwnerPhone("");
    setShopLogo("");
    setShopCover("");
    setShopCategoryAr("");
    setShopCategoryEn("");
    setShopDescAr("");
    setShopDescEn("");
    setShopID10Digit("");
    setShopSecurityPass("");
    setShopStatus("open");
  };

  const handleEditShopClick = (shop: StoreShop) => {
    setEditingShopId(shop.id);
    setShopNameAr(shop.nameAr);
    setShopNameEn(shop.nameEn);
    setShopOwnerName(shop.ownerName);
    setShopOwnerEmail(shop.ownerEmail);
    setShopPhone(shop.contactPhone);
    setShopOwnerPhone(shop.ownerPhone || "");
    setShopLogo(shop.logo);
    setShopCover(shop.coverImage);
    setShopCategoryAr(shop.categoryAr);
    setShopCategoryEn(shop.categoryEn);
    setShopDescAr(shop.descriptionAr);
    setShopDescEn(shop.descriptionEn);
    setShopID10Digit(shop.id10Digit);
    setShopSecurityPass(shop.securityPass);
    setShopStatus(shop.status);
    setIsAddingShop(true);
  };

  const handleDeleteShopClick = (shopId: string) => {
    if (!window.confirm(language === 'ar' ? "هل أنت متأكد من رغبتك في حذف هذا المتجر بالكامل ومحو تراخيصه؟" : "Are you sure you want to completely delete this store and erase its credentials?")) return;
    const updatedList = shops.filter(s => s.id !== shopId);
    setShops(updatedList);
    localStorage.setItem("alqaed_partner_shops", JSON.stringify(updatedList));
    window.dispatchEvent(new Event("alqaed_shops_updated"));

    setDbStatusMsg({
      text: language === 'ar' ? "تم حذف المتجر وإلغاء تراخيص التشغيل بنجاح!" : "Store has been deleted and credentials revoked successfully!",
      type: "success"
    });
    setTimeout(() => setDbStatusMsg(null), 4000);
  };

  const handleToggleShopStatus = (shop: StoreShop) => {
    const nextStatusMap: { [key: string]: "open" | "closed" | "pending" } = {
      "open": "closed",
      "closed": "pending",
      "pending": "open"
    };
    const nextStatus = nextStatusMap[shop.status];
    const updatedList = shops.map(s => s.id === shop.id ? { ...s, status: nextStatus } : s);
    setShops(updatedList);
    localStorage.setItem("alqaed_partner_shops", JSON.stringify(updatedList));
    window.dispatchEvent(new Event("alqaed_shops_updated"));

    setDbStatusMsg({
      text: language === 'ar' ? `تم تغيير حالة متجر (${shop.nameAr}) إلى ${nextStatus === 'open' ? 'مفتوح' : nextStatus === 'pending' ? 'معلق' : 'مغلق'}` : `Modified ${shop.nameEn} status to ${nextStatus.toUpperCase()}`,
      type: "success"
    });
    setTimeout(() => setDbStatusMsg(null), 4000);
  };

  // ------------------------- HELPERS -------------------------
  
  // Custom clipboard coping
  const handleCopyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [id]: false }));
    }, 2000);
  };

  // Restores base catalog from data/mockData.ts
  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    setDbStatusMsg({ text: language === 'ar' ? "جاري تهيئة وتنظيف قاعدة البيانات..." : "Purging database products for fresh reset...", type: "info" });
    try {
      // Delete existing
      for (const prod of products) {
        await dbDeleteProduct(prod.id);
      }
      
      setDbStatusMsg({ text: language === 'ar' ? "جاري إعادة كتابة المنتجات الأكثر فخامة..." : "Writing default luxury masterpieces catalog...", type: "info" });
      for (const item of INITIAL_PRODUCTS) {
        await dbAddProduct(item);
      }
      
      setDbStatusMsg({ text: language === 'ar' ? "نجاح! تم استعادة المخازن والمنتجات لوضع الفخامة الافتراضي." : "Success! Master database initialized back to premium catalog.", type: "success" });
    } catch (err: any) {
      console.error(err);
      setDbStatusMsg({ text: `Failed: ${err.message}`, type: "error" });
    } finally {
      setIsSeeding(false);
      setTimeout(() => setDbStatusMsg(null), 5000);
    }
  };

  // Empty products catalog
  const handlePurgeDatabase = async () => {
    if (!window.confirm(language === 'ar' ? "هل أنت متأكد من رغبتك في حذف كافة المنتجات المعروضة؟" : "Are you sure you want to completely empty the catalog?")) return;
    setIsPurging(true);
    setDbStatusMsg({ text: language === 'ar' ? "جاري محو كتالوج المخزون..." : "Purging all items from database...", type: "info" });
    try {
      for (const prod of products) {
        await dbDeleteProduct(prod.id);
      }
      setDbStatusMsg({ text: language === 'ar' ? "تم تفريغ كافة مستودعات المخزون بنجاح!" : "Warehouse cleared! Catalogue completely emptied.", type: "success" });
    } catch (err: any) {
      console.error(err);
      setDbStatusMsg({ text: `Purge failed: ${err.message}`, type: "error" });
    } finally {
      setIsPurging(false);
      setTimeout(() => setDbStatusMsg(null), 5000);
    }
  };

  // Simulates multiple active orders in Firestore stream
  const handleGenerateSimulatedOrders = async () => {
    if (products.length === 0) {
      alert(language === 'ar' ? "يجب أن تحتوي قاعدة البيانات على منتجات أولاً لتوليد طلبات شراء عليها!" : "Your product database is empty! Seed products first before simulating orders!");
      return;
    }
    setIsSimulatingOrders(true);
    setDbStatusMsg({ text: language === 'ar' ? `جاري توليد وعقد صفقات شراء لـ ${mockOrdersCount} عملاء...` : `Generating ${mockOrdersCount} premium deals in streams...`, type: "info" });
    
    const namesAr = ["م. زياد خاطر", "الدكتور باهر سليمان", "المهندس كريم طارق", "الأستاذة عايدة الشرقاوي", "الحاج رجب الشامي", "منى عبدالرحيم", "م. هشام عادل جلال", "المحامي فريد الديب", "الدكتورة رانيا فاروق"];
    const namesEn = ["Zeyad Khater VIP", "Dr. Baher Soliman", "Eng. Karim Tarek", "Aida El Sharkawey", "Haj Ragab El Shamy", "Mona Abdel-Rahim", "Eng. Hisham Adel Galal", "Farid El Deeb", "Dr. Rania Farouk"];
    
    const addressesAr = ["القاهرة، التجمع الخامس، فيلا 12", "الإسكندرية، محرم بك، عمارة القائد", "الجيزة، المهندسين، شارع جامعة الدول", "المنصورة، المشاية السفلية، مجمع الرواد", "طنطا، شارع البحر خلف المحافظة", "بورسعيد، شارع طرح البحر، كومباوند الياسمين"];
    const addressesEn = ["Cairo, 5th Settlement, Villa 12", "Alexandria, Moharam Bek, Al_Qaed Building", "Giza, Mohandessin, Arab League St.", "Mansoura, El-Mashaia St.", "Tanta, El-Bahr St., Tower 3", "Port Said, Tarh El-Bahr St."];
    
    const payments = ["Stripe Secured Premium Credit Card", "Instapay Egypt Direct Validation", "Vodafone Cash Automated Secured Pin", "Cash on Delivery Authorized"];
    
    try {
      for (let i = 0; i < mockOrdersCount; i++) {
        const shuffledProds = [...products].sort(() => 0.5 - Math.random());
        const selectedCount = Math.floor(Math.random() * 2) + 1; // 1 or 2 items
        const selectedItems = shuffledProds.slice(0, selectedCount);
        
        const orderItems = selectedItems.map(p => {
          const qty = Math.floor(Math.random() * 2) + 1;
          return {
            productId: p.id,
            productName: language === 'ar' ? p.nameAr : p.nameEn,
            price: p.price,
            quantity: qty,
            image: p.image
          };
        });
        
        const subtotal = orderItems.reduce((sum, it) => sum + (it.price * it.quantity), 0);
        const grandTotal = subtotal > 100 ? subtotal : subtotal + 15;
        
        const randomName = language === 'ar' 
          ? namesAr[Math.floor(Math.random() * namesAr.length)]
          : namesEn[Math.floor(Math.random() * namesEn.length)];
          
        const randomAddress = language === 'ar'
          ? addressesAr[Math.floor(Math.random() * addressesAr.length)]
          : addressesEn[Math.floor(Math.random() * addressesEn.length)];
          
        const randomPayment = payments[Math.floor(Math.random() * payments.length)];
        const statuses: ("pending" | "processing" | "shipped" | "delivered")[] = ["pending", "processing", "shipped", "delivered"];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        
        const dateOffset = Math.floor(Math.random() * 7);
        const orderDate = new Date();
        orderDate.setDate(orderDate.getDate() - dateOffset);
        
        const newOrderObj = {
          id: "ord-" + Math.floor(Math.random() * 90000 + 10000),
          userId: "usr-mock-" + Math.floor(Math.random() * 1000),
          userName: randomName,
          userEmail: randomName.toLowerCase().replace(/[^a-z0-9]/g, "") + "@alqaed-sim.net",
          items: orderItems,
          total: grandTotal,
          status: randomStatus,
          date: orderDate.toISOString().split('T')[0],
          shippingAddress: randomAddress,
          paymentMethod: randomPayment
        };
        
        await setDoc(doc(db, "orders", newOrderObj.id), newOrderObj);
      }
      
      setDbStatusMsg({ 
        text: language === 'ar' ? `بنجاح! تم ضخ ${mockOrdersCount} طلب مبيعات حقيقي في الـ Live Streams!` : `Successfully captured ${mockOrdersCount} mock orders live!`, 
        type: "success" 
      });
    } catch (err: any) {
      console.error(err);
      setDbStatusMsg({ text: `Simulation error: ${err.message}`, type: "error" });
    } finally {
      setIsSimulatingOrders(false);
      setTimeout(() => setDbStatusMsg(null), 5000);
    }
  };

  // Inject VIP reviews
  const handleInjectReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReviewProduct || !reviewName || !reviewComment) {
      alert(language === 'ar' ? "يرجى اختيار مادة منتج وكتابة الاسم والتعليق أولاً" : "Select product, reviewer name and comment first");
      return;
    }
    setIsInjectingReview(true);
    try {
      const targetProd = products.find(p => p.id === selectedReviewProduct);
      if (targetProd) {
        const newRev = {
          id: "rev-mock-" + Date.now(),
          user: reviewName,
          rating: reviewRating,
          comment: reviewComment,
          date: new Date().toISOString().split('T')[0]
        };
        
        const allRevs = targetProd.reviews || [];
        await dbAddReview(selectedReviewProduct, newRev, allRevs);
        
        setDbStatusMsg({
          text: language === 'ar' ? "تم حقن التعليق المذهب وإعادة احتساب المتوسط بنجاح المتجر!" : "VIP review injected successfully and overall product rating recalculated!",
          type: "success"
        });
        setReviewName("");
        setReviewComment("");
      }
    } catch (err: any) {
      console.error(err);
      setDbStatusMsg({ text: `Failed injecting review: ${err.message}`, type: "error" });
    } finally {
      setIsInjectingReview(false);
      setTimeout(() => setDbStatusMsg(null), 5000);
    }
  };

  // Toggles isFeatured dynamic config on products Catalog
  const handleToggleProductFeatured = async (p: Product) => {
    try {
      const updated = { ...p, isFeatured: !p.isFeatured };
      await setDoc(doc(db, "products", p.id), updated);
      setDbStatusMsg({
        text: language === 'ar' ? `تم تعديل حالة إبراز (${language === 'ar' ? p.nameAr : p.nameEn})` : `Updated featured status of ${p.nameEn}`,
        type: "success"
      });
      setTimeout(() => setDbStatusMsg(null), 3000);
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleApplyAnnouncements = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("alqaed_announcement_ar", customAnnouncementAr);
    localStorage.setItem("alqaed_announcement_en", customAnnouncementEn);
    window.dispatchEvent(new Event("storage_announcement_update"));
    setDbStatusMsg({
      text: language === 'ar' ? "تم تحديث شريط الإعلانات بنجاح!" : "Storefront promo announcement ticker updated successfully!",
      type: "success"
    });
    setTimeout(() => setDbStatusMsg(null), 3000);
  };

  const handleCallMotivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoadingMotivate(true);
    setAiError(null);
    setMotivationResult(null);

    try {
      const response = await fetch("/api/gemini/motivate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bugDescription,
          codeSnippet,
          language: devLanguage,
          currentMood
        })
      });

      if (!response.ok) {
        throw new Error(language === 'ar' ? "فشل الاتصال بالمستشار الذكي" : "Failed to connect to AI Advisor");
      }

      const data = await response.json();
      setMotivationResult(data);
    } catch (err: any) {
      setAiError(err.message || "An error occurred");
    } finally {
      setIsLoadingMotivate(false);
    }
  };

  const handleCallRefine = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoadingIdea(true);
    setAiError(null);
    setIdeaResult(null);

    try {
      const response = await fetch("/api/gemini/refine-idea", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawIdea,
          targetAudience,
          techPreferences
        })
      });

      if (!response.ok) {
        throw new Error(language === 'ar' ? "فشل معالجة فكرة المشروع" : "Failed to refine idea");
      }

      const data = await response.json();
      setIdeaResult(data);
    } catch (err: any) {
      setAiError(err.message || "An error occurred");
    } finally {
      setIsLoadingIdea(false);
    }
  };

  // New product form state
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [descEn, setDescEn] = useState("");
  const [descAr, setDescAr] = useState("");
  const [price, setPrice] = useState(0);
  const [stock, setStock] = useState(1);
  const [category, setCategory] = useState<CategoryType>("Electronics");
  const [image, setImage] = useState("");

  const resetForm = () => {
    setNameEn("");
    setNameAr("");
    setDescEn("");
    setDescAr("");
    setPrice(0);
    setStock(1);
    setImage("");
    setIsAdding(false);
    setEditingId(null);
  };

  const handleCreateOrUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn || !nameAr || !price || !image) return;

    if (editingId) {
      // Find original and update
      const original = products.find(p => p.id === editingId);
      if (original) {
        onUpdateProduct({
          ...original,
          nameEn,
          nameAr,
          descriptionEn: descEn,
          descriptionAr: descAr,
          price,
          stock,
          category,
          image
        });
      }
    } else {
      // Add brand new
      const newProd: Product = {
        id: "prod-" + Date.now(),
        nameEn,
        nameAr,
        descriptionEn: descEn || nameEn,
        descriptionAr: descAr || nameAr,
        price,
        stock,
        category,
        image,
        rating: 5.0,
        reviewsCount: 0,
        reviews: [],
        specsEn: ["Premium selected Quality Grade"],
        specsAr: ["جودة متميزة معتمدة من القائد"],
        isFeatured: true
      };
      onAddProduct(newProd);
    }

    resetForm();
  };

  const handleEditClick = (p: Product) => {
    setEditingId(p.id);
    setNameEn(p.nameEn);
    setNameAr(p.nameAr);
    setDescEn(p.descriptionEn);
    setDescAr(p.descriptionAr);
    setPrice(p.price);
    setStock(p.stock);
    setCategory(p.category);
    setImage(p.image);
    setIsAdding(true);
  };

  // Metrics calculators
  const calculatedRevenue = orders.reduce((sum, ord) => sum + ord.total, 0);
  const calculatedSalesCount = orders.length;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-start sm:items-center justify-center p-0 sm:p-4 bg-slate-950/90 sm:bg-slate-955/70 backdrop-blur-xl" dir={dir}>
      
      <div className="relative w-full h-full sm:h-auto sm:max-w-5xl rounded-none sm:rounded-3xl border-0 sm:border border-slate-900 bg-[#070b12] text-slate-100 shadow-2xl backdrop-blur-xl flex flex-col overflow-y-auto sm:overflow-hidden">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-950 border border-slate-900 text-slate-400 hover:text-white transition z-30"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Ribbon */}
        <div className="p-6 border-b border-slate-900 bg-slate-950 flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="text-xl font-extrabold text-[#f59e0b] font-arabic">
              {t.dashboard}
            </h2>
            <p className="text-xs text-slate-500 font-arabic mt-0.5">
              {language === 'ar' ? "أهلا بك يا م. زياد في لوحة التحكم الإدارية لتطوير المتجر" : "Welcome Eng. Ziad to the administration master controller"}
            </p>
          </div>

          <div className="flex bg-[#070b12] border border-slate-900 p-1 rounded-xl overflow-x-auto scrollbar-none flex-nowrap md:flex-wrap gap-1 w-full max-w-full">
            <button
              onClick={() => { setActiveSubTab("products"); resetForm(); }}
              className={`px-4 py-2 rounded-lg text-xs font-bold font-arabic transition shrink-0 ${activeSubTab === 'products' ? 'bg-[#f59e0b] text-[#070b12]' : 'text-slate-400 hover:text-white'}`}
            >
              <Package className="w-3.5 h-3.5 inline mr-1" />
              <span>{t.manageProducts}</span>
            </button>
            <button
              onClick={() => { setActiveSubTab("orders"); resetForm(); }}
              className={`px-4 py-2 rounded-lg text-xs font-bold font-arabic transition shrink-0 ${activeSubTab === 'orders' ? 'bg-[#f59e0b] text-[#070b12]' : 'text-slate-400 hover:text-white'}`}
            >
              <ShoppingBag className="w-3.5 h-3.5 inline mr-1" />
              <span>{t.manageOrders} ({orders.length})</span>
            </button>
            <button
              onClick={() => { setActiveSubTab("ai-companion"); resetForm(); }}
              className={`px-4 py-2 rounded-lg text-xs font-bold font-arabic transition shrink-0 flex items-center gap-1.5 ${activeSubTab === 'ai-companion' ? 'bg-amber-500 text-slate-950 font-extrabold shadow-md' : 'text-amber-400 hover:bg-amber-500/10'}`}
            >
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>{language === 'ar' ? "مستشار زياد الذكي" : "Zeyad's AI Companion"}</span>
            </button>
            <button
              onClick={() => { setActiveSubTab("system-control"); resetForm(); }}
              className={`px-4 py-2 rounded-lg text-xs font-bold font-arabic transition shrink-0 flex items-center gap-1.5 ${activeSubTab === "system-control" ? "bg-amber-500 text-slate-950 font-extrabold shadow-md" : "text-slate-400 hover:text-white"}`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? "العمليات والتحكم الكامل" : "Operations Suite"}</span>
            </button>
            <button
              onClick={() => { setActiveSubTab("control-stores"); resetForm(); handleResetShopForm(); }}
              className={`px-4 py-2 rounded-lg text-xs font-bold font-arabic transition shrink-0 flex items-center gap-1.5 ${activeSubTab === "control-stores" ? "bg-amber-500 text-slate-950 font-extrabold shadow-md" : "text-slate-400 hover:text-white"}`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? "التحكم في المتاجر" : "Stores Control"}</span>
            </button>
            <button
              onClick={() => { setActiveSubTab("client-approvals"); resetForm(); }}
              className={`px-4 py-2 rounded-lg text-xs font-bold font-arabic transition shrink-0 flex items-center gap-1.5 ${activeSubTab === "client-approvals" ? "bg-emerald-500 text-slate-950 font-extrabold shadow-md" : "text-blue-400 hover:bg-blue-500/10"}`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? "موافقة بضائع العملاء" : "P2P Approvals"}</span>
              {products.filter(p => p.isClientProduct && p.clientProductApproved !== true).length > 0 && (
                <span className="bg-red-500 text-white font-mono font-bold px-1.5 py-0.5 rounded-full text-[9px] animate-bounce">
                  {products.filter(p => p.isClientProduct && p.clientProductApproved !== true).length}
                </span>
              )}
            </button>
            <button
              onClick={() => { setActiveSubTab("employee-management"); resetForm(); }}
              className={`px-4 py-2 rounded-lg text-xs font-bold font-arabic transition shrink-0 flex items-center gap-1.5 ${activeSubTab === "employee-management" ? "bg-amber-500 text-slate-950 font-extrabold shadow-md" : "text-slate-400 hover:text-white"}`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? "إدارة الموظفين والمهام" : "Employee & Tasks"}</span>
            </button>
          </div>
        </div>

        <div className="p-6 md:p-8 space-y-6 flex-1 overflow-y-auto">
          
          {/* Dashboard Quick Telemetry Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            
            <button
              type="button"
              onClick={() => setCurrentAnalyticsMetric("revenue")}
              className={`p-4 rounded-2xl bg-slate-950 border flex items-center gap-3 text-right max-w-full overflow-hidden transition cursor-pointer select-none active:scale-97 ${
                currentAnalyticsMetric === "revenue" ? "border-amber-500/80 ring-1 ring-amber-500/30" : "border-slate-900 hover:border-slate-800"
              }`}
            >
              <div className="p-3 rounded-xl bg-[#f59e0b]/10 text-[#f59e0b] border border-[#f59e0b]/20 shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-mono text-slate-500 block truncate">{t.revenue}</span>
                <span className="text-sm md:text-base font-extrabold text-white font-mono truncate block">{formatPrice(calculatedRevenue)}</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setCurrentAnalyticsMetric("orders")}
              className={`p-4 rounded-2xl bg-slate-950 border flex items-center gap-3 text-right max-w-full overflow-hidden transition cursor-pointer select-none active:scale-97 ${
                currentAnalyticsMetric === "orders" ? "border-amber-500/80 ring-1 ring-amber-500/30" : "border-slate-900 hover:border-slate-800"
              }`}
            >
              <div className="p-3 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20 shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-mono text-slate-500 block truncate">{t.ordersCount}</span>
                <span className="text-sm md:text-base font-extrabold text-white font-mono truncate block">{calculatedSalesCount}</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setCurrentAnalyticsMetric("catalog")}
              className={`p-4 rounded-2xl bg-slate-950 border flex items-center gap-3 text-right max-w-full overflow-hidden transition cursor-pointer select-none active:scale-97 ${
                currentAnalyticsMetric === "catalog" ? "border-amber-500/80 ring-1 ring-amber-500/30" : "border-slate-900 hover:border-slate-800"
              }`}
            >
              <div className="p-3 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20 shrink-0">
                <Package className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-mono text-slate-500 block truncate">{language === 'ar' ? 'تشكيلة المعروض' : 'Active Catalog'}</span>
                <span className="text-xs md:text-sm font-extrabold text-white font-mono truncate block">{products.length} {language === 'ar' ? 'صنف' : 'items'}</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setCurrentAnalyticsMetric("trends")}
              className={`p-4 rounded-2xl bg-slate-950 border flex items-center gap-3 text-right max-w-full overflow-hidden transition cursor-pointer select-none active:scale-97 ${
                currentAnalyticsMetric === "trends" ? "border-amber-500/80 ring-1 ring-amber-500/30" : "border-slate-900 hover:border-slate-800"
              }`}
            >
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-mono text-slate-500 block truncate">{language === 'ar' ? 'العملاء المستهدفين' : 'Sandbox Users'}</span>
                <span className="text-sm md:text-base font-extrabold text-white font-mono block truncate">248</span>
              </div>
            </button>

          </div>

          {/* Interactive Metric Trend Analysis Widget */}
          <div className="bg-[#070b12]/90 border border-slate-900 rounded-2xl p-5 space-y-4 font-arabic">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-black text-amber-500 uppercase tracking-widest flex items-center gap-2">
                  <span>📊</span>
                  <span>{language === 'ar' ? 'لوحة التحليل الإحصائي الذكي (تفاعلية)' : 'Smart Visual Analytics & Operations Panel'}</span>
                </h4>
                <p className="text-[10px] text-slate-550 font-arabic mt-0.5">
                  {language === 'ar' ? 'اضغط على بطاقات الأداء أعلاه لتغيير مؤشر التحليل التفاعلي.' : 'Click on any performance cards above to rotate analyzer indicators.'}
                </p>
              </div>
              <div className="flex items-center gap-2 bg-slate-950 px-3 py-1 rounded-xl border border-slate-900 text-[10px] text-[#f59e0b] font-mono font-bold self-start select-none">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-405 bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
                <span>System Status: Active</span>
              </div>
            </div>

            {/* Simulated mini SVG dynamic bars/chart representing sales frequency */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-8">
                <div className="h-28 flex items-end justify-between gap-2.5 pt-4 px-2 bg-slate-950/40 rounded-2xl border border-slate-900/60 relative">
                  {/* Background gridlines for graph authenticity */}
                  <div className="absolute inset-x-0 top-1/4 border-t border-slate-900/40 border-dashed pointer-events-none"></div>
                  <div className="absolute inset-x-0 top-2/4 border-t border-slate-900/40 border-dashed pointer-events-none"></div>
                  <div className="absolute inset-x-0 top-3/4 border-t border-slate-900/40 border-dashed pointer-events-none"></div>

                  {/* Simulated bars with custom heights based on current hook indicator selection */}
                  {[
                    { label: 'Cairo', revVal: 85, ordVal: 60, catVal: 40, col: 'bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.25)]' },
                    { label: 'Alex', revVal: 65, ordVal: 45, catVal: 35, col: 'bg-amber-400 hover:bg-amber-300' },
                    { label: 'Giza', revVal: 50, ordVal: 80, catVal: 70, col: 'bg-orange-500' },
                    { label: 'Mansoura', revVal: 35, ordVal: 30, catVal: 25, col: 'bg-amber-500/70' },
                    { label: 'Tanta', revVal: 45, ordVal: 55, catVal: 50, col: 'bg-yellow-500' },
                    { label: 'Suez', revVal: 28, ordVal: 25, catVal: 15, col: 'bg-orange-400/80' },
                    { label: 'Portsaid', revVal: 40, ordVal: 35, catVal: 30, col: 'bg-amber-300' }
                  ].map((city, idx) => {
                    let calcHeight = city.revVal;
                    if (currentAnalyticsMetric === 'orders') calcHeight = city.ordVal;
                    else if (currentAnalyticsMetric === 'catalog') calcHeight = city.catVal;
                    else if (currentAnalyticsMetric === 'trends') calcHeight = (city.revVal + city.ordVal) / 2;

                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 z-10 group cursor-pointer">
                        <span className="text-[9px] font-mono text-slate-500 opacity-0 group-hover:opacity-100 transition duration-200">
                          {currentAnalyticsMetric === 'revenue' ? formatPrice((calculatedRevenue * calcHeight) / 300) : `${Math.round(calcHeight)}%`}
                        </span>
                        <div 
                          className={`w-full rounded-t-md transition-all duration-500 ease-out origin-bottom ${city.col}`}
                          style={{ height: `${calcHeight}px` }}
                        />
                        <span className="text-[9px] font-arabic font-semibold text-slate-400 tracking-tight group-hover:text-amber-400 shrink-0 truncate max-w-[40px] md:max-w-none">
                          {language === 'ar' ? (
                            city.label === 'Cairo' ? 'القاهرة' :
                            city.label === 'Alex' ? 'الإسكندرية' :
                            city.label === 'Giza' ? 'الجيزة' :
                            city.label === 'Mansoura' ? 'المنصورة' :
                            city.label === 'Tanta' ? 'طنطا' :
                            city.label === 'Suez' ? 'السويس' : 'بورصعيد'
                          ) : city.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Data breakdowns panel next to chart */}
              <div className="md:col-span-4 bg-slate-950 border border-slate-900 rounded-2xl p-4 space-y-3.5 self-stretch flex flex-col justify-center text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-450">{language === 'ar' ? 'أعلى المحافظات طلباً:' : 'Top Demographics:'}</span>
                  <span className="font-bold text-white font-mono">{language === 'ar' ? 'القاهرة الكبرى' : 'Cairo Hub'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-450">{language === 'ar' ? 'معدل التحويل المتوسط:' : 'Avg. Conversion Rate:'}</span>
                  <span className="font-bold text-emerald-400 font-mono">4.82% ✓</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-450">{language === 'ar' ? 'هامش الربح المسجل:' : 'Net Profit Margin:'}</span>
                  <span className="font-bold text-amber-500 font-mono">31.4% (VIP)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sub-Tabs Grid Content */}
          {activeSubTab === "products" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Product Inventory Catalog Details (7 cols) */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-arabic">
                    {language === 'ar' ? 'المخزون الحالي بمستودع القائد' : 'In-Stock Luxury Inventory Grid'}
                  </h3>
                  {!isAdding && (
                    <button
                      onClick={() => { setIsAdding(true); setEditingId(null); }}
                      className="px-3 py-1.5 rounded-lg bg-[#f59e0b] text-[#070b12] text-xs font-bold font-arabic flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'إضافة تحفة جديدة' : 'Add New Item'}</span>
                    </button>
                  )}
                </div>

                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {products.map((p) => (
                    <div 
                      key={p.id}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-900 hover:border-slate-800 transition flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <img 
                          src={p.image} 
                          alt={p.nameEn} 
                          className="w-12 h-12 rounded-lg object-cover bg-slate-900 border border-slate-850 shrink-0"
                        />
                        <div>
                          <h4 className="text-xs font-bold text-white font-arabic truncate max-w-[200px]">
                            {language === 'ar' ? p.nameAr : p.nameEn}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-mono text-[#f59e0b] font-bold">{formatPrice(p.price)}</span>
                            <span className="text-[9px] text-slate-500 font-mono">| {t.stock}: {p.stock}</span>
                            <span className="text-[9px] text-slate-500 font-mono">| Category: {p.category}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditClick(p)}
                          className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-350 hover:text-white transition"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteProduct(p.id)}
                          className="p-2 rounded-lg bg-slate-905 hover:bg-red-950/20 text-slate-500 hover:text-red-400 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              </div>

              {/* Add / Edit Form panel (5 cols) */}
              <div className="lg:col-span-5">
                {isAdding ? (
                  <form onSubmit={handleCreateOrUpdate} className="p-4 rounded-2xl bg-slate-950 border border-slate-900 space-y-3.5">
                    <span className="block text-xs font-bold text-[#f59e0b] uppercase font-arabic pb-1.5 border-b border-slate-900">
                      {editingId ? (language === 'ar' ? 'تعديل الصنف' : 'Configure Product specs') : (language === 'ar' ? 'إنشاء مدخل صنف جديد' : 'Assemble Gilded Item')}
                    </span>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-1">الاسم بالعربية</label>
                        <input
                          type="text"
                          required
                          value={nameAr}
                          onChange={(e) => setNameAr(e.target.value)}
                          className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-arabic text-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 font-mono mb-1">English Name</label>
                        <input
                          type="text"
                          required
                          value={nameEn}
                          onChange={(e) => setNameEn(e.target.value)}
                          className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-1">الوصف المختصر بالعربية</label>
                        <input
                          type="text"
                          value={descAr}
                          onChange={(e) => setDescAr(e.target.value)}
                          className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-arabic text-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 font-mono mb-1">English Description</label>
                        <input
                          type="text"
                          value={descEn}
                          onChange={(e) => setDescEn(e.target.value)}
                          className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-1">{t.price} (EGP / ج.م)</label>
                        <input
                          type="number"
                          required
                          value={price}
                          onChange={(e) => setPrice(Number(e.target.value))}
                          className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-1">مخزون حقيقي</label>
                        <input
                          type="number"
                          required
                          value={stock}
                          onChange={(e) => setStock(Number(e.target.value))}
                          className="w-full bg-slate-900 p-2 border border-slate-855 rounded-lg text-xs font-mono text-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-1">التصنيف الفخيم</label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value as CategoryType)}
                          className="w-full bg-slate-905 p-2 border border-slate-850 rounded-lg text-xs text-white focus:outline-none"
                        >
                          <option value="Electronics">Electronics</option>
                          <option value="Fashion">Fashion</option>
                          <option value="Accessories">Accessories</option>
                          <option value="General">General</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-400 font-mono mb-1">Image URL / عنوان الصورة من Unsplash</label>
                      <input
                        type="url"
                        required
                        value={image}
                        onChange={(e) => setImage(e.target.value)}
                        className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none"
                        placeholder="https://images.unsplash.com/..."
                      />
                    </div>

                    <div className="flex gap-2.5 pt-2">
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-lg bg-[#f59e0b] hover:bg-amber-400 text-slate-950 text-xs font-bold transition flex items-center justify-center gap-1 font-arabic"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{t.saveBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={resetForm}
                        className="py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 text-xs transition"
                      >
                        {t.cancelBtn}
                      </button>
                    </div>

                  </form>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 border border-dashed border-slate-850 rounded-2xl">
                    <Package className="w-10 h-10 text-slate-700 stroke-[1.2] mb-2 animate-bounce" />
                    <p className="text-xs text-slate-500 font-arabic">
                      {language === 'ar' ? 'قم بتعديل المنتجات الحالية أو إضافة مصفوفات مبيعات حصرية' : 'Create or edit luxury parameters of Al_Qaed warehouse'}
                    </p>
                  </div>
                )}
              </div>

            </div>
          )}

          {activeSubTab === "orders" && (
            <div className="space-y-4 font-arabic">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-arabic">
                  {language === 'ar' ? 'الطلبات الجارية للزبائن وتوجيه الشحن (متوافق مع الموبايل)' : 'Client Orders & Delivery Dispatch Suite (Mobile Ready)'}
                </h3>
                <span className="text-[10px] text-amber-500 font-arabic font-extrabold bg-amber-500/10 border border-amber-500/15 px-2.5 py-0.5 rounded-lg shrink-0 select-none">
                  {language === 'ar' ? '💡 اضغط للتواصل السريع واتساب' : '💡 Tap green button for instant WhatsApp chat'}
                </span>
              </div>

              {/* Touch-Friendly Order Status Filter Capsules */}
              <div className="flex bg-slate-950 border border-slate-900 p-1 rounded-xl overflow-x-auto scrollbar-none flex-nowrap gap-1.5 scroll-smooth">
                {[
                  { key: 'all', labelAr: 'الكل', labelEn: 'All', count: orders.length },
                  { key: 'pending', labelAr: 'قيد الانتظار', labelEn: 'Pending', count: orders.filter(o => o.status === 'pending').length },
                  { key: 'processing', labelAr: 'قيد التجهيز', labelEn: 'Processing', count: orders.filter(o => o.status === 'processing').length },
                  { key: 'shipped', labelAr: 'تم الشحن', labelEn: 'Shipped', count: orders.filter(o => o.status === 'shipped').length },
                  { key: 'delivered', labelAr: 'تم التوصيل', labelEn: 'Delivered', count: orders.filter(o => o.status === 'delivered').length }
                ].map((capsule) => (
                  <button
                    key={capsule.key}
                    type="button"
                    onClick={() => setOrderFilter(capsule.key as any)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-bold font-arabic transition-all duration-300 shrink-0 select-none cursor-pointer ${
                      orderFilter === capsule.key 
                        ? 'bg-amber-500 border-amber-600 text-[#070b12] shadow-md shadow-amber-500/10 font-black' 
                        : 'bg-[#070b12]/60 hover:bg-[#070b12] hover:text-white border-slate-900 text-slate-400 hover:border-slate-800'
                    }`}
                  >
                    <span>{language === 'ar' ? capsule.labelAr : capsule.labelEn}</span>
                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-black ${
                      orderFilter === capsule.key ? 'bg-[#070b12] text-amber-400' : 'bg-slate-900 text-slate-300'
                    }`}>
                      {capsule.count}
                    </span>
                  </button>
                ))}
              </div>

              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {orders.filter(o => orderFilter === 'all' || o.status === orderFilter).length === 0 ? (
                  <p className="text-xs text-slate-500 font-arabic italic text-center py-10">
                    {language === 'ar' ? "لم يتم العثور على أي طلبات في هذا القسم حالياً." : "No matching deals captured yet in this filter."}
                  </p>
                ) : (
                  orders
                    .filter(o => orderFilter === 'all' || o.status === orderFilter)
                    .map((ord) => {
                      const rawAddress = ord.shippingAddress || "";
                      const phoneMatch = rawAddress.match(/(01[0125]\d{8})/) || rawAddress.match(/(0\d{9,11})/);
                      const cleanedPhone = phoneMatch ? phoneMatch[1] : "";
                      const isCopied = copiedStates[`ord-${ord.id}`];

                      const handleCopyAddress = () => {
                        navigator.clipboard.writeText(rawAddress);
                        setCopiedStates(prev => ({ ...prev, [`ord-${ord.id}`]: true }));
                        setTimeout(() => {
                          setCopiedStates(prev => ({ ...prev, [`ord-${ord.id}`]: false }));
                        }, 2000);
                      };

                      return (
                        <div 
                          key={ord.id}
                          className="p-4 rounded-xl bg-slate-950 border border-slate-900 hover:border-slate-800 transition text-xs space-y-3"
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-900 pb-2">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-[#f59e0b]" />
                              <span className="font-mono text-white font-bold">#{ord.id}</span>
                              <span className="text-[10px] text-slate-500 font-mono">({ord.date})</span>
                            </div>

                            <div className="flex items-center gap-3 justify-between sm:justify-end w-full sm:w-auto">
                              <span className="font-mono font-bold text-[#f59e0b]">{formatPrice(ord.total)}</span>
                              <div className="flex items-center gap-1.5">
                                {ord.status === "pending" && <Clock className="w-3.5 h-3.5 text-amber-500 animate-pulse" />}
                                {ord.status === "delivered" && <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />}
                                {ord.status !== "pending" && ord.status !== "delivered" && <AlertCircle className="w-3.5 h-3.5 text-blue-400" />}
                                
                                <select
                                  value={ord.status}
                                  onChange={(e) => onUpdateOrderStatus(ord.id, e.target.value as any)}
                                  className={`bg-slate-900 text-[11px] font-bold border border-slate-800 rounded px-1.5 py-0.5 focus:outline-none cursor-pointer ${
                                    ord.status === 'delivered' ? 'text-emerald-400' :
                                    ord.status === 'shipped' ? 'text-purple-400' :
                                    ord.status === 'processing' ? 'text-blue-400' : 'text-amber-400'
                                  }`}
                                >
                                  <option value="pending" className="text-amber-500">Pending</option>
                                  <option value="processing" className="text-blue-400">Processing</option>
                                  <option value="shipped" className="text-purple-400">Shipped</option>
                                  <option value="delivered" className="text-emerald-400">Delivered</option>
                                </select>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] text-slate-400">
                            <div className="space-y-1.5">
                              <p className="font-arabic"><strong className="text-slate-300">{language === 'ar' ? 'اسم العميل' : 'Client'}:</strong> {ord.userName} ({ord.userEmail})</p>
                              
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-arabic">
                                  <strong className="text-slate-300">{language === 'ar' ? 'تفاصيل التوصيل' : 'Address'}:</strong> {ord.shippingAddress}
                                </p>
                                <button
                                  type="button"
                                  onClick={handleCopyAddress}
                                  className={`p-1 rounded-md border text-[10px] font-bold font-arabic transition flex items-center gap-1 cursor-pointer ${
                                    isCopied 
                                      ? 'bg-emerald-950 text-emerald-400 border-emerald-500/30' 
                                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                                  }`}
                                  title={language === 'ar' ? 'نسخ العنوان بالكامل' : 'Copy Full Address'}
                                >
                                  {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                  <span>{isCopied ? (language === 'ar' ? "تم!" : "Copied!") : (language === 'ar' ? "نسخ" : "Copy")}</span>
                                </button>
                              </div>

                              <p className="font-mono"><strong className="text-slate-300">Method:</strong> {ord.paymentMethod}</p>

                              {cleanedPhone && (
                                <div className="pt-1 select-none">
                                  <a
                                    href={`https://wa.me/2${cleanedPhone}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-950/40 hover:bg-emerald-900/55 font-bold font-arabic text-emerald-400 border border-emerald-500/20 text-[10px] transition shadow-sm hover:scale-103 duration-200"
                                  >
                                    <span className="text-emerald-400 animate-pulse">🟢</span>
                                    <span>{language === 'ar' ? `واتساب للعميل (${cleanedPhone})` : `WhatsApp (${cleanedPhone})`}</span>
                                  </a>
                                </div>
                              )}
                            </div>

                            <div>
                              <strong className="text-slate-300 block mb-1 font-arabic">{language === 'ar' ? 'السلع المطلوبة بالتفاصيل' : 'Composition'}:</strong>
                              <div className="space-y-1">
                                {ord.items.map((it, idx) => (
                                  <div key={idx} className="flex justify-between font-mono">
                                    <span>- {it.productName} (x{it.quantity})</span>
                                    <span>{formatPrice(it.price * it.quantity)}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                        </div>
                      );
                    })
                )}
              </div>
            </div>
          )}

          {activeSubTab === "ai-companion" && (
            <div className="space-y-6">
              
              {/* Navigation within Companion */}
              <div className="flex bg-[#0b0f17] border border-slate-900 p-1.5 rounded-xl max-w-md">
                <button
                  type="button"
                  onClick={() => { setCurrentCompanionTab("motivate"); setAiError(null); }}
                  className={`flex-1 py-2 text-xs font-bold font-arabic rounded-lg transition-all flex items-center justify-center gap-1.5 ${currentCompanionTab === "motivate" ? "bg-[#f59e0b] text-[#070b12]" : "text-slate-400 hover:text-white"}`}
                >
                  <Brain className="w-4 h-4" />
                  <span>{language === 'ar' ? 'البجّات والإلهام' : 'Bugs & Motivation'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setCurrentCompanionTab("refine"); setAiError(null); }}
                  className={`flex-1 py-2 text-xs font-bold font-arabic rounded-lg transition-all flex items-center justify-center gap-1.5 ${currentCompanionTab === "refine" ? "bg-[#f59e0b] text-[#070b12]" : "text-slate-400 hover:text-white"}`}
                >
                  <Compass className="w-4 h-4" />
                  <span>{language === 'ar' ? 'مستشار المشاريع' : 'Project Refiner'}</span>
                </button>
              </div>

              {aiError && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-arabic flex items-center gap-2">
                  <AlertCircle className="w-4.5 h-4.5" />
                  <span>{aiError}</span>
                </div>
              )}

              {currentCompanionTab === "motivate" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Side: Inputs Form (5 columns) */}
                  <form onSubmit={handleCallMotivate} className="lg:col-span-5 p-5 rounded-2xl bg-slate-950 border border-slate-900 space-y-4">
                    <span className="text-xs font-bold text-[#f59e0b] uppercase font-arabic block pb-2 border-b border-slate-900 flex items-center gap-1.5">
                      <Terminal className="w-4 h-4" />
                      {language === 'ar' ? 'مساحة مدخلات المطور زياد' : "Zeyad's Dev Inputs"}
                    </span>

                    <div>
                      <label className="block text-[10px] text-slate-400 font-arabic mb-1.5">{language === 'ar' ? 'وصف البجّ أو المشكلة' : 'Bug Description'}</label>
                      <textarea
                        rows={3}
                        value={bugDescription}
                        onChange={(e) => setBugDescription(e.target.value)}
                        placeholder={language === 'ar' ? 'صف المشكلة التي تواجهك أثناء البناء بصمت...' : 'Describe what is acting up in the system...'}
                        className="w-full bg-slate-900 p-2.5 border border-slate-850 rounded-lg text-xs font-arabic text-white focus:outline-none focus:border-[#f59e0b]/50 placeholder-slate-600 resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-400 font-arabic mb-1.5">{language === 'ar' ? 'كود المشكلة (اختياري)' : 'Code Snippet (Optional)'}</label>
                      <textarea
                        rows={4}
                        value={codeSnippet}
                        onChange={(e) => setCodeSnippet(e.target.value)}
                        placeholder="// Paste your code here..."
                        className="w-full bg-slate-900 p-2.5 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-[#f59e0b]/40 placeholder-slate-705 resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-1">{language === 'ar' ? 'مزاجك الحالي' : 'Current Mood'}</label>
                        <select
                          value={currentMood}
                          onChange={(e) => setCurrentMood(e.target.value)}
                          className="w-full bg-slate-900 p-2 border border-slate-800 rounded-lg text-xs font-arabic text-white focus:outline-none"
                        >
                          <option value="Tired but building">{language === 'ar' ? 'متعب وبناء بصمت' : 'Late night sandbox'}</option>
                          <option value="Stuck with a bug">{language === 'ar' ? 'عالق مع بجّ عميق' : 'Bug struggle'}</option>
                          <option value="Inspired & Ready">{language === 'ar' ? 'ملهم ومستعد للتألق' : 'Shining & Inspired'}</option>
                          <option value="Unstoppable">{language === 'ar' ? 'منطلق بلا قيود' : 'Unstoppable flow'}</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-1">{language === 'ar' ? 'لغة البرمجة' : 'Language'}</label>
                        <select
                          value={devLanguage}
                          onChange={(e) => setDevLanguage(e.target.value)}
                          className="w-full bg-slate-900 p-2 border border-slate-800 rounded-lg text-xs font-mono text-white focus:outline-none"
                        >
                          <option value="TypeScript">TypeScript</option>
                          <option value="JavaScript">JavaScript</option>
                          <option value="CSS/Tailwind">CSS / Tailwind</option>
                          <option value="HTML">HTML</option>
                          <option value="Node.js">Node.js</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoadingMotivate}
                      className="w-full py-2.5 mt-2 rounded-lg bg-amber-500 hover:bg-amber-400 hover:shadow-lg disabled:opacity-50 text-slate-950 text-xs font-extrabold transition flex items-center justify-center gap-2 font-arabic"
                    >
                      {isLoadingMotivate ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{language === 'ar' ? 'جاري الاستشارة وتلحين الكلمات...' : 'Consulting the Oracle...'}</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>{language === 'ar' ? 'ألهمني وحُل البجّ' : 'Motivate & Solve Project Bug'}</span>
                        </>
                      )}
                    </button>
                  </form>

                  {/* Right Side: Output Results (7 columns) */}
                  <div className="lg:col-span-7 space-y-4">
                    {motivationResult ? (
                      <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                        
                        {/* 1. Warm Senior Encouragement */}
                        <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 space-y-2 relative overflow-hidden">
                          <div className="absolute top-2.5 right-2.5 text-amber-500/20">
                            <Brain className="w-10 h-10" />
                          </div>
                          <h4 className="text-xs font-bold text-[#f59e0b] uppercase tracking-wider font-arabic">
                            {language === 'ar' ? 'كلام من مهندس أول للقدوات الذين يبنون في الخفاء' : 'Elite Architectural Guidance'}
                          </h4>
                          <p className="text-xs text-slate-200 font-arabic leading-relaxed whitespace-pre-line">
                            {motivationResult.encouragement}
                          </p>
                        </div>

                        {/* 2. Personalized Coding Rap Verse */}
                        <div className="p-4 rounded-2xl bg-[#090b11] border border-slate-900 relative">
                          <div className="absolute top-2 right-2 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopyToClipboard(motivationResult.motivationalRap, 'rap')}
                              className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 cursor-pointer transition ${copiedStates['rap'] ? 'bg-indigo-950 text-indigo-300 border-indigo-500/50' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'}`}
                              title={language === 'ar' ? "نسخ الكلمات اللحنية" : "Copy Rap Verse"}
                            >
                              {copiedStates['rap'] ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                              <span className="text-[10px]">{copiedStates['rap'] ? (language === 'ar' ? "تم النسخ!" : "Copied!") : (language === 'ar' ? "نسخ الكلمات" : "Copy Verse")}</span>
                            </button>
                            <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
                          </div>
                          <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-widest font-mono mb-2">
                            🎤 𝐙𝐞𝐲𝐚𝐝'𝐬 𝐋𝐚𝐭𝐞 𝐍𝐢𝐠𝐡𝐭 𝐃𝐞𝐯 𝐑𝐚𝐩 𝐕𝐞𝐫𝐬𝐞
                          </h4>
                          <div className="text-center p-3 bg-indigo-950/20 border border-indigo-950/40 rounded-xl">
                            <p className="text-sm font-arabic font-extrabold italic text-amber-200 leading-loose whitespace-pre-line">
                              {motivationResult.motivationalRap}
                            </p>
                          </div>
                        </div>

                        {/* 3. Precise Code / Action Solution */}
                        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-900 space-y-3">
                          <div className="flex justify-between items-center pb-2 border-b border-slate-900">
                            <h4 className="text-xs font-bold text-emerald-400 font-arabic flex items-center gap-1.5">
                              <Code2 className="w-4 h-4" />
                              {language === 'ar' ? 'الحل التقني المقترح' : 'Prescribed Sandbox Solution'}
                            </h4>
                            
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleCopyToClipboard(motivationResult.solution, 'solution')}
                                className={`px-2 py-1 rounded border text-[10px] font-bold flex items-center gap-1 cursor-pointer transition ${copiedStates['solution'] ? 'bg-emerald-950/50 text-emerald-400 border-emerald-500/50' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'}`}
                              >
                                {copiedStates['solution'] ? <Check className="w-3.0 h-3.0" /> : <Copy className="w-3.0 h-3.0" />}
                                <span>{copiedStates['solution'] ? (language === 'ar' ? "تم النسخ!" : "Copied!") : (language === 'ar' ? "نسخ الكود" : "Copy Code")}</span>
                              </button>
                              <span className="text-[10px] font-mono text-slate-500">{devLanguage}</span>
                            </div>
                          </div>
                          
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-850 max-h-48 overflow-y-auto">
                            <pre className="text-[11px] font-mono text-slate-100 whitespace-pre-wrap leading-relaxed select-all">
                              {motivationResult.solution}
                            </pre>
                          </div>

                          <div className="pt-2 text-[11px] font-arabic text-slate-400 leading-relaxed">
                            <strong className="text-slate-200">{language === 'ar' ? 'الإجراء التالي المقترح:' : 'Suggested Next Step:'} </strong>
                            {motivationResult.suggestedAction}
                          </div>
                        </div>

                      </div>
                    ) : (
                      <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center p-6 border border-dashed border-slate-900 rounded-2xl bg-slate-950/20">
                        <Terminal className="w-12 h-12 text-slate-800 stroke-[1.2] mb-3 animate-pulse" />
                        <h4 className="text-xs font-bold text-slate-400 font-arabic mb-1">
                          {language === 'ar' ? 'بوابة مشاورات المطور زياد بنقرة واحدة' : "Waiting for Zeyad's input query"}
                        </h4>
                        <p className="text-[11px] text-slate-600 font-arabic max-w-xs leading-relaxed">
                          {language === 'ar' ? 'املأ حقل وصف البجّ وتلقى دعماً نفسياً وكوداً نظيفاً مبنياً بلغة الفخامة.' : 'Fill out the left form workspace parameters and engage elite feedback.'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {currentCompanionTab === "refine" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Side: Idea Form (5 columns) */}
                  <form onSubmit={handleCallRefine} className="lg:col-span-5 p-5 rounded-2xl bg-slate-950 border border-slate-900 space-y-4">
                    <span className="text-xs font-bold text-[#f59e0b] uppercase font-arabic block pb-2 border-b border-slate-900 flex items-center gap-1.5">
                      <Compass className="w-4 h-4" />
                      {language === 'ar' ? 'تعدين وتوجيه أفكار المشاريع' : "Project Idea Incubator"}
                    </span>

                    <div>
                      <label className="block text-[10px] text-slate-400 font-arabic mb-1.5">{language === 'ar' ? 'الشرارة الأولى أو فكرتك الخام للمشروع' : 'Raw Project Spark / Idea'}</label>
                      <textarea
                        rows={4}
                        value={rawIdea}
                        onChange={(e) => setRawIdea(e.target.value)}
                        placeholder={language === 'ar' ? 'عبر عن الفكرة التي تود لو تبنيها بمشاركة مستخدم في منصة ذكية...' : 'Describe the raw vision you want to model or bootstrap...'}
                        className="w-full bg-slate-900 p-2.5 border border-slate-850 rounded-lg text-xs font-arabic text-white focus:outline-none focus:border-[#f59e0b]/50 placeholder-slate-600 resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-400 font-arabic mb-1">{language === 'ar' ? 'فئة المستخدمين أو الجمهور المستهدف' : 'Target Audience'}</label>
                      <input
                        type="text"
                        value={targetAudience}
                        onChange={(e) => setTargetAudience(e.target.value)}
                        placeholder={language === 'ar' ? 'مثال: المطورين الشباب، العملاء الفخمون...' : 'e.g. Young creators, upscale store builders...'}
                        className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-arabic text-white focus:outline-none focus:border-[#f59e0b]/50"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-400 font-arabic mb-1">{language === 'ar' ? 'تفضيلات تكنولوجية معينة (اختياري)' : 'Tech Stack Preferences'}</label>
                      <input
                        type="text"
                        value={techPreferences}
                        onChange={(e) => setTechPreferences(e.target.value)}
                        placeholder="React, Tailwind, Node.js..."
                        className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-[#f59e0b]/50"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isLoadingIdea}
                      className="w-full py-2.5 mt-2 rounded-lg bg-[#f59e0b] hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-extrabold transition flex items-center justify-center gap-2 font-arabic"
                    >
                      {isLoadingIdea ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{language === 'ar' ? 'جاري بناء المخطط الشامل والاسم الرنان...' : 'Incubating roadmap...'}</span>
                        </>
                      ) : (
                        <>
                          <Lightbulb className="w-3.5 h-3.5" />
                          <span>{language === 'ar' ? 'بلور فكرتي واصنع خارطتي' : 'Refine & Create Blueprint'}</span>
                        </>
                      )}
                    </button>
                  </form>

                  {/* Right Side: Refinement Output Results (7 columns) */}
                  <div className="lg:col-span-7 space-y-4">
                    {ideaResult ? (
                      <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                        
                        {/* Catchy Name & Elevator Pitch */}
                        <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 via-[#070b12] to-transparent border border-amber-500/15 relative overflow-hidden">
                          <div className="absolute top-2 right-2 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const md = `
# ${ideaResult.refinedName}
Generated by Eng. Ziad's Elite AI Companion

## 🌌 Elevator Pitch / الفكرة اللامعة
${ideaResult.elevatorPitch}

## 🧠 Architecture Overview / الهندسة البرمجية المقترحة
${ideaResult.architectureOverview}

## 🛠️ Perfect Development Stack / الأدوات المقترحة للبناء السريع
${ideaResult.recommendedStack.join(", ")}

## 🚀 Roadmap Phases / خارطة طريق التنفيذ
${ideaResult.roadmap}

## 💬 Advisor Message / رسالة مخصصة
"${ideaResult.architectMessage}"
                                `.trim();
                                handleCopyToClipboard(md, 'blueprint');
                              }}
                              className={`px-2 py-1.5 rounded-lg border text-[10px] font-bold font-arabic flex items-center gap-1.5 cursor-pointer transition ${copiedStates['blueprint'] ? 'bg-emerald-950/60 border-emerald-500/55 text-emerald-400' : 'bg-slate-950 border-slate-800 text-amber-400 hover:text-white'}`}
                            >
                              {copiedStates['blueprint'] ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copiedStates['blueprint'] ? (language === 'ar' ? "تم نسخ المخطط!" : "Copied Blueprint!") : (language === 'ar' ? "نسخ المخطط الشامل" : "Copy Blueprint")}</span>
                            </button>
                            <Sparkles className="w-5 h-5 animate-spin text-amber-500/40" style={{ animationDuration: '8s' }} />
                          </div>
                          
                          <span className="text-[10px] uppercase font-mono text-[#f59e0b] font-bold tracking-widest block">{language === 'ar' ? 'الاسم المصمم والبلورة الأولى' : 'Refined Title Blueprint'}</span>
                          <h3 className="text-lg font-extrabold text-white font-arabic mt-1 mb-2">
                             🌌 {ideaResult.refinedName}
                          </h3>
                          <p className="text-xs text-slate-300 font-arabic leading-relaxed italic border-t border-slate-900 pt-2">
                            {ideaResult.elevatorPitch}
                          </p>
                        </div>

                        {/* High-Level Architecture */}
                        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-900 space-y-2">
                          <h4 className="text-xs font-bold text-sky-400 font-arabic flex items-center gap-1.5">
                            <Brain className="w-4 h-4" />
                            {language === 'ar' ? 'الهندسة البرمجية المقترحة' : 'Architecture Overview'}
                          </h4>
                          <div className="text-xs text-slate-300 font-arabic whitespace-pre-wrap leading-relaxed prose prose-invert prose-xs">
                            {ideaResult.architectureOverview}
                          </div>
                        </div>

                        {/* Tech Stack Choices */}
                        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-900 space-y-3">
                          <h4 className="text-xs font-bold text-[#f59e0b] font-arabic">
                            {language === 'ar' ? 'الأدوات المقترحة للبناء السريع الفخم' : 'Perfect Development Stack'}
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {ideaResult.recommendedStack.map((tech, idx) => (
                              <span key={idx} className="px-2.5 py-1 text-[11px] font-semibold font-mono bg-slate-900 rounded-lg text-amber-400 border border-slate-850">
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Development Phases Roadmap */}
                        <div className="p-4 rounded-2xl bg-[#090b11] border border-indigo-900/10 space-y-2">
                          <h4 className="text-xs font-bold text-indigo-400 font-arabic">
                            🚀 {language === 'ar' ? 'خارطة الطريق: من الصمت إلى التألق اللامع' : 'Roadmap from Silence to Shouting Joy'}
                          </h4>
                          <div className="text-xs text-slate-300 font-arabic leading-relaxed whitespace-pre-line border-l border-indigo-500/20 pl-3">
                            {ideaResult.roadmap}
                          </div>
                        </div>

                        {/* Senior Architect Personalized Direct Messaging */}
                        <div className="p-4 rounded-2xl bg-[#f59e0b]/5 border border-[#f59e0b]/20 flex items-start gap-3">
                          <div className="p-2 rounded-xl bg-[#f59e0b]/10 text-[#f59e0b] shrink-0">
                            <Brain className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white font-arabic">{language === 'ar' ? 'رسالة المستشار لك شخصياً يا م. زياد' : 'Architect Dev message for Zeyad'}</h4>
                            <p className="text-xs text-amber-200 font-arabic font-medium !leading-loose italic mt-1.5 leading-relaxed whitespace-pre-line">
                              "{ideaResult.architectMessage}"
                            </p>
                          </div>
                        </div>

                      </div>
                    ) : (
                      <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center p-6 border border-dashed border-slate-900 rounded-2xl bg-slate-950/20">
                        <Compass className="w-12 h-12 text-slate-800 stroke-[1.2] mb-3 animate-spin" style={{ animationDuration: '12s' }} />
                        <h4 className="text-xs font-bold text-slate-400 font-arabic mb-1">
                          {language === 'ar' ? 'صياغة المخططات القيادية الكبرى بنقرة زر' : "Enter Raw Concept Parameters"}
                        </h4>
                        <p className="text-[11px] text-slate-600 font-arabic max-w-xs leading-relaxed font-arabic">
                          {language === 'ar' ? 'دون الفكرة العارضة التي تجول بخاطرك، وسنتولى هندسة طبقاتها وهيكلها لتقود به السوق.' : 'Enter wild coding ideas and let our engine produce perfect market blueprints.'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>
          )}

          {activeSubTab === "system-control" && (
            <div className="space-y-6">
              
              {/* Dynamic Status / Success Alerts */}
              {dbStatusMsg && (
                <div className={`p-4 rounded-xl border text-xs font-arabic flex items-center gap-2 animate-pulse ${
                  dbStatusMsg.type === "success" ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400" :
                  dbStatusMsg.type === "error" ? "bg-red-500/10 border-red-500/25 text-red-550" :
                  "bg-sky-500/10 border-sky-500/25 text-sky-400"
                }`}>
                  {dbStatusMsg.type === "success" ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  <span>{dbStatusMsg.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Panel 1: Inventory Maintenance Database Controls */}
                <div className="p-5 rounded-2xl bg-slate-950 border border-slate-900 space-y-4 animate-in fade-in duration-300">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-900">
                    <Database className="w-4.5 h-4.5 text-amber-500" />
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider font-arabic">
                      {language === "ar" ? "عمليات تهيئة وصيانة المنتجات" : "Inventory Master Control"}
                    </h4>
                  </div>
                  
                  <p className="text-[11px] text-slate-400 font-arabic leading-relaxed">
                    {language === "ar" 
                      ? "يتيح لك إعادة تهيئة المخزون واستعادة السلع مذهبة الطابع الافتراضية، أو تصفية المعروضات تماماً لتصميم وهندسة الكتالوج من الصفر."
                      : "Reset inventory values, seed beautiful default luxury iPhone & laptop devices, or purge everything to test fresh blank storefront states."}
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      type="button"
                      disabled={isSeeding || isPurging}
                      onClick={handleSeedDatabase}
                      className="flex-1 py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 font-extrabold text-[#070b12] text-xs transition flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer font-arabic"
                    >
                      {isSeeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                      <span>{language === 'ar' ? "استعادة كتالوج الفخامة" : "Restore Gilded Catalog"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isSeeding || isPurging}
                      onClick={handlePurgeDatabase}
                      className="flex-1 py-3 px-4 rounded-xl bg-red-950/45 hover:bg-red-900/40 text-red-400 hover:text-red-300 border border-red-900/30 text-xs transition flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer font-arabic"
                    >
                      {isPurging ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      <span>{language === 'ar' ? "مسح المستودعات بالكامل" : "Purge All Products"}</span>
                    </button>
                  </div>
                </div>

                {/* Panel 2: Live Revenue & Mock Sales Transactions Generator */}
                <div className="p-5 rounded-2xl bg-slate-950 border border-slate-900 space-y-4 animate-in fade-in duration-350">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-900">
                    <ShoppingBag className="w-4.5 h-4.5 text-indigo-400" />
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider font-arabic">
                      {language === 'ar' ? "مولد التدفقات المالية والصفقات الوهمية" : "Mock Sales Ticker Stream"}
                    </h4>
                  </div>

                  <p className="text-[11px] text-slate-400 font-arabic leading-relaxed">
                    {language === "ar"
                      ? "اختر عدد صفقات الشراء لتوليدها فورياً في قواعد البيانات بأسماء عملاء مصريين وعناوين حية، لتغدية المخططات وأرباح التشغيل فوراً وتمرير مراحل الشحن والتوصيل."
                      : "Inject simulated transaction streams under Cairo custom locations with multi-item packages to inspect live stats aggregation in real-time."}
                  </p>

                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] text-slate-400 font-arabic">
                        {language === 'ar' ? "عدد صفقات المبيعات للتوليد:" : "Number of simulated sales:"}
                      </label>
                      <div className="flex bg-[#0b0f17] border border-slate-850 p-1 rounded-xl">
                        {[1, 5, 10].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setMockOrdersCount(num)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold font-mono transition ${
                              mockOrdersCount === num ? "bg-amber-500 text-slate-950" : "text-slate-450 hover:text-white"
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isSimulatingOrders || products.length === 0}
                      onClick={handleGenerateSimulatedOrders}
                      className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer font-arabic"
                    >
                      {isSimulatingOrders ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-white animate-pulse" />}
                      <span>{language === 'ar' ? `إنشاء وضخ ${mockOrdersCount} صفقات بيع بالشارعت العيني` : `Deploy ${mockOrdersCount} VIP simulated orders`}</span>
                    </button>
                  </div>
                </div>

                {/* Panel 3: VIP Customer Review Injector (التقييمات الشرفية) */}
                <div className="p-5 rounded-2xl bg-slate-950 border border-slate-900 space-y-4 lg:col-span-2 animate-in fade-in duration-400">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-900">
                    <Star className="w-4.5 h-4.5 text-emerald-400 fill-emerald-400/20" />
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider font-arabic">
                      {language === 'ar' ? "منبر التقييمات الشرفية للزبائن المستهدفين" : "Honorary Client Review Injector"}
                    </h4>
                  </div>

                  <form onSubmit={handleInjectReview} className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-4 space-y-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-1">{language === 'ar' ? "المنتج المستهدف" : "Target Masterpiece"}</label>
                        <select
                          value={selectedReviewProduct}
                          onChange={(e) => setSelectedReviewProduct(e.target.value)}
                          className="w-full bg-[#0b0f17] p-2.5 border border-slate-850 rounded-xl text-xs text-white font-arabic focus:outline-none"
                        >
                          <option value="">{language === 'ar' ? "اختر منتجاً..." : "Pick target product..."}</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>{language === 'ar' ? p.nameAr : p.nameEn}</option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] text-slate-400 font-arabic mb-1">{language === 'ar' ? "اسم الزبون" : "Reviewer Name"}</label>
                          <input
                            type="text"
                            required
                            placeholder={language === 'ar' ? "المهندس شادي عاطف" : "Eng. Shady Atef"}
                            value={reviewName}
                            onChange={(e) => setReviewName(e.target.value)}
                            className="w-full bg-[#0b0f17] p-2 border border-slate-850 rounded-xl text-xs text-white placeholder-slate-600 font-arabic focus:outline-none focus:border-[#f59e0b]/40"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-400 font-arabic mb-1">{language === 'ar' ? "مستوى التقييم" : "Rating Star Score"}</label>
                          <select
                            value={reviewRating}
                            onChange={(e) => setReviewRating(Number(e.target.value))}
                            className="w-full bg-[#0b0f17] p-2 border border-slate-850 rounded-xl text-xs text-white font-mono focus:outline-none"
                          >
                            <option value="5">★★★★★ (5)</option>
                            <option value="4">★★★★☆ (4)</option>
                            <option value="3">★★★☆☆ (3)</option>
                            <option value="2">★★☆☆☆ (2)</option>
                            <option value="1">★☆☆☆☆ (1)</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-5">
                      <label className="block text-[10px] text-slate-400 font-arabic mb-1">{language === 'ar' ? "مضمون التعليق الذهبي" : "Gold Review Content"}</label>
                      <textarea
                        rows={3}
                        required
                        placeholder={language === 'ar' ? "منتج غاية في الروعة، التغليف فاخر جداً والتوصيل تم في غضون 24 ساعة فقط! ممتن جداً لمتجر القائد..." : "Absolutely stunning craftsmanship. Heavy and luxurious materials, and support team was extremely respectful!"}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        className="w-full bg-[#0b0f17] p-2.5 border border-slate-850 rounded-xl text-xs text-white placeholder-slate-600 font-arabic resize-none focus:outline-none focus:border-[#f59e0b]/40"
                      />
                    </div>

                    <div className="md:col-span-3 flex items-end">
                      <button
                        type="submit"
                        disabled={isInjectingReview}
                        className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 font-arabic"
                      >
                        {isInjectingReview ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : <Star className="w-4 h-4 fill-white" />}
                        <span>{language === 'ar' ? "حقن التقييم الشرفي" : "Deploy Real VIP Review"}</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* Panel 4: System Layout Settings & Theme Ambient Toggle */}
                <div className="p-5 rounded-2xl bg-slate-950 border border-slate-900 space-y-4 lg:col-span-2 animate-in fade-in duration-450">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-900">
                    <Settings className="w-4.5 h-4.5 text-blue-400" />
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider font-arabic">
                      {language === 'ar' ? "مركز تخصيص واجهة المتجر وشريط الإعلانات" : "Storefront Themes & Dynamic Broadcast"}
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Theme switches */}
                    <div className="space-y-3">
                      <div>
                        <span className="text-xs font-bold text-slate-350 block font-arabic mb-1">{language === 'ar' ? "تغيير طابع المتجر اللحظي" : "Active Dynamic Theme"}</span>
                        <p className="text-[11px] text-slate-500 font-arabic leading-tight mb-2.5">
                          {language === 'ar' ? "يغير الألوان السائدة والأضواء الخلفية المتموجة على الفور لكل عملائك للمواسم المختلفة." : "Changes neon outlines and background ambient glow instantly."}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: "gold", nameAr: "الأمبر الذهبي الملكي", nameEn: "Royal Amber Gold", color: "bg-amber-500" },
                          { id: "emerald", nameAr: "الصفصاف الأخضر", nameEn: "Imperial Emerald", color: "bg-emerald-500" },
                          { id: "sapphire", nameAr: "الياقوت الأزرق", nameEn: "Cosmic Sapphire", color: "bg-blue-500" },
                          { id: "ruby", nameAr: "الروبي القرمزي", nameEn: "Scarlet Ruby Edition", color: "bg-red-500" }
                        ].map((th) => (
                          <button
                            key={th.id}
                            type="button"
                            onClick={() => onThemeChange && onThemeChange(th.id)}
                            className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition cursor-pointer ${
                              activeTheme === th.id
                                ? "border-amber-500 bg-amber-500/10 text-white font-bold"
                                : "border-slate-800 bg-[#0b0f17] text-slate-400 hover:border-slate-800"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className={`w-2.5 h-2.5 rounded-full ${th.color} shadow-sm`} />
                              <span className="text-[11px] font-arabic leading-none">{language === 'ar' ? th.nameAr : th.nameEn}</span>
                            </div>
                            {activeTheme === th.id && <Check className="w-3.5 h-3.5 text-amber-500" />}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Announcement Form */}
                    <form onSubmit={handleApplyAnnouncements} className="space-y-3">
                      <div>
                        <span className="text-xs font-bold text-slate-350 block font-arabic mb-1">{language === 'ar' ? "تعديل الشريط الإعلاني الدوار" : "Store-wide Announcement Broadcast"}</span>
                        <p className="text-[11px] text-slate-500 font-arabic leading-tight mb-2">
                          {language === "ar" ? "الشريط الذي يظهر بأعلى المتجر لجلب انتباه المشتري للعروض." : "Custom promotional announcement visible to customers."}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 bg-[#0b0f17] px-2.5 py-1.5 border border-slate-850 rounded-xl">
                          <span className="text-[10px] font-bold text-amber-500 uppercase shrink-0">AR:</span>
                          <input
                            type="text"
                            value={customAnnouncementAr}
                            onChange={(e) => setCustomAnnouncementAr(e.target.value)}
                            className="w-full bg-transparent text-xs text-white placeholder-slate-600 font-arabic focus:outline-none"
                          />
                        </div>

                        <div className="flex items-center gap-2 bg-[#0b0f17] px-2.5 py-1.5 border border-slate-850 rounded-xl">
                          <span className="text-[10px] font-bold text-indigo-400 uppercase shrink-0">EN:</span>
                          <input
                            type="text"
                            value={customAnnouncementEn}
                            onChange={(e) => setCustomAnnouncementEn(e.target.value)}
                            className="w-full bg-transparent text-xs text-white placeholder-slate-610 font-mono focus:outline-none"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer font-arabic"
                      >
                        <Save className="w-4 h-4" />
                        <span>{language === 'ar' ? "تعميم الإعلانات في المتواجدين" : "Broadcast Announcement"}</span>
                      </button>
                    </form>
                  </div>
                </div>

              </div>

            </div>
          )}

          {activeSubTab === "control-stores" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-300">
              
              {/* Left Column: Stores List and Grid (7 cols) */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-arabic">
                      {language === 'ar' ? 'سلسلة المتاجر الشريكة النشطة' : 'Active Partner Shops List'}
                    </h3>
                    <p className="text-[11px] text-slate-550 font-arabic mt-1">
                      {language === 'ar' 
                        ? `يوجد حالياً ${shops.length} متاجر يتم إدارتها وعرض بضائعها للزوار.`
                        : `Currently managing ${shops.length} licensed stores directory entries.`
                      }
                    </p>
                  </div>
                  {!isAddingShop && (
                    <button
                      onClick={() => { setIsAddingShop(true); setEditingShopId(null); handleResetShopForm(); setIsAddingShop(true); }}
                      className="px-3 py-1.5 rounded-lg bg-[#f59e0b] text-[#070b12] text-xs font-bold font-arabic flex items-center gap-1.5 cursor-pointer shadow-md hover:bg-amber-400 transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'تسجيل متجر جديد' : 'Register New Vendor'}</span>
                    </button>
                  )}
                </div>

                {dbStatusMsg && (
                  <div className="p-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400 text-xs font-arabic animate-pulse flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    <span>{dbStatusMsg.text}</span>
                  </div>
                )}

                <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
                  {shops.length === 0 ? (
                    <div className="text-center p-8 border border-dashed border-slate-900 rounded-2xl bg-slate-950/20">
                      <Store className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                      <p className="text-xs text-slate-500 font-arabic">
                        {language === 'ar' ? 'لا توجد متاجر شريكة مسجلة حالياً.' : 'No partner stores registered in database.'}
                      </p>
                    </div>
                  ) : (
                    shops.map((shop) => (
                      <div 
                        key={shop.id}
                        className="p-4 rounded-xl bg-slate-950 border border-slate-900 hover:border-slate-800 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-start sm:items-center gap-4">
                          <img 
                            src={shop.logo} 
                            alt={shop.nameEn} 
                            className="w-14 h-14 rounded-xl object-cover bg-slate-900 border border-slate-850 shrink-0"
                          />
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-xs font-bold text-white font-arabic">
                                {language === 'ar' ? shop.nameAr : shop.nameEn}
                              </h4>
                              <button
                                type="button"
                                onClick={() => handleToggleShopStatus(shop)}
                                className={`px-2 py-0.5 rounded-full text-[9px] font-bold font-arabic capitalize transition cursor-pointer ${
                                  shop.status === 'open' 
                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                    : shop.status === 'pending'
                                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                    : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                }`}
                                title={language === 'ar' ? 'اضغط لتغيير الحالة الفوري' : 'Click to toggle active status'}
                              >
                                {shop.status === 'open' 
                                  ? (language === 'ar' ? 'مفتوح' : 'Open') 
                                  : shop.status === 'pending'
                                  ? (language === 'ar' ? 'معلق كلياً' : 'Pending')
                                  : (language === 'ar' ? 'مغلق' : 'Closed')
                                }
                              </button>
                            </div>

                            <p className="text-[10px] text-slate-400 font-arabic leading-relaxed line-clamp-1 max-w-[280px]">
                              {language === 'ar' ? shop.descriptionAr : shop.descriptionEn}
                            </p>

                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 font-mono">
                              <span>👤 {shop.ownerName}</span>
                              <span className="text-slate-800">|</span>
                              <span>📞 {shop.contactPhone} (واتساب)</span>
                              {shop.ownerPhone && (
                                <>
                                  <span className="text-slate-800">|</span>
                                  <span className="text-amber-500 font-arabic">👤 هاتف المالك الخاص: {shop.ownerPhone}</span>
                                </>
                              )}
                            </div>

                            {/* Credentials display */}
                            <div className="inline-flex items-center gap-2 bg-[#090b11] px-2 py-0.5 rounded-lg border border-slate-900 mt-1">
                              <span className="text-[9px] font-mono font-bold text-indigo-400">ID: {shop.id10Digit}</span>
                              <span className="text-slate-800 text-[8px]">•</span>
                              <span className="text-[9px] font-mono font-bold text-amber-500">Key: {shop.securityPass}</span>
                            </div>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex sm:flex-col items-stretch sm:items-end justify-end gap-2 shrink-0 border-t sm:border-t-0 border-slate-900 pt-3 sm:pt-0">
                          <button
                            type="button"
                            onClick={() => handleEditShopClick(shop)}
                            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition text-[11px] font-bold font-arabic flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>{language === 'ar' ? 'تعديل' : 'Edit'}</span>
                          </button>
                          
                          <button
                            type="button"
                            onClick={() => handleDeleteShopClick(shop.id)}
                            className="px-3 py-1.5 rounded-lg bg-red-950/20 hover:bg-red-950 text-slate-400 hover:text-red-300 transition text-[11px] font-bold font-arabic flex items-center justify-center gap-1.5 border border-red-900/10 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{language === 'ar' ? 'حذف' : 'Remove'}</span>
                          </button>
                        </div>

                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Right Column: Add/Edit Form Panel (5 cols) */}
              <div className="lg:col-span-5">
                {isAddingShop ? (
                  <form onSubmit={handleSaveShopChanges} className="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-slate-900 space-y-3.5 max-h-[520px] overflow-y-auto">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-900">
                      <span className="text-xs font-bold text-[#f59e0b] uppercase font-arabic block">
                        {editingShopId ? (language === 'ar' ? 'تعديل بيانات المتجر الشريك' : 'Edit Partner Merchant') : (language === 'ar' ? 'تسجيل متجر حليف جديد' : 'Register Allied Store')}
                      </span>
                      <button
                        type="button"
                        onClick={handleResetShopForm}
                        className="text-slate-550 hover:text-slate-350 text-[10px] font-arabic font-bold transition cursor-pointer"
                      >
                        {language === 'ar' ? 'إلغاء' : 'Cancel'}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-0.5">اسم المتجر بالعربية</label>
                        <input
                          type="text"
                          required
                          value={shopNameAr}
                          onChange={(e) => setShopNameAr(e.target.value)}
                          placeholder="مثلاً: القائد للذهب النفيس"
                          className="w-full bg-slate-900 p-2.5 border border-slate-850 rounded-lg text-xs font-arabic text-white focus:outline-none focus:border-amber-500/40"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 font-mono mb-0.5">English Store Name</label>
                        <input
                          type="text"
                          required
                          value={shopNameEn}
                          onChange={(e) => setShopNameEn(e.target.value)}
                          placeholder="e.g. AlQaed Elite Gold"
                          className="w-full bg-slate-900 p-2.5 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-amber-500/40"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-0.5">اسم المالك الشريك</label>
                        <input
                          type="text"
                          required
                          value={shopOwnerName}
                          onChange={(e) => setShopOwnerName(e.target.value)}
                          placeholder="الشيخ فهد بن عاصم"
                          className="w-full bg-slate-900 p-2.5 border border-slate-850 rounded-lg text-xs font-arabic text-white focus:outline-none focus:border-amber-500/40"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 font-mono mb-0.5">Owner Email Address</label>
                        <input
                          type="email"
                          required
                          value={shopOwnerEmail}
                          onChange={(e) => setShopOwnerEmail(e.target.value)}
                          placeholder="owner@store.com"
                          className="w-full bg-slate-900 p-2.5 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-amber-500/40"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-0.5">{language === 'ar' ? 'هاتف المتجر (يفضل واتساب)' : 'Store Phone (WhatsApp)'}</label>
                        <input
                          type="text"
                          value={shopPhone}
                          onChange={(e) => setShopPhone(e.target.value)}
                          placeholder="+20 10 9988 7766"
                          className="w-full bg-slate-900 p-2.5 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-0.5">{language === 'ar' ? 'هاتف مالك المتجر (سري خاص)' : 'Owner Private Phone'}</label>
                        <input
                          type="text"
                          value={shopOwnerPhone}
                          onChange={(e) => setShopOwnerPhone(e.target.value)}
                          placeholder="+20 10 1111 2222"
                          className="w-full bg-slate-900 p-2.5 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-0.5">الفئة / التصنيف</label>
                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="text"
                            placeholder="عربي"
                            value={shopCategoryAr}
                            onChange={(e) => setShopCategoryAr(e.target.value)}
                            className="bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-arabic text-white focus:outline-none"
                          />
                          <input
                            type="text"
                            placeholder="English"
                            value={shopCategoryEn}
                            onChange={(e) => setShopCategoryEn(e.target.value)}
                            className="bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-0.5">نبذة ووصف المتجر (عربي)</label>
                        <textarea
                          rows={2}
                          value={shopDescAr}
                          onChange={(e) => setShopDescAr(e.target.value)}
                          placeholder="وصف فخم للنشاط وحليّه بالعربية..."
                          className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-arabic text-white focus:outline-none placeholder-slate-600 resize-none text-[11px]"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 font-mono mb-0.5">English Description</label>
                        <textarea
                          rows={2}
                          value={shopDescEn}
                          onChange={(e) => setShopDescEn(e.target.value)}
                          placeholder="Detailed premium collections description..."
                          className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none placeholder-slate-600 resize-none text-[11px]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-0.5">شعار المتجر (Logo URL)</label>
                        <input
                          type="url"
                          value={shopLogo}
                          onChange={(e) => setShopLogo(e.target.value)}
                          placeholder="https://images.unsplash.com/..."
                          className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none text-[11px]"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 font-arabic mb-0.5">صورة الغلاف (Cover URL)</label>
                        <input
                          type="url"
                          value={shopCover}
                          onChange={(e) => setShopCover(e.target.value)}
                          placeholder="https://images.unsplash.com/..."
                          className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none text-[11px]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pb-1">
                      <div>
                        <label className="block text-[9px] text-slate-450 font-arabic mb-0.5">المعرف الفخم ID</label>
                        <input
                          type="text"
                          value={shopID10Digit}
                          onChange={(e) => setShopID10Digit(e.target.value)}
                          placeholder="١٠ أرقام تلقائي"
                          className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none text-[11px]"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] text-slate-450 font-arabic mb-0.5">كلمة السر الآمنة</label>
                        <input
                          type="text"
                          value={shopSecurityPass}
                          onChange={(e) => setShopSecurityPass(e.target.value)}
                          placeholder="رمز السر المولد"
                          className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs font-mono text-white focus:outline-none text-[11px]"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] text-slate-450 font-arabic mb-0.5">الحالة الحالية</label>
                        <select
                          value={shopStatus}
                          onChange={(e) => setShopStatus(e.target.value as "open" | "closed" | "pending")}
                          className="w-full bg-slate-900 p-2 border border-slate-850 rounded-lg text-xs text-white focus:outline-none text-[11px]"
                        >
                          <option value="open">{language === 'ar' ? 'مفتوح' : 'Open'}</option>
                          <option value="closed">{language === 'ar' ? 'مغلق' : 'Closed'}</option>
                          <option value="pending">{language === 'ar' ? 'معلق' : 'Pending'}</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#070b12] text-xs font-extrabold transition flex items-center justify-center gap-1.5 cursor-pointer font-arabic"
                    >
                      <Save className="w-4 h-4" />
                      <span>{language === 'ar' ? 'حفظ المتجر ومفاتيح المرور الفخمة 🔑' : 'Deploy Vendor Credentials 🔑'}</span>
                    </button>
                  </form>
                ) : (
                  <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center p-6 border border-dashed border-slate-850 rounded-2xl">
                    <Store className="w-10 h-10 text-slate-800 stroke-[1.2] mb-3 animate-pulse" />
                    <h4 className="text-xs font-bold text-slate-400 font-arabic mb-1">
                      {language === 'ar' ? 'مركز معايرة تراخيص المحال الشريكة' : 'Allied Partner Setup Tool'}
                    </h4>
                    <p className="text-[11px] text-slate-650 font-arabic max-w-xs leading-relaxed">
                      {language === 'ar' 
                        ? 'اختر متجراً شريكاً لتعديل مفاتيح حمايته، أو تغيير حالته بين (مفتوح / مغلق / معلق كليا) بضغطة زر تنعكس فوراً.' 
                        : 'Select any current shop list element to modify parameters, or launch a manual allied vendor registration.'}
                    </p>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* Client Private Consignment Approvals View */}
          {activeSubTab === "client-approvals" && (
            <div className="space-y-6 animate-in fade-in-50 duration-200">
              <div className="bg-slate-950 border border-slate-900 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-right md:text-left">
                  <h3 className="text-sm font-extrabold text-white font-arabic">
                    {language === 'ar' ? 'طلبات عرض بضائع العملاء الفردية والأثرية (عمولة 10٪)' : 'Client Consignment Approvals (10% Commission)'}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-arabic">
                    {language === 'ar'
                      ? 'مراجعة المنتجات اليدوية التي يرغب العملاء الفرديون بتسويقها على منصتنا. عند الموافقة يتم عرضها بالاسم المستعار (منتج من عميل) لخصوصية العميل التامة.'
                      : 'Audit and approve unique, antiquarian, or peer products listed by users. Published anonymously.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 max-h-[450px] overflow-y-auto pr-1">
                {products.filter(p => p.isClientProduct).length === 0 ? (
                  <div className="p-12 text-center rounded-2xl border border-dashed border-slate-900 bg-[#070b12]" dir="rtl">
                    <AlertCircle className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                    <h4 className="text-xs font-bold text-slate-400 font-arabic">
                      {language === 'ar' ? 'لا توجد طلبات إدراج نشطة بالمنظومة!' : 'No peer products recorded yet.'}
                    </h4>
                    <p className="text-[10px] text-slate-500 font-arabic mt-1">
                      {language === 'ar' ? 'عند قيام أي عميل بملء النموذج من قسم السلع الفردية، ستظهر ملفاته هنا للمراجعة والموافقة.' : 'Customer listings submitted via the main store will populate here.'}
                    </p>
                  </div>
                ) : (
                  products.filter(p => p.isClientProduct).map((prod) => {
                    const isApproved = prod.clientProductApproved === true;
                    return (
                      <div 
                        key={prod.id} 
                        className={`p-4 rounded-xl border flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-[#070b12] ${
                          isApproved ? "border-emerald-900/30 bg-emerald-950/5" : "border-slate-900"
                        }`}
                        dir="rtl"
                      >
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full">
                          <img 
                            src={prod.image} 
                            alt={prod.nameAr} 
                            className="w-16 h-16 rounded-xl object-cover border border-slate-900 bg-slate-950 shrink-0"
                          />
                          <div className="space-y-1 text-right grow">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h4 className="text-xs font-extrabold text-white font-arabic">
                                {prod.nameAr}
                              </h4>
                              <span className={`text-[10px] sm:text-[9px] font-bold px-2 py-0.5 rounded-full inline-block font-arabic ${
                                isApproved 
                                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/15" 
                                  : "bg-amber-500/10 text-amber-500 border border-amber-500/15 animate-pulse"
                              }`}>
                                {isApproved ? (language === 'ar' ? 'معتمد ونشط ✓' : 'Approved') : (language === 'ar' ? 'قيد المراجعة ⏳' : 'Pending Review')}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 font-arabic leading-relaxed">
                              {prod.descriptionAr}
                            </p>
                            
                            {/* Technical Contacts Info Block */}
                            <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-900 text-[10px] space-y-1 w-full max-w-md font-sans mt-1">
                              <div className="flex justify-between">
                                <span className="text-slate-500 font-arabic">اسم العميل المسجل:</span>
                                <span className="text-white font-bold font-arabic">{prod.clientOwnerName || 'غير متوفر'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500 font-arabic">البريد الإلكتروني للمالك:</span>
                                <span className="text-blue-400 font-mono select-all font-bold">{prod.clientOwnerEmail || 'client@anonymous.com'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500 font-arabic">الهاتف/واتساب:</span>
                                <span className="text-emerald-400 font-mono select-all font-bold">{prod.clientPhone || 'N/A'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500 font-arabic">السعر المطلوب:</span>
                                <span className="text-[#f59e0b] font-bold font-mono">{formatPrice(prod.price)}</span>
                              </div>
                              <div className="flex justify-between border-t border-slate-900 pt-1 text-blue-300">
                                <span className="font-arabic font-bold text-[9px]">عمولة المنصة المقدرة (10٪):</span>
                                <span className="font-bold font-mono">{formatPrice(prod.price * 0.1)}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Control Actions */}
                        <div className="flex items-center gap-2 lg:self-center shrink-0 w-full lg:w-auto mt-2 lg:mt-0 justify-end">
                          {!isApproved ? (
                            <button
                              onClick={() => {
                                onUpdateProduct({
                                  ...prod,
                                  clientProductApproved: true
                                });
                                alert(language === 'ar' ? 'تم الموافقة على عرض المنتج ونشره حياً على المتجر بنجاح!' : 'Product approved successfully!');
                              }}
                              className="px-3 py-2 rounded-lg bg-emerald-555 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[10.5px] font-black transition cursor-pointer font-arabic flex items-center gap-1.5"
                            >
                              <span>✓</span>
                              <span>{language === 'ar' ? 'موافقة ونشر للملأ' : 'Approve & Publish'}</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                onUpdateProduct({
                                  ...prod,
                                  clientProductApproved: false
                                });
                                alert(language === 'ar' ? 'تم تعليق المنتج وإخفاؤه عن العملاء.' : 'Product suspended.');
                              }}
                              className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-350 hover:text-white text-[10.5px] font-bold transition cursor-pointer font-arabic flex items-center gap-1.5"
                            >
                              <span>⏸</span>
                              <span>{language === 'ar' ? 'تعليق العرض المؤقت' : 'Suspend Listing'}</span>
                            </button>
                          )}

                          <button
                            onClick={() => {
                              if (confirm(language === 'ar' ? `هل أنت متأكد من حذف طلب العرض هذا نهائياً للسلعة (${prod.nameAr})؟` : 'Confirm delete action?')) {
                                onDeleteProduct(prod.id);
                                alert(language === 'ar' ? 'تم الحذف النهائي.' : 'Product listing deleted.');
                              }
                            }}
                            className="p-2 rounded-lg bg-red-955 bg-red-950/20 border border-red-900/30 text-red-400 hover:bg-red-800 hover:text-white transition cursor-pointer flex items-center justify-center h-8 w-8"
                            title={language === 'ar' ? 'رفض وحذف النهائي' : 'Reject & Purge'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Employee & Operational Roles Management View */}
          {activeSubTab === "employee-management" && (
            <div className="space-y-6 animate-in fade-in-50 duration-200" dir="rtl">
              <div className="bg-slate-950 border border-slate-900 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-right md:text-left">
                  <h3 className="text-sm font-extrabold text-white font-arabic">
                    {language === 'ar' ? 'إدارة الموظفين والمهام وساعات العمل (Security Firewall)' : 'Staff Credentials & Task Delegation (Security Firewall)'}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-arabic">
                    {language === 'ar'
                      ? 'إنشاء وإدارة حسابات الموظفين وتخصيص صلاحيات العمل التفصيلية مثل إدارة السلع أو المتاجر الشريكة أو العمولات مع تحديد نوبات الحضور والعمل.'
                      : 'Create & govern operator clearances, duty schedules, and operational modules.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form column */}
                <div className="bg-[#070b12] border border-slate-900 p-5 rounded-2xl h-fit space-y-4">
                  <h4 className="text-xs font-black text-amber-500 font-arabic border-b border-slate-900 pb-2">
                    {editingEmployeeId 
                      ? (language === 'ar' ? "تحديث بيانات الصلاحيات" : "Update clearances")
                      : (language === 'ar' ? "إنشاء حساب موظف جديد" : "Provision staff account")
                    }
                  </h4>

                  <form onSubmit={handleSaveEmployee} className="space-y-4">
                    <div>
                      <label className="block text-[10.5px] text-slate-400 mb-1 font-arabic">اسم الموظف بالكامل</label>
                      <input
                        type="text"
                        required
                        value={empFormName}
                        onChange={(e) => setEmpFormName(e.target.value)}
                        placeholder="أحمد السيد"
                        className="w-full text-xs block p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-arabic"
                      />
                    </div>

                    <div>
                      <label className="block text-[10.5px] text-slate-400 mb-1 font-arabic">البريد الإلكتروني للعمل</label>
                      <input
                        type="email"
                        required
                        value={empFormEmail}
                        disabled={!!editingEmployeeId}
                        onChange={(e) => setEmpFormEmail(e.target.value)}
                        placeholder="ahmed_staff@alqaed.com"
                        className="w-full text-xs block p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-left disabled:opacity-55"
                      />
                    </div>

                    <div>
                      <label className="block text-[10.5px] text-slate-400 mb-1 font-arabic">
                        {editingEmployeeId ? "كلمة المرور الجديدة (اختياري)" : "كلمة مرور الحساب"}
                      </label>
                      <input
                        type="text"
                        required={!editingEmployeeId}
                        value={empFormPassword}
                        onChange={(e) => setEmpFormPassword(e.target.value)}
                        placeholder={editingEmployeeId ? "اتركها فارغة للإبقاء عليها" : "••••••••"}
                        className="w-full text-xs block p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-left"
                      />
                    </div>

                    <div>
                      <label className="block text-[10.5px] text-slate-400 mb-1 font-arabic">نوبة ساعات العمل (مثال: 09:00 - 17:00)</label>
                      <input
                        type="text"
                        required
                        value={empFormWorkingHours}
                        onChange={(e) => setEmpFormWorkingHours(e.target.value)}
                        placeholder="09:00 - 17:00"
                        className="w-full text-xs block p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-center font-mono"
                      />
                    </div>

                    {/* Task Clearance Selection Checklist */}
                    <div className="space-y-2 pt-2 border-t border-slate-900">
                      <label className="block text-[10.5px] font-bold text-slate-300 font-arabic">تحديد المهام الموكلة للموظف:</label>
                      
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="chk_product_control"
                          checked={empFormTasks.includes("product_control")}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setEmpFormTasks([...empFormTasks, "product_control"]);
                            } else {
                              setEmpFormTasks(empFormTasks.filter(t => t !== "product_control"));
                            }
                          }}
                          className="w-4 h-4 rounded border-slate-850 bg-slate-955 text-amber-500 accent-amber-500"
                        />
                        <label htmlFor="chk_product_control" className="text-[11px] text-slate-400 cursor-pointer font-arabic">
                          التحكم بالمنتجات (إضافة/تعديل/حذف)
                        </label>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="chk_manage_store"
                          checked={empFormTasks.includes("manage_store")}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setEmpFormTasks([...empFormTasks, "manage_store"]);
                            } else {
                              setEmpFormTasks(empFormTasks.filter(t => t !== "manage_store"));
                            }
                          }}
                          className="w-4 h-4 rounded border-slate-850 bg-slate-955 text-amber-500 accent-amber-500"
                        />
                        <label htmlFor="chk_manage_store" className="text-[11px] text-slate-400 cursor-pointer font-arabic">
                          إدارة المتاجر الشريكة (تعديل الحالة)
                        </label>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="chk_affiliate"
                          checked={empFormTasks.includes("affiliate_products")}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setEmpFormTasks([...empFormTasks, "affiliate_products"]);
                            } else {
                              setEmpFormTasks(empFormTasks.filter(t => t !== "affiliate_products"));
                            }
                          }}
                          className="w-4 h-4 rounded border-slate-850 bg-slate-955 text-amber-500 accent-amber-500"
                        />
                        <label htmlFor="chk_affiliate" className="text-[11px] text-slate-400 cursor-pointer font-arabic">
                          إدارة منتجات العمولات والتسويق
                        </label>
                      </div>
                    </div>

                    {/* Conditional Store Assignment Dropdown */}
                    {empFormTasks.includes("manage_store") && (
                      <div className="space-y-1 animate-in fade-in duration-200">
                        <label className="block text-[10.5px] text-slate-400 mb-1 font-arabic">المتجر الشريك المسند للموظف</label>
                        <select
                          value={empFormStoreId}
                          onChange={(e) => setEmpFormStoreId(e.target.value)}
                          className="w-full text-xs block p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-arabic opacity-100"
                        >
                          <option value="">جميع المتاجر (إدارة عامة)</option>
                          {shops.map(sh => (
                            <option key={sh.id} value={sh.id}>{sh.nameAr}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="flex gap-2 pt-2 border-t border-slate-900">
                      {editingEmployeeId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEmployeeId(null);
                            setEmpFormName("");
                            setEmpFormEmail("");
                            setEmpFormPassword("");
                            setEmpFormWorkingHours("09:00 - 17:00");
                            setEmpFormTasks(["product_control"]);
                            setEmpFormStoreId("");
                          }}
                          className="flex-1 py-1 px-2 text-xs bg-slate-900 hover:bg-slate-850 text-slate-400 rounded-lg text-center font-arabic font-bold transition"
                        >
                          إلغاء التعديل
                        </button>
                      )}
                      <button
                        type="submit"
                        className="flex-1 py-1.5 text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-lg text-center font-arabic transition"
                      >
                        {editingEmployeeId ? "تحديث الموظف" : "حفظ الموظف الجديد"}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Employees list column */}
                <div className="lg:col-span-2 bg-[#070b12] border border-slate-900 p-5 rounded-2xl h-fit space-y-4">
                  <h4 className="text-xs font-black text-white font-arabic border-b border-slate-900 pb-2 flex justify-between items-center">
                    <span>قائمة طاقم الموظفين ومسؤولياتهم</span>
                    <span className="text-[10px] text-slate-500 font-mono font-bold bg-slate-950 py-0.5 px-2 rounded-full border border-slate-900">
                      {employeesList.length} موظف
                    </span>
                  </h4>

                  {isLoadingEmployees ? (
                    <div className="p-12 text-center text-slate-500 text-xs font-arabic">
                      جاري تحميل بيانات طاقم العمل...
                    </div>
                  ) : employeesList.length === 0 ? (
                    <div className="p-12 text-center rounded-2xl border border-dashed border-slate-900 bg-slate-950/20">
                      <Users className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                      <h5 className="text-xs font-bold text-slate-450 font-arabic">لا توجد حسابات موظفين بعد!</h5>
                      <p className="text-[10.5px] text-slate-500 font-arabic mt-1">باستخدام النموذج على اليمين يمكنك إنشاء حسابات مخصصة لمساعدي الإدارة.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
                      {employeesList.map((emp) => {
                        const eData = emp.employeeData || { tasks: [], workingHours: "09:00 - 17:00" };
                        const assignedShop = shops.find(s => s.id === eData.assignedStoreId);
                        return (
                          <div key={emp.id} className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex flex-col justify-between gap-3">
                            <div>
                              <div className="flex items-center justify-between gap-2 border-b border-slate-900 pb-2">
                                <span className="text-xs font-bold text-white font-arabic block truncate">{emp.name}</span>
                                <span className="text-[9px] font-mono font-extrabold text-amber-500 bg-amber-500/10 border border-amber-500/20 rounded px-1.5 py-0.5 shrink-0 flex items-center gap-1">
                                  <Clock className="w-2.5 h-2.5 text-amber-500" />
                                  <span>{eData.workingHours || "09:00 - 17:00"}</span>
                                </span>
                              </div>
                              <div className="flex justify-between items-center mt-1 text-[10px] font-mono gap-2">
                                <span className="text-slate-500 underline decoration-dotted truncate text-left grow shrink max-w-[60%]" dir="ltr">{emp.email}</span>
                                <span className="text-amber-500/85 bg-[#030712] px-2 py-0.5 rounded border border-amber-950/40 flex items-center gap-1 shrink-0 font-bold" dir="ltr" title="كلمة المرور">
                                  <span>🔑</span>
                                  <span>{emp.password || "123456"}</span>
                                </span>
                              </div>

                              {/* Task clearance tags */}
                              <div className="mt-3.5 space-y-1">
                                <span className="text-[9.5px] uppercase text-slate-500 block font-bold font-arabic">صلاحيات المهام:</span>
                                <div className="flex flex-wrap gap-1 pt-1">
                                  {eData.tasks.includes("product_control") && (
                                    <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[9.5px] px-1.5 py-0.5 rounded font-arabic mr-1">سلع المتجر عمومیة</span>
                                  )}
                                  {eData.tasks.includes("manage_store") && (
                                    <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9.5px] px-1.5 py-0.5 rounded font-arabic mr-1">
                                      {assignedShop ? `متجر: ${assignedShop.nameAr}` : "إدارة كافة المتاجر"}
                                    </span>
                                  )}
                                  {eData.tasks.includes("affiliate_products") && (
                                    <span className="bg-pink-500/10 text-pink-400 border border-pink-500/20 text-[9.5px] px-1.5 py-0.5 rounded font-arabic mr-1">سلع عمولة</span>
                                  )}
                                  {eData.tasks.length === 0 && (
                                    <span className="bg-slate-900 text-slate-400 text-[9.5px] px-1.5 py-0.5 rounded font-arabic mr-1">غير منتدب لأي مهمة</span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex gap-2 justify-end pt-2 border-t border-slate-900 mt-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingEmployeeId(emp.id);
                                  setEmpFormName(emp.name);
                                  setEmpFormEmail(emp.email);
                                  setEmpFormPassword(""); // keeping password as is
                                  setEmpFormWorkingHours(eData.workingHours || "09:00 - 17:00");
                                  setEmpFormTasks(eData.tasks || []);
                                  setEmpFormStoreId(eData.assignedStoreId || "");
                                }}
                                className="p-1 px-3 text-[10px] text-amber-500 bg-amber-500/10 hover:bg-amber-500 hover:text-slate-950 font-bold font-arabic rounded transition flex items-center justify-center gap-1.5 h-7"
                              >
                                <span>تعديل الصلاحيات</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteEmployee(emp.id)}
                                className="p-1.5 text-red-500 bg-red-500/10 hover:bg-red-500 hover:text-white rounded transition flex items-center justify-center h-7 w-7"
                                title="حذف الحساب نهائياً"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
