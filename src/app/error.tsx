"use client";

import { Button, ButtonLink, Panel } from "@/components/ui/design-system";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4 text-center">
      <Panel>
        <h2 className="section-title">Something went wrong</h2>
        <p className="mt-2 text-sm text-graphite">
          An unexpected error occurred. Please try again.
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <Button type="button" onClick={reset}>Try again</Button>
          <ButtonLink href="/" variant="secondary">Go home</ButtonLink>
        </div>
      </Panel>
    </main>
  );
}
