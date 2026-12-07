import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
const [D, OUT] = process.argv.slice(2);
const BASE = "https://127.0.0.1:19445";
const creds = JSON.parse(readFileSync(D + "/creds.json"));
const chrome = spawn(process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", "--remote-debugging-port=9333", `--user-data-dir=${D}/chrome-profile`,
  "--ignore-certificate-errors", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
  "--disable-extensions", "--window-size=1440,900", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ver;
for (let i = 0; i < 50 && !ver; i++) { await sleep(200); try { ver = await (await fetch("http://127.0.0.1:9333/json/version")).json(); } catch {} }
const ws = new WebSocket(ver.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
  const i = ++id; pending.set(i, (m) => m.error ? rej(new Error(method + ": " + m.error.message)) : res(m.result));
  ws.send(JSON.stringify({ id: i, method, params, sessionId }));
});
const { targetId } = await send("Target.createTarget", { url: "about:blank" });
const { sessionId: s } = await send("Target.attachToTarget", { targetId, flatten: true });
const S = (m, p) => send(m, p, s);
await S("Page.enable"); await S("Runtime.enable");
const size = (w, h) => S("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: false });
const theme = (t) => S("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: t }] });
const go = async (url, wait = 1800) => { await S("Page.navigate", { url }); await sleep(wait); };
const evalJS = (expression) => S("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
const shot = async (name, clip) => {
  const r = await S("Page.captureScreenshot", { format: "png", ...(clip ? { clip: { ...clip, scale: 1 } } : {}), captureBeyondViewport: !!clip });
  writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.data, "base64")); console.log("saved", name);
};
const login = async (u) => { await go(BASE + "/login", 1200);
  await evalJS(`fetch("/console/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:${JSON.stringify(u)},password:${JSON.stringify(creds.pw[u])}})}).then(r=>r.status)`); };
mkdirSync(OUT, { recursive: true });
await size(1440, 900);
const only = process.argv[4];
if (only !== "terminal") for (const t of ["light", "dark"]) {
  await theme(t);
  await go(BASE + "/login", 1500); await shot(`console-login-${t}`);
  await login("admin");
  const teams = (await evalJS(`fetch("/console/api/teams").then(r=>r.json()).then(j=>(Array.isArray(j)?j:j.teams||[]).map(x=>x.name||x))`)).result.value || [];
  const pages = [["overview", "/overview"], ["engagements", "/engagements"], ["engagement", "/engagements/acme-corp"],
      ["users", "/users"], ["teams", "/teams"], ["devices", "/devices"], ["audit", "/audit?eng=acme-corp"], ["settings", "/settings"], ["account", "/account"]];
  if (teams.length) pages.push(["team", "/teams/" + encodeURIComponent(teams[0])]);
  for (const [name, path] of pages) {
    await go(BASE + path); await shot(`console-${name}-${t}`);
  }
  await evalJS(`fetch("/console/api/logout",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"})`);
  await login("alice");
  for (const [name, path] of [["member", "/engagements"], ["member-devices", "/devices"]]) {
    await go(BASE + path); await shot(`console-${name}-${t}`);
  }
  await evalJS(`fetch("/console/api/logout",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"})`);
}
await theme("dark");
await S("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
const terms = existsSync(D + "/term") ? readdirSync(D + "/term").filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5)) : [];
if (only !== "console") for (const n of terms) {
  await size(1200, 900);
  await go("file://" + D + "/term/" + n + ".html", 500);
  const r = await evalJS(`(()=>{const b=document.getElementById("win").getBoundingClientRect();return {x:0,y:0,width:Math.ceil(b.right+24),height:Math.ceil(b.bottom+24)}})()`);
  const c = r.result.value;
  await shot(`terminal-${n}`, c);
}
chrome.kill();
process.exit(0);
