import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { redirect } from "next/navigation";
import { Domain } from "@prisma/client";
import { getPublishedPrograms, type PublishedProgramFilters } from "@/lib/domain/programs";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge, Button, ButtonLink, Field, PageHeader, Panel, Select, TextInput } from "@/components/ui/design-system";
import { formatEnum } from "@/lib/utils";

type ProgramsPageProps = {
  searchParams?: {
    title?: string;
    domain?: string;
    coach?: string;
  };
};

export default async function ProgramsPage({ searchParams }: ProgramsPageProps) {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/auth/signin");
  }

  const filters = parseProgramFilters(searchParams);
  const programs = await getPublishedPrograms(filters);

  return (
    <main className="page-shell">
      <PageHeader
        eyebrow="Published Programs"
        title="Programs"
        description={`Welcome, ${session.user.name}. Browse published job immersion programs by title, domain, or coach.`}
      />

      <Panel className="mb-8">
        <form className="grid gap-4 md:grid-cols-4">
          <Field label="Title" htmlFor="title">
            <TextInput
              id="title"
              name="title"
              defaultValue={searchParams?.title ?? ""}
              placeholder="Search title"
            />
          </Field>

          <Field label="Domain" htmlFor="domain">
            <Select id="domain" name="domain" defaultValue={filters.domain ?? ""}>
              <option value="">All domains</option>
              {Object.values(Domain).map((domain) => (
                <option key={domain} value={domain}>
                  {formatEnum(domain)}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Coach" htmlFor="coach">
            <TextInput
              id="coach"
              name="coach"
              defaultValue={searchParams?.coach ?? ""}
              placeholder="Search coach"
            />
          </Field>

          <div className="flex items-end gap-2">
            <Button type="submit">Apply</Button>
            <ButtonLink href="/programs" variant="secondary">Reset</ButtonLink>
          </div>
        </form>
      </Panel>

      {programs.length === 0 ? (
        <EmptyState title="No published programs match those filters." />
      ) : (
        <ul className="grid gap-4">
          {programs.map((program) => (
            <li key={program.id}>
              <Panel>
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="mb-3 flex flex-wrap gap-2">
                      <Badge>{formatEnum(program.domain)}</Badge>
                      <Badge tone="muted">{formatEnum(program.difficulty)}</Badge>
                    </div>
                    <h2 className="font-sans text-2xl font-bold tracking-tight text-ink">
                      <a className="focus-ring rounded-sm" href={`/programs/${program.id}`}>
                        {program.title}
                      </a>
                    </h2>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-graphite">{program.description}</p>
                    <p className="mt-3 text-sm font-semibold text-ink">Coach {program.coach.name}</p>
                  </div>
                  <ButtonLink href={`/programs/${program.id}`}>View</ButtonLink>
                </div>
              </Panel>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function parseProgramFilters(searchParams: ProgramsPageProps["searchParams"]): PublishedProgramFilters {
  const domain = searchParams?.domain;

  return {
    title: nonEmpty(searchParams?.title),
    coachName: nonEmpty(searchParams?.coach),
    domain: domain && isDomain(domain) ? domain : undefined,
  };
}

function nonEmpty(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function isDomain(value: string): value is Domain {
  return Object.values(Domain).includes(value as Domain);
}
