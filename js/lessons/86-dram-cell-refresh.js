// Lesson 86: Tế bào DRAM và làm tươi bộ nhớ (C12-L7).
// Outline: docs/outlines/C12.md, section C12-L7. All widgets are local to this file.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { rcVoltage } from "../utils/rc-timing.js";
import { drawMosSwitch, drawCapacitor, drawGround } from "../utils/analog-svg.js";
import { svgText } from "../utils/waveform.js";

const RW = "R/" + ov("W"); // R/W̅ : 1 = đọc, 0 = ghi
const DIN = "D<sub>IN</sub>";
const DOUT = "D<sub>OUT</sub>";
const SVG_NS = "http://www.w3.org/2000/svg";

export default {
  id: "dram-cell-refresh",
  order: 86,
  title: "Tế bào DRAM và làm tươi bộ nhớ",
  subtitle: "Mỗi bit là một tụ điện nhỏ bị rò rỉ: phải “nạp lại” đều đặn để không quên.",
  objective:
    "Mô tả tế bào DRAM (1 transistor làm công tắc + 1 tụ); giải thích ghi 1, ghi 0, đọc theo " +
    "R/W̅ và đường hàng; giải thích vì sao đọc phá dữ liệu mà mạch phải ghi lại; giải thích vì sao phải làm tươi; " +
    "tính khoảng thời gian giữa hai lần làm tươi hàng ở chế độ phân tán; phân biệt làm tươi tập trung và phân tán.",
  render,
};

// ---------------------------------------------------------------------------
// Pure model (logic level). A cell is described by its charge level in 0..1
// (1 = full capacitor, 0 = empty). sense() is what the read circuit decides.
// ---------------------------------------------------------------------------
const TAU_MS = 40; // ASSUMPTION (illustration): the leak time constant of a charged cell, in ms.
const THRESHOLD = 0.5;

// Charge level after waiting dtMs. It is an RC-style exponential discharge:
// v = vTarget + (vStart - vTarget) * e^(-t / (R*C)), with R*C = tau and vTarget = 0.
function leak(level, dtMs) {
  return rcVoltage(dtMs / 1000, TAU_MS / 1000, 1, level, 0);
}

// What the read circuit decides: 1 above the threshold, 0 below, "?" if it sits exactly on it.
function sense(level) {
  if (Math.abs(level - THRESHOLD) < 1e-9) return "?";
  return level > THRESHOLD ? 1 : 0;
}

// One operation on one cell. restore = the "refresh line": after a read, write the bit back.
// out: 0/1/"?" for a read, "-" when the output buffer is disabled (write) or the row is off.
function cellOp(level, { row, rw, din, restore }) {
  if (!row) return { level, out: "-" };
  if (rw === 0) return { level: din ? 1 : 0, out: "-" };
  const bit = sense(level);
  if (restore && bit !== "?") return { level: bit ? 1 : 0, out: bit };
  // Charge sharing with the bit line: the cell no longer holds a clear 0 or 1.
  return { level: THRESHOLD, out: bit };
}

// Refresh one row: every cell is read and rewritten (a cell below the threshold becomes a clean 0).
function refreshRow(levels) {
  return levels.map((l) => {
    const s = sense(l);
    return s === "?" ? l : s ? 1 : 0;
  });
}

const distributedUs = (rows, periodMs) => (periodMs * 1000) / rows;
function burstInfo(rows, nsPerRow, periodMs) {
  const busyNs = rows * nsPerRow;
  return { busyUs: busyNs / 1000, pct: (busyNs / (periodMs * 1e6)) * 100 };
}

// Vietnamese number format: decimal comma, trailing zeros trimmed.
function fmt(x, d = 2) {
  return String(Number(x.toFixed(d))).replace(".", ",");
}
const pctText = (level) => fmt(level * 100, 1) + "%";
const showOut = (o) => (o === "-" ? "– (không ra)" : o === "?" ? "? (không phân biệt được)" : String(o));

// ---- Data for the worked examples (every number on screen comes from here) ----
const VD1 = { rows: 1024, ms: 8, us: distributedUs(1024, 8) };
const VD2A = { rows: 4096, ms: 64, us: distributedUs(4096, 64) };
const VD2B = { rows: 8192, ms: 64, us: distributedUs(8192, 64) };
const VD3 = { rows: 1024, ns: 50, ms: 8, ...burstInfo(1024, 50, 8) };
const WAIT_MS = 14;
const VD4 = (() => {
  const s = [{ what: "Ghi 1", level: cellOp(0, { row: 1, rw: 0, din: 1 }).level, out: "-" }];
  const wait = leak(s[0].level, WAIT_MS);
  s.push({ what: "Chờ " + WAIT_MS + " ms", level: wait, out: sense(wait) });
  const ref = cellOp(wait, { row: 1, rw: 1, restore: true });
  s.push({ what: "Làm tươi (đọc và ghi lại)", level: ref.level, out: ref.out });
  const w0 = cellOp(ref.level, { row: 1, rw: 0, din: 0 });
  s.push({ what: "Ghi 0", level: w0.level, out: "-" });
  const rd = cellOp(w0.level, { row: 1, rw: 1, restore: true });
  s.push({ what: "Đọc", level: rd.level, out: rd.out });
  return s;
})();
const VD5 = (() => {
  const a = cellOp(0, { row: 1, rw: 0, din: 1 });
  const r1 = cellOp(a.level, { row: 1, rw: 1, restore: false });
  const r2 = cellOp(r1.level, { row: 1, rw: 1, restore: false });
  const b = cellOp(a.level, { row: 1, rw: 1, restore: true });
  const b2 = cellOp(b.level, { row: 1, rw: 1, restore: true });
  return { a, r1, r2, b, b2 };
})();

// ---- Small presentation helpers (same look as lesson 82) ----
function exampleCard(title, { given, steps, result, check, mistake }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html: "<strong>Đề:</strong> " + given }),
    el("div", { style: { overflowX: "auto" } }, [
      el("ol", { style: { lineHeight: "1.7", paddingLeft: "20px" } }, steps.map(([a, b]) =>
        el("li", { html: a + "<br><span class='small text-3'>Vì sao hợp lệ: " + b + "</span>" }),
      )),
    ]),
    el("details", {}, [
      el("summary", { text: "Xem kết quả và kiểm tra", style: { cursor: "pointer", fontWeight: "600" } }),
      el("p", { html: "<strong>Kết quả:</strong> " + result }),
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
    ]),
  ]);
}

function tryCard(question, answer) {
  return el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
    el("strong", { text: "Tự thử: " }),
    el("span", { html: question }),
    el("details", { style: { marginTop: "6px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án (dự đoán trước khi mở)" }),
      el("div", { class: "small", style: { paddingTop: "6px" }, html: answer }),
    ]),
  ]);
}

function tableCard(head, rows, minWidth = "240px") {
  return el("div", { style: { overflowX: "auto", margin: "8px 0" } }, [
    el("table", { class: "tbl tbl-bordered", style: { minWidth } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c) => el("td", { style: { textAlign: "center" }, html: String(c) }))))),
    ]),
  ]);
}

function warn(title, html) {
  return el("div", { class: "alert alert-warning" }, [el("strong", { text: title + " " }), el("span", { html })]);
}

function note(title, html) {
  return el("div", { class: "alert alert-info" }, [el("strong", { text: title + " " }), el("span", { html })]);
}

const svgEl = (tag, attrs = {}) => {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};

// ---------------------------------------------------------------------------
// Schematic of one DRAM cell: bit line on top, MOSFET switch (gate = row line),
// capacitor to ground, and a gauge showing the charge level.
// opts: { row, level, lineVal (value on the bit line, null = nothing) }
// ---------------------------------------------------------------------------
function drawCellSvg({ row = 0, level = 1, lineVal = null } = {}) {
  const svg = svgEl("svg", { viewBox: "0 0 520 250", width: "100%", style: "max-width:560px;display:block;margin:0 auto" });
  const lineColor = lineVal === 1 ? COLORS.logic1 : lineVal === 0 ? COLORS.logic0 : COLORS.borderStrong;
  const wire = (x1, y1, x2, y2, color = COLORS.text, w = 2) =>
    svg.appendChild(svgEl("line", { x1, y1, x2, y2, stroke: color, "stroke-width": w, "stroke-linecap": "round" }));
  const label = (x, y, t, o = {}) => svgText(svg, x, y, t, { size: 12, fill: COLORS.text2, ...o });

  // Bit line (column).
  wire(60, 40, 480, 40, lineColor, 4);
  label(480, 26, "Đường bit", { anchor: "end", weight: "700", fill: COLORS.text });
  label(60, 26, lineVal === null ? "không có tín hiệu" : "mang bit " + lineVal, { anchor: "start" });

  // MOSFET switch.
  const mos = drawMosSwitch(svg, 270, 112, { type: "n", on: !!row, label: "MOSFET", showState: true });
  wire(mos.drain.x, mos.drain.y, mos.drain.x, 40, row ? COLORS.logic1 : COLORS.text);
  svg.appendChild(svgEl("circle", { cx: mos.drain.x, cy: 40, r: 4, fill: COLORS.text }));

  // Row line into the gate.
  const rowColor = row ? COLORS.peachDeep : COLORS.skyDeep;
  wire(40, mos.gate.y, mos.gate.x, mos.gate.y, rowColor, 3);
  label(40, mos.gate.y - 10, "Đường hàng = " + row, { anchor: "start", weight: "700", fill: COLORS.text });

  // Capacitor to ground.
  const cap = drawCapacitor(svg, mos.source.x, mos.source.y, mos.source.x, 200, "C");
  drawGround(svg, cap.b.x, cap.b.y);
  label(mos.source.x + 20, 172, "tụ (lưu bit)", { anchor: "start" });

  // Gauge: charge level of the capacitor.
  const gx = 380, gy = 120, gw = 34, gh = 90;
  svg.appendChild(svgEl("rect", { x: gx, y: gy, width: gw, height: gh, fill: COLORS.surface, stroke: COLORS.borderStrong, "stroke-width": 2, rx: 3 }));
  const sensed = sense(level);
  const fillColor = sensed === 1 ? COLORS.logic1 : sensed === 0 ? COLORS.logic0 : COLORS.logicX;
  const fh = Math.max(0, Math.min(1, level)) * gh;
  svg.appendChild(svgEl("rect", { x: gx, y: gy + gh - fh, width: gw, height: fh, fill: fillColor, opacity: 0.85 }));
  svg.appendChild(svgEl("line", { x1: gx - 6, y1: gy + gh / 2, x2: gx + gw + 6, y2: gy + gh / 2, stroke: COLORS.text, "stroke-width": 1.5, "stroke-dasharray": "4 3" }));
  label(gx + gw + 10, gy + gh / 2 + 4, "ngưỡng 50%", { anchor: "start", size: 11 });
  label(gx + gw / 2, gy - 8, "Mức nạp: " + pctText(level), { weight: "700", fill: COLORS.text });
  label(gx + gw / 2, gy + gh + 16, sensed === "?" ? "đọc ra: ?" : "đọc ra: " + sensed, { size: 11 });
  return svg;
}

// Static picture: where the refresh slots sit inside one refresh period (16 rows, not to scale).
function refreshStrips() {
  const slots = 48;
  const strip = (title, isRefresh) =>
    el("div", { style: { marginBottom: "10px" } }, [
      el("div", { class: "small", style: { fontWeight: "600", marginBottom: "4px" }, html: title }),
      el("div", { style: { display: "flex", border: `1.5px solid ${COLORS.borderStrong}`, borderRadius: "4px", overflow: "hidden", height: "26px" } },
        Array.from({ length: slots }, (_, i) =>
          el("div", { style: { flex: "1", background: isRefresh(i) ? COLORS.logic1 : COLORS.logic0Bg, borderRight: i < slots - 1 ? `1px solid ${COLORS.surface}` : "none" } })),
      ),
    ]);
  const legend = (color, text) =>
    el("span", { class: "small", style: { marginRight: "14px" } }, [
      el("span", { style: { display: "inline-block", width: "12px", height: "12px", background: color, marginRight: "4px", verticalAlign: "middle" } }),
      el("span", { text }),
    ]);
  return el("div", { class: "card", style: { padding: "12px", overflowX: "auto" } }, [
    el("div", { style: { minWidth: "300px" } }, [
      strip("Làm tươi tập trung: 16 hàng liền nhau, rồi mới đến đọc/ghi", (i) => i < 16),
      strip("Làm tươi phân tán: mỗi hàng chen vào giữa các lần đọc/ghi, cách đều nhau", (i) => i % 3 === 1),
      el("div", {}, [legend(COLORS.logic1, "làm tươi một hàng"), legend(COLORS.logic0Bg, "đọc/ghi của CPU")]),
      el("p", { class: "small text-3", style: { marginBottom: 0 }, text: "Hình minh họa một chu kỳ làm tươi, rút gọn còn 16 hàng và không theo tỉ lệ thời gian. Cả hai cách đều làm tươi đủ 16 hàng." }),
    ]),
  ]);
}

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Mô tả</strong> tế bào DRAM: một transistor làm công tắc cộng một tụ điện lưu bit." }),
        el("li", { html: "<strong>Giải thích</strong> thao tác ghi 0, ghi 1 và đọc theo " + RW + " và đường hàng; giải thích vì sao đọc phá dữ liệu mà mạch phải ghi lại." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao DRAM phải được làm tươi, và vì sao làm tươi chỉ cứu được bit còn đủ điện tích." }),
        el("li", { html: "<strong>Tính</strong> khoảng cách giữa hai lần làm tươi hàng ở chế độ phân tán, và thời gian bận ở chế độ tập trung." }),
        el("li", { html: "<strong>Phân biệt</strong> làm tươi tập trung (burst refresh) và làm tươi phân tán (distributed refresh)." }),
      ]),
      p("<span class='small text-2'>Bài này dạy ở mức logic và khối. Ta chỉ cần biết transistor ở đây là một công tắc; không tính toán điện áp bên trong.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: cái xô có lỗ rò",
      p("Bài 82 cho thấy SRAM nhớ bit bằng một vòng hai cổng NOT: còn điện là còn bit, nhưng mỗi tế bào tốn khoảng 6 transistor. Câu hỏi hôm nay: <strong>có cách nào nhớ 1 bit bằng ít linh kiện hơn nhiều không?</strong>"),
      el("h3", { text: "Phép ví von: cái xô nhỏ có lỗ rò" }),
      p("Hãy tưởng tượng mỗi bit là một <strong>cái xô nhỏ</strong>. Xô <strong>đầy nước</strong> nghĩa là bit 1; xô <strong>rỗng</strong> nghĩa là bit 0. Một cái xô rẻ và gọn hơn nhiều so với một cơ cấu khóa phức tạp, nên ta xếp được hàng tỉ xô trên một con chip."),
      p("Nhưng xô có một <strong>lỗ rò nhỏ</strong>. Xô đầy cứ cạn dần; sau một lúc nó chỉ còn lưng chừng, rồi gần như rỗng và ta không còn phân biệt được với xô rỗng thật. Xô rỗng thì không có gì để rò, nên xô 0 vẫn là 0."),
      p("Cách chữa: cứ vài mili giây, một người đi một vòng qua các xô. Xô nào còn <strong>khá đầy</strong> thì đổ đầy lại; xô nào gần rỗng thì coi như 0. Miễn là vòng đi đủ nhanh thì không xô 1 nào kịp cạn đến mức bị nhầm."),
      note("Trong mạch: ", "cái xô là một <strong>tụ điện</strong> (linh kiện chứa điện tích), nước là <strong>điện tích</strong>, lỗ rò là dòng rò rất nhỏ chảy qua chính linh kiện. “Đổ đầy lại” gọi là <strong>làm tươi</strong> (refresh)."),
      warn("Chỗ ví von khác thực tế:", "người đi vòng không “nhìn xem xô nào đầy” bằng mắt. Mạch thật <em>đọc</em> từng bit rồi <em>ghi lại</em> đúng bit đó, và làm cả một hàng cùng lúc. Ta sẽ thấy điều này ở phần sau."),
      p("<strong>Tóm ý:</strong> DRAM đổi sự đơn giản và rẻ lấy một nghĩa vụ: phải nạp lại điện tích đều đặn."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi",

      // ---- 3.1 MOSFET ----
      el("h3", { text: "3.1 MOSFET như một công tắc" }),
      p("<strong>MOSFET</strong> là một loại transistor có ba cực: <strong>cổng</strong> (gate, G), <strong>máng</strong> (drain, D) và <strong>nguồn</strong> (source, S). Ở mức logic, ta chỉ cần nhớ một luật (cho loại kênh n dùng ở đây):"),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "Cổng ở mức <strong>cao (1)</strong>: công tắc <strong>đóng</strong>, máng và nguồn nối với nhau, điện tích đi qua được." }),
        el("li", { html: "Cổng ở mức <strong>thấp (0)</strong>: công tắc <strong>mở</strong>, máng và nguồn bị tách rời." }),
      ]),
      p("Điểm hay: công tắc này được điều khiển bằng <em>tín hiệu điện</em> ở cổng, không cần ai bấm tay. (Nếu muốn xem kỹ hơn cách MOSFET xuất hiện trong cổng logic, đọc lại bài 76.)"),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Ví dụ nhanh: " }),
        el("span", { html: "máng nối với một đường mang bit, nguồn nối với một tụ. Điều gì xảy ra với tụ trong bốn tình huống?" }),
        tableCard(
          ["Cổng", "Bit trên đường", "Công tắc", "Tụ"],
          [
            [1, 1, "đóng", "được nạp đầy (thành 1)"],
            [1, 0, "đóng", "được xả hết (thành 0)"],
            [0, 1, "mở", "giữ nguyên, không bị đụng tới"],
            [0, 0, "mở", "giữ nguyên, không bị đụng tới"],
          ],
          "300px",
        ),
        el("p", { class: "small", style: { marginBottom: 0 }, html: "<strong>Kiểm tra:</strong> tụ chỉ đổi khi <em>cổng = 1</em>, và khi đó nó luôn “bắt chước” bit trên đường. Hai dòng cổng = 0 không phụ thuộc bit trên đường." }),
      ]),
      p("<strong>Tóm ý:</strong> MOSFET ở đây là công tắc do mức ở cổng điều khiển: cổng 1 đóng, cổng 0 mở."),

      // ---- 3.2 DRAM cell ----
      el("h3", { text: "3.2 Tế bào DRAM: 1 transistor và 1 tụ" }),
      p("Tế bào DRAM chỉ có <strong>hai linh kiện</strong> (còn gọi là tế bào <strong>1T1C</strong>: 1 transistor, 1 capacitor):"),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "Một <strong>tụ</strong> lưu bit. Quy ước: <strong>tụ có điện tích = 1</strong>, <strong>tụ không có điện tích = 0</strong>." }),
        el("li", { html: "Một <strong>MOSFET làm công tắc</strong>. Cổng của nó nối với <strong>đường hàng</strong> (row line); một cực nối với <strong>đường bit</strong> (bit line, đường dữ liệu chạy dọc theo cột); cực còn lại nối với tụ." }),
      ]),
      drawCellSvg({ row: 0, level: 1, lineVal: null }),
      p("Hình trên: <strong>đường hàng = 0</strong> nên công tắc mở, tụ bị cô lập và chỉ còn tự rò dần. Đường hàng = 1 mới nối tụ vào đường bit. Cột bên phải của hình là “thước đo” mức nạp của tụ; vạch đứt là ngưỡng 50%: trên ngưỡng thì đọc ra 1, dưới ngưỡng thì đọc ra 0."),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Ví dụ so sánh số linh kiện: " }),
        el("span", { html: "lưu 1 triệu bit. DRAM cần 1 triệu transistor + 1 triệu tụ (tổng 2 triệu linh kiện đơn giản). SRAM (bài 82, khoảng 6 transistor mỗi tế bào) cần khoảng 6 × 1 triệu = <strong>6 triệu transistor</strong>. <strong>Kiểm tra:</strong> 6 triệu so với 2 triệu, tức là SRAM cần nhiều gấp 3 lần linh kiện (và còn nhiều dây nối hơn). Đó là lý do một chip DRAM chứa được nhiều bit hơn." }),
      ]),
      p("<strong>Ưu điểm:</strong> rất đơn giản nên mật độ cao, rẻ. <strong>Nhược điểm:</strong> tụ bị rò nên phải <strong>làm tươi</strong> liên tục. SRAM thì không cần làm tươi vì vòng hai NOT tự giữ trạng thái."),
      p("<strong>Tóm ý:</strong> một bit DRAM = một tụ (điện tích = 1) + một công tắc MOSFET do đường hàng điều khiển; rẻ và đặc, nhưng phải làm tươi."),

      // ---- 3.3 Ghi, đọc ----
      el("h3", { text: "3.3 Ghi, đọc và ghi lại" }),
      p("Quanh tế bào có hai bộ đệm ba trạng thái (bài 83): <strong>bộ đệm vào</strong> đưa " + DIN + " lên đường bit, <strong>bộ đệm ra</strong> đưa bit đọc được ra " + DOUT + ". Tín hiệu <strong>" + RW + "</strong> chọn hướng: <strong>R/" + ov("W") + " = 1 là đọc, R/" + ov("W") + " = 0 là ghi</strong> (đọc thì R = 1; ghi thì " + ov("W") + " = 0, tức là W tích cực ở mức thấp)."),
      tableCard(
        ["Hàng", RW, "Đường ghi lại", "Chuyện xảy ra", DOUT],
        [
          ["0", "x", "x", "Công tắc mở, tụ cô lập (chỉ rò dần).", "không ra"],
          ["1", "0 (ghi)", "x", "Bộ đệm vào mở, bộ đệm ra cấm. " + DIN + " = 1 nạp tụ, " + DIN + " = 0 xả tụ.", "không ra"],
          ["1", "1 (đọc)", "0", "Bộ đệm ra mở. Tụ chia điện tích cho đường bit, mạch đo bit, tụ <strong>không còn giữ bit cũ</strong>.", "bit đã đọc"],
          ["1", "1 (đọc)", "1", "Như trên, rồi bit vừa đọc đi qua bộ đệm ghi lại vào tụ: <strong>bit được khôi phục</strong>.", "bit đã đọc"],
        ],
        "520px",
      ),
      p("Chữ <span class='mono'>x</span> nghĩa là giá trị nào cũng được. “Đường ghi lại” (còn gọi là đường làm tươi) cho phép bit vừa đọc được ghi ngược vào tụ."),
      el("h4", { text: "Vì sao đọc DRAM phá dữ liệu?" }),
      p("Tụ của tế bào rất nhỏ, còn đường bit dài và nối nhiều tế bào nên “chứa” nhiều điện tích hơn nhiều. Khi công tắc đóng để đọc, tụ nhỏ <strong>chia điện tích</strong> với đường bit lớn: giống như đổ một xô nhỏ vào một ống dài. Mạch đọc chỉ cần thấy mức trên đường bit nhích lên hay nhích xuống một chút để biết bit là 1 hay 0, nhưng <strong>tụ không còn đầy hay rỗng như trước</strong>. Ở mức tế bào, đọc đã phá bit."),
      p("Nên chip DRAM thật <strong>luôn ghi lại</strong> bit vừa đọc ngay trong lần đọc đó: người dùng thấy dữ liệu vẫn nguyên, vì mạch đã tự khôi phục. Bài 81 nói đọc không làm đổi nội dung ô: điều đó vẫn đúng ở mức chip, vì DRAM tự ghi lại ngay sau khi đọc (bên trong, đọc có đổi bit nhưng mạch khôi phục). Một lần đọc có ghi lại cũng chính là một lần <strong>làm tươi</strong> cho cả hàng đó."),
      warn("Nhầm lẫn hay gặp:", "đừng nhầm " + RW + ". Ở bài 82, tế bào SRAM dùng W/" + ov("R") + " (1 = ghi). Ở bài này " + RW + " có <strong>1 = đọc</strong>. Luôn xem tên tín hiệu và nhớ chữ nào có gạch trên."),
      p("Ba thao tác đầy đủ sẽ được chạy từng bước ở ví dụ 4 và 5. Trước đó, hãy xem vì sao ta bị buộc phải làm tươi."),
      p("<strong>Tóm ý:</strong> ghi = nạp hoặc xả tụ theo " + DIN + "; đọc = tụ chia điện tích với đường bit nên mất bit cũ, và mạch ghi lại để khôi phục."),

      // ---- 3.4 Rò rỉ và làm tươi ----
      el("h3", { text: "3.4 Rò rỉ điện tích và chu kỳ làm tươi" }),
      p("Điện tích trong tụ <strong>rò</strong> (leakage) dần qua chất cách điện không hoàn hảo, giống tụ xả qua một điện trở rất lớn (nếu bạn đã học các bài tùy chọn 77–79, đây là cùng hiện tượng nạp/xả RC). Mức nạp giảm theo công thức dạng mũ:"),
      el("div", { class: "card", style: { padding: "10px 14px", textAlign: "center" }, html: "mức nạp(t) = mức nạp ban đầu × e<sup>−t/τ</sup>" }),
      p("Trong đó <strong>t</strong> là thời gian đã chờ, <strong>τ</strong> (đọc “tau”) là <strong>hằng số thời gian</strong> của sự rò: τ càng lớn, tụ giữ điện tích càng lâu. <strong>e</strong> ≈ 2,718. Bài này dùng τ = " + TAU_MS + " ms làm <em>số minh họa</em>; chip thật rò chậm hơn và có nhiều biên an toàn."),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Ví dụ nhanh: " }),
        el("span", { html: "với τ = " + TAU_MS + " ms, tụ đầy (100%) sau t = τ = " + TAU_MS + " ms còn <strong>" + pctText(leak(1, TAU_MS)) + "</strong>; sau " + WAIT_MS + " ms còn <strong>" + pctText(leak(1, WAIT_MS)) + "</strong>. <strong>Kiểm tra:</strong> e<sup>−1</sup> ≈ 0,368 nên 36,8% là đúng; còn " + WAIT_MS + " ms ngắn hơn τ nên còn nhiều hơn 36,8% và hãy còn trên ngưỡng 50%." }),
      ]),
      p("Mạch đọc dùng <strong>ngưỡng 50%</strong>: trên 50% coi là 1, dưới 50% coi là 0. Khi tụ rò xuống dưới ngưỡng, bit 1 bị đọc nhầm thành 0 và <strong>không cứu lại được</strong>. Vì vậy ta phải đọc và nạp đầy lại <em>trước khi</em> mức nạp tụt dưới 50%. Khoảng thời gian tối đa giữa hai lần làm tươi một tế bào gọi là <strong>chu kỳ làm tươi</strong> (refresh period). Giáo trình nêu chu kỳ thường 8 đến 16 ms, có loại tới 100 ms; chip hiện đại thường quy định 64 ms."),
      p("Có hai điểm cần nhớ:"),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "Làm tươi thực chất chỉ <strong>bù điện tích cho tế bào lưu 1</strong>: tế bào lưu 0 không có điện tích để rò nên không cần bù. Nhưng mạch làm tươi không biết trước tế bào nào là 1, nên nó thực hiện cho <strong>mọi tế bào</strong>." }),
        el("li", { html: "Làm tươi chạy theo <strong>hàng</strong>: một lần cho đường hàng lên 1, cả hàng được đọc và ghi lại cùng lúc. Không ai làm tươi từng bit riêng lẻ." }),
      ]),
      p("<strong>Tóm ý:</strong> tụ rò theo hàm mũ; phải đọc và nạp lại cả hàng trước khi bit 1 tụt dưới ngưỡng 50%."),

      // ---- 3.5 Burst vs distributed ----
      el("h3", { text: "3.5 Làm tươi tập trung và làm tươi phân tán" }),
      p("Chip có <strong>nhiều hàng</strong> (hàng nghìn), mà mỗi hàng đều cần được làm tươi một lần trong mỗi chu kỳ. Có hai cách sắp xếp:"),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Làm tươi tập trung (burst refresh):</strong> làm tươi <em>tất cả hàng liên tiếp</em> một lượt. Trong lúc đó <strong>không đọc/ghi được</strong>." }),
        el("li", { html: "<strong>Làm tươi phân tán (distributed refresh):</strong> mỗi hàng được làm tươi <em>xen giữa</em> các chu kỳ đọc/ghi, các lần làm tươi cách đều nhau." }),
      ]),
      refreshStrips(),
      p("Với phân tán, khoảng cách giữa hai lần làm tươi hàng liên tiếp là:"),
      el("div", { class: "card", style: { padding: "10px 14px", textAlign: "center" }, html: "khoảng cách = chu kỳ làm tươi ÷ số hàng" }),
      p("Với tập trung, tổng thời gian chip bận trong mỗi chu kỳ là <strong>số hàng × thời gian làm tươi một hàng</strong>. Các ví dụ số nằm ở phần sau."),
      warn("Đừng nhầm thuật ngữ:", "“burst” ở bài 85 (SRAM đồng bộ) là đọc nhanh vài ô liên tiếp. “Làm tươi tập trung” (burst refresh) ở đây là làm tươi nhiều hàng liên tiếp. Hai thứ không liên quan gì với nhau, chỉ trùng tên tiếng Anh."),
      p("<strong>Tóm ý:</strong> tập trung = một khoảng bận dài; phân tán = nhiều khoảng bận cực ngắn, mỗi cái cách nhau chu kỳ ÷ số hàng."),

      // ---- Textbook cross-check ----
      el("div", { class: "card", style: { padding: "12px 14px", marginTop: "12px", borderLeft: `4px solid ${COLORS.lavenderDeep}` } }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình" }),
        el("ul", { class: "small", style: { lineHeight: "1.7", paddingLeft: "20px", marginBottom: 0 }, }, [
          el("li", { html: "Bảng so sánh các loại bộ nhớ ở phần Flash của giáo trình (Bảng 12-2) ghi DRAM là tế bào “1 transistor”. Đúng ra tế bào DRAM là <strong>1 transistor và 1 tụ</strong>. Bài này gọi là 1T1C; bảng ở bài sau vẫn giữ theo giáo trình và có ghi chú." }),
          el("li", { html: "Giáo trình gọi cách làm tươi dồn một lượt là “làm tươi tăng cường địa chỉ”; bài dùng tên <strong>làm tươi tập trung (burst refresh)</strong> để khỏi trùng với “burst” của SRAM đồng bộ." }),
          el("li", { html: "Giáo trình nêu chu kỳ làm tươi 8 đến 16 ms; thông số chip hiện đại thường là 64 ms. Phép chia “chu kỳ ÷ số hàng” không đổi, chỉ khác số." }),
        ]),
      ]),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      el("h3", { text: "4.1 Khoảng cách làm tươi phân tán" }),
      exampleCard("Ví dụ 1: chip " + VD1.rows + " hàng, chu kỳ " + VD1.ms + " ms", {
        given: "Chip có " + VD1.rows + " hàng, chu kỳ làm tươi " + VD1.ms + " ms, làm tươi phân tán. Mỗi hàng cách hàng kế tiếp bao lâu?",
        steps: [
          ["Đổi chu kỳ sang µs: " + VD1.ms + " ms = " + VD1.ms * 1000 + " µs.", "1 ms = 1000 µs, đổi trước để chia ra đơn vị µs cho gọn."],
          ["Mỗi hàng phải được làm tươi đúng một lần trong " + VD1.ms * 1000 + " µs, và các lần cách đều nhau, nên chia: " + VD1.ms * 1000 + " ÷ " + VD1.rows + " = <strong>" + fmt(VD1.us, 4) + " µs</strong>.", "Cách đều nghĩa là chia đều chu kỳ cho số hàng."],
        ],
        result: "Cứ " + fmt(VD1.us, 4) + " µs (làm tròn " + fmt(VD1.us, 1) + " µs) thì làm tươi một hàng.",
        check: "Nhân ngược: " + fmt(VD1.us, 4) + " µs × " + VD1.rows + " hàng = " + fmt(VD1.us * VD1.rows, 0) + " µs = " + VD1.ms + " ms. Khớp với chu kỳ.",
        mistake: "Quên đổi ms sang µs nên ra 0,0078 mà không biết đơn vị; hoặc chia cho số cột thay vì số hàng.",
      }),
      tryCard("Chip 2048 hàng, chu kỳ " + VD1.ms * 2 + " ms: khoảng cách phân tán bằng bao nhiêu?", fmt(distributedUs(2048, 16), 4) + " µs (16 000 ÷ 2048). Chu kỳ gấp đôi, số hàng gấp đôi nên kết quả bằng đúng ví dụ 1."),

      exampleCard("Ví dụ 2: số liệu của chip hiện đại", {
        given: "Chip có " + VD2A.rows + " hàng và chip có " + VD2B.rows + " hàng, cùng chu kỳ làm tươi " + VD2A.ms + " ms.",
        steps: [
          [VD2A.ms + " ms = " + VD2A.ms * 1000 + " µs.", "Đổi đơn vị như ví dụ 1."],
          ["Chip " + VD2A.rows + " hàng: " + VD2A.ms * 1000 + " ÷ " + VD2A.rows + " = <strong>" + fmt(VD2A.us, 4) + " µs</strong>.", "Chia đều chu kỳ cho số hàng."],
          ["Chip " + VD2B.rows + " hàng: " + VD2B.ms * 1000 + " ÷ " + VD2B.rows + " = <strong>" + fmt(VD2B.us, 4) + " µs</strong>.", "Số hàng gấp đôi nên khoảng cách giảm một nửa."],
        ],
        result: VD2A.rows + " hàng: " + fmt(VD2A.us, 3) + " µs; " + VD2B.rows + " hàng: " + fmt(VD2B.us, 4) + " µs.",
        check: "Nhân ngược: " + fmt(VD2A.us, 3) + " × " + VD2A.rows + " = " + fmt(VD2A.us * VD2A.rows, 0) + " µs; " + fmt(VD2B.us, 4) + " × " + VD2B.rows + " = " + fmt(VD2B.us * VD2B.rows, 0) + " µs. Cả hai bằng " + VD2A.ms * 1000 + " µs.",
        mistake: "Cho rằng chip lớn hơn thì khoảng cách dài hơn; thực tế nhiều hàng hơn thì phải làm tươi dày hơn.",
      }),
      p("<strong>Tóm ý:</strong> khoảng cách phân tán = chu kỳ ÷ số hàng; nhớ đổi ms sang µs."),

      el("h3", { text: "4.2 Thời gian bận khi làm tươi tập trung" }),
      exampleCard("Ví dụ 3: chip " + VD3.rows + " hàng, mỗi hàng mất " + VD3.ns + " ns", {
        given: "Giả định (số minh họa) mỗi lần làm tươi một hàng mất " + VD3.ns + " ns. Chip có " + VD3.rows + " hàng, chu kỳ " + VD3.ms + " ms, làm tươi tập trung. Chip bận bao lâu, chiếm bao nhiêu phần trăm?",
        steps: [
          ["Thời gian bận mỗi chu kỳ = " + VD3.rows + " × " + VD3.ns + " ns = " + VD3.rows * VD3.ns + " ns = <strong>" + fmt(VD3.busyUs, 1) + " µs</strong>.", "Tập trung làm tất cả hàng liên tiếp nên cộng thời gian của từng hàng."],
          ["Chu kỳ " + VD3.ms + " ms = " + VD3.ms * 1000 + " µs.", "Đổi sang cùng đơn vị với thời gian bận trước khi so sánh."],
          [fmt(VD3.busyUs, 1) + " µs ÷ " + VD3.ms * 1000 + " µs = " + fmt(VD3.pct / 100, 4) + " = <strong>" + fmt(VD3.pct, 2) + "%</strong>.", "Tỉ lệ thời gian bận trên tổng thời gian."],
        ],
        result: "Chip bận " + fmt(VD3.busyUs, 1) + " µs mỗi " + VD3.ms + " ms, chiếm " + fmt(VD3.pct, 2) + "% thời gian.",
        check: "Nhân ngược: " + fmt(VD3.pct, 2) + "% × " + VD3.ms * 1000 + " µs = " + fmt((VD3.pct / 100) * VD3.ms * 1000, 1) + " µs, đúng bằng thời gian bận. Tỉ lệ nhỏ, nhưng trong " + fmt(VD3.busyUs, 1) + " µs liền đó CPU <strong>không đọc/ghi được</strong>, phải chờ liên tục.",
        mistake: "Nghĩ rằng 0,64% nhỏ nên không có hại. Tổng thì nhỏ, nhưng đó là một khoảng chờ dài liền nhau, hệ thống cần phản hồi đều có thể bị khựng.",
      }),
      tryCard("Chip 2048 hàng, mỗi hàng 40 ns, chu kỳ 32 ms, làm tươi tập trung: bận bao lâu và chiếm bao nhiêu phần trăm?", (() => {
        const r = burstInfo(2048, 40, 32);
        return fmt(r.busyUs, 2) + " µs (2048 × 40 ns), chiếm " + fmt(r.pct, 3) + "% (81,92 µs ÷ 32 000 µs).";
      })()),
      p("<strong>Tóm ý:</strong> tập trung bận = số hàng × thời gian mỗi hàng; tỉ lệ nhỏ nhưng dồn thành một khoảng chờ dài."),

      el("h3", { text: "4.3 Cuộc đời của một tế bào" }),
      exampleCard("Ví dụ 4: ghi 1, chờ, làm tươi, ghi 0, đọc", {
        given: "Một tế bào đang rỗng. Với τ = " + TAU_MS + " ms (số minh họa), thực hiện lần lượt: ghi 1; chờ " + WAIT_MS + " ms; làm tươi; ghi 0; đọc. Theo dõi mức nạp ở mỗi bước.",
        steps: [
          ["Ghi 1: đường hàng = 1, " + RW + " = 0, " + DIN + " = 1. Tụ nạp đầy, mức nạp <strong>" + pctText(VD4[0].level) + "</strong>.", "Công tắc đóng, bộ đệm vào đưa 1 lên đường bit, tụ nạp theo đường bit."],
          ["Chờ " + WAIT_MS + " ms (đường hàng = 0): mức nạp = 100% × e<sup>−" + WAIT_MS + "/" + TAU_MS + "</sup> = <strong>" + pctText(VD4[1].level) + "</strong>. Mạch đọc thấy trên 50% nên vẫn hiểu là <strong>" + VD4[1].out + "</strong>.", "Công tắc mở, chỉ có sự rò làm tụ yếu dần; mức vẫn trên ngưỡng nên chưa mất bit."],
          ["Làm tươi: đường hàng = 1, " + RW + " = 1, đường ghi lại = 1. Mạch đọc được " + VD4[2].out + ", ghi lại: mức nạp về <strong>" + pctText(VD4[2].level) + "</strong>.", "Bit 1 còn đọc được, nên ghi lại nạp đầy tụ trở lại, kéo dài thêm một chu kỳ."],
          ["Ghi 0: " + RW + " = 0, " + DIN + " = 0. Tụ xả hết, mức nạp <strong>" + pctText(VD4[3].level) + "</strong>.", "Công tắc đóng, bộ đệm vào đưa 0 lên đường bit, tụ xả theo đường bit."],
          ["Đọc: " + RW + " = 1. Mức 0% dưới ngưỡng nên đọc ra <strong>" + VD4[4].out + "</strong>, và ghi lại 0 nên mức nạp vẫn " + pctText(VD4[4].level) + ".", "Mạch đọc so với ngưỡng 50%; ghi lại cùng bit nên tế bào không đổi."],
        ],
        result: "Mức nạp theo từng bước: " + VD4.map((s) => pctText(s.level)).join(" → ") + ". Hai lần đọc ra " + VD4[1].out + " và " + VD4[4].out + ".",
        check: "Bit 1 sống sót nhờ làm tươi khi mức còn " + pctText(VD4[1].level) + " (trên 50%). Bit 0 chưa bao giờ cần làm tươi vì tụ rỗng không có gì để rò.",
        mistake: "Nghĩ rằng chờ " + WAIT_MS + " ms đã làm bit 1 thành 0. Chỉ khi mức nạp tụt dưới 50% bit mới bị đọc sai.",
      }),
      tryCard("Cùng tế bào đã ghi 1 nhưng chờ " + 28 + " ms rồi mới làm tươi. Kết quả?", (() => {
        const l = leak(1, 28);
        return "Mức nạp = e<sup>−28/40</sup> = " + pctText(l) + ", <strong>dưới 50%</strong> nên đọc ra " + sense(l) + ". Bit 1 đã mất; làm tươi lúc này chỉ ghi lại số 0 sai. Điều quan trọng là làm tươi phải <em>kịp lúc</em>.";
      })()),

      exampleCard("Ví dụ 5: vì sao đọc phải ghi lại", {
        given: "Tế bào vừa được ghi 1 (mức nạp 100%). Thử đọc hai lần liên tiếp trong hai trường hợp: mạch KHÔNG ghi lại, và mạch CÓ ghi lại (như chip thật).",
        steps: [
          ["Không ghi lại, lần đọc 1: tụ chia điện tích với đường bit. Mạch kịp đo ra <strong>" + VD5.r1.out + "</strong> (đúng), nhưng mức nạp rơi về <strong>" + pctText(VD5.r1.level) + "</strong>.", "Mạch đo thấy mức đường bit nhích lên nên biết bit là 1, nhưng lượng điện tích đã bị chia ra."],
          ["Không ghi lại, lần đọc 2: mức " + pctText(VD5.r1.level) + " đúng bằng ngưỡng nên mạch đọc ra <strong>" + showOut(VD5.r2.out) + "</strong>.", "Tụ không còn lệch về phía nào, mạch không có cơ sở để quyết định: dữ liệu đã bị phá."],
          ["Có ghi lại, lần đọc 1: đọc ra " + VD5.b.out + " và ghi lại 1, mức nạp về <strong>" + pctText(VD5.b.level) + "</strong>.", "Bit đã đọc được đưa ngược vào tụ, khôi phục điện tích như ban đầu."],
          ["Có ghi lại, lần đọc 2: đọc ra <strong>" + VD5.b2.out + "</strong>, mức nạp vẫn " + pctText(VD5.b2.level) + ".", "Vì sau mỗi lần đọc tụ đã đầy lại, đọc bao nhiêu lần cũng như nhau."],
        ],
        result: "Không ghi lại: " + VD5.r1.out + " rồi “?” (dữ liệu bị phá). Có ghi lại: " + VD5.b.out + " rồi " + VD5.b2.out + " (dữ liệu bền).",
        check: "Chỉ khác nhau ở đường ghi lại. Chip DRAM thật luôn bật bước ghi lại sau mỗi lần đọc, vì thế người dùng không thấy dữ liệu bị phá.",
        mistake: "Nghĩ đọc DRAM giống đọc SRAM (không đổi gì). Ở mức tế bào, đọc DRAM <em>có</em> phá bit; chỉ là mạch tự ghi lại.",
      }),
      p("Mô hình ở đây đơn giản hoá: chip thật dùng mạch khuếch đại để phân biệt chênh lệch rất nhỏ trên đường bit. Ý chính vẫn là: đọc làm mất bit cũ, ghi lại thì khôi phục."),
      p("<strong>Tóm ý:</strong> bit 1 sống được nhờ làm tươi kịp lúc; đọc DRAM luôn đi kèm ghi lại."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác",
      el("h3", { text: "A. Một tế bào DRAM" }),
      p("Đặt đường hàng, " + RW + ", " + DIN + " và đường ghi lại, rồi chọn <strong>dự đoán</strong> trạng thái đọc ra của tụ <em>sau</em> thao tác. Bấm “Thực hiện” để xem kết quả. Nút “Chờ " + WAIT_MS + " ms” cho tụ rò dần (đường hàng = 0)."),
      p("<strong>Thử:</strong> (1) ghi 1; (2) đặt đường ghi lại = 0, đọc hai lần liên tiếp và xem điều gì xảy ra; (3) ghi 1 lại, chờ vài lần rồi đọc với đường ghi lại = 1. Khi nào bit 1 bị mất?"),
      dramCellWidget(),

      el("h3", { text: "B. Một hàng 8 tế bào bị rò rỉ" }),
      p("Hàng gồm 8 tế bào. Mỗi cột là mức nạp của một tụ (cam = đang đọc ra 1, xanh = đọc ra 0, vạch đen = ngưỡng 50%). Bấm các nút bit để chọn dữ liệu rồi “Ghi hàng”, sau đó “Chạy” (1 ms mô phỏng mỗi nhịp). Bit nào mất sẽ bị viền đỏ."),
      p("<strong>Dự đoán trước:</strong> với τ = " + TAU_MS + " ms, tự làm tươi mỗi 16 ms thì bit 1 có sống không? Mỗi 32 ms thì sao? Hãy chọn rồi chạy để kiểm tra."),
      el("details", { style: { margin: "6px 0" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Gợi ý cách tính" }),
        el("div", { class: "small", style: { paddingTop: "6px" }, html: "Mức yếu nhất của bit 1 ngay trước lần làm tươi là e<sup>−T/" + TAU_MS + "</sup>: T = 16 ms được " + pctText(leak(1, 16)) + " (trên 50%, sống); T = 32 ms được " + pctText(leak(1, 32)) + " (dưới 50%, mất)." }),
      ]),
      leakyRowWidget(),

      el("h3", { text: "C. Máy tính làm tươi" }),
      p("Nhập số hàng, chu kỳ làm tươi và thời gian làm tươi một hàng để xem khoảng cách phân tán và thời gian bận của kiểu tập trung. Giá trị mặc định chính là ví dụ 1 và ví dụ 3."),
      refreshCalc(),
      p("<strong>Tóm ý:</strong> A cho thấy đọc phá bit và vai trò ghi lại; B cho thấy rò rỉ và chọn chu kỳ; C cho thấy khoảng cách làm tươi thay đổi theo số hàng."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("dram-cell-refresh", [
      {
        prompt: "Bộ nhớ DRAM phải có chu kỳ nào?",
        options: [{ label: "Chu kỳ làm tươi" }, { label: "Chu kỳ thay thế" }, { label: "Chu kỳ cho phép" }, { label: "Chu kỳ lập trình" }],
        answer: 0,
        hint: "Tụ trong tế bào DRAM bị gì theo thời gian?",
        explanation: "Tụ rò điện tích nên DRAM phải được làm tươi định kỳ. Chu kỳ lập trình là của PROM/EPROM; hai loại kia không phải khái niệm của bộ nhớ này.",
      },
      {
        prompt: "Tế bào DRAM gồm:",
        options: [{ label: "Hai bộ đảo nối chéo" }, { label: "1 transistor và 1 tụ" }, { label: "1 cầu chì" }, { label: "1 transistor cổng nổi" }],
        answer: 1,
        hint: "Nhớ lại ví dụ cái xô và công tắc.",
        explanation: "DRAM: 1 transistor làm công tắc và 1 tụ lưu bit. Hai bộ đảo nối chéo là SRAM, cầu chì là PROM, transistor cổng nổi là EPROM/Flash.",
      },
      {
        prompt: "Chip 2048 hàng, chu kỳ làm tươi 32 ms, làm tươi phân tán. Hai lần làm tươi hàng liên tiếp cách nhau?",
        options: [{ label: "32 µs" }, { label: fmt(distributedUs(2048, 32), 3) + " µs" }, { label: "64 µs" }, { label: "7,8 µs" }],
        answer: 1,
        hint: "Chia chu kỳ cho số hàng, và đổi ms sang µs.",
        explanation: "32 ms = 32 000 µs; 32 000 ÷ 2048 = " + fmt(distributedUs(2048, 32), 3) + " µs. “32 µs” là quên chia cho số hàng, “7,8 µs” là số của chip 1024 hàng / 8 ms.",
      },
      {
        prompt: "Muốn ghi dữ liệu vào tế bào DRAM thì cần " + RW + " bằng:",
        options: [{ label: "0 (thấp)" }, { label: "1 (cao)" }, { label: "Z (tổng trở cao)" }, { label: "Giá trị nào cũng được" }],
        answer: 0,
        hint: "Ở " + RW + ", chữ nào đại diện cho đọc?",
        explanation: RW + " = 1 là đọc (R), " + RW + " = 0 là ghi (W tích cực mức thấp). Z không phải mức điều khiển của chân này.",
      },
      {
        prompt: "Vì sao chip DRAM luôn ghi lại bit ngay sau khi đọc?",
        options: [
          { label: "Để đọc được nhanh hơn lần sau" },
          { label: "Vì tụ không giữ được điện áp khi có dòng rò" },
          { label: "Vì đọc làm tụ chia điện tích với đường bit nên mất bit cũ" },
          { label: "Vì SRAM cũng phải làm vậy" },
        ],
        answer: 2,
        hint: "Tụ của tế bào rất nhỏ so với đường bit mà nó được nối vào.",
        explanation: "Khi công tắc đóng để đọc, tụ chia điện tích với đường bit nên không còn giữ mức đầy hoặc rỗng. Mạch phải ghi lại để khôi phục. Rò rỉ là lý do của làm tươi chứ không phải của ghi lại sau đọc. SRAM không có vấn đề này.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Tự làm trước, mở gợi ý khi cần, chỉ mở đáp án để kiểm tra. Nhớ đổi ms sang µs."),
      exercise(
        "Bài 1 (dễ): khoảng cách phân tán",
        "Chip có 512 hàng, chu kỳ làm tươi 8 ms, làm tươi phân tán. Khoảng cách giữa hai lần làm tươi là bao nhiêu?",
        ["Chu kỳ đổi sang µs là bao nhiêu?"],
        "8 ms = 8000 µs; 8000 ÷ 512 = <strong>" + fmt(distributedUs(512, 8), 3) + " µs</strong>. Kiểm tra: " + fmt(distributedUs(512, 8), 3) + " × 512 = 8000 µs.",
      ),
      exercise(
        "Bài 2 (vừa): làm tươi tập trung",
        "Chip có 4096 hàng, mỗi hàng làm tươi mất 60 ns, chu kỳ 64 ms. Làm tươi tập trung chiếm bao nhiêu thời gian mỗi chu kỳ và bao nhiêu phần trăm?",
        ["Thời gian bận = số hàng × thời gian mỗi hàng.", "Đổi chu kỳ sang cùng đơn vị rồi chia."],
        (() => {
          const r = burstInfo(4096, 60, 64);
          return "4096 × 60 ns = 245 760 ns = <strong>" + fmt(r.busyUs, 2) + " µs</strong>. Chu kỳ 64 ms = 64 000 µs; " + fmt(r.busyUs, 2) + " ÷ 64 000 = <strong>" + fmt(r.pct, 3) + "%</strong>.";
        })(),
      ),
      exercise(
        "Bài 3 (vừa): chỉ cần bù cho bit 1",
        "Vì sao làm tươi chỉ thật sự cần thiết để cứu các tế bào lưu 1?",
        ["Tế bào lưu 0 có điện tích không?", "Cái gì bị rò đi?"],
        "Tế bào lưu 0 có tụ rỗng, không có điện tích để rò; rò rỉ chỉ làm bit 1 yếu dần. Vì vậy bit 0 vẫn là 0. (Mô hình đơn giản hoá của bài; mạch vẫn làm tươi cả hàng vì không biết trước bit nào là 1.)",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời): tập trung và phân tán",
        "So sánh làm tươi tập trung và phân tán: ưu, nhược của mỗi cách khi hệ thống cần phản hồi nhanh và đều đặn.",
        ["Trong lúc làm tươi tập trung, CPU có đọc/ghi được không?", "Làm tươi phân tán cắt thời gian chờ thành những phần như thế nào?"],
        "Tập trung: đơn giản nhưng gây một khoảng “đứng” dài (CPU phải chờ suốt thời gian làm tươi hết các hàng). Phân tán: mỗi lần làm tươi chỉ một hàng nên mỗi lần chờ rất ngắn, phản hồi đều đặn hơn, phù hợp hệ cần phản hồi đều; nhược điểm là phải điều phối làm tươi chen vào giữa mọi thao tác.",
      ),
      exercise(
        "Bài 5 (giải thích bằng lời): đọc và làm tươi",
        "Vì sao nói mỗi lần đọc một hàng DRAM cũng chính là một lần làm tươi cho hàng đó?",
        ["Đọc DRAM luôn đi kèm bước nào?", "Bước đó làm gì với điện tích của tụ?"],
        "Khi đọc, mạch ghi lại bit vừa đọc vào từng tụ của hàng. Việc ghi lại nạp đầy các tụ đang lưu 1, đúng việc làm tươi cần làm. Hàng được chọn cùng lúc nên cả hàng được làm tươi.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section("Tóm tắt", summary(null, [
      "Tế bào DRAM = <strong>1 transistor (công tắc) + 1 tụ</strong>; tụ có điện tích là 1, không có là 0. Đơn giản nên rẻ và đặc.",
      "Ghi: " + RW + " = 0, đường hàng = 1, " + DIN + " nạp hoặc xả tụ. Đọc: " + RW + " = 1; đọc phá bit cũ nên mạch <strong>tự ghi lại</strong>.",
      "Tụ <strong>rò rỉ</strong> theo hàm mũ, nên phải làm tươi cả hàng mỗi 8 đến 16 ms (giáo trình) trước khi bit 1 xuống dưới ngưỡng 50%. DRAM vẫn bay hơi: mất điện là mất.",
      "<strong>Tập trung</strong>: làm tươi mọi hàng liền nhau (CPU phải chờ một khoảng dài). <strong>Phân tán</strong>: xen vào giữa, khoảng cách = chu kỳ ÷ số hàng.",
      "Tiếp theo (bài 87): DRAM rất lớn, nên địa chỉ được gửi hai lần (hàng rồi cột) qua cùng một bộ chân, với tín hiệu RAS và CAS.",
    ])),
  );
}

// ---------------------------------------------------------------------------
// Widget A: one DRAM cell (schematic + controls + prediction).
// ---------------------------------------------------------------------------
function dramCellWidget() {
  const state = { level: 0, row: 0, rw: 0, din: 0, restore: 1, pred: null, log: [], msg: "", msgKind: "info", line: null };
  const card = el("div", { class: "card", style: { padding: "12px" } });

  const toggleRow = (labelText, key, opts) =>
    el("div", { style: { display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" } }, [
      el("span", { class: "small", style: { minWidth: "110px", fontWeight: "600" }, html: labelText }),
      ...opts.map(([text, val]) =>
        el("button", {
          class: state[key] === val ? "btn btn-primary" : "btn",
          html: text,
          onclick: () => { state[key] = val; draw(); },
        })),
    ]);

  const predText = (v) => (v === "?" ? "?" : String(v));

  function apply(kind) {
    const before = state.level;
    let ctl;
    let res;
    if (kind === "wait") {
      ctl = { desc: "Chờ " + WAIT_MS + " ms", row: 0 };
      res = { level: leak(before, WAIT_MS), out: "-" };
      state.line = null;
    } else {
      ctl = { desc: "", row: state.row, rw: state.rw, din: state.din, restore: state.restore };
      res = cellOp(before, ctl);
      state.line = !state.row ? null : state.rw === 0 ? state.din : res.out === "?" ? null : res.out;
    }
    state.level = res.level;
    const now = sense(res.level);
    const hasPred = state.pred !== null;
    const ok = hasPred ? state.pred === now : null;
    const why = kind === "wait"
      ? "Tụ rò: " + pctText(before) + " → " + pctText(res.level) + "."
      : !state.row
        ? "Đường hàng = 0 nên công tắc mở, tụ không bị đụng tới."
        : state.rw === 0
          ? "Ghi: tụ " + (state.din ? "nạp đầy" : "xả hết") + " theo " + DIN + "."
          : state.restore
            ? "Đọc có ghi lại: bit đọc được " + res.out + " được ghi ngược vào tụ."
            : "Đọc không ghi lại: tụ đã chia điện tích với đường bit nên rơi về " + pctText(res.level) + ".";
    state.log.unshift({
      desc: kind === "wait" ? ctl.desc : state.row ? (state.rw === 0 ? "Ghi " + state.din : "Đọc" + (state.restore ? " + ghi lại" : "")) : "Hàng = 0",
      before, after: res.level, out: res.out,
    });
    state.log = state.log.slice(0, 6);
    if (hasPred) {
      state.msg = (ok ? "Đúng. " : "Chưa đúng: bạn đoán " + predText(state.pred) + " nhưng tụ đọc ra " + predText(now) + ". ") + why;
      state.msgKind = ok ? "success" : "warning";
    } else {
      state.msg = why + " Lần sau hãy thử dự đoán trước.";
      state.msgKind = "info";
    }
    state.pred = null;
    draw();
  }

  function draw() {
    card.innerHTML = "";
    card.appendChild(drawCellSvg({ row: state.row, level: state.level, lineVal: state.line }));
    card.appendChild(el("div", { style: { display: "flex", flexDirection: "column", gap: "8px", marginTop: "10px" } }, [
      toggleRow("Đường hàng", "row", [["0 (công tắc mở)", 0], ["1 (công tắc đóng)", 1]]),
      toggleRow(RW, "rw", [["0 ghi", 0], ["1 đọc", 1]]),
      toggleRow(DIN, "din", [["0", 0], ["1", 1]]),
      toggleRow("Đường ghi lại", "restore", [["0 (tắt)", 0], ["1 (bật)", 1]]),
      toggleRow("Dự đoán: tụ đọc ra", "pred", [["0", 0], ["1", 1], ["?", "?"]]),
      el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap" } }, [
        el("button", { class: "btn btn-primary", text: "Thực hiện", onclick: () => apply("op") }),
        el("button", { class: "btn", text: "Chờ " + WAIT_MS + " ms", onclick: () => apply("wait") }),
        el("button", { class: "btn", text: "Đặt lại (tụ rỗng)", onclick: () => { state.level = 0; state.log = []; state.msg = ""; state.pred = null; state.line = null; draw(); } }),
      ]),
    ]));
    if (state.msg) card.appendChild(el("div", { class: "alert alert-" + state.msgKind, style: { marginTop: "10px" }, html: state.msg }));
    if (state.log.length) {
      card.appendChild(tableCard(
        ["Thao tác", "Mức nạp trước", "Mức nạp sau", "Đọc ra"],
        state.log.map((l) => [l.desc, pctText(l.before), pctText(l.after), l.out === "-" ? "–" : l.out]),
        "320px",
      ));
    }
  }
  draw();
  return card;
}

// ---------------------------------------------------------------------------
// Widget B: a row of 8 leaking cells with a simulated clock and optional auto refresh.
// ---------------------------------------------------------------------------
function leakyRowWidget() {
  const N = 8;
  const state = {
    bits: [1, 0, 1, 1, 0, 1, 0, 1], // pending pattern (before "Ghi hàng")
    stored: [1, 0, 1, 1, 0, 1, 0, 1], // what the row is supposed to hold
    levels: [1, 0, 1, 1, 0, 1, 0, 1],
    t: 0,
    since: 0,
    auto: 0,
    running: false,
    hist: [{ t: 0, lv: 1 }],
    msg: "",
    msgKind: "info",
  };
  let timer = null;
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const view = el("div");
  const bitsHost = el("div", { style: { display: "flex", gap: "4px", flexWrap: "wrap", alignItems: "center" } });
  const runBtn = el("button", { class: "btn btn-primary", text: "Chạy" });

  const tracked = () => state.stored.findIndex((b) => b === 1);
  const errors = () => state.levels.filter((l, i) => sense(l) !== state.stored[i]).length;

  function stop() {
    state.running = false;
    if (timer) clearInterval(timer);
    timer = null;
    runBtn.textContent = "Chạy";
  }

  function pushHist() {
    const k = tracked();
    if (k < 0) return;
    state.hist.push({ t: state.t, lv: state.levels[k] });
    if (state.hist.length > 140) state.hist.shift();
  }

  function doRefresh(manual) {
    const before = errors();
    state.levels = refreshRow(state.levels);
    state.since = 0;
    if (manual) {
      state.msg = "Đã làm tươi cả hàng." + (before ? " " + before + " bit đã mất từ trước nên không cứu lại được." : "");
      state.msgKind = before ? "warning" : "success";
    }
  }

  function advance(ms) {
    for (let i = 0; i < ms; i++) {
      state.levels = state.levels.map((l) => leak(l, 1));
      state.t += 1;
      state.since += 1;
      if (state.auto && state.since >= state.auto) doRefresh(false);
      pushHist();
    }
    const e = errors();
    if (e) {
      state.msg = e + " bit đã bị đọc sai (viền đỏ): tụ tụt dưới ngưỡng 50% trước khi được làm tươi, làm tươi muộn cũng không cứu lại được.";
      state.msgKind = "error";
    } else if (state.auto) {
      state.msg = "Tự làm tươi mỗi " + state.auto + " ms: tế bào 1 yếu nhất còn " + pctText(leak(1, state.auto)) + " trước mỗi lần làm tươi.";
      state.msgKind = "success";
    }
  }

  function tick() {
    if (!card.isConnected) { stop(); return; }
    advance(1);
    renderView();
  }

  function toggleRun() {
    if (state.running) { stop(); renderView(); return; }
    state.running = true;
    runBtn.textContent = "Dừng";
    timer = setInterval(tick, 70);
  }

  function writeRow() {
    state.stored = state.bits.slice();
    state.levels = state.bits.map((b) => (b ? 1 : 0));
    state.since = 0;
    state.hist = [{ t: state.t, lv: 1 }];
    state.msg = "Đã ghi hàng: " + state.bits.join("") + ".";
    state.msgKind = "info";
    renderView();
  }

  function sparkline() {
    const k = tracked();
    const svg = svgEl("svg", { viewBox: "0 0 540 150", width: "100%", style: "max-width:600px;display:block;margin:8px auto 0" });
    const x0 = 40, w = 480, y0 = 12, h = 100;
    svg.appendChild(svgEl("rect", { x: x0, y: y0, width: w, height: h, fill: COLORS.surface, stroke: COLORS.borderStrong }));
    svg.appendChild(svgEl("line", { x1: x0, y1: y0 + h / 2, x2: x0 + w, y2: y0 + h / 2, stroke: COLORS.text, "stroke-dasharray": "5 4" }));
    svgText(svg, x0 - 4, y0 + 8, "100%", { anchor: "end", size: 10, fill: COLORS.text3 });
    svgText(svg, x0 - 4, y0 + h / 2 + 3, "50%", { anchor: "end", size: 10, fill: COLORS.text3 });
    svgText(svg, x0 - 4, y0 + h, "0%", { anchor: "end", size: 10, fill: COLORS.text3 });
    if (k < 0 || state.hist.length < 2) {
      svgText(svg, x0 + w / 2, y0 + h / 2 - 10, k < 0 ? "Hàng không có bit 1 nào để theo dõi" : "Bấm “Chạy” để vẽ đường", { size: 12, fill: COLORS.text3 });
    } else {
      const span = 128;
      const ws = Math.max(state.hist[0].t, state.t - span);
      const pts = state.hist
        .filter((q) => q.t >= ws)
        .map((q) => `${(x0 + ((q.t - ws) / span) * w).toFixed(1)},${(y0 + h - q.lv * h).toFixed(1)}`)
        .join(" ");
      svg.appendChild(svgEl("polyline", { points: pts, fill: "none", stroke: COLORS.logic1, "stroke-width": 2.5, "stroke-linejoin": "round" }));
    }
    svgText(svg, x0 + w / 2, y0 + h + 22, "thời gian mô phỏng (ms) →   đường cam: mức nạp của một tế bào lưu 1", { size: 11, fill: COLORS.text2 });
    return svg;
  }

  function renderView() {
    view.innerHTML = "";
    const bars = el("div", { style: { display: "flex", gap: "6px", justifyContent: "center", overflowX: "auto", paddingBottom: "4px" } },
      state.levels.map((l, i) => {
        const s = sense(l);
        const bad = s !== state.stored[i];
        const color = s === 1 ? COLORS.logic1 : COLORS.logic0;
        return el("div", { style: { width: "44px", flex: "0 0 44px", textAlign: "center" } }, [
          el("div", { class: "small text-3", html: "D<sub>" + (N - 1 - i) + "</sub>" }),
          el("div", { style: { position: "relative", height: "90px", border: `2px solid ${bad ? COLORS.error : COLORS.borderStrong}`, background: bad ? COLORS.errorBg : COLORS.surface, borderRadius: "4px", overflow: "hidden" } }, [
            el("div", { style: { position: "absolute", left: 0, right: 0, bottom: 0, height: (Math.max(0, Math.min(1, l)) * 100).toFixed(1) + "%", background: color, opacity: "0.85" } }),
            el("div", { style: { position: "absolute", left: 0, right: 0, top: "50%", borderTop: `2px dashed ${COLORS.text}` } }),
          ]),
          el("div", { class: "small", html: "ghi " + state.stored[i] }),
          el("div", { class: "small", style: { fontWeight: "700", color: bad ? COLORS.roseDeep : COLORS.text }, html: "đọc " + (s === "?" ? "?" : s) }),
          el("div", { class: "small text-3", html: pctText(l) }),
        ]);
      }),
    );
    view.appendChild(bars);
    view.appendChild(sparkline());
    view.appendChild(el("p", { class: "small text-2", style: { margin: "6px 0" }, html:
      "Thời gian mô phỏng: <strong>" + state.t + " ms</strong> · kể từ lần làm tươi hoặc ghi cuối: <strong>" + state.since + " ms</strong> · bit sai: <strong>" + errors() + "</strong>" }));
    if (state.msg) view.appendChild(el("div", { class: "alert alert-" + state.msgKind, html: state.msg }));
  }

  function drawBits() {
    bitsHost.innerHTML = "";
    bitsHost.appendChild(el("span", { class: "small", style: { fontWeight: "600", marginRight: "4px" }, text: "Dữ liệu (D7…D0):" }));
    state.bits.forEach((b, i) => {
      bitsHost.appendChild(el("button", {
        class: b ? "btn btn-primary" : "btn",
        text: String(b),
        style: { minWidth: "38px" },
        onclick: () => { state.bits[i] = 1 - b; drawBits(); },
      }));
    });
  }

  runBtn.addEventListener("click", toggleRun);
  const autoSel = el("select", { style: { padding: "6px 8px" }, onchange: (e) => { state.auto = Number(e.target.value); state.msg = ""; renderView(); } },
    [[0, "Tắt"], [8, "8 ms"], [16, "16 ms"], [24, "24 ms"], [32, "32 ms"], [64, "64 ms"]].map(([v, t]) => el("option", { value: String(v), text: t })));

  card.appendChild(el("div", { style: { display: "flex", flexDirection: "column", gap: "8px", marginBottom: "10px" } }, [
    bitsHost,
    el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" } }, [
      el("button", { class: "btn", text: "Ghi hàng", onclick: writeRow }),
      runBtn,
      el("button", { class: "btn", text: "Tua +10 ms", onclick: () => { advance(10); renderView(); } }),
      el("button", { class: "btn", text: "Làm tươi hàng", onclick: () => { doRefresh(true); pushHist(); renderView(); } }),
      el("label", { class: "small", style: { fontWeight: "600" } }, ["Tự làm tươi mỗi: ", autoSel]),
    ]),
  ]));
  card.appendChild(view);
  drawBits();
  renderView();
  return card;
}

// ---------------------------------------------------------------------------
// Widget C: refresh calculator (distributed interval and burst busy time).
// ---------------------------------------------------------------------------
function refreshCalc() {
  const state = { rows: 1024, ms: 8, ns: 50 };
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const out = el("div", { style: { marginTop: "10px" } });
  const field = (labelText, key, step) =>
    el("label", { class: "small", style: { display: "flex", flexDirection: "column", gap: "2px", fontWeight: "600" } }, [
      labelText,
      el("input", {
        type: "number", value: String(state[key]), min: "1", step: String(step), style: { padding: "6px 8px", width: "130px" },
        oninput: (e) => { state[key] = Number(e.target.value); update(); },
      }),
    ]);
  function update() {
    out.innerHTML = "";
    const ok = state.rows >= 1 && state.ms > 0 && state.ns > 0 && Number.isFinite(state.rows + state.ms + state.ns);
    if (!ok) {
      out.appendChild(el("div", { class: "alert alert-warning", text: "Hãy nhập số dương cho cả ba ô." }));
      return;
    }
    const d = distributedUs(state.rows, state.ms);
    const b = burstInfo(state.rows, state.ns, state.ms);
    out.appendChild(tableCard(
      ["Kiểu", "Kết quả", "Cách tính"],
      [
        ["Phân tán", "<strong>" + fmt(d, 4) + " µs</strong> giữa hai lần làm tươi hàng", fmt(state.ms * 1000, 3) + " µs ÷ " + state.rows + " hàng"],
        ["Tập trung", "bận <strong>" + fmt(b.busyUs, 3) + " µs</strong> mỗi chu kỳ, chiếm <strong>" + fmt(b.pct, 3) + "%</strong>", state.rows + " × " + state.ns + " ns; chia cho " + fmt(state.ms * 1000, 3) + " µs"],
      ],
      "420px",
    ));
  }
  card.appendChild(el("div", { style: { display: "flex", gap: "12px", flexWrap: "wrap" } }, [
    field("Số hàng", "rows", 1),
    field("Chu kỳ làm tươi (ms)", "ms", 1),
    field("Mỗi hàng làm tươi (ns)", "ns", 1),
  ]));
  card.appendChild(out);
  update();
  return card;
}
