import type { Metadata } from "next";
import { SubscribeForm } from "@/components/newsletter/subscribe-form";
import { SectionLabel } from "@/components/ui/section-label";

export const metadata: Metadata = {
  title: "Subscribe",
  description:
    "Receive authoritative legal briefs and case commentary from Judesblawg.",
};

export default function SubscribePage() {
  return (
    <main className="mx-auto grid w-full max-w-container-max flex-grow grid-cols-1 gap-gutter px-margin-mobile py-section-gap md:px-gutter lg:grid-cols-12">
      <div className="flex flex-col gap-8 lg:col-span-7">
        <header className="flex flex-col gap-4">
          <SectionLabel>Newsletter & Dispatch</SectionLabel>
          <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface md:font-display-lg md:text-display-lg">
            Subscribe to Judesblawg
          </h1>
          <p className="max-w-xl font-body-lg text-body-lg text-on-surface-variant">
            Stay informed with curated analysis on Supreme Court decisions,
            regulatory shifts, and practical litigation insights delivered to
            your inbox.
          </p>
        </header>

        <SubscribeForm />
      </div>

      <aside
        id="contact"
        className="flex flex-col gap-6 border border-on-surface bg-surface-bright p-8 lg:col-span-5 lg:self-start"
      >
        <h2 className="border-b border-surface-dim pb-4 font-headline-md text-headline-md font-bold text-on-surface">
          Editorial Desk
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Interested in contributing a case note, statutory critique, or legal
          brief? Reach out to the editorial team for submission guidelines.
        </p>
        <div className="flex flex-col gap-2">
          <span className="font-label-caps text-label-caps text-on-surface">
            Frequency
          </span>
          <span className="font-body-md text-body-md text-on-surface-variant">
            Bi-weekly briefings plus urgent apex court alerts.
          </span>
        </div>
      </aside>
    </main>
  );
}
