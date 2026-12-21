"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  DollarSign,
  Loader2,
  ShieldCheck,
  Store,
  UploadCloud,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import type { ApiResponse, ApplicationStatus } from "@/types";

interface SellerApplicationDoc {
  _id: string;
  storeName: string;
  storeDescription: string;
  specialty: string;
  portfolioUrl?: string;
  phone?: string;
  status: ApplicationStatus;
  adminNote?: string;
  createdAt: string;
  updatedAt?: string;
}

const BENEFITS = [
  {
    icon: DollarSign,
    title: "Keep 90% of Every Sale",
    desc: "Flat 10% platform commission with transparent live earnings analytics.",
  },
  {
    icon: ShieldCheck,
    title: "Protected Private Delivery",
    desc: "Files stay safely stored and only unlock for verified paid buyers.",
  },
  {
    icon: UploadCloud,
    title: "Creator Studio Tools",
    desc: "Track approvals, sales charts, ratings, and version updates in one place.",
  },
];

export default function BecomeASellerPage() {
  const { user, isLoading: authLoading, refreshUser } = useAuth();
  const [application, setApplication] = useState<SellerApplicationDoc | null>(null);
  const [loadingApp, setLoadingApp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showReapply, setShowReapply] = useState(false);

  const [form, setForm] = useState({
    storeName: "",
    storeDescription: "",
    specialty: "UI Kits & Design Systems",
    portfolioUrl: "",
    phone: "",
  });

  const loadApplication = useCallback(async () => {
    if (!user) return;
    setLoadingApp(true);
    try {
      const res = await apiFetch<ApiResponse<SellerApplicationDoc | null>>(
        "/api/seller-applications/mine"
      );
      setApplication(res.data ?? null);
      if (res.data) {
        setForm({
          storeName: res.data.storeName || "",
          storeDescription: res.data.storeDescription || "",
          specialty: res.data.specialty || "UI Kits & Design Systems",
          portfolioUrl: res.data.portfolioUrl || "",
          phone: res.data.phone || "",
        });
      }
    } catch {
      // Ignore quietly
    } finally {
      setLoadingApp(false);
    }
  }, [user]);

  useEffect(() => {
    void loadApplication();
  }, [loadApplication]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.storeName.trim().length < 3) {
      toast.error("Store name must be at least 3 characters.");
      return;
    }
    if (form.storeDescription.trim().length < 20) {
      toast.error("Please write at least 20 characters about your store.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<ApiResponse<SellerApplicationDoc>>(
        "/api/seller-applications",
        {
          method: "POST",
          body: JSON.stringify({
            storeName: form.storeName.trim(),
            storeDescription: form.storeDescription.trim(),
            specialty: form.specialty.trim(),
            portfolioUrl: form.portfolioUrl.trim(),
            phone: form.phone.trim(),
          }),
        }
      );
      setApplication(res.data);
      setShowReapply(false);
      toast.success(res.message || "Application submitted for review!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-cream-50 pb-16">
      {/* Hero Banner */}
      <section className="bg-pixel-emerald py-14 text-white sm:py-16">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-400">
            PixelMart Creator Program
          </p>
          <h1 className="mt-3 font-serif text-4xl font-bold sm:text-5xl">
            Turn Your Digital Craft Into{" "}
            <span className="text-gold-400">Revenue</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-cream-100/80 sm:text-base">
            Apply to open your independent storefront on PixelMart. Once an
            Admin approves your application, your role automatically upgrades to
            Seller so you can publish products and track live earnings.
          </p>
        </div>
      </section>

      {/* Benefits Strip */}
      <section className="mx-auto -mt-8 max-w-5xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {BENEFITS.map(({ icon: Icon, title, desc }) => (
            <Card key={title} className="p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-100 text-emerald-800">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-3 font-serif text-lg font-bold text-ink-900">
                {title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-500">{desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Application Area */}
      <section className="mx-auto mt-10 max-w-3xl px-4 sm:px-6">
        {authLoading || loadingApp ? (
          <Card className="flex items-center justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-emerald-800" />
          </Card>
        ) : !user ? (
          <Card className="p-8 text-center sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-100 text-emerald-900">
              <Store className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-serif text-2xl font-bold text-ink-900">
              Sign In to Submit Your Application
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
              Create a free Buyer account or sign in to apply as a PixelMart
              Seller and check your application status.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/login?redirect=%2Fbecome-a-seller">
                <Button variant="primary" size="lg">
                  Login to Apply
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/register?redirect=%2Fbecome-a-seller">
                <Button variant="outline" size="lg">
                  Create Account
                </Button>
              </Link>
            </div>
          </Card>
        ) : user.role === "seller" ? (
          <Card className="p-8 text-center sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="mt-4 font-serif text-2xl font-bold text-ink-900">
              You Are an Approved Seller!
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
              Your Seller Studio is active. Publish digital assets, monitor
              sales, and track your 90% net earnings right now.
            </p>
            <Link href="/dashboard/seller" className="mt-6 inline-block">
              <Button variant="primary" size="lg">
                Open Seller Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </Card>
        ) : user.role === "admin" ? (
          <Card className="p-8 text-center">
            <h2 className="font-serif text-2xl font-bold text-ink-900">
              Admin Account Active
            </h2>
            <p className="mt-2 text-sm text-ink-500">
              Review incoming Seller applications from the Admin Control Center.
            </p>
            <Link href="/dashboard/admin/sellers" className="mt-6 inline-block">
              <Button variant="primary">Manage Seller Applications</Button>
            </Link>
          </Card>
        ) : application && application.status === "pending" ? (
          <Card className="p-8 text-center sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <Clock className="h-8 w-8" />
            </div>
            <Badge variant="warning" className="mt-4">
              Application Status: Pending Review
            </Badge>
            <h2 className="mt-3 font-serif text-2xl font-bold text-ink-900">
              We&apos;re Reviewing &ldquo;{application.storeName}&rdquo;
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
              Your seller application is queued for Admin review. Seller
              Dashboard features unlock automatically once approved.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-6"
              onClick={async () => {
                await refreshUser();
                await loadApplication();
              }}
            >
              Refresh Status
            </Button>
          </Card>
        ) : application && application.status === "rejected" && !showReapply ? (
          <Card className="p-8 text-center sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <XCircle className="h-8 w-8" />
            </div>
            <Badge variant="danger" className="mt-4">
              Application Status: Rejected
            </Badge>
            <h2 className="mt-3 font-serif text-2xl font-bold text-ink-900">
              Updates Needed for &ldquo;{application.storeName}&rdquo;
            </h2>
            {application.adminNote && (
              <div className="mx-auto mt-4 max-w-lg rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <strong>Admin Feedback:</strong> {application.adminNote}
              </div>
            )}
            <Button
              variant="primary"
              size="lg"
              className="mt-6"
              onClick={() => setShowReapply(true)}
            >
              Update &amp; Reapply
            </Button>
          </Card>
        ) : (
          <Card className="p-6 sm:p-9">
            <h2 className="font-serif text-2xl font-bold text-ink-900">
              Seller Application Form
            </h2>
            <p className="mt-1 text-sm text-ink-500">
              Tell us about your store and the digital assets you plan to sell.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink-700">
                  Store Name *
                </label>
                <Input
                  value={form.storeName}
                  onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                  placeholder="e.g. Emerald Craft Studio"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink-700">
                  Primary Specialty *
                </label>
                <select
                  value={form.specialty}
                  onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                  className="flex h-11 w-full rounded-xl border border-cream-200 bg-white px-4 text-sm text-ink-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-gold-400/40"
                >
                  <option>UI Kits &amp; Design Systems</option>
                  <option>Website Templates</option>
                  <option>Source Code &amp; Starters</option>
                  <option>Graphics &amp; Illustrations</option>
                  <option>E-Books &amp; Guides</option>
                  <option>Presentation Templates</option>
                  <option>Fonts &amp; Typography</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink-700">
                  Store Description *
                </label>
                <textarea
                  rows={5}
                  value={form.storeDescription}
                  onChange={(e) =>
                    setForm({ ...form, storeDescription: e.target.value })
                  }
                  placeholder="Describe your creative background, the quality of your products, and what buyers can expect..."
                  required
                  className="w-full rounded-xl border border-cream-200 bg-white px-4 py-3 text-sm text-ink-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-gold-400/40"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink-700">
                    Portfolio / Website URL
                  </label>
                  <Input
                    type="url"
                    value={form.portfolioUrl}
                    onChange={(e) =>
                      setForm({ ...form, portfolioUrl: e.target.value })
                    }
                    placeholder="https://dribbble.com/yourname"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink-700">
                    Contact Phone
                  </label>
                  <Input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+880 1XXX-XXXXXX"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                {showReapply && (
                  <Button variant="outline" onClick={() => setShowReapply(false)}>
                    Cancel
                  </Button>
                )}
                <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Seller Application"
                  )}
                </Button>
              </div>
            </form>
          </Card>
        )}
      </section>
    </div>
  );
}
