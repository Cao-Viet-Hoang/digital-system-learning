// Timing-diagram helper (waveform.js).
// Spec: docs/outlines/C6.md, section "(1) Helper dùng chung", part b.
//
// Data model: a diagram has `steps` equal time intervals (0 .. steps-1). Each signal has a
// `values` array of length `steps`; values[i] applies to interval i.
//
// Final API (exports):
//   timingDiagram(opts) -> div.waveform (overflowX auto, svg with viewBox + minWidth = 75 % width)
//     Discrete time: mode "period" (default) and mode "slot"; kinds "clock", "bit", "bus".
//     Real time:     mode "continuous"; kinds "bit", "clock", "bus" (segments), "analog";
//                    options duration, timeLabels, intervals, axis. Full description above
//                    continuousDiagram at the end of the file.
//     kind "analog" only works in mode "continuous" (other modes throw a clear error).
//   timingPractice(opts) -> card (fill-in practice on a discrete diagram)
//   drawAnalogTrace(svg, { points, vMin, vMax, x, y, width, height, tMax, color, thresholds,
//                          step = false, unit, strokeWidth }) -> void
//   svgText(parent, x, y, text, { size, anchor, mono, weight, fill, bar }) -> <text>
//     `text` may contain <sub>, <sup>, <b>, ov() overline spans (see "rich labels").
//   richLength(text) -> visible length in characters (for width estimates of rich labels)
//   nextBitValue(v, allowX) -> next value when a practice cell is clicked
//
// Bit values everywhere: 0 | 1 | "x" (hatched, unknown) | "z" (high impedance, middle line).
//
// Small, compatible additions to the spec (all optional, safe defaults):
//   - signal.values may contain null/undefined => blank cell (used by practice mode).
//   - signal.cellFill: array (length steps) of CSS colors | null, painted behind each cell.
//   - clock signal in mode "period": if `values` is given, values[i] = 1 means "a clock pulse
//     (active edge) happens in period i", 0 means "no edge in period i" (asynchronous event).
//     An output changing in a period without an edge changes at the period start and gets a
//     rose dot. Omitted => every period has an edge (the default of the spec).
import { COLORS } from "./colors.js";
import { el } from "./dom.js";

const NS = "http://www.w3.org/2000/svg";
let uid = 0;

function sv(tag, attrs = {}, parent) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null) continue;
    n.setAttribute(k, v);
  }
  if (parent) parent.appendChild(n);
  return n;
}

// ---- rich labels ------------------------------------------------------------
// A label string may contain a tiny HTML subset: <sub>, <sup>, <b>/<strong> and the overline span
// produced by ov() of lesson-ui.js (<span style="text-decoration:overline">…</span>), plus the
// entities &nbsp; &lt; &gt; &amp; &quot; &minus; &#NNN; &#xHH;. Plain strings (no such tag) are drawn
// exactly as before.
const RICH_RE = /<\/?(sub|sup|span|b|strong)\b/i;

function decodeEntities(s) {
  const named = { nbsp: " ", lt: "<", gt: ">", amp: "&", quot: '"', minus: "−" };
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") {
      const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return named[e.toLowerCase()] ?? m;
  });
}

// -> [{ text, sub, sup, over, bold }]
function richRuns(str) {
  const runs = [];
  const stack = [];
  const re = /<(\/?)(sub|sup|span|b|strong)\b([^>]*)>/gi;
  let last = 0;
  let m;
  const push = (raw) => {
    const text = decodeEntities(raw);
    if (!text) return;
    runs.push({
      text,
      sub: stack.some((s) => s.k === "sub"),
      sup: stack.some((s) => s.k === "sup"),
      over: stack.some((s) => s.over),
      bold: stack.some((s) => s.k === "b" || s.k === "strong"),
    });
  };
  while ((m = re.exec(str))) {
    push(str.slice(last, m.index));
    const k = m[2].toLowerCase();
    if (m[1]) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].k === k) {
          stack.splice(i, 1);
          break;
        }
      }
    } else stack.push({ k, over: k === "span" && /overline/i.test(m[3]) });
    last = re.lastIndex;
  }
  push(str.slice(last));
  return runs;
}

// Visible length of a label in "character units" (sub/sup characters count 0.75).
export function richLength(text) {
  const s = String(text ?? "");
  if (!RICH_RE.test(s)) return s.length;
  return richRuns(s).reduce((n, r) => n + r.text.length * (r.sub || r.sup ? 0.75 : 1), 0);
}

// Fills an SVG <text> with <tspan>s for the rich subset (sub/sup via dy shifts, overline via
// text-decoration, bold via font-weight).
function fillRich(t, str, size) {
  let level = 0;
  for (const r of richRuns(str)) {
    const target = r.sub ? size * 0.3 : r.sup ? -size * 0.4 : 0;
    const ts = document.createElementNS(NS, "tspan");
    if (target !== level) ts.setAttribute("dy", (target - level).toFixed(2));
    level = target;
    if (r.sub || r.sup) ts.setAttribute("font-size", (size * 0.75).toFixed(1));
    if (r.over) {
      ts.setAttribute("text-decoration", "overline");
      ts.style.textDecoration = "overline";
    }
    if (r.bold) ts.setAttribute("font-weight", "700");
    ts.textContent = r.text;
    t.appendChild(ts);
  }
}

// SVG text with optional overline (bar:true) drawn as a line, so it renders the same everywhere.
// `text` may use the rich subset above (e.g. "t<sub>AQ</sub>", ov("CS")).
export function svgText(parent, x, y, text, o = {}) {
  const size = o.size || 12;
  const anchor = o.anchor || "middle";
  const rich = typeof text === "string" && RICH_RE.test(text);
  const t = sv(
    "text",
    {
      x,
      y,
      "font-size": size,
      "font-family": o.mono ? "JetBrains Mono, monospace" : "Inter, sans-serif",
      "font-weight": o.weight || "400",
      fill: o.fill || COLORS.text,
      "text-anchor": anchor,
    },
    parent,
  );
  if (rich) fillRich(t, text, size);
  else t.textContent = String(text);
  t.style.pointerEvents = "none";
  if (o.bar) {
    const w = (rich ? richLength(text) : String(text).length) * size * 0.6;
    const x0 = anchor === "end" ? x - w : anchor === "start" ? x : x - w / 2;
    sv(
      "line",
      {
        x1: x0,
        x2: x0 + w,
        y1: y - size * 0.95,
        y2: y - size * 0.95,
        stroke: o.fill || COLORS.text,
        "stroke-width": 1.2,
      },
      parent,
    ).style.pointerEvents = "none";
  }
  return t;
}

const isX = (v) => v === "x" || v === "X";
const isBlank = (v) => v === null || v === undefined;
const isZ = (v) => v === "z" || v === "Z";

// Next value when a cell of an editable signal is clicked: blank/x -> 0, 0 -> 1, 1 -> 0 (or x).
export function nextBitValue(v, allowX = false) {
  if (v === 0) return 1;
  if (v === 1) return allowX ? "x" : 0;
  return 0;
}

function defaultColor(sig) {
  if (sig.color) return sig.color;
  if (sig.kind === "clock") return COLORS.lavenderDeep;
  if (sig.kind === "bus") return sig.role === "output" ? COLORS.skyDeep : COLORS.mintDeep;
  return sig.role === "output" ? COLORS.skyDeep : COLORS.mintDeep;
}

// ---- timing model --------------------------------------------------------

// Returns the list of unmerged intervals {i, t0, t1, v} of a signal, t in step units.
// i = step index the value belongs to (-1 for the "initial" interval of a period-mode output).
function buildIntervals(sig, ctx) {
  const { steps, mode, hasEdge, edgeKind } = ctx;
  const out = [];
  if (sig.kind === "clock" && mode === "period") {
    for (let i = 0; i < steps; i++) {
      if (hasEdge[i]) {
        const first = edgeKind === "falling" ? 1 : 0;
        out.push({ i, t0: i, t1: i + 0.5, v: first });
        out.push({ i, t0: i + 0.5, t1: i + 1, v: 1 - first });
      } else {
        out.push({ i, t0: i, t1: i + 1, v: edgeKind === "falling" ? 1 : 0 });
      }
    }
    return out;
  }
  const vals = sig.values || [];
  if (mode === "period" && sig.role === "output") {
    const trans = (i) => (hasEdge[i] ? i + 0.5 : i);
    const init = sig.initial === undefined ? "x" : sig.initial;
    if (trans(0) > 0) out.push({ i: -1, t0: 0, t1: trans(0), v: init });
    for (let i = 0; i < steps; i++) {
      const t1 = i + 1 < steps ? trans(i + 1) : steps;
      if (t1 > trans(i)) out.push({ i, t0: trans(i), t1, v: vals[i] });
    }
    return out;
  }
  for (let i = 0; i < steps; i++) out.push({ i, t0: i, t1: i + 1, v: vals[i] });
  return out;
}

function mergeRuns(ivs) {
  const res = [];
  for (const iv of ivs) {
    const last = res[res.length - 1];
    if (last && last.t1 === iv.t0 && !isBlank(iv.v) && !isBlank(last.v) && String(last.v) === String(iv.v)) {
      last.t1 = iv.t1;
    } else res.push({ ...iv });
  }
  return res;
}

// Step positions (in step units) of active clock edges.
function edgePositions(ctx, signals) {
  const { steps, mode, hasEdge, edge } = ctx;
  const pos = [];
  if (edge === "none") return pos;
  if (mode === "period") {
    for (let i = 0; i < steps; i++) if (hasEdge[i]) pos.push(i + 0.5);
    return pos;
  }
  const ck = signals.find((s) => s.kind === "clock");
  if (!ck || !ck.values) return pos;
  const from = edge === "falling" ? 1 : 0;
  for (let i = 1; i < steps; i++) {
    if (ck.values[i - 1] === from && ck.values[i] === 1 - from) pos.push(i);
  }
  return pos;
}

// ---- timingDiagram -------------------------------------------------------

export function timingDiagram(opts = {}) {
  const mode = opts.mode || "period";
  if (mode === "continuous") {
    return continuousDiagram(opts);
  }
  if ((opts.signals || []).some((s) => s.kind === "analog")) {
    throw new Error("timingDiagram: kind 'analog' is only supported in mode 'continuous' (or call drawAnalogTrace).");
  }
  const wrapper = el("div", { class: "waveform", style: { overflowX: "auto", maxWidth: "100%" } });
  // Editable signals keep a private copy of `values`, so the caller's arrays are never mutated.
  const signals = (opts.signals || []).map((s) => ({
    ...s,
    values: s.values ? s.values.slice() : s.values,
  }));

  function build() {
    const steps = opts.steps || Math.max(1, ...signals.map((s) => (s.values ? s.values.length : 0)));
    const edge = opts.edge || "rising";
    const ckSig = signals.find((s) => s.kind === "clock");
    const hasEdge = [];
    for (let i = 0; i < steps; i++) {
      hasEdge.push(mode === "period" && ckSig && ckSig.values ? !!ckSig.values[i] : true);
    }
    const ctx = { steps, mode, hasEdge, edge, edgeKind: edge === "falling" ? "falling" : "rising" };
    const width = opts.width || 640;
    const nameW = opts.nameWidth || 64;
    const rowH = opts.rowHeight || 34;
    const pad = 8;
    const plot = width - nameW - pad;
    const colW = steps > 16 ? plot / 16 : plot / steps;
    const totalW = nameW + colW * steps + pad;
    const showEdges = opts.edgeMarkers !== false && edge !== "none";
    const labels = opts.labels;
    const topPad = 4 + (labels ? 16 : 0) + (showEdges ? 12 : 0);
    const totalH = topPad + signals.length * rowH + 6;
    const X = (t) => nameW + t * colW;

    const svg = sv("svg", {
      viewBox: `0 0 ${totalW} ${totalH}`,
      role: "img",
      "aria-label": "Giản đồ thời gian",
    });
    svg.style.display = "block";
    svg.style.width = "100%";
    svg.style.minWidth = `${Math.round(totalW * 0.75)}px`;
    sv("rect", { x: 0, y: 0, width: totalW, height: totalH, rx: 10, fill: COLORS.surface2 }, svg);

    const patId = `wf-hatch-${++uid}`;
    const defs = sv("defs", {}, svg);
    const pat = sv("pattern", { id: patId, width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    sv("rect", { width: 6, height: 6, fill: COLORS.logicXBg }, pat);
    sv("line", { x1: 0, y1: 0, x2: 0, y2: 6, stroke: COLORS.logicX, "stroke-width": 2 }, pat);

    // Highlighted columns.
    const hs = opts.highlightStep == null ? [] : Array.isArray(opts.highlightStep) ? opts.highlightStep : [opts.highlightStep];
    for (const i of hs) {
      if (i < 0 || i >= steps) continue;
      sv("rect", { x: X(i), y: topPad - 2, width: colW, height: signals.length * rowH + 2, fill: COLORS.butter, "fill-opacity": 0.55 }, svg);
    }

    // Column grid + labels.
    for (let i = 0; i <= steps; i++) {
      sv("line", { x1: X(i), x2: X(i), y1: topPad, y2: topPad + signals.length * rowH, stroke: COLORS.border, "stroke-dasharray": "2 4" }, svg);
    }
    if (labels) {
      for (let i = 0; i < steps; i++) {
        if (labels[i] == null) continue;
        svgText(svg, X(i + 0.5), 16, labels[i], { size: 11, fill: COLORS.text3, mono: true });
      }
    }

    // Rows.
    signals.forEach((sig, k) => {
      const rowTop = topPad + k * rowH;
      const hi = rowTop + 7;
      const lo = rowTop + rowH - 7;
      const mid = (hi + lo) / 2;
      const color = defaultColor(sig);
      const g = sv("g", {}, svg);
      svgText(g, nameW - 8, mid + 4, sig.name || "", { size: 13, anchor: "end", weight: "600", bar: sig.bar });

      const ivs = buildIntervals(sig, ctx);
      const framed = sig.hidden || sig.editable;

      // Per-cell fill and per-signal highlight.
      const fills = [];
      (sig.highlight || []).forEach((i) => (fills[i] = COLORS.butter));
      (sig.cellFill || []).forEach((c, i) => c && (fills[i] = c));
      fills.forEach((c, i) => {
        if (c && i >= 0 && i < steps) sv("rect", { x: X(i), y: rowTop + 2, width: colW, height: rowH - 4, fill: c, "fill-opacity": 0.8, rx: 3 }, g);
      });
      if (framed) {
        for (let i = 0; i < steps; i++) {
          sv("rect", { x: X(i) + 1, y: rowTop + 2, width: colW - 2, height: rowH - 4, rx: 3, fill: "none", stroke: COLORS.borderStrong, "stroke-dasharray": "3 3" }, g);
          if (isBlank((sig.values || [])[i])) svgText(g, X(i + 0.5), mid + 4, "?", { size: 12, fill: COLORS.text3 });
        }
      }

      if (sig.kind === "bus") drawBus(g, ivs, sig, { X, hi, lo, mid, color, patId });
      else drawBit(g, ivs, { X, hi, lo, color, patId });

      // Optional 0/1 captions.
      const sv0 = sig.showValues !== undefined ? sig.showValues : opts.showValues && sig.kind !== "clock";
      if (sv0 && sig.kind !== "bus") {
        for (const iv of ivs) {
          if (iv.i < 0 || isBlank(iv.v)) continue;
          if ((iv.t1 - iv.t0) * colW < 12) continue;
          svgText(g, X((iv.t0 + iv.t1) / 2), mid + 4, isX(iv.v) ? "x" : iv.v, { size: 10.5, fill: COLORS.text3, mono: true });
        }
      }

      // Asynchronous-change markers (period mode, output changes without a clock edge).
      if (mode === "period" && sig.role === "output") {
        for (const iv of ivs) {
          if (iv.i > 0 && !hasEdge[iv.i] && String(sig.values[iv.i]) !== String(sig.values[iv.i - 1])) sv("circle", { cx: X(iv.t0), cy: mid, r: 3.5, fill: COLORS.roseDeep }, g);
        }
      }

      // Click targets.
      if (sig.editable) {
        for (let i = 0; i < steps; i++) {
          const hit = sv("rect", { x: X(i), y: rowTop, width: colW, height: rowH, fill: "transparent" }, g);
          hit.style.cursor = "pointer";
          hit.addEventListener("click", () => {
            const nv = nextBitValue(sig.values[i], sig.allowX);
            sig.values[i] = nv;
            wrapper.replaceChildren(build());
            if (typeof opts.onToggle === "function") opts.onToggle(k, i, nv);
          });
        }
      }
    });

    // Edge markers.
    if (showEdges) {
      const arrow = edge === "falling" ? "↓" : "↑";
      const y0 = topPad - 2;
      for (const t of edgePositions(ctx, signals)) {
        sv("line", { x1: X(t), x2: X(t), y1: y0, y2: topPad + signals.length * rowH, stroke: COLORS.lavenderDeep, "stroke-width": 1.2, "stroke-dasharray": "4 3" }, svg);
        svgText(svg, X(t), y0 - 1, arrow, { size: 12, fill: COLORS.lavenderDeep, weight: "700" });
      }
    }
    return svg;
  }

  wrapper.appendChild(build());
  return wrapper;
}

function drawBit(g, ivs, { X, hi, lo, color, patId }) {
  const runs = mergeRuns(ivs.filter((iv) => !isBlank(iv.v)));
  const mid = (hi + lo) / 2;
  const y = (v) => (v === 1 ? hi : isZ(v) ? mid : lo);
  const line = (x1, y1, x2, y2, c = color) =>
    sv("line", { x1, y1, x2, y2, stroke: c, "stroke-width": 2.2, "stroke-linecap": "square" }, g);
  runs.forEach((r, n) => {
    const xa = X(r.t0);
    const xb = X(r.t1);
    if (isX(r.v)) {
      sv("rect", { x: xa, y: hi, width: xb - xa, height: lo - hi, fill: `url(#${patId})` }, g);
      sv("line", { x1: xa, y1: hi, x2: xb, y2: hi, stroke: COLORS.logicX, "stroke-width": 1.5 }, g);
      sv("line", { x1: xa, y1: lo, x2: xb, y2: lo, stroke: COLORS.logicX, "stroke-width": 1.5 }, g);
      return;
    }
    line(xa, y(r.v), xb, y(r.v), isZ(r.v) ? COLORS.logicX : color);
    const nx = runs[n + 1];
    if (nx && nx.t0 === r.t1 && !isX(nx.v) && nx.v !== r.v) {
      if (isZ(nx.v) || isZ(r.v)) line(xb, y(r.v), xb, y(nx.v));
      else line(xb, hi, xb, lo);
    }
  });
}

function drawBus(g, ivs, sig, { X, hi, lo, mid, color, patId }) {
  const runs = mergeRuns(ivs.filter((iv) => !isBlank(iv.v)));
  const fmt = typeof sig.format === "function" ? sig.format : (v) => String(v);
  for (const r of runs) {
    const xa = X(r.t0);
    const xb = X(r.t1);
    const k = Math.min(5, (xb - xa) / 3);
    const d = `M${xa + k} ${mid} L${xa + 2 * k} ${hi} L${xb - 2 * k} ${hi} L${xb - k} ${mid} L${xb - 2 * k} ${lo} L${xa + 2 * k} ${lo} Z`;
    if (isX(r.v)) {
      sv("path", { d, fill: `url(#${patId})`, stroke: COLORS.logicX, "stroke-width": 1.5, "stroke-linejoin": "round" }, g);
    } else {
      sv("path", { d, fill: COLORS.surface, stroke: color, "stroke-width": 2, "stroke-linejoin": "round" }, g);
      if (r.i >= 0 || r.t1 - r.t0 >= 1) svgText(g, (xa + xb) / 2, mid + 4, fmt(r.v), { size: 12, mono: true, fill: COLORS.text });
    }
  }
}

// ---- timingPractice ------------------------------------------------------

// A diagram whose `target` signal is blank; learners click each cell, then press "Kiểm tra".
// `answer` has the same format as `values` of the target signal. `target` must be a "bit" signal.
export function timingPractice({ signals, target, answer, mode = "period", edge = "rising", labels, allowX = false, onCheck, steps } = {}) {
  const n = answer.length;
  let user = new Array(n).fill(null);
  let fills = null;
  const holder = el("div");
  const msg = el("div", { class: "small", style: { marginTop: "8px", minHeight: "1.4em" } });

  function render() {
    const sigs = signals.map((s, k) =>
      k === target ? { ...s, hidden: true, editable: true, allowX, values: user.slice(), cellFill: fills || undefined } : s,
    );
    holder.replaceChildren(
      timingDiagram({
        signals: sigs,
        steps: steps || n,
        mode,
        edge,
        labels,
        onToggle: (_k, i, v) => {
          user[i] = v;
          fills = null;
          msg.textContent = "";
          render();
        },
      }),
    );
  }

  function check() {
    fills = user.map((v, i) => (!isBlank(v) && String(v).toLowerCase() === String(answer[i]).toLowerCase() ? COLORS.successBg : COLORS.errorBg));
    const ok = fills.every((c) => c === COLORS.successBg);
    const blanks = user.filter(isBlank).length;
    msg.textContent = ok
      ? "Chính xác! Mọi ô đều đúng."
      : blanks
        ? `Còn ${blanks} ô chưa điền, và có ô sai (tô đỏ). Hãy đọc lại quy tắc rồi thử lại.`
        : "Có ô sai (tô đỏ). Hãy tính lại từng cạnh một.";
    msg.style.color = ok ? COLORS.success : COLORS.error;
    render();
    if (typeof onCheck === "function") onCheck(ok);
  }

  const card = el("div", { class: "card" }, [
    el("div", { class: "small text-2", style: { marginBottom: "8px" }, text: "Bấm vào từng ô của dòng đang để trống để chọn giá trị 0 hoặc 1, rồi bấm Kiểm tra." }),
    holder,
    el("div", { class: "row", style: { marginTop: "10px", gap: "8px", flexWrap: "wrap" } }, [
      el("button", { class: "btn btn-primary btn-sm", text: "Kiểm tra", onclick: check }),
      el("button", {
        class: "btn btn-outline btn-sm",
        text: "Hiện đáp án",
        onclick: () => {
          user = answer.slice();
          fills = null;
          msg.textContent = "Đây là đáp án. Hãy thử giải thích vì sao từng ô có giá trị đó.";
          msg.style.color = COLORS.text2;
          render();
        },
      }),
      el("button", {
        class: "btn btn-outline btn-sm",
        text: "Làm lại",
        onclick: () => {
          user = new Array(n).fill(null);
          fills = null;
          msg.textContent = "";
          render();
        },
      }),
    ]),
    msg,
  ]);
  render();
  return card;
}

// ---- number formatting (comma decimal, as everywhere in the app) ---------------------------
function fmtNum(v) {
  if (!Number.isFinite(v)) return String(v);
  const r = Math.abs(v) >= 100 ? Math.round(v * 10) / 10 : Number(v.toPrecision(4));
  return String(r).replace("-", "−").replace(".", ",");
}

// "Nice" tick step (1, 2, 5 x 10^k) for about `span / target`.
function niceStep(span, target = 8) {
  const raw = span / target;
  if (!(raw > 0)) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}

// Greedy lane stacking: items have pixel extents { lo, hi }; sets it.lane, returns the lane count.
function stackLanes(items) {
  items.sort((a, b) => a.lo - b.lo);
  const laneEnd = [];
  for (const it of items) {
    let k = laneEnd.findIndex((e) => it.lo >= e + 4);
    if (k < 0) k = laneEnd.length;
    laneEnd[k] = it.hi;
    it.lane = k;
  }
  return laneEnd.length;
}

// Horizontal double arrow from x0 to x1 at height ys.
function doubleArrow(svg, x0, x1, ys, color) {
  sv("line", { x1: x0, x2: x1, y1: ys, y2: ys, stroke: color, "stroke-width": 1.4 }, svg);
  const a = Math.min(4, (x1 - x0) / 3);
  sv("path", { d: `M${x0 + a} ${ys - 2.5} L${x0} ${ys} L${x0 + a} ${ys + 2.5} M${x1 - a} ${ys - 2.5} L${x1} ${ys} L${x1 - a} ${ys + 2.5}`, fill: "none", stroke: color, "stroke-width": 1.4, "stroke-linejoin": "round" }, svg);
}

// ---- drawAnalogTrace ----------------------------------------------------------------------
// drawAnalogTrace(svg, { points, vMin, vMax, x, y, width, height, tMax, color, thresholds,
//                        step = false, unit, strokeWidth = 2.2 }) -> void
// Draws a voltage-vs-time trace into the rectangle (x, y, width, height) of an existing <svg>/<g>.
//   points:     [[t, v], …] (sorted here; t from 0 to tMax). Parts outside 0..tMax are clipped
//               (linear mode interpolates at the borders), v is clamped to vMin..vMax.
//   vMin, vMax: vertical range (default: min / max of the points).
//   tMax:       time at the right edge (default: last t).
//   step:       true -> staircase (each value holds until the next point, last one until tMax);
//               false -> straight segments between points (sample a curve densely, e.g. 100 pts).
//   thresholds: [{ v, label, color }] -> dashed horizontal line with its label at the right end
//               (label may be rich text such as "V<sub>T+</sub>"; default label = v with comma
//               decimal + unit).
//   color:      trace color (default COLORS.peachDeep).
export function drawAnalogTrace(svg, o = {}) {
  const x = o.x || 0;
  const y = o.y || 0;
  const width = o.width > 0 ? o.width : 300;
  const height = o.height > 0 ? o.height : 60;
  const pts = (o.points || [])
    .filter((p) => p && Number.isFinite(p[0]) && Number.isFinite(p[1]))
    .map((p) => [p[0], p[1]])
    .sort((a, b) => a[0] - b[0]);
  const vs = pts.map((p) => p[1]);
  let vMin = Number.isFinite(o.vMin) ? o.vMin : vs.length ? Math.min(...vs) : 0;
  let vMax = Number.isFinite(o.vMax) ? o.vMax : vs.length ? Math.max(...vs) : 1;
  if (!(vMax > vMin)) vMax = vMin + 1;
  const tMax = o.tMax > 0 ? o.tMax : (pts.length && pts[pts.length - 1][0]) || 1;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const X = (t) => x + (clamp(t, 0, tMax) / tMax) * width;
  const Y = (v) => y + height - ((clamp(v, vMin, vMax) - vMin) / (vMax - vMin)) * height;
  const g = sv("g", {}, svg);

  // Threshold lines (behind the trace).
  const ths = (o.thresholds || []).filter((th) => th && Number.isFinite(th.v));
  for (const th of ths) {
    const yy = Y(th.v);
    sv("line", { x1: x, x2: x + width, y1: yy, y2: yy, stroke: th.color || COLORS.text3, "stroke-width": 1.2, "stroke-dasharray": "5 4" }, g);
  }

  // Trace.
  let seq = [];
  if (pts.length === 1) seq = [[0, pts[0][1]], [tMax, pts[0][1]]];
  else if (o.step) {
    let start = pts.findIndex((p) => p[0] > 0);
    if (start < 0) start = pts.length;
    if (start > 0) seq.push([0, pts[start - 1][1]]);
    for (let i = start; i < pts.length && pts[i][0] <= tMax; i++) {
      if (seq.length) seq.push([pts[i][0], seq[seq.length - 1][1]]);
      seq.push([pts[i][0], pts[i][1]]);
    }
    if (seq.length) seq.push([tMax, seq[seq.length - 1][1]]);
  } else {
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (i > 0) {
        const q = pts[i - 1];
        for (const edge of [0, tMax]) {
          if (q[0] < edge && p[0] > edge) seq.push([edge, q[1] + ((p[1] - q[1]) * (edge - q[0])) / (p[0] - q[0])]);
        }
      }
      if (p[0] >= 0 && p[0] <= tMax) seq.push(p);
    }
  }
  if (seq.length) {
    const d = seq.map((p, i) => `${i ? "L" : "M"}${X(p[0]).toFixed(2)} ${Y(p[1]).toFixed(2)}`).join(" ");
    sv("path", { d, fill: "none", stroke: o.color || COLORS.peachDeep, "stroke-width": o.strokeWidth || 2.2, "stroke-linejoin": "round", "stroke-linecap": "round" }, g);
  }

  // Threshold labels (on top, with a light backing so the trace never hides them).
  for (const th of ths) {
    const yy = Y(th.v);
    const label = th.label != null ? th.label : fmtNum(th.v) + (o.unit ? ` ${o.unit}` : "");
    const size = 10;
    const w = richLength(label) * size * 0.6 + 6;
    const ty = yy - 4 - size < y - 2 ? yy + size + 2 : yy - 4;
    sv("rect", { x: x + width - w - 2, y: ty - size + 1, width: w, height: size + 3, rx: 3, fill: COLORS.surface2, "fill-opacity": 0.85 }, g);
    svgText(g, x + width - 5, ty, label, { size, anchor: "end", fill: th.color || COLORS.text2, weight: "600" });
  }
}

// ---- timingDiagram, mode "continuous" -----------------------------------------------------
// Real-time axis (the caller's unit, e.g. ns or ms). Options:
//   opts.duration    total length (default: the largest t used anywhere).
//   opts.width / nameWidth / rowHeight   as in the discrete modes (640 / 64 / 34).
//   opts.timeLabels  [{ t, text }] -> dashed vertical marker at t with the text on top.
//                    { t, to, text } -> double arrow from t to `to`, text centred above it.
//                    Labels are stacked in lanes above the plot so they never overlap.
//   opts.intervals   [{ t0, t1, row, label, from, color }] -> measured-interval arrow attached to a
//                    ROW (e.g. t<sub>AQ</sub> on the "Data" row): drawn in a thin band just under row
//                    `row` (index or signal name), label centred above the arrow; dashed guides at t0
//                    (starting at row `from`, default = `row`) and at t1 (starting at `row`).
//                    Several intervals of the same row are stacked in lanes. color default roseDeep.
//   opts.axis        true | { step, unit, grid = true } -> tick numbers under the plot (comma
//                    decimal), unit written under the name column, light vertical grid at the ticks.
// Signals (all kinds take name / bar / color / role; `height` overrides the row height):
//   kind "bit"    points: [[t, v], …], v = 0 | 1 | "x" | "z" (z = high impedance, drawn in the middle).
//                 The value holds from t until the next point; before the first point the first value
//                 is extended back to 0; the last value holds until `duration`. Edges are vertical.
//   kind "clock"  points, or { period, duty = 0.5, phase = 0 }.
//   kind "bus"    segments: [{ t0, t1, label, valid = true }] -> hexagon lane ("Valid address").
//                 valid: true -> white hexagon with the label; false -> hatched grey (invalid /
//                 changing); "z" -> single middle line (high impedance). Gaps are left empty.
//                 Optional per segment: color (stroke), fill.
//   kind "analog" points: [[t, v], …], vMin, vMax, unit, thresholds: [{ v, label }], step -> drawn by
//                 drawAnalogTrace in a taller row (default 2 × rowHeight). vMax / vMin (+ unit) are
//                 written small at the top / bottom of the name column (scale: false hides them).
// All labels (names, timeLabels, intervals, bus labels, thresholds) accept the rich subset of svgText.
function continuousDiagram(opts) {
  const signals = opts.signals || [];
  const labelsIn = (opts.timeLabels || []).filter((l) => l && Number.isFinite(l.t));
  let maxT = 0;
  for (const s of signals) {
    for (const p of s.points || []) maxT = Math.max(maxT, p[0]);
    for (const sg of s.segments || []) maxT = Math.max(maxT, Number.isFinite(sg.t1) ? sg.t1 : 0);
  }
  for (const l of labelsIn) maxT = Math.max(maxT, l.t, Number.isFinite(l.to) ? l.to : 0);
  for (const iv of opts.intervals || []) if (iv) maxT = Math.max(maxT, Number.isFinite(iv.t1) ? iv.t1 : 0);
  const duration = opts.duration > 0 ? opts.duration : maxT || 1;

  // Points of one signal, sorted, covering 0 .. duration.
  function pointsOf(sig) {
    if (sig.kind === "clock" && !sig.points) {
      const period = sig.period > 0 ? sig.period : duration / 4;
      const duty = sig.duty > 0 && sig.duty < 1 ? sig.duty : 0.5;
      const phase = sig.phase || 0;
      const rel = (((0 - phase) % period) + period) % period;
      const pts = [[0, rel < duty * period ? 1 : 0]];
      for (let k = Math.floor((0 - phase) / period) - 1; phase + k * period < duration; k++) {
        const rise = phase + k * period;
        const fall = rise + duty * period;
        if (rise > 0 && rise < duration) pts.push([rise, 1]);
        if (fall > 0 && fall < duration) pts.push([fall, 0]);
      }
      return pts;
    }
    const pts = (sig.points || []).map((p) => [p[0], p[1]]);
    pts.sort((a, b) => a[0] - b[0]); // stable: equal t keep their given order (glitches)
    if (!pts.length) return [[0, "x"]];
    if (pts[0][0] > 0) pts.unshift([0, pts[0][1]]);
    return pts;
  }

  const width = opts.width || 640;
  const nameW = opts.nameWidth || 64;
  const rowH = opts.rowHeight || 34;
  const pad = 14;
  const plot = width - nameW - pad;
  const X = (t) => nameW + (Math.max(0, Math.min(duration, t)) / duration) * plot;
  const laneH = 16; // lanes of timeLabels (unchanged layout)
  const ivLaneH = 19; // lanes of row intervals (room for subscripts above the arrow)
  const hasSub = (s) => /<sub\b/i.test(String(s ?? ""));

  // Time labels above the plot, stacked into lanes by their pixel spans (text width estimated).
  const items = labelsIn.map((l) => {
    const ranged = Number.isFinite(l.to);
    const x0 = X(ranged ? Math.min(l.t, l.to) : l.t);
    const x1 = ranged ? X(Math.max(l.t, l.to)) : x0;
    const cx = (x0 + x1) / 2;
    const tw = richLength(l.text ?? "") * 6.3 + 6;
    return { l, ranged, x0, x1, cx, lo: Math.min(x0, cx - tw / 2), hi: Math.max(x1, cx + tw / 2) };
  });
  const lanes = stackLanes(items);
  const topPad = 6 + lanes * laneH + (lanes ? 4 : 0);

  // Row-attached intervals, grouped by row, each row with its own lanes.
  const rowIndex = (r) => (typeof r === "number" ? r : signals.findIndex((s) => s.name === r));
  const ivItems = signals.map(() => []);
  for (const iv of opts.intervals || []) {
    if (!iv || !Number.isFinite(iv.t0) || !Number.isFinite(iv.t1)) continue;
    const k = rowIndex(iv.row);
    if (k < 0 || k >= signals.length) continue;
    const x0 = X(Math.min(iv.t0, iv.t1));
    const x1 = X(Math.max(iv.t0, iv.t1));
    const cx = (x0 + x1) / 2;
    const tw = richLength(iv.label ?? "") * 6.3 + 6;
    ivItems[k].push({ iv, x0, x1, cx, lo: Math.min(x0, cx - tw / 2), hi: Math.max(x1, cx + tw / 2) });
  }
  const bandH = ivItems.map((list) => {
    const n = stackLanes(list);
    return n ? n * ivLaneH + 4 : 0;
  });

  // Row geometry (rows may differ in height: analog rows are taller, interval bands add space).
  const rowHOf = (sig) => (sig.height > 0 ? sig.height : sig.kind === "analog" ? rowH * 2 : rowH);
  const tops = [];
  let yCur = topPad;
  signals.forEach((sig, k) => {
    tops.push(yCur);
    yCur += rowHOf(sig) + bandH[k];
  });
  const plotBottom = yCur;
  const axis = opts.axis ? (opts.axis === true ? {} : opts.axis) : null;
  const axisH = axis ? 18 : 0;
  const totalW = width;
  const totalH = plotBottom + axisH + 6;

  const wrapper = el("div", { class: "waveform", style: { overflowX: "auto", maxWidth: "100%" } });
  const svg = sv("svg", { viewBox: `0 0 ${totalW} ${totalH}`, role: "img", "aria-label": "Giản đồ thời gian" });
  svg.style.display = "block";
  svg.style.width = "100%";
  svg.style.minWidth = `${Math.round(totalW * 0.75)}px`;
  sv("rect", { x: 0, y: 0, width: totalW, height: totalH, rx: 10, fill: COLORS.surface2 }, svg);
  const patId = `wf-hatch-${++uid}`;
  const defs = sv("defs", {}, svg);
  const pat = sv("pattern", { id: patId, width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
  sv("rect", { width: 6, height: 6, fill: COLORS.logicXBg }, pat);
  sv("line", { x1: 0, y1: 0, x2: 0, y2: 6, stroke: COLORS.logicX, "stroke-width": 2 }, pat);

  // Time axis (ticks + optional grid).
  if (axis) {
    const stepT = axis.step > 0 ? axis.step : niceStep(duration);
    const n = Math.floor(duration / stepT + 1e-9);
    for (let i = 0; i <= n; i++) {
      const t = i * stepT;
      const xx = X(t);
      if (axis.grid !== false) sv("line", { x1: xx, x2: xx, y1: topPad, y2: plotBottom, stroke: COLORS.border, "stroke-width": 1 }, svg);
      sv("line", { x1: xx, x2: xx, y1: plotBottom, y2: plotBottom + 4, stroke: COLORS.text3, "stroke-width": 1 }, svg);
      svgText(svg, xx, plotBottom + 14, fmtNum(Number(t.toPrecision(10))), { size: 10, fill: COLORS.text3, mono: true });
    }
    if (axis.unit) svgText(svg, nameW - 8, plotBottom + 14, `t (${axis.unit})`, { size: 10, anchor: "end", fill: COLORS.text3 });
  }

  // Rows.
  signals.forEach((sig, k) => {
    const rowTop = tops[k];
    const h = rowHOf(sig);
    const hi = rowTop + 7;
    const lo = rowTop + h - 7;
    const mid = (hi + lo) / 2;
    const g = sv("g", {}, svg);
    svgText(g, nameW - 8, mid + 4, sig.name || "", { size: 13, anchor: "end", weight: "600", bar: sig.bar });
    if (sig.kind === "analog") {
      drawAnalogTrace(g, { points: sig.points || [], vMin: sig.vMin, vMax: sig.vMax, x: nameW, y: hi, width: plot, height: lo - hi, tMax: duration, color: sig.color, thresholds: sig.thresholds, step: sig.step, unit: sig.unit });
      if (sig.scale !== false) {
        const vs = (sig.points || []).map((p) => p[1]).filter(Number.isFinite);
        const vMin = Number.isFinite(sig.vMin) ? sig.vMin : vs.length ? Math.min(...vs) : 0;
        let vMax = Number.isFinite(sig.vMax) ? sig.vMax : vs.length ? Math.max(...vs) : 1;
        if (!(vMax > vMin)) vMax = vMin + 1;
        const u = sig.unit ? ` ${sig.unit}` : "";
        svgText(g, nameW - 8, hi + 8, fmtNum(vMax) + u, { size: 9.5, anchor: "end", fill: COLORS.text3 });
        svgText(g, nameW - 8, lo, fmtNum(vMin) + u, { size: 9.5, anchor: "end", fill: COLORS.text3 });
        sv("line", { x1: nameW, x2: nameW, y1: hi, y2: lo, stroke: COLORS.borderStrong, "stroke-width": 1 }, g);
      }
      return;
    }
    if (sig.kind === "bus") {
      drawBusSegments(g, sig, { X, hi, lo, mid, duration, patId, color: defaultColor(sig) });
      return;
    }
    const pts = pointsOf(sig);
    const ivs = pts.map((p, i) => ({ i, t0: p[0], t1: i + 1 < pts.length ? pts[i + 1][0] : duration, v: p[1] }));
    drawBit(g, ivs, { X, hi, lo, color: defaultColor(sig), patId });
  });

  // Time labels on top of the plot.
  for (const it of items) {
    const top = 6 + it.lane * laneH;
    const color = COLORS.roseDeep;
    const cx = Math.max(nameW + 12, Math.min(totalW - 12, it.cx));
    svgText(svg, cx, top + 9 - (hasSub(it.l.text) ? 3 : 0), it.l.text ?? "", { size: 10.5, fill: COLORS.text2, weight: "600" });
    const ys = top + 12;
    const mark = (x) => sv("line", { x1: x, x2: x, y1: ys, y2: plotBottom, stroke: color, "stroke-width": 1, "stroke-dasharray": "3 3" }, svg);
    if (it.ranged) {
      mark(it.x0);
      mark(it.x1);
      doubleArrow(svg, it.x0, it.x1, ys, color);
    } else {
      mark(it.x0);
    }
  }

  // Row-attached intervals.
  ivItems.forEach((list, k) => {
    const bandTop = tops[k] + rowHOf(signals[k]);
    for (const it of list) {
      const color = it.iv.color || COLORS.roseDeep;
      const top = bandTop + it.lane * ivLaneH;
      const ys = top + 16;
      const fk = it.iv.from == null ? k : rowIndex(it.iv.from);
      const fromTop = (fk >= 0 && fk < signals.length ? tops[fk] : tops[k]) + 4;
      const guide = (xx, yTop) =>
        sv("line", { x1: xx, x2: xx, y1: Math.min(yTop, ys), y2: Math.max(yTop, ys), stroke: color, "stroke-width": 1, "stroke-dasharray": "3 3" }, svg);
      const tStart = it.iv.t0 <= it.iv.t1 ? it.x0 : it.x1;
      const tEnd = it.iv.t0 <= it.iv.t1 ? it.x1 : it.x0;
      guide(tStart, fromTop);
      guide(tEnd, tops[k] + 4);
      if (it.x1 - it.x0 > 1) doubleArrow(svg, it.x0, it.x1, ys, color);
      const cx = Math.max(nameW + 12, Math.min(totalW - 12, it.cx));
      svgText(svg, cx, top + 10, it.iv.label ?? "", { size: 10.5, fill: it.iv.color || COLORS.text2, weight: "600" });
    }
  });

  wrapper.appendChild(svg);
  return wrapper;
}

// Bus lane of mode "continuous": hexagons between real times (apexes sit exactly on t0 / t1 so two
// adjacent segments form the usual "X" crossing; flat ends at the plot borders).
function drawBusSegments(g, sig, { X, hi, lo, mid, duration, patId, color }) {
  const segs = (sig.segments || [])
    .filter((s) => s && Number.isFinite(s.t0) && Number.isFinite(s.t1) && s.t1 > s.t0)
    .slice()
    .sort((a, b) => a.t0 - b.t0);
  for (const s of segs) {
    const xa = X(s.t0);
    const xb = X(s.t1);
    if (xb - xa <= 0) continue;
    if (s.valid === "z" || s.valid === "Z") {
      sv("line", { x1: xa, x2: xb, y1: mid, y2: mid, stroke: COLORS.logicX, "stroke-width": 2 }, g);
      if (s.label) svgText(g, (xa + xb) / 2, mid - 5, s.label, { size: 10, fill: COLORS.text3 });
      continue;
    }
    const k = Math.min(5, (xb - xa) / 3);
    const ka = s.t0 <= 0 ? 0 : k;
    const kb = s.t1 >= duration ? 0 : k;
    const d = `M${xa} ${ka ? mid : hi} L${xa + ka} ${hi} L${xb - kb} ${hi} L${xb} ${kb ? mid : hi} L${xb} ${kb ? mid : lo} L${xb - kb} ${lo} L${xa + ka} ${lo} L${xa} ${ka ? mid : lo} Z`;
    const invalid = s.valid === false;
    sv(
      "path",
      {
        d,
        fill: invalid ? `url(#${patId})` : s.fill || COLORS.surface,
        stroke: invalid ? COLORS.logicX : s.color || color,
        "stroke-width": invalid ? 1.5 : 2,
        "stroke-linejoin": "round",
      },
      g,
    );
    if (s.label != null && s.label !== "") {
      const size = 11;
      const fits = richLength(s.label) * size * 0.6 <= xb - xa - 2 * k;
      if (fits) svgText(g, (xa + xb) / 2, mid + 4, s.label, { size, fill: invalid ? COLORS.text3 : COLORS.text });
    }
  }
}
