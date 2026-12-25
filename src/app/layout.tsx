import type { Metadata } from "next";
import { Hanken_Grotesk, Libre_Caslon_Text } from "next/font/google";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { siteConfig } from "@/config/site";
import { QueryProvider } from "@/providers/query-provider";
import "./globals.css";

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-hanken-grotesk",
  display: "swap",
});

const libreCaslonText = Libre_Caslon_Text({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-libre-caslon-text",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

function HeaderFallback() {
  return (
    <header className="sticky top-0 z-50 h-20 w-full border-b border-on-surface bg-surface" />
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`light ${hankenGrotesk.variable} ${libreCaslonText.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-surface font-body-md text-on-surface antialiased selection:bg-primary-container selection:text-white">
        <QueryProvider>
          <Suspense fallback={<HeaderFallback />}>
            <SiteHeader />
          </Suspense>
          <div className="flex flex-grow flex-col">{children}</div>
          <SiteFooter />
        </QueryProvider>
      </body>
    </html>
  );
}
