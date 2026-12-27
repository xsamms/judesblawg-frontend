import type { Metadata } from "next";
import Link from "next/link";
import { Gavel } from "lucide-react";
import { LegalDivider } from "@/components/legal/legal-divider";

export const metadata: Metadata = {
  title: "Legal Disclaimer",
  description:
    "Important notice regarding informational commentary, absence of attorney-client relationship, and currency of Nigerian law on Judesblawg.",
};

const DIRECTORY_ITEMS = [
  { href: "#no-legal-advice", label: "1. No Legal Advice" },
  {
    href: "#no-attorney-client",
    label: "2. No Attorney-Client Relationship",
  },
  {
    href: "#accuracy-currency",
    label: "3. Accuracy & Currency of Nigerian Law",
  },
  {
    href: "#external-links",
    label: "4. External Links & Third-Party Content",
  },
  {
    href: "#contributor-views",
    label: "5. Views Expressed by Contributors",
  },
] as const;

export default function DisclaimerPage() {
  return (
    <main className="mx-auto w-full max-w-container-max flex-1 px-margin-mobile py-12 md:px-gutter md:py-16">
      {/* Editorial Page Header */}
      <div className="mb-12 border-b border-on-surface pb-8">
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
          Legal Disclaimer
        </h1>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-label-caps text-label-caps text-on-surface-variant">
          <span>Last Updated: October 2024</span>
          <span aria-hidden="true" className="hidden text-outline-variant sm:inline">
            |
          </span>
          <span>Jurisdiction: Federal Republic of Nigeria</span>
        </div>
      </div>

      {/* Layout Grid: 12-column desktop */}
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
        {/* Left Rail: Quick Index */}
        <aside className="border border-on-surface bg-surface-container-low p-6 lg:sticky lg:top-28 lg:col-span-4">
          <p className="mb-4 font-label-caps text-label-caps text-primary">
            Notice Directory
          </p>
          <nav aria-label="Disclaimer Sections" className="flex flex-col gap-3">
            {DIRECTORY_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 py-1 font-body-md text-body-md text-on-surface transition-colors hover:text-primary"
              >
                <span
                  aria-hidden="true"
                  className="h-1 w-1 shrink-0 bg-primary-container"
                />
                <span>{item.label}</span>
              </a>
            ))}
          </nav>

          <div className="mt-6 border-t border-outline-variant pt-5">
            <p className="font-body-md text-body-md text-on-surface-variant">
              For formal inquiries regarding editorial standards or permissions,{" "}
              <Link
                href="/contact"
                className="text-primary underline underline-offset-4 hover:text-primary-container"
              >
                contact our editorial desk
              </Link>
              .
            </p>
          </div>
        </aside>

        {/* Right Column: Legal Notice Content */}
        <article className="flex flex-col gap-10 lg:col-span-8">
          {/* Prominent Callout Box */}
          <section
            aria-label="Important Legal Notice"
            className="border border-l-4 border-on-surface border-l-primary-container bg-surface-container-lowest p-6 md:p-8"
          >
            <div className="flex items-start gap-4">
              <Gavel
                aria-hidden="true"
                className="mt-0.5 h-6 w-6 shrink-0 text-primary"
              />
              <div>
                <h2 className="mb-2 font-label-caps text-label-caps text-primary">
                  Important Notice to Readers
                </h2>
                <p className="mb-3 font-quote-serif text-quote-serif text-on-surface">
                  All content published on Judesblawg is provided strictly for
                  informational and educational purposes only.
                </p>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Nothing on this platform constitutes formal legal advice, nor
                  does accessing, reading, or interacting with any article,
                  commentary, or resource on Judesblawg establish an
                  attorney-client relationship between you and Judesblawg, its
                  editors, or its contributors.
                </p>
              </div>
            </div>
          </section>

          {/* Section 1 */}
          <section id="no-legal-advice" className="scroll-mt-28">
            <div className="mb-3 flex items-center gap-3">
              <span className="font-label-caps text-label-caps text-primary">
                01
              </span>
              <h2 className="font-headline-md text-headline-md text-on-surface">
                1. No Legal Advice
              </h2>
            </div>
            <p className="mb-4 font-body-lg text-body-lg text-on-surface">
              The articles, case summaries, statutory analyses, and commentaries
              published on Judesblawg are intended to foster informed public
              discourse on Nigerian jurisprudence and legal developments. They
              do not constitute, and should not be relied upon as, formal legal
              advice or a substitute for professional legal counsel.
            </p>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Legal outcomes depend on specific facts, procedural posture, and
              applicable statutory or judicial authorities. You should not act
              or refrain from acting on the basis of any content published on
              this website without seeking qualified legal representation from a
              practitioner admitted to the Nigerian Bar.
            </p>
          </section>

          <LegalDivider />

          {/* Section 2 */}
          <section id="no-attorney-client" className="scroll-mt-28">
            <div className="mb-3 flex items-center gap-3">
              <span className="font-label-caps text-label-caps text-primary">
                02
              </span>
              <h2 className="font-headline-md text-headline-md text-on-surface">
                2. No Attorney-Client Relationship
              </h2>
            </div>
            <p className="mb-4 font-body-lg text-body-lg text-on-surface">
              Transmission of information from Judesblawg, or your use of any
              contact form, comment section, or email address listed on this
              site, does not create an attorney-client or fiduciary
              relationship.
            </p>
            <ul className="flex flex-col gap-3 pl-1">
              <li className="flex items-start gap-3 font-body-md text-body-md text-on-surface-variant">
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1 w-1 shrink-0 bg-primary-container"
                />
                <span>
                  Do not send confidential, privileged, or time-sensitive legal
                  information through unsolicited messages or public comments.
                </span>
              </li>
              <li className="flex items-start gap-3 font-body-md text-body-md text-on-surface-variant">
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1 w-1 shrink-0 bg-primary-container"
                />
                <span>
                  Any communication sent to Judesblawg prior to a formal,
                  written engagement agreement will not be treated as privileged
                  or confidential.
                </span>
              </li>
            </ul>
          </section>

          <LegalDivider />

          {/* Section 3 */}
          <section id="accuracy-currency" className="scroll-mt-28">
            <div className="mb-3 flex items-center gap-3">
              <span className="font-label-caps text-label-caps text-primary">
                03
              </span>
              <h2 className="font-headline-md text-headline-md text-on-surface">
                3. Accuracy &amp; Currency of Nigerian Law
              </h2>
            </div>
            <p className="mb-4 font-body-lg text-body-lg text-on-surface">
              Nigerian statutory law, subsidiary legislation, and judicial
              precedent evolve continuously through enactments of the National
              Assembly, State Houses of Assembly, regulatory directives, and
              decisions of the Supreme Court, Court of Appeal, and lower courts.
            </p>
            <p className="font-body-md text-body-md text-on-surface-variant">
              While Judesblawg strives to ensure that all legal commentary is
              accurate at the date of publication, we make no representations or
              warranties—express or implied—regarding the completeness,
              accuracy, reliability, or ongoing currency of any material. Earlier
              posts may not reflect subsequent legislative amendments or
              appellate reversals.
            </p>
          </section>

          <LegalDivider />

          {/* Section 4 */}
          <section id="external-links" className="scroll-mt-28">
            <div className="mb-3 flex items-center gap-3">
              <span className="font-label-caps text-label-caps text-primary">
                04
              </span>
              <h2 className="font-headline-md text-headline-md text-on-surface">
                4. External Links &amp; Third-Party Content
              </h2>
            </div>
            <p className="mb-4 font-body-lg text-body-lg text-on-surface">
              Articles on Judesblawg may contain hyperlinks to external
              websites, official gazettes, court registries, or third-party
              legal repositories for reference and convenience.
            </p>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Judesblawg does not control, endorse, or assume responsibility for
              the accuracy, privacy practices, or content of any third-party
              site. Accessing external resources linked from this platform is
              undertaken at your own discretion and risk.
            </p>
          </section>

          <LegalDivider />

          {/* Section 5 */}
          <section id="contributor-views" className="scroll-mt-28">
            <div className="mb-3 flex items-center gap-3">
              <span className="font-label-caps text-label-caps text-primary">
                05
              </span>
              <h2 className="font-headline-md text-headline-md text-on-surface">
                5. Views Expressed by Contributors
              </h2>
            </div>
            <p className="mb-4 font-body-lg text-body-lg text-on-surface">
              Judesblawg features guest essays, practice notes, and scholarly
              opinions authored by legal practitioners, academics, and
              commentators.
            </p>
            <p className="font-body-md text-body-md text-on-surface-variant">
              The views, analyses, and opinions expressed in signed
              contributions belong solely to the respective authors and do not
              necessarily reflect the official position of Judesblawg, its
              editorial board, or any law firm, institution, or organization
              with which the authors are affiliated.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
