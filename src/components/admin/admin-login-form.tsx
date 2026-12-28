"use client";

import Image from "next/image";
import Link from "next/link";
import { Lock, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { siteConfig } from "@/config/site";
import { useAdminLogin } from "@/hooks/use-admin-auth";
import { adminLoginSchema } from "@/schemas/auth";

export function AdminLoginForm() {
  const router = useRouter();
  const loginMutation = useAdminLogin();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    const parsed = adminLoginSchema.safeParse({
      email,
      password,
      rememberMe,
    });

    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ?? "Please check your credentials."
      );
      return;
    }

    loginMutation.mutate(parsed.data, {
      onSuccess: () => {
        router.push("/admin");
        router.refresh();
      },
    });
  };

  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-sm border border-gold/40 bg-surface-bright p-8 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.65)] sm:p-11">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary-container via-gold to-primary-container"
      />
      {/* Logo Section */}
      <div className="mb-9 flex flex-col items-center justify-center">
        <Link
          href="/"
          aria-label={`Go to ${siteConfig.name} home page`}
          className="group flex flex-col items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <div className="mb-5 rounded-sm border border-gold/60 bg-surface-container-lowest p-1.5 shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Image
              src="/images/admin-logo.png"
              alt={`${siteConfig.name} Logo`}
              width={88}
              height={88}
              priority
              className="h-20 w-20 object-contain"
            />
          </div>
          <h1 className="text-center font-headline-md text-[28px] font-bold text-primary transition-opacity group-hover:opacity-85">
            {siteConfig.name}
          </h1>
        </Link>
        <p className="mt-2 inline-flex items-center gap-2 text-center font-label-caps text-[11px] uppercase tracking-[0.2em] text-gold-dark">
          <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-gold" />
          Secure Admin Access
          <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-gold" />
        </p>
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Email Field */}
        <div>
          <label
            htmlFor="email"
            className="mb-2 block font-label-caps text-label-caps uppercase text-on-surface"
          >
            Email Address
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Mail aria-hidden="true" className="h-5 w-5 text-secondary" />
            </div>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@judesblawg.com"
              className="block w-full border border-on-surface bg-transparent py-3 pl-10 pr-3 font-body-md text-body-md text-on-surface transition-all placeholder:text-secondary-fixed-dim focus:border-b-2 focus:border-primary focus:outline-none focus:ring-0"
            />
          </div>
        </div>

        {/* Password Field */}
        <div>
          <label
            htmlFor="password"
            className="mb-2 block font-label-caps text-label-caps uppercase text-on-surface"
          >
            Password
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Lock aria-hidden="true" className="h-5 w-5 text-secondary" />
            </div>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              className="block w-full border border-on-surface bg-transparent py-3 pl-10 pr-3 font-body-md text-body-md text-on-surface transition-all placeholder:text-secondary-fixed-dim focus:border-b-2 focus:border-primary focus:outline-none focus:ring-0"
            />
          </div>
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex items-center">
            <input
              id="remember-me"
              name="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="h-4 w-4 rounded-sm border-on-surface bg-transparent text-primary focus:ring-primary"
            />
            <label
              htmlFor="remember-me"
              title="Keep this browser signed in for 30 days"
              className="ml-2 block cursor-pointer font-body-md text-body-md text-on-surface-variant"
            >
              Remember me
            </label>
          </div>

          <Link
            href="/admin/forgot-password"
            className="font-label-caps text-label-caps text-primary transition-colors hover:text-primary-container hover:underline"
          >
            Forgot Password?
          </Link>
        </div>

        {(validationError || loginMutation.error) && (
          <div
            role="alert"
            className="border border-error bg-error-container px-4 py-3 font-body-md text-body-md text-on-error-container"
          >
            {validationError ?? loginMutation.error?.message}
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="flex w-full cursor-pointer justify-center rounded-sm border border-transparent bg-gradient-to-r from-primary-container to-primary px-4 py-3 font-label-caps text-label-caps uppercase tracking-widest text-white shadow-sm transition-all hover:from-primary hover:to-crimson-deep hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loginMutation.isPending ? "Authenticating..." : "Authenticate"}
          </button>
        </div>

        {/* Secondary Action */}
        <div className="pt-2">
          <Link
            href="/admin/request-access"
            className="flex w-full justify-center rounded border border-on-surface bg-transparent px-4 py-3 font-label-caps text-label-caps uppercase tracking-widest text-on-surface transition-colors hover:bg-surface-container"
          >
            Request Access
          </Link>
        </div>
      </form>

      <div className="mt-8 border-t border-surface-variant pt-6 text-center">
        <p className="font-label-caps text-label-caps text-on-surface-variant">
          © {siteConfig.copyrightYear} {siteConfig.name}. Authorized Personnel
          Only.
        </p>
      </div>
    </div>
  );
}
