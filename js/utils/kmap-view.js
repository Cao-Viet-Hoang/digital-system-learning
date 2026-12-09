// Static Karnaugh-map view (kmap-view.js) for chapter 8 (and any lesson that needs a small K-map).
// Spec: docs/outlines/C7-C8.md, "PHẦN CHUNG CHO NHÓM", item 4.
//
// The whole map is ONE <svg> with fixed geometry (no DOM measuring): cells, Gray-code headers, and
// group outlines are drawn at exact coordinates, so it is safe inside any container.
// It is a re-implementation of the same look as kmapWithGroups/groupSegments in
// js/lessons/20-karnaugh-sop.js (that file is not touched).
//
// Exports
//   kmapView({ vars, cells, groups, ... }) -> <div> (scrollable) containing the SVG + legend
//     vars     2..4 variable names, MSB first, e.g. ["Q3","Q2","Q1","Q0"]; cell index bit (n-1-k)
//              is the value of vars[k]. Rows = the high variables (1 var for n = 2, 3; 2 vars for
//              n = 4), columns = the low variables. Both axes use Gray order (00, 01, 11, 10).
//     cells    array of length 2^n with 0 | 1 | "X" (or "x" / null for blank); or a function idx => value
//     groups   [{ cells: [idx...], color: 0..4, label: "HTML" }]  rectangles (they may wrap around)
//     highlight  [idx...] cells with a thick dark border (e.g. the cell being discussed)
//     title    optional caption above the map
//     cellSize 52 (px)    showIndex true (small decimal index in each cell corner)
//     legend   true       list group labels under the map
//     onCellClick(idx, value)   makes cells clickable (cursor pointer)
//   solveGroups(cells, vars, { cover = 0 }) -> { groups, terms, expression, constant, coverCount }
//     Runs solveKMap(cells, n, "SOP") and turns the chosen cover into groups + HTML (with overlines).
//     `expression` is "constant" 0/1 when no group is needed (key `constant` is then "0" or "1").
//   termHTML(implicant, vars) -> HTML product term using the given variable names.
//   grayOrder(bits) -> ["00","01","11","10"] (or ["0","1"])
import { COLORS } from "./colors.js";
import { el } from "./dom.js";
import { solveKMap, piCells } from "./quine-mccluskey.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const sv = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
};
const ov = (t) => `<span style="text-decoration:overline">${t}</span>`;

export const GROUP_COLORS = [
  { fill: "rgba(240, 162, 116, 0.35)", stroke: COLORS.peachDeep },
  { fill: "rgba(107, 168, 224, 0.35)", stroke: COLORS.skyDeep },
  { fill: "rgba(126, 200, 166, 0.35)", stroke: COLORS.mintDeep },
  { fill: "rgba(155, 140, 217, 0.35)", stroke: COLORS.lavenderDeep },
  { fill: "rgba(230, 201, 90, 0.40)", stroke: COLORS.butterDeep },
];

export function grayOrder(bits) {
  return bits === 1 ? ["0", "1"] : ["00", "01", "11", "10"];
}

// Split a sorted list of indices into maximal runs of consecutive numbers.
function runs(sortedIdx) {
  const out = [];
  let start = sortedIdx[0];
  let prev = start;
  for (let i = 1; i < sortedIdx.length; i++) {
    if (sortedIdx[i] === prev + 1) prev = sortedIdx[i];
    else {
      out.push([start, prev]);
      start = prev = sortedIdx[i];
    }
  }
  out.push([start, prev]);
  return out;
}

// Geometry of an n-variable map.
function layout(n) {
  const rowBits = n === 4 ? 2 : 1;
  const colBits = n - rowBits;
  return { rowBits, colBits, rows: 1 << rowBits, cols: 1 << colBits };
}

// (row, col) of a cell index on the displayed grid, using Gray order on both axes.
function cellPos(idx, n) {
  const { rowBits, colBits } = layout(n);
  const hi = idx >> colBits;
  const lo = idx & ((1 << colBits) - 1);
  const rg = grayOrder(rowBits).map((s) => parseInt(s, 2));
  const cg = grayOrder(colBits).map((s) => parseInt(s, 2));
  return { row: rg.indexOf(hi), col: cg.indexOf(lo) };
}

// A group of cells is a rectangle on the torus: its rows and columns are each a (cyclic) run.
// Returns the plain rectangles to draw (a wrapping group yields 2 or 4 rectangles).
export function groupRects(cellsOfGroup, n) {
  const rs = [...new Set(cellsOfGroup.map((i) => cellPos(i, n).row))].sort((a, b) => a - b);
  const cs = [...new Set(cellsOfGroup.map((i) => cellPos(i, n).col))].sort((a, b) => a - b);
  const out = [];
  for (const [r0, r1] of runs(rs)) for (const [c0, c1] of runs(cs)) out.push({ r0, r1, c0, c1 });
  return out;
}

export function kmapView({ vars, cells, groups = [], highlight = [], title, cellSize = 52, showIndex = true, legend = true, onCellClick } = {}) {
  const n = vars.length;
  if (n < 2 || n > 4) throw new Error("kmapView: 2 to 4 variables only");
  const { rowBits, colBits, rows, cols } = layout(n);
  const valueOf = (i) => {
    const v = typeof cells === "function" ? cells(i) : cells ? cells[i] : null;
    if (v === "x" || v === "X") return "X";
    return v === 0 || v === 1 ? v : null;
  };
  const CS = cellSize;
  const HW = 28 + 18 * Math.max(rowBits, colBits) + 8 * rowBits; // header width
  const HH = 42;
  const W = HW + cols * CS + 6;
  const H = HH + rows * CS + 6;
  const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Bìa Karnaugh ${n} biến` });
  svg.style.display = "block";
  svg.style.width = `${W}px`;
  svg.style.maxWidth = "100%";
  svg.style.margin = "0 auto";

  const mono = "JetBrains Mono, ui-monospace, monospace";
  const text = (x, y, t, o = {}) => {
    const e = sv("text", { x, y, "text-anchor": o.anchor || "middle", "font-family": mono, "font-size": o.size || 13, "font-weight": o.weight || "600", fill: o.fill || COLORS.text2 }, svg);
    e.textContent = t;
    e.style.pointerEvents = "none";
    return e;
  };

  // Corner cell with a diagonal: row variables bottom-left, column variables top-right.
  sv("rect", { x: 1, y: 1, width: HW, height: HH, fill: COLORS.surface2, stroke: COLORS.borderStrong, "stroke-width": 1.5 }, svg);
  sv("line", { x1: 1, y1: 1, x2: 1 + HW, y2: 1 + HH, stroke: COLORS.borderStrong, "stroke-width": 1.2 }, svg);
  text(HW - 3, 15, vars.slice(n - colBits).join(""), { anchor: "end", size: 12, weight: "700", fill: COLORS.skyDeep });
  text(5, HH - 4, vars.slice(0, rowBits).join(""), { anchor: "start", size: 12, weight: "700", fill: COLORS.peachDeep });

  const colLabels = grayOrder(colBits);
  const rowLabels = grayOrder(rowBits);
  colLabels.forEach((l, c) => {
    sv("rect", { x: 1 + HW + c * CS, y: 1, width: CS, height: HH, fill: COLORS.surface2, stroke: COLORS.borderStrong, "stroke-width": 1.5 }, svg);
    text(1 + HW + c * CS + CS / 2, 1 + HH / 2 + 5, l);
  });
  rowLabels.forEach((l, r) => {
    sv("rect", { x: 1, y: 1 + HH + r * CS, width: HW, height: CS, fill: COLORS.surface2, stroke: COLORS.borderStrong, "stroke-width": 1.5 }, svg);
    text(1 + HW / 2, 1 + HH + r * CS + CS / 2 + 5, l);
  });

  // Cells.
  const hl = new Set(highlight);
  for (let i = 0; i < 1 << n; i++) {
    const { row, col } = cellPos(i, n);
    const x = 1 + HW + col * CS;
    const y = 1 + HH + row * CS;
    const v = valueOf(i);
    const fill = v === "X" ? COLORS.logicXBg : v === 1 ? COLORS.logic1Bg : v === 0 ? COLORS.logic0Bg : COLORS.surface;
    const r = sv("rect", { x, y, width: CS, height: CS, fill, stroke: hl.has(i) ? COLORS.text : COLORS.borderStrong, "stroke-width": hl.has(i) ? 3 : 1.5 }, svg);
    if (typeof onCellClick === "function") {
      r.style.cursor = "pointer";
      r.addEventListener("click", () => onCellClick(i, v));
    }
    if (v !== null) text(x + CS / 2, y + CS / 2 + 7, v === "X" ? "X" : String(v), { size: 20, weight: "700", fill: COLORS.text });
    if (showIndex) text(x + 4, y + 12, String(i), { anchor: "start", size: 10, weight: "400", fill: COLORS.text3 });
  }

  // Group outlines (drawn on top; pointer-events off so cells stay clickable).
  groups.forEach((g) => {
    const col = GROUP_COLORS[(g.color || 0) % GROUP_COLORS.length];
    for (const { r0, r1, c0, c1 } of groupRects(g.cells, n)) {
      const rect = sv("rect", {
        x: 1 + HW + c0 * CS + 3, y: 1 + HH + r0 * CS + 3,
        width: (c1 - c0 + 1) * CS - 6, height: (r1 - r0 + 1) * CS - 6,
        rx: 10, fill: col.fill, stroke: col.stroke, "stroke-width": 2.5,
      }, svg);
      rect.style.pointerEvents = "none";
    }
  });

  const kids = [];
  if (title) kids.push(el("div", { class: "small", style: { textAlign: "center", fontWeight: "700", marginBottom: "6px" }, html: title }));
  kids.push(svg);
  if (legend && groups.length) {
    kids.push(el("div", { style: { display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center", marginTop: "8px" } },
      groups.map((g) => {
        const col = GROUP_COLORS[(g.color || 0) % GROUP_COLORS.length];
        return el("div", { style: { display: "flex", alignItems: "center", gap: "6px" } }, [
          el("span", { style: { display: "inline-block", width: "14px", height: "14px", borderRadius: "4px", background: col.fill, border: `2px solid ${col.stroke}` } }),
          el("span", { class: "mono small", html: g.label || "" }),
        ]);
      })));
  }
  return el("div", { class: "kmap-view", style: { overflowX: "auto", maxWidth: "100%" } }, kids);
}

// ---- solving ------------------------------------------------------------------------------

// HTML product term of an implicant ({ mask, value } from quine-mccluskey.js) with custom names.
export function termHTML(pi, vars) {
  const n = vars.length;
  const parts = [];
  for (let k = 0; k < n; k++) {
    const bit = 1 << (n - 1 - k);
    if (pi.mask & bit) parts.push(pi.value & bit ? vars[k] : ov(vars[k]));
  }
  return parts.length ? parts.join("") : "1";
}

// cells: 0 | 1 | "X" | "x" (length 2^n). Returns the groups of one minimal SOP cover and its HTML.
export function solveGroups(cells, vars, { cover = 0 } = {}) {
  const n = vars.length;
  const norm = Array.from({ length: 1 << n }, (_, i) => {
    const v = typeof cells === "function" ? cells(i) : cells[i];
    return v === "x" || v === "X" || v === null || v === undefined ? "X" : v;
  });
  const res = solveKMap(norm, n, "SOP");
  if (res.constant !== undefined) {
    return { groups: [], terms: [res.constant], expression: res.constant, constant: res.constant, coverCount: 1 };
  }
  const chosen = res.covers[Math.min(cover, res.covers.length - 1)];
  const idxs = chosen.piIndices || chosen;
  const terms = idxs.map((k) => termHTML(res.primes[k], vars));
  const groups = idxs.map((k, j) => ({ cells: piCells(res.primes[k], n), color: j, label: terms[j] }));
  return { groups, terms, expression: terms.join(" + "), constant: undefined, coverCount: res.covers.length };
}
