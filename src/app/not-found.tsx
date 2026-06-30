import { ButtonLink, Panel } from "@/components/ui/design-system";

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4 text-center">
      <Panel>
        <h2 className="section-title">Page not found</h2>
        <p className="mt-2 text-sm text-graphite">
          The page you are looking for does not exist.
        </p>
        <ButtonLink href="/" className="mt-6">Go home</ButtonLink>
      </Panel>
    </main>
  );
}
