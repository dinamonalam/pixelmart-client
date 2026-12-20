"use client";

import { Navbar } from "@/components/layout/navbar";
import { useAuth } from "@/providers/auth-provider";
import { useCart } from "@/providers/cart-provider";

export function PublicNavbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  return <Navbar user={user} onLogout={logout} cartCount={count} />;
}
