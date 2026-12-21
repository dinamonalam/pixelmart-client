"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Edit3, Loader2, MessageSquareText, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import type { ApiResponse, Review } from "@/types";

interface EligibleProduct {
  productId: string;
  productName: string;
  productSlug: string;
  thumbnail: string;
}

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [eligible, setEligible] = useState<EligibleProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedProductId, setSelectedProductId] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<
        ApiResponse<{ reviews: Review[]; eligibleProducts: EligibleProduct[] }>
      >("/api/reviews/mine");
      setReviews(res.data?.reviews || []);
      setEligible(res.data?.eligibleProducts || []);
      if (res.data?.eligibleProducts?.[0] && !selectedProductId) {
        setSelectedProductId(res.data.eligibleProducts[0].productId);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load reviews.");
    } finally {
      setLoading(false);
    }
  }, [selectedProductId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim().length < 5) {
      toast.error("Please write at least 5 characters.");
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await apiFetch(`/api/reviews/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify({ rating, comment: comment.trim() }),
        });
        toast.success("Review updated!");
      } else {
        if (!selectedProductId) {
          toast.error("Select a purchased product to review.");
          setSaving(false);
          return;
        }
        await apiFetch("/api/reviews", {
          method: "POST",
          body: JSON.stringify({
            productId: selectedProductId,
            rating,
            comment: comment.trim(),
          }),
        });
        toast.success("Verified review published!");
      }
      setEditingId(null);
      setComment("");
      setRating(5);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this review?")) return;
    try {
      await apiFetch(`/api/reviews/${id}`, { method: "DELETE" });
      toast.success("Review deleted.");
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-ink-900">My Reviews</h2>
        <p className="text-sm text-ink-500">
          Review your verified purchases (one review per product). You can edit
          or delete your own reviews anytime.
        </p>
      </div>

      {/* Create / Edit Form */}
      {(editingId || eligible.length > 0) && (
        <Card className="p-6">
          <h3 className="font-serif text-lg font-bold text-ink-900">
            {editingId ? "Edit Your Review" : "Write a Verified Review"}
          </h3>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {!editingId && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink-700">
                  Purchased Product
                </label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="flex h-11 w-full rounded-xl border border-cream-200 bg-white px-4 text-sm text-ink-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-gold-400/40"
                >
                  {eligible.map((item) => (
                    <option key={item.productId} value={item.productId}>
                      {item.productName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-700">
                Rating
              </label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setRating(num)}
                    className="cursor-pointer p-0.5"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        num <= rating
                          ? "fill-gold-400 text-gold-400"
                          : "text-cream-200"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share honest feedback about this digital product..."
              className="w-full rounded-xl border border-cream-200 bg-white px-4 py-3 text-sm text-ink-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-gold-400/40"
            />

            <div className="flex justify-end gap-2">
              {editingId && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setEditingId(null);
                    setComment("");
                    setRating(5);
                  }}
                >
                  Cancel
                </Button>
              )}
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Update Review" : "Submit Review"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Existing Reviews */}
      {loading ? (
        <Card className="flex items-center justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-800" />
        </Card>
      ) : reviews.length === 0 ? (
        <Card className="px-6 py-16 text-center">
          <MessageSquareText className="mx-auto h-10 w-10 text-ink-400" />
          <p className="mt-3 font-serif text-lg font-bold text-ink-900">
            No reviews submitted yet
          </p>
          <p className="mt-1 text-sm text-ink-500">
            Purchase a digital product to leave a verified review.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review._id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link
                    href={`/products/${review.productId}`}
                    className="font-serif text-lg font-bold text-ink-900 hover:text-emerald-800"
                  >
                    {review.productName}
                  </Link>
                  <div className="mt-1 flex items-center gap-1.5">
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
                    <span className="ml-1 text-xs text-ink-400">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingId(review._id);
                      setRating(review.rating);
                      setComment(review.comment);
                    }}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(review._id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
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
