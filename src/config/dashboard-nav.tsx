"use client";

import {
  CreditCard,
  DollarSign,
  LayoutDashboard,
  MessageSquareText,
  Package,
  PlusSquare,
  ShoppingBag,
  Store,
  TrendingUp,
  User,
  Users,
} from "lucide-react";
import type { DashboardNavItem } from "@/components/layout/dashboard-shell";

export const BUYER_NAV_ITEMS: DashboardNavItem[] = [
  {
    label: "Overview",
    href: "/dashboard/buyer",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: "My Purchases",
    href: "/dashboard/buyer/purchases",
    icon: <ShoppingBag className="h-4 w-4" />,
  },
  {
    label: "My Reviews",
    href: "/dashboard/buyer/reviews",
    icon: <MessageSquareText className="h-4 w-4" />,
  },
  {
    label: "Profile",
    href: "/dashboard/buyer/profile",
    icon: <User className="h-4 w-4" />,
  },
];

export const SELLER_NAV_ITEMS: DashboardNavItem[] = [
  {
    label: "Overview",
    href: "/dashboard/seller",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: "Add Product",
    href: "/dashboard/seller/products/add",
    icon: <PlusSquare className="h-4 w-4" />,
  },
  {
    label: "My Products",
    href: "/dashboard/seller/products",
    icon: <Package className="h-4 w-4" />,
  },
  {
    label: "Sales",
    href: "/dashboard/seller/sales",
    icon: <TrendingUp className="h-4 w-4" />,
  },
  {
    label: "Earnings",
    href: "/dashboard/seller/earnings",
    icon: <DollarSign className="h-4 w-4" />,
  },
  {
    label: "Reviews",
    href: "/dashboard/seller/reviews",
    icon: <MessageSquareText className="h-4 w-4" />,
  },
  {
    label: "Seller Profile",
    href: "/dashboard/seller/profile",
    icon: <User className="h-4 w-4" />,
  },
];

export const ADMIN_NAV_ITEMS: DashboardNavItem[] = [
  {
    label: "Overview",
    href: "/dashboard/admin",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: "User Management",
    href: "/dashboard/admin/users",
    icon: <Users className="h-4 w-4" />,
  },
  {
    label: "Seller Applications",
    href: "/dashboard/admin/sellers",
    icon: <Store className="h-4 w-4" />,
  },
  {
    label: "Product Management",
    href: "/dashboard/admin/products",
    icon: <Package className="h-4 w-4" />,
  },
  {
    label: "Order Management",
    href: "/dashboard/admin/orders",
    icon: <ShoppingBag className="h-4 w-4" />,
  },
  {
    label: "Payment Management",
    href: "/dashboard/admin/payments",
    icon: <CreditCard className="h-4 w-4" />,
  },
  {
    label: "Review Management",
    href: "/dashboard/admin/reviews",
    icon: <MessageSquareText className="h-4 w-4" />,
  },
];
