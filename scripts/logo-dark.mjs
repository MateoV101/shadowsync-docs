import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
const [D, OUT] = process.argv.slice(2);
const chrome = spawn(process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--remote-debugging-port=9334", `--user-data-dir=${D}/chrome-profile2`, "--allow-file-access-from-files", "--no-first-run", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ver; for (let i = 0; i < 50 && !ver; i++) { await sleep(200); try { ver = await (await fetch("http://127.0.0.1:9334/json/version")).json(); } catch {} }
const ws = new WebSocket(ver.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const p = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { p.get(m.id)(m); p.delete(m.id); } });
const send = (method, params = {}, sessionId) => new Promise((res) => { const i = ++id; p.set(i, (m) => res(m.result)); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
const { targetId } = await send("Target.createTarget", { url: "about:blank" });
const { sessionId: s } = await send("Target.attachToTarget", { targetId, flatten: true });
await send("Emulation.setDeviceMetricsOverride", { width: 256, height: 256, deviceScaleFactor: 1, mobile: false }, s);
await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } }, s);
await send("Page.navigate", { url: "file://" + D + "/logo.html" }, s); await sleep(800);
const r = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: 256, height: 256, scale: 1 } }, s);
writeFileSync(OUT, Buffer.from(r.data, "base64")); chrome.kill(); process.exit(0);
