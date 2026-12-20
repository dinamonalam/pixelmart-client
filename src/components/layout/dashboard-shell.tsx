"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, getRoleLabel } from "@/lib/utils";
import type { UserProfile } from "@/types";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface DashboardShellProps {
  role: "buyer" | "seller" | "admin";
  title: string;
  subtitle?: string;
  navItems: DashboardNavItem[];
  user?: UserProfile | null;
  onLogout?: () => void;
  children: React.ReactNode;
}

/**
 * Dedicated full-width responsive Dashboard Shell shared across Buyer, Seller, and Admin routes.
 * Matches the PixelMart Deep Forest Emerald + Champagne Gold + Soft Cream visual theme.
 */
export function DashboardShell({
  role,
  title,
  subtitle,
  navItems,
  user,
  onLogout,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const initials = (user?.name || role)
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-emerald-900 text-cream-50">
      {/* Sidebar Brand Header */}
      <div className="flex h-[74px] items-center justify-between border-b border-white/10 px-5">
        <BrandLogo tone="light" size="sm" subtitle={`${getRoleLabel(role)} Workspace`} />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-1.5 text-cream-100/75 hover:bg-white/10 lg:hidden cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Role Navigation */}
      <nav aria-label="Dashboard Navigation" className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
        {navItems.map((item) => {
          const isExactRoot =
            item.href === `/dashboard/${role}` && pathname === item.href;
          const isActive =
            isExactRoot ||
            (item.href !== `/dashboard/${role}` && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "bg-gold-400 text-emerald-950 shadow-sm"
                  : "text-cream-100/80 hover:bg-white/10 hover:text-white"
              )}
            >
              <span className="flex items-center gap-3">
                <span className={cn(isActive ? "text-emerald-950" : "text-gold-400")}>
                  {item.icon}
                </span>
                {item.label}
              </span>
              {isActive && <ChevronRight className="h-4 w-4 text-emerald-950/70" />}
            </Link>
          );
        })}
      </nav>

      {/* Bottom User Profile & Back Link */}
      <div className="border-t border-white/10 p-4 space-y-3">
        <div className="flex items-center gap-3 rounded-xl bg-white/[0.06] p-3">
          {user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt={user.name}
              className="h-10 w-10 rounded-full object-cover ring-2 ring-gold-400/50"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-400 text-xs font-bold text-emerald-950">
              {initials}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {user?.name || "PixelMart Member"}
            </p>
            <p className="truncate text-xs text-cream-100/65">
              {user?.email || `${role}@pixelmart.com`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/" className="flex-1">
            <Button variant="outlineLight" size="sm" className="w-full justify-center">
              <ArrowLeft className="h-3.5 w-3.5" />
              Storefront
            </Button>
          </Link>
          {onLogout && (
            <Button
              variant="outlineLight"
              size="icon"
              onClick={onLogout}
              aria-label="Logout"
              className="h-9 w-9 shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-cream-50 lg:grid lg:grid-cols-[264px_1fr]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:border-r lg:border-emerald-950/10">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-emerald-950/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[74px] items-center justify-between gap-4 border-b border-cream-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cream-200 bg-cream-50 text-emerald-900 hover:bg-sage-100 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-serif text-xl font-bold text-ink-900 sm:text-2xl">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden truncate text-xs text-ink-500 sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Badge variant="gold" className="hidden sm:inline-flex">
              {getRoleLabel(role)} Panel
            </Badge>
            <Link href={`/dashboard/${role}/profile`} className="inline-flex items-center gap-2">
              {user?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt={user.name}
                  className="h-9 w-9 rounded-full object-cover ring-2 ring-cream-200"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-800 text-xs font-bold text-gold-300">
                  {initials}
                </div>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
