// Lesson 98: Vi mạch DAC MC1408 và mạch tạo sóng răng cưa (C13-L4).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, splitView, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { formatSI } from "../utils/units.js";
import { mc1408Output, sawtooth } from "../utils/dac-adc.js";
import { drawIC } from "../utils/analog-svg.js";
import { drawAnalogTrace, timingDiagram } from "../utils/waveform.js";

export default {
  id: "dac-mc1408-sawtooth",
  order: 98,
  title: "Vi mạch DAC MC1408 và mạch tạo sóng răng cưa",
  subtitle: "Một IC DAC 8 bit thật, và cách ghép nó với mạch đếm để tạo sóng.",
  objective:
    "Đọc được sơ đồ chân MC1408 (đặc biệt thứ tự bit A1 = MSB … A8 = LSB); tính dòng chuẩn I_REF, dòng ra I_O và điện áp ra V_a = I_O·R_F; giải thích và tính chu kỳ, tần số của sóng răng cưa tạo bởi mạch đếm 8 bit nối với DAC.",
  render,
};

// ---------------------------------------------------------------- small helpers

const SVG_NS = "http://www.w3.org/2000/svg";

function sv(tag, attrs = {}, parent) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

const bin8 = (n, bits = 8) => n.toString(2).padStart(bits, "0");
const V = (x, d = 4) => formatSI(x, "V", d);
const A = (x, d = 4) => formatSI(x, "A", d);

// Card with a title, used for worked examples / real-world examples / warnings.
function card(cls, title, ...children) {
  return el("div", { class: `card ${cls}`, style: { padding: "14px 16px", margin: "12px 0" } }, [
    el("div", { style: { fontWeight: "700", marginBottom: "6px" }, html: title }),
    ...children,
  ]);
}

// "Ví dụ minh hoạ N: ..." card. `body` = array of DOM nodes / html strings.
function example(title, ...children) {
  return card("card-soft-sky", title, ...children);
}

function realWorld(title, ...children) {
  return card("card-soft-mint", "Ví dụ thực tế: " + title, ...children);
}

function warn(title, html) {
  return el("div", { class: "alert alert-warning", style: { margin: "12px 0" } }, [
    el("strong", { text: title + " " }),
    el("span", { html }),
  ]);
}

function steps(items) {
  return el("ol", { style: { margin: "6px 0 6px 20px", padding: "0", lineHeight: "1.65" } }, items.map((t) => el("li", { html: t })));
}

function line(html, extra = {}) {
  return el("div", { html, style: { margin: "6px 0", ...extra } });
}

function reveal(summaryText, html) {
  return el("details", { style: { marginTop: "8px" } }, [
    el("summary", { class: "small", style: { cursor: "pointer", color: COLORS.text2, fontWeight: "600" }, text: summaryText }),
    el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html }),
  ]);
}

function formulaBox(html) {
  return el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", fontSize: "16px", margin: "10px 0", overflowX: "auto" }, html });
}

function scrollTable(headers, rows) {
  const th = (t) => el("th", { html: t, style: { textAlign: "left", padding: "6px 10px", borderBottom: `2px solid ${COLORS.borderStrong}`, whiteSpace: "nowrap" } });
  const td = (t, i) => el("td", { html: t, style: { padding: "6px 10px", borderBottom: `1px solid ${COLORS.border}`, whiteSpace: i === 0 ? "nowrap" : "normal" } });
  return el("div", { style: { overflowX: "auto", margin: "8px 0" } }, [
    el("table", { style: { borderCollapse: "collapse", width: "100%", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, headers.map(th))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map(td)))),
    ]),
  ]);
}

// ---------------------------------------------------------------- render

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      p("Sau bài này, bạn sẽ có thể:"),
      el("ul", { style: { margin: "4px 0 8px 20px", lineHeight: "1.7" } }, [
        el("li", { html: "<strong>Đọc</strong> sơ đồ chân của vi mạch MC1408 và nói đúng chân nào là MSB, chân nào là LSB." }),
        el("li", { html: "<strong>Tính</strong> dòng chuẩn I<sub>REF</sub>, dòng ra I<sub>O</sub> và điện áp ra V<sub>a</sub> khi biết mã nhị phân." }),
        el("li", { html: "<strong>Chọn</strong> điện trở R<sub>F</sub> để đặt biên độ điện áp ra mong muốn." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao mạch đếm nối với DAC tạo ra sóng răng cưa, và <strong>tính</strong> chu kỳ, tần số của nó." }),
      ]),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Cần biết trước: " }),
        el("span", {
          html: "cách một DAC đổi mã nhị phân thành điện áp theo kiểu thang R/2R (bài trước), và mạch đếm nhị phân đếm lên (bài <em>Mạch đếm không đồng bộ đếm lên</em> và <em>Mạch đếm đồng bộ đếm lên</em>). Nếu chưa học mạch đếm, cứ xem nó là <strong>hộp đen tăng thêm 1 sau mỗi xung CK</strong> (CK là xung clock, tín hiệu nhịp của mạch số) và có chân reset để về 0.",
        }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Từ thang điện trở đến một con chip",
      p(
        "Bài trước ta đã hiểu cách một thang điện trở R/2R biến mã nhị phân thành điện áp. Nhưng ngoài đời không ai ngồi hàn 16 điện trở chính xác cho mỗi mạch. Người ta <strong>mua một con chip DAC</strong>: bên trong đã có sẵn thang điện trở và các công tắc, ta chỉ cần cấp nguồn, cấp điện áp chuẩn và đưa mã vào các chân.",
      ),
      p("Có hai câu hỏi cho hôm nay:"),
      el("ol", { style: { margin: "4px 0 8px 20px", lineHeight: "1.7" } }, [
        el("li", { html: "Làm sao <strong>đọc</strong> con chip đó: chân nào nhận bit nào, chân nào ra kết quả, và kết quả ra dưới dạng gì?" }),
        el("li", { html: "Nếu cho một mạch đếm cứ đếm <span class='mono'>0, 1, 2, …, 255</span> rồi quay về 0, lặp đi lặp lại, và đưa mã đếm vào DAC, điện áp ra sẽ trông thế nào?" }),
      ]),
      card(
        "card-soft-butter",
        "Hãy dự đoán trước khi đọc tiếp",
        line("Hình dung bạn đang rót nước vào ly, mỗi giây rót thêm đúng một thìa, đến khi đầy thì đổ sạch rồi rót lại từ đầu. Mực nước theo thời gian có dạng gì? Điện áp ra của DAC sẽ giống mực nước đó."),
        reveal(
          "Xem câu trả lời",
          "Mực nước tăng <strong>từng nấc đều nhau</strong> (mỗi thìa một nấc), lên đến đỉnh rồi <strong>tụt thẳng về 0</strong>, rồi lặp lại. Đó chính là <strong>sóng răng cưa</strong>: dốc lên đều, rơi xuống đột ngột. Điểm khác với ví von: nước rót liên tục còn mạch đếm thì đếm theo từng xung, nên đường lên là <em>bậc thang</em> chứ không phải đường dốc trơn.",
        ),
      ),
      el("div", { class: "small text-2", style: { margin: "6px 0 12px", fontStyle: "italic" }, html: "Tóm ý: DAC là chip có sẵn; ghép với mạch đếm thì mã tăng đều và điện áp ra tăng đều theo." }),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(coreSection());

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(stepSection());

  // ===== 5. Minh họa tương tác =====
  container.appendChild(demoSection());

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(quizSection(
    "dac-mc1408-sawtooth",
    quizQuestions(),
  ));

  // ===== 7. Bài tập =====
  container.appendChild(exerciseSection());

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>MC1408</strong> là DAC 8 bit kiểu R/2R có ngõ ra <strong>dòng</strong>: I<sub>O</sub> = I<sub>REF</sub> · N / 256, với I<sub>REF</sub> = V<sub>REF+</sub> / R14 (mẫu số là 256, không phải 255).",
        "Đổi dòng thành áp bằng op-amp: <strong>V<sub>a</sub> = (N/256) · (R<sub>F</sub>/R14) · V<sub>REF+</sub></strong>; chỉnh R<sub>F</sub> để đặt thang.",
        "<strong>A1 là MSB, A8 là LSB</strong> (chân 5 đến 12); nối ngược thứ tự bit là lỗi kinh điển.",
        "Mạch đếm + DAC cho <strong>sóng răng cưa bậc thang</strong>: T = 256 / f<sub>CK</sub>, f = f<sub>CK</sub> / 256; biên độ do DAC quyết định, chu kỳ do clock quyết định. Đếm lên/xuống mới cho sóng tam giác.",
        "Ví dụ thực tế: máy phát tín hiệu số đổi tần số bằng clock và đổi biên độ bằng thang DAC. Bài tiếp theo: thêm một điện trở để DAC cho cả điện áp âm lẫn dương.",
      ]),
    ),
  );
}

// ---------------------------------------------------------------- section 3: core concepts

const h3 = (html) => el("h3", { html, style: { margin: "20px 0 6px" } });

function coreSection() {
  // Numbers of the interleaved examples, all produced by mc1408Output.
  const e2 = { vref: 4, r14: 2000, rf: 3000 };
  const e2iref = mc1408Output(0, e2).iref;
  const cur = (n) => mc1408Output(n, e2).io;
  const volt = (n) => mc1408Output(n, e2).va;
  const e4 = { vref: 6, r14: 3000, rf: 1500 };
  const sw = sawtooth(8, 2000);

  return section(
    "MC1408 và sóng răng cưa",

    // ---- 3.1 chip + chân
    h3("3.1. MC1408 là gì, và đọc các chân của nó"),
    p(
      "<strong>MC1408</strong> là một vi mạch DAC <strong>8 bit</strong>, bên trong dùng thang điện trở R/2R như bài trước. Nó có <strong>16 chân</strong>. Có một điều quan trọng cần nhớ ngay: <strong>ngõ ra của MC1408 là dòng điện</strong> (ký hiệu I<sub>O</sub>, đo bằng ampe), <em>không phải điện áp</em>. Muốn có điện áp, ta phải cho dòng đó chạy qua một điện trở hoặc một op-amp (mục 3.3).",
    ),
    p("Các chân ta cần dùng (<em>chân</em> = đầu nối kim loại của chip, đánh số 1–16):"),
    scrollTable(
      ["Chân", "Tên", "Việc của chân"],
      [
        ["5 đến 12", "A1 … A8", "8 <strong>ngõ vào số</strong> nhận mã. <strong>A1 là MSB (bit 7), A8 là LSB (bit 0)</strong>."],
        ["4", "I<sub>O</sub>", "<strong>Ngõ ra dòng</strong> (dòng điện tỉ lệ với mã)."],
        ["14", "V<sub>REF+</sub>", "Nhận điện áp chuẩn, qua điện trở R14 (mục 3.2)."],
        ["15", "V<sub>REF−</sub>", "Đầu kia của nguồn chuẩn; trong bài này nối mass (0 V)."],
        ["13", "V<sub>CC</sub>", "Nguồn dương nuôi chip."],
        ["3", "V<sub>EE</sub>", "Nguồn âm nuôi chip."],
        ["16", "COMPEN", "<strong>Chân bù</strong> (compensation): nối một tụ nhỏ để mạch bên trong chip chạy ổn định."],
        ["1, 2", "—", "Giáo trình ghi chân 2 là đất (GND), chân 1 để trống; một số tài liệu khác ghi khác (chân đặt dải “Range”). Bài này không cần hai chân đó; khi nối mạch thật hãy xem datasheet của chip bạn có."],
      ],
    ),
    warn(
      "Chú ý thứ tự bit:",
      "Ta quen gọi bit 0 là LSB (bit nhỏ nhất, nằm bên phải), nhưng trên MC1408 thì <strong>A1 lại là MSB</strong> và A8 mới là LSB. Tên chân tăng dần từ MSB xuống LSB: <span class='mono'>A1 = b₇, A2 = b₆, …, A8 = b₀</span>. Nối nhầm thứ tự này là lỗi kinh điển (bạn sẽ tự làm lỗi đó ở mục 5).",
    ),
    example(
      "Ví dụ minh hoạ 1: mã nào thì chân nào ở mức 1?",
      line("<strong>Đề:</strong> muốn DAC nhận mã <span class='mono'>10100000</span> (viết MSB bên trái). Chân A nào phải ở mức 1?"),
      steps([
        "Đánh số bit từ phải sang trái: <span class='mono'>b₇ b₆ b₅ b₄ b₃ b₂ b₁ b₀ = 1 0 1 0 0 0 0 0</span>. Vì sao hợp lệ: bit 0 luôn là bit ngoài cùng bên phải.",
        "Các bit bằng 1 là <strong>b₇ và b₅</strong>.",
        "Theo bảng chân: A1 = b₇ và A3 = b₅ (vì A<sub>k</sub> = b<sub>8−k</sub>: A3 → 8 − 3 = 5).",
        "A1 là chân 5, A3 là chân 7 (chân của A<sub>k</sub> là 4 + k).",
      ]),
      line("<strong>Kết quả:</strong> chân 5 và chân 7 ở mức 1; các chân 6, 8, 9, 10, 11, 12 ở mức 0."),
      line("<strong>Kiểm tra:</strong> N = 128 + 32 = 160, và <span class='mono'>" + bin8(160) + "</span> đúng là 10100000."),
      line("<strong>Lỗi thường gặp:</strong> bắt A1 = b₀ (theo thói quen). Khi đó chân 5 sẽ nhận bit 0 và mã 10100000 bị đảo thành 00000101."),
      line("<strong>Tự thử:</strong> mã <span class='mono'>00010011</span> thì những chân nào ở mức 1?"),
      reveal("Xem đáp án", "Các bit 1: b₄, b₁, b₀ ⇒ A4, A7, A8 ⇒ chân <strong>8, 11, 12</strong>. (N = 16 + 2 + 1 = 19.)"),
    ),
    el("div", { class: "small text-2", style: { margin: "6px 0 12px", fontStyle: "italic" }, html: "Tóm ý: 8 ngõ vào số là chân 5–12 với A1 = MSB; ngõ ra là dòng ở chân 4." }),

    // ---- 3.2 dòng
    h3("3.2. Dòng chuẩn và dòng ra"),
    p(
      "<strong>Trực giác:</strong> hãy xem MC1408 như một <em>núm chia dòng 256 nấc</em>. Ta cấp cho nó một dòng “đầy thang”, rồi mã N (từ 0 đến 255) chọn lấy N phần trong 256 phần của dòng đó.",
    ),
    p(
      "Dòng “đầy thang” gọi là <strong>dòng chuẩn I<sub>REF</sub></strong> (<em>reference current</em>). Nó do điện áp chuẩn V<sub>REF+</sub> ở chân 14 và điện trở R14 nối vào chân đó quyết định (định luật Ohm):",
    ),
    formulaBox("I<sub>REF</sub> = V<sub>REF+</sub> / R14"),
    p("Dòng ra phụ thuộc mã N (là giá trị thập phân của mã nhị phân A1…A8):"),
    formulaBox("I<sub>O</sub> = I<sub>REF</sub> · N / 256"),
    p(
      "<strong>Vì sao mẫu số là 256 mà không phải 255?</strong> Bit MSB lấy một nửa I<sub>REF</sub>, bit kế lấy một phần tư, rồi 1/8, …, đến LSB lấy 1/256. Cộng cả tám phần: 1/2 + 1/4 + … + 1/256 = 255/256. Vậy ngay cả khi cả 8 bit đều bằng 1, dòng ra vẫn <em>chưa tới</em> I<sub>REF</sub>, chỉ đạt 255/256 của nó. Mỗi nấc nhỏ nhất là I<sub>REF</sub>/256.",
    ),
    example(
      "Ví dụ minh hoạ 2: tính I<sub>REF</sub> và I<sub>O</sub>",
      line("<strong>Đề:</strong> V<sub>REF+</sub> = 4 V, R14 = 2 kΩ. Tính I<sub>REF</sub>, rồi I<sub>O</sub> khi mã là 11000000, 11111111 và 00000001."),
      steps([
        "I<sub>REF</sub> = 4 V / 2 kΩ = <strong>" + A(e2iref) + "</strong>. (Định luật Ohm, dòng = áp / điện trở.)",
        "Mã 11000000 = 128 + 64 = 192. I<sub>O</sub> = 2 mA · 192/256 = <strong>" + A(cur(192)) + "</strong> (đúng 3/4 của I<sub>REF</sub>).",
        "Mã 11111111 = 255. I<sub>O</sub> = 2 mA · 255/256 = <strong>" + A(cur(255)) + "</strong>.",
        "Mã 00000001 = 1. I<sub>O</sub> = 2 mA / 256 = <strong>" + A(cur(1)) + "</strong>, tức một nấc nhỏ nhất.",
      ]),
      line("<strong>Kiểm tra:</strong> dòng ra tăng đều theo N; 192 là 3/4 của 256 nên 1,5 mA là 3/4 của 2 mA, khớp."),
      line("<strong>Lỗi thường gặp:</strong> chia cho 255. Khi đó mã 255 cho ra đúng 2 mA = I<sub>REF</sub>, nhưng chip thật không bao giờ đạt tới I<sub>REF</sub>."),
      line("<strong>Tự thử:</strong> giữ nguyên V<sub>REF</sub> và R14, mã 00100000 cho I<sub>O</sub> bao nhiêu?"),
      reveal("Xem đáp án", "Mã 00100000 = 32. I<sub>O</sub> = 2 mA · 32/256 = <strong>" + A(mc1408Output(32, e2).io) + "</strong>."),
    ),
    el("div", { class: "small text-2", style: { margin: "6px 0 12px", fontStyle: "italic" }, html: "Tóm ý: R14 và V<sub>REF</sub> đặt dòng đầy thang I<sub>REF</sub>; mã N lấy N/256 của nó." }),

    // ---- 3.3 dòng -> áp
    h3("3.3. Đổi dòng thành điện áp"),
    p(
      "Dòng điện thì khó đo và khó dùng; ta muốn điện áp. Cách đơn giản nhất là cho dòng chạy qua một <strong>điện trở tải R<sub>L</sub></strong>: điện áp trên điện trở có độ lớn <span class='mono'>I<sub>O</sub>·R<sub>L</sub></span> (định luật Ohm). Lưu ý: chân 4 <em>hút</em> dòng vào chip, nên cực tính thật của điện áp phụ thuộc cách vẽ mạch; ở đây ta chỉ quan tâm <strong>độ lớn</strong>.",
    ),
    p(
      "Cách tốt hơn trong thực tế là dùng <strong>op-amp</strong> (mạch khuếch đại thuật toán, đã gặp ở bài trước). Ngõ vào (−) của op-amp là một <em>đất ảo</em>: nó được giữ ở khoảng 0 V. Ta nối chân 4 vào ngõ (−), và đặt điện trở hồi tiếp <strong>R<sub>F</sub></strong> giữa ngõ ra op-amp và ngõ (−). Dòng I<sub>O</sub> khi đó chạy từ ngõ ra op-amp, qua R<sub>F</sub>, vào chân 4. Điện áp ngõ ra V<sub>a</sub> chính là điện áp rơi trên R<sub>F</sub>:",
    ),
    formulaBox("V<sub>a</sub> = I<sub>O</sub> · R<sub>F</sub> = (N / 256) · (R<sub>F</sub> / R14) · V<sub>REF+</sub>"),
    p(
      "Cách ghép này có hai lợi thế: V<sub>a</sub> dương theo chiều quy ước của bài, và ngõ ra op-amp có thể nuôi tải khác mà không làm sai dòng I<sub>O</sub>. Chọn tỉ số R<sub>F</sub>/R14 là chỉnh được <strong>thang điện áp</strong>. Bước nhảy (điện áp của 1 LSB) là",
    ),
    formulaBox("SS = (R<sub>F</sub> / R14) · V<sub>REF+</sub> / 256"),
    p("Ghi nhớ luồng tín hiệu: V<sub>REF</sub> → R14 → chân 14 → I<sub>REF</sub> → (chip lấy N/256) → I<sub>O</sub> ở chân 4 → R<sub>F</sub> → V<sub>a</sub>."),
    example(
      "Ví dụ minh hoạ 3: từ mã ra điện áp (mạch op-amp)",
      line("<strong>Đề:</strong> V<sub>REF+</sub> = 4 V, R14 = 2 kΩ, R<sub>F</sub> = 3 kΩ. Tìm SS và V<sub>a</sub> cho mã 11000000 và 11111111."),
      steps([
        "SS = (3k / 2k) · 4 V / 256 = 1,5 · 4 / 256 = <strong>" + formatSI(6 / 256, "V", 5) + "</strong>. (Công thức SS ở trên.)",
        "Từ ví dụ 2, I<sub>O</sub> của mã 192 là 1,5 mA. V<sub>a</sub> = 1,5 mA · 3 kΩ = <strong>" + V(volt(192)) + "</strong>.",
        "Mã 255: I<sub>O</sub> = " + A(cur(255)) + " nên V<sub>a</sub> = " + A(cur(255)) + " · 3 kΩ = <strong>" + V(volt(255)) + "</strong>. Đây là điện áp lớn nhất của mạch này.",
      ]),
      line("<strong>Kiểm tra:</strong> 192 · SS = 192 · " + formatSI(6 / 256, "V", 5) + " = " + V(192 * (6 / 256)) + ", trùng với bước 2."),
      line("<strong>Lỗi thường gặp:</strong> quên rằng MC1408 chỉ ra dòng. Nếu không có R<sub>L</sub> hay op-amp thì chân 4 không cho điện áp nào cả."),
      line("<strong>Tự thử:</strong> với mạch trên, mã 10000000 cho V<sub>a</sub> bằng bao nhiêu?"),
      reveal("Xem đáp án", "Mã 128: I<sub>O</sub> = 1 mA, V<sub>a</sub> = 1 mA · 3 kΩ = <strong>" + V(mc1408Output(128, e2).va) + "</strong> (đúng nửa thang, vì MSB một mình lấy một nửa)."),
    ),
    example(
      "Ví dụ minh hoạ 4: dùng điện trở tải thay op-amp",
      line("<strong>Đề:</strong> V<sub>REF+</sub> = 6 V, R14 = 3 kΩ, tải R<sub>L</sub> = 1,5 kΩ. Tìm độ lớn điện áp trên R<sub>L</sub> với mã 10000000, 01000000, 11111111."),
      steps([
        "I<sub>REF</sub> = 6 V / 3 kΩ = <strong>" + A(mc1408Output(0, e4).iref) + "</strong>.",
        "Mã 128: I<sub>O</sub> = 2 mA · 128/256 = " + A(mc1408Output(128, e4).io) + ". Độ lớn điện áp = 1 mA · 1,5 kΩ = <strong>" + V(mc1408Output(128, e4).va) + "</strong>.",
        "Mã 64: I<sub>O</sub> = " + A(mc1408Output(64, e4).io) + ", điện áp = <strong>" + V(mc1408Output(64, e4).va) + "</strong>.",
        "Mã 255: I<sub>O</sub> = " + A(mc1408Output(255, e4).io) + ", điện áp = <strong>" + V(mc1408Output(255, e4).va) + "</strong>.",
      ]),
      line("<strong>Kiểm tra:</strong> mã 64 bằng nửa mã 128 nên điện áp cũng bằng nửa (0,75 V = 1,5 V / 2). Quan hệ tuyến tính (tỉ lệ thuận với N) đúng."),
    ),
    el("div", { class: "small text-2", style: { margin: "6px 0 12px", fontStyle: "italic" }, html: "Tóm ý: V<sub>a</sub> = I<sub>O</sub>·R<sub>F</sub>; điều chỉnh R<sub>F</sub>/R14 để đổi thang điện áp." }),

    // ---- 3.4 sóng răng cưa
    h3("3.4. Mạch đếm nối với DAC cho ra sóng răng cưa"),
    p(
      "Nối <strong>mạch đếm nhị phân 8 bit</strong> với DAC: ngõ ra Q₇ … Q₀ của mạch đếm nối tới A1 … A8 (Q₇ vào A1 là MSB, Q₀ vào A8 là LSB; <em>đúng thứ tự</em>). Mỗi xung CK làm mã tăng thêm 1, nên V<sub>a</sub> tăng thêm đúng một bước SS. Đếm tới 255 thì xung kế tiếp đưa mạch đếm về 0 và V<sub>a</sub> <strong>rơi thẳng về 0</strong>. Rồi lại lặp lại.",
    ),
    p(
      "Vì mỗi mã tồn tại đúng một chu kỳ clock nên <strong>mỗi bậc kéo dài T<sub>CK</sub></strong> (T<sub>CK</sub> = 1 / f<sub>CK</sub> là chu kỳ của clock). Một vòng đếm đủ 256 trạng thái (0, 1, …, 255), nên:",
    ),
    formulaBox("T = 256 · T<sub>CK</sub> = 256 / f<sub>CK</sub> &nbsp;&nbsp;;&nbsp;&nbsp; f = f<sub>CK</sub> / 256"),
    p(
      "Biên độ đỉnh là V<sub>a</sub> của mã 255, tức <strong>FS</strong> = 255 · SS. Biên độ do DAC (V<sub>REF</sub>, R14, R<sub>F</sub>) quyết định; chu kỳ do clock quyết định. Hai thứ này <em>độc lập</em> nhau. Nhìn từ xa, 256 bậc nhỏ trông gần như một đường thẳng dốc; phóng to mới thấy bậc thang.",
    ),
    example(
      "Ví dụ minh hoạ 5: chu kỳ sóng khi đổi clock",
      line("<strong>Đề:</strong> mạch đếm 8 bit với f<sub>CK</sub> = 2 kHz. Tìm thời gian mỗi bậc, chu kỳ T và tần số f của sóng răng cưa."),
      steps([
        "T<sub>CK</sub> = 1 / 2 kHz = <strong>" + formatSI(sw.tStep, "s") + "</strong>. Đây cũng là thời gian mỗi bậc (mỗi mã giữ một chu kỳ clock).",
        "T = 256 · T<sub>CK</sub> = 256 · " + formatSI(sw.tStep, "s") + " = <strong>" + formatSI(sw.period, "s") + "</strong>. Vì sao 256: mạch đếm 8 bit có 2⁸ = 256 trạng thái trước khi lặp.",
        "f = 1 / T = 2000 / 256 = <strong>" + formatSI(sw.freq, "Hz", 5) + "</strong>.",
      ]),
      line("<strong>Kiểm tra:</strong> f · T = " + formatSI(sw.freq, "Hz", 5) + " · " + formatSI(sw.period, "s") + " = " + Math.round(sw.freq * sw.period) + ", đúng bằng 1 (tần số là nghịch đảo của chu kỳ)."),
      line("<strong>Lỗi thường gặp:</strong> lấy T = 255 · T<sub>CK</sub> vì “đếm tới 255”. Thực ra mã 0 cũng chiếm một chu kỳ clock nên đủ 256 bậc."),
      line("<strong>Tự thử:</strong> nếu muốn sóng nhanh gấp đôi (f = 15,625 Hz) mà biên độ giữ nguyên, ta chỉnh gì và chỉnh thành bao nhiêu?"),
      reveal("Xem đáp án", "Tăng gấp đôi f<sub>CK</sub> lên <strong>4 kHz</strong>. Không đụng vào DAC nên biên độ không đổi."),
    ),
    warn(
      "Răng cưa hay tam giác?",
      "Một số hình trong giáo trình ghi chú là “xung tam giác”, nhưng dạng sóng vẽ ra là <strong>răng cưa</strong>: dốc lên từ từ rồi rơi thẳng xuống. Muốn có <strong>sóng tam giác</strong> (lên rồi xuống đều đặn) thì phải dùng mạch đếm lên/xuống (bài <em>Mạch đếm đồng bộ đếm xuống và đếm lên/xuống</em>): đếm lên 0 → 255 rồi đếm xuống 255 → 0. Bạn có thể thử ở công cụ mục 5.",
    ),
    realWorld(
      "máy phát tín hiệu số",
      line("Máy phát tín hiệu (function generator) trong phòng thí nghiệm tạo sóng bằng đúng ý tưởng này: một bộ đếm (hoặc bộ nhớ chứa các mã sóng) cấp mã liên tục cho một DAC. Muốn đổi tần số, chỉ cần đổi tần số clock; muốn đổi biên độ thì đổi thang của DAC."),
      line("Với bộ đếm 8 bit, để có sóng răng cưa 1 kHz cần f<sub>CK</sub> = 256 · 1 kHz = <strong>" + formatSI(256000, "Hz") + "</strong> (mỗi bậc chỉ dài " + formatSI(1 / 256000, "s") + "). Nếu không có DAC thì chỉ có dãy 0 và 1; chính DAC biến dãy mã đó thành điện áp để đưa tới loa hoặc một mạch tương tự khác."),
      line("<strong>Hãy thử:</strong> muốn sóng 50 Hz thì f<sub>CK</sub> là bao nhiêu? (Bài tập 3 sẽ hỏi lại.)"),
    ),
    el("div", { class: "small text-2", style: { margin: "6px 0 12px", fontStyle: "italic" }, html: "Tóm ý: bộ đếm tăng mã đều, DAC đổi mã thành điện áp, nên V<sub>a</sub> là bậc thang lên đều; T = 256/f<sub>CK</sub>." }),
  );
}

// ---------------------------------------------------------------- section 4: full worked examples

function stepSection() {
  const a = { vref: 5, r14: 5000, rf: 5000 };
  const codes = [0, 1, 64, 128, 255];
  const rows = codes.map((n) => {
    const o = mc1408Output(n, a);
    return [`<span class='mono'>${bin8(n)}</span>`, String(n), A(o.io), V(o.va)];
  });
  const b = { vref: 5, r14: 5000, rf: 10000 };
  const sw = sawtooth(8, 10000);
  const sw2 = sawtooth(8, 1000);
  const ss = a.vref / 256;

  return section(
    "Ví dụ từng bước: từ mã đến sóng",
    p("Ta làm trọn vẹn một mạch, từ DAC đến sóng răng cưa, chỉ với một bộ số. Mỗi bước dùng đúng một công thức ở mục 3."),
    example(
      "Ví dụ minh hoạ 6: DAC với V<sub>REF+</sub> = 5 V, R14 = 5 kΩ, R<sub>F</sub> = 5 kΩ",
      line("<strong>Đề:</strong> tìm I<sub>REF</sub>, và với các mã 10000000, 01000000, 11111111 tìm I<sub>O</sub> và V<sub>a</sub>; tìm SS."),
      steps([
        "I<sub>REF</sub> = V<sub>REF+</sub> / R14 = 5 V / 5 kΩ = <strong>" + A(mc1408Output(0, a).iref) + "</strong>.",
        "Mã 10000000 (N = 128): I<sub>O</sub> = 1 mA · 128/256 = <strong>" + A(mc1408Output(128, a).io) + "</strong>; V<sub>a</sub> = 0,5 mA · 5 kΩ = <strong>" + V(mc1408Output(128, a).va) + "</strong>. Chỉ bit MSB bật nên được đúng nửa thang.",
        "Mã 01000000 (N = 64): I<sub>O</sub> = <strong>" + A(mc1408Output(64, a).io) + "</strong>; V<sub>a</sub> = <strong>" + V(mc1408Output(64, a).va) + "</strong>. Bit thấp hơn một bậc thì giảm một nửa.",
        "Mã 11111111 (N = 255): I<sub>O</sub> = 1 mA · 255/256 = " + A(mc1408Output(255, a).io, 6) + " ≈ <strong>0,996 mA</strong>; V<sub>a</sub> = <strong>" + V(mc1408Output(255, a).va) + "</strong>. Đây là FS (điện áp lớn nhất).",
        "SS = 5 V / 256 = <strong>" + formatSI(ss, "V", 4) + "</strong>: mỗi lần mã tăng 1, V<sub>a</sub> tăng đúng bấy nhiêu.",
      ]),
      line("<strong>Kiểm tra:</strong> 255 · SS = 255 · " + formatSI(ss, "V", 6) + " = " + V(255 * ss, 6) + ", trùng V<sub>a</sub> của mã 255. Bảng tổng hợp các mã tiêu biểu:"),
      scrollTable(["Mã", "N", "I<sub>O</sub>", "V<sub>a</sub>"], rows),
    ),
    example(
      "Ví dụ minh hoạ 7: chỉnh thang bằng R<sub>F</sub>",
      line("<strong>Đề:</strong> giữ V<sub>REF+</sub> = 5 V, R14 = 5 kΩ. Muốn SS = 10 V / 256 = 39,0625 mV thì chọn R<sub>F</sub> bao nhiêu? Khi đó mã 255 cho điện áp nào?"),
      steps([
        "SS = (R<sub>F</sub> / R14) · V<sub>REF</sub> / 256. Cần SS = 10 V / 256, so với 5 V / 256 thì phải <strong>gấp đôi</strong>, nên R<sub>F</sub>/R14 = 2.",
        "R<sub>F</sub> = 2 · 5 kΩ = <strong>10 kΩ</strong>.",
        "Mã 255: V<sub>a</sub> = (255/256) · 2 · 5 V = <strong>" + V(mc1408Output(255, b).va, 8) + "</strong>.",
      ]),
      line("<strong>Kiểm tra:</strong> chỉ có R<sub>F</sub> đổi nên mọi điện áp trong ví dụ 6 đều tăng gấp đôi: " + V(mc1408Output(255, a).va, 9) + " · 2 = " + V(2 * mc1408Output(255, a).va, 8) + ". Lưu ý FS = 9,9609 V chứ không phải 10 V; nó thiếu đúng một bước SS."),
      line("<strong>Lỗi thường gặp:</strong> làm tròn FS thành 10 V quá sớm. Đỉnh thực của DAC 8 bit luôn thấp hơn “thang danh định” một bước."),
    ),
    example(
      "Ví dụ minh hoạ 8: sóng răng cưa của mạch ở ví dụ 6",
      line("<strong>Đề:</strong> mạch đếm 8 bit, f<sub>CK</sub> = 10 kHz nối với DAC của ví dụ 6. Tìm thời gian mỗi bậc, chu kỳ, tần số, biên độ."),
      steps([
        "Mỗi bậc kéo dài T<sub>CK</sub> = 1 / 10 kHz = <strong>" + formatSI(sw.tStep, "s") + "</strong>.",
        "T = 256 · " + formatSI(sw.tStep, "s") + " = <strong>" + formatSI(sw.period, "s") + "</strong> (256 trạng thái đếm).",
        "f = 10 000 / 256 = <strong>" + formatSI(sw.freq, "Hz", 6) + "</strong>.",
        "Biên độ chạy từ 0 đến <strong>" + V(mc1408Output(255, a).va, 3) + "</strong>; mỗi bậc cao " + formatSI(ss, "V", 4) + ".",
      ]),
      line("<strong>Kiểm tra:</strong> trong một chu kỳ có 256 bậc, mỗi bậc " + formatSI(sw.tStep, "s") + ": 256 · 0,1 ms = 25,6 ms, khớp. Số bậc · SS = 256 · " + formatSI(ss, "V", 4) + " = 5 V, hơn FS đúng một bước."),
      line("<strong>Tự thử:</strong> nếu f<sub>CK</sub> giảm xuống 1 kHz thì T và f là bao nhiêu?"),
      reveal("Xem đáp án", "T = 256 · 1 ms = <strong>" + formatSI(sw2.period, "s") + "</strong>; f = 1000 / 256 ≈ <strong>" + formatSI(sw2.freq, "Hz", 4) + "</strong>. Biên độ vẫn là 4,98 V."),
    ),
    el("div", { class: "small text-2", style: { margin: "6px 0 12px", fontStyle: "italic" }, html: "Tóm ý: tính theo thứ tự I<sub>REF</sub> → I<sub>O</sub> → V<sub>a</sub> → SS; chu kỳ chỉ phụ thuộc f<sub>CK</sub> và số bit." }),
  );
}

// ---------------------------------------------------------------- section 5: interactive demos

function demoSection() {
  return section(
    "Minh họa tương tác",
    p("Hai công cụ dưới đây để bạn tự khám phá. <strong>Hãy dự đoán trước, rồi mới bấm.</strong>"),
    pinWidget(),
    sawWidget(),
  );
}

// ---- widget A: MC1408 pins + calculator

// pin number of A_k is 4 + k; A_k carries bit 8 - k (normal wiring) or bit k - 1 (reversed wiring).
const PIN_INFO = {
  1: ["Chân 1 (NC)", "Theo giáo trình, chân này để trống. Một số tài liệu ghi chân 1–2 là chân đặt dải (Range) hoặc đất. Bài này không dùng; hãy xem datasheet khi nối mạch thật."],
  2: ["Chân 2 (GND)", "Theo giáo trình là chân đất. Một số hình trong tài liệu ghi là Range; xem datasheet khi nối mạch thật."],
  3: ["Chân 3 (V<sub>EE</sub>)", "Nguồn âm nuôi chip."],
  4: ["Chân 4 (I<sub>O</sub>)", "<strong>Ngõ ra dòng</strong>. Dòng này chạy qua R<sub>F</sub> (hoặc R<sub>L</sub>) mới thành điện áp."],
  13: ["Chân 13 (V<sub>CC</sub>)", "Nguồn dương nuôi chip."],
  14: ["Chân 14 (V<sub>REF+</sub>)", "Nhận điện áp chuẩn qua R14. Dòng chuẩn I<sub>REF</sub> = V<sub>REF+</sub> / R14."],
  15: ["Chân 15 (V<sub>REF−</sub>)", "Đầu kia của nguồn chuẩn, nối mass trong bài này."],
  16: ["Chân 16 (COMPEN)", "Chân bù: nối một tụ nhỏ để mạch bên trong ổn định."],
};

function pinTitle(num) {
  if (num >= 5 && num <= 12) {
    const k = num - 4;
    return [`Chân ${num} (A${k})`, `Ngõ vào số, mang bit <strong>b<sub>${8 - k}</sub></strong> ${k === 1 ? "(<strong>MSB</strong>, trọng số 128)" : k === 8 ? "(<strong>LSB</strong>, trọng số 1)" : `(trọng số ${2 ** (8 - k)})`}.`];
  }
  return PIN_INFO[num];
}

const rev8 = (n) => parseInt(bin8(n).split("").reverse().join(""), 2);

function pinWidget() {
  // bits[i] = bit number i, so [1, 0, ...] is N = 1.
  const state = { bits: [1, 0, 0, 0, 0, 0, 0, 0], vref: 5, r14: 5, rf: 5, reversed: false, sel: 5 };

  const svg = sv("svg", { viewBox: "0 0 300 236", role: "img", "aria-label": "Sơ đồ chân MC1408" });
  svg.style.cssText = "width:100%;max-width:360px;display:block;margin:0 auto";
  const info = el("div", { class: "small", style: { minHeight: "44px", padding: "8px 10px", background: COLORS.surface2, borderRadius: "8px", marginTop: "6px" } });
  const out = el("div", { style: { lineHeight: "1.7", marginTop: "10px" } });
  const note = el("div", { style: { marginTop: "8px" } });
  const switchesRow = el("div", { style: { display: "flex", gap: "4px", flexWrap: "wrap", margin: "8px 0" } });
  const revBtn = el("button", { class: "btn btn-outline btn-sm", onclick: () => { state.reversed = !state.reversed; redraw(); } });
  const oneBtn = el("button", {
    class: "btn btn-outline btn-sm",
    text: "Đặt N = 1 (00000001)",
    onclick: () => { state.bits = [1, 0, 0, 0, 0, 0, 0, 0]; redraw(); },
  });

  const levelOfPin = (num) => (state.reversed ? state.bits[num - 5] : state.bits[12 - num]);

  function numInput(label, key, step) {
    return el("label", { class: "small", style: { display: "flex", flexDirection: "column", gap: "2px", flex: "1 1 90px" } }, [
      el("span", { html: label }),
      el("input", {
        class: "input",
        type: "number",
        min: "0.1",
        step: String(step),
        value: String(state[key]),
        style: { width: "100%" },
        oninput: (e) => {
          const v = parseFloat(e.target.value);
          if (Number.isFinite(v) && v > 0) { state[key] = v; redraw(); }
        },
      }),
    ]);
  }

  function redraw() {
    // chip
    clear(svg);
    const list = [];
    for (let n = 1; n <= 8; n++) list.push({ num: n, side: "left" });
    for (let n = 16; n >= 9; n--) list.push({ num: n, side: "right" });
    const names = { 1: "NC", 2: "GND", 3: "V<sub>EE</sub>", 4: "I<sub>O</sub>", 13: "V<sub>CC</sub>", 14: "V<sub>REF+</sub>", 15: "V<sub>REF−</sub>", 16: "COMPEN" };
    for (const q of list) q.name = q.num >= 5 && q.num <= 12 ? `A${q.num - 4} (b<sub>${12 - q.num}</sub>)` : names[q.num];
    const high = [];
    for (let n = 5; n <= 12; n++) if (levelOfPin(n)) high.push(n);
    const ic = drawIC(svg, 75, 8, list, { w: 150, label: "MC1408", highlight: high });
    const sel = ic.pins[state.sel];
    if (sel) sv("circle", { cx: sel.x, cy: sel.y, r: 8, fill: "none", stroke: COLORS.skyDeep, "stroke-width": 2.2 }, svg);
    for (const q of list) {
      const pt = ic.pins[q.num];
      const r = sv("rect", { x: 57, y: pt.y - 11, width: 186, height: 22, fill: "transparent", style: "cursor:pointer" }, svg);
      r.addEventListener("click", () => { state.sel = q.num; redraw(); });
      const t = sv("title", {}, r);
      t.textContent = "Chân " + q.num;
    }
    const [ti, tx] = pinTitle(state.sel);
    info.innerHTML = `<strong>${ti}.</strong> ${tx}`;

    // switches (the number N we WANT to convert: bit 7 on the left)
    clear(switchesRow);
    for (let b = 7; b >= 0; b--) {
      const on = state.bits[b] === 1;
      switchesRow.appendChild(
        el("div", { style: { display: "flex", flexDirection: "column", alignItems: "center", gap: "2px", flex: "1 1 36px", maxWidth: "52px" } }, [
          el("span", { class: "small text-2", html: `b<sub>${b}</sub>` }),
          el("button", {
            class: "btn btn-sm " + (on ? "btn-primary" : "btn-outline"),
            style: { minWidth: "34px", width: "100%", padding: "6px 0", fontFamily: "monospace" },
            text: on ? "1" : "0",
            "aria-label": `Bit ${b}`,
            onclick: () => { state.bits[b] = on ? 0 : 1; redraw(); },
          }),
        ]),
      );
    }
    revBtn.textContent = state.reversed ? "Nối đúng thứ tự (A1 = MSB)" : "Thử đảo thứ tự bit (nối A1 với LSB)";

    // numbers
    const want = state.bits.reduce((acc, bit, i) => acc + (bit << i), 0);
    const got = state.reversed ? rev8(want) : want;
    const par = { vref: state.vref, r14: state.r14 * 1000, rf: state.rf * 1000 };
    const o = mc1408Output(got, par);
    const ideal = mc1408Output(want, par);
    const ss = mc1408Output(1, par).va;
    out.innerHTML =
      `<div>Số muốn đổi: <span class="mono">${bin8(want)}</span> (N = ${want})` +
      (state.reversed ? `; chip nhận <span class="mono">${bin8(got)}</span> (N = ${got})` : "") +
      `</div>` +
      `<div>I<sub>REF</sub> = ${A(o.iref)} &nbsp; I<sub>O</sub> = ${A(o.io)}</div>` +
      `<div>V<sub>a</sub> = I<sub>O</sub> · R<sub>F</sub> = <strong>${V(o.va)}</strong> &nbsp; (SS = ${formatSI(ss, "V", 4)})</div>`;
    if (state.reversed && got !== want) {
      note.className = "alert alert-error";
      note.innerHTML = `<strong>Sai thứ tự bit:</strong> đúng ra V<sub>a</sub> phải là ${V(ideal.va)}, nhưng nhận ${V(o.va)}.`;
    } else if (state.reversed) {
      note.className = "alert alert-info";
      note.innerHTML = "Mã này đối xứng nên đảo bit không đổi kết quả. Hãy thử một mã khác, ví dụ 00000001.";
    } else {
      note.className = "";
      note.innerHTML = "";
    }
  }

  const controls = el("div", {}, [
    el("div", { class: "small text-2", html: "Bật/tắt từng bit của số N muốn đổi (b<sub>7</sub> là MSB, bên trái):" }),
    switchesRow,
    el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", margin: "6px 0" } }, [
      numInput("V<sub>REF+</sub> (V)", "vref", 0.5),
      numInput("R14 (kΩ)", "r14", 0.5),
      numInput("R<sub>F</sub> (kΩ)", "rf", 0.5),
    ]),
    out,
    el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "8px" } }, [oneBtn, revBtn]),
    note,
  ]);

  const wrap = el("div", { class: "card", style: { padding: "14px", margin: "12px 0" } }, [
    el("h3", { text: "Công cụ A: chân MC1408 và bộ tính", style: { margin: "0 0 6px" } }),
    el("div", { class: "small text-2", html: "Bấm vào một chân của chip để xem chức năng. Chân màu cam là chân đang ở mức 1." }),
    card(
      "card-soft-butter",
      "Dự đoán trước",
      line("Với V<sub>REF+</sub> = 5 V, R14 = R<sub>F</sub> = 5 kΩ: mã 00000001 cho V<sub>a</sub> khoảng bao nhiêu? Nếu nối nhầm A1 với LSB thì V<sub>a</sub> thành bao nhiêu? Bấm “Đặt N = 1”, rồi “Thử đảo thứ tự bit” để kiểm tra."),
      reveal("Xem đáp án", "Đúng thứ tự: <strong>" + V(mc1408Output(1, { vref: 5, r14: 5000, rf: 5000 }).va) + "</strong> (một bước SS). Đảo bit: chip nhận 10000000 nên V<sub>a</sub> = <strong>" + V(mc1408Output(128, { vref: 5, r14: 5000, rf: 5000 }).va) + "</strong>, gần nửa thang: sai rất nhiều."),
    ),
    splitView(el("div", {}, [svg, info]), controls),
  ]);
  redraw();
  return wrap;
}

// ---- widget B: counter + DAC = sawtooth

const SAW_DAC = { vref: 5, r14: 5000, rf: 5000 }; // the DAC of worked example 6

function sawWidget() {
  const state = { bits: 4, logF: 4, tri: false, k: 0, running: false, timer: null };
  const dacFS = mc1408Output(255, SAW_DAC).va;
  const VTOP = SAW_DAC.vref; // vertical range 0 ... V_REF (a little above FS)

  // number of counter states per wave period, count and voltage at step kk
  const periodSteps = () => (state.tri ? 2 * ((1 << state.bits) - 1) : 1 << state.bits);
  const countAt = (kk) => {
    const L = 1 << state.bits;
    const m = ((kk % periodSteps()) + periodSteps()) % periodSteps();
    return state.tri && m >= L ? 2 * (L - 1) - m : m;
  };
  // the counter drives the top `bits` inputs A1..A_bits; the lower inputs stay 0.
  const voltOf = (n) => mc1408Output(n << (8 - state.bits), SAW_DAC).va;
  const fck = () => 10 ** state.logF;

  const mainSvg = sv("svg", { viewBox: "0 0 640 230", role: "img", "aria-label": "Sóng răng cưa theo thời gian" });
  mainSvg.style.cssText = "width:100%;display:block;min-width:420px";
  const mainScroll = el("div", { style: { overflowX: "auto" } }, [mainSvg]);
  const zoomHost = el("div");
  const readout = el("div", { style: { lineHeight: "1.7", marginTop: "8px" } });
  const fLabel = el("span", { class: "mono" });
  const runBtn = el("button", { class: "btn btn-primary btn-sm", onclick: () => (state.running ? stop() : start()) });

  function drawMain() {
    clear(mainSvg);
    const P = periodSteps();
    const tStep = 1 / fck();
    const tMax = 2 * P * tStep;
    const box = { x: 62, y: 12, w: 560, h: 170 };
    sv("rect", { x: box.x, y: box.y, width: box.w, height: box.h, fill: COLORS.surface, stroke: COLORS.borderStrong }, mainSvg);
    const pts = [];
    for (let kk = 0; kk < 2 * P; kk++) pts.push([kk * tStep, voltOf(countAt(kk))]);
    drawAnalogTrace(mainSvg, {
      points: pts, vMin: 0, vMax: VTOP, x: box.x, y: box.y, width: box.w, height: box.h, tMax, step: true,
      color: COLORS.peachDeep, thresholds: [{ v: dacFS, label: "FS = " + V(dacFS, 3) }],
    });
    const lab = (x, y, t, anchor) => {
      const n = sv("text", { x, y, "font-size": 11, fill: COLORS.text3, "text-anchor": anchor || "middle", "font-family": "Inter, sans-serif" }, mainSvg);
      n.textContent = t;
    };
    lab(box.x - 6, box.y + box.h + 3, "0 V", "end");
    lab(box.x, box.y + box.h + 16, "0");
    lab(box.x + box.w / 2, box.y + box.h + 16, formatSI(P * tStep, "s", 3) + " (1 chu kỳ T)");
    lab(box.x + box.w, box.y + box.h + 16, formatSI(tMax, "s", 3), "end");
    lab(box.x + box.w / 2, box.y + box.h + 34, "thời gian thực của mạch (mô phỏng chạy chậm hơn nhiều)");
    // cursor
    const t = state.k * tStep;
    const cx = box.x + (t / tMax) * box.w;
    const cy = box.y + box.h - (voltOf(countAt(state.k)) / (VTOP)) * box.h;
    sv("line", { x1: cx, x2: cx, y1: box.y, y2: box.y + box.h, stroke: COLORS.skyDeep, "stroke-width": 1.4, "stroke-dasharray": "3 3" }, mainSvg);
    sv("circle", { cx, cy, r: 5, fill: COLORS.skyDeep, stroke: COLORS.surface, "stroke-width": 1.5 }, mainSvg);
  }

  function drawZoom() {
    clear(zoomHost);
    const W = 16;
    const w0 = Math.floor(state.k / W) * W;
    const pts = [];
    for (let i = 0; i < W; i++) pts.push([i, voltOf(countAt(w0 + i))]);
    zoomHost.appendChild(
      timingDiagram({
        mode: "continuous",
        duration: W,
        width: 640,
        axis: { step: 2, unit: "T<sub>CK</sub>" },
        timeLabels: [{ t: state.k - w0 + 0.5, text: "đang ở đây" }],
        signals: [
          { name: "CK", kind: "clock", period: 1 },
          { name: "V<sub>a</sub>", kind: "analog", points: pts, vMin: 0, vMax: VTOP, unit: "V", step: true, color: COLORS.peachDeep },
        ],
      }),
    );
  }

  function drawText() {
    const P = periodSteps();
    const tStep = 1 / fck();
    const n = countAt(state.k);
    const period = P * tStep;
    fLabel.textContent = formatSI(fck(), "Hz", 3);
    runBtn.textContent = state.running ? "Dừng" : "Chạy";
    readout.innerHTML =
      `<div>Mã đếm: <span class="mono">${bin8(n, state.bits)}</span> (N = ${n}) &nbsp; V<sub>a</sub> = <strong>${V(voltOf(n), 4)}</strong></div>` +
      `<div>T<sub>CK</sub> = ${formatSI(tStep, "s", 3)} &nbsp; T = ${P} · T<sub>CK</sub> = <strong>${formatSI(period, "s", 4)}</strong> &nbsp; f = <strong>${formatSI(1 / period, "Hz", 4)}</strong></div>` +
      (state.tri ? `<div class="small text-2">Đếm lên/xuống: lên 0 → ${(1 << state.bits) - 1} rồi xuống về 1, nên một chu kỳ có ${P} bước (không phải ${2 << state.bits}).</div>` : "");
  }

  function redrawAll() { drawMain(); drawZoom(); drawText(); }

  function tick() {
    if (!mainSvg.isConnected) { stop(); return; }
    state.k = (state.k + 1) % (2 * periodSteps());
    redrawAll();
  }
  function start() {
    state.running = true;
    clearInterval(state.timer);
    state.timer = setInterval(tick, state.bits === 4 ? 260 : 30);
    drawText();
  }
  function stop() {
    state.running = false;
    clearInterval(state.timer);
    drawText();
  }

  const segBtn = (text, active, onclick) =>
    el("button", { class: "btn btn-sm " + (active ? "btn-primary" : "btn-outline"), text, onclick });
  const toggles = el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", margin: "8px 0" } });
  function drawToggles() {
    clear(toggles);
    toggles.appendChild(segBtn("Bộ đếm 4 bit", state.bits === 4, () => setCfg({ bits: 4 })));
    toggles.appendChild(segBtn("Bộ đếm 8 bit", state.bits === 8, () => setCfg({ bits: 8 })));
    toggles.appendChild(segBtn("Đếm lên (răng cưa)", !state.tri, () => setCfg({ tri: false })));
    toggles.appendChild(segBtn("Đếm lên/xuống (tam giác)", state.tri, () => setCfg({ tri: true })));
  }
  function setCfg(patch) {
    Object.assign(state, patch);
    state.k = 0;
    drawToggles();
    if (state.running) start();
    redrawAll();
  }

  const slider = el("input", {
    class: "slider",
    type: "range",
    min: "2",
    max: "5",
    step: "0.01",
    value: String(state.logF),
    "aria-label": "Tần số clock",
    oninput: (e) => { state.logF = parseFloat(e.target.value); redrawAll(); },
  });

  drawToggles();
  redrawAll();
  return el("div", { class: "card", style: { padding: "14px", margin: "12px 0" } }, [
    el("h3", { text: "Công cụ B: răng cưa từ mạch đếm + DAC", style: { margin: "0 0 6px" } }),
    el("div", { class: "small text-2", html: "DAC dùng là mạch ở ví dụ 6 (V<sub>REF</sub> = 5 V, R14 = R<sub>F</sub> = 5 kΩ). Bộ đếm 4 bit nối vào A1…A4 (các chân thấp để 0), nên bước nhảy lớn hơn và dễ thấy bậc." }),
    card(
      "card-soft-butter",
      "Dự đoán trước",
      line("Bạn chuyển từ bộ đếm 4 bit sang 8 bit. Sóng sẽ có bao nhiêu bậc trong một chu kỳ? Biên độ đỉnh có đổi nhiều không? Và nếu kéo thanh trượt clock lên gấp đôi tần số thì điều gì thay đổi, điều gì giữ nguyên?"),
      reveal("Xem đáp án", "4 bit có 16 bậc, 8 bit có 256 bậc; bậc nhỏ hơn nên nhìn như đường thẳng, biên độ đỉnh gần như không đổi (chỉ là FS của DAC). Gấp đôi tần số clock thì <strong>chu kỳ giảm một nửa</strong>, biên độ <strong>giữ nguyên</strong>."),
    ),
    toggles,
    el("div", { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } }, [
      el("span", { class: "small", html: "f<sub>CK</sub>:" }),
      el("div", { style: { flex: "1 1 160px", minWidth: "140px" } }, [slider]),
      fLabel,
    ]),
    el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", margin: "8px 0" } }, [
      runBtn,
      el("button", { class: "btn btn-outline btn-sm", text: "Bước", onclick: () => { stop(); tick(); } }),
      el("button", { class: "btn btn-outline btn-sm", text: "Về 0", onclick: () => { state.k = 0; redrawAll(); } }),
    ]),
    mainScroll,
    el("div", { class: "small text-2", style: { marginTop: "6px" }, html: "Phóng to 16 xung clock quanh vị trí hiện tại: mỗi xung CK làm V<sub>a</sub> nhảy lên một bậc." }),
    zoomHost,
    readout,
  ]);
}

// ---------------------------------------------------------------- section 6: quiz

function quizQuestions() {
  return [
    {
      prompt: "Chân A1 của MC1408 mang bit nào?",
      options: [{ label: "b₀ (LSB)" }, { label: "b₇ (MSB)" }, { label: "Chân nguồn" }, { label: "Ngõ ra dòng" }],
      answer: 1,
      hint: "A1 đến A8 nằm ở chân 5 đến 12. Thử nhớ A1 là chân đầu tiên của dãy bit.",
      explanation: "A1 = MSB (b₇) và A8 = LSB (b₀), ngược với thói quen đánh số D₀ = LSB.",
    },
    {
      prompt: "V<sub>REF+</sub> = 5 V, R14 = 5 kΩ. Dòng chuẩn I<sub>REF</sub> bằng bao nhiêu?",
      options: [{ label: "0,1 mA" }, { label: "1 mA" }, { label: "5 mA" }, { label: "25 mA" }],
      answer: 1,
      hint: "I<sub>REF</sub> = V<sub>REF+</sub> / R14.",
      explanation: "5 V / 5 kΩ = 1 mA (định luật Ohm).",
    },
    {
      prompt: "Với I<sub>REF</sub> = 1 mA, mã 01000000 cho dòng ra I<sub>O</sub> bằng bao nhiêu?",
      options: [{ label: "0,125 mA" }, { label: "0,25 mA" }, { label: "0,5 mA" }, { label: "0,75 mA" }],
      answer: 1,
      hint: "Đổi 01000000 sang thập phân, rồi lấy N/256.",
      explanation: "01000000 = 64, I<sub>O</sub> = 1 mA · 64/256 = 0,25 mA.",
    },
    {
      prompt: "Mạch đếm 8 bit, f<sub>CK</sub> = 1 kHz, nối vào DAC. Chu kỳ sóng răng cưa là bao nhiêu?",
      options: [{ label: "1 ms" }, { label: "8 ms" }, { label: "255 ms" }, { label: "256 ms" }],
      answer: 3,
      hint: "Mạch đếm 8 bit có bao nhiêu trạng thái? Mỗi trạng thái kéo dài một chu kỳ clock.",
      explanation: "256 trạng thái · 1 ms = 256 ms (mã 0 cũng chiếm một chu kỳ clock, nên không phải 255).",
    },
    {
      prompt: "Muốn sóng răng cưa nhanh gấp đôi mà biên độ giữ nguyên, ta làm gì?",
      options: [
        { label: "Tăng gấp đôi f<sub>CK</sub>" },
        { label: "Tăng gấp đôi R<sub>F</sub>" },
        { label: "Giảm một nửa V<sub>REF</sub>" },
        { label: "Thêm một bit cho bộ đếm" },
      ],
      answer: 0,
      hint: "Biên độ do DAC quyết định; chu kỳ do cái gì quyết định?",
      explanation: "Biên độ do R<sub>F</sub>, R14, V<sub>REF</sub> quyết định; chu kỳ do f<sub>CK</sub> (và số bit). Tăng gấp đôi f<sub>CK</sub> làm chu kỳ giảm một nửa, biên độ không đổi.",
    },
  ];
}

// ---------------------------------------------------------------- section 7: exercises

function exerciseSection() {
  const b = { vref: 8, r14: 4000, rf: 2000 };
  const codes = [0, 1, 128, 160, 255];
  const ex1 = codes.map((n) => `<span class='mono'>${bin8(n)}</span> (N = ${n}): <strong>${V(mc1408Output(n, b).va, 7)}</strong>`).join("<br>");
  const rev = [1, 2];
  const a = { vref: 5, r14: 5000, rf: 5000 };
  const exWrong = rev.map((n) => `bộ đếm = ${n} (<span class='mono'>${bin8(n)}</span>) → chân A nhận <span class='mono'>${bin8(rev8(n))}</span> (N = ${rev8(n)}) → V<sub>a</sub> = ${V(mc1408Output(rev8(n), a).va, 4)}`).join("<br>");
  const seq = [0, 1, 2, 3].map((n) => V(mc1408Output(rev8(n), a).va, 4)).join(", ");

  return section(
    "Bài tập tự luyện",
    p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
    exercise(
      "Bài 1 (cơ bản): tải điện trở",
      "MC1408 dùng điện trở tải: V<sub>REF+</sub> = 8 V, R14 = 4 kΩ, R<sub>L</sub> = 2 kΩ, V<sub>REF−</sub> nối mass. Tính I<sub>REF</sub>, SS và độ lớn điện áp trên R<sub>L</sub> cho các mã 00000000, 00000001, 10000000, 10100000, 11111111.",
      [
        "I<sub>REF</sub> = V<sub>REF+</sub> / R14. Rồi I<sub>O</sub> = I<sub>REF</sub> · N / 256 và độ lớn điện áp = I<sub>O</sub> · R<sub>L</sub>.",
        "SS là điện áp của mã 00000001 (N = 1). Đổi 10100000 sang thập phân: 128 + 32 = 160.",
      ],
      `I<sub>REF</sub> = <strong>${A(mc1408Output(0, b).iref)}</strong>; SS = <strong>${formatSI(mc1408Output(1, b).va, "V", 5)}</strong>.<br>${ex1}`,
    ),
    exercise(
      "Bài 2 (cơ bản): chọn R<sub>F</sub>",
      "Với V<sub>REF+</sub> = 5 V và R14 = 5 kΩ, chọn R<sub>F</sub> để mã 11111111 cho điện áp ra khoảng 9,96 V.",
      [
        "Ở mạch có R<sub>F</sub> = R14, mã 255 cho 4,98 V. Cần gấp mấy lần?",
        "V<sub>a</sub> = (255/256) · (R<sub>F</sub>/R14) · V<sub>REF+</sub>. Giải ra R<sub>F</sub>/R14.",
      ],
      `R<sub>F</sub>/R14 = 2, tức <strong>R<sub>F</sub> = 10 kΩ</strong>. Kiểm tra: (255/256) · 2 · 5 V = <strong>${V(mc1408Output(255, { vref: 5, r14: 5000, rf: 10000 }).va, 7)}</strong> ≈ 9,96 V.`,
    ),
    exercise(
      "Bài 3 (trung bình): tính f<sub>CK</sub>",
      "Mạch răng cưa dùng bộ đếm 8 bit. Cần sóng có tần số 50 Hz. Tính f<sub>CK</sub>.",
      ["f = f<sub>CK</sub> / 256, vậy f<sub>CK</sub> = ?"],
      `f<sub>CK</sub> = 256 · 50 Hz = <strong>${formatSI(256 * 50, "Hz", 4)}</strong>. Kiểm tra: ${formatSI(sawtooth(8, 12800).freq, "Hz")} và chu kỳ ${formatSI(sawtooth(8, 12800).period, "s")} = 20 ms.`,
    ),
    exercise(
      "Bài 4 (giải thích bằng lời): nối ngược thứ tự bit",
      "Một bạn nối nhầm Q₀ của mạch đếm vào A1 và Q₇ vào A8 (đảo thứ tự bit). Dạng sóng ra còn là răng cưa không? Vì sao? Dùng mạch ở ví dụ 6 (5 V, R14 = R<sub>F</sub> = 5 kΩ).",
      [
        "Khi bộ đếm đi từ 0 sang 1, bit nào của DAC đổi?",
        "Tính V<sub>a</sub> theo mã đảo cho bộ đếm bằng 1 và bằng 2, rồi so sánh.",
      ],
      `<strong>Không còn là răng cưa.</strong> Q₀ đổi trạng thái ở mỗi xung nhưng giờ lại điều khiển MSB (A1). Do đó V<sub>a</sub> nhảy lên gần nửa thang rồi tụt xuống liên tục:<br>${exWrong}.<br>Dãy bốn giá trị đầu là ${seq}: không tăng đều. Luôn kiểm tra A1 = MSB.`,
    ),
  );
}

