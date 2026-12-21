"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Eye, Loader2, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { API_BASE_URL, apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { ApiResponse } from "@/types";

interface OrderItem {
  productId: string;
  productSlug: string;
  productName: string;
  thumbnail: string;
  fileType: string;
  fileSize: string;
  unitPrice: number;
  downloadCount?: number;
}

interface OrderRecord {
  _id: string;
  orderNumber: string;
  createdAt: string;
  paidAt?: string;
  subtotal: number;
  discountAmount: number;
  couponCode?: string | null;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  payment?: {
    gateway?: string;
    transactionId?: string | null;
    validatedAt?: string | null;
  };
  items: OrderItem[];
}

export default function BuyerPurchasesPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<OrderRecord | null>(null);

  useEffect(() => {
    apiFetch<ApiResponse<OrderRecord[]>>("/api/orders/mine")
      .then((res) => setOrders(res.data || []))
      .catch((err) =>
        toast.error(err instanceof Error ? err.message : "Failed to load orders.")
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-ink-900">
          My Purchases & Downloads
        </h2>
        <p className="text-sm text-ink-500">
          View order receipts, transaction details, and securely download paid
          digital products.
        </p>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-emerald-800" />
          </div>
        ) : orders.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-ink-400" />
            <p className="mt-3 font-serif text-lg font-bold text-ink-900">
              No purchases yet
            </p>
            <p className="mt-1 text-sm text-ink-500">
              Browse the catalog to discover premium digital assets.
            </p>
            <Link href="/explore" className="mt-5 inline-block">
              <Button variant="primary">Explore Products</Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-100/70 text-xs font-semibold uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Purchase Date</th>
                  <th className="px-4 py-3.5">Purchased Products</th>
                  <th className="px-4 py-3.5">Total Amount</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Order Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200/70">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-cream-50/70">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-emerald-900">
                      {order.orderNumber}
                    </td>
                    <td className="px-4 py-4 text-xs text-ink-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-ink-900">
                        {order.items?.[0]?.productName}
                      </p>
                      {order.items.length > 1 && (
                        <p className="text-xs text-ink-500">
                          +{order.items.length - 1} more item
                          {order.items.length - 1 === 1 ? "" : "s"}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4 font-semibold text-ink-900">
                      {formatPrice(order.totalAmount)}
                    </td>
                    <td className="px-4 py-4">
                      <Badge
                        variant={
                          order.paymentStatus === "paid"
                            ? "success"
                            : order.paymentStatus === "pending"
                            ? "warning"
                            : "danger"
                        }
                      >
                        {order.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant="default">{order.orderStatus}</Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelected(order)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-cream-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-cream-200 pb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-gold-600">
                  {selected.orderNumber}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-bold text-ink-900">
                  Order Details
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-ink-500 hover:bg-cream-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-cream-50 p-4 text-xs sm:grid-cols-3">
              <div>
                <p className="text-ink-500">Payment Gateway</p>
                <p className="mt-0.5 font-semibold uppercase text-ink-900">
                  {selected.payment?.gateway || "stripe"}
                </p>
              </div>
              <div>
                <p className="text-ink-500">Transaction ID</p>
                <p className="mt-0.5 break-all font-mono font-semibold text-ink-900">
                  {selected.payment?.transactionId || "—"}
                </p>
              </div>
              <div>
                <p className="text-ink-500">Payment Date</p>
                <p className="mt-0.5 font-semibold text-ink-900">
                  {selected.paidAt
                    ? new Date(selected.paidAt).toLocaleString()
                    : "Not paid"}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {selected.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cream-200 p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.thumbnail}
                      alt={item.productName}
                      className="h-14 w-20 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.productSlug}`}
                        className="truncate font-semibold text-ink-900 hover:text-emerald-800 hover:underline"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-xs text-ink-500">
                        {item.fileType} • {item.fileSize} • {formatPrice(item.unitPrice)}
                      </p>
                    </div>
                  </div>
                  {selected.paymentStatus === "paid" && (
                    <a
                      href={`${API_BASE_URL}/api/downloads/${item.productId}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Button variant="primary" size="sm">
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </Button>
                    </a>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-1.5 border-t border-cream-200 pt-4 text-sm">
              <div className="flex justify-between text-ink-600">
                <span>Subtotal</span>
                <span>{formatPrice(selected.subtotal)}</span>
              </div>
              {selected.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>
                    Discount {selected.couponCode ? `(${selected.couponCode})` : ""}
                  </span>
                  <span>-{formatPrice(selected.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-ink-900 pt-1">
                <span>Total Paid</span>
                <span>{formatPrice(selected.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
