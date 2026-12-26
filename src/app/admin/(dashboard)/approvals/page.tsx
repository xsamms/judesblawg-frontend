import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getDashboardOverviewData } from "@/services/admin.service";

export const metadata: Metadata = {
  title: "Pending Approvals — Admin",
};

export default async function AdminApprovalsPage() {
  const data = await getDashboardOverviewData();
  const pending = data.publications.filter(
    (item) => item.status === "Pending Review"
  );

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
          REVIEW QUEUE
        </p>
        <h1 className="font-headline-lg text-headline-lg text-on-surface">
          Pending Approvals ({pending.length})
        </h1>
      </header>

      <div className="mt-8 space-y-4">
        {pending.length === 0 ? (
          <div className="border border-on-surface bg-surface-container-lowest p-8 font-body-md text-body-md text-on-surface-variant">
            No briefs are currently awaiting review.
          </div>
        ) : (
          pending.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 border border-on-surface bg-surface-container-lowest p-6 sm:flex-row sm:items-center"
            >
              <div>
                <span className="font-label-caps text-label-caps text-primary">
                  {item.category}
                </span>
                <h2 className="mt-1 font-headline-md text-headline-md text-on-surface">
                  {item.title}
                </h2>
                <p className="mt-1 font-body-md text-body-md text-on-surface-variant">
                  By {item.author} • {item.date}
                </p>
              </div>
              <Link
                href={`/articles/${item.slug}`}
                className="shrink-0 border border-on-surface px-4 py-2 font-label-caps text-label-caps text-on-surface hover:bg-surface-container"
              >
                Preview Brief
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
