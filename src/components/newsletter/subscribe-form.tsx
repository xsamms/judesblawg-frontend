"use client";

import { useState, type FormEvent } from "react";
import { useSubscribe } from "@/hooks/use-subscribe";
import { newsletterSubscribeSchema } from "@/schemas/newsletter";

export function SubscribeForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const subscribeMutation = useSubscribe();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    const parsed = newsletterSubscribeSchema.safeParse({
      email,
      fullName: fullName.trim() || undefined,
    });

    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ?? "Please check your details."
      );
      return;
    }

    subscribeMutation.mutate(parsed.data, {
      onSuccess: () => {
        setEmail("");
        setFullName("");
      },
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-6 border border-on-surface bg-surface-bright p-8"
      noValidate
    >
      <div className="flex flex-col gap-2">
        <label
          htmlFor="subscribe-name"
          className="font-label-caps text-label-caps text-on-surface"
        >
          Full Name (Optional)
        </label>
        <input
          id="subscribe-name"
          type="text"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          placeholder="Chinedu Okafor"
          className="w-full border border-on-surface bg-surface px-4 py-3 font-body-md text-body-md focus:border-2 focus:border-primary focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="subscribe-email"
          className="font-label-caps text-label-caps text-on-surface"
        >
          Email Address
        </label>
        <input
          id="subscribe-email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="advocate@chambers.ng"
          className="w-full border border-on-surface bg-surface px-4 py-3 font-body-md text-body-md focus:border-2 focus:border-primary focus:outline-none"
        />
      </div>

      {(validationError || subscribeMutation.error) && (
        <div
          role="alert"
          className="border border-error bg-error-container px-4 py-3 font-body-md text-body-md text-on-error-container"
        >
          {validationError ?? subscribeMutation.error?.message}
        </div>
      )}

      {subscribeMutation.isSuccess && (
        <div
          role="status"
          className="border border-on-surface bg-surface-container px-4 py-3 font-body-md text-body-md text-on-surface"
        >
          {subscribeMutation.data.message}
        </div>
      )}

      <button
        type="submit"
        disabled={subscribeMutation.isPending}
        className="w-fit cursor-pointer rounded-sm bg-primary-container px-8 py-3 font-label-caps text-label-caps text-white transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60"
      >
        {subscribeMutation.isPending ? "Subscribing..." : "Subscribe to Briefs"}
      </button>
    </form>
  );
}
