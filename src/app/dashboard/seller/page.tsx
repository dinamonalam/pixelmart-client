"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  DollarSign,
  Loader2,
  Package,
  PlusSquare,
  Star,
  TrendingUp,
  XCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { ApiResponse } from "@/types";

interface SellerOverviewData {
  stats: {
    totalProducts: number;
    approvedProducts: number;
    pendingProducts: number;
    rejectedProducts: number;
    totalSales: number;
    grossSales: number;
    platformCommission: number;
    netEarnings: number;
    avgProductRating: number;
  };
  monthlyStats: Array<{
    month: string;
    sales: number;
    gross: number;
    earnings: number;
  }>;
  bestSellingProducts: Array<{
    _id: string;
    name: string;
    slug: string;
    categoryName?: string;
    thumbnail: string;
    price: number;
    discountPrice?: number | null;
    totalSales: number;
    rating: number;
    status: string;
  }>;
}

export default function SellerDashboardPage() {
  const [data, setData] = useState<SellerOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<ApiResponse<SellerOverviewData>>("/api/dashboard/seller")
      .then((res) => setData(res.data))
      .catch((err) =>
        toast.error(
          err instanceof Error ? err.message : "Failed to load seller overview."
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

  const s = data?.stats || {
    totalProducts: 0,
    approvedProducts: 0,
    pendingProducts: 0,
    rejectedProducts: 0,
    totalSales: 0,
    grossSales: 0,
    platformCommission: 0,
    netEarnings: 0,
    avgProductRating: 0,
  };

  const productCards = [
    { label: "Total Products", value: s.totalProducts, icon: Package, tone: "bg-sage-100 text-emerald-800" },
    { label: "Approved", value: s.approvedProducts, icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-700" },
    { label: "Pending Review", value: s.pendingProducts, icon: Clock, tone: "bg-amber-50 text-amber-700" },
    { label: "Rejected", value: s.rejectedProducts, icon: XCircle, tone: "bg-red-50 text-red-700" },
  ];

  const perfCards = [
    { label: "Total Sales", value: String(s.totalSales), icon: TrendingUp },
    { label: "Estimated Net Earnings (90%)", value: formatPrice(s.netEarnings), icon: DollarSign },
    { label: "Average Rating", value: s.avgProductRating ? `${s.avgProductRating} / 5` : "No ratings", icon: Star },
  ];

  return (
    <div className="space-y-6">
      {/* Header action strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-ink-900">
            Seller Overview
          </h2>
          <p className="text-sm text-ink-500">
            Live product performance, sales volume, and net earnings from MongoDB.
          </p>
        </div>
        <Link href="/dashboard/seller/products/add">
          <Button variant="primary">
            <PlusSquare className="h-4 w-4" />
            Add New Product
          </Button>
        </Link>
      </div>

      {/* Product status KPIs */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {productCards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-ink-500">{c.label}</p>
                  <p className="mt-1.5 font-serif text-3xl font-bold text-ink-900">
                    {c.value}
                  </p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${c.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Performance KPIs */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {perfCards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="bg-emerald-900 p-5 text-white border-emerald-800">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-cream-100/75">{c.label}</p>
                  <p className="mt-1.5 font-serif text-3xl font-bold text-gold-400">
                    {c.value}
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-gold-400">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Chart + Best Selling Products */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="p-6 xl:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-xl font-bold text-ink-900">
                Monthly Sales & Earnings
              </h3>
              <p className="text-xs text-ink-500">
                Last 6 months of verified paid orders (USD).
              </p>
            </div>
            <Link href="/dashboard/seller/earnings">
              <Button variant="outline" size="sm">
                Earnings
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.monthlyStats || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e2d9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#5c665f" }} />
                <YAxis tick={{ fontSize: 12, fill: "#5c665f" }} />
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [
                    formatPrice(Number(value || 0)),
                    String(name),
                  ]}
                />
                <Legend />
                <Bar dataKey="gross" name="Gross Sales" fill="#0f3d2e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="earnings" name="Net Earnings (90%)" fill="#d4af37" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 xl:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-xl font-bold text-ink-900">
                Best-Selling Products
              </h3>
              <p className="text-xs text-ink-500">Ranked by verified sales count.</p>
            </div>
            <Link href="/dashboard/seller/products">
              <Button variant="outline" size="sm">
                All Products
              </Button>
            </Link>
          </div>

          {!data?.bestSellingProducts?.length ? (
            <p className="mt-6 rounded-2xl border border-dashed border-sage-200 bg-cream-50 px-5 py-12 text-center text-sm text-ink-500">
              Publish your first product to track best-sellers here.
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              {data.bestSellingProducts.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center gap-3 rounded-2xl border border-cream-200/80 bg-cream-50/70 p-3"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.thumbnail}
                    alt={p.name}
                    className="h-12 w-16 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink-900">
                      {p.name}
                    </p>
                    <p className="text-[11px] text-ink-500">
                      {p.totalSales || 0} sales • {formatPrice(p.discountPrice ?? p.price)}
                    </p>
                  </div>
                  <Badge
                    variant={
                      p.status === "approved"
                        ? "success"
                        : p.status === "pending"
                        ? "warning"
                        : "danger"
                    }
                  >
                    {p.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
