"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showMasthead, setShowMasthead] = useState(true);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastScrollYRef.current;

      // Always show near the top of the page.
      if (currentY <= 24) {
        setShowMasthead(true);
        lastScrollYRef.current = currentY;
        return;
      }

      // Ignore tiny scroll jitter so the bar doesn't flicker.
      if (Math.abs(delta) < 6) {
        return;
      }

      if (delta > 0 && currentY > 64) {
        setShowMasthead(false);
      } else if (delta < 0) {
        setShowMasthead(true);
      }

      lastScrollYRef.current = currentY;
    };

    lastScrollYRef.current = Math.max(0, window.scrollY);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isNavActive = (href: string) => {
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-50 w-full shadow-[0_6px_24px_-16px_rgba(29,24,22,0.22)]">
      {/* Top Editorial Masthead Strip — hides on scroll down, reappears on scroll up */}
      <div
        aria-hidden={!showMasthead}
        className={cn(
          "overflow-hidden bg-ink-surface text-surface-container-low transition-[max-height,opacity] duration-300 ease-out",
          showMasthead ? "max-h-8 opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="mx-auto flex h-8 w-full max-w-container-max items-center justify-between px-margin-mobile text-[11px] font-medium tracking-[0.14em] uppercase md:px-gutter">
          <span className="flex items-center gap-2 text-gold-bright">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 rotate-45 bg-gold-bright"
            />
            {siteConfig.tagline}
          </span>
          <div className="hidden items-center gap-5 text-surface-container-low/80 sm:flex">
            <Link
              href="/editorial-board"
              className="transition-colors hover:text-gold-bright"
            >
              Editorial Board
            </Link>
            <span aria-hidden="true" className="text-gold/50">
              •
            </span>
            <Link
              href="/archives"
              className="transition-colors hover:text-gold-bright"
            >
              Archives
            </Link>
            <span aria-hidden="true" className="text-gold/50">
              •
            </span>
            <Link
              href="/contact"
              className="transition-colors hover:text-gold-bright"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="border-b border-rule bg-surface-bright/95 backdrop-blur-md">
        <div className="mx-auto flex h-20 w-full max-w-container-max items-center justify-between px-margin-mobile md:px-gutter">
          <Link href="/" className="group flex items-center gap-3.5">
            <div className="relative rounded-sm border border-gold/70 bg-surface-container-lowest p-0.5 shadow-sm transition-transform duration-200 group-hover:scale-105">
              <Image
                src={siteConfig.logoPath}
                alt={`${siteConfig.name} Logo`}
                width={42}
                height={42}
                priority
                className="h-10 w-10 rounded-xs object-cover"
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-headline-md text-[26px] font-bold tracking-tight text-primary transition-colors group-hover:text-crimson-deep">
                {siteConfig.name}
              </span>
              <span className="mt-1 hidden text-[10px] font-bold uppercase tracking-[0.22em] text-gold-dark sm:block">
                Nigerian Law &amp; Commentary
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {siteConfig.headerNav.map((item) => {
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.slug}
                  href={item.href}
                  className={cn(
                    "relative px-3.5 py-2 font-label-caps text-label-caps transition-colors duration-200",
                    active
                      ? "text-primary"
                      : "text-on-surface hover:text-primary"
                  )}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute bottom-0 left-3.5 right-3.5 h-0.5 bg-gradient-to-r from-primary to-gold transition-transform duration-200",
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/subscribe"
              className="hidden items-center gap-2 rounded-sm bg-gradient-to-r from-primary-container to-primary px-5 py-2.5 font-label-caps text-label-caps text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:from-primary hover:to-crimson-deep hover:shadow-md md:flex"
            >
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-gold-bright" />
              Subscribe
            </Link>
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="cursor-pointer rounded-sm border border-rule bg-surface-container-lowest p-2 text-on-surface transition-colors hover:border-primary hover:text-primary lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Gold hairline accent */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-crimson-deep via-gold to-crimson-deep opacity-85"
      />

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-b border-rule bg-surface-bright px-margin-mobile py-6 shadow-lg lg:hidden"
        >
          <div className="flex flex-col gap-2">
            {siteConfig.headerNav.map((item) => {
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.slug}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "border-l-2 px-3 py-2.5 font-label-caps text-label-caps transition-colors",
                    active
                      ? "border-primary bg-primary-fixed/40 text-primary"
                      : "border-transparent text-on-surface hover:border-gold hover:bg-surface-container-low hover:text-primary"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/archives"
              onClick={() => setMobileMenuOpen(false)}
              className="border-l-2 border-transparent px-3 py-2.5 font-label-caps text-label-caps text-on-surface transition-colors hover:border-gold hover:bg-surface-container-low hover:text-primary"
            >
              Archives
            </Link>
            <Link
              href="/editorial-board"
              onClick={() => setMobileMenuOpen(false)}
              className="border-l-2 border-transparent px-3 py-2.5 font-label-caps text-label-caps text-on-surface transition-colors hover:border-gold hover:bg-surface-container-low hover:text-primary"
            >
              Editorial Board
            </Link>
            <Link
              href="/subscribe"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-sm bg-gradient-to-r from-primary-container to-primary px-6 py-3 font-label-caps text-label-caps text-white shadow-sm"
            >
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-gold-bright" />
              Subscribe
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
