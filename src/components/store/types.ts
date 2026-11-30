import { ShirtSizeType } from "@/modules/enrollment/domain/value-objects/ShirtSize";

export interface StoreReviewDto {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface StoreProductDto {
  id: string;
  slug: string;
  title: string;
  description: string;
  priceCents: number;
  priceFormatted: string;
  images: string[];
  hasSizes: boolean;
  likesCount: number;
  averageRating: number;
  reviewCount: number;
  reviews: StoreReviewDto[];
}

export interface StoreHighlightDto {
  type: "PRODUCT" | "COUPON";
  id: string;
  productId?: string;
  code?: string;
  title: string;
  subtitle: string;
  image: string;
}

export interface CartItem {
  key: string;
  productId: string;
  title: string;
  image: string;
  priceCents: number;
  shirtSize?: ShirtSizeType;
  quantity: number;
}

export interface PixCartOrderResult {
  orderId: string;
  protocol: string;
  itemsSummary: string;
  amountFormatted: string;
  pixCode: string;
  offerMessage: string;
}
