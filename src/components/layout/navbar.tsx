"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { cn, getDashboardPathByRole } from "@/lib/utils";
import type { UserProfile } from "@/types";

const EXPLORE_CATEGORIES = [
  { label: "Website Templates", slug: "website-templates" },
  { label: "UI Kits", slug: "ui-kits" },
  { label: "Source Code", slug: "source-code" },
  { label: "Graphics & Illustrations", slug: "graphics-illustrations" },
  { label: "E-Books", slug: "e-books" },
  { label: "Presentation Templates", slug: "presentation-templates" },
];

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/explore", hasDropdown: true },
  { label: "Become a Seller", href: "/become-a-seller" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

interface NavbarProps {
  /** Wired to live Better Auth context in Phase 3 */
  user?: UserProfile | null;
  onLogout?: () => void;
  cartCount?: number;
}

export function Navbar({ user = null, onLogout, cartCount = 0 }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed) {
      router.push(`/explore?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/explore");
    }
    setSearchOpen(false);
    setSearchTerm("");
  };

  const dashboardHref = getDashboardPathByRole(user?.role);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "bg-emerald-900/95 shadow-lg shadow-emerald-950/15 backdrop-blur-md border-b border-white/10"
          : "bg-emerald-800/95 border-b border-white/[0.06]"
      )}
    >
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Logo */}
        <BrandLogo tone="light" size="md" />

        {/* Center: Primary Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            if (item.hasDropdown) {
              return (
                <div
                  key={item.href}
                  className="relative"
                  onMouseEnter={() => setDropdownOpen(true)}
                  onMouseLeave={() => setDropdownOpen(false)}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-1 py-2 text-sm font-medium transition-colors relative",
                      isActive
                        ? "text-gold-400"
                        : "text-cream-50/90 hover:text-gold-300"
                    )}
                  >
                    {item.label}
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform duration-200",
                        dropdownOpen && "rotate-180"
                      )}
                    />
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gold-400"
                      />
                    )}
                  </Link>

                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.16 }}
                        className="absolute left-1/2 top-full w-60 -translate-x-1/2 pt-2"
                      >
                        <div className="rounded-2xl border border-cream-200 bg-white p-2 shadow-xl shadow-emerald-950/15">
                          <Link
                            href="/explore"
                            className="block rounded-xl px-3.5 py-2 text-sm font-semibold text-emerald-900 hover:bg-sage-100 transition-colors"
                          >
                            All Digital Assets
                          </Link>
                          <div className="my-1 h-px bg-cream-200" />
                          {EXPLORE_CATEGORIES.map((cat) => (
                            <Link
                              key={cat.slug}
                              href={`/explore?category=${cat.slug}`}
                              className="block rounded-xl px-3.5 py-2 text-sm text-ink-700 hover:bg-cream-100 hover:text-emerald-900 transition-colors"
                            >
                              {cat.label}
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "text-gold-400"
                    : "text-cream-50/90 hover:text-gold-300"
                )}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gold-400"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Quick Search, Cart, Auth Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Quick Search Trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search digital products"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-cream-50/90 transition-colors hover:bg-white/10 hover:text-gold-300 cursor-pointer"
          >
            <Search className="h-[18px] w-[18px]" />
          </button>

          {/* Cart Indicator (for authenticated buyers or guests browsing) */}
          {cartCount > 0 && (
            <Link
              href="/checkout"
              aria-label="Shopping cart"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl text-cream-50/90 transition-colors hover:bg-white/10 hover:text-gold-300"
            >
              <ShoppingCart className="h-[18px] w-[18px]" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-400 px-1 text-[10px] font-bold text-emerald-950">
                {cartCount}
              </span>
            </Link>
          )}

          {/* Desktop Auth Actions */}
          <div className="hidden sm:flex items-center gap-2.5">
            {user ? (
              <>
                <Link href={dashboardHref}>
                  <Button variant="primary" size="md">
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Button>
                </Link>
                <Button
                  variant="outlineLight"
                  size="md"
                  onClick={onLogout}
                  aria-label="Logout"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="outlineLight" size="md">
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary" size="md">
                    Register
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white hover:bg-white/10 lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Inline Quick Search Popover */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="border-t border-white/10 bg-emerald-900/95 px-4 py-3 backdrop-blur-md"
          >
            <form
              onSubmit={handleQuickSearch}
              className="mx-auto flex max-w-2xl items-center gap-2 rounded-full bg-white p-1.5 pl-4 shadow-lg"
            >
              <Search className="h-4 w-4 shrink-0 text-ink-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search templates, UI kits, source code, illustrations..."
                autoFocus
                className="w-full bg-transparent text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none"
              />
              <Button type="submit" variant="primary" size="sm" className="rounded-full px-5">
                Search
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-white/10 bg-emerald-900 lg:hidden"
          >
            <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4">
              {NAV_LINKS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-white/10 text-gold-400"
                        : "text-cream-50/90 hover:bg-white/5 hover:text-gold-300"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="my-2 h-px bg-white/10" />

              {user ? (
                <div className="flex flex-col gap-2">
                  <Link href={dashboardHref}>
                    <Button variant="primary" className="w-full">
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Button>
                  </Link>
                  <Button
                    variant="outlineLight"
                    className="w-full"
                    onClick={onLogout}
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link href="/login">
                    <Button variant="outlineLight" className="w-full">
                      Login
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button variant="primary" className="w-full">
                      Register
                    </Button>
                  </Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
