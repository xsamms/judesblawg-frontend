"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardCheck,
  FilePenLine,
  LayoutDashboard,
  LogOut,
  Menu,
  Tags,
  Users,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { siteConfig } from "@/config/site";
import { useAdminLogout } from "@/hooks/use-admin-auth";
import { cn } from "@/lib/cn";
import type { AdminUser } from "@/schemas/auth";

interface AdminShellProps {
  user: AdminUser;
  pendingApprovalsCount: number;
  pendingAccessRequestsCount?: number;
  children: ReactNode;
}

const ROLE_LABELS: Record<AdminUser["role"], string> = {
  SUPER_ADMIN: "SUPER ADMIN DASHBOARD",
  EDITOR: "EDITOR DASHBOARD",
  CONTRIBUTOR: "CONTRIBUTOR DESK",
};

export function AdminShell({
  user,
  pendingApprovalsCount,
  pendingAccessRequestsCount = 0,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const logoutMutation = useAdminLogout();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    {
      label: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
      badge: null as number | null,
    },
    {
      label: "Create Post",
      href: "/admin/posts/new",
      icon: FilePenLine,
      badge: null as number | null,
    },
    {
      label: "Pending Approvals",
      href: "/admin/approvals",
      icon: ClipboardCheck,
      badge: pendingApprovalsCount,
    },
    {
      label: "Manage Staff",
      href: "/admin/staff",
      icon: Users,
      badge: user.role === "SUPER_ADMIN" ? pendingAccessRequestsCount : null,
    },
    {
      label: "Categories",
      href: "/admin/categories",
      icon: Tags,
      badge: null as number | null,
    },
  ];

  const handleSignOut = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        router.push("/admin/login");
        router.refresh();
      },
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface lg:flex-row">
      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-on-surface bg-surface-container-low px-margin-mobile lg:hidden">
        <div>
          <span className="font-headline-md text-headline-md font-bold text-primary">
            {siteConfig.name}
          </span>
          <span className="block font-label-caps text-label-caps text-on-surface-variant">
            Super Admin Dashboard
          </span>
        </div>
        <button
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="cursor-pointer border border-on-surface p-2 text-on-surface transition-colors hover:bg-surface-container"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </header>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-on-surface/30 lg:hidden"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={cn(
          "w-80 shrink-0 flex-col justify-between border-r border-on-surface bg-surface-container-low lg:sticky lg:top-0 lg:flex lg:h-screen",
          mobileOpen
            ? "fixed inset-y-0 left-0 z-40 flex h-screen"
            : "hidden"
        )}
      >
        <div className="px-6 py-8">
          <div className="border-b border-on-surface pb-6">
            <Link
              href="/admin"
              className="block font-headline-md text-headline-md font-bold tracking-tight text-primary"
            >
              {siteConfig.name}
            </Link>
            <p className="mt-1 font-label-caps text-label-caps text-on-surface-variant">
              {ROLE_LABELS[user.role]}
            </p>
          </div>

          <nav aria-label="Admin Navigation" className="mt-8 flex flex-col gap-2">
            {navItems.map(({ label, href, icon: Icon, badge }) => {
              const active =
                href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center justify-between py-3 pl-4 pr-3 transition-all",
                    active
                      ? "border-l-4 border-primary bg-surface-container-lowest font-bold text-primary"
                      : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
                    <span className="font-body-md text-body-md">{label}</span>
                  </span>
                  {badge !== null && badge > 0 && (
                    <span className="bg-primary-container px-2 py-0.5 font-label-caps text-label-caps text-on-primary">
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Profile */}
        <div className="border-t border-on-surface bg-surface-container-lowest p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-label-caps text-label-caps uppercase text-on-surface">
                {user.fullName}
              </p>
              <button
                type="button"
                disabled={logoutMutation.isPending}
                onClick={handleSignOut}
                className="mt-1 inline-flex cursor-pointer items-center gap-1.5 font-body-md text-body-md text-primary hover:underline disabled:opacity-60"
              >
                <span>
                  {logoutMutation.isPending ? "Signing Out..." : "Sign Out"}
                </span>
                <LogOut aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
            <div className="flex h-10 w-10 items-center justify-center bg-primary-container font-headline-md text-headline-md font-bold text-on-primary">
              {user.initials}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
