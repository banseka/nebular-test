const baseUrl = "http://localhost:3001";
const email = process.argv[2];
const password = "NebulaDev123!";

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
    message.error ? reject(new Error(JSON.stringify(message.error))) : resolve(message.result);
  }
});
function send(method, params = {}) {
  const callId = ++id;
  ws.send(JSON.stringify({ id: callId, method, params }));
  return new Promise((resolve, reject) => pending.set(callId, { resolve, reject }));
}
async function evalJs(expression) {
  const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  return result.result.value;
}
await send("Page.enable");
await send("Runtime.enable");
await send("Network.enable");
await send("Network.clearBrowserCookies");
await send("Page.navigate", { url: `${baseUrl}/auth/signup` });
for (let i = 0; i < 40; i++) {
  if (await evalJs("document.readyState === 'complete'")) break;
  await new Promise((resolve) => setTimeout(resolve, 250));
}
await evalJs(`(() => {
  const fields = { "#name": "QA Duplicate", "#email": ${JSON.stringify(email)}, "#password": ${JSON.stringify(password)} };
  for (const [selector, value] of Object.entries(fields)) {
    const input = document.querySelector(selector);
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }
  document.querySelector('button[type="submit"]').click();
})()`);
for (let i = 0; i < 40; i++) {
  const text = await evalJs("document.body.innerText");
  if (/Email already registered|String must contain|automatic sign in failed/i.test(text)) break;
  await new Promise((resolve) => setTimeout(resolve, 250));
}
console.log(JSON.stringify(await evalJs("({href: location.href, text: document.body.innerText})"), null, 2));
ws.close();
