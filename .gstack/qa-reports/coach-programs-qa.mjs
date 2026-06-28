import { PrismaClient } from "@prisma/client";
import { updateProgram, getPublishedPrograms } from "../../src/lib/domain/programs.ts";

const baseUrl = "http://localhost:3000";
const cdpUrl = "http://127.0.0.1:9224";
const password = "NebulaDev123!";
const stamp = Date.now();
const newProgramTitle = `QA Draft Program ${stamp}`;

process.env.DATABASE_URL ??= "postgresql://postgres:postgres@localhost:5432/nebula_dev?schema=public";

const prisma = new PrismaClient();

async function newPage() {
  const target = await (await fetch(`${cdpUrl}/json/new`, { method: "PUT" })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  ws.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      message.error ? reject(new Error(JSON.stringify(message.error))) : resolve(message.result);
    }
  });
  function send(method, params = {}) {
    const callId = ++id;
    ws.send(JSON.stringify({ id: callId, method, params }));
    return new Promise((resolve, reject) => pending.set(callId, { resolve, reject }));
  }
  async function evaluate(expression) {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    return result.result.value;
  }
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  return { ws, send, evaluate };
}

async function waitFor(page, predicate, timeoutMs = 12000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await page.evaluate(`Boolean(${predicate})`)) return true;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return false;
}

async function goto(page, path) {
  await page.send("Page.navigate", { url: `${baseUrl}${path}` });
  await waitFor(page, "document.readyState === 'complete'");
}

async function state(page) {
  return page.evaluate(`({
    href: location.href,
    path: location.pathname,
    text: document.body.innerText,
    validation: document.querySelector(':invalid')?.validationMessage || ''
  })`);
}

async function clearCookies(page) {
  await page.send("Network.clearBrowserCookies");
}

async function signIn(page, email) {
  await clearCookies(page);
  await goto(page, "/auth/signin");
  await page.evaluate(`(() => {
    const fields = { "#email": ${JSON.stringify(email)}, "#password": ${JSON.stringify(password)} };
    for (const [selector, value] of Object.entries(fields)) {
      const input = document.querySelector(selector);
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    document.querySelector('button[type="submit"]').click();
  })()`);
  await waitFor(page, "location.pathname !== '/auth/signin'", 15000);
  return state(page);
}

async function fillProgramForm(page, values) {
  await page.evaluate(`(() => {
    const values = ${JSON.stringify(values)};
    for (const [selector, value] of Object.entries(values)) {
      const el = document.querySelector(selector);
      if (!el) continue;
      const proto = el instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : el instanceof HTMLSelectElement
          ? HTMLSelectElement.prototype
          : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
  })()`);
}

async function fillOutcome(page, value) {
  await page.evaluate(`(() => {
    const input = document.querySelector('fieldset input');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, ${JSON.stringify(value)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
}

async function createProgramThroughUi(page, { title, outcome }) {
  await goto(page, "/coach/programs/new");
  await fillProgramForm(page, {
    "#title": title,
    "#description": "QA description for coach program workflow.",
    "#domain": "PRODUCT",
    "#targetAudience": "QA learners",
    "#difficulty": "BEGINNER",
    "#sessionsCount": "2",
    "#recommendedCohortSize": "3",
    "#maxCohortSize": "6",
  });
  await fillOutcome(page, outcome);
  await new Promise((resolve) => setTimeout(resolve, 500));
  await page.evaluate("document.querySelector('button[type=\"submit\"]').click()");
}

try {
  const seedCounts = await prisma.user.groupBy({ by: ["role"], _count: { role: true } });
  const seededPrograms = await prisma.program.findMany({
    select: { id: true, title: true, status: true, coachId: true, coach: { select: { email: true } } },
    orderBy: { id: "asc" },
  });
  const coachA = await prisma.user.findUniqueOrThrow({ where: { email: "coach.product@nebula.dev" } });
  const coachB = await prisma.user.findUniqueOrThrow({ where: { email: "coach.data@nebula.dev" } });

  const page = await newPage();
  const results = {
    baseUrl,
    seedCounts,
    seededPrograms,
    coachA: { id: coachA.id, email: coachA.email },
    coachB: { id: coachB.id, email: coachB.email },
    generated: { newProgramTitle },
    checks: {},
  };

  await signIn(page, coachA.email);
  await goto(page, "/coach/programs");
  results.checks.coachAListInitial = {
    page: await state(page),
    dbPrograms: await prisma.program.findMany({
      where: { coachId: coachA.id },
      select: { id: true, title: true, status: true },
      orderBy: { id: "asc" },
    }),
  };

  const missingTitle = `QA Missing Outcome ${stamp}`;
  const beforeMissingCount = await prisma.program.count({ where: { title: missingTitle, coachId: coachA.id } });
  await createProgramThroughUi(page, { title: missingTitle, outcome: "" });
  await waitFor(page, "document.body.innerText.includes('String must contain at least 1 character')", 10000);
  results.checks.missingOutcome = {
    page: await state(page),
    beforeCount: beforeMissingCount,
    afterCount: await prisma.program.count({ where: { title: missingTitle, coachId: coachA.id } }),
  };

  await createProgramThroughUi(page, { title: newProgramTitle, outcome: "Build a QA-ready program plan" });
  await waitFor(page, "location.pathname === '/coach/programs' && document.body.innerText.includes('QA Draft Program')", 15000);
  const createdProgram = await prisma.program.findUnique({
    where: { coachId_title: { coachId: coachA.id, title: newProgramTitle } },
  });
  if (!createdProgram) {
    results.checks.createDraft = {
      page: await state(page),
      dbProgram: null,
    };
    page.ws.close();
    console.log(JSON.stringify(results, null, 2));
    process.exit(2);
  }
  results.generated.programId = createdProgram.id;
  results.checks.createDraft = {
    page: await state(page),
    dbProgram: {
      id: createdProgram.id,
      title: createdProgram.title,
      status: createdProgram.status,
      coachId: createdProgram.coachId,
    },
  };

  await goto(page, `/coach/programs/${createdProgram.id}`);
  await fillProgramForm(page, { "#targetAudience": "" });
  await page.evaluate(`(() => {
    const buttons = [...document.querySelectorAll('button')];
    buttons.find((button) => button.innerText.includes('Publish Program')).click();
  })()`);
  await waitFor(page, "document.body.innerText.includes('String must contain at least 1 character')", 10000);
  const afterBlockedPublish = await prisma.program.findUniqueOrThrow({ where: { id: createdProgram.id } });
  results.checks.blockPublishIncomplete = {
    page: await state(page),
    dbStatus: afterBlockedPublish.status,
    dbTargetAudience: afterBlockedPublish.targetAudience,
  };

  await fillProgramForm(page, { "#targetAudience": "Published QA learners" });
  await page.evaluate(`(() => {
    const buttons = [...document.querySelectorAll('button')];
    buttons.find((button) => button.innerText.includes('Publish Program')).click();
  })()`);
  await waitFor(page, "document.body.innerText.includes('Status: PUBLISHED') || !document.body.innerText.includes('Publish Program')", 15000);
  const afterPublish = await prisma.program.findUniqueOrThrow({ where: { id: createdProgram.id } });
  results.checks.publishComplete = {
    page: await state(page),
    dbStatus: afterPublish.status,
    dbTargetAudience: afterPublish.targetAudience,
  };

  await signIn(page, coachB.email);
  await goto(page, `/coach/programs/${createdProgram.id}`);
  await waitFor(page, "location.pathname === '/coach/programs'", 10000);
  const directTamperInput = {
    title: `${newProgramTitle} tampered`,
    description: createdProgram.description,
    domain: createdProgram.domain,
    targetAudience: createdProgram.targetAudience,
    difficulty: createdProgram.difficulty,
    sessionsCount: createdProgram.sessionsCount,
    recommendedCohortSize: createdProgram.recommendedCohortSize,
    maxCohortSize: createdProgram.maxCohortSize,
    learningOutcomes: createdProgram.learningOutcomes,
    status: createdProgram.status,
  };
  let directTamper;
  try {
    await updateProgram({ id: coachB.id, role: coachB.role }, createdProgram.id, directTamperInput);
    directTamper = { ok: true };
  } catch (error) {
    directTamper = { ok: false, name: error?.constructor?.name, message: error?.message };
  }
  const afterTamper = await prisma.program.findUniqueOrThrow({ where: { id: createdProgram.id } });
  results.checks.coachBOwnershipBlock = {
    directUrlPage: await state(page),
    directTamper,
    titleAfterTamper: afterTamper.title,
  };

  await goto(page, "/coach/programs");
  results.checks.coachBList = {
    page: await state(page),
    dbPrograms: await prisma.program.findMany({
      where: { coachId: coachB.id },
      select: { id: true, title: true, status: true },
      orderBy: { id: "asc" },
    }),
    coachAProgramVisibleInText: (await state(page)).text.includes(newProgramTitle),
  };

  const draftOrArchived = await prisma.program.findFirst({
    where: { status: { in: ["DRAFT", "ARCHIVED"] } },
    select: { id: true, title: true, status: true },
  });
  const publishedPrograms = await getPublishedPrograms();
  results.checks.publishedFilter = {
    draftOrArchived,
    publishedCount: publishedPrograms.length,
    publishedStatuses: publishedPrograms.map((program) => ({ id: program.id, title: program.title, status: "PUBLISHED" })),
    excludesDraftOrArchived: draftOrArchived ? !publishedPrograms.some((program) => program.id === draftOrArchived.id) : null,
  };

  page.ws.close();
  console.log(JSON.stringify(results, null, 2));
} finally {
  await prisma.$disconnect();
}
