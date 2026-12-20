"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Filter,
  Loader2,
  PackageOpen,
  RotateCcw,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Pagination } from "@/components/shared/pagination";
import { ProductCard } from "@/components/shared/product-card";
import { ProductSearchBar } from "@/components/shared/product-search-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { ApiResponse, Category, Product } from "@/types";

const FILE_TYPES = ["FIG", "ZIP", "PSD", "PDF", "PPTX", "SVG", "AI", "SKETCH"];
const SORT_OPTIONS = [
  { label: "Recently Added", value: "newest" },
  { label: "Best Selling / Most Popular", value: "best_selling" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
];
const PAGE_SIZE = 12;

function ExploreProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Single source of truth: URL query parameters
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const rating = searchParams.get("rating") || "";
  const fileType = searchParams.get("fileType") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1, pageSize: PAGE_SIZE });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Local draft inputs for price range
  const [minDraft, setMinDraft] = useState(minPrice);
  const [maxDraft, setMaxDraft] = useState(maxPrice);

  useEffect(() => {
    setMinDraft(minPrice);
    setMaxDraft(maxPrice);
  }, [minPrice, maxPrice]);

  const updateParams = useCallback(
    (updates: Record<string, string | number | null>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === "" || value === undefined) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      });
      if (resetPage) next.set("page", "1");
      const qs = next.toString();
      router.push(qs ? `/explore?${qs}` : "/explore", { scroll: true });
    },
    [router, searchParams]
  );

  const clearAllFilters = () => {
    setMinDraft("");
    setMaxDraft("");
    router.push("/explore");
  };

  // Load active categories once
  useEffect(() => {
    apiFetch<ApiResponse<Category[]>>("/api/categories")
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  // Fetch filtered/sorted/paginated products from backend whenever URL changes
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const query = new URLSearchParams();
        if (search) query.set("search", search);
        if (category) query.set("category", category);
        if (minPrice) query.set("minPrice", minPrice);
        if (maxPrice) query.set("maxPrice", maxPrice);
        if (rating) query.set("rating", rating);
        if (fileType) query.set("fileType", fileType);
        query.set("sort", sort);
        query.set("page", String(page));
        query.set("limit", String(PAGE_SIZE));

        const res = await apiFetch<ApiResponse<Product[]>>(
          `/api/products?${query.toString()}`
        );
        setProducts(res.data || []);
        setMeta({
          total: res.meta?.total ?? 0,
          page: res.meta?.page ?? page,
          totalPages: res.meta?.totalPages ?? 1,
          pageSize: res.meta?.pageSize ?? PAGE_SIZE,
        });
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to load products."
        );
      } finally {
        setLoading(false);
      }
    };
    void fetchProducts();
  }, [search, category, minPrice, maxPrice, rating, fileType, sort, page]);

  const activeFilterCount = [search, category, minPrice, maxPrice, rating, fileType].filter(
    Boolean
  ).length;

  const applyPriceRange = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ minPrice: minDraft.trim() || null, maxPrice: maxDraft.trim() || null });
  };

  const renderFilterControls = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-cream-200 pb-3">
        <span className="inline-flex items-center gap-2 text-sm font-bold text-ink-900">
          <Filter className="h-4 w-4 text-emerald-800" />
          Filters
          {activeFilterCount > 0 && (
            <Badge variant="gold" className="px-2 py-0 text-[10px]">
              {activeFilterCount}
            </Badge>
          )}
        </span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
          >
            Reset All
          </button>
        )}
      </div>

      {/* Category */}
      <div>
        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-ink-500">
          Category
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => updateParams({ category: null })}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
              !category
                ? "bg-emerald-800 text-gold-300"
                : "text-ink-700 hover:bg-sage-100"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => updateParams({ category: cat.slug })}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                category === cat.slug
                  ? "bg-emerald-800 text-gold-300"
                  : "text-ink-700 hover:bg-sage-100"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-ink-500">
          Price Range ($)
        </h3>
        <form onSubmit={applyPriceRange} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              min="0"
              step="1"
              value={minDraft}
              onChange={(e) => setMinDraft(e.target.value)}
              placeholder="Min"
              className="h-9 text-xs"
            />
            <Input
              type="number"
              min="0"
              step="1"
              value={maxDraft}
              onChange={(e) => setMaxDraft(e.target.value)}
              placeholder="Max"
              className="h-9 text-xs"
            />
          </div>
          <Button type="submit" variant="outline" size="sm" className="w-full">
            Apply Price
          </Button>
        </form>
      </div>

      {/* Minimum Rating */}
      <div>
        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-ink-500">
          Minimum Rating
        </h3>
        <div className="space-y-1">
          {[
            { label: "Any Rating", value: "" },
            { label: "4.5 & up", value: "4.5" },
            { label: "4.0 & up", value: "4" },
            { label: "3.0 & up", value: "3" },
          ].map((opt) => (
            <button
              key={opt.value || "any"}
              type="button"
              onClick={() => updateParams({ rating: opt.value || null })}
              className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                rating === opt.value
                  ? "bg-emerald-800 text-gold-300"
                  : "text-ink-700 hover:bg-sage-100"
              }`}
            >
              {opt.value && <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />}
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* File Type */}
      <div>
        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-ink-500">
          File Type
        </h3>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => updateParams({ fileType: null })}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
              !fileType
                ? "bg-emerald-800 text-gold-300"
                : "border border-cream-200 bg-white text-ink-700 hover:bg-sage-100"
            }`}
          >
            All
          </button>
          {FILE_TYPES.map((ft) => (
            <button
              key={ft}
              type="button"
              onClick={() =>
                updateParams({ fileType: fileType === ft ? null : ft })
              }
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                fileType.toUpperCase() === ft
                  ? "bg-emerald-800 text-gold-300"
                  : "border border-cream-200 bg-white text-ink-700 hover:bg-sage-100"
              }`}
            >
              {ft}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-cream-50">
      {/* Emerald Explore Header Banner */}
      <section className="bg-pixel-emerald py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
            PixelMart Catalog
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
            Explore Digital <span className="text-gold-400">Products</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-cream-100/80">
            Browse curated templates, UI kits, source code, illustrations, and
            creative assets — filtered and sorted directly from our database.
          </p>

          <div className="mt-6 max-w-2xl">
            <ProductSearchBar
              initialValue={search}
              onSearch={(kw) => updateParams({ search: kw || null })}
              placeholder="Search by name, description, creator, or tag..."
            />
          </div>
        </div>
      </section>

      {/* Main Filter Sidebar + Product Grid */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
          {/* Desktop Sticky Filter Panel */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-cream-200 bg-white p-5 shadow-[var(--shadow-card)]">
              {renderFilterControls()}
            </div>
          </aside>

          {/* Mobile Filters Modal */}
          {mobileFiltersOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <div
                className="fixed inset-0 bg-emerald-950/60 backdrop-blur-xs"
                onClick={() => setMobileFiltersOpen(false)}
              />
              <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-2xl">
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-serif text-lg font-bold text-ink-900">
                    Filter Products
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="rounded-lg p-1.5 text-ink-500 hover:bg-cream-100 cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                {renderFilterControls()}
              </div>
            </div>
          )}

          {/* Results Column */}
          <div className="space-y-6">
            {/* Toolbar: Result count, Mobile Filter btn, Sort */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cream-200 bg-white px-4 py-3 shadow-[var(--shadow-card)]">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-cream-200 bg-cream-50 px-3 py-1.5 text-xs font-semibold text-ink-900 lg:hidden cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-800" />
                  Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
                </button>
                <p className="text-xs text-ink-500">
                  {loading ? (
                    "Loading products..."
                  ) : (
                    <>
                      <strong className="text-ink-900">{meta.total}</strong>{" "}
                      approved {meta.total === 1 ? "product" : "products"} found
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="sort-select" className="text-xs font-medium text-ink-500">
                  Sort by:
                </label>
                <select
                  id="sort-select"
                  value={sort}
                  onChange={(e) => updateParams({ sort: e.target.value })}
                  className="h-9 rounded-xl border border-cream-200 bg-cream-50 px-3 text-xs font-semibold text-ink-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-gold-400/40"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {search && (
                  <Badge variant="gold" className="gap-1.5 py-1 pl-3 pr-2">
                    Search: &ldquo;{search}&rdquo;
                    <button
                      type="button"
                      onClick={() => updateParams({ search: null })}
                      className="cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {category && (
                  <Badge variant="default" className="gap-1.5 py-1 pl-3 pr-2">
                    Category: {category}
                    <button
                      type="button"
                      onClick={() => updateParams({ category: null })}
                      className="cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {(minPrice || maxPrice) && (
                  <Badge variant="default" className="gap-1.5 py-1 pl-3 pr-2">
                    Price: ${minPrice || "0"} – ${maxPrice || "∞"}
                    <button
                      type="button"
                      onClick={() => updateParams({ minPrice: null, maxPrice: null })}
                      className="cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {rating && (
                  <Badge variant="default" className="gap-1.5 py-1 pl-3 pr-2">
                    Rating: {rating}+ ★
                    <button
                      type="button"
                      onClick={() => updateParams({ rating: null })}
                      className="cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {fileType && (
                  <Badge variant="default" className="gap-1.5 py-1 pl-3 pr-2">
                    File: {fileType.toUpperCase()}
                    <button
                      type="button"
                      onClick={() => updateParams({ fileType: null })}
                      className="cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
              </div>
            )}

            {/* Product Grid / Loading / Empty State */}
            {loading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-cream-200 bg-white p-3 space-y-3"
                  >
                    <Skeleton className="aspect-[16/10] w-full" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-5 w-4/5" />
                    <Skeleton className="h-4 w-1/2" />
                    <div className="flex justify-between pt-2">
                      <Skeleton className="h-6 w-20" />
                      <Skeleton className="h-8 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-3xl border border-cream-200 bg-white px-6 py-20 text-center shadow-[var(--shadow-card)]">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sage-100 text-emerald-800">
                  <PackageOpen className="h-8 w-8" />
                </div>
                <h2 className="mt-5 font-serif text-2xl font-bold text-ink-900">
                  No Matching Products Found
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
                  We couldn&apos;t find any approved digital assets matching your
                  current search or filters. Try adjusting your keywords or
                  clearing filters.
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  className="mt-6"
                  onClick={clearAllFilters}
                >
                  <RotateCcw className="h-4 w-4" />
                  Clear All Filters
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                <Pagination
                  page={meta.page}
                  totalPages={meta.totalPages}
                  total={meta.total}
                  pageSize={meta.pageSize}
                  onPageChange={(nextPage) =>
                    updateParams({ page: nextPage }, false)
                  }
                  className="pt-4"
                />
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-800" />
        </div>
      }
    >
      <ExploreProductsContent />
    </Suspense>
  );
}
