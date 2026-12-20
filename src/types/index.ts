export type UserRole = "buyer" | "seller" | "admin";
export type UserStatus = "active" | "blocked";
export type ProductStatus = "pending" | "approved" | "rejected" | "archived";
export type ApplicationStatus = "pending" | "approved" | "rejected";
export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  status: UserStatus;
  phone?: string;
  bio?: string;
  isVerifiedSeller?: boolean;
  wishlist?: string[];
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  isActive: boolean;
  order?: number;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  category: string;
  categoryName?: string;
  shortDescription: string;
  description: string;
  thumbnail: string;
  previewImages: string[];
  price: number;
  discountPrice?: number | null;
  tags: string[];
  fileType: string;
  fileSize: string;
  sellerId: string;
  sellerName: string;
  sellerImage?: string;
  sellerVerified?: boolean;
  rating: number;
  reviewCount: number;
  totalSales: number;
  status: ProductStatus;
  rejectionReason?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Review {
  _id: string;
  productId: string;
  productName?: string;
  productThumbnail?: string;
  buyerId: string;
  buyerName: string;
  buyerImage?: string;
  sellerId: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: {
    total?: number;
    page?: number;
    totalPages?: number;
    pageSize?: number;
  };
}
