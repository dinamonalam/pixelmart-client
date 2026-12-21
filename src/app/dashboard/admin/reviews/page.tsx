"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, MessageSquareText, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import type { ApiResponse, Review } from "@/types";

interface AdminReview extends Review {
  isRemoved?: boolean;
  moderationReason?: string;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [target, setTarget] = useState<AdminReview | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : "";
      const res = await apiFetch<ApiResponse<AdminReview[]>>(
        `/api/reviews/admin${qs}`
      );
      setReviews(res.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load reviews.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  const handleRemove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!target) return;
    if (reason.trim().length < 5) {
      toast.error("Moderation reason is required (min 5 characters).");
      return;
    }
    setBusy(true);
    try {
      await apiFetch(`/api/reviews/${target._id}/remove`, {
        method: "PATCH",
        body: JSON.stringify({ reason: reason.trim() }),
      });
      toast.success("Review removed and moderation reason saved.");
      setTarget(null);
      setReason("");
      await loadReviews();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Removal failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-ink-900">
          Review Management
        </h2>
        <p className="text-sm text-ink-500">
          Moderate customer reviews across the marketplace with audit reasons.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { label: "All", value: "" },
          { label: "Visible", value: "visible" },
          { label: "Removed", value: "removed" },
        ].map((tab) => (
          <button
            key={tab.value || "all"}
            type="button"
            onClick={() => setStatusFilter(tab.value)}
            className={
              statusFilter === tab.value
                ? "rounded-full bg-emerald-800 px-4 py-1.5 text-xs font-semibold text-gold-300 cursor-pointer"
                : "rounded-full border border-cream-200 bg-white px-4 py-1.5 text-xs font-medium text-ink-700 hover:bg-sage-100 cursor-pointer"
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-emerald-800" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <MessageSquareText className="mx-auto h-10 w-10 text-ink-400" />
            <p className="mt-3 font-serif text-lg font-bold text-ink-900">
              No reviews found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-100/70 text-xs font-semibold uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-5 py-3.5">Reviewer</th>
                  <th className="px-4 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Rating</th>
                  <th className="px-4 py-3.5">Comment</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200/70">
                {reviews.map((review) => (
                  <tr key={review._id} className="align-top hover:bg-cream-50/70">
                    <td className="px-5 py-4 font-semibold text-ink-900">
                      {review.buyerName}
                    </td>
                    <td className="px-4 py-4 text-ink-700">
                      {review.productName || review.productId}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                        {review.rating}
                      </span>
                    </td>
                    <td className="max-w-sm px-4 py-4">
                      <p className="text-ink-700">{review.comment}</p>
                      {review.isRemoved && (
                        <div className="mt-1.5">
                          <Badge variant="danger">Removed</Badge>
                          <p className="mt-1 text-xs text-red-600">
                            Reason: {review.moderationReason}
                          </p>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs text-ink-500">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      {!review.isRemoved && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => {
                            setTarget(review);
                            setReason("");
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {target && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-cream-200 bg-white p-6 shadow-2xl">
            <h3 className="font-serif text-xl font-bold text-ink-900">
              Remove Violating Review
            </h3>
            <p className="mt-1 text-xs text-ink-500">
              Provide a moderation reason for removing{" "}
              <strong>{target.buyerName}</strong>&apos;s review.
            </p>
            <form onSubmit={handleRemove} className="mt-4 space-y-4">
              <textarea
                rows={4}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Contains spam links / abusive language violating community guidelines."
                className="w-full rounded-xl border border-cream-200 bg-white px-4 py-3 text-sm text-ink-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-gold-400/40"
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="danger" disabled={busy}>
                  {busy ? "Removing..." : "Confirm Removal"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
