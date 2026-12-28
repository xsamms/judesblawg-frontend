"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Ban,
  Pencil,
  RotateCcw,
  ShieldCheck,
  UserPlus,
  UserX,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AccessRequestsPanel } from "@/components/admin/access-requests-panel";
import { StaffFormModal } from "@/components/admin/staff-form-modal";
import {
  useCreateStaff,
  useStaffDirectory,
  useUpdateStaff,
} from "@/hooks/use-admin-staff";
import { cn } from "@/lib/cn";
import type { AccessRequestItem, AdminRole } from "@/schemas/auth";
import type { StaffListResponse, StaffMember } from "@/schemas/staff";

interface StaffDirectoryProps {
  initialData: StaffListResponse;
  initialAccessRequests?: AccessRequestItem[];
  currentUserId: string;
  currentUserRole: AdminRole;
  pageSize: number;
}

const ROLE_LABELS: Record<AdminRole, string> = {
  SUPER_ADMIN: "Chief Editor",
  EDITOR: "Senior Editor",
  CONTRIBUTOR: "Contributor",
};

function formatLastLoginLabel(isoDate: string | null): string {
  if (!isoDate) return "Never logged in";
  const date = new Date(isoDate);
  const datePart = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date);
  const timePart = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
  return `${datePart} - ${timePart}`;
}

export function StaffDirectory({
  initialData,
  initialAccessRequests = [],
  currentUserId,
  currentUserRole,
  pageSize,
}: StaffDirectoryProps) {
  const router = useRouter();
  const [limit, setLimit] = useState(pageSize);
  const [modalState, setModalState] = useState<
    | { open: false }
    | { open: true; mode: "create" }
    | { open: true; mode: "edit"; member: StaffMember }
  >({ open: false });
  const [banner, setBanner] = useState<string | null>(null);

  const canManage = currentUserRole === "SUPER_ADMIN";

  const { data, isFetching, error } = useStaffDirectory(
    limit,
    limit === pageSize ? initialData : undefined
  );

  const createStaff = useCreateStaff();
  const updateStaff = useUpdateStaff();

  const current = data ?? initialData;

  const handleToggleActive = (member: StaffMember, nextActive: boolean) => {
    setBanner(null);
    updateStaff.mutate(
      { id: member.id, input: { isActive: nextActive } },
      {
        onSuccess: (res) => {
          setBanner(
            `${res.member.fullName} has been ${nextActive ? "restored" : "deactivated"}.`
          );
          router.refresh();
        },
      }
    );
  };

  return (
    <div className="mx-auto max-w-container-max px-gutter py-12">
      {/* Page Header & Primary Action */}
      <header className="mb-8 flex flex-col justify-between gap-4 border-b border-on-surface pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="mb-2 font-headline-lg text-headline-lg text-on-surface">
            Staff Directory
          </h1>
          <p className="max-w-2xl font-body-lg text-body-lg text-on-surface-variant">
            Manage administrative and editorial personnel access levels and
            permissions across the Judesblawg platform.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => {
              createStaff.reset();
              setBanner(null);
              setModalState({ open: true, mode: "create" });
            }}
            className="flex cursor-pointer items-center gap-2 self-start whitespace-nowrap rounded border border-on-primary-fixed bg-primary-container px-6 py-3 font-label-caps text-label-caps text-on-primary transition-colors hover:bg-primary md:self-auto"
          >
            <UserPlus className="h-[18px] w-[18px]" />
            ADD NEW STAFF
          </button>
        )}
      </header>

      {(banner || error || updateStaff.error) && (
        <div
          role={error || updateStaff.error ? "alert" : "status"}
          className={cn(
            "mb-6 border px-5 py-4 font-body-md text-body-md",
            error || updateStaff.error
              ? "border-error bg-error-container text-on-error-container"
              : "border-on-surface bg-surface-container-low text-on-surface"
          )}
        >
          {error?.message ?? updateStaff.error?.message ?? banner}
        </div>
      )}

      {canManage && initialAccessRequests.length > 0 && (
        <AccessRequestsPanel initialRequests={initialAccessRequests} />
      )}

      {/* Staff List */}
      <div className="grid grid-cols-1 gap-6">
        {current.staff.map((member) => {
          const isSelf = member.id === currentUserId;
          const displayRole = member.title?.trim() || ROLE_LABELS[member.role];

          if (!member.isActive) {
            return (
              <article
                key={member.id}
                className="flex flex-col items-start justify-between gap-6 border border-outline-variant bg-surface-container-low p-6 opacity-75 md:flex-row md:items-center"
              >
                <div className="flex w-full items-center gap-5 grayscale md:w-auto">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-outline-variant bg-surface-container text-on-surface-variant">
                    <UserX className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="font-headline-md text-headline-md text-on-surface-variant">
                      {member.fullName}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-3">
                      <span className="font-label-caps text-label-caps text-on-surface-variant">
                        {displayRole}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 bg-outline-variant"
                      />
                      <span className="flex items-center gap-1 text-sm text-on-surface-variant">
                        <span className="h-2 w-2 rounded-full bg-outline-variant" />
                        Inactive
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex w-full flex-col items-start gap-6 md:w-auto md:flex-row md:items-center md:gap-12">
                  <div className="hidden text-right md:block">
                    <p className="mb-1 font-label-caps text-label-caps text-on-surface-variant">
                      Last Login
                    </p>
                    <p
                      suppressHydrationWarning
                      className="font-body-md text-body-md text-on-surface-variant"
                    >
                      {formatLastLoginLabel(member.lastLoginAt)}
                    </p>
                  </div>

                  {canManage && (
                    <div className="flex w-full items-center gap-3 md:w-auto">
                      <button
                        type="button"
                        disabled={updateStaff.isPending}
                        onClick={() => handleToggleActive(member, true)}
                        className="flex flex-1 cursor-pointer items-center justify-center gap-2 border border-outline-variant bg-transparent px-4 py-2 font-label-caps text-label-caps text-on-surface-variant transition-colors hover:bg-surface-container disabled:opacity-60 md:flex-none"
                      >
                        <RotateCcw className="h-4 w-4" />
                        RESTORE
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          }

          return (
            <article
              key={member.id}
              className="group relative flex flex-col items-start justify-between gap-6 border border-[#1A1A1A] bg-surface p-6 transition-colors hover:bg-surface-container-lowest md:flex-row md:items-center"
            >
              <div
                aria-hidden="true"
                className="absolute bottom-0 left-0 top-0 hidden w-[2px] bg-primary-container group-hover:block"
              />

              <div className="flex w-full items-center gap-5 md:w-auto">
                {member.avatarUrl ? (
                  <Image
                    src={member.avatarUrl}
                    alt={member.fullName}
                    width={64}
                    height={64}
                    className="h-16 w-16 shrink-0 border border-[#1A1A1A] object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-[#1A1A1A] bg-surface-container font-headline-md text-headline-md font-bold text-primary">
                    {member.initials}
                  </div>
                )}

                <div>
                  <h2 className="font-headline-md text-headline-md text-on-surface">
                    {member.fullName}
                    {isSelf && (
                      <span className="ml-2 font-label-caps text-label-caps text-secondary">
                        (YOU)
                      </span>
                    )}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <span className="font-label-caps text-label-caps text-primary">
                      {displayRole}
                    </span>
                    <span aria-hidden="true" className="h-1 w-1 bg-[#1A1A1A]" />
                    <span className="flex items-center gap-1 text-sm text-secondary">
                      <span className="h-2 w-2 rounded-full bg-emerald-600" />
                      Active
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex w-full flex-col items-start gap-6 md:w-auto md:flex-row md:items-center md:gap-12">
                <div className="hidden text-right md:block">
                  <p className="mb-1 font-label-caps text-label-caps text-on-surface-variant">
                    Last Login
                  </p>
                  <p
                    suppressHydrationWarning
                    className="font-body-md text-body-md text-on-surface"
                  >
                    {formatLastLoginLabel(member.lastLoginAt)}
                  </p>
                </div>

                {canManage && (
                  <div className="flex w-full flex-wrap items-center gap-3 md:w-auto">
                    <Link
                      href={`/admin/staff/${member.id}/permissions`}
                      className="flex flex-1 items-center justify-center gap-2 border border-[#1A1A1A] bg-transparent px-4 py-2 font-label-caps text-label-caps text-on-surface transition-colors hover:bg-surface-container md:flex-none"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      PERMISSIONS
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        updateStaff.reset();
                        setBanner(null);
                        setModalState({ open: true, mode: "edit", member });
                      }}
                      className="flex flex-1 cursor-pointer items-center justify-center gap-2 border border-[#1A1A1A] bg-transparent px-4 py-2 font-label-caps text-label-caps text-on-surface transition-colors hover:bg-surface-container md:flex-none"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      EDIT
                    </button>

                    <button
                      type="button"
                      disabled={isSelf || updateStaff.isPending}
                      onClick={() => handleToggleActive(member, false)}
                      title={
                        isSelf
                          ? "You cannot deactivate your own account"
                          : "Deactivate staff member"
                      }
                      className="flex flex-1 cursor-pointer items-center justify-center gap-2 border border-error bg-transparent px-4 py-2 font-label-caps text-label-caps text-error transition-colors hover:bg-error-container disabled:cursor-not-allowed disabled:opacity-40 md:flex-none"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      DEACTIVATE
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Pagination / Load More */}
      <div className="mt-12 flex justify-center border-t border-[#1A1A1A] pt-8">
        <button
          type="button"
          disabled={!current.hasMore || isFetching}
          onClick={() => setLimit((prev) => prev + pageSize)}
          className="flex cursor-pointer items-center gap-2 border border-[#1A1A1A] bg-transparent px-8 py-3 font-label-caps text-label-caps text-on-surface transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isFetching
            ? "LOADING..."
            : current.hasMore
              ? "LOAD MORE RECORDS"
              : `SHOWING ALL ${current.total} ${current.total === 1 ? "RECORD" : "RECORDS"}`}
          <span aria-hidden="true" className="h-2 w-2 bg-primary-container" />
        </button>
      </div>

      {modalState.open && (
        <StaffFormModal
          mode={modalState.mode}
          member={modalState.mode === "edit" ? modalState.member : undefined}
          isPending={createStaff.isPending || updateStaff.isPending}
          errorMessage={
            modalState.mode === "create"
              ? createStaff.error?.message ?? null
              : updateStaff.error?.message ?? null
          }
          onClose={() => setModalState({ open: false })}
          onCreate={(payload) => {
            createStaff.mutate(payload, {
              onSuccess: (res) => {
                setModalState({ open: false });
                setBanner(`Added ${res.member.fullName} to the staff directory.`);
                router.refresh();
              },
            });
          }}
          onUpdate={(id, payload) => {
            updateStaff.mutate(
              { id, input: payload },
              {
                onSuccess: (res) => {
                  setModalState({ open: false });
                  setBanner(`Updated ${res.member.fullName}.`);
                  router.refresh();
                },
              }
            );
          }}
        />
      )}
    </div>
  );
}
