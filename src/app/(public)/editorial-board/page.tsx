import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LegalDivider } from "@/components/legal/legal-divider";
import { SectionLabel } from "@/components/ui/section-label";
import { EDITORIAL_BOARD_MEMBERS } from "@/config/editorial-board";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Editorial Board",
  description:
    "Meet the distinguished members of the Judesblawg Editorial Board guiding authoritative legal commentary and analysis.",
};

export default function EditorialBoardPage() {
  return (
    <main className="mx-auto w-full max-w-container-max flex-1 px-margin-mobile py-12 md:px-gutter md:py-16">
      {/* Editorial Header */}
      <header className="mb-12 border-b-2 border-ink-surface pb-10">
        <div className="mb-4">
          <SectionLabel>The Modern Advocate</SectionLabel>
        </div>

        <h1 className="mb-4 font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:font-display-lg md:text-display-lg">
          Editorial Board
        </h1>

        <p className="max-w-2xl font-body-lg text-body-lg text-on-surface-variant">
          The Editorial Board provides scholarly oversight and independent
          guidance for Judesblawg, upholding rigorous standards across Nigerian
          legal commentary, case analysis, and advocacy.
        </p>
      </header>

      {/* Board Members Grid */}
      <section aria-labelledby="board-members-heading">
        <div className="mb-8 flex items-center gap-3">
          <span
            aria-hidden="true"
            className="h-6 w-1.5 rounded-xs bg-gradient-to-b from-primary-container to-gold"
          />
          <h2
            id="board-members-heading"
            className="font-headline-md text-[26px] font-bold text-on-surface"
          >
            Members of the Board
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {EDITORIAL_BOARD_MEMBERS.map((member, index) => {
            const isSan = Boolean(member.designation?.includes("Senior Advocate"));
            return (
              <article
                key={member.name}
                className="editorial-card group relative flex h-full flex-col overflow-hidden rounded-sm"
              >
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 top-0 z-10 h-1",
                    isSan
                      ? "bg-gradient-to-r from-primary-container via-gold to-primary-container"
                      : "bg-gradient-to-r from-ink-surface to-gold/70"
                  )}
                />

                {/* Member Portrait */}
                <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-rule bg-surface-container-high">
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
                    className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink-surface/45 to-transparent"
                  />
                  <span className="absolute right-3.5 top-4 rounded-sm border border-gold/60 bg-ink-surface/80 px-2 py-0.5 font-label-caps text-[10px] tracking-[0.14em] text-gold-bright backdrop-blur-sm">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                {/* Member Details */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-headline-md text-[22px] font-bold leading-snug text-on-surface transition-colors group-hover:text-primary">
                      {member.name}
                    </h3>

                    <p className="mt-2.5 inline-flex items-center gap-1.5 font-label-caps text-[11px] text-gold-dark">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 shrink-0 rotate-45 bg-gold"
                      />
                      {member.designation ?? "Editorial Board Member"}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <LegalDivider />

      {/* Contact Callout */}
      <section className="editorial-hero-fallback flex flex-col items-start justify-between gap-6 rounded-sm border border-gold/40 p-8 text-white shadow-lg md:flex-row md:items-center md:p-10">
        <div>
          <p className="mb-2 font-label-caps text-label-caps text-gold-bright">
            Editorial Correspondence
          </p>
          <h2 className="font-headline-md text-[26px] font-bold text-white">
            Submissions &amp; Inquiries
          </h2>
          <p className="mt-2 max-w-xl font-body-md text-body-md text-surface-container-low/85">
            For manuscript submissions, legal commentary proposals, or editorial
            inquiries, please reach out to our editorial desk.
          </p>
        </div>

        <Link
          href="/contact"
          className="inline-flex shrink-0 items-center gap-2 rounded-sm bg-gold px-6 py-3 font-label-caps text-label-caps uppercase text-ink-surface shadow-sm transition-colors hover:bg-gold-bright"
        >
          <span>Contact Editorial Desk</span>
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </section>
    </main>
  );
}
