// Counter Studio editor (counter-studio-view.js) - the interactive breadboard.
//
// Interactions (mouse, pen and touch through Pointer Events):
//   - drag a palette item onto the board to add a part (a plain click adds it at a free spot),
//   - drag a part's body to move it (snaps to a 10 px grid),
//   - drag from one pin to another to wire them (output → input or input → output),
//     or tap a pin, then tap the other pin,
//   - click a part / wire to select it (the page shows an inspector and handles Delete).
// The editor never changes the design by itself except part positions while dragging;
// everything else goes through the callbacks so the page can validate, save and re-check.
import { COLORS } from "./colors.js";
import { el } from "./dom.js";
import { svgText } from "./waveform.js";
import { FF_DATA_PINS } from "./counter-studio-sim.js";
import {
  FF_W, FF_H, STUB, partPins, partSize, wireGeometry, worldSize, snap, gateHeight, gateBodyW, isInverting, gateNumber, allPins,
} from "./counter-studio-model.js";

const NS = "http://www.w3.org/2000/svg";
const sv = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
};
const ov = (t) => `<span style="text-decoration:overline">${t}</span>`;
const levelColor = (v, fb) => (v === 1 ? COLORS.logic1 : v === 0 ? COLORS.logic0 : fb);

/**
 * opts:
 *   getDesign()            -> canvas design (mutable; the editor moves parts in place)
 *   getSel()               -> { kind: "part"|"wire"|"pin", id } | null
 *   getLevels()            -> null | { src(id) -> 0|1|null, q(ffId) -> 0|1 }   (live simulation)
 *   getMissing()           -> Set of input pin ids that still need a wire
 *   onSelect(sel)          ; onConnect(pinA, pinB) ; onMoved() ; onAdd(spec, x|null, y|null)
 */
export function createEditor(opts) {
  const wrap = el("div", { class: "studio-canvas-wrap" });
  const svg = sv("svg", { class: "studio-svg", role: "img", "aria-label": "Bảng mạch" });
  wrap.appendChild(svg);
  let drag = null;
  let lockedSize = null; // board size frozen at drag start (it may grow, never shrink, while dragging)

  // While dragging, the board can change size. Browser "scroll anchoring" would then scroll the
  // page to keep other content still, which moves the board under the pointer and makes the part
  // jump. Disable anchoring for the duration of a drag.
  function beginDragMode() {
    document.documentElement.style.overflowAnchor = "none";
    document.body.style.overflowAnchor = "none";
  }
  function endDragMode() {
    lockedSize = null;
    document.documentElement.style.overflowAnchor = "";
    document.body.style.overflowAnchor = "";
  }

  function toWorld(cx, cy) {
    const pt = svg.createSVGPoint();
    pt.x = cx;
    pt.y = cy;
    const m = svg.getScreenCTM();
    return m ? pt.matrixTransform(m.inverse()) : { x: cx, y: cy };
  }

  // ---- drawing ----------------------------------------------------------------
  function draw() {
    const cd = opts.getDesign();
    const sel = opts.getSel();
    const levels = opts.getLevels();
    const missing = opts.getMissing();
    let { w, h } = worldSize(cd);
    if (lockedSize) {
      w = Math.max(w, lockedSize.w);
      h = Math.max(h, lockedSize.h);
      lockedSize = { w, h };
    }
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.setAttribute("width", w);
    svg.setAttribute("height", h);
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const defs = sv("defs", {}, svg);
    const pat = sv("pattern", { id: "st-grid", width: 20, height: 20, patternUnits: "userSpaceOnUse" }, defs);
    sv("circle", { cx: 1, cy: 1, r: 1.1, fill: COLORS.borderStrong }, pat);
    sv("rect", { x: 0, y: 0, width: w, height: h, fill: "url(#st-grid)", "data-bg": "1" }, svg);

    const wireLayer = sv("g", {}, svg);
    const partLayer = sv("g", {}, svg);
    const pinLayer = sv("g", {}, svg);
    const tempLayer = sv("g", { "pointer-events": "none" }, svg);

    // Wires.
    const pendingId = sel && sel.kind === "pin" ? sel.id : null;
    for (const net of wireGeometry(cd)) {
      const v = levels ? levels.src(net.src) : null;
      const netSel = (sel && sel.kind === "part" && net.src.split(".")[0] === sel.id) || pendingId === net.src;
      const base = levels ? levelColor(v, COLORS.text3) : COLORS.text2;
      for (const wr of net.wires) {
        const isSel = sel && sel.kind === "wire" && sel.id === wr.pin;
        const d = "M" + wr.pts.map((p) => p.join(" ")).join(" L");
        const color = isSel || (netSel && !levels) ? COLORS.lavenderDeep : base;
        sv("path", { d, fill: "none", stroke: color, "stroke-width": isSel ? 4 : netSel ? 3 : 2.2, "stroke-linejoin": "round", "stroke-linecap": "round" }, wireLayer);
        sv("path", { d, fill: "none", stroke: "transparent", "stroke-width": 12, class: "st-wire-hit", "data-wire": wr.pin }, wireLayer);
      }
      for (const [x, y] of net.dots) sv("circle", { cx: x, cy: y, r: 3.8, fill: base, "pointer-events": "none" }, wireLayer);
    }

    // Parts.
    for (const p of cd.parts) {
      const g = sv("g", { class: "st-part", "data-part": p.id }, partLayer);
      const selected = sel && sel.kind === "part" && sel.id === p.id;
      if (p.kind === "FF") drawFF(g, p, cd, levels, selected);
      else if (p.kind === "GATE") drawGate(g, p, cd, levels, selected);
      else if (p.kind === "CLK") drawClk(g, p, levels, selected);
      else drawConst(g, p, selected);
    }

    // Pins.
    const pins = allPins(cd);
    const pendingPin = pendingId ? pins.get(pendingId) : null;
    for (const pin of pins.values()) {
      const wired = pin.dir === "in" && !!cd.wires[pin.id];
      const isMissing = missing.has(pin.id);
      const isPending = pendingId === pin.id;
      if (pin.optional && !wired) {
        // Unwired PRE / CLR read as 1 (inactive).
        svgText(pinLayer, pin.x + 9, pin.y + (pin.side === "top" ? -1 : 9), "1", { size: 11, weight: "700", mono: true, anchor: "start", fill: COLORS.text3 });
      }
      sv("circle", {
        cx: pin.x, cy: pin.y, r: isPending ? 6 : 4,
        fill: isPending ? COLORS.lavenderDeep : wired ? COLORS.text : COLORS.surface,
        stroke: isPending ? COLORS.lavenderDeep : isMissing ? COLORS.roseDeep : COLORS.text,
        "stroke-width": isMissing ? 2.4 : 1.8,
      }, pinLayer);
      if (pendingPin && pin.dir !== pendingPin.dir) {
        sv("circle", { cx: pin.x, cy: pin.y, r: 9, fill: "none", stroke: COLORS.mintDeep, "stroke-width": 1.6, "stroke-dasharray": "3 2" }, pinLayer);
      }
      const hit = sv("circle", { cx: pin.x, cy: pin.y, r: 11, fill: "transparent", class: "st-pin", "data-pin": pin.id }, pinLayer);
      sv("title", {}, hit).textContent = pin.dir === "out" ? "Ngõ ra – kéo tới một chân ngõ vào" : "Ngõ vào – kéo tới một ngõ ra";
    }

    if (drag && drag.mode === "wire" && drag.moved) {
      const from = pins.get(drag.from);
      if (from) {
        sv("line", { x1: from.x, y1: from.y, x2: drag.cur.x, y2: drag.cur.y, stroke: COLORS.lavenderDeep, "stroke-width": 2.5, "stroke-dasharray": "6 4" }, tempLayer);
        sv("circle", { cx: drag.cur.x, cy: drag.cur.y, r: 5, fill: COLORS.lavenderDeep }, tempLayer);
      }
    }
  }

  // ---- pointer handling -----------------------------------------------------------
  svg.addEventListener("pointerdown", (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const pinEl = e.target.closest("[data-pin]");
    const partEl = e.target.closest("[data-part]");
    const wireEl = e.target.closest("[data-wire]");
    const w = toWorld(e.clientX, e.clientY);
    if (pinEl) {
      drag = { mode: "wire", from: pinEl.dataset.pin, x0: e.clientX, y0: e.clientY, cur: w, moved: false };
    } else if (partEl) {
      const p = opts.getDesign().parts.find((x) => x.id === partEl.dataset.part);
      drag = { mode: "move", id: p.id, x0: e.clientX, y0: e.clientY, ox: p.x, oy: p.y, w0: w, moved: false };
    } else if (wireEl) {
      opts.onSelect({ kind: "wire", id: wireEl.dataset.wire });
      return;
    } else {
      // Empty board: drag to pan (touch-action is "none" on the board, so we scroll ourselves).
      drag = { mode: "pan", x0: e.clientX, y0: e.clientY, lx: e.clientX, ly: e.clientY, moved: false };
    }
    lockedSize = { w: Number(svg.getAttribute("width")) || 0, h: Number(svg.getAttribute("height")) || 0 };
    beginDragMode();
    svg.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  svg.addEventListener("pointermove", (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 5) drag.moved = true;
    if (!drag.moved) return;
    if (drag.mode === "pan") {
      const dx = drag.lx - e.clientX;
      const dy = drag.ly - e.clientY;
      drag.lx = e.clientX;
      drag.ly = e.clientY;
      const sl = wrap.scrollLeft;
      const st = wrap.scrollTop;
      wrap.scrollLeft += dx;
      wrap.scrollTop += dy;
      // Whatever the board could not scroll goes to the page (so the page still scrolls on phones).
      const restY = dy - (wrap.scrollTop - st);
      const restX = dx - (wrap.scrollLeft - sl);
      if (restX || restY) window.scrollBy(restX, restY);
      return;
    }
    const w = toWorld(e.clientX, e.clientY);
    if (drag.mode === "wire") {
      drag.cur = w;
      draw();
    } else {
      const p = opts.getDesign().parts.find((x) => x.id === drag.id);
      const nx = Math.max(STUB + 4, snap(drag.ox + (w.x - drag.w0.x)));
      const ny = Math.max(30, snap(drag.oy + (w.y - drag.w0.y)));
      if (nx !== p.x || ny !== p.y) {
        p.x = nx;
        p.y = ny;
        draw();
      }
    }
  });

  function endDrag(e, cancelled) {
    if (!drag) return;
    const d = drag;
    drag = null;
    endDragMode();
    try {
      svg.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
    if (cancelled) {
      draw();
      return;
    }
    if (d.mode === "pan") {
      if (!d.moved) opts.onSelect(null);
      return;
    }
    if (d.mode === "wire") {
      if (d.moved) {
        const under = document.elementFromPoint(e.clientX, e.clientY);
        const target = under && under.closest && under.closest("[data-pin]");
        if (target && target.dataset.pin !== d.from) opts.onConnect(d.from, target.dataset.pin);
        else draw();
      } else {
        const sel = opts.getSel();
        if (sel && sel.kind === "pin" && sel.id !== d.from) opts.onConnect(sel.id, d.from);
        else opts.onSelect(sel && sel.kind === "pin" && sel.id === d.from ? null : { kind: "pin", id: d.from });
      }
    } else if (d.moved) opts.onMoved();
    else opts.onSelect({ kind: "part", id: d.id });
  }
  svg.addEventListener("pointerup", (e) => endDrag(e, false));
  svg.addEventListener("pointercancel", (e) => endDrag(e, true));

  // ---- palette drag ------------------------------------------------------------------
  function startPaletteDrag(e, spec, label) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    const x0 = e.clientX;
    const y0 = e.clientY;
    let moved = false;
    const ghost = el("div", { class: "studio-ghost", html: label });
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 6) {
        moved = true;
        document.body.appendChild(ghost);
      }
      if (moved) {
        ghost.style.left = `${ev.clientX}px`;
        ghost.style.top = `${ev.clientY}px`;
      }
    };
    const cleanup = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cleanup);
      ghost.remove();
    };
    const up = (ev) => {
      cleanup();
      if (!moved) {
        opts.onAdd(spec, null, null);
        return;
      }
      const r = wrap.getBoundingClientRect();
      if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) return;
      const wpt = toWorld(ev.clientX, ev.clientY);
      const probe = { ...spec, inputs: spec.kind === "GATE" ? (spec.type === "NOT" ? 1 : 2) : 0 };
      const { w, h } = partSize(probe);
      opts.onAdd(spec, Math.max(STUB + 4, wpt.x - w / 2), Math.max(30, wpt.y - h / 2));
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cleanup);
  }

  return { el: wrap, svg, render: draw, startPaletteDrag };
}

// ---- part shapes -----------------------------------------------------------------------

function selOutline(g, x, y, w, h) {
  sv("rect", { x: x - 6, y: y - 6, width: w + 12, height: h + 12, rx: 10, fill: "none", stroke: COLORS.lavenderDeep, "stroke-width": 2, "stroke-dasharray": "5 3" }, g);
}

function drawFF(g, p, cd, levels, selected) {
  const { x, y } = p;
  const q = levels ? levels.q(p.id) : null;
  const pinV = (name) => (levels && cd.wires[`${p.id}.${name}`] ? levels.src(cd.wires[`${p.id}.${name}`]) : null);
  const line = (x1, y1, x2, y2, v) => sv("line", { x1, y1, x2, y2, stroke: levelColor(v, COLORS.text), "stroke-width": 1.8 }, g);
  if (selected) selOutline(g, x, y, FF_W, FF_H);
  sv("rect", { x, y, width: FF_W, height: FF_H, rx: 6, fill: COLORS.butter, stroke: COLORS.text, "stroke-width": 1.6 }, g);
  svgText(g, x + FF_W / 2, y + FF_H / 2 + 2, `FF${p.bit}`, { size: 13, weight: "700", fill: COLORS.text2 });
  svgText(g, x + FF_W / 2, y + FF_H / 2 + 17, `${p.type} ${p.edge === "rising" ? "↑" : "↓"}`, { size: 11, fill: COLORS.text3 });
  for (const n of FF_DATA_PINS[p.type]) {
    const py = y + (FF_DATA_PINS[p.type].indexOf(n) === 0 ? 30 : 110);
    line(x - STUB, py, x, py, pinV(n));
    svgText(g, x + 6, py + 4, n, { size: 12, weight: "600", anchor: "start" });
  }
  const cy = y + 70;
  if (p.edge === "falling") {
    line(x - STUB, cy, x - 8, cy, pinV("CK"));
    sv("circle", { cx: x - 4, cy, r: 4, fill: COLORS.surface, stroke: COLORS.text, "stroke-width": 1.5 }, g);
  } else line(x - STUB, cy, x, cy, pinV("CK"));
  sv("path", { d: `M${x} ${cy - 7} L${x + 9} ${cy} L${x} ${cy + 7}`, fill: "none", stroke: COLORS.text, "stroke-width": 1.5 }, g);
  svgText(g, x + 12, cy + 4, "CK", { size: 11, anchor: "start" });
  const mx = x + FF_W / 2;
  line(mx, y - STUB, mx, y - 8, pinV("PRE"));
  sv("circle", { cx: mx, cy: y - 4, r: 4, fill: COLORS.surface, stroke: COLORS.text, "stroke-width": 1.5 }, g);
  svgText(g, mx, y + 15, ov("PRE"), { size: 10.5, weight: "600" });
  line(mx, y + FF_H + 8, mx, y + FF_H + STUB, pinV("CLR"));
  sv("circle", { cx: mx, cy: y + FF_H + 4, r: 4, fill: COLORS.surface, stroke: COLORS.text, "stroke-width": 1.5 }, g);
  svgText(g, mx, y + FF_H - 7, ov("CLR"), { size: 10.5, weight: "600" });
  line(x + FF_W, y + 30, x + FF_W + STUB, y + 30, q);
  line(x + FF_W, y + 110, x + FF_W + STUB, y + 110, q == null ? null : 1 - q);
  svgText(g, x + FF_W - 6, y + 34, "Q", { size: 12, weight: "600", anchor: "end" });
  svgText(g, x + FF_W - 6, y + 114, ov("Q"), { size: 12, weight: "600", anchor: "end" });
  svgText(g, x + FF_W + 4, y + 22, `Q${p.bit}`, { size: 10.5, weight: "700", anchor: "start", fill: COLORS.text2 });
  svgText(g, x + FF_W + 4, y + 102, ov(`Q${p.bit}`), { size: 10.5, anchor: "start", fill: COLORS.text3 });
  if (q != null) {
    sv("circle", { cx: x + FF_W - 16, cy: y + 52, r: 9, fill: q ? COLORS.logic1 : COLORS.logic0Bg, stroke: q ? COLORS.peachDeep : COLORS.logic0, "stroke-width": 1.5 }, g);
    svgText(g, x + FF_W - 16, y + 56, String(q), { size: 11, weight: "700", mono: true, fill: q ? "#fff" : COLORS.text });
  }
}

function drawGate(g, p, cd, levels, selected) {
  const { x, y } = p;
  const H = gateHeight(p);
  const W = gateBodyW(p);
  const t = p.type;
  const stroke = COLORS.text;
  const fill = COLORS.mint;
  const outV = levels ? levels.src(p.id) : null;
  if (selected) selOutline(g, x, y, partSize(p).w, H);
  let backX = () => 0;
  if (t === "AND" || t === "NAND") {
    sv("path", { d: `M${x} ${y} H${x + W / 2} A${W / 2} ${H / 2} 0 0 1 ${x + W / 2} ${y + H} H${x} Z`, fill, stroke, "stroke-width": 1.6 }, g);
  } else if (t === "OR" || t === "NOR" || t === "XOR") {
    const off = t === "XOR" ? 6 : 0;
    const bx = x + off;
    sv("path", { d: `M${bx} ${y} Q${bx + W * 0.6} ${y} ${x + W} ${y + H / 2} Q${bx + W * 0.6} ${y + H} ${bx} ${y + H} Q${bx + 12} ${y + H / 2} ${bx} ${y} Z`, fill, stroke, "stroke-width": 1.6 }, g);
    if (t === "XOR") sv("path", { d: `M${x} ${y} Q${x + 12} ${y + H / 2} ${x} ${y + H}`, fill: "none", stroke, "stroke-width": 1.6 }, g);
    backX = (yy) => {
      const k = (yy - y) / H;
      return off + 2 * (1 - k) * k * 12;
    };
  } else {
    sv("path", { d: `M${x} ${y + 2} L${x + W} ${y + H / 2} L${x} ${y + H - 2} Z`, fill, stroke, "stroke-width": 1.6 }, g);
  }
  if (isInverting(t)) sv("circle", { cx: x + W + 4, cy: y + H / 2, r: 4, fill: COLORS.surface, stroke, "stroke-width": 1.5 }, g);
  const outPin = partPins(p).find((q) => q.dir === "out");
  sv("line", { x1: x + W + (isInverting(t) ? 8 : 0), y1: outPin.y, x2: outPin.x, y2: outPin.y, stroke: levelColor(outV, stroke), "stroke-width": 1.8 }, g);
  for (const pin of partPins(p).filter((q) => q.dir === "in")) {
    const v = levels && cd.wires[pin.id] ? levels.src(cd.wires[pin.id]) : null;
    sv("line", { x1: pin.x, y1: pin.y, x2: x + backX(pin.y), y2: pin.y, stroke: levelColor(v, stroke), "stroke-width": 1.8 }, g);
  }
  sv("rect", { x, y, width: W, height: H, fill: "transparent" }, g); // grab area
  svgText(g, x + W / 2, y - 5, `G${gateNumber(cd, p.id)} · ${t}`, { size: 10.5, weight: "700", fill: COLORS.text2 });
}

function drawClk(g, p, levels, selected) {
  const { x, y } = p;
  const v = levels ? levels.src("clk") : null;
  if (selected) selOutline(g, x, y, 56, 40);
  sv("rect", { x, y, width: 56, height: 40, rx: 8, fill: COLORS.lavender, stroke: COLORS.lavenderDeep, "stroke-width": 1.5 }, g);
  sv("path", { d: `M${x + 8} ${y + 27} h7 v-14 h9 v14 h9 v-14 h9`, fill: "none", stroke: levelColor(v, COLORS.text), "stroke-width": 1.8 }, g);
  svgText(g, x + 28, y - 5, "CLK", { size: 11, weight: "700" });
  sv("line", { x1: x + 56, y1: y + 20, x2: x + 70, y2: y + 20, stroke: levelColor(v, COLORS.text2), "stroke-width": 2 }, g);
}

function drawConst(g, p, selected) {
  const { x, y } = p;
  const one = p.value === 1;
  if (selected) selOutline(g, x, y, 34, 28);
  sv("rect", { x, y, width: 34, height: 28, rx: 7, fill: one ? COLORS.logic1Bg : COLORS.logic0Bg, stroke: one ? COLORS.logic1 : COLORS.logic0, "stroke-width": 1.5 }, g);
  svgText(g, x + 17, y + 19, String(p.value), { size: 14, weight: "700", mono: true });
  sv("line", { x1: x + 34, y1: y + 14, x2: x + 46, y2: y + 14, stroke: one ? COLORS.logic1 : COLORS.logic0, "stroke-width": 2 }, g);
}
