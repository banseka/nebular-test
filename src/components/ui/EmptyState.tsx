import { ButtonLink, Panel } from "@/components/ui/design-system";

interface EmptyStateProps {
  title: string;
  description?: string;
  cta?: {
    label: string;
    href: string;
  };
}

export function EmptyState({ title, description, cta }: EmptyStateProps) {
  return (
    <Panel className="flex flex-col items-center justify-center py-12 text-center">
      <p className="font-display text-xl font-semibold text-ink">{title}</p>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-6 text-slate">{description}</p>
      )}
      {cta && (
        <ButtonLink href={cta.href} className="mt-4">
          {cta.label}
        </ButtonLink>
      )}
    </Panel>
  );
}
