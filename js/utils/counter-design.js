// Counter design helper (counter-design.js) for chapter 8 (C8-L1 .. C8-L6).
// Spec: docs/outlines/C7-C8.md, "PHẦN CHUNG CHO NHÓM", item 5.
//
// Part 1 (pure logic, no DOM): excitation, inputNamesFor, buildStateTable, deriveEquations,
//   simulateAll, findLockouts, sequenceUp / sequenceDown helpers.
// Part 2 (DOM / SVG): stateGraphSVG, designBoard.   (see the JSDoc above each export)
//
// Conventions: a state is an integer; bit i is Qi (Q0 = LSB). Don't-care is the lowercase string "x"
// inside data (as in flipflop.js); it is shown as "X" to learners. Input names are flat strings:
// T2, T1, T0 (or D..., or J2, K2, J1, K1 ... for JK), index = flip-flop number.
// Equations are HTML strings with overlines, produced by termHTML() of kmap-view.js (same markup as ov()).
import { COLORS } from "./colors.js";
import { el } from "./dom.js";
import { FF_EXCITATION } from "./flipflop.js";
import { solveGroups, kmapView } from "./kmap-view.js";
import { syncStep, qBits, stateStr } from "./counter-sim.js";

// Overline (same markup as ov() in lesson-ui.js; kept local so this file stays free of lesson-ui's browser-only imports).
export const ov = (t) => `<span style="text-decoration:overline">${t}</span>`;

// =====================================================================
// Part 1: logic
// =====================================================================

// Input names of one flip-flop type, in the order of FF_EXCITATION: T -> ["T"], JK -> ["J", "K"].
export function ffInputKeys(type) {
  if (!FF_EXCITATION[type]) throw new Error(`counter-design: unknown flip-flop type ${type}`);
  return Object.keys(FF_EXCITATION[type]["00"]);
}

// Flat input names, MSB first: ("T", 3) -> ["T3","T2","T1","T0"]; JK -> ["J3","K3","J2","K2",...].
export function inputNamesFor(type, n) {
  const keys = ffInputKeys(type);
  const out = [];
  for (let i = n - 1; i >= 0; i--) for (const k of keys) out.push(`${k}${i}`);
  return out;
}

// Excitation of one flip-flop for the transition Qn -> Qn+1 (looks up FF_EXCITATION, never re-implemented).
// qn1 === "x" (unused state, next unknown) gives all-"x". Returns a copy, e.g. excitation("JK", 0, 1) = { J: 1, K: "x" }.
export function excitation(type, qn, qn1) {
  if (qn1 === "x" || qn === "x") return Object.fromEntries(ffInputKeys(type).map((k) => [k, "x"]));
  return { ...FF_EXCITATION[type]["" + qn + qn1] };
}

// Natural sequences.
export const sequenceUp = (n) => Array.from({ length: 1 << n }, (_, i) => i);
export const sequenceDown = (n) => sequenceUp(n).reverse();

// Names of the variables, MSB first: ["Q3","Q2","Q1","Q0"].
export const qNames = (n) => Array.from({ length: n }, (_, k) => `Q${n - 1 - k}`);

// State table for a cyclic sequence (the last state goes back to the first).
//   sequence: e.g. [0,1,2,...,9]; returns one row for EVERY state 0..2^n-1, in order of `present`:
//   { present, used, next, inputs }, inputs = { T2: 0, T1: 1, T0: 1 } (flat names).
//   Unused states: next = "x"; inputs are
//     opts.unused = "x" (default)   all "x" (don't care: gives the shortest equations, must be re-checked)
//     opts.unused = 0               all 0
//     opts.unused = "textbook"      0, except a column that is 1 in EVERY used row stays 1 (so T0 = 1), which is the
//                                   "spare cells = 0" attempt of C8-L3 example 2 (PDF Hình 8-8); it gives lockouts.
export function buildStateTable(sequence, n, ffType, { unused = "x" } = {}) {
  const keys = ffInputKeys(ffType);
  const nextOf = new Map(sequence.map((s, k) => [s, sequence[(k + 1) % sequence.length]]));
  const rows = [];
  for (let s = 0; s < 1 << n; s++) {
    const used = nextOf.has(s);
    const next = used ? nextOf.get(s) : "x";
    rows.push({ present: s, used, next, inputs: rowInputs(s, next, n, ffType, keys, used ? null : unused === "x" ? "x" : 0) });
  }
  if (unused === "textbook") {
    for (const name of Object.keys(rows[0].inputs)) {
      if (rows.filter((r) => r.used).every((r) => r.inputs[name] === 1)) for (const r of rows) if (!r.used) r.inputs[name] = 1;
    }
  }
  return rows;
}

function rowInputs(present, next, n, ffType, keys, unusedFill) {
  const q = qBits(present, n);
  const q1 = next === "x" ? null : qBits(next, n);
  const out = {};
  for (let i = 0; i < n; i++) {
    const ex = q1 ? excitation(ffType, q[i], q1[i]) : excitation(ffType, 0, "x");
    for (const k of keys) out[`${k}${i}`] = unusedFill === 0 && !q1 ? 0 : ex[k];
  }
  return out;
}

// Minimal SOP equations of every flip-flop input, from a state table.
//   forced: { [unusedState]: nextState } gives a spare state a definite next state (used to fix a lockout);
//   its input cells are recomputed from the excitation table before simplifying.
// Returns { n, ffType, names, equations, values, inputsFor, expr, html } where
//   names              flat input names, MSB first
//   equations[name]    { name, ff, cells (0|1|"X"), expr, terms, groups, constant, coverCount }
//   values[name]       array (index = state) of the 0/1 value the simplified equation gives in every state
//   inputsFor(state)   per-FF input objects [{T}, ...] (index 0 = FF0), usable as syncStep's inputFn result
//   expr(name)         HTML of the right-hand side ("1" / "0" for constants); html(name) = "T2 = ..."
export function deriveEquations(table, n, ffType, forced = {}) {
  const keys = ffInputKeys(ffType);
  const names = inputNamesFor(ffType, n);
  const vars = qNames(n);
  const rows = table.map((r) => {
    if (!r.used && forced[r.present] !== undefined) {
      const next = forced[r.present];
      return { ...r, next, inputs: rowInputs(r.present, next, n, ffType, keys, null) };
    }
    return r;
  });
  const equations = {};
  const values = {};
  for (const name of names) {
    const cells = rows.map((r) => (r.inputs[name] === "x" ? "X" : r.inputs[name]));
    const sol = solveGroups(cells, vars);
    const ones = new Set();
    if (sol.constant === "1") for (let s = 0; s < 1 << n; s++) ones.add(s);
    for (const g of sol.groups) for (const c of g.cells) ones.add(c);
    equations[name] = {
      name, ff: Number(name.slice(1)), cells, expr: sol.expression, terms: sol.terms,
      groups: sol.groups, constant: sol.constant, coverCount: sol.coverCount,
    };
    values[name] = Array.from({ length: 1 << n }, (_, s) => (ones.has(s) ? 1 : 0));
  }
  const inputsFor = (state) =>
    Array.from({ length: n }, (_, i) => Object.fromEntries(keys.map((k) => [k, values[`${k}${i}`][state]])));
  return {
    n, ffType, names, equations, values, inputsFor, rows,
    expr: (name) => equations[name].expr,
    html: (name) => `${name} = ${equations[name].expr}`,
  };
}

// next-state map of every one of the 2^n states, using the derived equations and ffNext (via syncStep).
export function simulateAll(eqs, n, ffType = eqs.ffType) {
  const next = new Map();
  for (let s = 0; s < 1 << n; s++) next.set(s, syncStep(s, n, (q) => eqs.inputsFor(fromQ(q)), ffType).next);
  return next;
}
const fromQ = (q) => q.reduce((acc, b, i) => acc | (b << i), 0);

// Analyse a next-state map against the intended cyclic sequence.
// Returns {
//   sequenceOk     the sequence states really go s0 -> s1 -> ... -> s0
//   mismatches     [{ state, expected, actual }] for sequence states that go elsewhere
//   unused         spare states (not in the sequence), ascending
//   paths          Map spare state -> [state, ..., first state inside the sequence]   (only if it gets in)
//   steps          Map spare state -> number of clock pulses needed to enter the sequence
//   lockouts       array of cycles [s, ...] that lie entirely outside the sequence (each listed once)
//   locked         spare states that never reach the sequence (they sit in or lead to a lockout cycle)
//   selfStarting   true if every spare state reaches the sequence (no lockout)
// }
export function findLockouts(nextMap, sequence) {
  const inSeq = new Set(sequence);
  const mismatches = [];
  sequence.forEach((s, k) => {
    const expected = sequence[(k + 1) % sequence.length];
    if (nextMap.get(s) !== expected) mismatches.push({ state: s, expected, actual: nextMap.get(s) });
  });
  const unused = [...nextMap.keys()].filter((s) => !inSeq.has(s)).sort((a, b) => a - b);
  const paths = new Map();
  const steps = new Map();
  const lockouts = [];
  const locked = [];
  const seenCycle = new Set();
  for (const s of unused) {
    const path = [s];
    const seen = new Map([[s, 0]]);
    let cur = s;
    for (;;) {
      cur = nextMap.get(cur);
      if (inSeq.has(cur)) {
        path.push(cur);
        paths.set(s, path);
        steps.set(s, path.length - 1);
        break;
      }
      if (seen.has(cur)) {
        const cyc = path.slice(seen.get(cur));
        const key = [...cyc].sort((a, b) => a - b).join(",");
        if (!seenCycle.has(key)) {
          seenCycle.add(key);
          // Start the list at the smallest state so the output is stable.
          const m = cyc.indexOf(Math.min(...cyc));
          lockouts.push([...cyc.slice(m), ...cyc.slice(0, m)]);
        }
        locked.push(s);
        break;
      }
      seen.set(cur, path.length);
      path.push(cur);
    }
  }
  return { sequenceOk: mismatches.length === 0, mismatches, unused, paths, steps, lockouts, locked, selfStarting: locked.length === 0 };
}

// =====================================================================
// Part 2: drawing / widgets  (appended below)
// =====================================================================

// ---- cost of a set of equations (for the T / D / JK comparison tables of C8-L4 .. C8-L6) ----------
// literals = variable occurrences in all product terms; gates = 2-input gates (AND inside terms +
// OR between terms), inverters not counted. Constants cost nothing.
export function equationCost(eqs) {
  let literals = 0;
  let gates = 0;
  for (const name of eqs.names) {
    const e = eqs.equations[name];
    if (e.constant !== undefined) continue;
    for (const t of e.terms) {
      const lits = (t.match(/Q\d/g) || []).length;
      literals += lits;
      gates += Math.max(0, lits - 1);
    }
    gates += Math.max(0, e.terms.length - 1);
  }
  return { literals, gates };
}

// Rows { type, literals, gates, selfStarting, sequenceOk } for several flip-flop types on the same sequence.
export function compareFFTypes(sequence, n, types = ["T", "D", "JK"], opts = {}) {
  return types.map((type) => {
    const eqs = deriveEquations(buildStateTable(sequence, n, type, opts), n, type);
    const a = findLockouts(simulateAll(eqs, n, type), sequence);
    return { type, ...equationCost(eqs), selfStarting: a.selfStarting, sequenceOk: a.sequenceOk };
  });
}

// ---- state diagram ---------------------------------------------------------------------------

const SVG_NS = "http://www.w3.org/2000/svg";
const sv = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
};
let markerUid = 0;

// State-transition diagram of ALL 2^n states.
//   nextMap   Map state -> next state (from simulateAll)
//   sequence  the intended cyclic sequence: its states sit on a big circle (clockwise, first at the top);
//             spare states are grey nodes on an outer ring; lockout cycles and the states stuck in them are red.
//   opts      { n, highlight: [states drawn yellow], showBinary: true }
// Returns a <div> (scrollable) holding the SVG and a one-line legend.
export function stateGraphSVG(nextMap, sequence, { n, highlight = [], showBinary = true } = {}) {
  const bits = n || Math.max(1, Math.round(Math.log2(nextMap.size)));
  const an = findLockouts(nextMap, sequence);
  const m = sequence.length;
  const r = 20;
  const R = Math.max(70, (m * 56) / (2 * Math.PI));
  const outer = an.unused.length > 0;
  const Ro = R + 82;
  const half = (outer ? Ro : R) + r + 30;
  const size = 2 * half;
  const svg = sv("svg", { viewBox: `0 0 ${size} ${size}`, role: "img", "aria-label": "Sơ đồ chuyển trạng thái" });
  svg.style.display = "block";
  svg.style.width = `${size}px`;
  svg.style.maxWidth = "100%";
  svg.style.margin = "0 auto";

  // Arrow heads (one marker per colour).
  const uid = ++markerUid;
  const defs = sv("defs", {}, svg);
  const mk = (key, color) => {
    const mm = sv("marker", { id: `sg-${uid}-${key}`, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    sv("path", { d: "M0 0 L10 5 L0 10 z", fill: color }, mm);
  };
  mk("main", COLORS.text2);
  mk("spare", COLORS.text3);
  mk("lock", COLORS.error);

  const pos = new Map();
  const ang = new Map();
  sequence.forEach((s, k) => {
    const a = -Math.PI / 2 + (2 * Math.PI * k) / m;
    ang.set(s, a);
    pos.set(s, { x: half + R * Math.cos(a), y: half + R * Math.sin(a) });
  });
  // Spare states: ordered by the angle of the sequence state they eventually enter.
  const desired = (s) => {
    const p = an.paths.get(s);
    if (p) return ang.get(p[p.length - 1]);
    return -Math.PI / 2 + (Math.PI * s) / 8;
  };
  const norm = (a) => ((a + Math.PI / 2) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
  const spare = [...an.unused].sort((a, b) => norm(desired(a)) - norm(desired(b)) || a - b);
  spare.forEach((s, j) => {
    const a = (spare.length ? desired(spare[0]) : 0) + (2 * Math.PI * j) / spare.length;
    ang.set(s, a);
    pos.set(s, { x: half + Ro * Math.cos(a), y: half + Ro * Math.sin(a) });
  });

  const lockSet = new Set(an.lockouts.flat());
  const stuck = new Set(an.locked);
  const hi = new Set(highlight);
  const edgeKind = (s, t) => {
    if (lockSet.has(s) && lockSet.has(t)) return "lock";
    if (sequence.includes(s) && t === sequence[(sequence.indexOf(s) + 1) % m]) return "main";
    return "spare";
  };
  const COL = { main: COLORS.text2, spare: COLORS.text3, lock: COLORS.error };
  const unit = (dx, dy) => { const L = Math.hypot(dx, dy) || 1; return { x: dx / L, y: dy / L }; };

  // Edges first (under the nodes).
  for (const [s, t] of nextMap) {
    const kind = edgeKind(s, t);
    const a = pos.get(s);
    const b = pos.get(t);
    const attrs = { fill: "none", stroke: COL[kind], "stroke-width": kind === "lock" ? 2.6 : 2, "marker-end": `url(#sg-${uid}-${kind})` };
    if (s === t) {
      const u = unit(a.x - half, a.y - half);
      const pr = { x: -u.y, y: u.x };
      const p1 = { x: a.x + u.x * r + pr.x * 8, y: a.y + u.y * r + pr.y * 8 };
      const p2 = { x: a.x + u.x * (r + 2) - pr.x * 8, y: a.y + u.y * (r + 2) - pr.y * 8 };
      const c1 = { x: a.x + u.x * (r + 36) + pr.x * 26, y: a.y + u.y * (r + 36) + pr.y * 26 };
      const c2 = { x: a.x + u.x * (r + 36) - pr.x * 26, y: a.y + u.y * (r + 36) - pr.y * 26 };
      sv("path", { ...attrs, d: `M${p1.x} ${p1.y} C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${p2.x} ${p2.y}` }, svg);
      continue;
    }
    const sa = sequence.includes(s);
    const sb = sequence.includes(t);
    if (kind === "main" && m >= 3) {
      const da = (r + 3) / R;
      const a0 = ang.get(s) + da;
      const a1 = ang.get(t) - da + (ang.get(t) <= ang.get(s) ? 2 * Math.PI : 0);
      const p1 = { x: half + R * Math.cos(a0), y: half + R * Math.sin(a0) };
      const p2 = { x: half + R * Math.cos(a1), y: half + R * Math.sin(a1) };
      sv("path", { ...attrs, d: `M${p1.x} ${p1.y} A${R} ${R} 0 0 1 ${p2.x} ${p2.y}` }, svg);
      continue;
    }
    // Curved edge: bend sideways so that A->B and B->A do not overlap.
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const u = unit(b.x - a.x, b.y - a.y);
    const bend = sa && sb ? 40 : 22;
    const c = { x: mid.x - u.y * bend, y: mid.y + u.x * bend };
    const ua = unit(c.x - a.x, c.y - a.y);
    const ub = unit(c.x - b.x, c.y - b.y);
    const p1 = { x: a.x + ua.x * r, y: a.y + ua.y * r };
    const p2 = { x: b.x + ub.x * (r + 3), y: b.y + ub.y * (r + 3) };
    sv("path", { ...attrs, d: `M${p1.x} ${p1.y} Q${c.x} ${c.y} ${p2.x} ${p2.y}` }, svg);
  }

  // Nodes.
  for (const [s, p] of pos) {
    const used = sequence.includes(s);
    const bad = stuck.has(s) || lockSet.has(s);
    sv("circle", {
      cx: p.x, cy: p.y, r,
      fill: hi.has(s) ? COLORS.butter : bad ? COLORS.errorBg : used ? COLORS.mint : COLORS.surface3,
      stroke: hi.has(s) ? COLORS.butterDeep : bad ? COLORS.error : COLORS.text2, "stroke-width": hi.has(s) ? 3 : 1.8,
    }, svg);
    const t1 = sv("text", { x: p.x, y: p.y + (showBinary ? 0 : 5), "text-anchor": "middle", "font-size": 12, "font-weight": 700, "font-family": "Inter, sans-serif", fill: COLORS.text }, svg);
    t1.textContent = String(s);
    if (showBinary) {
      const t2 = sv("text", { x: p.x, y: p.y + 11, "text-anchor": "middle", "font-size": 8, "font-family": "JetBrains Mono, monospace", fill: COLORS.text2 }, svg);
      t2.textContent = stateStr(s, bits);
    }
  }
  const dotKey = (c, t) => el("span", { style: { display: "inline-flex", alignItems: "center", gap: "4px", marginRight: "10px" } }, [
    el("span", { style: { width: "12px", height: "12px", borderRadius: "50%", background: c, border: `1.5px solid ${COLORS.text2}`, display: "inline-block" } }), t]);
  return el("div", { class: "state-graph", style: { overflowX: "auto", maxWidth: "100%" } }, [
    svg,
    el("div", { class: "small text-2", style: { textAlign: "center", marginTop: "6px" } }, [
      dotKey(COLORS.mint, "trình tự đếm"), dotKey(COLORS.surface3, "trạng thái thừa"),
      an.lockouts.length ? dotKey(COLORS.errorBg, "vòng khóa") : null,
    ]),
  ]);
}

// =====================================================================
// designBoard (6-step widget) - appended below
// =====================================================================

// designBoard(config) -> <div class="card">   The 6-step design workbench used in C8-L1 .. C8-L6.
//   Step 1  number of FFs (n = ceil(log2 M)) and FF type
//   Step 2  counting sequence (fixed, "mod M" chooser, or "free": the learner clicks states in order)
//   Step 3+4  state table Qn -> Qn+1 and excitation columns (clickable cells, Check / Hint / Fill)
//   Step 5  K-map of one input column with the groups drawn + its equation (kmapView / solveGroups)
//   Step 6  simulation: runs the derived equations on all 2^n states, state diagram, lockout fixing
// Config (all optional):
//   n: 3                      number of bits (fixed / free modes; "mod" mode computes it from M)
//   ffType: "T"               "T" | "D" | "JK";   ffTypeSwitch: true shows a T / D / JK selector
//   sequenceMode: "fixed"     "fixed" (use `sequence`, default 0..2^n-1) | "mod" | "free"
//   sequence: [0,1,2,...]     the cyclic sequence (fixed mode; initial value in free mode)
//   modOptions: [5,...,10], mod: 10, down: false, directionSwitch: false     ("mod" mode: M counted up or down)
//   unused: "x" | "textbook"  how spare-state rows are treated (see buildStateTable);  unusedSwitch: true
//                             shows the "Ô trạng thái thừa: X / 0 (giáo trình)" switch
//   fillNext: true            false => learners fill the Qn+1 columns too
//   studentFill: true         false => the excitation cells are pre-filled (read-only)
//   gate: true                (default = studentFill) steps 5-6 stay locked until the table is correct / filled
//   predict: [{ name: "T1", prompt: "T1 = ?", options: [{ html: "Q0", correct: true }, { html: "Q̄0" }] }]
//                             optional "predict first" selectors, shown above the table, instant feedback
//   title: ""                 hint line at the top
//   onCheck(ok), onChange(info)   callbacks (info = { ffType, n, sequence, forced, unused })
// Methods on the returned element: getEquations() (deriveEquations result), getInfo(), fill() (fill the table).
// Example (C8-L3 lab):
//   designBoard({ sequenceMode: "mod", modOptions: [5, 6, 7, 8, 9, 10], mod: 10, unusedSwitch: true, directionSwitch: true })
// Example (C8-L1 lab, 3-bit up counter, FF T):
//   designBoard({ n: 3, ffType: "T" })

const bitsFor = (M) => Math.max(1, Math.ceil(Math.log2(M)));
const X = (v) => (v === "x" ? "X" : String(v));

export function designBoard(config = {}) {
  const cfg = {
    n: 3, ffType: "T", ffTypeSwitch: false, sequenceMode: "fixed", sequence: null, modOptions: [5, 6, 7, 8, 9, 10], mod: 10,
    down: false, directionSwitch: false, unused: "x", unusedSwitch: false, fillNext: true, studentFill: true, gate: null,
    predict: null, title: "", onCheck: null, onChange: null, ...config,
  };
  if (cfg.gate === null) cfg.gate = cfg.studentFill;
  const st = {
    ffType: cfg.ffType, mod: cfg.mod, down: cfg.down, unused: cfg.unused, n: cfg.n, seq: [],
    inp: {}, nxt: {}, checked: null, hintKey: null, message: "", done: !cfg.studentFill,
    sel: null, forced: {}, simRun: false, power: null, predicted: {},
  };

  function setupSequence() {
    if (cfg.sequenceMode === "mod") {
      st.n = bitsFor(st.mod);
      const up = Array.from({ length: st.mod }, (_, i) => i);
      st.seq = st.down ? up.reverse() : up;
    } else if (cfg.sequenceMode === "free") {
      st.n = cfg.n;
      if (!st.seq.length && cfg.sequence) st.seq = cfg.sequence.slice();
    } else {
      st.n = cfg.n;
      st.seq = cfg.sequence ? cfg.sequence.slice() : sequenceUp(st.n);
    }
  }
  setupSequence();

  // ---- derived data ----
  let cache = null;
  const dirty = () => { cache = null; };
  function derived() {
    if (cache) return cache;
    if (st.seq.length < 2) return null;
    const table = buildStateTable(st.seq, st.n, st.ffType, { unused: st.unused });
    const eq = deriveEquations(table, st.n, st.ffType, st.forced);
    const nextMap = simulateAll(eq, st.n, st.ffType);
    cache = { table, eq, nextMap, analysis: findLockouts(nextMap, st.seq) };
    return cache;
  }
  const names = () => inputNamesFor(st.ffType, st.n);
  const allowX = () => st.ffType === "JK";
  const resetWork = () => { st.inp = {}; st.nxt = {}; st.checked = null; st.hintKey = null; st.message = ""; st.done = !cfg.studentFill; st.forced = {}; st.simRun = false; st.power = null; st.sel = null; dirty(); };
  const info = () => ({ ffType: st.ffType, n: st.n, sequence: st.seq.slice(), forced: { ...st.forced }, unused: st.unused });
  function changed() { renderAll(); if (typeof cfg.onChange === "function") cfg.onChange(info()); }

  // ---- small UI helpers ----
  const btn = (text, onclick, kind = "outline", extra = {}) => el("button", { class: `btn btn-${kind} btn-sm`, ...(extra.html ? { html: text } : { text }), onclick, disabled: extra.disabled ? true : undefined });
  const row = (kids) => el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", alignItems: "center" } }, kids);
  const seg = (items, current, onPick) => row(items.map((it) => btn(it.label, () => onPick(it.value), it.value === current ? "primary" : "outline", { html: true })));
  const small = (html, color) => el("div", { class: "small", style: { color: color || COLORS.text2, marginTop: "6px" }, html });
  const step = (num, title, body) => el("section", { style: { borderTop: `1px solid ${COLORS.border}`, paddingTop: "10px", marginTop: "12px" } }, [
    el("div", { style: { fontWeight: "700", marginBottom: "6px" }, text: `Bước ${num}: ${title}` }), ...body]);
  const locked = (what) => el("div", { class: "small", style: { padding: "8px 10px", borderRadius: "8px", background: COLORS.surface2, color: COLORS.text2 }, text: `Hoàn thành bảng ở bước 3–4 (bấm Kiểm tra cho đúng, hoặc Điền sẵn) để mở ${what}.` });
  const seqText = () => st.seq.length ? `${st.seq.join(" → ")} → (về ${st.seq[0]})` : "(chưa chọn trạng thái nào)";
  const bitsOf = (s) => stateStr(s, st.n);
  const holder = { s1: el("div"), s2: el("div"), s34: el("div"), s5: el("div"), s6: el("div") };
  const predictBox = el("div");

  // ---- step 1 ----
  function renderS1() {
    const M = st.seq.length;
    const kids = [];
    if (cfg.sequenceMode === "mod") {
      kids.push(row([el("span", { class: "small text-2", text: "Số trạng thái M:" }), seg(cfg.modOptions.map((v) => ({ value: v, label: String(v) })), st.mod, (v) => { st.mod = v; setupSequence(); resetWork(); changed(); })]));
      if (cfg.directionSwitch) kids.push(row([el("span", { class: "small text-2", text: "Chiều đếm:" }), seg([{ value: false, label: "lên" }, { value: true, label: "xuống" }], st.down, (v) => { st.down = v; setupSequence(); resetWork(); changed(); })]));
    }
    if (cfg.ffTypeSwitch) kids.push(row([el("span", { class: "small text-2", text: "Loại FF:" }), seg(["T", "D", "JK"].map((v) => ({ value: v, label: v })), st.ffType, (v) => { st.ffType = v; resetWork(); changed(); })]));
    const spare = (1 << st.n) - M;
    kids.push(small(M >= 2
      ? `Trình tự có <b>${M}</b> trạng thái, nên cần <b>n = ${st.n}</b> flip-flop (2<sup>${st.n - 1}</sup> &lt; ${M} &le; 2<sup>${st.n}</sup>${st.n === 1 ? "" : ""}); loại FF: <b>${st.ffType}</b>. Số trạng thái thừa (không dùng): <b>${spare}</b>.`
      : "Hãy chọn ít nhất 2 trạng thái ở bước 2."));
    holder.s1.replaceChildren(step(1, "Số flip-flop và loại flip-flop", kids));
  }

  // ---- step 2 ----
  function renderS2() {
    const kids = [];
    if (cfg.sequenceMode === "free") {
      const inSeq = new Set(st.seq);
      kids.push(small("Bấm các trạng thái theo thứ tự đếm (mạch tự quay về trạng thái đầu sau trạng thái cuối)."));
      kids.push(el("div", { class: "row", style: { gap: "6px", flexWrap: "wrap", marginTop: "6px" } },
        Array.from({ length: 1 << st.n }, (_, s) => btn(`${s} (${bitsOf(s)})`, () => { st.seq.push(s); resetWork(); changed(); }, inSeq.has(s) ? "primary" : "outline", { disabled: inSeq.has(s) }))));
      kids.push(row([btn("Xóa trạng thái cuối", () => { st.seq.pop(); resetWork(); changed(); }, "outline", { disabled: !st.seq.length }), btn("Làm lại", () => { st.seq = []; resetWork(); changed(); })]));
    }
    kids.push(el("div", { class: "mono", style: { marginTop: "6px", overflowWrap: "anywhere" }, text: seqText() }));
    holder.s2.replaceChildren(step(2, "Trình tự đếm", kids));
  }

  // ---- step 3 + 4 ----
  const cycle = (cur, withX) => { const order = withX ? [undefined, 0, 1, "x"] : [undefined, 0, 1]; return order[(order.indexOf(cur) + 1) % order.length]; };

  function evaluate() {
    const d = derived();
    const res = new Map();
    let bad = 0, blank = 0, first = null;
    const mark = (key, ok, got, why) => { res.set(key, got === undefined ? "blank" : ok ? "ok" : "bad"); if (got === undefined) { blank++; first = first || { key, why }; } else if (!ok) { bad++; first = first || { key, why }; } };
    for (const r of d.table) {
      if (!r.used) continue;
      if (!cfg.fillNext) {
        const nb = qBits(r.next, st.n);
        for (let i = 0; i < st.n; i++) { const k = `n:${r.present}:${i}`; mark(k, st.nxt[k] === nb[i], st.nxt[k], { row: r, bit: i, kind: "next" }); }
      }
      if (cfg.studentFill) for (const name of names()) { const k = `i:${r.present}:${name}`; mark(k, st.inp[k] === r.inputs[name], st.inp[k], { row: r, name, kind: "input" }); }
    }
    return { res, bad, blank, first, ok: bad === 0 && blank === 0 };
  }

  function hintFor(w) {
    const r = w.row;
    if (w.kind === "next") return `Hàng ${bitsOf(r.present)}: trạng thái kế là số nào trong trình tự (${seqText()})? Hãy viết nó ở dạng nhị phân.`;
    const i = Number(w.name.slice(1));
    const q = (r.present >> i) & 1, q1 = (r.next >> i) & 1;
    const lead = `Hàng ${bitsOf(r.present)} → ${bitsOf(r.next)}: bit Q${i} đi từ ${q} sang ${q1}`;
    return st.ffType === "T" ? `${lead}. Bit này có đổi không? Đổi thì T = 1, giữ thì T = 0.` : st.ffType === "D" ? `${lead}. Với FF D, D bằng Qₙ₊₁ = ${q1}.` : `${lead}. Tra bảng kích thích JK (Qₙ = ${q}, Qₙ₊₁ = ${q1}).`;
  }

  function fillAll() {
    const d = derived();
    for (const r of d.table) {
      if (!r.used) continue;
      const nb = qBits(r.next, st.n);
      nb.forEach((b, i) => { st.nxt[`n:${r.present}:${i}`] = b; });
      for (const name of names()) st.inp[`i:${r.present}:${name}`] = r.inputs[name];
    }
    st.checked = null; st.hintKey = null; st.done = true;
    st.message = "Đã điền sẵn. Hãy đọc từng hàng và tự giải thích vì sao có các giá trị đó.";
  }

  function renderS34() {
    const d = derived();
    if (!d) { holder.s34.replaceChildren(step("3–4", "Bảng trạng thái và bảng kích thích", [small("Cần một trình tự có ít nhất 2 trạng thái.")])); return; }
    const nm = names();
    const qn = qNames(st.n);
    const th = (t, extra = {}) => el("th", { style: { textAlign: "center", padding: "4px 8px", ...extra }, html: t });
    const head1 = el("tr", {}, [th("Qₙ (hiện tại)", {}), th("Qₙ₊₁ (kế)", {}), th(`Ngõ vào FF ${st.ffType}`)].map((c, k) => { c.colSpan = k < 2 ? st.n : nm.length; return c; }));
    const head2 = el("tr", {}, [...qn.map((q) => th(q)), ...qn.map((q) => th(q)), ...nm.map((x) => th(x))]);
    const bg = (key) => { const v = st.checked && st.checked.res.get(key); return v === "ok" ? COLORS.successBg : v === "bad" ? COLORS.errorBg : v === "blank" ? COLORS.warningBg : "transparent"; };
    const cell = (text, o = {}) => el("td", {
      class: "mono",
      style: { textAlign: "center", padding: "3px 8px", background: o.bg || "transparent", cursor: o.click ? "pointer" : "default", fontWeight: o.bold ? "700" : "400", outline: o.hint ? `2px solid ${COLORS.butterDeep}` : "none", color: o.dim ? COLORS.text3 : COLORS.text, userSelect: "none" },
      text, onclick: o.click,
    });
    const rows = d.table.map((r) => {
      const tds = [];
      const pb = qBits(r.present, st.n).reverse();
      pb.forEach((b) => tds.push(cell(String(b), { bold: true, dim: !r.used })));
      const nb = r.used ? qBits(r.next, st.n).reverse() : null;
      for (let k = 0; k < st.n; k++) {
        const i = st.n - 1 - k;
        if (!r.used) tds.push(cell("X", { dim: true }));
        else if (cfg.fillNext) tds.push(cell(String(nb[k])));
        else {
          const key = `n:${r.present}:${i}`;
          tds.push(cell(st.nxt[key] === undefined ? "?" : String(st.nxt[key]), { click: () => { st.nxt[key] = cycle(st.nxt[key], false); st.checked = null; st.hintKey = null; renderS34(); }, bg: bg(key), hint: st.hintKey === key }));
        }
      }
      for (const name of nm) {
        const key = `i:${r.present}:${name}`;
        if (!r.used) tds.push(cell(X(r.inputs[name]), { dim: true }));
        else if (!cfg.studentFill) tds.push(cell(X(r.inputs[name])));
        else tds.push(cell(st.inp[key] === undefined ? "?" : X(st.inp[key]), { click: () => { st.inp[key] = cycle(st.inp[key], allowX()); st.checked = null; st.hintKey = null; renderS34(); }, bg: bg(key), hint: st.hintKey === key }));
      }
      return el("tr", { style: r.used ? {} : { background: COLORS.surface2 } }, tds);
    });
    const table = el("table", { class: "tbl tbl-bordered", style: { width: "auto" } }, [el("thead", {}, [head1, head2]), el("tbody", {}, rows)]);
    const kids = [];
    if (cfg.unusedSwitch && d.table.some((r) => !r.used)) {
      kids.push(row([el("span", { class: "small text-2", text: "Ô trạng thái thừa:" }), seg([{ value: "x", label: "X (không cần quan tâm)" }, { value: "textbook", label: "0 (cách làm trước của giáo trình)" }], st.unused, (v) => { st.unused = v; resetWork(); changed(); })]));
    }
    kids.push(small(cfg.studentFill ? "Bấm vào ô để đổi giá trị (? → 0 → 1" + (allowX() ? " → X" : "") + "). Hàng xám là trạng thái không dùng." : "Mỗi cột ngõ vào được tính từ bảng kích thích của FF " + st.ffType + "."));
    kids.push(el("div", { style: { overflowX: "auto", maxWidth: "100%", marginTop: "6px" } }, [table]));
    const bar = [];
    if (cfg.studentFill || !cfg.fillNext) {
      bar.push(btn("Kiểm tra", () => {
        st.checked = evaluate(); st.hintKey = null;
        st.done = st.checked.ok;
        st.message = st.checked.ok ? "Chính xác! Mọi ô đều đúng. Bước 5 và 6 đã mở." : `${st.checked.bad} ô sai (tô đỏ), ${st.checked.blank} ô còn trống (tô vàng nhạt). Bấm Gợi ý nếu cần.`;
        if (typeof cfg.onCheck === "function") cfg.onCheck(st.checked.ok);
        changed();
      }, "primary"));
      bar.push(btn("Gợi ý", () => { const e = evaluate(); if (e.ok) st.message = "Không có ô sai. Bấm Kiểm tra để hoàn tất."; else { st.hintKey = e.first.key; st.message = hintFor(e.first.why); } renderS34(); }));
      if (st.ffType === "D" && cfg.studentFill) bar.push(btn("Chép cột Qₙ₊₁", () => { for (const r of d.table) if (r.used) qBits(r.next, st.n).forEach((b, i) => { st.inp[`i:${r.present}:D${i}`] = b; }); st.checked = null; st.message = "Với FF D, cột D chính là cột Qₙ₊₁ của từng bit."; renderS34(); }));
      bar.push(btn("Điền sẵn", () => { fillAll(); changed(); }));
      bar.push(btn("Xóa bảng", () => { st.inp = {}; st.nxt = {}; st.checked = null; st.hintKey = null; st.message = ""; st.done = false; st.forced = {}; dirty(); changed(); }));
    }
    kids.push(el("div", { style: { marginTop: "8px" } }, [row(bar)]));
    kids.push(small(st.message, st.checked && !st.checked.ok ? COLORS.error : COLORS.text2));
    holder.s34.replaceChildren(step("3–4", "Bảng trạng thái và bảng kích thích", kids));
  }

  // ---- step 5 ----
  function renderS5() {
    const d = derived();
    if (!d) { holder.s5.replaceChildren(step(5, "Bìa Karnaugh và phương trình", [small("Cần một trình tự hợp lệ.")])); return; }
    if (cfg.gate && !st.done) { holder.s5.replaceChildren(step(5, "Bìa Karnaugh và phương trình", [locked("bìa Karnaugh")])); return; }
    const nm = names();
    if (!st.sel || !nm.includes(st.sel)) st.sel = nm[0];
    const e = d.eq.equations[st.sel];
    const kids = [row([el("span", { class: "small text-2", text: "Chọn cột ngõ vào:" }), seg(nm.map((v) => ({ value: v, label: v })), st.sel, (v) => { st.sel = v; renderS5(); })])];
    kids.push(el("div", { style: { marginTop: "8px" } }, [kmapView({ vars: qNames(st.n), cells: e.cells, groups: e.groups, title: `Bìa Karnaugh của ${st.sel}` })]));
    kids.push(el("div", { class: "mono", style: { marginTop: "8px", fontWeight: "700", textAlign: "center" }, html: d.eq.html(st.sel) }));
    kids.push(small("Phương trình đã rút gọn: " + nm.map((x) => d.eq.html(x)).join(";&nbsp; ") + "."));
    holder.s5.replaceChildren(step(5, "Bìa Karnaugh và phương trình", kids));
  }

  // ---- step 6 ----
  function stepPath(from, count) {
    const d = derived();
    const p = [from];
    for (let k = 0; k < count; k++) p.push(d.nextMap.get(p[p.length - 1]));
    return p;
  }

  function renderS6() {
    const d = derived();
    if (!d) { holder.s6.replaceChildren(step(6, "Mô phỏng kiểm tra", [small("Cần một trình tự hợp lệ.")])); return; }
    if (cfg.gate && !st.done) { holder.s6.replaceChildren(step(6, "Mô phỏng kiểm tra", [locked("bước mô phỏng")])); return; }
    const kids = [row([btn("Mô phỏng", () => { st.simRun = true; st.power = null; renderS6(); }, "primary"),
      d.analysis.unused.length ? btn("Bật nguồn ngẫu nhiên", () => { const u = d.analysis.unused; st.simRun = true; st.power = u[Math.floor(Math.random() * u.length)]; renderS6(); }) : null].filter(Boolean))];
    if (st.simRun) {
      const a = d.analysis;
      const path = stepPath(st.seq[0], st.seq.length);
      kids.push(el("div", { class: "mono", style: { marginTop: "8px", overflowWrap: "anywhere" }, text: path.join(" → ") }));
      kids.push(small(a.sequenceOk
        ? `Đúng trình tự: mạch đi ${seqText()}.`
        : `Sai trình tự ở: ${a.mismatches.map((m) => `${m.state} → ${m.actual} (cần ${m.expected})`).join("; ")}.`, a.sequenceOk ? COLORS.success : COLORS.error));
      if (a.unused.length) {
        let hl = [];
        if (st.power !== null) {
          const p = stepPath(st.power, st.seq.length + 4);
          const cut = p.findIndex((s, k) => k > 0 && st.seq.includes(s));
          const shown = cut >= 0 ? p.slice(0, cut + 1) : p.slice(0, 8);
          hl = shown;
          kids.push(small(`Bật nguồn ở trạng thái ${st.power} (${bitsOf(st.power)}): ${shown.join(" → ")}${cut >= 0 ? ` &mdash; vào chu trình sau ${cut} xung.` : " &hellip; không bao giờ vào được chu trình (bị khóa)."}`, cut >= 0 ? COLORS.text2 : COLORS.error));
        }
        kids.push(el("div", { style: { marginTop: "8px" } }, [stateGraphSVG(d.nextMap, st.seq, { n: st.n, highlight: hl })]));
        const list = [...a.paths].map(([s, p]) => p.join(" → "));
        if (list.length) kids.push(small(`Trạng thái thừa đi vào chu trình: ${list.join(";&nbsp; ")}.`));
        if (!a.selfStarting) {
          kids.push(small(`<b>Bị khóa:</b> ${a.lockouts.map((c) => `(${c.join(" → ")} → ${c[0]})`).join(", ")}. Mạch rơi vào các trạng thái này sẽ không bao giờ thoát ra.`, COLORS.error));
          const s0 = a.lockouts[0][0];
          const pick = el("select", { class: "input", style: { maxWidth: "100%" } }, st.seq.map((s) => el("option", { value: String(s), text: `${s} (${bitsOf(s)})` })));
          kids.push(row([el("span", { class: "small", text: `Sửa khóa: gán trạng thái kế của ${s0} (${bitsOf(s0)}) là` }), pick,
            btn("Gán và tính lại", () => { st.forced[s0] = Number(pick.value); dirty(); changed(); }, "primary")]));
        }
        if (Object.keys(st.forced).length) {
          kids.push(small(`Đã gán: ${Object.entries(st.forced).map(([s, t]) => `${s} → ${t}`).join(", ")}.`));
          kids.push(row([btn("Bỏ các phép gán", () => { st.forced = {}; dirty(); changed(); })]));
        }
      }
    }
    holder.s6.replaceChildren(step(6, "Mô phỏng kiểm tra", kids));
  }

  // ---- predict-first selectors ----
  function renderPredict() {
    if (!cfg.predict) return;
    predictBox.replaceChildren(el("div", { style: { marginBottom: "8px" } }, [
      el("div", { class: "small", style: { fontWeight: "700", marginBottom: "4px" }, text: "Dự đoán trước khi làm:" }),
      ...cfg.predict.map((p, pi) => {
        const verdict = el("span", { class: "small" });
        // Buttons (not <select>) so overlines in o.html render correctly.
        const group = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" } });
        let chosen = -1;
        const paint = () => {
          group.replaceChildren(...p.options.map((o, k) => el("button", {
            type: "button",
            class: `btn btn-sm ${k === chosen ? "btn-primary" : "btn-outline"}`,
            html: o.html,
            "aria-pressed": k === chosen ? "true" : "false",
            onclick: () => {
              chosen = k;
              st.predicted[pi] = !!o.correct;
              verdict.textContent = o.correct ? "Đúng, bạn sẽ kiểm tra lại ở bước 5." : "Chưa đúng. Cứ làm các bước rồi so sánh với bìa Karnaugh.";
              verdict.style.color = o.correct ? COLORS.success : COLORS.error;
              paint();
            },
          })));
        };
        paint();
        return row([el("span", { html: p.prompt || `${p.name} = ?` }), group, verdict]);
      }),
    ]));
  }

  function renderAll() { renderS1(); renderS2(); renderS34(); renderS5(); renderS6(); }

  const card = el("div", { class: "card" }, [
    cfg.title ? el("div", { class: "small text-2", text: cfg.title }) : null,
    predictBox, holder.s1, holder.s2, holder.s34, holder.s5, holder.s6,
  ]);
  renderPredict();
  renderAll();
  card.getEquations = () => (derived() ? derived().eq : null);
  card.getInfo = info;
  card.fill = () => { fillAll(); changed(); };
  return card;
}
