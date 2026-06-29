import { prisma } from "../../src/lib/db/prisma";

const baseUrl = "http://localhost:3000";

async function main() {
  const latestCohort = await prisma.cohort.findFirstOrThrow({
    where: { program: { coach: { email: "coach.product@nebula.dev" } } },
    orderBy: { createdAt: "desc" },
  });

  const coachA = await login("coach.product@nebula.dev", "NebulaDev123!");
  const coachB = await login("coach.data@nebula.dev", "NebulaDev123!");

  const programs = await get("/coach/programs", coachA);
  assert(programs.status === 200 && programs.text.includes("My Programs"), "Coach A can load /coach/programs");

  const programDetail = await get("/coach/programs/dev-program-product", coachA);
  assert(
    programDetail.status === 200 &&
      programDetail.text.includes("Create Cohort") &&
      programDetail.text.includes("Cohorts"),
    "Coach A can load program detail with cohort UI",
  );

  const edit = await get(`/coach/cohorts/${latestCohort.id}/edit`, coachA);
  assert(edit.status === 200 && edit.text.includes("Edit Cohort"), "Coach A can load own cohort edit page");

  const crossCoach = await get(`/coach/cohorts/${latestCohort.id}/edit`, coachB, "manual");
  assert(
    crossCoach.status >= 300 && crossCoach.status < 400 && (crossCoach.location ?? "").includes("/coach/programs"),
    "Coach B is redirected away from Coach A cohort edit page",
  );
}

async function login(email: string, password: string) {
  const csrf = await fetch(`${baseUrl}/api/auth/csrf`);
  const cookie = mergeCookies("", csrf.headers);
  const { csrfToken } = await csrf.json() as { csrfToken: string };
  const body = new URLSearchParams({
    csrfToken,
    email,
    password,
    callbackUrl: `${baseUrl}/coach/programs`,
    redirect: "false",
  });

  const response = await fetch(`${baseUrl}/api/auth/callback/credentials`, {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      cookie,
    },
    body,
    redirect: "manual",
  });

  const nextCookie = mergeCookies(cookie, response.headers);
  if (!nextCookie.includes("next-auth.session-token")) {
    throw new Error(`FAIL: login did not create a session for ${email}`);
  }
  console.log(`PASS: signed in as ${email}`);
  return nextCookie;
}

async function get(path: string, cookie: string, redirect: RequestRedirect = "follow") {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { cookie },
    redirect,
  });
  return {
    status: response.status,
    location: response.headers.get("location"),
    text: await response.text(),
  };
}

function mergeCookies(existing: string, headers: Headers) {
  const cookieMap = new Map<string, string>();
  for (const part of existing.split(";")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [name] = trimmed.split("=");
    cookieMap.set(name, trimmed);
  }

  const setCookie = headers.getSetCookie?.() ?? [];
  for (const cookie of setCookie) {
    const [pair] = cookie.split(";");
    const [name] = pair.split("=");
    cookieMap.set(name, pair);
  }

  return Array.from(cookieMap.values()).join("; ");
}

function assert(condition: boolean, label: string) {
  if (!condition) {
    throw new Error(`FAIL: ${label}`);
  }
  console.log(`PASS: ${label}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
