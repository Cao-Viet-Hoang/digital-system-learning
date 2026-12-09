// SVG circuit widgets for Chapter 5: half adder, full adder, full subtractor,
// generic block box and the ripple-carry adder / subtractor chain.
// Gates come from gates.js (two-input gates only); numeric subscripts use sub() from mux.js.
// Logic maths lives in arith.js.
import { COLORS } from "./colors.js";
import { el } from "./dom.js";
import { drawGate, drawWire, drawPort } from "./gates.js";
import { sub } from "./mux.js";
import { addBits, subBits } from "./arith.js";

const SVG_NS = "http://www.w3.org/2000/svg";

// ------------------------------------------------------------------ small SVG helpers

function makeSvg(w, h) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.style.width = w + "px";
  svg.style.maxWidth = "none";
  svg.style.display = "block";
  svg.style.margin = "0 auto";
  return svg;
}

// Horizontally scrollable host so wide circuits stay usable on a phone.
function scrollHost(svg) {
  return el("div", { style: { overflowX: "auto", paddingBottom: "4px" } }, [svg]);
}

// Text with optional subscript written as "C_I" (-> C with small I).
function txt(svg, x, y, str, o = {}) {
  const t = document.createElementNS(SVG_NS, "text");
  t.setAttribute("x", x);
  t.setAttribute("y", y);
  t.setAttribute("font-size", o.size || "12");
  t.setAttribute("font-family", o.mono ? "monospace" : "Inter");
  t.setAttribute("fill", o.fill || COLORS.text2);
  t.setAttribute("text-anchor", o.anchor || "middle");
  if (o.weight) t.setAttribute("font-weight", o.weight);
  t.style.pointerEvents = "none";
  const i = String(str).indexOf("_");
  if (i > 0) {
    t.appendChild(document.createTextNode(str.slice(0, i)));
    const s = document.createElementNS(SVG_NS, "tspan");
    s.setAttribute("font-size", String((parseFloat(o.size || "12") * 0.75).toFixed(1)));
    s.setAttribute("dy", "3");
    s.textContent = str.slice(i + 1);
    t.appendChild(s);
  } else {
    t.textContent = str;
  }
  svg.appendChild(t);
  return t;
}

function junction(svg, x, y, value) {
  const c = document.createElementNS(SVG_NS, "circle");
  c.setAttribute("cx", x);
  c.setAttribute("cy", y);
  c.setAttribute("r", "3.5");
  c.setAttribute("fill", value === 1 ? COLORS.peachDeep : value === 0 ? COLORS.skyDeep : COLORS.text3);
  svg.appendChild(c);
}

function groupBox(svg, x, y, w, h, label) {
  const r = document.createElementNS(SVG_NS, "rect");
  r.setAttribute("x", x); r.setAttribute("y", y); r.setAttribute("width", w); r.setAttribute("height", h);
  r.setAttribute("rx", "10"); r.setAttribute("fill", "none");
  r.setAttribute("stroke", COLORS.borderStrong); r.setAttribute("stroke-width", "1.5"); r.setAttribute("stroke-dasharray", "5 4");
  svg.appendChild(r);
  if (label) txt(svg, x + 8, y + 13, label, { size: "10", fill: COLORS.text3, anchor: "start" });
}

// Clickable input port with a label above it.
function inPort(svg, x, y, label, value, onClick) {
  const p = drawPort(svg, x, y, null, value);
  txt(svg, x, y - 15, label, { size: "12", weight: "600" });
  p.style.cursor = "pointer";
  p.addEventListener("click", onClick);
  return p;
}

// Read-only output port; value null draws a grey "?" (signal not settled yet).
function outPort(svg, x, y, label, value, labelBelow = false) {
  if (value === null) {
    const c = document.createElementNS(SVG_NS, "circle");
    c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", "9");
    c.setAttribute("fill", COLORS.surface3); c.setAttribute("stroke", COLORS.text3); c.setAttribute("stroke-width", "1.5");
    svg.appendChild(c);
    txt(svg, x, y + 4, "?", { size: "11", weight: "700", fill: COLORS.text3 });
  } else {
    drawPort(svg, x, y, null, value);
  }
  txt(svg, x, labelBelow ? y + 26 : y - 15, label, { size: "12", weight: "600" });
}

const w = (svg, pts, v, width = 2.5) => drawWire(svg, pts, v, { width });

function note(html) {
  return el("div", { class: "small", style: { textAlign: "center", marginTop: "8px", lineHeight: "1.7" }, html });
}
function hint(html) {
  return el("div", { class: "small text-2", style: { textAlign: "center", marginBottom: "8px" }, html });
}

// ============================================================================
// Half adder:  S = X ⊕ Y,  C = X · Y   (click X or Y to toggle)
// ============================================================================
export function halfAdderWidget() {
  const card = el("div", { class: "card" });
  card.appendChild(hint("Bấm X hoặc Y để đổi 0 ↔ 1, xem dây đổi màu."));
  const svg = makeSvg(400, 200);
  const info = note("");
  card.append(scrollHost(svg), info);
  const st = { x: 0, y: 0 };

  function render() {
    svg.replaceChildren();
    const { x, y } = st;
    const s = x ^ y, c = x & y;
    const xor = drawGate(svg, "XOR", 170, 30);
    const and = drawGate(svg, "AND", 170, 110);
    txt(svg, 200, 84, "XOR", { size: "10", fill: COLORS.text3 });
    txt(svg, 200, 164, "AND", { size: "10", fill: COLORS.text3 });

    w(svg, [{ x: 44, y: 38 }, xor.inA], x);
    w(svg, [{ x: 110, y: 38 }, { x: 110, y: and.inA.y }, and.inA], x);
    w(svg, [{ x: 44, y: 90 }, { x: 130, y: 90 }, { x: 130, y: xor.inB.y }, xor.inB], y);
    w(svg, [{ x: 130, y: 90 }, { x: 130, y: and.inB.y }, and.inB], y);
    junction(svg, 110, 38, x);
    junction(svg, 130, 90, y);
    w(svg, [xor.out, { x: 330, y: xor.out.y }], s);
    w(svg, [and.out, { x: 330, y: and.out.y }], c);

    inPort(svg, 44, 38, "X", x, () => { st.x ^= 1; render(); });
    inPort(svg, 44, 90, "Y", y, () => { st.y ^= 1; render(); });
    outPort(svg, 330, xor.out.y, "S", s);
    outPort(svg, 330, and.out.y, "C", c);

    info.innerHTML = `S = X ⊕ Y = ${x} ⊕ ${y} = <b>${s}</b> &nbsp;|&nbsp; C = X · Y = ${x} · ${y} = <b>${c}</b>` +
      `<br>X + Y = ${x} + ${y} = ${x + y} = <b>${c}${s}</b><sub>2</sub> (C là chữ số trái, S là chữ số phải)`;
  }
  render();
  return card;
}

// ============================================================================
// Full adder built from two half adders and an OR gate.
//   P = X ⊕ Y, S = P ⊕ C_I, C_O = X·Y + P·C_I     (click X, Y or C_I)
// ============================================================================
export function fullAdderWidget() {
  const card = el("div", { class: "card" });
  card.appendChild(hint("Bấm X, Y hoặc C<sub>I</sub> để đổi 0 ↔ 1. Mạch gồm hai mạch cộng bán phần và một cổng OR."));
  const svg = makeSvg(560, 262);
  const info = note("");
  card.append(scrollHost(svg), info);
  const st = { x: 0, y: 0, ci: 0 };

  function render() {
    svg.replaceChildren();
    const { x, y, ci } = st;
    const p = x ^ y, g1 = x & y, s = p ^ ci, g2 = p & ci, co = g1 | g2;

    groupBox(svg, 100, 14, 106, 160, "Bán phần 1");
    groupBox(svg, 272, 28, 96, 176, "Bán phần 2");

    const xor1 = drawGate(svg, "XOR", 130, 30);
    const and1 = drawGate(svg, "AND", 130, 120);
    const xor2 = drawGate(svg, "XOR", 290, 42);
    const and2 = drawGate(svg, "AND", 290, 150);
    const or = drawGate(svg, "OR", 430, 120);

    w(svg, [{ x: 40, y: 38 }, xor1.inA], x);
    w(svg, [{ x: 90, y: 38 }, { x: 90, y: and1.inA.y }, and1.inA], x);
    w(svg, [{ x: 40, y: 94 }, { x: 106, y: 94 }, { x: 106, y: xor1.inB.y }, xor1.inB], y);
    w(svg, [{ x: 106, y: 94 }, { x: 106, y: and1.inB.y }, and1.inB], y);
    w(svg, [{ x: 40, y: 232 }, { x: 262, y: 232 }, { x: 262, y: xor2.inB.y }, xor2.inB], ci);
    w(svg, [{ x: 262, y: and2.inB.y }, and2.inB], ci);
    w(svg, [xor1.out, xor2.inA], p);
    w(svg, [{ x: 250, y: xor1.out.y }, { x: 250, y: and2.inA.y }, and2.inA], p);
    w(svg, [and1.out, { x: 400, y: and1.out.y }, { x: 400, y: or.inA.y }, or.inA], g1);
    w(svg, [and2.out, { x: 400, y: and2.out.y }, { x: 400, y: or.inB.y }, or.inB], g2);
    w(svg, [xor2.out, { x: 520, y: xor2.out.y }], s);
    w(svg, [or.out, { x: 520, y: or.out.y }], co);
    junction(svg, 90, 38, x);
    junction(svg, 106, 94, y);
    junction(svg, 250, xor1.out.y, p);
    junction(svg, 262, and2.inB.y, ci);
    txt(svg, 220, xor1.out.y - 6, "P", { size: "11", fill: COLORS.text3 });

    inPort(svg, 40, 38, "X", x, () => { st.x ^= 1; render(); });
    inPort(svg, 40, 94, "Y", y, () => { st.y ^= 1; render(); });
    inPort(svg, 40, 232, "C_I", ci, () => { st.ci ^= 1; render(); });
    outPort(svg, 520, xor2.out.y, "S", s);
    outPort(svg, 520, or.out.y, "C_O", co);

    info.innerHTML = `P = X ⊕ Y = ${p} &nbsp;|&nbsp; S = P ⊕ C<sub>I</sub> = <b>${s}</b> &nbsp;|&nbsp; ` +
      `C<sub>O</sub> = X·Y + P·C<sub>I</sub> = ${g1} + ${g2} = <b>${co}</b>` +
      `<br>X + Y + C<sub>I</sub> = ${x} + ${y} + ${ci} = ${x + y + ci} = <b>${co}${s}</b><sub>2</sub>`;
  }
  render();
  return card;
}

// ============================================================================
// Full subtractor built from two half subtractors and an OR gate.
//   D1 = X ⊕ Y, B1 = X̄·Y, D = D1 ⊕ B_I, B2 = D̄1·B_I, B_O = B1 + B2   (click X, Y or B_I)
// The textbook calls the difference bit S; here it is D (difference).
// ============================================================================
export function fullSubtractorWidget() {
  const card = el("div", { class: "card" });
  card.appendChild(hint("Bấm X, Y hoặc B<sub>I</sub> để đổi 0 ↔ 1. Tính X − Y − B<sub>I</sub>. Cổng NOT đảo ngõ vào trước khi qua AND."));
  const svg = makeSvg(660, 290);
  const info = note("");
  card.append(scrollHost(svg), info);
  const st = { x: 0, y: 0, bi: 0 };

  function render() {
    svg.replaceChildren();
    const { x, y, bi } = st;
    const d1 = x ^ y, nx = x ^ 1, b1 = nx & y, d = d1 ^ bi, nd1 = d1 ^ 1, b2 = nd1 & bi, bo = b1 | b2;

    groupBox(svg, 94, 14, 172, 170, "Trừ bán phần 1");
    groupBox(svg, 294, 28, 166, 204, "Trừ bán phần 2");

    const xor1 = drawGate(svg, "XOR", 110, 30);
    const not1 = drawGate(svg, "NOT", 110, 120);
    const and1 = drawGate(svg, "AND", 200, 132);
    const xor2 = drawGate(svg, "XOR", 330, 42);
    const not2 = drawGate(svg, "NOT", 300, 170);
    const and2 = drawGate(svg, "AND", 390, 182);
    const or = drawGate(svg, "OR", 520, 130);

    w(svg, [{ x: 36, y: 38 }, xor1.inA], x);
    w(svg, [{ x: 70, y: 38 }, { x: 70, y: not1.inA.y }, not1.inA], x);
    w(svg, [{ x: 36, y: 100 }, { x: 84, y: 100 }, { x: 84, y: xor1.inB.y }, xor1.inB], y);
    w(svg, [{ x: 84, y: 100 }, { x: 84, y: and1.inB.y }, and1.inB], y);
    w(svg, [not1.out, and1.inA], nx);
    w(svg, [xor1.out, xor2.inA], d1);
    w(svg, [{ x: 290, y: xor1.out.y }, { x: 290, y: not2.inA.y }, not2.inA], d1);
    w(svg, [not2.out, and2.inA], nd1);
    w(svg, [{ x: 36, y: 262 }, { x: 270, y: 262 }, { x: 270, y: xor2.inB.y }, xor2.inB], bi);
    w(svg, [{ x: 270, y: 262 }, { x: 380, y: 262 }, { x: 380, y: and2.inB.y }, and2.inB], bi);
    w(svg, [and1.out, { x: 490, y: and1.out.y }, { x: 490, y: or.inA.y }, or.inA], b1);
    w(svg, [and2.out, { x: 490, y: and2.out.y }, { x: 490, y: or.inB.y }, or.inB], b2);
    w(svg, [xor2.out, { x: 620, y: xor2.out.y }], d);
    w(svg, [or.out, { x: 620, y: or.out.y }], bo);
    junction(svg, 70, 38, x);
    junction(svg, 84, 100, y);
    junction(svg, 290, xor1.out.y, d1);
    junction(svg, 270, 262, bi);
    txt(svg, 230, xor1.out.y - 6, "D_1", { size: "11", fill: COLORS.text3 });

    inPort(svg, 36, 38, "X", x, () => { st.x ^= 1; render(); });
    inPort(svg, 36, 100, "Y", y, () => { st.y ^= 1; render(); });
    inPort(svg, 36, 262, "B_I", bi, () => { st.bi ^= 1; render(); });
    outPort(svg, 620, xor2.out.y, "D", d);
    outPort(svg, 620, or.out.y, "B_O", bo);

    info.innerHTML = `D<sub>1</sub> = X ⊕ Y = ${d1} &nbsp;|&nbsp; D = D<sub>1</sub> ⊕ B<sub>I</sub> = <b>${d}</b> &nbsp;|&nbsp; ` +
      `B<sub>O</sub> = <span style="text-decoration:overline">X</span>·Y + <span style="text-decoration:overline">D<sub>1</sub></span>·B<sub>I</sub> = ${b1} + ${b2} = <b>${bo}</b>` +
      `<br>X − Y − B<sub>I</sub> = ${x} − ${y} − ${bi} = ${x - y - bi}` +
      (bo ? ` → phải mượn: ${x} + 2 − ${y} − ${bi} = <b>${d}</b>` : ` → <b>${d}</b>, không mượn`);
  }
  render();
  return card;
}

// ============================================================================
// adderBlock — labelled box with pins, drawn into an existing svg.
//   title    text in the middle ("FA", "Cộng 4 bit", ...)
//   inputs   pins, default side "top"; outputs default side "bottom".
//            A pin is a string label or { label, side: "top"|"bottom"|"left"|"right", value: 0|1|null }.
//            Labels may use "C_I" for a subscript.
//   opts     { w = 96, h = 64, fill }
// Pins on one side are spread evenly; each has a 16 px stub. If pins on a top/bottom side are
// closer than 30 px, their labels sit to the left of the stub instead of centred.
// Returns { x, y, w, h, pins: { [label]: { x, y, side } } } where (x, y) of a pin is the outer tip
// of its stub — connect wires there.
// ============================================================================
export function adderBlock(svg, x, y, { title, inputs = [], outputs = [], w: bw = 96, h: bh = 64, fill } = {}) {
  const STUB = 16;
  const rect = document.createElementNS(SVG_NS, "rect");
  rect.setAttribute("x", x); rect.setAttribute("y", y); rect.setAttribute("width", bw); rect.setAttribute("height", bh);
  rect.setAttribute("rx", "8");
  rect.setAttribute("fill", fill || COLORS.lavender);
  rect.setAttribute("stroke", COLORS.text);
  rect.setAttribute("stroke-width", "2");
  svg.appendChild(rect);
  if (title) txt(svg, x + bw / 2, y + bh / 2 + 4, title, { size: "13", weight: "700", fill: COLORS.text });

  const norm = (list, side) => list.map((p) => (typeof p === "string" ? { label: p, side } : { side, ...p }));
  const all = [...norm(inputs, "top"), ...norm(outputs, "bottom")];
  const bySide = { top: [], bottom: [], left: [], right: [] };
  for (const p of all) bySide[p.side].push(p);

  const pins = {};
  for (const [side, list] of Object.entries(bySide)) {
    list.forEach((p, i) => {
      const f = (i + 1) / (list.length + 1);
      let edge, tip, anchor = "middle", lx, ly;
      const horizontalSide = side === "top" || side === "bottom";
      const span = horizontalSide ? bw : bh;
      const tight = (span / (list.length + 1)) < 30 && horizontalSide;
      if (side === "top") {
        edge = { x: x + bw * f, y }; tip = { x: edge.x, y: y - STUB };
        lx = edge.x; ly = y + 14;
      } else if (side === "bottom") {
        edge = { x: x + bw * f, y: y + bh }; tip = { x: edge.x, y: y + bh + STUB };
        lx = edge.x; ly = y + bh - 6;
      } else if (side === "left") {
        edge = { x, y: y + bh * f }; tip = { x: x - STUB, y: edge.y };
        lx = x + 6; ly = edge.y + 4; anchor = "start";
      } else {
        edge = { x: x + bw, y: y + bh * f }; tip = { x: x + bw + STUB, y: edge.y };
        lx = x + bw - 6; ly = edge.y + 4; anchor = "end";
      }
      drawWire(svg, [tip, edge], p.value === undefined ? null : p.value, { width: 2.5, colorIdle: COLORS.text3 });
      if (tight) { anchor = "end"; lx -= 4; }
      txt(svg, lx, ly, p.label, { size: tight ? "10" : "11", anchor, fill: COLORS.text });
      pins[p.label] = { x: tip.x, y: tip.y, side };
    });
  }
  return { x, y, w: bw, h: bh, pins };
}

// ============================================================================
// rippleAdderWidget — chain of n one-bit blocks, rightmost = bit 0.
//   mode      "add": blocks FA computing X + Y + C_I      (ports X_i, Y_i, C_I)
//             "sub": blocks FS computing X − Y − B_I      (ports X_i, Y_i, B_I; labels D, B)
//   xorRow    true: adder/subtractor A ± B with a row of XOR gates on B and a switch M
//             (M = 0 add, M = 1 subtract: B ⊕ M and C_I = M). Ignores mode.
//   delayDemo true: a "Chạy mô phỏng" button reveals the carry ripple stage by stage
//             (each block adds a 10 ns delay — an assumed value for illustration).
// Click X_i / Y_i (or A_i / B_i), C_I / B_I, M to toggle. The svg scrolls horizontally on small screens.
// ============================================================================
export function rippleAdderWidget(n = 4, { mode = "add", xorRow = false, delayDemo = false } = {}) {
  const isSub = mode === "sub" && !xorRow;
  const DELAY = 10;
  const BW = 96, BH = 64, PITCH = 140, LEFT = 74, RIGHT = 96;
  const topY = 28;
  const BY = xorRow ? 150 : 100;
  const W = LEFT + (n - 1) * PITCH + BW + RIGHT;
  const H = BY + BH + 16 + 30 + 50 + (delayDemo ? 18 : 0);

  const card = el("div", { class: "card" });
  card.appendChild(hint(xorRow
    ? "Bấm A, B để đổi bit, bấm M để chọn cộng (0) hoặc trừ (1)."
    : "Bấm các ngõ vào để đổi 0 ↔ 1. Số nhớ (mượn) chạy từ phải sang trái qua từng khối."));
  const svg = makeSvg(W, H);
  const info = note("");
  card.appendChild(scrollHost(svg));

  const st = { a: 0, b: 0, cin: 0, stage: n };
  let timer = null;

  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  function run() {
    stop();
    st.stage = 0;
    render();
    timer = setInterval(() => {
      if (!card.isConnected) { stop(); return; }
      st.stage += 1;
      if (st.stage >= n) stop();
      render();
    }, 700);
  }
  function changed() {
    if (delayDemo) run(); else render();
  }

  const bit = (v, i) => Math.floor(v / 2 ** i) % 2;
  const setBit = (key, i) => { st[key] += bit(st[key], i) ? -(2 ** i) : 2 ** i; changed(); };

  function compute() {
    if (xorRow) {
      const mask = 2 ** n - 1;
      const bEff = st.cin ? (mask - st.b) : st.b;
      const r = addBits(st.a, bEff, n, st.cin);
      return { r, bEff, carries: r.carries, outBits: r.bits, cI: r.carryIn };
    }
    if (isSub) {
      const r = subBits(st.a, st.b, n, st.cin);
      return { r, bEff: st.b, carries: r.borrows, outBits: r.bits, cI: r.borrowIn };
    }
    const r = addBits(st.a, st.b, n, st.cin);
    return { r, bEff: st.b, carries: r.carries, outBits: r.bits, cI: r.carryIn };
  }

  function render() {
    svg.replaceChildren();
    const { r, bEff, carries, outBits, cI } = compute();
    const settled = (i) => !delayDemo || i < st.stage;
    const sName = isSub ? "D" : "S";
    const bx = (i) => LEFT + (n - 1 - i) * PITCH;
    const pinY = BY + BH / 2;

    // bus for M (xorRow): horizontal line above the XOR gates
    const busY = 52;
    const tipRight0 = bx(0) + BW + 16;
    const mPortX = tipRight0 + 40;

    for (let i = 0; i < n; i++) {
      const X = bit(st.a, i), Y = bit(st.b, i), Ye = bit(bEff, i);
      const ok = settled(i);
      const sVal = ok ? Number(outBits[n - 1 - i]) : null;
      const coVal = ok ? carries[i] : null;
      const ciVal = i === 0 ? cI[0] : (settled(i - 1) ? cI[i] : null);

      const blk = adderBlock(svg, bx(i), BY, {
        title: isSub ? "FS" : "FA",
        inputs: [
          { label: "X", side: "top", value: X },
          { label: "Y", side: "top", value: Ye },
          { label: isSub ? "B_I" : "C_I", side: "right", value: ciVal },
        ],
        outputs: [
          { label: sName, side: "bottom", value: sVal },
          { label: isSub ? "B_O" : "C_O", side: "left", value: coVal },
        ],
        w: BW, h: BH,
      });
      const pX = blk.pins.X, pY = blk.pins.Y;

      // X input
      w(svg, [{ x: pX.x, y: topY }, pX], X);
      inPort(svg, pX.x, topY, (xorRow ? "A" : "X") + sub(i), X, () => setBit("a", i));

      if (xorRow) {
        // vertical XOR gate: drawn rotated 90 degrees so that its inputs are on top.
        const cx = pY.x + 20, cy = 70;
        const gWrap = document.createElementNS(SVG_NS, "g");
        gWrap.setAttribute("transform", `translate(${cx},${cy}) rotate(90)`);
        svg.appendChild(gWrap);
        drawGate(gWrap, "XOR", 0, 0);
        // inputs (global): B_i at (cx-8, cy-8), M at (cx-32, cy-8); output at (cx-20, cy+60)
        const bIn = { x: cx - 8, y: cy - 8 }, mIn = { x: cx - 32, y: cy - 8 }, gOut = { x: cx - 20, y: cy + 60 };
        w(svg, [{ x: bIn.x, y: topY }, bIn], Y);
        w(svg, [{ x: mIn.x, y: busY }, mIn], st.cin);
        junction(svg, mIn.x, busY, st.cin);
        w(svg, [gOut, { x: pY.x, y: gOut.y }, pY], Ye);
        inPort(svg, bIn.x, topY, "B" + sub(i), Y, () => setBit("b", i));
      } else {
        w(svg, [{ x: pY.x, y: topY }, pY], Y);
        inPort(svg, pY.x, topY, "Y" + sub(i), Y, () => setBit("b", i));
      }

      // carry / borrow between blocks and at the ends
      const cL = blk.pins[isSub ? "B_O" : "C_O"];
      if (i < n - 1) {
        const next = bx(i + 1) + BW + 16;
        w(svg, [cL, { x: next, y: cL.y }], coVal);
      } else {
        w(svg, [cL, { x: cL.x - 30, y: cL.y }], coVal);
        outPort(svg, cL.x - 30, cL.y, isSub ? "B_O" : "C_O", coVal);
      }
      // result bit
      const sp = blk.pins[sName];
      w(svg, [sp, { x: sp.x, y: sp.y + 30 }], sVal);
      outPort(svg, sp.x, sp.y + 30, sName + sub(i), sVal, true);
      if (delayDemo) {
        txt(svg, bx(i) + BW / 2, BY + BH + 16 + 30 + 46, `${(i + 1) * DELAY} ns`, {
          size: "11", mono: true, fill: ok ? COLORS.text : COLORS.text3, weight: ok ? "700" : "400",
        });
      }
    }

    // right end: C_I / B_I (or M)
    const pinRight = { x: tipRight0, y: pinY };
    if (xorRow) {
      w(svg, [{ x: mPortX, y: busY }, { x: mPortX, y: pinY }, pinRight], st.cin);
      // leftmost XOR M-input sits at x = bx + (2/3)BW + 20 - 32
      w(svg, [{ x: mPortX, y: busY }, { x: bx(n - 1) + Math.round(BW * 2 / 3) - 12, y: busY }], st.cin);
      inPort(svg, mPortX, busY, "M", st.cin, () => { st.cin ^= 1; changed(); });
      txt(svg, mPortX, busY + 26, st.cin ? "trừ" : "cộng", { size: "11", fill: COLORS.text3 });
    } else {
      w(svg, [{ x: mPortX, y: pinY }, pinRight], st.cin);
      inPort(svg, mPortX, pinY, isSub ? "B_I" : "C_I", st.cin, () => { st.cin ^= 1; changed(); });
    }

    // textual summary
    const bitsStr = (v) => v.toString(2).padStart(n, "0");
    const aS = bitsStr(st.a), bS = bitsStr(st.b);
    let html;
    if (xorRow) {
      const sg = (v) => (v >= 2 ** (n - 1) ? v - 2 ** n : v);
      html = `A = <b>${aS}</b> (${sg(st.a)}), B = <b>${bS}</b> (${sg(st.b)}), M = ${st.cin}` +
        `<br>B ⊕ M = <b>${bitsStr(bEff)}</b>, C<sub>I</sub> = M = ${st.cin} ⇒ ${st.cin ? "A + (bù 2 của B) = A − B" : "A + B"}` +
        `<br>Kết quả = <b>${r.bits}</b> (${r.signed}) &nbsp; C = ${r.cout} &nbsp; V = <b>${r.overflow}</b>` +
        (r.overflow ? ` <span style="color:${COLORS.roseDeep}">(tràn số có dấu)</span>` : "");
    } else if (isSub) {
      html = `X = <b>${aS}</b> (${st.a}), Y = <b>${bS}</b> (${st.b}), B<sub>I</sub> = ${st.cin}` +
        `<br>Hiệu = <b>${r.bits}</b> (${r.diff}) &nbsp; B<sub>O</sub> = <b>${r.bout}</b>` +
        (r.bout ? ` <span style="color:${COLORS.roseDeep}">(X < Y + B<sub>I</sub>: kết quả âm)</span>` : "");
    } else {
      html = `X = <b>${aS}</b> (${st.a}), Y = <b>${bS}</b> (${st.b}), C<sub>I</sub> = ${st.cin}` +
        `<br>Tổng = <b>${r.bits}</b> (${r.sum}) &nbsp; C<sub>${n - 1}</sub> = <b>${r.cout}</b>` +
        (r.cout ? ` <span style="color:${COLORS.roseDeep}">(tràn: cần ${n + 1} bit, tổng đúng = ${r.total})</span>` : "");
    }
    if (delayDemo) {
      const t = Math.min(st.stage, n) * DELAY;
      html += `<br>Thời gian: <b>t = ${t} ns</b> ${st.stage >= n ? "(ổn định)" : "(số nhớ đang lan truyền…)"}`;
    }
    info.innerHTML = html;
  }

  if (delayDemo) {
    const bar = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center", marginTop: "8px" } }, [
      el("button", { type: "button", class: "btn btn-primary btn-sm", text: "Chạy mô phỏng (+10 ns mỗi khối)", onclick: () => run() }),
      el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Hiện ngay", onclick: () => { stop(); st.stage = n; render(); } }),
    ]);
    card.append(bar);
  }
  card.appendChild(info);
  render();
  return card;
}
