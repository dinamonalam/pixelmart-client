"use client";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ADMIN_NAV_ITEMS } from "@/config/dashboard-nav";
import { useAuth } from "@/providers/auth-provider";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Admin Control Center"
        subtitle="Moderate products, sellers, users, orders, payments, and reviews"
        navItems={ADMIN_NAV_ITEMS}
        user={user}
        onLogout={logout}
      >
        {children}
      </DashboardShell>
    </ProtectedRoute>
  );
}
