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
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);
    setInfoNotice(null);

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
    <div className="w-full max-w-md rounded border border-on-surface bg-surface-container-lowest p-8 shadow-sm sm:p-12">
      {/* Logo Section */}
      <div className="mb-10 flex flex-col items-center justify-center">
        <Link
          href="/"
          aria-label={`Go to ${siteConfig.name} home page`}
          className="group flex flex-col items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Image
            src="/images/admin-logo.png"
            alt={`${siteConfig.name} Logo`}
            width={96}
            height={96}
            priority
            className="mb-6 h-24 w-24 object-contain transition-transform duration-200 group-hover:scale-105"
          />
          <h1 className="text-center font-headline-md text-headline-md text-primary transition-opacity group-hover:opacity-85">
            {siteConfig.name}
          </h1>
        </Link>
        <p className="mt-2 text-center font-label-caps text-label-caps uppercase tracking-widest text-on-surface-variant">
          Secure Admin Access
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
              className="ml-2 block font-body-md text-body-md text-on-surface-variant"
            >
              Remember me
            </label>
          </div>

          <button
            type="button"
            onClick={() =>
              setInfoNotice(
                "Password resets are managed by the Super Admin via environment or database seeding."
              )
            }
            className="cursor-pointer font-label-caps text-label-caps text-primary transition-colors hover:text-primary-container"
          >
            Forgot Password?
          </button>
        </div>

        {(validationError || loginMutation.error) && (
          <div
            role="alert"
            className="border border-error bg-error-container px-4 py-3 font-body-md text-body-md text-on-error-container"
          >
            {validationError ?? loginMutation.error?.message}
          </div>
        )}

        {infoNotice && (
          <div
            role="status"
            className="border border-on-surface bg-surface-container-low px-4 py-3 font-body-md text-body-md text-on-surface"
          >
            {infoNotice}
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="flex w-full cursor-pointer justify-center rounded border border-transparent bg-primary-container px-4 py-3 font-label-caps text-label-caps uppercase tracking-widest text-on-tertiary shadow-sm transition-colors hover:bg-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loginMutation.isPending ? "Authenticating..." : "Authenticate"}
          </button>
        </div>

        {/* Secondary Action */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() =>
              setInfoNotice(
                "Access is restricted to authorized editorial staff. Contact the Chief Editor to request an account."
              )
            }
            className="flex w-full cursor-pointer justify-center rounded border border-on-surface bg-transparent px-4 py-3 font-label-caps text-label-caps uppercase tracking-widest text-on-surface transition-colors hover:bg-surface-container"
          >
            Request Access
          </button>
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
