const baseUrl = "http://localhost:3001";
const stamp = Date.now();
const studentEmail = `qa.browser.student.${stamp}@nebula.dev`;
const coachEmail = `qa.browser.coach.${stamp}@nebula.dev`;
const password = "NebulaDev123!";

const version = await (await fetch("http://127.0.0.1:9223/json/version")).json();
const browserWsUrl = version.webSocketDebuggerUrl;

async function newPage() {
  const target = await (await fetch("http://127.0.0.1:9223/json/new", { method: "PUT" })).json();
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
      if (message.error) reject(new Error(JSON.stringify(message.error)));
      else resolve(message.result);
    }
  });
  function send(method, params = {}) {
    const callId = ++id;
    ws.send(JSON.stringify({ id: callId, method, params }));
    return new Promise((resolve, reject) => pending.set(callId, { resolve, reject }));
  }
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  return { ws, send };
}

async function evalJs(page, expression) {
  const result = await page.send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  return result.result.value;
}

async function goto(page, path) {
  await page.send("Page.navigate", { url: `${baseUrl}${path}` });
  await waitFor(page, "document.readyState === 'complete'");
}

async function waitFor(page, predicate, timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const ok = await evalJs(page, `Boolean(${predicate})`);
    if (ok) return true;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return false;
}

async function typeAndSubmit(page, fields) {
  const script = `
    (() => {
      const fields = ${JSON.stringify(fields)};
      for (const [selector, value] of Object.entries(fields)) {
        const input = document.querySelector(selector);
        input.value = value;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
      document.querySelector('button[type="submit"]').click();
      return true;
    })()
  `;
  return evalJs(page, script);
}

async function pageState(page) {
  return evalJs(page, `({
    href: location.href,
    path: location.pathname,
    text: document.body.innerText,
    validation: document.querySelector('#password')?.validationMessage || ''
  })`);
}

const page = await newPage();

const results = { emails: { studentEmail, coachEmail }, checks: {} };

await goto(page, "/signup");
results.checks.signupAliasPath = (await pageState(page)).path;
await typeAndSubmit(page, {
  "#name": "QA Browser Student",
  "#email": studentEmail,
  "#password": password,
});
await waitFor(page, "location.pathname === '/programs'", 15000);
results.checks.signupAuto = await pageState(page);

await goto(page, "/auth/signup");
await typeAndSubmit(page, {
  "#name": "QA Browser Duplicate",
  "#email": studentEmail,
  "#password": password,
});
await waitFor(page, "document.body.innerText.includes('Email already registered')", 10000);
results.checks.duplicate = await pageState(page);

await goto(page, "/auth/signup");
await typeAndSubmit(page, {
  "#name": "QA Browser Short",
  "#email": `qa.browser.short.${stamp}@nebula.dev`,
  "#password": "123",
});
await new Promise((resolve) => setTimeout(resolve, 1000));
results.checks.shortPassword = await pageState(page);

await page.send("Network.clearBrowserCookies");
await goto(page, "/auth/signin");
await typeAndSubmit(page, {
  "#email": "admin@nebula.dev",
  "#password": password,
});
await waitFor(page, "location.pathname === '/admin'", 15000);
results.checks.adminSignin = await pageState(page);

await goto(page, "/admin/coaches/new");
await typeAndSubmit(page, {
  "#name": "QA Browser Coach",
  "#email": coachEmail,
  "#password": password,
});
await waitFor(page, "document.body.innerText.includes('Account Created')", 10000);
results.checks.adminCreateCoach = await pageState(page);

await page.send("Network.clearBrowserCookies");
await goto(page, "/auth/signin");
await typeAndSubmit(page, {
  "#email": coachEmail,
  "#password": password,
});
await waitFor(page, "location.pathname === '/coach/programs'", 15000);
results.checks.coachSignin = await pageState(page);

await page.send("Network.clearBrowserCookies");
await goto(page, "/auth/signin");
await typeAndSubmit(page, {
  "#email": studentEmail,
  "#password": password,
});
await waitFor(page, "location.pathname === '/programs'", 15000);
await goto(page, "/admin");
await waitFor(page, "location.pathname !== '/admin'", 10000);
results.checks.studentAdminBlocked = await pageState(page);
await goto(page, "/coach/programs");
await waitFor(page, "location.pathname !== '/coach/programs'", 10000);
results.checks.studentCoachBlocked = await pageState(page);

await page.send("Network.clearBrowserCookies");
await goto(page, "/admin/coaches/new");
await waitFor(page, "location.pathname.includes('/auth/signin')", 10000);
results.checks.loggedOutBlocked = await pageState(page);

await page.send("Network.clearBrowserCookies");
await goto(page, "/auth/signin");
await typeAndSubmit(page, {
  "#email": "admin@nebula.dev",
  "#password": "WrongPassword123!",
});
await waitFor(page, "document.body.innerText.includes('Invalid email or password')", 10000);
results.checks.wrongPassword = await pageState(page);

page.ws.close();

console.log(JSON.stringify(results, null, 2));
