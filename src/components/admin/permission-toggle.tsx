"use client";

import { Lock } from "lucide-react";
import { cn } from "@/lib/cn";

interface PermissionToggleProps {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  lockedLabel?: string;
  onChange: (checked: boolean) => void;
}

export function PermissionToggle({
  id,
  title,
  description,
  checked,
  disabled = false,
  lockedLabel,
  onChange,
}: PermissionToggleProps) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 py-2",
        disabled && "opacity-60"
      )}
    >
      <div>
        <p className="flex items-center gap-2 font-body-lg text-body-lg font-bold text-on-surface">
          <span>{title}</span>
          {lockedLabel && (
            <Lock
              aria-label={lockedLabel}
              className="h-4 w-4 text-primary-container"
            />
          )}
        </p>
        <p className="mt-1 text-sm text-on-surface-variant">{description}</p>
      </div>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-1 inline-flex h-6 w-12 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
          checked ? "bg-primary-container" : "bg-surface-dim",
          disabled ? "cursor-not-allowed" : "cursor-pointer"
        )}
      >
        <span
          className={cn(
            "inline-block h-6 w-6 transform rounded-full border-4 transition-transform duration-200",
            checked
              ? "translate-x-6 border-primary-container bg-white"
              : disabled
                ? "translate-x-0 border-surface-dim bg-surface-container"
                : "translate-x-0 border-surface-dim bg-white"
          )}
        />
      </button>
    </div>
  );
}
