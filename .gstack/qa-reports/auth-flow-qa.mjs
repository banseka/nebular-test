import { PrismaClient } from "@prisma/client";

const baseUrl = "http://localhost:3001";
const password = "NebulaDev123!";
const stamp = Date.now();
const studentEmail = `qa.student.${stamp}@nebula.dev`;
const coachEmail = `qa.coach.${stamp}@nebula.dev`;
const tamperEmail = `qa.tamper.${stamp}@nebula.dev`;
const shortEmail = `qa.short.${stamp}@nebula.dev`;

function loadEnv() {
  process.env.DATABASE_URL ??= "postgresql://postgres:postgres@localhost:5432/nebula_dev?schema=public";
}

function addCookies(jar, headers) {
  const setCookies = typeof headers.getSetCookie === "function"
    ? headers.getSetCookie()
    : (headers.get("set-cookie") ? [headers.get("set-cookie")] : []);
  for (const raw of setCookies) {
    for (const part of raw.split(/,(?=[^;,]+=)/)) {
      const pair = part.split(";")[0];
      const idx = pair.indexOf("=");
      if (idx > 0) jar.set(pair.slice(0, idx), pair.slice(idx + 1));
    }
  }
}

function cookieHeader(jar) {
  return [...jar.entries()].map(([key, value]) => `${key}=${value}`).join("; ");
}

function decodeEntities(value) {
  return value
    .replaceAll("&quot;", "\"")
    .replaceAll("&#x27;", "'")
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function hiddenFields(html) {
  const fields = [];
  const inputRegex = /<input\b[^>]*type="hidden"[^>]*>/g;
  const attrRegex = /(\S+)="([^"]*)"/g;
  for (const [input] of html.matchAll(inputRegex)) {
    const attrs = {};
    for (const [, key, value] of input.matchAll(attrRegex)) attrs[key] = decodeEntities(value);
    if (attrs.name) fields.push([attrs.name, attrs.value ?? ""]);
  }
  return fields;
}

async function getForm(path, jar = new Map()) {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: jar.size ? { cookie: cookieHeader(jar) } : {},
    redirect: "manual",
  });
  addCookies(jar, res.headers);
  return { status: res.status, location: res.headers.get("location"), html: await res.text(), jar };
}

async function postServerAction(path, fields, jar = new Map()) {
  const formPage = await getForm(path, jar);
  const form = new FormData();
  for (const [name, value] of hiddenFields(formPage.html)) form.append(name, value);
  for (const [name, value] of Object.entries(fields)) form.append(name, value);
  const res = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    body: form,
    headers: jar.size ? { cookie: cookieHeader(jar) } : {},
    redirect: "manual",
  });
  addCookies(jar, res.headers);
  return {
    formStatus: formPage.status,
    status: res.status,
    location: res.headers.get("location"),
    text: await res.text(),
    jar,
  };
}

async function signIn(email, pass) {
  const jar = new Map();
  const csrfRes = await fetch(`${baseUrl}/api/auth/csrf`, { redirect: "manual" });
  addCookies(jar, csrfRes.headers);
  const { csrfToken } = await csrfRes.json();
  const body = new URLSearchParams({
    csrfToken,
    email,
    password: pass,
    json: "true",
    redirect: "false",
  });
  const res = await fetch(`${baseUrl}/api/auth/callback/credentials`, {
    method: "POST",
    body,
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      cookie: cookieHeader(jar),
    },
    redirect: "manual",
  });
  addCookies(jar, res.headers);
  let payload = "";
  try {
    payload = await res.text();
  } catch {}
  const sessionRes = await fetch(`${baseUrl}/api/auth/session`, {
    headers: { cookie: cookieHeader(jar) },
    redirect: "manual",
  });
  const session = await sessionRes.json();
  return { status: res.status, location: res.headers.get("location"), payload, session, jar };
}

async function route(path, jar = new Map()) {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: jar.size ? { cookie: cookieHeader(jar) } : {},
    redirect: "manual",
  });
  return { status: res.status, location: res.headers.get("location"), text: await res.text() };
}

loadEnv();
const prisma = new PrismaClient();

try {
  const roleCountsBefore = await prisma.user.groupBy({ by: ["role"], _count: { role: true } });

  const studentBefore = await prisma.user.count({ where: { email: studentEmail } });
  const signup = await postServerAction("/auth/signup", {
    name: "QA Student",
    email: studentEmail,
    password,
  });
  const student = await prisma.user.findUnique({ where: { email: studentEmail } });
  const studentAfter = await prisma.user.count({ where: { email: studentEmail } });
  const studentSignin = await signIn(studentEmail, password);
  const studentPrograms = await route("/programs", studentSignin.jar);

  const duplicate = await postServerAction("/auth/signup", {
    name: "QA Student Duplicate",
    email: studentEmail,
    password,
  });
  const duplicateCount = await prisma.user.count({ where: { email: studentEmail } });

  const short = await postServerAction("/auth/signup", {
    name: "QA Short",
    email: shortEmail,
    password: "123",
  });
  const shortCount = await prisma.user.count({ where: { email: shortEmail } });

  const tamper = await postServerAction("/auth/signup", {
    name: "QA Tamper",
    email: tamperEmail,
    password,
    role: "ADMIN",
  });
  const tamperUser = await prisma.user.findUnique({ where: { email: tamperEmail } });

  const adminSignin = await signIn("admin@nebula.dev", password);
  const adminRoute = await route("/admin", adminSignin.jar);

  const createCoach = await postServerAction("/admin/coaches/new", {
    name: "QA Coach",
    email: coachEmail,
    password,
  }, adminSignin.jar);
  const coach = await prisma.user.findUnique({ where: { email: coachEmail } });
  const coachSignin = await signIn(coachEmail, password);
  const coachPrograms = await route("/coach/programs", coachSignin.jar);

  const studentAdmin = await route("/admin", studentSignin.jar);
  const studentCoach = await route("/coach/programs", studentSignin.jar);
  const loggedOutCreateCoach = await route("/admin/coaches/new");

  const wrongPassword = await signIn("admin@nebula.dev", "WrongPassword123!");

  const roleCountsAfter = await prisma.user.groupBy({ by: ["role"], _count: { role: true } });

  console.log(JSON.stringify({
    baseUrl,
    roleCountsBefore,
    roleCountsAfter,
    emails: { studentEmail, coachEmail, tamperEmail, shortEmail },
    checks: {
      signup: {
        studentBefore,
        formStatus: signup.formStatus,
        postStatus: signup.status,
        postLocation: signup.location,
        created: !!student,
        role: student?.role,
        studentAfter,
        signinRole: studentSignin.session?.user?.role,
        programsStatus: studentPrograms.status,
        programsContains: studentPrograms.text.includes("Programs"),
      },
      duplicate: {
        status: duplicate.status,
        textIncludesAlready: /already|registered|use/i.test(duplicate.text),
        textSample: duplicate.text.slice(0, 500),
        duplicateCount,
      },
      shortPassword: {
        status: short.status,
        textIncludesValidation: /String must contain at least 8 character|password/i.test(short.text),
        textSample: short.text.slice(0, 500),
        shortCount,
      },
      tamper: {
        status: tamper.status,
        created: !!tamperUser,
        role: tamperUser?.role,
      },
      adminSignin: {
        status: adminSignin.status,
        role: adminSignin.session?.user?.role,
        adminStatus: adminRoute.status,
        adminLocation: adminRoute.location,
        adminContains: adminRoute.text.includes("Admin"),
      },
      createCoach: {
        formStatus: createCoach.formStatus,
        status: createCoach.status,
        location: createCoach.location,
        created: !!coach,
        role: coach?.role,
        coachSigninRole: coachSignin.session?.user?.role,
        coachProgramsStatus: coachPrograms.status,
        coachProgramsContains: coachPrograms.text.includes("Coach Dashboard"),
      },
      studentBlocked: {
        adminStatus: studentAdmin.status,
        adminLocation: studentAdmin.location,
        coachStatus: studentCoach.status,
        coachLocation: studentCoach.location,
      },
      loggedOutBlocked: {
        status: loggedOutCreateCoach.status,
        location: loggedOutCreateCoach.location,
      },
      wrongPassword: {
        status: wrongPassword.status,
        location: wrongPassword.location,
        payload: wrongPassword.payload,
        session: wrongPassword.session,
      },
    },
  }, null, 2));
} finally {
  await prisma.$disconnect();
}
