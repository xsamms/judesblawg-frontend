import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Manage Staff — Admin",
};

export default function AdminStaffPage() {
  return (
    <div className="mx-auto max-w-container-max px-margin-mobile py-8 md:px-gutter lg:py-12">
      <Link
        href="/admin"
        className="mb-6 inline-flex items-center gap-2 font-label-caps text-label-caps text-on-surface-variant hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Overview
      </Link>

      <header className="border-b border-on-surface pb-6">
        <p className="mb-2 font-label-caps text-label-caps text-primary">
          CONTRIBUTORS
        </p>
        <h1 className="font-headline-lg text-headline-lg text-on-surface">
          Manage Staff &amp; Roles
        </h1>
      </header>

      <div className="mt-8 border border-on-surface bg-surface-container-lowest p-8">
        <p className="max-w-2xl font-body-lg text-body-lg text-on-surface-variant">
          Staff accounts are stored in the Prisma <code>AdminUser</code> model
          with roles (<code>SUPER_ADMIN</code>, <code>EDITOR</code>,{" "}
          <code>CONTRIBUTOR</code>). Share your staff management design whenever
          you are ready to build full CRUD controls.
        </p>
      </div>
    </div>
  );
}
