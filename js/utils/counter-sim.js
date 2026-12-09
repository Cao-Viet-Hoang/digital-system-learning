// Counter simulation helper (counter-sim.js) - pure logic, no DOM. Chapters 7-8.
// Spec: docs/outlines/C7-C8.md, "PHẦN CHUNG CHO NHÓM", item 2.
//
// Conventions
//   - A state is an integer 0 .. 2^n - 1. Bit i is Qi (Q0 = LSB = last character of the bit string).
//   - `qBits(state, n)` gives the bit ARRAY indexed by i: q[0] = Q0, q[n-1] = MSB.
//   - Every function returns plain objects/arrays; nothing here touches the document.
//
// Exports
//   qBits(state, n) -> number[]            fromQBits(q) -> number            stateStr(state, n) -> "Q(n-1)...Q0"
//   rippleStep(state, n, { edge, link, resetMask }) -> { next, transients, toggled, cleared, resetState }
//   syncStep(state, n, inputFn, ffType = "T", ctrl = {}) -> { next, inputs, toggled }
//   asyncLoad(state, P, PL, { n, plActive = 1 }) -> { next, loaded, pre, clr }
//   UP_T(q), DOWN_T(q), UPDOWN_T(C) -> inputFn for syncStep (T inputs of every FF)
//   bcdCascadeStep({ units, tens }, { tensEdge, tensLimit }) -> { units, tens, carry, miscount }
import { ffNext } from "./flipflop.js";
import { toBinary, fromBinary } from "./conversions.js";

// ---- bit helpers -----------------------------------------------------------

export function qBits(state, n) {
  return toBinary(state, n).slice(-n).split("").reverse().map(Number);
}

export function fromQBits(q) {
  return fromBinary(q.slice().reverse().join(""));
}

export function stateStr(state, n) {
  return toBinary(state, n).slice(-n);
}

// Normalise a reset mask: a number (bit i set => Qi goes to the NAND) or an array of bit indices.
function maskToNumber(resetMask) {
  if (!resetMask) return 0;
  if (Array.isArray(resetMask)) return resetMask.reduce((m, i) => m | (1 << i), 0);
  return resetMask;
}

// ---- asynchronous (ripple) counter ------------------------------------------

// One clock period of a ripple counter built from T flip-flops (T = 1).
//   edge: "falling" | "rising"  - the active edge of every flip-flop (default "falling")
//   link: "Q" | "Qbar"          - what drives CK(i+1): Qi or Q-bar i (default "Q")
//   resetMask: bits wired into the NAND that drives CLR-bar (0 / undefined = none). The counter is
//     cleared as soon as ALL masked bits are 1 (also checked at every ripple stage).
// FF0 always receives the external active edge. FFi (i >= 1) toggles only if its CK input
// had an ACTIVE edge, i.e. FF(i-1) toggled and the change of the linked signal matches `edge`.
// Returns:
//   next        settled state after the period
//   transients  intermediate states in order (ripple stages, then the state that triggered the clear)
//   toggled     indices of the flip-flops that toggled, in order
//   cleared     true if resetMask cleared the counter
//   resetState  the (brief) state that triggered the clear, or null
export function rippleStep(state, n, { edge = "falling", link = "Q", resetMask = 0 } = {}) {
  const mask = maskToNumber(resetMask);
  const q = qBits(state, n);
  const transients = [];
  const toggled = [];
  let cleared = false;
  let resetState = null;

  const matches = () => mask !== 0 && (fromQBits(q) & mask) === mask;

  for (let i = 0; i < n; i++) {
    let fires;
    if (i === 0) {
      fires = true; // external CK active edge
    } else {
      // Qi-1 just toggled (otherwise we would have stopped). Which way did the linked signal move?
      const prevNow = q[i - 1];
      const linkedNow = link === "Qbar" ? 1 - prevNow : prevNow;
      const falling = linkedNow === 0; // after toggling: 0 means it went 1 -> 0
      fires = edge === "falling" ? falling : !falling;
    }
    if (!fires) break;
    q[i] = ffNext("T", { T: 1 }, q[i]).q;
    toggled.push(i);
    if (matches()) {
      cleared = true;
      resetState = fromQBits(q);
      transients.push(resetState);
      q.fill(0);
      break;
    }
    // After this toggle, FF(i+1) may fire; record the intermediate state if more stages follow.
    if (i < n - 1) {
      const willFire = nextFires(q, i + 1, edge, link);
      if (willFire) transients.push(fromQBits(q));
    }
  }
  return { next: fromQBits(q), transients, toggled, cleared, resetState };
}

// Would FF(i) fire given that FF(i-1) has just toggled to its current value?
function nextFires(q, i, edge, link) {
  const linkedNow = link === "Qbar" ? 1 - q[i - 1] : q[i - 1];
  const falling = linkedNow === 0;
  return edge === "falling" ? falling : !falling;
}

// ---- synchronous counter -----------------------------------------------------

// One clock edge of a synchronous counter. inputFn(qBits, ctrl) -> array of FF inputs, one per FF
// (index 0 = FF0), e.g. {T: 1} or {J, K} or {D}. All flip-flops are clocked together.
export function syncStep(state, n, inputFn, ffType = "T", ctrl = {}) {
  const q = qBits(state, n);
  const inputs = inputFn(q.slice(), ctrl);
  const out = q.map((qi, i) => ffNext(ffType, inputs[i] || {}, qi).q);
  const toggled = out.map((v, i) => (v !== q[i] ? i : -1)).filter((i) => i >= 0);
  return { next: fromQBits(out), inputs, toggled };
}

// ---- presettable counter -------------------------------------------------------

// Asynchronous parallel load: PRE-bar_i = NAND(PL, Pi), CLR-bar_i = NAND(PL, not Pi) (PL active high
// as in the textbook; pass plActive: 0 for an active-low PL-bar). When PL is active, Q = P at once
// (no clock); otherwise the state is unchanged.
// Returns { next, loaded, pre, clr } where pre[i] / clr[i] are the PRE-bar / CLR-bar pin levels.
export function asyncLoad(state, P, PL, { n = 4, plActive = 1 } = {}) {
  const active = PL === plActive ? 1 : 0;
  const p = qBits(P, n);
  const nand = (a, b) => (a && b ? 0 : 1);
  const pre = p.map((pi) => nand(active, pi));
  const clr = p.map((pi) => nand(active, pi ? 0 : 1));
  return { next: active ? P & ((1 << n) - 1) : state, loaded: !!active, pre, clr };
}

// ---- ready-made T equations ------------------------------------------------------

// Up counter: T0 = 1, Ti = Q(i-1) ... Q0.
export function UP_T(q) {
  return q.map((_, i) => ({ T: q.slice(0, i).every((b) => b === 1) ? 1 : 0 }));
}

// Down counter: T0 = 1, Ti = Q-bar(i-1) ... Q-bar0.
export function DOWN_T(q) {
  return q.map((_, i) => ({ T: q.slice(0, i).every((b) => b === 0) ? 1 : 0 }));
}

// Up/down counter with control C (0 = up, 1 = down): Ti = (Q(i-1) xor C) ... (Q0 xor C).
// Returns an inputFn(q, ctrl); if C is omitted, ctrl.C is used.
export function UPDOWN_T(C) {
  return (q, ctrl = {}) => {
    const c = (C === undefined ? ctrl.C : C) ? 1 : 0;
    return q.map((_, i) => ({ T: q.slice(0, i).every((b) => (b ^ c) === 1) ? 1 : 0 }));
  };
}

// ---- BCD cascade (two decades) -------------------------------------------------------

// One input pulse into two cascaded decade counters (units Q3 clocks tens).
//   tensEdge: "falling" (correct, 9 -> 0 gives Q3 1 -> 0) or "rising" (wrong: Q3 0 -> 1 on 7 -> 8)
//   tensLimit: 10 (00-99) or 6 (00-59, tens wraps at 6)
// Returns { units, tens, carry (tens clocked), miscount (true if the rising edge was used) }.
export function bcdCascadeStep({ units, tens }, { tensEdge = "falling", tensLimit = 10 } = {}) {
  const u = (units + 1) % 10;
  const q3Before = (units >> 3) & 1;
  const q3After = (u >> 3) & 1;
  const edgeHappened = tensEdge === "falling" ? q3Before === 1 && q3After === 0 : q3Before === 0 && q3After === 1;
  const t = edgeHappened ? (tens + 1) % tensLimit : tens;
  return { units: u, tens: t, carry: edgeHappened, miscount: tensEdge === "rising" };
}
