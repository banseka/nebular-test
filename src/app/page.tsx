import { ButtonLink } from "@/components/ui/design-system";

export default function Home() {
  return (
    <main className="min-h-screen bg-canvas px-6 py-12 text-ink">
      <section className="mx-auto max-w-4xl">
        <p className="eyebrow">Nebula</p>
        <h1 className="mt-3 font-sans text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          Job Immersion Program
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-graphite">
          Browse published programs, join cohorts, and follow a short fixed runway
          of sessions designed around real job immersion.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/programs">Browse Programs</ButtonLink>
          <ButtonLink href="/auth/signin" variant="secondary">Sign in</ButtonLink>
        </div>
      </section>
    </main>
  );
}
