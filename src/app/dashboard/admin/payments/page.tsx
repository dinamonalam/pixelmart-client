"use client";

import { useCallback, useEffect, useState } from "react";
import { CreditCard, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { ApiResponse } from "@/types";

interface PaymentRecord {
  orderId: string;
  orderNumber: string;
  buyerName: string;
  buyerEmail: string;
  gateway: string;
  transactionId: string | null;
  stripeSessionId: string | null;
  amount: number;
  currency: string;
  paymentStatus: string;
  rawStatus: string;
  validatedAt: string | null;
  createdAt: string;
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1, pageSize: 15 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (status) qs.set("status", status);
      qs.set("page", String(page));
      qs.set("pageSize", "15");
      const res = await apiFetch<ApiResponse<PaymentRecord[]>>(
        `/api/admin/payments?${qs.toString()}`
      );
      setPayments(res.data || []);
      setMeta({
        total: res.meta?.total ?? 0,
        page: res.meta?.page ?? page,
        totalPages: res.meta?.totalPages ?? 1,
        pageSize: res.meta?.pageSize ?? 15,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load payments.");
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-ink-900">
          Payment Management
        </h2>
        <p className="text-sm text-ink-500">
          Audit gateway validation metadata without exposing sensitive card or
          credential details.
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
            placeholder="Search by Transaction ID or Order..."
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
        ) : payments.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <CreditCard className="mx-auto h-10 w-10 text-ink-400" />
            <p className="mt-3 font-serif text-lg font-bold text-ink-900">
              No payment records found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-100/70 text-xs font-semibold uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-4 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Buyer</th>
                  <th className="px-4 py-3.5">Gateway</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Validation Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200/70">
                {payments.map((p) => (
                  <tr key={p.orderId} className="hover:bg-cream-50/70">
                    <td className="px-5 py-4 font-mono text-xs text-ink-900">
                      {p.transactionId || "—"}
                    </td>
                    <td className="px-4 py-4 font-mono text-xs font-semibold text-emerald-900">
                      {p.orderNumber}
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-ink-900">{p.buyerName}</p>
                      <p className="text-xs text-ink-500">{p.buyerEmail}</p>
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold uppercase text-ink-700">
                      {p.gateway}
                    </td>
                    <td className="px-4 py-4 font-semibold text-ink-900">
                      {formatPrice(p.amount)}
                    </td>
                    <td className="px-4 py-4">
                      <Badge
                        variant={
                          p.paymentStatus === "paid"
                            ? "success"
                            : p.paymentStatus === "pending"
                            ? "warning"
                            : "danger"
                        }
                      >
                        {p.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-ink-500">
                      {p.validatedAt
                        ? new Date(p.validatedAt).toLocaleString()
                        : "Pending"}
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
    </div>
  );
}
