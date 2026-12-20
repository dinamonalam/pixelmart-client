"use client";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { BUYER_NAV_ITEMS } from "@/config/dashboard-nav";
import { useAuth } from "@/providers/auth-provider";

export default function BuyerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["buyer"]}>
      <DashboardShell
        role="buyer"
        title="Buyer Dashboard"
        subtitle="Track your purchases, downloads, and product reviews"
        navItems={BUYER_NAV_ITEMS}
        user={user}
        onLogout={logout}
      >
        {children}
      </DashboardShell>
    </ProtectedRoute>
  );
}
