"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Archive,
  CheckCircle2,
  Eye,
  Loader2,
  Package,
  Search,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { ApiResponse, Product, ProductStatus } from "@/types";

const STATUS_BADGE: Record<ProductStatus, "warning" | "success" | "danger" | "outline"> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
  archived: "outline",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState<Product | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Product | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      if (search.trim()) params.set("search", search.trim());
      const res = await apiFetch<ApiResponse<Product[]>>(
        `/api/products/admin?${params.toString()}`
      );
      setProducts(res.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load catalog.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const handleApprove = async (id: string) => {
    setActionLoading(true);
    try {
      await apiFetch(`/api/products/${id}/approve`, { method: "PATCH" });
      toast.success("Product approved and published!");
      await loadProducts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Approval failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    if (rejectReason.trim().length < 5) {
      toast.error("Please provide a rejection reason (minimum 5 characters).");
      return;
    }
    setActionLoading(true);
    try {
      await apiFetch(`/api/products/${rejectTarget._id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ reason: rejectReason.trim() }),
      });
      toast.success("Product rejected with reason saved for the Seller.");
      setRejectTarget(null);
      setRejectReason("");
      await loadProducts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Rejection failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleArchive = async (id: string) => {
    try {
      await apiFetch(`/api/products/${id}/archive`, { method: "PATCH" });
      toast.success("Product archived.");
      await loadProducts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Archive failed.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this product permanently (or archive if purchased)?")) {
      return;
    }
    try {
      const res = await apiFetch<ApiResponse<unknown>>(`/api/products/${id}`, {
        method: "DELETE",
      });
      toast.success(res.message || "Product removed.");
      await loadProducts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-ink-900">
            Product Management
          </h2>
          <p className="text-sm text-ink-500">
            Review Seller submissions, approve quality assets, or reject with feedback.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product or seller..."
            className="pl-10"
          />
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: "All", value: "" },
          { label: "Pending", value: "pending" },
          { label: "Approved", value: "approved" },
          { label: "Rejected", value: "rejected" },
          { label: "Archived", value: "archived" },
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
        ) : products.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Package className="mx-auto h-10 w-10 text-ink-400" />
            <p className="mt-3 font-serif text-lg font-bold text-ink-900">
              No matching products
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-100/70 text-xs font-semibold uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Seller</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200/70">
                {products.map((product) => (
                  <tr key={product._id} className="hover:bg-cream-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={product.thumbnail}
                          alt={product.name}
                          className="h-11 w-16 shrink-0 rounded-lg border border-cream-200 object-cover"
                        />
                        <div>
                          <p className="font-semibold text-ink-900">{product.name}</p>
                          <p className="text-xs text-ink-500">
                            {product.fileType} &bull; {product.fileSize}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-ink-700">{product.sellerName}</td>
                    <td className="px-4 py-4 text-ink-700">
                      {product.categoryName || product.category}
                    </td>
                    <td className="px-4 py-4 font-semibold text-ink-900">
                      {formatPrice(product.discountPrice ?? product.price)}
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={STATUS_BADGE[product.status]} className="capitalize">
                        {product.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-xs text-ink-500">
                      {new Date(product.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setPreview(product)}
                          title="Preview"
                          className="rounded-lg p-2 text-ink-500 hover:bg-cream-200 cursor-pointer"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {product.status !== "approved" && (
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => handleApprove(product._id)}
                            title="Approve"
                            className="rounded-lg p-2 text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                        {product.status !== "rejected" && (
                          <button
                            type="button"
                            onClick={() => {
                              setRejectTarget(product);
                              setRejectReason(product.rejectionReason || "");
                            }}
                            title="Reject"
                            className="rounded-lg p-2 text-amber-600 hover:bg-amber-50 cursor-pointer"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        )}
                        {product.status !== "archived" && (
                          <button
                            type="button"
                            onClick={() => handleArchive(product._id)}
                            title="Archive"
                            className="rounded-lg p-2 text-ink-500 hover:bg-cream-200 cursor-pointer"
                          >
                            <Archive className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(product._id)}
                          title="Delete"
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Preview Modal */}
      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-cream-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge variant={STATUS_BADGE[preview.status]} className="capitalize">
                  {preview.status}
                </Badge>
                <h3 className="mt-2 font-serif text-2xl font-bold text-ink-900">
                  {preview.name}
                </h3>
                <p className="text-xs text-ink-500">
                  By {preview.sellerName} &bull; {preview.categoryName || preview.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="rounded-lg p-1.5 text-ink-400 hover:bg-cream-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview.thumbnail}
              alt={preview.name}
              className="mt-4 h-56 w-full rounded-2xl border border-cream-200 object-cover"
            />
            <p className="mt-4 text-sm font-medium text-ink-900">
              {preview.shortDescription}
            </p>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-600">
              {preview.description}
            </p>
            {preview.rejectionReason && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <strong>Rejection Reason:</strong> {preview.rejectionReason}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reject Modal (reason required) */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-cream-200 bg-white p-6 shadow-2xl">
            <h3 className="font-serif text-xl font-bold text-ink-900">
              Reject Product
            </h3>
            <p className="mt-1 text-xs text-ink-500">
              Provide a clear reason for rejecting <strong>{rejectTarget.name}</strong>.
              This message will be shown to the Seller.
            </p>
            <form onSubmit={handleRejectSubmit} className="mt-4 space-y-4">
              <textarea
                rows={4}
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Thumbnail resolution is low and preview screenshots are missing."
                className="w-full rounded-xl border border-cream-200 bg-white px-4 py-3 text-sm text-ink-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-gold-400/40"
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setRejectTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="danger" disabled={actionLoading}>
                  {actionLoading ? "Rejecting..." : "Confirm Rejection"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
