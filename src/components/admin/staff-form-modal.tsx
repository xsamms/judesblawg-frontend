"use client";

import { X } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { AdminRole } from "@/schemas/auth";
import {
  createStaffSchema,
  updateStaffSchema,
  type StaffMember,
} from "@/schemas/staff";

interface StaffFormModalProps {
  mode: "create" | "edit";
  member?: StaffMember;
  isPending: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onCreate: (payload: {
    fullName: string;
    email: string;
    password: string;
    role: AdminRole;
    title?: string;
  }) => void;
  onUpdate: (
    id: string,
    payload: {
      fullName?: string;
      role?: AdminRole;
      title?: string | null;
      newPassword?: string;
    }
  ) => void;
}

export function StaffFormModal({
  mode,
  member,
  isPending,
  errorMessage,
  onClose,
  onCreate,
  onUpdate,
}: StaffFormModalProps) {
  const [fullName, setFullName] = useState(member?.fullName ?? "");
  const [email, setEmail] = useState(member?.email ?? "");
  const [title, setTitle] = useState(member?.title ?? "");
  const [role, setRole] = useState<AdminRole>(member?.role ?? "EDITOR");
  const [password, setPassword] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    if (mode === "create") {
      const parsed = createStaffSchema.safeParse({
        fullName,
        email,
        password,
        role,
        title: title.trim() || undefined,
      });
      if (!parsed.success) {
        setValidationError(
          parsed.error.issues[0]?.message ?? "Please review the fields."
        );
        return;
      }
      onCreate(parsed.data);
      return;
    }

    if (!member) return;

    const parsed = updateStaffSchema.safeParse({
      fullName,
      role,
      title: title.trim() || null,
      newPassword: password.trim() || undefined,
    });
    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ?? "Please review the fields."
      );
      return;
    }
    onUpdate(member.id, parsed.data);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg border border-on-surface bg-surface-container-lowest p-6 md:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex items-center justify-between border-b border-on-surface pb-4">
          <h2
            id="staff-modal-title"
            className="font-headline-md text-headline-md text-on-surface"
          >
            {mode === "create" ? "Add New Staff" : "Edit Staff Member"}
          </h2>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="cursor-pointer border border-on-surface p-1.5 text-on-surface hover:bg-surface-container"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="staff-name"
              className="mb-1.5 block font-label-caps text-label-caps uppercase text-on-surface"
            >
              Full Name
            </label>
            <input
              id="staff-name"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Dr. Amina Yusuf, SAN"
              className="w-full border border-on-surface bg-transparent px-3 py-2.5 font-body-md text-body-md focus:border-primary-container focus:outline-none focus:ring-0"
            />
          </div>

          {mode === "create" && (
            <div>
              <label
                htmlFor="staff-email"
                className="mb-1.5 block font-label-caps text-label-caps uppercase text-on-surface"
              >
                Email Address
              </label>
              <input
                id="staff-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="editor@judesblawg.com"
                className="w-full border border-on-surface bg-transparent px-3 py-2.5 font-body-md text-body-md focus:border-primary-container focus:outline-none focus:ring-0"
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="staff-role"
                className="mb-1.5 block font-label-caps text-label-caps uppercase text-on-surface"
              >
                Permission Role
              </label>
              <select
                id="staff-role"
                value={role}
                onChange={(event) => setRole(event.target.value as AdminRole)}
                className="w-full border border-on-surface bg-transparent px-3 py-2.5 font-body-md text-body-md focus:border-primary-container focus:outline-none focus:ring-0"
              >
                <option value="SUPER_ADMIN">Super Admin</option>
                <option value="EDITOR">Editor</option>
                <option value="CONTRIBUTOR">Contributor</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="staff-title"
                className="mb-1.5 block font-label-caps text-label-caps uppercase text-on-surface"
              >
                Display Title
              </label>
              <input
                id="staff-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Senior Editor"
                className="w-full border border-on-surface bg-transparent px-3 py-2.5 font-body-md text-body-md focus:border-primary-container focus:outline-none focus:ring-0"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="staff-password"
              className="mb-1.5 block font-label-caps text-label-caps uppercase text-on-surface"
            >
              {mode === "create"
                ? "Temporary Password"
                : "Reset Password (Optional)"}
            </label>
            <input
              id="staff-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={
                mode === "create" ? "Minimum 8 characters" : "Leave blank to keep"
              }
              className="w-full border border-on-surface bg-transparent px-3 py-2.5 font-body-md text-body-md focus:border-primary-container focus:outline-none focus:ring-0"
            />
          </div>

          {(validationError || errorMessage) && (
            <p
              role="alert"
              className="border border-error bg-error-container px-3 py-2 text-sm text-on-error-container"
            >
              {validationError ?? errorMessage}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer border border-on-surface px-5 py-2.5 font-label-caps text-label-caps uppercase text-on-surface hover:bg-surface-container"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="cursor-pointer bg-primary-container px-6 py-2.5 font-label-caps text-label-caps uppercase text-on-primary hover:bg-primary disabled:opacity-60"
            >
              {isPending
                ? "Saving..."
                : mode === "create"
                  ? "Create Account"
                  : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
