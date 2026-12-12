// Lesson 79 (optional, electronics extension): monostable (one-shot) circuits - logic gates and the 555.
// Outline: docs/outlines/C10-C11.md, section C11-L3. Numbers come from js/utils/rc-timing.js (mono555, LN2, LN3).
// Terminology (SS1/SS2, active-high RS flip-flop, pins 2/6/7) follows lesson 78 (ic555-astable).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { timingDiagram, svgText } from "../utils/waveform.js";
import { drawResistor, drawCapacitor, drawGround, drawBlock } from "../utils/analog-svg.js";
import { mono555, LN2, LN3 } from "../utils/rc-timing.js";
import { formatTime } from "../utils/units.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const VCC = "V<sub>CC</sub>";
const VC = "V<sub>C</sub>";

export default {
  id: "monostable-one-shot",
  order: 79,
  title: "Mạch đơn ổn: tạo một xung có độ rộng định trước",
  subtitle: "Nhấn nút một lần, đèn sáng đúng một khoảng thời gian cố định rồi tự tắt.",
  objective:
    "Giải thích trạng thái bền và không bền của mạch đơn ổn; phân tích mạch đơn ổn dùng cổng NAND; giải thích hoạt động của mạch đơn ổn dùng 555 và tính T ≈ 1,1RC; chọn R, C cho độ rộng xung cho trước; dự đoán ngõ ra khi có xung kích lặp lại hoặc xung Reset trong lúc đang tạo xung.",
  render,
};

// ---- small formatting helpers ----------------------------------------------------------------
// Number with decimal comma, `d` decimals, trailing zeros dropped ("1,1", "0,516").
function fx(v, d = 2) {
  return String(Number(v.toFixed(d))).replace(".", ",");
}

// Worked-example card: given / steps (each with a reason) / answer behind <details> / try-it variation.
function exampleCard(title, { given, steps, result, check, mistake, tryIt }) {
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
    tryIt
      ? el("div", { class: "card", style: { padding: "10px", marginTop: "8px", background: COLORS.surface } }, [
          el("div", { html: "<strong>Tự thử:</strong> " + tryIt.q + " <span class='small text-3'>(hãy dự đoán trước khi mở đáp án)</span>" }),
          el("details", { style: { marginTop: "6px" } }, [
            el("summary", { class: "small", text: "Đáp án", style: { cursor: "pointer", fontWeight: "600" } }),
            el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: tryIt.a }),
          ]),
        ])
      : null,
  ]);
}

function tableOf(head, rows, opts = {}) {
  return el("div", { style: { overflowX: "auto", margin: "8px 0" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "100%", minWidth: opts.minWidth || "0" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { html: h, style: { textAlign: "center" } })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c, i) => {
        const cell = typeof c === "object" && c !== null ? c : { html: String(c) };
        return el("td", { html: cell.html, style: { textAlign: i ? "center" : "left", background: cell.bg || "" } });
      })))),
    ]),
  ]);
}

function warnBox(title, html) {
  return el("div", { class: "alert alert-warning" }, [el("strong", { text: title + " " }), el("span", { html })]);
}

// ---- pure model of the 555 one-shot (event level) ----------------------------------------------
// trig: [{ t, w }] = pin 2 pulled below 1/3 V<sub>CC</sub> during [t, t+w]; rst: [{ t, w }] = pin 4 held low.
// A trigger is ignored when a pulse is already running (non-retriggerable) or when pin 4 is low.
// Returns { pulses: [{ t0, t1, cut }], ignored: [t], results: [{ t, kind, why }] } (kind: pulse | cut | ignored).
// Short trigger pulses only (w << T).
function runEvents(T, trig, rst) {
  const inReset = (t) => rst.some((r) => t >= r.t && t <= r.t + r.w);
  const pulses = [];
  const ignored = [];
  const results = [];
  for (const g of [...trig].sort((a, b) => a.t - b.t)) {
    const last = pulses[pulses.length - 1];
    if (inReset(g.t) || (last && g.t < last.t1)) {
      ignored.push(g.t);
      results.push({ t: g.t, kind: "ignored", why: inReset(g.t) ? "chân 4 đang ở 0 nên Q bị giữ ở 0" : "đang có xung chạy (Q đã bằng 1), 555 cơ bản không kích lại được" });
      continue;
    }
    let t1 = g.t + T;
    let cut = false;
    for (const r of rst) if (r.t >= g.t && r.t < t1) { t1 = r.t; cut = true; }
    pulses.push({ t0: g.t, t1, cut });
    results.push({ t: g.t, kind: cut ? "cut" : "pulse", t1, why: cut ? "mạch đang nghỉ nên kích được, nhưng Reset kéo Q về 0 sớm hơn" : "mạch đang nghỉ nên kích được và xung kéo dài đủ T" });
  }
  return { pulses, ignored, results };
}

// Points [[t, v]] of a signal that idles at `idle` and is at `active` during the given [t, t+w] windows.
function levelPoints(windows, idle, active) {
  const pts = [[0, idle]];
  for (const w of windows) pts.push([w.t, active], [w.t + w.w, idle]);
  return pts;
}

// Capacitor voltage (in V<sub>CC</sub> units) for a list of pulses: charges toward 1 during a pulse, 0 otherwise.
function capPoints(pulses, T, tEnd, n = 24) {
  const tau = T / LN3; // 1 - exp(-T/tau) = 2/3
  const pts = [[0, 0]];
  for (const pl of pulses) {
    pts.push([pl.t0, 0]);
    const len = pl.t1 - pl.t0;
    for (let i = 1; i <= n; i++) {
      const t = (len * i) / n;
      pts.push([pl.t0 + t, 1 - Math.exp(-t / tau)]);
    }
    pts.push([pl.t1, 0]);
  }
  pts.push([tEnd, 0]);
  return pts;
}

function outPoints(pulses) {
  const pts = [[0, 0]];
  for (const pl of pulses) pts.push([pl.t0, 1], [pl.t1, 0]);
  return pts;
}

// ===============================================================================================
function render(container) {
  resetSectionCounter();
  clear(container);

  container.appendChild(secObjectives());
  container.appendChild(secIntuition());
  container.appendChild(secConcept());
  container.appendChild(secExamples());
  container.appendChild(secWidget());
  container.appendChild(quiz());
  container.appendChild(exercises());
  container.appendChild(wrapUp());
}

// ---- 1. Objectives -------------------------------------------------------------------------
function secObjectives() {
  return section(
    "Mục tiêu bài học",
    el("div", { class: "alert alert-info" }, [
      el("strong", { text: "Tùy chọn – mở rộng điện tử. " }),
      el("span", { html: "Bài này tiếp nối bài 78 (555 dao động). Bạn có thể bỏ qua mà vẫn học tiếp được các bài sau; nhưng nếu muốn biết một mạch “hẹn giờ” hoạt động ra sao thì đây là bài dành cho bạn." }),
    ]),
    p("Sau bài này, bạn có thể:"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>Giải thích</strong> trạng thái bền và trạng thái không bền của mạch đơn ổn." }),
      el("li", { html: "<strong>Mô tả</strong> từng bước hoạt động của mạch đơn ổn dùng 555: nghỉ, kích, tạo xung, kết thúc." }),
      el("li", { html: "<strong>Tính</strong> độ rộng xung T ≈ 1,1RC và <strong>chọn</strong> R, C cho một độ rộng xung cho trước." }),
      el("li", { html: "<strong>Dự đoán</strong> ngõ ra khi có thêm xung kích trong lúc đang tạo xung, hoặc khi chân 4 (Reset) bị kéo xuống 0." }),
      el("li", { html: "<strong>Phân tích</strong> ngắn gọn mạch đơn ổn dùng cổng NAND và so sánh với dạng dùng cổng NOR." }),
    ]),
    p("<span class='small text-2'>Bài này dùng lại các khối đã học ở bài 78: hai mạch so sánh điện áp SS1 và SS2, flip-flop RS tích cực mức cao, và transistor xả ở chân 7. Nếu chưa nhớ, hãy xem lại bài đó trước.</span>"),
  );
}

// ---- 2. Intuition --------------------------------------------------------------------------
function secIntuition() {
  return section(
    "Công tắc đèn cầu thang",
    p("Ở nhiều nhà chung cư, bạn nhấn nút đèn cầu thang <em>một lần</em>. Đèn sáng khoảng 30 giây rồi tự tắt. Bạn nhấn nhanh hay giữ nút lâu một chút, đèn vẫn sáng đúng khoảng thời gian đó. Hãy tự hỏi: mạch bên trong “nhớ” thời gian 30 giây bằng cách nào?"),
    el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
      el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
        el("h3", { text: "Chỉ có một trạng thái “nghỉ”", style: { marginTop: 0 } }),
        el("p", { class: "small", html: "Bình thường đèn tắt. Đây là trạng thái mạch <strong>tự giữ được mãi mãi</strong> nếu không ai chạm vào." }),
      ]),
      el("div", { class: "card card-soft-lavender", style: { padding: "12px" } }, [
        el("h3", { text: "Trạng thái “sáng” chỉ là tạm thời", style: { marginTop: 0 } }),
        el("p", { class: "small", html: "Sau cú nhấn, mạch chuyển sang trạng thái sáng nhưng <strong>không giữ được</strong>: nó tự quay về “nghỉ” khi hết giờ." }),
      ]),
    ]),
    el("div", { class: "card", style: { padding: "12px", marginTop: "10px" } }, [
      el("strong", { text: "Ví von: " }),
      el("span", { html: "đồng hồ cát. Bạn lật một lần, cát chảy đúng một khoảng thời gian, hết cát thì xong, bất kể bạn lật nhanh hay chậm. Lượng cát và độ rộng cổ bình quyết định thời gian. " }),
      el("span", { class: "small text-2", html: "Chỗ khác thực tế: trong mạch, “cát” là điện tích trên tụ C và “cổ bình” là điện trở R. Ngoài ra, lật bình thêm lần nữa khi cát đang chảy cũng không làm đồng hồ chạy thêm giờ, và điều đó cũng đúng với mạch 555 cơ bản (xem phần sau)." }),
    ]),
    p("Mạch như vậy gọi là <strong>mạch đơn ổn</strong>. Ở các bài trước ta đã gặp mạch lưỡng ổn (flip-flop) và mạch dao động. Bài này lấp nốt mảnh ghép còn lại."),
  );
}

// ---- 3. Core concept -------------------------------------------------------------------------
function secConcept() {
  return section(
    "Khái niệm cốt lõi: đơn ổn là gì và 555 làm điều đó thế nào",
    conceptDefinition(),
    concept555(),
    conceptFormula(),
    conceptSpecial(),
    conceptGates(),
    boxTextbook(),
  );
}

function conceptDefinition() {
  return el("div", {}, [
    el("h3", { text: "(a) Mạch đơn ổn và ba loại mạch đa hài" }),
    p("<strong>Trạng thái bền</strong> (stable state): trạng thái mà mạch tự giữ được mãi. <strong>Trạng thái không bền</strong> (quasi-stable state): trạng thái mạch chỉ ở lại một lúc rồi tự rời đi."),
    p("<strong>Mạch đơn ổn</strong> (monostable, hay one-shot) có đúng <em>một</em> trạng thái bền. Khi nhận một <strong>xung kích</strong> (trigger pulse: tín hiệu ngắn dùng để “đánh thức” mạch), nó chuyển sang trạng thái không bền trong thời gian T do R và C quyết định, rồi tự quay về trạng thái bền và chờ xung kích tiếp theo. T cũng được gọi là <strong>độ rộng xung</strong> (pulse width)."),
    tableOf(
      ["Loại mạch đa hài", "Số trạng thái bền", "Ví dụ"],
      [
        ["Lưỡng ổn (bistable)", "2", "Flip-flop, latch (giữ mãi 0 hoặc 1)"],
        [{ html: "<strong>Đơn ổn (monostable)</strong>", bg: COLORS.butter }, { html: "<strong>1</strong>", bg: COLORS.butter }, { html: "<strong>Đèn cầu thang tự tắt (bài này)</strong>", bg: COLORS.butter }],
        ["Không trạng thái bền (astable)", "0", "Mạch dao động 555 (bài 78)"],
      ],
      { minWidth: "420px" },
    ),
    p("<strong>Ví dụ kiểm tra:</strong> flip-flop D sau khi đặt Q = 1 sẽ giữ Q = 1 mãi, nên Q = 1 là trạng thái bền; Q = 0 cũng bền. Có 2 trạng thái bền, vậy flip-flop là mạch lưỡng ổn. Còn mạch dao động 555 không có trạng thái nào giữ được: ngõ ra luôn đổi, nên 0 trạng thái bền."),
    p("<strong>Tóm ý:</strong> đếm xem mạch có bao nhiêu trạng thái tự giữ được mãi: 2 là lưỡng ổn, 1 là đơn ổn, 0 là mạch dao động."),
  ]);
}

// Wiring diagram of the 555 monostable (static).
function schematic() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 520 330");
  svg.setAttribute("width", "100%");
  svg.style.maxWidth = "520px";
  svg.style.display = "block";
  svg.style.margin = "0 auto";
  const line = (x1, y1, x2, y2, color = COLORS.text, w = 2) => {
    const n = document.createElementNS(SVG_NS, "line");
    for (const [k, v] of Object.entries({ x1, y1, x2, y2, stroke: color, "stroke-width": w, "stroke-linecap": "round" })) n.setAttribute(k, v);
    svg.appendChild(n);
  };
  const dot = (x, y) => {
    const c = document.createElementNS(SVG_NS, "circle");
    for (const [k, v] of Object.entries({ cx: x, cy: y, r: 3.5, fill: COLORS.text })) c.setAttribute(k, v);
    svg.appendChild(c);
  };
  const txt = (x, y, s, o = {}) => svgText(svg, x, y, s, { size: o.size || 12, anchor: o.anchor || "middle", fill: o.fill || COLORS.text2, weight: o.weight || "400" });

  const bx = 240, by = 56, bw = 110, bh = 230;
  const yAt = (f) => by + f * bh;
  const blk = drawBlock(svg, bx, by, bw, bh, "555", { fill: COLORS.mint, fontSize: 18 });
  const pin = { p4: yAt(0.1), p2: yAt(0.3), p6: yAt(0.62), p7: yAt(0.84), p3: yAt(0.5) };
  const rail = 24;
  // rail
  line(60, rail, 300, rail, COLORS.peachDeep, 2.5);
  txt(36, rail + 4, VCC, { weight: "700", fill: COLORS.peachDeep });
  // pin labels (inside, left) + numbers
  const lab = (y, num, name) => txt(bx + 8, y + 4, `${num} ${name}`, { anchor: "start", size: 11 });
  lab(pin.p4, "4", "Reset");
  lab(pin.p2, "2", "Trigger");
  lab(pin.p6, "6", "Threshold");
  lab(pin.p7, "7", "Discharge");
  txt(bx + bw - 8, pin.p3 + 4, "3 Output", { anchor: "end", size: 11 });
  txt(bx + bw / 2, by + 16, "8", { size: 11 });
  txt(bx + bw / 2, by + bh - 6, "1", { size: 11 });
  // pin 8 to rail, pin 1 to ground
  line(bx + bw / 2, by, bx + bw / 2, rail);
  dot(bx + bw / 2, rail);
  line(bx + bw / 2, by + bh, bx + bw / 2, by + bh + 16);
  drawGround(svg, bx + bw / 2, by + bh + 16);
  // pin 4 to rail
  line(bx, pin.p4, 205, pin.p4);
  line(205, pin.p4, 205, rail);
  dot(205, rail);
  // timing network: R from rail to node, pins 6 and 7 tied to the node, C to ground
  const xr = 70;
  drawResistor(svg, xr, rail, xr, 140, "R");
  line(xr, 140, xr, pin.p7);
  line(xr, pin.p6, bx, pin.p6);
  line(xr, pin.p7, bx, pin.p7);
  dot(xr, pin.p6);
  drawCapacitor(svg, xr, pin.p7, xr, pin.p7 + 40, "C");
  drawGround(svg, xr, pin.p7 + 40);
  txt(xr + 8, pin.p7 - 10, "nối chung 6 và 7", { anchor: "start", size: 10, fill: COLORS.text3 });
  // trigger network: pull-up resistor, push button to ground
  const xt = 165;
  drawResistor(svg, xt, rail, xt, 92, "R<sub>kéo</sub>");
  line(xt, 92, xt, pin.p2);
  line(xt, pin.p2, bx, pin.p2);
  dot(xt, pin.p2);
  line(xt, pin.p2, xt, pin.p2 + 12);
  line(xt, pin.p2 + 12, xt + 12, pin.p2 + 30, COLORS.roseDeep, 2.5);
  line(xt, pin.p2 + 36, xt, pin.p2 + 46);
  drawGround(svg, xt, pin.p2 + 46);
  txt(xt + 22, pin.p2 + 34, "Nút kích", { anchor: "start", size: 11, fill: COLORS.roseDeep, weight: "600" });
  // output
  line(bx + bw, pin.p3, 450, pin.p3);
  txt(470, pin.p3 + 4, "Ngõ ra", { size: 12, weight: "600", fill: COLORS.text });
  return el("div", { class: "card", style: { padding: "10px", margin: "10px 0" } }, [
    svg,
    el("div", { class: "small text-2", style: { textAlign: "center" }, html: "Mạch đơn ổn dùng 555. Khác mạch dao động ở bài 78: chỉ có <strong>một</strong> điện trở R, chân 2 đi riêng ra nút kích, chân 6 và 7 nối chung vào tụ." }),
  ]);
}

function concept555() {
  const sActive = { html: "<strong>1</strong>", bg: COLORS.logic1Bg };
  const rActive = { html: "<strong>1</strong>", bg: COLORS.logic1Bg };
  return el("div", {}, [
    el("h3", { text: "(b) Đơn ổn dùng vi mạch 555" }),
    p("Ta dùng lại đúng các khối của bài 78 và chỉ đổi cách nối dây. Hãy nhìn sơ đồ và theo dõi các nối chính:"),
    schematic(),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "Điện trở R nối từ " + VCC + " tới tụ C. Chân 6 (Threshold) và chân 7 (Discharge) cùng nối vào điểm giữa R và C, nên cả hai đều “nhìn thấy” điện áp " + VC + " trên tụ." }),
      el("li", { html: "Chân 2 (Trigger) được điện trở kéo lên " + VCC + " nên bình thường ở mức cao. Nút nhấn nối chân 2 xuống đất (GND) khi nhấn. Chân 4 (Reset) nối " + VCC + " để mạch được phép chạy." }),
    ]),
    p("Nhắc lại hai mạch so sánh: <strong>SS1</strong> so chân 6 với 2/3 " + VCC + " và cho <strong>ngõ R của flip-flop = 1</strong> khi V<sub>6</sub> &gt; 2/3 " + VCC + "; <strong>SS2</strong> so chân 2 với 1/3 " + VCC + " và cho <strong>ngõ S = 1</strong> khi V<sub>2</sub> &lt; 1/3 " + VCC + ". Flip-flop RS tích cực mức cao: S = 1 đặt Q = 1, R = 1 xóa Q = 0, S = R = 0 thì giữ Q. Transistor xả dẫn khi Q = 0."),
    warnBox("Đừng nhầm chữ R:", "trong bài này <strong>R</strong> có hai nghĩa. “R” trong T = RC là <em>điện trở</em> ngoài mạch. “Ngõ R của flip-flop” là đầu vào xóa nằm bên trong 555 (do SS1 điều khiển). Bài sẽ viết rõ “ngõ R” khi nói về flip-flop."),
    el("h4", { text: "Ba pha của một chu kỳ", style: { marginBottom: "4px" } }),
    el("ol", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>Nghỉ (trạng thái bền).</strong> Q = 0 nên transistor xả <em>dẫn</em> và nối thẳng tụ xuống đất: " + VC + " bị giữ ở 0 V. Chân 2 ở " + VCC + " nên S = 0. " + VC + " = 0 V nên ngõ R = 0. Flip-flop giữ Q = 0, ngõ ra = 0. Mọi thứ khóa vào nhau, không có gì tự thay đổi." }),
      el("li", { html: "<strong>Kích.</strong> Nhấn nút: chân 2 bị kéo xuống dưới 1/3 " + VCC + ", SS2 cho S = 1, flip-flop đặt Q = 1. Ngõ ra lên 1. Transistor xả <em>tắt</em>, tụ không còn bị giữ ở 0 V nên bắt đầu nạp qua R từ 0 V về phía " + VCC + "." }),
      el("li", { html: "<strong>Kết thúc.</strong> Khi " + VC + " chạm 2/3 " + VCC + ", SS1 cho ngõ R = 1 và flip-flop bị xóa: Q = 0, ngõ ra về 0. Transistor xả dẫn lại, tụ xả rất nhanh về 0 V (xả thẳng qua transistor, không qua R). Mạch về trạng thái nghỉ." }),
    ]),
    p("Trong pha 2, dù bạn nhả nút ngay (chân 2 về cao, S = 0), Q vẫn bằng 1 vì flip-flop <em>nhớ</em>. Đó là lý do một cú nhấn ngắn cũng đủ tạo cả xung dài."),
    tableOf(
      ["Giai đoạn", "Chân 2", VC, "Ngõ S", "Ngõ R", "Q (chân 3)", "Transistor xả", "Tụ"],
      [
        ["Nghỉ", VCC, "0 V", "0", "0", "0", "Dẫn", "Giữ ở 0 V"],
        ["Vừa kích", "&lt; 1/3 " + VCC, "0 V", sActive, "0", "1", "Tắt", "Bắt đầu nạp qua R"],
        ["Đang tạo xung (đã nhả nút)", VCC, "0 → 2/3 " + VCC, "0", "0", "1 (giữ)", "Tắt", "Nạp"],
        ["Chạm 2/3 " + VCC, VCC, "= 2/3 " + VCC, "0", rActive, "0", "Dẫn", "Xả nhanh về 0 V"],
      ],
      { minWidth: "640px" },
    ),
    el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
      el("strong", { text: "Ví dụ theo dõi bằng số. " }),
      el("span", { html: "Lấy " + VCC + " = 5 V, R = 100 kΩ, C = 10 µF nên RC = 100 kΩ × 10 µF = 1 s. Hai ngưỡng là 1/3 × 5 = 1,67 V và 2/3 × 5 = 3,33 V. Tụ nạp từ 0 V về 5 V với hằng số thời gian RC = 1 s, nên sau 1 s " + VC + " = 5 × (1 − e<sup>−1</sup>) ≈ 3,16 V, vẫn <em>chưa</em> tới 3,33 V. Phải đợi thêm một chút, tới khoảng 1,0986 s thì " + VC + " ≈ 3,33 V: lúc đó ngõ R = 1 và xung kết thúc. Kiểm tra: nếu thay " + VCC + " = 12 V thì sau 1 s " + VC + " = 7,59 V và ngưỡng là 8 V; tụ cũng chạm ngưỡng ở đúng 1,0986 s." }),
    ]),
    p("<strong>Tóm ý:</strong> nghỉ = tụ bị transistor giữ ở 0 V; kích = chân 2 xuống dưới 1/3 " + VCC + " làm Q = 1 và thả tụ nạp; hết giờ = " + VC + " chạm 2/3 " + VCC + " làm Q = 0 và xả tụ."),
  ]);
}

function conceptFormula() {
  const rc = 100e3 * 10e-6;
  return el("div", { style: { marginTop: "14px" } }, [
    el("h3", { text: "(c) Công thức độ rộng xung" }),
    p("Từ bài 77 (đã dùng lại ở bài 78), thời gian để tụ đi từ " + "V<sub>đầu</sub>" + " tới V<sub>cuối</sub> khi đang nạp về V<sub>đích</sub> là t = RC · ln[(V<sub>đích</sub> − V<sub>đầu</sub>) / (V<sub>đích</sub> − V<sub>cuối</sub>)]. Ở đơn ổn: tụ đi từ <strong>0 V</strong> tới <strong>2/3 " + VCC + "</strong>, đích là " + VCC + ". Ta thay vào:"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "Tử số: " + VCC + " − 0 = " + VCC + "." }),
      el("li", { html: "Mẫu số: " + VCC + " − 2/3 " + VCC + " = 1/3 " + VCC + "." }),
      el("li", { html: "Tỉ số = " + VCC + " / (1/3 " + VCC + ") = <strong>3</strong>. " + VCC + " bị triệt tiêu, nên T không phụ thuộc điện áp nguồn." }),
    ]),
    el("div", { class: "card mono", style: { padding: "14px", textAlign: "center", fontSize: "17px" } }, [
      el("div", { html: "T = RC · ln 3 ≈ <strong>1,1 · RC</strong>" }),
      el("div", { class: "small", style: { fontFamily: "inherit", marginTop: "4px" }, html: "ln 3 = " + fx(LN3, 4).replace(".", ",") + " (giáo trình làm tròn 1,1)" }),
    ]),
    p("Đơn vị: R tính bằng Ω, C bằng F thì T ra giây. Cách nhớ nhanh: kΩ × µF = ms; MΩ × µF = s; kΩ × nF = µs."),
    el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
      el("strong", { text: "Ví dụ kiểm tra. " }),
      el("span", { html: "R = 100 kΩ, C = 10 µF: RC = " + fx(rc, 0) + " s, nên T = 1,0986 × 1 s ≈ <strong>" + fx(mono555(100e3, 10e-6).tW, 4) + " s</strong>. Đúng bằng thời điểm 1,0986 s ở ví dụ theo dõi phía trên, vì ta đã tính cùng một việc theo hai cách." }),
    ]),
    warnBox("So sánh với bài 78:", "mạch dao động dùng <strong>ln 2</strong> (0,693) vì tụ nạp từ 1/3 lên 2/3 " + VCC + " (tỉ số 2). Mạch đơn ổn dùng <strong>ln 3</strong> (1,1) vì tụ nạp từ 0 V lên 2/3 " + VCC + " (tỉ số 3). Hai con số khác nhau do <em>điểm xuất phát khác nhau</em>, không phải do giáo trình in nhầm."),
    p("<strong>Tóm ý:</strong> T = RC · ln 3 ≈ 1,1RC, chỉ phụ thuộc R và C. Muốn xung dài hơn, tăng R hoặc C."),
  ]);
}

function conceptSpecial() {
  return el("div", { style: { marginTop: "14px" } }, [
    el("h3", { text: "(d) Hai hành vi đặc biệt và một điều kiện" }),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>Không kích lại được</strong> (non-retriggerable). Khi đang tạo xung, Q đã bằng 1 và transistor đã tắt. Một xung kích mới chỉ làm S = 1 lần nữa, mà Q vốn đã bằng 1, nên <em>không có gì thay đổi</em>: xung vẫn kết thúc đúng giờ tính từ lần kích đầu. Loại mạch kích lại được (retriggerable) sẽ tính lại giờ mỗi lần kích; 555 cơ bản không làm vậy." }),
      el("li", { html: "<strong>Reset cắt ngang.</strong> Chân 4 là đầu vào xóa tích cực mức thấp và ưu tiên cao nhất. Kéo chân 4 xuống 0 khi đang tạo xung thì Q = 0 ngay, xung kết thúc sớm." }),
      el("li", { html: "<strong>Điều kiện: xung kích phải ngắn hơn T.</strong> Nếu chân 2 vẫn còn bị giữ ở mức thấp khi " + VC + " đã chạm 2/3 " + VCC + ", thì ngõ S = 1 và ngõ R = 1 cùng lúc. Trong 555 thực tế, flip-flop ưu tiên ngõ kích, nên ngõ ra vẫn ở 1 cho tới khi nhả nút. <em>(Đây là mẹo thực hành ngoài giáo trình; hãy đối chiếu datasheet nếu thiết kế thật.)</em>" }),
    ]),
    warnBox("Lỗi thường gặp:", "nghĩ rằng nhấn thêm trong lúc đang có xung sẽ kéo dài xung (với 555 cơ bản thì không), hoặc kích bằng xung <em>dương</em> ở chân 2 (xung dương không bao giờ làm V<sub>2</sub> xuống dưới 1/3 " + VCC + ")."),
    p("<strong>Ví dụ kiểm tra:</strong> T = 1 s, xung kích đầu ở t = 0, xung kích thứ hai ở t = 0,3 s. Tại 0,3 s Q đã bằng 1 nên xung thứ hai không đổi gì; ngõ ra vẫn về 0 ở t = 1 s (không phải 1,3 s). Nếu thay vào đó chân 4 bị kéo xuống 0 ở t = 0,6 s thì ngõ ra về 0 ngay ở t = 0,6 s."),
    p("<strong>Tóm ý:</strong> 555 cơ bản bỏ qua xung kích thêm khi đang tạo xung; Reset cắt xung ngay; xung kích phải ngắn hơn T."),
  ]);
}

function conceptGates() {
  return el("div", { style: { marginTop: "14px" } }, [
    el("h3", { text: "(e) Đơn ổn dùng cổng logic, và IC chuyên dụng" }),
    p("Trước khi có 555 giá rẻ, người ta làm đơn ổn bằng hai cổng NAND (hoặc NOR), một điện trở và một tụ. Ý tưởng giống nhau: <em>tụ nạp qua R, và một cổng “nghe” điện áp trên R để biết khi nào hết giờ</em>."),
    el("h4", { text: "Dùng hai cổng NAND", style: { marginBottom: "4px" } }),
    p("Đặt tên các nút: <strong>X</strong> là ngõ vào kích; <strong>V</strong> là ngõ ra của NAND1 (NAND1 nhận X và Z); tụ C nối từ V tới nút <strong>Y</strong>; điện trở R nối từ Y xuống GND; NAND2 được nối thành cổng NOT (hai chân vào chung), nhận Y và cho ra <strong>Z</strong>, đồng thời Z quay về NAND1 (hồi tiếp)."),
    el("ol", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>Nghỉ:</strong> X = 1, Z = 1 nên V = NAND(1, 1) = 0. Tụ chưa có điện tích và R kéo Y xuống 0, nên Z = NOT(0) = 1. Khớp với giả thiết Z = 1: trạng thái tự giữ được." }),
      el("li", { html: "<strong>Kích:</strong> X xuống 0 một chút (xung kích <em>âm</em>). NAND1 có một ngõ vào bằng 0 nên V nhảy lên 1. Tụ chưa kịp đổi điện tích, nên Y cũng nhảy lên gần 1, và Z = NOT(1) = 0. Giờ Z = 0 hồi tiếp về NAND1 nên V vẫn = 1 dù X đã trở lại 1." }),
      el("li", { html: "<strong>Đang tạo xung:</strong> V = 1 đẩy dòng qua tụ và R; tụ nạp dần nên điện áp Y giảm dần về 0 (như tụ nạp qua R)." }),
      el("li", { html: "<strong>Kết thúc:</strong> khi Y tụt xuống dưới ngưỡng thấp của NAND2 (khoảng nửa " + VCC + "), Z = 1; vì X = 1 nên V = 0. Tụ xả và mạch về trạng thái nghỉ." }),
    ]),
    p("Ngõ ra Z là một <strong>xung âm</strong> (nằm ở 0 trong lúc tạo xung) có độ rộng T ≈ 0,7RC. Con số 0,7 đến từ T = RC · ln(" + VCC + " / ngưỡng) với ngưỡng ≈ " + VCC + "/2, tức ln 2 = 0,693. Cũng như 555, X phải trở về 1 trước khi hết giờ."),
    el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
      el("strong", { text: "Ví dụ kiểm tra. " }),
      el("span", { html: "Với " + VCC + " = 5 V, ngay sau khi kích Y ≈ 5 V rồi giảm theo Y = 5 · e<sup>−t/RC</sup>. Ngưỡng là 2,5 V, tức Y phải giảm còn một nửa. Giảm một nửa mất t = RC · ln 2 = 0,693RC. Nếu R = 10 kΩ, C = 1 µF thì RC = 10 ms và T ≈ 6,93 ms. Kiểm tra: 5 · e<sup>−0,693</sup> = 2,5 V, đúng bằng ngưỡng." }),
    ]),
    el("h4", { text: "Dùng cổng NOR và bảng so sánh", style: { marginBottom: "4px" } }),
    p("Mạch NOR là bản “đối ngẫu” (đảo mọi mức): cổng NOR có ngõ ra 1 chỉ khi mọi ngõ vào bằng 0, nên mọi thứ đảo chiều so với NAND."),
    tableOf(
      ["", "Đơn ổn dùng NAND", "Đơn ổn dùng NOR"],
      [
        ["Trạng thái bền (ngõ ra Z)", "Z = 1", "Z = 0"],
        ["Xung kích ở X", "Âm (X xuống 0 một chút)", "Dương (X lên 1 một chút)"],
        ["Ngõ ra khi tạo xung", "Xung âm (Z = 0)", "Xung dương (Z = 1)"],
        ["R nối tới", "GND", VCC],
        ["Độ rộng xung", "T ≈ 0,7RC", "T ≈ 0,7RC"],
      ],
      { minWidth: "460px" },
    ),
    p("<strong>Ví dụ kiểm tra:</strong> cần biết mạch có kích bằng nút nhấn nối đất được không? Với NAND, xung kích là âm nên nút nối GND (kéo X xuống 0) phù hợp. Với NOR, xung kích là dương nên cần một nút kéo X lên " + VCC + "."),
    el("h4", { text: "IC chuyên dụng 74LS121", style: { marginBottom: "4px" } }),
    p("Có sẵn IC đơn ổn: <strong>74LS121</strong> chỉ cần nối R và C ngoài, xung ra có độ rộng khoảng 0,69RC (theo giáo trình), và có cả ngõ ra Q lẫn " + ov("Q") + ". Bài này chỉ nhắc để bạn biết có loại IC này."),
    p("<strong>Tóm ý:</strong> đơn ổn cổng logic: nghỉ → kích bằng xung âm (NAND) hoặc dương (NOR) → tụ nạp qua R → cổng “nghe” thấy điện áp qua ngưỡng nên kết thúc; T ≈ 0,7RC, còn 555 có T ≈ 1,1RC."),
  ]);
}

function boxTextbook() {
  return el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "14px" } }, [
    el("h3", { text: "Lưu ý khi đối chiếu giáo trình", style: { marginTop: 0 } }),
    el("ul", { class: "small", style: { lineHeight: "1.7" } }, [
      el("li", { html: "Giáo trình ghi “xung kích dương đưa đến chân 2”. Nhưng điều kiện kích là V<sub>2</sub> &lt; 1/3 " + VCC + ", tức xung <strong>đi xuống</strong> (âm); hình mạch trong sách cũng ghi “Negative Trigger Pulse”. Bài này dạy “xung kích âm”." }),
      el("li", { html: "Giáo trình nói tụ xả “qua R và qua transistor”. Thực tế transistor xả nối <em>thẳng</em> vào tụ (chân 6 và 7 chung một nút), nên tụ xả gần như tức thì. Bài chỉ nói “xả nhanh qua transistor xả”." }),
      el("li", { html: "Giáo trình làm tròn ln 3 ≈ 1,1 và ln 2 ≈ 0,7. Máy tính cho ln 3 = 1,0986 và ln 2 = 0,693, nên số ở bài này có thể lệch giáo trình khoảng 1%." }),
    ]),
  ]);
}

// ---- 4. Worked examples ------------------------------------------------------------------------
// Static diagram of a 555 one-shot for a list of trigger pulses (used by VD5 and the predict game).
// Time axis in the unit given (e.g. "ms" or "s"); V<sub>CC</sub> is drawn as 5 V.
function oneShotDiagram({ T, trig, rst, tEnd, unit, withReset = true }) {
  const { pulses, ignored } = runEvents(T, trig, rst);
  const labels = [];
  for (const pl of pulses) labels.push({ t: pl.t0, to: pl.t1, text: pl.cut ? "bị Reset cắt" : "T = " + fx(T, 3) + " " + unit });
  for (const t of ignored) labels.push({ t, text: "bị bỏ qua" });
  const signals = [
    { name: "Trigger (2)", kind: "bit", points: levelPoints(trig, 1, 0) },
    { name: VC, kind: "analog", points: capPoints(pulses, T, tEnd).map(([t, v]) => [t, v * 5]), vMin: 0, vMax: 5, unit: "V", thresholds: [{ v: 5 / 3, label: "1/3 " + VCC }, { v: 10 / 3, label: "2/3 " + VCC }] },
    { name: "Output (3)", kind: "bit", points: outPoints(pulses) },
  ];
  if (withReset) signals.push({ name: "Reset (4)", kind: "bit", points: levelPoints(rst, 1, 0) });
  return timingDiagram({ mode: "continuous", duration: tEnd, timeLabels: labels, axis: { unit }, nameWidth: 96, signals });
}

function secExamples() {
  const R1 = 10e-3 / (LN3 * 1e-6);
  const T1 = mono555(9.1e3, 1e-6).tW;
  const R2 = 30 / (LN3 * 100e-6);
  const T2 = mono555(270e3, 100e-6).tW;
  const T3 = mono555(100e3, 10e-6).tW;
  const T4 = LN2 * 10e3 * 1e-6;
  const tr = [{ t: 0, w: 0.1 }, { t: 4, w: 0.1 }, { t: 15, w: 0.1 }];
  const rs = [{ t: 20, w: 1 }];
  const ev = runEvents(10, tr, rs);

  const tryR1 = 20e-3 / (LN3 * 1e-6);
  const tryT1 = mono555(18e3, 1e-6).tW;
  const tryR2 = 10 / (LN3 * 47e-6);
  const tryT2 = mono555(200e3, 47e-6).tW;
  const tryT3 = mono555(33e3, 22e-6).tW;
  const tryT4 = LN2 * 22e3 * 100e-9;

  return section(
    "Ví dụ từng bước",
    p("Bốn ví dụ đầu: tính T khi biết R, C, hoặc ngược lại chọn R khi biết T. Ví dụ cuối: đọc một giản đồ thời gian. Với mỗi ví dụ, hãy thử tự làm trước rồi mới đối chiếu."),
    exampleCard("Ví dụ 1: thiết kế xung 10 ms", {
      given: "Cần một xung rộng T = 10 ms từ mạch đơn ổn 555. Chọn tụ C = 1 µF. Tìm R.",
      steps: [
        ["Dùng T = RC · ln 3, suy ra R = T / (ln 3 · C).", "đây chỉ là công thức T = RC · ln 3 viết lại để tìm R."],
        [`Đổi đơn vị trước khi tính: T = 10 ms = 0,01 s; C = 1 µF = 0,000001 F.`, "công thức cần R bằng Ω, C bằng F, T bằng giây."],
        [`R = 0,01 / (1,0986 × 0,000001) ≈ <strong>${fx(R1 / 1e3, 3)} kΩ</strong> (nếu dùng 1,1 thay cho ln 3 thì được 9,09 kΩ).`, "hai cách làm tròn chỉ lệch khoảng 0,1%."],
        [`Giá trị ${fx(R1 / 1e3, 3)} kΩ không bán sẵn; chọn giá trị chuẩn gần nhất là <strong>9,1 kΩ</strong> (dãy E24).`, "điện trở bán sẵn chỉ có những giá trị nhất định, ta phải kiểm tra lại T."],
        [`Tính lại với R = 9,1 kΩ: T = 1,0986 × 9100 × 0,000001 ≈ <strong>${fx(T1 * 1e3, 2)} ms</strong>.`, "bước này xem điện trở chuẩn có làm lệch yêu cầu không."],
      ],
      result: `R ≈ ${fx(R1 / 1e3, 3)} kΩ, chọn 9,1 kΩ cho T ≈ ${fx(T1 * 1e3, 1)} ms.`,
      check: "Thay ngược: 9,1 kΩ × 1 µF = 9,1 ms; nhân 1,0986 được 10,0 ms. Đúng yêu cầu.",
      mistake: "quên đổi µF ra F (nhập 1 thay cho 0,000001) làm R sai một triệu lần.",
      tryIt: { q: "T = 20 ms, vẫn dùng C = 1 µF. Tìm R, rồi chọn điện trở chuẩn 18 kΩ và tính T thực tế.", a: `R = 0,02 / (1,0986 × 0,000001) ≈ ${fx(tryR1 / 1e3, 1)} kΩ. Với 18 kΩ: T = 1,0986 × 18000 × 0,000001 ≈ ${fx(tryT1 * 1e3, 1)} ms (lệch khoảng 1%).` },
    }),
    exampleCard("Ví dụ 2: đèn cầu thang 30 giây", {
      given: "Một mạch đơn ổn 555 phải giữ đèn sáng khoảng 30 s sau mỗi lần nhấn. Chọn C = 100 µF. Tìm R.",
      steps: [
        ["Chọn C trước. Với xung dài cỡ chục giây, ta chọn tụ lớn (100 µF) để R không quá lớn.", "R, C chỉ xuất hiện dưới dạng tích RC nên có nhiều cặp cùng cho một T; tụ lớn thì R nhỏ lại."],
        [`R = T / (ln 3 · C) = 30 / (1,0986 × 0,0001) ≈ <strong>${fx(R2 / 1e3, 0)} kΩ</strong>.`, "100 µF = 0,0001 F."],
        [`Chọn điện trở chuẩn <strong>270 kΩ</strong> (gần với ${fx(R2 / 1e3, 0)} kΩ).`, "dãy điện trở thông dụng có 270 kΩ."],
        [`Tính lại: T = 1,0986 × 270000 × 0,0001 ≈ <strong>${fx(T2, 1)} s</strong>.`, "kiểm tra điện trở chuẩn còn đáp ứng yêu cầu 30 s hay không."],
      ],
      result: `R ≈ ${fx(R2 / 1e3, 0)} kΩ; dùng 270 kΩ thì T ≈ ${fx(T2, 1)} s, đủ gần 30 s cho đèn cầu thang.`,
      check: "270 kΩ × 100 µF = 27 s; nhân 1,0986 được khoảng 29,7 s. Khớp.",
      mistake: "dùng 0,693 thay cho 1,1 sẽ ra R ≈ 433 kΩ: xung thực tế sẽ dài khoảng 47,6 s thay vì 30 s (vì 1,0986 / 0,693 ≈ 1,59 lần).",
      tryIt: { q: "Cần xung khoảng 10 s, chỉ có tụ 47 µF. Tìm R và chọn chuẩn 200 kΩ rồi tính T.", a: `R = 10 / (1,0986 × 0,000047) ≈ ${fx(tryR2 / 1e3, 0)} kΩ. Với 200 kΩ: T = 1,0986 × 200000 × 0,000047 ≈ ${fx(tryT2, 1)} s.` },
    }),
    exampleCard("Ví dụ 3: tính xuôi", {
      given: "Mạch đơn ổn 555 có R = 100 kΩ, C = 10 µF. Tính độ rộng xung T.",
      steps: [
        ["Tính tích RC: 100 kΩ × 10 µF = 100000 × 0,00001 = 1 s.", "kΩ × µF = ms, nên cũng có thể nhẩm 100 × 10 = 1000 ms = 1 s."],
        [`Nhân với ln 3: T = 1,0986 × 1 s ≈ <strong>${fx(T3, 2)} s</strong>.`, "công thức độ rộng xung của đơn ổn 555."],
        ["Nếu giáo trình dùng 1,1 thì được 1,1 s: hai kết quả cùng làm tròn thành 1,1 s.", "chỉ khác nhau do làm tròn ln 3."],
      ],
      result: `T ≈ ${fx(T3, 2)} s.`,
      check: "Đây cũng là mạch đã theo dõi trong phần khái niệm: V<sub>C</sub> chạm 2/3 V<sub>CC</sub> ở khoảng 1,0986 s. Hai cách tính trùng nhau.",
      mistake: "nhân với 0,693 (hằng số của mạch dao động và của đơn ổn cổng logic).",
      tryIt: { q: "R = 33 kΩ, C = 22 µF. T bằng bao nhiêu?", a: `RC = 33000 × 0,000022 = 0,726 s; T = 1,0986 × 0,726 ≈ ${fx(tryT3, 2)} s.` },
    }),
    exampleCard("Ví dụ 4: đơn ổn cổng NAND", {
      given: "Đơn ổn hai cổng NAND (như phần khái niệm) có R = 10 kΩ, C = 1 µF. Tính độ rộng xung ở ngõ ra Z.",
      steps: [
        ["Tính RC = 10 kΩ × 1 µF = 10 ms.", "10000 × 0,000001 = 0,01 s."],
        [`Với ngưỡng ≈ V<sub>CC</sub>/2, hệ số là ln 2 ≈ 0,693. T = 0,693 × 10 ms ≈ <strong>${fx(T4 * 1e3, 2)} ms</strong> (gần 7 ms).`, "Y giảm từ V<sub>CC</sub> xuống còn một nửa, tỉ số 2."],
        ["Ngõ ra Z là xung <strong>âm</strong> rộng khoảng 6,93 ms.", "Z = 0 trong lúc tạo xung (xem phần (e))."],
      ],
      result: `T ≈ ${fx(T4 * 1e3, 2)} ms, xung âm.`,
      check: "So với 555 cùng R, C: 1,0986 × 10 ms = 10,99 ms. Cổng NAND ngắn hơn vì chỉ cần giảm một nửa, còn 555 phải nạp tới 2/3 V<sub>CC</sub> từ 0 V.",
      mistake: "dùng 1,1RC cho đơn ổn cổng NAND (đúng là khoảng 0,7RC).",
      tryIt: { q: "R = 22 kΩ, C = 100 nF. T của đơn ổn NAND bằng bao nhiêu?", a: `RC = 22000 × 0,0000001 = 2,2 ms; T = 0,693 × 2,2 ms ≈ ${fx(tryT4 * 1e3, 2)} ms.` },
    }),
    exampleCard("Ví dụ 5: dự đoán giản đồ", {
      given: "555 đơn ổn có T = 10 ms. Các xung kích (mỗi xung rộng 0,1 ms) đến tại t = 0, t = 4 ms và t = 15 ms. Ngoài ra chân 4 (Reset) bị kéo xuống 0 tại t = 20 ms (giữ 1 ms). Vẽ ngõ ra.",
      steps: [
        ["Xung tại t = 0: mạch đang nghỉ (Q = 0) nên kích được. Ngõ ra = 1 từ 0 đến 10 ms.", "S = 1 đặt Q = 1; T = 10 ms sau đó V<sub>C</sub> chạm 2/3 V<sub>CC</sub>."],
        ["Xung tại t = 4 ms: lúc này Q đã bằng 1 nên bị <strong>bỏ qua</strong>. Xung vẫn kết thúc ở 10 ms.", "555 cơ bản không kích lại được."],
        ["Xung tại t = 15 ms: mạch đã về nghỉ từ 10 ms nên kích được. Ngõ ra = 1 từ 15 ms, dự kiến kết thúc ở 25 ms.", "mỗi lần kích khi đang nghỉ lại tạo một xung đủ T."],
        ["Reset = 0 tại t = 20 ms nằm trong xung này, nên Q = 0 ngay: xung thứ hai kết thúc ở 20 ms, rộng chỉ 5 ms.", "chân 4 ưu tiên cao nhất và cắt xung khi đang chạy."],
      ],
      result: ev.pulses.map((pl) => `[${fx(pl.t0, 0)}; ${fx(pl.t1, 0)}] ms${pl.cut ? " (bị Reset cắt)" : ""}`).join("; ") + `. Xung kích ở 4 ms bị bỏ qua (${ev.ignored.length} xung bị bỏ qua).`,
      check: "Cộng độ rộng: 10 ms + 5 ms = 15 ms ngõ ra bằng 1 trong cửa sổ 0 – 30 ms. Hình bên dưới được vẽ bằng cùng quy tắc.",
      mistake: "cộng dồn xung kích thứ hai (4 ms) vào để xung kéo dài tới 14 ms.",
      tryIt: { q: "Cùng T = 10 ms. Nếu thay xung kích ở 4 ms bằng xung ở 12 ms (và bỏ Reset) thì ngõ ra thế nào?", a: "Xung ở 12 ms rơi sau khi xung đầu đã kết thúc (10 ms), nên kích được: ngõ ra = 1 trong [0; 10] ms và [12; 22] ms. Xung thứ ba ở 15 ms nằm trong xung thứ hai nên bị bỏ qua." },
    }),
    el("div", { class: "card", style: { padding: "10px", marginTop: "10px" } }, [
      el("div", { class: "small", style: { fontWeight: "600", marginBottom: "6px" }, text: "Giản đồ của Ví dụ 5 (xung Trigger và Reset tích cực mức thấp: nằm ở 1, kéo xuống 0 khi tác động)" }),
      oneShotDiagram({ T: 10, trig: tr, rst: rs, tEnd: 30, unit: "ms" }),
    ]),
    p("<strong>Tóm ý:</strong> T = 1,1RC (555) hoặc 0,7RC (cổng logic). Luôn đổi sang Ω, F, giây; chọn điện trở chuẩn rồi tính lại T. Với chuỗi xung kích, xét từng xung theo hai câu hỏi: mạch đang nghỉ hay đang tạo xung, và chân 4 có đang ở 0 không."),
  );
}

// ---- 5. Interactive demonstrations ------------------------------------------------------------
const R_LIST = [[1e3, "1 kΩ"], [10e3, "10 kΩ"], [47e3, "47 kΩ"], [100e3, "100 kΩ"], [470e3, "470 kΩ"], [1e6, "1 MΩ"]];
const C_LIST = [[1e-9, "1 nF"], [10e-9, "10 nF"], [100e-9, "100 nF"], [1e-6, "1 µF"], [10e-6, "10 µF"], [47e-6, "47 µF"], [100e-6, "100 µF"], [470e-6, "470 µF"], [1000e-6, "1000 µF"]];

function secWidget() {
  return section(
    "Thực hành: phòng thí nghiệm 555 đơn ổn",
    p("Hai hoạt động dưới đây giúp bạn kiểm chứng những gì vừa học. Hãy <strong>dự đoán trước</strong> mỗi lần bạn bấm nút."),
    labWidget(),
    predictGame(),
    p("<strong>Tóm ý:</strong> xung kích chỉ có tác dụng khi mạch đang nghỉ; Reset luôn cắt xung; giữ nút kích quá lâu làm ngõ ra kéo dài hơn T."),
  );
}

// Live simulation: time advances in small steps; the diagram scrolls like an oscilloscope.
function labWidget() {
  const st = { R: 100e3, C: 10e-6, speed: 1, paused: false, holdTrig: false, holdRst: false };
  let sim = null;
  let seen = false;
  let timer = null;

  const host = el("div", { style: { overflowX: "auto" } });
  const info = el("div", { class: "small", style: { marginBottom: "6px" } });
  const cells = {};
  const statusRow = (key, label) => {
    cells[key] = el("td", { class: "mono", style: { textAlign: "center", fontWeight: "700" } });
    return el("tr", {}, [el("td", { html: label }), cells[key]]);
  };
  const statusTable = el("table", { class: "tbl tbl-bordered", style: { minWidth: "260px" } }, [
    el("tbody", {}, [
      statusRow("S", "Ngõ S (chân 2 &lt; 1/3 " + VCC + ")"),
      statusRow("R", "Ngõ R (" + VC + " &gt; 2/3 " + VCC + ")"),
      statusRow("Q", "Q = ngõ ra (chân 3)"),
      statusRow("T", "Transistor xả"),
      statusRow("V", VC + " (" + VCC + " = 5 V)"),
    ]),
  ]);

  function newSim() {
    const T = mono555(st.R, st.C).tW;
    sim = { T, tau: T / LN3, t: 0, Q: 0, Vc: 0, trigUntil: -1, prevTrig: false, trig: [[0, 1]], vc: [[0, 0]], out: [[0, 0]], rst: [[0, 1]], ign: [], done: [], start: null, lastS: 0, lastR: 0, lastRst: 0 };
  }

  function step() {
    const dt = (sim.T / 75) * st.speed;
    sim.t += dt;
    const trigLow = st.holdTrig || sim.t < sim.trigUntil;
    const rstLow = st.holdRst;
    if (trigLow && !sim.prevTrig && (sim.Q === 1 || rstLow)) sim.ign.push(sim.t);
    if (trigLow !== sim.prevTrig) sim.trig.push([sim.t, trigLow ? 0 : 1]);
    if (rstLow !== !!sim.lastRst) sim.rst.push([sim.t, rstLow ? 0 : 1]);
    sim.lastRst = rstLow ? 1 : 0;
    sim.prevTrig = trigLow;
    const ffR = sim.Vc > 2 / 3;
    const prevQ = sim.Q;
    if (rstLow) sim.Q = 0;
    else if (trigLow) sim.Q = 1;
    else if (ffR) sim.Q = 0;
    if (sim.Q === 1 && prevQ === 0) sim.start = sim.t;
    if (sim.Q === 0 && prevQ === 1) {
      sim.done.push({ t0: sim.start, t1: sim.t, cut: rstLow });
      sim.start = null;
    }
    if (sim.Q !== prevQ) sim.out.push([sim.t, sim.Q]);
    sim.Vc = sim.Q === 1 ? 1 - (1 - sim.Vc) * Math.exp(-dt / sim.tau) : 0;
    sim.vc.push([sim.t, sim.Vc * 5]);
    sim.lastS = trigLow ? 1 : 0;
    sim.lastR = ffR ? 1 : 0;
  }

  function trim(pts, t0) {
    if (pts.length < 3000) return;
    let i = 0;
    while (i + 1 < pts.length && pts[i + 1][0] < t0) i++;
    if (i > 0) pts.splice(0, i);
  }

  function draw() {
    const T = sim.T;
    const W = 3.2 * T;
    const t0 = Math.max(0, sim.t - W);
    const unit = T >= 1 ? "s" : T >= 1e-3 ? "ms" : "µs";
    const k = T >= 1 ? 1 : T >= 1e-3 ? 1e3 : 1e6;
    for (const a of [sim.trig, sim.out, sim.rst, sim.vc]) trim(a, t0);
    const bitWin = (pts) => {
      let v0 = pts[0][1];
      const out = [];
      for (const [t, v] of pts) {
        if (t <= t0) v0 = v;
        else out.push([(t - t0) * k, v]);
      }
      return [[0, v0], ...out];
    };
    const vcWin = [];
    let prev = null;
    for (const [t, v] of sim.vc) {
      if (t < t0) { prev = [t, v]; continue; }
      vcWin.push([(t - t0) * k, v]);
    }
    if (prev) vcWin.unshift([(prev[0] - t0) * k, prev[1]]);
    const labels = [];
    for (const d of sim.done) if (d.t0 >= t0) labels.push({ t: (d.t0 - t0) * k, to: (d.t1 - t0) * k, text: d.cut ? "bị Reset cắt" : "T ≈ " + formatTime(T, 3) });
    for (const t of sim.ign) if (t >= t0) labels.push({ t: (t - t0) * k, text: "bị bỏ qua" });
    clear(host);
    host.appendChild(timingDiagram({
      mode: "continuous",
      duration: W * k,
      width: 680,
      nameWidth: 96,
      timeLabels: labels,
      axis: { unit },
      signals: [
        { name: "Trigger (2)", kind: "bit", points: bitWin(sim.trig) },
        { name: VC, kind: "analog", points: vcWin, vMin: 0, vMax: 5, unit: "V", thresholds: [{ v: 10 / 3, label: "2/3 " + VCC }] },
        { name: "Output (3)", kind: "bit", points: bitWin(sim.out) },
        { name: "Reset (4)", kind: "bit", points: bitWin(sim.rst) },
      ],
    }));
    const set = (key, text, on) => {
      cells[key].textContent = text;
      cells[key].style.background = on ? COLORS.logic1Bg : COLORS.logic0Bg;
    };
    set("S", String(sim.lastS), sim.lastS === 1);
    set("R", String(sim.lastR), sim.lastR === 1);
    set("Q", String(sim.Q), sim.Q === 1);
    cells.T.textContent = sim.Q === 1 ? "Tắt (tụ đang nạp)" : "Dẫn (tụ bị giữ ở 0 V)";
    cells.T.style.background = sim.Q === 1 ? COLORS.logic1Bg : COLORS.logic0Bg;
    cells.V.textContent = fx(sim.Vc * 5, 2) + " V";
    cells.V.style.background = "";
  }

  function tick() {
    if (!host.isConnected) {
      if (seen) { clearInterval(timer); timer = null; }
      return;
    }
    seen = true;
    if (!st.paused) step();
    draw();
  }

  function restart() {
    newSim();
    info.innerHTML = "Độ rộng xung lý thuyết: <strong>T = ln 3 · R · C ≈ " + formatTime(sim.T, 3) + "</strong> (RC = " + formatTime(st.R * st.C, 3) + "). Ở tốc độ ×1, một xung kéo dài khoảng 3 giây thực.";
    draw();
  }

  const mkSelect = (list, cur, onSel) => {
    const s = el("select", { style: { padding: "4px 6px" } }, list.map(([v, label]) => el("option", { value: String(v), text: label })));
    s.value = String(cur);
    s.addEventListener("change", () => onSel(Number(s.value)));
    return s;
  };
  const holdButton = (label, cls, key) => {
    const b = el("button", { class: cls, text: label, style: { touchAction: "none", userSelect: "none" } });
    const on = (v) => () => { st[key] = v; b.style.opacity = v ? "0.75" : "1"; };
    b.addEventListener("pointerdown", on(true));
    for (const ev of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(ev, on(false));
    return b;
  };
  const shortBtn = el("button", {
    class: "btn btn-primary btn-sm",
    text: "Kích (xung ngắn)",
    onclick: () => { sim.trigUntil = sim.t + 3 * (sim.T / 75) * st.speed; if (st.paused) { st.paused = false; pauseBtn.textContent = "Tạm dừng"; } },
  });
  const pauseBtn = el("button", {
    class: "btn btn-outline btn-sm",
    text: "Tạm dừng",
    onclick: () => { st.paused = !st.paused; pauseBtn.textContent = st.paused ? "Chạy tiếp" : "Tạm dừng"; },
  });
  const speedSel = mkSelect([[0.5, "×0,5"], [1, "×1"], [2, "×2"]], 1, (v) => { st.speed = v; });

  const ctrl = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "end", marginBottom: "8px" } }, [
    el("label", { class: "small" }, [el("div", { text: "Điện trở R", style: { fontWeight: "600" } }), mkSelect(R_LIST, st.R, (v) => { st.R = v; restart(); })]),
    el("label", { class: "small" }, [el("div", { text: "Tụ điện C", style: { fontWeight: "600" } }), mkSelect(C_LIST, st.C, (v) => { st.C = v; restart(); })]),
    el("label", { class: "small" }, [el("div", { text: "Tốc độ", style: { fontWeight: "600" } }), speedSel]),
    pauseBtn,
    el("button", { class: "btn btn-outline btn-sm", text: "Xóa giản đồ", onclick: restart }),
  ]);
  const actions = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", margin: "8px 0" } }, [
    shortBtn,
    holdButton("Giữ nút kích", "btn btn-outline btn-sm", "holdTrig"),
    holdButton("Giữ Reset (chân 4 = 0)", "btn btn-outline btn-sm", "holdRst"),
  ]);

  restart();
  timer = setInterval(tick, 40);

  return el("div", { class: "card", style: { padding: "14px", marginTop: "10px" } }, [
    el("h3", { text: "Phòng thí nghiệm: 555 đơn ổn chạy theo thời gian", style: { marginTop: 0 } }),
    ctrl,
    info,
    actions,
    host,
    el("div", { style: { overflowX: "auto", marginTop: "8px" } }, [statusTable]),
    el("div", { class: "card card-soft-butter", style: { padding: "10px", marginTop: "10px" } }, [
      el("strong", { text: "Thử lần lượt, mỗi lần dự đoán trước: " }),
      el("ol", { class: "small", style: { lineHeight: "1.7", margin: "4px 0 0" } }, [
        el("li", { html: "Bấm <em>Kích</em> một lần. Ngõ ra lên 1 bao lâu? " + VC + " dừng ở đâu?" }),
        el("li", { html: "Bấm <em>Kích</em> khi ngõ ra đang bằng 1. Điều gì xảy ra? (Giản đồ sẽ đánh dấu “bị bỏ qua”.)" }),
        el("li", { html: "Bấm <em>Kích</em>, rồi giữ <em>Reset</em> khi xung đang chạy. Xung kết thúc lúc nào?" }),
        el("li", { html: "Giữ nút kích lâu hơn T. Ngõ ra về 0 lúc nào? Bảng S, R giải thích vì sao." }),
        el("li", { html: "Đổi R hoặc C và kiểm tra T = ln 3 · RC. Điện áp " + VCC + " không có trong công thức nên không cần chỉnh." }),
      ]),
    ]),
  ]);
}

const SCENARIOS = [
  { T: 4, trig: [0, 2, 5, 6.5, 10], rst: [8], tEnd: 15 },
  { T: 3, trig: [1, 3, 4.5, 8], rst: [2], tEnd: 12 },
  { T: 1.5, trig: [0, 0.5, 1.6, 3.2, 4], rst: [], tEnd: 6 },
];

// Predict-then-reveal: classify each trigger pulse, then compare with the model.
function predictGame() {
  const box = el("div");
  let idx = -1;
  function next() {
    idx = (idx + 1) % SCENARIOS.length;
    const sc = SCENARIOS[idx];
    const trig = sc.trig.map((t) => ({ t, w: 0.05 * sc.T }));
    const rst = sc.rst.map((t) => ({ t, w: 0.06 * sc.T }));
    const real = runEvents(sc.T, trig, rst);
    const guess = sc.trig.map(() => null);
    clear(box);
    box.appendChild(el("p", { html: `Mạch đơn ổn 555 có <strong>T = ${fx(sc.T, 1)} s</strong>. Chân 2 nhận xung kích (xung âm ngắn) tại: ${sc.trig.map((t) => "<strong>" + fx(t, 1) + " s</strong>").join(", ")}.` + (sc.rst.length ? ` Chân 4 (Reset) bị kéo xuống 0 một lúc ngắn tại <strong>${sc.rst.map((t) => fx(t, 1) + " s").join(", ")}</strong>.` : " Không dùng Reset.") }));
    box.appendChild(el("p", { class: "small text-2", text: "Với mỗi xung kích, chọn điều xảy ra:" }));
    const rows = sc.trig.map((t, i) => {
      const opts = [["pulse", "Tạo xung đủ T"], ["cut", "Tạo xung nhưng bị Reset cắt"], ["ignored", "Bị bỏ qua"]];
      const btns = opts.map(([key, label]) => {
        const b = el("button", { class: "btn btn-outline btn-sm", text: label });
        b.addEventListener("click", () => {
          guess[i] = key;
          for (const x of btns) x.style.background = "";
          b.style.background = COLORS.butter;
        });
        return b;
      });
      return { row: el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center", margin: "6px 0" } }, [el("span", { class: "mono", style: { minWidth: "70px" }, text: "t = " + fx(t, 1) + " s" }), ...btns]), i };
    });
    for (const r of rows) box.appendChild(r.row);
    const fb = el("div", { class: "small", style: { marginTop: "8px", lineHeight: "1.7" } });
    const diag = el("div", { style: { marginTop: "8px" } });
    box.appendChild(el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "8px" } }, [
      el("button", {
        class: "btn btn-primary btn-sm",
        text: "Kiểm tra",
        onclick: () => {
          if (guess.some((g) => g == null)) { fb.textContent = "Hãy chọn một đáp án cho mỗi xung kích trước khi kiểm tra."; return; }
          const lines = real.results.map((r, i) => {
            const ok = guess[i] === r.kind;
            const span = r.kind === "ignored" ? "" : ` (ngõ ra = 1 từ ${fx(r.t, 1)} s đến ${fx(r.t1, 1)} s)`;
            return `<span style="color:${ok ? "#2f7d4f" : "#b04040"}"><strong>${ok ? "Đúng" : "Chưa đúng"}</strong></span> – xung tại ${fx(r.t, 1)} s: ${r.why}${span}.`;
          });
          fb.innerHTML = lines.join("<br>");
          clear(diag);
          diag.appendChild(oneShotDiagram({ T: sc.T, trig, rst, tEnd: sc.tEnd, unit: "s", withReset: sc.rst.length > 0 }));
        },
      }),
      el("button", { class: "btn btn-outline btn-sm", text: "Tình huống khác", onclick: next }),
    ]));
    box.appendChild(fb);
    box.appendChild(diag);
  }
  next();
  return el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "12px" } }, [
    el("h3", { text: "Đoán trước rồi kiểm tra: xung nào được kích, xung nào bị bỏ?", style: { marginTop: 0 } }),
    box,
  ]);
}

// ---- 6. Quiz ------------------------------------------------------------------------------------
function quiz() {
  return quizSection("monostable-one-shot", [
    {
      prompt: "Mạch đơn ổn có bao nhiêu trạng thái bền?",
      options: [{ label: "0" }, { label: "1" }, { label: "2" }, { label: "3" }],
      answer: 1,
      hint: "Hãy nhớ đèn cầu thang: trạng thái nào mạch tự giữ được mãi?",
      explanation: "Chỉ trạng thái nghỉ là bền; trạng thái sau khi kích tự kết thúc. (0 là mạch dao động, 2 là flip-flop.)",
    },
    {
      prompt: "555 đơn ổn có R = 47 kΩ, C = 22 µF. Độ rộng xung gần nhất với giá trị nào?",
      options: [{ label: "0,72 s" }, { label: "1,14 s" }, { label: "2,07 s" }, { label: "11,4 s" }],
      answer: 1,
      hint: "T ≈ 1,1RC; nhớ kΩ × µF = ms.",
      explanation: `RC = 47 kΩ × 22 µF = 1,034 s; T = 1,0986 × 1,034 ≈ ${fx(mono555(47e3, 22e-6).tW, 3)} s. (0,72 s là lỗi dùng 0,693 thay cho 1,1.)`,
    },
    {
      prompt: "Để kích 555 đơn ổn, điện áp chân 2 phải:",
      options: [{ label: "Lên trên 2/3 V<sub>CC</sub>" }, { label: "Xuống dưới 1/3 V<sub>CC</sub>" }, { label: "Bằng V<sub>CC</sub>" }, { label: "Bằng 1/2 V<sub>CC</sub>" }],
      answer: 1,
      hint: "Chân 2 đi vào mạch so sánh SS2.",
      explanation: "SS2 cho ngõ S = 1 khi V<sub>2</sub> < 1/3 V<sub>CC</sub>. Vì vậy xung kích là xung <strong>âm</strong> (đi xuống).",
    },
    {
      prompt: "555 đơn ổn có T = 1 s đang tạo xung (đã được 0,3 s) thì có thêm một xung kích. Ngõ ra:",
      options: [{ label: "Vẫn kết thúc tại 1 s tính từ xung kích đầu" }, { label: "Kéo dài thêm 1 s" }, { label: "Tắt ngay" }, { label: "Bắt đầu dao động" }],
      answer: 0,
      hint: "Lúc đó Q đã bằng 1 chưa? Xung kích thêm có làm gì với flip-flop?",
      explanation: "555 cơ bản không kích lại được: xung kích thêm chỉ đặt S = 1 trong khi Q đã bằng 1, nên không có gì thay đổi.",
    },
    {
      prompt: "Vì sao đơn ổn 555 dùng ln 3 còn mạch dao động 555 dùng ln 2?",
      options: [
        { label: "Đơn ổn nạp từ 0 lên 2/3 V<sub>CC</sub>; dao động nạp từ 1/3 lên 2/3 V<sub>CC</sub>" },
        { label: "Đơn ổn dùng hai tụ" },
        { label: "Hai mạch dùng V<sub>CC</sub> khác nhau" },
        { label: "Giáo trình in nhầm" },
      ],
      answer: 0,
      hint: "So hai điểm xuất phát của tụ.",
      explanation: "Đơn ổn: (V<sub>CC</sub> − 0)/(V<sub>CC</sub> − 2/3 V<sub>CC</sub>) = 3. Dao động: (V<sub>CC</sub> − 1/3 V<sub>CC</sub>)/(V<sub>CC</sub> − 2/3 V<sub>CC</sub>) = 2. Khác nhau vì điểm xuất phát khác nhau.",
    },
  ]);
}

// ---- 7. Exercises -------------------------------------------------------------------------------
function exercises() {
  const e1 = mono555(10e3, 47e-6).tW;
  const e2 = LN2 * 47e3 * 10e-9;
  const e3R = 5 / (LN3 * 47e-6);
  const e3T = mono555(100e3, 47e-6).tW;
  const ev = runEvents(2, [0, 1.5, 2.5, 3, 5].map((t) => ({ t, w: 0.05 })), []);
  const spans = ev.pulses.map((pl) => `[${fx(pl.t0, 1)}; ${fx(pl.t1, 1)}] s`).join(", ");
  return section(
    "Bài tập",
    exercise(
      "Bài 1 (dễ): tính xuôi",
      "Mạch đơn ổn 555 có R = 10 kΩ, C = 47 µF. Tính T.",
      ["T = ln 3 · R · C. Đổi µF ra F trước: 47 µF = 0,000047 F."],
      `RC = 10000 × 0,000047 = 0,47 s. T = 1,0986 × 0,47 ≈ <strong>${fx(e1, 3)} s</strong> (dùng 1,1 thì 0,517 s).`,
    ),
    exercise(
      "Bài 2 (dễ): đơn ổn cổng NAND",
      "Đơn ổn hai cổng NAND có R = 47 kΩ, C = 10 nF. Tính độ rộng xung. Ngõ ra là xung âm hay dương?",
      ["Hệ số của đơn ổn cổng NAND là ln 2 ≈ 0,693, không phải 1,1.", "kΩ × nF = µs."],
      `RC = 47 kΩ × 10 nF = 470 µs; T = 0,693 × 470 µs ≈ <strong>${fx(e2 * 1e6, 0)} µs</strong>. Ngõ ra Z là xung <strong>âm</strong> (bình thường Z = 1, trong lúc tạo xung Z = 0).`,
    ),
    exercise(
      "Bài 3 (vừa): chọn R",
      "Cần một xung 5 s và chỉ có sẵn tụ 47 µF. Tính R, chọn điện trở chuẩn 100 kΩ rồi tính T thực tế.",
      ["R = T / (ln 3 · C).", "Đổi 47 µF = 0,000047 F."],
      `R = 5 / (1,0986 × 0,000047) ≈ <strong>${fx(e3R / 1e3, 1)} kΩ</strong>. Với 100 kΩ: T = 1,0986 × 100000 × 0,000047 ≈ <strong>${fx(e3T, 2)} s</strong> (lệch khoảng 3%).`,
    ),
    exercise(
      "Bài 4 (vừa – khó): chuỗi xung kích",
      "555 đơn ổn có T = 2 s. Các xung kích ngắn đến tại t = 0; 1,5 s; 2,5 s; 3 s; 5 s. Liệt kê các khoảng ngõ ra bằng 1.",
      ["Xét từng xung theo thứ tự thời gian: tại thời điểm đó mạch đang nghỉ hay đang tạo xung?", "Một xung bắt đầu ở t kết thúc ở t + 2 s. Xung kích rơi vào khoảng đó thì bị bỏ qua."],
      `Ngõ ra bằng 1 trong: <strong>${spans}</strong>. Xung ở 1,5 s bị bỏ qua (xung đầu chạy tới 2 s); xung ở 3 s bị bỏ qua (xung 2,5 s chạy tới 4,5 s); xung ở 5 s kích được vì mạch đã nghỉ từ 4,5 s.`,
    ),
    exercise(
      "Bài 5 (giải thích bằng lời): giữ nút quá lâu",
      "Một bạn dùng nút nhấn làm xung kích cho 555 đơn ổn T = 0,5 s nhưng giữ nút suốt 2 s. Bạn thấy đèn sáng gần 2 s chứ không phải 0,5 s. Giải thích vì sao.",
      ["Khi nút còn được giữ, chân 2 ở mức nào? Ngõ S bằng mấy?", "Khi tụ đạt 2/3 V<sub>CC</sub> thì ngõ R = 1. Lúc đó S vẫn bằng 1 thì flip-flop làm gì?"],
      "Giữ nút làm chân 2 luôn ở dưới 1/3 V<sub>CC</sub>, nên ngõ S = 1 trong suốt thời gian giữ. Sau 0,5 s tụ đạt 2/3 V<sub>CC</sub> và ngõ R cũng bằng 1. Flip-flop của 555 ưu tiên ngõ kích, nên Q vẫn bằng 1 và ngõ ra không về 0. Chỉ khi nhả nút (S = 0), flip-flop mới bị xóa, tức sau khoảng 2 s. Muốn đúng 0,5 s thì xung kích phải ngắn hơn T, tức nhấn nhanh, hoặc phải thêm một mạch đổi cú nhấn dài thành xung kích ngắn (ngoài phạm vi bài này). <em>(Việc ngõ kích được ưu tiên là đặc tính của 555 thực tế, ngoài giáo trình.)</em>",
    ),
  );
}

// ---- 8. Summary -----------------------------------------------------------------------------------
function wrapUp() {
  return section(
    "Tóm tắt",
    summary(null, [
      "Mạch đơn ổn có <strong>một</strong> trạng thái bền (nghỉ). Xung kích đưa nó sang trạng thái không bền trong thời gian T do R và C quyết định, rồi nó tự quay về.",
      "Độ rộng xung: <strong>T = RC · ln 3 ≈ 1,1RC</strong> cho 555; <strong>T ≈ 0,7RC</strong> cho mạch đơn ổn dùng cổng NAND/NOR. Hai hằng số khác nhau vì tụ đi qua những quãng điện áp khác nhau.",
      "555 được kích bằng xung <strong>âm</strong> ở chân 2 (V<sub>2</sub> &lt; 1/3 V<sub>CC</sub>); xung kích phải ngắn hơn T. Ngõ ra có cùng độ rộng T dù nhấn nhanh hay chậm.",
      "555 cơ bản <strong>không kích lại được</strong>: xung kích thêm trong lúc đang tạo xung bị bỏ qua. Kéo chân 4 (Reset) xuống 0 sẽ cắt xung ngay.",
      "Khi thiết kế: chọn C, tính R = T / (ln 3 · C), chọn điện trở chuẩn rồi <strong>tính lại T</strong>.",
    ]),
    p("<strong>Liên hệ và bài tiếp theo:</strong> mạch dao động ở bài 78 cấp xung nhịp cho mạch đếm và thanh ghi; mạch đơn ổn dùng để chống dội nút nhấn, tạo độ trễ và hẹn giờ. Bài 80 mở đầu chương bộ nhớ (chương 12), một phần chính của giáo trình chứ không phải phần tùy chọn: ta sẽ xem các mạch lưu trữ nhiều bit được tổ chức thế nào."),
  );
}
