import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionLabel } from "@/components/ui/section-label";

const LEGAL_PAGES = {
  "privacy-policy": {
    title: "Privacy Policy",
    body: [
      "Judesblawg collects only the information you voluntarily submit, such as your email address and optional name when subscribing to our newsletter.",
      "Subscriber information is stored securely in our Supabase PostgreSQL database via Prisma and is never sold or shared with third-party advertisers. You may unsubscribe at any time.",
    ],
  },
  "terms-of-service": {
    title: "Terms of Service",
    body: [
      "All articles, briefs, and commentary published on Judesblawg are provided for general educational and informational purposes.",
      "Reproduction or republication of original editorial material requires prior written permission and proper attribution to Judesblawg and the author.",
    ],
  },
  disclaimer: {
    title: "Disclaimer",
    body: [
      "Content on Judesblawg does not constitute formal legal advice and does not create an advocate-client relationship between readers and contributors.",
      "Readers should consult qualified legal counsel regarding specific facts, disputes, or statutory compliance obligations.",
    ],
  },
} as const;

type LegalSlug = keyof typeof LEGAL_PAGES;

interface LegalPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return Object.keys(LEGAL_PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: LegalPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = LEGAL_PAGES[slug as LegalSlug];
  if (!page) return { title: "Not Found" };
  return { title: page.title };
}

export default async function LegalPage({ params }: LegalPageProps) {
  const { slug } = await params;
  const page = LEGAL_PAGES[slug as LegalSlug];
  if (!page) {
    notFound();
  }

  return (
    <main className="mx-auto flex w-full max-w-container-max flex-grow flex-col gap-8 px-margin-mobile py-section-gap md:px-gutter">
      <header className="flex flex-col gap-4 border-b border-on-surface pb-6">
        <SectionLabel>Legal Notice</SectionLabel>
        <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface">
          {page.title}
        </h1>
      </header>

      <div className="flex max-w-3xl flex-col gap-6 font-body-lg text-body-lg text-on-surface-variant">
        {page.body.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </main>
  );
}
