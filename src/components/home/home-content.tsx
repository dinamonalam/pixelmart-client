"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  ChevronDown,
  Code2,
  Download,
  Flame,
  Gem,
  Headphones,
  Image as ImageIcon,
  LayoutGrid,
  Monitor,
  MoreHorizontal,
  Presentation,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { AiRecommender } from "@/components/shared/ai-recommender";
import { MotionSection } from "@/components/shared/motion-section";
import { ProductCard } from "@/components/shared/product-card";
import { ProductSearchBar } from "@/components/shared/product-search-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { useCart } from "@/providers/cart-provider";
import type { ApiResponse, Product } from "@/types";

interface FeaturedCreator {
  sellerId: string;
  name: string;
  image: string | null;
  isVerifiedSeller: boolean;
  bio: string;
  productCount: number;
  totalSales: number;
  avgRating: number;
}

interface HomeReview {
  _id: string;
  productId: string;
  productName: string;
  productSlug: string;
  productThumbnail: string | null;
  buyerName: string;
  buyerImage: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}

interface HighlightsPayload {
  featured: Product[];
  trending: Product[];
  recentlyAdded: Product[];
  featuredCreators: FeaturedCreator[];
  customerReviews: HomeReview[];
}

const POPULAR_TAGS = ["UI Kit", "Template", "Illustration", "E-book"];

const CATEGORY_STRIP = [
  { label: "Website Templates", slug: "website-templates", icon: Monitor },
  { label: "UI Kits", slug: "ui-kits", icon: LayoutGrid },
  { label: "Source Code", slug: "source-code", icon: Code2 },
  { label: "Graphics & Illustrations", slug: "graphics-illustrations", icon: ImageIcon },
  { label: "E-Books", slug: "e-books", icon: BookOpen },
  { label: "Presentation Templates", slug: "presentation-templates", icon: Presentation },
  { label: "& More", slug: "", icon: MoreHorizontal },
];

const WHY_FEATURES = [
  {
    title: "Premium Quality Products",
    desc: "Admin-reviewed assets ensuring crisp craft and clean code.",
    icon: Gem,
  },
  {
    title: "Secure & Reliable Payments",
    desc: "Server-verified Stripe checkout keeps every order protected.",
    icon: ShieldCheck,
  },
  {
    title: "Instant Download Access",
    desc: "Private storage delivers files immediately after purchase.",
    icon: Zap,
  },
  {
    title: "Creator-Friendly Tools",
    desc: "Transparent 10% commission and real-time analytics dashboards.",
    icon: Headphones,
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: Search,
    title: "Discover Curated Assets",
    desc: "Search and filter verified templates, UI kits, codebases, and creative packs by category, price, rating, and file type.",
  },
  {
    step: "02",
    icon: ShieldCheck,
    title: "Purchase Securely",
    desc: "Check out smoothly with Stripe-verified payment processing and transparent order summaries before you pay.",
  },
  {
    step: "03",
    icon: Download,
    title: "Download Instantly",
    desc: "Access your private digital files anytime from your Buyer Dashboard and share verified reviews with the community.",
  },
];

const FAQ_ITEMS = [
  {
    q: "How do I download a product after purchasing?",
    a: "Once Stripe verifies your payment, your digital asset unlocks immediately inside your Buyer Dashboard under My Purchases with secure private download access.",
  },
  {
    q: "How can I become a Seller on PixelMart?",
    a: "Create a free account, visit Become a Seller, and submit your store details. Once an Admin approves your application, your role automatically upgrades to Seller.",
  },
  {
    q: "What commission does PixelMart charge creators?",
    a: "Creators keep 90% of every verified sale while PixelMart applies a flat 10% platform commission — tracked transparently in your Seller Earnings dashboard.",
  },
];

function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="space-y-3 rounded-2xl border border-cream-200 bg-white p-3"
        >
          <Skeleton className="aspect-[16/10] w-full" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-4 w-1/2" />
          <div className="flex justify-between pt-2">
            <Skeleton className="h-6 w-16" />
            <Skeleton className="h-8 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function HomeContent() {
  const { addItem } = useCart();
  const [data, setData] = useState<HighlightsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    apiFetch<ApiResponse<HighlightsPayload>>("/api/products/highlights")
      .then((res) => setData(res.data))
      .catch(() => {
        setData({
          featured: [],
          trending: [],
          recentlyAdded: [],
          featuredCreators: [],
          customerReviews: [],
        });
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-cream-50">
      {/* 1. HERO / BANNER SECTION — Exact Deep Forest Emerald & Gold Mockup */}
      <section className="relative overflow-hidden bg-pixel-emerald text-white">
        <div className="bg-pixel-grid absolute inset-0 opacity-60" />

        {/* Flowing champagne gold ribbon accent */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 420"
          fill="none"
          className="pointer-events-none absolute -right-24 bottom-0 h-[85%] w-auto opacity-95"
        >
          <path
            d="M120 420C210 340 310 295 430 220C510 170 570 115 620 40V420H120Z"
            fill="url(#heroGoldRibbonLive)"
          />
          <defs>
            <linearGradient
              id="heroGoldRibbonLive"
              x1="210"
              y1="380"
              x2="600"
              y2="60"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#DFB95E" stopOpacity="0.92" />
              <stop offset="0.55" stopColor="#F4DFAA" stopOpacity="0.95" />
              <stop offset="1" stopColor="#EAC876" stopOpacity="0.65" />
            </linearGradient>
          </defs>
        </svg>

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 pb-24 pt-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:pb-28 lg:pt-16">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6"
          >
            <h1 className="font-serif text-[2.75rem] font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.75rem]">
              Discover Digital
              <span className="mt-1 block text-gold-400">Creativity.</span>
            </h1>

            <p className="mt-5 max-w-md text-base leading-relaxed text-cream-100/85 sm:text-[1.05rem]">
              Premium digital assets for creators, designers and dreamers.
            </p>

            {/* Reusable Search Bar redirecting to /explore?search=... */}
            <div className="mt-7 max-w-xl">
              <ProductSearchBar
                redirectOnSubmit
                placeholder="Search for templates, UI kits, code..."
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-cream-100/80">
                Popular:
              </span>
              {POPULAR_TAGS.map((tag) => (
                <Link
                  key={tag}
                  href={`/explore?search=${encodeURIComponent(tag)}`}
                  className="rounded-full border border-white/20 bg-white/[0.06] px-3 py-1 text-xs font-medium text-cream-50/90 transition-colors hover:border-gold-400/60 hover:bg-white/10 hover:text-gold-300"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Visual Preview of Digital Asset Types */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="relative lg:col-span-6"
          >
            <div className="relative mx-auto max-w-lg">
              <div className="absolute -right-2 -top-5 z-20 hidden items-center gap-2.5 rounded-2xl border border-gold-300/30 bg-emerald-950/75 px-4 py-2.5 shadow-xl backdrop-blur-md sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-400/20 text-gold-400">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight text-white">
                    100K+
                  </p>
                  <p className="text-[11px] leading-tight text-cream-100/75">
                    Happy Customers
                  </p>
                </div>
              </div>

              <div className="relative rounded-3xl border border-white/15 bg-gradient-to-br from-emerald-950 via-[#071f16] to-emerald-900 p-4 shadow-2xl shadow-emerald-950/50">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0e1513] via-[#0a2f22] to-[#062218] p-7 sm:p-9">
                  <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-emerald-500/30 blur-3xl" />
                  <div className="pointer-events-none absolute bottom-0 right-10 h-28 w-28 rounded-full bg-gold-400/25 blur-2xl" />

                  <div className="relative z-10 flex items-center justify-between gap-4">
                    <div className="space-y-4">
                      <p className="font-serif text-3xl font-bold leading-[1.08] text-white sm:text-[2.15rem]">
                        Build
                        <br />
                        Create
                        <br />
                        <span className="text-gold-400">Inspire</span>
                      </p>
                      <Link href="/explore">
                        <Button
                          variant="primary"
                          size="sm"
                          className="rounded-full px-4"
                        >
                          Explore More
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>

                    <div className="relative h-36 w-36 shrink-0 sm:h-40 sm:w-40">
                      <div className="absolute inset-2 rotate-12 rounded-[2rem] border-[14px] border-emerald-500/80 shadow-lg" />
                      <div className="absolute inset-5 -rotate-12 rounded-[1.75rem] border-[12px] border-gold-400/90 shadow-md" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Sparkles className="h-7 w-7 text-gold-300" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mx-auto mt-3 h-2.5 w-3/4 rounded-b-full bg-gradient-to-r from-neutral-500/40 via-neutral-200/70 to-neutral-500/40" />
              </div>

              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -left-4 top-8 z-20 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-emerald-950/85 text-gold-400 shadow-lg backdrop-blur-md"
              >
                <LayoutGrid className="h-5 w-5" />
              </motion.div>
              <motion.div
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -left-6 bottom-12 z-20 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-emerald-950/85 text-white shadow-lg backdrop-blur-md"
              >
                <Code2 className="h-5 w-5" />
              </motion.div>
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -right-4 bottom-20 z-20 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-300/35 bg-[#0b2a4a]/90 text-sm font-extrabold text-sky-300 shadow-lg backdrop-blur-md"
              >
                Ps
              </motion.div>
              <div className="absolute -right-2 bottom-2 z-20 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-emerald-950/85 text-emerald-200 shadow-lg backdrop-blur-md">
                <ImageIcon className="h-5 w-5" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. OVERLAPPING CATEGORY STRIP */}
      <section className="relative z-20 mx-auto -mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 divide-y divide-cream-200/70 overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-[var(--shadow-strip)] sm:grid-cols-4 lg:grid-cols-7 lg:divide-x lg:divide-y-0">
          {CATEGORY_STRIP.map(({ label, slug, icon: Icon }) => (
            <Link
              key={label}
              href={slug ? `/explore?category=${slug}` : "/explore"}
              className="group flex flex-col items-center justify-center gap-2 px-3 py-5 text-center transition-colors hover:bg-sage-100/60"
            >
              <Icon className="h-5 w-5 text-emerald-800 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:text-emerald-600" />
              <span className="text-xs font-medium leading-tight text-ink-900">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS (6 Approved Products from MongoDB limit) */}
      <MotionSection className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            title="Featured Products"
            subtitle="Six handpicked premium digital assets curated from top independent creators."
          />
          <Link href="/explore">
            <Button variant="primary" size="md">
              Explore All
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="space-y-3 rounded-2xl border border-cream-200 bg-white p-3"
                >
                  <Skeleton className="aspect-[16/10] w-full" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-5 w-4/5" />
                  <Skeleton className="h-6 w-24" />
                </div>
              ))}
            </div>
          ) : data?.featured && data.featured.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.featured.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAddToCart={addItem}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-cream-200 bg-white px-6 py-12 text-center text-sm text-ink-500">
              Approved featured products will appear here once Sellers publish
              listings and an Admin approves them.
            </div>
          )}
        </div>
      </MotionSection>

      {/* 4. WHY CHOOSE PIXELMART + BECOME A SELLER BANNER */}
      <MotionSection className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-sage-200 bg-sage-100 shadow-[var(--shadow-card)] lg:grid-cols-12">
          <div className="flex flex-col justify-center gap-8 p-7 sm:p-9 lg:col-span-8 lg:flex-row lg:items-center">
            <div className="lg:max-w-[210px]">
              <h2 className="font-serif text-2xl font-bold leading-tight text-ink-900">
                Why Choose PixelMart?
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-ink-500">
                Transparent product info, secure checkout, and instant private
                downloads.
              </p>
            </div>

            <div className="grid flex-1 grid-cols-2 gap-5 sm:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-sage-200">
              {WHY_FEATURES.map(({ title, icon: Icon }) => (
                <div
                  key={title}
                  className="flex flex-col items-center gap-2.5 px-3 text-center"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-emerald-800 shadow-xs">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="text-xs font-semibold leading-snug text-ink-900">
                    {title}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative flex flex-col justify-center overflow-hidden bg-pixel-emerald p-7 text-white sm:p-9 lg:col-span-4">
            <div className="relative z-10">
              <h3 className="font-serif text-2xl font-bold text-white">
                Ready to start?
              </h3>
              <p className="mt-2 max-w-xs text-sm text-cream-100/80">
                Join our creative community and monetize your digital assets
                today.
              </p>
              <Link href="/become-a-seller" className="mt-5 inline-block">
                <Button variant="primary" size="md">
                  Become a Seller
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="pointer-events-none absolute -bottom-12 -right-12 h-40 w-40 rounded-full bg-gold-400/20 blur-2xl" />
          </div>
        </div>
      </MotionSection>

      {/* 5. TRENDING PRODUCTS (Ranked by totalSales) */}
      <MotionSection className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            title="Trending"
            accent="Best Sellers"
            subtitle="Most-purchased digital assets gaining momentum across the marketplace."
          />
          <Link
            href="/explore?sort=best_selling"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:text-emerald-600"
          >
            <Flame className="h-4 w-4 text-gold-600" />
            View All Best Sellers
          </Link>
        </div>

        <div className="mt-8">
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : data?.trending && data.trending.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {data.trending.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAddToCart={addItem}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-cream-200 bg-white px-6 py-10 text-center text-sm text-ink-500">
              Trending products appear dynamically as verified sales grow.
            </p>
          )}
        </div>
      </MotionSection>

      {/* 6. EXTRA SECTION 1: HOW IT WORKS */}
      <MotionSection className="bg-white py-16 border-y border-cream-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            title="How PixelMart Works"
            subtitle="Go from discovery to production in three simple, secure steps."
            align="center"
          />

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map(({ step, icon: Icon, title, desc }) => (
              <div
                key={step}
                className="relative rounded-2xl border border-cream-200 bg-cream-50 p-7 transition-all hover:border-gold-300 hover:shadow-[var(--shadow-card)]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-800 text-gold-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-serif text-3xl font-bold text-gold-400/70">
                    {step}
                  </span>
                </div>
                <h3 className="mt-5 font-serif text-xl font-bold text-ink-900">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </MotionSection>

      {/* 7. EXTRA SECTION 2: RECENTLY ADDED PRODUCTS */}
      <MotionSection className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            title="Recently Added"
            subtitle="Fresh releases newly approved by our curation team."
          />
          <Link
            href="/explore?sort=newest"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:text-emerald-600"
          >
            Browse Latest
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8">
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : data?.recentlyAdded && data.recentlyAdded.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {data.recentlyAdded.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAddToCart={addItem}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-cream-200 bg-white px-6 py-10 text-center text-sm text-ink-500">
              Newly approved products will appear here automatically.
            </p>
          )}
        </div>
      </MotionSection>

      {/* 8. FEATURED CREATORS */}
      <MotionSection className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <SectionHeading
          title="Featured Creators"
          subtitle="Meet independent designers and developers powering PixelMart."
          align="center"
        />

        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-48 w-full rounded-2xl" />
            ))}
          </div>
        ) : data?.featuredCreators && data.featuredCreators.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.featuredCreators.map((creator) => (
              <Link
                key={creator.sellerId}
                href={`/sellers/${creator.sellerId}`}
                className="group flex h-full flex-col items-center rounded-2xl border border-cream-200 bg-white p-6 text-center shadow-[var(--shadow-card)] transition-all hover:-translate-y-1 hover:border-gold-300 hover:shadow-[var(--shadow-card-hover)]"
              >
                {creator.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={creator.image}
                    alt={creator.name}
                    className="h-16 w-16 rounded-full object-cover ring-4 ring-sage-100"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-800 text-lg font-bold text-gold-300 ring-4 ring-sage-100">
                    {creator.name.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <h3 className="mt-4 inline-flex items-center gap-1.5 text-base font-bold text-ink-900 group-hover:text-emerald-800">
                  {creator.name}
                  {creator.isVerifiedSeller && (
                    <BadgeCheck className="h-4 w-4 text-emerald-600" />
                  )}
                </h3>

                <Badge variant="gold" className="mt-2">
                  {creator.productCount}{" "}
                  {creator.productCount === 1 ? "Product" : "Products"}
                </Badge>

                <p className="mt-3 text-xs text-ink-500">
                  {creator.totalSales} sales &bull;{" "}
                  {creator.avgRating.toFixed(1)} avg rating
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-8 rounded-2xl border border-dashed border-cream-200 bg-white px-6 py-10 text-center text-sm text-ink-500">
            Featured sellers appear automatically as approved products are
            published.
          </p>
        )}
      </MotionSection>

      {/* 9. CUSTOMER REVIEWS (4+ Genuine Dynamic Reviews) */}
      <MotionSection className="bg-sage-100/75 py-16 border-t border-sage-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            title="Verified Customer"
            accent="Reviews"
            subtitle="Real feedback from buyers who purchased and shipped with PixelMart assets."
            align="center"
          />

          {data?.customerReviews && data.customerReviews.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              {data.customerReviews.slice(0, 4).map((review) => (
                <div
                  key={review._id}
                  className="flex h-full flex-col justify-between rounded-2xl border border-cream-200 bg-white p-5 shadow-[var(--shadow-card)]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-0.5">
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
                      <Quote className="h-4 w-4 text-gold-400/70" />
                    </div>
                    <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-ink-700">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  </div>

                  <div className="mt-5 border-t border-cream-200/80 pt-3.5">
                    <p className="text-xs font-bold text-ink-900">
                      {review.buyerName}
                    </p>
                    <Link
                      href={`/products/${review.productSlug}`}
                      className="mt-1 block truncate text-xs font-medium text-emerald-800 hover:underline"
                    >
                      {review.productName}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-8 rounded-2xl border border-dashed border-sage-200 bg-white px-6 py-10 text-center text-sm text-ink-500">
              Verified buyer reviews will appear here dynamically once orders
              are completed and reviewed.
            </p>
          )}
        </div>
      </MotionSection>

      {/* AI PRODUCT RECOMMENDATION SECTION */}
      <MotionSection className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <AiRecommender />
      </MotionSection>

      {/* 10. COMPACT FAQ */}
      <MotionSection className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div id="faq" className="scroll-mt-24">
          <SectionHeading
            title="Frequently Asked Questions"
            align="center"
          />
          <div className="mt-8 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-ink-900 cursor-pointer"
                  >
                    {item.q}
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-emerald-800 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-cream-200/70 px-5 py-4 text-sm leading-relaxed text-ink-600">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </MotionSection>
    </div>
  );
}
