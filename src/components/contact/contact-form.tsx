"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useSendContactMessage } from "@/hooks/use-contact";
import { contactMessageSchema, INQUIRY_TYPES } from "@/schemas/contact";

export function ContactForm() {
  const sendMessage = useSendContactMessage();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [inquiryType, setInquiryType] =
    useState<(typeof INQUIRY_TYPES)[number]>("Editorial Inquiry");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);
    sendMessage.reset();

    const parsed = contactMessageSchema.safeParse({
      fullName,
      email,
      inquiryType,
      message,
      website,
    });

    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ?? "Please review the form fields."
      );
      return;
    }

    sendMessage.mutate(parsed.data, {
      onSuccess: () => {
        setFullName("");
        setEmail("");
        setInquiryType("Editorial Inquiry");
        setMessage("");
        setWebsite("");
      },
    });
  };

  return (
    <div className="border border-on-surface bg-surface-container-lowest p-6 md:p-10">
      <div className="mb-8 border-l-2 border-primary-container pl-4">
        <h2 className="font-headline-md text-headline-md text-on-surface">
          Send a Dispatch
        </h2>
        <p className="mt-1 font-body-md text-body-md text-secondary">
          All correspondence is reviewed by our senior editorial board.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Hidden honeypot against spam bots */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label
              htmlFor="full-name"
              className="mb-2 block font-label-caps text-label-caps text-on-surface"
            >
              Full Name
            </label>
            <input
              id="full-name"
              name="full-name"
              type="text"
              required
              maxLength={100}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="e.g., Chidi Okonkwo"
              className="w-full rounded-none border border-on-surface bg-surface-container-lowest px-4 py-3 font-body-md text-body-md text-on-surface transition-colors placeholder:text-secondary focus:border-primary-container focus:outline-none focus:ring-1 focus:ring-primary-container"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block font-label-caps text-label-caps text-on-surface"
            >
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="chidi@chambers.ng"
              className="w-full rounded-none border border-on-surface bg-surface-container-lowest px-4 py-3 font-body-md text-body-md text-on-surface transition-colors placeholder:text-secondary focus:border-primary-container focus:outline-none focus:ring-1 focus:ring-primary-container"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="inquiry-type"
            className="mb-2 block font-label-caps text-label-caps text-on-surface"
          >
            Subject / Inquiry Type
          </label>
          <select
            id="inquiry-type"
            name="inquiry-type"
            value={inquiryType}
            onChange={(event) =>
              setInquiryType(
                event.target.value as (typeof INQUIRY_TYPES)[number]
              )
            }
            className="w-full rounded-none border border-on-surface bg-surface-container-lowest px-4 py-3 font-body-md text-body-md text-on-surface transition-colors focus:border-primary-container focus:outline-none focus:ring-1 focus:ring-primary-container"
          >
            {INQUIRY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="message"
              className="block font-label-caps text-label-caps text-on-surface"
            >
              Message
            </label>
            <span className="text-xs text-secondary">{message.length}/4000</span>
          </div>
          <textarea
            id="message"
            name="message"
            rows={6}
            required
            maxLength={4000}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Provide details regarding your submission, inquiry, or partnership proposal..."
            className="w-full resize-y rounded-none border border-on-surface bg-surface-container-lowest px-4 py-3 font-body-md text-body-md text-on-surface transition-colors placeholder:text-secondary focus:border-primary-container focus:outline-none focus:ring-1 focus:ring-primary-container"
          />
        </div>

        {(validationError || sendMessage.error) && (
          <div
            role="alert"
            className="border border-error bg-error-container p-4 font-body-md text-body-md text-on-error-container"
          >
            {validationError ?? sendMessage.error?.message}
          </div>
        )}

        <div className="flex flex-col justify-between gap-4 pt-2 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={sendMessage.isPending}
            className="inline-flex cursor-pointer items-center justify-center gap-2 bg-primary-container px-8 py-4 font-label-caps text-label-caps text-on-primary transition-colors duration-200 hover:bg-primary active:opacity-80 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{sendMessage.isPending ? "Sending..." : "Send Message"}</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </button>
          <span className="font-body-md text-body-md text-secondary">
            Typical response: 24–48 business hours.
          </span>
        </div>

        {sendMessage.isSuccess && (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 border border-on-surface bg-surface-container-low p-4"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                aria-hidden="true"
                className="mt-0.5 h-5 w-5 shrink-0 text-primary-container"
              />
              <div>
                <p className="font-label-caps text-label-caps text-on-surface">
                  DISPATCH RECEIVED
                </p>
                <p className="mt-1 font-body-md text-body-md text-secondary">
                  {sendMessage.data.message}
                </p>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
