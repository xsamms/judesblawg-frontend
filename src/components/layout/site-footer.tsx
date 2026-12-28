import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto w-full bg-ink-surface text-surface-container-low">
      {/* Accent Crimson & Gold Top Bar */}
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-crimson-deep via-gold to-crimson-deep"
      />

      <div className="mx-auto w-full max-w-container-max px-margin-mobile py-16 md:px-gutter md:py-20">
        <div className="flex flex-col items-start justify-between gap-12 md:flex-row">
          <div className="flex max-w-sm flex-col gap-5">
            <Link href="/" className="group flex items-center gap-3.5">
              <div className="rounded-sm border border-gold/60 bg-surface-container-lowest p-0.5">
                <Image
                  src={siteConfig.logoPath}
                  alt={`${siteConfig.name} Logo`}
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-xs object-cover"
                />
              </div>
              <div>
                <span className="block font-headline-md text-[26px] font-bold leading-none text-surface-bright transition-colors group-hover:text-gold-bright">
                  {siteConfig.name}
                </span>
                <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.22em] text-gold-bright">
                  {siteConfig.tagline}
                </span>
              </div>
            </Link>

            <p className="font-body-md text-body-md leading-relaxed text-surface-container-low/75">
              {siteConfig.description}
            </p>

            <Link
              href="/subscribe"
              className="mt-1 inline-flex w-fit items-center gap-2 rounded-sm border border-gold/60 bg-white/5 px-4 py-2 font-label-caps text-label-caps text-gold-bright transition-colors hover:bg-gold hover:text-ink-surface"
            >
              <span>Join Weekly Dispatch</span>
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-12 sm:gap-20">
            {siteConfig.footerGroups.map((group) => (
              <div key={group.heading} className="flex flex-col gap-3.5">
                <span className="mb-1 inline-block w-full border-b border-gold/40 pb-2.5 font-label-caps text-label-caps font-bold text-gold-bright">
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
                        className="font-body-md text-[15px] text-surface-container-low/80 transition-colors hover:text-gold-bright"
                      >
                        {link.label}
                      </a>
                    );
                  }
                  return (
                    <Link
                      key={link.label}
                      href={link.href}
                      className="font-body-md text-[15px] text-surface-container-low/80 transition-colors hover:text-gold-bright"
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <span className="font-body-md text-sm text-surface-container-low/60">
            © {siteConfig.copyrightYear} {siteConfig.name}. {siteConfig.tagline}.
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-bright/80">
            Lagos, Nigeria
          </span>
        </div>
      </div>
    </footer>
  );
}
