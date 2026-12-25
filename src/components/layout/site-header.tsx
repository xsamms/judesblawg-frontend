"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isNavActive = (href: string, slug: string) => {
    if (pathname === "/") {
      return slug === "constitutional";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-on-surface bg-surface">
      <div className="mx-auto flex h-20 w-full max-w-container-max items-center justify-between px-margin-mobile md:px-gutter">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-4">
            <Image
              src={siteConfig.logoPath}
              alt={`${siteConfig.name} Logo`}
              width={40}
              height={40}
              priority
              className="h-10 w-10 rounded-sm border border-on-surface object-cover"
            />
            <span className="font-headline-md text-headline-md font-bold tracking-tight text-primary">
              {siteConfig.name}
            </span>
          </Link>
        </div>

        <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
          {siteConfig.headerNav.map((item) => {
            const active = isNavActive(item.href, item.slug);
            return (
              <Link
                key={item.slug}
                href={item.href}
                className={cn(
                  "font-label-caps text-label-caps transition-colors duration-200 hover:text-primary",
                  active
                    ? "border-b-2 border-primary pb-1 text-primary"
                    : "text-on-surface"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/subscribe"
            className="hidden items-center gap-2 rounded-sm bg-primary-container px-6 py-2 font-label-caps text-label-caps text-white transition-colors hover:bg-primary md:flex"
          >
            Subscribe
          </Link>
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="cursor-pointer text-on-surface md:hidden"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-on-surface bg-surface px-margin-mobile py-6 md:hidden"
        >
          <div className="flex flex-col gap-5">
            {siteConfig.headerNav.map((item) => {
              const active = isNavActive(item.href, item.slug);
              return (
                <Link
                  key={item.slug}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "font-label-caps text-label-caps transition-colors hover:text-primary",
                    active ? "text-primary" : "text-on-surface"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/archives"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-caps text-label-caps text-on-surface transition-colors hover:text-primary"
            >
              Archives
            </Link>
            <Link
              href="/subscribe"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 inline-flex w-fit items-center justify-center rounded-sm bg-primary-container px-6 py-2.5 font-label-caps text-label-caps text-white transition-colors hover:bg-primary"
            >
              Subscribe
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
