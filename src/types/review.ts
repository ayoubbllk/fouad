export interface ProductReview {
  id: string;
  productId: string;
  customerName: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface ProductReviewSummary {
  averageRating: number;
  totalCount: number;
  reviews: ProductReview[];
}
