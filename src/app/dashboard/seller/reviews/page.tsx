"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, MessageSquareText, Star } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import type { ApiResponse, Review } from "@/types";

interface SellerReviewProduct {
  _id: string;
  name: string;
}

export default function SellerReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [products, setProducts] = useState<SellerReviewProduct[]>([]);
  const [productId, setProductId] = useState("");
  const [rating, setRating] = useState("");
  const [loading, setLoading] = useState(true);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (productId) params.set("productId", productId);
      if (rating) params.set("rating", rating);
      const res = await apiFetch<
        ApiResponse<{ reviews: Review[]; products: SellerReviewProduct[] }>
      >(`/api/reviews/seller?${params.toString()}`);
      setReviews(res.data?.reviews || []);
      setProducts(res.data?.products || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load reviews.");
    } finally {
      setLoading(false);
    }
  }, [productId, rating]);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-ink-900">
            Product Reviews
          </h2>
          <p className="text-sm text-ink-500">
            Read-only feedback from verified buyers on your products.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="h-10 rounded-xl border border-cream-200 bg-white px-3 text-xs font-semibold text-ink-900 focus:border-emerald-700 focus:outline-none"
          >
            <option value="">All My Products</option>
            {products.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="h-10 rounded-xl border border-cream-200 bg-white px-3 text-xs font-semibold text-ink-900 focus:border-emerald-700 focus:outline-none"
          >
            <option value="">All Ratings</option>
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {r} Stars
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <Card className="flex items-center justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-800" />
        </Card>
      ) : reviews.length === 0 ? (
        <Card className="px-6 py-16 text-center">
          <MessageSquareText className="mx-auto h-10 w-10 text-ink-400" />
          <p className="mt-3 font-serif text-lg font-bold text-ink-900">
            No matching reviews
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review._id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-ink-900">
                    {review.buyerName}
                  </p>
                  <p className="text-xs font-medium text-emerald-800">
                    {review.productName}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < review.rating
                            ? "fill-gold-400 text-gold-400"
                            : "text-cream-200"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-ink-400">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-700">
                {review.comment}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
