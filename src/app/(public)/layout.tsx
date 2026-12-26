import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

function HeaderFallback() {
  return (
    <header className="sticky top-0 z-50 h-20 w-full border-b border-on-surface bg-surface" />
  );
}

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Suspense fallback={<HeaderFallback />}>
        <SiteHeader />
      </Suspense>
      <div className="flex flex-grow flex-col">{children}</div>
      <SiteFooter />
    </>
  );
}
