export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-cream-200 bg-white p-8 shadow-[var(--shadow-card)] sm:p-12">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
          Legal Information
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-ink-900 sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-ink-400">Last updated: 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-700">
          <section>
            <h2 className="font-serif text-xl font-bold text-ink-900">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              PixelMart collects account details you provide during registration
              (such as your name, email address, and profile photo), marketplace
              activity (purchases, reviews, and seller applications), and
              payment validation references returned by Stripe.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-xl font-bold text-ink-900">
              2. Payment Security
            </h2>
            <p className="mt-2">
              We never store raw credit card numbers or sensitive banking
              details on PixelMart servers. All transactions are processed and
              verified securely through Stripe Checkout.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-xl font-bold text-ink-900">
              3. Cookies &amp; Authentication
            </h2>
            <p className="mt-2">
              PixelMart uses secure HTTP-only authentication cookies managed by
              Better Auth to keep you signed in across page reloads and protect
              role-specific dashboards.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-xl font-bold text-ink-900">
              4. Contact Regarding Privacy
            </h2>
            <p className="mt-2">
              For privacy requests or account inquiries, contact us at{" "}
              <a
                href="mailto:hello@pixelmart.com"
                className="font-semibold text-emerald-800 underline"
              >
                hello@pixelmart.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
