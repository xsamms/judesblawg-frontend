"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardCheck,
  ExternalLink,
  FilePenLine,
  FileText,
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
  SUPER_ADMIN: "Super Admin Suite",
  EDITOR: "Editor Suite",
  CONTRIBUTOR: "Contributor Desk",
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
      label: "All Posts",
      href: "/admin/posts",
      icon: FileText,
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
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gold/30 bg-ink-surface px-margin-mobile text-surface-bright shadow-md lg:hidden">
        <Link href="/admin" className="flex items-center gap-3">
          <div className="rounded-sm border border-gold/60 bg-surface-container-lowest p-0.5">
            <Image
              src={siteConfig.logoPath}
              alt={`${siteConfig.name} Logo`}
              width={28}
              height={28}
              className="h-7 w-7 rounded-xs object-cover"
            />
          </div>
          <div>
            <span className="block font-headline-md text-xl font-bold leading-none text-white">
              {siteConfig.name}
            </span>
            <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-gold-bright">
              {ROLE_LABELS[user.role]}
            </span>
          </div>
        </Link>
        <button
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="cursor-pointer rounded-sm border border-white/20 p-2 text-surface-bright transition-colors hover:border-gold hover:text-gold-bright"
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
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* Left Dark Editorial Sidebar Navigation */}
      <aside
        className={cn(
          "w-72 shrink-0 flex-col justify-between bg-ink-surface text-surface-container-low shadow-xl lg:sticky lg:top-0 lg:flex lg:h-screen",
          mobileOpen
            ? "fixed inset-y-0 left-0 z-40 flex h-screen"
            : "hidden"
        )}
      >
        <div className="flex flex-col overflow-y-auto px-5 py-7">
          {/* Brand */}
          <div className="border-b border-white/10 pb-6">
            <Link href="/admin" className="group flex items-center gap-3">
              <div className="rounded-sm border border-gold/60 bg-surface-container-lowest p-0.5 shadow-sm">
                <Image
                  src={siteConfig.logoPath}
                  alt={`${siteConfig.name} Logo`}
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded-xs object-cover"
                />
              </div>
              <div>
                <span className="block font-headline-md text-[22px] font-bold leading-none text-white transition-colors group-hover:text-gold-bright">
                  {siteConfig.name}
                </span>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-gold-bright">
                  {ROLE_LABELS[user.role]}
                </p>
              </div>
            </Link>
          </div>

          <nav aria-label="Admin Navigation" className="mt-7 flex flex-col gap-1.5">
            {navItems.map(({ label, href, icon: Icon, badge }) => {
              const active =
                href === "/admin"
                  ? pathname === "/admin"
                  : href === "/admin/posts"
                    ? pathname === "/admin/posts" ||
                      (pathname.startsWith("/admin/posts/") &&
                        pathname !== "/admin/posts/new")
                    : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "group flex items-center justify-between rounded-sm px-3.5 py-2.5 transition-all",
                    active
                      ? "border-l-[3px] border-gold-bright bg-gradient-to-r from-primary-container/90 to-primary/70 font-semibold text-white shadow-sm"
                      : "border-l-[3px] border-transparent text-surface-container-low/75 hover:bg-white/8 hover:text-white"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      aria-hidden="true"
                      className={cn(
                        "h-[18px] w-[18px] shrink-0 transition-colors",
                        active
                          ? "text-gold-bright"
                          : "text-surface-container-low/55 group-hover:text-gold-bright"
                      )}
                    />
                    <span className="font-body-md text-[15px]">{label}</span>
                  </span>
                  {badge !== null && badge > 0 && (
                    <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-bold text-ink-surface">
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 border-t border-white/10 pt-5">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-sm border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-gold-bright transition-colors hover:border-gold/60 hover:bg-white/10"
            >
              <span>View Live Site</span>
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Bottom User Profile */}
        <div className="border-t border-white/10 bg-black/25 p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-label-caps text-[11px] uppercase text-white">
                {user.fullName}
              </p>
              <button
                type="button"
                disabled={logoutMutation.isPending}
                onClick={handleSignOut}
                className="mt-1 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-gold-bright transition-colors hover:text-white disabled:opacity-60"
              >
                <span>
                  {logoutMutation.isPending ? "Signing Out..." : "Sign Out"}
                </span>
                <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-gold/60 bg-gradient-to-br from-primary-container to-crimson-deep font-headline-md text-base font-bold text-gold-bright shadow-sm">
              {user.initials}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="min-w-0 flex-1 bg-surface">{children}</main>
    </div>
  );
}
