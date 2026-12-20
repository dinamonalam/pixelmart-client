"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Ban, Loader2, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

function CancelledContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");

  useEffect(() => {
    if (!orderId) return;
    apiFetch("/api/payments/mark-cancelled", {
      method: "POST",
      body: JSON.stringify({ orderId }),
    }).catch(() => {});
  }, [orderId]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-4 py-16">
      <Card className="w-full p-8 text-center sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <Ban className="h-9 w-9" />
        </div>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-amber-600">
          Checkout Cancelled
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-ink-900">
          Payment Cancelled
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-ink-500">
          Your Stripe payment session was cancelled and you have not been
          charged. Your items are still saved in your cart whenever you&apos;re
          ready.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/checkout">
            <Button variant="primary" size="lg">
              <ShoppingCart className="h-4 w-4" />
              Return to Checkout
            </Button>
          </Link>
          <Link href="/explore">
            <Button variant="outline" size="lg">
              Continue Exploring
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function PaymentCancelledPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-800" />
        </div>
      }
    >
      <CancelledContent />
    </Suspense>
  );
}
