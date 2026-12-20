"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("PixelMart Application Error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream-50 px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-cream-200 bg-white p-8 text-center shadow-[var(--shadow-card)] sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <h1 className="mt-6 font-serif text-3xl font-bold text-ink-900">
          Something Went Wrong
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-500">
          We encountered an unexpected error while loading this page. Please try
          again or return to the PixelMart home page.
        </p>
        {error.digest && (
          <p className="mt-3 inline-block rounded-lg bg-cream-100 px-3 py-1 font-mono text-xs text-ink-500">
            Error ID: {error.digest}
          </p>
        )}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" size="lg" onClick={reset}>
            <RotateCcw className="h-4 w-4" />
            Try Again
          </Button>
          <Link href="/">
            <Button variant="outline" size="lg">
              <Home className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
