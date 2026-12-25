import Link from "next/link";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto w-full border-t border-on-surface bg-surface-container-highest">
      <div className="mx-auto flex w-full max-w-container-max flex-col items-start justify-between gap-8 px-margin-mobile py-section-gap md:flex-row md:px-gutter">
        <div className="flex max-w-sm flex-col gap-4">
          <Link
            href="/"
            className="font-headline-md text-headline-md font-bold text-on-surface"
          >
            {siteConfig.name}
          </Link>
          <p className="font-body-md text-body-md text-on-surface-variant">
            {siteConfig.description}
          </p>
          <span className="mt-4 font-body-md text-body-md text-on-surface-variant">
            © {siteConfig.copyrightYear} {siteConfig.name}. {siteConfig.tagline}.
          </span>
        </div>

        <div className="flex flex-col gap-12 md:flex-row md:gap-24">
          {siteConfig.footerGroups.map((group) => (
            <div key={group.heading} className="flex flex-col gap-4">
              <span className="inline-block w-full border-b border-surface-dim pb-2 font-label-caps text-label-caps font-bold text-on-surface">
                {group.heading}
              </span>
              {group.links.map((link) => {
                const isExternal = link.href.startsWith("http");
                if (isExternal) {
                  return (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label-caps text-label-caps text-on-surface-variant transition-colors hover:text-primary"
                    >
                      {link.label}
                    </a>
                  );
                }
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="font-label-caps text-label-caps text-on-surface-variant transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}
