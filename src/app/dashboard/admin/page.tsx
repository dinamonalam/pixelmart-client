"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  DollarSign,
  Loader2,
  Package,
  ShoppingBag,
  Store,
  UserCheck,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { ApiResponse } from "@/types";

interface AdminOverviewData {
  stats: {
    totalUsers: number;
    totalSellers: number;
    totalBuyers: number;
    totalAdmins: number;
    blockedUsers: number;
    totalProducts: number;
    approvedProducts: number;
    pendingProductApprovals: number;
    pendingSellerApprovals: number;
    pendingApprovals: number;
    totalOrders: number;
    paidOrders: number;
    grossRevenue: number;
    platformCommission: number;
  };
  monthlySales: Array<{ month: string; orders: number; revenue: number }>;
  monthlyRegistrations: Array<{ month: string; users: number }>;
  categoryDistribution: Array<{ category: string; count: number }>;
}

const PIE_COLORS = [
  "#0f3d2e",
  "#d4af37",
  "#1f6a50",
  "#8f6f18",
  "#4f8a74",
  "#c6a34f",
  "#7ca395",
];

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<ApiResponse<AdminOverviewData>>("/api/admin/overview")
      .then((res) => setData(res.data))
      .catch((err) =>
        toast.error(
          err instanceof Error ? err.message : "Failed to load admin analytics."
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
    totalUsers: 0,
    totalSellers: 0,
    totalBuyers: 0,
    totalAdmins: 0,
    blockedUsers: 0,
    totalProducts: 0,
    approvedProducts: 0,
    pendingProductApprovals: 0,
    pendingSellerApprovals: 0,
    pendingApprovals: 0,
    totalOrders: 0,
    paidOrders: 0,
    grossRevenue: 0,
    platformCommission: 0,
  };

  const kpis = [
    { label: "Total Users", value: s.totalUsers, icon: Users, tone: "bg-sage-100 text-emerald-800" },
    { label: "Total Sellers", value: s.totalSellers, icon: Store, tone: "bg-gold-100 text-gold-700" },
    { label: "Total Buyers", value: s.totalBuyers, icon: UserCheck, tone: "bg-sage-100 text-emerald-800" },
    { label: "Total Products", value: s.totalProducts, icon: Package, tone: "bg-gold-100 text-gold-700" },
    { label: "Pending Approvals", value: s.pendingApprovals, icon: Clock, tone: "bg-amber-50 text-amber-700" },
    { label: "Total Orders", value: s.totalOrders, icon: ShoppingBag, tone: "bg-sage-100 text-emerald-800" },
  ];

  return (
    <div className="space-y-6">
      {/* Revenue Hero Banner */}
      <Card className="border-emerald-800 bg-pixel-emerald p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
              Verified Platform Revenue
            </p>
            <p className="mt-2 font-serif text-4xl font-bold text-white">
              {formatPrice(s.grossRevenue)}
            </p>
            <p className="mt-1 text-xs text-cream-100/80">
              Estimated 10% platform commission:{" "}
              <span className="font-semibold text-gold-400">
                {formatPrice(s.platformCommission)}
              </span>{" "}
              • {s.paidOrders} verified paid orders
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/dashboard/admin/sellers">
              <Button variant="primary" size="sm">
                Seller Queue ({s.pendingSellerApprovals})
              </Button>
            </Link>
            <Link href="/dashboard/admin/products">
              <Button variant="outlineLight" size="sm">
                Product Queue ({s.pendingProductApprovals})
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="p-4">
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${item.tone}`}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-3 text-xs font-medium text-ink-500">{item.label}</p>
              <p className="mt-1 font-serif text-2xl font-bold text-ink-900">
                {item.value}
              </p>
            </Card>
          );
        })}
      </div>

      {/* Charts Row 1: Monthly Sales & Revenue + User Registrations */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="p-6 xl:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-bold text-ink-900">
                Monthly Sales & Revenue
              </h2>
              <p className="text-xs text-ink-500">
                Verified paid revenue aggregated across the last 6 months.
              </p>
            </div>
            <DollarSign className="h-5 w-5 text-gold-600" />
          </div>
          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.monthlySales || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e2d9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#5c665f" }} />
                <YAxis tick={{ fontSize: 12, fill: "#5c665f" }} />
                <Tooltip
                  formatter={(value: unknown, name: unknown) =>
                    String(name) === "Revenue ($)"
                      ? [formatPrice(Number(value || 0)), String(name)]
                      : [Number(value || 0), String(name)]
                  }
                />
                <Legend />
                <Bar dataKey="revenue" name="Revenue ($)" fill="#0f3d2e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="orders" name="Paid Orders" fill="#d4af37" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 xl:col-span-5">
          <h2 className="font-serif text-xl font-bold text-ink-900">
            User Registration Growth
          </h2>
          <p className="text-xs text-ink-500">
            New accounts registered over the last 6 months.
          </p>
          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.monthlyRegistrations || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e2d9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#5c665f" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#5c665f" }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="users"
                  name="Registrations"
                  stroke="#0f3d2e"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#d4af37", stroke: "#0f3d2e", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Category Distribution */}
      <Card className="p-6">
        <h2 className="font-serif text-xl font-bold text-ink-900">
          Product Category Distribution
        </h2>
        <p className="text-xs text-ink-500">
          Active non-archived products grouped by category in MongoDB.
        </p>

        {!data?.categoryDistribution?.length ? (
          <p className="mt-6 rounded-2xl border border-dashed border-sage-200 bg-cream-50 px-5 py-12 text-center text-sm text-ink-500">
            No products submitted yet. Category distribution will appear once
            creators publish listings.
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-1 items-center gap-6 lg:grid-cols-2">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.categoryDistribution}
                    dataKey="count"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={105}
                    label
                  >
                    {data.categoryDistribution.map((entry, idx) => (
                      <Cell
                        key={entry.category}
                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2.5">
              {data.categoryDistribution.map((cat, idx) => (
                <div
                  key={cat.category}
                  className="flex items-center justify-between rounded-xl border border-cream-200 bg-cream-50 px-4 py-2.5 text-sm"
                >
                  <span className="flex items-center gap-2.5 font-medium text-ink-800">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    {cat.category}
                  </span>
                  <span className="font-bold text-emerald-900">{cat.count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
