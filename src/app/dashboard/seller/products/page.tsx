"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Archive,
  Edit3,
  ExternalLink,
  Loader2,
  Package,
  PlusSquare,
  Star,
  Trash2,
  X,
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

export default function SellerMyProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [editForm, setEditForm] = useState({
    name: "",
    shortDescription: "",
    price: "",
    discountPrice: "",
    versionNote: "",
  });

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : "";
      const res = await apiFetch<ApiResponse<Product[]>>(`/api/products/mine${qs}`);
      setProducts(res.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const openEditModal = (product: Product) => {
    setEditing(product);
    setEditForm({
      name: product.name,
      shortDescription: product.shortDescription,
      price: String(product.price),
      discountPrice:
        product.discountPrice !== null && product.discountPrice !== undefined
          ? String(product.discountPrice)
          : "",
      versionNote: "",
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    try {
      await apiFetch(`/api/products/${editing._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: editForm.name.trim(),
          shortDescription: editForm.shortDescription.trim(),
          price: Number(editForm.price),
          discountPrice: editForm.discountPrice.trim()
            ? Number(editForm.discountPrice)
            : null,
          versionNote: editForm.versionNote.trim() || undefined,
        }),
      });
      toast.success("Product updated. Important changes return to Pending review.");
      setEditing(null);
      await loadProducts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSavingEdit(false);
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
    if (!window.confirm("Delete this product? Products with orders will be archived.")) {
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
            My Products
          </h2>
          <p className="text-sm text-ink-500">
            Manage your submitted, approved, rejected, and archived digital products.
          </p>
        </div>
        <Link href="/dashboard/seller/products/add">
          <Button variant="primary">
            <PlusSquare className="h-4 w-4" />
            Add Product
          </Button>
        </Link>
      </div>

      {/* Status Filter Pills */}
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
            <h3 className="mt-4 font-serif text-xl font-bold text-ink-900">
              No products found
            </h3>
            <p className="mt-1 text-sm text-ink-500">
              Submit your first digital product to start earning on PixelMart.
            </p>
            <Link href="/dashboard/seller/products/add" className="mt-5 inline-block">
              <Button variant="primary">Add Your First Product</Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-100/70 text-xs font-semibold uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Sales</th>
                  <th className="px-4 py-3.5">Rating</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Created</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200/70">
                {products.map((product) => (
                  <tr key={product._id} className="align-top hover:bg-cream-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={product.thumbnail}
                          alt={product.name}
                          className="h-12 w-16 shrink-0 rounded-lg border border-cream-200 object-cover"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-ink-900">
                            {product.name}
                          </p>
                          <p className="text-xs text-ink-500">
                            {product.fileType} &bull; {product.fileSize}
                          </p>
                          {product.status === "rejected" && product.rejectionReason && (
                            <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs text-red-700">
                              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                              <span>
                                <strong>Rejection Reason:</strong>{" "}
                                {product.rejectionReason}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-ink-700">
                      {product.categoryName || product.category}
                    </td>
                    <td className="px-4 py-4">
                      {product.discountPrice ? (
                        <div>
                          <span className="font-bold text-ink-900">
                            {formatPrice(product.discountPrice)}
                          </span>
                          <span className="ml-1.5 text-xs text-ink-400 line-through">
                            {formatPrice(product.price)}
                          </span>
                        </div>
                      ) : (
                        <span className="font-bold text-ink-900">
                          {formatPrice(product.price)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 font-medium text-ink-900">
                      {product.totalSales}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-900">
                        <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                        {Number(product.rating || 0).toFixed(1)}
                      </span>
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
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/products/${product.slug}`}
                          title="View Details"
                          className="rounded-lg p-2 text-ink-500 hover:bg-sage-100 hover:text-emerald-800"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          title="Edit Product"
                          className="rounded-lg p-2 text-ink-500 hover:bg-gold-100 hover:text-emerald-900 cursor-pointer"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        {product.status !== "archived" && (
                          <button
                            type="button"
                            onClick={() => handleArchive(product._id)}
                            title="Archive"
                            className="rounded-lg p-2 text-ink-500 hover:bg-cream-200 hover:text-ink-900 cursor-pointer"
                          >
                            <Archive className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(product._id)}
                          title="Delete"
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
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

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-cream-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-ink-900">
                Edit Product
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1.5 text-ink-400 hover:bg-cream-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-ink-500">
              Updating core details (title, price) returns the listing to{" "}
              <strong>Pending</strong> status for Admin re-approval.
            </p>

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-700">
                  Product Name
                </label>
                <Input
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-700">
                  Short Description
                </label>
                <Input
                  value={editForm.shortDescription}
                  onChange={(e) =>
                    setEditForm({ ...editForm, shortDescription: e.target.value })
                  }
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-700">
                    Price ($)
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editForm.price}
                    onChange={(e) =>
                      setEditForm({ ...editForm, price: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-700">
                    Discount Price ($)
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editForm.discountPrice}
                    onChange={(e) =>
                      setEditForm({ ...editForm, discountPrice: e.target.value })
                    }
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-700">
                  Update Note (notifies buyers of new version)
                </label>
                <Input
                  value={editForm.versionNote}
                  onChange={(e) =>
                    setEditForm({ ...editForm, versionNote: e.target.value })
                  }
                  placeholder="e.g. Added dark mode components and Next.js 15 support"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={savingEdit}>
                  {savingEdit ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
