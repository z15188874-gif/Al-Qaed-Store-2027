export interface Review {
  id: string;
  user: string;
  rating: number;
  comment: string;
  date: string;
}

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
  rating: number;
  reviewsCount: number;
  reviews: Review[];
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
