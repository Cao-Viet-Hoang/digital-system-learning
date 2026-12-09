// Seven-segment LED helper (seven-seg.js). Copied from js/lessons/24-seven-segment-decoder.js
// (lesson 24 is unchanged). Shared by chapter 7 (C7-L8) and later chapters (C12).
//
// Exports
//   DIGIT_SEGMENTS                    { 0..9: { a..g: 0|1 } }  standard segment patterns
//   digitSegments(d) -> { a..g }      lit segments for digit 0-9 (all off for anything else, or null/blank)
//   sevenSegSVG(segments = {}, { showLabels = false, size = 1 } = {}) -> <svg>
//     segments: { a..g: 0|1|boolean }; size scales the drawing (80 x 130 px at size 1).
import { COLORS } from "./colors.js";

export const DIGIT_SEGMENTS = {
  0: { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1, g: 0 },
  1: { a: 0, b: 1, c: 1, d: 0, e: 0, f: 0, g: 0 },
  2: { a: 1, b: 1, c: 0, d: 1, e: 1, f: 0, g: 1 },
  3: { a: 1, b: 1, c: 1, d: 1, e: 0, f: 0, g: 1 },
  4: { a: 0, b: 1, c: 1, d: 0, e: 0, f: 1, g: 1 },
  5: { a: 1, b: 0, c: 1, d: 1, e: 0, f: 1, g: 1 },
  6: { a: 1, b: 0, c: 1, d: 1, e: 1, f: 1, g: 1 },
  7: { a: 1, b: 1, c: 1, d: 0, e: 0, f: 0, g: 0 },
  8: { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1, g: 1 },
  9: { a: 1, b: 1, c: 1, d: 1, e: 0, f: 1, g: 1 },
};


// Lit segments of a decimal digit; a copy, so callers may modify it.
export function digitSegments(d) {
  const s = DIGIT_SEGMENTS[d];
  return s ? { ...s } : { a: 0, b: 0, c: 0, d: 0, e: 0, f: 0, g: 0 };
}

export function sevenSegSVG(segments = {}, { showLabels = false, size = 1 } = {}) {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const W = 80 * size, H = 130 * size;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("style", `width:${W}px;height:${H}px;display:block;`);

  const onColor = COLORS.logic1;
  const offColor = COLORS.surface3;
  const stroke = COLORS.text;
  const t = 12 * size;       // segment thickness
  const m = 6 * size;        // margin between segments
  const segLen = (W - 2 * m - 2 * 4 * size);

  // Segment polygons as flat hex shapes
  function segPoly(points, fillOn, label, lx, ly) {
    const poly = document.createElementNS(SVG_NS, "polygon");
    poly.setAttribute("points", points);
    poly.setAttribute("fill", fillOn ? onColor : offColor);
    poly.setAttribute("stroke", stroke);
    poly.setAttribute("stroke-width", "1");
    poly.setAttribute("stroke-linejoin", "round");
    svg.appendChild(poly);
    if (showLabels && label) {
      const txt = document.createElementNS(SVG_NS, "text");
      txt.setAttribute("x", lx);
      txt.setAttribute("y", ly);
      txt.setAttribute("font-family", "monospace");
      txt.setAttribute("font-size", String(11 * size));
      txt.setAttribute("fill", COLORS.text2);
      txt.setAttribute("text-anchor", "middle");
      txt.textContent = label;
      svg.appendChild(txt);
    }
  }

  // Compute coords for a 7-seg display
  // Top-left corner of top segment is around (cx, top)
  const x0 = 14 * size;
  const x1 = W - x0;
  const yTop = 10 * size;
  const yMid = H / 2;
  const yBot = H - yTop;

  // a — top horizontal: parallelogram
  segPoly(
    `${x0 + t/2},${yTop}  ${x1 - t/2},${yTop}  ${x1 - t},${yTop + t/2}  ${x0 + t},${yTop + t/2}`,
    segments.a, "a", W / 2, yTop - 2 * size,
  );
  // d — bottom horizontal
  segPoly(
    `${x0 + t},${yBot - t/2}  ${x1 - t},${yBot - t/2}  ${x1 - t/2},${yBot}  ${x0 + t/2},${yBot}`,
    segments.d, "d", W / 2, yBot + 10 * size,
  );
  // g — middle horizontal
  segPoly(
    `${x0 + t/2},${yMid}  ${x0 + t},${yMid - t/2}  ${x1 - t},${yMid - t/2}  ${x1 - t/2},${yMid}  ${x1 - t},${yMid + t/2}  ${x0 + t},${yMid + t/2}`,
    segments.g, "g", W / 2 + 30 * size, yMid + 3 * size,
  );
  // f — top-left vertical
  segPoly(
    `${x0},${yTop + t/2}  ${x0 + t/2},${yTop + t}  ${x0 + t/2},${yMid - t/2}  ${x0},${yMid - t/4}`,
    segments.f, "f", x0 - 8 * size, (yTop + yMid) / 2 + 4 * size,
  );
  // b — top-right vertical
  segPoly(
    `${x1},${yTop + t/2}  ${x1 - t/2},${yTop + t}  ${x1 - t/2},${yMid - t/2}  ${x1},${yMid - t/4}`,
    segments.b, "b", x1 + 8 * size, (yTop + yMid) / 2 + 4 * size,
  );
  // e — bottom-left vertical
  segPoly(
    `${x0},${yMid + t/4}  ${x0 + t/2},${yMid + t/2}  ${x0 + t/2},${yBot - t}  ${x0},${yBot - t/2}`,
    segments.e, "e", x0 - 8 * size, (yMid + yBot) / 2 + 4 * size,
  );
  // c — bottom-right vertical
  segPoly(
    `${x1},${yMid + t/4}  ${x1 - t/2},${yMid + t/2}  ${x1 - t/2},${yBot - t}  ${x1},${yBot - t/2}`,
    segments.c, "c", x1 + 8 * size, (yMid + yBot) / 2 + 4 * size,
  );

  return svg;
}
