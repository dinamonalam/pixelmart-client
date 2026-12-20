import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Gem,
  Headphones,
  Image as ImageIcon,
  LayoutGrid,
  Monitor,
  MoreHorizontal,
  Presentation,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";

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
  { label: "Premium Quality Products", icon: Gem },
  { label: "Secure & Reliable Payments", icon: ShieldCheck },
  { label: "Instant Download Access", icon: Zap },
  { label: "Dedicated Support 24/7", icon: Headphones },
];

export default function HomePage() {
  return (
    <div className="bg-cream-50">
      {/* HERO SECTION — Exact Deep Forest Emerald + Gold aesthetic from reference */}
      <section className="relative overflow-hidden bg-pixel-emerald text-white">
        <div className="bg-pixel-grid absolute inset-0 opacity-60" />

        {/* Flowing champagne gold ribbon accent on the right */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 420"
          fill="none"
          className="pointer-events-none absolute -right-24 bottom-0 h-[85%] w-auto opacity-95"
        >
          <path
            d="M120 420C210 340 310 295 430 220C510 170 570 115 620 40V420H120Z"
            fill="url(#heroGoldRibbon)"
          />
          <defs>
            <linearGradient
              id="heroGoldRibbon"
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
          {/* Left Hero Copy & Reusable Search Bar Shell */}
          <div className="lg:col-span-6">
            <h1 className="font-serif text-[2.75rem] font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.75rem]">
              Discover Digital
              <span className="mt-1 block text-gold-400">
                Creativity.
              </span>
            </h1>

            <p className="mt-5 max-w-md text-base leading-relaxed text-cream-100/85 sm:text-[1.05rem]">
              Premium digital assets for creators, designers and dreamers.
            </p>

            {/* Pill Search Form (wired to backend query params in Phase 5) */}
            <form
              action="/explore"
              method="GET"
              className="mt-7 flex max-w-xl items-center gap-2 rounded-full bg-white p-1.5 pl-4 shadow-xl shadow-emerald-950/25"
            >
              <Search className="h-4 w-4 shrink-0 text-ink-400" />
              <input
                type="text"
                name="search"
                placeholder="Search for templates, UI kits, code..."
                className="h-10 w-full bg-transparent text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none"
              />
              <Button
                type="submit"
                variant="primary"
                className="h-10 rounded-full px-6 text-sm font-semibold"
              >
                Search
              </Button>
            </form>

            {/* Popular Quick Tags */}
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
          </div>

          {/* Right Hero Visual Preview of Digital Asset Types */}
          <div className="relative lg:col-span-6">
            <div className="relative mx-auto max-w-lg">
              {/* Floating Happy Customers badge */}
              <div className="absolute -right-2 -top-5 z-20 hidden items-center gap-2.5 rounded-2xl border border-gold-300/30 bg-emerald-950/70 px-4 py-2.5 backdrop-blur-md shadow-xl sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-400/20 text-gold-400">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white leading-tight">
                    100K+
                  </p>
                  <p className="text-[11px] text-cream-100/75 leading-tight">
                    Happy Customers
                  </p>
                </div>
              </div>

              {/* Stylized Laptop Showcase Frame */}
              <div className="relative rounded-3xl border border-white/15 bg-gradient-to-br from-emerald-950 via-[#071f16] to-emerald-900 p-4 shadow-2xl shadow-emerald-950/50">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0e1513] via-[#0a2f22] to-[#062218] p-7 sm:p-9">
                  {/* Decorative glowing emerald/gold abstract orbs */}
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
                        <Button variant="primary" size="sm" className="rounded-full px-4">
                          Explore More
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>

                    {/* Stylized Gold/Emerald Ribbon Artwork */}
                    <div className="relative h-36 w-36 shrink-0 sm:h-40 sm:w-40">
                      <div className="absolute inset-2 rotate-12 rounded-[2rem] border-[14px] border-emerald-500/80 shadow-lg" />
                      <div className="absolute inset-5 -rotate-12 rounded-[1.75rem] border-[12px] border-gold-400/90 shadow-md" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Sparkles className="h-7 w-7 text-gold-300" />
                      </div>
                    </div>
                  </div>
                </div>
                {/* Minimal laptop base lip */}
                <div className="mx-auto mt-3 h-2.5 w-3/4 rounded-b-full bg-gradient-to-r from-neutral-500/40 via-neutral-200/70 to-neutral-500/40" />
              </div>

              {/* Floating asset type icon chips */}
              <div className="absolute -left-4 top-8 z-20 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-emerald-950/85 text-gold-400 shadow-lg backdrop-blur-md">
                <LayoutGrid className="h-5 w-5" />
              </div>
              <div className="absolute -left-6 bottom-12 z-20 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-emerald-950/85 text-white shadow-lg backdrop-blur-md">
                <Code2 className="h-5 w-5" />
              </div>
              <div className="absolute -right-4 bottom-20 z-20 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-300/35 bg-[#0b2a4a]/90 text-sm font-extrabold text-sky-300 shadow-lg backdrop-blur-md">
                Ps
              </div>
              <div className="absolute -right-2 bottom-2 z-20 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-emerald-950/85 text-emerald-200 shadow-lg backdrop-blur-md">
                <ImageIcon className="h-5 w-5" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OVERLAPPING CATEGORY ICON STRIP */}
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

      {/* FEATURED PRODUCTS SECTION PREVIEW (Populated from MongoDB in Phase 6) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <SectionHeading
              title="Featured Products"
              subtitle="Handpicked premium digital assets from top independent creators."
            />
            <Link href="/explore" className="mt-6 inline-block">
              <Button variant="primary" size="md">
                Explore All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-3">
            {[
              {
                title: "UI Kits & Systems",
                desc: "Design systems, Figma tokens, and dashboards ready to ship.",
                tag: "Figma",
              },
              {
                title: "Next.js Templates",
                desc: "Production-grade starter templates with clean TypeScript.",
                tag: "Source Code",
              },
              {
                title: "Illustrations & Icons",
                desc: "Editorial vectors, 3D packs, and crisp icon collections.",
                tag: "Graphics",
              },
            ].map((item) => (
              <Link
                key={item.title}
                href={`/explore?search=${encodeURIComponent(item.tag)}`}
                className="group flex h-full flex-col justify-between rounded-2xl border border-cream-200 bg-white p-5 shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
              >
                <div>
                  <div className="flex h-36 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-700 p-4 text-center">
                    <span className="rounded-full border border-gold-300/40 bg-white/10 px-3 py-1 text-xs font-semibold text-gold-300 backdrop-blur-sm">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-ink-900 group-hover:text-emerald-800">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-500">
                    {item.desc}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  Browse collection
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE PIXELMART + BECOME A SELLER BANNER */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-sage-200 bg-sage-100 shadow-[var(--shadow-card)] lg:grid-cols-12">
          <div className="flex flex-col justify-center gap-8 p-7 sm:p-9 lg:col-span-8 lg:flex-row lg:items-center">
            <div className="lg:max-w-[200px]">
              <h2 className="font-serif text-2xl font-bold leading-tight text-ink-900">
                Why Choose PixelMart?
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-ink-500">
                A better marketplace for digital creators and buyers.
              </p>
            </div>

            <div className="grid flex-1 grid-cols-2 gap-5 sm:grid-cols-4 lg:divide-x lg:divide-sage-200 lg:gap-0">
              {WHY_FEATURES.map(({ label, icon: Icon }) => (
                <div
                  key={label}
                  className="flex flex-col items-center gap-2.5 px-3 text-center"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-emerald-800 shadow-xs">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="text-xs font-semibold leading-snug text-ink-900">
                    {label}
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
                Join our creative community and monetize your digital assets today.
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
      </section>
    </div>
  );
}
