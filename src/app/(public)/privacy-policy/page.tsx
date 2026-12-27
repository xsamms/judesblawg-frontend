import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { LegalDivider } from "@/components/legal/legal-divider";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Judesblawg collects, processes, stores, and safeguards personal information in accordance with the Nigeria Data Protection Act (NDPA) 2023.",
};

const TOC_ITEMS = [
  { href: "#information-we-collect", label: "1. Information We Collect" },
  { href: "#how-we-use", label: "2. How We Use Your Information" },
  {
    href: "#ndpa-compliance",
    label: "3. Data Protection & NDPA 2023 Compliance",
  },
  { href: "#cookies-analytics", label: "4. Cookies & Analytics" },
  { href: "#third-party-links", label: "5. Third-Party Links" },
  { href: "#contact-us", label: "6. Contact Us for Privacy Inquiries" },
] as const;

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto w-full max-w-container-max flex-1 px-margin-mobile py-12 md:px-gutter md:py-section-gap">
      {/* Editorial Page Header */}
      <section className="mx-auto max-w-3xl border-b border-on-surface pb-10">
        <div className="mb-4 flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 bg-primary-container"
          />
          <span className="font-label-caps text-label-caps text-primary">
            LAST UPDATED: OCTOBER 2024
          </span>
        </div>

        <h1 className="mb-6 font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:font-display-lg md:text-display-lg">
          Privacy Policy
        </h1>

        <p className="font-body-lg text-body-lg leading-relaxed text-on-surface-variant">
          Judesblawg (“The Modern Advocate”) is committed to upholding the
          highest standards of data privacy and confidentiality. This Privacy
          Policy outlines how we collect, process, store, and safeguard your
          personal information in strict accordance with the Nigeria Data
          Protection Act (NDPA) 2023 and applicable legal standards.
        </p>
      </section>

      {/* Editorial Layout: Sticky Table of Contents + Single-Column Legal Document */}
      <div className="mx-auto grid max-w-container-max grid-cols-1 gap-12 pt-12 lg:grid-cols-12">
        {/* Table of Contents (Left Column on Desktop) */}
        <aside className="lg:col-span-3">
          <div className="border-l-2 border-primary-container bg-surface-container-low p-4 py-1 pl-5 lg:sticky lg:top-28 lg:bg-transparent lg:p-0 lg:pl-5">
            <p className="mb-4 font-label-caps text-label-caps text-on-surface">
              CONTENTS
            </p>
            <nav aria-label="Privacy Policy Sections">
              <ul className="space-y-3 font-body-md text-body-md">
                {TOC_ITEMS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="block text-on-surface-variant transition-colors hover:text-primary"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>

        {/* Legal Document Column */}
        <article className="max-w-3xl space-y-12 lg:col-span-8">
          {/* Section 1 */}
          <section id="information-we-collect" className="scroll-mt-28">
            <h2 className="mb-4 font-headline-md text-headline-md text-on-surface">
              1. Information We Collect
            </h2>
            <div className="space-y-4 font-body-lg text-body-lg text-on-surface">
              <p>
                We collect information that you voluntarily provide to us when
                you subscribe to our legal briefings, submit commentary, or
                correspond with our editorial team, as well as technical data
                automatically generated during your visit.
              </p>
              <ul className="space-y-3 pt-2">
                <li className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-3 h-1.5 w-1.5 shrink-0 bg-primary-container"
                  />
                  <span>
                    <strong className="font-semibold">
                      Personal Identification Data:
                    </strong>{" "}
                    Your name, email address, professional affiliation, and any
                    contact details submitted via our subscription or inquiry
                    forms.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-3 h-1.5 w-1.5 shrink-0 bg-primary-container"
                  />
                  <span>
                    <strong className="font-semibold">
                      Technical &amp; Usage Data:
                    </strong>{" "}
                    IP address, browser type, operating system, referring URLs,
                    and reading patterns across our constitutional, corporate,
                    and litigation archives.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-3 h-1.5 w-1.5 shrink-0 bg-primary-container"
                  />
                  <span>
                    <strong className="font-semibold">
                      Correspondence Records:
                    </strong>{" "}
                    Copies of editorial submissions, legal commentary, or
                    support requests sent directly to Judesblawg.
                  </span>
                </li>
              </ul>
            </div>
          </section>

          <LegalDivider />

          {/* Section 2 */}
          <section id="how-we-use" className="scroll-mt-28">
            <h2 className="mb-4 font-headline-md text-headline-md text-on-surface">
              2. How We Use Your Information
            </h2>
            <div className="space-y-4 font-body-lg text-body-lg text-on-surface">
              <p>
                Judesblawg processes personal data strictly for legitimate
                editorial, administrative, and statutory purposes. We do not
                sell, rent, or trade your personal information to third-party
                marketers.
              </p>
              <ul className="space-y-3 pt-2">
                <li className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-3 h-1.5 w-1.5 shrink-0 bg-primary-container"
                  />
                  <span>
                    To deliver weekly legal digests, case law analyses, and
                    statutory updates to subscribers.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-3 h-1.5 w-1.5 shrink-0 bg-primary-container"
                  />
                  <span>
                    To respond to reader inquiries, editorial pitches, and
                    requests for legal commentary.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-3 h-1.5 w-1.5 shrink-0 bg-primary-container"
                  />
                  <span>
                    To maintain the security, integrity, and performance of our
                    digital publishing platform.
                  </span>
                </li>
              </ul>
            </div>
          </section>

          <LegalDivider />

          {/* Section 3 */}
          <section id="ndpa-compliance" className="scroll-mt-28">
            <h2 className="mb-4 font-headline-md text-headline-md text-on-surface">
              3. Data Protection &amp; NDPA 2023 Compliance
            </h2>
            <div className="space-y-4 font-body-lg text-body-lg text-on-surface">
              <p>
                As a Nigerian legal platform, Judesblawg adheres strictly to the
                provisions of the{" "}
                <strong className="font-semibold">
                  Nigeria Data Protection Act (NDPA) 2023
                </strong>{" "}
                and regulations issued by the Nigeria Data Protection Commission
                (NDPC).
              </p>
              <p>
                Under the NDPA 2023, you are entitled to exercise the following
                statutory rights regarding your personal data:
              </p>
              <div className="my-4 space-y-3 border border-on-surface bg-surface-container-low p-6">
                <p className="font-body-md text-body-md text-on-surface">
                  <strong className="font-semibold text-primary">
                    Right of Access &amp; Portability:
                  </strong>{" "}
                  You may request confirmation of whether we process your
                  personal data and obtain a structured copy of such data.
                </p>
                <p className="font-body-md text-body-md text-on-surface">
                  <strong className="font-semibold text-primary">
                    Right to Rectification &amp; Erasure:
                  </strong>{" "}
                  You may request the correction of inaccurate records or the
                  deletion of your personal data where retention is no longer
                  legally required.
                </p>
                <p className="font-body-md text-body-md text-on-surface">
                  <strong className="font-semibold text-primary">
                    Right to Withdraw Consent:
                  </strong>{" "}
                  Where processing is based on consent, you may withdraw your
                  consent at any time without affecting the lawfulness of prior
                  processing.
                </p>
              </div>
            </div>
          </section>

          <LegalDivider />

          {/* Section 4 */}
          <section id="cookies-analytics" className="scroll-mt-28">
            <h2 className="mb-4 font-headline-md text-headline-md text-on-surface">
              4. Cookies &amp; Analytics
            </h2>
            <div className="space-y-4 font-body-lg text-body-lg text-on-surface">
              <p>
                Judesblawg uses essential cookies and privacy-conscious
                analytics tools to understand readership trends and improve site
                navigation. Essential cookies are required for core
                functionality, such as remembering your search preferences.
              </p>
              <p>
                You may configure your browser to refuse non-essential cookies
                or alert you when cookies are being transmitted. Please note
                that disabling certain cookies may affect the optimal display of
                long-form legal articles.
              </p>
            </div>
          </section>

          <LegalDivider />

          {/* Section 5 */}
          <section id="third-party-links" className="scroll-mt-28">
            <h2 className="mb-4 font-headline-md text-headline-md text-on-surface">
              5. Third-Party Links
            </h2>
            <div className="space-y-4 font-body-lg text-body-lg text-on-surface">
              <p>
                Our articles and legal briefs frequently cite external
                authorities, including Nigerian appellate court judgments,
                statutory repositories, and academic journals. Clicking on these
                external links will direct you to third-party websites governed
                by their own privacy policies. Judesblawg assumes no
                responsibility for the data practices or content of external
                websites.
              </p>
            </div>
          </section>

          <LegalDivider />

          {/* Section 6 */}
          <section id="contact-us" className="scroll-mt-28">
            <h2 className="mb-4 font-headline-md text-headline-md text-on-surface">
              6. Contact Us for Privacy Inquiries
            </h2>
            <div className="space-y-4 font-body-lg text-body-lg text-on-surface">
              <p>
                If you have questions regarding this Privacy Policy, wish to
                exercise your rights under the NDPA 2023, or need to report a
                data concern, please contact our Data Protection Officer:
              </p>
              <div className="mt-4 border border-on-surface bg-surface-container-lowest p-6">
                <p className="mb-2 font-label-caps text-label-caps text-primary">
                  DATA PROTECTION OFFICE
                </p>
                <p className="mb-1 font-headline-md text-headline-md text-on-surface">
                  Judesblawg Editorial &amp; Legal Compliance
                </p>
                <p className="mb-4 font-body-md text-body-md text-on-surface-variant">
                  Lagos, Federal Republic of Nigeria
                </p>
                <a
                  href="mailto:privacy@judesblawg.ng"
                  className="inline-flex items-center gap-2 bg-primary-container px-5 py-2.5 font-label-caps text-label-caps text-on-primary transition-colors duration-200 hover:bg-primary"
                >
                  <Mail aria-hidden="true" className="h-4 w-4" />
                  privacy@judesblawg.ng
                </a>
              </div>
            </div>
          </section>
        </article>
      </div>
    </main>
  );
}
