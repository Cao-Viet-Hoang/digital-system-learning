// Shared helpers and widgets for Chapter 12 (Memory) lessons.
//
// The file has two layers:
//   1. PURE LOGIC (no DOM): capacity maths, K/M/G formatting, chip-select
//      decoding, memory maps, expansion planning, SRAM control table, tri-state
//      resolution, tiny RAM model, ROM/fuse helpers. Lessons can import these to
//      self-check their numbers.
//   2. WIDGETS (DOM): capacityCalc, memoryRWWidget, triStateBufferWidget,
//      romGridWidget, bankExpansionWidget. Every widget returns an HTMLElement.
//
// Conventions: bit 1 = COLORS.logic1, bit 0 = COLORS.logic0, Z = COLORS.logicX
// with dashed strokes, conflict = COLORS.error. Active-low signals are written
// with ov() (overline), never with an apostrophe.
import { COLORS } from "./colors.js";
import { el } from "./dom.js";
import { ov } from "./lesson-ui.js";
import { randInt } from "./conversions.js";
import { drawPort } from "./gates.js";

// ============================================================================
// PART 1 - PURE LOGIC (no DOM)
// ============================================================================

const SUB_DIGITS = "₀₁₂₃₄₅₆₇₈₉";
// Subscript number: 12 -> "₁₂" (local copy so this file stays self-contained).
export function subNum(n) {
  return String(n).split("").map((c) => (c >= "0" && c <= "9" ? SUB_DIGITS[+c] : c)).join("");
}

export function isPowerOfTwo(n) {
  return Number.isInteger(n) && n >= 1 && Math.pow(2, Math.round(Math.log2(n))) === n;
}

// Number of address lines N for `words` locations (words = 2^N). Throws if not a power of 2.
export function addrLines(words) {
  if (!isPowerOfTwo(words)) {
    throw new Error(`Số ô nhớ phải là lũy thừa của 2 (nhận được ${words})`);
  }
  return Math.round(Math.log2(words));
}

// Parse "32K", "1M", "4G", "512", "2k" -> number (K = 1024). Returns NaN if invalid.
export function parseWords(text) {
  const m = /^\s*(\d+)\s*([KMGkmg]?)\s*$/.exec(String(text));
  if (!m) return NaN;
  const mult = { "": 1, K: 1024, M: 1024 ** 2, G: 1024 ** 3 }[m[2].toUpperCase()];
  return Number(m[1]) * mult;
}

// Number of words -> "512", "2K", "64K", "1M", "4G" (largest unit that divides exactly).
export function formatWords(n) {
  const units = [["G", 1024 ** 3], ["M", 1024 ** 2], ["K", 1024]];
  for (const [u, v] of units) if (n >= v && n % v === 0) return `${n / v}${u}`;
  return String(n);
}

// Bytes -> "1 KB", "64 KB", "16 byte" (exact units only, else plain byte count).
function formatBytes(bytes) {
  const units = [["GB", 1024 ** 3], ["MB", 1024 ** 2], ["KB", 1024]];
  for (const [u, v] of units) if (bytes >= v && bytes % v === 0) return `${bytes / v} ${u}`;
  return `${bytes} byte`;
}

// Total bits -> "8192 bit = 1 KB". Bits that are not a whole number of bytes: "4 bit".
export function formatBits(bits) {
  if (bits % 8 !== 0) return `${bits} bit`;
  return `${bits} bit = ${formatBytes(bits / 8)}`;
}

// Hex / binary of any non-negative integer (safe above 32 bits, unlike toBinary).
export function hex(n, digits = 0) {
  return n.toString(16).toUpperCase().padStart(digits, "0");
}
export function bin(n, width = 0) {
  return n.toString(2).padStart(width, "0");
}
// Number of hex digits needed for `bits` bits.
export function hexDigits(bits) {
  return Math.max(1, Math.ceil(bits / 4));
}

// Full capacity summary for a words x width memory.
export function capacityInfo(words, width) {
  const lines = addrLines(words);
  const bits = words * width;
  return {
    words,
    width,
    lines,
    wordsLabel: formatWords(words),
    bits,
    bytes: bits / 8,
    bitsLabel: formatBits(bits),
    maxAddress: words - 1,
    maxAddressHex: "0x" + hex(words - 1, hexDigits(lines)),
  };
}

// ---------- Decoders (chip-select decoding) ----------

// One-hot decoder, active-high outputs: decode(2, 3) -> [0,0,0,1].
// `enable` (default 1) = 0 forces all outputs to 0.
export function decodeHigh(nBits, value, enable = 1) {
  return Array.from({ length: 2 ** nBits }, (_, i) => (enable && i === value ? 1 : 0));
}
// Same decoder with active-low outputs (selected output = 0, others = 1).
export function decodeLow(nBits, value, enable = 1) {
  return decodeHigh(nBits, value, enable).map((b) => 1 - b);
}

// ---------- Expansion planning ----------

// Plan an expansion: build target (targetWords x targetWidth) from chips (chipWords x chipWidth).
// rows = banks (depth), cols = chips per bank (width). Throws if sizes do not divide.
export function expansionPlan(chipWords, chipWidth, targetWords, targetWidth) {
  addrLines(chipWords);
  addrLines(targetWords);
  if (targetWords % chipWords !== 0) throw new Error("Số ô đích phải chia hết cho số ô của chip");
  if (targetWidth % chipWidth !== 0) throw new Error("Độ rộng đích phải chia hết cho độ rộng của chip");
  const rows = targetWords / chipWords;
  const cols = targetWidth / chipWidth;
  return planFromGrid(chipWords, chipWidth, rows, cols);
}

// Same summary from a chip grid (rows x cols).
export function planFromGrid(chipWords, chipWidth, rows, cols) {
  const chipLines = addrLines(chipWords);
  const totalWords = chipWords * rows;
  const totalLines = addrLines(totalWords);
  return {
    chipWords,
    chipWidth,
    rows,
    cols,
    chips: rows * cols,
    chipLines,                       // address lines shared by all chips (low bits)
    totalLines,                      // address lines of the whole memory
    extraLines: totalLines - chipLines, // high bits that select the bank
    totalWords,
    totalWidth: chipWidth * cols,
    totalBits: totalWords * chipWidth * cols,
    selector: rows === 1 ? "none" : rows === 2 ? "not" : "decoder",
  };
}

// Number of chips needed = (targetWords / chipWords) x (targetWidth / chipWidth).
export function chipsNeeded(chipWords, chipWidth, targetWords, targetWidth) {
  return expansionPlan(chipWords, chipWidth, targetWords, targetWidth).chips;
}

// Memory map: one entry per bank (row of chips). chip = bank index.
// [{ chip, bank, from, to, fromHex, toHex }]
export function memoryMap(chipWords, rows) {
  const lines = addrLines(chipWords * rows);
  const d = hexDigits(lines);
  return Array.from({ length: rows }, (_, k) => {
    const from = k * chipWords;
    const to = from + chipWords - 1;
    return { chip: k, bank: k, from, to, fromHex: "0x" + hex(from, d), toHex: "0x" + hex(to, d) };
  });
}

// Which bank does an address fall in, and what is the offset inside the chip?
export function locateAddress(addr, chipWords, rows) {
  const total = chipWords * rows;
  if (!Number.isInteger(addr) || addr < 0 || addr >= total) throw new Error("Địa chỉ ngoài phạm vi");
  const lowBits = addrLines(chipWords);
  const highBits = addrLines(total) - lowBits;
  const bank = Math.floor(addr / chipWords);
  return { addr, bank, offset: addr % chipWords, lowBits, highBits, totalBits: lowBits + highBits };
}

// Active-low chip-select signals for every bank at `addr` (selected bank = 0).
// rows = 2 models "A direct, NOT A"; rows >= 4 models a decoder with active-low outputs.
export function chipSelects(addr, chipWords, rows) {
  const { bank } = locateAddress(addr, chipWords, rows);
  return Array.from({ length: rows }, (_, k) => (k === bank ? 0 : 1));
}

// Split a word into per-chip slices (index 0 = lowest bits D0..D(w-1)).
export function splitWord(value, totalWidth, chipWidth) {
  const cols = Math.ceil(totalWidth / chipWidth);
  const step = 2 ** chipWidth;
  const out = [];
  let rest = value;
  for (let c = 0; c < cols; c++) {
    out.push(rest % step);
    rest = Math.floor(rest / step);
  }
  return out;
}
// Join per-chip slices back to a word.
export function joinWord(slices, chipWidth) {
  return slices.reduce((acc, s, c) => acc + s * 2 ** (c * chipWidth), 0);
}

// ---------- SRAM control pins (asynchronous SRAM, L4) ----------

// Levels are the electrical levels on the pins: CSn, WEn, OEn in {0,1}.
// Mode table of the lesson:  CS=1 -> standby (Z); CS=0,WE=1,OE=1 -> disabled (Z);
// CS=0,WE=1,OE=0 -> read (I/O = output); CS=0,WE=0 -> write (I/O = input).
// (CS=0,WE=0,OE=0 is treated as write: many real chips ignore OE while writing.)
export function sramMode(CSn, WEn, OEn) {
  const enIn = !CSn && !WEn;
  const enOut = !CSn && !!WEn && !OEn;
  let mode, label, io;
  if (CSn) { mode = "standby"; label = "Không chọn chip (chờ)"; io = "Z"; }
  else if (!WEn) { mode = "write"; label = "Ghi"; io = "in"; }
  else if (!OEn) { mode = "read"; label = "Đọc"; io = "out"; }
  else { mode = "disabled"; label = "Chọn nhưng cấm xuất"; io = "Z"; }
  return { mode, label, io, enIn, enOut };
}

// ---------- Tri-state ----------

// Tri-state buffer output: enabled -> data (0/1), otherwise "Z".
export function triState(data, enable) {
  return enable ? data : "Z";
}
// Resolve several drivers on one wire. Values are 0, 1 or "Z".
// -> { value: 0|1|"Z"|"X", conflict: boolean, drivers: n }
export function resolveBus(values) {
  const active = values.filter((v) => v === 0 || v === 1);
  if (active.length === 0) return { value: "Z", conflict: false, drivers: 0 };
  const allSame = active.every((v) => v === active[0]);
  if (allSame) return { value: active[0], conflict: false, drivers: active.length };
  return { value: "X", conflict: true, drivers: active.length };
}

// ---------- Small RAM / ROM model ----------

// Parse initial content: numbers or binary strings ("1100 1010").
function parseCell(v, width) {
  if (v == null) return 0;
  if (typeof v === "number") return v;
  const s = String(v).replace(/[\s_]/g, "");
  return parseInt(s, 2) || 0;
}

// Simple memory model. cells[i] is an integer or null (= unknown "?" after power loss).
export function createMemory(words, width, initial = []) {
  addrLines(words);
  const initialCells = Array.from({ length: words }, (_, i) => parseCell(initial[i], width));
  const max = 2 ** width;
  return {
    words,
    width,
    cells: initialCells.slice(),
    initialCells,
    read(addr) { return this.cells[addr]; },
    write(addr, value) { this.cells[addr] = ((value % max) + max) % max; },
    powerOff(volatile) { if (volatile) this.cells = this.cells.map(() => null); },
    reset() { this.cells = this.initialCells.slice(); },
  };
}

// ---------- ROM / PROM helpers ----------

// Row value (int, binary string or bit array) -> array of `cols` bits, MSB first.
export function rowToBits(v, cols) {
  if (Array.isArray(v)) return Array.from({ length: cols }, (_, i) => (v[i] ? 1 : 0));
  const n = typeof v === "number" ? v : parseInt(String(v).replace(/[\s_]/g, ""), 2) || 0;
  return Array.from({ length: cols }, (_, i) => Math.floor(n / 2 ** (cols - 1 - i)) % 2);
}
export function bitsToInt(bits) {
  return bits.reduce((a, b) => a * 2 + b, 0);
}
// Build ROM content from a function: romFromFn(8, 6, x => x*x) -> array of bit arrays.
export function romFromFn(rows, cols, fn) {
  return Array.from({ length: rows }, (_, r) => rowToBits(fn(r), cols));
}
// PROM fuse number (1-based, left to right, row by row): row 0 col 0 -> 1.
export function fuseIndex(row, col, cols) {
  return row * cols + col + 1;
}
// List of fuse numbers that must be blown (cells equal to 0) to program `data`.
export function fusesToBlow(data, cols) {
  const list = [];
  data.forEach((v, r) => rowToBits(v, cols).forEach((b, c) => { if (!b) list.push(fuseIndex(r, c, cols)); }));
  return list;
}
// ROM size: n inputs, m outputs -> { rows: 2^n, cols: m, bits }.
export function romSize(nInputs, mOutputs) {
  return { rows: 2 ** nInputs, cols: mOutputs, bits: 2 ** nInputs * mOutputs };
}

// ---------- Signal-name HTML ----------
// sig("CS", true) -> overlined "CS"; sig("A", false, 3) -> "A₃".
export function sig(name, activeLow = false, index = null) {
  const base = activeLow ? ov(name) : name;
  if (index == null) return base;
  // Letter indices (e.g. "k", "j") have no subscript glyph: use <sub>.
  return /^\d+$/.test(String(index)) ? base + subNum(index) : base + "<sub>" + index + "</sub>";
}

// Thousands separator by space (project uses decimal comma): 8192 -> "8 192".
export function groupDigits(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

// ============================================================================
// PART 2 - SHARED DRAWING PRIMITIVES (DOM)
// ============================================================================

// Colors for a logic value shown in a cell: 1, 0, "Z" (high impedance), "X" (conflict), "?" (unknown).
function valueStyle(v) {
  if (v === 1) return { background: COLORS.logic1Bg, border: `1.5px solid ${COLORS.logic1}`, color: COLORS.text };
  if (v === 0) return { background: COLORS.logic0Bg, border: `1.5px solid ${COLORS.logic0}`, color: COLORS.text };
  if (v === "Z") return { background: COLORS.logicXBg, border: `1.5px dashed ${COLORS.logicX}`, color: COLORS.text2 };
  if (v === "X") return { background: COLORS.errorBg, border: `1.5px solid ${COLORS.error}`, color: COLORS.text };
  return { background: COLORS.surface3, border: `1.5px solid ${COLORS.border}`, color: COLORS.text3 };
}

const CELL_BASE = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  boxSizing: "border-box",
  minWidth: "26px",
  height: "28px",
  borderRadius: "6px",
  fontFamily: "monospace",
  fontWeight: "700",
  fontSize: "14px",
  margin: "1px",
  padding: "0",
};

// Read-only bit cell.
function bitCell(v, extra = {}) {
  return el("span", { text: String(v), style: { ...CELL_BASE, ...valueStyle(v), ...extra } });
}

// Clickable 0/1 switch. label (html) is shown above the bit.
function bitSwitch(label, value, onToggle, { disabled = false, title } = {}) {
  const btn = el("button", {
    type: "button",
    title: title || "Bấm để đổi 0 ↔ 1",
    disabled: disabled || undefined,
    onClick: onToggle,
    style: {
      ...CELL_BASE,
      ...valueStyle(value),
      width: "34px",
      height: "34px",
      fontSize: "16px",
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? "0.5" : "1",
    },
    text: String(value),
  });
  return el("div", { style: { display: "inline-flex", flexDirection: "column", alignItems: "center", margin: "0 2px" } }, [
    el("div", { class: "small", style: { fontSize: "11px", color: COLORS.text2, marginBottom: "2px", whiteSpace: "nowrap" }, html: label }),
    btn,
  ]);
}

function pillButton(text, onClick, { primary = false, disabled = false, active = false, html = false } = {}) {
  return el("button", {
    type: "button",
    class: primary ? "btn btn-primary" : "btn",
    disabled: disabled || undefined,
    onClick,
    style: {
      margin: "2px",
      padding: "6px 12px",
      borderRadius: "8px",
      border: `1.5px solid ${active ? COLORS.mintDeep : COLORS.borderStrong}`,
      background: active ? COLORS.mint : primary ? COLORS.skyDeep : COLORS.surface,
      color: primary ? "#fff" : COLORS.text,
      fontWeight: "600",
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? "0.5" : "1",
    },
    ...(html ? { html: text } : { text }),
  });
}

function scrollBox(child) {
  return el("div", { style: { overflowX: "auto", maxWidth: "100%", paddingBottom: "4px" } }, child);
}

function hintLine(html) {
  return el("div", { class: "small text-2", style: { textAlign: "center", marginBottom: "8px" }, html });
}

function statusBox(html, kind = "info") {
  const colors = {
    info: [COLORS.surface2, COLORS.border],
    ok: [COLORS.successBg, COLORS.success],
    bad: [COLORS.errorBg, COLORS.error],
    warn: [COLORS.warningBg, COLORS.warning],
  }[kind];
  return el("div", {
    class: "small",
    style: { background: colors[0], border: `1.5px solid ${colors[1]}`, borderRadius: "8px", padding: "8px 10px", marginTop: "8px" },
    html,
  });
}

// Prediction helper: the student picks an outcome BEFORE it is revealed.
// options: [{ key, label(html) }]. Usage:
//   const pb = predictBar("Bạn đoán ...?", options);
//   per render:  pb.sync(truthKey);  pb.hidden  -> true while the answer must stay hidden.
// pb.reset() clears the guess (call when the inputs change). pb.onChange is set by the widget.
function predictBar(question, options) {
  const st = { on: false, guess: null, truth: null };
  const box = el("div", { style: { marginTop: "8px" } });
  const api = {
    node: box,
    onChange: () => {},
    get hidden() { return st.on && st.guess == null; },
    get active() { return st.on; },
    reset() { st.guess = null; },
    sync(truthKey) { st.truth = truthKey; draw(); },
  };
  function draw() {
    while (box.firstChild) box.removeChild(box.firstChild);
    const cb = el("input", {
      type: "checkbox",
      checked: st.on || undefined,
      onChange: () => { st.on = cb.checked; st.guess = null; api.onChange(); },
    });
    box.appendChild(el("label", { class: "small", style: { cursor: "pointer" } }, [cb, " Chế độ dự đoán (đoán trước khi xem kết quả)"]));
    if (!st.on) return;
    box.appendChild(el("div", { class: "small", style: { margin: "6px 0 2px", fontWeight: "600" }, html: question }));
    const row = el("div", {});
    options.forEach((o) => {
      row.appendChild(pillButton(o.label, () => { st.guess = o.key; api.onChange(); }, { html: true, active: st.guess === o.key }));
    });
    box.appendChild(row);
    if (st.guess != null) {
      const ok = st.guess === st.truth;
      const truthLabel = options.find((o) => o.key === st.truth)?.label ?? String(st.truth);
      box.appendChild(statusBox(ok ? "Đúng rồi! Dự đoán của bạn khớp với kết quả." : `Chưa đúng. Kết quả thật là: <b>${truthLabel}</b>. Hãy xem lại tín hiệu điều khiển.`, ok ? "ok" : "bad"));
    }
  }
  draw();
  return api;
}

// ============================================================================
// WIDGET 1 - capacityCalc()
// Slider for N address lines + word width -> words, bits, bytes, address range.
// Reverse mode: type a word count such as "32K" -> N. Optional prediction box.
// ============================================================================
export function capacityCalc() {
  const state = { mode: "forward", n: 10, width: 8, text: "32K", guess: "", guessResult: null };
  const card = el("div", { class: "card" });
  const body = el("div", {});
  card.appendChild(body);

  const widths = [1, 4, 8, 16, 32];

  function row(label, valueHtml) {
    return el("tr", {}, [
      el("td", { style: { padding: "4px 10px 4px 0", color: COLORS.text2 }, html: label }),
      el("td", { style: { padding: "4px 0", fontWeight: "700", fontFamily: "monospace" }, html: valueHtml }),
    ]);
  }

  function byteText(c) {
    if (c.bytes % 1 !== 0) return `${c.bytes} (chưa tròn byte)`;
    const nice = formatBytes(c.bytes);
    const plain = `${groupDigits(c.bytes)} byte`;
    return nice === `${c.bytes} byte` ? plain : `${plain} = ${nice}`;
  }

  function resultTable(words, width) {
    const c = capacityInfo(words, width);
    return el("table", { style: { borderCollapse: "collapse", marginTop: "8px" } }, [
      row("Số đường địa chỉ N", `${c.lines} (A${subNum(0)}…A${subNum(c.lines - 1)})`),
      row("Số ô nhớ = 2<sup>N</sup>", `${groupDigits(words)} = ${c.wordsLabel}`),
      row("Bit mỗi ô", `${width}`),
      row("Tổng số bit", `${groupDigits(c.bits)}`),
      row("Tổng byte", byteText(c)),
      row("Dải địa chỉ", `0 … ${c.maxAddressHex}`),
    ]);
  }

  function widthSelect() {
    const wrap = el("div", { style: { margin: "6px 0" } }, [el("span", { class: "small text-2", text: "Bit mỗi ô: " })]);
    widths.forEach((w) => wrap.appendChild(pillButton(String(w), () => { state.width = w; render(); }, { active: state.width === w })));
    return wrap;
  }

  function render() {
    while (body.firstChild) body.removeChild(body.firstChild);
    const tabs = el("div", { style: { textAlign: "center", marginBottom: "8px" } }, [
      pillButton("Từ số đường địa chỉ", () => { state.mode = "forward"; render(); }, { active: state.mode === "forward" }),
      pillButton("Từ số ô nhớ", () => { state.mode = "reverse"; render(); }, { active: state.mode === "reverse" }),
    ]);
    body.appendChild(tabs);

    if (state.mode === "forward") {
      body.appendChild(hintLine("Kéo thanh trượt để thêm hoặc bớt đường địa chỉ, chọn số bit mỗi ô."));
      const slider = el("input", {
        type: "range", min: "1", max: "32", step: "1", value: String(state.n), style: { width: "100%" },
        onInput: () => { state.n = Number(slider.value); state.guessResult = null; update(); },
      });
      const label = el("div", { style: { textAlign: "center", fontWeight: "700", margin: "4px 0" } });
      const out = el("div", {});
      const guessRow = el("div", { class: "small", style: { marginTop: "8px" } });
      function update() {
        label.textContent = `N = ${state.n} đường địa chỉ`;
        while (out.firstChild) out.removeChild(out.firstChild);
        out.appendChild(resultTable(2 ** state.n, state.width));
        while (guessRow.firstChild) guessRow.removeChild(guessRow.firstChild);
        const inp = el("input", { type: "text", value: state.guess, placeholder: "ví dụ 32K", size: "8", style: { padding: "4px 6px" } });
        inp.addEventListener("input", () => { state.guess = inp.value; });
        guessRow.appendChild(el("span", { text: "Tự thử: với N hiện tại, bạn đoán số ô là " }));
        guessRow.appendChild(inp);
        guessRow.appendChild(pillButton("Kiểm tra", () => {
          const g = parseWords(inp.value);
          state.guessResult = Number.isNaN(g) ? "bad-format" : g === 2 ** state.n ? "ok" : "wrong";
          update();
        }));
        if (state.guessResult === "ok") guessRow.appendChild(statusBox(`Đúng! 2<sup>${state.n}</sup> = ${formatWords(2 ** state.n)} ô.`, "ok"));
        else if (state.guessResult === "wrong") guessRow.appendChild(statusBox(`Chưa đúng. Nhớ rằng số ô = 2<sup>N</sup> với N = ${state.n}, và 1K = 1024.`, "bad"));
        else if (state.guessResult === "bad-format") guessRow.appendChild(statusBox("Hãy nhập số như 512, 2K, 64K, 1M.", "warn"));
      }
      body.appendChild(slider);
      body.appendChild(label);
      body.appendChild(widthSelect());
      body.appendChild(out);
      body.appendChild(guessRow);
      update();
    } else {
      body.appendChild(hintLine("Nhập số ô nhớ (ví dụ 32K, 1M, 4096) để tìm số đường địa chỉ. 1K = 1024."));
      const inp = el("input", { type: "text", value: state.text, size: "10", style: { padding: "6px 8px", fontSize: "16px" } });
      const out = el("div", {});
      function update() {
        while (out.firstChild) out.removeChild(out.firstChild);
        const words = parseWords(inp.value);
        if (Number.isNaN(words) || words < 1) {
          out.appendChild(statusBox("Chưa hiểu số vừa nhập. Hãy nhập số nguyên, có thể kèm K, M hoặc G.", "warn"));
        } else if (!isPowerOfTwo(words)) {
          const lower = 2 ** Math.floor(Math.log2(words));
          out.appendChild(statusBox(`${groupDigits(words)} không phải lũy thừa của 2 nên không có số nguyên đường địa chỉ. Số ô thật của chip luôn là 2<sup>N</sup>, ví dụ ${formatWords(lower)} hoặc ${formatWords(lower * 2)}.`, "bad"));
        } else {
          out.appendChild(statusBox(`${formatWords(words)} ô = 2<sup>${addrLines(words)}</sup> nên cần <b>N = ${addrLines(words)}</b> đường địa chỉ.`, "ok"));
          out.appendChild(resultTable(words, state.width));
        }
      }
      inp.addEventListener("input", () => { state.text = inp.value; update(); });
      body.appendChild(el("div", { style: { textAlign: "center" } }, [inp]));
      body.appendChild(widthSelect());
      body.appendChild(out);
      update();
    }
  }
  render();
  return card;
}

// ============================================================================
// WIDGET 2 - memoryRWWidget({ words, width, initial, mode, controlStyle, showDecoder })
// Address switches -> decoder lamps -> matrix rows; data switches; read/write.
//   controlStyle "buttons": [Ghi] [Đọc] buttons + "data register" for read results.
//   controlStyle "pins":    switches for CS̅ / WE̅ / OE̅ (level-sensitive, like a real
//                           async SRAM); I/O pins show 0/1 or Z by the L4 mode table.
//   mode "rom": writing is locked. "Mất điện" wipes RAM to "?" but keeps ROM.
// ============================================================================
export function memoryRWWidget({
  words = 8,
  width = 8,
  initial = [],
  mode = "ram",
  controlStyle = "buttons",
  showDecoder = true,
} = {}) {
  const N = addrLines(words);
  const isRom = mode === "rom";
  const pins = controlStyle === "pins";
  const mem = createMemory(words, width, initial);
  const addrDigits = N;
  const state = {
    addr: 0,
    data: Array(width).fill(0),       // external data switches, MSB first
    reg: null,                        // data register after a read (buttons mode)
    bus: "idle",                      // "idle" | "in" | "out"
    CS: 1, WE: 1, OE: 1,              // pin levels (pins mode)
    flash: null,                      // { addr, kind: "write"|"read", changed: [bool...] }
    msg: "",
    msgKind: "info",
    predictText: "",
    predictOn: false,
    predictResult: null,
  };
  let timer = null;

  const card = el("div", { class: "card" });
  const body = el("div", {});
  card.appendChild(body);

  const dataVal = () => bitsToInt(state.data);
  const pb = pins
    ? predictBar("Bạn đoán các chân I/O đang ở trạng thái nào?", [
        { key: "Z", label: "Z (tổng trở cao)" },
        { key: "out", label: "Ra: dữ liệu của ô" },
        { key: "in", label: "Vào: nhận dữ liệu bên ngoài" },
      ])
    : null;
  if (pb) pb.onChange = () => render();

  function flash(addr, kind, changed) {
    state.flash = { addr, kind, changed };
    clearTimeout(timer);
    timer = setTimeout(() => { state.flash = null; render(); }, 1000);
  }

  function doWrite() {
    const v = dataVal();
    const old = mem.read(state.addr);
    const oldBits = old == null ? Array(width).fill(true) : rowToBits(old, width).map((b, i) => b !== state.data[i]);
    mem.write(state.addr, v);
    flash(state.addr, "write", oldBits);
    return oldBits.some(Boolean);
  }

  // Level-sensitive behaviour of the pins: in write mode the selected cell follows the I/O data.
  function applyPins() {
    if (isRom) return;
    const m = sramMode(state.CS, state.WE, state.OE);
    if (m.mode === "write") {
      const old = mem.read(state.addr);
      if (old !== dataVal()) doWrite();
    }
  }

  function onWrite() {
    state.predictResult = null;
    doWrite();
    state.bus = "in";
    state.msg = `Ghi: dữ liệu ${bin(dataVal(), width)} được chép vào ô ${bin(state.addr, addrDigits)}. Dữ liệu cũ bị ghi đè.`;
    state.msgKind = "ok";
    render();
  }

  function onRead() {
    let guess = null;
    if (state.predictOn) {
      const g = state.predictText.replace(/\s/g, "");
      if (!new RegExp(`^[01]{${width}}$`).test(g)) {
        state.msg = `Hãy nhập dự đoán gồm đúng ${width} chữ số 0/1 trước khi bấm Đọc.`;
        state.msgKind = "warn";
        render();
        return;
      }
      guess = g;
    }
    const v = mem.read(state.addr);
    state.reg = v;
    state.bus = "out";
    flash(state.addr, "read", null);
    state.msg = v == null
      ? "Đọc: ô này đã mất dữ liệu (?) vì RAM bị mất điện."
      : `Đọc: nội dung ô ${bin(state.addr, addrDigits)} được chép sang thanh ghi dữ liệu. Ô vẫn giữ nguyên.`;
    state.msgKind = "ok";
    if (guess != null) {
      const truth = v == null ? null : bin(v, width);
      state.predictResult = guess === truth ? "ok" : `bad:${truth ?? "?"}`;
    } else state.predictResult = null;
    render();
  }

  function powerOff() {
    mem.powerOff(!isRom);
    state.reg = null;
    state.bus = "idle";
    state.predictResult = null;
    state.msg = isRom
      ? "Mất điện: ROM vẫn giữ nguyên dữ liệu (không bay hơi)."
      : "Mất điện: RAM mất hết dữ liệu, các ô thành ? (bay hơi).";
    state.msgKind = "warn";
    render();
  }

  function restore() {
    mem.reset();
    state.reg = null;
    state.bus = "idle";
    state.flash = null;
    state.predictResult = null;
    state.msg = "Đã khôi phục nội dung ban đầu.";
    state.msgKind = "info";
    render();
  }

  function toggleAddr(i) { // i = index in MSB-first list
    state.addr ^= 2 ** (N - 1 - i);
    state.bus = "idle";
    state.predictResult = null;
    state.msg = "";
    if (pins) applyPins();
    render();
  }
  function toggleData(i) {
    state.data[i] ^= 1;
    state.msg = "";
    if (pins) applyPins();
    render();
  }
  function togglePin(name) {
    state[name] ^= 1;
    if (pb) pb.reset();
    state.msg = "";
    applyPins();
    render();
  }

  function cellsOf(v) {
    return v == null ? Array(width).fill("?") : rowToBits(v, width);
  }

  function renderMatrix() {
    const rowsEl = el("div", { style: { display: "inline-block", minWidth: "100%" } });
    rowsEl.appendChild(el("div", { class: "small", style: { fontWeight: "600", margin: "4px 0" }, html: showDecoder ? `Giải mã ${N} → ${words} (đường chọn hàng) và ma trận nhớ` : "Ma trận nhớ" }));
    for (let a = 0; a < words; a++) {
      const sel = a === state.addr;
      const fl = state.flash && state.flash.addr === a ? state.flash : null;
      const cells = cellsOf(mem.read(a));
      const bitEls = cells.map((b, i) => {
        const extra = {};
        if (fl && fl.kind === "write" && fl.changed && fl.changed[i]) {
          extra.background = COLORS.errorBg;
          extra.border = `2px solid ${COLORS.error}`;
        }
        return bitCell(b, extra);
      });
      const lamp = showDecoder
        ? el("span", { title: `Ngõ ra giải mã Y${a}`, style: { ...CELL_BASE, ...valueStyle(sel ? 1 : 0), minWidth: "34px", fontSize: "11px", margin: "1px 6px 1px 0" }, text: `Y${a}=${sel ? 1 : 0}` })
        : null;
      const rowBg = fl && fl.kind === "read" ? COLORS.successBg : sel ? COLORS.butter : "transparent";
      rowsEl.appendChild(el("div", {
        style: {
          display: "flex", alignItems: "center", padding: "2px 6px", borderRadius: "8px", whiteSpace: "nowrap",
          background: rowBg, border: `2px solid ${sel ? COLORS.butterDeep : "transparent"}`,
        },
      }, [
        lamp,
        el("span", { style: { fontFamily: "monospace", fontSize: "12px", color: COLORS.text2, width: `${Math.max(3, N) * 9 + 14}px`, display: "inline-block" }, text: bin(a, addrDigits) }),
        ...bitEls,
      ]));
    }
    return scrollBox(rowsEl);
  }

  function renderAddrSwitches() {
    const row = el("div", { style: { display: "flex", flexWrap: "wrap", justifyContent: "center" } });
    for (let i = 0; i < N; i++) row.appendChild(bitSwitch(sig("A", false, N - 1 - i), (state.addr >> (N - 1 - i)) & 1, () => toggleAddr(i)));
    return el("div", { style: { textAlign: "center", margin: "6px 0" } }, [
      el("div", { class: "small", style: { fontWeight: "600" }, text: "Bus địa chỉ (một chiều, vào bộ nhớ)" }),
      row,
      el("div", { class: "small text-2", text: `Địa chỉ = ${bin(state.addr, addrDigits)}₂ = ${state.addr}` }),
    ]);
  }

  function renderDataSwitches() {
    const row = el("div", { style: { display: "flex", flexWrap: "wrap", justifyContent: "center" } });
    for (let i = 0; i < width; i++) row.appendChild(bitSwitch(sig("D", false, width - 1 - i), state.data[i], () => toggleData(i)));
    const title = pins ? "Dữ liệu bên ngoài (chỉ lái bus I/O khi ghi)" : "Bus dữ liệu (hai chiều) - dữ liệu muốn ghi";
    return el("div", { style: { textAlign: "center", margin: "6px 0" } }, [
      el("div", { class: "small", style: { fontWeight: "600" }, text: title }),
      row,
    ]);
  }

  function busArrow() {
    const t = state.bus === "in" ? "▼ Dữ liệu đi VÀO bộ nhớ (ghi)" : state.bus === "out" ? "▲ Dữ liệu đi RA bus (đọc)" : "⇅ Bus dữ liệu hai chiều";
    return el("div", { class: "small", style: { textAlign: "center", color: COLORS.text2, margin: "2px 0" }, text: t });
  }

  function registerRow() {
    const cells = state.reg == null ? Array(width).fill("?") : rowToBits(state.reg, width);
    return el("div", { style: { textAlign: "center", margin: "6px 0" } }, [
      el("div", { class: "small", style: { fontWeight: "600" }, text: "Thanh ghi dữ liệu (kết quả đọc)" }),
      el("div", { style: { display: "flex", flexWrap: "wrap", justifyContent: "center" } }, cells.map((b) => bitCell(b))),
      el("div", { class: "small text-2", text: state.reg == null ? "(chưa đọc)" : `= ${bin(state.reg, width)}₂ = 0x${hex(state.reg, hexDigits(width))}` }),
    ]);
  }

  function renderButtonsControls() {
    const wrap = el("div", { style: { textAlign: "center", margin: "8px 0" } });
    wrap.appendChild(pillButton("Ghi (Write)", onWrite, { primary: true, disabled: isRom }));
    wrap.appendChild(pillButton("Đọc (Read)", onRead, { primary: true }));
    wrap.appendChild(pillButton("Mất điện", powerOff));
    wrap.appendChild(pillButton("Khôi phục", restore));
    if (isRom) wrap.appendChild(el("div", { class: "small text-2", text: "ROM chỉ đọc: nút Ghi bị khóa." }));
    // prediction for reading
    const cb = el("input", { type: "checkbox", checked: state.predictOn || undefined, onChange: () => { state.predictOn = cb.checked; state.predictResult = null; render(); } });
    wrap.appendChild(el("div", { style: { marginTop: "6px" } }, [el("label", { class: "small", style: { cursor: "pointer" } }, [cb, " Chế độ dự đoán khi đọc"])]));
    if (state.predictOn) {
      const inp = el("input", { type: "text", value: state.predictText, size: String(width + 2), placeholder: "0".repeat(width), style: { fontFamily: "monospace", padding: "4px 6px" } });
      inp.addEventListener("input", () => { state.predictText = inp.value; });
      wrap.appendChild(el("div", { class: "small", style: { marginTop: "4px" } }, [`Nếu bấm Đọc ở địa chỉ hiện tại, thanh ghi sẽ chứa (${width} bit): `, inp]));
      if (state.predictResult === "ok") wrap.appendChild(statusBox("Dự đoán đúng!", "ok"));
      else if (state.predictResult && state.predictResult.startsWith("bad:")) wrap.appendChild(statusBox(`Chưa đúng. Ô chứa ${state.predictResult.slice(4)}. Đọc chỉ chép nội dung của ô được chọn ra bus.`, "bad"));
    }
    return wrap;
  }

  function renderPinsControls() {
    const m = sramMode(state.CS, isRom ? 1 : state.WE, state.OE);
    const row = el("div", { style: { display: "flex", flexWrap: "wrap", justifyContent: "center", margin: "6px 0" } }, [
      bitSwitch(sig("CS", true), state.CS, () => togglePin("CS"), { title: "Chọn chip (tích cực thấp: 0 = được chọn)" }),
      isRom ? null : bitSwitch(sig("WE", true), state.WE, () => togglePin("WE"), { title: "Cho phép ghi (tích cực thấp)" }),
      bitSwitch(sig("OE", true), state.OE, () => togglePin("OE"), { title: "Cho phép xuất (tích cực thấp)" }),
    ]);
    const wrap = el("div", { style: { textAlign: "center", margin: "8px 0" } }, [
      el("div", { class: "small", style: { fontWeight: "600" }, text: "Chân điều khiển (tích cực mức thấp: 0 = bật)" }),
      row,
      el("div", { style: { marginTop: "4px" } }, [pillButton("Mất điện", powerOff), pillButton("Khôi phục", restore)]),
    ]);
    // I/O pins
    let ioCells, ioCaption;
    const cellV = mem.read(state.addr);
    if (m.io === "out") { ioCells = cellsOf(cellV); ioCaption = "I/O là ngõ RA: hiện nội dung ô đang chọn"; }
    else if (m.io === "in") { ioCells = state.data.slice(); ioCaption = "I/O là ngõ VÀO: bên ngoài lái bus, dữ liệu được chép vào ô"; }
    else { ioCells = Array(width).fill("Z"); ioCaption = "I/O ở tổng trở cao Z: chip không lái bus (như rút dây ra)"; }
    const hidden = pb.hidden;
    wrap.appendChild(el("div", { style: { marginTop: "8px" } }, [
      el("div", { class: "small", style: { fontWeight: "600" }, text: "Các chân I/O" }),
      el("div", { style: { display: "flex", flexWrap: "wrap", justifyContent: "center" } }, (hidden ? Array(width).fill("?") : ioCells).map((b) => bitCell(b))),
      el("div", { class: "small text-2", text: hidden ? "Hãy dự đoán trạng thái I/O ở bên dưới để xem kết quả." : ioCaption }),
    ]));
    wrap.appendChild(pb.node);
    pb.sync(m.io);
    if (!hidden) {
      const extra = m.mode === "write"
        ? ` Ô được chọn luôn nhận dữ liệu đang có trên I/O (mẹo: đặt địa chỉ và dữ liệu trước, rồi mới hạ ${ov("WE")}).`
        : "";
      wrap.appendChild(statusBox(`Chế độ: <b>${m.label}</b>.${extra}`, m.mode === "write" ? "warn" : "info"));
    }
    return wrap;
  }

  function render() {
    while (body.firstChild) body.removeChild(body.firstChild);
    body.appendChild(hintLine(pins
      ? `Bản thu nhỏ của chip SRAM ${words} × ${width}: đặt địa chỉ, dữ liệu và các chân ${ov("CS")}, ${ov("WE")}, ${ov("OE")} rồi quan sát chân I/O.`
      : `Bộ nhớ ${words} × ${width} (${N} đường địa chỉ). Bấm công tắc để đặt địa chỉ và dữ liệu, rồi bấm Ghi hoặc Đọc.`));
    body.appendChild(renderAddrSwitches());
    body.appendChild(renderMatrix());
    body.appendChild(busArrow());
    if (!isRom) body.appendChild(renderDataSwitches());
    if (pins) body.appendChild(renderPinsControls());
    else {
      body.appendChild(renderButtonsControls());
      body.appendChild(registerRow());
    }
    if (state.msg) body.appendChild(statusBox(state.msg, state.msgKind));
  }

  render();
  card.getMemory = () => mem; // handy for lessons / tests
  return card;
}

// ============================================================================
// WIDGET 3 - triStateBufferWidget()
// Two tri-state buffers (A and B) share one bus wire. Click the ports to change
// data D and enable E (active high). Shows 0 / 1 / Z (dashed) and "Xung đột!"
// when two enabled buffers drive different values. Has a prediction mode.
// ============================================================================
const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(parent, tag, attrs = {}) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}
function svgLabel(parent, x, y, str, { size = 12, fill = COLORS.text2, anchor = "middle", weight, mono = false } = {}) {
  const t = svgEl(parent, "text", {
    x, y, "font-size": size, fill, "text-anchor": anchor,
    "font-family": mono ? "monospace" : "Inter", ...(weight ? { "font-weight": weight } : {}),
  });
  t.style.pointerEvents = "none";
  t.textContent = str;
  return t;
}
// Wire colored by value: 0/1 solid, "Z" dashed purple-grey, "X" red, "?" grey.
function valueWire(svg, points, v, width = 3) {
  const color = v === 1 ? COLORS.logic1 : v === 0 ? COLORS.logic0 : v === "X" ? COLORS.error : v === "Z" ? COLORS.logicX : COLORS.text3;
  const attrs = {
    points: points.map((p) => `${p[0]},${p[1]}`).join(" "), fill: "none", stroke: color,
    "stroke-width": v === "X" ? width + 1.5 : width, "stroke-linecap": "round", "stroke-linejoin": "round",
  };
  if (v === "Z" || v === "?") attrs["stroke-dasharray"] = "6 5";
  return svgEl(svg, "polyline", attrs);
}

export function triStateBufferWidget() {
  const state = { dA: 1, eA: 1, dB: 0, eB: 0 };
  const card = el("div", { class: "card" });
  const holder = el("div", {});
  const pb = predictBar("Bạn đoán mức trên dây bus chung là gì?", [
    { key: "0", label: "0" },
    { key: "1", label: "1" },
    { key: "Z", label: "Z (không ai lái)" },
    { key: "X", label: "Xung đột" },
  ]);
  const status = el("div", {});
  const presets = el("div", { style: { textAlign: "center" } });

  function setAll(dA, eA, dB, eB) {
    Object.assign(state, { dA, eA, dB, eB });
    pb.reset();
    render();
  }
  pb.onChange = () => render();

  function render() {
    while (holder.firstChild) holder.removeChild(holder.firstChild);
    while (status.firstChild) status.removeChild(status.firstChild);
    const outA = triState(state.dA, state.eA);
    const outB = triState(state.dB, state.eB);
    const bus = resolveBus([outA, outB]);
    const busKey = String(bus.value);
    const hidden = pb.hidden;
    const busShown = hidden ? "?" : bus.value;

    const W = 440, H = 250;
    const svg = svgEl(null, "svg", { viewBox: `0 0 ${W} ${H}` });
    svg.style.width = "100%";
    svg.style.maxHeight = "320px";
    const rows = [{ y: 60, name: "A", d: state.dA, e: state.eA, out: outA, k: ["dA", "eA"] },
                  { y: 170, name: "B", d: state.dB, e: state.eB, out: outB, k: ["dB", "eB"] }];
    const busX = 330;
    rows.forEach((r) => {
      const x0 = 50, bx = 120, bw = 60;
      // input wire (data) and enable wire
      valueWire(svg, [[x0, r.y], [bx, r.y]], r.d, 3);
      valueWire(svg, [[bx + bw / 2, r.y - 42], [bx + bw / 2, r.y - 14]], r.e, 2.5);
      // buffer triangle
      svgEl(svg, "polygon", { points: `${bx},${r.y - 24} ${bx},${r.y + 24} ${bx + bw},${r.y}`, fill: r.e ? COLORS.surface2 : COLORS.surface, stroke: COLORS.text, "stroke-width": 2, "stroke-linejoin": "round", ...(r.e ? {} : { "stroke-dasharray": "5 4" }) });
      svgLabel(svg, bx + 20, r.y + 4, "▽", { size: 12, fill: COLORS.text3 });
      // output wire to bus
      valueWire(svg, [[bx + bw, r.y], [busX, r.y]], r.out, 3);
      svgLabel(svg, 235, r.y - 8, `Ngõ ra ${r.name} = ${r.out}`, { size: 12, fill: COLORS.text2, weight: "600", mono: true });
      // clickable ports
      const pd = drawPort(svg, x0, r.y, `D${r.name}`, r.d);
      pd.style.cursor = "pointer";
      pd.addEventListener("click", () => { state[r.k[0]] ^= 1; pb.reset(); render(); });
      const pe = drawPort(svg, bx + bw / 2, r.y - 42, `E${r.name}`, r.e, { r: 9 });
      pe.style.cursor = "pointer";
      pe.addEventListener("click", () => { state[r.k[1]] ^= 1; pb.reset(); render(); });
      svgLabel(svg, bx + bw / 2 + 30, r.y - 40, r.e ? "bật" : "tắt", { size: 11, fill: COLORS.text3, anchor: "start" });
    });
    // shared bus
    valueWire(svg, [[busX, rows[0].y], [busX, rows[1].y]], busShown, 4);
    valueWire(svg, [[busX, (rows[0].y + rows[1].y) / 2], [400, (rows[0].y + rows[1].y) / 2]], busShown, 4);
    svgEl(svg, "circle", { cx: busX, cy: rows[0].y, r: 4, fill: COLORS.text });
    svgEl(svg, "circle", { cx: busX, cy: rows[1].y, r: 4, fill: COLORS.text });
    const midY = (rows[0].y + rows[1].y) / 2;
    svgLabel(svg, 400, midY - 12, "Bus chung", { size: 12, fill: COLORS.text2, weight: "600" });
    svgLabel(svg, 400, midY + 26, hidden ? "?" : String(bus.value), { size: 18, fill: !hidden && bus.conflict ? COLORS.error : COLORS.text, weight: "700", mono: true });
    if (!hidden && bus.conflict) svgLabel(svg, busX - 6, midY + 4, "Xung đột!", { size: 14, fill: COLORS.error, weight: "700", anchor: "end" });
    svgLabel(svg, 120, 236, "Enable = 1: bộ đệm dẫn dữ liệu ra bus; Enable = 0: ngõ ra ở Z", { size: 11, fill: COLORS.text3, anchor: "start" });
    holder.appendChild(svg);

    pb.sync(busKey);
    if (!hidden) {
      let msg, kind;
      if (bus.conflict) { msg = "Hai bộ đệm cùng bật và lái hai mức khác nhau: <b>xung đột bus</b>. Mức điện trên dây không xác định và có thể làm hỏng chip."; kind = "bad"; }
      else if (bus.drivers === 0) { msg = "Không bộ đệm nào được bật: dây bus <b>không được lái</b> (Z, như dây bị rút ra)."; kind = "info"; }
      else if (bus.drivers === 1) { msg = `Chỉ một bộ đệm được bật nên bus nhận giá trị <b>${bus.value}</b>. Bộ đệm còn lại ở Z, không ảnh hưởng.`; kind = "ok"; }
      else { msg = `Cả hai cùng bật và cùng lái mức ${bus.value}: bus vẫn là ${bus.value}, nhưng đây là thiết kế nguy hiểm (chỉ cần một bên đổi dữ liệu là xung đột).`; kind = "warn"; }
      status.appendChild(statusBox(msg, kind));
    }
  }

  presets.appendChild(pillButton("Chỉ A bật", () => setAll(1, 1, 0, 0)));
  presets.appendChild(pillButton("Chỉ B bật", () => setAll(1, 0, 0, 1)));
  presets.appendChild(pillButton("Không ai bật", () => setAll(1, 0, 0, 0)));
  presets.appendChild(pillButton("Cả hai bật, khác dữ liệu", () => setAll(1, 1, 0, 1)));

  card.appendChild(hintLine("Bấm vào D (dữ liệu) và E (Enable) của từng bộ đệm ba trạng thái; xem điều gì xảy ra trên dây bus chung."));
  card.appendChild(holder);
  card.appendChild(presets);
  card.appendChild(pb.node);
  card.appendChild(status);
  render();
  return card;
}

// ============================================================================
// WIDGET 4 - romGridWidget({ rows, cols, data, editable, mode, colLabels, presets,
//                            check, target, hideTarget, showFuseNumbers, onChange })
//   mode "mask": click a cell to toggle connected-transistor (1) / not connected (0).
//                `data` = initial contents (omitted -> all 0).
//   mode "fuse": chip starts all 1; clicking a 1 blows that fuse once (1 -> 0, no undo).
//                `target` (default: `data`) = table to achieve, shown beside the grid.
//   check(rowIndex) -> expected bits (array / int / binary string) or null to skip.
//     Default check = `target` rows. "Kiểm tra" paints wrong rows red.
//   presets: [{ label, rows, cols, data, colLabels, target, check }] - switch problem.
//   Address switches + decoder lamps pick a row; output lamps show that row's bits.
//   Returned element has getBits() (matrix copy) and getRowValue(r).
// ============================================================================
export function romGridWidget(options = {}) {
  const {
    mode = "mask",
    editable = true,
    presets = null,
    onChange = null,
  } = options;
  const fuse = mode === "fuse";

  // Active configuration (replaced when a preset is chosen)
  const cfg = {
    rows: options.rows ?? 4,
    cols: options.cols ?? 4,
    data: options.data ?? null,
    colLabels: options.colLabels ?? null,
    target: options.target ?? null,
    check: options.check ?? null,
    rowLabel: options.rowLabel ?? null,
  };
  const state = {
    bits: [], burnt: [], addr: 0, sparks: new Set(), wrong: null, checkMsg: null,
    showTarget: !options.hideTarget, predOn: false, predText: "", predShown: false, presetIdx: -1,
  };
  let sparkTimer = null;

  const card = el("div", { class: "card" });
  const body = el("div", {});
  card.appendChild(body);

  function targetRows() {
    const t = cfg.target ?? (fuse ? cfg.data : null);
    return t ? t.map((v) => rowToBits(v, cfg.cols)) : null;
  }
  function expectedFor(r) {
    if (cfg.check) {
      const e = cfg.check(r);
      return e == null ? null : rowToBits(e, cfg.cols);
    }
    const t = targetRows();
    return t ? t[r] ?? null : null;
  }
  function hasCheck() {
    return !!cfg.check || !!targetRows();
  }

  function loadConfig() {
    state.bits = Array.from({ length: cfg.rows }, (_, r) =>
      fuse ? Array(cfg.cols).fill(1) : cfg.data && cfg.data[r] != null ? rowToBits(cfg.data[r], cfg.cols) : Array(cfg.cols).fill(0));
    state.burnt = Array.from({ length: cfg.rows }, () => Array(cfg.cols).fill(false));
    state.addr = 0;
    state.wrong = null;
    state.checkMsg = null;
    state.sparks = new Set();
    state.predShown = false;
    state.predText = "";
  }

  function applyPreset(i) {
    const p = presets[i];
    state.presetIdx = i;
    cfg.rows = p.rows ?? cfg.rows;
    cfg.cols = p.cols ?? cfg.cols;
    cfg.data = p.data ?? null;
    cfg.colLabels = p.colLabels ?? null;
    cfg.target = p.target ?? null;
    cfg.check = p.check ?? options.check ?? null;
    loadConfig();
    notify();
    render();
  }

  const addrBits = () => (cfg.rows > 1 ? Math.ceil(Math.log2(cfg.rows)) : 0);
  const rowName = (r) => (cfg.rowLabel ? cfg.rowLabel(r) : addrBits() ? bin(r, addrBits()) : String(r));
  const colLabel = (c) => (cfg.colLabels && cfg.colLabels[c] != null ? cfg.colLabels[c] : `O${subNum(cfg.cols - 1 - c)}`);

  function notify() {
    if (onChange) onChange({ addr: state.addr, bits: state.bits[state.addr].slice(), value: bitsToInt(state.bits[state.addr]), data: state.bits.map((r) => r.slice()) });
  }

  function clearCheck() { state.wrong = null; state.checkMsg = null; }

  function clickCell(r, c) {
    if (!editable) return;
    state.addr = r;
    if (fuse) {
      if (state.bits[r][c] === 1) {
        state.bits[r][c] = 0;
        state.burnt[r][c] = true;
        state.sparks.add(`${r},${c}`);
        clearTimeout(sparkTimer);
        sparkTimer = setTimeout(() => { state.sparks.clear(); render(); }, 700);
      } else {
        state.checkMsg = { kind: "warn", html: "Cầu chì này đã đứt, không thể nối lại. PROM chỉ lập trình được một lần (1 → 0)." };
        render();
        return;
      }
    } else {
      state.bits[r][c] ^= 1;
    }
    clearCheck();
    state.predShown = false;
    notify();
    render();
  }

  function selectRow(r) {
    state.addr = r;
    state.predShown = false;
    state.predText = "";
    notify();
    render();
  }

  function doCheck() {
    const wrong = [];
    let compared = 0;
    let badCells = 0;
    let extra = 0; // fuse: blown although target = 1
    let missing = 0; // fuse: not blown although target = 0
    for (let r = 0; r < cfg.rows; r++) {
      const exp = expectedFor(r);
      if (!exp) continue;
      compared++;
      let rowBad = false;
      for (let c = 0; c < cfg.cols; c++) {
        if (state.bits[r][c] !== exp[c]) {
          rowBad = true;
          badCells++;
          if (fuse) { if (exp[c] === 1) extra++; else missing++; }
        }
      }
      if (rowBad) wrong.push(r);
    }
    state.wrong = new Set(wrong);
    const ok = compared - wrong.length;
    if (!wrong.length) state.checkMsg = { kind: "ok", html: `Chính xác! ${ok}/${compared} hàng đúng.` };
    else {
      const detail = fuse ? ` Đốt thừa ${extra} cầu chì (đáng lẽ phải giữ 1), còn thiếu ${missing} cầu chì chưa đốt.` : ` Có ${badCells} ô sai.`;
      state.checkMsg = { kind: "bad", html: `${ok}/${compared} hàng đúng. Các hàng sai được tô đỏ: ${wrong.map(rowName).join(", ")}.${detail}` };
    }
    render();
  }

  function resetGrid() {
    loadConfig();
    state.checkMsg = { kind: "info", html: fuse ? "Đã thay bằng một chip PROM mới (chip cũ đã hỏng không dùng lại được)." : "Đã đặt lại nội dung ROM." };
    notify();
    render();
  }

  function renderAddress() {
    const n = addrBits();
    if (!n) return null;
    const row = el("div", { style: { display: "flex", flexWrap: "wrap", justifyContent: "center" } });
    for (let i = 0; i < n; i++) {
      const bit = (state.addr >> (n - 1 - i)) & 1;
      row.appendChild(bitSwitch(sig("A", false, n - 1 - i), bit, () => {
        const next = state.addr ^ (2 ** (n - 1 - i));
        selectRow(next < cfg.rows ? next : state.addr);
      }));
    }
    return el("div", { style: { textAlign: "center", margin: "6px 0" } }, [
      el("div", { class: "small", style: { fontWeight: "600" }, text: "Địa chỉ (chọn hàng)" }),
      row,
    ]);
  }

  function renderGrid() {
    const wrap = el("div", { style: { display: "inline-block", minWidth: "100%" } });
    const head = el("div", { style: { display: "flex", alignItems: "center", whiteSpace: "nowrap", padding: "0 6px" } }, [
      el("span", { style: { display: "inline-block", width: `${44 + Math.max(3, addrBits()) * 9 + 8}px` } }),
      ...Array.from({ length: cfg.cols }, (_, c) => el("span", { style: { display: "inline-block", width: "36px", textAlign: "center", fontSize: "11px", color: COLORS.text2 }, html: colLabel(c) })),
    ]);
    wrap.appendChild(head);
    const showNums = options.showFuseNumbers ?? (fuse && cfg.rows * cfg.cols <= 100);
    for (let r = 0; r < cfg.rows; r++) {
      const sel = r === state.addr;
      const bad = state.wrong && state.wrong.has(r);
      const line = el("div", {
        style: {
          display: "flex", alignItems: "center", whiteSpace: "nowrap", padding: "1px 6px", borderRadius: "8px",
          background: bad ? COLORS.errorBg : sel ? COLORS.butter : "transparent",
          border: `2px solid ${bad ? COLORS.error : sel ? COLORS.butterDeep : "transparent"}`,
        },
      });
      line.appendChild(el("span", { title: `Ngõ ra giải mã Y${r}`, style: { ...CELL_BASE, ...valueStyle(sel ? 1 : 0), minWidth: "34px", fontSize: "11px", margin: "1px 4px 1px 0" }, text: `Y${r}` }));
      line.appendChild(el("span", {
        style: { fontFamily: "monospace", fontSize: "12px", color: COLORS.text2, width: `${Math.max(3, addrBits()) * 9 + 8}px`, display: "inline-block", cursor: "pointer" },
        title: "Bấm để chọn hàng này",
        onClick: () => selectRow(r),
        text: rowName(r),
      }));
      for (let c = 0; c < cfg.cols; c++) {
        const v = state.bits[r][c];
        const sparked = state.sparks.has(`${r},${c}`);
        const burnt = state.burnt[r][c];
        const style = {
          ...CELL_BASE, ...valueStyle(v), width: "34px", height: showNums ? "38px" : "32px", margin: "1px", flexDirection: "column",
          cursor: editable ? "pointer" : "default", position: "relative",
        };
        if (fuse && burnt) { style.border = `1.5px dashed ${COLORS.logic0}`; }
        if (sparked) { style.background = COLORS.warningBg; style.border = `2px solid ${COLORS.warning}`; }
        const label = sparked ? "✸" : String(v);
        const kids = [];
        if (showNums) kids.push(el("span", { style: { fontSize: "8px", lineHeight: "8px", color: COLORS.text3, fontWeight: "500" }, text: String(fuseIndex(r, c, cfg.cols)) }));
        kids.push(el("span", { text: label }));
        line.appendChild(el("button", {
          type: "button",
          style,
          title: fuse ? (v ? "Cầu chì còn nguyên (1). Bấm để đốt." : "Cầu chì đã đứt (0).") : (v ? "Có nối transistor (1). Bấm để bỏ." : "Không nối (0). Bấm để nối transistor."),
          onClick: () => clickCell(r, c),
        }, kids));
      }
      wrap.appendChild(line);
    }
    return scrollBox(wrap);
  }

  function renderOutput() {
    const bits = state.bits[state.addr];
    const hide = state.predOn && !state.predShown;
    const lamps = el("div", { style: { display: "flex", flexWrap: "wrap", justifyContent: "center" } },
      bits.map((b, c) => el("div", { style: { display: "inline-flex", flexDirection: "column", alignItems: "center", margin: "0 2px" } }, [
        el("span", { style: { fontSize: "11px", color: COLORS.text2 }, html: colLabel(c) }),
        bitCell(hide ? "?" : b, { width: "34px", height: "34px" }),
      ])));
    const value = bitsToInt(bits);
    const wrap = el("div", { style: { textAlign: "center", margin: "8px 0" } }, [
      el("div", { class: "small", style: { fontWeight: "600" }, text: `Đầu ra (dữ liệu của hàng ${rowName(state.addr)})` }),
      lamps,
      el("div", { class: "small text-2", text: hide ? "Hãy dự đoán rồi bấm \"Xem kết quả\"." : `= ${bits.join("")}₂ = ${value} (thập phân) = 0x${hex(value, hexDigits(cfg.cols))}` }),
    ]);
    const cb = el("input", { type: "checkbox", checked: state.predOn || undefined, onChange: () => { state.predOn = cb.checked; state.predShown = false; render(); } });
    wrap.appendChild(el("div", {}, [el("label", { class: "small", style: { cursor: "pointer" } }, [cb, " Chế độ dự đoán (đoán đầu ra trước khi xem)"])]));
    if (state.predOn) {
      const inp = el("input", { type: "text", value: state.predText, size: String(cfg.cols + 2), placeholder: "0".repeat(cfg.cols), style: { fontFamily: "monospace", padding: "4px 6px" } });
      inp.addEventListener("input", () => { state.predText = inp.value; });
      wrap.appendChild(el("div", { class: "small", style: { marginTop: "4px" } }, [`Bạn đoán ${cfg.cols} bit đầu ra: `, inp, pillButton("Xem kết quả", () => { state.predShown = true; render(); })]));
      if (state.predShown) {
        const g = state.predText.replace(/\s/g, "");
        const ok = g === bits.join("");
        wrap.appendChild(statusBox(ok ? "Dự đoán đúng!" : `Chưa đúng. Hàng này lưu ${bits.join("")}. Hãy xem các ô có nối transistor (1) trong hàng đã chọn.`, ok ? "ok" : "bad"));
      }
    }
    return wrap;
  }

  function renderTarget() {
    const t = targetRows();
    if (!t || !state.showTarget) return null;
    const table = el("div", { style: { fontFamily: "monospace", fontSize: "12px", lineHeight: "1.5", whiteSpace: "nowrap" } });
    table.appendChild(el("div", { style: { color: COLORS.text2 }, text: `Địa chỉ  →  ${Array.from({ length: cfg.cols }, (_, c) => String(colLabel(c)).replace(/<[^>]+>/g, "")).join(" ")}` }));
    t.forEach((bits, r) => table.appendChild(el("div", { text: `${rowName(r).padEnd(Math.max(7, addrBits()))}  →  ${bits.join("")}` })));
    return el("div", { style: { margin: "8px 0" } }, [
      el("div", { class: "small", style: { fontWeight: "600" }, text: "Bảng đích cần lập trình" }),
      scrollBox(table),
    ]);
  }

  function render() {
    while (body.firstChild) body.removeChild(body.firstChild);
    body.appendChild(hintLine(fuse
      ? "PROM: mọi cầu chì ban đầu là 1. Bấm một ô 1 để đốt thành 0 (không quay lại được)."
      : editable ? "ROM: bấm một ô để nối (1) hoặc bỏ (0) transistor, chọn hàng bằng công tắc địa chỉ." : "ROM: chọn hàng bằng công tắc địa chỉ để xem dữ liệu lưu sẵn."));
    if (presets && presets.length) {
      const bar = el("div", { style: { textAlign: "center", marginBottom: "6px" } });
      presets.forEach((p, i) => bar.appendChild(pillButton(p.label, () => applyPreset(i), { active: state.presetIdx === i })));
      body.appendChild(bar);
    }
    const addr = renderAddress();
    if (addr) body.appendChild(addr);
    body.appendChild(renderGrid());
    body.appendChild(renderOutput());
    if (fuse) {
      const total = cfg.rows * cfg.cols;
      const blown = state.burnt.flat().filter(Boolean).length;
      const t = targetRows();
      const need = t ? t.flat().filter((b) => b === 0).length : null;
      body.appendChild(el("div", { class: "small", style: { textAlign: "center", fontWeight: "600" }, text: `Đã đốt ${blown} / ${total} cầu chì${need != null ? ` (bảng đích cần đốt ${need})` : ""}` }));
    }
    const tgt = renderTarget();
    if (tgt) body.appendChild(tgt);
    const actions = el("div", { style: { textAlign: "center", marginTop: "6px" } });
    if (hasCheck()) actions.appendChild(pillButton("Kiểm tra", doCheck, { primary: true }));
    if (targetRows()) actions.appendChild(pillButton(state.showTarget ? "Ẩn bảng đích" : "Hiện bảng đích", () => { state.showTarget = !state.showTarget; render(); }));
    if (editable) actions.appendChild(pillButton(fuse ? "Làm lại chip mới" : "Đặt lại", resetGrid));
    body.appendChild(actions);
    if (state.checkMsg) body.appendChild(statusBox(state.checkMsg.html, state.checkMsg.kind));
  }

  if (presets && presets.length && options.data == null && options.rows == null) applyPreset(0);
  else { loadConfig(); render(); }
  card.getBits = () => state.bits.map((r) => r.slice());
  card.getRowValue = (r) => bitsToInt(state.bits[r]);
  return card;
}

// ============================================================================
// WIDGET 5 - bankExpansionWidget({ chipWords, chipWidth, rows, cols, configs })
//   Grid of rows x cols identical chips: cols = chips side by side (word-width
//   expansion, L14), rows = banks stacked (depth expansion, L15).
//   Shows: shared low address bits, high bits -> NOT / decoder -> active-low
//   chip selects, per-chip data slices, shared data bus (Z when idle), memory map,
//   address split (high bits colored differently), Write/Read, and a quiz mode.
//   `configs` (optional): [{ chipWords, chipWidth, rows, cols, label? }] - adds buttons
//   to switch configuration (default = the first config, or the main parameters).
// ============================================================================
const COL_COLORS = [COLORS.mint, COLORS.sky, COLORS.lavender, COLORS.peach, COLORS.butter, COLORS.rose];

export function bankConfigLabel(c) {
  const total = c.chipWords * c.rows;
  const n = c.rows * c.cols;
  return `${n} chip ${formatWords(c.chipWords)} × ${c.chipWidth} → ${formatWords(total)} × ${c.chipWidth * c.cols}`;
}

export function bankExpansionWidget(opts = {}) {
  const { configs = null } = opts;
  const base = { chipWords: opts.chipWords ?? 1024, chipWidth: opts.chipWidth ?? 4, rows: opts.rows ?? 1, cols: opts.cols ?? 2 };
  let cfg = configs && configs.length && opts.chipWords == null ? { ...configs[0] } : base;
  let plan;
  const state = {
    addr: 0, lastOp: null, mem: [], msg: null,
    quiz: null, // { addr, bank: null, offsetText: "", checked: false, result }
    addrError: "", dataError: "",
  };
  const els = { addrInput: null, dataInput: null };

  const card = el("div", { class: "card" });
  const top = el("div", {});
  const view = el("div", {});
  card.appendChild(top);
  card.appendChild(view);

  function setConfig(c) {
    cfg = { chipWords: c.chipWords, chipWidth: c.chipWidth, rows: c.rows ?? 1, cols: c.cols ?? 1 };
    plan = planFromGrid(cfg.chipWords, cfg.chipWidth, cfg.rows, cfg.cols);
    state.addr = 0;
    state.lastOp = null;
    state.msg = null;
    state.quiz = null;
    state.mem = Array.from({ length: plan.chips }, () => new Map());
    buildTop();
    renderView();
  }

  const addrHexLen = () => hexDigits(plan.totalLines);
  const dataHexLen = () => hexDigits(plan.totalWidth);
  const chipIndex = (r, c) => r * plan.cols + c;

  function syncAddrInput() { if (els.addrInput) els.addrInput.value = hex(state.addr, addrHexLen()); }

  function setAddr(a) {
    if (!Number.isInteger(a) || a < 0 || a >= plan.totalWords) return;
    state.addr = a;
    state.lastOp = null;
    state.msg = null;
    state.addrError = "";
    syncAddrInput();
    renderView();
  }

  function buildTop() {
    while (top.firstChild) top.removeChild(top.firstChild);
    if (configs && configs.length) {
      const bar = el("div", { style: { textAlign: "center", marginBottom: "6px" } });
      configs.forEach((c) => {
        const active = c.chipWords === cfg.chipWords && c.chipWidth === cfg.chipWidth && (c.rows ?? 1) === cfg.rows && (c.cols ?? 1) === cfg.cols;
        bar.appendChild(pillButton(c.label || bankConfigLabel({ rows: 1, cols: 1, ...c }), () => setConfig(c), { active }));
      });
      top.appendChild(bar);
    }
    top.appendChild(hintLine(`Mỗi chip là ${formatWords(cfg.chipWords)} × ${cfg.chipWidth} (${plan.chipLines} đường địa chỉ). Ghép ${plan.rows} hàng × ${plan.cols} cột thành bộ nhớ ${formatWords(plan.totalWords)} × ${plan.totalWidth}. Nhập địa chỉ (hex) để xem chip nào làm việc.`));

    const addrInput = el("input", { type: "text", value: hex(state.addr, addrHexLen()), size: String(addrHexLen() + 1), "aria-label": "Địa chỉ (hex)", style: { fontFamily: "monospace", padding: "5px 7px", fontSize: "15px" } });
    addrInput.addEventListener("input", () => {
      const s = addrInput.value.trim();
      const v = /^[0-9a-fA-F]+$/.test(s) ? parseInt(s, 16) : NaN;
      if (Number.isNaN(v) || v >= plan.totalWords) {
        state.addrError = `Địa chỉ hex hợp lệ từ 0 đến ${hex(plan.totalWords - 1, addrHexLen())} (${plan.totalLines} bit).`;
        renderView();
        return;
      }
      state.addr = v;
      state.lastOp = null;
      state.msg = null;
      state.addrError = "";
      renderView();
    });
    const dataInput = el("input", { type: "text", value: hex(0, dataHexLen()), size: String(dataHexLen() + 1), "aria-label": "Dữ liệu (hex)", style: { fontFamily: "monospace", padding: "5px 7px", fontSize: "15px" } });
    els.addrInput = addrInput;
    els.dataInput = dataInput;

    const step = (d) => () => setAddr(Math.min(plan.totalWords - 1, Math.max(0, state.addr + d)));
    top.appendChild(el("div", { style: { textAlign: "center", margin: "6px 0" } }, [
      el("span", { class: "small", text: "Địa chỉ 0x " }), addrInput,
      pillButton("−1", () => { if (!state.quiz) step(-1)(); }),
      pillButton("+1", () => { if (!state.quiz) step(1)(); }),
      el("span", { class: "small", style: { marginLeft: "10px" }, text: "Dữ liệu 0x " }), dataInput,
      pillButton("Ghi", doWrite, { primary: true }),
      pillButton("Đọc", doRead, { primary: true }),
    ]));
  }

  function doWrite() {
    if (state.quiz && !state.quiz.checked) return;
    const s = els.dataInput.value.trim();
    const v = /^[0-9a-fA-F]+$/.test(s) ? parseInt(s, 16) : NaN;
    if (Number.isNaN(v) || v >= 2 ** plan.totalWidth) {
      state.msg = { kind: "warn", html: `Dữ liệu hex hợp lệ từ 0 đến ${hex(2 ** plan.totalWidth - 1, dataHexLen())} (${plan.totalWidth} bit).` };
      renderView();
      return;
    }
    const loc = locateAddress(state.addr, plan.chipWords, plan.rows);
    const slices = splitWord(v, plan.totalWidth, plan.chipWidth);
    slices.forEach((sl, c) => state.mem[chipIndex(loc.bank, c)].set(loc.offset, sl));
    state.lastOp = { kind: "write", value: v, slices, bank: loc.bank, offset: loc.offset };
    state.msg = null;
    renderView();
  }

  function doRead() {
    if (state.quiz && !state.quiz.checked) return;
    const loc = locateAddress(state.addr, plan.chipWords, plan.rows);
    const slices = Array.from({ length: plan.cols }, (_, c) => state.mem[chipIndex(loc.bank, c)].get(loc.offset) ?? 0);
    const v = joinWord(slices, plan.chipWidth);
    state.lastOp = { kind: "read", value: v, slices, bank: loc.bank, offset: loc.offset };
    state.msg = null;
    renderView();
  }

  // ---------- drawing ----------
  function renderAddressBits(hideBank) {
    const T = plan.totalLines;
    const L = plan.chipLines;
    const bits = bin(state.addr, T).split("");
    const row = el("div", { style: { display: "flex", alignItems: "flex-end", whiteSpace: "nowrap" } });
    bits.forEach((b, i) => {
      const idx = T - 1 - i;
      const high = idx >= L;
      row.appendChild(el("div", { style: { display: "inline-flex", flexDirection: "column", alignItems: "center", marginRight: idx === L && plan.extraLines ? "10px" : "0" } }, [
        el("span", { style: { fontSize: "9px", color: COLORS.text3 }, text: `A${idx}` }),
        el("span", { style: { ...CELL_BASE, minWidth: "22px", height: "26px", background: high ? COLORS.lavender : COLORS.mint, border: `1.5px solid ${high ? COLORS.lavenderDeep : COLORS.mintDeep}` }, text: b }),
      ]));
    });
    const legend = el("div", { class: "small", style: { marginTop: "4px" } }, [
      plan.extraLines
        ? el("span", { html: `<span style="background:${COLORS.lavender};padding:1px 6px;border-radius:4px">${plan.extraLines} bit cao</span> A${plan.totalLines - 1}${plan.extraLines > 1 ? `…A${plan.chipLines}` : ""} chọn chip &nbsp; ` })
        : el("span", { text: "Một bank duy nhất, không cần bit chọn chip. " }),
      el("span", { html: `<span style="background:${COLORS.mint};padding:1px 6px;border-radius:4px">${plan.chipLines} bit thấp</span> A${plan.chipLines - 1}…A0 chọn ô trong chip (nối chung mọi chip)` }),
    ]);
    const loc = locateAddress(state.addr, plan.chipWords, plan.rows);
    const info = el("div", { class: "small", style: { marginTop: "4px", fontWeight: "600" }, html: hideBank
      ? `Địa chỉ 0x${hex(state.addr, addrHexLen())} = ${bin(state.addr, T)}₂ (hãy tự xác định bank!)`
      : `Địa chỉ 0x${hex(state.addr, addrHexLen())} → ${plan.rows > 1 ? `bank <b>${loc.bank}</b>, ` : ""}địa chỉ trong chip <b>0x${hex(loc.offset, hexDigits(plan.chipLines))}</b>` });
    return el("div", { style: { margin: "8px 0" } }, [scrollBox(row), legend, info]);
  }

  function renderSelectLogic(hide) {
    const loc = locateAddress(state.addr, plan.chipWords, plan.rows);
    const cs = chipSelects(state.addr, plan.chipWords, plan.rows);
    const pill = (k) => {
      const v = hide ? "?" : cs[k];
      return el("span", { style: { display: "inline-flex", alignItems: "center", margin: "2px 4px" } }, [
        el("span", { style: { fontSize: "12px", marginRight: "3px" }, html: sig("CS", true, k) + " =" }),
        bitCell(v, v === 0 ? { background: COLORS.successBg, border: `2px solid ${COLORS.success}` } : {}),
      ]);
    };
    const pills = el("div", { style: { display: "flex", flexWrap: "wrap", justifyContent: "center" } }, cs.map((_, k) => pill(k)));
    let title, explain;
    const hi = plan.extraLines;
    if (plan.rows === 1) {
      title = "Không cần giải mã";
      explain = `Chỉ có một bank nên ${sig("CS", true)} của mọi chip nối chung tín hiệu cho phép của hệ thống (luôn bằng 0 khi truy xuất).`;
    } else if (plan.rows === 2) {
      title = "Cổng NOT chọn bank";
      explain = `A${plan.chipLines} nối thẳng vào ${sig("CS", true, 0)} của bank 0 và qua cổng NOT vào ${sig("CS", true, 1)} của bank 1. A${plan.chipLines} = ${loc.bank} nên bank ${loc.bank} có ${sig("CS", true)} = 0.`;
    } else {
      title = `Decoder ${hi} → ${plan.rows}, ngõ ra tích cực thấp`;
      explain = `Các bit cao A${plan.totalLines - 1}${hi > 1 ? `…A${plan.chipLines}` : ""} = ${bin(loc.bank, hi)}₂ = ${loc.bank} vào decoder; chỉ ngõ ra ${sig("Y", true, loc.bank)} xuống 0, nối vào ${sig("CS", true)} của hàng chip tương ứng.`;
    }
    return el("div", { style: { margin: "8px 0", padding: "8px", borderRadius: "8px", background: COLORS.surface2 } }, [
      el("div", { class: "small", style: { fontWeight: "700", textAlign: "center" }, text: title }),
      pills,
      hide ? null : el("div", { class: "small text-2", style: { textAlign: "center" }, html: explain }),
    ]);
  }

  function renderChips(hide) {
    const loc = locateAddress(state.addr, plan.chipWords, plan.rows);
    const map = memoryMap(plan.chipWords, plan.rows);
    const grid = el("div", { style: { display: "inline-block", minWidth: "100%" } });
    // bus headers
    grid.appendChild(el("div", { class: "small", style: { whiteSpace: "nowrap", margin: "0 0 4px 0", padding: "3px 8px", borderRadius: "6px", background: COLORS.sky, textAlign: "center" }, html: `Bus địa chỉ chung A${plan.chipLines - 1}…A0 → mọi chip` }));
    for (let r = 0; r < plan.rows; r++) {
      const sel = !hide && r === loc.bank;
      const line = el("div", { style: { display: "flex", alignItems: "stretch", whiteSpace: "nowrap", marginBottom: "4px" } });
      line.appendChild(el("div", { class: "small", style: { width: "92px", flex: "0 0 auto", padding: "4px", fontWeight: "700" }, html: plan.rows > 1 ? `Bank ${r}<br><span style="font-weight:400;font-size:11px">${map[r].fromHex}…</span>` : "Bank 0" }));
      for (let c = 0; c < plan.cols; c++) {
        const lo = c * plan.chipWidth;
        const hi = lo + plan.chipWidth - 1;
        const stored = state.mem[chipIndex(r, c)].get(loc.offset) ?? 0;
        const active = sel;
        const csVal = hide ? "?" : r === loc.bank ? 0 : 1;
        const content = hide ? "?" : active ? bin(stored, plan.chipWidth) : "Z";
        line.appendChild(el("div", {
          style: {
            flex: "0 0 auto", minWidth: "112px", margin: "0 4px 0 0", padding: "6px 8px", borderRadius: "8px", boxSizing: "border-box",
            background: COL_COLORS[c % COL_COLORS.length],
            border: active ? `3px solid ${COLORS.success}` : `2px ${hide ? "solid" : "dashed"} ${COLORS.borderStrong}`,
            opacity: !hide && !active ? "0.65" : "1",
          },
        }, [
          el("div", { class: "small", style: { fontWeight: "700" }, text: `Chip ${r}.${c}` }),
          el("div", { style: { fontSize: "11px" }, text: `D${lo}…D${hi}` }),
          el("div", { style: { fontSize: "11px" }, html: `${sig("CS", true)} = ${csVal}` }),
          el("div", { style: { marginTop: "3px" } }, [
            hide ? bitCell("?", { minWidth: "40px" }) : active ? el("span", { style: { fontFamily: "monospace", fontWeight: "700" }, text: content }) : bitCell("Z", { minWidth: "28px" }),
          ]),
        ]));
      }
      grid.appendChild(line);
    }
    return scrollBox(grid);
  }

  function renderBus(hide) {
    const W = plan.totalWidth;
    const op = state.lastOp;
    let cells;
    let caption;
    if (hide || !op) {
      cells = Array(W).fill("Z");
      caption = "Bus dữ liệu chung đang ở Z (chưa ai lái). Bấm Ghi hoặc Đọc.";
    } else {
      cells = bin(op.value, W).split("").map(Number);
      caption = op.kind === "write"
        ? `Ghi: bên ngoài lái bus = 0x${hex(op.value, dataHexLen())}.`
        : `Đọc: các chip của bank ${op.bank} lái bus = 0x${hex(op.value, dataHexLen())}; các bank khác ở Z nên không xung đột.`;
    }
    const row = el("div", { style: { display: "flex", whiteSpace: "nowrap", alignItems: "flex-end" } });
    for (let i = 0; i < W; i++) {
      const idx = W - 1 - i;
      const col = Math.floor(idx / plan.chipWidth);
      row.appendChild(el("div", { style: { display: "inline-flex", flexDirection: "column", alignItems: "center", marginRight: idx % plan.chipWidth === 0 && idx > 0 ? "8px" : "0" } }, [
        el("span", { style: { fontSize: "9px", color: COLORS.text3 }, text: `D${idx}` }),
        bitCell(cells[i], { minWidth: "22px", height: "26px", boxShadow: `0 3px 0 ${COL_COLORS[col % COL_COLORS.length]}` }),
      ]));
    }
    return el("div", { style: { margin: "8px 0" } }, [
      el("div", { class: "small", style: { fontWeight: "600" }, text: `Bus dữ liệu D${W - 1}…D0 (dải màu = chip của cột tương ứng)` }),
      scrollBox(row),
      el("div", { class: "small text-2", text: caption }),
    ]);
  }

  function renderSlicesInfo() {
    const op = state.lastOp;
    if (!op) return null;
    const parts = op.slices.map((s, c) => `chip cột ${c} (D${c * plan.chipWidth}…D${c * plan.chipWidth + plan.chipWidth - 1}): ${bin(s, plan.chipWidth)}`);
    const where = `ô 0x${hex(op.offset, hexDigits(plan.chipLines))}${plan.rows > 1 ? ` của bank ${op.bank}` : ""}`;
    const joined = op.slices.slice().reverse().map((s) => bin(s, plan.chipWidth)).join(" | ");
    return statusBox(op.kind === "write"
      ? `Ghi 0x${hex(op.value, dataHexLen())} vào ${where}: ${parts.join("; ")}.`
      : `Đọc ${where}: ${parts.join("; ")}. Ghép lại (cột cao trước) ${joined} = 0x${hex(op.value, dataHexLen())}. (Ô chưa từng ghi được mô phỏng là 0.)`, "ok");
  }

  function renderMap(hide) {
    const map = memoryMap(plan.chipWords, plan.rows);
    const loc = locateAddress(state.addr, plan.chipWords, plan.rows);
    const wrap = el("div", { style: { margin: "8px 0" } }, [el("div", { class: "small", style: { fontWeight: "600", marginBottom: "3px" }, text: "Bản đồ bộ nhớ (bấm một bank để nhảy tới địa chỉ đầu bank)" })]);
    const col = el("div", { style: { display: "flex", flexDirection: "column", maxWidth: "340px" } });
    map.forEach((m) => {
      const sel = !hide && m.bank === loc.bank;
      col.appendChild(el("div", {
        style: {
          padding: "6px 10px", borderRadius: "6px", margin: "1px 0", fontFamily: "monospace", fontSize: "13px", cursor: state.quiz ? "default" : "pointer",
          background: sel ? COLORS.successBg : COLORS.surface2, border: `2px solid ${sel ? COLORS.success : COLORS.border}`,
        },
        title: "Nhảy tới địa chỉ đầu bank",
        onClick: () => { if (!state.quiz) setAddr(m.from); },
        text: `Bank ${m.bank}: ${m.fromHex} – ${m.toHex}`,
      }));
    });
    wrap.appendChild(col);
    return wrap;
  }

  function renderQuiz() {
    const wrap = el("div", { style: { margin: "10px 0", padding: "8px", borderRadius: "8px", border: `1.5px dashed ${COLORS.borderStrong}` } });
    if (plan.rows === 1) return null; // nothing to choose
    const q = state.quiz;
    if (!q) {
      wrap.appendChild(el("div", { class: "small", style: { textAlign: "center" } }, [
        "Chế độ đố: widget chọn một địa chỉ ngẫu nhiên, bạn đoán chip nào làm việc. ",
        pillButton("Đố tôi", startAnother, { primary: true }),
      ]));
      return wrap;
    }
    wrap.appendChild(el("div", { class: "small", style: { fontWeight: "700" }, text: `Địa chỉ 0x${hex(q.addr, addrHexLen())}: bank nào được chọn?` }));
    const bar = el("div", {});
    for (let b = 0; b < plan.rows; b++) {
      bar.appendChild(pillButton(`Bank ${b}`, () => { if (!q.checked) { q.bank = b; renderView(); } }, { active: q.bank === b, disabled: q.checked }));
    }
    wrap.appendChild(bar);
    const off = el("input", { type: "text", value: q.offsetText, size: String(hexDigits(plan.chipLines) + 1), disabled: q.checked || undefined, placeholder: "hex", style: { fontFamily: "monospace", padding: "4px 6px" } });
    off.addEventListener("input", () => { q.offsetText = off.value; });
    wrap.appendChild(el("div", { class: "small", style: { margin: "4px 0" } }, ["Địa chỉ trong chip (hex): 0x", off]));
    if (!q.checked) {
      wrap.appendChild(pillButton("Kiểm tra", () => {
        const loc = locateAddress(q.addr, plan.chipWords, plan.rows);
        const offVal = /^[0-9a-fA-F]+$/.test(q.offsetText.trim()) ? parseInt(q.offsetText.trim(), 16) : NaN;
        const bankOk = q.bank === loc.bank;
        const offOk = offVal === loc.offset;
        q.checked = true;
        q.result = { bankOk, offOk, loc };
        renderView();
      }, { primary: true, disabled: q.bank == null }));
      wrap.appendChild(pillButton("Thoát đố", endQuiz));
    } else {
      const { bankOk, offOk, loc } = q.result;
      const hi = plan.extraLines;
      wrap.appendChild(statusBox(
        `${bankOk ? "Bank đúng!" : `Bank chưa đúng: đáp án là bank ${loc.bank}.`} ${offOk ? "Địa chỉ trong chip đúng!" : `Địa chỉ trong chip phải là 0x${hex(loc.offset, hexDigits(plan.chipLines))}.`} ` +
        `Cách làm: ${hi} bit cao của ${bin(q.addr, plan.totalLines)}₂ là ${bin(loc.bank, hi)}₂ = ${loc.bank} nên chọn bank ${loc.bank}; ${plan.chipLines} bit thấp cho địa chỉ trong chip.`,
        bankOk && offOk ? "ok" : "bad"));
      wrap.appendChild(pillButton("Câu khác", startAnother));
      wrap.appendChild(pillButton("Thoát đố", endQuiz));
    }
    return wrap;
  }

  function startAnother() {
    const a = randInt(0, plan.totalWords - 1);
    state.quiz = { addr: a, bank: null, offsetText: "", checked: false, result: null };
    state.addr = a;
    state.lastOp = null;
    syncAddrInput();
    if (els.addrInput) els.addrInput.disabled = true;
    renderView();
  }
  function endQuiz() {
    state.quiz = null;
    if (els.addrInput) els.addrInput.disabled = false;
    renderView();
  }

  function renderView() {
    while (view.firstChild) view.removeChild(view.firstChild);
    const hide = !!(state.quiz && !state.quiz.checked);
    if (state.addrError) view.appendChild(statusBox(state.addrError, "warn"));
    if (state.msg) view.appendChild(statusBox(state.msg.html, state.msg.kind));
    view.appendChild(renderAddressBits(hide));
    view.appendChild(renderSelectLogic(hide));
    view.appendChild(renderChips(hide));
    view.appendChild(renderBus(hide));
    const info = hide ? null : renderSlicesInfo();
    if (info) view.appendChild(info);
    view.appendChild(renderMap(hide));
    const quiz = renderQuiz();
    if (quiz) view.appendChild(quiz);
  }

  setConfig(cfg);
  card.getPlan = () => plan;
  return card;
}
