import Link from "next/link";
import { SectionLabel } from "@/components/ui/section-label";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-container-max flex-grow flex-col items-start justify-center gap-6 px-margin-mobile py-section-gap md:px-gutter">
      <SectionLabel>Error 404</SectionLabel>
      <h1 className="font-display-lg text-display-lg font-bold text-on-surface">
        Brief Not Found
      </h1>
      <p className="max-w-lg font-body-lg text-body-lg text-on-surface-variant">
        The publication or practice area you are looking for does not exist or
        has been moved.
      </p>
      <Link
        href="/"
        className="rounded-sm bg-primary-container px-6 py-3 font-label-caps text-label-caps text-white transition-colors hover:bg-primary"
      >
        Return Home
      </Link>
    </main>
  );
}
