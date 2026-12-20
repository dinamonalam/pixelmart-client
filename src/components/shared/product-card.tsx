"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn, formatCompactNumber, formatPrice } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: string) => void;
  onAddToCart?: (product: Product) => void;
  className?: string;
}

/**
 * Equal-height PixelMart product card matching the uploaded reference mockup:
 * crisp white rounded-2xl surface, 16:10 thumbnail with floating heart icon,
 * gold star rating row, title, category + seller, aligned price + sage cart button.
 */
export function ProductCard({
  product,
  isWishlisted = false,
  onToggleWishlist,
  onAddToCart,
  className,
}: ProductCardProps) {
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const displayPrice = hasDiscount ? Number(product.discountPrice) : product.price;
  const detailsHref = `/products/${product.slug || product._id}`;

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-cream-200/90 bg-white p-3 shadow-[var(--shadow-card)] transition-shadow duration-300 hover:shadow-[var(--shadow-card-hover)]",
        className
      )}
    >
      {/* Thumbnail container — fixed aspect ratio keeps every card aligned */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-cream-100">
        <Link href={detailsHref} className="block h-full w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.thumbnail}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Category pill bottom-left */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5">
          <Badge variant="outline" className="bg-white/95 backdrop-blur-xs text-[10px] font-semibold shadow-xs">
            {product.categoryName || product.category}
          </Badge>
        </div>

        {/* Floating wishlist heart top-right */}
        {onToggleWishlist && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleWishlist(product._id);
            }}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className={cn(
              "absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm backdrop-blur-xs transition-colors cursor-pointer",
              isWishlisted
                ? "text-red-500"
                : "text-ink-500 hover:text-red-500"
            )}
          >
            <Heart className={cn("h-4 w-4", isWishlisted && "fill-red-500")} />
          </button>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col px-1 pb-1 pt-3.5">
        {/* Rating Row */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-ink-900">
            <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
            {Number(product.rating || 0).toFixed(1)}
            <span className="font-normal text-ink-400">
              ({formatCompactNumber(product.reviewCount || 0)})
            </span>
          </span>
          <span className="truncate text-[11px] text-ink-400">
            {product.fileType}
          </span>
        </div>

        {/* Product Title */}
        <Link href={detailsHref} className="mt-1.5">
          <h3 className="line-clamp-2 min-h-[2.6rem] text-[0.95rem] font-semibold leading-snug text-ink-900 transition-colors group-hover:text-emerald-800">
            {product.name}
          </h3>
        </Link>

        {/* Seller Name */}
        <p className="mt-1 truncate text-xs text-ink-500">
          by{" "}
          <span className="font-medium text-ink-700">{product.sellerName}</span>
        </p>

        {/* Bottom Price + Action Row (locked to bottom for uniform height) */}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3.5">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-bold text-ink-900">
              {displayPrice === 0 ? "Free" : formatPrice(displayPrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-ink-400 line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href={detailsHref}
              className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-sage-100"
            >
              View Details
            </Link>
            {onAddToCart && (
              <button
                type="button"
                onClick={() => onAddToCart(product)}
                aria-label={`Add ${product.name} to cart`}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-sage-100 text-emerald-800 transition-colors hover:bg-emerald-800 hover:text-white cursor-pointer"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
