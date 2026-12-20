import Link from "next/link";
import { AlertCircle, ArrowLeft, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Payment Failed" };

export default function PaymentFailedPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-4 py-16">
      <Card className="w-full p-8 text-center sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertCircle className="h-9 w-9" />
        </div>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-red-600">
          Transaction Declined
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-ink-900">
          Payment Failed
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-ink-500">
          We couldn&apos;t process your payment through Stripe. No charges were
          completed. Please check your payment method and try again.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/checkout">
            <Button variant="primary" size="lg">
              <CreditCard className="h-4 w-4" />
              Try Checkout Again
            </Button>
          </Link>
          <Link href="/explore">
            <Button variant="outline" size="lg">
              <ArrowLeft className="h-4 w-4" />
              Back to Catalog
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
