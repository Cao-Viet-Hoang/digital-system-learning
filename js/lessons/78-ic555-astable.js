// Lesson 78 (optional, electronics extension): the 555 timer wired as an astable oscillator.
// Outline: docs/outlines/C10-C11.md, section C11-L2. Numbers come from js/utils/rc-timing.js.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { astable555, astable555FirstHigh, design555, rcVoltage, rcTime, LN2 } from "../utils/rc-timing.js";
import { formatSI, formatTime, formatFreq, formatPercent, parseSI } from "../utils/units.js";
import { drawResistor, drawCapacitor, drawOpAmp, drawBlock, drawMosSwitch, drawDiode, drawGround, drawSource } from "../utils/analog-svg.js";
import { timingDiagram, svgText } from "../utils/waveform.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const QN = "Qₙ";
const QN1 = "Qₙ₊₁";

export default {
  id: "ic555-astable",
  order: 78,
  title: "Vi mạch 555: mạch dao động",
  subtitle: "Hai mạch so sánh, một flip-flop RS và một tụ điện tạo nên bộ phát xung phổ biến nhất.",
  objective:
    "Mô tả các khối bên trong 555 và chức năng 8 chân; giải thích chu trình nạp/xả tụ giữa 1/3 và 2/3 V_CC; tính t_H, t_L, T, f, hệ số công tác của mạch dao động 555; chọn R1, R2, C cho tần số và hệ số công tác cho trước; giải thích cách dùng diode để có sóng gần đối xứng.",
  render,
};

// ---- short names for rich text ----------------------------------------------------------------
const VCC = "V<sub>CC</sub>";
const VC = "V<sub>C</sub>";
const R1 = "R<sub>1</sub>";
const R2 = "R<sub>2</sub>";
const TH = "t<sub>H</sub>";
const TL = "t<sub>L</sub>";
const T13 = "1/3 " + VCC;
const T23 = "2/3 " + VCC;

// ---- formatting helpers -----------------------------------------------------------------------
// Volts with decimal comma, at most 2 decimals, never switching to mV.
function fmtV(v, d = 2) {
  return Number(v.toFixed(d)).toString().replace(".", ",") + " V";
}
const fmtN = (v, d = 3) => Number(v.toPrecision(d)).toString().replace(".", ",");
const fmtR = (r, d = 3) => formatSI(r, "Ω", d);
const fmtC = (c, d = 3) => formatSI(c, "F", d);
const fmtT = (t, d = 3) => formatTime(t, d);
const fmtF = (f, d = 3) => formatFreq(f, d);
const fmtD = (x) => formatPercent(x, 1);

// ---- the state machine of the 555 (used in text, widget and quiz) -------------------------------
// Given the capacitor voltage and the stored output Q, return S, R and the new Q.
// S = 1 when V(pin 2) < 1/3 VCC; R = 1 when V(pin 6) > 2/3 VCC; S = R = 0 keeps Q.
function step555(vc, q, vcc) {
  const S = vc < vcc / 3 ? 1 : 0;
  const R = vc > (2 * vcc) / 3 ? 1 : 0;
  let qn = q;
  if (S && !R) qn = 1;
  else if (R && !S) qn = 0;
  return { S, R, q: qn };
}

// ---- layout helpers -----------------------------------------------------------------------------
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
      el("tbody", {}, rows.map((r, ri) => el("tr", { dataset: { row: String(ri) } }, r.map((c, i) => {
        const cell = typeof c === "object" && c !== null ? c : { html: String(c) };
        return el("td", { html: cell.html, style: { textAlign: opts.leftCols && opts.leftCols.includes(i) ? "left" : "center", background: cell.bg || "" } });
      })))),
    ]),
  ]);
}

function warnBox(html) {
  return el("div", { class: "alert alert-warning" }, [el("strong", { text: "Lỗi thường gặp: " }), el("span", { html })]);
}
function infoBox(label, html) {
  return el("div", { class: "alert alert-info" }, [el("strong", { text: label + " " }), el("span", { html })]);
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
      el("span", { html: "Bài này thiên về điện tử và là phần tiếp theo của bài 77 (tạo xung clock bằng cổng logic). Bỏ qua bài này bạn vẫn học tiếp được các bài sau; còn nếu muốn biết xung clock “ngoài đời” thường được tạo ra thế nào thì đây là bài dành cho bạn." }),
    ]),
    p("Sau bài này, bạn có thể:"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>Mô tả</strong> các khối bên trong vi mạch 555 và chức năng của 8 chân." }),
      el("li", { html: "<strong>Giải thích</strong> chu trình nạp/xả tụ giữa " + T13 + " và " + T23 + "." }),
      el("li", { html: "<strong>Tính</strong> " + TH + ", " + TL + ", T, f và hệ số công tác của mạch dao động 555." }),
      el("li", { html: "<strong>Chọn</strong> " + R1 + ", " + R2 + ", C cho một tần số và hệ số công tác cho trước." }),
      el("li", { html: "<strong>Giải thích</strong> vì sao thêm diode thì sóng gần đối xứng." }),
    ]),
    p("<span class='small text-2'>Bài 77 đã dạy sẵn: " + TH + " (thời gian mức 1), " + TL + " (thời gian mức 0), T = " + TH + " + " + TL + ", f = 1/T, hệ số công tác D = " + TH + "/T, hằng số thời gian τ = RC và công thức thời gian nạp/xả tụ. Bài này dùng lại, không giải thích lại từ đầu.</span>"),
  );
}

// ---- 2. Intuition --------------------------------------------------------------------------
function secIntuition() {
  const a5 = astable555(1e3, 1e3, 1e-6);
  return section(
    "Bài toán: đèn LED nháy đúng nhịp, bất kể nguồn 5 V hay 9 V",
    p("Bạn muốn một đèn LED nhấp nháy đều đặn, khoảng một lần mỗi giây. Bạn lại không biết người dùng sẽ cấp nguồn 5 V hay 9 V. Nếu tần số nháy đổi theo nguồn thì đèn nháy nhanh chậm tùy ý, không dùng được."),
    p("Mạch dao động Schmitt trigger ở bài 77 có một điểm yếu: hai ngưỡng V<sub>T+</sub> và V<sub>T−</sub> là của từng con IC, mỗi IC một khác và phải tra datasheet (với TTL chạy nguồn 5 V cố định thì coi như hằng số; với CMOS, ngưỡng có đổi theo điện áp nguồn). Ta cần một mạch có <em>hai ngưỡng tự tỉ lệ với nguồn</em>."),
    el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
      el("strong", { text: "Ví von: bình nước có hai vạch phao. " }),
      el("span", { html: "Một bình nước, vạch thấp ở 1/3 chiều cao, vạch cao ở 2/3 chiều cao. Nước chảy vào đến vạch cao thì phao mở van xả; nước tụt xuống vạch thấp thì phao đóng van xả và nước lại chảy vào. Chu kỳ lặp lại mãi. Bình cao gấp đôi thì hai vạch cũng cao gấp đôi, và nước chảy vào cũng nhanh gấp đôi, nên thời gian đầy–vơi không đổi. " }),
      el("span", { class: "small text-2", html: "Chỗ khác thực tế: ở mạch điện, “mức nước” là điện áp trên tụ; nước vào chậm dần khi gần đầy (đường cong mũ), và “bình cao gấp đôi” tương ứng với nguồn " + VCC + " lớn gấp đôi." }),
    ]),
    p("Vi mạch <strong>555</strong> (555 timer) làm đúng việc đó: bên trong có sẵn hai vạch ở " + T13 + " và " + T23 + ", một “phao” gồm hai mạch so sánh và một flip-flop, và một “van xả” là transistor. Chỉ cần gắn thêm hai điện trở và một tụ bên ngoài là có sóng vuông."),
    p("Hãy giữ câu hỏi: nếu nguồn đổi từ 5 V lên 12 V, tần số có đổi không? (Ví dụ " + R1 + " = " + R2 + " = 1 kΩ, C = 1 µF cho f = " + fmtF(a5.f) + " ở cả hai nguồn; ta sẽ giải thích lý do ở phần công thức.)"),
  );
}

// ---- 3. Core concept -------------------------------------------------------------------------
// Bảng chu trình (5 rows). Shared by the lesson text and widget 1 (which highlights a row).
function cycleTable() {
  const rows = [
    ["Mới cấp nguồn", "&lt; 1/3 " + VCC, "1", "0", "1", "Tắt", "Nạp qua " + R1 + " + " + R2],
    ["Đang nạp", "1/3 → 2/3 " + VCC, "0", "0", "1 (giữ)", "Tắt", "Nạp"],
    ["Chạm 2/3 " + VCC, "= 2/3 " + VCC, "0", "1", "0", "Dẫn", "Bắt đầu xả qua " + R2],
    ["Đang xả", "2/3 → 1/3 " + VCC, "0", "0", "0 (giữ)", "Dẫn", "Xả"],
    ["Chạm 1/3 " + VCC, "= 1/3 " + VCC, "1", "0", "1", "Tắt", "Nạp lại"],
  ];
  return tableOf(["Giai đoạn", VC, "S", "R", "Q (chân 3)", "Transistor xả", "Tụ"], rows, { minWidth: "560px", leftCols: [0, 6] });
}

function secConcept() {
  return section(
    "Bên trong vi mạch 555",
    infoBox("Nhắc lại từ bài 77:", "tụ điện nạp/xả qua điện trở theo đường cong mũ; thời gian để " + VC + " đi từ V<sub>đầu</sub> tới V<sub>cuối</sub> khi đang tiến về V<sub>đích</sub> là <span class='mono'>t = RC · ln[(V<sub>đích</sub> − V<sub>đầu</sub>) / (V<sub>đích</sub> − V<sub>cuối</sub>)]</span>. Bài này chỉ thay các con số vào công thức đó."),
    pinsBlock(),
    dividerBlock(),
    comparatorBlock(),
    flipFlopBlock(),
    wiringBlock(),
  );
}

// -- 3.1 pins
function pinsBlock() {
  const rows = [
    ["1", "GND", "Chân đất (0 V)."],
    ["2", "Trigger (kích)", "Nhận điện áp để so với " + T13 + ". Điện áp thấp hơn " + T13 + " thì “đặt” flip-flop (S = 1)."],
    ["3", "Output (ngõ ra)", "Ngõ ra sóng vuông, bằng Q."],
    ["4", "Reset", "Tích cực mức thấp: kéo xuống 0 thì ngõ ra bị ép về 0. Thường nối thẳng lên " + VCC + " để vô hiệu hóa."],
    ["5", "Control voltage (điện áp điều khiển)", "Truy cập điểm " + T23 + " bên trong. Thường nối một tụ 10 nF xuống GND để lọc nhiễu."],
    ["6", "Threshold (ngưỡng)", "Nhận điện áp để so với " + T23 + ". Cao hơn " + T23 + " thì “xóa” flip-flop (R = 1)."],
    ["7", "Discharge (xả)", "Nối với transistor xả bên trong; khi transistor dẫn, chân này bị kéo xuống GND."],
    ["8", VCC, "Nguồn nuôi, từ 3 V đến 18 V theo giáo trình."],
  ];
  return el("div", {}, [
    el("h3", { text: "1. Tám chân và bốn khối bên trong" }),
    p("<strong>555</strong> là một IC 8 chân. Bên trong có bốn khối: cầu phân áp, hai mạch so sánh điện áp, một flip-flop RS và một transistor xả. Trước hết hãy nhìn vai trò từng chân:"),
    tableOf(["Chân", "Tên", "Vai trò"], rows, { minWidth: "480px", leftCols: [1, 2] }),
    exampleCard("Ví dụ 1: tìm lỗi trong cách nối dây", {
      given: "Bạn nối 555 như sau: chân 1 → GND; chân 8 → " + VCC + "; chân 2 nối chân 6 và nối vào tụ C; chân 7 nối vào điểm giữa " + R1 + " và " + R2 + "; chân 3 → LED. Chân 4 và chân 5 để hở. Mạch có thể gặp vấn đề gì?",
      steps: [
        ["Kiểm tra nguồn: chân 1 → GND, chân 8 → " + VCC + ".", "đây là hai chân bắt buộc để IC có điện."],
        ["Chân 4 (Reset) để hở: có thể bị nhiễu kéo xuống mức 0, khi đó ngõ ra bị ép về 0 và mạch ngừng nháy.", "Reset tích cực mức thấp, mà chân hở thì điện áp không xác định. Cách sửa: nối chân 4 lên " + VCC + "."],
        ["Chân 5 (Control voltage) để hở: mạch vẫn chạy, nhưng điểm " + T23 + " nhạy nhiễu nên tần số có thể “rung”.", "chân 5 nối thẳng vào cầu phân áp bên trong. Cách sửa: nối tụ 10 nF từ chân 5 xuống GND."],
        ["Các chân 2, 6, 7, 3 nối đúng vai trò.", "chân 2 và 6 cùng đọc điện áp tụ; chân 7 là đường xả; chân 3 là ngõ ra."],
      ],
      result: "Hai chỗ cần sửa: nối chân 4 lên " + VCC + " và thêm tụ 10 nF ở chân 5. Chỉ chỗ đầu mới thật sự làm mạch “không chạy” nếu để hở; chỗ sau chỉ giảm nhiễu.",
      check: "Đếm lại 8 chân: 1, 8 (nguồn); 2, 6, 7 (đo/xả tụ); 3 (ra); 4, 5 (cần xử lý). Đủ 8 chân, mỗi chân đã có vai trò.",
      mistake: "quên nối chân 4 lên " + VCC + " rồi tưởng mạch hỏng.",
      tryIt: { q: "Nếu chân 4 nối xuống GND thay vì lên " + VCC + ", ngõ ra chân 3 sẽ ra sao?", a: "Reset luôn tác động nên ngõ ra bị giữ ở mức 0, đèn LED không nháy (tụ không còn được xét)." },
    }),
    p("<strong>Tóm ý:</strong> 555 có 8 chân; chân 1 và 8 là nguồn, chân 3 là ngõ ra, chân 2 và 6 đo điện áp tụ, chân 7 xả tụ, chân 4 nối " + VCC + ", chân 5 nối tụ lọc."),
  ]);
}

// -- 3.2 voltage divider
function dividerBlock() {
  const v9 = [(2 * 9) / 3, 9 / 3];
  const v12 = [(2 * 12) / 3, 12 / 3];
  return el("div", {}, [
    el("h3", { text: "2. Cầu phân áp: hai mốc luôn tỉ lệ với nguồn" }),
    p("<strong>Cầu phân áp</strong> (voltage divider) là mấy điện trở mắc nối tiếp giữa " + VCC + " và GND. Dòng điện chạy qua chúng bằng nhau, nên điện áp rơi trên mỗi điện trở tỉ lệ với giá trị điện trở đó. Trong 555 có <strong>ba điện trở 5 kΩ bằng nhau</strong>, nên mỗi điện trở nhận đúng 1/3 " + VCC + "."),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "Điểm nối giữa điện trở trên và điện trở giữa (cách GND hai điện trở): <strong>2/3 " + VCC + "</strong>." }),
      el("li", { html: "Điểm nối giữa điện trở giữa và điện trở dưới (cách GND một điện trở): <strong>1/3 " + VCC + "</strong>." }),
    ]),
    exampleCard("Ví dụ 2: hai mốc khi " + VCC + " đổi", {
      given: "Tính hai mốc 2/3 và 1/3 của " + VCC + " khi " + VCC + " = 9 V, rồi khi " + VCC + " = 12 V.",
      steps: [
        ["Với " + VCC + " = 9 V: mỗi điện trở nhận 9 V ÷ 3 = " + fmtV(9 / 3) + ".", "ba điện trở bằng nhau chia đều nguồn thành ba phần."],
        ["Mốc 1/3 " + VCC + " = " + fmtV(v9[1]) + " (một phần). Mốc 2/3 " + VCC + " = " + fmtV(v9[0]) + " (hai phần).", "mốc 2/3 nằm cách GND hai điện trở, nên cộng hai phần."],
        ["Với " + VCC + " = 12 V: mỗi điện trở nhận " + fmtV(12 / 3) + ". Mốc 1/3 " + VCC + " = " + fmtV(v12[1]) + "; mốc 2/3 " + VCC + " = " + fmtV(v12[0]) + ".", "cùng cách chia, chỉ đổi số."],
      ],
      result: "9 V → hai mốc " + fmtV(v9[1]) + " và " + fmtV(v9[0]) + "; 12 V → hai mốc " + fmtV(v12[1]) + " và " + fmtV(v12[0]) + ". Cả hai mốc đều tăng 4/3 lần khi nguồn tăng 12/9 lần.",
      check: "Cộng lại: " + fmtV(v9[1]) + " + " + fmtV(v9[1]) + " + " + fmtV(v9[1]) + " = " + fmtV(3 * v9[1]) + " bằng " + VCC + " = 9 V. Với 12 V: 3 × " + fmtV(v12[1]) + " = " + fmtV(3 * v12[1]) + ".",
      mistake: "nghĩ hai mốc là 2 V và 4 V cố định như ngưỡng của IC Schmitt. Ở 555 mốc phụ thuộc nguồn.",
      tryIt: { q: "Với " + VCC + " = 5 V, hai mốc là bao nhiêu?", a: "1/3 × 5 = " + fmtV(5 / 3) + " và 2/3 × 5 = " + fmtV(10 / 3) + "." },
    }),
    p("<strong>Tóm ý:</strong> hai mốc của 555 luôn là 1/3 và 2/3 của " + VCC + ", nên chúng “co giãn” theo nguồn. Đây là bí quyết giúp tần số không phụ thuộc nguồn."),
  ]);
}

// -- 3.3 comparators
function comparatorBlock() {
  const vcc = 9;
  const tests = [1.5, 4, 7];
  const yn = (c) => (c ? "Có" : "Không");
  const rows = tests.map((v) => {
    const r = step555(v, 0, vcc);
    return [fmtV(v), yn(v > 6), r.R, yn(v < 3), r.S];
  });
  const fix = tests.map((v) => step555(v, 0, vcc));
  return el("div", {}, [
    el("h3", { text: "3. Hai mạch so sánh điện áp" }),
    p("<strong>Mạch so sánh điện áp</strong> (voltage comparator) có hai ngõ vào, ký hiệu (+) và (−), và một ngõ ra. Quy tắc: <strong>ngõ ra = 1 khi điện áp ở (+) lớn hơn điện áp ở (−)</strong>, ngược lại ngõ ra = 0. Bên trong, nó thường là một op-amp (mạch khuếch đại thuật toán) không có hồi tiếp, nên ngõ ra lật dứt khoát."),
    warnBox("đây là so sánh các điện áp liên tục (tương tự), khác với mạch so sánh số A &gt; B ở bài 28, vốn so sánh hai số nhị phân."),
    p("555 có hai mạch so sánh, đặt tên theo giáo trình:"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>SS1</strong>: (+) nối chân 6 (Threshold), (−) nối mốc " + T23 + ". Ngõ ra gọi là <strong>R</strong>. Vậy <strong>R = 1 khi V<sub>chân 6</sub> &gt; " + T23 + "</strong>." }),
      el("li", { html: "<strong>SS2</strong>: (+) nối mốc " + T13 + ", (−) nối chân 2 (Trigger). Ngõ ra gọi là <strong>S</strong>. Vậy <strong>S = 1 khi V<sub>chân 2</sub> &lt; " + T13 + "</strong> (điện áp chân 2 thấp hơn mốc thì (+) lớn hơn (−))." }),
    ]),
    exampleCard("Ví dụ 3: đọc S và R từ điện áp tụ", {
      given: "Cho " + VCC + " = 9 V (hai mốc là 3 V và 6 V). Chân 2 và 6 nối chung vào tụ, nên cả hai nhận " + VC + ". Tìm S và R khi " + VC + " = 1,5 V; 4 V; 7 V.",
      steps: [
        [VC + " = 1,5 V. SS1: 1,5 &gt; 6? Không, nên <strong>R = " + fix[0].R + "</strong>. SS2: 3 &gt; 1,5? Có, nên <strong>S = " + fix[0].S + "</strong>.", "R = 1 chỉ khi " + VC + " vượt 6 V; S = 1 chỉ khi " + VC + " thấp hơn 3 V."],
        [VC + " = 4 V. SS1: 4 &gt; 6? Không, R = " + fix[1].R + ". SS2: 3 &gt; 4? Không, S = " + fix[1].S + ".", "4 V nằm giữa hai mốc nên cả hai mạch so sánh đều ra 0."],
        [VC + " = 7 V. SS1: 7 &gt; 6? Có, <strong>R = " + fix[2].R + "</strong>. SS2: 3 &gt; 7? Không, S = " + fix[2].S + ".", "7 V cao hơn mốc trên."],
      ],
      result: "(S, R) = (" + fix[0].S + ", " + fix[0].R + ") ở 1,5 V; (" + fix[1].S + ", " + fix[1].R + ") ở 4 V; (" + fix[2].S + ", " + fix[2].R + ") ở 7 V.",
      check: "Không có giá trị " + VC + " nào cho S = R = 1, vì " + VC + " không thể vừa thấp hơn " + T13 + " vừa cao hơn " + T23 + ". Ba kết quả trên đều thỏa điều đó.",
      mistake: "nhầm chiều so sánh của SS2 (S = 1 khi điện áp <em>thấp</em>, không phải cao).",
      tryIt: { q: "Với " + VCC + " = 12 V và " + VC + " = 5 V, S và R là bao nhiêu?", a: "Hai mốc là 4 V và 8 V. 5 V nằm giữa nên S = " + step555(5, 0, 12).S + " và R = " + step555(5, 0, 12).R + "." },
    }),
    tableOf(["Điện áp tụ", "Cao hơn 6 V?", "R", "Thấp hơn 3 V?", "S"], rows, { minWidth: "380px" }),
    p("<strong>Tóm ý:</strong> R = 1 khi tụ vượt mốc trên, S = 1 khi tụ xuống dưới mốc dưới, ở giữa thì cả hai bằng 0."),
  ]);
}

// -- 3.4 flip-flop RS (active high) and the discharge transistor
function flipFlopBlock() {
  const seq = [[1, 0], [0, 0], [0, 1], [0, 0], [0, 0]];
  let q = 0;
  const trace = seq.map(([S, R]) => {
    const prev = q;
    if (S && !R) q = 1;
    else if (R && !S) q = 0;
    return { S, R, prev, q };
  });
  let q2 = 1;
  const seq2 = [[0, 1], [0, 0], [1, 0], [0, 0]];
  const trace2 = seq2.map(([S, R]) => {
    if (S && !R) q2 = 1;
    else if (R && !S) q2 = 0;
    return q2;
  });
  return el("div", {}, [
    el("h3", { text: "4. Flip-flop RS và transistor xả" }),
    el("div", { class: "card card-soft-lavender", style: { padding: "12px", marginBottom: "10px" } }, [
      el("h3", { text: "Nhắc lại: hai dạng của flip-flop RS", style: { marginTop: 0 } }),
      el("p", { class: "small", html: "Ở bài 44, lõi NAND dùng " + ov("S") + ", " + ov("R") + " <em>tích cực mức thấp</em> (kéo xuống 0 mới tác động). Ở bài 45, thêm hai cổng NAND phía trước biến chúng thành S, R <em>tích cực mức cao</em>. Flip-flop trong 555 được vẽ ở dạng tích cực mức cao này:" }),
      tableOf(["S", "R", QN1, "Ý nghĩa"], [["0", "0", QN, "Giữ nguyên"], ["1", "0", "1", "Đặt (Set): Q = 1"], ["0", "1", "0", "Xóa (Reset): Q = 0"], ["1", "1", "—", "Không dùng (không xảy ra trong mạch dao động)"]], { minWidth: "300px", leftCols: [3] }),
    ]),
    exampleCard("Ví dụ 4: dò Q theo chuỗi S, R", {
      given: "Flip-flop RS tích cực mức cao, ban đầu Q = 0. Nhận lần lượt (S, R) = (1, 0), (0, 0), (0, 1), (0, 0), (0, 0). Tìm Q sau mỗi bước.",
      steps: trace.map((t, i) => [
        "Bước " + (i + 1) + ": (S, R) = (" + t.S + ", " + t.R + "), " + QN + " = " + t.prev + " → " + QN1 + " = <strong>" + t.q + "</strong>.",
        t.S && !t.R ? "S = 1, R = 0 đặt Q = 1." : t.R && !t.S ? "S = 0, R = 1 xóa Q = 0." : "S = R = 0 giữ nguyên giá trị cũ " + t.prev + ".",
      ]),
      result: "Q = " + trace.map((t) => t.q).join(", ") + ". Chỉ cần một xung S rất ngắn là Q lên 1 và <em>ở lại</em> 1 cho đến khi có xung R.",
      check: "Q chỉ đổi ở bước 1 (S = 1) và bước 3 (R = 1); ở các bước còn lại S = R = 0 nên Q giữ. Khớp với bảng chức năng.",
      mistake: "nghĩ S = R = 0 làm Q = 0. Thực ra S = R = 0 nghĩa là “không ra lệnh gì”, Q giữ nguyên.",
      tryIt: { q: "Ban đầu Q = 1, nhận (0, 1), (0, 0), (1, 0), (0, 0). Q sau mỗi bước?", a: "Q = " + trace2.join(", ") + "." },
    }),
    p("<strong>Transistor xả</strong> (discharge transistor) ở chân 7 là một <em>công tắc điện tử</em> điều khiển bởi Q. Khi <strong>Q = 0 thì công tắc đóng (dẫn)</strong>, nối chân 7 xuống GND; khi Q = 1 thì công tắc mở (tắt). Chú ý quy ước: transistor dẫn khi Q = <em>0</em>, không phải khi Q = 1. Ngõ ra chân 3 chính là Q."),
    p("<strong>Tóm ý:</strong> S = 1 đặt Q = 1; R = 1 xóa Q = 0; S = R = 0 giữ. Q = 0 làm transistor dẫn, chân 7 bị nối xuống GND."),
  ]);
}

// -- 3.5 wiring and the cycle
function wiringBlock() {
  const vcc = 9;
  const volts = [0, 2, 4, 6.5, 5, 4, 2.5, 4];
  let q = 0;
  const rows = volts.map((v) => {
    const r = step555(v, q, vcc);
    q = r.q;
    return { v, ...r };
  });
  const notes = [
    "S = 1 đặt Q = 1 (mới cấp nguồn, tụ đang rỗng).",
    "vẫn dưới 3 V nên S = 1, Q vẫn 1; tụ đang nạp.",
    "đã qua 3 V nên S = 0, R = 0 giữ: Q vẫn 1.",
    "vượt 6 V nên R = 1 xóa Q = 0; transistor dẫn, tụ bắt đầu xả.",
    "đã xuống dưới 6 V nên R = 0, S = 0 giữ: Q vẫn 0 (tụ tiếp tục xả).",
    "vẫn giữ: Q = 0, tụ xả tiếp.",
    "xuống dưới 3 V nên S = 1 đặt Q = 1; transistor tắt, tụ nạp lại.",
    "lại ở giữa hai mốc nên giữ Q = 1; tụ đang nạp.",
  ];
  return el("div", {}, [
    el("h3", { text: "5. Nối thành mạch dao động: một chu trình đầy đủ" }),
    p("Cách nối (mạch <strong>astable</strong> – dao động, không trạng thái bền): " + R1 + " từ " + VCC + " tới chân 7; " + R2 + " từ chân 7 tới tụ C; chân 2 và chân 6 nối chung vào tụ (nên cùng đọc " + VC + "); tụ C xuống GND. Vì chân 2 và 6 cùng đọc " + VC + ", flip-flop chịu hai “lệnh” khác nhau tùy " + VC + " đang ở đâu."),
    el("div", { class: "card", style: { padding: "12px" } }, [
      el("div", { html: "<strong>Hai đường đi của dòng điện:</strong>" }),
      el("ul", { style: { lineHeight: "1.8", marginBottom: 0 } }, [
        el("li", { html: "<strong>Nạp</strong> (transistor tắt, Q = 1, ngõ ra 1): " + VCC + " → " + R1 + " → " + R2 + " → tụ. Tụ nạp qua <em>cả hai</em> điện trở." }),
        el("li", { html: "<strong>Xả</strong> (transistor dẫn, Q = 0, ngõ ra 0): tụ → " + R2 + " → chân 7 → GND. Tụ xả chỉ qua " + R2 + " vì chân 7 nằm giữa " + R1 + " và " + R2 + ", còn dòng không đi ngược lên " + R1 + "." }),
      ]),
    ]),
    p("Bảng chu trình (một vòng đầy đủ, đọc từ trên xuống rồi quay lại hàng cuối):"),
    cycleTable(),
    exampleCard("Ví dụ 5: đi theo một vòng với " + VCC + " = 9 V", {
      given: "Hai mốc là 3 V và 6 V. Tụ bắt đầu ở 0 V, flip-flop chưa biết Q. Điện áp tụ đi qua các giá trị 0; 2; 4; 6,5; 5; 4; 2,5; 4 V (tăng lên, rồi giảm xuống, rồi tăng lại). Tìm S, R, Q, trạng thái transistor ở mỗi giá trị.",
      steps: rows.map((r, i) => [
        fmtV(r.v) + ": S = " + r.S + ", R = " + r.R + " → Q = <strong>" + r.q + "</strong>, transistor " + (r.q === 0 ? "dẫn" : "tắt") + ".",
        notes[i],
      ]),
      result: "Q = " + rows.map((r) => r.q).join(", ") + ". Q lên 1 lúc tụ dưới 3 V, xuống 0 lúc tụ vượt 6 V, rồi lên 1 lại khi tụ dưới 3 V: đúng một chu kỳ dao động.",
      check: "Q = 1 đúng lúc tụ đang tăng và Q = 0 đúng lúc tụ đang giảm; hai lần Q đổi mức đều rơi vào lúc V<sub>C</sub> chạm mốc 6 V hoặc 3 V. S = R = 1 không xảy ra ở hàng nào.",
      mistake: "nghĩ rằng ở vùng giữa 3 V và 6 V Q lúc nào cũng bằng 1. Ở vùng giữa Q <em>giữ giá trị cũ</em>; cùng 4 V nhưng lúc tụ đang tăng thì Q = 1, lúc đang giảm thì Q = 0.",
      tryIt: { q: "Với " + VCC + " = 12 V (hai mốc 4 V và 8 V), tụ ở 9 V rồi 6 V rồi 3 V. Q sau mỗi giá trị?", a: (() => { let qq = 1; return [9, 6, 3].map((v) => { qq = step555(v, qq, 12).q; return fmtV(v, 0) + " → Q = " + qq; }).join("; "); })() + ". (Giả sử Q trước đó bằng 1.)" },
    }),
    p("<strong>Tóm ý:</strong> tụ nạp qua " + R1 + " + " + R2 + " tới " + T23 + " thì Q về 0 và tụ xả qua " + R2 + " tới " + T13 + " thì Q lên 1. Vùng giữa hai mốc là chỗ flip-flop “nhớ” để mạch không đổi ý lung tung. Đây chính là hiện tượng trễ (hysteresis) mà bài 77 đã nói, nhưng hai mốc tự tỉ lệ với nguồn."),
  ]);
}

// ---- 4. Formulas + worked examples -----------------------------------------------------------
const mono = (html) => el("div", { class: "card mono", style: { padding: "14px", lineHeight: "2.1", textAlign: "center", fontSize: "16px", overflowX: "auto" }, html });

function secExamples() {
  // VD1
  const vd1 = { R1: 1e3, R2: 2e3, C: 10e-6 };
  const a1 = astable555(vd1.R1, vd1.R2, vd1.C);
  const k = 0.693;
  const tH1 = k * (vd1.R1 + vd1.R2) * vd1.C;
  const tL1 = k * vd1.R2 * vd1.C;
  const T1 = tH1 + tL1;
  const first1 = astable555FirstHigh(vd1.R1, vd1.R2, vd1.C);
  const f07 = 1 / (0.7 * (vd1.R1 + 2 * vd1.R2) * vd1.C);
  // VD2
  const a2 = astable555(1e3, 1e4, 10e-9);
  // VD3
  const d3 = design555(1000, 0.6, 100e-9);
  const a3 = astable555(2700, 5600, 100e-9);
  // VD4
  const a4 = astable555(68e3, 68e3, 10e-6, { diode: true });
  // derivation numbers
  const ratio = (vcc) => (vcc - vcc / 3) / (vcc - (2 * vcc) / 3);
  const ratioL = (vcc) => (0 - (2 * vcc) / 3) / (0 - vcc / 3);
  const t12 = rcTime(3e3, 10e-6, 12 / 3, (2 * 12) / 3, 12);
  const t5 = rcTime(3e3, 10e-6, 5 / 3, (2 * 5) / 3, 5);
  return section(
    "Công thức và ví dụ từng bước",
    el("h3", { text: "Suy ra công thức từ bài 77" }),
    p("Ta chỉ cần áp công thức nạp/xả ở bài 77 cho hai đoạn của chu trình."),
    el("ul", { style: { lineHeight: "1.9" } }, [
      el("li", { html: "<strong>Đoạn nạp (mức 1):</strong> tụ đi từ " + T13 + " lên " + T23 + ", đích là " + VCC + ", điện trở nạp là " + R1 + " + " + R2 + ". Tỉ số trong dấu ln là (" + VCC + " − " + T13 + ") / (" + VCC + " − " + T23 + ") = (2/3) / (1/3) = <strong>2</strong>. Vậy " + TH + " = (" + R1 + " + " + R2 + ")·C·ln 2." }),
      el("li", { html: "<strong>Đoạn xả (mức 0):</strong> tụ đi từ " + T23 + " xuống " + T13 + ", đích là 0, điện trở xả là " + R2 + ". Tỉ số là (0 − 2/3 " + VCC + ") / (0 − 1/3 " + VCC + ") = <strong>2</strong>. Vậy " + TL + " = " + R2 + "·C·ln 2." }),
    ]),
    exampleCard("Ví dụ 6: " + VCC + " biến mất khỏi công thức", {
      given: "Dùng điện trở nạp/xả tương đương 3 kΩ và C = 10 µF. Tính thời gian nạp từ 1/3 lên 2/3 " + VCC + " (đích " + VCC + ") khi " + VCC + " = 12 V, rồi khi " + VCC + " = 5 V.",
      steps: [
        [VCC + " = 12 V: V<sub>đầu</sub> = 4 V, V<sub>cuối</sub> = 8 V, V<sub>đích</sub> = 12 V. Tỉ số = (12 − 4)/(12 − 8) = " + fmtN(ratio(12)) + ".", "thay đúng ba mốc vào công thức t = RC·ln[(V<sub>đích</sub> − V<sub>đầu</sub>)/(V<sub>đích</sub> − V<sub>cuối</sub>)] của bài 77."],
        ["RC = 3 kΩ × 10 µF = 30 ms, nên t = 30 ms × ln " + fmtN(ratio(12)) + " = " + fmtT(t12, 4) + ".", "kΩ × µF cho ms."],
        [VCC + " = 5 V: V<sub>đầu</sub> = 5/3 V, V<sub>cuối</sub> = 10/3 V. Tỉ số = (5 − 5/3)/(5 − 10/3) = " + fmtN(ratio(5)) + ". Thời gian t = 30 ms × ln " + fmtN(ratio(5)) + " = " + fmtT(t5, 4) + ".", "cùng một tỉ số 2, vì cả hai mốc và đích đều là bội của " + VCC + "."],
      ],
      result: "Hai nguồn khác nhau cho cùng thời gian " + fmtT(t12, 4) + ". Tỉ số luôn bằng 2, nên " + VCC + " bị rút gọn.",
      check: "Đoạn xả cũng cho tỉ số " + fmtN(ratioL(12)) + " ở 12 V và " + fmtN(ratioL(5)) + " ở 5 V. Hai kết quả giống nhau nên công thức hợp lệ cho mọi " + VCC + ".",
      tryIt: { q: "Với " + VCC + " = 9 V, tỉ số nạp là bao nhiêu?", a: "(9 − 3)/(9 − 6) = " + fmtN(ratio(9)) + ". Vẫn là 2." },
    }),
    el("h3", { text: "Kết quả" }),
    mono("<div>" + TH + " = ln 2 · (" + R1 + " + " + R2 + ") · C ≈ 0,693 (" + R1 + " + " + R2 + ") C</div><div>" + TL + " = ln 2 · " + R2 + " · C ≈ 0,693 " + R2 + " C</div><div>T = " + TH + " + " + TL + " ≈ 0,693 (" + R1 + " + 2" + R2 + ") C</div><div>f = 1/T ≈ 1,443 / [(" + R1 + " + 2" + R2 + ") C]</div><div>D = " + TH + "/T = (" + R1 + " + " + R2 + ") / (" + R1 + " + 2" + R2 + ")</div>"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>" + VCC + " bị triệt tiêu:</strong> công thức không chứa " + VCC + ", nên tần số <em>không phụ thuộc nguồn</em> (Ví dụ 6)." }),
      el("li", { html: "<strong>" + TH + " &gt; " + TL + " luôn đúng:</strong> " + TH + " ∝ " + R1 + " + " + R2 + " lớn hơn " + TL + " ∝ " + R2 + ", nên mạch cơ bản luôn có D &gt; 50%." }),
      el("li", { html: "<strong>" + R2 + " xuất hiện hai lần</strong> trong T (nạp và xả đều đi qua nó), " + R1 + " chỉ một lần." }),
      el("li", { html: "<strong>Chu kỳ đầu tiên dài hơn:</strong> lúc mới cấp nguồn tụ nạp từ 0 V chứ không phải từ " + T13 + ", nên " + TH + ",đầu = ln 3 · (" + R1 + " + " + R2 + ") C ≈ 1,099 (" + R1 + " + " + R2 + ") C. Từ chu kỳ thứ hai trở đi mới theo công thức trên." }),
      el("li", { html: "<strong>Đổi đơn vị:</strong> kΩ × µF = ms; kΩ × nF = µs; MΩ × µF = s." }),
    ]),
    // ---- VD1
    exampleCard("Ví dụ 7: tính tần số cho " + R1 + " = 1 kΩ, " + R2 + " = 2 kΩ, C = 10 µF", {
      given: R1 + " = 1 kΩ, " + R2 + " = 2 kΩ, C = 10 µF. Tính " + TH + ", " + TL + ", T, f và D.",
      steps: [
        ["Tính RC chung cho đoạn nạp: " + R1 + " + " + R2 + " = 3 kΩ; 3 kΩ × 10 µF = 30 ms.", "tụ nạp qua cả hai điện trở."],
        [TH + " = 0,693 × 30 ms = <strong>" + fmtT(tH1, 4) + "</strong>.", "công thức " + TH + " ≈ 0,693 (" + R1 + " + " + R2 + ") C."],
        ["Đoạn xả: " + R2 + " × C = 2 kΩ × 10 µF = 20 ms. " + TL + " = 0,693 × 20 ms = <strong>" + fmtT(tL1, 4) + "</strong>.", "tụ xả chỉ qua " + R2 + "."],
        ["T = " + TH + " + " + TL + " = " + fmtT(T1, 4) + ". f = 1/T ≈ <strong>" + fmtF(1 / T1, 4) + "</strong>.", "tần số là nghịch đảo chu kỳ (bài 5)."],
        ["D = " + TH + "/T = (" + R1 + " + " + R2 + ")/(" + R1 + " + 2" + R2 + ") = 3/5 = <strong>" + fmtD(3 / 5) + "</strong>.", "mức 1 dài hơn mức 0 vì " + TH + " &gt; " + TL + "."],
      ],
      result: TH + " ≈ " + fmtT(tH1, 4) + "; " + TL + " ≈ " + fmtT(tL1, 4) + "; T ≈ " + fmtT(T1, 4) + "; f ≈ " + fmtF(1 / T1, 4) + "; D = 60%. Đèn nháy khoảng 29 lần mỗi giây; chu kỳ đầu có " + TH + " = " + fmtT(first1, 4) + ".",
      check: "Dùng ln 2 đầy đủ thay cho 0,693: T = " + fmtT(a1.T, 4) + ", f = " + fmtF(a1.f, 4) + ". Làm tròn thành 0,7 như giáo trình: f ≈ " + fmtF(f07, 3) + ". Ba cách chênh nhau chỉ khoảng 1%; không có cách nào “sai”. Kiểm tra D: " + fmtT(tH1, 4) + " / " + fmtT(T1, 4) + " = " + fmtD(tH1 / T1) + ".",
      mistake: "viết T = 0,693 (" + R1 + " + " + R2 + ") C (quên " + R2 + " xuất hiện hai lần) hoặc dùng " + R1 + " + " + R2 + " cho cả " + TL + ".",
      tryIt: { q: "Cùng mạch nhưng đổi C = 1 µF. f, D mới là bao nhiêu?", a: (() => { const b = astable555(1e3, 2e3, 1e-6); return "C giảm 10 lần nên mọi thời gian giảm 10 lần, f tăng 10 lần: T = " + fmtT(b.T, 4) + ", f = " + fmtF(b.f, 4) + ". D vẫn là " + fmtD(b.D) + " (D chỉ phụ thuộc " + R1 + ", " + R2 + ")."; })() },
    }),
    // ---- VD2
    exampleCard("Ví dụ 8: " + R2 + " lớn hơn nhiều " + R1 + " thì D gần 50%", {
      given: R1 + " = 1 kΩ, " + R2 + " = 10 kΩ, C = 10 nF. Tính " + TH + ", " + TL + ", f, D.",
      steps: [
        [R1 + " + " + R2 + " = 11 kΩ; 11 kΩ × 10 nF = 110 µs. " + TH + " = 0,693 × 110 µs ≈ <strong>" + fmtT(a2.tH, 3) + "</strong>.", "kΩ × nF = µs."],
        [R2 + " × C = 10 kΩ × 10 nF = 100 µs. " + TL + " = 0,693 × 100 µs ≈ <strong>" + fmtT(a2.tL, 3) + "</strong>.", "tụ xả qua " + R2 + "."],
        ["T = " + TH + " + " + TL + " ≈ " + fmtT(a2.T, 4) + "; f ≈ <strong>" + fmtF(a2.f, 3) + "</strong>.", "nghịch đảo chu kỳ."],
        ["D = (" + R1 + " + " + R2 + ")/(" + R1 + " + 2" + R2 + ") = 11/21 ≈ <strong>" + fmtD(a2.D) + "</strong>.", "công thức D đã suy ở trên."],
      ],
      result: TH + " ≈ " + fmtT(a2.tH, 3) + ", " + TL + " ≈ " + fmtT(a2.tL, 3) + ", f ≈ " + fmtF(a2.f, 3) + ", D ≈ " + fmtD(a2.D) + ".",
      check: "Cách nhìn nhanh: " + TH + " − " + TL + " = ln 2 · " + R1 + " · C = 0,693 × 1 kΩ × 10 nF ≈ 6,93 µs, và " + fmtT(a2.tH - a2.tL, 3) + " khớp. Vì " + R1 + " chỉ bằng 1/10 " + R2 + " nên hai nửa gần bằng nhau.",
      mistake: "tưởng muốn D = 50% thì chọn " + R1 + " = " + R2 + ". Không được: D = 2/3 ≈ 66,7%. Muốn gần 50% phải cho " + R1 + " nhỏ hơn rất nhiều so với " + R2 + ".",
      tryIt: { q: "Cho " + R1 + " = " + R2 + " = 10 kΩ. D là bao nhiêu?", a: "D = (10 + 10)/(10 + 20) = 2/3 ≈ " + fmtD(2 / 3) + "." },
    }),
    p("<strong>Tóm ý:</strong> tính " + TH + " với " + R1 + " + " + R2 + ", tính " + TL + " với " + R2 + ", cộng lại ra T, đảo ra f; D luôn lớn hơn 50% với mạch cơ bản."),
    // ---- design
    el("h3", { text: "Thiết kế ngược: biết f và D, tìm " + R1 + ", " + R2 }),
    p("Làm ngược lại các bước trên. Biết f và D, ta có T = 1/f, " + TH + " = D·T, " + TL + " = T − " + TH + ". Chọn trước C (ví dụ 100 nF), rồi:"),
    mono("<div>" + R2 + " = " + TL + " / (0,693 · C)</div><div>" + R1 + " + " + R2 + " = " + TH + " / (0,693 · C) ⇒ " + R1 + " = " + TH + " / (0,693 · C) − " + R2 + "</div>"),
    p("Điều kiện: vì " + TH + " &gt; " + TL + ", phải có D &gt; 50% thì " + R1 + " mới dương. Ngoài ra nên chọn " + R1 + " ≥ 1 kΩ (mẹo thực hành ngoài giáo trình: " + R1 + " quá nhỏ làm dòng qua transistor xả lúc xả quá lớn)."),
    exampleCard("Ví dụ 9: thiết kế f = 1 kHz, D = 60%, C = 100 nF", {
      given: "Cần sóng vuông f = 1 kHz với hệ số công tác 60%, chọn C = 100 nF. Tìm " + R1 + " và " + R2 + ", rồi thay bằng điện trở chuẩn gần nhất và kiểm lại.",
      steps: [
        ["T = 1/f = 1 ms. " + TH + " = 0,6 × 1 ms = 0,6 ms. " + TL + " = 1 ms − 0,6 ms = 0,4 ms.", "D = " + TH + "/T nên " + TH + " = D·T."],
        ["0,693 × C = 0,693 × 100 nF = 69,3 nF.", "đây là mẫu số chung của hai công thức."],
        [R2 + " = " + TL + "/(0,693 C) = 0,4 ms / 69,3 nF ≈ <strong>" + fmtR(d3.R2, 3) + "</strong>.", "ms ÷ nF cho kΩ."],
        [R1 + " + " + R2 + " = 0,6 ms / 69,3 nF ≈ " + fmtR(d3.R1 + d3.R2, 3) + ", nên " + R1 + " = " + fmtR(d3.R1 + d3.R2, 3) + " − " + fmtR(d3.R2, 3) + " ≈ <strong>" + fmtR(d3.R1, 3) + "</strong>.", "trừ " + R2 + " để còn lại " + R1 + "."],
        ["Chọn điện trở chuẩn gần nhất: " + R1 + " = 2,7 kΩ, " + R2 + " = 5,6 kΩ.", "cửa hàng chỉ có các giá trị chuẩn như 2,7 kΩ, 5,6 kΩ."],
        ["Kiểm lại: " + TH + " = 0,693 × (2,7 + 5,6) kΩ × 100 nF ≈ " + fmtT(a3.tH, 3) + "; " + TL + " = 0,693 × 5,6 kΩ × 100 nF ≈ " + fmtT(a3.tL, 3) + ".", "đặt giá trị thật vào công thức xuôi để biết sai lệch."],
      ],
      result: R1 + " ≈ " + fmtR(d3.R1, 3) + ", " + R2 + " ≈ " + fmtR(d3.R2, 3) + ". Với giá trị chuẩn 2,7 kΩ và 5,6 kΩ: f ≈ " + fmtF(a3.f, 4) + ", D ≈ " + fmtD(a3.D) + ".",
      check: "Thay ngược " + fmtR(d3.R1, 3) + " và " + fmtR(d3.R2, 3) + " vào công thức xuôi cho đúng f = 1 kHz và D = 60%. Với điện trở chuẩn, sai lệch khoảng 4% về tần số và 0,3% về D, đạt yêu cầu gần đúng. (Linh kiện thật còn có dung sai riêng.)",
      mistake: "đặt D = 40% với mạch cơ bản. " + R1 + " sẽ âm, nghĩa là mạch không thực hiện được.",
      tryIt: { q: "Cùng f = 1 kHz, C = 100 nF nhưng D = 75%. " + R1 + ", " + R2 + " là bao nhiêu?", a: (() => { const d = design555(1000, 0.75, 100e-9); return TL + " = 0,25 ms nên " + R2 + " ≈ " + fmtR(d.R2, 3) + "; " + R1 + " ≈ " + fmtR(d.R1, 3) + "."; })() },
    }),
    // ---- diode
    el("h3", { text: "Muốn sóng gần đối xứng: thêm diode" }),
    p("Vì tụ nạp qua " + R1 + " + " + R2 + " nhưng xả chỉ qua " + R2 + ", " + TH + " luôn lớn hơn " + TL + ". Muốn cho hai đoạn dùng hai điện trở <em>riêng</em>, ta mắc một <strong>diode</strong> song song với " + R2 + ". Diode là linh kiện cho dòng chạy qua theo <em>một chiều</em> (từ anode sang cathode) và chặn chiều ngược lại."),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>Khi nạp:</strong> dòng đi từ " + R1 + " vào diode (thuận chiều) rồi vào tụ, <em>bỏ qua " + R2 + "</em> (diode có điện trở rất nhỏ). Nên " + TH + " ≈ 0,693 · " + R1 + " · C." }),
      el("li", { html: "<strong>Khi xả:</strong> dòng đi từ tụ về chân 7, chiều ngược với diode nên diode chặn; dòng buộc phải đi qua " + R2 + ". Nên " + TL + " ≈ 0,693 · " + R2 + " · C." }),
      el("li", { html: "Chọn " + R1 + " = " + R2 + " = R thì " + TH + " = " + TL + ", D ≈ 50%, T ≈ 1,386·RC (giáo trình ghi 1,4RC)." }),
    ]),
    exampleCard("Ví dụ 10: mạch có diode, đèn nháy khoảng 1 Hz", {
      given: R1 + " = " + R2 + " = 68 kΩ, C = 10 µF, có diode 1N4148 song song " + R2 + " (bỏ qua sụt áp khoảng 0,6 V trên diode). Tính " + TH + ", " + TL + ", f, D.",
      steps: [
        ["Nạp qua " + R1 + " và diode: " + R1 + " × C = 68 kΩ × 10 µF = 680 ms. " + TH + " = 0,693 × 680 ms ≈ <strong>" + fmtT(a4.tH, 3) + "</strong>.", "diode dẫn khi nạp nên " + R2 + " bị bỏ qua."],
        ["Xả qua " + R2 + ": " + R2 + " × C = 680 ms. " + TL + " = 0,693 × 680 ms ≈ <strong>" + fmtT(a4.tL, 3) + "</strong>.", "diode bị phân cực ngược khi xả nên " + R2 + " phải làm việc."],
        ["T = " + fmtT(a4.tH, 3) + " + " + fmtT(a4.tL, 3) + " ≈ " + fmtT(a4.T, 3) + "; f ≈ <strong>" + fmtF(a4.f, 3) + "</strong>.", "nghịch đảo chu kỳ."],
        ["D = " + TH + " / T = <strong>" + fmtD(a4.D) + "</strong>.", "hai thời gian bằng nhau."],
      ],
      result: TH + " = " + TL + " ≈ " + fmtT(a4.tH, 3) + "; f ≈ " + fmtF(a4.f, 3) + "; D = 50%. LED nháy khoảng một lần mỗi giây, sáng nửa chu kỳ, tắt nửa chu kỳ.",
      check: "Nếu không có diode, cùng " + R1 + ", " + R2 + ", C: " + TH + " = 0,693 × 136 kΩ × 10 µF ≈ " + fmtT(astable555(68e3, 68e3, 10e-6).tH, 3) + " và D = 2/3. Diode đã kéo D về 50%. Thực tế, sụt áp diode làm " + TH + " dài hơn một chút nên D chỉ gần 50%, không chính xác tuyệt đối.",
      mistake: "mắc diode sai chiều (cathode về phía " + R1 + "). Khi đó diode dẫn lúc xả và bỏ qua " + R2 + ", nên " + TL + " gần bằng 0 và D gần 100%.",
      tryIt: { q: "Có diode, " + R1 + " = 10 kΩ, " + R2 + " = 30 kΩ, C = 1 µF. " + TH + ", " + TL + ", D?", a: (() => { const d = astable555(10e3, 30e3, 1e-6, { diode: true }); return TH + " = 0,693 × 10 ms ≈ " + fmtT(d.tH, 3) + "; " + TL + " = 0,693 × 30 ms ≈ " + fmtT(d.tL, 3) + "; D = 1/4 = " + fmtD(d.D) + ". Có diode thì D &lt; 50% cũng được." })() },
    }),
    el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "12px" } }, [
      el("h3", { text: "Lưu ý khi đối chiếu giáo trình", style: { marginTop: 0 } }),
      el("ul", { class: "small", style: { lineHeight: "1.7" } }, [
        el("li", { html: "<strong>Bảng flip-flop RS:</strong> bảng trong giáo trình ghi hàng S = R = 0 là Q = " + ov("Q") + " = 1 và hàng S = R = 1 là “giữ”. Đó là bảng của latch NAND tích cực <em>mức thấp</em> (bài 44), nhưng phần giải thích mạch 555 lại dùng S, R tích cực <em>mức cao</em>. Bài này nhất quán dùng dạng mức cao: S = R = 0 giữ nguyên, S = R = 1 không xảy ra." }),
        el("li", { html: "<strong>Ví dụ tính tần số (1 kΩ, 2 kΩ, 10 µF):</strong> giáo trình làm tròn 0,693 thành 0,7 nên ra " + TH + " = 21 ms, " + TL + " = 14 ms, f ≈ " + fmtF(f07, 3) + ". Dùng ln 2 đầy đủ được f ≈ " + fmtF(a1.f, 4) + ". Cả hai đều đúng; khác nhau do làm tròn." }),
        el("li", { html: "<strong>Tên gọi:</strong> giáo trình gọi " + TH + " là T<sub>1</sub> hoặc T<sub>ON</sub>, " + TL + " là T<sub>2</sub> hoặc T<sub>OFF</sub>, và hệ số công tác là HSCT." }),
      ]),
    ]),
    warnBox("(1) dùng " + R1 + " + " + R2 + " cho cả " + TL + "; (2) viết T = 0,693 (" + R1 + " + " + R2 + ") C; (3) nhầm mạch so sánh điện áp với mạch so sánh số ở bài 28; (4) cho rằng transistor xả dẫn khi ngõ ra = 1 (thực ra dẫn khi Q = 0); (5) đổi đơn vị sai (kΩ × µF = ms, kΩ × nF = µs); (6) thiết kế D &lt; 50% mà không có diode."),
    p("<strong>Tóm ý:</strong> " + TH + " dùng " + R1 + " + " + R2 + ", " + TL + " dùng " + R2 + ", cả hai nhân 0,693·C; thêm diode thì " + TH + " chỉ còn dùng " + R1 + "."),
  );
}

// ---- 5. Interactive part -----------------------------------------------------------------------
function svgEl(tag, attrs = {}, parent) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, String(v));
  if (parent) parent.appendChild(n);
  return n;
}

function secWidget() {
  return section(
    "Thực hành: xem 555 chạy và tự tính",
    internalWidget(),
    calculatorWidget(),
    predictGame(),
  );
}

// ---- widget 1: inside the 555, step by step -----------------------------------------------------
function internalWidget() {
  const st = { vcc: 9, vc: 0, q: 1, cycled: false, diode: false, timer: null };
  const svg = svgEl("svg", { viewBox: "0 0 680 345", width: "100%", style: "min-width:620px;display:block" });
  const table = cycleTable();
  const chips = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", margin: "8px 0" } });
  const status = el("div", { class: "small", style: { lineHeight: "1.7", minHeight: "44px" } });
  const vLbl = el("span", { class: "mono" });
  const slider = el("input", { type: "range", min: "0", max: "9", step: "0.05", value: "0", style: { width: "100%" } });
  const vccLbl = el("span", { class: "mono" });
  const vccSlider = el("input", { type: "range", min: "5", max: "15", step: "1", value: "9", style: { width: "100%" } });
  const track = el("div", { style: { position: "relative", height: "22px", borderRadius: "6px", overflow: "hidden", display: "flex", border: "1px solid " + COLORS.borderStrong, margin: "6px 0" } });
  const mark = el("div", { style: { position: "absolute", top: "0", bottom: "0", width: "3px", background: COLORS.text } });
  const trackBox = el("div", { style: { position: "relative" } }, [track, mark]);
  const playBtn = el("button", { class: "btn btn-primary btn-sm", text: "Phát" });
  const resetBtn = el("button", { class: "btn btn-outline btn-sm", text: "Đặt lại" });
  const diodeBox = el("input", { type: "checkbox" });

  function chip(label, value, bg) {
    return el("div", { class: "card", style: { padding: "6px 12px", background: bg || COLORS.surface, textAlign: "center" } }, [
      el("div", { class: "small text-2", html: label }),
      el("div", { class: "mono", style: { fontWeight: "700", fontSize: "16px" }, html: value }),
    ]);
  }

  function rowOf(r) {
    if (r.R) return 2;
    if (r.S) return st.cycled ? 4 : 0;
    return r.q === 1 ? 1 : 3;
  }

  function apply() {
    const r = step555(st.vc, st.q, st.vcc);
    if (r.R) st.cycled = true;
    st.q = r.q;
    return r;
  }

  function draw() {
    const r = step555(st.vc, st.q, st.vcc);
    const charging = st.q === 1;
    const cCh = COLORS.logic1;
    const cDis = COLORS.logic0;
    const grey = COLORS.text3;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const g = svgEl("g", { transform: "translate(0,24)" }, svg);
    const wire = (pts, color = grey, w = 2) => svgEl("polyline", { points: pts.map((q) => q.join(",")).join(" "), fill: "none", stroke: color, "stroke-width": w, "stroke-linejoin": "round" }, g);
    const dot = (x, y, color = grey) => svgEl("circle", { cx: x, cy: y, r: 3.5, fill: color }, g);
    const label = (x, y, t, o = {}) => svgText(g, x, y, t, { size: 11, fill: COLORS.text2, ...o });

    // IC boundary
    svgEl("rect", { x: 30, y: -10, width: 440, height: 295, rx: 10, fill: "none", stroke: COLORS.borderStrong, "stroke-width": 2, "stroke-dasharray": "6 4" }, g);
    label(250, 6, "Bên trong IC 555", { weight: "700" });

    // Divider
    drawSource(g, 60, 20, VCC);
    drawResistor(g, 60, 20, 60, 100, "5 kΩ");
    drawResistor(g, 60, 100, 60, 180, "5 kΩ");
    drawResistor(g, 60, 180, 60, 260, "5 kΩ");
    drawGround(g, 60, 260);
    wire([[60, 100], [214, 100]]);
    wire([[60, 180], [214, 180]]);
    dot(60, 100);
    dot(60, 180);
    label(130, 94, "2/3 " + VCC + " = " + fmtV(st.vcc * 2 / 3));
    label(130, 174, "1/3 " + VCC + " = " + fmtV(st.vcc / 3));

    // Comparators
    const s1 = drawOpAmp(g, 250, 112, { size: 48, label: "SS1" });
    const s2 = drawOpAmp(g, 250, 168, { size: 48, label: "SS2" });
    label(s1.out.x + 2, s1.out.y - 6, "R = " + r.R, { anchor: "start", weight: "700", fill: r.R ? COLORS.logic1 : COLORS.text3 });
    label(s2.out.x + 2, s2.out.y + 16, "S = " + r.S, { anchor: "start", weight: "700", fill: r.S ? COLORS.logic1 : COLORS.text3 });

    // V_C bus (pins 6 and 2)
    const busColor = charging ? cCh : cDis;
    wire([[560, 230], [180, 230], [180, 124]], busColor);
    wire([[180, 156], [214, 156]], busColor);
    wire([[180, 124], [214, 124]], busColor);
    dot(180, 156, busColor);
    label(196, 118, "chân 6", { size: 10, anchor: "middle" });
    label(196, 150, "chân 2", { size: 10, anchor: "middle" });
    label(330, 224, VC + " = " + fmtV(st.vc), { weight: "700" });

    // Flip-flop
    drawBlock(g, 320, 96, 60, 88, "FF\nRS", { fill: r.q ? COLORS.logic1Bg : COLORS.logic0Bg, pins: [{ name: "R", side: "left", at: 16 / 88 }, { name: "S", side: "left", at: 72 / 88 }, { name: "Q", side: "right", at: 44 / 88 }] });
    wire([[s1.out.x, s1.out.y], [320, 112]], r.R ? cCh : grey);
    wire([[s2.out.x, s2.out.y], [320, 168]], r.S ? cCh : grey);

    // Q -> transistor gate and output pin 3
    wire([[380, 140], [406, 140]], r.q ? cCh : cDis);
    dot(392, 140, r.q ? cCh : cDis);
    wire([[392, 140], [392, 44], [470, 44]], r.q ? cCh : cDis);
    label(478, 48, "chân 3", { size: 10, anchor: "start" });
    svgEl("circle", { cx: 520, cy: 44, r: 9, fill: r.q ? COLORS.logic1 : COLORS.surface3, stroke: COLORS.text, "stroke-width": 1.5 }, g);
    label(520, 70, "ra = " + r.q, { size: 11, weight: "700" });

    // Discharge transistor: conducts when Q = 0
    drawMosSwitch(g, 434, 140, { type: "n", on: r.q === 0, label: "T", colorOn: cDis });
    drawGround(g, 448, 172);
    wire([[448, 108], [560, 108]], r.q === 0 ? cDis : grey, r.q === 0 ? 3 : 2);
    label(475, 102, "chân 7", { size: 10, anchor: "start" });
    label(475, 224, "chân 2, 6", { size: 10, anchor: "start" });

    // External network
    drawSource(g, 560, 40, VCC);
    drawResistor(g, 560, 40, 560, 108, R1, { stroke: charging ? cCh : grey, strokeWidth: charging ? 3 : 2 });
    const r2Active = charging ? !st.diode : true;
    drawResistor(g, 560, 108, 560, 230, R2, { stroke: r2Active ? (charging ? cCh : cDis) : grey, strokeWidth: r2Active ? 3 : 2 });
    dot(560, 108);
    dot(560, 230);
    drawCapacitor(g, 560, 230, 560, 290, "C", { stroke: busColor });
    drawGround(g, 560, 290);
    label(560, 330, "(ngoài IC)", { size: 10 });
    if (st.diode) {
      const on = charging;
      wire([[560, 108], [616, 108], [616, 139]], on ? cCh : grey, on ? 3 : 2);
      wire([[616, 199], [616, 230], [560, 230]], on ? cCh : grey, on ? 3 : 2);
      drawDiode(g, 616, 169, { direction: "down", length: 60, on, colorOn: cCh });
      label(630, 172, "diode", { size: 10, anchor: "start" });
    }

    // readouts
    const row = rowOf(r);
    table.querySelectorAll("tbody tr").forEach((tr, i) => {
      tr.style.background = i === row ? COLORS.butter : "";
      tr.style.fontWeight = i === row ? "700" : "";
    });
    chips.replaceChildren(
      chip("S", String(r.S), r.S ? COLORS.logic1Bg : ""),
      chip("R", String(r.R), r.R ? COLORS.logic1Bg : ""),
      chip(QN1 + " = Q (chân 3)", String(r.q), r.q ? COLORS.logic1Bg : COLORS.logic0Bg),
      chip("Transistor xả", r.q === 0 ? "dẫn" : "tắt", r.q === 0 ? COLORS.logic0Bg : ""),
    );
    const heldNote = !r.S && !r.R ? " Cả S và R đều bằng 0 nên flip-flop <strong>giữ</strong> giá trị cũ (Q = " + r.q + ")." : "";
    status.innerHTML = (charging
      ? "<span style='color:#c4693a;font-weight:700'>Đang nạp:</span> " + VCC + " → " + R1 + (st.diode ? " → diode" : " → " + R2) + " → tụ. Điện áp tụ tăng."
      : "<span style='color:#3b7fc4;font-weight:700'>Đang xả:</span> tụ → " + R2 + " → chân 7 → transistor → GND. Điện áp tụ giảm.") + heldNote;
    vLbl.textContent = fmtV(st.vc);
    vccLbl.textContent = fmtV(st.vcc, 0);
    slider.max = String(st.vcc);
    slider.value = String(st.vc);
    vccSlider.value = String(st.vcc);
    const lo = (st.vcc / 3 / st.vcc) * 100;
    track.replaceChildren(
      el("div", { style: { width: lo + "%", background: COLORS.logic0Bg, textAlign: "center", lineHeight: "22px", fontSize: "11px" }, text: "S = 1" }),
      el("div", { style: { width: lo + "%", background: COLORS.logicXBg, textAlign: "center", lineHeight: "22px", fontSize: "11px" }, text: "giữ" }),
      el("div", { style: { width: 100 - 2 * lo + "%", background: COLORS.logic1Bg, textAlign: "center", lineHeight: "22px", fontSize: "11px" }, text: "R = 1" }),
    );
    mark.style.left = "calc(" + (st.vc / st.vcc) * 100 + "% - 1px)";
  }

  function setVc(v) {
    st.vc = Math.max(0, Math.min(st.vcc, v));
    apply();
    draw();
  }
  function stop() {
    if (st.timer) clearInterval(st.timer);
    st.timer = null;
    playBtn.textContent = "Phát";
  }
  playBtn.addEventListener("click", () => {
    if (st.timer) return stop();
    playBtn.textContent = "Dừng";
    st.timer = setInterval(() => {
      if (!svg.isConnected) return stop();
      const dt = 0.04;
      const tau = st.q === 1 ? 3 : 2; // in arbitrary time units: charging is slower (R1 + R2 vs R2)
      const target = st.q === 1 ? st.vcc : 0;
      setVc(st.vc + (target - st.vc) * (1 - Math.exp(-dt / tau)));
    }, 50);
  });
  resetBtn.addEventListener("click", () => {
    stop();
    st.vc = 0;
    st.q = 1;
    st.cycled = false;
    draw();
  });
  slider.addEventListener("input", () => { stop(); setVc(Number(slider.value)); });
  vccSlider.addEventListener("input", () => {
    const ratio = st.vc / st.vcc;
    st.vcc = Number(vccSlider.value);
    st.vc = ratio * st.vcc;
    apply();
    draw();
  });
  diodeBox.addEventListener("change", () => { st.diode = diodeBox.checked; draw(); });
  draw();

  return el("div", { class: "card", style: { padding: "14px" } }, [
    el("h3", { text: "Minh họa 1: bên trong 555, từng bước", style: { marginTop: 0 } }),
    p("Hãy kéo thanh " + VC + " hoặc bấm <strong>Phát</strong> để tụ tự nạp/xả. Nhìn S, R, Q và hàng được tô sáng trong bảng chu trình. <strong>Dự đoán trước:</strong> kéo " + VC + " lên 4 V (với " + VCC + " = 9 V) rồi hạ về 4 V từ phía cao hơn 6 V. Q có giống nhau ở hai lần 4 V không?"),
    el("div", { style: { overflowX: "auto" } }, [svg]),
    chips,
    status,
    el("div", {}, [el("span", { class: "small", text: "Điện áp tụ " }), el("span", { html: VC + " = " }), vLbl]),
    slider,
    trackBox,
    el("div", { class: "grid grid-2", style: { gap: "10px", marginTop: "8px" } }, [
      el("label", { class: "small" }, [el("div", { html: "Nguồn " + VCC + ": " }), vccLbl, vccSlider]),
      el("div", {}, [
        el("label", { class: "small", style: { display: "block", marginBottom: "6px" } }, [diodeBox, el("span", { html: " Có diode song song " + R2 })]),
        el("div", { style: { display: "flex", gap: "8px" } }, [playBtn, resetBtn]),
      ]),
    ]),
    el("p", { class: "small text-2", html: "Khi kéo tay trong vùng giữa 1/3 và 2/3 " + VCC + ", Q giữ giá trị cũ vì flip-flop nhớ trạng thái. Đổi nguồn " + VCC + " để thấy hai mốc dịch theo. Tốc độ nạp trong hoạt hình chỉ minh họa (nạp chậm hơn xả)." }),
    el("h3", { text: "Bảng chu trình (hàng đang xảy ra được tô sáng)", style: { fontSize: "15px" } }),
    table,
  ]);
}

// ---- widget 2: calculator + waveform --------------------------------------------------------------
const E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2, 10];
function nearestE12(r) {
  const dec = 10 ** Math.floor(Math.log10(r));
  const m = r / dec;
  let best = E12[0];
  for (const e of E12) if (Math.abs(Math.log(m / e)) < Math.abs(Math.log(m / best))) best = e;
  return Number((best * dec).toPrecision(3));
}

function numField(value, units, unitDefault) {
  const input = el("input", { type: "text", value: String(value), class: "input", style: { width: "72px" }, inputMode: "decimal" });
  const sel = el("select", { class: "select" }, units.map(([label]) => el("option", { value: label, text: label })));
  sel.value = unitDefault;
  const factor = () => units.find(([l]) => l === sel.value)[1];
  const get = () => parseSI(input.value) * factor();
  return { input, sel, get, node: el("span", { style: { display: "inline-flex", gap: "4px" } }, [input, sel]) };
}

function waveDiagram(R1v, R2v, C, vcc, diode) {
  const a = astable555(R1v, R2v, C, { diode });
  const Rch = diode ? R1v : R1v + R2v;
  const lo = vcc / 3;
  const hi = (2 * vcc) / 3;
  const first = astable555FirstHigh(R1v, R2v, C, { diode });
  const dur = first + a.tL + 2 * a.T;
  const unit = a.T < 1e-6 ? ["ns", 1e-9] : a.T < 1e-3 ? ["µs", 1e-6] : a.T < 1 ? ["ms", 1e-3] : ["s", 1];
  const k = unit[1];
  const pts = [[0, 0]];
  const qp = [[0, 1]];
  const flips = [];
  let t = 0;
  let v = 0;
  let q = 1;
  const N = 28;
  while (t < dur * 0.9999 && flips.length < 8) {
    const t0 = t;
    const v0 = v;
    const target = q ? vcc : 0;
    const Rt = q ? Rch : R2v;
    const vEnd = q ? hi : lo;
    const dt = rcTime(Rt, C, v0, vEnd, target);
    for (let i = 1; i <= N; i++) {
      const tt = (dt * i) / N;
      pts.push([(t0 + tt) / k, rcVoltage(tt, Rt, C, v0, target)]);
    }
    t = t0 + dt;
    v = vEnd;
    q = 1 - q;
    flips.push(t);
    qp.push([t / k, q]);
  }
  const tl = [];
  if (flips.length >= 4) {
    tl.push({ t: 0, to: flips[0] / k, text: TH + " (đầu)" });
    tl.push({ t: flips[1] / k, to: flips[2] / k, text: TH });
    tl.push({ t: flips[2] / k, to: flips[3] / k, text: TL });
  }
  const diagram = timingDiagram({
    mode: "continuous",
    duration: dur / k,
    width: 640,
    timeLabels: tl,
    axis: { unit: unit[0] },
    signals: [
      { name: VC, kind: "analog", points: pts, vMin: 0, vMax: vcc, unit: "V", height: 110, thresholds: [{ v: hi, label: T23 }, { v: lo, label: T13 }] },
      { name: "Chân 3", kind: "bit", points: qp },
    ],
  });
  return diagram;
}

function calculatorWidget() {
  const st = { mode: "calc", diode: false, vcc: 9 };
  const fR1 = numField("1", [["Ω", 1], ["kΩ", 1e3], ["MΩ", 1e6]], "kΩ");
  const fR2 = numField("2", [["Ω", 1], ["kΩ", 1e3], ["MΩ", 1e6]], "kΩ");
  const fC = numField("10", [["pF", 1e-12], ["nF", 1e-9], ["µF", 1e-6]], "µF");
  const fF = numField("1", [["Hz", 1], ["kHz", 1e3]], "kHz");
  const fD = numField("60", [["%", 1]], "%");
  const vccSlider = el("input", { type: "range", min: "5", max: "15", step: "1", value: "9", style: { width: "100%" } });
  const vccLbl = el("span", { class: "mono", text: "9 V" });
  const diodeBox = el("input", { type: "checkbox" });
  const modeSel = el("select", { class: "select" }, [el("option", { value: "calc", text: "Tính f, D từ R₁, R₂, C" }), el("option", { value: "design", text: "Thiết kế R₁, R₂ từ f, D, C" })]);
  const calcRow = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" } }, [
    el("label", { class: "small", html: R1 + " " }, [fR1.node]),
    el("label", { class: "small", html: R2 + " " }, [fR2.node]),
  ]);
  const designRow = el("div", { style: { display: "none", flexWrap: "wrap", gap: "10px", alignItems: "center" } }, [
    el("label", { class: "small", text: "f " }, [fF.node]),
    el("label", { class: "small", text: "D " }, [fD.node]),
  ]);
  const cRow = el("label", { class: "small", html: "C " }, [fC.node]);
  const out = el("div", { style: { marginTop: "10px" } });

  function stat(label, value) {
    return el("div", { class: "card", style: { padding: "8px 10px", textAlign: "center" } }, [
      el("div", { class: "small text-2", html: label }),
      el("div", { class: "mono", style: { fontWeight: "700" }, text: value }),
    ]);
  }

  function update() {
    st.vcc = Number(vccSlider.value);
    vccLbl.textContent = fmtV(st.vcc, 0);
    clear(out);
    const C = fC.get();
    if (!(C > 0)) return out.appendChild(el("div", { class: "alert alert-warning", text: "Hãy nhập C là số dương." }));
    let R1v;
    let R2v;
    const notes = [];
    if (st.mode === "calc") {
      R1v = fR1.get();
      R2v = fR2.get();
      if (!(R1v > 0) || !(R2v > 0)) return out.appendChild(el("div", { class: "alert alert-warning", text: "Hãy nhập R₁ và R₂ là số dương." }));
    } else {
      const f = fF.get();
      const D = fD.get() / 100;
      const d = design555(f, D, C, { diode: st.diode });
      if (d.error) return out.appendChild(el("div", { class: "alert alert-warning", text: d.error + "." }));
      R1v = nearestE12(d.R1);
      R2v = nearestE12(d.R2);
      if (!(R1v > 0) || !(R2v > 0)) return out.appendChild(el("div", { class: "alert alert-warning", text: "Không tìm được điện trở phù hợp, hãy đổi C." }));
      notes.push("Tính chính xác: R₁ = " + fmtR(d.R1) + ", R₂ = " + fmtR(d.R2) + ". Điện trở chuẩn gần nhất (dãy E12): R₁ = " + fmtR(R1v, 3) + ", R₂ = " + fmtR(R2v, 3) + ". Các số dưới đây tính với điện trở chuẩn đó.");
    }
    const a = astable555(R1v, R2v, C, { diode: st.diode });
    const first = astable555FirstHigh(R1v, R2v, C, { diode: st.diode });
    if (R1v < 1000) notes.push("Mẹo thực hành (ngoài giáo trình): R₁ nhỏ hơn 1 kΩ làm dòng qua transistor xả lúc xả quá lớn; nên chọn R₁ ≥ 1 kΩ.");
    notes.forEach((n) => out.appendChild(el("p", { class: "small", text: n })));
    out.appendChild(el("div", { class: "grid", style: { gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: "8px" } }, [
      stat(TH, fmtT(a.tH)),
      stat(TL, fmtT(a.tL)),
      stat("T", fmtT(a.T)),
      stat("f", fmtF(a.f)),
      stat("D", fmtD(a.D)),
    ]));
    out.appendChild(el("p", { class: "small text-2", html: "Chu kỳ đầu tiên (tụ nạp từ 0 V): " + TH + " = " + fmtT(first) + ". Tần số không phụ thuộc " + VCC + ": đổi thanh nguồn chỉ làm biên độ đồ thị thay đổi." }));
    out.appendChild(el("div", { style: { overflowX: "auto" } }, [waveDiagram(R1v, R2v, C, st.vcc, st.diode)]));
  }

  [fR1, fR2, fC, fF, fD].forEach((f) => {
    f.input.addEventListener("input", update);
    f.sel.addEventListener("change", update);
  });
  vccSlider.addEventListener("input", update);
  diodeBox.addEventListener("change", () => { st.diode = diodeBox.checked; update(); });
  modeSel.addEventListener("change", () => {
    st.mode = modeSel.value;
    // Sensible defaults: the worked example 7 for "calc", the worked example 9 for "design".
    if (st.mode === "design") { fC.input.value = "100"; fC.sel.value = "nF"; } else { fC.input.value = "10"; fC.sel.value = "µF"; }
    calcRow.style.display = st.mode === "calc" ? "flex" : "none";
    designRow.style.display = st.mode === "design" ? "flex" : "none";
    update();
  });
  update();

  return el("div", { class: "card", style: { padding: "14px", marginTop: "12px" } }, [
    el("h3", { text: "Minh họa 2: máy tính mạch dao động 555", style: { marginTop: 0 } }),
    p("Nhập giá trị (dấu phẩy hoặc dấu chấm đều được), chọn đơn vị. Thử nạp lại các ví dụ ở trên: 1 kΩ, 2 kΩ, 10 µF sẽ cho f ≈ 28,9 Hz. <strong>Dự đoán trước</strong> khi bật diode: D tăng hay giảm?"),
    el("div", { style: { display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center", marginBottom: "8px" } }, [
      modeSel,
      el("label", { class: "small" }, [diodeBox, el("span", { html: " Có diode song song " + R2 })]),
    ]),
    el("div", { style: { display: "flex", flexWrap: "wrap", gap: "14px", alignItems: "center" } }, [calcRow, designRow, cRow]),
    el("div", { class: "small", style: { marginTop: "8px" } }, [el("span", { html: "Nguồn " + VCC + " (chỉ ảnh hưởng đồ thị): " }), vccLbl, vccSlider]),
    out,
  ]);
}

// ---- widget 3: predict then reveal ------------------------------------------------------------------
function predictGame() {
  const base = { R1: 1e3, R2: 1e3, C: 1e-6 };
  const scen = [
    {
      q: "Mạch cơ bản có " + R1 + " = " + R2 + " = 1 kΩ, C = 1 µF. Nguồn đổi từ 5 V lên 12 V (giữ nguyên R, C). Tần số f sẽ:",
      ans: 2,
      why: () => "Không đổi: hai mốc tỉ lệ với " + VCC + " nên " + VCC + " bị triệt tiêu. f = " + fmtF(astable555(base.R1, base.R2, base.C).f) + " ở cả hai nguồn.",
    },
    {
      q: "Cùng mạch đó (" + R1 + " = " + R2 + " = 1 kΩ, C = 1 µF). Tăng C gấp đôi lên 2 µF. Tần số f sẽ:",
      ans: 1,
      why: () => "Giảm: mọi thời gian tỉ lệ với C, nên T gấp đôi và f giảm một nửa, từ " + fmtF(astable555(base.R1, base.R2, base.C).f) + " xuống " + fmtF(astable555(base.R1, base.R2, 2e-6).f) + ".",
    },
    {
      q: "Cùng mạch đó. Tăng " + R1 + " từ 1 kΩ lên 10 kΩ (giữ " + R2 + " = 1 kΩ). Hệ số công tác D sẽ:",
      ans: 0,
      why: () => "Tăng: " + TH + " dùng " + R1 + " + " + R2 + " nên dài ra nhiều, " + TL + " không đổi. D đi từ " + fmtD(astable555(base.R1, base.R2, base.C).D) + " lên " + fmtD(astable555(1e4, base.R2, base.C).D) + ".",
    },
    {
      q: "Cùng mạch đó. Tăng " + R2 + " từ 1 kΩ lên 10 kΩ (giữ " + R1 + " = 1 kΩ). Hệ số công tác D sẽ:",
      ans: 1,
      why: () => "Giảm: " + R2 + " xuất hiện cả ở " + TH + " lẫn " + TL + ", và " + R2 + " lớn thì hai đoạn gần bằng nhau. D đi từ " + fmtD(astable555(base.R1, base.R2, base.C).D) + " xuống " + fmtD(astable555(base.R1, 1e4, base.C).D) + ".",
    },
  ];
  const box = el("div");
  let idx = -1;
  function next() {
    idx = (idx + 1) % scen.length;
    const s = scen[idx];
    clear(box);
    const fb = el("div", { class: "small", style: { marginTop: "8px", minHeight: "22px" } });
    box.appendChild(el("p", { html: s.q }));
    box.appendChild(el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap" } }, ["Tăng", "Giảm", "Không đổi"].map((label, i) =>
      el("button", {
        class: "btn btn-outline btn-sm",
        text: label,
        onclick: () => {
          const ok = i === s.ans;
          fb.innerHTML = "<strong>" + (ok ? "Chính xác! " : "Chưa đúng. ") + "</strong>" + s.why();
          fb.style.color = ok ? "#2f7d4f" : "#b04040";
        },
      }))));
    box.appendChild(fb);
    box.appendChild(el("button", { class: "btn btn-outline btn-sm", style: { marginTop: "8px" }, text: "Câu khác", onclick: next }));
  }
  next();
  return el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "12px" } }, [
    el("h3", { text: "Đoán trước rồi kiểm tra", style: { marginTop: 0 } }),
    box,
  ]);
}

// ---- 6. Quiz ---------------------------------------------------------------------------------
function quiz() {
  const q2 = astable555(1e4, 2e4, 100e-9);
  return quizSection("ic555-astable", [
    {
      prompt: "Trong mạch dao động 555, điện áp tụ (sau chu kỳ đầu) dao động giữa:",
      options: [{ label: "0 và V<sub>CC</sub>" }, { label: "1/3 V<sub>CC</sub> và 2/3 V<sub>CC</sub>" }, { label: "0 và 1/3 V<sub>CC</sub>" }, { label: "2/3 V<sub>CC</sub> và V<sub>CC</sub>" }],
      answer: 1,
      hint: "Hai mốc nào làm flip-flop đổi trạng thái?",
      explanation: "Đó là hai mốc của SS2 (1/3 V<sub>CC</sub>) và SS1 (2/3 V<sub>CC</sub>). Riêng lần nạp đầu tiên tụ đi từ 0 V nên mới vượt dưới mốc 1/3 V<sub>CC</sub>.",
    },
    {
      prompt: "R<sub>1</sub> = 10 kΩ, R<sub>2</sub> = 20 kΩ, C = 100 nF. Tần số gần nhất với:",
      options: [{ label: "481 Hz" }, { label: "289 Hz" }, { label: "144 Hz" }, { label: "2,9 kHz" }],
      answer: 1,
      hint: "T = 0,693 (R<sub>1</sub> + 2R<sub>2</sub>) C.",
      explanation: "R<sub>1</sub> + 2R<sub>2</sub> = 50 kΩ. T = 0,693 × 50 kΩ × 100 nF = " + fmtT(q2.T, 3) + ", nên f ≈ " + fmtF(q2.f, 3) + ". Đáp án 481 Hz là lỗi dùng R<sub>1</sub> + R<sub>2</sub> = 30 kΩ thay cho R<sub>1</sub> + 2R<sub>2</sub>.",
    },
    {
      prompt: "Tăng V<sub>CC</sub> từ 5 V lên 12 V (giữ nguyên R và C). Tần số của mạch dao động 555:",
      options: [{ label: "Tăng gấp 2,4 lần" }, { label: "Giảm" }, { label: "Gần như không đổi" }, { label: "Bằng 0" }],
      answer: 2,
      hint: "Hai ngưỡng của 555 lấy từ đâu?",
      explanation: "Hai ngưỡng tỉ lệ với V<sub>CC</sub> nên V<sub>CC</sub> bị triệt tiêu trong công thức. Chỉ biên độ điện áp tụ thay đổi.",
    },
    {
      prompt: "Mạch dao động 555 cơ bản (không diode) có thể cho hệ số công tác D = 40% không?",
      options: [{ label: "Có, nếu R<sub>1</sub> > R<sub>2</sub>" }, { label: "Không, vì t<sub>H</sub> luôn lớn hơn t<sub>L</sub>" }, { label: "Có, nếu C nhỏ" }, { label: "Chỉ khi V<sub>CC</sub> = 15 V" }],
      answer: 1,
      hint: "So hai điện trở dùng cho t<sub>H</sub> và t<sub>L</sub>.",
      explanation: "t<sub>H</sub> dùng R<sub>1</sub> + R<sub>2</sub>, t<sub>L</sub> chỉ dùng R<sub>2</sub>, nên t<sub>H</sub> > t<sub>L</sub> và D = t<sub>H</sub>/T luôn lớn hơn 50%. Muốn D nhỏ hơn thì phải thêm diode.",
    },
    {
      prompt: "Khi điện áp tụ vừa chạm 2/3 V<sub>CC</sub>, điều gì xảy ra?",
      options: [{ label: "S = 1, Q = 1" }, { label: "R = 1, Q = 0, transistor xả dẫn" }, { label: "Ngõ ra chuyển sang Z" }, { label: "Tụ tiếp tục nạp" }],
      answer: 1,
      hint: "SS1 so chân 6 với 2/3 V<sub>CC</sub>.",
      explanation: "SS1 báo R = 1, flip-flop bị xóa nên Q = 0, transistor xả dẫn và tụ bắt đầu xả qua R<sub>2</sub>.",
    },
  ]);
}

// ---- 7. Exercises ----------------------------------------------------------------------------
function exercises() {
  const e1 = astable555(4.7e3, 47e3, 10e-9);
  const e2 = design555(500, 0.75, 100e-9);
  const e3 = astable555(8.2e3, 8.2e3, 100e-9);
  return section(
    "Bài tập",
    exercise(
      "Bài 1 (dễ): tính xuôi",
      R1 + " = 4,7 kΩ, " + R2 + " = 47 kΩ, C = 10 nF (không diode). Tính " + TH + ", " + TL + ", T, f và D.",
      ["Tính " + R1 + " + " + R2 + " và đổi đơn vị: kΩ × nF = µs.", TH + " = 0,693 (" + R1 + " + " + R2 + ") C; " + TL + " = 0,693 " + R2 + " C."],
      TH + " ≈ 0,693 × 51,7 kΩ × 10 nF ≈ <strong>" + fmtT(e1.tH, 3) + "</strong>; " + TL + " ≈ 0,693 × 47 kΩ × 10 nF ≈ <strong>" + fmtT(e1.tL, 3) + "</strong>; T ≈ " + fmtT(e1.T, 3) + "; f ≈ <strong>" + fmtF(e1.f, 3) + "</strong>; D = 51,7/98,7 ≈ <strong>" + fmtD(e1.D) + "</strong>.",
    ),
    exercise(
      "Bài 2 (vừa): thiết kế f = 500 Hz, D = 75%",
      "Chọn C = 100 nF, không diode. Tìm " + R1 + " và " + R2 + ".",
      ["T = 1/f = 2 ms; " + TH + " = D·T; " + TL + " = T − " + TH + ".", R2 + " = " + TL + " / (0,693 C); sau đó " + R1 + " = " + TH + " / (0,693 C) − " + R2 + "."],
      "T = 2 ms, " + TH + " = 1,5 ms, " + TL + " = 0,5 ms. " + R2 + " = 0,5 ms / 69,3 nF ≈ <strong>" + fmtR(e2.R2, 3) + "</strong>. " + R1 + " + " + R2 + " = 1,5 ms / 69,3 nF ≈ " + fmtR(e2.R1 + e2.R2, 4) + ", nên " + R1 + " ≈ <strong>" + fmtR(e2.R1, 4) + "</strong>. Kiểm tra: D = (" + fmtN((e2.R1 + e2.R2) / 1e3, 4) + ")/(" + fmtN((e2.R1 + 2 * e2.R2) / 1e3, 4) + ") = 75%.",
    ),
    exercise(
      "Bài 3 (khó): mạch hai nốt nhạc",
      "Một mạch có " + R1 + " = " + R2 + " = 8,2 kΩ, C = 100 nF, không diode (bỏ qua ảnh hưởng chân 5). Tính f và D. Rồi cho biết: nếu muốn D bằng đúng 50% thì phải thay đổi gì ở mạch (không đổi C)?",
      ["Dùng công thức tính xuôi như Bài 1 với " + R1 + " = " + R2 + ".", "D = (" + R1 + " + " + R2 + ")/(" + R1 + " + 2" + R2 + ") với " + R1 + " = " + R2 + " bằng bao nhiêu?", "Muốn t<sub>H</sub> = t<sub>L</sub> phải có điều kiện gì ở thời gian nạp?"],
      TH + " ≈ " + fmtT(e3.tH, 4) + "; " + TL + " ≈ " + fmtT(e3.tL, 4) + "; T ≈ " + fmtT(e3.T, 4) + "; f ≈ <strong>" + fmtF(e3.f, 3) + "</strong>; D = 2/3 ≈ <strong>" + fmtD(e3.D) + "</strong>. Muốn D = 50% ta thêm diode song song " + R2 + "; khi đó " + TH + " chỉ phụ thuộc " + R1 + " nên " + TH + " = " + TL + " (với " + R1 + " = " + R2 + "). <span class='text-2'>Đọc thêm: trong mạch “tít – tè” của giáo trình, một mạch 555 chạy chậm (khoảng 1 Hz) được nối vào chân 5 của mạch 555 thứ hai để đổi qua lại hai giá trị tần số.</span>",
    ),
    exercise(
      "Bài 4 (giải thích bằng lời): vì sao tần số không phụ thuộc V<sub>CC</sub>",
      "Giải thích bằng lời vì sao tần số của mạch dao động 555 không phụ thuộc " + VCC + ", trong khi điện áp trên tụ thì phụ thuộc.",
      ["Hai ngưỡng được tạo từ đâu? Chúng thay đổi thế nào khi " + VCC + " tăng?", "Khi " + VCC + " tăng, tụ nạp nhanh hơn (về volt mỗi giây) hay chậm hơn? Quãng đường từ 1/3 đến 2/3 " + VCC + " dài hơn hay ngắn hơn?"],
      "Hai ngưỡng lấy từ cầu phân áp nên luôn là 1/3 và 2/3 của " + VCC + ". Khi " + VCC + " tăng gấp đôi, quãng điện áp tụ phải đi cũng dài gấp đôi; nhưng dòng nạp (và tốc độ tăng điện áp) cũng lớn gấp đôi. Hai hiệu ứng triệt tiêu nhau nên thời gian không đổi. Chỉ biên độ điện áp tụ thay đổi theo " + VCC + ". Cách nói toán học: trong công thức t = RC ln[(V<sub>đích</sub> − V<sub>đầu</sub>)/(V<sub>đích</sub> − V<sub>cuối</sub>)] cả ba điện áp đều tỉ lệ với " + VCC + ", nên tỉ số (bằng 2) không còn " + VCC + ".",
    ),
  );
}

// ---- 8. Summary ------------------------------------------------------------------------------
function wrapUp() {
  return section(
    "Tóm tắt",
    summary(null, [
      "555 có cầu phân áp tạo hai mốc " + T13 + " và " + T23 + ", hai mạch so sánh điện áp (SS2 cho S, SS1 cho R), một flip-flop RS tích cực mức cao và một transistor xả dẫn khi Q = 0.",
      "Mạch dao động: tụ nạp qua " + R1 + " + " + R2 + " từ " + T13 + " lên " + T23 + " (Q = 1), rồi xả qua " + R2 + " từ " + T23 + " xuống " + T13 + " (Q = 0), lặp mãi.",
      TH + " ≈ 0,693 (" + R1 + " + " + R2 + ") C, " + TL + " ≈ 0,693 " + R2 + " C, T ≈ 0,693 (" + R1 + " + 2" + R2 + ") C, D = (" + R1 + " + " + R2 + ")/(" + R1 + " + 2" + R2 + ") &gt; 50%.",
      "Tần số không phụ thuộc " + VCC + " vì hai mốc tỉ lệ với " + VCC + ". Làm tròn 0,693 thành 0,7 chỉ lệch khoảng 1%.",
      "Thêm diode song song " + R2 + " thì " + TH + " ≈ 0,693 " + R1 + " C và " + TL + " ≈ 0,693 " + R2 + " C; chọn " + R1 + " = " + R2 + " được D ≈ 50%.",
    ]),
    p("<strong>Bài tiếp theo:</strong> chỉ cần đổi cách nối chân 2, 6, 7, chính vi mạch 555 trở thành mạch tạo <strong>một</strong> xung có độ rộng định trước: mạch đơn ổn (monostable)."),
  );
}
