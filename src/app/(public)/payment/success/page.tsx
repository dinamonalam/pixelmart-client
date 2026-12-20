"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Download,
  Loader2,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/providers/cart-provider";
import type { ApiResponse } from "@/types";

interface VerifiedOrder {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  paymentStatus: string;
  items: Array<{ productId: string; productName: string }>;
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const orderId = searchParams.get("order_id");
  const { clearCart } = useCart();

  const [state, setState] = useState<"verifying" | "success" | "error">(
    "verifying"
  );
  const [order, setOrder] = useState<VerifiedOrder | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const verify = async () => {
      try {
        if (sessionId) {
          const res = await apiFetch<ApiResponse<VerifiedOrder>>(
            "/api/payments/verify-session",
            {
              method: "POST",
              body: JSON.stringify({ sessionId }),
            }
          );
          setOrder(res.data);
          clearCart();
          setState("success");
        } else if (orderId) {
          const res = await apiFetch<ApiResponse<VerifiedOrder>>(
            `/api/orders/${encodeURIComponent(orderId)}`
          );
          if (res.data?.paymentStatus === "paid") {
            setOrder(res.data);
            clearCart();
            setState("success");
          } else {
            throw new Error("Payment has not been verified as paid yet.");
          }
        } else {
          throw new Error("No Stripe session or order ID was provided.");
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "We could not verify your payment status."
        );
        setState("error");
      }
    };
    void verify();
  }, [sessionId, orderId, clearCart]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-4 py-16">
      <Card className="w-full p-8 text-center sm:p-12">
        {state === "verifying" && (
          <>
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-emerald-800" />
            <h1 className="mt-5 font-serif text-2xl font-bold text-ink-900">
              Verifying Your Payment...
            </h1>
            <p className="mt-2 text-sm text-ink-500">
              Confirming your transaction directly with Stripe. Please hold on.
            </p>
          </>
        )}

        {state === "success" && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
              Payment Verified
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold text-ink-900">
              Thank You for Your Purchase!
            </h1>
            <p className="mt-3 text-sm text-ink-500">
              Your digital assets are now unlocked for secure private download.
            </p>

            {order && (
              <div className="mt-6 rounded-2xl border border-cream-200 bg-cream-50 p-4 text-left text-sm space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-ink-500">Order ID</span>
                  <span className="font-mono font-semibold text-ink-900">
                    {order.orderNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-500">Amount Paid</span>
                  <span className="font-bold text-emerald-800">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-500">Items Unlocked</span>
                  <span className="font-semibold text-ink-900">
                    {order.items?.length ?? 0}
                  </span>
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/dashboard/buyer/purchases">
                <Button variant="primary" size="lg">
                  <Download className="h-4 w-4" />
                  Go to My Purchases
                </Button>
              </Link>
              <Link href="/explore">
                <Button variant="outline" size="lg">
                  <ShoppingBag className="h-4 w-4" />
                  Continue Exploring
                </Button>
              </Link>
            </div>
          </>
        )}

        {state === "error" && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <XCircle className="h-9 w-9" />
            </div>
            <h1 className="mt-5 font-serif text-3xl font-bold text-ink-900">
              Verification Incomplete
            </h1>
            <p className="mt-3 text-sm text-ink-500">{errorMsg}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/dashboard/buyer/purchases">
                <Button variant="primary" size="lg">
                  Check My Purchases
                </Button>
              </Link>
              <Link href="/checkout">
                <Button variant="outline" size="lg">
                  Return to Checkout
                </Button>
              </Link>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <ProtectedRoute>
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-800" />
          </div>
        }
      >
        <PaymentSuccessContent />
      </Suspense>
    </ProtectedRoute>
  );
}
