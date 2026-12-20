"use client";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SELLER_NAV_ITEMS } from "@/config/dashboard-nav";
import { useAuth } from "@/providers/auth-provider";

export default function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["seller"]}>
      <DashboardShell
        role="seller"
        title="Seller Studio"
        subtitle="Publish digital products, track sales, and monitor earnings"
        navItems={SELLER_NAV_ITEMS}
        user={user}
        onLogout={logout}
      >
        {children}
      </DashboardShell>
    </ProtectedRoute>
  );
}
