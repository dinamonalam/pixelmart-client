"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, Loader2, Search, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { ApiResponse } from "@/types";

interface AdminOrder {
  _id: string;
  orderNumber: string;
  buyerName: string;
  buyerEmail: string;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  payment?: {
    gateway?: string;
    transactionId?: string | null;
    validatedAt?: string | null;
  };
  items: Array<{
    productId: string;
    productName: string;
    unitPrice: number;
    sellerName: string;
  }>;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1, pageSize: 15 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<AdminOrder | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (status) qs.set("status", status);
      qs.set("page", String(page));
      qs.set("pageSize", "15");
      const res = await apiFetch<ApiResponse<AdminOrder[]>>(
        `/api/admin/orders?${qs.toString()}`
      );
      setOrders(res.data || []);
      setMeta({
        total: res.meta?.total ?? 0,
        page: res.meta?.page ?? page,
        totalPages: res.meta?.totalPages ?? 1,
        pageSize: res.meta?.pageSize ?? 15,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-ink-900">
          Order Management
        </h2>
        <p className="text-sm text-ink-500">
          Monitor all marketplace orders. Unverified orders can never be manually
          marked as paid by administrators.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <Input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search Order ID or Buyer Email..."
            className="pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { label: "All", value: "" },
            { label: "Paid", value: "paid" },
            { label: "Pending", value: "pending" },
            { label: "Failed", value: "failed" },
            { label: "Cancelled", value: "cancelled" },
          ].map((tab) => (
            <button
              key={tab.value || "all"}
              type="button"
              onClick={() => {
                setPage(1);
                setStatus(tab.value);
              }}
              className={
                status === tab.value
                  ? "rounded-full bg-emerald-800 px-4 py-1.5 text-xs font-semibold text-gold-300 cursor-pointer"
                  : "rounded-full border border-cream-200 bg-white px-4 py-1.5 text-xs font-medium text-ink-700 hover:bg-sage-100 cursor-pointer"
              }
            >
              {tab.label}
            </button>
          ))}
        </div>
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
              No orders found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-100/70 text-xs font-semibold uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Buyer</th>
                  <th className="px-4 py-3.5">Products</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200/70">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-cream-50/70">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-emerald-900">
                      {order.orderNumber}
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-ink-900">{order.buyerName}</p>
                      <p className="text-xs text-ink-500">{order.buyerEmail}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-ink-700">
                      {order.items?.length || 0} item
                      {(order.items?.length || 0) === 1 ? "" : "s"}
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
                    <td className="px-4 py-4 text-xs text-ink-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button variant="outline" size="sm" onClick={() => setSelected(order)}>
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {meta.totalPages > 1 && (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          pageSize={meta.pageSize}
          onPageChange={setPage}
        />
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-cream-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-cream-200 pb-3">
              <div>
                <p className="font-mono text-xs font-semibold text-gold-600">
                  {selected.orderNumber}
                </p>
                <h3 className="font-serif text-xl font-bold text-ink-900">
                  Order Audit Details
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-ink-500 hover:bg-cream-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <p><span className="text-ink-500">Buyer:</span> {selected.buyerName} ({selected.buyerEmail})</p>
              <p><span className="text-ink-500">Gateway:</span> <span className="uppercase">{selected.payment?.gateway || "stripe"}</span></p>
              <p><span className="text-ink-500">Transaction ID:</span> <span className="font-mono text-xs">{selected.payment?.transactionId || "Not verified"}</span></p>
              <p><span className="text-ink-500">Payment Status:</span> <Badge variant={selected.paymentStatus === "paid" ? "success" : "warning"}>{selected.paymentStatus}</Badge></p>
            </div>
            <div className="mt-4 space-y-2 border-t border-cream-200 pt-4">
              {selected.items.map((item) => (
                <div key={item.productId} className="flex justify-between text-sm">
                  <div>
                    <p className="font-medium text-ink-900">{item.productName}</p>
                    <p className="text-xs text-ink-500">Seller: {item.sellerName}</p>
                  </div>
                  <span className="font-semibold">{formatPrice(item.unitPrice)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-cream-200 pt-2 font-bold text-ink-900">
                <span>Total</span>
                <span>{formatPrice(selected.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
