// Lesson 74 (optional, electronics extension): logic-family voltage levels and noise margin (TTL / CMOS).
// Outline: docs/outlines/C10-C11.md, section C10-L1. Numbers come from js/utils/logic-families.js.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { TTL, CMOS5, CMOS33, classifyInput, noiseMargins, noiseCheck } from "../utils/logic-families.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const MINUS = "−";

export default {
  id: "logic-families-noise-margin",
  order: 74,
  title: "Mức điện áp logic và lề nhiễu TTL/CMOS",
  subtitle: "Vì sao một ngõ ra “mức 1” của IC này có thể không được IC kia hiểu là 1?",
  objective:
    "Đọc bốn thông số V_IL, V_IH, V_OL, V_OH của họ TTL và CMOS; phân loại một điện áp vào là 0, 1 hay vùng không xác định; tính lề nhiễu V_NH, V_NL; kiểm tra hai IC khác họ có nối trực tiếp với nhau được không.",
  render,
};

const FAMS = [
  ["TTL", "TTL (5 V)", TTL],
  ["CMOS5", "CMOS 5 V", CMOS5],
  ["CMOS33", "CMOS 3,3 V", CMOS33],
];

// ---- small formatting helpers ---------------------------------------------------------------
// Volts with decimal comma, at most 2 decimals (formatSI would turn 0,47 V into "470 mV").
function fmtV(v) {
  const r = Number(v.toFixed(2));
  let s = String(Math.abs(r));
  if (!s.includes(".")) s += ".0"; // always show a decimal: "2,0 V", not "2 V"
  return (r < 0 ? MINUS : "") + s.replace(".", ",") + " V";
}
const num = (v) => fmtV(v).replace(" V", "");
const readText = (c) => (c === 0 ? "0" : c === 1 ? "1" : "không xác định");
const readBg = (c) => (c === 0 ? COLORS.logic0Bg : c === 1 ? COLORS.logic1Bg : COLORS.logicXBg);

const Vsub = (name, tag) => `V<sub>${name}${tag ? `(${tag})` : ""}</sub>`;
const VIL = Vsub("IL", "max");
const VIH = Vsub("IH", "min");
const VOL = Vsub("OL", "max");
const VOH = Vsub("OH", "min");
const VNH = "V<sub>NH</sub>";
const VNL = "V<sub>NL</sub>";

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
        return el("td", { html: cell.html, class: i ? "mono" : "", style: { textAlign: i ? "center" : "left", background: cell.bg || "" } });
      })))),
    ]),
  ]);
}

// ===============================================================================================
function render(container) {
  resetSectionCounter();
  clear(container);

  container.appendChild(secObjectives());
  container.appendChild(secIntuition());
  container.appendChild(secConcept());
  container.appendChild(secNoiseMargin());
  container.appendChild(secMixed());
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
      el("span", { html: "Bài này thiên về điện tử. Bạn có thể bỏ qua mà vẫn học tiếp được các bài về mạch số; nhưng nếu muốn hiểu vì sao hai IC “cùng nguồn 5 V” vẫn có thể không nói chuyện được với nhau thì đây là bài dành cho bạn." }),
    ]),
    p("Sau bài này, bạn có thể:"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>Đọc</strong> bốn thông số " + VIL + ", " + VIH + ", " + VOL + ", " + VOH + " của họ TTL và CMOS." }),
      el("li", { html: "<strong>Phân loại</strong> một điện áp ở ngõ vào là 0, 1 hay vùng không xác định." }),
      el("li", { html: "<strong>Tính</strong> lề nhiễu " + VNH + " và " + VNL + "." }),
      el("li", { html: "<strong>Kiểm tra</strong> hai IC khác họ có nối trực tiếp với nhau được không." }),
    ]),
    p("<span class='small text-2'>Bài 4 (Mức logic) đã dạy: điện áp thấp là 0, điện áp cao là 1, và ở giữa có <em>vùng không xác định</em>. Bài này làm cho ý đó chính xác hơn bằng số liệu của IC thật.</span>"),
  );
}

// ---- 2. Intuition --------------------------------------------------------------------------
function secIntuition() {
  return section(
    "Bài toán: 2,7 V là 0, 1 hay …?",
    p("Bạn nối ngõ ra của một cổng TTL (đang xuất mức 1) vào ngõ vào của một cổng CMOS chạy nguồn 5 V. Đồng hồ đo được <strong>2,7 V</strong> trên dây nối. Cổng CMOS sẽ hiểu đó là 0, là 1, hay … không hiểu gì?"),
    p("Ở bài 4, ta chỉ dùng <em>một</em> bộ ngưỡng (0,8 V và 2,0 V). Thực tế khác hơn:"),
    el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
      el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
        el("h3", { text: "Mỗi họ IC có ngưỡng riêng", style: { marginTop: 0 } }),
        el("p", { class: "small", html: "<strong>Họ IC logic</strong> (logic family) là nhóm IC dùng cùng công nghệ chế tạo, nên cùng nguồn và cùng mức điện áp. Họ khác nhau thì ngưỡng khác nhau." }),
      ]),
      el("div", { class: "card card-soft-lavender", style: { padding: "12px" } }, [
        el("h3", { text: "Ngõ ra và ngõ vào khác nhau", style: { marginTop: 0 } }),
        el("p", { class: "small", html: "Ngõ ra <em>hứa</em> một mức điện áp; ngõ vào <em>đòi</em> một mức điện áp. Hai con số này không trùng nhau, và khoảng chênh giữa chúng chính là thứ giúp mạch chống nhiễu." }),
      ]),
    ]),
    el("div", { class: "card", style: { padding: "12px", marginTop: "10px" } }, [
      el("strong", { text: "Ví von: " }),
      el("span", { html: "người giao hàng <em>hứa</em> “tôi giao trước 5 giờ”, còn khách <em>đòi</em> “chậm nhất 5 giờ 30 là nhận được”. Nửa tiếng dư ra là chỗ để xe kẹt đường mà vẫn không hỏng việc. " }),
      el("span", { class: "small text-2", html: "Chỗ ví von khác thực tế: ở mạch điện, “kẹt đường” là <em>nhiễu</em> điện, nó có thể làm điện áp tăng hoặc giảm, và có hai chiều (mức cao lẫn mức thấp) cần bảo vệ." }),
    ]),
    p("Hãy giữ câu hỏi 2,7 V trong đầu: ta sẽ trả lời nó ở Ví dụ minh hoạ 1."),
  );
}

// ---- 3. Core concept: families + four parameters ------------------------------------------
function secConcept() {
  const cols = ["Họ", VIL, VIH, VOL, VOH];
  const rows = FAMS.map(([, label, f]) => [label, fmtV(f.VIL), fmtV(f.VIH), fmtV(f.VOL), fmtV(f.VOH)]);
  const cls = (f, v) => readText(classifyInput(v, f));
  return section(
    "Họ IC và bốn thông số điện áp",
    el("h3", { text: "Hai họ chính" }),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>TTL</strong> (Transistor–Transistor Logic): xây từ transistor lưỡng cực (BJT), nguồn cố định <strong>5 V</strong>." }),
      el("li", { html: "<strong>CMOS</strong> (Complementary MOS): xây từ cặp transistor MOSFET kênh n và kênh p, chạy được ở <strong>5 V</strong> hoặc <strong>3,3 V</strong>." }),
    ]),
    p("Mỗi IC có chân nguồn V<sub>CC</sub> (với CMOS thường ghi V<sub>DD</sub>) và chân đất GND. Hai chân này cấp điện cho <em>tất cả</em> cổng trong IC. Ví dụ IC 14 chân thường có chân 14 là V<sub>CC</sub> và chân 7 là GND."),
    el("h3", { text: "Bốn thông số: đọc ký hiệu từng chữ" }),
    p("Mỗi ký hiệu có dạng V + hai chữ. Chữ thứ nhất: <strong>I</strong> = input (ngõ vào) hoặc <strong>O</strong> = output (ngõ ra). Chữ thứ hai: <strong>L</strong> = low (thấp) hoặc <strong>H</strong> = high (cao)."),
    tableOf(
      ["Ký hiệu", "Ý nghĩa"],
      [
        [{ html: VIL, bg: COLORS.logic0Bg }, "Điện áp vào <strong>lớn nhất</strong> mà ngõ vào vẫn hiểu là <strong>0</strong>."],
        [{ html: VIH, bg: COLORS.logic1Bg }, "Điện áp vào <strong>nhỏ nhất</strong> mà ngõ vào vẫn hiểu là <strong>1</strong>."],
        [{ html: VOL, bg: COLORS.logic0Bg }, "Khi ngõ ra xuất 0, điện áp ra <strong>không cao hơn</strong> mức này."],
        [{ html: VOH, bg: COLORS.logic1Bg }, "Khi ngõ ra xuất 1, điện áp ra <strong>không thấp hơn</strong> mức này."],
      ],
    ),
    p("Chữ “max” và “min” trong ngoặc nhắc rằng đây là <em>giá trị biên đảm bảo</em>, không phải giá trị đo thực tế. Ngõ ra thật thường tốt hơn mức đảm bảo, nhưng thiết kế phải an toàn ngay cả trong trường hợp xấu nhất."),
    p("Số liệu của ba họ (theo giáo trình; <em>vùng không xác định</em> của ngõ vào là khoảng nằm giữa " + VIL + " và " + VIH + "):"),
    tableOf(cols, rows, { minWidth: "420px" }),
    el("div", { class: "alert alert-info" }, [
      el("strong", { text: "Lưu ý: " }),
      el("span", { html: "họ CMOS 3,3 V trong bảng có cùng bốn con số với TTL, nên hai họ này nối với nhau rất dễ. Còn CMOS 5 V thì khác hẳn." }),
    ]),
    el("div", { class: "alert alert-warning" }, [
      el("strong", { text: "Lỗi thường gặp: " }),
      el("span", { html: "nghĩ “vùng không xác định” nghĩa là ngõ vào đọc ra 0. Sai: ở vùng đó, cổng có thể hiểu là 0, hiểu là 1, hoặc dao động qua lại. Không ai bảo đảm điều gì." }),
    ]),
    exampleCard("Ví dụ minh hoạ 1: cùng một điện áp, hai họ hiểu khác nhau", {
      given: "Một ngõ vào nhận lần lượt 0,5 V; 1,2 V; 2,7 V. Hỏi ngõ vào đó đọc là gì nếu thuộc họ TTL, và nếu thuộc họ CMOS 5 V? (Đây cũng là câu trả lời cho bài toán 2,7 V ở đầu bài.)",
      steps: [
        [`Lấy ngưỡng của TTL từ bảng: ${VIL} = ${fmtV(TTL.VIL)}, ${VIH} = ${fmtV(TTL.VIH)}. Ngưỡng của CMOS 5 V: ${VIL} = ${fmtV(CMOS5.VIL)}, ${VIH} = ${fmtV(CMOS5.VIH)}.`, "chỉ ngưỡng của <em>ngõ vào</em> mới quyết định cách đọc."],
        [`0,5 V: TTL có 0,5 ≤ ${num(TTL.VIL)} nên đọc là <strong>0</strong>. CMOS 5 V có 0,5 ≤ ${num(CMOS5.VIL)} nên đọc là <strong>0</strong>.`, `điện áp không vượt ${VIL} thì được hiểu là 0.`],
        [`1,2 V: TTL có ${num(TTL.VIL)} &lt; 1,2 &lt; ${num(TTL.VIH)} nên là <strong>không xác định</strong>. CMOS 5 V có 1,2 ≤ ${num(CMOS5.VIL)} nên là <strong>0</strong>.`, "ở TTL, 1,2 V nằm giữa hai ngưỡng; ở CMOS 5 V, ngưỡng dưới cao hơn nên 1,2 V vẫn còn trong vùng 0."],
        [`2,7 V: TTL có 2,7 ≥ ${num(TTL.VIH)} nên là <strong>1</strong>. CMOS 5 V có ${num(CMOS5.VIL)} &lt; 2,7 &lt; ${num(CMOS5.VIH)} nên là <strong>không xác định</strong>.`, `muốn được hiểu là 1, CMOS 5 V cần ít nhất ${VIH} = ${fmtV(CMOS5.VIH)}.`],
      ],
      result: "0,5 V: (TTL, CMOS 5 V) = (0, 0). 1,2 V: (không xác định, 0). 2,7 V: (1, không xác định). Vậy 2,7 V từ ngõ ra TTL làm cổng CMOS 5 V “không hiểu gì”.",
      check: `Tính lại bằng chương trình cho 6 phép đọc trên: kết quả ${[0.5, 1.2, 2.7].map((v) => `${cls(TTL, v)}/${cls(CMOS5, v)}`).join(", ")} (TTL/CMOS 5 V), khớp.`,
      mistake: "dùng ngưỡng 0,8 V / 2,0 V của TTL cho mọi cổng. Với CMOS 5 V ngưỡng là 1,5 V / 3,5 V.",
      tryIt: { q: "TTL nhận 1,9 V và CMOS 5 V nhận 3,5 V. Mỗi cổng đọc là gì?", a: `TTL: ${num(TTL.VIL)} &lt; 1,9 &lt; ${num(TTL.VIH)} nên không xác định. CMOS 5 V: 3,5 ≥ ${num(CMOS5.VIH)} nên đọc là 1 (đúng bằng ngưỡng vẫn tính là 1). Kết quả: ${cls(TTL, 1.9)} và ${cls(CMOS5, 3.5)}.` },
    }),
    p("<strong>Tóm ý:</strong> mỗi họ IC có bốn con số riêng; điện áp vào được đọc theo ngưỡng <em>của ngõ vào</em>, và cùng một điện áp có thể có nghĩa khác nhau ở hai họ."),
  );
}

// ---- 4. Noise margin -----------------------------------------------------------------------
function secNoiseMargin() {
  const same = FAMS.map(([, label, f]) => {
    const m = noiseMargins(f, f);
    return [label, fmtV(f.VOH), fmtV(f.VIH), fmtV(m.VNH), fmtV(f.VIL), fmtV(f.VOL), fmtV(m.VNL)];
  });
  const mC5 = noiseMargins(CMOS5, CMOS5);
  const mT = noiseMargins(TTL, TTL);
  const nT = noiseCheck(TTL, TTL, 0.5);
  const nC = noiseCheck(CMOS5, CMOS5, 0.5);
  const nT3 = noiseCheck(TTL, TTL, 0.3);
  const guess = noiseMargins({ VOH: 3.0, VOL: 0.3 }, { VIH: 2.0, VIL: 0.9 });
  return section(
    "Lề nhiễu: khoảng đệm chống nhiễu",
    p("<strong>Nhiễu</strong> (noise) là sự thay đổi không mong muốn của điện áp trên dây, do dây dẫn gần nhau, do nguồn dao động hoặc do thiết bị khác phát ra. Nhiễu có thể kéo mức 1 xuống thấp hơn hoặc kéo mức 0 lên cao hơn."),
    p("Nhìn lại số liệu: ngõ ra hứa mức 1 <em>không thấp hơn</em> " + VOH + ", còn ngõ vào chỉ đòi mức 1 <em>không thấp hơn</em> " + VIH + ". Vì " + VOH + " &gt; " + VIH + ", ngõ ra “dư” một đoạn. Đoạn dư đó chính là <strong>lề nhiễu</strong> (noise margin): lượng nhiễu tối đa cộng vào tín hiệu mà ngõ vào vẫn đọc đúng."),
    el("h3", { text: "Công thức" }),
    el("div", { class: "card mono", style: { padding: "14px", lineHeight: "2.1", textAlign: "center", fontSize: "16px" } }, [
      el("div", { html: VNH + " = " + VOH + " (cổng thúc) − " + VIH + " (cổng tải)" }),
      el("div", { html: VNL + " = " + VIL + " (cổng tải) − " + VOL + " (cổng thúc)" }),
    ]),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>V<sub>NH</sub></strong>: lề nhiễu mức cao (H = high). <strong>V<sub>NL</sub></strong>: lề nhiễu mức thấp (L = low)." }),
      el("li", { html: "<strong>Cổng thúc</strong> (driver) là cổng <em>xuất</em> tín hiệu; <strong>cổng tải</strong> (load) là cổng <em>nhận</em> tín hiệu. Hai số V<sub>O…</sub> lấy của cổng thúc, hai số V<sub>I…</sub> lấy của cổng tải." }),
      el("li", { html: "Mẹo nhớ thứ tự trừ: luôn lấy <em>điều ngõ ra hứa</em> trừ <em>điều ngõ vào cần</em> (mức cao), và <em>điều ngõ vào chịu được</em> trừ <em>điều ngõ ra đạt tới</em> (mức thấp). Kết quả dương nghĩa là an toàn." }),
    ]),
    exampleCard("Ví dụ minh hoạ 2: lề nhiễu khi hai cổng cùng họ", {
      given: "Hai cổng cùng họ CMOS 5 V nối với nhau (cổng này thúc cổng kia). Tính " + VNH + " và " + VNL + ". Sau đó làm tương tự cho TTL.",
      steps: [
        [`Chọn số cho CMOS 5 V: ngõ ra có ${VOH} = ${fmtV(CMOS5.VOH)}, ${VOL} = ${fmtV(CMOS5.VOL)}; ngõ vào có ${VIH} = ${fmtV(CMOS5.VIH)}, ${VIL} = ${fmtV(CMOS5.VIL)}.`, "cả hai cổng cùng họ nên cùng bộ số; vai trò thúc/tải chỉ cho biết lấy số nào."],
        [`${VNH} = ${num(CMOS5.VOH)} − ${num(CMOS5.VIH)} = <strong>${fmtV(mC5.VNH)}</strong>.`, "mức 1 nhỏ nhất mà ngõ ra đảm bảo trừ mức 1 nhỏ nhất mà ngõ vào cần."],
        [`${VNL} = ${num(CMOS5.VIL)} − ${num(CMOS5.VOL)} = <strong>${fmtV(mC5.VNL)}</strong>.`, "mức 0 lớn nhất mà ngõ vào chịu được trừ mức 0 lớn nhất mà ngõ ra có thể đạt."],
        [`Lề nhiễu của cả mạch là số <em>nhỏ hơn</em>: min(${num(mC5.VNH)}; ${num(mC5.VNL)}) = <strong>${fmtV(mC5.min)}</strong>.`, "nhiễu có thể đến ở mức cao hoặc mức thấp; mạch hỏng ở mức nào yếu hơn trước."],
        [`TTL: ${VNH} = ${num(TTL.VOH)} − ${num(TTL.VIH)} = ${fmtV(mT.VNH)}; ${VNL} = ${num(TTL.VIL)} − ${num(TTL.VOL)} = ${fmtV(mT.VNL)}; lề của mạch là ${fmtV(mT.min)}.`, "cùng công thức, chỉ thay số của họ TTL."],
      ],
      result: `CMOS 5 V: ${VNH} = ${fmtV(mC5.VNH)}, ${VNL} = ${fmtV(mC5.VNL)}, lề mạch ${fmtV(mC5.min)}. TTL: cả hai lề đều ${fmtV(mT.VNH)}. CMOS 5 V chống nhiễu tốt hơn TTL.`,
      check: `Cộng ngược: ${num(CMOS5.VIH)} + ${num(mC5.VNH)} = ${num(CMOS5.VOH)} (đúng ${VOH}); ${num(CMOS5.VOL)} + ${num(mC5.VNL)} = ${num(CMOS5.VIL)} (đúng ${VIL}).`,
      mistake: `lấy ${VIH} − ${VOH} nên ra số âm (${fmtV(CMOS5.VIH - CMOS5.VOH)}). Số âm ở đây là do đảo thứ tự trừ, không phải mạch bị lỗi.`,
      tryIt: { q: `Một họ giả định có ${VOH} = 3,0 V; ${VOL} = 0,3 V; ${VIH} = 2,0 V; ${VIL} = 0,9 V. Tính ${VNH}, ${VNL}.`, a: `${VNH} = 3,0 − 2,0 = ${fmtV(guess.VNH)}; ${VNL} = 0,9 − 0,3 = ${fmtV(guess.VNL)}. Lề của mạch là ${fmtV(guess.min)}.` },
    }),
    p("Bảng tóm tắt cho ba họ (cùng họ nối với nhau):"),
    tableOf(["Họ", VOH, VIH, VNH, VIL, VOL, VNL], same, { minWidth: "520px" }),
    exampleCard("Ví dụ minh hoạ 3: nhiễu làm hỏng tín hiệu khi nào?", {
      given: "Cả hai cổng cùng họ. Một xung nhiễu 0,5 V kéo tín hiệu về phía sai (mức 1 bị kéo xuống, mức 0 bị kéo lên). Xét trường hợp xấu nhất của ngõ ra TTL, rồi của CMOS 5 V. Dự đoán trước: nhiễu 0,5 V so với lề nhiễu của mỗi họ thì sao?",
      steps: [
        [`TTL, mức 1: tín hiệu xấu nhất là ${num(TTL.VOH)} V, trừ nhiễu: ${num(TTL.VOH)} − 0,5 = <strong>${num(nT.vHigh)} V</strong>.`, "nhiễu kéo mức 1 xuống nên trừ."],
        [`So với ${VIH} = ${fmtV(TTL.VIH)}: ${num(nT.vHigh)} &lt; ${num(TTL.VIH)} nên ngõ vào TTL rơi vào <strong>vùng không xác định</strong> (lỗi).`, `0,5 V lớn hơn lề ${VNH} = ${fmtV(mT.VNH)}, nên vượt hết khoảng đệm.`],
        [`TTL, mức 0: ${num(TTL.VOL)} + 0,5 = <strong>${num(nT.vLow)} V</strong>, lớn hơn ${VIL} = ${fmtV(TTL.VIL)} nên cũng không xác định.`, `nhiễu kéo mức 0 lên nên cộng; 0,5 V cũng lớn hơn ${VNL} = ${fmtV(mT.VNL)}.`],
        [`CMOS 5 V, mức 1: ${num(CMOS5.VOH)} − 0,5 = <strong>${num(nC.vHigh)} V</strong> ≥ ${num(CMOS5.VIH)} nên vẫn đọc đúng <strong>1</strong>. Mức 0: ${num(CMOS5.VOL)} + 0,5 = ${num(nC.vLow)} V ≤ ${num(CMOS5.VIL)} nên vẫn đọc đúng <strong>0</strong>.`, `0,5 V nhỏ hơn cả ${VNH} = ${fmtV(mC5.VNH)} lẫn ${VNL} = ${fmtV(mC5.VNL)}.`],
      ],
      result: "Cùng xung nhiễu 0,5 V: TTL đọc sai (cả hai mức), CMOS 5 V đọc đúng cả hai mức.",
      check: `Quy tắc nhanh: đọc đúng khi nhiễu &lt; lề. TTL: 0,5 &gt; ${num(mT.min)} nên lỗi; CMOS 5 V: 0,5 &lt; ${num(mC5.min)} nên đúng. Khớp với phép trừ trực tiếp ở trên.`,
      mistake: "cộng nhiễu vào mức 1. Với mức 1, nhiễu nguy hiểm là nhiễu kéo <em>xuống</em>; với mức 0, là nhiễu kéo <em>lên</em>. Nhiễu đẩy cùng chiều tín hiệu thì vô hại.",
      tryIt: { q: "Với TTL, nhiễu chỉ 0,3 V thì ngõ vào đọc mức 1 và mức 0 ra sao?", a: `Mức 1: ${num(TTL.VOH)} − 0,3 = ${num(nT3.vHigh)} V ≥ ${num(TTL.VIH)} nên đọc đúng 1. Mức 0: ${num(TTL.VOL)} + 0,3 = ${num(nT3.vLow)} V ≤ ${num(TTL.VIL)} nên đọc đúng 0. Đúng vì 0,3 &lt; ${num(mT.min)}.` },
    }),
    el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "12px" } }, [
      el("h3", { text: "Lưu ý khi đối chiếu giáo trình", style: { marginTop: 0 } }),
      el("p", { class: "small", html: "Phần giải thích lề nhiễu trong giáo trình có hai chỗ in nhầm; công thức và Ví dụ 10-1 thì đúng:" }),
      el("ul", { class: "small", style: { lineHeight: "1.7" } }, [
        el("li", { html: "Khi giải thích " + VNL + ", sách viết nhầm V<sub>IH(max)</sub>; đúng phải là " + VIL + " (như công thức ở trên)." }),
        el("li", { html: "Ở Hình 10-5, nhãn “V<sub>IL(max)</sub> = 0,33 V” thực ra là " + VOL + " của CMOS 5 V (V<sub>IL(max)</sub> của họ này là 1,5 V)." }),
      ]),
      el("p", { class: "small", style: { marginBottom: 0 }, html: "Nếu thấy số liệu của bạn lệch với sách, hãy kiểm lại hai chỗ này trước. Bài này dùng đúng bảng số ở trên." }),
    ]),
    p("<strong>Tóm ý:</strong> lề nhiễu = khoảng dư giữa điều ngõ ra hứa và điều ngõ vào cần. Lề càng lớn, mạch càng chịu được nhiễu; lề của cả mạch là số nhỏ hơn trong " + VNH + " và " + VNL + "."),
  );
}

// ---- 5. Connecting two different families -------------------------------------------------
function secMixed() {
  const pairs = [
    [TTL, CMOS5, "TTL → CMOS 5 V"],
    [CMOS5, TTL, "CMOS 5 V → TTL"],
    [CMOS33, TTL, "CMOS 3,3 V → TTL"],
    [CMOS33, CMOS5, "CMOS 3,3 V → CMOS 5 V"],
  ];
  const mk = (d, l) => noiseMargins(d, l);
  const sgn = (v) => ({ html: fmtV(v), bg: v > 0 ? COLORS.successBg : COLORS.errorBg });
  const rows = pairs.map(([d, l, name]) => {
    const m = mk(d, l);
    return [name, sgn(m.VNH), sgn(m.VNL), { html: m.ok ? "Được" : "<strong>Không được</strong>", bg: m.ok ? COLORS.successBg : COLORS.errorBg }];
  });
  const a = mk(TTL, CMOS5);
  const b = mk(CMOS5, TTL);
  const c = mk(CMOS33, CMOS5);
  return section(
    "Nối hai họ khác nhau",
    p("Công thức không đổi; chỉ cần nhớ lấy " + VOH + ", " + VOL + " của <strong>cổng thúc</strong> và " + VIH + ", " + VIL + " của <strong>cổng tải</strong>. Nếu cả hai lề nhiễu đều dương thì nối trực tiếp được (về mặt điện áp). Nếu có lề âm, mức đó có thể rơi vào vùng không xác định ngay cả khi <em>không có</em> nhiễu."),
    exampleCard("Ví dụ minh hoạ 4: ngõ ra TTL thúc ngõ vào CMOS 5 V", {
      given: "Nối thẳng ngõ ra một cổng TTL vào ngõ vào một cổng CMOS 5 V. Có nối được không?",
      steps: [
        [`Cổng thúc là TTL: ${VOH} = ${fmtV(TTL.VOH)}, ${VOL} = ${fmtV(TTL.VOL)}. Cổng tải là CMOS 5 V: ${VIH} = ${fmtV(CMOS5.VIH)}, ${VIL} = ${fmtV(CMOS5.VIL)}.`, "số V<sub>O</sub> thuộc về cổng thúc, số V<sub>I</sub> thuộc về cổng tải."],
        [`${VNH} = ${num(TTL.VOH)} − ${num(CMOS5.VIH)} = <strong>${fmtV(a.VNH)}</strong>.`, "ngõ ra TTL chỉ hứa 2,4 V, còn ngõ vào CMOS đòi 3,5 V: hứa thấp hơn đòi, nên lề âm."],
        [`${VNL} = ${num(CMOS5.VIL)} − ${num(TTL.VOL)} = <strong>${fmtV(a.VNL)}</strong>.`, "mức 0 thì an toàn: 0,4 V thấp hơn xa ngưỡng 1,5 V."],
        ["Kết luận: mức 1 có nguy cơ bị đọc sai (có thể rơi vào vùng không xác định), mức 0 vẫn ổn.", "chỉ cần một lề âm là kết nối không đáng tin."],
      ],
      result: `${VNH} = ${fmtV(a.VNH)}, ${VNL} = ${fmtV(a.VNL)}: TTL → CMOS 5 V <strong>không</strong> nối trực tiếp được.`,
      check: `Thử trực tiếp: ngõ ra TTL xấu nhất ở mức 1 là ${num(TTL.VOH)} V, đem so với ngưỡng ngõ vào của CMOS 5 V được ${readText(classifyInput(TTL.VOH, CMOS5))}. Khớp với kết luận.`,
      mistake: "nghĩ “cùng nguồn 5 V thì nối được”. Nguồn giống nhau không có nghĩa ngưỡng giống nhau.",
      tryIt: { q: `Ngõ ra TTL thúc ngõ vào CMOS 3,3 V thì sao?`, a: `Cùng bộ số: ${VNH} = ${num(TTL.VOH)} − ${num(CMOS33.VIH)} = ${fmtV(mk(TTL, CMOS33).VNH)}; ${VNL} = ${num(CMOS33.VIL)} − ${num(TTL.VOL)} = ${fmtV(mk(TTL, CMOS33).VNL)}. Cả hai dương nên nối được về mặt điện áp.` },
    }),
    p("Áp dụng cùng cách tính cho các cặp còn lại:"),
    tableOf(["Cổng thúc → cổng tải", VNH, VNL, "Kết luận"], rows, { minWidth: "430px" }),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>CMOS 5 V → TTL:</strong> " + VNH + " = " + num(CMOS5.VOH) + " − " + num(TTL.VIH) + " = " + fmtV(b.VNH) + "; " + VNL + " = " + num(TTL.VIL) + " − " + num(CMOS5.VOL) + " = " + fmtV(b.VNL) + ". Cả hai dương." }),
      el("li", { html: "<strong>CMOS 3,3 V → CMOS 5 V:</strong> giống hệt TTL → CMOS 5 V vì CMOS 3,3 V có cùng số liệu với TTL: " + VNH + " = " + fmtV(c.VNH) + "." }),
    ]),
    el("div", { class: "alert alert-warning" }, [
      el("strong", { text: "Lưu ý: " }),
      el("span", { html: "bảng trên chỉ xét <em>điện áp</em>. Một ngõ ra còn phải cấp đủ <em>dòng</em> cho các ngõ vào nối vào nó (bài kế tiếp). Và ngõ ra 5 V đưa vào ngõ vào 3,3 V có thể vượt mức điện áp tối đa chân vào chịu được — phải kiểm tra datasheet của IC 3,3 V." }),
    ]),
    el("h3", { text: "Cách khắc phục khi lề âm" }),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "Thêm <strong>điện trở kéo lên</strong> (pull-up): một điện trở nối từ ngõ ra lên +5 V, kéo mức 1 lên gần 5 V. Cách chọn điện trở sẽ học ở bài sau; ở đây chỉ cần biết tên." }),
      el("li", { html: "<em>Ngoài giáo trình:</em> dùng dòng IC CMOS “HCT”, có ngưỡng ngõ vào tương thích TTL nên nhận mức 1 của TTL được." }),
    ]),
    el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "10px" } }, [
      el("h3", { text: "Ví dụ thực tế: vi điều khiển 3,3 V gặp module 5 V", style: { marginTop: 0 } }),
      el("p", { class: "small", html: "Nhiều bo mạch vi điều khiển hiện nay chạy 3,3 V, nhưng vẫn còn nhiều module và IC cũ chạy 5 V. Nếu một chân 3,3 V (ngõ ra mức 1 khoảng " + num(CMOS33.VOH) + " V) nối thẳng vào ngõ vào CMOS 5 V cần ít nhất " + num(CMOS5.VIH) + " V, lề mức cao là " + fmtV(c.VNH) + ": module có thể không nhận ra mức 1 và hoạt động chập chờn." }),
      el("p", { class: "small", style: { marginBottom: 0 }, html: "<strong>Hãy thử:</strong> trong minh hoạ ở mục sau, chọn cổng thúc = CMOS 3,3 V, cổng tải = CMOS 5 V và xem mũi tên mức cao." }),
    ]),
    p("<strong>Tóm ý:</strong> hai họ nối được hay không do lề nhiễu quyết định, và phải tính theo từng chiều: chiều TTL → CMOS 5 V khác chiều CMOS 5 V → TTL."),
  );
}

// ---- 6. Widget: voltage ruler --------------------------------------------------------------
function svgEl(tag, attrs = {}, text) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (text != null) n.textContent = text;
  return n;
}

function famSelect(value, onChange) {
  const s = el("select", { class: "select", style: { width: "100%" } }, FAMS.map(([k, label]) => el("option", { value: k, text: label })));
  s.value = value;
  s.addEventListener("change", () => onChange(s.value));
  return s;
}
const famOf = (key) => FAMS.find((x) => x[0] === key)[2];

function secWidget() {
  const st = { drv: "TTL", load: "CMOS5", noise: 0 };
  const W = 340, H = 270, TOP = 18, PH = 230;
  const Y = (v) => TOP + ((5 - v) / 5) * PH;
  const LX = 62, CW = 72, RX = 206;

  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", style: "max-width:340px;display:block;margin:0 auto" });
  const verdict = el("div", { style: { padding: "10px", borderRadius: "8px", fontWeight: "700", marginTop: "8px", textAlign: "center" } });
  const noiseOut = el("div", { class: "small", style: { marginTop: "8px", lineHeight: "1.7" } });
  const noiseLbl = el("span", { class: "mono", text: "0 V" });
  const slider = el("input", { type: "range", min: "0", max: "1.5", step: "0.05", value: "0", style: { width: "100%" } });

  function band(x, v0, v1, fill) {
    svg.appendChild(svgEl("rect", { x, y: Y(v1), width: CW, height: Y(v0) - Y(v1), fill, stroke: COLORS.borderStrong, "stroke-width": 1 }));
  }
  function txt(x, y, s, o = {}) {
    svg.appendChild(svgEl("text", { x, y, "font-size": o.size || 10, "text-anchor": o.anchor || "middle", fill: o.fill || COLORS.text, "font-weight": o.bold ? 700 : 400, "font-family": "inherit" }, s));
  }

  function draw() {
    const d = famOf(st.drv), l = famOf(st.load);
    const m = noiseMargins(d, l);
    const chk = noiseCheck(d, l, st.noise);
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    // scale
    for (let v = 0; v <= 5; v++) {
      svg.appendChild(svgEl("line", { x1: 22, x2: 28, y1: Y(v), y2: Y(v), stroke: COLORS.text3 }));
      txt(18, Y(v) + 3, v + " V", { anchor: "end", size: 9, fill: COLORS.text3 });
    }
    svg.appendChild(svgEl("line", { x1: 28, x2: 28, y1: Y(0), y2: Y(5), stroke: COLORS.text3 }));
    txt(LX + CW / 2, 11, "Cổng thúc (ra)", { bold: true, size: 10 });
    txt(RX + CW / 2, 11, "Cổng tải (vào)", { bold: true, size: 10 });

    // driver column
    band(LX, 0, d.VOL, COLORS.logic0Bg);
    band(LX, d.VOL, d.VOH, COLORS.logicXBg);
    band(LX, d.VOH, 5, COLORS.logic1Bg);
    txt(LX + CW / 2, Y(d.VOL / 2) + 3, "ra 0");
    txt(LX + CW / 2, Y((d.VOH + 5) / 2) + 3, "ra 1");
    txt(LX + CW / 2, Y(d.VOL) - 4, `VOL ${num(d.VOL)}`, { size: 9 });
    txt(LX + CW / 2, Y(d.VOH) + 11, `VOH ${num(d.VOH)}`, { size: 9 });

    // load column
    band(RX, 0, l.VIL, COLORS.logic0Bg);
    band(RX, l.VIL, l.VIH, COLORS.logicXBg);
    band(RX, l.VIH, 5, COLORS.logic1Bg);
    txt(RX + CW / 2, Y(l.VIL / 2) + 3, "đọc 0");
    txt(RX + CW / 2, Y((l.VIH + 5) / 2) + 3, "đọc 1");
    txt(RX + CW / 2, Y((l.VIL + l.VIH) / 2) + 3, "không xác định", { size: 9 });
    txt(RX + CW + 4, Y(l.VIL) + 3, `VIL ${num(l.VIL)}`, { anchor: "start", size: 9 });
    txt(RX + CW + 4, Y(l.VIH) + 3, `VIH ${num(l.VIH)}`, { anchor: "start", size: 9 });

    // margin arrows
    const arrow = (v0, v1, margin, label) => {
      const col = margin > 0 ? COLORS.success : COLORS.error;
      const x1 = LX + CW, x2 = RX, y1 = Y(v0), y2 = Y(v1);
      svg.appendChild(svgEl("line", { x1, y1, x2, y2, stroke: col, "stroke-width": 2.5 }));
      svg.appendChild(svgEl("circle", { cx: x1, cy: y1, r: 3, fill: col }));
      svg.appendChild(svgEl("circle", { cx: x2, cy: y2, r: 3, fill: col }));
      txt((x1 + x2) / 2, (y1 + y2) / 2 - 5, `${label} ${num(margin)}`, { bold: true, size: 10, fill: margin > 0 ? "#2f7d4f" : "#b04040" });
    };
    arrow(d.VOH, l.VIH, m.VNH, "VNH");
    arrow(d.VOL, l.VIL, m.VNL, "VNL");

    // worst-case markers under noise
    if (st.noise > 0) {
      const mark = (v, correct) => {
        svg.appendChild(svgEl("circle", { cx: RX + CW / 2, cy: Y(v), r: 6, fill: correct ? COLORS.success : COLORS.error, stroke: "#fff", "stroke-width": 2 }));
      };
      mark(Math.max(0, Math.min(5, chk.vHigh)), chk.high === 1);
      mark(Math.max(0, Math.min(5, chk.vLow)), chk.low === 0);
    }

    // readouts
    const ok = m.ok;
    verdict.textContent = ok ? "Nối trực tiếp được (về điện áp)" : "Không được: có lề nhiễu âm";
    verdict.style.background = ok ? COLORS.successBg : COLORS.errorBg;
    noiseOut.innerHTML =
      `<div>Mức 1 xấu nhất: ${num(d.VOH)} − ${num(st.noise)} = <strong>${num(chk.vHigh)} V</strong> → ngõ vào đọc <strong style="background:${readBg(chk.high)};padding:0 4px;border-radius:4px">${readText(chk.high)}</strong> ${chk.high === 1 ? "(đúng)" : "(LỖI)"}</div>` +
      `<div>Mức 0 xấu nhất: ${num(d.VOL)} + ${num(st.noise)} = <strong>${num(chk.vLow)} V</strong> → ngõ vào đọc <strong style="background:${readBg(chk.low)};padding:0 4px;border-radius:4px">${readText(chk.low)}</strong> ${chk.low === 0 ? "(đúng)" : "(LỖI)"}</div>` +
      (d.vcc > l.vcc ? `<div class="text-2" style="margin-top:4px">Chú ý: ngõ ra ${d.vcc} V có thể vượt mức tối đa của ngõ vào ${l.vcc} V; xem datasheet.</div>` : "");
    noiseLbl.textContent = fmtV(st.noise);
  }

  slider.addEventListener("input", () => {
    st.noise = Number(slider.value);
    draw();
  });

  const ctrl = el("div", { class: "grid grid-2", style: { gap: "10px", marginBottom: "10px" } }, [
    el("label", { class: "small" }, [el("div", { text: "Cổng thúc (ngõ ra)", style: { fontWeight: "600" } }), famSelect(st.drv, (v) => { st.drv = v; draw(); })]),
    el("label", { class: "small" }, [el("div", { text: "Cổng tải (ngõ vào)", style: { fontWeight: "600" } }), famSelect(st.load, (v) => { st.load = v; draw(); })]),
  ]);

  draw();

  const main = el("div", { class: "card", style: { padding: "14px" } }, [
    el("h3", { text: "Thước điện áp hai họ IC", style: { marginTop: 0 } }),
    p("Chọn họ cho cổng thúc và cổng tải. Mũi tên nối “điều ngõ ra hứa” với “điều ngõ vào cần”: <span style='color:#2f7d4f;font-weight:700'>xanh</span> là lề dương, <span style='color:#b04040;font-weight:700'>đỏ</span> là lề âm hoặc bằng 0. <strong>Dự đoán trước:</strong> TTL → CMOS 5 V sẽ có mũi tên nào đỏ? Sau đó kéo thanh nhiễu và để ý khi nào chấm tròn đổi từ xanh sang đỏ."),
    ctrl,
    svg,
    verdict,
    el("div", { style: { marginTop: "10px" } }, [
      el("label", { class: "small", style: { fontWeight: "600" } }, ["Biên độ nhiễu: ", noiseLbl]),
      slider,
      noiseOut,
    ]),
    el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "Chấm tròn trên cột phải là điện áp xấu nhất mà ngõ vào nhìn thấy (mức 1 trừ nhiễu, mức 0 cộng nhiễu). Chấm xanh = đọc đúng, đỏ = lỗi hoặc không xác định." }),
  ]);

  return section("Thực hành: thước điện áp hai họ IC", main, readerWidget(), predictGame());
}

// Part 2: read a voltage with the chosen input family.
function readerWidget() {
  const st = { fam: "CMOS5", v: 2.7 };
  const out = el("div", { style: { padding: "10px", borderRadius: "8px", fontWeight: "700", textAlign: "center", margin: "8px 0" } });
  const bar = el("div", { style: { position: "relative", height: "26px", borderRadius: "6px", overflow: "hidden", display: "flex", border: `1px solid ${COLORS.borderStrong}` } });
  const mark = el("div", { style: { position: "absolute", top: "0", bottom: "0", width: "3px", background: COLORS.text } });
  const holder = el("div", { style: { position: "relative" } }, [bar, mark]);
  const vLbl = el("span", { class: "mono" });
  const slider = el("input", { type: "range", min: "0", max: "5", step: "0.1", value: String(st.v), style: { width: "100%" } });
  function draw() {
    const f = famOf(st.fam);
    const c = classifyInput(st.v, f);
    bar.innerHTML = "";
    [[0, f.VIL, COLORS.logic0Bg, "0"], [f.VIL, f.VIH, COLORS.logicXBg, "?"], [f.VIH, 5, COLORS.logic1Bg, "1"]].forEach(([a, b, bg, t]) =>
      bar.appendChild(el("div", { style: { width: ((b - a) / 5) * 100 + "%", background: bg, textAlign: "center", lineHeight: "26px", fontSize: "12px" }, text: t })));
    mark.style.left = `calc(${(st.v / 5) * 100}% - 1px)`;
    vLbl.textContent = fmtV(st.v);
    out.textContent = `Điện áp ${fmtV(st.v)} → ngõ vào ${FAMS.find((x) => x[0] === st.fam)[1]} đọc là: ${readText(c)}`;
    out.style.background = readBg(c);
  }
  slider.addEventListener("input", () => { st.v = Number(slider.value); draw(); });
  const sel = famSelect(st.fam, (v) => { st.fam = v; draw(); });
  draw();
  return el("div", { class: "card", style: { padding: "14px", marginTop: "12px" } }, [
    el("h3", { text: "Đọc một điện áp vào", style: { marginTop: 0 } }),
    p("Chọn họ của ngõ vào rồi kéo thanh trượt. Thanh màu cho thấy ba vùng: 0, không xác định (?), 1. Thử đặt 2,7 V và đổi giữa TTL với CMOS 5 V để thấy lại bài toán mở đầu."),
    el("label", { class: "small" }, [el("div", { text: "Họ của ngõ vào", style: { fontWeight: "600" } }), sel]),
    el("div", { style: { margin: "10px 0 4px" } }, [el("span", { class: "small", text: "Điện áp vào: " }), vLbl]),
    slider,
    holder,
    out,
  ]);
}

// Part 3: predict-then-reveal game.
function predictGame() {
  const box = el("div");
  let cur = null;
  function next() {
    const f = FAMS[Math.floor(Math.random() * FAMS.length)];
    const v = Math.round(Math.random() * 45 + 3) / 10; // 0,3 .. 4,8
    cur = { f, v };
    clear(box);
    box.appendChild(el("p", { html: `Ngõ vào họ <strong>${f[1]}</strong> nhận <strong>${fmtV(v)}</strong>. Ngõ vào sẽ đọc là gì?` }));
    const fb = el("div", { class: "small", style: { marginTop: "8px", minHeight: "22px" } });
    const row = el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap" } }, [[0, "0"], [1, "1"], ["x", "Không xác định"]].map(([val, label]) =>
      el("button", {
        class: "btn btn-outline btn-sm",
        text: label,
        onclick: () => {
          const real = classifyInput(cur.v, cur.f[2]);
          const ok = real === val;
          fb.innerHTML = `<strong>${ok ? "Chính xác!" : "Chưa đúng."}</strong> Ngưỡng của ${cur.f[1]}: ${VIL} = ${fmtV(cur.f[2].VIL)}, ${VIH} = ${fmtV(cur.f[2].VIH)}. Với ${fmtV(cur.v)} kết quả là <strong>${readText(real)}</strong>.`;
          fb.style.color = ok ? "#2f7d4f" : "#b04040";
        },
      })));
    box.appendChild(row);
    box.appendChild(fb);
    box.appendChild(el("button", { class: "btn btn-outline btn-sm", style: { marginTop: "8px" }, text: "Câu khác", onclick: next }));
  }
  next();
  return el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "12px" } }, [
    el("h3", { text: "Đoán trước rồi kiểm tra", style: { marginTop: 0 } }),
    box,
  ]);
}

// ---- 7. Quiz ---------------------------------------------------------------------------------
function quiz() {
  const mC5 = noiseMargins(CMOS5, CMOS5);
  return quizSection("logic-families-noise-margin", [
    {
      prompt: "Ngõ vào TTL nhận <strong>1,6 V</strong>. Kết quả đọc là gì?",
      options: [{ label: "Logic 0" }, { label: "Logic 1" }, { label: "Không xác định" }, { label: "Tùy nhiệt độ" }],
      answer: 2,
      hint: "So 1,6 V với hai ngưỡng 0,8 V và 2,0 V của TTL.",
      explanation: "0,8 V &lt; 1,6 V &lt; 2,0 V nên điện áp nằm trong vùng không xác định.",
    },
    {
      prompt: "Lề nhiễu mức cao " + VNH + " của họ CMOS 5 V (cùng họ) là:",
      options: [{ label: "0,4 V" }, { label: "0,9 V" }, { label: "1,17 V" }, { label: "3,5 V" }],
      answer: 1,
      hint: VNH + " = " + VOH + " − " + VIH + ".",
      explanation: `4,4 − 3,5 = ${num(mC5.VNH)} V. Còn 1,17 V là ${VNL} (bẫy nhầm hai công thức).`,
    },
    {
      prompt: "Ngõ ra TTL nối trực tiếp vào ngõ vào CMOS 5 V. Mức nào có nguy cơ bị đọc sai?",
      options: [{ label: "Mức 1" }, { label: "Mức 0" }, { label: "Cả hai mức" }, { label: "Không mức nào" }],
      answer: 0,
      hint: "So " + VOH + " của TTL với " + VIH + " của CMOS 5 V.",
      explanation: `2,4 V &lt; 3,5 V nên ${VNH} = −1,1 V (âm). Còn ${VNL} = 1,5 − 0,4 = 1,1 V vẫn dương nên mức 0 an toàn.`,
    },
    {
      prompt: "Trong các họ ở bảng (cùng họ), họ nào có " + VNL + " lớn nhất?",
      options: [{ label: "TTL" }, { label: "CMOS 5 V" }, { label: "CMOS 3,3 V" }, { label: "Bằng nhau" }],
      answer: 1,
      hint: "Tính " + VIL + " − " + VOL + " cho từng họ.",
      explanation: "CMOS 5 V: 1,5 − 0,33 = 1,17 V. TTL và CMOS 3,3 V: 0,8 − 0,4 = 0,4 V.",
    },
    {
      prompt: "Phát biểu nào đúng?",
      options: [
        { label: VOH + " phải nhỏ hơn " + VIH },
        { label: "Ngõ ra phải xuất mức 1 cao hơn mức tối thiểu mà ngõ vào cần" },
        { label: "Lề nhiễu càng nhỏ càng tốt" },
        { label: "TTL dùng được nguồn 3,3 V" },
      ],
      answer: 1,
      hint: "Nhớ lại: ngõ ra “hứa” chặt hơn ngõ vào “đòi”.",
      explanation: "Chênh lệch dương giữa hai mức đó chính là lề nhiễu; lề càng lớn càng chống nhiễu tốt. TTL chuẩn dùng nguồn 5 V.",
    },
  ]);
}

// ---- 8. Exercises ----------------------------------------------------------------------------
function exercises() {
  const g = noiseMargins({ VOH: 2.7, VOL: 0.5 }, { VIH: 2.0, VIL: 0.8 });
  const cm = noiseMargins(CMOS5, TTL);
  const r33 = [0.3, 1.4, 2.9].map((v) => readText(classifyInput(v, CMOS33)));
  return section(
    "Bài tập",
    exercise(
      "Bài 1 (dễ): đọc điện áp",
      "Với họ CMOS 3,3 V, các điện áp vào 0,3 V; 1,4 V; 2,9 V được hiểu là gì?",
      [`Ngưỡng CMOS 3,3 V: ${VIL} = ${fmtV(CMOS33.VIL)}, ${VIH} = ${fmtV(CMOS33.VIH)}.`, "Từng điện áp: nhỏ hơn hay bằng 0,8? lớn hơn hay bằng 2,0? hay ở giữa?"],
      `0,3 V ≤ 0,8 V → <strong>${r33[0]}</strong>; 1,4 V nằm giữa 0,8 V và 2,0 V → <strong>${r33[1]}</strong>; 2,9 V ≥ 2,0 V → <strong>${r33[2]}</strong>.`,
    ),
    exercise(
      "Bài 2 (vừa): họ giả định",
      `Một họ IC giả định có ${VOH} = 2,7 V; ${VOL} = 0,5 V; ${VIH} = 2,0 V; ${VIL} = 0,8 V (cổng thúc và cổng tải cùng họ). Tính ${VNH}, ${VNL}. Nhiễu tối đa mạch chịu được là bao nhiêu?`,
      ["Dùng hai công thức ở mục “Lề nhiễu”: lấy điều ngõ ra hứa trừ điều ngõ vào cần.", "Mạch hỏng ở mức yếu hơn trước: lấy số nhỏ hơn trong hai lề."],
      `${VNH} = 2,7 − 2,0 = <strong>${fmtV(g.VNH)}</strong>; ${VNL} = 0,8 − 0,5 = <strong>${fmtV(g.VNL)}</strong>. Mạch chỉ an toàn với nhiễu nhỏ hơn <strong>${fmtV(g.min)}</strong> (số nhỏ hơn).`,
    ),
    exercise(
      "Bài 3 (vừa): CMOS 5 V thúc TTL",
      "Ngõ ra CMOS 5 V nối vào ngõ vào TTL. Tính " + VNH + ", " + VNL + " và kết luận.",
      ["Cổng thúc là CMOS 5 V: lấy " + VOH + ", " + VOL + " của nó. Cổng tải là TTL: lấy " + VIH + ", " + VIL + " của nó."],
      `${VNH} = ${num(CMOS5.VOH)} − ${num(TTL.VIH)} = <strong>${fmtV(cm.VNH)}</strong>; ${VNL} = ${num(TTL.VIL)} − ${num(CMOS5.VOL)} = <strong>${fmtV(cm.VNL)}</strong>. Cả hai dương nên nối được về mặt điện áp (về dòng điện, xem bài sau).`,
    ),
    exercise(
      "Bài 4 (giải thích bằng lời): bạn An nói sai ở đâu?",
      "Bạn An nói: “TTL và CMOS 5 V cùng chạy nguồn 5 V nên nối thẳng với nhau theo chiều nào cũng được.” Hãy giải thích An sai ở đâu.",
      ["Hai chiều nối là hai bài toán khác nhau: ai là cổng thúc, ai là cổng tải?", "Xét chiều TTL → CMOS 5 V: so 2,4 V với 3,5 V."],
      `Cùng nguồn không có nghĩa là cùng ngưỡng. Chiều CMOS 5 V → TTL được (lề ${fmtV(cm.VNH)} và ${fmtV(cm.VNL)}). Chiều TTL → CMOS 5 V thì mức 1 thấp nhất của TTL (2,4 V) chưa tới ngưỡng 3,5 V của CMOS, nên ${VNH} = −1,1 V là số âm và có thể đọc sai. Cách khắc phục: thêm điện trở kéo lên hoặc dùng IC CMOS dòng HCT (ngoài giáo trình).`,
    ),
  );
}

// ---- 9. Summary ------------------------------------------------------------------------------
function wrapUp() {
  return section(
    "Tóm tắt",
    summary(null, [
      `Mỗi họ IC có bốn thông số: ${VIL}, ${VIH} (ngõ vào) và ${VOL}, ${VOH} (ngõ ra). Số liệu khác nhau theo họ: TTL 5 V, CMOS 5 V, CMOS 3,3 V.`,
      "Một điện áp vào được đọc là 0, 1 hoặc không xác định tùy ngưỡng của <em>ngõ vào</em>; cùng một điện áp có thể có nghĩa khác nhau ở hai họ.",
      `${VNH} = ${VOH} (thúc) − ${VIH} (tải) và ${VNL} = ${VIL} (tải) − ${VOL} (thúc). Lề dương và càng lớn càng chống nhiễu tốt; lề của mạch là số nhỏ hơn.`,
      "Nối hai họ khác nhau phải tính theo chiều: TTL → CMOS 5 V có " + VNH + " = −1,1 V nên không nối trực tiếp được, còn CMOS 5 V → TTL thì được. Ví dụ thực tế: chân 3,3 V của vi điều khiển nối module 5 V.",
      "Cùng nguồn điện không có nghĩa là tương thích.",
    ]),
    p("<strong>Bài tiếp theo:</strong> điện áp đúng chưa đủ. Ngõ ra còn phải cấp đủ <strong>dòng</strong> cho mọi ngõ vào nối vào nó (hệ số tải), tiêu thụ bao nhiêu <strong>công suất</strong>, và cần bao lâu (<strong>thời gian trễ</strong>) để đổi mức."),
  );
}
