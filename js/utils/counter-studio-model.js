// Counter Studio canvas model (counter-studio-model.js) - pure logic, no DOM.
//
// The learner builds the circuit on a free canvas: parts are dragged in from a palette, placed
// anywhere, and wired pin-to-pin. This file holds that "canvas design", its geometry (pin
// positions, wire routes), and an adapter that turns it into the indexed design understood by the
// simulator in counter-studio-sim.js.
//
// Canvas design (saved to localStorage):
//   {
//     parts: [
//       { id: "clk", kind: "CLK", x, y },                                   (always present, one only)
//       { id: "p3", kind: "FF", type: "T"|"JK"|"D"|"SR", edge: "rising"|"falling", bit: 0..3, x, y },
//       { id: "p4", kind: "GATE", type: "NAND", inputs: 2, x, y },
//       { id: "p5", kind: "CONST", value: 0|1, x, y },
//     ],
//     wires: { "<input pin>": "<source>" },  input pins "p3.T", "p3.CK", "p3.PRE", "p4.0" …
//                                             sources  "clk", "p5" (constant), "p3.Q", "p3.QN", "p4" (gate)
//     nextId: number
//   }
// Each flip-flop has a bit number (FF with bit 0 drives Q0 = LSB). Bits are kept contiguous 0..n-1.
// PRE and CLR are active low; when left unwired they read as 1 (inactive), like the "1" ties in
// the textbook figure.
import { FF_DATA_PINS, GATE_TYPES, MAX_FF, MAX_GATES, createsGateLoop } from "./counter-studio-sim.js";

export const MAX_CONST = 6;
export const FF_W = 100;
export const FF_H = 140;
export const STUB = 16;
export const GATE_W = 50;
export const GRID = 10;
const INVERTING = new Set(["NAND", "NOR", "NOT"]);

// ---- design -----------------------------------------------------------------------

export function emptyCanvas() {
  return { parts: [{ id: "clk", kind: "CLK", x: 30, y: 200 }], wires: {}, nextId: 1 };
}

export const ffParts = (cd) => cd.parts.filter((p) => p.kind === "FF").sort((a, b) => a.bit - b.bit);
export const gateParts = (cd) => cd.parts.filter((p) => p.kind === "GATE");
export const getPart = (cd, id) => cd.parts.find((p) => p.id === id);

// Can another part of this kind be added?
export function canAdd(cd, kind) {
  if (kind === "FF") return ffParts(cd).length < MAX_FF;
  if (kind === "GATE") return gateParts(cd).length < MAX_GATES;
  if (kind === "CONST") return cd.parts.filter((p) => p.kind === "CONST").length < MAX_CONST;
  return false;
}

// spec: { kind: "FF", type, edge } | { kind: "GATE", type } | { kind: "CONST", value }
export function addPart(cd, spec, x, y) {
  if (!canAdd(cd, spec.kind)) return null;
  const id = `p${cd.nextId++}`;
  const base = { id, kind: spec.kind, x: snap(x), y: snap(y) };
  let part;
  if (spec.kind === "FF") {
    const used = new Set(ffParts(cd).map((f) => f.bit));
    let bit = 0;
    while (used.has(bit)) bit++;
    part = { ...base, type: spec.type, edge: spec.edge || "falling", bit };
  } else if (spec.kind === "GATE") part = { ...base, type: spec.type, inputs: GATE_TYPES[spec.type].min };
  else part = { ...base, value: spec.value ? 1 : 0 };
  cd.parts.push(part);
  normalizeCanvas(cd);
  return part;
}

export function removePart(cd, id) {
  if (id === "clk") return;
  cd.parts = cd.parts.filter((p) => p.id !== id);
  normalizeCanvas(cd);
}

// Give flip-flop `id` the bit `bit`; the flip-flop that had it takes the old bit (swap).
export function setBit(cd, id, bit) {
  const f = getPart(cd, id);
  const other = ffParts(cd).find((x) => x.bit === bit);
  if (other && other !== f) other.bit = f.bit;
  f.bit = bit;
  normalizeCanvas(cd);
}

export const snap = (v) => Math.round(v / GRID) * GRID;

// Repair after edits / loading: valid parts only, contiguous bits, wires to existing pins only.
export function normalizeCanvas(cd) {
  if (!cd || !Array.isArray(cd.parts)) return emptyCanvas();
  // Parts are repaired IN PLACE (same objects), so references held by the UI stay valid.
  const parts = [];
  let clk = null;
  const seen = new Set();
  for (const p of cd.parts) {
    if (!p || typeof p !== "object" || typeof p.id !== "string" || seen.has(p.id)) continue;
    seen.add(p.id);
    if (!Number.isFinite(p.x)) p.x = 100;
    if (!Number.isFinite(p.y)) p.y = 100;
    if (p.kind === "CLK") {
      if (!clk) {
        p.id = "clk";
        clk = p;
      }
    } else if (p.kind === "FF" && FF_DATA_PINS[p.type]) {
      p.edge = p.edge === "rising" ? "rising" : "falling";
      p.bit = Number(p.bit) || 0;
      parts.push(p);
    } else if (p.kind === "GATE" && GATE_TYPES[p.type]) {
      const sp = GATE_TYPES[p.type];
      p.inputs = Math.max(sp.min, Math.min(sp.max, Number(p.inputs) || sp.min));
      parts.push(p);
    } else if (p.kind === "CONST") {
      p.value = p.value ? 1 : 0;
      parts.push(p);
    }
  }
  const ffs = parts.filter((p) => p.kind === "FF").sort((a, b) => a.bit - b.bit).slice(0, MAX_FF);
  ffs.forEach((f, i) => (f.bit = i));
  const gates = parts.filter((p) => p.kind === "GATE").slice(0, MAX_GATES);
  const consts = parts.filter((p) => p.kind === "CONST").slice(0, MAX_CONST);
  cd.parts = [clk || { id: "clk", kind: "CLK", x: 30, y: 200 }, ...ffs, ...gates, ...consts];
  cd.nextId = Math.max(Number(cd.nextId) || 1, ...cd.parts.map((p) => Number(String(p.id).slice(1)) + 1 || 1));
  const inSet = new Set();
  const srcSet = new Set();
  for (const p of cd.parts) for (const pin of partPins(p)) (pin.dir === "in" ? inSet : srcSet).add(pin.id);
  const wires = {};
  for (const [k, v] of Object.entries(cd.wires || {})) if (inSet.has(k) && srcSet.has(v)) wires[k] = v;
  cd.wires = wires;
  return cd;
}

// ---- geometry ------------------------------------------------------------------------

export const gateHeight = (g) => Math.max(36, g.inputs * 16 + 4);
export const gateBodyW = (g) => (g.type === "NOT" ? 40 : GATE_W);
export const isInverting = (type) => INVERTING.has(type);

export function partSize(p) {
  if (p.kind === "FF") return { w: FF_W, h: FF_H };
  if (p.kind === "GATE") return { w: gateBodyW(p) + (isInverting(p.type) ? 8 : 0), h: gateHeight(p) };
  if (p.kind === "CLK") return { w: 56, h: 40 };
  return { w: 34, h: 28 };
}

// Bounding box including pin stubs (for layout and detours).
export function partBox(p) {
  const { w, h } = partSize(p);
  const padTop = p.kind === "FF" ? STUB + 4 : 14;
  const padBot = p.kind === "FF" ? STUB + 4 : 4;
  return { x1: p.x - STUB, y1: p.y - padTop, x2: p.x + w + STUB, y2: p.y + h + padBot };
}

export function ffPinY(type, name) {
  if (name === "CK") return 70;
  return FF_DATA_PINS[type].indexOf(name) === 0 ? 30 : 110;
}

// All pins of a part with absolute end points. dir: "in" | "out"; side: left | right | top | bottom.
export function partPins(p) {
  const pins = [];
  if (p.kind === "FF") {
    for (const n of FF_DATA_PINS[p.type]) pins.push({ id: `${p.id}.${n}`, part: p.id, name: n, dir: "in", side: "left", x: p.x - STUB, y: p.y + ffPinY(p.type, n) });
    pins.push({ id: `${p.id}.CK`, part: p.id, name: "CK", dir: "in", side: "left", x: p.x - STUB, y: p.y + 70 });
    pins.push({ id: `${p.id}.PRE`, part: p.id, name: "PRE", dir: "in", side: "top", x: p.x + FF_W / 2, y: p.y - STUB, optional: true });
    pins.push({ id: `${p.id}.CLR`, part: p.id, name: "CLR", dir: "in", side: "bottom", x: p.x + FF_W / 2, y: p.y + FF_H + STUB, optional: true });
    pins.push({ id: `${p.id}.Q`, part: p.id, name: "Q", dir: "out", side: "right", x: p.x + FF_W + STUB, y: p.y + 30 });
    pins.push({ id: `${p.id}.QN`, part: p.id, name: "QN", dir: "out", side: "right", x: p.x + FF_W + STUB, y: p.y + 110 });
  } else if (p.kind === "GATE") {
    const H = gateHeight(p);
    for (let j = 0; j < p.inputs; j++) pins.push({ id: `${p.id}.${j}`, part: p.id, name: String(j), dir: "in", side: "left", x: p.x - STUB, y: p.y + (H - (p.inputs - 1) * 16) / 2 + j * 16 });
    pins.push({ id: p.id, part: p.id, name: "out", dir: "out", side: "right", x: p.x + partSize(p).w + 14, y: p.y + H / 2 });
  } else if (p.kind === "CLK") {
    pins.push({ id: "clk", part: "clk", name: "CLK", dir: "out", side: "right", x: p.x + 56 + 14, y: p.y + 20 });
  } else {
    pins.push({ id: p.id, part: p.id, name: String(p.value), dir: "out", side: "right", x: p.x + 34 + 12, y: p.y + 14 });
  }
  return pins;
}

export function allPins(cd) {
  const m = new Map();
  for (const p of cd.parts) for (const pin of partPins(p)) m.set(pin.id, pin);
  return m;
}

// Orthogonal route from a source pin to an input pin. `lane` spreads different nets apart.
export function routeWire(S, T, lane, boxes) {
  const off = ((lane % 5) - 2) * 6;
  const sBox = boxes.get(S.part);
  const tBox = boxes.get(T.part);
  let pts;
  if (T.side === "left") {
    if (T.x - 14 > S.x + 14) {
      // Drop vertically just left of the target pin, so a long wire does not cut through parts in between.
      let mx = T.x - 12 - (lane % 5) * 6;
      mx = Math.max(S.x + 6, Math.min(T.x - 6, mx));
      pts = [[S.x, S.y], [mx, S.y], [mx, T.y], [T.x, T.y]];
    } else {
      const x1 = S.x + 12 + Math.abs(off);
      const x2 = T.x - 12 - Math.abs(off);
      const yd = Math.max(sBox.y2, tBox.y2) + 16 + Math.abs(off) * 2;
      pts = [[S.x, S.y], [x1, S.y], [x1, yd], [x2, yd], [x2, T.y], [T.x, T.y]];
    }
  } else if (T.side === "top") {
    const x1 = S.x + 12 + Math.abs(off);
    const yt = Math.min(T.y - 12 - Math.abs(off), S.y);
    pts = x1 < T.x - 4 && S.y <= T.y - 12
      ? [[S.x, S.y], [T.x, S.y], [T.x, T.y]]
      : [[S.x, S.y], [x1, S.y], [x1, yt], [T.x, yt], [T.x, T.y]];
  } else {
    const x1 = S.x + 12 + Math.abs(off);
    const yb = Math.max(T.y + 12 + Math.abs(off), S.y);
    pts = x1 < T.x - 4 && S.y >= T.y + 12
      ? [[S.x, S.y], [T.x, S.y], [T.x, T.y]]
      : [[S.x, S.y], [x1, S.y], [x1, yb], [T.x, yb], [T.x, T.y]];
  }
  const out = [];
  for (const p of pts) {
    const last = out[out.length - 1];
    if (!last || last[0] !== p[0] || last[1] !== p[1]) out.push(p);
  }
  return out;
}

// Points of a net where 3+ wire arms meet get a dot.
export function junctionDots(segs) {
  const pts = new Map();
  for (const [x1, y1, x2, y2] of segs) {
    pts.set(`${x1},${y1}`, [x1, y1]);
    pts.set(`${x2},${y2}`, [x2, y2]);
  }
  const dots = [];
  for (const [px, py] of pts.values()) {
    const arms = new Set();
    for (const [x1, y1, x2, y2] of segs) {
      if (y1 === y2 && py === y1) {
        const lo = Math.min(x1, x2);
        const hi = Math.max(x1, x2);
        if (px > lo && px <= hi) arms.add("L");
        if (px >= lo && px < hi) arms.add("R");
      } else if (x1 === x2 && px === x1) {
        const lo = Math.min(y1, y2);
        const hi = Math.max(y1, y2);
        if (py > lo && py <= hi) arms.add("U");
        if (py >= lo && py < hi) arms.add("D");
      }
    }
    if (arms.size >= 3) dots.push([px, py]);
  }
  return dots;
}

// Every wire of the design as polylines grouped per source net.
export function wireGeometry(cd) {
  const pins = allPins(cd);
  const boxes = new Map(cd.parts.map((p) => [p.id, partBox(p)]));
  const nets = new Map();
  for (const [pin, src] of Object.entries(cd.wires)) {
    if (!nets.has(src)) nets.set(src, []);
    nets.get(src).push(pin);
  }
  const out = [];
  let lane = 0;
  for (const [src, targets] of nets) {
    const S = pins.get(src);
    const segs = [];
    const wires = [];
    for (const t of targets) {
      const T = pins.get(t);
      if (!S || !T) continue;
      const pts = routeWire(S, T, lane, boxes);
      wires.push({ pin: t, pts });
      for (let k = 1; k < pts.length; k++) segs.push([pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1]]);
    }
    out.push({ src, wires, dots: junctionDots(segs) });
    lane++;
  }
  return out;
}

// Size of the drawing area.
export function worldSize(cd) {
  let w = 1000;
  let h = 520;
  for (const p of cd.parts) {
    const b = partBox(p);
    w = Math.max(w, b.x2 + 140);
    h = Math.max(h, b.y2 + 100);
  }
  return { w: Math.ceil(w), h: Math.ceil(h) };
}

// A free spot for a part added by clicking the palette (no drag).
export function freeSpot(cd, spec) {
  const probe = { ...spec, id: "_", x: 0, y: 0, inputs: spec.kind === "GATE" ? GATE_TYPES[spec.type].min : 0, type: spec.type || "T" };
  const { w, h } = partSize(probe);
  const boxes = cd.parts.map(partBox);
  for (let y = 60; y < 900; y += 40) {
    for (let x = 140; x < 1100; x += 40) {
      const b = { x1: x - STUB - 20, y1: y - 40, x2: x + w + STUB + 20, y2: y + h + 40 };
      if (!boxes.some((o) => o.x1 < b.x2 && o.x2 > b.x1 && o.y1 < b.y2 && o.y2 > b.y1)) return { x, y };
    }
  }
  return { x: 140, y: 60 };
}

// Nearest position to (x, y) where the new part does not overlap another part (used on drop,
// so a part dropped onto CLK or another flip-flop does not end up with coinciding pins).
export function placeNear(cd, spec, x, y) {
  const probe = { ...spec, id: "_", x: 0, y: 0, inputs: spec.kind === "GATE" ? GATE_TYPES[spec.type].min : 0, type: spec.type || "T" };
  const boxes = cd.parts.map(partBox);
  const free = (px, py) => {
    const b = partBox({ ...probe, x: px, y: py });
    return !boxes.some((o) => o.x1 < b.x2 + 10 && o.x2 + 10 > b.x1 && o.y1 < b.y2 + 10 && o.y2 + 10 > b.y1);
  };
  const x0 = Math.max(STUB + 4, snap(x));
  const y0 = Math.max(30, snap(y));
  if (free(x0, y0)) return { x: x0, y: y0 };
  for (let r = 20; r <= 600; r += 20) {
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * 2 * Math.PI;
      const px = Math.max(STUB + 4, snap(x0 + r * Math.cos(a)));
      const py = Math.max(30, snap(y0 + r * Math.sin(a)));
      if (free(px, py)) return { x: px, y: py };
    }
  }
  return { x: x0, y: y0 };
}

// ---- labels ------------------------------------------------------------------------

export const gateNumber = (cd, id) => gateParts(cd).findIndex((g) => g.id === id) + 1;

// Plain-text label of a source or pin, using the names shown on the canvas (FF<bit>, G<n>).
export function srcName(cd, src) {
  if (src === "clk") return "CLK";
  const p = getPart(cd, src.split(".")[0]);
  if (!p) return src;
  if (p.kind === "CONST") return `hằng ${p.value}`;
  if (p.kind === "GATE") return `G${gateNumber(cd, p.id)} (${p.type})`;
  return src.endsWith(".QN") ? `Q̄${p.bit}` : `Q${p.bit}`;
}

export function pinName(cd, pinId) {
  const [pid, name] = pinId.split(".");
  const p = getPart(cd, pid);
  if (!p) return pinId;
  if (p.kind === "GATE") return `G${gateNumber(cd, p.id)} · vào ${Number(name) + 1}`;
  if (p.kind === "FF") return `${name === "PRE" ? "P̄R̄Ē" : name === "CLR" ? "C̄L̄R̄" : name}${p.bit}`;
  return pinId;
}

// ---- connections ---------------------------------------------------------------------

// Decide what connecting pin a to pin b means. Returns { pin, src } or { error }.
export function resolveConnection(cd, a, b) {
  const pins = allPins(cd);
  const A = pins.get(a);
  const B = pins.get(b);
  if (!A || !B) return { error: "Chân không tồn tại." };
  if (A.dir === B.dir) {
    return { error: A.dir === "out" ? "Không nối hai ngõ ra với nhau: hai ngõ ra cùng “lái” một dây sẽ xung đột." : "Hai chân ngõ vào không tự tạo ra tín hiệu – hãy nối ngõ vào với một ngõ ra (CLK, hằng số, Q, Q̄ hoặc ngõ ra cổng)." };
  }
  const pin = A.dir === "in" ? A : B;
  const src = A.dir === "out" ? A : B;
  if (pin.part === src.part && getPart(cd, pin.part).kind === "GATE") return { error: "Không nối ngõ ra của cổng vào chính ngõ vào của nó." };
  const eng = toEngine(cd);
  const ePin = eng.pinToEngine(pin.id);
  const eSrc = eng.srcToEngine(src.id);
  if (ePin && eSrc && createsGateLoop(eng.d, ePin, eSrc)) return { error: "Dây này tạo vòng kín chỉ gồm cổng logic (không qua flip-flop)." };
  return { pin: pin.id, src: src.id };
}

// ---- adapter to the simulator ----------------------------------------------------------

// Returns { d, n, pinToEngine(id), srcToEngine(id), pinFromEngine(id) }.
// Unwired PRE / CLR become "1".
export function toEngine(cd) {
  const ffs = ffParts(cd);
  const gates = gateParts(cd);
  const n = ffs.length;
  const ffIdx = new Map(ffs.map((f, i) => [f.id, i]));
  const gateNum = new Map(gates.map((g, k) => [g.id, k + 1]));
  const parts = new Map(cd.parts.map((p) => [p.id, p]));
  const srcToEngine = (s) => {
    if (s === "clk") return "CLK";
    const [pid, port] = s.split(".");
    const p = parts.get(pid);
    if (!p) return null;
    if (p.kind === "CONST") return String(p.value);
    if (p.kind === "GATE") return `G${gateNum.get(pid)}`;
    if (p.kind === "FF") return `F${ffIdx.get(pid)}.${port}`;
    return null;
  };
  const pinToEngine = (pin) => {
    const [pid, port] = pin.split(".");
    const p = parts.get(pid);
    if (!p) return null;
    if (p.kind === "FF") return `F${ffIdx.get(pid)}.${port}`;
    if (p.kind === "GATE") return `G${gateNum.get(pid)}.${port}`;
    return null;
  };
  const pinFromEngine = (e) => {
    let m = e.match(/^F(\d)\.(\w+)$/);
    if (m) return ffs[Number(m[1])] ? `${ffs[Number(m[1])].id}.${m[2]}` : null;
    m = e.match(/^G(\d+)\.(\d+)$/);
    if (m) return gates[Number(m[1]) - 1] ? `${gates[Number(m[1]) - 1].id}.${m[2]}` : null;
    return null;
  };
  const wires = {};
  for (const [pin, src] of Object.entries(cd.wires)) {
    const ep = pinToEngine(pin);
    const es = srcToEngine(src);
    if (ep && es) wires[ep] = es;
  }
  for (let i = 0; i < n; i++) {
    if (!wires[`F${i}.PRE`]) wires[`F${i}.PRE`] = "1";
    if (!wires[`F${i}.CLR`]) wires[`F${i}.CLR`] = "1";
  }
  const engineFfs = Array.from({ length: MAX_FF }, (_, i) => (ffs[i] ? { type: ffs[i].type, edge: ffs[i].edge } : { type: "T", edge: "falling" }));
  const d = {
    n: Math.max(1, n),
    ffs: engineFfs,
    gates: gates.map((g, k) => ({ id: k + 1, type: g.type, inputs: g.inputs })),
    wires,
    nextGateId: gates.length + 1,
  };
  return { d, n, pinToEngine, srcToEngine, pinFromEngine };
}

// ---- reference example ------------------------------------------------------------------

// The textbook topology: 4 T flip-flops (falling edge) in a ripple chain, T tied to 1.
export function exampleCanvas() {
  const cd = emptyCanvas();
  cd.parts[0].x = 20;
  cd.parts[0].y = 160;
  const one = addPart(cd, { kind: "CONST", value: 1 }, 30, 50);
  let prev = null;
  for (let i = 0; i < 4; i++) {
    const f = addPart(cd, { kind: "FF", type: "T", edge: "falling" }, 150 + i * 190, 110);
    cd.wires[`${f.id}.T`] = one.id;
    cd.wires[`${f.id}.CK`] = prev ? `${prev.id}.Q` : "clk";
    prev = f;
  }
  return normalizeCanvas(cd);
}
