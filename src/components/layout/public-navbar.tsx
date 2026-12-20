"use client";

import { Navbar } from "@/components/layout/navbar";
import { useAuth } from "@/providers/auth-provider";

export function PublicNavbar() {
  const { user, logout } = useAuth();
  return <Navbar user={user} onLogout={logout} />;
}
