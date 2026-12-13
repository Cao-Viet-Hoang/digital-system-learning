// Lesson 99 (C13-L5): DAC tạo điện áp lưỡng cực (âm và dương) với MC1408 + dòng bù I_S.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, exercise, ov, resetSectionCounter } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { formatSI } from "../utils/units.js";
import { svgText } from "../utils/waveform.js";
import { drawResistor, drawGround, drawSource, drawOpAmp, drawBlock } from "../utils/analog-svg.js";
import { bipolarOutput, bipolarZeroCode, mc1408Output, dacFullScale, staircasePlot } from "../utils/dac-adc.js";

const SVG_NS = "http://www.w3.org/2000/svg";

export default {
  id: "dac-bipolar",
  order: 99,
  title: "DAC tạo điện áp lưỡng cực",
  subtitle: "Dịch điểm 0 V vào giữa thang để có cả điện áp âm và dương.",
  objective:
    "Giải thích vai trò của dòng bù I_S; viết và dùng công thức V_a = (I_O − I_S)·R_F; chọn R4, R14, R_F để có dải điện áp mong muốn; giải thích vì sao điện áp dương lớn nhất nhỏ hơn độ lớn điện áp âm lớn nhất đúng một bước (1 LSB).",
  render,
};

// ---------------------------------------------------------------------------
// Số liệu dùng chung. Mọi con số hiển thị đều sinh từ bipolarOutput() của dac-adc.js.
// ---------------------------------------------------------------------------
// Mạch "chạy xuyên suốt" ở mục 3: V_REF+ = 4 V, R14 = 4 kΩ, R4 = 8 kΩ, R_F = 16 kΩ.
const CA = { vref: 4, r14: 4000, r4: 8000, rf: 16000 };
// Mạch thiết kế ở mục 4 và bài tập: V_REF+ = 5 V, R14 = 5 kΩ, R4 = 10 kΩ, R_F = 20 kΩ.
const CB = { vref: 5, r14: 5000, r4: 10000, rf: 20000 };

const V = (x, d = 7) => formatSI(x, "V", d);
const A = (x, d = 5) => formatSI(x, "A", d);
const R = (x) => formatSI(x, "Ω", 3);
const bin8 = (n) => n.toString(2).padStart(8, "0");
const stepOf = (c) => (c.rf * c.vref) / (256 * c.r14); // SS = R_F·V_REF+/(256·R14)

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("p", { html: "Sau bài này bạn có thể:" }),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Giải thích</strong> vì sao một DAC thông thường không cho được điện áp âm, và <strong>dòng bù I<sub>S</sub></strong> sửa điều đó thế nào." }),
        el("li", { html: "<strong>Viết và dùng</strong> công thức <span class='mono'>V<sub>a</sub> = (I<sub>O</sub> − I<sub>S</sub>)·R<sub>F</sub></span> để tính điện áp ra của mã bất kỳ." }),
        el("li", { html: "<strong>Chọn</strong> R4, R14, R<sub>F</sub> để có dải điện áp mong muốn, với 0 V nằm đúng giữa thang." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao điện áp dương lớn nhất nhỏ hơn độ lớn điện áp âm lớn nhất <em>đúng 1 LSB</em>." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Loa cần rung cả hai chiều",
      p(
        "Màng loa phải bị <strong>đẩy ra</strong> rồi <strong>kéo vào</strong> thì mới tạo được âm thanh. Muốn vậy, điện áp đưa vào loa phải lúc dương, lúc âm so với mức 0 V. Một máy phát sóng, một bộ điều khiển động cơ hai chiều cũng cần điều tương tự.",
      ),
      p(
        "Nhưng DAC ở bài trước (MC1408 kèm op-amp) có <strong>mã nhỏ nhất ứng với 0 V và mã lớn nhất ứng với điện áp lớn nhất</strong>. Điện áp ra chỉ nằm ở một phía của 0 V. Làm sao để có dải từ −10 V đến +10 V?",
      ),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "8px" } }, [
        el("h3", { text: "Ví von: cái thước dời vạch 0", style: { marginTop: 0 } }),
        p(
          "Hình dung một cái thước có 256 vạch, vạch 0 nằm ở đầu thước và vạch 255 ở cuối. Nếu ta <strong>quy ước lại</strong> rằng vạch giữa (số 128) mới là “0”, thì các vạch bên trái là số âm và các vạch bên phải là số dương. Ta không cần thước mới, chỉ cần “trừ đi nửa thước” khi đọc.",
        ),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Chỗ ví von khác thực tế:</strong> mạch điện không dời thước, mà <em>trừ bớt một dòng điện không đổi</em> khỏi dòng ra của DAC. Dòng bị trừ đóng vai “nửa thước”." }),
      ]),
      el("details", { style: { marginTop: "10px" } }, [
        el("summary", { text: "Dự đoán trước: nếu muốn 0 V ở giữa thang, ta cần trừ đi bao nhiêu dòng điện?", style: { cursor: "pointer", fontWeight: "600" } }),
        p("Dòng ra của DAC chạy từ 0 đến gần I<sub>REF</sub>. Để mã ở giữa thang cho 0 V, ta trừ đi <strong>đúng một nửa I<sub>REF</sub></strong>. Mã nhỏ hơn giữa thang sẽ cho dòng còn lại âm, mã lớn hơn cho dòng còn lại dương. Phần còn lại của bài biến ý này thành mạch thật."),
      ]),
      p("<strong>Tóm ý:</strong> điện áp âm không cần DAC “khác”; chỉ cần trừ một dòng cố định để dịch điểm 0 V vào giữa thang."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  const a192 = bipolarOutput(192, CA);
  const a32 = bipolarOutput(32, CA);
  const iref = mc1408Output(0, CA).iref;
  container.appendChild(
    section(
      "Khái niệm cốt lõi: dòng bù I<sub>S</sub> dịch điểm 0 V",
      el("h3", { text: "Bước 1. Thêm một điện trở R4" }),
      p(
        "Nhắc lại bài về MC1408: IC này <em>hút</em> một dòng điện <span class='mono'>I<sub>O</sub> = I<sub>REF</sub>·N/256</span>, trong đó <span class='mono'>I<sub>REF</sub> = V<sub>REF+</sub>/R14</span> là dòng chuẩn và N là giá trị thập phân của mã. Op-amp phải cấp dòng này qua R<sub>F</sub>, nên <span class='mono'>V<sub>a</sub> = I<sub>O</sub>·R<sub>F</sub></span> luôn từ 0 trở lên.",
      ),
      p(
        "Ý tưởng mới: nối thêm điện trở <strong>R4</strong> từ V<sub>REF+</sub> vào <em>đúng nút đang nối chân I<sub>O</sub></em>. Vì V<sub>REF+</sub> và R4 không đổi, qua R4 luôn có một dòng cố định:",
      ),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", fontSize: "17px" }, html: "I<sub>S</sub> = V<sub>REF+</sub> / R4" }),
      p("<strong>I<sub>S</sub></strong> gọi là <strong>dòng bù</strong> (offset current): dòng không đổi dùng để trừ bớt khỏi I<sub>O</sub>. Hình dưới cho thấy các dòng đi đâu."),
      circuitDiagram(),
      el("p", { class: "small text-3", style: { textAlign: "center", marginTop: "-4px" }, html: "Mũi tên cam: I<sub>O</sub> (IC hút vào). Mũi tên tím: I<sub>S</sub> (từ R4 vào nút). Mũi tên xanh: I<sub>F</sub> (qua R<sub>F</sub>)." }),
      el("h3", { text: "Đọc dòng điện qua nút" }),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Chân I<sub>O</sub> của IC <strong>hút</strong> dòng I<sub>O</sub>, tăng dần theo mã N." }),
        el("li", { html: "R4 <strong>đưa</strong> vào nút dòng I<sub>S</sub>, không đổi." }),
        el("li", { html: "Nút này là “đất ảo” của op-amp (giữ ở 0 V và không nhận dòng nào vào op-amp), nên dòng vào nút phải bằng dòng ra nút. IC cần I<sub>O</sub>, R4 đã cấp I<sub>S</sub>, phần thiếu <strong>I<sub>F</sub> = I<sub>O</sub> − I<sub>S</sub></strong> phải đến từ ngõ ra op-amp qua R<sub>F</sub>." }),
        el("li", { html: "Dòng qua R<sub>F</sub> là I<sub>F</sub>, nên <strong>V<sub>a</sub> = I<sub>F</sub>·R<sub>F</sub></strong>. Nếu I<sub>O</sub> &lt; I<sub>S</sub> thì I<sub>F</sub> âm: R4 cấp <em>thừa</em>, phần thừa chảy ngược qua R<sub>F</sub> về ngõ ra op-amp, và V<sub>a</sub> âm." }),
      ]),
      el("div", { class: "card", style: { padding: "14px", textAlign: "center", fontSize: "16px", lineHeight: "2", background: COLORS.logic1Bg }, html:
        "<div class='mono'><strong>V<sub>a</sub> = (I<sub>O</sub> − I<sub>S</sub>)·R<sub>F</sub></strong></div>" +
        "<div class='mono small'>= (N/256)·(R<sub>F</sub>/R14)·V<sub>REF+</sub> − (R<sub>F</sub>/R4)·V<sub>REF+</sub></div>" }),
      p("<span class='small text-2'>Dòng nhỏ nên hiển thị theo µA: 1 mA = 1000 µA.</span>"),
      exampleCard("Ví dụ minh hoạ 1: tính V<sub>a</sub> từ các dòng điện", {
        given: "V<sub>REF+</sub> = 4 V, R14 = 4 kΩ, R4 = 8 kΩ, R<sub>F</sub> = 16 kΩ. Tính V<sub>a</sub> cho mã N = 192 (11000000) và N = 32 (00100000).",
        steps: [
          ["Dòng chuẩn: I<sub>REF</sub> = V<sub>REF+</sub>/R14 = 4 V / 4 kΩ = <strong>" + A(iref) + "</strong>. Dòng bù: I<sub>S</sub> = V<sub>REF+</sub>/R4 = 4 V / 8 kΩ = <strong>" + A(a192.is) + "</strong>.", "hai dòng này chỉ phụ thuộc điện áp và điện trở nên không đổi khi mã thay đổi."],
          ["N = 192: I<sub>O</sub> = I<sub>REF</sub>·192/256 = <strong>" + A(a192.io) + "</strong>.", "công thức dòng ra của MC1408 (bài trước)."],
          ["I<sub>F</sub> = I<sub>O</sub> − I<sub>S</sub> = " + A(a192.io) + " − " + A(a192.is) + " = <strong>" + A(a192.io - a192.is) + "</strong> (dương: chảy từ ngõ ra op-amp về nút).", "định luật dòng điện tại nút như đã phân tích ở trên."],
          ["V<sub>a</sub> = I<sub>F</sub>·R<sub>F</sub> = " + A(a192.io - a192.is) + " × 16 kΩ = <strong>" + V(a192.va) + "</strong>.", "điện áp trên R<sub>F</sub> chính là V<sub>a</sub> vì đầu kia của R<sub>F</sub> ở đất ảo (0 V)."],
          ["N = 32: I<sub>O</sub> = <strong>" + A(a32.io) + "</strong>, I<sub>F</sub> = " + A(a32.io) + " − " + A(a32.is) + " = <strong>" + A(a32.io - a32.is) + "</strong> (âm), V<sub>a</sub> = <strong>" + V(a32.va) + "</strong>.", "I<sub>O</sub> nhỏ hơn I<sub>S</sub> nên dòng qua R<sub>F</sub> đổi chiều và điện áp ra âm."],
        ],
        result: "N = 192 ⇒ V<sub>a</sub> = " + V(a192.va) + " (dương). N = 32 ⇒ V<sub>a</sub> = " + V(a32.va) + " (âm). Cùng một mạch cho cả hai dấu.",
        check: "Dùng công thức gộp: N = 192: (192/256)·4·4 − 2·4 = 12 − 8 = 4 V ✔. N = 32: (32/256)·4·4 − 8 = 2 − 8 = −6 V ✔ (R<sub>F</sub>/R14 = 4 và R<sub>F</sub>/R4 = 2).",
        mistake: "Tính I<sub>S</sub> = V<sub>REF+</sub>/R14 (nhầm R14 vào chỗ R4) được I<sub>S</sub> = 1 mA, kéo V<sub>a</sub> của N = 192 thành −4 V: sai cả dấu. I<sub>S</sub> luôn dùng R4.",
        tryIt: "với cùng mạch, N = 64 cho V<sub>a</sub> bao nhiêu? Tính từ I<sub>O</sub>, I<sub>S</sub> trước, rồi mở kết quả: " + V(bipolarOutput(64, CA).va) + ".",
      }),
      p("<strong>Tóm ý:</strong> dòng bù I<sub>S</sub> không đổi bị trừ khỏi I<sub>O</sub>; hiệu của chúng chạy qua R<sub>F</sub> và quyết định dấu của V<sub>a</sub>."),
      el("h3", { text: "Bước 2. Ba điểm mốc của đặc tuyến" }),
      p("Từ công thức, chỉ cần xét ba mã để biết dải điện áp:"),
      el("div", { class: "grid grid-3", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("strong", { html: "N = 0 (I<sub>O</sub> = 0)" }),
          el("div", { class: "mono small", style: { marginTop: "4px" }, html: "V<sub>a</sub> = −(R<sub>F</sub>/R4)·V<sub>REF+</sub>" }),
          el("div", { class: "small text-2", text: "Âm lớn nhất." }),
        ]),
        el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
          el("strong", { html: "I<sub>O</sub> = I<sub>S</sub>" }),
          el("div", { class: "mono small", style: { marginTop: "4px" }, html: "V<sub>a</sub> = 0, tại N = 256·R14/R4" }),
          el("div", { class: "small text-2", text: "Điểm 0 V." }),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { html: "N = 255" }),
          el("div", { class: "mono small", style: { marginTop: "4px" }, html: "V<sub>a</sub> = (255/256)·(R<sub>F</sub>/R14)·V<sub>REF+</sub> − (R<sub>F</sub>/R4)·V<sub>REF+</sub>" }),
          el("div", { class: "small text-2", text: "Dương lớn nhất." }),
        ]),
      ]),
      p("Điểm 0 V đến từ điều kiện I<sub>O</sub> = I<sub>S</sub>, tức <span class='mono'>(N/256)·V<sub>REF+</sub>/R14 = V<sub>REF+</sub>/R4</span>; giải ra <span class='mono'>N = 256·R14/R4</span>. Ta muốn 0 V nằm <strong>giữa thang</strong>, tức N = 128 = <span class='mono'>10000000</span>. Khi đó <span class='mono'>256·R14/R4 = 128</span>, suy ra:"),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", fontSize: "18px", background: COLORS.successBg }, html: "R4 = 2·R14" }),
      p("Lý do dễ nhớ: ở mã 128, IC hút đúng một nửa dòng chuẩn (I<sub>REF</sub>/2). Muốn I<sub>S</sub> bằng nó thì R4 phải gấp đôi R14."),
      (() => {
        const bz = bipolarOutput(255, { ...CA, r4: CA.r14 });
        return exampleCard("Ví dụ minh hoạ 2: chọn R4 đúng và sai", {
          given: "V<sub>REF+</sub> = 4 V, R14 = 4 kΩ, R<sub>F</sub> = 16 kΩ. Tìm mã cho 0 V khi R4 = 8 kΩ, rồi khi R4 = 4 kΩ.",
          steps: [
            ["R4 = 8 kΩ = 2·R14: N = 256·R14/R4 = 256 × 4k/8k = <strong>" + bipolarZeroCode(CA.r14, CA.r4) + "</strong> (10000000).", "đây là công thức điểm 0 V; kết quả nằm giữa thang 0…255."],
            ["R4 = 4 kΩ = R14: N = 256 × 4k/4k = <strong>" + bipolarZeroCode(CA.r14, CA.r14) + "</strong>.", "cùng công thức, chỉ đổi R4."],
            ["256 vượt quá mã lớn nhất (255), nên không mã nào cho 0 V. Kiểm tra mã 255: I<sub>O</sub> = " + A(bz.io) + " vẫn nhỏ hơn I<sub>S</sub> = " + A(bz.is) + ", nên V<sub>a</sub> = <strong>" + V(bz.va) + "</strong>.", "nếu ngay cả mã lớn nhất vẫn có I<sub>O</sub> &lt; I<sub>S</sub> thì mọi mã đều cho điện áp âm."],
          ],
          result: "R4 = 2·R14 cho 0 V ở N = 128. R4 = R14 đẩy điểm 0 V ra ngoài thang (N = 256): toàn bộ đặc tuyến nằm phía âm, từ " + V(bipolarOutput(0, { ...CA, r4: CA.r14 }).va) + " đến " + V(bz.va) + ".",
          check: "Thử mã 128 với R4 = 8 kΩ: I<sub>O</sub> = I<sub>REF</sub>/2 = " + A(bipolarOutput(128, CA).io) + " = I<sub>S</sub> ⇒ V<sub>a</sub> = 0 ✔.",
          mistake: "Chọn R4 = R14 “cho đối xứng với điện trở bên kia”. Khi đó 0 V nằm ở N = 256 (ngoài thang) và DAC không có điện áp dương nào.",
        });
      })(),
      p("<strong>Tóm ý:</strong> điểm 0 V ở N = 256·R14/R4; chọn R4 = 2·R14 để đặt nó đúng giữa thang (mã 10000000)."),

      el("h3", { text: "Bước 3. Dạng gọn khi R4 = 2·R14" }),
      p(
        "Khi R4 = 2·R14, số hạng trừ trở thành <span class='mono'>(R<sub>F</sub>/R4)·V<sub>REF+</sub> = R<sub>F</sub>·V<sub>REF+</sub>/(2·R14) = 128·[R<sub>F</sub>·V<sub>REF+</sub>/(256·R14)]</span>. Đặt <strong>SS = R<sub>F</sub>·V<sub>REF+</sub>/(256·R14)</strong> (SS là <em>bước nhảy</em>: điện áp thay đổi khi mã tăng 1, luôn là số dương). Công thức rút gọn thành:",
      ),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", fontSize: "18px", background: COLORS.successBg }, html: "V<sub>a</sub> = (N − 128)·SS" }),
      p("Nghĩa là: lấy N trừ 128 rồi nhân bước nhảy. Mã nào lệch khỏi 128 bao nhiêu bậc thì điện áp lệch khỏi 0 V bấy nhiêu bước."),
      codeTable(),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Mã nhị phân lệch (offset binary): " }),
        el("span", { html: "cách đọc mã mà <em>mã giữa thang 10…0 ứng với giá trị 0</em>, mã nhỏ hơn là âm và mã lớn hơn là dương. Nó liên quan chặt với bù 2 (bài số có dấu): <strong>đảo bit cao nhất (MSB) của số bù 2 là được mã nhị phân lệch</strong>." }),
      ]),
      (() => {
        const ssA = stepOf(CA);
        const n144 = bipolarOutput(144, CA).va;
        const n112 = bipolarOutput(112, CA).va;
        const v64 = bipolarOutput(64, CA).va;
        return exampleCard("Ví dụ minh hoạ 3: dùng V<sub>a</sub> = (N − 128)·SS và đổi từ bù 2", {
          given: "Mạch của ví dụ 1 (V<sub>REF+</sub> = 4 V, R14 = 4 kΩ, R4 = 8 kΩ, R<sub>F</sub> = 16 kΩ). (a) Tính SS và V<sub>a</sub> cho mã 10010000 và 01110000. (b) Muốn xuất số bù 2 là −64 ra DAC thì nạp mã nào, V<sub>a</sub> bằng bao nhiêu?",
          steps: [
            ["SS = R<sub>F</sub>·V<sub>REF+</sub>/(256·R14) = 16k × 4/(256 × 4k) = <strong>" + V(ssA) + "</strong>.", "R4 = 2·R14 nên được dùng dạng gọn."],
            ["10010000 = 144 ⇒ N − 128 = 16 ⇒ V<sub>a</sub> = 16 × " + V(ssA) + " = <strong>" + V(n144) + "</strong>.", "mã lớn hơn 128 là 16 bậc nên dương 16 bước."],
            ["01110000 = 112 ⇒ N − 128 = −16 ⇒ V<sub>a</sub> = <strong>" + V(n112) + "</strong>.", "mã nhỏ hơn 128 là 16 bậc nên âm 16 bước."],
            ["(b) Số −64 trong 8 bit bù 2 là 256 − 64 = 192 = <strong>11000000</strong>. Đảo MSB (bit 7): 11000000 → <strong>01000000</strong> = 64.", "đảo MSB biến số bù 2 thành mã nhị phân lệch (cộng thêm 128 vào giá trị: −64 + 128 = 64)."],
            ["N = 64 ⇒ V<sub>a</sub> = (64 − 128) × " + V(ssA) + " = <strong>" + V(v64) + "</strong>.", "đúng là −64 bước nhảy, ứng với giá trị −64 của số bù 2."],
          ],
          result: "10010000 ⇒ " + V(n144) + "; 01110000 ⇒ " + V(n112) + ". Số bù 2 là −64 cần nạp 01000000 và cho " + V(v64) + " (= −64·SS).",
          check: "Đối chiếu với công thức gốc (ví dụ 1 đã tính N = 32 cho " + V(bipolarOutput(32, CA).va) + ", N = 192 cho " + V(bipolarOutput(192, CA).va) + "): hai điểm đó cách nhau 160 bậc × " + V(ssA) + " = 10 V ✔ (4 − (−6) = 10).",
          mistake: "Nạp thẳng 11000000 (bù 2 của −64) vào DAC: DAC đọc N = 192 và cho " + V(bipolarOutput(192, CA).va) + ", sai dấu. Phải đảo MSB trước.",
          tryIt: "số bù 2 +40 (00101000) cần nạp mã nào? (Đảo MSB: 10101000 = 168, V<sub>a</sub> = " + V(bipolarOutput(168, CA).va) + ".)",
        });
      })(),
      p("<strong>Tóm ý:</strong> với R4 = 2·R14, V<sub>a</sub> = (N − 128)·SS; mã 10000000 là 0 V, và đảo MSB đổi số bù 2 sang mã mà DAC hiểu."),
      el("h3", { text: "Bước 4. Vì sao dải không đối xứng hoàn toàn?" }),
      p(
        "Có 256 mã. Mã 128 là 0 V. Phía dưới còn <strong>128 mã</strong> (0…127), cho −128·SS đến −1·SS. Phía trên chỉ còn <strong>127 mã</strong> (129…255), cho +1·SS đến +127·SS. Mã 0 là mã “âm sâu nhất”, nhưng không có mã nào thay vai trò +128·SS. Vì vậy:",
      ),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", fontSize: "16px", background: COLORS.successBg }, html: "V<sub>a,max</sub> = |V<sub>a,min</sub>| − SS &nbsp;&nbsp;(kém đúng 1 LSB)" }),
      p("<span class='small text-2'>LSB (bit có trọng số nhỏ nhất) là bit cuối của mã; 1 LSB điện áp chính là 1 bước nhảy SS.</span>"),
      (() => {
        const ssA = stepOf(CA);
        const lo = bipolarOutput(0, CA).va;
        const hi = bipolarOutput(255, CA).va;
        return exampleCard("Ví dụ minh hoạ 4: dải của mạch ví dụ 1", {
          given: "Mạch ví dụ 1 (SS = " + V(ssA) + "). Tìm điện áp âm lớn nhất, dương lớn nhất và độ chênh của chúng.",
          steps: [
            ["Mã 0: N − 128 = −128 ⇒ V<sub>a,min</sub> = −128 × " + V(ssA) + " = <strong>" + V(lo) + "</strong>.", "mã nhỏ nhất, xa 0 V nhất về phía âm."],
            ["Mã 255: N − 128 = +127 ⇒ V<sub>a,max</sub> = 127 × " + V(ssA) + " = <strong>" + V(hi) + "</strong>.", "mã lớn nhất; chỉ cách 0 V 127 bậc."],
            ["Chênh: |" + V(lo) + "| − " + V(hi) + " = <strong>" + V(-lo - hi) + "</strong>.", "hiệu hai độ lớn."],
          ],
          result: "Dải là " + V(lo) + " … +" + V(hi) + ". Độ chênh " + V(-lo - hi) + " đúng bằng SS = 1 LSB, không phải 2 LSB.",
          check: "Đếm bậc: từ mã 0 đến mã 255 có 255 bậc × " + V(ssA) + " = " + V(255 * ssA) + " = " + V(hi) + " − (" + V(lo) + ") ✔. Tổng dải 255 bậc, không phải 256.",
          mistake: "Cho rằng dải là ±" + V(-lo, 2) + " đối xứng. Không có mã nào cho +" + V(-lo, 2) + " vì mã 255 dừng ở " + V(hi) + ".",
        });
      })(),
      el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
        el("span", { html: lecturerNote() }),
      ]),
      p("<strong>Tóm ý:</strong> phía âm có 128 bước, phía dương có 127 bước; vì thế điện áp dương lớn nhất kém độ lớn điện áp âm lớn nhất đúng 1 LSB."),

      // Ví dụ thực tế
      realWorldCard(),

      // Lỗi thường gặp
      el("h3", { text: "Lỗi thường gặp" }),
      el("div", { class: "grid grid-2" }, [
        pitfall("❶ Chọn R4 = R14", "Khi đó 0 V nằm ở N = 256, ngoài thang, và DAC không ra điện áp dương. Phải chọn R4 = 2·R14."),
        pitfall("❷ Cho mã 01111111 là 0 V", "Mã 0 V là <span class='mono'>10000000</span>. Mã 01111111 (N = 127) chỉ kém 0 V một bước: −1·SS."),
        pitfall("❸ Tin dải đối xứng hoàn toàn ±10 V", "Dải thật là −10 V đến (+10 V − 1 LSB), vì phía dương chỉ có 127 bước."),
        pitfall("❹ Tin con số “2 LSB” của giáo trình", "Tự tính lại: dương lớn nhất = |âm lớn nhất| − 1 LSB. Xem hộp “Lưu ý khi đối chiếu giáo trình” ở trên."),
      ]),
    ),
  );

  // ===== 4. Ví dụ từng bước: thiết kế dải −10 V … +10 V =====
  const ssB = stepOf(CB);
  const bRow = (n) => {
    const o = bipolarOutput(n, CB);
    return { n, o, k: n - 128 };
  };
  const checkCodes = [0, 64, 128, 129, 192, 255].map(bRow);
  container.appendChild(
    section(
      "Ví dụ từng bước: thiết kế dải −10 V đến +10 V",
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("h3", { html: "Đề bài", style: { marginTop: 0 } }),
        p("Cho V<sub>REF+</sub> = 5 V. Cần DAC có điện áp ra từ <strong>−10 V</strong> (mã 0) đến <strong>+10 V trừ 1 LSB</strong> (mã 255), và 0 V ở mã giữa thang. Hãy chọn R14, R4, R<sub>F</sub>."),
        el("ol", { style: { lineHeight: "1.9" } }, [
          el("li", { html: "<strong>Chọn R4 theo R14.</strong> 0 V ở mã 10000000 đòi hỏi R4 = 2·R14. Chọn R14 = 5 kΩ ⇒ <strong>R4 = 10 kΩ</strong>.<br><span class='small text-3'>Vì sao hợp lệ: R14 chỉ cần cho I<sub>REF</sub> = 5 V/5 kΩ = " + A(mc1408Output(0, CB).iref) + ", một giá trị dễ tính; cái bắt buộc là tỉ lệ R4 = 2·R14.</span>" }),
          el("li", { html: "<strong>Chọn R<sub>F</sub> để mã 0 cho −10 V.</strong> Mã 0 cho −(R<sub>F</sub>/R4)·V<sub>REF+</sub> = −10 V ⇒ R<sub>F</sub> = 10 V × R4/V<sub>REF+</sub> = 10 × 10 kΩ / 5 = <strong>20 kΩ</strong>.<br><span class='small text-3'>Vì sao hợp lệ: ở mã 0, I<sub>O</sub> = 0 nên chỉ còn số hạng trừ; nó chỉ phụ thuộc R<sub>F</sub>, R4, V<sub>REF+</sub>.</span>" }),
          el("li", { html: "<strong>Tính bước nhảy:</strong> SS = R<sub>F</sub>·V<sub>REF+</sub>/(256·R14) = 20k × 5/(256 × 5k) = <strong>" + V(ssB, 6) + "</strong>.<br><span class='small text-3'>Vì sao hợp lệ: R4 = 2·R14 nên dạng gọn V<sub>a</sub> = (N − 128)·SS dùng được. Kiểm tra nhanh: 128·SS = " + V(128 * ssB) + ", đúng bằng độ lớn điện áp âm lớn nhất đã yêu cầu ✔.</span>" }),
          el("li", { html: "<strong>Kiểm tra bằng bảng</strong> (hãy tự dự đoán V<sub>a</sub> của từng mã trước khi mở bảng)." }),
        ]),
        el("details", {}, [
          el("summary", { text: "Mở bảng kiểm tra", style: { cursor: "pointer", fontWeight: "600" } }),
          el("div", { style: { overflowX: "auto", marginTop: "8px" } }, [
            el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
              el("thead", {}, [el("tr", {}, ["Mã", "N", "N − 128", "V<sub>a</sub>"].map((h) => el("th", { html: h })))]),
              el("tbody", {}, checkCodes.map(({ n, o, k }) =>
                el("tr", { style: { background: k < 0 ? COLORS.logic0Bg : k > 0 ? COLORS.logic1Bg : COLORS.successBg } }, [
                  el("td", { class: "mono", text: bin8(n) }),
                  el("td", { class: "mono", style: { textAlign: "right" }, text: String(n) }),
                  el("td", { class: "mono", style: { textAlign: "right" }, text: (k > 0 ? "+" : k < 0 ? "−" : "") + Math.abs(k) }),
                  el("td", { class: "mono", style: { textAlign: "right" }, text: V(o.va) }),
                ]))),
            ]),
          ]),
          p("<strong>Kiểm tra:</strong> mã 255 cho " + V(checkCodes[5].o.va, 7) + " = 10 V − SS: đúng yêu cầu “+10 V trừ 1 LSB”. Mã 64 và 192 cách 0 V đúng nửa dải (±5 V)."),
          p("<strong>Lỗi thường gặp:</strong> kỳ vọng mã 255 cho đúng +10 V. Không có mã nào cho +10 V; điểm đó cần N = 256."),
        ]),
        el("div", { class: "small text-2", style: { marginBottom: 0, marginTop: "8px" }, html: "<strong>Tự thử:</strong> trong thiết kế này, mã nào cho −2,5 V? Gợi ý: N − 128 = −2,5 / SS. <details style='display:inline'><summary style='display:inline;cursor:pointer'>Xem đáp án</summary> N − 128 = −2,5 / " + V(ssB, 6) + " = −32 ⇒ N = 96 = <span class='mono'>" + bin8(96) + "</span> (kiểm tra: " + V(bipolarOutput(96, CB).va) + ").</details>" }),
      ]),
      p("<span class='small text-2'>Mạch này có cùng tỉ lệ với Ví dụ 13-4 của giáo trình (R4 = 2·R14), chỉ khác điện trở R<sub>F</sub> nên dải là ±10 V thay vì ±12 V.</span>"),
      p("<strong>Tóm ý:</strong> thiết kế đi theo hai bước: R4 = 2·R14 để đặt 0 V ở giữa, rồi chọn R<sub>F</sub> để mã 0 cho đúng điện áp âm mong muốn."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa: dịch điểm 0 V",
      p("Bật tắt từng bit (hoặc kéo thanh trượt) để đổi mã N. Quan sát I<sub>O</sub> tăng theo mã, I<sub>S</sub> đứng yên, và V<sub>a</sub> đổi dấu đúng lúc I<sub>O</sub> vượt I<sub>S</sub>. Đường nét đứt là DAC đơn cực (không có R4)."),
      shiftWidget(),
      p("<span class='small text-2'><strong>Thử nghiệm gợi ý:</strong> (1) bật công tắc “Bỏ R4” và xem đường cong bị nâng lên; (2) đổi R4 thành 12 kΩ và đọc dòng “điểm 0 V ở N = …” (không nguyên!); (3) bấm “Đố tôi” và tìm mã bằng cách đọc dấu của V<sub>a</sub> trước.</span>"),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("dac-bipolar", [
      {
        prompt: "Với R4 = 2·R14, mã nào cho V<sub>a</sub> = 0 V?",
        options: [{ label: "00000000" }, { label: "01111111" }, { label: "10000000" }, { label: "11111111" }],
        answer: 2,
        hint: "0 V khi I<sub>O</sub> = I<sub>S</sub>.",
        explanation: "N = 128 (10000000) làm I<sub>O</sub> = I<sub>REF</sub>/2. Với R4 = 2·R14 thì I<sub>S</sub> cũng bằng I<sub>REF</sub>/2, nên I<sub>O</sub> = I<sub>S</sub> và V<sub>a</sub> = 0. Mã 01111111 (N = 127) chỉ kém 0 V một bước.",
      },
      {
        prompt: "V<sub>REF+</sub> = 5 V và R4 = 10 kΩ. Dòng bù I<sub>S</sub> bằng bao nhiêu?",
        options: [{ label: "0,25 mA" }, { label: "0,5 mA (500 µA)" }, { label: "1 mA" }, { label: "2 mA" }],
        answer: 1,
        hint: "I<sub>S</sub> = V<sub>REF+</sub> / R4.",
        explanation: "I<sub>S</sub> = 5 V / 10 kΩ = " + A(5 / 10000) + " = 0,5 mA. Đừng nhầm với R14.",
      },
      {
        prompt: "Mạch thiết kế ở mục 4 (−10 V … +9,92 V, SS = 0,078125 V). Mã 01000000 cho điện áp nào?",
        options: [{ label: "−10 V" }, { label: "−5 V" }, { label: "0 V" }, { label: "+5 V" }],
        answer: 1,
        hint: "V<sub>a</sub> = (N − 128)·SS với N = 64.",
        explanation: "(64 − 128) × 0,078125 = −64 × 0,078125 = " + V(bipolarOutput(64, CB).va) + ".",
      },
      {
        prompt: "Vì sao điện áp dương lớn nhất (+9,92 V) nhỏ hơn 10 V?",
        options: [
          { label: "Do op-amp bị bão hòa" },
          { label: "Do phía dương chỉ có 127 bước, còn phía âm có 128 bước" },
          { label: "Do sai số của R4" },
          { label: "Do V<sub>REF+</sub> quá nhỏ" },
        ],
        answer: 1,
        hint: "Đếm số mã ở hai phía của mã 128.",
        explanation: "Mã 255 chỉ cách mã 128 là 255 − 128 = 127 bước, trong khi mã 0 cách 128 bước. Nên V<sub>max</sub> = 10 V − 1 SS = " + V(bipolarOutput(255, CB).va) + ". Đây là cấu trúc của thang, không phải lỗi mạch.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  const E1 = { vref: 5, r14: 5000, r4: 10000, rf: 12000 };
  const E4 = { vref: 5, r14: 5000, r4: 12000, rf: 20000 };
  const e4z = bipolarZeroCode(E4.r14, E4.r4);
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "V<sub>REF+</sub> = 5 V, R14 = 5 kΩ, R4 = 10 kΩ, R<sub>F</sub> = 12 kΩ. Tính SS, rồi V<sub>a</sub> ở mã 00000000, 11111111 và 10100000.",
        ["R4 = 2·R14 nên dùng V<sub>a</sub> = (N − 128)·SS. Trước hết tính SS = R<sub>F</sub>·V<sub>REF+</sub>/(256·R14).", "10100000 = 160 ⇒ N − 128 = 32."],
        "SS = 12k × 5/(256 × 5k) = <strong>" + V(stepOf(E1), 6) + "</strong>. Mã 0: " + V(bipolarOutput(0, E1).va) + ". Mã 255: " + V(bipolarOutput(255, E1).va) + " (= 127·SS). Mã 10100000 (N = 160): 32·SS = " + V(bipolarOutput(160, E1).va) + ".",
      ),
      exercise(
        "Bài 2 (vận dụng thiết kế)",
        "Thiết kế dải −5 V đến (+5 V − 1 LSB) với V<sub>REF+</sub> = 5 V và R4 = 10 kΩ. Tìm R14, R<sub>F</sub>, SS và điện áp dương lớn nhất.",
        ["Điều kiện 0 V ở giữa thang cho biết R14 từ R4.", "Mã 0 phải cho −5 V: −(R<sub>F</sub>/R4)·V<sub>REF+</sub> = −5 V.", "Dương lớn nhất = 5 V − SS."],
        "R14 = R4/2 = <strong>5 kΩ</strong>. R<sub>F</sub> = 5 V × R4/V<sub>REF+</sub> = <strong>10 kΩ</strong>. SS = 10k × 5/(256 × 5k) = <strong>" + V(stepOf({ vref: 5, r14: 5000, rf: 10000 }), 7) + "</strong>. V<sub>max</sub> = 5 − SS = <strong>" + V(bipolarOutput(255, { vref: 5, r14: 5000, r4: 10000, rf: 10000 }).va, 8) + "</strong>.",
      ),
      exercise(
        "Bài 3 (vận dụng ngược)",
        "Trong mạch ở mục 4 (−10 V … +9,92 V), tìm mã cho V<sub>a</sub> = +7,5 V.",
        ["Từ V<sub>a</sub> = (N − 128)·SS, suy ra N = 128 + V<sub>a</sub>/SS.", "7,5 / 0,078125 = 96."],
        "N − 128 = 7,5 / 0,078125 = 96 ⇒ N = <strong>224 = " + bin8(224) + "</strong>. Kiểm tra: " + V(bipolarOutput(224, CB).va) + " ✔.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Một bạn lắp nhầm R4 = 12 kΩ (thay vì 10 kΩ) trong khi R14 = 5 kΩ, R<sub>F</sub> = 20 kΩ. Điều gì xảy ra với điểm 0 V? Dải âm và dương còn cân đối không?",
        ["Điểm 0 V khi I<sub>O</sub> = I<sub>S</sub>, tức N = 256·R14/R4.", "Tính 256 × 5/12, rồi thử hai mã ở hai bên con số đó."],
        "Điểm 0 V dời xuống N = 256 × 5/12 ≈ " + formatSI(e4z, "", 5) + ". Không có mã nguyên nào cho đúng 0 V: mã 106 cho " + V(bipolarOutput(106, E4).va, 4) + ", mã 107 cho " + V(bipolarOutput(107, E4).va, 4) + ". Dải trở thành " + V(bipolarOutput(0, E4).va, 3) + " … " + V(bipolarOutput(255, E4).va, 4) + ", lệch hẳn về phía dương nên không còn cân đối. Vì vậy phải giữ R4 = 2·R14 (thực tế người ta dùng biến trở để chỉnh cho đúng).",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Điện trở R4 cấp <strong>dòng bù I<sub>S</sub> = V<sub>REF+</sub>/R4</strong> không đổi, trừ bớt khỏi I<sub>O</sub> và dịch cả đặc tuyến xuống.",
        "<span class='mono'>V<sub>a</sub> = (I<sub>O</sub> − I<sub>S</sub>)·R<sub>F</sub></span>; với R4 = 2·R14 thì <span class='mono'>V<sub>a</sub> = (N − 128)·SS</span>, SS = R<sub>F</sub>·V<sub>REF+</sub>/(256·R14).",
        "Mã <span class='mono'>10000000</span> ứng với 0 V (mã nhị phân lệch; đảo MSB của số bù 2 để có mã này). Điện áp dương lớn nhất kém độ lớn điện áp âm lớn nhất đúng <strong>1 LSB</strong>, không phải 2 LSB như giáo trình ghi.",
        "<strong>Ví dụ thực tế:</strong> âm thanh 8 bit với 128 = im lặng cần DAC lưỡng cực để màng loa dao động cả hai chiều.",
        "Bài tiếp theo: đánh giá chất lượng DAC qua các thông số và sai số (độ phân giải, độ chính xác, thời gian thiết lập, lỗi lệch, lỗi độ lợi).",
      ]),
    ),
  );

}

// ============================================================================
// Helpers
// ============================================================================

// Worked-example card: Đề -> từng bước (kèm "vì sao hợp lệ") -> kết quả/kiểm tra/lỗi trong <details>.
function exampleCard(title, { given, steps, result, check, mistake, tryIt }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html: "<strong>Đề:</strong> " + given }),
    el("div", { style: { overflowX: "auto" } }, [
      el(
        "ol",
        { style: { lineHeight: "1.7", paddingLeft: "20px" } },
        steps.map(([a, b]) => el("li", { html: a + "<br><span class='small text-3'>Vì sao hợp lệ: " + b + "</span>" })),
      ),
    ]),
    el("details", {}, [
      el("summary", { text: "Xem kết quả và kiểm tra", style: { cursor: "pointer", fontWeight: "600" } }),
      el("p", { html: "<strong>Kết quả:</strong> " + result }),
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
      ...(tryIt ? [el("p", { html: "<strong>Tự thử:</strong> " + tryIt })] : []),
    ]),
  ]);
}

// --- SVG helpers (chỉ dùng cho hình mạch của bài này) ---
function sv(tag, attrs, parent) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}
function wire(svg, pts) {
  sv("polyline", { points: pts.map((q) => q.join(",")).join(" "), fill: "none", stroke: COLORS.text, "stroke-width": 2, "stroke-linejoin": "round" }, svg);
}
// Mũi tên nhỏ tại (x, y) chỉ theo hướng "left" | "right" | "up" | "down".
function arrowHead(svg, x, y, dir, color) {
  const d = { left: `M${x + 6} ${y - 5} L${x - 6} ${y} L${x + 6} ${y + 5} Z`, right: `M${x - 6} ${y - 5} L${x + 6} ${y} L${x - 6} ${y + 5} Z`, down: `M${x - 5} ${y - 6} L${x} ${y + 6} L${x + 5} ${y - 6} Z`, up: `M${x - 5} ${y + 6} L${x} ${y - 6} L${x + 5} ${y + 6} Z` }[dir];
  sv("path", { d, fill: color, stroke: "none" }, svg);
}

// Sơ đồ: MC1408 hút I_O; R4 cấp I_S; R_F mang I_F = I_O - I_S; op-amp cho V_a.
function circuitDiagram() {
  const svg = sv("svg", { viewBox: "0 0 520 250", role: "img", "aria-label": "Sơ đồ MC1408 với R4 cấp dòng bù I_S và op-amp đổi dòng thành áp" });
  svg.style.width = "100%";
  svg.style.maxHeight = "300px";
  // IC và R14
  drawSource(svg, 70, 40, "V<sub>REF+</sub>");
  drawResistor(svg, 70, 40, 70, 90, "R14");
  drawBlock(svg, 10, 90, 120, 70, "MC1408\nDAC 8 bit\nmã N", { fill: COLORS.sky });
  // I_O: từ nút đi vào chân I_O của IC
  wire(svg, [[130, 125], [240, 125]]);
  arrowHead(svg, 175, 125, "left", COLORS.logic1);
  svgText(svg, 175, 115, "I<sub>O</sub>", { size: 12, fill: COLORS.peachDeep, weight: "700" });
  // R4 và I_S
  drawSource(svg, 240, 40, "V<sub>REF+</sub>");
  drawResistor(svg, 240, 40, 240, 100, "R4");
  wire(svg, [[240, 100], [240, 125]]);
  arrowHead(svg, 240, 112, "down", COLORS.lavenderDeep);
  svgText(svg, 254, 114, "I<sub>S</sub>", { size: 12, anchor: "start", fill: COLORS.lavenderDeep, weight: "700" });
  // nút -> ngõ vào (−) của op-amp
  wire(svg, [[240, 125], [298, 125]]);
  sv("circle", { cx: 240, cy: 125, r: 4, fill: COLORS.text }, svg);
  svgText(svg, 230, 146, "nút (đất ảo, 0 V)", { size: 10, anchor: "end", fill: COLORS.text3 });
  drawOpAmp(svg, 340, 140, { size: 60 });
  wire(svg, [[298, 155], [298, 172]]);
  drawGround(svg, 298, 172);
  // R_F và ngõ ra
  wire(svg, [[240, 125], [240, 215]]);
  drawResistor(svg, 240, 215, 450, 215, "R<sub>F</sub>");
  wire(svg, [[450, 215], [450, 140], [382, 140]]);
  arrowHead(svg, 400, 215, "left", COLORS.skyDeep);
  svgText(svg, 400, 238, "I<sub>F</sub> = I<sub>O</sub> − I<sub>S</sub>", { size: 12, fill: COLORS.skyDeep, weight: "700" });
  wire(svg, [[450, 140], [470, 140]]);
  svgText(svg, 476, 144, "V<sub>a</sub>", { size: 14, anchor: "start", fill: COLORS.text, weight: "700" });
  return el("div", { class: "card", style: { padding: "12px" } }, [svg]);
}

// Bảng mã -> N -> N-128 -> V_a (mạch CA, R4 = 2·R14).
function codeTable() {
  const ss = stepOf(CA);
  const rows = [
    [0, "−128·SS", "âm lớn nhất"],
    [127, "−1·SS", "ngay dưới 0 V"],
    [128, "0", "0 V (giữa thang)"],
    [129, "+1·SS", "ngay trên 0 V"],
    [255, "+127·SS", "dương lớn nhất"],
  ];
  const th = ["Mã", "N", "N − 128", "V<sub>a</sub> theo SS", "V<sub>a</sub> (SS = " + V(ss) + ")", "Ghi chú"];
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, th.map((h) => el("th", { html: h })))]),
      el("tbody", {}, rows.map(([n, sym, note]) => {
        const va = bipolarOutput(n, CA).va;
        const bg = n < 128 ? COLORS.logic0Bg : n > 128 ? COLORS.logic1Bg : COLORS.successBg;
        return el("tr", { style: { background: bg } }, [
          el("td", { class: "mono", text: bin8(n) }),
          el("td", { class: "mono", style: { textAlign: "right" }, text: String(n) }),
          el("td", { class: "mono", style: { textAlign: "right" }, text: (n - 128 > 0 ? "+" : n - 128 < 0 ? "−" : "") + Math.abs(n - 128) }),
          el("td", { class: "mono", text: sym }),
          el("td", { class: "mono", style: { textAlign: "right" }, text: V(va) }),
          el("td", { class: "small", text: note }),
        ]);
      })),
    ]),
  ]);
}

function pitfall(title, html) {
  return el("div", { class: "card card-soft-peach" }, [el("h3", { text: title, style: { marginTop: 0 } }), el("p", { html })]);
}

// Hộp "Lưu ý khi đối chiếu giáo trình": 2LSB, R14/R4, và dấu của V_a.
function lecturerNote() {
  const T = { vref: 5, r14: 5000, r4: 10000, rf: 24000 }; // số liệu Ví dụ 13-4 của giáo trình
  const lo = bipolarOutput(0, T).va;
  const hi = bipolarOutput(255, T).va;
  const ss = stepOf(T);
  return (
    "ở mục II.5 của chương 13, giáo trình viết rằng điện áp dương lớn nhất nhỏ hơn độ lớn điện áp âm lớn nhất “2 LSB”, và ở một bước thế số có chỗ viết R14 trong khi theo mạch phải là R4. " +
    "Hai chỗ này nhiều khả năng là lỗi in: chính Ví dụ 13-4 của giáo trình (R14 = 5 kΩ, R4 = 10 kΩ, R<sub>F</sub> = 24 kΩ) cho SS = " + V(ss) + ", V<sub>a</sub> từ " + V(lo) + " đến " + V(hi) +
    ", tức độ chênh " + V(-lo - hi) + " = <strong>1 SS = 1 LSB</strong>. Bài này dạy theo 1 LSB. " +
    "<br><span class='small'>Về dấu: bài này vẽ chiều dòng theo mạch có op-amp (IC hút I<sub>O</sub>, I<sub>S</sub> cấp từ R4, V<sub>a</sub> = (I<sub>O</sub> − I<sub>S</sub>)·R<sub>F</sub>). Sơ đồ ở một số tài liệu có thể vẽ chiều dòng hoặc cực tính khác; nếu tự lắp mạch thật, hãy đối chiếu datasheet của MC1408.</span>"
  );
}

// "Ví dụ thực tế": mẫu âm thanh 8 bit không dấu, 128 = im lặng.
function realWorldCard() {
  const samples = [];
  for (let k = 0; k < 8; k++) {
    const n = Math.round(128 + 127 * Math.sin((2 * Math.PI * k) / 8));
    samples.push([n, bipolarOutput(n, CB).va]);
  }
  const hdr = ["Mẫu", ...samples.map((_, i) => String(i))];
  const cell = (t, extra = {}) => el("td", { class: "mono", style: { textAlign: "center", fontSize: "13px", ...extra }, text: t });
  return el("div", { class: "card card-soft-mint", style: { padding: "14px", marginTop: "12px" } }, [
    el("h3", { text: "Ví dụ thực tế: phát âm thanh 8 bit ra loa", style: { marginTop: 0 } }),
    p("Âm thanh số 8 bit (ví dụ tệp WAV 8 bit) thường lưu mỗi mẫu là một số <strong>không dấu 0…255, và 128 nghĩa là im lặng</strong>: đúng là mã nhị phân lệch. Khi phát ra loa, DAC lưỡng cực biến 128 thành 0 V, mã nhỏ hơn thành điện áp âm (màng loa kéo vào), mã lớn hơn thành điện áp dương (màng loa đẩy ra)."),
    p("Giả sử DAC dùng đúng mạch sẽ thiết kế ở mục 4 (V<sub>REF+</sub> = 5 V, R14 = 5 kΩ, R4 = 10 kΩ, R<sub>F</sub> = 20 kΩ, SS = " + V(stepOf(CB)) + "). Tám mẫu của một chu kỳ sóng sin cho:"),
    el("div", { style: { overflowX: "auto" } }, [
      el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto" } }, [
        el("thead", {}, [el("tr", {}, hdr.map((h) => el("th", { text: h })))]),
        el("tbody", {}, [
          el("tr", {}, [el("th", { text: "Mã N" }), ...samples.map(([n]) => cell(String(n)))]),
          el("tr", {}, [el("th", { text: "V" + "ₐ" }), ...samples.map(([, v]) => cell(V(v), { background: v < 0 ? COLORS.logic0Bg : v > 0 ? COLORS.logic1Bg : COLORS.successBg }))]),
        ]),
      ]),
    ]),
    p("Nếu dùng DAC đơn cực, mã 128 sẽ ra khoảng " + V(mc1408Output(128, { vref: CB.vref, r14: CB.r14, rf: CB.rf }).va) + " (một điện áp một chiều cố định), nên màng loa luôn bị đẩy lệch về một phía kể cả lúc im lặng, và phải thêm linh kiện để chặn thành phần một chiều đó."),
    el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Hãy thử:</strong> ở mô phỏng mục 5, đặt mã N = " + samples[5][0] + ". V<sub>a</sub> là bao nhiêu? (Đáp án: " + V(samples[5][1]) + ".)" }),
  ]);
}

// ============================================================================
// Widget "Dịch điểm 0 V"
// ============================================================================
function shiftWidget() {
  const st = { n: 64, vref: 5, r14: 5000, r4: 10000, rf: 20000, withR4: true, target: null };
  const root = el("div", { class: "card", style: { padding: "14px" } });

  // --- bộ chọn thông số ---
  const sel = (key, values, fmt) => {
    const s = el("select", { onchange: () => { st[key] = Number(s.value); update(); }, style: { padding: "4px 6px" } },
      values.map((v) => el("option", { value: String(v), text: fmt(v) })));
    s.value = String(st[key]);
    return s;
  };
  const field = (label, node) => el("label", { class: "small", style: { display: "flex", flexDirection: "column", gap: "2px" } }, [el("span", { html: label }), node]);
  const cb = el("input", { type: "checkbox", onchange: () => { st.withR4 = !cb.checked; update(); } });
  const params = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "flex-end", marginBottom: "10px" } }, [
    field("V<sub>REF+</sub>", sel("vref", [4, 5, 8, 10], (v) => formatSI(v, "V"))),
    field("R14", sel("r14", [2000, 4000, 5000, 10000], R)),
    field("R4", sel("r4", [5000, 8000, 10000, 12000, 20000], R)),
    field("R<sub>F</sub>", sel("rf", [5000, 10000, 12000, 16000, 20000, 24000], R)),
    el("label", { class: "small", style: { display: "flex", gap: "6px", alignItems: "center", paddingBottom: "4px" } }, [cb, el("span", { text: "Bỏ R4 (DAC đơn cực)" })]),
  ]);

  // --- mã N: 8 nút bit + thanh trượt ---
  const bitBtns = [];
  const bitRow = el("div", { style: { display: "flex", gap: "3px", justifyContent: "center", flexWrap: "wrap" } });
  for (let i = 7; i >= 0; i--) {
    const b = el("button", { type: "button", class: "btn btn-outline btn-sm mono", style: { minWidth: "34px", padding: "4px 0" }, onclick: () => { st.n ^= 1 << i; update(); } });
    bitBtns[i] = b;
    bitRow.appendChild(el("div", { style: { textAlign: "center" } }, [el("div", { class: "small text-3", html: "b" + i }), b]));
  }
  const slider = el("input", { type: "range", min: "0", max: "255", step: "1", value: String(st.n), style: { width: "100%" }, oninput: () => { st.n = Number(slider.value); update(); } });
  const nLabel = el("div", { class: "mono", style: { textAlign: "center", fontWeight: "700", margin: "6px 0" } });

  // --- vùng hiển thị ---
  const readout = el("div", { class: "grid grid-2", style: { gap: "8px", marginTop: "8px" } });
  const bars = el("div", { style: { marginTop: "8px" } });
  const status = el("div", { class: "alert alert-info", style: { marginTop: "8px" } });
  const plotBox = el("div", { style: { marginTop: "8px" } });

  // --- đố vui ---
  const targetLine = el("div", { class: "small", style: { marginTop: "6px" } });
  const quizMsg = el("div", { class: "small", style: { marginTop: "4px" } });
  const quizBox = el("div", { style: { marginTop: "10px", display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" } }, [
    el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Đố tôi", onclick: () => {
      const n = 20 + Math.floor(Math.random() * 216);
      st.target = { va: calc(n).va, code: n };
      st.n = 128;
      quizMsg.textContent = "";
      update();
    } }),
    el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Kiểm tra mã hiện tại", onclick: () => {
      if (!st.target) { quizMsg.textContent = "Bấm “Đố tôi” trước."; return; }
      const cur = calc(st.n).va;
      const tol = Math.abs(unitStep()) / 2 + 1e-12;
      if (Math.abs(cur - st.target.va) <= tol) quizMsg.innerHTML = "<strong>Đúng rồi!</strong> Mã " + bin8(st.n) + " cho " + V(cur) + ".";
      else quizMsg.innerHTML = "Chưa đúng: mã " + bin8(st.n) + " cho " + V(cur) + ", " + (cur < st.target.va ? "thấp" : "cao") + " hơn mục tiêu. Đổi mã rồi thử lại.";
    } }),
  ]);

  root.append(params, bitRow, el("div", { style: { marginTop: "6px" } }, [slider]), nLabel, readout, bars, status, plotBox, quizBox, targetLine, quizMsg);

  function calc(n) {
    if (st.withR4) return bipolarOutput(n, { vref: st.vref, r14: st.r14, r4: st.r4, rf: st.rf });
    const o = mc1408Output(n, { vref: st.vref, r14: st.r14, rf: st.rf });
    return { io: o.io, is: 0, va: o.va };
  }
  // bước nhảy điện áp ứng với 1 mã
  function unitStep() {
    return (st.rf * st.vref) / (256 * st.r14);
  }

  function update() {
    const n = st.n;
    const o = calc(n);
    const ss = unitStep();
    slider.value = String(n);
    bitBtns.forEach((b, i) => {
      const on = ((n >> i) & 1) === 1;
      b.textContent = on ? "1" : "0";
      b.style.background = on ? COLORS.logic1Bg : COLORS.logic0Bg;
      b.style.borderColor = on ? COLORS.logic1 : COLORS.logic0;
    });
    nLabel.textContent = "N = " + n + "  (" + bin8(n) + ")";

    // số liệu
    const cell = (label, value, color) => el("div", { class: "card", style: { padding: "8px 10px", background: color || COLORS.surface2 } }, [
      el("div", { class: "small text-2", html: label }),
      el("div", { class: "mono", style: { fontWeight: "700" }, text: value }),
    ]);
    clear(readout);
    readout.append(
      cell("I<sub>O</sub> (IC hút)", A(o.io, 3), COLORS.logic1Bg),
      cell("I<sub>S</sub> (R4 cấp)", st.withR4 ? A(o.is, 3) : "0 A (không có R4)", COLORS.lavender),
      cell("I<sub>F</sub> = I<sub>O</sub> − I<sub>S</sub>", A(o.io - o.is, 3), COLORS.logic0Bg),
      cell("V<sub>a</sub> = I<sub>F</sub>·R<sub>F</sub>", V(o.va, 6), o.va < -1e-12 ? COLORS.logic0Bg : o.va > 1e-12 ? COLORS.logic1Bg : COLORS.successBg),
    );

    // thanh dòng
    const iMax = Math.max(mc1408Output(255, { vref: st.vref, r14: st.r14 }).io, st.vref / st.r4) || 1;
    const bar = (label, val, color) => el("div", { style: { display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" } }, [
      el("div", { class: "small mono", style: { width: "34px" }, html: label }),
      el("div", { style: { flex: "1", background: COLORS.surface2, borderRadius: "6px", height: "16px", overflow: "hidden" } }, [
        el("div", { style: { width: Math.min(100, (val / iMax) * 100) + "%", height: "100%", background: color } }),
      ]),
    ]);
    clear(bars);
    bars.append(bar("I<sub>O</sub>", o.io, COLORS.logic1), bar("I<sub>S</sub>", o.is, COLORS.lavenderDeep));

    // trạng thái + điểm 0 V
    let msg;
    if (!st.withR4) {
      msg = "Không có R4: không có dòng bù, V<sub>a</sub> chỉ có thể từ 0 V đến " + V(dacFullScale(8, ss)) + " (đơn cực).";
    } else {
      const z = bipolarZeroCode(st.r14, st.r4);
      const zs = formatSI(z, "", 5);
      const where = z >= 0 && z <= 255 ? (Number.isInteger(z) ? zs + " (" + bin8(z) + ")" : "≈ " + zs + ", không phải số nguyên nên không có mã nào cho đúng 0 V") : zs + ", nằm ngoài thang 0…255 nên DAC không có điểm 0 V";
      const side = o.io > o.is + 1e-15 ? "I<sub>O</sub> &gt; I<sub>S</sub> ⇒ V<sub>a</sub> dương" : o.io < o.is - 1e-15 ? "I<sub>O</sub> &lt; I<sub>S</sub> ⇒ V<sub>a</sub> âm" : "I<sub>O</sub> = I<sub>S</sub> ⇒ V<sub>a</sub> = 0 V";
      msg = side + ". Điểm 0 V ở N = 256·R14/R4 = " + where + ".";
    }
    status.innerHTML = msg;

    // đồ thị
    const pts = [];
    const ideal = [];
    for (let k = 0; k < 256; k++) {
      pts.push({ x: k, y: calc(k).va });
      ideal.push({ x: k, y: mc1408Output(k, { vref: st.vref, r14: st.r14, rf: st.rf }).va });
    }
    const ys = pts.map((q) => q.y).concat(ideal.map((q) => q.y));
    const yMin = Math.min(0, ...ys) * 1.08;
    const yMax = Math.max(0, ...ys) * 1.08;
    const svg = sv("svg", { viewBox: "0 0 520 270", role: "img", "aria-label": "Đồ thị V_a theo mã N" });
    svg.style.width = "100%";
    svg.style.maxHeight = "320px";
    const g = staircasePlot(svg, pts, {
      width: 520, height: 270, mode: "line", ideal: st.withR4 ? ideal : undefined,
      xMin: 0, xMax: 255, yMin, yMax, highlight: n,
      refLines: [{ v: 0, label: "0 V", color: COLORS.text3 }],
      xTicks: 8, yTicks: 6, xLabel: "mã N", yLabel: "Vₐ", margin: { l: 58, r: 14, t: 10, b: 34 },
    });
    // tô vùng âm / dương, kẻ vạch tại mã hiện tại
    const y0 = g.Y(0);
    const { plot } = g;
    if (yMin < 0) sv("rect", { x: plot.x, y: y0, width: plot.w, height: plot.y + plot.h - y0, fill: COLORS.logic0, "fill-opacity": 0.12, "pointer-events": "none" }, svg);
    if (yMax > 0) sv("rect", { x: plot.x, y: plot.y, width: plot.w, height: y0 - plot.y, fill: COLORS.logic1, "fill-opacity": 0.12, "pointer-events": "none" }, svg);
    sv("line", { x1: g.X(n), x2: g.X(n), y1: plot.y, y2: plot.y + plot.h, stroke: COLORS.text3, "stroke-width": 1, "stroke-dasharray": "3 3" }, svg);
    if (st.withR4) {
      const z = bipolarZeroCode(st.r14, st.r4);
      if (z >= 0 && z <= 255) sv("circle", { cx: g.X(z), cy: y0, r: 4, fill: COLORS.success, stroke: COLORS.surface, "stroke-width": 1.5 }, svg);
    }
    clear(plotBox);
    plotBox.append(svg, el("div", { class: "small text-3", style: { textAlign: "center" }, html: "Nét liền: V<sub>a</sub> của mạch. Nét đứt: DAC đơn cực. Chấm xanh lá: điểm 0 V. Vùng xanh = âm, vùng cam = dương." }));

    // đố vui
    targetLine.innerHTML = st.target ? "Mục tiêu: tìm mã cho V<sub>a</sub> ≈ <strong>" + V(st.target.va) + "</strong> (sai lệch dưới nửa bước). Đặt mã rồi bấm “Kiểm tra”." : "";
  }

  update();
  return root;
}

