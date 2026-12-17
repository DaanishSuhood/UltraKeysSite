// node tools/check.mjs [folder for screenshots]
// Opens the site in headless Edge with netlify.toml's security policy on, plays and pauses the demo, and fails on script
// errors, blocked files or sideways scrolling. Nothing is sent to your own keyboard or screen.
import { createServer } from "node:http";
import { readFile, mkdtemp, rm, writeFile, mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";

const root = new URL("../public/", import.meta.url), shots = process.argv[2];
const csp = /Content-Security-Policy = "(.+)"/.exec(await readFile(new URL("../netlify.toml", import.meta.url), "utf8"))[1];
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2" };
const server = createServer(async (q, r) => {
  let p = new URL(q.url, "http://x").pathname.slice(1) || "index.html", code = 200, body;
  try { body = await readFile(new URL(p, root)); } catch { code = 404; p = "404.html"; body = await readFile(new URL(p, root)); }
  r.writeHead(code, { "Content-Type": types[extname(p)] || "text/plain", "Content-Security-Policy": csp });
  r.end(body);
}).listen(0, "127.0.0.1");
await new Promise((ok) => server.on("listening", ok));
const url = "http://127.0.0.1:" + server.address().port + "/";
const profile = await mkdtemp(join(tmpdir(), "uksite-"));
const edge = spawn("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  ["--headless=new", "--remote-debugging-port=0", "--no-first-run", "--user-data-dir=" + profile, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const wsUrl = await new Promise((ok) => { let s = ""; edge.stderr.on("data", (d) => { const m = /ws:\S+/.exec(s += d); if (m) ok(m[0]); }); });
const ws = new WebSocket(wsUrl);
await new Promise((ok) => ws.addEventListener("open", ok));
let id = 0; const waiting = new Map(); let problems = [], session;
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w[1](new Error(m.error.message)) : w[0](m.result); }
  else if (m.method === "Runtime.exceptionThrown") problems.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  else if (m.method === "Log.entryAdded" && m.params.entry.level === "error") problems.push(m.params.entry.text + " " + (m.params.entry.url || ""));
});
const send = (method, params = {}, s = session) => new Promise((ok, no) => { waiting.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params, sessionId: s })); });
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const { targetId } = await send("Target.createTarget", { url: "about:blank" }, undefined);
session = (await send("Target.attachToTarget", { targetId, flatten: true }, undefined)).sessionId;
for (const d of ["Page", "Runtime", "Log"]) await send(d + ".enable");
const run = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result.value;
let failed = 0;
const check = (name, ok, more = "") => { if (!ok) failed++; console.log((ok ? "ok    " : "FAIL  ") + name + (ok ? "" : "  " + more)); };
async function open(width, height, dark, reduce, path = "") {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 700 });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }, { name: "prefers-reduced-motion", value: reduce ? "reduce" : "no-preference" }] });
  await send("Page.navigate", { url: url + path });
  await wait(1200);
}
async function shot(name, whole) {
  if (!shots) return;
  await mkdir(shots, { recursive: true });
  if (whole) { // let the lazy pictures load
    await run("document.querySelectorAll('img').forEach(i=>i.loading='eager');Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))");
  }
  const { data } = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: !!whole, ...(whole ? { clip: await run("({x:0,y:0,width:innerWidth,height:document.documentElement.scrollHeight,scale:1})") } : {}) });
  await writeFile(join(shots, name + ".png"), Buffer.from(data, "base64"));
}
await open(1536, 730, false, false);
check("the demo plays", /demo\.webp$/.test(await run("demo.querySelector('img').currentSrc")));
await run("pause.click()"); await wait(300);
check("it pauses", /demo-still\.webp$/.test(await run("demo.querySelector('img').currentSrc")) && (await run("pause.textContent")) === "Play");
await run("pause.click()"); await wait(900);
check("and plays again", /demo\.webp$/.test(await run("demo.querySelector('img').currentSrc")));
await shot("desktop");
check("download buttons point at files", await run("[...document.querySelectorAll('[data-asset]')].every(a=>/\\/releases\\/download\\/v.+\\.exe$/.test(a.href))"));
for (const [w, h, dark] of [[1536, 730, false], [1536, 730, true], [1024, 768, false], [760, 900, false], [390, 844, false], [390, 844, true], [340, 700, false]]) {
  await open(w, h, dark, true);
  const name = w + (dark ? "-dark" : "");
  const wide = await run("[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1&&!e.closest('.skip')).map(e=>e.tagName+'.'+e.className).slice(0,5).join(' ')");
  check(name + ": the page is white", (await run("getComputedStyle(document.body).backgroundColor")) === "rgb(255, 255, 255)");
  check(name + ": nothing sticks out", !wide && (await run("document.documentElement.scrollWidth<=innerWidth")), wide);
  check(name + ": reduced motion gets the right still", (await run("demo.querySelector('img').currentSrc")).endsWith(w > 640 ? "/demo-still.webp" : "/demo-narrow-still.webp"));
  await shot("page-" + name, true);
}
check("no errors or blocked files", !problems.length, problems.join("\n      "));
problems = [];
await open(1280, 720, false, true, "nothing-here");
await shot("404");
await send("Browser.close", {}, undefined).catch(() => {});
await new Promise((ok) => edge.exitCode !== null ? ok() : edge.on("exit", ok));
server.close();
await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
console.log(failed ? failed + " failed" : "all passed");
process.exit(failed ? 1 : 0);
