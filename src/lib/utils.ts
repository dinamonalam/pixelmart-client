import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { UserRole } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatCompactNumber(num: number): string {
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(num);
}

export function getDashboardPathByRole(role?: UserRole | null): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin";
    case "seller":
      return "/dashboard/seller";
    default:
      return "/dashboard/buyer";
  }
}

export function getRoleLabel(role?: UserRole | null): string {
  switch (role) {
    case "admin":
      return "Admin";
    case "seller":
      return "Seller";
    default:
      return "Buyer";
  }
}

/**
 * Ensures post-login redirects never drop an Admin/Seller into a mismatched
 * role dashboard (or Buyer-only checkout), which would otherwise bounce to /unauthorized.
 */
export function resolvePostLoginPath(
  redirectPath: string | null,
  role?: UserRole | null
): string {
  const defaultDashboard = getDashboardPathByRole(role);
  if (!redirectPath || !redirectPath.startsWith("/") || redirectPath.startsWith("//")) {
    return defaultDashboard;
  }

  const effectiveRole: UserRole = role ?? "buyer";

  if (redirectPath.startsWith("/dashboard/")) {
    const rolePrefix = `/dashboard/${effectiveRole}`;
    if (redirectPath === rolePrefix || redirectPath.startsWith(`${rolePrefix}/`)) {
      return redirectPath;
    }
    return defaultDashboard;
  }

  if (redirectPath.startsWith("/checkout") && effectiveRole !== "buyer") {
    return defaultDashboard;
  }

  return redirectPath;
}
