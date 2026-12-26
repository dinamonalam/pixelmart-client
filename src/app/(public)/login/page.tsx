"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, LogIn, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signIn } from "@/lib/auth-client";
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

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading, refreshUser } = useAuth();

  const redirectTo = searchParams.get("redirect");
  const oauthError = searchParams.get("error");
  const oauthErrorDesc = searchParams.get("error_description");
  const safeRedirect =
    redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")
      ? redirectTo
      : null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!oauthError) return;
    const normalized = oauthError.toLowerCase();
    if (normalized.includes("account") && normalized.includes("link")) {
      setFormError(
        "This email is already registered with password login. Sign in with your email and password, or retry after the latest server update."
      );
    } else if (normalized.includes("access_denied")) {
      setFormError(
        "Google sign-in was cancelled or blocked. Please try again."
      );
    } else if (normalized.includes("state")) {
      setFormError(
        "Google login session expired or third-party cookies are blocked. Please allow cookies and try again."
      );
    } else {
      setFormError(
        oauthErrorDesc ||
          `Google sign-in could not be completed (${oauthError}). Please try again or use email login.`
      );
    }
  }, [oauthError, oauthErrorDesc]);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(resolvePostLoginPath(safeRedirect, user.role));
    }
  }, [user, isLoading, safeRedirect, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!email.trim() || !password) {
      setFormError("Please enter both your email address and password.");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        const message =
          error.message || "Invalid email or password. Please try again.";
        setFormError(message);
        toast.error(message);
        return;
      }

      const freshUser = await refreshUser();
      if (!freshUser) {
        toast.error(
          "Your account may be restricted or session could not be verified."
        );
        return;
      }

      toast.success(`Welcome back, ${freshUser.name}!`);
      router.replace(resolvePostLoginPath(safeRedirect, freshUser.role));
    } catch {
      const message = "Unable to sign in right now. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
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
            ? "Google sign-in is not enabled on the server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Render/server .env."
            : result.error.message ||
              "Google sign-in failed. Please try email login.";
        setFormError(msg);
        toast.error(msg);
        setGoogleLoading(false);
      }
    } catch {
      const msg =
        "Google sign-in is unavailable. Please configure Google OAuth credentials or use email login.";
      setFormError(msg);
      toast.error(msg);
      setGoogleLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-148px)] max-w-6xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-[var(--shadow-strip)] lg:grid-cols-12">
        {/* Left Emerald Showcase Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-pixel-emerald p-10 text-white lg:col-span-5 lg:flex">
          <div className="bg-pixel-grid absolute inset-0 opacity-50" />
          <div className="relative z-10">
            <BrandLogo tone="light" size="md" subtitle="Create. Sell. Inspire." />
            <h2 className="mt-10 font-serif text-3xl font-bold leading-tight">
              Welcome back to your{" "}
              <span className="text-gold-400">creative hub.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-cream-100/80">
              Access your purchased downloads, track seller earnings, or manage
              marketplace approvals seamlessly from one workspace.
            </p>
          </div>

          <div className="relative z-10 rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-sm">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
              <p className="text-xs leading-relaxed text-cream-100/85">
                Protected by Better Auth HTTP-only sessions and server-verified
                role-based access control for Buyers, Sellers, and Admins.
              </p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mx-auto max-w-md">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
              Account Access
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold text-ink-900">
              Sign In to PixelMart
            </h1>
            <p className="mt-2 text-sm text-ink-500">
              Enter your credentials to continue to your dashboard.
            </p>

            {formError && (
              <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-semibold text-ink-700"
                >
                  Email Address
                </label>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-semibold text-ink-700"
                >
                  Password
                </label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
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
                    Signing In...
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    Login
                  </>
                )}
              </Button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-cream-200" />
              <span className="text-xs font-medium text-ink-400">
                Or continue with
              </span>
              <span className="h-px flex-1 bg-cream-200" />
            </div>

            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full"
              onClick={handleGoogleLogin}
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
              Don&apos;t have an account yet?{" "}
              <Link
                href={
                  safeRedirect
                    ? `/register?redirect=${encodeURIComponent(safeRedirect)}`
                    : "/register"
                }
                className="font-semibold text-emerald-800 hover:text-emerald-600 underline underline-offset-4"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-800" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
