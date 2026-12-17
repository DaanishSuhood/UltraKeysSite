// node tools/demo/make_demo.mjs: draws scene.html state by state in headless Edge and makes public/img/demo*.webp
// (moving pictures, wide and narrow, with a still of each). Needs Python with Pillow.
import { createServer } from "node:http";
import { readFile, mkdtemp, rm, writeFile, mkdir } from "node:fs/promises";
import { spawn, spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = new URL("../../", import.meta.url), work = await mkdtemp(join(tmpdir(), "ukdemo-"));
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".webp": "image/webp", ".woff2": "font/woff2" };
const server = createServer(async (q, r) => {
  try {
    const p = new URL(q.url, "http://x").pathname.slice(1), body = await readFile(new URL(p, root));
    r.writeHead(200, { "Content-Type": types[extname(p)] || "text/plain" }).end(body);
  } catch { r.writeHead(404).end(); }
}).listen(0, "127.0.0.1");
await new Promise((ok) => server.on("listening", ok));
const edge = spawn("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  ["--headless=new", "--remote-debugging-port=0", "--no-first-run", "--user-data-dir=" + join(work, "profile"), "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const address = await new Promise((ok) => { let s = ""; edge.stderr.on("data", (d) => { const m = /ws:\S+/.exec(s += d); if (m) ok(m[0]); }); });
const ws = new WebSocket(address);
await new Promise((ok) => ws.addEventListener("open", ok));
let id = 0, session;
const waiting = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data), w = waiting.get(m.id);
  if (w) { waiting.delete(m.id); m.error ? w[1](new Error(m.error.message)) : w[0](m.result); }
});
const send = (method, params = {}) => new Promise((ok, no) => { waiting.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params, sessionId: session })); });
const { targetId } = await send("Target.createTarget", { url: "about:blank" });
session = (await send("Target.attachToTarget", { targetId, flatten: true })).sessionId;
await send("Page.enable");
const run = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};

for (const [name, width, height] of [["demo", 1120, 560], ["demo-narrow", 560, 700]]) {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1.25, mobile: false });
  await send("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/tools/demo/scene.html` });
  await new Promise((ok) => setTimeout(ok, 900));
  await run("document.fonts.ready.then(() => 1)");
  const dir = join(work, name), times = [];
  await mkdir(dir);
  const total = await run("frames.length");
  for (let i = 0; i < total; i++) {
    times.push(await run(`show(${i})`));
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    await writeFile(join(dir, String(i).padStart(4, "0") + ".png"), Buffer.from(data, "base64"));
  }
  await writeFile(join(dir, "times.json"), JSON.stringify(times));
  const out = spawnSync("python", ["-I", fileURLToPath(new URL("to_webp.py", import.meta.url)), dir, fileURLToPath(new URL("public/img/" + name, root))], { encoding: "utf8" });
  console.log(name + ":", (out.stdout + out.stderr).trim());
}
send("Browser.close").catch(() => {});
await new Promise((ok) => edge.on("exit", ok));
server.close();
await rm(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
