import Link from "next/link";
import { Compass, Home } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="w-full max-w-lg rounded-3xl border border-cream-200 bg-white p-8 text-center shadow-[var(--shadow-card)] sm:p-12">
          <p className="font-serif text-7xl font-bold text-emerald-800 sm:text-8xl">
            4<span className="text-gold-400">0</span>4
          </p>
          <h1 className="mt-4 font-serif text-2xl font-bold text-ink-900 sm:text-3xl">
            Page Not Found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-500">
            The digital asset or page you are looking for might have been moved,
            archived, or no longer exists.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/">
              <Button variant="primary" size="lg">
                <Home className="h-4 w-4" />
                Back to Home
              </Button>
            </Link>
            <Link href="/explore">
              <Button variant="outline" size="lg">
                <Compass className="h-4 w-4" />
                Explore Products
              </Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
