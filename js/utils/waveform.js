// Timing-diagram helper (waveform.js).
// Spec: docs/outlines/C6.md, section "(1) Helper dùng chung", part b.
//
// Data model: a diagram has `steps` equal time intervals (0 .. steps-1). Each signal has a
// `values` array of length `steps`; values[i] applies to interval i.
//
// Implemented now (discrete time): mode "period" and mode "slot"; kinds "clock", "bit", "bus".
// Reserved for later chapters (same signatures, NOT implemented yet): mode "continuous",
// kind "analog", drawAnalogTrace. Asking for them throws a clear error.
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

// SVG text with optional overline (bar:true) drawn as a line, so it renders the same everywhere.
export function svgText(parent, x, y, text, o = {}) {
  const size = o.size || 12;
  const anchor = o.anchor || "middle";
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
  t.textContent = String(text);
  t.style.pointerEvents = "none";
  if (o.bar) {
    const w = String(text).length * size * 0.6;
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
    throw new Error("timingDiagram: mode 'continuous' is reserved for later chapters (not implemented yet).");
  }
  if ((opts.signals || []).some((s) => s.kind === "analog")) {
    throw new Error("timingDiagram: kind 'analog' is reserved for later chapters (not implemented yet).");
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
  const y = (v) => (v === 1 ? hi : lo);
  const line = (x1, y1, x2, y2) =>
    sv("line", { x1, y1, x2, y2, stroke: color, "stroke-width": 2.2, "stroke-linecap": "square" }, g);
  runs.forEach((r, n) => {
    const xa = X(r.t0);
    const xb = X(r.t1);
    if (isX(r.v)) {
      sv("rect", { x: xa, y: hi, width: xb - xa, height: lo - hi, fill: `url(#${patId})` }, g);
      sv("line", { x1: xa, y1: hi, x2: xb, y2: hi, stroke: COLORS.logicX, "stroke-width": 1.5 }, g);
      sv("line", { x1: xa, y1: lo, x2: xb, y2: lo, stroke: COLORS.logicX, "stroke-width": 1.5 }, g);
      return;
    }
    line(xa, y(r.v), xb, y(r.v));
    const nx = runs[n + 1];
    if (nx && nx.t0 === r.t1 && !isX(nx.v) && nx.v !== r.v) line(xb, hi, xb, lo);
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
