"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  CreditCard,
  FileArchive,
  HardDrive,
  Heart,
  Loader2,
  MessageSquareText,
  ShieldCheck,
  ShoppingCart,
  Star,
  Tag,
  Trash2,
  Edit3,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { formatCompactNumber, formatPrice } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import { useCart } from "@/providers/cart-provider";
import type { ApiResponse, Product, Review } from "@/types";

interface ProductDetails extends Product {
  sellerProductCount?: number;
  updates?: Array<{ version: string; note: string; date: string }>;
  reviews?: Review[];
}

export default function ProductDetailsPage() {
  const params = useParams<{ idOrSlug: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { addItem, isInCart } = useCart();

  const [product, setProduct] = useState<ProductDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);
  const [activeImage, setActiveImage] = useState("");
  const [wishlisted, setWishlisted] = useState(false);

  // Review state (wired to Phase 8 endpoints gracefully)
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const loadProduct = useCallback(async () => {
    if (!params?.idOrSlug) return;
    setLoading(true);
    setNotFoundError(false);
    try {
      const res = await apiFetch<ApiResponse<ProductDetails>>(
        `/api/products/${encodeURIComponent(params.idOrSlug)}`
      );
      setProduct(res.data);
      setActiveImage(res.data.thumbnail);
    } catch {
      setNotFoundError(true);
    } finally {
      setLoading(false);
    }
  }, [params?.idOrSlug]);

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  useEffect(() => {
    if (user?.wishlist && product?._id) {
      setWishlisted(user.wishlist.includes(product._id));
    }
  }, [user, product]);

  const gallery = useMemo(() => {
    if (!product) return [];
    const list = [product.thumbnail, ...(product.previewImages || [])].filter(
      Boolean
    );
    return Array.from(new Set(list));
  }, [product]);

  const hasDiscount =
    product &&
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const finalPrice = product
    ? hasDiscount
      ? Number(product.discountPrice)
      : product.price
    : 0;

  const isOwnProduct = Boolean(user && product && user.id === product.sellerId);
  const alreadyInCart = product ? isInCart(product._id) : false;

  const redirectToLoginWithReturn = () => {
    const returnUrl = `/products/${product?.slug || params.idOrSlug}`;
    toast.info("Please log in to purchase digital products.");
    router.push(`/login?redirect=${encodeURIComponent(returnUrl)}`);
  };

  const handleAddToCart = () => {
    if (!product) return;
    if (!user) {
      redirectToLoginWithReturn();
      return;
    }
    if (isOwnProduct) {
      toast.error("You cannot purchase your own product.");
      return;
    }
    if (user.role !== "buyer") {
      toast.info("Only Buyer accounts can purchase products.");
      return;
    }
    addItem(product);
  };

  const handleBuyNow = () => {
    if (!product) return;
    if (!user) {
      const returnUrl = `/checkout?buy=${encodeURIComponent(product.slug || product._id)}`;
      toast.info("Please log in to complete your purchase.");
      router.push(`/login?redirect=${encodeURIComponent(returnUrl)}`);
      return;
    }
    if (isOwnProduct) {
      toast.error("You cannot purchase your own product.");
      return;
    }
    if (user.role !== "buyer") {
      toast.info("Only Buyer accounts can purchase products.");
      return;
    }
    addItem(product, true);
    router.push("/checkout");
  };

  const handleToggleWishlist = async () => {
    if (!product) return;
    if (!user) {
      redirectToLoginWithReturn();
      return;
    }
    try {
      const res = await apiFetch<ApiResponse<{ wishlisted: boolean }>>(
        `/api/wishlist/${product._id}`,
        { method: "POST" }
      );
      setWishlisted(Boolean(res.data?.wishlisted));
      toast.success(
        res.data?.wishlisted
          ? "Saved to your wishlist."
          : "Removed from your wishlist."
      );
    } catch {
      setWishlisted((prev) => !prev);
      toast.info("Wishlist endpoint will be activated in Phase 12.");
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !user) return;
    if (reviewComment.trim().length < 5) {
      toast.error("Please write at least 5 characters for your review.");
      return;
    }
    setReviewSubmitting(true);
    try {
      if (editingReviewId) {
        await apiFetch(`/api/reviews/${editingReviewId}`, {
          method: "PATCH",
          body: JSON.stringify({
            rating: reviewRating,
            comment: reviewComment.trim(),
          }),
        });
        toast.success("Review updated!");
      } else {
        await apiFetch("/api/reviews", {
          method: "POST",
          body: JSON.stringify({
            productId: product._id,
            rating: reviewRating,
            comment: reviewComment.trim(),
          }),
        });
        toast.success("Thank you! Your verified review has been published.");
      }
      setReviewComment("");
      setReviewRating(5);
      setEditingReviewId(null);
      await loadProduct();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Only verified purchasers can submit a review for this product."
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!window.confirm("Delete your review?")) return;
    try {
      await apiFetch(`/api/reviews/${reviewId}`, { method: "DELETE" });
      toast.success("Review deleted.");
      await loadProduct();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete review."
      );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-800" />
      </div>
    );
  }

  if (notFoundError || !product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-bold text-ink-900">
          Product Not Found
        </h1>
        <p className="mt-3 text-sm text-ink-500">
          This digital product may be pending approval, archived, or removed.
        </p>
        <Link href="/explore" className="mt-6 inline-block">
          <Button variant="primary">Explore Approved Products</Button>
        </Link>
      </div>
    );
  }

  const discountAmount = hasDiscount
    ? Number((product.price - Number(product.discountPrice)).toFixed(2))
    : 0;

  return (
    <div className="bg-cream-50 pb-20">
      {/* Breadcrumb Strip */}
      <div className="border-b border-cream-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3.5 text-xs text-ink-500 sm:px-6 lg:px-8">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 hover:text-emerald-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Explore Products
          </Link>
          <span>/</span>
          <Link
            href={`/explore?category=${encodeURIComponent(product.category)}`}
            className="hover:text-emerald-800"
          >
            {product.categoryName || product.category}
          </Link>
          <span>/</span>
          <span className="truncate font-medium text-ink-900">
            {product.name}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 7 Cols: Preview Gallery + Description + Reviews */}
          <div className="space-y-8 lg:col-span-7 xl:col-span-8">
            {/* Gallery Card */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="overflow-hidden rounded-3xl border border-cream-200 bg-white p-3 shadow-[var(--shadow-card)] sm:p-4"
            >
              <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-cream-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeImage || product.thumbnail}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>

              {gallery.length > 1 && (
                <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                  {gallery.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(imgUrl)}
                      className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                        activeImage === imgUrl
                          ? "border-emerald-700 ring-2 ring-gold-400/40"
                          : "border-transparent opacity-75 hover:opacity-100"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imgUrl}
                        alt={`${product.name} preview ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Description & Details */}
            <Card className="p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-ink-900">
                  About This Asset
                </h2>
                <p className="mt-3 text-sm font-medium leading-relaxed text-ink-700">
                  {product.shortDescription}
                </p>
                <div className="mt-4 h-px bg-cream-200" />
                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-ink-600">
                  {product.description}
                </p>
              </div>

              {product.tags && product.tags.length > 0 && (
                <div className="pt-2">
                  <h3 className="mb-2.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-500">
                    <Tag className="h-3.5 w-3.5" />
                    Tags
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {product.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/explore?search=${encodeURIComponent(tag)}`}
                      >
                        <Badge
                          variant="default"
                          className="hover:bg-emerald-800 hover:text-gold-300 transition-colors"
                        >
                          #{tag}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {product.updates && product.updates.length > 0 && (
                <div className="rounded-2xl border border-sage-200 bg-sage-100/50 p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                    Version History &amp; Updates
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-ink-700">
                    {product.updates.map((upd, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Badge variant="gold" className="px-2 py-0 text-[10px]">
                          v{upd.version}
                        </Badge>
                        <span>
                          {upd.note}{" "}
                          <span className="text-ink-400">
                            ({new Date(upd.date).toLocaleDateString()})
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>

            {/* Verified Customer Reviews */}
            <Card className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-ink-900">
                    Verified Reviews
                  </h2>
                  <p className="text-xs text-ink-500">
                    Only verified purchasers can review this product. One review
                    per buyer.
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-2xl bg-gold-100 px-4 py-2">
                  <Star className="h-5 w-5 fill-gold-400 text-gold-400" />
                  <span className="text-lg font-bold text-emerald-950">
                    {Number(product.rating || 0).toFixed(1)}
                  </span>
                  <span className="text-xs text-ink-500">
                    ({product.reviewCount || 0})
                  </span>
                </div>
              </div>

              {/* Review Submission Form (Buyers only, not own product) */}
              {user?.role === "buyer" && !isOwnProduct && (
                <form
                  onSubmit={handleSubmitReview}
                  className="space-y-3 rounded-2xl border border-cream-200 bg-cream-50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-ink-900">
                      {editingReviewId
                        ? "Update Your Review"
                        : "Write a Verified Review"}
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setReviewRating(num)}
                          aria-label={`Rate ${num} stars`}
                          className="cursor-pointer p-0.5"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              num <= reviewRating
                                ? "fill-gold-400 text-gold-400"
                                : "text-cream-200"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share how this digital asset helped your project..."
                    className="w-full rounded-xl border border-cream-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-gold-400/40"
                    required
                  />
                  <div className="flex items-center justify-end gap-2">
                    {editingReviewId && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingReviewId(null);
                          setReviewComment("");
                          setReviewRating(5);
                        }}
                      >
                        Cancel
                      </Button>
                    )}
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={reviewSubmitting}
                    >
                      {reviewSubmitting
                        ? "Submitting..."
                        : editingReviewId
                        ? "Update Review"
                        : "Submit Review"}
                    </Button>
                  </div>
                </form>
              )}

              {/* Reviews List */}
              {product.reviews && product.reviews.length > 0 ? (
                <div className="divide-y divide-cream-200/80">
                  {product.reviews.map((review) => {
                    const isMine = user?.id === review.buyerId;
                    return (
                      <div key={review._id} className="py-4 first:pt-0 last:pb-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            {review.buyerImage ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={review.buyerImage}
                                alt={review.buyerName}
                                className="h-9 w-9 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-800 text-xs font-bold text-gold-300">
                                {review.buyerName.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <p className="text-sm font-semibold text-ink-900">
                                {review.buyerName}
                              </p>
                              <div className="flex items-center gap-1.5">
                                <div className="flex">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`h-3.5 w-3.5 ${
                                        i < review.rating
                                          ? "fill-gold-400 text-gold-400"
                                          : "text-cream-200"
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="text-[11px] text-ink-400">
                                  {new Date(
                                    review.createdAt
                                  ).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>

                          {isMine && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingReviewId(review._id);
                                  setReviewRating(review.rating);
                                  setReviewComment(review.comment);
                                }}
                                aria-label="Edit review"
                                className="rounded-lg p-1.5 text-ink-500 hover:bg-cream-100 cursor-pointer"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteReview(review._id)}
                                aria-label="Delete review"
                                className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                        <p className="mt-2.5 text-sm leading-relaxed text-ink-600">
                          {review.comment}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-cream-200 py-10 text-center">
                  <MessageSquareText className="mx-auto h-8 w-8 text-ink-400" />
                  <p className="mt-2 text-sm text-ink-500">
                    No verified reviews yet. Be the first purchaser to share
                    your experience.
                  </p>
                </div>
              )}
            </Card>
          </div>

          {/* Right 5 Cols: Sticky Purchase & Summary Panel */}
          <aside className="lg:col-span-5 xl:col-span-4">
            <div className="sticky top-24 space-y-5">
              <Card className="p-6 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="gold">
                    {product.categoryName || product.category}
                  </Badge>
                  <button
                    type="button"
                    onClick={handleToggleWishlist}
                    aria-label="Toggle wishlist"
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border border-cream-200 transition-colors cursor-pointer ${
                      wishlisted
                        ? "border-red-200 bg-red-50 text-red-500"
                        : "bg-cream-50 text-ink-500 hover:text-red-500"
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${wishlisted ? "fill-red-500" : ""}`}
                    />
                  </button>
                </div>

                <div>
                  <h1 className="font-serif text-2xl font-bold leading-snug text-ink-900 sm:text-[1.7rem]">
                    {product.name}
                  </h1>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-ink-500">
                    <span className="inline-flex items-center gap-1 font-semibold text-ink-900">
                      <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                      {Number(product.rating || 0).toFixed(1)} (
                      {formatCompactNumber(product.reviewCount || 0)} reviews)
                    </span>
                    <span>&bull;</span>
                    <span>{product.totalSales || 0} sales</span>
                  </div>
                </div>

                {/* Order Summary Preview */}
                <div className="space-y-2 rounded-2xl border border-cream-200 bg-cream-50 p-4 text-sm">
                  <div className="flex justify-between text-ink-600">
                    <span>Subtotal</span>
                    <span>{formatPrice(product.price)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700">
                    <span>Applicable Discount</span>
                    <span>
                      {discountAmount > 0
                        ? `-${formatPrice(discountAmount)}`
                        : "$0.00"}
                    </span>
                  </div>
                  <div className="h-px bg-cream-200" />
                  <div className="flex items-baseline justify-between">
                    <span className="font-semibold text-ink-900">
                      Final Amount
                    </span>
                    <span className="font-serif text-2xl font-bold text-emerald-900">
                      {finalPrice === 0 ? "Free" : formatPrice(finalPrice)}
                    </span>
                  </div>
                </div>

                {/* CTA Buttons */}
                <div className="space-y-2.5">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full"
                    onClick={handleBuyNow}
                  >
                    <CreditCard className="h-4 w-4" />
                    Buy Now
                  </Button>
                  <Button
                    variant="emerald"
                    size="lg"
                    className="w-full"
                    onClick={handleAddToCart}
                  >
                    {alreadyInCart ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Added to Cart
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="h-4 w-4" />
                        Add to Cart
                      </>
                    )}
                  </Button>
                </div>

                {/* Technical Specs */}
                <div className="space-y-2.5 border-t border-cream-200 pt-4 text-xs text-ink-600">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-ink-500">
                      <FileArchive className="h-4 w-4 text-emerald-800" />
                      File Type
                    </span>
                    <span className="font-semibold text-ink-900">
                      {product.fileType}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-ink-500">
                      <HardDrive className="h-4 w-4 text-emerald-800" />
                      File Size
                    </span>
                    <span className="font-semibold text-ink-900">
                      {product.fileSize}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-ink-500">
                      <Calendar className="h-4 w-4 text-emerald-800" />
                      Last Updated
                    </span>
                    <span className="font-semibold text-ink-900">
                      {new Date(
                        product.updatedAt || product.createdAt
                      ).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Trust Highlights */}
                <div className="grid grid-cols-2 gap-2 border-t border-cream-200 pt-4 text-[11px] font-medium text-ink-700">
                  <div className="flex items-center gap-1.5 rounded-xl bg-sage-100/70 px-2.5 py-2">
                    <Zap className="h-3.5 w-3.5 text-emerald-800" />
                    Instant Download
                  </div>
                  <div className="flex items-center gap-1.5 rounded-xl bg-sage-100/70 px-2.5 py-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-800" />
                    Stripe Verified
                  </div>
                </div>
              </Card>

              {/* Seller Profile Card */}
              <Card className="p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-400">
                  Created By
                </p>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <Link
                    href={`/sellers/${product.sellerId}`}
                    className="flex items-center gap-3 min-w-0"
                  >
                    {product.sellerImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.sellerImage}
                        alt={product.sellerName}
                        className="h-11 w-11 rounded-full object-cover ring-2 ring-sage-100"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-xs font-bold text-gold-300">
                        {product.sellerName.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="inline-flex items-center gap-1 truncate text-sm font-bold text-ink-900 hover:text-emerald-800">
                        {product.sellerName}
                        {product.sellerVerified && (
                          <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                        )}
                      </p>
                      <p className="text-xs text-ink-500">
                        {product.sellerProductCount ?? 1} published products
                      </p>
                    </div>
                  </Link>
                  <Link href={`/sellers/${product.sellerId}`}>
                    <Button variant="outline" size="sm">
                      View Profile
                    </Button>
                  </Link>
                </div>
              </Card>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
