// Logic-family data and calculations (logic-families.js). No DOM.
// Used by C10 lessons: C10-L1 (levels, noise margin), C10-L2 (power, delay, fan-out),
// C10-L3 (CMOS switch networks, open-drain / tri-state, pull-up resistor).
// Spec and numbers: docs/outlines/C10-C11.md (C10-L1, C10-L2, C10-L3).
//
// All values are in SI base units (volts, amperes, seconds, watts) so they can be shown with
// formatSI() from units.js. Current signs follow the datasheet: negative = current flows OUT of
// the pin (IIL, IOH). fanOut() uses magnitudes only.

const EPS = 1e-9;
const round9 = (x) => Math.round(x * 1e9) / 1e9; // kills 4.4 - 3.5 = 0.9000000000000004

// ---- voltage levels (textbook Fig. 10-2, 10-3; outline table in C10-L1) ----------------
export const TTL = { name: "TTL (5 V)", vcc: 5, VIL: 0.8, VIH: 2.0, VOL: 0.4, VOH: 2.4 };
export const CMOS5 = { name: "CMOS 5 V", vcc: 5, VIL: 1.5, VIH: 3.5, VOL: 0.33, VOH: 4.4 };
export const CMOS33 = { name: "CMOS 3,3 V", vcc: 3.3, VIL: 0.8, VIH: 2.0, VOL: 0.4, VOH: 2.4 };
export const FAMILIES = { TTL, CMOS5, CMOS33 };

// ---- currents / timing / power (C10-L2) ------------------------------------------------
// 7400 current values: textbook Example 10-4. 74LS00 currents: NOT in the textbook; the outline
// takes them from the common datasheet and marks them "ngoài giáo trình" (they match the
// textbook's "fan-out 20" and "IOL = 8 mA" for 74LS). tp / PD of 74LS00 = Table 10-1 (10 ns, 2,2 mW).
// NOTE: the outline gives NO tp / PD for the plain 7400; tp = 10 ns, PD = 10 mW below are the
// usual standard-TTL figures added by this helper (not from the outline) - review before showing.
export const IC_7400 = { name: "7400", family: TTL, IIH: 40e-6, IIL: -1.6e-3, IOH: -400e-6, IOL: 16e-3, tp: 10e-9, PD: 10e-3 };
export const IC_74LS00 = { name: "74LS00", family: TTL, IIH: 20e-6, IIL: -0.4e-3, IOH: -0.4e-3, IOL: 8e-3, tp: 10e-9, PD: 2.2e-3 };
export const ICS = { IC_7400, IC_74LS00 };

// ---- C10-L1 ------------------------------------------------------------------------------

// Reads an input voltage: 0 when v <= VIL(max), 1 when v >= VIH(min), otherwise "x" (undefined zone).
export function classifyInput(v, fam) {
  if (v <= fam.VIL + EPS) return 0;
  if (v >= fam.VIH - EPS) return 1;
  return "x";
}

// VNH = VOH(min) of the driver - VIH(min) of the load; VNL = VIL(max) of the load - VOL(max) of the driver.
// `ok` = both margins positive (direct connection is safe as far as voltage levels go).
export function noiseMargins(driver, load) {
  const VNH = round9(driver.VOH - load.VIH);
  const VNL = round9(load.VIL - driver.VOL);
  return { VNH, VNL, ok: VNH > 0 && VNL > 0, min: Math.min(VNH, VNL) };
}

// Worst case seen by the load when noise `noise` (V) is added against the signal.
// high: VOH(min) - noise read against VIH; low: VOL(max) + noise read against VIL.
export function noiseCheck(driver, load, noise) {
  const vHigh = round9(driver.VOH - noise);
  const vLow = round9(driver.VOL + noise);
  return { vHigh, vLow, high: classifyInput(vHigh, load), low: classifyInput(vLow, load) };
}

// ---- C10-L2: power ---------------------------------------------------------------------

// Average supply current for a 50 % duty output: (ICCH + ICCL) / 2.
export const avgSupplyCurrent = (icch, iccl) => (icch + iccl) / 2;
// PD = VCC * ICC.
export const powerDissipation = (vcc, icc) => vcc * icc;
// Speed-power product (joules) = tp * PD. 1 ns * 1 mW = 1 pJ.
export const speedPowerProduct = (tp, pd) => tp * pd;
// Average propagation delay.
export const avgDelay = (tPLH, tPHL) => (tPLH + tPHL) / 2;

// ---- C10-L2: propagation through a chain of NOT gates ---------------------------------
// Each output's transition direction is what decides its delay: output falling -> tPHL, rising -> tPLH.
// Input edge at time t0 (default 10, same unit as the delays). Returns, for n gates:
//   signals: [{ name: "IN"|"Y1".., points: [[t, v], ...] }]  (ready for timingDiagram mode "continuous")
//   stages:  [{ gate, dir: "HL"|"LH", delay, t0 (when its input changed), t1 (when its output changes) }]
//   total:   sum of the delays; duration: a good diagram length.
// Example n = 3, rising, tPLH 12, tPHL 8, t0 = 10: IN [[0,0],[10,1]], Y1 [[0,1],[18,0]],
// Y2 [[0,0],[30,1]], Y3 [[0,1],[38,0]]; total 28 (falling input: 12 + 8 + 12 = 32).
export function notChain(n, tPLH, tPHL, { rising = true, t0 = 10 } = {}) {
  const signals = [{ name: "IN", points: [[0, rising ? 0 : 1], [t0, rising ? 1 : 0]] }];
  const stages = [];
  let level = rising ? 1 : 0; // level of the signal feeding the next gate (after the edge)
  let t = t0;
  for (let k = 1; k <= n; k++) {
    const outAfter = level ? 0 : 1;
    const dir = outAfter ? "LH" : "HL";
    const delay = outAfter ? tPLH : tPHL;
    stages.push({ gate: k, dir, delay, t0: t, t1: t + delay });
    signals.push({ name: `Y${k}`, points: [[0, level], [t + delay, outAfter]] });
    t += delay;
    level = outAfter;
  }
  return { signals, stages, total: t - t0, duration: t + Math.max(tPLH, tPHL, 1) };
}

// ---- C10-L2: fan-out ----------------------------------------------------------------------
// High level: |IOH(driver)| / |IIH(load)|; low level: |IOL(driver)| / |IIL(load)|; fan-out = smaller, rounded down.
// `limit` says which level limits it ("high" | "low" | "both").
export function fanOut(driver, load) {
  const hi = Math.abs(driver.IOH) / Math.abs(load.IIH);
  const lo = Math.abs(driver.IOL) / Math.abs(load.IIL);
  const high = Math.floor(hi + EPS);
  const low = Math.floor(lo + EPS);
  const fanout = Math.min(high, low);
  return { high, low, fanout, limit: high === low ? "both" : high < low ? "high" : "low" };
}

// Total current when one driver feeds n loads at each level versus the driver limit.
export function loadCurrents(driver, load, n) {
  const high = { total: n * Math.abs(load.IIH), limit: Math.abs(driver.IOH) };
  const low = { total: n * Math.abs(load.IIL), limit: Math.abs(driver.IOL) };
  high.ok = high.total <= high.limit + 1e-12;
  low.ok = low.total <= low.limit + 1e-12;
  high.ratio = high.total / high.limit;
  low.ratio = low.total / low.limit;
  return { high, low, ok: high.ok && low.ok };
}

// ---- C10-L3: CMOS gates as switch networks ------------------------------------------------
// type: "NOT" | "NAND" | "NOR". Transistors numbered like textbook Fig. 10-19:
// Q1 (p, A), Q2 (p, B), Q3 (n, A), Q4 (n, B); NOT: Q1 (p, A), Q2 (n, A).
// A p-channel transistor conducts when its gate = 0, an n-channel one when its gate = 1.
// NAND: p parallel, n series. NOR: p series, n parallel.
// Returns { transistors: [{ id, type, input, on }], pullUp, pullDown, y: 1 | 0 | "short" | "Z" }.
export function cmosGate(type, a, b = 0) {
  const A = a ? 1 : 0;
  const B = b ? 1 : 0;
  const mk = (id, t, input, v) => ({ id, type: t, input, on: t === "n" ? v === 1 : v === 0 });
  let tr, pullUp, pullDown;
  if (type === "NOT") {
    tr = [mk("Q1", "p", "A", A), mk("Q2", "n", "A", A)];
    pullUp = tr[0].on;
    pullDown = tr[1].on;
  } else {
    tr = [mk("Q1", "p", "A", A), mk("Q2", "p", "B", B), mk("Q3", "n", "A", A), mk("Q4", "n", "B", B)];
    if (type === "NAND") {
      pullUp = tr[0].on || tr[1].on;
      pullDown = tr[2].on && tr[3].on;
    } else if (type === "NOR") {
      pullUp = tr[0].on && tr[1].on;
      pullDown = tr[2].on || tr[3].on;
    } else throw new Error(`cmosGate: unknown type ${type}`);
  }
  const y = pullUp && pullDown ? "short" : pullUp ? 1 : pullDown ? 0 : "Z";
  return { transistors: tr, pullUp, pullDown, y };
}

// ---- C10-L3: open-drain / open-collector, wired-AND, tri-state ----------------------------

// Wired-AND of open-drain outputs. `pulling` = array of booleans: true when that output's
// transistor is ON (pulls the wire low). Wire = 0 if any pulls low, else 1 (through the pull-up).
export function wiredAnd(pulling) {
  const low = pulling.map((p, i) => (p ? i : -1)).filter((i) => i >= 0);
  return { value: low.length ? 0 : 1, pullers: low };
}

// Two or more totem-pole outputs on one wire: {value, conflict}. conflict = some drive 1 and some drive 0.
export function totemPoleWire(outputs) {
  const has1 = outputs.includes(1);
  const has0 = outputs.includes(0);
  return { value: has1 && has0 ? "conflict" : has1 ? 1 : 0, conflict: has1 && has0 };
}

// Tri-state buffers on a bus (active-high enable): drivers = [{ d, en }].
// Returns 0 | 1 | "Z" (nobody drives) | "conflict" (enabled drivers disagree).
export function busValue(drivers) {
  const active = drivers.filter((x) => x.en);
  if (!active.length) return "Z";
  return active.every((x) => (x.d ? 1 : 0) === (active[0].d ? 1 : 0)) ? (active[0].d ? 1 : 0) : "conflict";
}

// Smallest pull-up resistor for a wired-AND (worst case: ONE gate sinks everything):
// RP(min) = (VCC - VOL) / (IOL(max) - n * |IIL|). Returns Infinity-safe object { ohms, iLoad, iRp }.
// Textbook Example 10-6: vcc 5, vol 0.4, iol 30 mA, 4 loads of 1,6 mA -> 4,6 / 23,6 mA = 195 Ω.
export function pullUpMin(vcc, vol, iolMax, nLoads, iil) {
  const iLoad = nLoads * Math.abs(iil);
  const iRp = iolMax - iLoad;
  return { iLoad, iRp, ohms: iRp > 0 ? (vcc - vol) / iRp : Infinity };
}

// Current-limiting resistor for an LED driven by an open-collector/open-drain output (low = LED on).
// RL = (VCC - VLED - VOL) / I.
export const ledResistor = (vcc, vLed, vol, current) => (vcc - vLed - vol) / current;
