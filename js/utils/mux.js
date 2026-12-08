// Shared helpers for Multiplexer / Demultiplexer lessons (25–27).
// Provides interactive trapezoid-symbol widgets where students click the data
// inputs and the select lines and watch the active channel route to the output.
import { COLORS } from "./colors.js";
import { el } from "./dom.js";
import { drawWire, drawPort } from "./gates.js";

const SVG_NS = "http://www.w3.org/2000/svg";

const SUB = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉" };
export function sub(n) {
  return String(n).split("").map((c) => SUB[c] || c).join("");
}

function svgText(svg, x, y, str, opts = {}) {
  const t = document.createElementNS(SVG_NS, "text");
  t.setAttribute("x", x);
  t.setAttribute("y", y);
  t.setAttribute("font-size", opts.size || "12");
  t.setAttribute("font-family", opts.mono ? "monospace" : "Inter");
  t.setAttribute("fill", opts.fill || COLORS.text2);
  t.setAttribute("text-anchor", opts.anchor || "middle");
  if (opts.weight) t.setAttribute("font-weight", opts.weight);
  t.style.pointerEvents = "none";
  t.textContent = str;
  svg.appendChild(t);
  return t;
}

// Convert an array of bits [MSB..LSB] to an integer value.
function bitsToValue(bits) {
  return bits.reduce((acc, b) => acc * 2 + b, 0);
}

// ============================================================================
// Multiplexer widget — n data inputs (n = 2 or 4), one output, log2(n) selects.
// ============================================================================
export function muxWidget(n) {
  const selCount = Math.round(Math.log2(n));
  const card = el("div", { class: "card" });
  card.appendChild(
    el("div", {
      class: "small text-2",
      style: { textAlign: "center", marginBottom: "8px" },
      html: selCount === 1
        ? "Bấm D₀ / D₁ để đổi 0↔1, bấm S để chọn kênh"
        : "Bấm D₀…D₃ để đổi 0↔1, bấm S₁ / S₀ để chọn kênh",
    }),
  );

  const inGap = 46, inTop = 46;
  const leftX = 158, rightX = 258, inPortX = 54, outPortX = 350;
  const inset = 22;
  const inputYs = Array.from({ length: n }, (_, i) => inTop + i * inGap);
  const midY = (inputYs[0] + inputYs[n - 1]) / 2;
  const topY = inputYs[0] - 24;
  const botY = inputYs[n - 1] + 24;
  const selY = botY + 46;

  const W = 404, H = selY + 26;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.style.width = "100%";
  svg.style.maxHeight = (H + 30) + "px";

  // Select-port x positions; leftmost is the most-significant select bit.
  const selXs = Array.from({ length: selCount }, (_, i) =>
    selCount === 1
      ? (leftX + rightX) / 2
      : leftX + 30 + i * ((rightX - leftX - 60) / (selCount - 1)),
  );
  // y on the slanted bottom edge: (leftX, botY) → (rightX, botY - inset)
  const bottomEdgeY = (x) => botY - inset * ((x - leftX) / (rightX - leftX));

  const state = { d: Array(n).fill(0), s: Array(selCount).fill(0) };

  function rerender() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const sel = bitsToValue(state.s);
    const out = state.d[sel];

    // Trapezoid body (wide on the input side, narrow on the output side).
    const poly = document.createElementNS(SVG_NS, "polygon");
    poly.setAttribute("points", `${leftX},${topY} ${rightX},${topY + inset} ${rightX},${botY - inset} ${leftX},${botY}`);
    poly.setAttribute("fill", COLORS.surface2);
    poly.setAttribute("stroke", COLORS.text);
    poly.setAttribute("stroke-width", "2");
    poly.setAttribute("stroke-linejoin", "round");
    svg.appendChild(poly);
    svgText(svg, (leftX + rightX) / 2, topY - 8, `MUX ${n}→1`, { size: "12", fill: COLORS.text3, weight: "600" });

    // Internal routing: highlight the diagonal from the selected input to output.
    drawWire(svg, [{ x: leftX, y: inputYs[sel] }, { x: rightX, y: midY }], out, { width: 4 });

    // Data input stubs (selected = colored by its value, others idle/thin).
    inputYs.forEach((y, i) => {
      const isSel = i === sel;
      drawWire(svg, [{ x: inPortX, y }, { x: leftX, y }], isSel ? state.d[i] : null,
        { width: isSel ? 3 : 1.5, colorIdle: COLORS.border });
    });
    // Output wire.
    drawWire(svg, [{ x: rightX, y: midY }, { x: outPortX, y: midY }], out, { width: 3 });

    // Select wires up into the bottom edge.
    selXs.forEach((sx) => {
      drawWire(svg, [{ x: sx, y: selY }, { x: sx, y: bottomEdgeY(sx) }], null, { width: 1.5, colorIdle: COLORS.borderStrong });
    });

    // Data input ports (clickable). Ring on the selected one.
    inputYs.forEach((y, i) => {
      if (i === sel) ring(svg, inPortX, y);
      const port = drawPort(svg, inPortX, y, "D" + sub(i), state.d[i]);
      port.style.cursor = "pointer";
      port.addEventListener("click", () => { state.d[i] ^= 1; rerender(); });
    });

    // Select ports (clickable).
    selXs.forEach((sx, k) => {
      const label = selCount === 1 ? "S" : "S" + sub(selCount - 1 - k);
      const port = drawPort(svg, sx, selY, label, state.s[k]);
      port.style.cursor = "pointer";
      port.addEventListener("click", () => { state.s[k] ^= 1; rerender(); });
    });

    // Output port + summary.
    drawPort(svg, outPortX, midY, "Y", out);
    svgText(svg, outPortX, midY + 30, `Y = D${sub(sel)} = ${out}`, { size: "12", fill: COLORS.text2, weight: "600", mono: true });
  }

  card.appendChild(svg);
  rerender();
  return card;
}

// ============================================================================
// Demultiplexer widget — one input, n outputs (n = 2 or 4), log2(n) selects.
// ============================================================================
export function demuxWidget(n) {
  const selCount = Math.round(Math.log2(n));
  const card = el("div", { class: "card" });
  card.appendChild(
    el("div", {
      class: "small text-2",
      style: { textAlign: "center", marginBottom: "8px" },
      html: selCount === 1
        ? "Bấm D để đổi 0↔1, bấm S để chọn ngõ ra"
        : "Bấm D để đổi 0↔1, bấm S₁ / S₀ để chọn ngõ ra",
    }),
  );

  const outGap = 46, outTop = 46;
  const leftX = 150, rightX = 250, inPortX = 46, outPortX = 350;
  const inset = 22;
  const outputYs = Array.from({ length: n }, (_, i) => outTop + i * outGap);
  const midY = (outputYs[0] + outputYs[n - 1]) / 2;
  const rTopY = outputYs[0] - 24;
  const rBotY = outputYs[n - 1] + 24;
  const selY = rBotY + 46;

  const W = 404, H = selY + 26;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.style.width = "100%";
  svg.style.maxHeight = (H + 30) + "px";

  const selXs = Array.from({ length: selCount }, (_, i) =>
    selCount === 1
      ? (leftX + rightX) / 2
      : leftX + 30 + i * ((rightX - leftX - 60) / (selCount - 1)),
  );
  // Bottom edge: (leftX, rBotY - inset) → (rightX, rBotY)
  const bottomEdgeY = (x) => (rBotY - inset) + inset * ((x - leftX) / (rightX - leftX));

  const state = { d: 0, s: Array(selCount).fill(0) };

  function rerender() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const sel = bitsToValue(state.s);

    // Trapezoid (narrow on the input side, wide on the output side).
    const poly = document.createElementNS(SVG_NS, "polygon");
    poly.setAttribute("points", `${leftX},${rTopY + inset} ${rightX},${rTopY} ${rightX},${rBotY} ${leftX},${rBotY - inset}`);
    poly.setAttribute("fill", COLORS.surface2);
    poly.setAttribute("stroke", COLORS.text);
    poly.setAttribute("stroke-width", "2");
    poly.setAttribute("stroke-linejoin", "round");
    svg.appendChild(poly);
    svgText(svg, (leftX + rightX) / 2, rTopY - 8, `DEMUX 1→${n}`, { size: "12", fill: COLORS.text3, weight: "600" });

    // Input wire.
    drawWire(svg, [{ x: inPortX, y: midY }, { x: leftX, y: midY }], state.d, { width: 3 });
    // Internal routing to the selected output.
    drawWire(svg, [{ x: leftX, y: midY }, { x: rightX, y: outputYs[sel] }], state.d, { width: 4 });

    // Output stubs.
    outputYs.forEach((y, i) => {
      const val = i === sel ? state.d : 0;
      drawWire(svg, [{ x: rightX, y }, { x: outPortX, y }], i === sel ? val : 0,
        { width: i === sel ? 3 : 1.5, colorOff: COLORS.border });
    });

    // Select wires.
    selXs.forEach((sx) => {
      drawWire(svg, [{ x: sx, y: selY }, { x: sx, y: bottomEdgeY(sx) }], null, { width: 1.5, colorIdle: COLORS.borderStrong });
    });

    // Input port (clickable).
    const inPort = drawPort(svg, inPortX, midY, "D", state.d);
    inPort.style.cursor = "pointer";
    inPort.addEventListener("click", () => { state.d ^= 1; rerender(); });

    // Output ports.
    outputYs.forEach((y, i) => {
      if (i === sel) ring(svg, outPortX, y);
      const val = i === sel ? state.d : 0;
      drawPort(svg, outPortX, y, "Y" + sub(i), val);
    });

    // Select ports.
    selXs.forEach((sx, k) => {
      const label = selCount === 1 ? "S" : "S" + sub(selCount - 1 - k);
      const port = drawPort(svg, sx, selY, label, state.s[k]);
      port.style.cursor = "pointer";
      port.addEventListener("click", () => { state.s[k] ^= 1; rerender(); });
    });

    svgText(svg, (leftX + rightX) / 2, selY + 20, `Dữ liệu D ra ngõ Y${sub(sel)}; các ngõ khác = 0`, { size: "11", fill: COLORS.text3 });
  }

  card.appendChild(svg);
  rerender();
  return card;
}

// Faint highlight ring drawn behind a selected port.
function ring(svg, x, y) {
  const c = document.createElementNS(SVG_NS, "circle");
  c.setAttribute("cx", x);
  c.setAttribute("cy", y);
  c.setAttribute("r", 13);
  c.setAttribute("fill", "none");
  c.setAttribute("stroke", COLORS.mintDeep);
  c.setAttribute("stroke-width", "2.5");
  svg.appendChild(c);
}
