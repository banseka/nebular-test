"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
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
  const links = NAV_LINKS[user.role] || [];
  const normalizedPathname =
    user.role === "COACH" && pathname.startsWith("/coach/cohorts/")
      ? "/coach/programs"
      : pathname;
  const activeHref = links
    .filter((link) => normalizedPathname === link.href || normalizedPathname.startsWith(`${link.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <nav className="border-b border-ink bg-ink text-paper md:fixed md:inset-y-0 md:left-0 md:w-64 md:border-b-0 md:border-r md:border-paper/10">
      <div className="flex min-h-16 items-center justify-between gap-4 px-4 md:min-h-full md:flex-col md:items-stretch md:px-5 md:py-6">
        <div className="flex items-center justify-between gap-4 md:block">
          <Link href="/" className="focus-ring font-display text-2xl font-semibold">
            Nebula
          </Link>
          <div className="hidden md:mt-2 md:block">
            <p className="text-sm text-paper/85">{user.name}</p>
            <p className="mt-1 font-mono text-xs uppercase tracking-normal text-paper/55">
              {user.role}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto md:mt-8 md:flex-1 md:flex-col md:items-stretch md:gap-2 md:overflow-visible">
          {links.map((link) => {
            const active = link.href === activeHref;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "focus-ring whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold transition",
                  active
                    ? "bg-signal text-ink"
                    : "text-paper/75 hover:bg-paper/10 hover:text-paper",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/auth/signin" })}
          className="focus-ring hidden rounded-md border border-paper/20 px-3 py-2 text-sm font-semibold text-paper/80 transition hover:bg-paper/10 hover:text-paper md:inline-flex md:justify-center"
        >
          Sign out
        </button>
      </div>
    </nav>
  );
}
