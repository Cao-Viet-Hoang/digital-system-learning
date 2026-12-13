// DAC / ADC calculations and the code-to-voltage plot (dac-adc.js).
// Spec owner: docs/outlines/C13-C14.md section "(1) Helper dùng chung" (group C13-C14).
// This file currently holds ONLY what chapter 13 (DAC, lessons 95-100) needs; the ADC functions
// (quantize, rampConvert, sarConvert, dualSlope, flashConvert) are added by chapter 14.
//
// Part 1 = pure maths (no DOM, loads in node). Part 2 = staircasePlot (touches `document` only when called).
//
// Conventions (see the terminology table of the outline):
//   - `code` is the decimal value N of the binary code; `bits` = n.
//   - SS (step) is always a positive magnitude; the sign of an inverting circuit is written in V_a.
//   - Resistances in ohm, voltages in volt, currents in ampere (use formatSI of units.js to show them).
//
// API (maths):
//   bitWeights(bits, ss = 1)                        -> [2^(n-1)*ss, ..., ss]   (MSB first)
//   dacOutput(code, ss)                             -> code * ss
//   dacFullScale(bits, ss)                          -> (2^n - 1) * ss           (FS)
//   dacResolutionPct(bits)                          -> 100 / (2^n - 1)          (SS / FS in %)
//   codeForVoltage(v, ss, bits)                     -> { code, error }          (nearest code, clamped)
//   r2rOutput(code, bits, vref, rfOverR = 1)        -> -code * rfOverR * vref / 2^n
//   r2rContributions(code, bits, vref, rfOverR = 1) -> [{ bit, on, v }]         (MSB first, superposition table)
//   r2rTheveninSteps(bits, vref, r = 1)             -> [{ node, v, r, kind }]   (code 0...01 reduction, Fig 13-4)
//   weightedOutput(code, bits, vref, rOhm, rfOhm)   -> -code * rf * vref / (2^(n-1) * r)
//   weightedBranches(code, bits, vref, rOhm)        -> [{ bit, r, on, i }]      (MSB first; i = branch current)
//   mc1408Output(code, { vref, r14, rf })           -> { iref, io, va }         (va = io * rf, positive; rf optional)
//   bipolarOutput(code, { vref, r14, r4, rf })      -> { io, is, va }           (va = (io - is) * rf)
//   bipolarZeroCode(r14, r4)                        -> 256 * r14 / r4           (code where V_a = 0, may be fractional)
//   sawtooth(bits, fck)                             -> { levels, tStep, period, freq }
//   dacTransfer(bits, faults)                       -> [v for every code 0 .. 2^n - 1]
//        faults = { offsetLsb = 0, gain = 1, stuckBits = [], ss = 1, saturate = true }
//        stuckBits: bit indexes (0 = LSB) that read 0 forever; use { bit, value } objects to stick at 1.
//        v = gain * (code' * ss) + offsetLsb * ss, then clamped at the ideal FS when `saturate`.
//   lsbSize(vScale, bits)                           -> vScale / 2^n             (C13-L6 convention: V_scale = FS + 1 LSB)
//   dacErrors(vErr, vScale, bits)                   -> { volts, lsb, pct }      (offset / gain error in LSB and % of scale)
//   monotonicBreaks(values)                         -> indexes i with values[i] < values[i-1]
//   isMonotonic(values)                             -> boolean
//   settlingRate(tSettle)                           -> 1 / tSettle (max update rate in Hz)
//   relativeAccuracyPct(bits, lsbFraction = 0.5)    -> lsbFraction / 2^n * 100
// API (drawing):
//   staircasePlot(svg, points, opts)                -> { X(x), Y(y), plot: { x, y, w, h }, points: [{ x, y }] }

import { COLORS } from "./colors.js";
import { formatSI } from "./units.js";

const EPS = 1e-9;
const pow2 = (n) => 2 ** n;

// ---------------------------------------------------------------- ideal DAC

// Weights of the bits, MSB first: bitWeights(4, 0.5) -> [4, 2, 1, 0.5].
export function bitWeights(bits, ss = 1) {
  return Array.from({ length: bits }, (_, i) => pow2(bits - 1 - i) * ss);
}

// Ideal output magnitude: V = N * SS (positive; the caller adds the minus sign of an inverting circuit).
export function dacOutput(code, ss) {
  return code * ss;
}

// Full scale = largest output = (2^n - 1) * SS.
export function dacFullScale(bits, ss) {
  return (pow2(bits) - 1) * ss;
}

// SS / FS in percent = 100 / (2^n - 1).
export function dacResolutionPct(bits) {
  return 100 / (pow2(bits) - 1);
}

// Inverse problem: nearest code to a wanted voltage magnitude. { code, error } with error = dacOutput(code) - v.
export function codeForVoltage(v, ss, bits) {
  const max = pow2(bits) - 1;
  // EPS keeps exact halves from being lost to float noise (ties round up).
  const code = Math.max(0, Math.min(max, Math.round(v / ss + EPS)));
  return { code, error: code * ss - v };
}

// ---------------------------------------------------------------- R/2R ladder

// Output of the R/2R DAC with inverting op-amp: -N * (RF/R) * VREF / 2^n.
export function r2rOutput(code, bits, vref, rfOverR = 1) {
  return (-code * rfOverR * vref) / pow2(bits);
}

// Superposition table: each bit alone contributes -(RF/R) * VREF / 2^(k+1) (k = distance from the MSB).
// Returns MSB first: { bit: index (n-1 ... 0), on, v } where v is the contribution (0 when the bit is 0).
export function r2rContributions(code, bits, vref, rfOverR = 1) {
  const out = [];
  for (let i = bits - 1; i >= 0; i--) {
    const on = ((code >> i) & 1) === 1;
    out.push({ bit: i, on, v: on ? (-rfOverR * vref) / pow2(bits - i) : 0 });
  }
  return out;
}

// Thevenin reduction of the ladder seen from the LSB (code 0...01, all other bits on ground), Fig 13-4.
// r is in units of R (default 1). Steps: for each ladder node (n-1 of them) "source + series R" then "plus R",
// Each step is an equivalent source v in series with resistance r (in units of R). kind "node": the 2R to
// ground at nodes A, B, C... halves v and leaves series R; kind "series": the next R of the ladder makes it 2R.
// The last "series" step is what flows into the virtual ground (4 bits, 8 V: 4 V+R, 4 V+2R, 2 V+R, 2 V+2R, 1 V+R, 1 V+2R).
export function r2rTheveninSteps(bits, vref, r = 1) {
  const steps = [];
  let v = vref;
  for (let k = 0; k < bits - 1; k++) {
    v /= 2;
    steps.push({ node: String.fromCharCode(65 + k), v, r, kind: "node" });
    steps.push({ node: String.fromCharCode(65 + k), v, r: 2 * r, kind: "series" });
  }
  return steps;
}

// ---------------------------------------------------------------- binary-weighted resistors

// -N * RF * VREF / (2^(n-1) * R).
export function weightedOutput(code, bits, vref, rOhm, rfOhm) {
  return (-code * rfOhm * vref) / (pow2(bits - 1) * rOhm);
}

// Branch currents when the bit is 1: MSB has R, then 2R, 4R ... ; i is the actual current (0 when bit = 0).
export function weightedBranches(code, bits, vref, rOhm) {
  const out = [];
  for (let i = bits - 1; i >= 0; i--) {
    const r = pow2(bits - 1 - i) * rOhm;
    const on = ((code >> i) & 1) === 1;
    out.push({ bit: i, r, on, i: on ? vref / r : 0 });
  }
  return out;
}

// ---------------------------------------------------------------- MC1408

// I_REF = V_REF+ / R14; I_O = I_REF * N / 256; V_a = I_O * R_F (positive, as Fig 13-7). rf is optional.
export function mc1408Output(code, { vref, r14, rf } = {}) {
  const iref = vref / r14;
  const io = (iref * code) / 256;
  return { iref, io, va: rf == null ? NaN : io * rf };
}

// Bipolar: I_S = V_REF+ / R4; V_a = (I_O - I_S) * R_F.
export function bipolarOutput(code, { vref, r14, r4, rf } = {}) {
  const { io } = mc1408Output(code, { vref, r14, rf });
  const is = vref / r4;
  return { io, is, va: (io - is) * rf };
}

// Code at which I_O = I_S, i.e. V_a = 0: N = 256 * R14 / R4 (128 when R4 = 2*R14; not always an integer).
export function bipolarZeroCode(r14, r4) {
  return (256 * r14) / r4;
}

// Counter + DAC sawtooth: 2^n steps per period, each lasting one clock period.
export function sawtooth(bits, fck) {
  const levels = pow2(bits);
  const tStep = 1 / fck;
  return { levels, tStep, period: levels * tStep, freq: fck / levels };
}

// ---------------------------------------------------------------- imperfect DAC (C13-L6)

// Transfer curve for every code. faults = { offsetLsb, gain, stuckBits, ss, saturate }.
//   stuckBits: [0, 2] (bit stays 0) or [{ bit: 1, value: 1 }] (bit stays at value).
//   The output of a broken-bit DAC is built from the bits that really act, so b1 open in a 3-bit DAC
//   gives 0, 1, 0, 1, 4, 5, 4, 5 (non-monotonic).
//   gain scales the slope; offsetLsb shifts every level; with saturate (default) the result never
//   exceeds the ideal FS (a too-high gain flattens the top codes, Fig 13-12).
export function dacTransfer(bits, faults = {}) {
  const { offsetLsb = 0, gain = 1, stuckBits = [], ss = 1, saturate = true } = faults || {};
  const stuck = new Map();
  for (const s of stuckBits || []) {
    if (typeof s === "number") stuck.set(s, 0);
    else if (s && Number.isInteger(s.bit)) stuck.set(s.bit, s.value ? 1 : 0);
  }
  const fs = dacFullScale(bits, ss);
  const out = [];
  for (let code = 0; code < pow2(bits); code++) {
    let eff = code;
    for (const [bit, value] of stuck) eff = value ? eff | (1 << bit) : eff & ~(1 << bit);
    let v = gain * eff * ss + offsetLsb * ss;
    if (saturate && v > fs) v = fs;
    out.push(v);
  }
  return out;
}

// 1 LSB = V_scale / 2^n (convention of C13-L6: the range is 0 ... V_scale - 1 LSB).
export function lsbSize(vScale, bits) {
  return vScale / pow2(bits);
}

// Offset / gain error as { volts, lsb, pct }: lsb = volts / 1 LSB, pct = volts / V_scale * 100.
export function dacErrors(vErr, vScale, bits) {
  return { volts: vErr, lsb: vErr / lsbSize(vScale, bits), pct: (vErr / vScale) * 100 };
}

// Indexes i (codes) at which the output fell compared with the previous code.
export function monotonicBreaks(values) {
  const out = [];
  for (let i = 1; i < values.length; i++) if (values[i] < values[i - 1] - EPS) out.push(i);
  return out;
}

export function isMonotonic(values) {
  return monotonicBreaks(values).length === 0;
}

// Maximum code update rate from the settling time (s -> Hz).
export function settlingRate(tSettle) {
  return 1 / tSettle;
}

// Relative accuracy of +-1/2 LSB as % of the scale: 0.5 / 2^n * 100 (8 bit: 0,195 %).
export function relativeAccuracyPct(bits, lsbFraction = 0.5) {
  return (lsbFraction / pow2(bits)) * 100;
}

// ---------------------------------------------------------------- staircasePlot (drawing)

const NS = "http://www.w3.org/2000/svg";

function sv(tag, attrs, parent) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

function label(parent, x, y, str, { size = 10, anchor = "middle", fill = COLORS.text2, weight = "400" } = {}) {
  const t = sv("text", { x, y, "font-size": size, "font-family": "Inter, sans-serif", "font-weight": weight, fill, "text-anchor": anchor }, parent);
  t.textContent = String(str);
  t.style.pointerEvents = "none";
  return t;
}

// "Nice" tick values between lo and hi (about `count` of them).
function niceTicks(lo, hi, count) {
  const span = hi - lo || 1;
  const raw = span / Math.max(1, count);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const f = raw / mag;
  const step = (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * mag;
  const out = [];
  for (let v = Math.ceil(lo / step - EPS) * step; v <= hi + step * EPS; v += step) out.push(Number(v.toPrecision(12)));
  return out;
}

// Voltage-versus-code plot: axes, grid, staircase, dots, horizontal reference lines.
// staircasePlot(svg, points, opts) -> { X, Y, plot, points }
//   points: [{ x, y, color?, label? }] or [[x, y], ...]; x = code (or pulse number), y = voltage.
//   opts:
//     x, y, width, height   outer rectangle inside the svg (default 0, 0, 320, 200); margins are inside it
//     xMin, xMax, yMin, yMax  data range (default: x from first to last point (+1 for the last step), y with 8 % head room)
//     mode        "step" (default: each value holds until the next x, last one for 1 unit), "points" (dots only),
//                 "line" (straight segments), "both" (staircase + dots)
//     ideal       [{ x, y }] drawn as a dashed grey line behind (ideal characteristic)
//     refLines    [{ v, label, color }] dashed horizontal lines (V_in, FS, 0 V, quantisation levels)
//     highlight   index (or array of indexes) of points drawn bigger in COLORS.logic1; marked = same as `highlight`
//     markIndexes (alias) | flagged: indexes drawn in COLORS.error (e.g. non-monotonic codes)
//     color       staircase color (default COLORS.skyDeep)
//     xTicks, yTicks  approximate tick counts (default 8, 5); xTickLabel(x) / yTickLabel(y) formatters;
//     unit        unit for the default y labels via formatSI (default "V"); digits (default 3)
//     xLabel, yLabel  axis titles; margin { l, r, t, b }
//     grid        false to hide the grid
// Returns the scale functions so a widget can add more marks (X(code), Y(volt)).
export function staircasePlot(svg, points, opts = {}) {
  const pts = (points || [])
    .map((p) => (Array.isArray(p) ? { x: p[0], y: p[1] } : p))
    .filter((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y));
  const ox = opts.x || 0;
  const oy = opts.y || 0;
  const W = opts.width > 0 ? opts.width : 320;
  const H = opts.height > 0 ? opts.height : 200;
  const m = { l: 46, r: 12, t: 10, b: 30, ...(opts.margin || {}) };
  const plot = { x: ox + m.l, y: oy + m.t, w: Math.max(10, W - m.l - m.r), h: Math.max(10, H - m.t - m.b) };

  const xs = pts.map((p) => p.x);
  const ys = pts.concat(opts.ideal || []).map((p) => p.y);
  const refs = (opts.refLines || []).filter((r) => r && Number.isFinite(r.v));
  const allY = ys.concat(refs.map((r) => r.v));
  const mode = opts.mode || "step";
  const xMin = Number.isFinite(opts.xMin) ? opts.xMin : xs.length ? Math.min(...xs) : 0;
  const xMax = Number.isFinite(opts.xMax) ? opts.xMax : xs.length ? Math.max(...xs) + (mode === "step" || mode === "both" ? 1 : 0) : 1;
  let yMin = Number.isFinite(opts.yMin) ? opts.yMin : Math.min(0, ...allY);
  let yMax = Number.isFinite(opts.yMax) ? opts.yMax : Math.max(0, ...allY) * 1.08;
  if (!(yMax > yMin)) yMax = yMin + 1;
  const xr = xMax > xMin ? xMax - xMin : 1;
  const X = (x) => plot.x + ((x - xMin) / xr) * plot.w;
  const Y = (y) => plot.y + plot.h - ((Math.max(yMin, Math.min(yMax, y)) - yMin) / (yMax - yMin)) * plot.h;

  const g = sv("g", {}, svg);
  sv("rect", { x: plot.x, y: plot.y, width: plot.w, height: plot.h, fill: COLORS.surface, stroke: COLORS.borderStrong, "stroke-width": 1 }, g);

  // Grid + tick labels.
  const unit = opts.unit == null ? "V" : opts.unit;
  const digits = opts.digits || 3;
  const yFmt = opts.yTickLabel || ((v) => formatSI(v, unit, digits));
  const xFmt = opts.xTickLabel || ((v) => String(v));
  const showGrid = opts.grid !== false;
  for (const t of niceTicks(yMin, yMax, opts.yTicks || 5)) {
    const yy = Y(t);
    if (showGrid) sv("line", { x1: plot.x, x2: plot.x + plot.w, y1: yy, y2: yy, stroke: COLORS.border, "stroke-width": 1 }, g);
    label(g, plot.x - 5, yy + 3.5, yFmt(t), { anchor: "end" });
  }
  for (const t of niceTicks(xMin, xMax, opts.xTicks || 8)) {
    const xx = X(t);
    if (showGrid) sv("line", { x1: xx, x2: xx, y1: plot.y, y2: plot.y + plot.h, stroke: COLORS.border, "stroke-width": 1 }, g);
    label(g, xx, plot.y + plot.h + 13, xFmt(t));
  }
  // Axes (the 0 V line is emphasised when it lies inside the range).
  if (yMin < 0 && yMax > 0) sv("line", { x1: plot.x, x2: plot.x + plot.w, y1: Y(0), y2: Y(0), stroke: COLORS.text3, "stroke-width": 1.4 }, g);
  if (opts.xLabel) label(g, plot.x + plot.w / 2, oy + H - 3, opts.xLabel, { size: 11 });
  if (opts.yLabel) {
    const t = label(g, ox + 10, plot.y + plot.h / 2, opts.yLabel, { size: 11 });
    t.setAttribute("transform", `rotate(-90 ${ox + 10} ${plot.y + plot.h / 2})`);
  }

  // Reference lines (behind the data).
  for (const r of refs) {
    const yy = Y(r.v);
    sv("line", { x1: plot.x, x2: plot.x + plot.w, y1: yy, y2: yy, stroke: r.color || COLORS.text3, "stroke-width": 1.3, "stroke-dasharray": "5 4" }, g);
    if (r.label != null) label(g, plot.x + plot.w - 3, yy - 3, r.label, { size: 10, anchor: "end", fill: r.color || COLORS.text2, weight: "600" });
  }

  // Ideal characteristic (dashed).
  if (opts.ideal && opts.ideal.length) {
    const d = opts.ideal.map((p, i) => `${i ? "L" : "M"}${X(p.x).toFixed(2)} ${Y(p.y).toFixed(2)}`).join(" ");
    sv("path", { d, fill: "none", stroke: COLORS.text3, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
  }

  // Data trace.
  const color = opts.color || COLORS.skyDeep;
  const sorted = pts.slice().sort((a, b) => a.x - b.x);
  if (sorted.length && mode !== "points") {
    let d = "";
    if (mode === "line") {
      d = sorted.map((p, i) => `${i ? "L" : "M"}${X(p.x).toFixed(2)} ${Y(p.y).toFixed(2)}`).join(" ");
    } else {
      sorted.forEach((p, i) => {
        const next = i + 1 < sorted.length ? sorted[i + 1].x : Math.min(xMax, p.x + 1);
        d += `${i ? " L" : "M"}${X(p.x).toFixed(2)} ${Y(p.y).toFixed(2)} L${X(next).toFixed(2)} ${Y(p.y).toFixed(2)}`;
      });
    }
    sv("path", { d, fill: "none", stroke: color, "stroke-width": 2.4, "stroke-linejoin": "round", "stroke-linecap": "round" }, g);
  }
  // Dots.
  const hi = new Set([].concat(opts.highlight == null ? [] : opts.highlight));
  const flagged = new Set([].concat(opts.flagged || opts.markIndexes || []));
  const outPts = [];
  pts.forEach((p, i) => {
    const cx = X(p.x);
    const cy = Y(p.y);
    outPts.push({ x: cx, y: cy });
    if (mode === "step" || mode === "line") {
      if (!hi.has(i) && !flagged.has(i)) return;
    }
    const isHi = hi.has(i);
    const isFlag = flagged.has(i);
    sv("circle", {
      cx,
      cy,
      r: isHi || isFlag ? 6 : 3.6,
      fill: isFlag ? COLORS.error : isHi ? COLORS.logic1 : p.color || color,
      stroke: COLORS.surface,
      "stroke-width": 1.5,
    }, g);
    if (p.label != null) label(g, cx, cy - 9, p.label, { size: 10, fill: COLORS.text });
  });
  return { X, Y, plot, points: outPts };
}
