"use client";

import Image from "next/image";
import Link from "next/link";
import { FileText, Save, ShieldCheck, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PermissionToggle } from "@/components/admin/permission-toggle";
import { useUpdateStaffPermissions } from "@/hooks/use-admin-staff";
import type { AdminRole } from "@/schemas/auth";
import type { StaffPermissions } from "@/schemas/permissions";

interface StaffPermissionsTarget {
  id: string;
  fullName: string;
  initials: string;
  title: string;
  avatarUrl: string | null;
  role: AdminRole;
  permissions: StaffPermissions;
}

interface StaffPermissionsFormProps {
  member: StaffPermissionsTarget;
  canEdit: boolean;
}

export function StaffPermissionsForm({
  member,
  canEdit,
}: StaffPermissionsFormProps) {
  const router = useRouter();
  const updatePermissions = useUpdateStaffPermissions();

  const [permissions, setPermissions] = useState<StaffPermissions>(
    member.permissions
  );
  const [savedBanner, setSavedBanner] = useState(false);

  const isBanLocked = member.role !== "SUPER_ADMIN" || !canEdit;

  const setField = (key: keyof StaffPermissions, value: boolean) => {
    setSavedBanner(false);
    setPermissions((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canEdit) return;
    setSavedBanner(false);

    updatePermissions.mutate(
      { id: member.id, permissions },
      {
        onSuccess: (res) => {
          setPermissions(res.permissions);
          setSavedBanner(true);
          router.refresh();
        },
      }
    );
  };

  return (
    <main className="mx-auto w-full max-w-container-max flex-1 px-margin-mobile py-12 md:px-gutter">
      <form onSubmit={handleSubmit} className="pb-24">
        {/* Header Section */}
        <header className="mb-12 flex flex-col items-start justify-between gap-6 border-b border-on-surface pb-6 md:flex-row md:items-end">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <ShieldCheck
                aria-hidden="true"
                className="h-8 w-8 text-primary-container"
              />
              <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:font-headline-lg md:text-headline-lg">
                Staff Permissions
              </h1>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-primary-container bg-surface-container-high">
                {member.avatarUrl ? (
                  <Image
                    src={member.avatarUrl}
                    alt={member.fullName}
                    width={64}
                    height={64}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-headline-md text-headline-md font-bold text-primary">
                    {member.initials}
                  </span>
                )}
              </div>

              <div>
                <h2 className="mb-1 font-headline-md text-headline-md text-on-surface">
                  {member.fullName}
                </h2>
                <span className="rounded-sm bg-surface-container px-2 py-1 font-label-caps text-label-caps uppercase text-on-surface-variant">
                  {member.title}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <Link
              href="/admin/staff"
              className="border border-on-surface px-6 py-3 font-label-caps text-label-caps uppercase tracking-widest text-on-surface transition-colors duration-200 hover:bg-surface-container"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={!canEdit || updatePermissions.isPending}
              className="flex cursor-pointer items-center gap-2 border border-primary-container bg-primary-container px-6 py-3 font-label-caps text-label-caps uppercase tracking-widest text-on-primary shadow-sm transition-colors duration-200 hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save aria-hidden="true" className="h-[18px] w-[18px]" />
              {updatePermissions.isPending ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </header>

        {(savedBanner || updatePermissions.error) && (
          <div
            role={updatePermissions.error ? "alert" : "status"}
            className={
              updatePermissions.error
                ? "mb-8 border border-error bg-error-container px-5 py-4 font-body-md text-body-md text-on-error-container"
                : "mb-8 border border-on-surface bg-surface-container-low px-5 py-4 font-body-md text-body-md text-on-surface"
            }
          >
            {updatePermissions.error?.message ??
              `Permissions updated for ${member.fullName}.`}
          </div>
        )}

        <div className="space-y-12">
          {/* Group: Content Management */}
          <section className="border border-on-surface bg-surface-container-lowest p-6 md:p-8">
            <div className="mb-6 flex items-center gap-3 border-b border-on-surface pb-4">
              <FileText
                aria-hidden="true"
                className="h-5 w-5 text-on-surface-variant"
              />
              <h3 className="font-headline-md text-headline-md text-on-surface">
                Content Management
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-x-12 gap-y-6 md:grid-cols-2">
              <PermissionToggle
                id="toggle_publish"
                title="Publish Articles"
                description="Allow publishing of drafts directly to the live platform."
                checked={permissions.publishArticles}
                disabled={!canEdit}
                onChange={(val) => setField("publishArticles", val)}
              />
              <PermissionToggle
                id="toggle_edit_all"
                title="Edit Any Draft"
                description="Access and modify articles drafted by other staff members."
                checked={permissions.editAnyDraft}
                disabled={!canEdit}
                onChange={(val) => setField("editAnyDraft", val)}
              />
              <PermissionToggle
                id="toggle_delete"
                title="Delete Content"
                description="Permanently remove published articles from the database."
                checked={permissions.deleteContent}
                disabled={!canEdit}
                onChange={(val) => setField("deleteContent", val)}
              />
              <PermissionToggle
                id="toggle_tax"
                title="Manage Categories"
                description="Create, edit, or remove taxonomic categories and tags."
                checked={permissions.manageCategories}
                disabled={!canEdit}
                onChange={(val) => setField("manageCategories", val)}
              />
            </div>
          </section>

          {/* Group: User Management */}
          <section className="relative border border-on-surface bg-surface-container-low p-6 md:p-8">
            <div
              aria-hidden="true"
              className="absolute bottom-0 left-0 top-0 w-1 bg-surface-dim"
            />

            <div className="mb-6 flex items-center gap-3 border-b border-on-surface pb-4">
              <Users
                aria-hidden="true"
                className="h-5 w-5 text-on-surface-variant"
              />
              <h3 className="font-headline-md text-headline-md text-on-surface">
                User Management
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-x-12 gap-y-6 md:grid-cols-2">
              <PermissionToggle
                id="toggle_view_users"
                title="View User Data"
                description="Access subscriber lists and basic demographic information."
                checked={permissions.viewUserData}
                disabled={!canEdit}
                onChange={(val) => setField("viewUserData", val)}
              />
              <PermissionToggle
                id="toggle_ban_users"
                title="Ban/Suspend Users"
                description="Revoke access for problematic subscribers."
                checked={permissions.banSuspendUsers}
                disabled={isBanLocked}
                lockedLabel={
                  member.role !== "SUPER_ADMIN"
                    ? "Requires elevated role"
                    : undefined
                }
                onChange={(val) => setField("banSuspendUsers", val)}
              />
            </div>
          </section>
        </div>
      </form>
    </main>
  );
}
