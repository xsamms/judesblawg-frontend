import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  Newspaper,
} from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";

export const metadata: Metadata = {
  title: "Contact Judesblawg",
  description:
    "Direct your editorial inquiries, scholarly legal submissions, press requests, and institutional partnerships to our Lagos editorial desk.",
};

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-container-max flex-1 px-margin-mobile py-12 md:px-gutter md:py-16">
      {/* Editorial Header */}
      <section className="mb-12 border-b border-on-surface pb-10">
        <div className="mb-4 flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 bg-primary-container"
          />
          <span className="font-label-caps text-label-caps text-primary">
            THE MODERN ADVOCATE
          </span>
        </div>

        <h1 className="mb-4 font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:font-display-lg md:text-display-lg">
          Contact Judesblawg
        </h1>

        <p className="max-w-2xl font-body-lg text-body-lg text-secondary">
          Direct your editorial inquiries, scholarly legal submissions, press
          requests, and institutional partnerships to our Lagos editorial desk.
        </p>
      </section>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left Column: Contact Form */}
        <div className="lg:col-span-7">
          <ContactForm />
        </div>

        {/* Right Column: Editorial Office Details */}
        <aside className="space-y-8 lg:col-span-5">
          <div className="border border-on-surface bg-surface-container-low p-6 md:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-on-surface pb-4">
              <h2 className="font-headline-md text-headline-md text-on-surface">
                Editorial Office
              </h2>
              <span className="font-label-caps text-label-caps text-primary">
                LAGOS, NG
              </span>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <MapPin
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-primary-container"
                />
                <div>
                  <h3 className="mb-1 font-label-caps text-label-caps text-on-surface">
                    Chambers &amp; Desk
                  </h3>
                  <p className="font-body-md text-body-md text-secondary">
                    Jude Igbanoi &amp; Associates.
                    <br />
                    404, Ikorodu,
                    <br />
                    Ojota, Lagos
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 border-t border-outline-variant pt-6">
                <Mail
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-primary-container"
                />
                <div>
                  <h3 className="mb-1 font-label-caps text-label-caps text-on-surface">
                    Editorial Desk
                  </h3>
                  <a
                    href="mailto:Igbanoijude@gmail.com"
                    className="font-body-md text-body-md text-on-surface underline underline-offset-4 transition-colors hover:text-primary"
                  >
                    Igbanoijude@gmail.com
                  </a>
                  <p className="mt-1 font-body-md text-body-md text-secondary">
                    For case notes, articles, and legal commentary.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 border-t border-outline-variant pt-6">
                <Newspaper
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-primary-container"
                />
                <div>
                  <h3 className="mb-1 font-label-caps text-label-caps text-on-surface">
                    Press &amp; Media
                  </h3>
                  <a
                    href="mailto:Igbanoijude@gmail.com"
                    className="font-body-md text-body-md text-on-surface underline underline-offset-4 transition-colors hover:text-primary"
                  >
                    Igbanoijude@gmail.com
                  </a>
                  <p className="mt-1 font-body-md text-body-md text-secondary">
                    For syndication, speaking, and media citations.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 border-t border-outline-variant pt-6">
                <Clock
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-primary-container"
                />
                <div>
                  <h3 className="mb-1 font-label-caps text-label-caps text-on-surface">
                    Office Hours
                  </h3>
                  <p className="font-body-md text-body-md text-secondary">
                    Monday – Friday: 9:00 AM – 5:00 PM (WAT)
                    <br />
                    Closed on Nigerian Public Holidays
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Submission Guidelines Note */}
          <div className="border border-on-surface bg-surface-container-lowest p-6 md:p-8">
            <div className="mb-3 flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 bg-primary-container"
              />
              <h3 className="font-label-caps text-label-caps text-on-surface">
                SUBMISSION STANDARDS
              </h3>
            </div>
            <p className="mb-4 font-body-md text-body-md text-secondary">
              Manuscripts for guest publication should adhere to Nigerian legal
              citation standards and be between 1,200 and 2,500 words.
            </p>
            <Link
              href="/terms-of-service"
              className="inline-flex items-center gap-1.5 font-label-caps text-label-caps text-primary transition-colors hover:text-primary-container"
            >
              <span>Read Editorial Guidelines</span>
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
