"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import type { Product } from "@/types";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  thumbnail: string;
  categoryName: string;
  sellerId: string;
  sellerName: string;
  fileType: string;
  fileSize: string;
  price: number;
  discountPrice: number | null;
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  discountTotal: number;
  finalTotal: number;
  addItem: (product: Product, silent?: boolean) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
}

const STORAGE_KEY = "pixelmart_cart_v1";
const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // Ignore corrupt storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  const addItem = useCallback((product: Product, silent = false) => {
    const hasDiscount =
      product.discountPrice !== null &&
      product.discountPrice !== undefined &&
      product.discountPrice > 0 &&
      product.discountPrice < product.price;

    const item: CartItem = {
      productId: product._id,
      slug: product.slug,
      name: product.name,
      thumbnail: product.thumbnail,
      categoryName: product.categoryName || product.category,
      sellerId: product.sellerId,
      sellerName: product.sellerName,
      fileType: product.fileType,
      fileSize: product.fileSize,
      price: Number(product.price),
      discountPrice: hasDiscount ? Number(product.discountPrice) : null,
    };

    setItems((prev) => {
      if (prev.some((existing) => existing.productId === item.productId)) {
        if (!silent) toast.info("This product is already in your cart.");
        return prev;
      }
      if (!silent) toast.success(`Added "${item.name}" to your cart.`);
      return [...prev, item];
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
    toast.success("Removed item from cart.");
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const isInCart = useCallback(
    (productId: string) => items.some((item) => item.productId === productId),
    [items]
  );

  const totals = useMemo(() => {
    let subtotal = 0;
    let finalTotal = 0;
    for (const item of items) {
      subtotal += item.price;
      finalTotal +=
        item.discountPrice !== null && item.discountPrice < item.price
          ? item.discountPrice
          : item.price;
    }
    const discountTotal = Math.max(0, subtotal - finalTotal);
    return {
      subtotal: Number(subtotal.toFixed(2)),
      discountTotal: Number(discountTotal.toFixed(2)),
      finalTotal: Number(finalTotal.toFixed(2)),
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        count: items.length,
        subtotal: totals.subtotal,
        discountTotal: totals.discountTotal,
        finalTotal: totals.finalTotal,
        addItem,
        removeItem,
        clearCart,
        isInCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>.");
  return ctx;
}
