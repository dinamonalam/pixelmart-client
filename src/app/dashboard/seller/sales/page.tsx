"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { Pagination } from "@/components/shared/pagination";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { ApiResponse } from "@/types";

interface SellerSaleItem {
  orderId: string;
  orderNumber: string;
  purchaseDate: string;
  buyerName: string;
  productId: string;
  productName: string;
  thumbnail: string;
  quantity: number;
  grossSale: number;
  commission: number;
  netEarnings: number;
}

export default function SellerSalesPage() {
  const [sales, setSales] = useState<SellerSaleItem[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1, pageSize: 15 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadSales = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<ApiResponse<SellerSaleItem[]>>(
        `/api/dashboard/seller/sales?page=${page}&pageSize=15`
      );
      setSales(res.data || []);
      setMeta({
        total: res.meta?.total ?? 0,
        page: res.meta?.page ?? page,
        totalPages: res.meta?.totalPages ?? 1,
        pageSize: res.meta?.pageSize ?? 15,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load sales.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadSales();
  }, [loadSales]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-ink-900">
          Sales History
        </h2>
        <p className="text-sm text-ink-500">
          Verified paid order items for your products with automatic 10%
          commission and 90% net earnings breakdown.
        </p>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-emerald-800" />
          </div>
        ) : sales.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <TrendingUp className="mx-auto h-10 w-10 text-ink-400" />
            <p className="mt-3 font-serif text-lg font-bold text-ink-900">
              No sales yet
            </p>
            <p className="mt-1 text-sm text-ink-500">
              Once buyers purchase your approved products, every verified sale
              will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-100/70 text-xs font-semibold uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Purchase Date</th>
                  <th className="px-4 py-3.5 text-center">Qty</th>
                  <th className="px-4 py-3.5 text-right">Gross Sale</th>
                  <th className="px-4 py-3.5 text-right">Commission (10%)</th>
                  <th className="px-5 py-3.5 text-right">Net Earnings (90%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200/70">
                {sales.map((item, idx) => (
                  <tr
                    key={`${item.orderId}-${item.productId}-${idx}`}
                    className="hover:bg-cream-50/70"
                  >
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-emerald-900">
                      {item.orderNumber}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.thumbnail}
                          alt={item.productName}
                          className="h-10 w-14 rounded-lg object-cover"
                        />
                        <span className="font-medium text-ink-900">
                          {item.productName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs text-ink-500">
                      {new Date(item.purchaseDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4 text-center text-ink-700">
                      {item.quantity}
                    </td>
                    <td className="px-4 py-4 text-right font-medium text-ink-900">
                      {formatPrice(item.grossSale)}
                    </td>
                    <td className="px-4 py-4 text-right text-red-600">
                      -{formatPrice(item.commission)}
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-emerald-800">
                      {formatPrice(item.netEarnings)}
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
