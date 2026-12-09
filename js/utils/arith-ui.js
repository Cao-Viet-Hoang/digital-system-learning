// Display widgets for Chapter 5 arithmetic lessons: bit switches, textbook-style
// column tables (step by step) and the "number wheel" for two's complement.
// Calculations live in arith.js; this file only draws.
import { COLORS } from "./colors.js";
import { el } from "./dom.js";
import { sub } from "./mux.js";
import { interpretBits } from "./arith.js";

const SVG_NS = "http://www.w3.org/2000/svg";

// ============================================================================
// bitRow — a row of 0/1 switches (MSB on the left).
//   n        number of bits
//   value    initial integer value (default 0)
//   onChange called with the new integer value after every click
//   labels   string prefix ("X" -> X₃ X₂ X₁ X₀, default "X"), or an array MSB first,
//            or null/"" for no labels
// Returned element has .getValue() and .setValue(v) (setValue does not call onChange).
// ============================================================================
export function bitRow({ n = 4, value = 0, onChange, labels = "X" } = {}) {
  let val = value;
  const wrap = el("div", {
    style: { display: "flex", gap: "6px", alignItems: "flex-end", overflowX: "auto", padding: "2px" },
  });
  const buttons = [];
  const bitOf = (i) => Math.floor(val / 2 ** i) % 2;

  for (let i = n - 1; i >= 0; i--) {
    let label = "";
    if (Array.isArray(labels)) label = labels[n - 1 - i] || "";
    else if (labels) label = labels + sub(i);
    const btn = el("button", {
      type: "button",
      class: "btn btn-sm",
      "aria-label": label ? `${label}, bấm để đổi 0 và 1` : "bit",
      style: {
        width: "40px", height: "40px", padding: "0", fontFamily: "monospace", fontSize: "18px",
        fontWeight: "700", color: COLORS.text, border: `2px solid ${COLORS.text}`, flex: "0 0 auto",
      },
    });
    btn.addEventListener("click", () => {
      val += bitOf(i) ? -(2 ** i) : 2 ** i;
      paint();
      if (onChange) onChange(val);
    });
    buttons[i] = btn;
    wrap.appendChild(
      el("div", { style: { display: "flex", flexDirection: "column", alignItems: "center", gap: "3px", flex: "0 0 auto" } }, [
        el("div", { class: "small", style: { color: COLORS.text3, minHeight: "16px" }, text: label }),
        btn,
      ]),
    );
  }

  function paint() {
    for (let i = 0; i < n; i++) {
      const b = bitOf(i);
      buttons[i].textContent = String(b);
      buttons[i].style.background = b ? COLORS.logic1Bg : COLORS.logic0Bg;
      buttons[i].style.borderColor = b ? COLORS.logic1 : COLORS.logic0;
    }
  }
  paint();

  wrap.getValue = () => val;
  wrap.setValue = (v) => { val = v; paint(); };
  return wrap;
}

// ============================================================================
// columnOpTable — textbook-style column calculation with Next / Show all / Reset.
//
//   base          2 | 10 | 16 (used for the decimal note column and the extra carry digit)
//   op            "+" | "-"
//   operands      array of digit strings, MSB first (cells may hold several chars, e.g. "0101" for BCD groups)
//   steps         array LSB first, one per column:
//                   { digit: "0", carry: 1, note: "1 + 1 = 10 → ghi 0, nhớ 1" (HTML, optional) }
//                 carry = carry/borrow OUT of that column (shown above the next column to the left).
//   carryLabel    "Số nhớ" | "Số mượn"
//   headers       optional array MSB first of column captions (e.g. ["Trăm","Chục","Đơn vị"])
//   operandLabels optional labels for operand rows (default none)
//   decimalNote   show a decimal value column (default: base !== 10)
//   resultDecimal optional string for the decimal note of the result row
//   finalNote     optional HTML shown under the table after the last step
//   onStep        called with the number of columns revealed
//
// For op "+", if the last carry is 1 an extra leftmost result column is added automatically.
// For op "-", a last borrow of 1 is announced under the table ("Mượn cuối = 1").
// Returned element has .api = { next, all, reset, shown() }.
// ============================================================================
export function columnOpTable({
  base = 2, op = "+", operands, steps, carryLabel, headers, operandLabels,
  decimalNote, resultDecimal, finalNote, onStep,
} = {}) {
  const isAdd = op === "+";
  carryLabel = carryLabel || (isAdd ? "Số nhớ" : "Số mượn");
  const showDec = decimalNote === undefined ? base !== 10 : decimalNote;
  const cellsOf = (s) => (s.includes(" ") ? s.split(" ") : s.split(""));
  const opLen = Math.max(...operands.map((s) => cellsOf(s).length), 0);
  const lastCarry = steps.length ? steps[steps.length - 1].carry : 0;
  const extra = isAdd && lastCarry > 0 && steps.length === opLen ? 1 : 0;
  const ncols = Math.max(opLen, steps.length) + extra;
  const total = steps.length;
  const cellLen = Math.max(1, ...operands.map((s) => cellsOf(s).reduce((m, p) => Math.max(m, p.length), 0)),
    ...steps.map((s) => String(s.digit).length));
  const cellW = Math.max(34, cellLen * 12 + 14);
  let shown = 0;

  const root = el("div", { class: "card", style: { padding: "12px" } });
  const scroll = el("div", { style: { overflowX: "auto", paddingBottom: "4px" } });
  const note = el("div", {
    class: "small",
    style: { marginTop: "10px", minHeight: "40px", padding: "8px 10px", background: COLORS.surface2, borderRadius: "8px" },
  });
  const flag = el("div", { class: "small", style: { marginTop: "8px", fontWeight: "600" } });

  const bar = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "10px" } });
  const bNext = el("button", { type: "button", class: "btn btn-primary btn-sm", text: "Bước tiếp" });
  const bAll = el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Hiện tất cả" });
  const bReset = el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Làm lại" });
  bar.append(bNext, bAll, bReset);
  root.append(scroll, note, flag, bar);

  const cellStyle = (extraStyle = {}) => ({
    minWidth: cellW + "px", textAlign: "center", fontFamily: "monospace", fontSize: "17px",
    padding: "6px 4px", ...extraStyle,
  });

  // position p = 0 is the rightmost column.
  const posOfIndex = (idx) => ncols - 1 - idx; // idx = visual index from the left

  function render() {
    const cur = shown - 1; // column just computed
    const table = el("table", { style: { borderCollapse: "collapse", margin: "0 auto" } });

    if (headers) {
      const tr = el("tr");
      tr.appendChild(el("td", {}));
      for (let idx = 0; idx < ncols; idx++) {
        const h = headers[idx - (ncols - headers.length)];
        tr.appendChild(el("td", { class: "small", style: cellStyle({ color: COLORS.text3, fontFamily: "inherit", fontSize: "12px" }), text: h || "" }));
      }
      table.appendChild(tr);
    }

    // carry row: the carry INTO position p is steps[p-1].carry (revealed when column p-1 is done)
    const carryRow = el("tr");
    carryRow.appendChild(el("td", { class: "small", style: { color: COLORS.text2, paddingRight: "10px", textAlign: "right", whiteSpace: "nowrap" }, text: carryLabel }));
    for (let idx = 0; idx < ncols; idx++) {
      const p = posOfIndex(idx);
      const visible = p >= 1 && p - 1 < shown && p - 1 < total;
      const c = visible ? steps[p - 1].carry : null;
      carryRow.appendChild(el("td", {
        style: cellStyle({
          color: c ? COLORS.logic1 : COLORS.text3, fontWeight: "700", fontSize: "15px",
          background: visible && p - 1 === cur ? COLORS.peach : "transparent", borderRadius: "6px",
        }),
        text: visible ? String(c) : "",
      }));
    }
    table.appendChild(carryRow);

    operands.forEach((s, r) => {
      const tr = el("tr");
      const isLast = r === operands.length - 1;
      const lab = (operandLabels && operandLabels[r]) || "";
      tr.appendChild(el("td", {
        style: { color: COLORS.text2, paddingRight: "10px", textAlign: "right", whiteSpace: "nowrap", fontFamily: "monospace", fontSize: "17px" },
        text: (isLast && operands.length > 1 ? (isAdd ? "+" : "−") + " " : "") + lab,
      }));
      const chars = cellsOf(s);
      for (let idx = 0; idx < ncols; idx++) {
        const k = idx - (ncols - chars.length);
        const p = posOfIndex(idx);
        tr.appendChild(el("td", {
          style: cellStyle({
            fontWeight: "600", borderBottom: isLast ? `2px solid ${COLORS.text}` : "none",
            background: p === cur ? COLORS.butter : "transparent",
          }),
          text: k >= 0 ? chars[k] : "",
        }));
      }
      if (showDec) {
        tr.appendChild(el("td", {
          class: "small",
          style: { color: COLORS.text3, paddingLeft: "12px", whiteSpace: "nowrap", textAlign: "left" },
          text: `= ${parseInt(s.split(" ").join(""), base)}`,
        }));
      }
      table.appendChild(tr);
    });

    // result row
    const resRow = el("tr");
    resRow.appendChild(el("td", { class: "small", style: { color: COLORS.text2, paddingRight: "10px", textAlign: "right", whiteSpace: "nowrap" }, text: "Kết quả" }));
    let resultStr = "";
    for (let idx = 0; idx < ncols; idx++) {
      const p = posOfIndex(idx);
      let t = "";
      if (p < total && p < shown) t = String(steps[p].digit);
      else if (extra && p === ncols - 1 && shown >= total) t = Number(lastCarry).toString(base).toUpperCase();
      resultStr += t;
      resRow.appendChild(el("td", {
        style: cellStyle({
          fontWeight: "700", background: p === cur ? COLORS.butter : "transparent",
          color: COLORS.text, borderRadius: "6px",
        }),
        text: t,
      }));
    }
    if (showDec) {
      const done = shown >= total;
      resRow.appendChild(el("td", {
        class: "small",
        style: { color: COLORS.text3, paddingLeft: "12px", whiteSpace: "nowrap", textAlign: "left" },
        text: done ? (resultDecimal || `= ${parseInt(resultStr.replace(/ /g, "") || "0", base)}`) : "",
      }));
    }
    table.appendChild(resRow);

    scroll.replaceChildren(table);

    // explanation + flags
    if (shown === 0) note.innerHTML = "Bấm <b>Bước tiếp</b> để tính từng cột, từ phải sang trái.";
    else if (shown >= total && finalNote) note.innerHTML = finalNote;
    else note.innerHTML = steps[cur].note || "";
    if (shown >= total && total > 0) {
      flag.textContent = !isAdd && lastCarry ? "Mượn cuối = 1: số bị trừ nhỏ hơn số trừ." : "";
      flag.style.color = COLORS.roseDeep;
    } else flag.textContent = "";

    bNext.disabled = shown >= total;
    bAll.disabled = shown >= total;
    bReset.disabled = shown === 0;
    if (onStep) onStep(shown);
  }

  const next = () => { if (shown < total) { shown += 1; render(); } };
  const all = () => { shown = total; render(); };
  const reset = () => { shown = 0; render(); };
  bNext.addEventListener("click", next);
  bAll.addEventListener("click", all);
  bReset.addEventListener("click", reset);
  render();

  root.api = { next, all, reset, shown: () => shown };
  return root;
}

// ============================================================================
// numberWheel — circle with 2^n positions: bit code outside, two's complement
// value inside. Buttons move the marker by +k / −k and an arc shows the move.
//   n      number of bits (default 4; n <= 5 reads well)
//   opts   { onChange(code), start (initial code, default 0) }
// Returned element has .wheel = { getCode(), setCode(c) }.
// ============================================================================
export function numberWheel(n = 4, opts = {}) {
  const N = 2 ** n;
  const half = N / 2;
  let code = opts.start || 0;
  let k = 1;
  let arc = null; // { from, to, dir }
  let message = "";

  const root = el("div", { class: "card", style: { padding: "12px" } });
  const W = 320, C = 160, R = 100;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${W}`);
  svg.style.width = "100%";
  svg.style.maxWidth = "340px";
  svg.style.display = "block";
  svg.style.margin = "0 auto";
  const msg = el("div", { class: "small", style: { marginTop: "8px", minHeight: "44px", textAlign: "center" } });

  const ang = (c) => (-90 + (c * 360) / N) * (Math.PI / 180);
  const pt = (c, r) => ({ x: C + r * Math.cos(ang(c)), y: C + r * Math.sin(ang(c)) });
  const bin = (c) => c.toString(2).padStart(n, "0");
  const sgn = (c) => (c >= half ? c - N : c);
  const wrapN = (c) => ((c % N) + N) % N;

  function text(x, y, s, o = {}) {
    const t = document.createElementNS(SVG_NS, "text");
    t.setAttribute("x", x);
    t.setAttribute("y", y);
    t.setAttribute("text-anchor", "middle");
    t.setAttribute("font-size", o.size || "11");
    t.setAttribute("font-family", o.mono === false ? "Inter" : "monospace");
    t.setAttribute("fill", o.fill || COLORS.text2);
    if (o.weight) t.setAttribute("font-weight", o.weight);
    t.style.pointerEvents = "none";
    t.textContent = s;
    svg.appendChild(t);
  }

  function draw() {
    svg.replaceChildren();
    const ring = document.createElementNS(SVG_NS, "circle");
    ring.setAttribute("cx", C); ring.setAttribute("cy", C); ring.setAttribute("r", R);
    ring.setAttribute("fill", COLORS.surface2); ring.setAttribute("stroke", COLORS.borderStrong); ring.setAttribute("stroke-width", "2");
    svg.appendChild(ring);

    // borders: carry border (2^n - 1 -> 0) and signed border (2^(n-1) - 1 -> 2^(n-1))
    for (const [a, b, col] of [[N - 1, N, COLORS.logic1], [half - 1, half, COLORS.roseDeep]]) {
      const mid = (a + b) / 2;
      const p1 = { x: C + (R - 34) * Math.cos(ang(mid)), y: C + (R - 34) * Math.sin(ang(mid)) };
      const p2 = { x: C + (R + 8) * Math.cos(ang(mid)), y: C + (R + 8) * Math.sin(ang(mid)) };
      const l = document.createElementNS(SVG_NS, "line");
      l.setAttribute("x1", p1.x); l.setAttribute("y1", p1.y); l.setAttribute("x2", p2.x); l.setAttribute("y2", p2.y);
      l.setAttribute("stroke", col); l.setAttribute("stroke-width", "3"); l.setAttribute("stroke-dasharray", "4 3");
      svg.appendChild(l);
    }

    // move arc
    if (arc) {
      const a = pt(arc.from, R - 52), b = pt(arc.to, R - 52);
      const steps = arc.dir > 0 ? wrapN(arc.to - arc.from) : wrapN(arc.from - arc.to);
      const large = (steps * 360) / N > 180 ? 1 : 0;
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", `M${a.x} ${a.y} A${R - 52} ${R - 52} 0 ${large} ${arc.dir > 0 ? 1 : 0} ${b.x} ${b.y}`);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", COLORS.peachDeep);
      path.setAttribute("stroke-width", "4");
      path.setAttribute("stroke-linecap", "round");
      svg.appendChild(path);
      const head = document.createElementNS(SVG_NS, "circle");
      head.setAttribute("cx", b.x); head.setAttribute("cy", b.y); head.setAttribute("r", "5");
      head.setAttribute("fill", COLORS.peachDeep);
      svg.appendChild(head);
    }

    for (let c = 0; c < N; c++) {
      const p = pt(c, R);
      const here = c === code;
      const dot = document.createElementNS(SVG_NS, "circle");
      dot.setAttribute("cx", p.x); dot.setAttribute("cy", p.y); dot.setAttribute("r", here ? 9 : 5);
      dot.setAttribute("fill", c >= half ? COLORS.rose : COLORS.mint);
      dot.setAttribute("stroke", here ? COLORS.text : COLORS.text3);
      dot.setAttribute("stroke-width", here ? 2.5 : 1);
      dot.style.cursor = "pointer";
      dot.addEventListener("click", () => { arc = null; message = ""; setCode(c); });
      svg.appendChild(dot);
      const o = pt(c, R + (n >= 5 ? 24 : 26));
      text(o.x, o.y + 4, bin(c), { size: n >= 5 ? "9" : "11", weight: here ? "700" : "400", fill: here ? COLORS.text : COLORS.text2 });
      const inner = pt(c, R - 20);
      text(inner.x, inner.y + 4, String(sgn(c)), { size: n >= 5 ? "9" : "11", fill: c >= half ? COLORS.roseDeep : COLORS.mintDeep, weight: here ? "700" : "400" });
    }

    const info = interpretBits(bin(code));
    text(C, C - 8, bin(code), { size: "18", weight: "700", fill: COLORS.text });
    text(C, C + 10, `không dấu: ${info.unsigned}`, { size: "10", mono: false });
    text(C, C + 24, `bù 2: ${info.twos}`, { size: "10", mono: false });
  }

  function paint() {
    draw();
    msg.innerHTML = message || "Bấm một chấm trên vòng, hoặc dùng nút để cộng / trừ.";
  }

  function setCode(c) {
    code = wrapN(c);
    paint();
    if (opts.onChange) opts.onChange(code);
  }

  function move(dir) {
    const from = code;
    const to = wrapN(code + dir * k);
    const uTrue = from + dir * k;
    const sFrom = sgn(from);
    const sTrue = sFrom + dir * k;
    const uWrap = uTrue >= N || uTrue < 0;
    const sOver = sTrue > half - 1 || sTrue < -half;
    const parts = [
      `<b>${bin(from)}</b> ${dir > 0 ? "+" : "−"} ${k} = <b>${bin(to)}</b>`,
      `không dấu: ${from} → ${to}${uWrap ? ` (qua mốc 0 ↔ ${N - 1}: ${dir > 0 ? "có nhớ" : "có mượn"})` : ""}`,
      `có dấu: ${sFrom} → ${sgn(to)}${sOver ? ` <b style="color:${COLORS.roseDeep}">(tràn có dấu: đúng phải là ${sTrue})</b>` : ""}`,
    ];
    arc = { from, to, dir };
    message = parts.join("<br>");
    code = to;
    paint();
    if (opts.onChange) opts.onChange(code);
  }

  const bMinus = el("button", { type: "button", class: "btn btn-outline btn-sm" });
  const bPlus = el("button", { type: "button", class: "btn btn-primary btn-sm" });
  const sel = el("select", { "aria-label": "Số bước k", style: { padding: "6px 8px", borderRadius: "8px", border: `1px solid ${COLORS.borderStrong}` } });
  for (let i = 1; i < N; i++) sel.appendChild(el("option", { value: String(i), text: String(i) }));
  function labelButtons() {
    bMinus.textContent = `− ${k}`;
    bPlus.textContent = `+ ${k}`;
  }
  sel.addEventListener("change", () => { k = Number(sel.value); labelButtons(); });
  bMinus.addEventListener("click", () => move(-1));
  bPlus.addEventListener("click", () => move(1));
  labelButtons();

  const bar = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center", alignItems: "center", marginTop: "8px" } }, [
    el("span", { class: "small", text: "Bước k:" }), sel, bMinus, bPlus,
  ]);
  const legend = el("div", {
    class: "small",
    style: { color: COLORS.text3, textAlign: "center", marginTop: "6px" },
    html: `Chữ ngoài: mã bit. Chữ trong: giá trị bù 2. Nét cam đứt: mốc 0 ↔ ${N - 1} (không dấu). Nét hồng đứt: mốc ${half - 1} ↔ ${-half} (có dấu).`,
  });
  root.append(svg, msg, bar, legend);
  paint();

  root.wheel = { getCode: () => code, setCode: (c) => { arc = null; message = ""; setCode(c); } };
  return root;
}
