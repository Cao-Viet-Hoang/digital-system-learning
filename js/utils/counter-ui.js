// Counter UI helper (counter-ui.js) - DOM/SVG part for chapter 7 (C7-L1 .. C7-L7).
// Spec: docs/outlines/C7-C8.md, "PHẦN CHUNG CHO NHÓM", item 3. Logic lives in counter-sim.js.
//
// ---------------------------------------------------------------------------------------------
// ffChainSVG({ n, mode, edge, link, values, toggling, tValues, ckValue, tLabels })  -> <svg>
//   n         number of T flip-flops (1..8). FF0 (LSB) is drawn on the LEFT, as in the textbook.
//   mode      "ripple" (default): CK -> FF0 only, Q (or Q-bar) of FF i -> CK of FF i+1, T = 1.
//             "sync": one common CK to every FF, T1 = Q0, T2 = Q1.Q0, T3 = Q2.T2 ... (AND gates).
//   edge      "falling" (default, bubble on CK) | "rising".
//   link      ripple only: "Q" (default) | "Qbar" - which output feeds the next CK.
//   values    array indexed by i: Qi (0/1). Wires and gates are coloured by logic value.
//   toggling  array of FF indices to highlight (the FFs that are flipping right now).
//   tValues   sync only: array of T inputs (index i). Defaults to the up-counter equations.
//   ckValue   0/1 level of the CK wire (default: the idle level for the edge).
//   tLabels   sync only: draw "T1", "T2"... above the T pins (default true).
//
// counterLab(config) -> <div class="card"> with getState(), reset(), pulse(), setState(s).
//   Widget = chain diagram + Q lamps + binary/decimal readout + buttons + timing diagram.
//   Config (all optional):
//     n: 4                      initial number of bits
//     nOptions: [2, 3, 4]       show a "number of bits" selector when it has > 1 item
//     mode: "ripple" | "sync"   default "ripple"
//     edge: "falling"           initial active edge;  edgeSwitch: true shows the "cạnh ↓/↑" switch
//     link: "Q"                 initial link (ripple); linkSwitch: true shows the "Q / Q-bar" switch
//     resetMask: [3, 1]         bits that feed the NAND -> CLR-bar (ripple); maskSwitch: true shows
//                               one checkbox per Qi so learners choose it themselves (C7-L3)
//     inputFn: UP_T             sync only: (q, ctrl) => [{T}, ...] (UP_T, DOWN_T, UPDOWN_T() ...)
//     stepFn: (state, n, { edge, link, resetMask, ctrl }) => { next, transients? }
//                               overrides the default step (default = rippleStep / syncStep)
//     controls: [{ key: "C", label: "C", options: [{ value: 0, label: "0 (lên)" }, ...], value: 0 }]
//                               extra switches; the chosen values are passed as ctrl to stepFn/inputFn
//     arrowKey: "C"             control key whose value 0/1 draws an up/down arrow in the history
//     initial: 0                state after Reset
//     prediction: true          "Dự đoán trạng thái kế" input; checked on the next pulse
//     twoPhase: false           sync: separate "Bước 1: tính T" / "Bước 2: cạnh CK" buttons
//     runPulses: 8              adds a "Chạy 8 xung" button (runs exactly that many pulses)
//     autoRun: true             adds "Chạy" / "Dừng";  interval: 700 ms between auto pulses
//     rippleDelay: 150          ms per stage of the ripple animation (0 = no animation)
//     showWave: true            timing diagram (CK, Q0..Qn-1, + waveCtrl rows, + T rows if waveT)
//     waveCtrl: ["C"]           control keys drawn as extra rows (default: all controls)
//     waveT: false              sync: add rows T1 .. T(n-1) (= inputs before each edge)
//     waveBus: false            add a bus row with the decimal value
//     showPeriod: false         show "Chu kỳ đo được: mod N" (simulated from the initial state)
//     showHistory: true         strip of decimal values of the last pulses
//     showTransients: true      list the ripple intermediate states after each pulse
//     title: "..."              small hint line at the top
//     onStep(info)              after each pulse: { before, after, transients, toggled, cleared,
//                               ctrl, count, predictionOk (true/false/null) }
//     onChange(st)              after Reset / n / edge / link / mask / control changes
//   Example (C7-L2 lab):
//     counterLab({ n: 3, edge: "falling", link: "Q", edgeSwitch: true, linkSwitch: true, runPulses: 8 })
//   Example (C7-L6 lab):
//     counterLab({ n: 4, mode: "sync", inputFn: UPDOWN_T(), arrowKey: "C", waveT: true,
//       controls: [{ key: "C", label: "C = Ū/D", value: 0,
//                    options: [{ value: 0, label: "0 = lên" }, { value: 1, label: "1 = xuống" }] }] })
import { COLORS } from "./colors.js";
import { el } from "./dom.js";
import { drawGate, drawWire } from "./gates.js";
import { drawFFSymbol } from "./flipflop.js";
import { timingDiagram, svgText } from "./waveform.js";
import { rippleStep, syncStep, UP_T, qBits, stateStr } from "./counter-sim.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const sv = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
};
const ov = (t) => `<span style="text-decoration:overline">${t}</span>`;
const WIRE = { colorOn: COLORS.logic1, colorOff: COLORS.logic0, colorIdle: COLORS.text3, width: 2.5 };
const wire = (svg, pts, v) => drawWire(svg, pts, v, WIRE);
const dot = (svg, x, y, v) => sv("circle", { cx: x, cy: y, r: 3.5, fill: v === 1 ? COLORS.logic1 : COLORS.logic0 }, svg);

// ---------------------------------------------------------------------------------------------
// ffChainSVG
// ---------------------------------------------------------------------------------------------

export function ffChainSVG({ n = 4, mode = "ripple", edge = "falling", link = "Q", values, toggling = [], tValues, ckValue, tLabels = true } = {}) {
  const sync = mode === "sync";
  const q = values || new Array(n).fill(0);
  const tv = tValues || UP_T(q).map((o) => o.T);
  const idleCK = edge === "falling" ? 1 : 0;
  const ck = ckValue === undefined ? idleCK : ckValue;
  const hot = new Set(toggling);

  const FFW = 84, FFH = 110, GAP = sync ? 150 : 56;
  const X0 = 74; // room for the external CK entry
  const Y0 = sync ? 34 : 26;
  const pitch = FFW + GAP;
  const totalW = X0 + n * FFW + (n - 1) * GAP + 56;
  const totalH = Y0 + FFH + (sync ? 38 : 36);
  const svg = sv("svg", { viewBox: `0 0 ${totalW} ${totalH}`, role: "img", "aria-label": sync ? "Mạch đếm đồng bộ" : "Mạch đếm không đồng bộ" });
  svg.style.display = "block";
  svg.style.width = "100%";
  svg.style.maxWidth = `${totalW}px`;
  svg.style.minWidth = `${Math.round(totalW * 0.7)}px`;
  const xs = Array.from({ length: n }, (_, i) => X0 + i * pitch);
  const ckY = Y0 + 75; // CK pin height

  // CK of each FF (ripple: depends on the previous stage).
  const ckOf = (i) => {
    if (sync || i === 0) return ck;
    return link === "Qbar" ? 1 - q[i - 1] : q[i - 1];
  };

  // External CK entry.
  svgText(svg, 6, ckY + 4, "CK", { size: 13, anchor: "start", weight: "700" });
  wire(svg, [{ x: 34, y: ckY }, { x: xs[0], y: ckY }], ck);

  // Sync: common CK bus along the bottom + drops.
  if (sync) {
    const busY = Y0 + FFH + 22;
    wire(svg, [{ x: 20, y: ckY }, { x: 20, y: busY }, { x: xs[n - 1] - 12, y: busY }], ck);
    for (let i = 0; i < n; i++) {
      const dx = xs[i] - 12;
      if (i > 0) {
        wire(svg, [{ x: dx, y: busY }, { x: dx, y: ckY }, { x: xs[i], y: ckY }], ck);
        dot(svg, dx, busY, ck);
      }
    }
    dot(svg, 20, ckY, ck);
  }

  // Gates / T wires of sync mode.
  const sourceX = []; // x where T(i) leaves its source (for the branch up to the T track)
  if (sync) {
    const track = Y0 - 20;
    for (let i = 1; i < n; i++) {
      const xr = xs[i - 1] + FFW;
      if (i === 1) {
        wire(svg, [{ x: xr, y: Y0 + 35 }, { x: xs[1], y: Y0 + 35 }], tv[1]);
        sourceX[1] = xr + 10;
        dot(svg, xr + 10, Y0 + 35, tv[1]);
      } else {
        const gx = xr + 52;
        const g = drawGate(svg, "AND", gx, Y0 + 15);
        // inputs: A = T(i-1) from the track above, B = Q(i-1) from the FF output.
        const tx = gx - 14;
        wire(svg, [{ x: sourceX[i - 1], y: track }, { x: tx, y: track }, { x: tx, y: g.inA.y }, g.inA], tv[i - 1]);
        wire(svg, [{ x: xr, y: Y0 + 35 }, { x: xr + 12, y: Y0 + 35 }, { x: xr + 12, y: g.inB.y }, g.inB], q[i - 1]);
        wire(svg, [g.out, { x: xs[i], y: g.out.y }], tv[i]);
        sourceX[i] = g.out.x + 10;
        dot(svg, g.out.x + 10, g.out.y, tv[i]);
      }
      // Branch from the source of T(i) up to the track (needed by the next gate).
      if (i + 1 < n) {
        const sx = sourceX[i];
        wire(svg, [{ x: sx, y: Y0 + 35 }, { x: sx, y: track }], tv[i]);
      }
      if (tLabels) svgText(svg, xs[i] - 18, Y0 + 29, `T${i}`, { size: 11, fill: COLORS.text2, weight: "600" });
    }
    if (tLabels) svgText(svg, xs[0] - 18, Y0 + 29, "T0", { size: 11, fill: COLORS.text2, weight: "600" });
  }

  // Flip-flops.
  for (let i = 0; i < n; i++) {
    const x = xs[i];
    if (hot.has(i)) {
      sv("rect", { x: x + 12, y: Y0 - 4, width: FFW - 24 + 8, height: FFH + 8, rx: 8, fill: COLORS.butter, stroke: COLORS.butterDeep, "stroke-width": 2 }, svg);
    }
    drawFFSymbol(svg, "T", x, Y0, {
      edge,
      showQbar: !sync,
      values: { T: sync ? (i === 0 ? 1 : tv[i]) : 1, CK: ckOf(i), Q: q[i], Qbar: 1 - q[i] },
    });
    svgText(svg, x + 42, Y0 - 6, `FF${i}`, { size: 11, fill: COLORS.text3, weight: "600" });
    svgText(svg, x + FFW + 18, Y0 + 29, `Q${i}`, { size: 11, anchor: "start", fill: COLORS.text2, weight: "700" });
  }

  // Ripple links.
  if (!sync) {
    for (let i = 0; i + 1 < n; i++) {
      const xr = xs[i] + FFW;
      const xn = xs[i + 1];
      if (link === "Qbar") {
        wire(svg, [{ x: xr, y: Y0 + 75 }, { x: xn, y: ckY }], 1 - q[i]);
      } else {
        const yb = Y0 + FFH + 12;
        wire(svg, [{ x: xr, y: Y0 + 35 }, { x: xr + 12, y: Y0 + 35 }, { x: xr + 12, y: yb }, { x: xn - 14, y: yb }, { x: xn - 14, y: ckY }, { x: xn, y: ckY }], q[i]);
      }
    }
  }
  return svg;
}

// ---------------------------------------------------------------------------------------------
// counterLab
// ---------------------------------------------------------------------------------------------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MAX_HIST = 16;

function lamp(i, v) {
  return el("div", { style: { textAlign: "center", minWidth: "40px" } }, [
    el("div", {
      style: {
        width: "30px", height: "30px", borderRadius: "50%", margin: "0 auto",
        background: v ? COLORS.logic1 : COLORS.logic0Bg, border: `2px solid ${v ? COLORS.peachDeep : COLORS.logic0}`,
        display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "monospace", fontWeight: "700",
      },
      text: String(v),
    }),
    el("div", { class: "small text-2", text: `Q${i}` }),
  ]);
}

export function counterLab(config = {}) {
  const cfg = {
    n: 4, nOptions: null, mode: "ripple", edge: "falling", edgeSwitch: false, link: "Q", linkSwitch: false,
    resetMask: null, maskSwitch: false, inputFn: UP_T, stepFn: null, controls: [], arrowKey: null,
    initial: 0, prediction: true, twoPhase: false, runPulses: 0, autoRun: true, interval: 700,
    rippleDelay: 150, showWave: true, waveCtrl: null, waveT: false, waveBus: false, showPeriod: false,
    showHistory: true, showTransients: true, title: "", ...config,
  };
  const sync = cfg.mode === "sync";
  const st = {
    n: cfg.n, edge: cfg.edge, link: cfg.link,
    mask: Array.isArray(cfg.resetMask) ? cfg.resetMask.slice() : cfg.resetMask ? maskBits(cfg.resetMask) : [],
    state: cfg.initial & ((1 << cfg.n) - 1),
    ctrl: Object.fromEntries(cfg.controls.map((c) => [c.key, c.value !== undefined ? c.value : c.options[0].value])),
    hist: [], histInit: 0, count: 0, running: false, busy: false, timer: null, phase: 0,
    frame: null, lastInfo: null, feedback: null,
  };
  st.histInit = st.state;

  function maskBits(m) {
    const out = [];
    for (let i = 0; i < 16; i++) if (m & (1 << i)) out.push(i);
    return out;
  }
  const maskNum = () => st.mask.filter((i) => i < st.n).reduce((m, i) => m | (1 << i), 0);
  const tNow = () => cfg.inputFn(qBits(st.state, st.n), st.ctrl).map((o) => o.T);

  // ---- stepping ----
  function computeStep(state) {
    const opts = { edge: st.edge, link: st.link, resetMask: maskNum(), ctrl: st.ctrl };
    if (cfg.stepFn) return cfg.stepFn(state, st.n, opts);
    if (sync) return syncStep(state, st.n, cfg.inputFn, "T", st.ctrl);
    return rippleStep(state, st.n, opts);
  }

  // ---- DOM skeleton (persistent parts keep their state) ----
  const diagram = el("div", { style: { overflowX: "auto", maxWidth: "100%" } });
  const lampBox = el("div", { class: "row", style: { gap: "8px", alignItems: "center", flexWrap: "wrap", marginTop: "8px" } });
  const controlsBox = el("div", { style: { marginTop: "10px", display: "flex", flexDirection: "column", gap: "8px" } });
  const predInput = el("input", {
    class: "input", type: "text", inputMode: "numeric", autocomplete: "off", placeholder: "vd. 0101",
    style: { width: "110px", fontFamily: "monospace" }, "aria-label": "Dự đoán trạng thái kế",
  });
  const predFeedback = el("span", { class: "small" });
  const predBox = cfg.prediction
    ? el("div", { class: "row", style: { gap: "8px", alignItems: "center", flexWrap: "wrap" } }, [
      el("span", { class: "small text-2", text: "Dự đoán trạng thái kế (nhập các bit, MSB trước):" }), predInput, predFeedback])
    : null;
  const histBox = el("div", { class: "small mono", style: { display: "flex", gap: "4px", flexWrap: "wrap", marginTop: "8px" } });
  const noteBox = el("div", { class: "small text-2", style: { marginTop: "6px" } });
  const periodBox = el("div", { class: "small", style: { marginTop: "6px" } });
  const waveBox = el("div", { style: { marginTop: "10px" } });
  const card = el("div", { class: "card" }, [
    cfg.title ? el("div", { class: "small text-2", style: { marginBottom: "8px" }, text: cfg.title }) : null,
    diagram, lampBox, predBox ? el("div", { style: { marginTop: "8px" } }, [predBox]) : null,
    controlsBox, noteBox, periodBox, histBox, waveBox,
  ]);

  // ---- rendering ----
  function renderDiagram(frameState, toggling, ckValue) {
    const s = frameState === undefined ? st.state : frameState;
    const q = qBits(s, st.n);
    const tValues = sync ? cfg.inputFn(q, st.ctrl).map((o) => o.T) : undefined;
    const tog = toggling || (sync && cfg.twoPhase && st.phase === 1 ? tValues.map((t, i) => (t ? i : -1)).filter((i) => i >= 0) : []);
    diagram.replaceChildren(ffChainSVG({ n: st.n, mode: cfg.mode, edge: st.edge, link: st.link, values: q, toggling: tog, tValues, ckValue }));
    const dec = String(s).replace(".", ",");
    lampBox.replaceChildren(
      ...q.map((v, i) => lamp(i, v)).reverse(),
      el("div", { class: "mono", style: { marginLeft: "10px", fontSize: "1.05em" }, html: `Q${st.n - 1}…Q0 = <b>${stateStr(s, st.n)}</b> = <b>${dec}</b>` }),
    );
  }

  function seg(items, current, onPick) {
    return el("div", { class: "row", style: { gap: "6px", flexWrap: "wrap", alignItems: "center" } }, items.map((it) =>
      el("button", {
        class: `btn btn-sm ${it.value === current ? "btn-primary" : "btn-outline"}`, html: it.label,
        disabled: st.busy || st.running ? true : undefined, onclick: () => onPick(it.value),
      })));
  }
  const label = (t) => el("span", { class: "small text-2", text: t });

  function renderControls() {
    const arrow = st.edge === "falling" ? "↓" : "↑";
    const lockd = st.busy;
    const rows = [];
    if (cfg.nOptions && cfg.nOptions.length > 1) {
      rows.push(el("div", { class: "row", style: { gap: "8px", alignItems: "center", flexWrap: "wrap" } }, [
        label("Số bit:"), seg(cfg.nOptions.map((v) => ({ value: v, label: `${v}` })), st.n, (v) => { st.n = v; st.state = cfg.initial & ((1 << v) - 1); resetHistory(); changed(); })]));
    }
    if (cfg.edgeSwitch) {
      rows.push(el("div", { class: "row", style: { gap: "8px", alignItems: "center", flexWrap: "wrap" } }, [
        label("Loại cạnh kích của FF:"), seg([{ value: "falling", label: "↓ xuống" }, { value: "rising", label: "↑ lên" }], st.edge, (v) => { st.edge = v; resetAll(); })]));
    }
    if (cfg.linkSwitch && !sync) {
      rows.push(el("div", { class: "row", style: { gap: "8px", alignItems: "center", flexWrap: "wrap" } }, [
        label("Nối vào CK tầng sau:"), seg([{ value: "Q", label: "Q" }, { value: "Qbar", label: ov("Q") }], st.link, (v) => { st.link = v; resetAll(); })]));
    }
    for (const c of cfg.controls) {
      rows.push(el("div", { class: "row", style: { gap: "8px", alignItems: "center", flexWrap: "wrap" } }, [
        label(`${c.label || c.key}:`), seg(c.options, st.ctrl[c.key], (v) => { st.ctrl[c.key] = v; changed(true); })]));
    }
    if (cfg.maskSwitch && !sync) {
      rows.push(el("div", { class: "row", style: { gap: "10px", alignItems: "center", flexWrap: "wrap" } }, [
        label("Các Q nối vào cổng NAND → CLR̅:"),
        ...Array.from({ length: st.n }, (_, k) => st.n - 1 - k).map((i) =>
          el("label", { class: "small", style: { display: "inline-flex", gap: "4px", alignItems: "center", cursor: "pointer" } }, [
            el("input", { type: "checkbox", checked: st.mask.includes(i), disabled: lockd || st.running ? true : undefined,
              onchange: (e) => { st.mask = e.target.checked ? [...st.mask, i] : st.mask.filter((j) => j !== i); resetAll(); } }),
            `Q${i}`]))]));
    }
    const btns = [];
    const dis = lockd ? true : undefined;
    if (sync && cfg.twoPhase) {
      btns.push(el("button", { class: "btn btn-outline btn-sm", text: "Bước 1: tính T", disabled: dis || st.phase === 1 ? true : undefined, onclick: () => { st.phase = 1; renderAll(); } }));
      btns.push(el("button", { class: "btn btn-primary btn-sm", text: `Bước 2: cạnh CK ${arrow}`, disabled: dis || st.phase === 0 ? true : undefined, onclick: () => pulse() }));
    } else {
      btns.push(el("button", { class: "btn btn-primary btn-sm", text: `Xung CK ${arrow}`, disabled: dis || st.running ? true : undefined, onclick: () => pulse() }));
    }
    if (cfg.runPulses) btns.push(el("button", { class: "btn btn-outline btn-sm", text: `Chạy ${cfg.runPulses} xung`, disabled: dis || st.running ? true : undefined, onclick: () => runN(cfg.runPulses) }));
    if (cfg.autoRun) btns.push(el("button", { class: "btn btn-outline btn-sm", text: st.running ? "Dừng" : "Chạy", onclick: () => (st.running ? stopRun() : startRun()) }));
    btns.push(el("button", { class: "btn btn-outline btn-sm", text: `Reset ${stateStr(cfg.initial & ((1 << st.n) - 1), st.n)}`, onclick: () => resetAll() }));
    rows.push(el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap" } }, btns));
    controlsBox.replaceChildren(...rows);
  }

  function renderHistory() {
    if (!cfg.showHistory) return;
    histBox.replaceChildren(...st.hist.map((h) => {
      const ar = cfg.arrowKey && h.ctrl[cfg.arrowKey] !== undefined ? (h.ctrl[cfg.arrowKey] ? "↓" : "↑") : "";
      return el("span", { style: { padding: "2px 6px", borderRadius: "6px", background: COLORS.surface2 }, text: `${ar}${h.state}` });
    }));
    if (st.hist.length === 0) histBox.replaceChildren();
  }

  function renderNotes() {
    const info = st.lastInfo;
    const parts = [];
    if (cfg.showTransients && info && info.transients && info.transients.length) {
      const list = info.transients.map((t) => stateStr(t, st.n)).join(" → ");
      parts.push(info.cleared
        ? `Trạng thái thoáng qua rồi bị xóa về ${stateStr(0, st.n)}: ${list} (trạng thái ${stateStr(info.resetState, st.n)} chỉ tồn tại rất ngắn).`
        : `Các trạng thái trung gian trong lần gợn vừa rồi: ${stateStr(info.before, st.n)} → ${list} → ${stateStr(info.after, st.n)}.`);
    }
    noteBox.textContent = parts.join(" ");
    if (cfg.showPeriod) {
      const per = measurePeriod();
      periodBox.innerHTML = per ? `Chu kỳ đo được từ trạng thái ${stateStr(cfg.initial, st.n)}: <b>mod ${per}</b>.` : "";
    }
  }

  function measurePeriod() {
    const seen = new Map();
    let s = cfg.initial & ((1 << st.n) - 1);
    for (let k = 0; k <= (1 << st.n) + 2; k++) {
      if (seen.has(s)) return k - seen.get(s);
      seen.set(s, k);
      s = computeStep(s).next;
    }
    return 0;
  }

  function renderWave() {
    if (!cfg.showWave) return;
    if (!st.hist.length) {
      waveBox.replaceChildren(el("div", { class: "small text-2", text: "Giản đồ thời gian sẽ hiện ở đây sau xung CK đầu tiên." }));
      return;
    }
    const h = st.hist;
    const bit = (s, i) => (s >> i) & 1;
    const signals = [{ name: "CK", kind: "clock", values: h.map(() => 1) }];
    const ctrlKeys = cfg.waveCtrl || cfg.controls.map((c) => c.key);
    for (const k of ctrlKeys) signals.push({ name: k, kind: "bit", values: h.map((x) => x.ctrl[k]) });
    if (sync && cfg.waveT) for (let i = 1; i < st.n; i++) signals.push({ name: `T${i}`, kind: "bit", values: h.map((x) => x.t[i]) });
    for (let i = 0; i < st.n; i++) signals.push({ name: `Q${i}`, kind: "bit", role: "output", initial: bit(st.histInit, i), values: h.map((x) => bit(x.state, i)) });
    if (cfg.waveBus) signals.push({ name: "N", kind: "bus", role: "output", initial: st.histInit, values: h.map((x) => x.state) });
    waveBox.replaceChildren(timingDiagram({
      signals, steps: h.length, mode: "period", edge: st.edge, width: 560, showValues: true,
      labels: h.map((x) => String(x.index)), highlightStep: h.length - 1,
    }));
  }

  function renderAll() {
    renderDiagram(st.frame === null ? undefined : st.frame.state, st.frame ? st.frame.toggling : undefined, st.frame ? st.frame.ck : undefined);
    renderControls();
    renderHistory();
    renderNotes();
    renderWave();
  }

  // ---- actions ----
  function resetHistory() {
    st.hist = [];
    st.histInit = st.state;
    st.count = 0;
    st.lastInfo = null;
    st.phase = 0;
    st.frame = null;
    predFeedback.textContent = "";
  }
  function changed() { renderAll(); if (typeof cfg.onChange === "function") cfg.onChange(snapshot()); }
  function resetAll() {
    stopRun(true);
    st.state = cfg.initial & ((1 << st.n) - 1);
    resetHistory();
    changed();
  }
  const snapshot = () => ({ n: st.n, edge: st.edge, link: st.link, state: st.state, ctrl: { ...st.ctrl }, resetMask: maskNum(), count: st.count });

  function checkPrediction(after) {
    if (!predBox) return null;
    const raw = predInput.value.trim();
    predInput.value = "";
    if (!raw) { predFeedback.textContent = ""; return null; }
    const expect = stateStr(after, st.n);
    const ok = raw === expect;
    predFeedback.textContent = ok ? `Đúng! Trạng thái kế là ${expect}.` : `Chưa đúng: bạn đoán ${raw}, mạch cho ${expect}. Thử lần theo từng FF để tìm chỗ sai.`;
    predFeedback.style.color = ok ? COLORS.success : COLORS.error;
    return ok;
  }

  async function pulse() {
    if (st.busy) return;
    st.busy = true;
    const before = st.state;
    const tBefore = sync ? tNow() : [];
    const res = computeStep(before);
    const path = [before, ...(res.transients || []), res.next];
    // Ripple animation: show each stage of the ripple with the toggling FF(s) highlighted.
    if (!sync && cfg.rippleDelay > 0) {
      const activeCK = st.edge === "falling" ? 0 : 1;
      for (let k = 1; k < path.length; k++) {
        const a = qBits(path[k - 1], st.n);
        const b = qBits(path[k], st.n);
        const tog = b.map((v, i) => (v !== a[i] ? i : -1)).filter((i) => i >= 0);
        renderDiagram(path[k], tog, activeCK);
        renderControls();
        await sleep(cfg.rippleDelay);
      }
    }
    st.frame = null;
    st.state = res.next;
    st.count += 1;
    st.phase = 0;
    st.hist.push({ index: st.count, state: res.next, ctrl: { ...st.ctrl }, t: tBefore });
    if (st.hist.length > MAX_HIST) st.histInit = st.hist.shift().state;
    st.lastInfo = { ...res, before, after: res.next };
    const ok = checkPrediction(res.next);
    st.busy = false;
    renderAll();
    if (typeof cfg.onStep === "function") {
      cfg.onStep({ before, after: res.next, transients: res.transients || [], toggled: res.toggled || [], cleared: !!res.cleared, ctrl: { ...st.ctrl }, count: st.count, predictionOk: ok });
    }
  }

  async function runN(k) {
    for (let i = 0; i < k && !st.busy; i++) {
      await pulse();
      await sleep(120);
    }
  }
  function startRun() {
    st.running = true;
    const gap = Math.max(cfg.interval, st.n * cfg.rippleDelay + 250);
    const tick = async () => {
      if (!st.running) return;
      if (!card.isConnected) { stopRun(true); return; }
      await pulse();
      if (st.running) st.timer = setTimeout(tick, gap);
    };
    renderControls();
    tick();
  }
  function stopRun(silent) {
    st.running = false;
    clearTimeout(st.timer);
    if (!silent) renderControls();
  }

  renderAll();
  card.getState = () => ({ state: st.state, n: st.n, edge: st.edge, link: st.link, ctrl: { ...st.ctrl }, count: st.count });
  card.reset = resetAll;
  card.pulse = pulse;
  card.setState = (s) => { st.state = s; resetHistory(); changed(); };
  return card;
}
