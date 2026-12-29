"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Lock } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Skeleton } from "@/components/ui/skeletons";
import { siteConfig } from "@/config/site";
import { resetPasswordSchema } from "@/schemas/auth";

interface ResetPasswordFormProps {
  token: string;
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [status, setStatus] = useState<"checking" | "valid" | "invalid">(
    token.length >= 16 ? "checking" : "invalid"
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);

  useEffect(() => {
    if (token.length < 16) {
      return;
    }

    let cancelled = false;
    fetch(`/api/auth/reset-password?token=${encodeURIComponent(token)}`)
      .then((res) => res.json() as Promise<{ valid?: boolean }>)
      .then((data) => {
        if (!cancelled) {
          setStatus(data.valid ? "valid" : "invalid");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("invalid");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const parsed = resetPasswordSchema.safeParse({
      token,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? "Please review your new password."
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const json = (await response.json()) as {
        error?: string;
        message?: string;
      };

      if (!response.ok) {
        setError(json.error ?? "Unable to reset password. Please try again.");
        return;
      }

      setDoneMessage(
        json.message ??
          "Your password has been updated. You may now sign in with your new password."
      );
      setPassword("");
      setConfirmPassword("");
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
          Set New Password
        </p>
      </div>

      {status === "checking" && (
        <div
          role="status"
          aria-busy="true"
          aria-label="Verifying reset link"
          className="space-y-4 py-2"
        >
          <span className="sr-only">Verifying reset link...</span>
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      )}

      {status === "invalid" && (
        <div className="space-y-6">
          <div
            role="alert"
            className="border border-error bg-error-container px-4 py-4 font-body-md text-body-md text-on-error-container"
          >
            This password reset link is invalid, already used, or has expired.
            Please request a fresh link.
          </div>
          <Link
            href="/admin/forgot-password"
            className="flex w-full justify-center rounded bg-primary-container px-4 py-3 font-label-caps text-label-caps uppercase tracking-widest text-on-tertiary transition-colors hover:bg-primary"
          >
            Request New Reset Link
          </Link>
        </div>
      )}

      {status === "valid" && doneMessage && (
        <div className="space-y-6">
          <div
            role="status"
            className="flex items-start gap-3 border border-on-surface bg-surface-container-low px-4 py-4 font-body-md text-body-md text-on-surface"
          >
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
            />
            <p>{doneMessage}</p>
          </div>
          <Link
            href="/admin/login"
            className="flex w-full justify-center rounded bg-primary-container px-4 py-3 font-label-caps text-label-caps uppercase tracking-widest text-on-tertiary transition-colors hover:bg-primary"
          >
            Proceed to Login
          </Link>
        </div>
      )}

      {status === "valid" && !doneMessage && (
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div>
            <label
              htmlFor="new-password"
              className="mb-2 block font-label-caps text-label-caps uppercase text-on-surface"
            >
              New Password
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Lock aria-hidden="true" className="h-5 w-5 text-secondary" />
              </div>
              <input
                id="new-password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
                className="block w-full border border-on-surface bg-transparent py-3 pl-10 pr-3 font-body-md text-body-md text-on-surface placeholder:text-secondary-fixed-dim focus:border-b-2 focus:border-primary focus:outline-none focus:ring-0"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="mb-2 block font-label-caps text-label-caps uppercase text-on-surface"
            >
              Confirm New Password
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Lock aria-hidden="true" className="h-5 w-5 text-secondary" />
              </div>
              <input
                id="confirm-password"
                name="confirmPassword"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Repeat new password"
                className="block w-full border border-on-surface bg-transparent py-3 pl-10 pr-3 font-body-md text-body-md text-on-surface placeholder:text-secondary-fixed-dim focus:border-b-2 focus:border-primary focus:outline-none focus:ring-0"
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

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full cursor-pointer justify-center rounded border border-transparent bg-primary-container px-4 py-3 font-label-caps text-label-caps uppercase tracking-widest text-on-tertiary shadow-sm transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Updating Password..." : "Update Password"}
          </button>
        </form>
      )}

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
