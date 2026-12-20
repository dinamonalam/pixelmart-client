"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CreditCard,
  Loader2,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/providers/cart-provider";
import type { ApiResponse, Product } from "@/types";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const buySlug = searchParams.get("buy");
  const { items, subtotal, discountTotal, finalTotal, addItem, removeItem } =
    useCart();

  const [couponCode, setCouponCode] = useState("");
  const [couponPreview, setCouponPreview] = useState<{
    code: string;
    discount: number;
  } | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const [paying, setPaying] = useState(false);

  // Support deep link from Guest Buy Now -> Login -> /checkout?buy=slug
  useEffect(() => {
    if (!buySlug) return;
    apiFetch<ApiResponse<Product>>(
      `/api/products/${encodeURIComponent(buySlug)}`
    )
      .then((res) => {
        if (res.data) addItem(res.data, true);
      })
      .catch(() => {});
  }, [buySlug, addItem]);

  const appliedCouponDiscount = couponPreview?.discount ?? 0;
  const totalDiscount = Number((discountTotal + appliedCouponDiscount).toFixed(2));
  const payableAmount = Number(
    Math.max(0, finalTotal - appliedCouponDiscount).toFixed(2)
  );

  const handleApplyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) {
      toast.error("Enter a coupon code first.");
      return;
    }
    setCheckingCoupon(true);
    try {
      const res = await apiFetch<
        ApiResponse<{ code: string; discount: number }>
      >("/api/coupons/validate", {
        method: "POST",
        body: JSON.stringify({ code, amount: finalTotal }),
      });
      setCouponPreview(res.data);
      toast.success(`Coupon ${res.data.code} applied!`);
    } catch (err) {
      setCouponPreview(null);
      toast.error(
        err instanceof Error ? err.message : "Coupon code is invalid."
      );
    } finally {
      setCheckingCoupon(false);
    }
  };

  const handleCheckout = async () => {
    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    setPaying(true);
    try {
      const res = await apiFetch<
        ApiResponse<{ url: string; orderId: string; freeOrder?: boolean }>
      >("/api/payments/create-checkout-session", {
        method: "POST",
        body: JSON.stringify({
          productIds: items.map((item) => item.productId),
          couponCode: couponPreview?.code || undefined,
        }),
      });

      if (res.data?.url) {
        window.location.href = res.data.url;
      } else {
        throw new Error("Stripe Checkout URL was not returned by the server.");
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not start checkout. Please try again."
      );
      setPaying(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
          Secure Checkout
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-ink-900 sm:text-4xl">
          Review Your Order
        </h1>
      </div>

      {items.length === 0 ? (
        <Card className="px-6 py-20 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sage-100 text-emerald-800">
            <ShoppingCart className="h-8 w-8" />
          </div>
          <h2 className="mt-5 font-serif text-2xl font-bold text-ink-900">
            Your Cart Is Empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
            Discover curated website templates, UI kits, source code, and
            illustrations to add to your checkout bag.
          </p>
          <Link href="/explore" className="mt-6 inline-block">
            <Button variant="primary" size="lg">
              Explore Products
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Cart Items */}
          <div className="space-y-4 lg:col-span-7 xl:col-span-8">
            {items.map((item) => {
              const hasDiscount =
                item.discountPrice !== null && item.discountPrice < item.price;
              const unitPrice = hasDiscount
                ? Number(item.discountPrice)
                : item.price;

              return (
                <Card
                  key={item.productId}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-cream-100 sm:w-36"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.thumbnail}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Badge variant="default" className="text-[10px]">
                      {item.categoryName}
                    </Badge>
                    <Link href={`/products/${item.slug}`}>
                      <h3 className="mt-1.5 truncate text-base font-bold text-ink-900 hover:text-emerald-800">
                        {item.name}
                      </h3>
                    </Link>
                    <p className="mt-0.5 text-xs text-ink-500">
                      by {item.sellerName} &bull; {item.fileType} &bull;{" "}
                      {item.fileSize}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="text-right">
                      <p className="text-lg font-bold text-ink-900">
                        {unitPrice === 0 ? "Free" : formatPrice(unitPrice)}
                      </p>
                      {hasDiscount && (
                        <p className="text-xs text-ink-400 line-through">
                          {formatPrice(item.price)}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.name}`}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5 xl:col-span-4">
            <Card className="sticky top-24 p-6 space-y-5">
              <h2 className="font-serif text-xl font-bold text-ink-900">
                Order Summary
              </h2>

              {/* Optional Coupon Input */}
              <div className="space-y-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-700">
                  <Tag className="h-3.5 w-3.5 text-emerald-800" />
                  Coupon Code (Optional)
                </label>
                <div className="flex gap-2">
                  <Input
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="e.g. PIXEL10"
                    className="h-10 font-mono text-xs uppercase"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-10 shrink-0 px-4"
                    disabled={checkingCoupon}
                    onClick={handleApplyCoupon}
                  >
                    {checkingCoupon ? "..." : "Apply"}
                  </Button>
                </div>
                {couponPreview && (
                  <p className="text-xs font-medium text-emerald-700">
                    Applied <strong>{couponPreview.code}</strong> (–
                    {formatPrice(couponPreview.discount)})
                  </p>
                )}
              </div>

              <div className="space-y-2.5 border-t border-cream-200 pt-4 text-sm">
                <div className="flex justify-between text-ink-600">
                  <span>Subtotal ({items.length} items)</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Applicable Discount</span>
                  <span>
                    {totalDiscount > 0
                      ? `-${formatPrice(totalDiscount)}`
                      : "$0.00"}
                  </span>
                </div>
                <div className="h-px bg-cream-200" />
                <div className="flex items-baseline justify-between">
                  <span className="font-bold text-ink-900">Final Amount</span>
                  <span className="font-serif text-2xl font-bold text-emerald-900">
                    {payableAmount === 0 ? "Free" : formatPrice(payableAmount)}
                  </span>
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={handleCheckout}
                disabled={paying}
              >
                {paying ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Redirecting to Stripe...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    {payableAmount === 0
                      ? "Complete Free Order"
                      : "Pay Securely with Stripe"}
                  </>
                )}
              </Button>

              <div className="flex items-start gap-2 rounded-xl bg-sage-100/70 p-3 text-xs text-ink-600">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-800" />
                <span>
                  Prices and discounts are verified server-side before creating
                  your Stripe Checkout session. Instant downloads unlock right
                  after verification.
                </span>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <ProtectedRoute allowedRoles={["buyer"]}>
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-800" />
          </div>
        }
      >
        <CheckoutContent />
      </Suspense>
    </ProtectedRoute>
  );
}
