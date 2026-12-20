import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import {
  FacebookIcon,
  LinkedinIcon,
  XLogoIcon,
  YoutubeIcon,
} from "@/components/shared/social-icons";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-emerald-900 text-cream-50">
      {/* Subtle golden flowing corner ribbons mirroring the reference design */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -left-10 h-44 w-44 text-gold-400/20"
        viewBox="0 0 200 200"
        fill="none"
      >
        <path
          d="M-10 170C45 140 85 95 110 20C125 90 155 135 210 165V210H-10V170Z"
          fill="currentColor"
        />
      </svg>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-6 -right-8 h-48 w-56 text-gold-400/80"
        viewBox="0 0 240 200"
        fill="none"
      >
        <path
          d="M250 35C180 65 135 125 65 195H250V35Z"
          fill="currentColor"
          fillOpacity="0.9"
        />
        <path
          d="M250 95C195 120 160 155 115 200H250V95Z"
          fill="#062B1D"
        />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand & Description */}
          <div className="lg:col-span-3">
            <BrandLogo
              tone="light"
              size="md"
              subtitle="Create. Sell. Inspire."
            />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream-100/70">
              A curated multi-vendor marketplace for website templates, UI kits,
              source code, illustrations, and digital assets crafted by
              independent creators.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2 lg:border-l lg:border-white/10 lg:pl-7">
            <h3 className="text-sm font-semibold text-white">Quick Links</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-100/75">
              <li>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 transition-colors hover:text-gold-400"
                >
                  <span className="h-1 w-1 rounded-full bg-gold-400" />
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 transition-colors hover:text-gold-400"
                >
                  <span className="h-1 w-1 rounded-full bg-gold-400" />
                  Explore Products
                </Link>
              </li>
              <li>
                <Link
                  href="/become-a-seller"
                  className="inline-flex items-center gap-2 transition-colors hover:text-gold-400"
                >
                  <span className="h-1 w-1 rounded-full bg-gold-400" />
                  Become a Seller
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Support */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white">Support</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-100/75">
              <li>
                <Link
                  href="/about"
                  className="transition-colors hover:text-gold-400"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition-colors hover:text-gold-400"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/#faq"
                  className="transition-colors hover:text-gold-400"
                >
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact Us & Social Icons (New X logo) */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white">Contact Us</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-100/75">
              <li>
                <a
                  href="mailto:hello@pixelmart.com"
                  className="inline-flex items-center gap-2 transition-colors hover:text-gold-400"
                >
                  <Mail className="h-4 w-4 text-gold-400" />
                  hello@pixelmart.com
                </a>
              </li>
              <li className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gold-400" />
                Dhaka, Bangladesh
              </li>
            </ul>

            <div className="mt-4 flex items-center gap-3">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="PixelMart on Facebook"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-cream-50 transition-colors hover:bg-gold-400 hover:text-emerald-950"
              >
                <FacebookIcon className="h-4 w-4" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="PixelMart on X"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-cream-50 transition-colors hover:bg-gold-400 hover:text-emerald-950"
              >
                <XLogoIcon className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="PixelMart on YouTube"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-cream-50 transition-colors hover:bg-gold-400 hover:text-emerald-950"
              >
                <YoutubeIcon className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="PixelMart on LinkedIn"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-cream-50 transition-colors hover:bg-gold-400 hover:text-emerald-950"
              >
                <LinkedinIcon className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Column 5: Legal & Copyright */}
          <div className="lg:col-span-2 lg:border-l lg:border-white/10 lg:pl-7 flex flex-col justify-between">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-cream-100/80">
              <Link
                href="/privacy"
                className="transition-colors hover:text-gold-400"
              >
                Privacy Policy
              </Link>
              <span className="text-white/25">|</span>
              <Link
                href="/terms"
                className="transition-colors hover:text-gold-400"
              >
                Terms &amp; Conditions
              </Link>
            </div>
            <p className="mt-4 text-xs text-cream-100/60">
              &copy; {year} PixelMart. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
