"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { siteConfig } from "@/config/site";
import { forgotPasswordSchema } from "@/schemas/auth";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setDevResetUrl(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? "Please enter a valid email address."
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const json = (await response.json()) as {
        error?: string;
        message?: string;
        devResetUrl?: string;
      };

      if (!response.ok) {
        setError(json.error ?? "Unable to request a password reset right now.");
        return;
      }

      setSuccessMessage(
        json.message ??
          "If an active account matches that email, a reset link has been generated."
      );
      if (json.devResetUrl) {
        setDevResetUrl(json.devResetUrl);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-sm border border-gold/40 bg-surface-bright p-8 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.65)] sm:p-11">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary-container via-gold to-primary-container"
      />
      <div className="mb-8 flex flex-col items-center justify-center">
        <Link
          href="/"
          aria-label={`Go to ${siteConfig.name} home page`}
          className="group flex flex-col items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Image
            src="/images/admin-logo.png"
            alt={`${siteConfig.name} Logo`}
            width={80}
            height={80}
            priority
            className="mb-4 h-20 w-20 object-contain transition-transform duration-200 group-hover:scale-105"
          />
          <h1 className="text-center font-headline-md text-headline-md text-primary transition-opacity group-hover:opacity-85">
            {siteConfig.name}
          </h1>
        </Link>
        <p className="mt-2 text-center font-label-caps text-label-caps uppercase tracking-widest text-on-surface-variant">
          Password Recovery
        </p>
      </div>

      <p className="mb-6 font-body-md text-body-md text-on-surface-variant">
        Enter the email address associated with your editorial account. We will
        generate a secure, single-use reset link valid for 1 hour.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <div>
          <label
            htmlFor="reset-email"
            className="mb-2 block font-label-caps text-label-caps uppercase text-on-surface"
          >
            Email Address
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Mail aria-hidden="true" className="h-5 w-5 text-secondary" />
            </div>
            <input
              id="reset-email"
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

        {error && (
          <div
            role="alert"
            className="border border-error bg-error-container px-4 py-3 font-body-md text-body-md text-on-error-container"
          >
            {error}
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="space-y-3 border border-on-surface bg-surface-container-low px-4 py-3 font-body-md text-body-md text-on-surface"
          >
            <p>{successMessage}</p>
            {devResetUrl && (
              <div className="border-t border-surface-dim pt-3">
                <p className="mb-1 font-label-caps text-label-caps uppercase text-primary">
                  Development Reset Link
                </p>
                <Link
                  href={devResetUrl}
                  className="break-all font-mono text-xs text-primary underline hover:text-primary-container"
                >
                  {devResetUrl}
                </Link>
              </div>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full cursor-pointer justify-center rounded border border-transparent bg-primary-container px-4 py-3 font-label-caps text-label-caps uppercase tracking-widest text-on-tertiary shadow-sm transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Sending Reset Link..." : "Send Reset Link"}
        </button>
      </form>

      <div className="mt-8 border-t border-surface-variant pt-6 text-center">
        <Link
          href="/admin/login"
          className="inline-flex items-center gap-2 font-label-caps text-label-caps uppercase text-on-surface-variant transition-colors hover:text-primary"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to Admin Login
        </Link>
      </div>
    </div>
  );
}
