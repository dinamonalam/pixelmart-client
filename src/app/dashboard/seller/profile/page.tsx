"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Loader2 } from "lucide-react";
import { ProfileEditor } from "@/components/dashboard/profile-editor";
import { ProductCard } from "@/components/shared/product-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import type { ApiResponse, Product } from "@/types";

export default function SellerProfilePage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    apiFetch<ApiResponse<{ products: Product[] }>>(
      `/api/products/sellers/${encodeURIComponent(user.id)}`
    )
      .then((res) => setProducts(res.data?.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [user?.id]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl font-bold text-ink-900">
          Seller Profile
        </h2>
        <p className="text-sm text-ink-500">
          Manage your creator profile and preview your public storefront.
        </p>
      </div>

      <ProfileEditor
        extraFooter={
          user?.id ? (
            <Link href={`/sellers/${user.id}`} className="block">
              <Button variant="outline" className="w-full">
                <ExternalLink className="h-4 w-4" />
                View Public Seller Profile
              </Button>
            </Link>
          ) : null
        }
      />

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-serif text-xl font-bold text-ink-900">
              Your Approved Public Listings
            </h3>
            <p className="text-xs text-ink-500">
              Products currently visible to buyers on PixelMart.
            </p>
          </div>
          <Link href="/dashboard/seller/products">
            <Button variant="outline" size="sm">
              Manage Products
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-800" />
          </div>
        ) : products.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-dashed border-sage-200 bg-cream-50 px-5 py-10 text-center text-sm text-ink-500">
            No approved listings yet. Submit a product and wait for Admin approval.
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
