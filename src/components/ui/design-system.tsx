import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "default" | "success" | "warning" | "danger" | "muted";

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 border-b border-graphite/20 pb-6 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow ? <p className="eyebrow mb-2">{eyebrow}</p> : null}
        <h1 className="page-title">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-graphite">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Panel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-lg border border-graphite/20 bg-surface p-5", className)}>
      {children}
    </section>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger";
  className?: string;
}) {
  return (
    <Link href={href} className={cn(buttonClass(variant), className)}>
      {children}
    </Link>
  );
}

export function Button({
  className,
  variant = "primary",
  ...props
}: ComponentPropsWithoutRef<"button"> & { variant?: "primary" | "secondary" | "danger" }) {
  return <button className={cn(buttonClass(variant), className)} {...props} />;
}

export function TextInput({
  className,
  ...props
}: ComponentPropsWithoutRef<"input">) {
  return <input className={cn(inputClass, className)} {...props} />;
}

export function TextArea({
  className,
  ...props
}: ComponentPropsWithoutRef<"textarea">) {
  return <textarea className={cn(inputClass, "min-h-28", className)} {...props} />;
}

export function Select({
  className,
  ...props
}: ComponentPropsWithoutRef<"select">) {
  return <select className={cn(inputClass, className)} {...props} />;
}

export function Field({
  label,
  htmlFor,
  children,
  hint,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs leading-5 text-graphite">{hint}</p> : null}
    </div>
  );
}

export function Badge({ children, tone = "default" }: { children: ReactNode; tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-wider",
        tone === "success" && "border-success/30 bg-success/10 text-success",
        tone === "warning" && "border-accent/40 bg-accent/15 text-ink",
        tone === "danger" && "border-danger/30 bg-danger/10 text-danger",
        tone === "muted" && "border-graphite/25 bg-graphite/10 text-graphite",
        tone === "default" && "border-ink/20 bg-ink/5 text-ink",
      )}
    >
      {children}
    </span>
  );
}

export const inputClass =
  "w-full rounded-md border border-graphite/30 bg-surface px-3 py-2 text-sm text-ink shadow-none transition placeholder:text-graphite/70 focus-visible:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60";

export function buttonClass(variant: "primary" | "secondary" | "danger" = "primary") {
  return cn(
    "inline-flex min-h-10 items-center justify-center rounded-md px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60",
    variant === "primary" && "bg-accent text-white hover:bg-accent/90",
    variant === "secondary" && "border border-graphite/30 bg-surface text-ink hover:bg-canvas",
    variant === "danger" && "bg-danger text-white hover:bg-danger/90",
  );
}
