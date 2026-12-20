// Unit tests for the Counter Studio (simulator + canvas model).
// Run:  node --test tests/
// No dependencies: uses node:test and node:assert (Node 22+).
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import * as Sim from "../js/utils/counter-studio-sim.js";
import * as M from "../js/utils/counter-studio-model.js";

// ---- helpers -----------------------------------------------------------------

// Build a board with `n` flip-flops of one type/edge (+ optional gates), placed left to right.
function board(n, type, edge, gateTypes = []) {
  const cd = M.emptyCanvas();
  const ffs = [];
  for (let i = 0; i < n; i++) ffs.push(M.addPart(cd, { kind: "FF", type, edge }, 150 + i * 190, 100));
  const gates = gateTypes.map((t, k) => M.addPart(cd, { kind: "GATE", type: t }, 300 + k * 150, 380));
  const one = M.addPart(cd, { kind: "CONST", value: 1 }, 40, 40);
  return { cd, ffs, gates, one };
}

// Connect through the same validation the UI uses.
function wire(cd, a, b) {
  const r = M.resolveConnection(cd, a, b);
  assert.ok(!r.error, `connect ${a} - ${b}: ${r.error}`);
  cd.wires[r.pin] = r.src;
}

const check = (cd, target) => Sim.verify(M.toEngine(cd).d, target);

// Reference solutions of every challenge, built on the canvas.
const SOLUTIONS = {
  "ripple-up-3": () => {
    const { cd, ffs, one } = board(3, "T", "falling");
    ffs.forEach((f, i) => { wire(cd, `${f.id}.T`, one.id); wire(cd, `${f.id}.CK`, i ? `${ffs[i - 1].id}.Q` : "clk"); });
    return cd;
  },
  "ripple-down-3": () => {
    const { cd, ffs, one } = board(3, "T", "falling");
    ffs.forEach((f, i) => { wire(cd, `${f.id}.T`, one.id); wire(cd, `${f.id}.CK`, i ? `${ffs[i - 1].id}.QN` : "clk"); });
    return cd;
  },
  "ripple-up-4-rising": () => {
    const { cd, ffs, one } = board(4, "JK", "rising");
    ffs.forEach((f, i) => { wire(cd, `${f.id}.J`, one.id); wire(cd, `${f.id}.K`, one.id); wire(cd, `${f.id}.CK`, i ? `${ffs[i - 1].id}.QN` : "clk"); });
    return cd;
  },
  "d-toggle-2": () => {
    const { cd, ffs } = board(2, "D", "falling");
    ffs.forEach((f, i) => { wire(cd, `${f.id}.D`, `${f.id}.QN`); wire(cd, `${f.id}.CK`, i ? `${ffs[i - 1].id}.Q` : "clk"); });
    return cd;
  },
  "mod-6": () => {
    const { cd, ffs, gates, one } = board(3, "T", "falling", ["NAND"]);
    ffs.forEach((f, i) => { wire(cd, `${f.id}.T`, one.id); wire(cd, `${f.id}.CK`, i ? `${ffs[i - 1].id}.Q` : "clk"); });
    wire(cd, `${gates[0].id}.0`, `${ffs[1].id}.Q`);
    wire(cd, `${gates[0].id}.1`, `${ffs[2].id}.Q`);
    ffs.forEach((f) => wire(cd, gates[0].id, `${f.id}.CLR`));
    return cd;
  },
  "mod-10": () => {
    const { cd, ffs, gates, one } = board(4, "T", "falling", ["NAND"]);
    ffs.forEach((f, i) => { wire(cd, `${f.id}.T`, one.id); wire(cd, `${f.id}.CK`, i ? `${ffs[i - 1].id}.Q` : "clk"); });
    wire(cd, `${gates[0].id}.0`, `${ffs[3].id}.Q`);
    wire(cd, `${gates[0].id}.1`, `${ffs[1].id}.Q`);
    ffs.forEach((f) => wire(cd, gates[0].id, `${f.id}.CLR`));
    return cd;
  },
  "sync-up-3": () => {
    const { cd, ffs, gates, one } = board(3, "T", "rising", ["AND"]);
    ffs.forEach((f) => wire(cd, `${f.id}.CK`, "clk"));
    wire(cd, `${ffs[0].id}.T`, one.id);
    wire(cd, `${ffs[1].id}.T`, `${ffs[0].id}.Q`);
    wire(cd, `${gates[0].id}.0`, `${ffs[0].id}.Q`);
    wire(cd, `${gates[0].id}.1`, `${ffs[1].id}.Q`);
    wire(cd, `${ffs[2].id}.T`, gates[0].id);
    return cd;
  },
  "gray-2": () => {
    const { cd, ffs } = board(2, "D", "rising");
    ffs.forEach((f) => wire(cd, `${f.id}.CK`, "clk"));
    wire(cd, `${ffs[0].id}.D`, `${ffs[1].id}.QN`);
    wire(cd, `${ffs[1].id}.D`, `${ffs[0].id}.Q`);
    return cd;
  },
  "johnson-3": () => {
    const { cd, ffs } = board(3, "D", "rising");
    ffs.forEach((f) => wire(cd, `${f.id}.CK`, "clk"));
    wire(cd, `${ffs[0].id}.D`, `${ffs[2].id}.QN`);
    wire(cd, `${ffs[1].id}.D`, `${ffs[0].id}.Q`);
    wire(cd, `${ffs[2].id}.D`, `${ffs[1].id}.Q`);
    return cd;
  },
};

// ---- simulator: challenges -------------------------------------------------------

describe("challenges: reference solutions pass", () => {
  test("every challenge has a reference solution", () => {
    for (const ch of Sim.CHALLENGES) assert.ok(SOLUTIONS[ch.id], `missing solution for ${ch.id}`);
  });
  for (const ch of Sim.CHALLENGES) {
    test(ch.id, () => {
      const cd = SOLUTIONS[ch.id]();
      const r = check(cd, ch.target);
      assert.equal(r.status, "pass", JSON.stringify(r.hints || r.message));
      // The board really uses the flip-flops the challenge asks for.
      const ffs = M.ffParts(cd);
      assert.equal(ffs.length, ch.n);
      for (const f of ffs) assert.deepEqual({ type: f.type, edge: f.edge }, ch.ffs[0]);
      // The sequence has at least two full cycles of rows.
      assert.ok(r.rows.length - 1 >= 2 * r.seq.length);
    });
  }
});

describe("simulator: behaviour details", () => {
  test("ripple counter shows transient states 3 → 2 → 0 → 4", () => {
    const r = check(SOLUTIONS["ripple-up-3"](), { kind: "up", N: 8 });
    assert.deepEqual(r.rows[4].transients, [2, 0]);
    assert.deepEqual(r.rows[2].transients, [0]);
    assert.equal(r.hasGlitch, true);
  });

  test("synchronous counter has no transient states", () => {
    const r = check(SOLUTIONS["sync-up-3"](), { kind: "up", N: 8 });
    assert.equal(r.hasGlitch, false);
  });

  test("mod-10: state 10 appears only briefly, then clears to 0", () => {
    const r = check(SOLUTIONS["mod-10"](), { kind: "up", N: 10 });
    assert.equal(r.rows[10].actual, 0);
    assert.deepEqual(r.rows[10].transients, [8, 10]);
  });

  test("mod-10 is self-starting; Johnson-3 has lockout states 2 and 5", () => {
    const m10 = check(SOLUTIONS["mod-10"](), { kind: "up", N: 10 });
    assert.ok(m10.unused.every((u) => u.ok));
    const j = check(SOLUTIONS["johnson-3"](), { kind: "custom", custom: "0,1,3,7,6,4" });
    assert.deepEqual(j.unused.filter((u) => !u.ok).map((u) => u.state), [2, 5]);
  });

  test("full pulse visits the right frames and marks both half periods", () => {
    const e = M.toEngine(SOLUTIONS["ripple-up-3"]());
    const st = Sim.createSim(e.d, 3);
    Sim.settle(e.d, st, 0);
    const p = Sim.pulse(e.d, st);
    assert.equal(p.state, 4);
    assert.equal(p.frames.filter((f) => f.halfStart).length, 2);
    assert.equal(p.frames[0].clk, 1);
    assert.equal(p.frames[p.frames.length - 1].clk, 0);
  });

  test("SR flip-flop with S = R = 1 raises a warning", () => {
    const { cd, ffs, one } = board(1, "SR", "rising");
    wire(cd, `${ffs[0].id}.S`, one.id);
    wire(cd, `${ffs[0].id}.R`, one.id);
    wire(cd, `${ffs[0].id}.CK`, "clk");
    const r = check(cd, { kind: "up", N: 2 });
    assert.ok(r.warnings.some((w) => w.includes("S = R = 1")));
  });
});

// ---- simulator: diagnosis of wrong designs ---------------------------------------------

describe("diagnosis of wrong designs", () => {
  test("incomplete wiring lists the missing pins", () => {
    const { cd, ffs } = board(2, "T", "falling");
    wire(cd, `${ffs[0].id}.CK`, "clk");
    const r = check(cd, { kind: "up", N: 4 });
    assert.equal(r.status, "incomplete");
    assert.deepEqual(r.missing.map((p) => p.id).sort(), ["F0.T", "F1.CK", "F1.T"]);
    // Missing engine pins map back to canvas pins.
    const e = M.toEngine(cd);
    assert.equal(e.pinFromEngine("F1.CK"), `${ffs[1].id}.CK`);
  });

  test("Q̄ instead of Q in an up counter → 'counting the wrong way'", () => {
    const cd = SOLUTIONS["ripple-down-3"]();
    const r = check(cd, { kind: "up", N: 8 });
    assert.equal(r.status, "fail");
    assert.equal(r.firstBad, 1);
    assert.match(r.hints[0], /ngược chiều/);
  });

  test("rising-edge FFs with CK from Q → also counts down, hint explains", () => {
    const cd = SOLUTIONS["ripple-up-3"]();
    M.ffParts(cd).forEach((f) => (f.edge = "rising"));
    const r = check(cd, { kind: "up", N: 8 });
    assert.deepEqual(r.rows.slice(0, 4).map((x) => x.actual), [0, 7, 6, 5]);
    assert.match(r.hints[0], /ngược chiều/);
  });

  test("mod-6 without reset → hint names the NAND inputs Q1, Q2 (and nothing else)", () => {
    const r = check(SOLUTIONS["ripple-up-3"](), { kind: "up", N: 6 });
    assert.equal(r.firstBad, 6);
    assert.equal(r.hints.length, 1);
    assert.match(r.hints[0], /NAND với ngõ vào Q1, Q2/);
  });

  test("mod-6 with a wrong NAND input → 'cleared too early'", () => {
    const cd = SOLUTIONS["mod-6"]();
    const g = M.gateParts(cd)[0];
    cd.wires[`${g.id}.0`] = `${M.ffParts(cd)[0].id}.Q`;
    const r = check(cd, { kind: "up", N: 6 });
    assert.equal(r.firstBad, 5);
    assert.match(r.hints[0], /xóa về 0 quá sớm/);
  });

  test("CLR tied to constant 0 → explained", () => {
    const cd = SOLUTIONS["ripple-up-3"]();
    const zero = M.addPart(cd, { kind: "CONST", value: 0 }, 40, 300);
    wire(cd, zero.id, `${M.ffParts(cd)[0].id}.CLR`);
    const r = check(cd, { kind: "up", N: 8 });
    assert.equal(r.firstBad, 1);
    assert.match(r.hints[0], /nối cố định với 0/);
  });

  test("gate driving PRE at power-on → hint names PRE2 and the gate", () => {
    const cd = SOLUTIONS["ripple-up-3"]();
    const g = M.addPart(cd, { kind: "GATE", type: "AND" }, 600, 400);
    const ffs = M.ffParts(cd);
    wire(cd, `${g.id}.0`, `${ffs[0].id}.Q`);
    wire(cd, `${g.id}.1`, `${ffs[1].id}.Q`);
    wire(cd, g.id, `${ffs[2].id}.PRE`);
    const r = check(cd, { kind: "up", N: 8 });
    assert.equal(r.firstBad, 0);
    assert.match(r.hints[0], /P̄R̄Ē2 \(nối G1\)/);
  });

  test("synchronous counter with wrong T2 → hint about the input expression", () => {
    const cd = SOLUTIONS["sync-up-3"]();
    const ffs = M.ffParts(cd);
    cd.wires[`${ffs[2].id}.T`] = `${ffs[1].id}.Q`;
    const r = check(cd, { kind: "up", N: 8 });
    assert.equal(r.firstBad, 3);
    assert.match(r.hints[0], /biểu thức các ngõ vào T của FF2/);
  });

  test("CK not connected to anything that changes → 'no clock edge'", () => {
    const { cd, ffs, one } = board(1, "T", "falling");
    wire(cd, `${ffs[0].id}.T`, one.id);
    wire(cd, `${ffs[0].id}.CK`, one.id);
    const r = check(cd, { kind: "up", N: 2 });
    assert.match(r.hints[0], /không đổi mức/);
  });
});

describe("targets", () => {
  test("valid targets", () => {
    assert.deepEqual(Sim.targetSequence({ kind: "up", N: 5 }, 3).seq, [0, 1, 2, 3, 4]);
    assert.deepEqual(Sim.targetSequence({ kind: "down", N: 4 }, 2).seq, [3, 2, 1, 0]);
    assert.deepEqual(Sim.targetSequence({ kind: "custom", custom: "0, 1 ,3;2" }, 2).seq, [0, 1, 3, 2]);
  });
  test("invalid targets give a message", () => {
    assert.ok(Sim.targetSequence({ kind: "up", N: 10 }, 3).error);
    assert.ok(Sim.targetSequence({ kind: "up", N: 1 }, 3).error);
    assert.ok(Sim.targetSequence({ kind: "custom", custom: "0,1,1" }, 2).error);
    assert.ok(Sim.targetSequence({ kind: "custom", custom: "0,a" }, 2).error);
    assert.ok(Sim.targetSequence({ kind: "custom", custom: "5" }, 3).error);
  });
  test("verify reports an invalid target when there are too few flip-flops", () => {
    const r = check(SOLUTIONS["ripple-up-3"](), { kind: "up", N: 10 });
    assert.equal(r.status, "invalid-target");
  });
});

// ---- canvas model --------------------------------------------------------------------

describe("canvas model", () => {
  test("bits are assigned in order and limited to 4 flip-flops", () => {
    const cd = M.emptyCanvas();
    const ids = [];
    for (let i = 0; i < 4; i++) ids.push(M.addPart(cd, { kind: "FF", type: "T", edge: "falling" }, 100, 100).bit);
    assert.deepEqual(ids, [0, 1, 2, 3]);
    assert.equal(M.addPart(cd, { kind: "FF", type: "T" }, 0, 0), null);
    assert.equal(M.canAdd(cd, "FF"), false);
  });

  test("gate and constant limits", () => {
    const cd = M.emptyCanvas();
    for (let i = 0; i < Sim.MAX_GATES; i++) assert.ok(M.addPart(cd, { kind: "GATE", type: "AND" }, 0, 0));
    assert.equal(M.addPart(cd, { kind: "GATE", type: "AND" }, 0, 0), null);
    for (let i = 0; i < M.MAX_CONST; i++) assert.ok(M.addPart(cd, { kind: "CONST", value: 1 }, 0, 0));
    assert.equal(M.addPart(cd, { kind: "CONST", value: 1 }, 0, 0), null);
  });

  test("positions snap to the 10 px grid", () => {
    const cd = M.emptyCanvas();
    const p = M.addPart(cd, { kind: "FF", type: "D" }, 123, 87);
    assert.deepEqual([p.x, p.y], [120, 90]);
  });

  test("setBit swaps bits; removing a FF re-packs bits and drops its wires", () => {
    const cd = SOLUTIONS["ripple-up-3"]();
    const [a, b, c] = M.ffParts(cd);
    M.setBit(cd, c.id, 0);
    assert.deepEqual([M.getPart(cd, a.id).bit, M.getPart(cd, c.id).bit], [2, 0]);
    M.removePart(cd, b.id);
    assert.deepEqual(M.ffParts(cd).map((f) => f.bit), [0, 1]);
    assert.ok(Object.entries(cd.wires).every(([p, s]) => !p.startsWith(b.id + ".") && !s.startsWith(b.id + ".")));
  });

  test("CLK cannot be removed", () => {
    const cd = M.emptyCanvas();
    M.removePart(cd, "clk");
    assert.equal(M.getPart(cd, "clk").kind, "CLK");
  });

  test("changing a FF type drops wires of pins that no longer exist", () => {
    const { cd, ffs, one } = board(1, "JK", "falling");
    wire(cd, `${ffs[0].id}.J`, one.id);
    wire(cd, `${ffs[0].id}.K`, one.id);
    wire(cd, `${ffs[0].id}.CK`, "clk");
    ffs[0].type = "T";
    M.normalizeCanvas(cd);
    assert.deepEqual(Object.keys(cd.wires), [`${ffs[0].id}.CK`]);
  });

  test("reducing gate inputs drops the extra wire", () => {
    const { cd, ffs, gates } = board(1, "T", "falling", ["NAND"]);
    gates[0].inputs = 3;
    M.normalizeCanvas(cd);
    wire(cd, `${gates[0].id}.2`, `${ffs[0].id}.Q`);
    gates[0].inputs = 2;
    M.normalizeCanvas(cd);
    assert.equal(cd.wires[`${gates[0].id}.2`], undefined);
  });

  test("normalizeCanvas repairs garbage from storage", () => {
    const cd = M.normalizeCanvas({ parts: [{ id: "x1", kind: "FF", type: "ZZ" }, { id: "p9", kind: "FF", type: "T", bit: 7, x: 10, y: 10 }, null], wires: { "p9.T": "nope", "p9.CK": "clk" } });
    assert.equal(M.getPart(cd, "clk").kind, "CLK");
    assert.deepEqual(M.ffParts(cd).map((f) => [f.id, f.bit]), [["p9", 0]]);
    assert.deepEqual(cd.wires, { "p9.CK": "clk" });
    assert.ok(cd.nextId >= 10);
  });

  test("resolveConnection accepts either direction and rejects bad wiring", () => {
    const { cd, ffs, gates } = board(2, "T", "falling", ["NOT", "NOT"]);
    assert.deepEqual(M.resolveConnection(cd, "clk", `${ffs[0].id}.CK`), { pin: `${ffs[0].id}.CK`, src: "clk" });
    assert.deepEqual(M.resolveConnection(cd, `${ffs[0].id}.CK`, "clk"), { pin: `${ffs[0].id}.CK`, src: "clk" });
    assert.match(M.resolveConnection(cd, `${ffs[0].id}.Q`, `${ffs[1].id}.Q`).error, /hai ngõ ra/);
    assert.match(M.resolveConnection(cd, `${ffs[0].id}.T`, `${ffs[1].id}.T`).error, /Hai chân ngõ vào/);
    assert.match(M.resolveConnection(cd, gates[0].id, `${gates[0].id}.0`).error, /chính ngõ vào/);
    wire(cd, `${gates[1].id}.0`, gates[0].id);
    assert.match(M.resolveConnection(cd, gates[1].id, `${gates[0].id}.0`).error, /vòng kín/);
  });

  test("toEngine: unwired PRE / CLR become 1, constants map to '1'/'0'", () => {
    const { cd, ffs, one } = board(2, "T", "falling");
    wire(cd, `${ffs[1].id}.T`, one.id);
    const e = M.toEngine(cd);
    assert.equal(e.d.wires["F0.PRE"], "1");
    assert.equal(e.d.wires["F1.CLR"], "1");
    assert.equal(e.d.wires["F1.T"], "1");
    assert.equal(e.srcToEngine(`${ffs[1].id}.QN`), "F1.QN");
  });

  test("every wire route starts at its source pin, ends at its input pin, and is orthogonal", () => {
    for (const make of Object.values(SOLUTIONS)) {
      const cd = make();
      const pins = M.allPins(cd);
      for (const net of M.wireGeometry(cd)) {
        const S = pins.get(net.src);
        for (const w of net.wires) {
          const T = pins.get(w.pin);
          assert.deepEqual(w.pts[0], [S.x, S.y]);
          assert.deepEqual(w.pts[w.pts.length - 1], [T.x, T.y]);
          for (let k = 1; k < w.pts.length; k++) {
            const [a, b] = [w.pts[k - 1], w.pts[k]];
            assert.ok(a[0] === b[0] || a[1] === b[1], "segment must be horizontal or vertical");
            assert.ok(a[0] !== b[0] || a[1] !== b[1], "no zero-length segment");
          }
        }
      }
    }
  });

  test("junction dots: a T-junction gets a dot, a corner does not", () => {
    assert.deepEqual(M.junctionDots([[0, 0, 10, 0], [10, 0, 10, 10]]), []);
    assert.deepEqual(M.junctionDots([[0, 0, 20, 0], [10, 0, 10, 10]]), [[10, 0]]);
  });

  test("example board (textbook topology) passes as a 4-bit up counter", () => {
    const r = check(M.exampleCanvas(), { kind: "up", N: 16 });
    assert.equal(r.status, "pass");
  });

  test("placeNear moves a part dropped onto CLK to a nearby free spot", () => {
    const cd = M.emptyCanvas(); // CLK at (30, 200)
    const pos = M.placeNear(cd, { kind: "FF", type: "T" }, 20, 160);
    const b = M.partBox({ id: "_", kind: "FF", type: "T", ...pos });
    const c = M.partBox(M.getPart(cd, "clk"));
    assert.ok(!(c.x1 < b.x2 && c.x2 > b.x1 && c.y1 < b.y2 && c.y2 > b.y1));
    assert.ok(Math.hypot(pos.x - 20, pos.y - 160) <= 260, "stays near the drop point");
    assert.deepEqual(M.placeNear(cd, { kind: "FF", type: "T" }, 400, 100), { x: 400, y: 100 }, "free spot is kept");
  });

  test("freeSpot does not overlap existing parts", () => {
    const cd = M.exampleCanvas();
    const spot = M.freeSpot(cd, { kind: "FF", type: "T" });
    const probe = { id: "_", kind: "FF", type: "T", x: spot.x, y: spot.y };
    const b = M.partBox(probe);
    for (const p of cd.parts) {
      const o = M.partBox(p);
      assert.ok(!(o.x1 < b.x2 && o.x2 > b.x1 && o.y1 < b.y2 && o.y2 > b.y1), `overlaps ${p.id}`);
    }
  });
});
