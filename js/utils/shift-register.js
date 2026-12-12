// Shift-register helper (shift-register.js), for chapter 9 (docs/outlines/C9.md, "(1) Helper dùng chung").
//
// Part 1 (pure logic, no DOM): nextState, simulate, toTimingSignals.
//   Every stage is a D flip-flop: all stages are updated at the same time from their OLD values
//   (ffNext("D", { D }, q[i])), so a bit moves exactly one stage per clock edge.
// Part 2 (DOM/SVG): shiftRegisterWidget(opts).
//
// Convention: q is an array in the order Q0, Q1, ..., Q(n-1). Q0 is the stage next to the serial input.
import { COLORS } from "./colors.js";
import { el } from "./dom.js";
import { ffNext, applyAsync, drawFFSymbol } from "./flipflop.js";
import { drawWire, drawPort } from "./gates.js";
import { timingDiagram, svgText } from "./waveform.js";
import { sub } from "./mux.js";
import { ov } from "./lesson-ui.js";

// =====================================================================
// Part 1: logic
// =====================================================================

export const SHIFT_MODES = ["hold", "right", "left", "load", "rotR", "rotL", "ring", "johnson"];

const bit = (v) => (v ? 1 : 0);

// Value on the D input of every stage for one clock edge. q = [Q0..Q(n-1)];
// io = { ser, dsl, dsr, p }: ser = serial input (dsr / dsl are accepted as aliases for the IC 74LS194),
// p = parallel data [D0..D(n-1)].
function dInputs(q, mode, io = {}) {
  const n = q.length;
  const d = new Array(n);
  switch (mode) {
    case "hold":
      for (let i = 0; i < n; i++) d[i] = q[i];
      break;
    case "right":
    case "rotR":
    case "ring":
    case "johnson": {
      let ser;
      if (mode === "right") ser = io.ser !== undefined ? io.ser : io.dsr;
      else if (mode === "johnson") ser = 1 - q[n - 1];
      else ser = q[n - 1];
      d[0] = bit(ser);
      for (let i = 1; i < n; i++) d[i] = q[i - 1];
      break;
    }
    case "left":
    case "rotL": {
      const ser = mode === "left" ? (io.ser !== undefined ? io.ser : io.dsl) : q[0];
      for (let i = 0; i < n - 1; i++) d[i] = q[i + 1];
      d[n - 1] = bit(ser);
      break;
    }
    case "load":
      if (!io.p || io.p.length !== n) throw new Error(`nextState: mode "load" needs io.p with ${n} bits`);
      for (let i = 0; i < n; i++) d[i] = bit(io.p[i]);
      break;
    default:
      throw new Error(`nextState: unknown mode ${mode}`);
  }
  return d;
}

// State after one active clock edge. Returns a NEW array (q is not modified).
export function nextState(q, mode, io = {}) {
  const d = dInputs(q, mode, io);
  return q.map((qi, i) => ffNext("D", { D: d[i] }, qi).q);
}

// steps = [{ mode, io }, ...]; returns [q0, q1, ..., qK] (K = number of pulses).
export function simulate(q0, steps) {
  const history = [q0.slice()];
  let q = q0.slice();
  for (const s of steps) {
    q = nextState(q, s.mode, s.io || {});
    history.push(q);
  }
  return history;
}

// Data for timingDiagram (mode "period"). history has K+1 entries, steps has K entries.
// names = ["Q0", ...] (output names) or { q: [...], inputs: [{ name, key | get, bar }] } where key is a
// field of step.io and get(io) is a function. Without `inputs`, a "SER" row is added when steps use io.ser.
// The result starts with the CK clock row, then the inputs (role "input", values[k] = value at edge k),
// then Q0..Q(n-1) (role "output", initial = history[0][i], values[k] = state AFTER edge k).
export function toTimingSignals(history, steps, names) {
  const n = history[0].length;
  const cfg = Array.isArray(names) ? { q: names } : names || {};
  const qNames = cfg.q || Array.from({ length: n }, (_, i) => `Q${sub(i)}`);
  let inputs = cfg.inputs;
  if (!inputs) inputs = steps.some((s) => s.io && s.io.ser !== undefined) ? [{ name: "SER", key: "ser" }] : [];
  const signals = [{ name: "CK", kind: "clock" }];
  for (const inp of inputs) {
    const get = inp.get || ((io) => io[inp.key]);
    signals.push({
      name: inp.name,
      bar: inp.bar,
      kind: "bit",
      role: "input",
      values: steps.map((s) => bit(get(s.io || {}))),
    });
  }
  for (let i = 0; i < n; i++) {
    signals.push({
      name: qNames[i],
      kind: "bit",
      role: "output",
      initial: history[0][i],
      values: history.slice(1).map((q) => q[i]),
    });
  }
  return signals;
}

// =====================================================================
// Part 2: widget
// =====================================================================

const SVG_NS = "http://www.w3.org/2000/svg";
function sv(tag, attrs = {}, parent) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) node.setAttribute(k, v);
  if (parent) parent.appendChild(node);
  return node;
}

const KIND_INFO = {
  siso: { mode: "right", label: "SISO, dịch phải", hint: "Mỗi xung, mọi bit dịch sang phải một ô; bit mới lấy từ SER vào Q₀." },
  sisoL: { mode: "left", label: "SISO, dịch trái", hint: "Mỗi xung, mọi bit dịch sang trái một ô; bit mới lấy từ SER vào ô cuối." },
  sipo: { mode: "right", label: "SIPO", hint: "Dữ liệu vào từng bit, đọc cùng lúc ở mọi Q." },
  pipo: { mode: "load", label: "PIPO", hint: "Mỗi xung, cả n bit D được nạp cùng lúc vào các Q." },
  piso: { mode: "load", label: "PISO", hint: "Shift/Load = 0: nạp song song; = 1: dịch phải (SER = 0)." },
  rotR: { mode: "rotR", label: "Xoay phải", hint: "Bit đẩy ra ở ô cuối được đưa lại vào Q₀." },
  bidir: { mode: "right", label: "Hai chiều", hint: "R/L̅ = 1: dịch phải; R/L̅ = 0: dịch trái." },
  ring: { mode: "ring", label: "Đếm vòng", hint: "SER = Q cuối: một bit 1 chạy vòng quanh." },
  johnson: { mode: "johnson", label: "Đếm Johnson", hint: "SER = Q̅ cuối: tràn đầy 1 rồi tràn đầy 0." },
};
const BOX_KINDS = ["siso", "sisoL", "piso", "sipo", "pipo", "rotR"];

function parseBits(v, n, fallback) {
  if (Array.isArray(v) && v.length === n) return v.map(bit);
  if (typeof v === "string" && v.length === n && /^[01]+$/.test(v)) return v.split("").map(Number);
  return fallback;
}

export function shiftRegisterWidget(opts = {}) {
  const view = opts.mode === "boxes" ? "boxes" : "ffs";
  const baseKind = view === "boxes" ? opts.kind || "siso" : opts.mode || "siso";
  if (view === "ffs" && !KIND_INFO[baseKind]) throw new Error(`shiftRegisterWidget: unknown mode ${opts.mode}`);
  const showTable = opts.showTable !== undefined ? opts.showTable : view !== "boxes";
  const showTiming = opts.showTiming !== undefined ? opts.showTiming : view !== "boxes";
  const serLabel = opts.serLabel || "SER";
  const autoAllowed = opts.autoRun !== undefined ? opts.autoRun : baseKind === "ring" || baseKind === "johnson";
  const MAX_ROWS = 16;

  const defaultInit = (kind, n) => {
    const q = new Array(n).fill(0);
    if (kind === "ring") q[0] = 1;
    return q;
  };

  const st = {
    kind: baseKind,
    n: opts.n || 4,
    q: [],
    history: [],
    steps: [],
    d: [],
    ser: 0,
    sl: 1,
    rl: 1,
    src: "switch",
    seq: "",
    seqPos: 0,
    guess: [],
    flash: [],
    asyncFlash: null,
    ckFlash: false,
    edit: false,
    running: false,
    timer: null,
    flashTimer: null,
    note: null,
  };

  function resetState(q) {
    st.q = q.slice();
    st.history = [q.slice()];
    st.steps = [];
    st.seqPos = 0;
    st.guess = new Array(st.n).fill(null);
    st.flash = [];
    st.note = null;
  }
  function initState() {
    st.d = new Array(st.n).fill(0);
    resetState(parseBits(opts.initial, st.n, defaultInit(st.kind, st.n)));
  }
  initState();

  // ---- build the step for the current controls ----
  function currentStep() {
    const k = st.kind;
    const q = st.q;
    const p = st.d.slice();
    switch (k) {
      case "siso":
      case "sipo":
        return { mode: "right", io: { ser: st.ser } };
      case "sisoL":
        return { mode: "left", io: { ser: st.ser } };
      case "rotR":
        return { mode: "rotR", io: {} };
      case "pipo":
        return { mode: "load", io: { p } };
      case "piso":
        return st.sl ? { mode: "right", io: { ser: 0, sl: 1, p } } : { mode: "load", io: { sl: 0, p } };
      case "bidir": {
        const ser = st.src === "q" ? q[st.n - 1] : st.src === "q0" ? q[0] : st.ser;
        return { mode: st.rl ? "right" : "left", io: { ser, rl: st.rl } };
      }
      case "ring":
      case "johnson":
        return { mode: k, io: {} };
      default:
        throw new Error(`unknown kind ${k}`);
    }
  }

  function timingNames() {
    const q = Array.from({ length: st.n }, (_, i) => `Q${sub(i)}`);
    const dRows = Array.from({ length: st.n }, (_, i) => ({ name: `D${sub(i)}`, get: (io) => io.p[i] }));
    switch (st.kind) {
      case "siso":
      case "sipo":
      case "sisoL":
        return { q, inputs: [{ name: serLabel, key: "ser" }] };
      case "pipo":
        return { q, inputs: dRows };
      case "piso":
        return { q, inputs: [{ name: "Shift/Load", key: "sl" }, ...dRows] };
      case "bidir":
        return { q, inputs: [{ name: "R/L", key: "rl" }, { name: serLabel, key: "ser" }] };
      default:
        return { q, inputs: [] };
    }
  }

  // ---- DOM skeleton ----
  const diagramBox = el("div", { style: { overflowX: "auto", maxWidth: "100%" } });
  const lampBox = el("div", { class: "row", style: { gap: "8px", alignItems: "center", flexWrap: "wrap", marginTop: "8px" } });
  const readBox = el("div", { class: "small", style: { marginTop: "6px" } });
  const controlsBox = el("div", { style: { marginTop: "10px", display: "flex", flexDirection: "column", gap: "8px" } });
  const predBox = el("div", { class: "row", style: { gap: "6px", alignItems: "center", flexWrap: "wrap", marginTop: "8px" } });
  const feedbackBox = el("div", { class: "small", style: { marginTop: "6px", minHeight: "1.3em" } });
  const soBox = el("div", { class: "small mono", style: { marginTop: "6px" } });
  const tableBox = el("div", { style: { marginTop: "10px", overflowX: "auto", maxWidth: "100%" } });
  const waveBox = el("div", { style: { marginTop: "10px" } });
  const seqInput = el("input", {
    class: "input", type: "text", autocomplete: "off", placeholder: "vd. 1011",
    style: { width: "96px", fontFamily: "monospace" }, "aria-label": "Chuỗi bit gửi tự động",
  });
  const card = el("div", { class: "card" }, [diagramBox, lampBox, readBox, controlsBox, predBox, feedbackBox, soBox, tableBox, waveBox]);

  const mux = () => st.kind === "piso" || st.kind === "bidir";
  const hasLeds = () => ["sipo", "pipo", "ring", "johnson"].includes(st.kind);
  const q2s = (q) => q.join("");

  // ---- diagram (SVG) ----
  function drawChain() {
    const n = st.n;
    const kind = st.kind;
    const isMux = mux();
    const feedback = kind === "ring" || kind === "johnson";
    const step = currentStep();
    const dv = nextState(st.q, step.mode, step.io); // value on every D input right now
    const pitch = kind === "pipo" ? 160 : isMux ? 200 : n > 6 ? 124 : 136;
    const x0 = isMux ? 150 : 104;
    const ffY = 70;
    const T = 22;
    const Dy = ffY + T + 35;
    const CKy = ffY + T + 75;
    const ckRail = ffY + 184;
    const selRail = ffY + 208;
    const xs = Array.from({ length: n }, (_, i) => x0 + i * pitch);
    const FW = 84;
    const lastX = xs[n - 1];
    const W = lastX + FW + (kind === "bidir" ? 100 : 76);
    const H = (isMux ? selRail : ckRail) + 24;
    const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Sơ đồ thanh ghi dịch ${n} bit` });
    svg.style.display = "block";
    svg.style.width = "100%";
    svg.style.minWidth = `${Math.round(W * (isMux ? 0.62 : n > 4 ? 0.8 : 0.66))}px`;
    const ck = st.ckFlash ? 1 : 0;
    const af = st.asyncFlash; // null, or per-stage target bits while an async load flashes
    const flashed = (i) => st.flash.includes(i);
    const wire = (pts, v, w = 2.5) => drawWire(svg, pts, v, { colorOn: COLORS.logic1, colorOff: COLORS.logic0, colorIdle: COLORS.text3, width: w });
    const dim = (pts) => drawWire(svg, pts, null, { colorIdle: COLORS.borderStrong, width: 1.5 });
    const dot = (x, y) => sv("circle", { cx: x, cy: y, r: 3, fill: COLORS.text }, svg);

    const symbols = xs.map((x, i) => drawFFSymbol(svg, "D", x, ffY, {
      async: true, label: `FF${i}`,
      values: { D: dv[i], CK: ck, Q: st.q[i], Qbar: 1 - st.q[i], PRE: af && af[i] ? 0 : 1, CLR: af && !af[i] ? 0 : 1 },
    }));
    const portsList = symbols.map((s) => s.ports);

    // Clock rail.
    wire([{ x: 40, y: ckRail }, { x: xs[n - 1] - 10, y: ckRail }], ck, 2);
    xs.forEach((x, i) => {
      const ckp = portsList[i].CK;
      wire([ckp, { x: x - 10, y: ckp.y }, { x: x - 10, y: ckRail }], ck, 2);
    });

    // Data wiring.
    const tapX = (i) => xs[i] + FW + (kind === "pipo" ? 20 : isMux ? 23 : 24);
    const nextIn = (i) => (isMux ? xs[i + 1] - 70 : xs[i + 1]);
    const chainEnd = (i) => (i < n - 1 ? nextIn(i) : tapX(i) + (feedback && kind === "ring" ? 20 : 0));
    if (kind !== "pipo") {
      for (let i = 0; i < n; i++) {
        const a = { x: xs[i] + FW, y: Dy };
        wire([a, { x: chainEnd(i), y: Dy }], st.q[i]);
      }
    }

    if (isMux) {
      const selected = kind === "piso" ? st.sl : st.rl; // 1 = bottom input
      const serVal = kind === "piso" ? 0 : step.io.ser;
      xs.forEach((x, i) => {
        const topV = kind === "piso" ? st.d[i] : i < n - 1 ? st.q[i + 1] : serVal;
        const botV = i === 0 ? serVal : st.q[i - 1];
        const topY = Dy - 14;
        const botY = Dy + 14;
        // Mux body.
        sv("rect", { x: x - 52, y: Dy - 28, width: 28, height: 56, rx: 3, fill: COLORS.surface2, stroke: COLORS.text, "stroke-width": 1.5 }, svg);
        svgText(svg, x - 46, topY + 4, "0", { size: 10, fill: COLORS.text3, anchor: "start" });
        svgText(svg, x - 46, botY + 4, "1", { size: 10, fill: COLORS.text3, anchor: "start" });
        svgText(svg, x - 38, Dy + 4, "M", { size: 10, fill: COLORS.text3 });
        const route = (pts, active, v) => (active ? wire(pts, v) : dim(pts));
        // Bottom input (value of "1").
        const botSrc = i === 0 ? { x: 40, y: botY } : { x: xs[i - 1] + FW, y: Dy };
        const botPts = i === 0 ? [botSrc, { x: x - 52, y: botY }] : [botSrc, { x: x - 70, y: Dy }, { x: x - 70, y: botY }, { x: x - 52, y: botY }];
        route(botPts, selected === 1, botV);
        // Top input (value of "0").
        let topPts;
        if (kind === "piso") {
          topPts = [{ x: x - 62, y: ffY }, { x: x - 62, y: topY }, { x: x - 52, y: topY }];
        } else {
          const lane = ffY - 14 - 12 * (i % 2);
          const sx = i < n - 1 ? xs[i + 1] + FW + 38 : xs[n - 1] + FW + 64;
          const sy = i < n - 1 ? Dy : Dy - 9;
          topPts = [{ x: sx, y: sy }, { x: sx, y: lane }, { x: x - 62, y: lane }, { x: x - 62, y: topY }, { x: x - 52, y: topY }];
          if (i < n - 1) dot(sx, Dy);
        }
        route(topPts, selected === 0, topV);
        // Output to D and select line.
        wire([{ x: x - 24, y: Dy }, { x, y: Dy }], dv[i]);
        wire([{ x: x - 38, y: Dy + 28 }, { x: x - 38, y: selRail }], selected, 2);
      });
      wire([{ x: 40, y: selRail }, { x: xs[n - 1] - 38, y: selRail }], selected, 2);
      const selTxt = kind === "piso" ? ["Shift/", "Load"] : ["R/", "L"];
      svgText(svg, 54, selRail + 21, selTxt[0], { size: 12, fill: COLORS.text2, anchor: "start" });
      svgText(svg, 54 + (kind === "piso" ? 38 : 16), selRail + 21, selTxt[1], { size: 12, fill: COLORS.text2, anchor: "start", bar: true });
    } else if (kind === "pipo") {
      xs.forEach((x, i) => wire([{ x: x - 34, y: Dy }, { x, y: Dy }], dv[i]));
    } else if (!feedback) {
      wire([{ x: 40, y: Dy }, { x: xs[0], y: Dy }], dv[0]);
    }

    // Feedback of ring / Johnson counters.
    if (feedback) {
      const fy = ffY - 24;
      const bx = lastX + FW + (kind === "ring" ? 44 : 50);
      const startY = kind === "ring" ? Dy : portsList[n - 1].Qbar.y;
      const startX = lastX + FW;
      const v = kind === "ring" ? st.q[n - 1] : 1 - st.q[n - 1];
      wire([{ x: startX, y: startY }, { x: bx, y: startY }, { x: bx, y: fy }, { x: x0 - 26, y: fy }, { x: x0 - 26, y: Dy }, { x: x0, y: Dy }], v, 3);
      if (kind === "ring") dot(bx, Dy);
      else {
        sv("circle", { cx: bx, cy: (startY + fy) / 2, r: 5, fill: COLORS.surface, stroke: COLORS.text, "stroke-width": 2 }, svg);
        svgText(svg, (x0 + bx) / 2, fy - 6, "hồi tiếp từ", { size: 11, fill: COLORS.text3, anchor: "end" });
        svgText(svg, (x0 + bx) / 2 + 3, fy - 6, `Q${sub(n - 1)}`, { size: 11, fill: COLORS.text3, anchor: "start", bar: true });
      }
      if (kind === "ring") svgText(svg, (x0 + bx) / 2, fy - 6, `hồi tiếp từ Q${sub(n - 1)}`, { size: 11, fill: COLORS.text3 });
    }

    // Ports last, so they sit on top of wires.
    const clickable = (port, fn) => {
      port.style.cursor = "pointer";
      port.addEventListener("click", fn);
    };
    drawPort(svg, 40, ckRail, "CK", ck);
    if (kind === "siso" || kind === "sipo" || kind === "sisoL" || kind === "bidir") {
      const sv0 = kind === "bidir" ? step.io.ser : st.ser;
      const p1 = drawPort(svg, 40, kind === "bidir" ? Dy + 14 : Dy, serLabel, sv0);
      if (kind !== "bidir" || st.src === "switch") clickable(p1, () => { st.ser ^= 1; renderAll(); });
      if (kind === "bidir") {
        const p2 = drawPort(svg, xs[n - 1] + FW + 64, Dy, serLabel, sv0);
        if (st.src === "switch") clickable(p2, () => { st.ser ^= 1; renderAll(); });
      }
    }
    if (kind === "piso") drawPort(svg, 40, Dy + 14, `${serLabel}=0`, 0);
    if (kind === "pipo" || kind === "piso") {
      xs.forEach((x, i) => {
        const px = kind === "pipo" ? x - 34 : x - 62;
        const py = kind === "pipo" ? Dy : ffY;
        clickable(drawPort(svg, px, py, `D${sub(i)}`, st.d[i]), () => { st.d[i] ^= 1; renderAll(); });
      });
    }
    if (isMux) {
      const sp = drawPort(svg, 40, selRail, "", kind === "piso" ? st.sl : st.rl);
      clickable(sp, () => { if (kind === "piso") st.sl ^= 1; else st.rl ^= 1; renderAll(); });
    }
    xs.forEach((x, i) => {
      if (flashed(i)) sv("circle", { cx: tapX(i), cy: Dy, r: 14, fill: "none", stroke: COLORS.butterDeep, "stroke-width": 3 }, svg);
      const lab = `Q${sub(i)}${i === n - 1 && (kind === "siso" || kind === "piso") ? " (SO)" : ""}`;
      const tp = drawPort(svg, tapX(i), Dy, lab, st.q[i]);
      if (st.edit) clickable(tp, () => { toggleBit(i); });
    });
    diagramBox.replaceChildren(svg);
  }

  // ---- boxes view (HTML) ----
  function drawBoxes() {
    const n = st.n;
    const k = st.kind;
    const arrow = k === "sisoL" ? "←" : k === "pipo" ? "" : "→";
    const cells = [];
    const inLabel = k === "pipo" || k === "piso" ? "" : k === "rotR" ? "" : serLabel;
    if (inLabel) cells.push(el("div", { class: "small mono", style: { alignSelf: "center" }, text: `${serLabel}=${st.ser} ${k === "sisoL" ? "" : "→"}` }));
    const order = Array.from({ length: n }, (_, i) => i);
    order.forEach((i) => {
      const on = st.q[i] === 1;
      cells.push(el("div", { style: { textAlign: "center" } }, [
        el("div", {
          class: "mono",
          style: {
            width: "46px", height: "46px", borderRadius: "8px", fontWeight: "700", fontSize: "1.2em",
            display: "flex", alignItems: "center", justifyContent: "center",
            background: on ? COLORS.logic1Bg : COLORS.logic0Bg, border: `2px solid ${st.flash.includes(i) ? COLORS.butterDeep : on ? COLORS.logic1 : COLORS.logic0}`,
            boxShadow: st.flash.includes(i) ? `0 0 0 3px ${COLORS.butter}` : "none",
          },
          text: String(st.q[i]),
        }),
        el("div", { class: "small text-2", text: `Q${sub(i)}` }),
      ]));
      if (i < n - 1 && arrow) cells.push(el("div", { style: { alignSelf: "center", color: COLORS.text3, fontSize: "1.3em" }, text: arrow }));
    });
    if (k === "rotR") cells.push(el("div", { class: "small text-2", style: { alignSelf: "center" }, text: `↺ Q${sub(n - 1)} → Q₀` }));
    diagramBox.replaceChildren(el("div", { style: { display: "flex", gap: "6px", alignItems: "flex-start", flexWrap: "wrap", justifyContent: "center", padding: "6px 0" } }, cells));
  }

  // ---- other views ----
  function renderLamps() {
    if (!hasLeds()) { lampBox.replaceChildren(); return; }
    lampBox.replaceChildren(...st.q.map((v, i) => el("div", { style: { textAlign: "center", minWidth: "40px" } }, [
      el("div", {
        class: "mono",
        style: {
          width: "30px", height: "30px", borderRadius: "50%", margin: "0 auto", fontWeight: "700",
          display: "flex", alignItems: "center", justifyContent: "center",
          background: v ? COLORS.logic1 : COLORS.logic0Bg, border: `2px solid ${st.flash.includes(i) ? COLORS.butterDeep : v ? COLORS.peachDeep : COLORS.logic0}`,
        },
        text: String(v),
      }),
      el("div", { class: "small text-2", text: `Q${sub(i)}` }),
    ])));
  }

  function renderRead() {
    const n = st.n;
    const labels = Array.from({ length: n }, (_, i) => `Q${sub(i)}`).join("");
    let html = `${labels} = <b class="mono">${q2s(st.q)}</b>`;
    if (st.kind === "sipo" || st.kind === "pipo") {
      const dec = st.q.reduce((a, b) => a * 2 + b, 0);
      html += ` &nbsp;(đọc Q₀ là bit cao nhất: thập phân <b>${dec}</b>)`;
    }
    if (st.kind === "ring") html += ` &nbsp;MOD = ${n}`;
    if (st.kind === "johnson") html += ` &nbsp;MOD = ${2 * n}`;
    readBox.innerHTML = html;
  }

  function renderSO() {
    if (!["siso", "piso"].includes(st.kind) || st.steps.length === 0) {
      soBox.replaceChildren();
      soBox.textContent = ["siso", "piso"].includes(st.kind) ? `Bit đã ra ở SO (Q${sub(st.n - 1)}) sau mỗi xung: (chưa có xung nào)` : "";
      return;
    }
    const so = st.history.slice(1).map((q) => q[st.n - 1]);
    soBox.textContent = `Bit đã ra ở SO (Q${sub(st.n - 1)}) sau mỗi xung: ${so.join(", ")}`;
  }

  function renderTable() {
    if (!showTable) return;
    const k = st.kind;
    const extra = [];
    if (k === "siso" || k === "sipo" || k === "sisoL") extra.push({ h: serLabel, get: (s) => s.io.ser });
    if (k === "bidir") extra.push({ h: `R/${ov("L")}`, get: (s) => s.io.rl }, { h: serLabel, get: (s) => s.io.ser });
    if (k === "piso") extra.push({ h: `Shift/${ov("Load")}`, get: (s) => s.io.sl });
    if (k === "pipo" || k === "piso") for (let i = 0; i < st.n; i++) extra.push({ h: `D${sub(i)}`, get: (s) => s.io.p[i] });
    const first = Math.max(0, st.steps.length - MAX_ROWS);
    const cellBg = (v) => (v === 1 ? COLORS.logic1Bg : COLORS.logic0Bg);
    const numTd = (v, extraStyle = {}) => el("td", { class: "mono", style: { textAlign: "center", background: cellBg(v), ...extraStyle }, text: String(v) });
    const rows = [];
    if (first === 0) {
      rows.push(el("tr", {}, [
        el("td", { class: "mono", style: { textAlign: "center" }, text: "đầu" }),
        ...extra.map(() => el("td", { style: { textAlign: "center" }, text: "–" })),
        ...st.history[0].map((v) => numTd(v, { fontWeight: "700" })),
        el("td", { class: "small", text: "" }),
      ]));
    }
    for (let r = first; r < st.steps.length; r++) {
      const s = st.steps[r];
      const q = st.history[r + 1];
      const last = r === st.steps.length - 1;
      const cyc = (k === "ring" || k === "johnson") && q2s(q) === q2s(st.history[0]);
      rows.push(el("tr", { style: last ? { background: COLORS.butter } : {} }, [
        el("td", { class: "mono", style: { textAlign: "center" }, text: `CK${r + 1}` }),
        ...extra.map((c) => numTd(c.get(s))),
        ...q.map((v) => numTd(v, { fontWeight: "700" })),
        el("td", { class: "small text-2", text: cyc ? "lặp lại: một chu kỳ đếm" : "" }),
      ]));
    }
    const head = [
      "Xung",
      ...extra.map((c) => c.h),
      ...Array.from({ length: st.n }, (_, i) => `Q${sub(i)}`),
      "",
    ];
    tableBox.replaceChildren(el("table", { class: "tbl tbl-bordered", style: { width: "auto", minWidth: "260px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
      el("tbody", {}, rows),
    ]));
  }

  function renderWave() {
    if (!showTiming) return;
    if (st.steps.length === 0) {
      waveBox.replaceChildren(el("div", { class: "small text-2", text: "Giản đồ thời gian sẽ hiện ở đây sau xung CK đầu tiên." }));
      return;
    }
    const start = Math.max(0, st.steps.length - 12);
    const hist = st.history.slice(start);
    const stp = st.steps.slice(start);
    waveBox.replaceChildren(timingDiagram({
      signals: toTimingSignals(hist, stp, timingNames()),
      steps: stp.length,
      mode: "period",
      edge: "rising",
      width: 640,
      showValues: true,
      labels: stp.map((_, i) => String(start + i + 1)),
      highlightStep: stp.length - 1,
    }));
  }

  function renderPredict() {
    if (!opts.predict) { predBox.replaceChildren(); return; }
    predBox.replaceChildren(
      el("span", { class: "small text-2", text: "Dự đoán trạng thái sau xung kế (bấm để đổi ? → 0 → 1):" }),
      ...st.guess.map((g, i) => el("button", {
        class: `btn btn-sm ${g === null ? "btn-outline" : "btn-primary"}`,
        style: { minWidth: "52px", fontFamily: "monospace" },
        html: `Q${sub(i)}=${g === null ? "?" : g}`,
        onclick: () => { st.guess[i] = g === null ? 0 : g === 0 ? 1 : null; renderPredict(); },
      })),
    );
  }

  function renderFeedback() {
    feedbackBox.replaceChildren();
    if (!st.note) return;
    feedbackBox.style.color = st.note.ok ? COLORS.success : st.note.ok === false ? COLORS.error : COLORS.text2;
    feedbackBox.textContent = st.note.text;
  }

  // ---- controls ----
  const seg = (items, current, onPick) => el("div", { class: "row", style: { gap: "6px", flexWrap: "wrap", alignItems: "center" } }, items.map((it) =>
    el("button", { class: `btn btn-sm ${it.value === current ? "btn-primary" : "btn-outline"}`, html: it.label, onclick: () => onPick(it.value) })));
  const lbl = (t) => el("span", { class: "small text-2", html: t });
  const row = (...kids) => el("div", { class: "row", style: { gap: "8px", alignItems: "center", flexWrap: "wrap" } }, kids);
  const sw = (html, v, fn) => el("button", { class: `btn btn-sm ${v ? "btn-primary" : "btn-outline"}`, html: `${html} = ${v}`, onclick: fn });

  function renderControls() {
    const rows = [];
    const k = st.kind;
    if (view === "boxes") {
      rows.push(row(lbl("Kiểu:"), seg(BOX_KINDS.map((v) => ({ value: v, label: KIND_INFO[v].label })), k, (v) => { st.kind = v; stopRun(true); initState(); renderAll(); })));
      rows.push(el("div", { class: "small text-2", text: KIND_INFO[k].hint }));
    }
    if (Array.isArray(opts.allowN) && opts.allowN.length > 1) {
      rows.push(row(lbl("Số bit n:"), seg(opts.allowN.map((v) => ({ value: v, label: String(v) })), st.n, (v) => { st.n = v; stopRun(true); initState(); renderAll(); })));
    }
    if (k === "siso" || k === "sipo" || k === "sisoL") {
      rows.push(row(sw(serLabel, st.ser, () => { st.ser ^= 1; renderAll(); }),
        lbl("Gửi tự động chuỗi:"), seqInput,
        el("span", { class: "small mono", text: st.seq ? `(bit kế: ${st.seq[st.seqPos] !== undefined ? st.seq[st.seqPos] : "hết"})` : "" })));
    }
    if (k === "pipo" || k === "piso") {
      rows.push(row(lbl("Dữ liệu song song:"), ...st.d.map((v, i) => sw(`D${sub(i)}`, v, () => { st.d[i] ^= 1; renderAll(); }))));
    }
    if (k === "piso") rows.push(row(sw(`Shift/${ov("Load")}`, st.sl, () => { st.sl ^= 1; renderAll(); }), lbl(st.sl ? "đang dịch phải" : "đang nạp song song")));
    if (k === "bidir") {
      rows.push(row(sw(`R/${ov("L")}`, st.rl, () => { st.rl ^= 1; renderAll(); }), lbl(st.rl ? "dịch phải" : "dịch trái"),
        sw(serLabel, st.ser, () => { st.ser ^= 1; renderAll(); })));
      rows.push(row(lbl(`Nguồn ${serLabel}:`), seg([
        { value: "switch", label: "công tắc" }, { value: "q", label: `nối Q${sub(st.n - 1)} (xoay phải)` }, { value: "q0", label: "nối Q₀ (xoay trái)" },
      ], st.src, (v) => { st.src = v; renderAll(); })));
    }
    const btns = [el("button", { class: "btn btn-primary btn-sm", text: "Xung CK ↑", onclick: () => pulse() })];
    if (autoAllowed) btns.push(el("button", { class: "btn btn-outline btn-sm", text: st.running ? "Dừng" : "Tự chạy", onclick: () => (st.running ? stopRun() : startRun()) }));
    btns.push(el("button", { class: "btn btn-outline btn-sm", text: "Hoàn tác 1 bước", disabled: st.steps.length === 0 ? true : undefined, onclick: () => undo() }));
    if (k === "ring" || k === "johnson") {
      btns.push(el("button", { class: "btn btn-outline btn-sm", html: `Khởi động (${k === "ring" ? `${ov("PRE")} / ${ov("CLR")}` : ov("CLR")})`, onclick: () => startup() }));
      btns.push(el("button", { class: `btn btn-sm ${st.edit ? "btn-primary" : "btn-outline"}`, text: "Đặt trạng thái tùy ý", onclick: () => { st.edit = !st.edit; renderAll(); } }));
    } else {
      btns.push(el("button", { class: "btn btn-outline btn-sm", html: `Xóa (${ov("CLR")})`, onclick: () => clearAll() }));
    }
    rows.push(el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap" } }, btns));
    if (st.edit) rows.push(el("div", { class: "small text-2", text: "Bấm vào từng Q trên sơ đồ để đổi 0 ↔ 1." }));
    controlsBox.replaceChildren(...rows);
  }

  function renderAll() {
    if (view === "boxes") drawBoxes(); else drawChain();
    renderLamps();
    renderRead();
    renderControls();
    renderPredict();
    renderFeedback();
    renderSO();
    renderTable();
    renderWave();
  }

  // ---- actions ----
  function flashFor(ms, apply) {
    clearTimeout(st.flashTimer);
    st.flashTimer = setTimeout(() => {
      apply();
      renderAll();
    }, ms);
  }

  function toggleBit(i) {
    const q = st.q.slice();
    q[i] ^= 1;
    resetState(q);
    renderAll();
  }

  function pulse() {
    const step = currentStep();
    // Automatic serial sending.
    if (st.seq && (st.kind === "siso" || st.kind === "sipo" || st.kind === "sisoL") && st.seqPos < st.seq.length) {
      st.ser = Number(st.seq[st.seqPos]);
      step.io.ser = st.ser;
      step.seqUsed = true;
      st.seqPos += 1;
    }
    const before = st.q;
    const after = nextState(before, step.mode, step.io);
    const hadGuess = st.guess.some((g) => g !== null);
    if (opts.predict && hadGuess) {
      const parts = after.map((v, i) => (st.guess[i] === null ? `Q${sub(i)}: chưa đoán` : st.guess[i] === v ? `Q${sub(i)} đúng` : `Q${sub(i)} sai (đúng là ${v})`));
      const ok = after.every((v, i) => st.guess[i] === v);
      st.note = { ok, text: `${ok ? "Đúng hết! " : "Chưa đúng hết. "}${parts.join("; ")}.` };
    } else st.note = null;
    st.guess = new Array(st.n).fill(null);
    st.steps.push(step);
    st.history.push(after);
    st.q = after;
    st.flash = after.map((v, i) => (v !== before[i] ? i : -1)).filter((i) => i >= 0);
    st.ckFlash = true;
    st.asyncFlash = null;
    renderAll();
    flashFor(400, () => { st.flash = []; st.ckFlash = false; });
    if (typeof opts.onStep === "function") opts.onStep({ before, after, step, count: st.steps.length });
  }

  function undo() {
    if (!st.steps.length) return;
    const s = st.steps.pop();
    st.history.pop();
    st.q = st.history[st.history.length - 1].slice();
    if (s.seqUsed) st.seqPos = Math.max(0, st.seqPos - 1);
    st.flash = [];
    st.note = null;
    st.guess = new Array(st.n).fill(null);
    renderAll();
  }

  // Asynchronous clear (CLR̅ = 0) / preset (PRE̅ = 0) through applyAsync.
  function asyncLoad(target) {
    stopRun(true);
    const q = target.map((want) => {
      const r = applyAsync(want ? { pre: 0 } : { clr: 0 });
      return r.q;
    });
    resetState(q);
    st.asyncFlash = target.slice();
    renderAll();
    flashFor(400, () => { st.asyncFlash = null; });
  }
  const clearAll = () => asyncLoad(new Array(st.n).fill(0));
  const startup = () => asyncLoad(parseBits(opts.initial, st.n, defaultInit(st.kind, st.n)));

  function startRun() {
    st.running = true;
    renderControls();
    const tick = () => {
      if (!st.running) return;
      if (!card.isConnected) { stopRun(true); return; }
      pulse();
      st.timer = setTimeout(tick, 600);
    };
    tick();
  }
  function stopRun(silent) {
    st.running = false;
    clearTimeout(st.timer);
    if (!silent) renderControls();
  }

  seqInput.addEventListener("input", () => {
    st.seq = seqInput.value.replace(/[^01]/g, "");
    if (st.seq !== seqInput.value) seqInput.value = st.seq;
    st.seqPos = 0;
    renderControls();
  });

  renderAll();
  card.getState = () => ({ q: st.q.slice(), n: st.n, kind: st.kind, count: st.steps.length });
  card.pulse = pulse;
  card.reset = () => { stopRun(true); initState(); renderAll(); };
  return card;
}
