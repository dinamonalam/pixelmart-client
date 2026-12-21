"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Loader2, Sparkles, Star } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { ApiResponse, Product } from "@/types";

interface RecommendedProduct extends Product {
  aiReason?: string;
}

interface AiResponsePayload {
  summary: string;
  provider: string;
  recommendations: RecommendedProduct[];
}

const SAMPLE_PROMPTS = [
  "SaaS landing page template with dark mode",
  "Figma UI kit for a mobile banking app",
  "Full-stack Next.js starter code",
  "Minimal pitch deck for startup fundraising",
];

export function AiRecommender() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiResponsePayload | null>(null);

  const runSearch = async (text: string) => {
    const trimmed = text.trim();
    if (trimmed.length < 3) {
      toast.error("Please describe what you need (at least 3 characters).");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<ApiResponse<AiResponsePayload>>(
        "/api/ai/recommendations",
        {
          method: "POST",
          body: JSON.stringify({ query: trimmed }),
        }
      );
      setResult(res.data);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "AI recommender is temporarily unavailable. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSearch(query);
  };

  return (
    <div className="rounded-3xl border border-emerald-800/30 bg-pixel-emerald p-6 text-white shadow-[var(--shadow-strip)] sm:p-10">
      <div className="mx-auto max-w-3xl text-center">
        <Badge variant="gold" className="gap-1.5 px-3 py-1">
          <Sparkles className="h-3.5 w-3.5" />
          AI Product Finder
        </Badge>
        <h2 className="mt-4 font-serif text-3xl font-bold sm:text-4xl">
          Describe your project,{" "}
          <span className="text-gold-400">let AI pick your assets.</span>
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-cream-100/80">
          Powered by our Express backend and Gemini AI — recommendations are
          matched strictly to real approved products in the PixelMart catalog.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 flex flex-col gap-3 sm:flex-row"
        >
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. I need a modern dashboard UI kit for an e-commerce app..."
            className="h-12 flex-1 border-white/20 bg-white text-ink-900 placeholder:text-ink-400"
          />
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={loading}
            className="h-12 shrink-0 px-7"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Thinking...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Recommend
              </>
            )}
          </Button>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {SAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => {
                setQuery(prompt);
                void runSearch(prompt);
              }}
              className="rounded-full border border-white/20 bg-white/[0.08] px-3 py-1 text-xs text-cream-100 transition hover:bg-white/15 cursor-pointer disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="mt-8 flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] py-10 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-gold-400" />
          <p className="text-sm font-medium text-cream-100">
            Analyzing our approved catalog for your best matches...
          </p>
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="mt-8 flex items-center justify-center gap-2.5 rounded-2xl border border-red-300/40 bg-red-950/40 px-5 py-4 text-sm text-red-100">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Recommendations */}
      {!loading && !error && result && (
        <div className="mt-8 space-y-5">
          <div className="rounded-2xl border border-gold-400/30 bg-white/[0.08] px-5 py-3.5 text-center text-sm text-cream-50">
            {result.summary}
          </div>

          {result.recommendations.length === 0 ? (
            <div className="rounded-2xl border border-white/15 bg-white/[0.06] px-6 py-10 text-center text-sm text-cream-100/80">
              No approved products matched yet. Publish products in the Seller
              Studio and approve them as Admin to see live AI picks!
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {result.recommendations.map((item) => (
                <Card
                  key={item._id}
                  className="flex h-full flex-col overflow-hidden border-white/15 bg-white text-ink-900"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-cream-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.thumbnail}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="default" className="text-[10px]">
                        {item.categoryName || item.category}
                      </Badge>
                      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-ink-700">
                        <Star className="h-3 w-3 fill-gold-400 text-gold-400" />
                        {item.rating ? item.rating.toFixed(1) : "New"}
                      </span>
                    </div>
                    <h3 className="mt-2 line-clamp-1 font-serif text-base font-bold text-ink-900">
                      {item.name}
                    </h3>
                    {item.aiReason && (
                      <p className="mt-1.5 line-clamp-2 text-xs text-emerald-800/90">
                        {item.aiReason}
                      </p>
                    )}
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <span className="font-bold text-ink-900">
                        {formatPrice(item.discountPrice ?? item.price)}
                      </span>
                      <Link href={`/products/${item.slug}`}>
                        <Button variant="outline" size="sm">
                          Details
                          <ArrowRight className="h-3 w-3" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
