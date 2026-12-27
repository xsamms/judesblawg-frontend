import { notFound, permanentRedirect } from "next/navigation";

const LEGAL_REDIRECTS = {
  "privacy-policy": "/privacy-policy",
  "terms-of-service": "/terms-of-service",
  disclaimer: "/disclaimer",
} as const;

type LegalSlug = keyof typeof LEGAL_REDIRECTS;

interface LegalPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return Object.keys(LEGAL_REDIRECTS).map((slug) => ({ slug }));
}

export default async function LegalRedirectPage({ params }: LegalPageProps) {
  const { slug } = await params;
  const target = LEGAL_REDIRECTS[slug as LegalSlug];
  if (!target) {
    notFound();
  }

  permanentRedirect(target);
}
