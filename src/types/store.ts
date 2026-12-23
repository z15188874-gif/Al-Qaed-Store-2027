export type CategorySlug = "electronics" | "fashion" | "accessories" | "general";

export type CategoryType = "Electronics" | "Fashion" | "Accessories" | "General";

export interface CategoryInfo {
  slug: CategorySlug;
  type: CategoryType;
  labelAr: string;
  labelEn: string;
  descriptionAr: string;
  descriptionEn: string;
}

export type GovernorateId =
  | "cairo"
  | "giza"
  | "alexandria"
  | "qalyubia"
  | "sharqia"
  | "dakahlia"
  | "gharbia"
  | "menoufia"
  | "beheira"
  | "kafr-el-sheikh"
  | "damietta"
  | "port-said"
  | "ismailia"
  | "suez"
  | "faiyum"
  | "beni-suef"
  | "minya"
  | "assiut"
  | "sohag"
  | "qena"
  | "luxor"
  | "aswan"
  | "red-sea"
  | "new-valley"
  | "matrouh"
  | "north-sinai"
  | "south-sinai";

export type ProductStatus = "available" | "out_of_stock" | "hidden";

export interface Product {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  price: number;
  originalPrice?: number;
  currency: "EGP";
  discount?: number;
  category: CategoryType;
  categorySlug: CategorySlug;
  image: string;
  images: string[];
  sizes?: string[];
  colors?: string[];
  specsEn: string[];
  specsAr: string[];
  isFeatured?: boolean;
  isTrending?: boolean;
  stock: number;
  status: ProductStatus;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}
