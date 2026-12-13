// SVG symbols for analog / electronic circuits (analog-svg.js).
// Spec owner: docs/outlines/C13-C14.md section "js/utils/analog-svg.js"; extra requests of C10-C11
// in docs/outlines/C10-C11.md section "(1)". Signatures are fixed; drawSwitch and drawIC were added for
// C13; drawOnOffSwitch is still to be added by C10-C11 without changing the existing functions.
//
// Style follows gates.js: functions append to the given <svg>, colors come from COLORS, and
// connection points are returned in absolute SVG coordinates. Every `label` may be rich text
// ("R<sub>1</sub>", "V<sub>CC</sub>", ov("Q")), rendered by svgText of waveform.js.
//
// API:
//   drawResistor(svg, x1, y1, x2, y2, label, { stroke, strokeWidth })      -> { a, b, mid }
//   drawCapacitor(svg, x1, y1, x2, y2, label, { stroke, strokeWidth, polarized }) -> { a, b, mid }
//   drawGround(svg, x, y, { stroke, label })                                -> { x, y }
//   drawSource(svg, x, y, label, { stroke })                                -> { x, y }
//   drawMosSwitch(svg, x, y, { type, on, label, colorOn, showState })       -> { gate, drain, source }
//   drawDiode(svg, x, y, { direction, label, on, colorOn, length })         -> { anode, cathode }
//   drawOpAmp(svg, x, y, { size, plusOnTop, labels: { plus, minus, out }, label, stroke })
//                                                                           -> { plus, minus, out }
//   drawBlock(svg, x, y, w, h, label, { fill, stroke, fontSize, pins: [{ name, side, at }] })
//            -> { x, y, w, h, center, left, right, top, bottom, pins: { [name]: { x, y } } }
//   drawSwitch(svg, x, y, state, { labels: [top, bottom], label, colorOn, colorOff })
//            -> { common, top, bottom }   two-position switch (V_REF / ground of a DAC, V_in / −V_REF of the ADC)
//   drawIC(svg, x, y, pins: [{ num, name, side }], { w, pitch, stub, label, fill, stroke, highlight })
//            -> { x, y, w, h, pins: { [num]: { x, y, side } } }   IC package with numbered pins (MC1408)
//   drawSchmittMark(svg, cx, cy, { size, stroke })                          -> void
//   labelWidth(str, size = 12)                                              -> px estimate
// Points are { x, y }.
import { COLORS } from "./colors.js";
import { svgText, richLength } from "./waveform.js";

const NS = "http://www.w3.org/2000/svg";
const RICH_RE = /<\/?(sub|sup|span|b|strong)\b/i;

function node(tag, attrs, parent) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

function text(parent, x, y, str, { size = 12, anchor = "middle", fill = COLORS.text2, weight = "400" } = {}) {
  // Rich labels ("R<sub>1</sub>", ov("Q")) go through svgText; plain strings are drawn as before.
  if (typeof str === "string" && RICH_RE.test(str)) return svgText(parent, x, y, str, { size, anchor, fill, weight });
  const t = node(
    "text",
    { x, y, "font-size": size, "font-family": "Inter, sans-serif", "font-weight": weight, fill, "text-anchor": anchor },
    parent,
  );
  t.textContent = String(str);
  t.style.pointerEvents = "none";
  return t;
}

// Resistor drawn between two points (zig-zag body in the middle, straight leads at both ends).
// drawResistor(svg, x1, y1, x2, y2, label) -> { a: {x, y}, b: {x, y}, mid: {x, y} }
// Optional 6th argument opts: { stroke, strokeWidth }.
// The label goes above a horizontal resistor and to the right of a vertical one.
export function drawResistor(svg, x1, y1, x2, y2, label, opts = {}) {
  const stroke = opts.stroke || COLORS.text;
  const sw = opts.strokeWidth || 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const g = node("g", { transform: `translate(${x1},${y1}) rotate(${ang})` }, svg);
  const body = Math.min(len * 0.6, 48);
  const lead = (len - body) / 2;
  const peaks = 6;
  const step = body / peaks;
  let d = `M0 0 L${lead} 0`;
  for (let i = 0; i < peaks; i++) {
    const xm = lead + step * (i + 0.5);
    d += ` L${xm} ${i % 2 === 0 ? -7 : 7}`;
  }
  d += ` L${lead + body} 0 L${len} 0`;
  node("path", { d, fill: "none", stroke, "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
  const mid = { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
  if (label) {
    if (Math.abs(dx) >= Math.abs(dy)) text(svg, mid.x, mid.y - 13, label);
    else text(svg, mid.x + 13, mid.y + 4, label, { anchor: "start" });
  }
  return { a: { x: x1, y: y1 }, b: { x: x2, y: y2 }, mid };
}

// Ground symbol hanging from (x, y): short lead down, then three shrinking bars.
// drawGround(svg, x, y, opts) -> { x, y } (the connection point = (x, y)). opts: { stroke, label }
export function drawGround(svg, x, y, opts = {}) {
  const stroke = opts.stroke || COLORS.text;
  const g = node("g", {}, svg);
  const line = (x1, y1, x2, y2) =>
    node("line", { x1, y1, x2, y2, stroke, "stroke-width": 2, "stroke-linecap": "round" }, g);
  line(x, y, x, y + 8);
  line(x - 11, y + 8, x + 11, y + 8);
  line(x - 7, y + 12, x + 7, y + 12);
  line(x - 3, y + 16, x + 3, y + 16);
  if (opts.label) text(g, x, y + 30, opts.label, { size: 11 });
  return { x, y };
}

// MOSFET drawn as a switch (vertical device, gate on the left).
// drawMosSwitch(svg, x, y, { type, on, label, colorOn, showState }) -> { gate, drain, source }
//   (x, y) = centre of the channel.
//   type: "n" | "p" (also accepts "nmos" | "pmos", the spelling used in C13-C14.md).
//         n-channel conducts when gate = 1; p-channel (small bubble at the gate) when gate = 0.
//         The caller decides `on` from the gate level - this function only draws.
//   on:   true  -> solid channel in colorOn (default COLORS.logic1) and a current arrow through it;
//         false -> pale dashed channel, no current.
//   label: optional name (e.g. "Q1") drawn left of the symbol; showState: also write ON / OFF under it.
// Terminals (absolute coordinates, all on the right or left edge so wires can be routed):
//   nmos: drain at the top, source at the bottom (drain toward VDD / output, source toward GND).
//   pmos: source at the top (toward VDD), drain at the bottom (toward output) - as drawn in CMOS gates.
//   gate: the left end of the gate lead.
export function drawMosSwitch(svg, x, y, opts = {}) {
  const kind = String(opts.type || "n").toLowerCase();
  const isP = kind === "p" || kind === "pmos";
  const on = !!opts.on;
  const stroke = COLORS.text;
  const chColor = on ? opts.colorOn || COLORS.logic1 : COLORS.borderStrong;
  const g = node("g", {}, svg);
  const line = (x1, y1, x2, y2, extra = {}) =>
    node("line", { x1, y1, x2, y2, stroke, "stroke-width": 2, "stroke-linecap": "round", ...extra }, g);

  const half = 14; // half height of plate and channel
  const plateX = x - 8;
  const chanX = x;
  const termX = x + 14;
  const topY = y - 32;
  const botY = y + 32;

  // Gate lead + plate (+ bubble for p-channel).
  const gate = { x: x - 28, y };
  const leadEnd = isP ? plateX - 7 : plateX;
  line(gate.x, y, leadEnd, y);
  if (isP) node("circle", { cx: plateX - 3.5, cy: y, r: 3.5, fill: COLORS.surface, stroke, "stroke-width": 1.8 }, g);
  line(plateX, y - half, plateX, y + half);

  // Channel (the "switch contact").
  node(
    "line",
    {
      x1: chanX,
      y1: y - half,
      x2: chanX,
      y2: y + half,
      stroke: chColor,
      "stroke-width": on ? 4 : 2.5,
      "stroke-linecap": "round",
      "stroke-dasharray": on ? null : "3 3",
    },
    g,
  );

  // Terminals: horizontal stub from each channel end, then straight to the top / bottom point.
  line(chanX, y - half, termX, y - half, { stroke: on ? chColor : stroke });
  line(termX, y - half, termX, topY, { stroke: on ? chColor : stroke });
  line(chanX, y + half, termX, y + half, { stroke: on ? chColor : stroke });
  line(termX, y + half, termX, botY, { stroke: on ? chColor : stroke });

  // Current arrow (top -> bottom) when the switch conducts.
  if (on) {
    const ay = y + half + 8;
    node("path", { d: `M${termX - 4} ${ay - 5} L${termX} ${ay + 2} L${termX + 4} ${ay - 5}`, fill: "none", stroke: chColor, "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
  }

  if (opts.label) text(g, x - 14, y - half - 6, opts.label, { size: 12, weight: "600", fill: COLORS.text });
  if (opts.showState) {
    text(g, x + 2, y + half + 30, on ? "ON" : "OFF", { size: 11, weight: "700", fill: on ? COLORS.text : COLORS.text3 });
  }

  const top = { x: termX, y: topY };
  const bottom = { x: termX, y: botY };
  return isP ? { gate, source: top, drain: bottom } : { gate, drain: top, source: bottom };
}

// Capacitor drawn between two points (two parallel plates in the middle, leads to both ends).
// drawCapacitor(svg, x1, y1, x2, y2, label, opts) -> { a: {x, y}, b: {x, y}, mid: {x, y} }
//   opts: { stroke, strokeWidth, polarized } - polarized: the plate on the b side is curved and a
//   small "+" is written next to the a-side plate (electrolytic capacitor).
// Label placement as drawResistor (above a horizontal capacitor, right of a vertical one).
// Typical use: vertical timing capacitor from a node down to ground:
//   const c = drawCapacitor(svg, 200, 120, 200, 180, "C"); drawGround(svg, c.b.x, c.b.y);
export function drawCapacitor(svg, x1, y1, x2, y2, label, opts = {}) {
  const stroke = opts.stroke || COLORS.text;
  const sw = opts.strokeWidth || 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const g = node("g", { transform: `translate(${x1},${y1}) rotate(${ang})` }, svg);
  const gap = Math.min(8, len / 3);
  const p1 = (len - gap) / 2;
  const p2 = (len + gap) / 2;
  const half = 11;
  const attrs = { stroke, "stroke-width": sw, "stroke-linecap": "round", fill: "none" };
  node("line", { x1: 0, y1: 0, x2: p1, y2: 0, ...attrs }, g);
  node("line", { x1: p2, y1: 0, x2: len, y2: 0, ...attrs }, g);
  node("line", { x1: p1, y1: -half, x2: p1, y2: half, ...attrs, "stroke-width": sw + 0.6 }, g);
  if (opts.polarized) {
    node("path", { d: `M${p2 + 3} ${-half} Q${p2 - 2} 0 ${p2 + 3} ${half}`, ...attrs, "stroke-width": sw + 0.6 }, g);
    node("path", { d: `M${p1 - 9} -9 h6 M${p1 - 6} -12 v6`, ...attrs, "stroke-width": 1.4 }, g);
  } else {
    node("line", { x1: p2, y1: -half, x2: p2, y2: half, ...attrs, "stroke-width": sw + 0.6 }, g);
  }
  const mid = { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
  if (label) {
    if (Math.abs(dx) >= Math.abs(dy)) text(svg, mid.x, mid.y - 17, label);
    else text(svg, mid.x + 17, mid.y + 4, label, { anchor: "start" });
  }
  return { a: { x: x1, y: y1 }, b: { x: x2, y: y2 }, mid };
}

// Supply terminal (e.g. "+5 V", "V<sub>CC</sub>"): a short bar with the label above it and a short
// lead down to the connection point (x, y). drawSource(svg, x, y, label, { stroke }) -> { x, y }
export function drawSource(svg, x, y, label, opts = {}) {
  const stroke = opts.stroke || COLORS.text;
  const g = node("g", {}, svg);
  node("line", { x1: x, y1: y, x2: x, y2: y - 10, stroke, "stroke-width": 2, "stroke-linecap": "round" }, g);
  node("line", { x1: x - 10, y1: y - 10, x2: x + 10, y2: y - 10, stroke, "stroke-width": 2.4, "stroke-linecap": "round" }, g);
  if (label) text(g, x, y - 16, label, { size: 12, weight: "600", fill: COLORS.text });
  return { x, y };
}

// Diode centred at (x, y): triangle (anode side) + bar (cathode side) with straight leads.
// drawDiode(svg, x, y, { direction = "right", label, on = false, colorOn, length = 48 })
//   -> { anode: {x, y}, cathode: {x, y} }
//   direction: "right" | "left" | "up" | "down" = direction anode -> cathode (conventional current).
//   on: forward biased -> triangle filled and drawn in colorOn (default COLORS.logic1).
//   length: distance anode -> cathode terminal. Label: above a horizontal diode, right of a vertical.
export function drawDiode(svg, x, y, opts = {}) {
  const dir = opts.direction || "right";
  const L = opts.length > 0 ? opts.length : 48;
  const on = !!opts.on;
  const color = on ? opts.colorOn || COLORS.logic1 : COLORS.text;
  const ang = { right: 0, down: 90, left: 180, up: 270 }[dir] ?? 0;
  const g = node("g", { transform: `translate(${x},${y}) rotate(${ang})` }, svg);
  const s = 9; // half size of the triangle
  const attrs = { stroke: color, "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" };
  node("line", { x1: -L / 2, y1: 0, x2: -s, y2: 0, ...attrs }, g);
  node("line", { x1: s, y1: 0, x2: L / 2, y2: 0, ...attrs }, g);
  node("path", { d: `M${-s} ${-s} L${s} 0 L${-s} ${s} Z`, ...attrs, fill: on ? color : COLORS.surface }, g);
  node("line", { x1: s, y1: -s, x2: s, y2: s, ...attrs, "stroke-width": 2.4 }, g);
  const rad = (ang * Math.PI) / 180;
  const ux = Math.round(Math.cos(rad));
  const uy = Math.round(Math.sin(rad));
  if (opts.label) {
    if (uy === 0) text(svg, x, y - s - 6, opts.label);
    else text(svg, x + s + 6, y + 4, opts.label, { anchor: "start" });
  }
  return { anode: { x: x - (ux * L) / 2, y: y - (uy * L) / 2 }, cathode: { x: x + (ux * L) / 2, y: y + (uy * L) / 2 } };
}

// Op-amp / voltage comparator: triangle pointing right, centred at (x, y).
// drawOpAmp(svg, x, y, { size = 60, plusOnTop = false, labels: { plus, minus, out }, label, stroke })
//   -> { plus: {x, y}, minus: {x, y}, out: {x, y} }   (ends of 12 px leads)
//   Inputs at y ∓ size/4 on the left edge (inverting "−" on top unless plusOnTop); "+" / "−" are
//   written inside. labels.* are optional pin names written outside the lead ends (e.g. "V<sub>C</sub>",
//   "2/3 V<sub>CC</sub>", "R"); label (e.g. "SS1") is written inside, right of the +/− signs.
export function drawOpAmp(svg, x, y, opts = {}) {
  const size = opts.size > 0 ? opts.size : 60;
  const stroke = opts.stroke || COLORS.text;
  const g = node("g", {}, svg);
  const xl = x - size / 2;
  const xr = x + size / 2;
  const lead = 12;
  node("path", { d: `M${xl} ${y - size / 2} L${xr} ${y} L${xl} ${y + size / 2} Z`, fill: COLORS.surface, stroke, "stroke-width": 2, "stroke-linejoin": "round" }, g);
  const yTop = y - size / 4;
  const yBot = y + size / 4;
  const yPlus = opts.plusOnTop ? yTop : yBot;
  const yMinus = opts.plusOnTop ? yBot : yTop;
  const line = (x1, y1, x2, y2) => node("line", { x1, y1, x2, y2, stroke, "stroke-width": 2, "stroke-linecap": "round" }, g);
  line(xl - lead, yPlus, xl, yPlus);
  line(xl - lead, yMinus, xl, yMinus);
  line(xr, y, xr + lead, y);
  text(g, xl + 8, yPlus + 5, "+", { size: 14, weight: "700", fill: COLORS.text });
  text(g, xl + 8, yMinus + 5, "−", { size: 14, weight: "700", fill: COLORS.text });
  if (opts.label) text(g, xl + 16, y + 4, opts.label, { size: 11, anchor: "start", weight: "600", fill: COLORS.text2 });
  const lb = opts.labels || {};
  if (lb.plus) text(g, xl - lead - 4, yPlus + 4, lb.plus, { size: 11, anchor: "end" });
  if (lb.minus) text(g, xl - lead - 4, yMinus + 4, lb.minus, { size: 11, anchor: "end" });
  if (lb.out) text(g, xr + lead + 4, y + 4, lb.out, { size: 11, anchor: "start" });
  return { plus: { x: xl - lead, y: yPlus }, minus: { x: xl - lead, y: yMinus }, out: { x: xr + lead, y } };
}

// Rectangular block for block diagrams (FF RS of the 555, counter, DAC…). (x, y) = top-left corner.
// drawBlock(svg, x, y, w, h, label, { fill, stroke, fontSize = 13, pins })
//   -> { x, y, w, h, center, left, right, top, bottom, pins }
//   label: centred; "\n" splits it into lines. left/right/top/bottom = midpoints of the sides.
//   pins: [{ name, side: "left" | "right" | "top" | "bottom", at = 0.5 }] -> the name is written
//   just inside that side at fraction `at` (0 = top/left end, 1 = bottom/right end) and the border
//   point is returned in pins[name] (e.g. pins: [{ name: "S", side: "left", at: 0.3 },
//   { name: "Q", side: "right", at: 0.3 }, { name: ov("Q"), side: "right", at: 0.7 }]).
export function drawBlock(svg, x, y, w, h, label, opts = {}) {
  const g = node("g", {}, svg);
  node("rect", { x, y, width: w, height: h, rx: 6, fill: opts.fill || COLORS.surface, stroke: opts.stroke || COLORS.text, "stroke-width": 2 }, g);
  const fs = opts.fontSize || 13;
  const lines = label == null ? [] : String(label).split("\n");
  lines.forEach((ln, i) => {
    const yy = y + h / 2 + (i - (lines.length - 1) / 2) * (fs + 3) + fs * 0.35;
    text(g, x + w / 2, yy, ln, { size: fs, weight: "600", fill: COLORS.text });
  });
  const pins = {};
  for (const p of opts.pins || []) {
    if (!p || p.name == null) continue;
    const at = Number.isFinite(p.at) ? p.at : 0.5;
    let pt;
    if (p.side === "right") {
      pt = { x: x + w, y: y + at * h };
      text(g, pt.x - 6, pt.y + 4, p.name, { size: 11, anchor: "end", fill: COLORS.text2 });
    } else if (p.side === "top") {
      pt = { x: x + at * w, y };
      text(g, pt.x, pt.y + 14, p.name, { size: 11, fill: COLORS.text2 });
    } else if (p.side === "bottom") {
      pt = { x: x + at * w, y: y + h };
      text(g, pt.x, pt.y - 6, p.name, { size: 11, fill: COLORS.text2 });
    } else {
      pt = { x, y: y + at * h };
      text(g, pt.x + 6, pt.y + 4, p.name, { size: 11, anchor: "start", fill: COLORS.text2 });
    }
    pins[p.name] = pt;
  }
  return {
    x,
    y,
    w,
    h,
    center: { x: x + w / 2, y: y + h / 2 },
    left: { x, y: y + h / 2 },
    right: { x: x + w, y: y + h / 2 },
    top: { x: x + w / 2, y },
    bottom: { x: x + w / 2, y: y + h },
    pins,
  };
}

// Two-position switch (changeover): a lever from the common terminal to one of two contacts.
// drawSwitch(svg, x, y, state, { labels: [top, bottom], label, colorOn, colorOff }) -> { common, top, bottom }
//   (x, y) = common terminal (the pivot, left). state 1 (or true) -> lever up to the top contact (V_REF),
//   state 0 -> lever down to the bottom contact (ground). The selected side is drawn in colorOn
//   (default COLORS.logic1) for state 1 and in COLORS.logic0 for state 0.
//   labels: [top, bottom] names written right of the two contact ends (e.g. ["V<sub>REF</sub>", "0 V"],
//   ["V<sub>in</sub>", "−V<sub>REF</sub>"]); label: name written left-above the pivot (e.g. "b<sub>3</sub>").
// Returned points are absolute: common = (x, y); top = (x + 36, y - 28); bottom = (x + 36, y + 28) -
// run wires from them (V_REF bus above, ground below).
export function drawSwitch(svg, x, y, state, opts = {}) {
  const up = state === 1 || state === true;
  const stroke = COLORS.text;
  const active = up ? opts.colorOn || COLORS.logic1 : opts.colorOff || COLORS.logic0;
  const g = node("g", {}, svg);
  const cx = x + 36;
  const topPt = { x: cx, y: y - 28 };
  const botPt = { x: cx, y: y + 28 };
  const line = (x1, y1, x2, y2, extra = {}) =>
    node("line", { x1, y1, x2, y2, stroke, "stroke-width": 2, "stroke-linecap": "round", ...extra }, g);
  // Fixed contacts: short leads ending in a dot, the unselected one stays dark, the selected one coloured.
  const contactTopY = y - 16;
  const contactBotY = y + 16;
  line(cx, contactTopY, cx, topPt.y, up ? { stroke: active } : {});
  line(cx, contactBotY, cx, botPt.y, up ? {} : { stroke: active });
  node("circle", { cx, cy: contactTopY, r: 3.2, fill: up ? active : COLORS.surface, stroke: up ? active : stroke, "stroke-width": 1.8 }, g);
  node("circle", { cx, cy: contactBotY, r: 3.2, fill: up ? COLORS.surface : active, stroke: up ? stroke : active, "stroke-width": 1.8 }, g);
  // Lever from the pivot to the selected contact (stops a little short so the contact dot stays visible).
  const tx = cx - 4;
  const ty = up ? contactTopY + 2 : contactBotY - 2;
  line(x, y, tx, ty, { stroke: active, "stroke-width": 2.6 });
  node("circle", { cx: x, cy: y, r: 3, fill: stroke }, g);
  const lb = opts.labels || [];
  if (lb[0] != null) text(g, cx + 8, topPt.y + 4, lb[0], { size: 11, anchor: "start", weight: up ? "700" : "400", fill: up ? COLORS.text : COLORS.text3 });
  if (lb[1] != null) text(g, cx + 8, botPt.y + 4, lb[1], { size: 11, anchor: "start", weight: up ? "400" : "700", fill: up ? COLORS.text3 : COLORS.text });
  if (opts.label) text(g, x - 6, y - 8, opts.label, { size: 12, anchor: "end", weight: "600", fill: COLORS.text });
  return { common: { x, y }, top: topPt, bottom: botPt };
}

// IC package: rectangle with numbered pins (e.g. MC1408, 16 pins in two columns of 8).
// drawIC(svg, x, y, pins, { w = 120, pitch = 24, label, fill, stroke, stub = 16, highlight })
//   -> { x, y, w, h, pins: { [num]: { x, y, side } } }
//   (x, y) = top-left corner of the body. pins: [{ num, name, side: "left" | "right" }] - listed top to bottom
//   on each side (the DIP numbering of a real chip: left column 1…n/2 downwards, right column n…n/2+1 upwards,
//   so pass the right pins already in top-to-bottom order). `name` is written inside the body (rich text
//   allowed, e.g. "V<sub>REF+</sub>"), `num` outside next to the pin end. A notch marks the top edge.
//   `highlight`: pin number (or array) drawn in COLORS.logic1 for the wire stub. Returned pin points are
//   the OUTER ends of the stubs, ready for wires.
export function drawIC(svg, x, y, pins, opts = {}) {
  const w = opts.w > 0 ? opts.w : 120;
  const pitch = opts.pitch > 0 ? opts.pitch : 24;
  const stub = opts.stub > 0 ? opts.stub : 16;
  const list = (pins || []).filter((p) => p && p.num != null);
  const left = list.filter((p) => p.side !== "right");
  const right = list.filter((p) => p.side === "right");
  const rows = Math.max(left.length, right.length, 1);
  const h = rows * pitch + pitch / 2;
  const hl = new Set([].concat(opts.highlight == null ? [] : opts.highlight).map(String));
  const g = node("g", {}, svg);
  node("rect", { x, y, width: w, height: h, rx: 4, fill: opts.fill || COLORS.surface, stroke: opts.stroke || COLORS.text, "stroke-width": 2 }, g);
  node("path", { d: `M${x + w / 2 - 8} ${y} A8 8 0 0 0 ${x + w / 2 + 8} ${y}`, fill: "none", stroke: opts.stroke || COLORS.text, "stroke-width": 1.6 }, g);
  if (opts.label) text(g, x + w / 2, y + h + 15, opts.label, { size: 12, weight: "600", fill: COLORS.text });
  const out = {};
  const place = (arr, side) => {
    arr.forEach((p, i) => {
      const py = y + pitch * (i + 1);
      const edge = side === "left" ? x : x + w;
      const end = side === "left" ? x - stub : x + w + stub;
      const color = hl.has(String(p.num)) ? COLORS.logic1 : opts.stroke || COLORS.text;
      node("line", { x1: edge, y1: py, x2: end, y2: py, stroke: color, "stroke-width": hl.has(String(p.num)) ? 3 : 2, "stroke-linecap": "round" }, g);
      text(g, side === "left" ? x - stub / 2 : x + w + stub / 2, py - 4, p.num, { size: 10, fill: COLORS.text3 });
      if (p.name != null) text(g, side === "left" ? x + 6 : x + w - 6, py + 4, p.name, { size: 11, anchor: side === "left" ? "start" : "end", fill: COLORS.text2 });
      out[p.num] = { x: end, y: py, side };
    });
  };
  place(left, "left");
  place(right, "right");
  return { x, y, w, h, pins: out };
}

// Small hysteresis glyph (Schmitt trigger mark) centred at (cx, cy); put it inside a buffer / NOT
// gate drawn by drawGate of gates.js. drawSchmittMark(svg, cx, cy, { size = 10, stroke }) -> void
export function drawSchmittMark(svg, cx, cy, opts = {}) {
  const s = opts.size > 0 ? opts.size : 10;
  const stroke = opts.stroke || COLORS.text;
  const a = s * 0.35;
  node(
    "path",
    {
      d: `M${cx - s} ${cy + s / 2} L${cx + a} ${cy + s / 2} L${cx + a} ${cy - s / 2} L${cx + s} ${cy - s / 2} M${cx - a} ${cy + s / 2} L${cx - a} ${cy - s / 2} L${cx + s * 0.6} ${cy - s / 2}`,
      fill: "none",
      stroke,
      "stroke-width": 1.5,
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    },
    svg,
  );
}

// Width estimate of a (rich) label in px, handy for placing labels next to symbols.
export function labelWidth(str, size = 12) {
  return richLength(str) * size * 0.6;
}
