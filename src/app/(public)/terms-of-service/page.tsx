import type { Metadata } from "next";
import { LegalDivider } from "@/components/legal/legal-divider";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms governing access to, citation of, and contributions to Judesblawg under the Laws of the Federal Republic of Nigeria.",
};

const INDEX_ITEMS = [
  { href: "#acceptance", label: "1. Acceptance of Terms" },
  {
    href: "#intellectual-property",
    label: "2. Intellectual Property & Copyright",
  },
  { href: "#user-contributions", label: "3. User Contributions & Comments" },
  { href: "#prohibited-conduct", label: "4. Prohibited Conduct" },
  { href: "#governing-law", label: "5. Governing Law" },
  { href: "#modifications", label: "6. Modifications to Terms" },
] as const;

export default function TermsOfServicePage() {
  return (
    <main className="mx-auto w-full max-w-container-max flex-1 px-margin-mobile py-section-gap md:px-gutter">
      {/* Editorial Page Header */}
      <section className="mb-16 border-b border-on-surface pb-12">
        <div className="mb-4 flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 bg-primary-container"
          />
          <span className="font-label-caps text-label-caps text-primary">
            THE MODERN ADVOCATE • LEGAL GOVERNANCE
          </span>
        </div>

        <h1 className="mb-6 font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:font-display-lg md:text-display-lg">
          Terms of Service
        </h1>

        <div className="flex flex-col justify-between gap-4 pt-2 sm:flex-row sm:items-center">
          <p className="font-label-caps text-label-caps text-on-surface-variant">
            Effective Date: October 2024
          </p>
          <p className="font-body-md text-body-md text-secondary">
            Jurisdiction: Federal Republic of Nigeria
          </p>
        </div>
      </section>

      {/* 12-Column Legal Document Layout */}
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
        {/* Left Column: Document Index */}
        <aside className="border border-on-surface bg-surface-container-low p-6 lg:sticky lg:top-28 lg:col-span-4">
          <p className="mb-4 font-label-caps text-label-caps text-primary">
            DOCUMENT INDEX
          </p>
          <nav aria-label="Terms of Service Sections">
            <ul className="space-y-3">
              {INDEX_ITEMS.map((item) => (
                <li key={item.href} className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-1 w-1 shrink-0 bg-primary-container"
                  />
                  <a
                    href={item.href}
                    className="font-body-md text-body-md text-on-surface transition-colors hover:text-primary"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Right Column: Legal Text */}
        <article className="space-y-14 lg:col-span-8">
          {/* Section 1 */}
          <section id="acceptance" className="scroll-mt-28">
            <h2 className="mb-5 border-l-2 border-primary-container pl-4 font-headline-md text-headline-md text-on-surface">
              1. Acceptance of Terms
            </h2>
            <p className="mb-4 font-body-lg text-body-lg text-on-surface">
              <span className="float-left mr-3 pt-1 font-display-lg text-display-lg leading-none text-primary">
                B
              </span>
              y accessing, browsing, or subscribing to{" "}
              <strong className="font-semibold">Judesblawg</strong> (&quot;The
              Modern Advocate&quot;), you acknowledge that you have read,
              understood, and agree to be bound by these Terms of Service and
              all applicable laws and regulations of the Federal Republic of
              Nigeria.
            </p>
            <p className="font-body-md text-body-md text-on-surface-variant">
              If you do not agree with any provision of these Terms, you must
              discontinue use of this platform immediately. All legal
              commentary, case summaries, and editorial analyses published on
              Judesblawg are provided strictly for informational and scholarly
              purposes and do not constitute formal legal advice or establish an
              advocate-client relationship.
            </p>
          </section>

          <LegalDivider />

          {/* Section 2 */}
          <section id="intellectual-property" className="scroll-mt-28">
            <h2 className="mb-5 border-l-2 border-primary-container pl-4 font-headline-md text-headline-md text-on-surface">
              2. Intellectual Property &amp; Copyright
            </h2>
            <p className="mb-4 font-body-lg text-body-lg text-on-surface">
              All original content published on Judesblawg—including but not
              limited to legal articles, case briefs, statutory analyses,
              editorial commentary, typography, and layout architecture—is the
              exclusive intellectual property of Judesblawg or its respective
              contributing authors, protected under the Copyright Act (Laws of
              the Federation of Nigeria).
            </p>
            <ul className="mt-6 space-y-3">
              <li className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1 w-1 shrink-0 bg-primary-container"
                />
                <span className="font-body-md text-body-md text-on-surface-variant">
                  You may cite brief excerpts for academic, judicial, or
                  journalistic purposes provided full attribution is given to
                  Judesblawg and the named author.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1 w-1 shrink-0 bg-primary-container"
                />
                <span className="font-body-md text-body-md text-on-surface-variant">
                  Systematic reproduction, republication, commercial
                  redistribution, or automated scraping of our articles and case
                  briefs without prior written consent is strictly prohibited.
                </span>
              </li>
            </ul>
          </section>

          <LegalDivider />

          {/* Section 3 */}
          <section id="user-contributions" className="scroll-mt-28">
            <h2 className="mb-5 border-l-2 border-primary-container pl-4 font-headline-md text-headline-md text-on-surface">
              3. User Contributions &amp; Comments
            </h2>
            <p className="mb-4 font-body-lg text-body-lg text-on-surface">
              Judesblawg fosters rigorous, scholarly debate among legal
              practitioners, academics, and informed citizens. All reader
              comments, responses, and submitted manuscripts must adhere to our{" "}
              <strong className="font-semibold">Professional Discourse</strong>{" "}
              guidelines.
            </p>
            <ul className="mt-6 space-y-3">
              <li className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1 w-1 shrink-0 bg-primary-container"
                />
                <span className="font-body-md text-body-md text-on-surface-variant">
                  Critique arguments, judicial reasoning, and statutory
                  interpretation with intellectual rigor; personal attacks, ad
                  hominem remarks, and defamatory statements are not permitted.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1 w-1 shrink-0 bg-primary-container"
                />
                <span className="font-body-md text-body-md text-on-surface-variant">
                  By submitting a comment or guest contribution, you grant
                  Judesblawg a non-exclusive, royalty-free license to display,
                  moderate, and archive your contribution in connection with the
                  platform.
                </span>
              </li>
            </ul>
          </section>

          <LegalDivider />

          {/* Section 4 */}
          <section id="prohibited-conduct" className="scroll-mt-28">
            <h2 className="mb-5 border-l-2 border-primary-container pl-4 font-headline-md text-headline-md text-on-surface">
              4. Prohibited Conduct
            </h2>
            <p className="mb-4 font-body-lg text-body-lg text-on-surface">
              When using Judesblawg, you agree not to engage in any activity
              that compromises the integrity, security, or editorial authority
              of the platform:
            </p>
            <ul className="mt-6 space-y-3">
              <li className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1 w-1 shrink-0 bg-primary-container"
                />
                <span className="font-body-md text-body-md text-on-surface-variant">
                  Impersonating a judicial officer, legal practitioner, or
                  Judesblawg contributor, or misrepresenting your professional
                  credentials.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1 w-1 shrink-0 bg-primary-container"
                />
                <span className="font-body-md text-body-md text-on-surface-variant">
                  Uploading malicious code, attempting unauthorized access to
                  server infrastructure, or interfering with the normal
                  operation of the website.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1 w-1 shrink-0 bg-primary-container"
                />
                <span className="font-body-md text-body-md text-on-surface-variant">
                  Using comment sections or contact channels for unsolicited
                  commercial solicitation, spam, or unlawful advertising.
                </span>
              </li>
            </ul>
          </section>

          <LegalDivider />

          {/* Section 5 */}
          <section id="governing-law" className="scroll-mt-28">
            <h2 className="mb-5 border-l-2 border-primary-container pl-4 font-headline-md text-headline-md text-on-surface">
              5. Governing Law
            </h2>
            <p className="mb-4 font-body-lg text-body-lg text-on-surface">
              These Terms of Service, and any dispute or claim arising out of or
              in connection with them or their subject matter, shall be governed
              by and construed in accordance with the{" "}
              <strong className="font-semibold">
                Laws of the Federal Republic of Nigeria
              </strong>
              .
            </p>
            <p className="font-body-md text-body-md text-on-surface-variant">
              You irrevocably agree that the courts of competent jurisdiction
              within the Federal Republic of Nigeria shall have exclusive
              jurisdiction to settle any dispute or claim that arises out of or
              in connection with these Terms.
            </p>
          </section>

          <LegalDivider />

          {/* Section 6 */}
          <section id="modifications" className="scroll-mt-28">
            <h2 className="mb-5 border-l-2 border-primary-container pl-4 font-headline-md text-headline-md text-on-surface">
              6. Modifications to Terms
            </h2>
            <p className="mb-4 font-body-lg text-body-lg text-on-surface">
              Judesblawg reserves the right to revise, amend, or update these
              Terms of Service at any time to reflect legislative developments,
              editorial policy updates, or operational requirements.
            </p>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Any modifications will be posted on this page with an updated
              Effective Date. Your continued use of Judesblawg following the
              publication of revised Terms constitutes your binding acceptance
              of those changes.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
