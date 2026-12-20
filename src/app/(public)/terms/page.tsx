export const metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-cream-200 bg-white p-8 shadow-[var(--shadow-card)] sm:p-12">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
          Legal Information
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-ink-900 sm:text-4xl">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-xs text-ink-400">Last updated: 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-700">
          <section>
            <h2 className="font-serif text-xl font-bold text-ink-900">
              1. Marketplace Roles &amp; Conduct
            </h2>
            <p className="mt-2">
              Every new account receives the Buyer role by default. Sellers must
              apply and receive Admin approval before publishing products. Any
              account violating marketplace rules may be blocked by platform
              administrators.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-xl font-bold text-ink-900">
              2. Seller Revenue &amp; Commission
            </h2>
            <p className="mt-2">
              For every verified paid order, PixelMart applies a 10% platform
              commission and credits 90% as estimated Seller net earnings.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-xl font-bold text-ink-900">
              3. Product Approval &amp; Licensing
            </h2>
            <p className="mt-2">
              Digital products submitted by Sellers enter Pending status until
              reviewed by an Admin. Purchased files are licensed solely to the
              verified Buyer and may not be redistributed without permission.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-xl font-bold text-ink-900">
              4. Reviews &amp; Moderation
            </h2>
            <p className="mt-2">
              Only verified purchasers may submit one review per purchased
              product. Sellers may not review their own listings. Admins may
              remove reviews that violate community guidelines with a recorded
              moderation reason.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
