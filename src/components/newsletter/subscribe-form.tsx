"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { useSubscribe } from "@/hooks/use-subscribe";
import { cn } from "@/lib/cn";
import {
  DELIVERY_CADENCES,
  newsletterSubscribeSchema,
  PRACTICE_AREA_OPTIONS,
  PROFESSIONAL_ROLES,
} from "@/schemas/newsletter";

export function SubscribeForm() {
  const subscribeMutation = useSubscribe();
  const confirmationRef = useRef<HTMLDivElement>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [professionalRole, setProfessionalRole] =
    useState<(typeof PROFESSIONAL_ROLES)[number]>("Legal Practitioner");
  const [practiceAreas, setPracticeAreas] = useState<
    (typeof PRACTICE_AREA_OPTIONS)[number][]
  >(["Constitutional Law"]);
  const [cadence, setCadence] = useState<(typeof DELIVERY_CADENCES)[number]>(
    "Weekly Digest (Every Monday)"
  );
  const [website, setWebsite] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const togglePracticeArea = (
    area: (typeof PRACTICE_AREA_OPTIONS)[number]
  ) => {
    setPracticeAreas((prev) =>
      prev.includes(area) ? prev.filter((item) => item !== area) : [...prev, area]
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);
    subscribeMutation.reset();

    const parsed = newsletterSubscribeSchema.safeParse({
      fullName: fullName.trim() || undefined,
      email,
      professionalRole,
      practiceAreas,
      cadence,
      website,
    });

    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ?? "Please check your details."
      );
      return;
    }

    subscribeMutation.mutate(parsed.data, {
      onSuccess: () => {
        setFullName("");
        setEmail("");
        setWebsite("");
        setTimeout(() => {
          confirmationRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }, 50);
      },
    });
  };

  return (
    <section
      id="newsletter-form"
      className="border border-on-surface bg-surface-container-lowest p-8 md:p-10 lg:col-span-7"
    >
      <div className="mb-8 border-l-2 border-primary-container pl-4">
        <h2 className="font-headline-lg text-headline-lg text-on-surface">
          Join the Legal Dispatch
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Hidden honeypot against bots */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="newsletter-website">Website</label>
          <input
            id="newsletter-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </div>

        {/* Full Name & Email */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label
              htmlFor="fullName"
              className="mb-2 block font-label-caps text-label-caps text-on-surface"
            >
              Full Name
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              required
              maxLength={100}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Chidi Okonkwo"
              className="h-12 w-full border border-on-surface bg-surface-container-lowest px-3.5 font-body-md text-body-md text-on-surface placeholder:text-secondary focus:border-2 focus:border-primary-container focus:outline-none focus:ring-0"
            />
          </div>

          <div>
            <label
              htmlFor="emailAddress"
              className="mb-2 block font-label-caps text-label-caps text-on-surface"
            >
              Email Address
            </label>
            <input
              id="emailAddress"
              name="emailAddress"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="chidi@chambers.ng"
              className="h-12 w-full border border-on-surface bg-surface-container-lowest px-3.5 font-body-md text-body-md text-on-surface placeholder:text-secondary focus:border-2 focus:border-primary-container focus:outline-none focus:ring-0"
            />
          </div>
        </div>

        {/* Professional Role */}
        <div>
          <label
            htmlFor="professionalRole"
            className="mb-2 block font-label-caps text-label-caps text-on-surface"
          >
            Professional Role
          </label>
          <select
            id="professionalRole"
            name="professionalRole"
            value={professionalRole}
            onChange={(event) =>
              setProfessionalRole(
                event.target.value as (typeof PROFESSIONAL_ROLES)[number]
              )
            }
            className="h-12 w-full border border-on-surface bg-surface-container-lowest px-3.5 font-body-md text-body-md text-on-surface focus:border-2 focus:border-primary-container focus:outline-none focus:ring-0"
          >
            {PROFESSIONAL_ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>

        {/* Practice Areas of Interest */}
        <div>
          <span className="mb-3 block font-label-caps text-label-caps text-on-surface">
            Practice Areas of Interest
          </span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PRACTICE_AREA_OPTIONS.map((area, index) => {
              const checked = practiceAreas.includes(area);
              const isLastOdd =
                index === PRACTICE_AREA_OPTIONS.length - 1 &&
                PRACTICE_AREA_OPTIONS.length % 2 === 1;

              return (
                <label
                  key={area}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 border p-3 transition-colors hover:border-on-surface",
                    checked
                      ? "border-on-surface bg-surface-container-lowest"
                      : "border-surface-container-highest bg-surface-container-low",
                    isLastOdd && "sm:col-span-2"
                  )}
                >
                  <input
                    type="checkbox"
                    name="practiceAreas"
                    value={area}
                    checked={checked}
                    onChange={() => togglePracticeArea(area)}
                    className="h-4 w-4 rounded-none border-on-surface text-primary-container focus:ring-primary-container"
                  />
                  <span className="font-body-md text-body-md text-on-surface">
                    {area}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Delivery Cadence */}
        <div>
          <span className="mb-3 block font-label-caps text-label-caps text-on-surface">
            Delivery Cadence
          </span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {DELIVERY_CADENCES.map((option) => {
              const selected = cadence === option;
              return (
                <label
                  key={option}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 border p-3.5 transition-colors",
                    selected
                      ? "border-on-surface bg-surface-container-lowest"
                      : "border-surface-container-highest bg-surface-container-low hover:border-on-surface"
                  )}
                >
                  <input
                    type="radio"
                    name="cadence"
                    value={option}
                    checked={selected}
                    onChange={() => setCadence(option)}
                    className="h-4 w-4 border-on-surface text-primary-container focus:ring-primary-container"
                  />
                  <span className="font-body-md text-body-md text-on-surface">
                    {option}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {(validationError || subscribeMutation.error) && (
          <div
            role="alert"
            className="border border-error bg-error-container px-4 py-3 font-body-md text-body-md text-on-error-container"
          >
            {validationError ?? subscribeMutation.error?.message}
          </div>
        )}

        {/* Primary CTA */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={subscribeMutation.isPending}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 bg-primary-container font-label-caps text-label-caps text-on-primary transition-colors duration-200 hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>
              {subscribeMutation.isPending
                ? "Subscribing..."
                : "Subscribe to Newsletter"}
            </span>
            <ArrowRight aria-hidden="true" className="h-[18px] w-[18px]" />
          </button>

          <p className="mt-3 font-body-md text-sm text-secondary">
            We respect your privacy under the Nigeria Data Protection Act (NDPA)
            2023. Unsubscribe at any time.
          </p>
        </div>
      </form>

      {/* Confirmation Banner */}
      {subscribeMutation.isSuccess && (
        <div
          ref={confirmationRef}
          role="status"
          aria-live="polite"
          className="mt-6 border border-primary-container bg-primary-fixed/40 p-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-primary-container"
            />
            <div>
              <p className="mb-1 font-headline-md text-headline-md text-on-surface">
                {subscribeMutation.data.updated
                  ? "Preferences Updated"
                  : "Subscription Confirmed"}
              </p>
              <p className="font-body-md text-body-md text-on-surface-variant">
                {subscribeMutation.data.message}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
