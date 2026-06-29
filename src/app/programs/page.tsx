import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { redirect } from "next/navigation";
import { Domain } from "@prisma/client";
import { getPublishedPrograms, type PublishedProgramFilters } from "@/lib/domain/programs";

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
    <main className="mx-auto max-w-5xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-slate-950">Programs</h1>
        <p className="mt-2 text-slate-700">
          Welcome, {session.user.name}. Browse published job immersion programs.
        </p>
      </div>

      <form className="mb-8 grid gap-4 rounded border border-slate-200 p-4 md:grid-cols-4">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Title</span>
          <input
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            name="title"
            defaultValue={searchParams?.title ?? ""}
            placeholder="Search title"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Domain</span>
          <select
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            name="domain"
            defaultValue={filters.domain ?? ""}
          >
            <option value="">All domains</option>
            {Object.values(Domain).map((domain) => (
              <option key={domain} value={domain}>
                {formatEnum(domain)}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Coach</span>
          <input
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            name="coach"
            defaultValue={searchParams?.coach ?? ""}
            placeholder="Search coach"
          />
        </label>

        <div className="flex items-end gap-2">
          <button className="rounded bg-slate-950 px-4 py-2 font-medium text-white" type="submit">
            Apply
          </button>
          <a className="rounded border border-slate-300 px-4 py-2 font-medium text-slate-700" href="/programs">
            Reset
          </a>
        </div>
      </form>

      {programs.length === 0 ? (
        <p className="rounded border border-slate-200 p-4 text-slate-700">
          No published programs match those filters.
        </p>
      ) : (
        <ul className="grid gap-4">
          {programs.map((program) => (
            <li key={program.id} className="rounded border border-slate-200 p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-950">
                    <a href={`/programs/${program.id}`}>{program.title}</a>
                  </h2>
                  <p className="mt-2 text-slate-700">{program.description}</p>
                  <p className="mt-3 text-sm text-slate-600">
                    {formatEnum(program.domain)} · {formatEnum(program.difficulty)} · Coach {program.coach.name}
                  </p>
                </div>
                <a className="rounded bg-slate-950 px-4 py-2 text-center font-medium text-white" href={`/programs/${program.id}`}>
                  View
                </a>
              </div>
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

function formatEnum(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
