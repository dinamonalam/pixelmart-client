"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { BadgeCheck, Calendar, Loader2, Package } from "lucide-react";
import { ProductCard } from "@/components/shared/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { apiFetch } from "@/lib/api";
import { useCart } from "@/providers/cart-provider";
import type { ApiResponse, Product } from "@/types";

interface SellerProfilePayload {
  seller: {
    id: string;
    name: string;
    image: string | null;
    bio: string;
    isVerifiedSeller: boolean;
    joinedAt?: string;
    productCount: number;
    totalSales: number;
  };
  products: Product[];
}

export default function PublicSellerProfilePage() {
  const params = useParams<{ sellerId: string }>();
  const { addItem } = useCart();
  const [data, setData] = useState<SellerProfilePayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.sellerId) return;
    apiFetch<ApiResponse<SellerProfilePayload>>(
      `/api/products/sellers/${encodeURIComponent(params.sellerId)}`
    )
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [params?.sellerId]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-800" />
      </div>
    );
  }

  if (!data?.seller) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-bold text-ink-900">
          Creator Not Found
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          This seller profile is unavailable or has no published listings yet.
        </p>
        <Link href="/explore" className="mt-6 inline-block">
          <Button variant="primary">Explore Products</Button>
        </Link>
      </div>
    );
  }

  const { seller, products } = data;

  return (
    <div className="bg-cream-50 pb-16">
      <section className="bg-pixel-emerald py-14 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 text-center sm:flex-row sm:text-left sm:px-6 lg:px-8">
          {seller.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={seller.image}
              alt={seller.name}
              className="h-24 w-24 rounded-full object-cover ring-4 ring-gold-400/50"
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gold-400 text-2xl font-bold text-emerald-950 ring-4 ring-white/20">
              {seller.name.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div className="flex-1">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h1 className="font-serif text-3xl font-bold sm:text-4xl">
                {seller.name}
              </h1>
              {seller.isVerifiedSeller && (
                <Badge variant="gold" className="gap-1">
                  <BadgeCheck className="h-3.5 w-3.5 text-emerald-800" />
                  Verified Creator
                </Badge>
              )}
            </div>
            {seller.bio && (
              <p className="mt-2 max-w-2xl text-sm text-cream-100/80">
                {seller.bio}
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-5 text-xs text-cream-100/80 sm:justify-start">
              <span className="inline-flex items-center gap-1.5">
                <Package className="h-4 w-4 text-gold-400" />
                {seller.productCount} Published Products
              </span>
              <span>{seller.totalSales} Total Sales</span>
              {seller.joinedAt && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-gold-400" />
                  Joined {new Date(seller.joinedAt).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHeading
          title="Published Assets"
          subtitle={`Approved digital products created by ${seller.name}.`}
        />

        {products.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-dashed border-cream-200 bg-white px-6 py-12 text-center text-sm text-ink-500">
            This creator does not have any approved products yet.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAddToCart={addItem}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
