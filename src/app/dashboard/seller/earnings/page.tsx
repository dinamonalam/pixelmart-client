"use client";

import { useEffect, useState } from "react";
import { DollarSign, Loader2, Percent, TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { ApiResponse } from "@/types";

interface EarningsData {
  summary: {
    commissionRate: number;
    sellerRate: number;
    totalItemsSold: number;
    grossSales: number;
    platformCommission: number;
    netEarnings: number;
  };
  monthlyEarnings: Array<{
    month: string;
    grossSales: number;
    commission: number;
    netEarnings: number;
  }>;
  history: Array<{
    orderId: string;
    orderNumber: string;
    transactionId?: string | null;
    date: string;
    productName: string;
    quantity: number;
    grossSale: number;
    commission: number;
    netEarnings: number;
  }>;
}

export default function SellerEarningsPage() {
  const [data, setData] = useState<EarningsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<ApiResponse<EarningsData>>("/api/dashboard/seller/earnings")
      .then((res) => setData(res.data))
      .catch((err) =>
        toast.error(
          err instanceof Error ? err.message : "Failed to load earnings."
        )
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-800" />
      </div>
    );
  }

  const summary = data?.summary || {
    commissionRate: 0.1,
    sellerRate: 0.9,
    totalItemsSold: 0,
    grossSales: 0,
    platformCommission: 0,
    netEarnings: 0,
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-ink-900">
          Earnings & Commission Report
        </h2>
        <p className="text-sm text-ink-500">
          Transparent 90% creator payout calculation from verified paid orders
          (10% platform commission).
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-ink-500">Total Gross Sales</p>
              <p className="mt-2 font-serif text-3xl font-bold text-ink-900">
                {formatPrice(summary.grossSales)}
              </p>
              <p className="mt-1 text-xs text-ink-500">
                {summary.totalItemsSold} paid item{summary.totalItemsSold === 1 ? "" : "s"} sold
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-100 text-emerald-800">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-ink-500">
                Platform Commission (10%)
              </p>
              <p className="mt-2 font-serif text-3xl font-bold text-red-700">
                -{formatPrice(summary.platformCommission)}
              </p>
              <p className="mt-1 text-xs text-ink-500">Covers hosting & payment checks</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Percent className="h-5 w-5" />
            </div>
          </div>
        </Card>

        <Card className="border-emerald-800 bg-emerald-900 p-5 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-cream-100/75">
                Estimated Net Earnings (90%)
              </p>
              <p className="mt-2 font-serif text-3xl font-bold text-gold-400">
                {formatPrice(summary.netEarnings)}
              </p>
              <p className="mt-1 text-xs text-cream-100/70">Reporting only (no auto payout)</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-gold-400">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
        </Card>
      </div>

      {/* Monthly Earnings Trend */}
      <Card className="p-6">
        <h3 className="font-serif text-xl font-bold text-ink-900">
          Net Earnings Trend (Last 6 Months)
        </h3>
        <div className="mt-5 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data?.monthlyEarnings || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e2d9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#5c665f" }} />
              <YAxis tick={{ fontSize: 12, fill: "#5c665f" }} />
              <Tooltip
                formatter={(value: unknown, name: unknown) => [
                  formatPrice(Number(value || 0)),
                  String(name),
                ]}
              />
              <Area
                type="monotone"
                dataKey="grossSales"
                name="Gross Sales"
                stroke="#0f3d2e"
                fill="#d8e5de"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="netEarnings"
                name="Net Earnings (90%)"
                stroke="#b8921f"
                fill="#f5e6b3"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Earnings History Table */}
      <Card className="overflow-hidden">
        <div className="border-b border-cream-200 px-5 py-4">
          <h3 className="font-serif text-lg font-bold text-ink-900">
            Verified Earnings History
          </h3>
        </div>
        {!data?.history?.length ? (
          <p className="px-6 py-12 text-center text-sm text-ink-500">
            Earnings entries will appear after verified customer purchases.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-100/70 text-xs font-semibold uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3 text-right">Gross</th>
                  <th className="px-4 py-3 text-right">Fee (10%)</th>
                  <th className="px-5 py-3 text-right">Net (90%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200/70">
                {data.history.map((row, idx) => (
                  <tr key={`${row.orderId}-${idx}`}>
                    <td className="px-5 py-3.5 text-xs text-ink-500">
                      {new Date(row.date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-emerald-900">
                      {row.orderNumber}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-ink-900">
                      {row.productName}
                    </td>
                    <td className="px-4 py-3.5 text-right">{formatPrice(row.grossSale)}</td>
                    <td className="px-4 py-3.5 text-right text-red-600">
                      -{formatPrice(row.commission)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-emerald-800">
                      {formatPrice(row.netEarnings)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
