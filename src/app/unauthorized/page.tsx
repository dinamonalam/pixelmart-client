"use client";

import Link from "next/link";
import { Home, LayoutDashboard, LogIn, ShieldAlert } from "lucide-react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { getDashboardPathByRole } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

export default function UnauthorizedPage() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <PublicNavbar />
      <main className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="w-full max-w-lg rounded-3xl border border-cream-200 bg-white p-8 text-center shadow-[var(--shadow-card)] sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gold-100 text-emerald-900 ring-1 ring-gold-300">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
            Error 403 &bull; Access Restricted
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-ink-900">
            Unauthorized Access
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-500">
            You do not have permission to view this page with your current role,
            or your account may be temporarily restricted. Please sign in with
            an authorized account.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {user ? (
              <Link href={getDashboardPathByRole(user.role)}>
                <Button variant="primary" size="lg">
                  <LayoutDashboard className="h-4 w-4" />
                  My Dashboard
                </Button>
              </Link>
            ) : (
              <Link href="/">
                <Button variant="primary" size="lg">
                  <Home className="h-4 w-4" />
                  Return Home
                </Button>
              </Link>
            )}
            <Link href="/login">
              <Button variant="outline" size="lg">
                <LogIn className="h-4 w-4" />
                Switch Account
              </Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
