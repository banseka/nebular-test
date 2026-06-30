"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface NavBarProps {
  user: {
    name: string;
    role: "STUDENT" | "COACH" | "ADMIN";
  };
}

const NAV_LINKS = {
  STUDENT: [
    { label: "Programs", href: "/programs" },
    { label: "My Programs", href: "/my-programs" },
  ],
  COACH: [
    { label: "Programs", href: "/coach/programs" },
    { label: "Explorations", href: "/coach/explorations" },
  ],
  ADMIN: [
    { label: "Dashboard", href: "/admin" },
    { label: "Coaches", href: "/admin/coaches" },
    { label: "Create User", href: "/admin/coaches/new" },
  ],
} as const;

export function NavBar({ user }: NavBarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const links = NAV_LINKS[user.role] || [];
  
  const normalizedPathname =
    user.role === "COACH" && pathname.startsWith("/coach/cohorts/")
      ? "/coach/programs"
      : pathname;

  const activeHref = links
    .filter((link) => normalizedPathname === link.href || normalizedPathname.startsWith(`${link.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <nav className="sticky top-0 z-50 border-b border-graphite/20 bg-surface text-ink">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo Section */}
          <div className="flex items-center gap-6">
            <Link href="/" className="focus-ring font-sans text-2xl font-bold tracking-tight text-ink">
              Nebula
            </Link>
            <div className="hidden sm:block">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-graphite bg-canvas px-2.5 py-1 rounded-full">
                {user.role}
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:gap-6">
            <div className="flex items-center gap-2">
              {links.map((link) => {
                const active = link.href === activeHref;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "focus-ring relative px-3 py-2 text-sm font-semibold transition-colors duration-150 rounded-md",
                      active
                        ? "text-accent bg-accent/10"
                        : "text-graphite hover:text-ink hover:bg-canvas"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
            
            <div className="h-6 w-px bg-graphite/20" />

            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-graphite">{user.name}</span>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/auth/signin" })}
                className="focus-ring text-sm font-semibold text-graphite hover:text-danger hover:bg-danger/10 px-3 py-2 rounded-md transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md p-2 text-graphite hover:bg-canvas hover:text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              aria-controls="mobile-menu"
              aria-expanded={isOpen}
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu, show/hide based on menu state. */}
      <div className={cn("md:hidden border-t border-graphite/10 bg-surface transition-all duration-200 ease-in-out", isOpen ? "block" : "hidden")} id="mobile-menu">
        <div className="space-y-1 px-2 pb-3 pt-2">
          {links.map((link) => {
            const active = link.href === activeHref;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "block rounded-md px-3 py-2.5 text-base font-semibold transition-colors",
                  active
                    ? "bg-accent/10 text-accent"
                    : "text-graphite hover:bg-canvas hover:text-ink"
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="border-t border-graphite/10 my-2 pt-2 px-3">
            <p className="text-xs font-semibold text-graphite uppercase tracking-wider">{user.role} — {user.name}</p>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/auth/signin" })}
              className="mt-2 block w-full rounded-md text-left py-2 text-base font-semibold text-graphite hover:text-danger hover:bg-danger/10 transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
