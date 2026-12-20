// End-to-end test of the Counter Studio page in a real headless browser (Edge or Chrome) via the
// Chrome DevTools Protocol. Uses real mouse / touch / keyboard input events.
//
// Run:   node tests/e2e/counter-studio.e2e.mjs
// Env:   BROWSER=<path to msedge/chrome>   (auto-detected on Windows / macOS / Linux otherwise)
//        HEADFUL=1                          (show the browser window)
// No npm dependencies (Node 22+: global fetch + WebSocket).
import { spawn, execSync } from "node:child_process";
import { createServer } from "node:http";
import { readFile, writeFile, mkdtemp, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, extname, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- static server ------------------------------------------------------------------
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json" };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = join(ROOT, path === "/" ? "index.html" : path);
  if (!file.startsWith(ROOT)) return res.writeHead(403).end();
  try {
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": (MIME[extname(file)] || "application/octet-stream") + "; charset=utf-8", "Cache-Control": "no-store" });
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;

// ---- browser ------------------------------------------------------------------------
function findBrowser() {
  if (process.env.BROWSER) return process.env.BROWSER;
  const c = [
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/microsoft-edge",
  ];
  const f = c.find((p) => existsSync(p));
  if (!f) throw new Error("No Chromium-based browser found. Set BROWSER=<path>.");
  return f;
}
const profile = await mkdtemp(join(tmpdir(), "studio-e2e-"));
const port = 9400 + Math.floor(Math.random() * 400);
const browser = spawn(
  findBrowser(),
  [...(process.env.HEADFUL ? [] : ["--headless=new"]), `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "--window-size=1400,1000", "about:blank"],
  { stdio: "ignore" },
);

let ws;
let msgId = 0;
const pending = new Map();
const pageErrors = [];
async function connect() {
  let page;
  for (let i = 0; i < 60 && !page; i++) {
    try {
      page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
    } catch {
      /* not up yet */
    }
    if (!page) await sleep(250);
  }
  if (!page) throw new Error("Browser did not start");
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
    if (msg.method === "Runtime.exceptionThrown") pageErrors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
    if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") pageErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(" "));
    // Auto-accept confirm() dialogs (loading a challenge / opening a design ask for confirmation).
    if (msg.method === "Page.javascriptDialogOpening") send("Page.handleJavaScriptDialog", { accept: true });
  };
}
const send = (method, params = {}) =>
  new Promise((r, j) => {
    const i = ++msgId;
    pending.set(i, (m) => (m.error ? j(new Error(`${method}: ${m.error.message}`)) : r(m.result)));
    ws.send(JSON.stringify({ id: i, method, params }));
  });
async function js(expr) {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(`Page eval failed: ${expr}\n${r.exceptionDetails.exception?.description}`);
  return r.result.value;
}
// Poll until a selector exists (the app loads ~100 lesson modules, so first render can be slow).
async function waitFor(sel, timeout = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    if (await js(`!!document.querySelector(${JSON.stringify(sel)})`)) return;
    await sleep(100);
  }
  const where = await js(`location.href + ' | ' + document.title + ' | ' + (document.querySelector('#content')||document.body).innerText.slice(0, 200)`).catch((e) => e.message);
  throw new Error(`Timed out waiting for ${sel}\n  page: ${where}\n  page errors: ${pageErrors.join(" | ") || "none"}`);
}
const store = () => js(`JSON.parse(localStorage.getItem('ds-counter-studio-v2'))`);
const text = (sel) => js(`(document.querySelector(${JSON.stringify(sel)})||{}).innerText||''`);
async function center(sel) {
  const c = await js(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; e.scrollIntoView({block:'center',inline:'center'}); return 1;})()`);
  if (!c) throw new Error(`Element not found: ${sel}`);
  await sleep(60);
  return js(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2];})()`);
}
const mouse = (type, x, y, buttons) => send("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons, clickCount: 1 });
async function click(sel) {
  const [x, y] = await center(sel);
  await mouse("mousePressed", x, y, 1);
  await mouse("mouseReleased", x, y, 0);
  await sleep(120);
}
async function dragXY(a, b) {
  await mouse("mouseMoved", a[0], a[1], 0);
  await mouse("mousePressed", a[0], a[1], 1);
  for (let k = 1; k <= 10; k++) await mouse("mouseMoved", a[0] + ((b[0] - a[0]) * k) / 10, a[1] + ((b[1] - a[1]) * k) / 10, 1);
  await mouse("mouseReleased", b[0], b[1], 0);
  await sleep(150);
}
async function drag(fromSel, to) {
  const a = to === BOARD_DROP ? await revealBoard(fromSel) : await center(fromSel);
  const b = to === BOARD_DROP ? await boardPoint() : typeof to === "string" ? await js(`(()=>{const r=document.querySelector(${JSON.stringify(to)}).getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2];})()`) : [a[0] + to.dx, a[1] + to.dy];
  await dragXY(a, b);
}
// A visible point inside the board (the board's center can be below the fold).
const BOARD_DROP = "__board__";
// Scroll so the palette sits near the top of the viewport: palette and board top are then both visible.
// Returns the center of the (palette) source element without scrolling it again.
async function revealBoard(fromSel) {
  // scrollBy(-100): keep the palette clear of the sticky top bar. Re-check after a pause:
  // right after navigation the router's scrollTo(0,0) can land late and undo the scroll.
  for (let k = 0; ; k++) {
    await js(`(document.querySelector('.studio-palette').scrollIntoView({block:'start'}), scrollBy(0, -100), true)`);
    await sleep(200);
    const top = await js(`document.querySelector('.studio-palette').getBoundingClientRect().top`);
    if (top > 60 && top < 200) break;
    if (k >= 5) throw new Error(`Could not scroll the palette into view (top=${top})`);
  }
  const a = await js(`(()=>{const e=document.querySelector(${JSON.stringify(fromSel)}); if(!e) return null; const r=e.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2];})()`);
  if (!a) throw new Error(`Element not found: ${fromSel}`);
  return a;
}
async function boardPoint() {
  return js(`(()=>{const r=document.querySelector('.studio-canvas-wrap').getBoundingClientRect(); return [Math.min(r.left+260, r.right-40), Math.max(r.top+20, Math.min(r.top+150, innerHeight-40))];})()`);
}
async function touchDrag(fromSel, toSel) {
  const a = toSel === BOARD_DROP ? await revealBoard(fromSel) : await center(fromSel);
  const b = toSel === BOARD_DROP ? await boardPoint() : await js(`(()=>{const r=document.querySelector(${JSON.stringify(toSel)}).getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2];})()`);
  await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: a[0], y: a[1] }] });
  for (let k = 1; k <= 10; k++) await send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: a[0] + ((b[0] - a[0]) * k) / 10, y: a[1] + ((b[1] - a[1]) * k) / 10 }] });
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await sleep(200);
}
async function key(k, vk) {
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: k, code: k, windowsVirtualKeyCode: vk });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: k, code: k, windowsVirtualKeyCode: vk });
  await sleep(150);
}
async function clickWire(pin) {
  const c = await js(`(()=>{const e=document.querySelector('[data-wire="${pin}"]'); e.scrollIntoView({block:'center',inline:'center'}); const p=e.getPointAtLength(e.getTotalLength()/2); const m=e.getScreenCTM(); return [p.x*m.a+m.e, p.y*m.d+m.f];})()`);
  await mouse("mousePressed", c[0], c[1], 1);
  await mouse("mouseReleased", c[0], c[1], 0);
  await sleep(120);
}
async function selectValue(sel, value) {
  await js(`(()=>{const s=document.querySelector(${JSON.stringify(sel)}); s.value=${JSON.stringify(String(value))}; s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  await sleep(120);
}
const buttonByText = (t, scope = "") => `[data-e2e-btn="${t}"]`;
async function clickButton(textPart, scope = "#content") {
  const ok = await js(`(()=>{const b=[...document.querySelectorAll('${scope} button')].find(x=>x.textContent.includes(${JSON.stringify(textPart)}) && !x.disabled); if(!b) return false; b.setAttribute('data-e2e-btn', ${JSON.stringify(textPart)}); return true;})()`);
  if (!ok) throw new Error(`Button not found / disabled: ${textPart}`);
  await click(buttonByText(textPart));
}
const resultText = () => text("#studio-result");
// A screen point that really hits the body of part `id` (not a pin, not another part on top).
async function partPoint(id) {
  const pt = await js(`(()=>{
    const g=document.querySelector('[data-part="${id}"]'); if(!g) return null;
    g.scrollIntoView({block:'center',inline:'center'});
    const r=g.getBoundingClientRect();
    for (let fy=0.35; fy<=0.75; fy+=0.1) for (let fx=0.3; fx<=0.7; fx+=0.1) {
      const x=r.left+r.width*fx, y=r.top+r.height*fy;
      const e=document.elementFromPoint(x,y);
      if (e && !e.closest('[data-pin]') && e.closest('[data-part]') && e.closest('[data-part]').dataset.part==="${id}") return [x,y];
    }
    return null;})()`);
  if (!pt) throw new Error(`No grabbable point on part ${id}`);
  return pt;
}
// Move a part to board coordinates (x, y) by dragging its body; returns the new position.
async function moveTo(id, x, y) {
  const p = (await store()).canvas.parts.find((q) => q.id === id);
  const a = await partPoint(id);
  await dragXY(a, [a[0] + (x - p.x), a[1] + (y - p.y)]);
  const q = (await store()).canvas.parts.find((r) => r.id === id);
  return [q.x, q.y];
}
async function clickPart(id) {
  const [x, y] = await partPoint(id);
  await mouse("mousePressed", x, y, 1);
  await mouse("mouseReleased", x, y, 0);
  await sleep(120);
}
const ffIds = async () => (await store()).canvas.parts.filter((p) => p.kind === "FF").sort((a, b) => a.bit - b.bit).map((p) => p.id);
const partIds = async (kind) => (await store()).canvas.parts.filter((p) => p.kind === kind).map((p) => p.id);

// ---- test runner --------------------------------------------------------------------
const results = [];
async function step(name, fn) {
  const before = pageErrors.length;
  try {
    await fn();
    if (pageErrors.length > before) throw new Error("Page error: " + pageErrors.slice(before).join(" | "));
    results.push([true, name]);
    console.log(`  ✔ ${name}`);
  } catch (e) {
    results.push([false, name, e]);
    console.log(`  ✖ ${name}\n      ${String(e.message).split("\n").join("\n      ")}`);
    // Screenshot of the failing state, kept outside the repo.
    try {
      const shot = await send("Page.captureScreenshot", { format: "png" });
      const file = join(tmpdir(), `studio-e2e-fail-${results.length}.png`);
      await writeFile(file, Buffer.from(shot.data, "base64"));
      console.log(`      screenshot: ${file}  url: ${await js("location.href")}`);
    } catch {
      /* page gone */
    }
  }
}
async function freshPage(w = 1400, h = 1000, mobile = false) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
  await send("Emulation.setTouchEmulationEnabled", mobile ? { enabled: true, maxTouchPoints: 1 } : { enabled: false });
  await send("Page.navigate", { url: `${BASE}/#/counter-studio` });
  await waitFor(".studio-board .studio-pal-item");
  await js("localStorage.clear(); location.reload(); 1");
  await sleep(300);
  await waitFor(".studio-board .studio-pal-item");
  await pageSettled();
}
// Wait until images and web fonts have loaded: a late font swap reflows the page and moves
// every element, so coordinates measured before it would point at the wrong thing.
async function pageSettled() {
  for (let k = 0; k < 100; k++) {
    if (await js(`document.readyState === 'complete' && document.fonts.status === 'loaded'`)) return;
    await sleep(100);
  }
  throw new Error("Page did not finish loading (readyState/fonts)");
}

try {
  await connect();
  await send("Runtime.enable");
  await send("Page.enable");
  console.log("Counter Studio e2e");

  await freshPage();

  await step("page loads from the sidebar link, first challenge selected, board has only CLK", async () => {
    await js(`location.hash = '#/'; 1`);
    await waitFor("#primary-nav .nav-item");
    await clickButton("Studio mạch đếm", "#primary-nav");
    await waitFor(".studio-board .studio-pal-item");
    await pageSettled();
    assert.match(await text("h1"), /Studio thiết kế mạch đếm/);
    const s = await store();
    assert.equal(s.challengeId, "ripple-up-3");
    assert.deepEqual(s.canvas.parts.map((p) => p.kind), ["CLK"]);
    assert.match(await resultText(), /Kéo ít nhất một flip-flop/);
    assert.equal(await js(`document.querySelector('.studio-sim-controls .btn-mint').disabled`), true);
  });

  await step("drag a T flip-flop from the palette onto the board", async () => {
    await drag(".studio-pal-item.is-ff", BOARD_DROP);
    const s = await store();
    const ff = s.canvas.parts.find((p) => p.kind === "FF");
    assert.ok(ff, "FF added");
    assert.deepEqual([ff.type, ff.edge, ff.bit], ["T", "falling", 0]);
    assert.equal(await js(`document.querySelectorAll('[data-part="${ff.id}"]').length`), 1);
  });

  await step("dropping a palette item outside the board adds nothing", async () => {
    const a = await center(".studio-pal-item.is-ff");
    await dragXY(a, [a[0], 20]);
    assert.equal((await ffIds()).length, 1);
  });

  await step("clicking palette items adds parts at free spots (FF1, FF2, constant 1)", async () => {
    await click(".studio-pal-item.is-ff");
    await click(".studio-pal-item.is-ff");
    await click(".studio-pal-item.is-one");
    const s = await store();
    assert.deepEqual(s.canvas.parts.filter((p) => p.kind === "FF").map((p) => p.bit).sort(), [0, 1, 2]);
    assert.equal(s.canvas.parts.filter((p) => p.kind === "CONST" && p.value === 1).length, 1);
    assert.match(await resultText(), /Chưa nối xong\. Còn 6 chân/);
  });

  await step("moving parts follows the pointer exactly (arrange FF0, FF1, FF2, constant, CLK)", async () => {
    const [f0, f1, f2] = await ffIds();
    const [one] = await partIds("CONST");
    // Move the far ones first so nothing is dropped on top of another part.
    assert.deepEqual(await moveTo(f2, 560, 120), [560, 120]);
    assert.deepEqual(await moveTo(f1, 360, 120), [360, 120]);
    assert.deepEqual(await moveTo(f0, 160, 120), [160, 120]);
    assert.deepEqual(await moveTo(one, 40, 40), [40, 40]);
    assert.deepEqual(await moveTo("clk", 20, 170), [20, 170]);
  });

  await step("wire by dragging pin → pin in both directions; tap-tap wiring", async () => {
    const [f0, f1, f2] = await ffIds();
    const [one] = await partIds("CONST");
    await drag(`[data-pin="${one}"]`, `[data-pin="${f0}.T"]`); // output → input
    await drag(`[data-pin="${f1}.T"]`, `[data-pin="${one}"]`); // input → output
    await drag(`[data-pin="${one}"]`, `[data-pin="${f2}.T"]`);
    await drag("[data-pin='clk']", `[data-pin="${f0}.CK"]`);
    await drag(`[data-pin="${f0}.Q"]`, `[data-pin="${f1}.CK"]`);
    await click(`[data-pin="${f1}.Q"]`);
    assert.match(await text(".studio-status"), /Đã chọn chân/);
    await click(`[data-pin="${f2}.CK"]`);
    const w = (await store()).canvas.wires;
    assert.deepEqual(w, { [`${f0}.T`]: one, [`${f1}.T`]: one, [`${f2}.T`]: one, [`${f0}.CK`]: "clk", [`${f1}.CK`]: `${f0}.Q`, [`${f2}.CK`]: `${f1}.Q` });
  });

  await step("result panel: correct 3-bit up counter, challenge marked done", async () => {
    const r = await resultText();
    assert.match(r, /✓ Mạch đúng!/);
    assert.match(r, /Hoàn thành thử thách/);
    assert.match(await text(".studio-verdict-badge"), /Đúng/);
    assert.deepEqual((await store()).done, ["ripple-up-3"]);
    assert.ok(await js(`[...document.querySelectorAll('.studio-challenge.done')].length === 1`));
  });

  await step("invalid wiring is refused with a message (output → output, input → input)", async () => {
    const [f0, f1, f2] = await ffIds();
    const w0 = JSON.stringify((await store()).canvas.wires);
    await drag(`[data-pin="${f0}.Q"]`, `[data-pin="${f1}.QN"]`);
    assert.match(await text(".studio-status"), /hai ngõ ra/);
    await drag(`[data-pin="${f2}.PRE"]`, `[data-pin="${f1}.CLR"]`);
    assert.match(await text(".studio-status"), /Hai chân ngõ vào/);
    assert.equal(JSON.stringify((await store()).canvas.wires), w0);
  });

  await step("simulation: 1 pulse, play, pause, reset", async () => {
    // Regression: right after the last wire is connected, the Run button must be enabled.
    assert.equal(await js(`document.querySelector('.studio-sim-controls .btn-mint').disabled`), false, "Run button enabled once wiring is complete");
    await click(".studio-sim-controls .btn-outline"); // ⏭ 1 xung
    await sleep(2000);
    assert.match(await text(".studio-sim"), /Sau 1 xung/);
    await selectValue(".studio-sim-controls select", 3); // very fast
    await clickButton("Chạy mô phỏng", ".studio-sim-controls");
    // Regression: the play/pause button must stay the same element while pulses run,
    // otherwise a click (mousedown → re-render → mouseup) on "Tạm dừng" can be lost.
    await js(`document.querySelector('.studio-sim-controls .btn-peach').dataset.e2eKeep = '1'; 1`);
    await sleep(2500);
    assert.equal(await js(`!!document.querySelector('.studio-sim-controls [data-e2e-keep="1"]')`), true, "pause button kept across pulses");
    await clickButton("Tạm dừng", ".studio-sim-controls");
    await sleep(800);
    const info = await text(".studio-sim");
    const k = Number(info.match(/Sau (\d+) xung/)[1]);
    assert.ok(k >= 3, `ran several pulses (got ${k})`);
    assert.match(info, /khớp/);
    assert.ok(!(await js(`[...document.querySelectorAll('.studio-hist.bad')].length`)), "no red history chips");
    await sleep(600);
    assert.equal(Number((await text(".studio-sim")).match(/Sau (\d+) xung/)[1]), k, "stays paused");
    await clickButton("Đặt lại", ".studio-sim-controls");
    assert.match(await text(".studio-sim"), /Sau 0 xung/);
  });

  await step("inspector: change edge to rising → result becomes wrong with a hint; change back", async () => {
    const [, f1] = await ffIds();
    await clickPart(f1);
    assert.match(await text(".studio-inspector"), /FF1/);
    await selectValue(".studio-inspector select:nth-of-type(2)", "rising");
    assert.equal((await store()).canvas.parts.find((p) => p.id === f1).edge, "rising");
    assert.match(await resultText(), /✗ Chưa đúng/);
    assert.match(await resultText(), /Vì sao/);
    await clickPart(f1);
    await selectValue(".studio-inspector select:nth-of-type(2)", "falling");
    assert.match(await resultText(), /✓ Mạch đúng!/);
  });

  await step("inspector: change type T → JK drops the T wire and reports missing J, K", async () => {
    const [, , f2] = await ffIds();
    await clickPart(f2);
    await selectValue(".studio-inspector select:nth-of-type(1)", "JK");
    const s = await store();
    assert.equal(s.canvas.parts.find((p) => p.id === f2).type, "JK");
    assert.equal(s.canvas.wires[`${f2}.T`], undefined);
    assert.match(await resultText(), /Còn 2 chân/);
    await clickPart(f2);
    await selectValue(".studio-inspector select:nth-of-type(1)", "T");
    const [one] = await partIds("CONST");
    await drag(`[data-pin="${one}"]`, `[data-pin="${f2}.T"]`);
    assert.match(await resultText(), /✓ Mạch đúng!/);
  });

  await step("inspector: swapping bits relabels the flip-flops", async () => {
    const [f0, , f2] = await ffIds();
    await clickPart(f2);
    await selectValue(".studio-inspector select:nth-of-type(3)", 0);
    const s = await store();
    assert.equal(s.canvas.parts.find((p) => p.id === f2).bit, 0);
    assert.equal(s.canvas.parts.find((p) => p.id === f0).bit, 2);
    assert.match(await resultText(), /✗ Chưa đúng/);
    await clickPart(f2);
    await selectValue(".studio-inspector select:nth-of-type(3)", 2);
    assert.match(await resultText(), /✓ Mạch đúng!/);
  });

  await step("select a wire by clicking it, delete with the Delete key; Esc clears selection", async () => {
    const [, , f2] = await ffIds();
    await clickWire(`${f2}.CK`);
    assert.match(await text(".studio-inspector"), /Dây: Q1 → CK2/);
    await key("Delete", 46);
    assert.equal((await store()).canvas.wires[`${f2}.CK`], undefined);
    assert.match(await resultText(), /Còn 1 chân/);
    await click(`[data-pin="${f2}.CK"]`);
    assert.match(await text(".studio-status"), /Đã chọn chân/);
    await key("Escape", 27);
    assert.doesNotMatch(await text(".studio-status"), /Đã chọn chân/);
  });

  await step("missing-pin chip in the result panel selects that pin on the board", async () => {
    await js(`document.querySelector('#studio-result .row button').click()`);
    await sleep(150);
    assert.match(await text(".studio-status"), /Đã chọn chân CK2/);
    const [, f1] = await ffIds();
    await click(`[data-pin="${f1}.Q"]`);
    assert.match(await resultText(), /✓ Mạch đúng!/);
  });

  await step("custom target: mod-6 → fails with NAND hint; add NAND + CLR wiring → passes", async () => {
    await clickButton("Tự đặt mục tiêu", ".tabs");
    await selectValue(".studio-howto ~ .stack .card select", "up");
    await js(`(()=>{const i=document.querySelector('input[type=number]'); i.value='6'; i.dispatchEvent(new Event('change'));})()`);
    await sleep(200);
    const s = await store();
    assert.deepEqual([s.target.kind, s.target.N, s.challengeId], ["up", 6, null]);
    assert.match(await resultText(), /NAND với ngõ vào Q1, Q2/);
    await clickButton("NAND", ".studio-palette");
    const [g] = await partIds("GATE");
    const [f0, f1, f2] = await ffIds();
    assert.deepEqual(await moveTo(g, 760, 360), [760, 360]);
    await drag(`[data-pin="${f1}.Q"]`, `[data-pin="${g}.0"]`);
    await drag(`[data-pin="${f2}.Q"]`, `[data-pin="${g}.1"]`);
    for (const f of [f0, f1, f2]) await drag(`[data-pin="${g}"]`, `[data-pin="${f}.CLR"]`);
    const r = await resultText();
    assert.match(r, /✓ Mạch đúng!/);
    assert.match(r, /Đi qua tạm/);
  });

  await step("inspector: gate type / inputs, constant toggle, delete gate removes its wires", async () => {
    const [g] = await partIds("GATE");
    await clickPart(g);
    await selectValue(".studio-inspector select:nth-of-type(2)", 3);
    assert.equal((await store()).canvas.parts.find((p) => p.id === g).inputs, 3);
    assert.match(await resultText(), /Còn 1 chân/);
    await clickPart(g);
    await selectValue(".studio-inspector select:nth-of-type(1)", "NOT");
    assert.equal((await store()).canvas.parts.find((p) => p.id === g).inputs, 1);
    await clickPart(g);
    await key("Delete", 46);
    const s = await store();
    assert.ok(!s.canvas.parts.some((p) => p.id === g));
    assert.ok(!Object.entries(s.canvas.wires).some(([p, v]) => p.startsWith(g + ".") || v === g));
    const [one] = await partIds("CONST");
    await clickPart(one);
    await clickButton("Đổi thành 0", ".studio-inspector");
    assert.equal((await store()).canvas.parts.find((p) => p.id === one).value, 0);
    assert.match(await resultText(), /✗ Chưa đúng/);
  });

  await step("save a named design, reload the page, the board and library survive", async () => {
    await js(`(()=>{const i=document.querySelector('.studio-save-row input'); i.value='e2e mạch'; })()`);
    await clickButton("Lưu", ".studio-save-row");
    const before = await store();
    await js("location.reload(); 1");
    await sleep(300);
    await waitFor(".studio-board .studio-pal-item");
    const after = await store();
    assert.equal(after.saved[0].name, "e2e mạch");
    assert.deepEqual(after.canvas, before.canvas);
    assert.match(await text(".studio-saved-name"), /e2e mạch/);
    assert.equal(await js(`document.querySelectorAll('[data-part]').length`), before.canvas.parts.length);
  });

  await step("load the textbook example (confirm dialog accepted) → 4-bit up counter passes", async () => {
    await clickButton("Nạp mạch ví dụ", "#content");
    await sleep(300);
    const s = await store();
    assert.equal(s.canvas.parts.filter((p) => p.kind === "FF").length, 4);
    assert.match(await resultText(), /✓ Mạch đúng!.*15 rồi quay về 0/s);
  });

  await step("open the saved design again, then delete it from the library", async () => {
    await clickButton("Mở", ".studio-saved");
    await sleep(300);
    assert.equal((await store()).canvas.parts.filter((p) => p.kind === "FF").length, 3);
    await clickButton("Xóa", ".studio-saved");
    assert.equal((await store()).saved.length, 0);
  });

  await step("loading a challenge empties the board and sets its target", async () => {
    await js(`[...document.querySelectorAll('.tab')].find(t=>t.textContent==='Thử thách').click()`);
    await sleep(150);
    await js(`[...document.querySelectorAll('.studio-challenge')].find(b=>b.textContent.includes('Johnson')).click()`);
    await sleep(300);
    const s = await store();
    assert.equal(s.challengeId, "johnson-3");
    assert.deepEqual(s.canvas.parts.map((p) => p.kind), ["CLK"]);
    assert.equal(s.newEdge, "rising");
    assert.equal(s.target.custom, "0,1,3,7,6,4");
  });

  await step("dragging the empty board pans it (scrolls the board, not a part)", async () => {
    await send("Emulation.setDeviceMetricsOverride", { width: 700, height: 900, deviceScaleFactor: 1, mobile: false });
    await sleep(300);
    const sc0 = await js(`[document.querySelector('.studio-canvas-wrap').scrollLeft, document.querySelector('.studio-canvas-wrap').scrollWidth > document.querySelector('.studio-canvas-wrap').clientWidth]`);
    assert.ok(sc0[1], "board wider than its box at 700px");
    const r = await js(`(()=>{const w=document.querySelector('.studio-canvas-wrap'); w.scrollIntoView({block:'center'}); const b=w.getBoundingClientRect(); return [b.right-40, b.bottom-40];})()`);
    const partsBefore = JSON.stringify((await store()).canvas.parts);
    await dragXY(r, [r[0] - 200, r[1]]);
    const sc1 = await js(`document.querySelector('.studio-canvas-wrap').scrollLeft`);
    assert.ok(sc1 - sc0[0] >= 150, `scrolled by ${sc1 - sc0[0]}px`);
    assert.equal(JSON.stringify((await store()).canvas.parts), partsBefore);
    await send("Emulation.setDeviceMetricsOverride", { width: 1400, height: 1000, deviceScaleFactor: 1, mobile: false });
    await sleep(300);
  });

  await step("palette disables flip-flops after 4", async () => {
    for (let i = 0; i < 4; i++) await click(".studio-pal-item.is-ff");
    assert.equal((await ffIds()).length, 4);
    assert.equal(await js(`document.querySelector('.studio-pal-item.is-ff').disabled`), true);
  });

  await step("mobile 390px: board keeps real size (scrolls), touch drag adds a part and draws a wire", async () => {
    await freshPage(390, 844, true);
    const w = await js(`[document.querySelector('.studio-svg').getBoundingClientRect().width, document.querySelector('.studio-canvas-wrap').clientWidth]`);
    assert.ok(w[0] > w[1], `svg (${w[0]}px) wider than its scroll box (${w[1]}px)`);
    await touchDrag(".studio-pal-item.is-ff", BOARD_DROP);
    const [f0] = await ffIds();
    assert.ok(f0, "touch drag added a FF");
    await touchDrag("[data-pin='clk']", `[data-pin="${f0}.CK"]`);
    assert.equal((await store()).canvas.wires[`${f0}.CK`], "clk");
  });
} catch (e) {
  results.push([false, "runner", e]);
  console.error(e);
} finally {
  try {
    ws && ws.close();
  } catch {
    /* ignore */
  }
  // Kill only the browser process tree we started.
  // On Windows the launched msedge.exe may hand over to child processes and exit, so kill every
  // process whose command line contains OUR temporary profile directory (and nothing else).
  try {
    if (process.platform === "win32") {
      const needle = profile.replace(/'/g, "''");
      execSync(
        `powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*${needle}*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"`,
        { stdio: "ignore" },
      );
    } else browser.kill("SIGKILL");
  } catch {
    /* already gone */
  }
  server.close();
  await sleep(500);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}

const failed = results.filter((r) => !r[0]);
console.log(`\n${results.length - failed.length}/${results.length} steps passed`);
process.exit(failed.length ? 1 : 0);
