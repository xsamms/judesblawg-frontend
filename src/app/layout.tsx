import type { Metadata } from "next";
import { Hanken_Grotesk, Libre_Caslon_Text } from "next/font/google";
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
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
