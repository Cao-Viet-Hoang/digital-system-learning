// Counter Studio engine (counter-studio-sim.js) - pure logic, no DOM.
// Used by js/pages/counter-studio.js: the learner picks flip-flops, wires pins, and this file
// simulates the circuit and checks it against a target count sequence.
//
// Design model (plain JSON, saved to localStorage):
//   {
//     n: 1..4,                                   number of flip-flops in use (FF0 = LSB)
//     ffs: [{ type: "T"|"JK"|"D"|"SR", edge: "rising"|"falling" }, ...]   (always 4 entries)
//     gates: [{ id: 1, type: "NAND", inputs: 2 }, ...]                   (up to MAX_GATES)
//     wires: { "<input pin>": "<source>" },
//     nextGateId: number
//   }
//   Input pins : "F0.T", "F0.J", "F0.K", "F0.D", "F0.S", "F0.R", "F0.CK", "F0.PRE", "F0.CLR", "G1.0", "G1.1", ...
//   Sources    : "CLK", "1", "0", "F0.Q", "F0.QN" (Q-bar), "G1" (output of gate 1).
//   PRE and CLR are active low (0 = active), exactly like the 74xx parts in the textbook.
//
// Simulation model: zero-delay "delta rounds". In each round every node is evaluated from the
// current Q values; each flip-flop then checks its asynchronous inputs and whether its CK pin made
// an active edge since the last round. All flip-flops that react change together; the loop repeats
// until nothing changes. This reproduces ripple behaviour (Q0 changes -> CK1 sees an edge one round
// later -> ...) and the short-lived "glitch" states of asynchronous reset.
import { ffNext } from "./flipflop.js";

export const MAX_FF = 4;
export const MAX_GATES = 4;
export const FF_TYPES = ["T", "JK", "D", "SR"];
export const FF_DATA_PINS = { T: ["T"], JK: ["J", "K"], D: ["D"], SR: ["S", "R"] };
export const GATE_TYPES = {
  AND: { min: 2, max: 4 },
  OR: { min: 2, max: 4 },
  NAND: { min: 2, max: 4 },
  NOR: { min: 2, max: 4 },
  XOR: { min: 2, max: 2 },
  NOT: { min: 1, max: 1 },
};
const MAX_ROUNDS = 40;

export class StudioError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

// ---- bits ------------------------------------------------------------------

export const bitsOf = (s, n) => Array.from({ length: n }, (_, i) => (s >> i) & 1);
export const valueOf = (q) => q.reduce((acc, b, i) => acc | (b << i), 0);
export const binStr = (s, n) => s.toString(2).padStart(n, "0");

// ---- design helpers ----------------------------------------------------------

export function defaultDesign() {
  const wires = {};
  for (let i = 0; i < MAX_FF; i++) {
    wires[`F${i}.PRE`] = "1";
    wires[`F${i}.CLR`] = "1";
  }
  return {
    n: 3,
    ffs: Array.from({ length: MAX_FF }, () => ({ type: "T", edge: "falling" })),
    gates: [],
    wires,
    nextGateId: 1,
  };
}

export function cloneDesign(d) {
  return JSON.parse(JSON.stringify(d));
}

// Every input pin of the design, in drawing order.
// side: "left" (data pins, CK), "top" (PRE), "bottom" (CLR), "gate" (gate input).
export function inputPins(d) {
  const pins = [];
  for (let i = 0; i < d.n; i++) {
    const t = d.ffs[i].type;
    for (const p of FF_DATA_PINS[t]) pins.push({ id: `F${i}.${p}`, owner: `F${i}`, ff: i, name: p, side: "left", kind: "data" });
    pins.push({ id: `F${i}.CK`, owner: `F${i}`, ff: i, name: "CK", side: "left", kind: "ck" });
    pins.push({ id: `F${i}.PRE`, owner: `F${i}`, ff: i, name: "PRE", side: "top", kind: "async" });
    pins.push({ id: `F${i}.CLR`, owner: `F${i}`, ff: i, name: "CLR", side: "bottom", kind: "async" });
  }
  d.gates.forEach((g, k) => {
    for (let j = 0; j < g.inputs; j++) pins.push({ id: `G${g.id}.${j}`, owner: `G${g.id}`, gate: k, index: j, name: `${j}`, side: "gate", kind: "gate" });
  });
  return pins;
}

export function sources(d) {
  const s = ["CLK", "1", "0"];
  for (let i = 0; i < d.n; i++) s.push(`F${i}.Q`, `F${i}.QN`);
  for (const g of d.gates) s.push(`G${g.id}`);
  return s;
}

// Human-readable names (plain text; the UI adds overlines for QN / PRE / CLR).
export function sourceLabel(src) {
  if (src === "CLK" || src === "1" || src === "0") return src;
  let m = src.match(/^F(\d)\.Q$/);
  if (m) return `Q${m[1]}`;
  m = src.match(/^F(\d)\.QN$/);
  if (m) return `Q̄${m[1]}`;
  m = src.match(/^G(\d+)$/);
  if (m) return `G${m[1]}`;
  return src;
}

export function pinLabel(pinId, d) {
  let m = pinId.match(/^F(\d)\.(\w+)$/);
  if (m) {
    const name = m[2] === "PRE" ? "P̄R̄Ē" : m[2] === "CLR" ? "C̄L̄R̄" : m[2];
    return `${name}${m[1]}`;
  }
  m = pinId.match(/^G(\d+)\.(\d+)$/);
  if (m) {
    const g = d && d.gates.find((x) => x.id === Number(m[1]));
    return `G${m[1]}${g ? " " + g.type : ""} – ngõ vào ${Number(m[2]) + 1}`;
  }
  return pinId;
}

// Drop wires whose pin or source no longer exists (after changing n, a FF type, or a gate).
export function normalizeDesign(d) {
  d.n = Math.max(1, Math.min(MAX_FF, Number(d.n) || 1));
  if (!Array.isArray(d.ffs)) d.ffs = [];
  for (let i = 0; i < MAX_FF; i++) {
    const f = d.ffs[i] || {};
    d.ffs[i] = { type: FF_TYPES.includes(f.type) ? f.type : "T", edge: f.edge === "rising" ? "rising" : "falling" };
  }
  d.gates = (Array.isArray(d.gates) ? d.gates : [])
    .filter((g) => g && GATE_TYPES[g.type])
    .slice(0, MAX_GATES)
    .map((g) => {
      const spec = GATE_TYPES[g.type];
      return { id: Number(g.id), type: g.type, inputs: Math.max(spec.min, Math.min(spec.max, Number(g.inputs) || spec.min)) };
    });
  d.nextGateId = Math.max(Number(d.nextGateId) || 1, ...d.gates.map((g) => g.id + 1));
  const pinSet = new Set(inputPins(d).map((p) => p.id));
  const srcSet = new Set(sources(d));
  const wires = {};
  for (const [p, s] of Object.entries(d.wires || {})) if (pinSet.has(p) && srcSet.has(s)) wires[p] = s;
  d.wires = wires;
  return d;
}

export function missingPins(d) {
  return inputPins(d).filter((p) => !d.wires[p.id]);
}

// Would wiring `pin` to `src` create a loop made only of gates? (Flip-flops break loops.)
export function createsGateLoop(d, pin, src) {
  const pm = pin.match(/^G(\d+)\./);
  const sm = src.match(/^G(\d+)$/);
  if (!pm || !sm) return false;
  const target = Number(pm[1]);
  const seen = new Set();
  const stack = [Number(sm[1])];
  while (stack.length) {
    const g = stack.pop();
    if (g === target) return true;
    if (seen.has(g)) continue;
    seen.add(g);
    const gate = d.gates.find((x) => x.id === g);
    if (!gate) continue;
    for (let j = 0; j < gate.inputs; j++) {
      const s = d.wires[`G${g}.${j}`];
      const m = s && s.match(/^G(\d+)$/);
      if (m) stack.push(Number(m[1]));
    }
  }
  return false;
}

// ---- evaluation ----------------------------------------------------------------

function gateFn(type, vals) {
  switch (type) {
    case "AND": return vals.every((v) => v === 1) ? 1 : 0;
    case "NAND": return vals.every((v) => v === 1) ? 0 : 1;
    case "OR": return vals.some((v) => v === 1) ? 1 : 0;
    case "NOR": return vals.some((v) => v === 1) ? 0 : 1;
    case "XOR": return vals.reduce((a, v) => a ^ v, 0);
    case "NOT": return vals[0] ? 0 : 1;
    default: throw new StudioError("bad-gate", `Cổng không hợp lệ: ${type}`);
  }
}

// Evaluator for one instant: clock level + flip-flop outputs. Unconnected pins read as null.
export function evaluator(d, clk, Q) {
  const gateById = new Map(d.gates.map((g) => [g.id, g]));
  const memo = new Map();
  const busy = new Set();
  function src(s) {
    if (s == null) return null;
    if (memo.has(s)) return memo.get(s);
    let v;
    if (s === "CLK") v = clk;
    else if (s === "1") v = 1;
    else if (s === "0") v = 0;
    else {
      let m = s.match(/^F(\d)\.(Q|QN)$/);
      if (m) {
        const q = Q[Number(m[1])];
        v = m[2] === "Q" ? q : 1 - q;
      } else if ((m = s.match(/^G(\d+)$/))) {
        const g = gateById.get(Number(m[1]));
        if (!g) return null;
        if (busy.has(s)) throw new StudioError("comb-loop", "Có vòng hồi tiếp chỉ gồm cổng logic (không qua flip-flop). Hãy gỡ bớt một dây.");
        busy.add(s);
        const vals = [];
        for (let j = 0; j < g.inputs; j++) vals.push(src(d.wires[`G${g.id}.${j}`]));
        busy.delete(s);
        v = vals.some((x) => x == null) ? null : gateFn(g.type, vals);
      } else v = null;
    }
    memo.set(s, v);
    return v;
  }
  return {
    src,
    pin: (p) => src(d.wires[p]),
    snapshot() {
      const out = {};
      for (const s of sources(d)) out[s] = src(s);
      return out;
    },
  };
}

// ---- simulation ------------------------------------------------------------------

// Fresh simulator state with the flip-flops loaded with `init` (an integer) and CLK = 0.
export function createSim(d, init) {
  const Q = bitsOf(init, d.n);
  const ev = evaluator(d, 0, Q);
  return {
    Q,
    clk: 0,
    lastCk: Q.map((_, i) => ev.pin(`F${i}.CK`)),
    // Was PRE or CLR active in the previous round? A clock edge that arrives while the async
    // input is being released is ignored (recovery time) - e.g. in a mod-N counter the clear pulse
    // itself makes Q1 fall, and that edge must not toggle FF2.
    lastAsync: Q.map(() => false),
    warnings: new Set(),
  };
}

// Apply a new clock level and let the circuit settle.
// Returns { frames: [{ Q, nodes, clk }], events: [{ ff, kind, from, to, inputs, mode, round }] }.
// frames[0] = right after the clock change (old Q); the last frame is the stable state.
export function settle(d, st, clk) {
  st.clk = clk;
  const frames = [];
  const events = [];
  for (let round = 0; round <= MAX_ROUNDS; round++) {
    if (round === MAX_ROUNDS) {
      throw new StudioError("oscillation", "Mạch không ổn định (dao động liên tục). Kiểm tra các dây hồi tiếp vào CK, PRE̅ hoặc CLR̅.");
    }
    const ev = evaluator(d, clk, st.Q);
    frames.push({ Q: st.Q.slice(), nodes: ev.snapshot(), clk });
    const next = st.Q.slice();
    for (let i = 0; i < d.n; i++) {
      const ff = d.ffs[i];
      const ck = ev.pin(`F${i}.CK`);
      const pre = ev.pin(`F${i}.PRE`);
      const clr = ev.pin(`F${i}.CLR`);
      const last = st.lastCk[i];
      const active = ff.edge === "rising" ? last === 0 && ck === 1 : last === 1 && ck === 0;
      st.lastCk[i] = ck;
      const recovering = st.lastAsync[i];
      st.lastAsync[i] = clr === 0 || pre === 0;
      // Async events are recorded even when Q already has the forced value (held = true),
      // so the diagnosis can say "CLR is holding this flip-flop at 0".
      if (clr === 0 && pre === 0) {
        st.warnings.add(`FF${i}: P̄R̄Ē và C̄L̄R̄ cùng bằng 0 (trạng thái cấm).`);
        next[i] = 1;
        events.push({ ff: i, kind: "both", from: st.Q[i], to: 1, held: st.Q[i] === 1, round });
      } else if (clr === 0) {
        next[i] = 0;
        events.push({ ff: i, kind: "clr", from: st.Q[i], to: 0, held: st.Q[i] === 0, round });
      } else if (pre === 0) {
        next[i] = 1;
        events.push({ ff: i, kind: "pre", from: st.Q[i], to: 1, held: st.Q[i] === 1, round });
      } else if (active && !recovering) {
        const inputs = {};
        for (const p of FF_DATA_PINS[ff.type]) inputs[p] = ev.pin(`F${i}.${p}`) ?? 0;
        const r = ffNext(ff.type, inputs, st.Q[i]);
        if (r.mode === "forbidden") st.warnings.add(`FF${i}: S = R = 1 tại cạnh clock (tổ hợp cấm của SR-FF).`);
        next[i] = r.q === "x" ? st.Q[i] : r.q;
        events.push({ ff: i, kind: "edge", from: st.Q[i], to: next[i], inputs, mode: r.mode, round });
      }
    }
    if (next.every((v, i) => v === st.Q[i])) break;
    st.Q = next;
  }
  return { frames, events };
}

// One full clock pulse: CLK 0 -> 1 -> 0.
export function pulse(d, st) {
  const rise = settle(d, st, 1);
  const fall = settle(d, st, 0);
  const frames = [...rise.frames, ...fall.frames];
  frames[0].halfStart = true;
  frames[rise.frames.length].halfStart = true;
  const events = [
    ...rise.events.map((e) => ({ ...e, phase: "rise" })),
    ...fall.events.map((e) => ({ ...e, phase: "fall" })),
  ];
  // Level of every CK pin across the pulse (for diagnosis).
  const ckTrace = [];
  for (let i = 0; i < d.n; i++) {
    const src = d.wires[`F${i}.CK`];
    ckTrace.push(frames.map((f) => (src ? f.nodes[src] : null)));
  }
  // Distinct states visited, in order (start ... end).
  const visited = [];
  for (const f of frames) {
    const v = valueOf(f.Q);
    if (visited[visited.length - 1] !== v) visited.push(v);
  }
  const end = valueOf(st.Q);
  if (visited[visited.length - 1] !== end) visited.push(end);
  return { frames, events, ckTrace, state: end, transients: visited.slice(1, -1) };
}

// ---- targets -----------------------------------------------------------------------

// target: { kind: "up" | "down" | "custom", N, custom: "0,1,3,2" }
// Returns { seq } or { error }.
export function targetSequence(target, n) {
  const max = 1 << n;
  if (target.kind === "custom") {
    const parts = String(target.custom || "")
      .split(/[\s,;→>-]+/)
      .filter(Boolean);
    if (parts.length < 2) return { error: "Hãy nhập ít nhất 2 trạng thái, cách nhau bằng dấu phẩy." };
    const seq = [];
    for (const p of parts) {
      if (!/^\d+$/.test(p)) return { error: `"${p}" không phải số thập phân không âm.` };
      const v = Number(p);
      if (v >= max) return { error: `Trạng thái ${v} cần nhiều hơn ${n} bit. Hãy tăng số flip-flop.` };
      if (seq.includes(v)) return { error: `Trạng thái ${v} bị lặp. Mỗi trạng thái chỉ xuất hiện một lần trong một chu kỳ.` };
      seq.push(v);
    }
    return { seq };
  }
  const N = Number(target.N);
  if (!Number.isInteger(N) || N < 2) return { error: "Số trạng thái N phải là số nguyên từ 2 trở lên." };
  if (N > max) return { error: `Mod-${N} cần ít nhất ${Math.ceil(Math.log2(N))} flip-flop (hiện có ${n}, tối đa ${max} trạng thái).` };
  const up = Array.from({ length: N }, (_, i) => i);
  return { seq: target.kind === "down" ? up.reverse() : up };
}

export function targetTitle(target) {
  if (target.kind === "up") return `Đếm lên mod-${target.N}`;
  if (target.kind === "down") return `Đếm xuống mod-${target.N}`;
  return "Dãy trạng thái tùy chọn";
}

// ---- verification ------------------------------------------------------------------

const EDGE_WORD = { rising: "cạnh lên ↑", falling: "cạnh xuống ↓" };
const MODE_WORD = { hold: "giữ nguyên", set: "đặt lên 1", reset: "xóa về 0", toggle: "đảo trạng thái", forbidden: "rơi vào tổ hợp cấm" };

function describeInputs(inputs) {
  return Object.entries(inputs || {})
    .map(([k, v]) => `${k} = ${v}`)
    .join(", ");
}

function ckTransitions(trace) {
  let rises = 0;
  let falls = 0;
  for (let k = 1; k < trace.length; k++) {
    if (trace[k - 1] === 0 && trace[k] === 1) rises++;
    if (trace[k - 1] === 1 && trace[k] === 0) falls++;
  }
  return { rises, falls };
}

// Explain why bit i went wrong in pulse `row` (prev = state before this pulse).
function explainBit(d, i, prev, row) {
  const exp = (row.expected >> i) & 1;
  const act = (row.actual >> i) & 1;
  const was = (prev >> i) & 1;
  const ff = d.ffs[i];
  const evs = row.events.filter((e) => e.ff === i);
  const asyncEv = evs.find((e) => e.kind === "clr" || e.kind === "pre" || e.kind === "both");
  const edgeEvs = evs.filter((e) => e.kind === "edge");
  const ckSrc = d.wires[`F${i}.CK`];
  const ckName = ckSrc ? sourceLabel(ckSrc) : "?";
  const head = `Q${i}: mong đợi ${was}→${exp}, thực tế ${was}→${act}.`;

  if (asyncEv) {
    const what = asyncEv.kind === "clr" ? "C̄L̄R̄" : asyncEv.kind === "pre" ? "P̄R̄Ē" : "P̄R̄Ē và C̄L̄R̄";
    const src = d.wires[`F${i}.${asyncEv.kind === "pre" ? "PRE" : "CLR"}`];
    const forced = asyncEv.kind === "clr" ? "0" : "1";
    if (src === "0")
      return `${head} ${what}${i} đang nối cố định với 0 (tích cực mức thấp) nên FF${i} luôn bị ép Q = ${forced} và bỏ qua mọi cạnh clock. Khi không dùng, hãy nối chân này lên 1.`;
    if (evs.every((e) => e.kind !== "edge") && asyncEv.held && evs.filter((e) => e.kind === asyncEv.kind).length === evs.length && exp !== act && exp !== was)
      return `${head} ${what}${i} (nối ${sourceLabel(src)}) đang ở mức 0 nên FF${i} bị giữ ở Q = ${forced}, không nhận clock. Kiểm tra lại các ngõ vào của cổng điều khiển chân này.`;
    return `${head} ${what}${i} (nối ${sourceLabel(src)}) xuống 0 trong xung này nên FF${i} bị ép Q = ${forced} ngay, không chờ clock. Kiểm tra lại các ngõ vào của cổng điều khiển chân này: nó chỉ được bằng 0 ở đúng trạng thái cần xóa/đặt.`;
  }
  if (edgeEvs.length === 0) {
    const t = ckTransitions(row.ckTrace[i] || []);
    if (exp === was) return `${head} FF${i} không được kích nhưng giá trị vẫn sai – xem lại trạng thái trước đó.`;
    if (t.rises === 0 && t.falls === 0)
      return `${head} CK${i} nối ${ckName}, nhưng ${ckName} không đổi mức trong xung này nên FF${i} không nhận được cạnh clock nào.`;
    const has = [t.rises ? "cạnh lên ↑" : null, t.falls ? "cạnh xuống ↓" : null].filter(Boolean).join(" và ");
    return `${head} CK${i} nối ${ckName}; trong xung này ${ckName} chỉ tạo ${has}, còn FF${i} kích ${EDGE_WORD[ff.edge]} nên không đổi trạng thái. Thử đổi loại cạnh của FF${i} hoặc nối CK${i} vào tín hiệu đảo (Q̄ thay cho Q).`;
  }
  const last = edgeEvs[edgeEvs.length - 1];
  if (edgeEvs.length > 1)
    return `${head} FF${i} nhận ${edgeEvs.length} cạnh tích cực trong một xung nên đổi trạng thái nhiều lần. Thường do CK${i} nối vào tín hiệu thay đổi nhiều lần.`;
  const ripple = /^F\d\.QN?$/.test(ckSrc || "");
  if (exp === was) {
    // It changed but should have held.
    return (
      `${head} CK${i} nối ${ckName} và ${ckName} tạo đúng ${EDGE_WORD[ff.edge]} mà FF${i} chờ, với ${describeInputs(last.inputs)} nên FF${i} ${MODE_WORD[last.mode] || last.mode} – trong khi ở bước này nó phải giữ nguyên. ` +
      (ripple
        ? `Với mạch không đồng bộ, hãy kiểm tra CK${i} nên nối Q hay Q̄ của tầng trước, và loại cạnh của FF${i}.`
        : `Hãy kiểm tra biểu thức các ngõ vào ${FF_DATA_PINS[ff.type].join(", ")} của FF${i}: ở trạng thái ${binStr(prev, d.n)} chúng phải làm FF${i} giữ nguyên.`)
    );
  }
  return `${head} FF${i} nhận cạnh tích cực với ${describeInputs(last.inputs)} nên ${MODE_WORD[last.mode] || last.mode}. Ở trạng thái ${binStr(prev, d.n)}, các ngõ vào ${FF_DATA_PINS[ff.type].join(", ")} phải làm Q${i} chuyển ${was} → ${exp}.`;
}

function samePrefix(a, b, len) {
  for (let k = 0; k < len; k++) if (a[k] !== b[k]) return false;
  return true;
}

function patternHints(d, target, seq, rows) {
  const n = d.n;
  const max = 1 << n;
  const L = seq.length;
  const actual = rows.map((r) => r.actual);
  const hints = [];
  hints.exclusive = false; // true => the bit-by-bit explanation would only add noise
  const len = Math.min(rows.length, L + 1);
  const opposite = target.kind === "down" ? (k) => (seq[0] + k) % max : (k) => (((seq[0] - k) % max) + max) % max;
  if (target.kind !== "custom" && len > 2 && samePrefix(actual, Array.from({ length: len }, (_, k) => opposite(k)), len)) {
    const isRipple = d.ffs.slice(0, n).some((_, i) => i > 0 && /^F\d\.QN?$/.test(d.wires[`F${i}.CK`] || ""));
    hints.push(
      `Mạch đang đếm ${target.kind === "down" ? "lên" : "xuống"} – ngược chiều yêu cầu.` +
        (isRipple
          ? " Với mạch không đồng bộ: FF cạnh xuống + CK nối Q của tầng trước → đếm lên; nối Q̄ → đếm xuống. FF cạnh lên thì ngược lại."
          : ""),
    );
  }
  if (target.kind === "up" && target.N < max) {
    const bad = rows.find((r) => r.actual !== r.expected);
    if (bad && bad.expected === 0 && bad.actual === target.N) {
      const ones = bitsOf(target.N, n)
        .map((b, i) => (b ? `Q${i}` : null))
        .filter(Boolean);
      hints.push(
        `Mạch đếm tiếp lên ${target.N} thay vì quay về 0. Cần mạch xóa không đồng bộ: ${target.N} = ${binStr(target.N, n)}₂ nên dùng cổng NAND với ngõ vào ${ones.join(", ")}, nối ngõ ra vào C̄L̄R̄ của các FF.`,
      );
      hints.exclusive = true;
    } else if (bad && bad.actual === 0 && bad.expected !== 0) {
      hints.push(`Mạch bị xóa về 0 quá sớm (ở trạng thái ${bad.expected}). Cổng NAND chỉ được có ngõ vào là các bit bằng 1 của N = ${target.N} = ${binStr(target.N, n)}₂.`);
    }
  }
  return hints;
}

// States outside the sequence: does the circuit get back into the cycle by itself?
function checkUnused(d, seq) {
  const max = 1 << d.n;
  const inSeq = new Set(seq);
  const out = [];
  for (let s = 0; s < max; s++) {
    if (inSeq.has(s)) continue;
    try {
      const st = createSim(d, s);
      settle(d, st, 0);
      const path = [valueOf(st.Q)];
      let steps = 0;
      while (!inSeq.has(path[path.length - 1]) && steps < max + 2) {
        path.push(pulse(d, st).state);
        steps++;
      }
      out.push({ state: s, path, ok: inSeq.has(path[path.length - 1]) });
    } catch {
      out.push({ state: s, path: [s], ok: false });
    }
  }
  return out;
}

// Full check of a design against a target. Never throws.
// status: "incomplete" | "invalid-target" | "error" | "pass" | "fail"
export function verify(d, target) {
  const missing = missingPins(d);
  const t = targetSequence(target, d.n);
  if (t.error) return { status: "invalid-target", message: t.error, missing };
  const seq = t.seq;
  if (missing.length) return { status: "incomplete", missing, seq };
  const L = seq.length;
  const P = Math.min(32, Math.max(2 * L, L + 4));
  try {
    const st = createSim(d, seq[0]);
    const power = settle(d, st, 0);
    const rows = [{ k: 0, expected: seq[0], actual: valueOf(st.Q), transients: [], events: power.events, ckTrace: [] }];
    for (let k = 1; k <= P; k++) {
      const p = pulse(d, st);
      rows.push({ k, expected: seq[k % L], actual: p.state, transients: p.transients, events: p.events, ckTrace: p.ckTrace });
    }
    const firstBad = rows.findIndex((r) => r.actual !== r.expected);
    const result = { status: firstBad < 0 ? "pass" : "fail", seq, rows, firstBad, warnings: [...st.warnings], hints: [] };
    if (firstBad === 0) {
      const seen = new Set();
      const culprits = [];
      for (const e of rows[0].events) {
        const key = `${e.ff}.${e.kind}`;
        if (seen.has(key) || e.held) continue;
        seen.add(key);
        const pin = e.kind === "pre" ? "PRE" : "CLR";
        const name = e.kind === "pre" ? "P̄R̄Ē" : e.kind === "clr" ? "C̄L̄R̄" : "P̄R̄Ē và C̄L̄R̄";
        culprits.push(`${name}${e.ff} (nối ${sourceLabel(d.wires[`F${e.ff}.${pin}`])}) = 0 nên Q${e.ff} bị ép thành ${e.to}`);
      }
      result.hints.push(
        `Ngay khi bật nguồn (chưa có xung clock), mạch đã rời trạng thái ban đầu ${binStr(seq[0], d.n)} → ${binStr(rows[0].actual, d.n)}` +
          (culprits.length ? `: ${culprits.join("; ")}.` : ". Có chân P̄R̄Ē hoặc C̄L̄R̄ đang tích cực.") +
          " Chân tích cực mức thấp chỉ nên bằng 0 đúng lúc cần xóa/đặt.",
      );
    } else if (firstBad > 0) {
      const row = rows[firstBad];
      const prev = rows[firstBad - 1].actual;
      const pat = patternHints(d, target, seq, rows);
      result.hints.push(...pat);
      const diff = row.expected ^ row.actual;
      const bits = bitsOf(diff, d.n)
        .map((b, i) => (b ? i : -1))
        .filter((i) => i >= 0)
        .slice(0, 2);
      if (!pat.exclusive) for (const i of bits) result.hints.push(explainBit(d, i, prev, row));
    }
    result.hasGlitch = rows.some((r) => r.transients.length > 0);
    if (result.status === "pass") result.unused = checkUnused(d, seq);
    return result;
  } catch (e) {
    return { status: "error", message: e.message, seq };
  }
}

// ---- challenges ----------------------------------------------------------------------

export const CHALLENGES = [
  {
    id: "ripple-up-3",
    level: "Dễ",
    title: "Đếm lên 3-bit không đồng bộ",
    desc: "Dùng 3 T-FF kích cạnh xuống. Chỉ FF0 nhận xung CLK; mỗi tầng sau lấy clock từ tầng trước. Đếm 0 → 7 rồi quay về 0.",
    n: 3,
    ffs: [{ type: "T", edge: "falling" }],
    target: { kind: "up", N: 8 },
    hints: [
      "Muốn FF tự đảo mỗi khi có cạnh clock thì T phải luôn bằng 1.",
      "CK0 nối CLK. Q0 đổi 1 → 0 đúng lúc cần đảo Q1, mà 1 → 0 là cạnh xuống.",
      "Nối T0 = T1 = T2 = 1, CK0 = CLK, CK1 = Q0, CK2 = Q1. Giữ P̄R̄Ē = C̄L̄R̄ = 1.",
    ],
  },
  {
    id: "ripple-down-3",
    level: "Dễ",
    title: "Đếm xuống 3-bit không đồng bộ",
    desc: "Vẫn 3 T-FF kích cạnh xuống, nhưng đếm 7 → 6 → … → 0 → 7.",
    n: 3,
    ffs: [{ type: "T", edge: "falling" }],
    target: { kind: "down", N: 8 },
    hints: [
      "Khi đếm xuống, Q1 phải đảo lúc Q0 đổi 0 → 1 (ví dụ 4 = 100 → 3 = 011).",
      "Q0 đổi 0 → 1 cũng là lúc Q̄0 đổi 1 → 0, tức một cạnh xuống.",
      "T0 = T1 = T2 = 1, CK0 = CLK, CK1 = Q̄0, CK2 = Q̄1.",
    ],
  },
  {
    id: "ripple-up-4-rising",
    level: "Vừa",
    title: "Đếm lên 4-bit với JK-FF cạnh lên",
    desc: "Dùng 4 JK-FF kích cạnh lên. Đếm 0 → 15. Lưu ý: cạnh lên làm quy tắc nối clock đổi ngược.",
    n: 4,
    ffs: [{ type: "JK", edge: "rising" }],
    target: { kind: "up", N: 16 },
    hints: [
      "JK-FF với J = K = 1 hoạt động như T-FF với T = 1 (đảo mỗi cạnh).",
      "Tầng sau phải đảo khi Q tầng trước đổi 1 → 0. FF cạnh lên cần thấy 0 → 1, chính là Q̄ của tầng trước.",
      "J = K = 1 cho mọi FF, CK0 = CLK, CK1 = Q̄0, CK2 = Q̄1, CK3 = Q̄2.",
    ],
  },
  {
    id: "d-toggle-2",
    level: "Vừa",
    title: "Đếm lên 2-bit bằng D-FF",
    desc: "Dùng 2 D-FF kích cạnh xuống để đếm 0 → 1 → 2 → 3 → 0. D-FF không có chế độ đảo sẵn – bạn phải tự tạo ra.",
    n: 2,
    ffs: [{ type: "D", edge: "falling" }],
    target: { kind: "up", N: 4 },
    hints: [
      "D-FF chép D vào Q. Nếu D luôn bằng Q̄ của chính nó thì sau mỗi cạnh Q sẽ đảo.",
      "Nối D0 = Q̄0 và D1 = Q̄1 để mỗi FF thành một T-FF với T = 1.",
      "CK0 = CLK, CK1 = Q0 (cạnh xuống, giống mạch T-FF).",
    ],
  },
  {
    id: "mod-6",
    level: "Vừa",
    title: "Đếm mod-6 không đồng bộ",
    desc: "3 T-FF cạnh xuống đếm 0 → 5 rồi về 0. Bạn cần thêm một cổng để xóa mạch khi chạm trạng thái 6.",
    n: 3,
    ffs: [{ type: "T", edge: "falling" }],
    target: { kind: "up", N: 6 },
    hints: [
      "Bắt đầu từ mạch đếm lên 3-bit. Trạng thái 6 = 110₂ chỉ xuất hiện rất ngắn rồi bị xóa.",
      "Phát hiện 110 bằng cổng NAND hai ngõ vào Q2 và Q1: ngõ ra = 0 khi Q2 = Q1 = 1.",
      "Thêm cổng NAND 2 ngõ vào (Q1, Q2), nối ngõ ra vào C̄L̄R̄ của cả 3 FF.",
    ],
  },
  {
    id: "mod-10",
    level: "Khó",
    title: "Đếm BCD (mod-10) không đồng bộ",
    desc: "4 T-FF cạnh xuống đếm 0 → 9 rồi về 0. Đây là bộ đếm thập phân dùng trong đồng hồ số.",
    n: 4,
    ffs: [{ type: "T", edge: "falling" }],
    target: { kind: "up", N: 10 },
    hints: [
      "Trạng thái cần xóa là 10 = 1010₂.",
      "Trong dãy 0 … 10, chỉ có 10 là có cả Q3 = 1 và Q1 = 1, nên NAND của Q3 và Q1 là đủ.",
      "Mạch đếm lên 4-bit + cổng NAND (Q3, Q1) nối vào C̄L̄R̄ của cả 4 FF.",
    ],
  },
  {
    id: "sync-up-3",
    level: "Khó",
    title: "Đếm lên 3-bit đồng bộ",
    desc: "3 T-FF cạnh lên, cả ba CK cùng nối CLK. Không còn hiệu ứng gợn sóng – nhưng bạn phải tự tính các ngõ vào T.",
    n: 3,
    ffs: [{ type: "T", edge: "rising" }],
    target: { kind: "up", N: 8 },
    hints: [
      "Một bit đảo khi mọi bit thấp hơn nó đều bằng 1 (ví dụ 011 → 100).",
      "T0 = 1, T1 = Q0, T2 = Q0 · Q1.",
      "Thêm cổng AND 2 ngõ vào (Q0, Q1) nối vào T2. CK0 = CK1 = CK2 = CLK.",
    ],
  },
  {
    id: "gray-2",
    level: "Vừa",
    title: "Đếm mã Gray 2-bit đồng bộ",
    desc: "2 D-FF cạnh lên, CK chung. Đếm theo mã Gray 0 → 1 → 3 → 2 → 0 (mỗi bước chỉ đổi một bit).",
    n: 2,
    ffs: [{ type: "D", edge: "rising" }],
    target: { kind: "custom", custom: "0,1,3,2" },
    hints: [
      "Lập bảng: Q1Q0 = 00 → 01 → 11 → 10 → 00. Viết cột D0 và D1 = trạng thái kế tiếp.",
      "D0 (Q0 kế) = 1,1,0,0 theo thứ tự 00,01,11,10 → D0 = Q̄1. D1 (Q1 kế) = 0,1,1,0 → D1 = Q0.",
      "CK0 = CK1 = CLK, D0 = Q̄1, D1 = Q0. Không cần cổng nào.",
    ],
  },
  {
    id: "johnson-3",
    level: "Khó",
    title: "Bộ đếm Johnson 3-bit",
    desc: "3 D-FF cạnh lên, CK chung. Dãy: 0 → 1 → 3 → 7 → 6 → 4 → 0 (6 trạng thái).",
    n: 3,
    ffs: [{ type: "D", edge: "rising" }],
    target: { kind: "custom", custom: "0,1,3,7,6,4" },
    hints: [
      "Nhìn dạng nhị phân: 000, 001, 011, 111, 110, 100. Các bit dịch sang trái mỗi xung.",
      "Đây là thanh ghi dịch: Q1 nhận Q0, Q2 nhận Q1. Bit mới đưa vào Q0 là đảo của Q2.",
      "CK chung = CLK, D0 = Q̄2, D1 = Q0, D2 = Q1.",
    ],
  },
];
