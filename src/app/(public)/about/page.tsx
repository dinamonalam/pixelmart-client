import Link from "next/link";
import { ArrowRight, Globe2, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata = { title: "About PixelMart" };

const PILLARS = [
  {
    icon: Sparkles,
    title: "Curated Quality Standards",
    desc: "Every submitted asset is reviewed by our Admin team before appearing in the public catalog, keeping design and code standards consistently high.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Purchases & Downloads",
    desc: "Payments are verified server-side through Stripe, and digital downloads are stored privately and released only to verified purchasers.",
  },
  {
    icon: Users,
    title: "Creator-First Economics",
    desc: "Independent creators retain 90% of every verified sale with a transparent 10% platform commission and real-time earnings reporting.",
  },
  {
    icon: Globe2,
    title: "Built for Global Teams",
    desc: "From Next.js templates and SaaS dashboards to editorial illustrations and pitch decks, assets are ready for modern product workflows.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-cream-50">
      <section className="bg-pixel-emerald py-16 text-white sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-400">
            About PixelMart
          </p>
          <h1 className="mt-3 font-serif text-4xl font-bold leading-tight sm:text-5xl">
            Empowering Independent{" "}
            <span className="text-gold-400">Digital Creators</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-cream-100/80">
            PixelMart is a multi-vendor digital marketplace built to help
            designers, developers, illustrators, and authors sell high-craft
            digital assets while giving teams a trusted place to discover and
            download them securely.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          title="Built Around Trust & Craft"
          subtitle="Four principles that shape every transaction on PixelMart."
          align="center"
        />

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex h-full flex-col rounded-2xl border border-cream-200 bg-white p-6 shadow-[var(--shadow-card)]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sage-100 text-emerald-800">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-serif text-lg font-bold text-ink-900">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 rounded-3xl border border-sage-200 bg-sage-100 p-8 text-center sm:p-10">
          <h2 className="font-serif text-2xl font-bold text-ink-900 sm:text-3xl">
            Explore our growing library or open your shop
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-ink-500">
            Whether you are building your next product or sharing your own
            creative work, PixelMart gives you the tools to launch faster.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/explore">
              <Button variant="primary" size="lg">
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/become-a-seller">
              <Button variant="emerald" size="lg">
                Become a Seller
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
