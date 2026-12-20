"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Ban } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";
import type { UserRole } from "@/types";

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}

/**
 * Prevents premature login redirects during page reloads by waiting for `isLoading`
 * to finish before deciding whether to navigate to /login or /unauthorized.
 */
export function ProtectedRoute({
  allowedRoles,
  children,
}: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading, isBlocked, logout } = useAuth();

  useEffect(() => {
    if (isLoading || isBlocked) return;

    if (!user) {
      const redirectParam = encodeURIComponent(pathname || "/");
      router.replace(`/login?redirect=${redirectParam}`);
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace("/unauthorized");
    }
  }, [user, isLoading, isBlocked, allowedRoles, pathname, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-cream-50 px-4">
        <div className="animate-pulse">
          <BrandLogo tone="dark" size="md" href="" />
        </div>
        <p className="mt-4 text-sm font-medium text-ink-500">
          Verifying your session...
        </p>
      </div>
    );
  }

  if (isBlocked) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-cream-50 px-4">
        <div className="max-w-md rounded-3xl border border-red-200 bg-white p-8 text-center shadow-[var(--shadow-card)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <Ban className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-serif text-2xl font-bold text-ink-900">
            Account Restricted
          </h1>
          <p className="mt-2 text-sm text-ink-500">
            Your account has been blocked by an administrator. You cannot access
            protected features until your account is unblocked.
          </p>
          <Button variant="danger" className="mt-6" onClick={logout}>
            Sign Out
          </Button>
        </div>
      </div>
    );
  }

  if (!user) return null;
  if (allowedRoles && !allowedRoles.includes(user.role)) return null;

  return <>{children}</>;
}
