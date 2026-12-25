export interface NavItem {
  label: string;
  href: string;
  slug: string;
}

export interface FooterLinkGroup {
  heading: string;
  links: { label: string; href: string }[];
}

export const siteConfig = {
  name: "Judesblawg",
  tagline: "The Modern Advocate",
  title: "Judesblawg - The Modern Advocate",
  description:
    "Insight and Impact. Providing authoritative analysis on the evolving landscape of Nigerian law for modern advocates.",
  logoPath: "/images/logo.png",
  copyrightYear: 2026,
  headerNav: [
    { label: "Constitutional", href: "/category/constitutional", slug: "constitutional" },
    { label: "Corporate", href: "/category/corporate", slug: "corporate" },
    { label: "Litigation", href: "/category/litigation", slug: "litigation" },
    { label: "Human Rights", href: "/category/human-rights", slug: "human-rights" },
  ] satisfies NavItem[],
  sidebarCategories: [
    { label: "Constitutional", href: "/category/constitutional", slug: "constitutional" },
    { label: "Corporate", href: "/category/corporate", slug: "corporate" },
    { label: "Criminal", href: "/category/criminal", slug: "criminal" },
    { label: "Human Rights", href: "/category/human-rights", slug: "human-rights" },
  ] satisfies NavItem[],
  footerGroups: [
    {
      heading: "Legal",
      links: [
        { label: "Privacy Policy", href: "/legal/privacy-policy" },
        { label: "Terms of Service", href: "/legal/terms-of-service" },
        { label: "Disclaimer", href: "/legal/disclaimer" },
      ],
    },
    {
      heading: "Connect",
      links: [
        { label: "Newsletter", href: "/subscribe" },
        { label: "LinkedIn", href: "https://www.linkedin.com" },
        { label: "Contact", href: "/subscribe#contact" },
      ],
    },
  ] satisfies FooterLinkGroup[],
} as const;
