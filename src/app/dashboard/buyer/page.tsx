"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Download,
  Loader2,
  MessageSquareText,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { API_BASE_URL, apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { ApiResponse } from "@/types";

interface BuyerOrderItem {
  productId: string;
  productName: string;
  thumbnail: string;
}

interface BuyerOrder {
  _id: string;
  orderNumber: string;
  createdAt: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  items: BuyerOrderItem[];
}

interface RecentDownload {
  orderId: string;
  orderNumber: string;
  productId: string;
  productSlug: string;
  productName: string;
  thumbnail: string;
  fileType: string;
  fileSize: string;
  downloadCount: number;
  lastDownloadedAt?: string | null;
  purchasedAt: string;
}

interface BuyerOverviewData {
  stats: {
    totalPurchases: number;
    totalSpent: number;
    downloadableProducts: number;
    totalReviews: number;
  };
  recentPurchases: BuyerOrder[];
  recentDownloads: RecentDownload[];
}

export default function BuyerDashboardPage() {
  const [data, setData] = useState<BuyerOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<ApiResponse<BuyerOverviewData>>("/api/dashboard/buyer")
      .then((res) => setData(res.data))
      .catch((err) =>
        toast.error(
          err instanceof Error ? err.message : "Failed to load buyer overview."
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

  const stats = data?.stats || {
    totalPurchases: 0,
    totalSpent: 0,
    downloadableProducts: 0,
    totalReviews: 0,
  };

  const statCards = [
    {
      label: "Total Purchases",
      value: String(stats.totalPurchases),
      icon: ShoppingBag,
      tone: "bg-sage-100 text-emerald-800",
    },
    {
      label: "Total Amount Spent",
      value: formatPrice(stats.totalSpent),
      icon: Wallet,
      tone: "bg-gold-100 text-gold-700",
    },
    {
      label: "Downloadable Assets",
      value: String(stats.downloadableProducts),
      icon: Download,
      tone: "bg-sage-100 text-emerald-800",
    },
    {
      label: "Total Reviews",
      value: String(stats.totalReviews),
      icon: MessageSquareText,
      tone: "bg-gold-100 text-gold-700",
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-ink-500">{card.label}</p>
                  <p className="mt-2 font-serif text-3xl font-bold text-ink-900">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Recent Purchases */}
        <Card className="p-6 xl:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-bold text-ink-900">
                Recent Purchases
              </h2>
              <p className="text-xs text-ink-500">
                Your latest marketplace orders and payment statuses.
              </p>
            </div>
            <Link href="/dashboard/buyer/purchases">
              <Button variant="outline" size="sm">
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          {!data?.recentPurchases?.length ? (
            <div className="mt-6 rounded-2xl border border-dashed border-sage-200 bg-cream-50 px-5 py-10 text-center">
              <p className="text-sm font-medium text-ink-700">
                You haven&apos;t purchased any products yet.
              </p>
              <Link href="/explore" className="mt-4 inline-block">
                <Button variant="primary" size="sm">
                  Explore Marketplace
                </Button>
              </Link>
            </div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="border-b border-cream-200 text-xs font-semibold uppercase tracking-wider text-ink-500">
                  <tr>
                    <th className="py-2.5 pr-3">Order</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Items</th>
                    <th className="py-2.5 px-3">Total</th>
                    <th className="py-2.5 pl-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200/70">
                  {data.recentPurchases.map((order) => (
                    <tr key={order._id}>
                      <td className="py-3 pr-3 font-mono text-xs font-semibold text-emerald-900">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 px-3 text-xs text-ink-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-3 text-xs text-ink-700">
                        {order.items?.length || 0} asset
                        {(order.items?.length || 0) === 1 ? "" : "s"}
                      </td>
                      <td className="py-3 px-3 font-semibold text-ink-900">
                        {formatPrice(order.totalAmount)}
                      </td>
                      <td className="py-3 pl-3 text-right">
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Recently Accessed Downloads */}
        <Card className="p-6 xl:col-span-5">
          <h2 className="font-serif text-xl font-bold text-ink-900">
            Recent Downloads
          </h2>
          <p className="text-xs text-ink-500">
            Quickly re-download assets from your verified library.
          </p>

          {!data?.recentDownloads?.length ? (
            <p className="mt-6 rounded-2xl border border-dashed border-sage-200 bg-cream-50 px-5 py-10 text-center text-xs text-ink-500">
              Paid digital assets will appear here for instant download.
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              {data.recentDownloads.map((item) => (
                <div
                  key={`${item.orderId}-${item.productId}`}
                  className="flex items-center gap-3 rounded-2xl border border-cream-200/80 bg-cream-50/70 p-3"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.thumbnail}
                    alt={item.productName}
                    className="h-12 w-16 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink-900">
                      {item.productName}
                    </p>
                    <p className="text-[11px] text-ink-500">
                      {item.fileType} • {item.fileSize} • {item.downloadCount}{" "}
                      download{item.downloadCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  <a
                    href={`${API_BASE_URL}/api/downloads/${item.productId}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Download ${item.productName}`}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-800 text-gold-300 hover:bg-emerald-700"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
