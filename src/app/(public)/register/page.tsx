"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Loader2,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/shared/brand-logo";
import { ImageUpload } from "@/components/shared/image-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signIn, signUp } from "@/lib/auth-client";
import { resolvePostLoginPath } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading, refreshUser } = useAuth();

  const redirectTo = searchParams.get("redirect");
  const safeRedirect =
    redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")
      ? redirectTo
      : null;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(resolvePostLoginPath(safeRedirect, user.role));
    }
  }, [user, isLoading, safeRedirect, router]);

  // Assignment requirement: ≥ 6 characters, ≥ 1 uppercase, ≥ 1 lowercase
  const passwordChecks = useMemo(
    () => ({
      length: password.length >= 6,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
    }),
    [password]
  );

  const isPasswordValid =
    passwordChecks.length &&
    passwordChecks.uppercase &&
    passwordChecks.lowercase;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (name.trim().length < 2) {
      const msg = "Please enter your full name (at least 2 characters).";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      const msg = "Please enter a valid email address.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    if (image.trim() && !/^https?:\/\/.+/i.test(image.trim())) {
      const msg = "Profile photo must be a valid http/https image URL.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    if (!isPasswordValid) {
      const msg =
        "Password must be at least 6 characters and include both an uppercase and a lowercase letter.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      // Role is never sent from the client — server enforces default "buyer" role
      const { error } = await signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: image.trim() || undefined,
      });

      if (error) {
        const message =
          error.message || "Registration failed. Please check your details.";
        setFormError(message);
        toast.error(message);
        return;
      }

      const freshUser = await refreshUser();
      toast.success("Account created successfully! Welcome to PixelMart.");
      router.replace(resolvePostLoginPath(safeRedirect, freshUser?.role ?? "buyer"));
    } catch {
      const msg = "Could not complete registration. Please try again.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleRegister = async () => {
    setFormError(null);
    setGoogleLoading(true);
    try {
      const callbackOrigin =
        typeof window !== "undefined" ? window.location.origin : "";
      const target = safeRedirect
        ? `/login?redirect=${encodeURIComponent(safeRedirect)}`
        : "/login";
      const result = await signIn.social({
        provider: "google",
        callbackURL: `${callbackOrigin}${target}`,
        errorCallbackURL: `${callbackOrigin}/login`,
      });
      if (result?.error) {
        const msg =
          result.error.code === "PROVIDER_NOT_FOUND"
            ? "Google sign-up is not enabled on the server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Render/server .env."
            : result.error.message ||
              "Google sign-up failed. Please use email registration.";
        setFormError(msg);
        toast.error(msg);
        setGoogleLoading(false);
      }
    } catch {
      const msg =
        "Google sign-up is unavailable. Please configure Google OAuth credentials or use email registration.";
      setFormError(msg);
      toast.error(msg);
      setGoogleLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-148px)] max-w-6xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-[var(--shadow-strip)] lg:grid-cols-12">
        {/* Left Emerald Brand Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-pixel-emerald p-10 text-white lg:col-span-5 lg:flex">
          <div className="bg-pixel-grid absolute inset-0 opacity-50" />
          <div className="relative z-10">
            <BrandLogo tone="light" size="md" subtitle="Create. Sell. Inspire." />
            <h2 className="mt-10 font-serif text-3xl font-bold leading-tight">
              Start building with{" "}
              <span className="text-gold-400">curated assets.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-cream-100/80">
              Join PixelMart as a Buyer to discover, purchase, review, and
              instantly download premium templates, UI kits, code, and
              illustrations. Apply to become a Seller anytime.
            </p>
          </div>

          <ul className="relative z-10 space-y-2.5 text-xs text-cream-100/85">
            {[
              "Instant access to verified purchases & downloads",
              "Save favorites & compare top digital products",
              "Upgrade to Seller account after Admin approval",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mx-auto max-w-md">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
              Join PixelMart
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold text-ink-900">
              Create Your Account
            </h1>
            <p className="mt-2 text-sm text-ink-500">
              New accounts start with the Buyer role automatically.
            </p>

            {formError && (
              <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="reg-name"
                  className="mb-1.5 block text-xs font-semibold text-ink-700"
                >
                  Full Name *
                </label>
                <Input
                  id="reg-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Amina Rahman"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="mb-1.5 block text-xs font-semibold text-ink-700"
                >
                  Email Address *
                </label>
                <Input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <ImageUpload
                label="Profile Photo (Direct URL or imgbb upload)"
                value={image}
                onChange={setImage}
                placeholder="https://i.ibb.co/..."
              />

              <div>
                <label
                  htmlFor="reg-password"
                  className="mb-1.5 block text-xs font-semibold text-ink-700"
                >
                  Password *
                </label>
                <div className="relative">
                  <Input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="pr-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-900 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {/* Live Password Strength Checklist */}
                <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                  {[
                    { ok: passwordChecks.length, label: "6+ characters" },
                    { ok: passwordChecks.uppercase, label: "1 uppercase (A-Z)" },
                    { ok: passwordChecks.lowercase, label: "1 lowercase (a-z)" },
                  ].map((rule) => (
                    <span
                      key={rule.label}
                      className={
                        rule.ok
                          ? "inline-flex items-center gap-1 font-medium text-emerald-700"
                          : "inline-flex items-center gap-1 text-ink-400"
                      }
                    >
                      {rule.ok ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Circle className="h-3.5 w-3.5" />
                      )}
                      {rule.label}
                    </span>
                  ))}
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    Register
                  </>
                )}
              </Button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-cream-200" />
              <span className="text-xs font-medium text-ink-400">
                Or sign up with
              </span>
              <span className="h-px flex-1 bg-cream-200" />
            </div>

            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full"
              onClick={handleGoogleRegister}
              disabled={googleLoading}
            >
              {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <GoogleIcon />
              )}
              Continue with Google
            </Button>

            <p className="mt-7 text-center text-sm text-ink-500">
              Already have an account?{" "}
              <Link
                href={
                  safeRedirect
                    ? `/login?redirect=${encodeURIComponent(safeRedirect)}`
                    : "/login"
                }
                className="font-semibold text-emerald-800 hover:text-emerald-600 underline underline-offset-4"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-800" />
        </div>
      }
    >
      <RegisterFormContent />
    </Suspense>
  );
}
