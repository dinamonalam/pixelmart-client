import { BrandLogo } from "@/components/shared/brand-logo";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream-50 px-4">
      <div className="flex flex-col items-center gap-5">
        <div className="animate-pulse">
          <BrandLogo tone="dark" size="lg" href="" />
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-emerald-800 [animation-delay:-0.3s]" />
          <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-gold-400 [animation-delay:-0.15s]" />
          <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-emerald-600" />
        </div>
        <p className="text-sm font-medium text-ink-500">
          Loading creative assets...
        </p>
      </div>
    </div>
  );
}
