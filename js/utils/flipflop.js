// Flip-flop / latch helper (flipflop.js).
// Spec: docs/outlines/C6.md, section "(1) Helper dùng chung", part a.
//
// Part 1 (pure logic, no DOM): ffNext, latchNext, applyAsync, stepFF, simulateEdgeFF,
//   simulateLatch, nandLatchSettle, norLatchSettle, FF_FUNCTION_ROWS, FF_EXCITATION.
//   Counters/registers (C7-C9) can import only this part.
// Part 2 (DOM/SVG): drawFFSymbol, ffSymbol, crossNandLatch, gatedLatch, functionTable, ffPlayground.
//
// Conventions: logic values are 0 | 1, unknown/don't-care is the string "x".
// Next state is written Qn+1. Active-low names are drawn with an overline (flag `bar`).
//
// Small, compatible additions to the spec: MODE_LABEL, ffRowTT, ffMatchRow, the `highlightRow`
// option of functionTable, and the `edgeSwitch` option of ffPlayground.
import { COLORS } from "./colors.js";
import { el } from "./dom.js";
import { drawGate, drawWire, drawPort } from "./gates.js";
import { timingDiagram, svgText } from "./waveform.js";

const SVG_NS = "http://www.w3.org/2000/svg";

// Overline helper (kept local on purpose, so this file does not depend on lesson-ui.js).
const ov = (t) => `<span style="text-decoration:overline">${t}</span>`;
const inv = (q) => (q === "x" ? "x" : q ? 0 : 1);
const nand = (a, b) => (a && b ? 0 : 1);
const nor = (a, b) => (a || b ? 0 : 1);

export const MODE_LABEL = {
  hold: "Giữ",
  set: "Đặt",
  reset: "Xóa",
  toggle: "Đảo",
  forbidden: "Cấm",
  preset: "Đặt Q (không đồng bộ)",
  clear: "Xóa Q (không đồng bộ)",
  nochange: "Không cho phép đổi",
};

// =====================================================================
// Part 1: logic
// =====================================================================

function srCommand(S, R, q) {
  if (S && R) return { q: 1, qb: 1, mode: "forbidden" };
  if (S) return { q: 1, qb: 0, mode: "set" };
  if (R) return { q: 0, qb: 1, mode: "reset" };
  return { q, qb: inv(q), mode: "hold" };
}

// Synchronous behaviour at one active clock edge (PRE/CLR are not considered here).
export function ffNext(type, inputs, q) {
  switch (type) {
    case "SR":
      return srCommand(inputs.S ? 1 : 0, inputs.R ? 1 : 0, q);
    case "JK": {
      const J = inputs.J ? 1 : 0;
      const K = inputs.K ? 1 : 0;
      if (J && K) return { q: inv(q), qb: q, mode: "toggle" };
      return srCommand(J, K, q);
    }
    case "T":
      return inputs.T ? { q: inv(q), qb: q, mode: "toggle" } : { q, qb: inv(q), mode: "hold" };
    case "D":
      return inputs.D ? { q: 1, qb: 0, mode: "set" } : { q: 0, qb: 1, mode: "reset" };
    default:
      throw new Error(`ffNext: unknown type ${type}`);
  }
}

// Level-triggered circuits. SRBAR: { Sbar, Rbar } active low. SR_EN: { E, S, R }. D_EN: { E, D }.
export function latchNext(type, inputs, q) {
  const hold = { q, qb: inv(q), mode: "hold" };
  switch (type) {
    case "SRBAR":
      return srCommand(inputs.Sbar ? 0 : 1, inputs.Rbar ? 0 : 1, q);
    case "SR_EN":
      return inputs.E ? srCommand(inputs.S ? 1 : 0, inputs.R ? 1 : 0, q) : hold;
    case "D_EN":
      if (!inputs.E) return hold;
      return inputs.D ? { q: 1, qb: 0, mode: "set" } : { q: 0, qb: 1, mode: "reset" };
    default:
      throw new Error(`latchNext: unknown type ${type}`);
  }
}

// Asynchronous PRE / CLR. Returns null when neither is active.
export function applyAsync({ pre, clr } = {}, { preActiveLow = true, clrActiveLow = true } = {}) {
  const active = (v, low) => (v === undefined || v === null ? false : low ? v === 0 : v === 1);
  const p = active(pre, preActiveLow);
  const c = active(clr, clrActiveLow);
  if (p && c) return { q: 1, qb: 1, mode: "forbidden" };
  if (p) return { q: 1, qb: 0, mode: "preset" };
  if (c) return { q: 0, qb: 1, mode: "clear" };
  return null;
}

// Asynchronous inputs first; otherwise one clock edge (if `edge`); otherwise nothing changes.
export function stepFF(type, q, { inputs = {}, edge = true, pre, clr } = {}, asyncOpts) {
  const a = applyAsync({ pre, clr }, asyncOpts);
  if (a) return a;
  if (edge) return ffNext(type, inputs, q);
  return { q, qb: inv(q), mode: "nochange" };
}

// steps[i] = { inputs, pre?, clr?, edge? }; result[i] = state AFTER step i.
export function simulateEdgeFF(type, steps, q0 = 0, asyncOpts) {
  const out = [];
  let q = q0;
  for (const s of steps) {
    const r = stepFF(type, q, { inputs: s.inputs, edge: s.edge !== false, pre: s.pre, clr: s.clr }, asyncOpts);
    out.push(r);
    q = r.q;
  }
  return out;
}

export function simulateLatch(type, slots, q0 = 0) {
  const out = [];
  let q = q0;
  for (const s of slots) {
    const r = latchNext(type, s, q);
    out.push(r);
    q = r.q;
  }
  return out;
}

// Cross-coupled NAND: Q = NAND(Sbar, Qbar), Qbar = NAND(Rbar, Q); gate 1 then gate 2, <= 10 rounds.
export function nandLatchSettle(sBar, rBar, q, qb) {
  let a = q;
  let b = qb;
  for (let n = 0; n < 10; n++) {
    const a2 = nand(sBar, b);
    const b2 = nand(rBar, a2);
    const same = a2 === a && b2 === b;
    a = a2;
    b = b2;
    if (same) break;
  }
  return { q: a, qb: b };
}

// Cross-coupled NOR: Q = NOR(R, Qbar), Qbar = NOR(S, Q).
export function norLatchSettle(s, r, q, qb) {
  let a = q;
  let b = qb;
  for (let n = 0; n < 10; n++) {
    const a2 = nor(r, b);
    const b2 = nor(s, a2);
    const same = a2 === a && b2 === b;
    a = a2;
    b = b2;
    if (same) break;
  }
  return { q: a, qb: b };
}

// Excitation tables. Keys are "QnQn+1".
export const FF_EXCITATION = {
  SR: {
    "00": { S: 0, R: "x" },
    "01": { S: 1, R: 0 },
    "10": { S: 0, R: 1 },
    "11": { S: "x", R: 0 },
  },
  JK: {
    "00": { J: 0, K: "x" },
    "01": { J: 1, K: "x" },
    "10": { J: "x", K: 1 },
    "11": { J: "x", K: 0 },
  },
  T: {
    "00": { T: 0 },
    "01": { T: 1 },
    "10": { T: 1 },
    "11": { T: 0 },
  },
  D: {
    "00": { D: 0 },
    "01": { D: 1 },
    "10": { D: 0 },
    "11": { D: 1 },
  },
};

// Function-table rows. Row fields: tt (Bảng 6-6 number), pre, clr, ck ("x" | "edge" | "none"),
// inputs ({name: 0|1|"x"}), q/qb (0 | 1 | "Qn" | "Qnb"), mode, label, async (true for TT 0-2).
// Latch tables (SRBAR, SR_EN, D_EN) have no pre/clr/ck/tt and no `async` flag.
const xs = (names) => Object.fromEntries(names.map((n) => [n, "x"]));
function ffRows(names, syncRows) {
  const rows = [
    { tt: 0, pre: 0, clr: 0, ck: "x", inputs: xs(names), q: 1, qb: 1, mode: "forbidden", label: "Cấm", async: true },
    { tt: 1, pre: 0, clr: 1, ck: "x", inputs: xs(names), q: 1, qb: 0, mode: "preset", label: "Đặt Q (không đồng bộ)", async: true },
    { tt: 2, pre: 1, clr: 0, ck: "x", inputs: xs(names), q: 0, qb: 1, mode: "clear", label: "Xóa Q (không đồng bộ)", async: true },
    { tt: 3, pre: 1, clr: 1, ck: "none", inputs: xs(names), q: "Qn", qb: "Qnb", mode: "nochange", label: "Không cho phép đổi" },
  ];
  for (const [tt, inputs, q, qb, mode] of syncRows) {
    rows.push({ tt, pre: 1, clr: 1, ck: "edge", inputs, q, qb, mode, label: MODE_LABEL[mode] });
  }
  return rows;
}
const latchRow = (inputs, q, qb, mode, label) => ({ inputs, q, qb, mode, label });

export const FF_FUNCTION_ROWS = {
  JK: ffRows(["J", "K"], [
    [4, { J: 0, K: 0 }, "Qn", "Qnb", "hold"],
    [5, { J: 0, K: 1 }, 0, 1, "reset"],
    [6, { J: 1, K: 0 }, 1, 0, "set"],
    [7, { J: 1, K: 1 }, "Qnb", "Qn", "toggle"],
  ]),
  SR: ffRows(["S", "R"], [
    [4, { S: 0, R: 0 }, "Qn", "Qnb", "hold"],
    [5, { S: 0, R: 1 }, 0, 1, "reset"],
    [6, { S: 1, R: 0 }, 1, 0, "set"],
    [7, { S: 1, R: 1 }, 1, 1, "forbidden"],
  ]),
  T: ffRows(["T"], [
    [4, { T: 0 }, "Qn", "Qnb", "hold"],
    [7, { T: 1 }, "Qnb", "Qn", "toggle"],
  ]),
  D: ffRows(["D"], [
    [5, { D: 0 }, 0, 1, "reset"],
    [6, { D: 1 }, 1, 0, "set"],
  ]),
  SRBAR: [
    latchRow({ Sbar: 0, Rbar: 0 }, 1, 1, "forbidden", "Cấm"),
    latchRow({ Sbar: 0, Rbar: 1 }, 1, 0, "set", "Đặt (Q = 1)"),
    latchRow({ Sbar: 1, Rbar: 0 }, 0, 1, "reset", "Xóa (Q = 0)"),
    latchRow({ Sbar: 1, Rbar: 1 }, "Qn", "Qnb", "hold", "Giữ nguyên"),
  ],
  SR_EN: [
    latchRow({ E: 0, S: "x", R: "x" }, "Qn", "Qnb", "hold", "Giữ (E = 0)"),
    latchRow({ E: 1, S: 0, R: 0 }, "Qn", "Qnb", "hold", "Giữ"),
    latchRow({ E: 1, S: 0, R: 1 }, 0, 1, "reset", "Xóa"),
    latchRow({ E: 1, S: 1, R: 0 }, 1, 0, "set", "Đặt"),
    latchRow({ E: 1, S: 1, R: 1 }, 1, 1, "forbidden", "Cấm"),
  ],
  D_EN: [
    latchRow({ E: 0, D: "x" }, "Qn", "Qnb", "hold", "Chốt (giữ)"),
    latchRow({ E: 1, D: 0 }, 0, 1, "reset", "Thông dữ liệu (Q = D)"),
    latchRow({ E: 1, D: 1 }, 1, 0, "set", "Thông dữ liệu (Q = D)"),
  ],
};

// Index (in FF_FUNCTION_ROWS[type]) of the synchronous/latch row that matches `inputs`, or -1.
export function ffMatchRow(type, inputs) {
  const rows = FF_FUNCTION_ROWS[type];
  const isLatch = rows[0].tt === undefined;
  return rows.findIndex(
    (r) =>
      (isLatch || r.ck === "edge") &&
      Object.entries(r.inputs).every(([k, v]) => v === "x" || v === inputs[k]),
  );
}

// TT number (Bảng 6-6) of the row used by stepFF for the same arguments.
export function ffRowTT(type, { inputs = {}, edge = true, pre, clr } = {}, asyncOpts) {
  const a = applyAsync({ pre, clr }, asyncOpts);
  if (a) return a.mode === "forbidden" ? 0 : a.mode === "preset" ? 1 : 2;
  if (!edge) return 3;
  return FF_FUNCTION_ROWS[type][ffMatchRow(type, inputs)].tt;
}

// =====================================================================
// Part 2: drawing
// =====================================================================

function sv(tag, attrs = {}, parent) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

const WIRE = { colorOn: COLORS.logic1, colorOff: COLORS.logic0, colorIdle: COLORS.text3 };
const wire = (svg, pts, v, width = 2.5) => drawWire(svg, pts, v, { ...WIRE, width });

// Pin layout of each symbol: y of left pins inside the body (body height 110) and the labels.
const SYMBOL_PINS = {
  JK: { left: [["J", 25], ["CK", 55, "ck"], ["K", 85]], q: [25, 85] },
  SR: { left: [["S", 25], ["CK", 55, "ck"], ["R", 85]], q: [25, 85] },
  T: { left: [["T", 35], ["CK", 75, "ck"]], q: [35, 75] },
  D: { left: [["D", 35], ["CK", 75, "ck"]], q: [35, 75] },
  SR_EN: { left: [["S", 25], ["E", 55], ["R", 85]], q: [25, 85] },
  D_EN: { left: [["D", 35], ["E", 75]], q: [35, 75] },
};

// Draws a flip-flop / latch block. (x, y) = top-left of its bounding box. Standard size at
// scale 1: 84 wide, 110 high (+ 2 x 22 when async, + 16 when `label`).
export function drawFFSymbol(svg, type, x, y, opts = {}) {
  const pins = SYMBOL_PINS[type];
  if (!pins) throw new Error(`drawFFSymbol: unknown type ${type}`);
  const o = {
    edge: "rising",
    async: false,
    preActiveLow: true,
    clrActiveLow: true,
    showQbar: true,
    scale: 1,
    values: {},
    ...opts,
  };
  const L = 16, B = 52, H = 110;
  const T = o.async ? 22 : 0;
  const W = 2 * L + B;
  const bodyBottom = T + H;
  const totalH = bodyBottom + T;
  const g = sv("g", { transform: `translate(${x},${y}) scale(${o.scale})` }, svg);
  const vals = o.values || {};
  const ports = {};
  const abs = (px, py) => ({ x: x + px * o.scale, y: y + py * o.scale });

  sv("rect", { x: L, y: T, width: B, height: H, rx: 3, fill: COLORS.surface, stroke: COLORS.text, "stroke-width": 2 }, g);

  for (const [name, py, kind] of pins.left) {
    const yy = T + py;
    const falling = kind === "ck" && o.edge === "falling";
    const endX = falling ? L - 8 : L;
    wire(g, [{ x: 0, y: yy }, { x: endX, y: yy }], vals[name]);
    if (falling) sv("circle", { cx: L - 4, cy: yy, r: 4, fill: COLORS.surface, stroke: COLORS.text, "stroke-width": 2 }, g);
    if (kind === "ck") {
      sv("path", { d: `M${L} ${yy - 8} L${L + 10} ${yy} L${L} ${yy + 8}`, fill: "none", stroke: COLORS.text, "stroke-width": 2, "stroke-linejoin": "round" }, g);
      svgText(g, L + 14, yy + 4, "CK", { size: 12, anchor: "start", weight: "600" });
    } else {
      svgText(g, L + 6, yy + 4, name, { size: 12, anchor: "start", weight: "600" });
    }
    ports[name] = abs(0, yy);
  }

  // Outputs.
  const [qy, qby] = pins.q;
  wire(g, [{ x: L + B, y: T + qy }, { x: W, y: T + qy }], vals.Q);
  svgText(g, L + B - 6, T + qy + 4, "Q", { size: 12, anchor: "end", weight: "600" });
  ports.Q = abs(W, T + qy);
  if (o.showQbar) {
    wire(g, [{ x: L + B, y: T + qby }, { x: W, y: T + qby }], vals.Qbar);
    svgText(g, L + B - 6, T + qby + 4, "Q", { size: 12, anchor: "end", weight: "600", bar: true });
    ports.Qbar = abs(W, T + qby);
  }

  // Asynchronous inputs: PRE on top, CLR at the bottom.
  if (o.async) {
    const cx = L + B / 2;
    const draw = (name, top, low) => {
      const yEdge = top ? T : bodyBottom;
      const yOut = top ? 0 : totalH;
      const dir = top ? 1 : -1;
      const yEnd = low ? yEdge - dir * 8 : yEdge;
      wire(g, [{ x: cx, y: yOut }, { x: cx, y: yEnd }], vals[name]);
      if (low) sv("circle", { cx, cy: yEdge - dir * 4, r: 4, fill: COLORS.surface, stroke: COLORS.text, "stroke-width": 2 }, g);
      svgText(g, cx, top ? T + 14 : bodyBottom - 6, name, { size: 11, weight: "600", bar: low });
      ports[name] = abs(cx, yOut);
    };
    draw("PRE", true, o.preActiveLow);
    draw("CLR", false, o.clrActiveLow);
  }

  let height = totalH;
  if (o.label) {
    svgText(g, W / 2, totalH + 13, o.label, { size: 12, fill: COLORS.text2, weight: "600" });
    height += 16;
  }
  return { ports, width: W * o.scale, height: height * o.scale, body: g };
}

// Stand-alone <svg> holding one symbol.
export function ffSymbol(type, opts = {}) {
  const m = 8;
  const svg = sv("svg", {});
  const r = drawFFSymbol(svg, type, m, m, opts);
  const w = r.width + 2 * m;
  const h = r.height + 2 * m;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.style.width = `${Math.round(w)}px`;
  svg.style.maxWidth = "100%";
  svg.style.display = "block";
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `Ký hiệu flip-flop ${type}`);
  return svg;
}

// ---- function table ------------------------------------------------------

const TABLE_COLS = {
  SR: { inputs: [["S", "S"], ["R", "R"]], ck: true },
  JK: { inputs: [["J", "J"], ["K", "K"]], ck: true },
  T: { inputs: [["T", "T"]], ck: true },
  D: { inputs: [["D", "D"]], ck: true },
  SRBAR: { inputs: [["Sbar", ov("S")], ["Rbar", ov("R")]], ck: false },
  SR_EN: { inputs: [["E", "E"], ["S", "S"], ["R", "R"]], ck: false },
  D_EN: { inputs: [["E", "E"], ["D", "D"]], ck: false },
};

function cellHtml(v, edgeArrow) {
  if (v === "x") return "X";
  if (v === "Qn") return "Qₙ";
  if (v === "Qnb") return ov("Qₙ");
  if (v === "edge") return edgeArrow;
  if (v === "none") return `không có ${edgeArrow}`;
  return String(v);
}

// HTML table built from FF_FUNCTION_ROWS. highlightMode: mode string (first matching row) or TT number.
// highlightRow: index into FF_FUNCTION_ROWS[type] (use ffMatchRow), for latch tables.
// preActiveLow / clrActiveLow (default true): false shows PRE / CLR as active-high (plain header, 0/1 flipped).
export function functionTable(type, { async = false, edge = "rising", highlightMode, highlightRow, preActiveLow = true, clrActiveLow = true } = {}) {
  const cols = TABLE_COLS[type];
  if (!cols) throw new Error(`functionTable: unknown type ${type}`);
  const isFF = cols.ck;
  const arrow = edge === "falling" ? "↓" : "↑";
  const all = FF_FUNCTION_ROWS[type];
  const rows = all.map((r, i) => ({ r, i })).filter(({ r }) => !r.async || (isFF && async));
  const showAsync = isFF && async;

  let hlIndex = -1;
  if (highlightRow !== undefined) hlIndex = highlightRow;
  else if (typeof highlightMode === "number") hlIndex = all.findIndex((r) => r.tt === highlightMode);
  else if (typeof highlightMode === "string") hlIndex = all.findIndex((r) => r.mode === highlightMode && (showAsync || !r.async));

  const head = [];
  if (showAsync) head.push(preActiveLow ? ov("PRE") : "PRE", clrActiveLow ? ov("CLR") : "CLR");
  if (isFF) head.push("CK");
  for (const [, label] of cols.inputs) head.push(label);
  head.push("Q", ov("Q"), "Trạng thái");
  if (showAsync) head.push("TT");

  const numTd = (v, extra = {}) => {
    const bg = v === 1 ? COLORS.logic1Bg : v === 0 ? COLORS.logic0Bg : "transparent";
    return el("td", { class: "mono", style: { textAlign: "center", background: bg, ...extra }, html: cellHtml(v, arrow) });
  };

  const body = rows.map(({ r, i }) => {
    const tds = [];
    if (showAsync) tds.push(numTd(preActiveLow ? r.pre : 1 - r.pre), numTd(clrActiveLow ? r.clr : 1 - r.clr));
    if (isFF) tds.push(numTd(r.ck));
    for (const [k] of cols.inputs) tds.push(numTd(r.inputs[k]));
    tds.push(numTd(r.q, { fontWeight: "700" }), numTd(r.qb, { fontWeight: "700" }));
    tds.push(el("td", { style: { textAlign: "left", color: r.mode === "forbidden" ? COLORS.error : "inherit" }, text: r.label }));
    if (showAsync) tds.push(el("td", { class: "mono", style: { textAlign: "center" }, text: String(r.tt) }));
    const on = i === hlIndex;
    return el("tr", { style: on ? { outline: `2px solid ${COLORS.butterDeep}`, background: COLORS.butter, fontWeight: "700" } : {} }, tds);
  });

  const table = el("table", { class: "tbl tbl-bordered", style: { width: "auto", minWidth: "260px" } }, [
    el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
    el("tbody", {}, body),
  ]);
  return el("div", { class: "ff-function-table", style: { overflowX: "auto", maxWidth: "100%" } }, [table]);
}

// ---- gate-level latches ---------------------------------------------------

const btnStyle = (v) => ({ background: v === 1 ? COLORS.logic1Bg : COLORS.logic0Bg, minWidth: "64px", fontFamily: "monospace" });

// Settles a NAND latch, with a random winner when both active-low inputs are released together.
function advanceNand(prev, next, q, qb) {
  if (prev.sbar === 0 && prev.rbar === 0 && next.sbar === 1 && next.rbar === 1) {
    const nq = Math.random() < 0.5 ? 0 : 1;
    return { q: nq, qb: 1 - nq, race: true };
  }
  return { ...nandLatchSettle(next.sbar, next.rbar, q, qb), race: false };
}

// Draws the two cross-coupled NAND gates at fixed coordinates and wires them.
// Returns a map of gate ports. gx = x of the core gates, gy1/gy2 = top of gate 1 / gate 2.
function drawCore(svg, gx, gy1, gy2, v) {
  const g1 = drawGate(svg, "NAND", gx, gy1);
  const g2 = drawGate(svg, "NAND", gx, gy2);
  const xa = g1.out.x + 14;
  const xl = gx - 10;
  const xl2 = gx - 20;
  const ym1 = gy1 + 52;
  const ym2 = gy1 + 68;
  wire(svg, [{ x: xa, y: g1.out.y }, { x: xa, y: ym1 }, { x: xl, y: ym1 }, { x: xl, y: g2.inA.y }, g2.inA], v.q);
  wire(svg, [{ x: xa, y: g2.out.y }, { x: xa, y: ym2 }, { x: xl2, y: ym2 }, { x: xl2, y: g1.inB.y }, g1.inB], v.qb);
  const outX = g1.out.x + 56;
  wire(svg, [g1.out, { x: outX, y: g1.out.y }], v.q);
  wire(svg, [g2.out, { x: outX, y: g2.out.y }], v.qb);
  for (const [px, py, val] of [[xa, g1.out.y, v.q], [xa, g2.out.y, v.qb]]) {
    sv("circle", { cx: px, cy: py, r: 3.5, fill: val === 1 ? COLORS.logic1 : COLORS.logic0 }, svg);
  }
  drawPort(svg, outX + 14, g1.out.y, "Q", v.q);
  drawPort(svg, outX + 14, g2.out.y, "", v.qb);
  svgText(svg, outX + 14, g2.out.y + 26, "Q", { size: 12, fill: COLORS.text2, bar: true });
  return { g1, g2, outX };
}

function clickable(circle, fn) {
  circle.style.cursor = "pointer";
  circle.addEventListener("click", fn);
}

function banner(text, bad) {
  return el("div", {
    class: "small",
    style: {
      marginTop: "8px",
      padding: "6px 10px",
      borderRadius: "8px",
      background: bad ? COLORS.errorBg : COLORS.warningBg,
      color: COLORS.text,
    },
    text,
  });
}

// Interactive R'S' (NAND) latch. Click S̄ / R̄ ports (or the buttons) to toggle.
// onToggle(name, newValue, state) is called after each change, state = { sBar, rBar, q, qb, mode }.
export function crossNandLatch({ sBar = 1, rBar = 1, q = 0, qb = 1, onToggle } = {}) {
  const st = { sbar: sBar ? 1 : 0, rbar: rBar ? 1 : 0, q, qb, race: false, hist: [] };
  const svg = sv("svg", { viewBox: "0 0 360 190" });
  svg.style.width = "100%";
  svg.style.maxWidth = "420px";
  svg.style.display = "block";
  svg.style.margin = "0 auto";
  const dyn = el("div");
  const card = el("div", { class: "card" }, [
    el("div", { class: "small text-2", style: { textAlign: "center", marginBottom: "6px" }, text: "Bấm vào ngõ vào S̄ hoặc R̄ để đổi 0 ↔ 1" }),
    el("div", { style: { overflowX: "auto" } }, [svg]),
    dyn,
  ]);

  const modeNow = () => latchNext("SRBAR", { Sbar: st.sbar, Rbar: st.rbar }, st.q).mode;

  function change(next, name, value) {
    const prev = { sbar: st.sbar, rbar: st.rbar };
    const r = advanceNand(prev, next, st.q, st.qb);
    st.sbar = next.sbar;
    st.rbar = next.rbar;
    st.q = r.q;
    st.qb = r.qb;
    st.race = r.race;
    st.hist.push({ sbar: st.sbar, rbar: st.rbar, q: st.q });
    if (st.hist.length > 8) st.hist.shift();
    render();
    if (typeof onToggle === "function") onToggle(name, value, state());
  }
  const state = () => ({ sBar: st.sbar, rBar: st.rbar, q: st.q, qb: st.qb, mode: modeNow() });

  function render() {
    svg.replaceChildren();
    const gx = 130, gy1 = 30, gy2 = 110;
    const { g1, g2 } = drawCore(svg, gx, gy1, gy2, { q: st.q, qb: st.qb });
    const sx = 36;
    wire(svg, [{ x: sx, y: g1.inA.y }, g1.inA], st.sbar);
    wire(svg, [{ x: sx, y: g2.inB.y }, g2.inB], st.rbar);
    const ps = drawPort(svg, sx, g1.inA.y, "", st.sbar);
    const pr = drawPort(svg, sx, g2.inB.y, "", st.rbar);
    svgText(svg, sx, g1.inA.y - 16, "S", { size: 12, fill: COLORS.text2, bar: true });
    svgText(svg, sx, g2.inB.y - 16, "R", { size: 12, fill: COLORS.text2, bar: true });
    clickable(ps, () => change({ sbar: 1 - st.sbar, rbar: st.rbar }, "sBar", 1 - st.sbar));
    clickable(pr, () => change({ sbar: st.sbar, rbar: 1 - st.rbar }, "rBar", 1 - st.rbar));

    const mode = modeNow();
    const forbidden = st.sbar === 0 && st.rbar === 0;
    const idx = ffMatchRow("SRBAR", { Sbar: st.sbar, Rbar: st.rbar });
    const histRow = el("div", { class: "small mono", style: { display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "8px" } },
      st.hist.map((h) =>
        el("span", { style: { padding: "2px 6px", borderRadius: "6px", background: h.q ? COLORS.logic1Bg : COLORS.logic0Bg }, html: `(${ov("S")}${ov("R")}=${h.sbar}${h.rbar}) → Q=${h.q}` }),
      ),
    );
    dyn.replaceChildren(...[
      el("div", { class: "row", style: { justifyContent: "center", gap: "8px", flexWrap: "wrap", marginTop: "6px" } }, [
        el("button", { class: "btn btn-sm", style: btnStyle(st.sbar), html: `${ov("S")} = ${st.sbar}`, onclick: () => change({ sbar: 1 - st.sbar, rbar: st.rbar }, "sBar", 1 - st.sbar) }),
        el("button", { class: "btn btn-sm", style: btnStyle(st.rbar), html: `${ov("R")} = ${st.rbar}`, onclick: () => change({ sbar: st.sbar, rbar: 1 - st.rbar }, "rBar", 1 - st.rbar) }),
        el("button", { class: "btn btn-outline btn-sm", text: "Thả cả hai cùng lúc", disabled: !forbidden, onclick: () => change({ sbar: 1, rbar: 1 }, "both", 1) }),
      ]),
      forbidden ? banner("Trạng thái cấm: Q = Q̄ = 1 (hai ngõ ra không còn ngược nhau).", true) : null,
      st.race ? banner("Kết quả không đoán trước được (chạy đua): hai ngõ vào thả cùng lúc.", false) : null,
      el("div", { class: "small text-2", style: { marginTop: "6px" }, text: `Chế độ: ${MODE_LABEL[mode]}` }),
      histRow,
      el("div", { style: { marginTop: "8px" } }, [functionTable("SRBAR", { highlightRow: idx })]),
    ].filter(Boolean));
  }
  render();
  card.getState = state;
  return card;
}

// Gated latches built from 4 NANDs (+ a NOT for D_EN). Click E / S / R / D ports to toggle.
// values = { E, S, R, D, q, qb } (initial). onToggle(name, newValue, state) after each change.
export function gatedLatch({ variant = "SR_EN", values = {}, onToggle } = {}) {
  if (variant !== "SR_EN" && variant !== "D_EN") throw new Error(`gatedLatch: unknown variant ${variant}`);
  const isD = variant === "D_EN";
  const st = {
    E: values.E ? 1 : 0,
    S: values.S ? 1 : 0,
    R: values.R ? 1 : 0,
    D: values.D ? 1 : 0,
    q: values.q === undefined ? 0 : values.q,
    qb: values.qb === undefined ? 1 : values.qb,
    race: false,
  };
  const svg = sv("svg", { viewBox: "0 0 450 200" });
  svg.style.width = "100%";
  svg.style.maxWidth = "520px";
  svg.style.display = "block";
  svg.style.margin = "0 auto";
  const dyn = el("div");
  const card = el("div", { class: "card" }, [
    el("div", { class: "small text-2", style: { textAlign: "center", marginBottom: "6px" }, text: isD ? "Bấm vào ngõ vào E hoặc D để đổi 0 ↔ 1" : "Bấm vào ngõ vào E, S hoặc R để đổi 0 ↔ 1" }),
    el("div", { style: { overflowX: "auto" } }, [svg]),
    dyn,
  ]);

  const sbarOf = (s) => nand(s.E, isD ? s.D : s.S);
  const rbarOf = (s) => nand(s.E, isD ? 1 - s.D : s.R);
  const inputsNow = () => (isD ? { E: st.E, D: st.D } : { E: st.E, S: st.S, R: st.R });
  const state = () => ({ ...st, mode: latchNext(variant, inputsNow(), st.q).mode });

  function toggle(name) {
    const prevS = { ...st };
    const next = { ...st, [name]: 1 - st[name] };
    const r = advanceNand({ sbar: sbarOf(prevS), rbar: rbarOf(prevS) }, { sbar: sbarOf(next), rbar: rbarOf(next) }, st.q, st.qb);
    Object.assign(st, next, { q: r.q, qb: r.qb, race: r.race });
    render();
    if (typeof onToggle === "function") onToggle(name, st[name], state());
  }

  function render() {
    svg.replaceChildren();
    const gx = 290, gy1 = 30, gy2 = 110, fx = 170;
    const sbar = sbarOf(st);
    const rbar = rbarOf(st);
    const n3 = drawGate(svg, "NAND", fx, gy1 - 12);
    const n4 = drawGate(svg, "NAND", fx, gy2 + 12);
    const { g1, g2 } = drawCore(svg, gx, gy1, gy2, { q: st.q, qb: st.qb });
    wire(svg, [n3.out, g1.inA], sbar);
    wire(svg, [n4.out, g2.inB], rbar);
    svgText(svg, (n3.out.x + g1.inA.x) / 2 - 14, n3.out.y - 5, "S", { size: 11, fill: COLORS.text2, bar: true });
    svgText(svg, (n4.out.x + g2.inB.x) / 2 - 14, n4.out.y + 14, "R", { size: 11, fill: COLORS.text2, bar: true });

    const px = 30;
    const yTop = n3.inA.y;
    const yE = (n3.inB.y + n4.inA.y) / 2;
    const yBot = n4.inB.y;
    const xE = fx - 30;
    // E feeds both front gates.
    wire(svg, [{ x: px, y: yE }, { x: xE, y: yE }], st.E);
    wire(svg, [{ x: xE, y: yE }, { x: xE, y: n3.inB.y }, n3.inB], st.E);
    wire(svg, [{ x: xE, y: yE }, { x: xE, y: n4.inA.y }, n4.inA], st.E);
    sv("circle", { cx: xE, cy: yE, r: 3.5, fill: st.E ? COLORS.logic1 : COLORS.logic0 }, svg);
    // Top input: S (SR_EN) or D (D_EN).
    const topName = isD ? "D" : "S";
    const topVal = isD ? st.D : st.S;
    wire(svg, [{ x: px, y: yTop }, n3.inA], topVal);
    if (isD) {
      // D also goes through a NOT to the lower gate.
      const bx = 62;
      const not = drawGate(svg, "NOT", 76, yBot - 20);
      wire(svg, [{ x: bx, y: yTop }, { x: bx, y: yBot }, not.inA], st.D);
      sv("circle", { cx: bx, cy: yTop, r: 3.5, fill: st.D ? COLORS.logic1 : COLORS.logic0 }, svg);
      wire(svg, [not.out, n4.inB], 1 - st.D);
    } else {
      wire(svg, [{ x: px, y: yBot }, n4.inB], st.R);
    }
    const pTop = drawPort(svg, px, yTop, topName, topVal);
    const pE = drawPort(svg, px, yE, "E", st.E);
    clickable(pTop, () => toggle(topName));
    clickable(pE, () => toggle("E"));
    if (!isD) clickable(drawPort(svg, px, yBot, "R", st.R), () => toggle("R"));

    const inputs = inputsNow();
    const mode = latchNext(variant, inputs, st.q).mode;
    const forbidden = mode === "forbidden";
    const btns = isD ? ["E", "D"] : ["E", "S", "R"];
    dyn.replaceChildren(...[
      el("div", { class: "row", style: { justifyContent: "center", gap: "8px", flexWrap: "wrap", marginTop: "6px" } },
        btns.map((n) => el("button", { class: "btn btn-sm", style: btnStyle(st[n]), text: `${n} = ${st[n]}`, onclick: () => toggle(n) })),
      ),
      el("div", { class: "small mono", style: { marginTop: "6px", textAlign: "center" }, html: `${ov("S")} = ${sbar}, ${ov("R")} = ${rbar} (ngõ vào của lõi), Q = ${st.q}, ${ov("Q")} = ${st.qb}` }),
      forbidden ? banner("Trạng thái cấm: Q = Q̄ = 1.", true) : null,
      st.race ? banner("Kết quả không đoán trước được (chạy đua).", false) : null,
      el("div", { class: "small text-2", style: { marginTop: "6px" }, text: `Chế độ: ${MODE_LABEL[mode]}` }),
      el("div", { style: { marginTop: "8px" } }, [functionTable(variant, { highlightRow: ffMatchRow(variant, inputs) })]),
    ].filter(Boolean));
  }
  render();
  card.getState = state;
  return card;
}

// ---- ffPlayground -----------------------------------------------------------

const INPUT_NAMES = { SR: ["S", "R"], JK: ["J", "K"], T: ["T"], D: ["D"] };
const VARIANTS = [
  ["LL", "PRE tích cực thấp, CLR tích cực thấp"],
  ["HL", "PRE tích cực cao, CLR tích cực thấp"],
  ["LH", "PRE tích cực thấp, CLR tích cực cao"],
  ["HH", "PRE tích cực cao, CLR tích cực cao"],
];

// Interactive edge-triggered flip-flop: input switches, clock button, optional PRE/CLR.
// Options beyond the spec: edgeSwitch (default true) shows a "↑ / ↓" selector.
export function ffPlayground({ type = "JK", edge = "rising", async: useAsync = false, variants = false, edgeSwitch = true } = {}) {
  const names = INPUT_NAMES[type];
  if (!names) throw new Error(`ffPlayground: unknown type ${type}`);
  const st = {
    edge,
    q: 0,
    q0: 0,
    inputs: Object.fromEntries(names.map((n) => [n, 0])),
    preLow: true,
    clrLow: true,
    pre: 1,
    clr: 1,
    hist: [],
    mode: null,
    tt: null,
  };
  const asyncOpts = () => ({ preActiveLow: st.preLow, clrActiveLow: st.clrLow });
  const inactive = (low) => (low ? 1 : 0);

  const symbolBox = el("div", { style: { flex: "0 0 auto" } });
  const controls = el("div", { style: { flex: "1 1 220px", display: "flex", flexDirection: "column", gap: "8px" } });
  const status = el("div", { class: "small", style: { marginTop: "8px" } });
  const tableBox = el("div", { style: { marginTop: "8px" } });
  const diagBox = el("div", { style: { marginTop: "8px" } });
  const card = el("div", { class: "card" }, [
    el("div", { class: "small text-2", style: { marginBottom: "8px" }, text: "Đặt các ngõ vào, rồi bấm nút clock. Q chỉ có thể đổi ngay sau cạnh tích cực." + (useAsync ? " PRE và CLR tác dụng ngay, không cần chờ clock." : "") }),
    el("div", { style: { display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "flex-start" } }, [symbolBox, controls]),
    status,
    tableBox,
    diagBox,
  ]);

  function record(res, hadEdge) {
    st.hist.push({ inputs: { ...st.inputs }, pre: st.pre, clr: st.clr, edge: hadEdge, q: res.q });
    if (st.hist.length > 12) st.q0 = st.hist.shift().q;
    st.q = res.q;
    st.qb = res.qb;
    st.mode = res.mode;
    st.tt = ffRowTT(type, { inputs: st.inputs, edge: hadEdge, pre: useAsync ? st.pre : undefined, clr: useAsync ? st.clr : undefined }, asyncOpts());
  }
  const preArg = () => (useAsync ? st.pre : undefined);
  const clrArg = () => (useAsync ? st.clr : undefined);

  function clock() {
    const res = stepFF(type, st.q, { inputs: st.inputs, edge: true, pre: preArg(), clr: clrArg() }, asyncOpts());
    record(res, true);
    render();
  }
  function asyncChanged() {
    const res = stepFF(type, st.q, { inputs: st.inputs, edge: false, pre: st.pre, clr: st.clr }, asyncOpts());
    record(res, false);
    render();
  }
  function resetHistory() {
    st.hist = [];
    st.q0 = st.q;
    st.mode = null;
    st.tt = null;
  }

  function render() {
    const qb = st.qb === undefined ? 1 - st.q : st.qb;
    const symbol = ffSymbol(type, {
      edge: st.edge,
      async: useAsync,
      preActiveLow: st.preLow,
      clrActiveLow: st.clrLow,
      values: { ...st.inputs, CK: 0, Q: st.q, Qbar: qb, PRE: st.pre, CLR: st.clr },
    });
    symbolBox.replaceChildren(symbol);

    const aAct = useAsync && applyAsync({ pre: st.pre, clr: st.clr }, asyncOpts());
    const arrow = st.edge === "falling" ? "↓" : "↑";
    const rowA = [];
    for (const n of names) {
      rowA.push(el("button", { class: "btn btn-sm", style: btnStyle(st.inputs[n]), text: `${n} = ${st.inputs[n]}`, onclick: () => { st.inputs[n] ^= 1; render(); } }));
    }
    const rows = [el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap" } }, rowA)];
    if (useAsync) {
      rows.push(el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap" } }, [
        el("button", { class: "btn btn-sm", style: btnStyle(st.pre), html: `${st.preLow ? ov("PRE") : "PRE"} = ${st.pre}`, onclick: () => { st.pre ^= 1; asyncChanged(); } }),
        el("button", { class: "btn btn-sm", style: btnStyle(st.clr), html: `${st.clrLow ? ov("CLR") : "CLR"} = ${st.clr}`, onclick: () => { st.clr ^= 1; asyncChanged(); } }),
      ]));
      if (variants) {
        rows.push(el("select", {
          class: "input",
          style: { maxWidth: "100%" },
          onchange: (e) => {
            st.preLow = e.target.value[0] === "L";
            st.clrLow = e.target.value[1] === "L";
            st.pre = inactive(st.preLow);
            st.clr = inactive(st.clrLow);
            resetHistory();
            render();
          },
        }, VARIANTS.map(([v, text]) => el("option", { value: v, text, selected: v === (st.preLow ? "L" : "H") + (st.clrLow ? "L" : "H") }))));
      }
    }
    rows.push(el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", alignItems: "center" } }, [
      el("button", { class: "btn btn-primary btn-sm", style: aAct ? { opacity: "0.5" } : {}, text: `Cạnh clock ${arrow}`, onclick: clock }),
      aAct ? el("span", { class: "small", style: { color: COLORS.error }, text: "Đang bị PRE/CLR khống chế" }) : null,
    ]));
    if (edgeSwitch) {
      rows.push(el("div", { class: "row", style: { gap: "6px", alignItems: "center", flexWrap: "wrap" } }, [
        el("span", { class: "small text-2", text: "Kích cạnh:" }),
        ...["rising", "falling"].map((k) =>
          el("button", {
            class: `btn btn-sm ${st.edge === k ? "btn-primary" : "btn-outline"}`,
            text: k === "rising" ? "↑ lên" : "↓ xuống",
            onclick: () => { st.edge = k; resetHistory(); render(); },
          })),
      ]));
    }
    controls.replaceChildren(...rows);

    const forbidden = st.mode === "forbidden";
    status.replaceChildren();
    status.appendChild(el("div", {
      style: { padding: "6px 10px", borderRadius: "8px", background: forbidden ? COLORS.errorBg : COLORS.surface2 },
      html: `Q = <b>${st.q}</b>, ${ov("Q")} = <b>${qb}</b>` + (st.mode ? ` — ${MODE_LABEL[st.mode]}` + (forbidden ? " (trạng thái cấm)" : "") : " — chưa có cạnh clock nào"),
    }));

    tableBox.replaceChildren(functionTable(type, { async: useAsync, edge: st.edge, preActiveLow: st.preLow, clrActiveLow: st.clrLow, highlightMode: st.tt === null ? undefined : st.tt }));

    if (st.hist.length === 0) {
      diagBox.replaceChildren(el("div", { class: "small text-2", text: "Giản đồ thời gian sẽ hiện ở đây sau lần bấm clock đầu tiên." }));
    } else {
      const h = st.hist;
      const signals = [{ name: "CK", kind: "clock", values: h.map((s) => (s.edge ? 1 : 0)) }];
      if (useAsync) {
        signals.push({ name: "PRE", bar: st.preLow, kind: "bit", values: h.map((s) => s.pre) });
        signals.push({ name: "CLR", bar: st.clrLow, kind: "bit", values: h.map((s) => s.clr) });
      }
      for (const n of names) signals.push({ name: n, kind: "bit", values: h.map((s) => s.inputs[n]) });
      signals.push({ name: "Q", kind: "bit", role: "output", initial: st.q0, values: h.map((s) => s.q) });
      diagBox.replaceChildren(timingDiagram({ signals, steps: h.length, mode: "period", edge: st.edge, width: 520, labels: h.map((_, i) => String(i + 1)) }));
    }
  }
  render();
  return card;
}
