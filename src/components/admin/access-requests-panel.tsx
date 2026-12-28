"use client";

import { Check, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";
import type { AccessRequestItem, AdminRole } from "@/schemas/auth";

interface AccessRequestsPanelProps {
  initialRequests: AccessRequestItem[];
}

function formatRequestDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(new Date(isoDate));
}

export function AccessRequestsPanel({
  initialRequests,
}: AccessRequestsPanelProps) {
  const router = useRouter();
  const [requests, setRequests] = useState<AccessRequestItem[]>(initialRequests);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [tempPassword, setTempPassword] = useState("");
  const [assignedRole, setAssignedRole] = useState<AdminRole>("CONTRIBUTOR");
  const [reviewNote, setReviewNote] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const pendingRequests = requests.filter((item) => item.status === "pending");
  const reviewedRequests = requests.filter((item) => item.status !== "pending").slice(0, 5);

  if (pendingRequests.length === 0 && reviewedRequests.length === 0) {
    return null;
  }

  const resetActionState = () => {
    setApprovingId(null);
    setRejectingId(null);
    setTempPassword("");
    setReviewNote("");
  };

  const handleApprove = async (req: AccessRequestItem) => {
    setError(null);
    setBanner(null);

    if (tempPassword.length < 8) {
      setError("Temporary password must be at least 8 characters.");
      return;
    }

    setBusyId(req.id);
    try {
      const response = await fetch(`/api/admin/access-requests/${req.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "approve",
          role: assignedRole,
          temporaryPassword: tempPassword,
          reviewNote: reviewNote.trim() || undefined,
        }),
      });

      const json = (await response.json()) as {
        error?: string;
        message?: string;
        request?: { reviewedAt?: string | null };
      };

      if (!response.ok) {
        setError(json.error ?? "Failed to approve request.");
        return;
      }

      setRequests((prev) =>
        prev.map((item) =>
          item.id === req.id
            ? {
                ...item,
                status: "approved",
                reviewNote: reviewNote.trim() || null,
                reviewedAt: json.request?.reviewedAt ?? new Date().toISOString(),
              }
            : item
        )
      );
      setBanner(
        json.message ??
          `Approved ${req.fullName} and created their ${assignedRole} account.`
      );
      resetActionState();
      router.refresh();
    } catch {
      setError("Network error while approving request.");
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (req: AccessRequestItem) => {
    setError(null);
    setBanner(null);
    setBusyId(req.id);
    try {
      const response = await fetch(`/api/admin/access-requests/${req.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reject",
          reviewNote: reviewNote.trim() || undefined,
        }),
      });

      const json = (await response.json()) as {
        error?: string;
        message?: string;
        request?: { reviewedAt?: string | null };
      };

      if (!response.ok) {
        setError(json.error ?? "Failed to reject request.");
        return;
      }

      setRequests((prev) =>
        prev.map((item) =>
          item.id === req.id
            ? {
                ...item,
                status: "rejected",
                reviewNote: reviewNote.trim() || null,
                reviewedAt: json.request?.reviewedAt ?? new Date().toISOString(),
              }
            : item
        )
      );
      setBanner(json.message ?? `Rejected access request from ${req.fullName}.`);
      resetActionState();
      router.refresh();
    } catch {
      setError("Network error while rejecting request.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="mb-12">
      <div className="mb-4 flex items-center justify-between border-b border-on-surface pb-3">
        <div className="flex items-center gap-3">
          <h2 className="font-headline-md text-headline-md text-on-surface">
            Access Requests
          </h2>
          {pendingRequests.length > 0 && (
            <span className="bg-primary-container px-2.5 py-0.5 font-label-caps text-label-caps text-on-primary">
              {pendingRequests.length} PENDING
            </span>
          )}
        </div>
      </div>

      {(error || banner) && (
        <div
          role={error ? "alert" : "status"}
          className={cn(
            "mb-4 border px-4 py-3 font-body-md text-body-md",
            error
              ? "border-error bg-error-container text-on-error-container"
              : "border-on-surface bg-surface-container-low text-on-surface"
          )}
        >
          {error ?? banner}
        </div>
      )}

      {pendingRequests.length > 0 && (
        <div className="space-y-4">
          {pendingRequests.map((req) => {
            const isApproving = approvingId === req.id;
            const isRejecting = rejectingId === req.id;
            const isBusy = busyId === req.id;

            return (
              <article
                key={req.id}
                className="border border-on-surface bg-surface-container-lowest p-5"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-headline-md text-headline-md text-on-surface">
                        {req.fullName}
                      </h3>
                      <span className="border border-on-surface bg-surface-container-low px-2 py-0.5 font-label-caps text-label-caps uppercase text-primary">
                        {req.requestedRole}
                      </span>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      {req.email}
                      {req.title ? ` · ${req.title}` : ""}
                      {" · "}
                      <span suppressHydrationWarning>
                        Requested {formatRequestDate(req.createdAt)}
                      </span>
                    </p>
                    <p className="max-w-2xl border-l-2 border-primary-container pl-3 font-body-md text-body-md text-on-surface">
                      {req.reason}
                    </p>
                  </div>

                  {!isApproving && !isRejecting && (
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setError(null);
                          setBanner(null);
                          setRejectingId(null);
                          setApprovingId(req.id);
                          setAssignedRole(req.requestedRole);
                          setTempPassword("");
                          setReviewNote("");
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 bg-primary-container px-4 py-2 font-label-caps text-label-caps uppercase text-on-primary transition-colors hover:bg-primary"
                      >
                        <Check className="h-4 w-4" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setError(null);
                          setBanner(null);
                          setApprovingId(null);
                          setRejectingId(req.id);
                          setReviewNote("");
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 border border-error px-4 py-2 font-label-caps text-label-caps uppercase text-error transition-colors hover:bg-error-container"
                      >
                        <X className="h-4 w-4" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>

                {isApproving && (
                  <div className="mt-4 grid grid-cols-1 gap-4 border-t border-surface-dim pt-4 md:grid-cols-3">
                    <div>
                      <label className="mb-1 block font-label-caps text-label-caps uppercase text-on-surface-variant">
                        Assign Role
                      </label>
                      <select
                        value={assignedRole}
                        onChange={(event) =>
                          setAssignedRole(event.target.value as AdminRole)
                        }
                        className="w-full border border-on-surface bg-transparent px-3 py-2 font-body-md text-body-md focus:border-primary focus:outline-none"
                      >
                        <option value="CONTRIBUTOR">Contributor</option>
                        <option value="EDITOR">Editor</option>
                        <option value="SUPER_ADMIN">Super Admin</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block font-label-caps text-label-caps uppercase text-on-surface-variant">
                        Temporary Password
                      </label>
                      <input
                        type="password"
                        minLength={8}
                        value={tempPassword}
                        onChange={(event) => setTempPassword(event.target.value)}
                        placeholder="Min. 8 characters"
                        className="w-full border border-on-surface bg-transparent px-3 py-2 font-body-md text-body-md focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-label-caps text-label-caps uppercase text-on-surface-variant">
                        Note (Optional)
                      </label>
                      <input
                        type="text"
                        value={reviewNote}
                        onChange={(event) => setReviewNote(event.target.value)}
                        placeholder="Internal note..."
                        className="w-full border border-on-surface bg-transparent px-3 py-2 font-body-md text-body-md focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div className="flex gap-2 md:col-span-3">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleApprove(req)}
                        className="cursor-pointer bg-primary-container px-5 py-2 font-label-caps text-label-caps uppercase text-on-primary hover:bg-primary disabled:opacity-60"
                      >
                        {isBusy ? "Approving..." : "Confirm & Create Account"}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={resetActionState}
                        className="cursor-pointer border border-on-surface px-4 py-2 font-label-caps text-label-caps uppercase text-on-surface hover:bg-surface-container"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {isRejecting && (
                  <div className="mt-4 flex flex-col gap-3 border-t border-surface-dim pt-4 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <label className="mb-1 block font-label-caps text-label-caps uppercase text-on-surface-variant">
                        Rejection Note (Optional)
                      </label>
                      <input
                        type="text"
                        value={reviewNote}
                        onChange={(event) => setReviewNote(event.target.value)}
                        placeholder="Reason for declining..."
                        className="w-full border border-on-surface bg-transparent px-3 py-2 font-body-md text-body-md focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleReject(req)}
                        className="cursor-pointer border border-error bg-error px-5 py-2 font-label-caps text-label-caps uppercase text-on-error hover:opacity-90 disabled:opacity-60"
                      >
                        {isBusy ? "Rejecting..." : "Confirm Reject"}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={resetActionState}
                        className="cursor-pointer border border-on-surface px-4 py-2 font-label-caps text-label-caps uppercase text-on-surface hover:bg-surface-container"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {reviewedRequests.length > 0 && (
        <div className={cn(pendingRequests.length > 0 && "mt-4")}>
          <p className="mb-2 font-label-caps text-label-caps uppercase text-on-surface-variant">
            Recently Reviewed
          </p>
          <div className="divide-y divide-surface-dim border border-surface-dim bg-surface-container-low">
            {reviewedRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm"
              >
                <span className="text-on-surface">
                  <strong>{req.fullName}</strong> ({req.email})
                </span>
                <span
                  className={cn(
                    "font-label-caps text-label-caps uppercase",
                    req.status === "approved"
                      ? "text-emerald-700"
                      : "text-on-surface-variant"
                  )}
                >
                  {req.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
