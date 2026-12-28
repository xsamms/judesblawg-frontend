"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail, User } from "lucide-react";
import { useState, type FormEvent } from "react";
import { siteConfig } from "@/config/site";
import { requestAccessSchema } from "@/schemas/auth";

export function RequestAccessForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [requestedRole, setRequestedRole] = useState<"CONTRIBUTOR" | "EDITOR">(
    "CONTRIBUTOR"
  );
  const [title, setTitle] = useState("");
  const [reason, setReason] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const parsed = requestAccessSchema.safeParse({
      fullName,
      email,
      requestedRole,
      title: title.trim() || undefined,
      reason,
      website,
    });

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? "Please complete all required fields."
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/request-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const json = (await response.json()) as {
        error?: string;
        message?: string;
      };

      if (!response.ok) {
        setError(json.error ?? "Unable to submit request. Please try again.");
        return;
      }

      setSuccessMessage(
        json.message ??
          "Your access request has been submitted for editorial review."
      );
      setFullName("");
      setEmail("");
      setRequestedRole("CONTRIBUTOR");
      setTitle("");
      setReason("");
      setWebsite("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative w-full max-w-lg overflow-hidden rounded-sm border border-gold/40 bg-surface-bright p-8 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.65)] sm:p-10">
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
          Request Editorial Access
        </p>
      </div>

      {successMessage ? (
        <div className="space-y-6">
          <div
            role="status"
            className="flex items-start gap-3 border border-on-surface bg-surface-container-low px-4 py-4 font-body-md text-body-md text-on-surface"
          >
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
            />
            <p>{successMessage}</p>
          </div>
          <Link
            href="/admin/login"
            className="flex w-full justify-center rounded bg-primary-container px-4 py-3 font-label-caps text-label-caps uppercase tracking-widest text-on-tertiary transition-colors hover:bg-primary"
          >
            Return to Admin Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Honeypot field */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="req-website">Website</label>
            <input
              id="req-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="req-full-name"
              className="mb-2 block font-label-caps text-label-caps uppercase text-on-surface"
            >
              Full Name
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <User aria-hidden="true" className="h-5 w-5 text-secondary" />
              </div>
              <input
                id="req-full-name"
                type="text"
                required
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Adaeze Okonkwo, Esq."
                className="block w-full border border-on-surface bg-transparent py-3 pl-10 pr-3 font-body-md text-body-md text-on-surface placeholder:text-secondary-fixed-dim focus:border-b-2 focus:border-primary focus:outline-none focus:ring-0"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="req-email"
              className="mb-2 block font-label-caps text-label-caps uppercase text-on-surface"
            >
              Work / Editorial Email
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Mail aria-hidden="true" className="h-5 w-5 text-secondary" />
              </div>
              <input
                id="req-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@chambers.ng"
                className="block w-full border border-on-surface bg-transparent py-3 pl-10 pr-3 font-body-md text-body-md text-on-surface placeholder:text-secondary-fixed-dim focus:border-b-2 focus:border-primary focus:outline-none focus:ring-0"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="req-role"
                className="mb-2 block font-label-caps text-label-caps uppercase text-on-surface"
              >
                Requested Role
              </label>
              <select
                id="req-role"
                value={requestedRole}
                onChange={(event) =>
                  setRequestedRole(
                    event.target.value === "EDITOR" ? "EDITOR" : "CONTRIBUTOR"
                  )
                }
                className="block w-full border border-on-surface bg-transparent px-3 py-3 font-body-md text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
              >
                <option value="CONTRIBUTOR">Contributor</option>
                <option value="EDITOR">Editor</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="req-title"
                className="mb-2 block font-label-caps text-label-caps uppercase text-on-surface"
              >
                Title / Affiliation
              </label>
              <input
                id="req-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Optional (e.g. Associate)"
                className="block w-full border border-on-surface bg-transparent px-3 py-3 font-body-md text-body-md text-on-surface placeholder:text-secondary-fixed-dim focus:border-b-2 focus:border-primary focus:outline-none focus:ring-0"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="req-reason"
              className="mb-2 block font-label-caps text-label-caps uppercase text-on-surface"
            >
              Reason for Access
            </label>
            <textarea
              id="req-reason"
              rows={4}
              required
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Briefly describe your legal practice area or editorial assignment..."
              className="block w-full resize-none border border-on-surface bg-transparent p-3 font-body-md text-body-md text-on-surface placeholder:text-secondary-fixed-dim focus:border-primary focus:outline-none focus:ring-0"
            />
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
            {submitting ? "Submitting Request..." : "Submit Access Request"}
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
