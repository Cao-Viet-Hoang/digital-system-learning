// Lesson 100: Thông số của DAC và các loại sai số (C13-L6).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { formatSI } from "../utils/units.js";
import { dacTransfer, isMonotonic, monotonicBreaks, staircasePlot } from "../utils/dac-adc.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const VT = "V<sub>thang</sub>";

export default {
  id: "dac-specs",
  order: 100,
  title: "Thông số của DAC và các loại sai số",
  subtitle: "Độ phân giải, độ chính xác, thời gian thiết lập, lỗi lệch, lỗi độ lợi, lỗi tuyến tính.",
  objective:
    "Tính 1 LSB và điện áp ra lý tưởng từ mã hex; tính lỗi lệch (OE) và lỗi độ lợi (GE) theo LSB và theo % thang; giải thích độ chính xác tương đối ±½ LSB và thời gian thiết lập; nhận diện lỗi tuyến tính/không đơn điệu từ đồ thị hoặc bảng đo.",
  render,
};

// Decimal comma for plain numbers (units.js only formats numbers that carry an SI unit).
function dec(x, digits = 2) {
  return String(Number(x.toFixed(digits))).replace(".", ",").replace("-", "−");
}

// Card for one worked example: question, numbered steps with the reason, result/check hidden until opened.
// `variant` = { q, a }: a small variation to try (answer behind a <details>).
function exampleCard(title, { given, steps, result, check, mistake, variant }) {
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
    variant
      ? el("div", { style: { marginTop: "8px" } }, [
          el("p", { style: { margin: "0 0 4px" }, html: "<strong>Tự thử (dự đoán trước):</strong> " + variant.q }),
          el("details", {}, [
            el("summary", { class: "small", text: "Xem đáp án biến thể", style: { cursor: "pointer", color: COLORS.text2 } }),
            el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: variant.a }),
          ]),
        ])
      : null,
  ]);
}

// Real-world card ("Ví dụ thực tế: ...").
function realWorldCard(title, bodyHtml, tryHtml) {
  return el("div", { class: "card card-soft-butter", style: { padding: "14px", marginTop: "12px" } }, [
    el("h3", { html: "Ví dụ thực tế: " + title, style: { marginTop: 0 } }),
    el("div", { html: bodyHtml }),
    tryHtml ? el("p", { class: "small text-2", style: { marginBottom: 0 }, html: tryHtml }) : null,
  ]);
}

function warnBox(title, html) {
  return el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
    el("strong", { html: title + " " }),
    el("span", { html }),
  ]);
}

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      p("Sau bài này, bạn có thể:"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Tính</strong> 1 LSB và điện áp ra lý tưởng khi biết dải của DAC và mã vào (kể cả mã viết dạng hex)." }),
        el("li", { html: "<strong>Tính</strong> lỗi lệch và lỗi độ lợi theo đơn vị LSB và theo phần trăm thang." }),
        el("li", { html: "<strong>Giải thích</strong> độ chính xác tương đối ±½ LSB và vì sao thời gian thiết lập giới hạn tốc độ cập nhật." }),
        el("li", { html: "<strong>Nhận diện</strong> lỗi lệch, lỗi độ lợi, lỗi tuyến tính (không đơn điệu) từ đồ thị hoặc bảng đo." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại kiến thức của hai bài trước về DAC: bước nhảy SS (điện áp ứng với 1 LSB), toàn giai FS (điện áp ra lớn nhất) và trọng số của từng bit.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Hai DAC cùng 8 bit, cái nào tốt hơn?",
      p("Bạn mua hai DAC 8 bit cùng giá. Bạn cho mỗi con mã <span class='mono'>00h</span> (tất cả các bit bằng 0) và đo ngõ ra:"),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card", style: { padding: "12px", textAlign: "center" } }, [
          el("div", { class: "small text-2", text: "DAC thứ nhất" }),
          el("div", { class: "mono", style: { fontSize: "22px", fontWeight: "700" }, text: formatSI(0.015, "V") }),
        ]),
        el("div", { class: "card", style: { padding: "12px", textAlign: "center" } }, [
          el("div", { class: "small text-2", text: "DAC thứ hai" }),
          el("div", { class: "mono", style: { fontSize: "22px", fontWeight: "700" }, text: formatSI(0, "V") }),
        ]),
      ]),
      p("DAC thứ hai ra đúng 0 V, còn DAC thứ nhất lệch 15 mV. Vậy DAC thứ hai tốt hơn? Chưa chắc. 15 mV nhiều hay ít còn tuỳ <em>mỗi bước của DAC lớn cỡ nào</em>:"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Nếu DAC có dải 10 V, một bước nhảy khoảng 39 mV. Lệch 15 mV chưa tới nửa bước." }),
        el("li", { html: "Nếu DAC có dải 0,5 V, một bước nhảy khoảng 1,95 mV. Lệch 15 mV là gần 8 bước, rất nặng." }),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
        el("strong", { text: "Ví von: " }),
        el("span", { html: "đo chiều dài bằng thước kẻ. Lệch 1 mm trên thước chia vạch 1 cm là chuyện nhỏ; lệch 1 mm trên thước chia vạch 0,5 mm là sai hai vạch. Muốn nói “sai nhiều hay ít” ta phải đo sai số <em>bằng đơn vị là một vạch chia nhỏ nhất</em>. (Chỗ ví von khác thực tế: thước có vạch ở mọi nơi, còn DAC chỉ có đúng 2ⁿ mức rời rạc.)" }),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Ý tưởng của bài: " }),
        el("span", { html: "mọi sai số của DAC đều được quy về <strong>LSB</strong>, tức “một vạch chia” của DAC. Từ đó ta so sánh được các DAC khác nhau và biết lỗi nào đáng lo." }),
      ]),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi",

      // ---- 3.1 Thang và LSB
      el("h3", { text: "Thang đo, LSB và độ phân giải" }),
      p("<strong>1 LSB</strong> (đơn vị điện áp) là điện áp chênh nhau giữa hai mã liên tiếp. Nó chính là bước nhảy SS mà bạn đã học, nhưng ta dùng nó làm “vạch chia” để đo sai số."),
      p("Để tính được LSB và phần trăm sai số, ta cần một con số làm <strong>thang</strong>. Bài này dùng quy ước sau (giống cách giáo trình ghi dải của DAC):"),
      el("div", { class: "card mono", style: { padding: "14px", lineHeight: "2", fontSize: "16px", textAlign: "center" } }, [
        el("div", { html: "dải của DAC: 0 … (" + VT + " − 1 LSB)" }),
        el("div", { html: "1 LSB = " + VT + " / 2<sup>n</sup>" }),
        el("div", { html: "điện áp ra lý tưởng: V = N × 1 LSB" }),
      ]),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>n</strong>: số bit của DAC. <strong>N</strong>: giá trị thập phân của mã vào." }),
        el("li", { html: "<strong>" + VT + "</strong> (đọc “V thang”): <em>dải danh định</em>, bằng đúng 2ⁿ vạch chia. Mã lớn nhất chỉ đạt N = 2ⁿ − 1, nên DAC không bao giờ tới hẳn " + VT + "; nó dừng ở " + VT + " − 1 LSB." }),
        el("li", { html: "<strong>% thang</strong>: sai số chia cho " + VT + ", nhân 100 %." }),
      ]),
      warnBox("Hai nghĩa của “FS”, đừng nhầm:", "ở bài về trọng số bit, <strong>FS</strong> (toàn giai) là điện áp ra <em>lớn nhất</em> = (2ⁿ − 1)·SS. Còn khi nói “sai số … % FS” trong datasheet, người ta thường chia cho dải danh định 2ⁿ·SS. Để khỏi lẫn, bài này gọi dải danh định là <strong>" + VT + "</strong> và giữ nguyên FS = " + VT + " − 1 LSB. Hai con số chỉ khác nhau đúng 1 LSB."),
      exampleCard("Ví dụ minh hoạ 1: từ dải của DAC suy ra LSB và FS", {
        given: "DAC 4 bit có dải 0 … (6,4 V − 1 LSB). Tìm " + VT + ", 1 LSB và FS.",
        steps: [
          ["Đọc dải: vế phải là “" + VT + " − 1 LSB” với " + VT + " = 6,4 V.", "Đây đúng là quy ước của bài: số đứng trước “− 1 LSB” chính là " + VT + "."],
          ["1 LSB = 6,4 V / 2⁴ = 6,4 V / 16 = 0,4 V.", "Dải danh định chứa 2ⁿ = 16 vạch chia bằng nhau."],
          ["FS = " + VT + " − 1 LSB = 6,4 − 0,4 = 6,0 V.", "Mã lớn nhất là 1111 (N = 15) nên FS = 15 × 0,4 V cũng bằng 6,0 V."],
        ],
        result: "1 LSB = 0,4 V; FS = 6,0 V; " + VT + " = 6,4 V.",
        check: "15 × 0,4 V = 6,0 V khớp với 6,4 V − 0,4 V. Ngược lại, nếu chia FS cho (2ⁿ − 1): 6,0 V / 15 = 0,4 V, cùng một LSB.",
        mistake: "Lấy 1 LSB = 6,4 V / 15 = 0,427 V là sai: 6,4 V là " + VT + " nên phải chia cho 2ⁿ = 16, không phải 2ⁿ − 1.",
        variant: {
          q: "DAC 3 bit có dải 0 … (4 V − 1 LSB). Tìm 1 LSB và FS.",
          a: "1 LSB = 4 V / 8 = 0,5 V; FS = 4 − 0,5 = 3,5 V (= 7 × 0,5 V).",
        },
      }),
      p("<strong>Độ phân giải</strong> cho biết DAC chia dải ra mịn đến đâu: tính bằng <strong>1 LSB (V)</strong>, hoặc bằng phần trăm thang 100 % / 2ⁿ. Với DAC 8 bit: 100 % / 256 = 0,390625 %."),
      p("<span class='small text-2'>Chú ý: ở bài trước ta từng viết độ phân giải là 100 % / (2ⁿ − 1) vì khi đó chia cho FS. Chia cho " + VT + " cho 100 % / 2ⁿ. Hai số sát nhau (0,392 % và 0,391 % với 8 bit) vì chỉ khác nhau đúng 1 LSB ở mẫu số.</span>"),
      exampleCard("Ví dụ minh hoạ 2: mã hex sang điện áp", {
        given: "DAC 8 bit có dải 0 … (2,56 V − 1 LSB). Tìm 1 LSB, rồi điện áp ra lý tưởng của hai mã liên tiếp 7Fh và 80h.",
        steps: [
          ["1 LSB = 2,56 V / 2⁸ = 2,56 V / 256 = 10 mV.", "Chia dải danh định cho số mức 2ⁿ."],
          ["Đổi hex sang thập phân: 7Fh = 7 × 16 + 15 = 127; 80h = 8 × 16 + 0 = 128.", "Mỗi chữ số hex nặng gấp 16 lần chữ số bên phải nó; F = 15."],
          ["V(7Fh) = 127 × 10 mV = 1,27 V; V(80h) = 128 × 10 mV = 1,28 V.", "V = N × 1 LSB."],
          ["Độ phân giải theo phần trăm: 10 mV / 2,56 V = 0,390625 %.", "Một bước chia cho thang."],
        ],
        result: "1 LSB = 10 mV; V(7Fh) = 1,27 V; V(80h) = 1,28 V; độ phân giải 0,390625 %.",
        check: "Hai mã liên tiếp lệch nhau 1,28 − 1,27 = 0,01 V = 1 LSB, đúng định nghĩa. Và 100 % / 256 = 0,390625 % khớp phép chia ở bước 4.",
        mistake: "Đọc 7Fh thành 7 + 15 = 22 là sai: hex là hệ cơ số 16, chữ số đầu phải nhân 16.",
        variant: {
          q: "Cùng DAC này, mã C8h cho điện áp bao nhiêu?",
          a: "C8h = 12 × 16 + 8 = 200 ⇒ V = 200 × 10 mV = 2,00 V.",
        },
      }),
      p("<strong>Tóm ý:</strong> biết dải (" + VT + ") và số bit n là tính được 1 LSB, và mọi điện áp ra lý tưởng là bội số của 1 LSB."),

      // ---- 3.2 Độ chính xác
      el("h3", { text: "Độ chính xác tuyệt đối và tương đối" }),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Độ chính xác tuyệt đối</strong> (absolute accuracy): hiệu giữa điện áp <em>đo được</em> và điện áp <em>mong muốn</em> tại <em>một</em> mã." }),
        el("li", { html: "<strong>Độ chính xác tương đối</strong> (relative accuracy): sai lệch <em>lớn nhất</em> của cả đặc tuyến so với đường lý tưởng, ghi bằng LSB hoặc % thang." }),
      ]),
      p("Nhà sản xuất thường ghi độ chính xác tương đối là <strong>±½ LSB</strong>. Với DAC 8 bit: ½ LSB = ½ × " + VT + " / 256, tức <strong>±0,195 %</strong> thang (vì ½ × 1/256 = 1/512 ≈ 0,00195). Vì sao lại là ½ LSB? Hai mã liền nhau cách nhau 1 LSB; nếu mỗi mức lệch tối đa ½ LSB thì mức của mã trên vẫn không thấp hơn mức của mã dưới (bài tập 4 sẽ khai thác ý này)."),
      exampleCard("Ví dụ minh hoạ 3: một điểm đo có nằm trong ±½ LSB không?", {
        given: "DAC 8 bit, dải 0 … (2,56 V − 1 LSB). Cho mã 40h, ta đo được 0,6475 V. Sai số tuyệt đối là bao nhiêu LSB? Có nằm trong ±½ LSB không?",
        steps: [
          ["1 LSB = 2,56 V / 256 = 10 mV (như ví dụ 2).", "Đổi sai số sang LSB cần biết LSB trước."],
          ["40h = 4 × 16 = 64 ⇒ V lý tưởng = 64 × 10 mV = 0,640 V.", "V = N × 1 LSB."],
          ["Sai số tuyệt đối = đo − lý tưởng = 0,6475 − 0,640 = 7,5 mV.", "Đúng định nghĩa: hiệu giữa giá trị đo và giá trị mong muốn."],
          ["Đổi ra LSB: 7,5 mV / 10 mV = 0,75 LSB. Giới hạn ±½ LSB = ±5 mV.", "Chia cho 1 LSB để có đơn vị chung."],
        ],
        result: "Sai số 7,5 mV = 0,75 LSB, vượt giới hạn ±0,5 LSB, nên DAC này không đạt ±½ LSB.",
        check: "7,5 mV lớn hơn 5 mV. Phần trăm thang: 7,5 mV / 2,56 V ≈ 0,29 %, lớn hơn 0,195 %. Hai cách cho cùng kết luận.",
        mistake: "Chỉ đo một mã rồi kết luận về độ chính xác tương đối là chưa đủ: tương đối là sai số <em>lớn nhất</em> trên mọi mã, nên phải kiểm cả đặc tuyến.",
        variant: {
          q: "Nếu mã 40h đo được 0,643 V thì sai số là bao nhiêu LSB và có đạt ±½ LSB tại điểm này không?",
          a: "0,643 − 0,640 = 3 mV = 0,3 LSB, nằm trong ±0,5 LSB nên điểm này đạt.",
        },
      }),

      // ---- 3.3 Thời gian thiết lập
      el("h3", { text: "Thời gian thiết lập" }),
      p("Khi mã vào đổi, điện áp ra không nhảy tức thì: mạch có điện dung và dòng điện cần thời gian để ổn định. <strong>Thời gian thiết lập</strong> (settling time) là khoảng thời gian từ lúc mã đổi đến lúc ngõ ra đã ổn định gần đúng giá trị mới. Nếu bạn đổi mã nhanh hơn thời gian này, ngõ ra chưa kịp tới mức đúng đã bị kéo đi chỗ khác."),
      p("Vì vậy tốc độ cập nhật mã tối đa xấp xỉ <span class='mono'>f<sub>max</sub> ≈ 1 / t<sub>thiết lập</sub></span>. Ví dụ vi mạch DAC 8 bit MC1408 có thời gian thiết lập khoảng 300 ns, tương ứng ≈ 3,33 MHz."),
      exampleCard("Ví dụ minh hoạ 4: từ thời gian thiết lập ra tốc độ cập nhật", {
        given: "Một DAC có thời gian thiết lập 250 ns. Tốc độ cập nhật mã tối đa là bao nhiêu? Trong 1 ms có thể gửi tối đa bao nhiêu mã?",
        steps: [
          ["250 ns = 250 × 10⁻⁹ s = 2,5 × 10⁻⁷ s.", "Đổi sang giây trước khi lấy nghịch đảo (n = nano = 10⁻⁹)."],
          ["f<sub>max</sub> = 1 / (2,5 × 10⁻⁷ s) = 4 × 10⁶ Hz = 4 MHz.", "Mỗi mã cần ít nhất một khoảng thiết lập."],
          ["Trong 1 ms = 10⁻³ s: số mã = 10⁻³ s × 4 × 10⁶ mã/s = 4000 mã.", "Số mã = thời gian × tốc độ."],
        ],
        result: "f<sub>max</sub> ≈ 4 MHz; tối đa khoảng 4000 mã trong 1 ms.",
        check: "4 MHz × 250 ns = 4 × 10⁶ × 2,5 × 10⁻⁷ = 1, tức mỗi mã đúng một thời gian thiết lập. Mỗi mã chiếm 0,25 µs nên 1000 µs chứa 4000 mã.",
        mistake: "Đọc nhầm 250 ns thành 250 µs hoặc quên đổi tiền tố sẽ ra 4 kHz thay vì 4 MHz; luôn đổi sang giây trước khi lấy nghịch đảo.",
        variant: {
          q: "DAC có thời gian thiết lập 2 µs thì cập nhật nhanh nhất được bao nhiêu mã mỗi giây?",
          a: "1 / (2 × 10⁻⁶ s) = 500 000 Hz = 500 kHz.",
        },
      }),
      realWorldCard(
        "DAC trong thiết bị phát nhạc",
        "<p>Khi phát một file nhạc chất lượng đĩa CD, thiết bị phải đưa ra <strong>44 100 mã mỗi giây</strong> cho DAC, tức cứ khoảng 22,7 µs có một mã mới. DAC phải ổn định xong trong khoảng đó, nếu không âm thanh bị méo. DAC có thời gian thiết lập 300 ns như MC1408 (tối đa ≈ 3,33 MHz) cập nhật nhanh gấp khoảng 75 lần mức cần, nên dư sức.</p>" +
          "<p>Đặc tính <em>đơn điệu</em> (ở phần sau) cũng quan trọng ở đây: nếu có mã mà điện áp lại giảm khi mã tăng, sóng âm bị một “gai” nhỏ tại điểm đó, có thể nghe thành tiếng lẹt xẹt khi âm thanh đi qua điểm ấy.</p>",
        "Hãy thử: DAC có thời gian thiết lập 5 µs có theo kịp 44 100 mã mỗi giây không? (Gợi ý: 1 / 5 µs = 200 kHz, so với 44,1 kHz.)",
      ),
      p("<strong>Tóm ý:</strong> độ chính xác nói DAC <em>đúng đến đâu</em>; thời gian thiết lập nói DAC <em>nhanh đến đâu</em>."),

      // ---- 3.4 Ba loại sai số của đặc tuyến
      el("h3", { text: "Ba loại sai số của đặc tuyến" }),
      p("<strong>Đặc tuyến</strong> của DAC là đồ thị điện áp ra theo mã vào. DAC lý tưởng cho các điểm nằm đúng trên một đường thẳng đi qua gốc. DAC thật lệch khỏi đường đó theo ba kiểu chính, mỗi kiểu có “dấu hiệu” riêng:"),
      el("div", { class: "grid grid-3", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("h3", { text: "Lỗi lệch (OE)", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "Mã 0 mà ngõ ra khác 0. <strong>Cả đường</strong> bị nâng lên hoặc hạ xuống như nhau." }),
        ]),
        el("div", { class: "card card-soft-lavender", style: { padding: "12px" } }, [
          el("h3", { text: "Lỗi độ lợi (GE)", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "<strong>Độ dốc</strong> của đường sai. Mã nhỏ gần đúng, mã càng lớn càng lệch." }),
        ]),
        el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
          el("h3", { text: "Lỗi tuyến tính", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "Các bậc <strong>không đều nhau</strong>; nặng nhất là mã tăng mà điện áp giảm." }),
        ]),
      ]),

      el("h3", { text: "Lỗi lệch (offset error, OE)" }),
      p("<strong>Lỗi lệch</strong> là điện áp ra khác 0 khi mã vào bằng 0. Giả sử đó là lỗi duy nhất thì <em>mọi</em> mã đều bị cộng thêm cùng một lượng. Hai cách ghi:"),
      el("div", { class: "card mono", style: { padding: "12px", lineHeight: "2", textAlign: "center" } }, [
        el("div", { html: "OE [LSB] = V<sub>lệch</sub> / 1 LSB" }),
        el("div", { html: "OE [%] = V<sub>lệch</sub> / " + VT + " × 100 %" }),
      ]),
      p("Trong đó V<sub>lệch</sub> là điện áp đo được ở mã 0 (mã mong muốn cho 0 V)."),
      exampleCard("Ví dụ minh hoạ 5: tính lỗi lệch", {
        given: "DAC 8 bit, dải 0 … (2,56 V − 1 LSB). Mã 00h đo được 25 mV. Tính OE theo LSB và theo %. Từ đó dự đoán điện áp ở mã 80h.",
        steps: [
          ["1 LSB = 2,56 V / 256 = 10 mV.", "Cần LSB làm đơn vị đo sai số."],
          ["OE [LSB] = 25 mV / 10 mV = 2,5 LSB.", "Theo công thức OE [LSB]."],
          ["OE [%] = 0,025 V / 2,56 V × 100 % ≈ 0,977 %.", "Chia cho " + VT + " (nhớ đổi 25 mV thành 0,025 V để cùng đơn vị)."],
          ["Mã 80h = 128, lý tưởng 1,28 V. Vì lỗi lệch cộng thêm 25 mV cho mọi mã, giá trị đo ≈ 1,28 + 0,025 = 1,305 V.", "Lỗi lệch dời cả đường lên cùng một lượng."],
        ],
        result: "OE = 2,5 LSB ≈ 0,977 %; mã 80h cho khoảng 1,305 V.",
        check: "2,5 LSB × 10 mV = 25 mV khớp số đo; 2,5 / 256 = 0,977 % khớp phép chia ở bước 3. Hai mã liên tiếp vẫn cách nhau 10 mV nên bậc thang chỉ bị dời, không méo.",
        mistake: "Chia 25 cho 2,56 mà quên đổi mV sang V thì ra 9,77 %, sai gấp 1000 lần.",
        variant: {
          q: "Nếu mã 00h đo được −15 mV thì OE là bao nhiêu LSB? Đường đặc tuyến bị dời lên hay xuống?",
          a: "−15 mV / 10 mV = −1,5 LSB; đường bị dời xuống 1,5 LSB (dấu âm nghĩa là lệch xuống).",
        },
      }),

      el("h3", { text: "Lỗi độ lợi (gain error, GE)" }),
      p("<strong>Độ lợi</strong> là độ dốc của đặc tuyến: mỗi mã tăng 1 thì điện áp tăng bao nhiêu. Nếu mỗi bậc hơi lớn (hoặc hơi nhỏ) hơn 1 LSB, các sai lệch cộng dồn lại: mã nhỏ gần đúng, mã lớn lệch nhiều nhất. Vì vậy ta đo <strong>lỗi độ lợi</strong> tại mã lớn nhất:"),
      el("div", { class: "card mono", style: { padding: "12px", lineHeight: "2", textAlign: "center" } }, [
        el("div", { html: "V<sub>lệch</sub> = V<sub>đo</sub> − V<sub>lý tưởng</sub> (tại mã lớn nhất)" }),
        el("div", { html: "GE [LSB] = V<sub>lệch</sub> / 1 LSB;  GE [%] = V<sub>lệch</sub> / " + VT + " × 100 %" }),
      ]),
      p("Giả sử không có lỗi lệch (nếu có, ta phải trừ nó ra trước). Chú ý: điện áp <em>lý tưởng</em> ở mã lớn nhất là FS = (2ⁿ − 1)/2ⁿ × " + VT + ", chưa phải cả " + VT + "."),
      exampleCard("Ví dụ minh hoạ 6: lỗi độ lợi và vì sao mã lớn lệch nhiều nhất", {
        given: "Cùng DAC 8 bit (1 LSB = 10 mV, " + VT + " = 2,56 V), không có lỗi lệch. Mã FFh đo được 2,52 V. Tính GE, rồi ước lượng sai số ở mã 80h nếu đặc tuyến vẫn là đường thẳng đi qua gốc.",
        steps: [
          ["FFh = 255 ⇒ V lý tưởng = 255 × 10 mV = 2,55 V (= 255/256 của 2,56 V).", "Mã lớn nhất cho FS, không phải " + VT + "."],
          ["V<sub>lệch</sub> = 2,52 − 2,55 = −0,03 V = −30 mV.", "Đo trừ lý tưởng; âm nghĩa là độ lợi thấp."],
          ["GE [LSB] = −30 mV / 10 mV = −3 LSB; GE [%] = −0,03 / 2,56 × 100 % ≈ −1,17 %.", "Hai công thức của GE."],
          ["Đường thẳng qua gốc: độ dốc thực = 2,52 V / 255 mã. Mã 80h cho 128 × 2,52 / 255 ≈ 1,265 V, thấp hơn 1,28 V khoảng 15 mV = 1,5 LSB (còn mã 40h chỉ lệch khoảng 0,75 LSB).", "Sai lệch tỉ lệ với mã, nên mã giữa chỉ lệch bằng một nửa mã lớn nhất."],
        ],
        result: "GE = −3 LSB ≈ −1,17 %; ở mã 80h lệch khoảng −1,5 LSB; ở mã 40h khoảng −0,75 LSB.",
        check: "−3 LSB × 10 mV = −30 mV khớp. Số LSB lệch (0,75; 1,5; 3) tăng gấp đôi mỗi khi mã gấp đôi (64; 128; 255 ≈ 256), đúng với “lệch tỉ lệ theo mã”.",
        mistake: "Lấy V lý tưởng ở mã FFh là 2,56 V rồi tính 2,52 − 2,56 = −40 mV (−4 LSB) là sai: mã lớn nhất chưa bao giờ đạt " + VT + ".",
        variant: {
          q: "Nếu mã FFh đo được 2,58 V thì GE bằng bao nhiêu LSB và độ lợi cao hay thấp?",
          a: "2,58 − 2,55 = +30 mV = +3 LSB; độ lợi cao (đường dốc hơn lý tưởng).",
        },
      }),
      p("Độ lợi quá <em>cao</em> còn gây hậu quả khác: ngõ ra có thể chạm trần trước khi tới mã lớn nhất. Ví dụ DAC 3 bit có độ lợi ×1,25 (1 LSB = 1 V) tính ra 7,5 V ở mã 110, nhưng ngõ ra bị chặn ở 7 V, nên hai mã 110 và 111 cho cùng một mức. Bạn sẽ thấy điều này trong phần minh hoạ."),

      el("h3", { text: "Lỗi tuyến tính (linearity error) và tính đơn điệu" }),
      p("<strong>Lỗi tuyến tính</strong> là khi các bậc của đặc tuyến không đều nhau, nên các điểm không nằm trên một đường thẳng. Nguyên nhân hay gặp là một bit bị hở hoặc kẹt ở mức cố định, hoặc một điện trở sai trị."),
      p("Trường hợp nặng nhất là DAC <strong>không đơn điệu</strong>. Đơn điệu (monotonic) nghĩa là <em>mã tăng thì điện áp ra không giảm</em>. Chỉ cần một chỗ mã tăng mà điện áp giảm là DAC mất tính chất này."),
      el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
        el("strong", { text: "Cách kiểm tra bằng bảng đo: " }),
        el("span", { html: "đọc điện áp theo thứ tự mã tăng dần. Nếu có hàng mà số nhỏ hơn hàng ngay trước nó thì DAC không đơn điệu. Lỗi lệch và lỗi độ lợi chỉ dời hoặc đổi độ dốc của đường nên <em>không</em> làm đảo thứ tự các mức." }),
      ]),
      exampleCard("Ví dụ minh hoạ 7: bit b₀ bị hở", {
        given: "DAC 3 bit, 1 LSB = 1 V. Bit b₀ (LSB) bị hở nên luôn bằng 0. Lập bảng điện áp ra cho 8 mã và xét tính đơn điệu.",
        steps: [
          ["Với mỗi mã, ép b₀ = 0 rồi mới đổi ra số: 000 → 000 = 0; 001 → 000 = 0; 010 → 010 = 2; 011 → 010 = 2.", "DAC thật chỉ cộng trọng số của các bit đang nối; b₀ hở nên trọng số 1 V không bao giờ có mặt."],
          ["Tương tự: 100 → 4; 101 → 4; 110 → 6; 111 → 6.", "Cùng quy tắc cho nửa còn lại."],
          ["Dãy điện áp theo mã tăng dần: 0, 0, 2, 2, 4, 4, 6, 6 V. Không có số nào nhỏ hơn số đứng trước.", "Đúng định nghĩa đơn điệu."],
        ],
        result: "0, 0, 2, 2, 4, 4, 6, 6 V: vẫn đơn điệu, nhưng chỉ còn 4 mức khác nhau (mỗi cặp mã trùng một mức).",
        check: "So với lý tưởng 0, 1, 2, 3, 4, 5, 6, 7: sai số lần lượt 0, −1, 0, −1, 0, −1, 0, −1 LSB, tức tối đa 1 LSB. DAC 3 bit này chỉ còn độ phân giải của DAC 2 bit.",
        mistake: "“Đơn điệu thì không có lỗi” là sai: ví dụ trên đơn điệu nhưng đã mất một nửa số mức. Đơn điệu chỉ là điều kiện tối thiểu.",
        variant: {
          q: "Nếu b₀ không bị hở mà kẹt luôn ở mức 1 thì bảng điện áp là gì? Còn đơn điệu không?",
          a: "Ép b₀ = 1: 1, 1, 3, 3, 5, 5, 7, 7 V. Vẫn đơn điệu, vẫn chỉ có 4 mức; so với lý tưởng, sai số là +1, 0, +1, 0, ... LSB.",
        },
      }),
      el("div", { class: "grid grid-2", style: { gap: "10px", marginTop: "10px" } }, [
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "Lỗi thường gặp 1: lẫn " + "V thang" + " với FS", style: { marginTop: 0 } }),
          el("p", { class: "small", html: VT + " = 2ⁿ LSB, còn FS (điện áp ra lớn nhất) = (2ⁿ − 1) LSB. Khi tính GE, giá trị lý tưởng ở mã lớn nhất là FS, không phải " + VT + "." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "Lỗi thường gặp 2: đổi hex sai", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "C0h = 12 × 16 = 192, còn C9h = 201. Chỉ sai một ký tự là điện áp lệch cả chục bước." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "Lỗi thường gặp 3: quên đổi đơn vị", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "Chia mV cho V (hoặc ns cho s) mà không đổi trước sẽ sai gấp 1000 lần. Hãy đổi tất cả sang V và s, hoặc cùng sang mV." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "Lỗi thường gặp 4: nghĩ OE và GE gây không đơn điệu", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "Dời cả đường hoặc đổi độ dốc không đảo được thứ tự các mức. Không đơn điệu là dấu hiệu của lỗi tuyến tính, thường do một bit hỏng." }),
        ]),
      ]),

    ),
  );

  // ===== 4. Ví dụ từng bước tổng hợp =====
  container.appendChild(
    section(
      "Ví dụ từng bước: một DAC 8 bit dải 10 V",
      p("Phần này ghép các công thức ở trên vào một bài hoàn chỉnh. Hãy tự tính từng câu trước khi mở kết quả."),
      exampleCard("Ví dụ minh hoạ 8: bốn câu hỏi cho một DAC", {
        given: "DAC 8 bit có dải 0 … (10 V − 1 LSB). (a) Tính 1 LSB. (b) Điện áp lý tưởng của mã A0h. (c) Mã 00h đo được 15 mV: tính OE. (d) Mã FFh đo được 9,98 V: tính GE (giả sử không có lỗi lệch).",
        steps: [
          ["(a) " + VT + " = 10 V, 1 LSB = 10 V / 256 = 0,0390625 V = 39,0625 mV.", "Chia dải danh định cho 2ⁿ."],
          ["(b) A0h = 10 × 16 + 0 = 160 ⇒ V = 160 × 39,0625 mV = 6,25 V (bằng 5/8 thang vì 160/256 = 0,625).", "Đổi hex sang thập phân rồi nhân với 1 LSB."],
          ["(c) OE [LSB] = 15 mV / 39,0625 mV ≈ 0,384 LSB; OE [%] = 15 mV / 10 V × 100 % = 0,15 %.", "Hai công thức của lỗi lệch; V<sub>lệch</sub> là số đo ở mã 0."],
          ["(d) Lý tưởng ở FFh: 255/256 × 10 V = 9,9609375 V (không phải 10 V).", "Mã lớn nhất cho FS = " + VT + " − 1 LSB."],
          ["(d) V<sub>lệch</sub> = 9,98 − 9,9609375 = 0,0190625 V = 19,0625 mV; GE = 19,0625 / 39,0625 ≈ 0,488 LSB, và 0,0190625 / 10 × 100 % ≈ 0,19 %.", "GE lấy đo trừ lý tưởng rồi quy về LSB và % thang."],
        ],
        result: "(a) 39,0625 mV; (b) 6,25 V; (c) OE ≈ 0,384 LSB = 0,15 %; (d) GE ≈ +0,488 LSB ≈ +0,19 % (độ lợi hơi cao).",
        check: "(b) 6,25 V / 39,0625 mV = 160 đúng mã A0h. (c) 0,384 × 39,0625 mV ≈ 15 mV. (d) 0,488 × 39,0625 mV ≈ 19,06 mV. Cả hai lỗi đều dưới 1 LSB, DAC này khá tốt.",
        mistake: "Ở câu (d) lấy lý tưởng 10 V rồi tính 9,98 − 10 = −20 mV (−0,512 LSB) sẽ ra GE âm, kết luận ngược hẳn: độ lợi thật ra hơi cao, không phải thấp.",
        variant: {
          q: "Cùng DAC, mã 80h cho điện áp lý tưởng bao nhiêu? Nếu đo được 5,02 V thì sai số là bao nhiêu LSB?",
          a: "80h = 128 ⇒ 128 × 39,0625 mV = 5,00 V. Sai số = 5,02 − 5,00 = 20 mV ≈ 0,512 LSB.",
        },
      }),
      exampleCard("Ví dụ minh hoạ 9: nhận ra bit hỏng từ bảng đo", {
        given: "DAC 3 bit, 1 LSB = 1 V (" + VT + " = 8 V). Một bit bị hở (luôn coi là 0). Bảng đo cho mã 000, 001, ..., 111 là 0, 1, 0, 1, 4, 5, 4, 5 V. Đây là loại lỗi gì? Bit nào hỏng?",
        steps: [
          ["Đọc dãy theo mã tăng dần: ... 001 → 1 V rồi 010 → 0 V. Điện áp giảm từ 1 V xuống 0 V.", "Mã tăng mà điện áp giảm là dấu hiệu không đơn điệu, tức lỗi tuyến tính."],
          ["Nhận xét các mã có b₁ = 1: 010 → 0, 011 → 1; so với mã 000 → 0, 001 → 1 thì giống hệt.", "Nếu b₁ không đóng góp gì thì mã có b₁ = 1 phải cho cùng mức với mã tương ứng có b₁ = 0."],
          ["Kiểm tra b₂: 100 → 4, 101 → 5, 110 → 4, 111 → 5; b₂ vẫn cộng thêm 4 V, còn b₀ cộng đúng 1 V.", "Hai bit kia đều hoạt động bình thường, nên chỉ có b₁ là hỏng."],
        ],
        result: "Lỗi tuyến tính, không đơn điệu (giảm ở các bước 001 → 010 và 101 → 110). Bit b₁ bị hở.",
        check: "Ép b₁ = 0 rồi đổi: 000 → 0, 001 → 1, 010 → 000 = 0, 011 → 001 = 1, 100 → 4, 101 → 5, 110 → 100 = 4, 111 → 101 = 5: đúng dãy đã cho.",
        mistake: "Thấy dãy không tăng đều rồi kết luận “lỗi độ lợi” là sai: lỗi độ lợi chỉ làm bậc đều nhau nhưng lớn hơn hoặc nhỏ hơn, không làm điện áp đi xuống.",
        variant: {
          q: "Dãy đo 0, 1, 2, 3, 0, 1, 2, 3 V của DAC 3 bit cho thấy bit nào hỏng? (Gợi ý: so hai nửa của bảng.)",
          a: "Nửa sau (b₂ = 1) lặp lại nửa đầu nên b₂ không cộng thêm 4 V: bit b₂ bị hở. (Đây cũng là bài tập 3.)",
        },
      }),
      warnBox("Lưu ý khi đối chiếu giáo trình:", "ví dụ tương tự trong giáo trình (DAC 8 bit, dải 0 … (8 V − 1 LSB), 1 LSB = 31,25 mV) có bước “C9h = 192”. Đổi đúng thì <strong>C0h = 12 × 16 = 192</strong>; kết quả 6 V trong sách đúng, chỉ ký hiệu mã in nhầm. Trong sách cũng có hai cách hiểu “FS”: ở mục trọng số bit FS là điện áp ra lớn nhất, còn khi tính “% FS” sách chia cho dải danh định 2ⁿ·SS. Bài này tách rõ hai thứ bằng ký hiệu " + VT + "."),
    ),
  );

  // ===== 5. Minh hoạ tương tác =====
  container.appendChild(
    section(
      "Phòng thí nghiệm sai số của DAC 3 bit",
      p("DAC 3 bit có " + VT + " = 8 V nên 1 LSB = 1 V: điện áp ra (tính bằng V) cũng chính là số LSB. Đường nét đứt là đặc tuyến lý tưởng; các chấm là DAC của bạn."),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Dự đoán trước:</strong> trước khi bấm, hãy nghĩ xem lỗi đó làm các chấm thay đổi thế nào." }),
        el("li", { html: "Bật một lỗi rồi so với đường nét đứt và bảng bên dưới. Bật nhiều lỗi cùng lúc để thấy chúng chồng lên nhau." }),
        el("li", { html: "Thử chế độ <strong>đố</strong>: máy chọn một lỗi, bạn nhìn đồ thị và gọi tên." }),
      ]),
      labWidget(),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Điều nên khám phá: " }),
        el("span", { html: "(1) Lệch +½ LSB: chỉ dời cả đường, vẫn đơn điệu. (2) Độ lợi ×1,25: các chấm cao dần lên rồi bị chặn ở 7 V nên hai mã cuối cùng mức. (3) Bit b₁ hở: có hai chỗ điện áp tụt xuống (hàng đỏ trong bảng). (4) Bật lệch và độ lợi cùng lúc: sai số ở mã nhỏ do lệch, ở mã lớn do độ lợi." }),
      ]),
      p("<span class='small text-2'>Quy ước của phòng thí nghiệm: khi độ lợi cao làm ngõ ra vượt FS lý tưởng (7 V) thì ngõ ra bị chặn ở 7 V; lỗi lệch riêng lẻ thì không bị chặn. Bit “hở” luôn được coi là 0.</span>"),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("dac-specs", [
      {
        prompt: "DAC 8 bit có dải 0 … (5,12 V − 1 LSB). 1 LSB bằng bao nhiêu?",
        options: [{ label: "10 mV" }, { label: "20 mV" }, { label: "40 mV" }, { label: "5,12 mV" }],
        answer: 1,
        hint: "1 LSB = V<sub>thang</sub> / 2ⁿ, với V<sub>thang</sub> = 5,12 V.",
        explanation: "5,12 V / 256 = 0,02 V = 20 mV. Chia cho 2ⁿ = 256, không phải 255.",
      },
      {
        prompt: "Cũng DAC trên (1 LSB = 20 mV), mã 00h cho 10 mV. Lỗi lệch bằng bao nhiêu LSB?",
        options: [{ label: "0,25 LSB" }, { label: "0,5 LSB" }, { label: "1 LSB" }, { label: "2 LSB" }],
        answer: 1,
        hint: "OE [LSB] = V<sub>lệch</sub> / 1 LSB.",
        explanation: "10 mV / 20 mV = 0,5 LSB.",
      },
      {
        prompt: "DAC có thời gian thiết lập 500 ns. Tốc độ cập nhật mã tối đa xấp xỉ bao nhiêu?",
        options: [{ label: "500 kHz" }, { label: "1 MHz" }, { label: "2 MHz" }, { label: "5 MHz" }],
        answer: 2,
        hint: "f<sub>max</sub> ≈ 1 / t<sub>thiết lập</sub>; đổi 500 ns sang giây trước.",
        explanation: "1 / 500 ns = 1 / (5 × 10⁻⁷ s) = 2 × 10⁶ Hz = 2 MHz.",
      },
      {
        prompt: "Độ chính xác tương đối ±½ LSB của DAC 8 bit bằng bao nhiêu phần trăm thang?",
        options: [{ label: "±0,39 %" }, { label: "±0,195 %" }, { label: "±0,098 %" }, { label: "±0,5 %" }],
        answer: 1,
        hint: "½ × 1/256.",
        explanation: "½ × 1/256 = 1/512 ≈ 0,00195 = 0,195 %.",
      },
      {
        prompt: "Khi mã tăng từ 011 lên 100, điện áp ra giảm. Đây là lỗi gì?",
        options: [
          { label: "Lỗi lệch" },
          { label: "Lỗi độ lợi" },
          { label: "Lỗi tuyến tính (không đơn điệu)" },
          { label: "Thời gian thiết lập quá dài" },
        ],
        answer: 2,
        hint: "Lỗi nào có thể làm đảo thứ tự các mức?",
        explanation: "Lỗi lệch chỉ dời cả đường, lỗi độ lợi chỉ đổi độ dốc; cả hai giữ nguyên thứ tự các mức. Mã tăng mà điện áp giảm là không đơn điệu, một dạng lỗi tuyến tính (thường do bit hỏng). Thời gian thiết lập nói về tốc độ, không phải về thứ tự các mức.",
      },
    ]),
  );

  // ===== 7. Bài tập tự luyện =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "DAC 10 bit có dải 0 … (10,24 V − 1 LSB). Tính 1 LSB, rồi điện áp ra lý tưởng ở mã 200h và 3FFh.",
        [
          "1 LSB = V<sub>thang</sub> / 2ⁿ với n = 10, 2ⁿ = 1024.",
          "Đổi hex: 200h = 2 × 256 = 512; 3FFh = 3 × 256 + 15 × 16 + 15 = 1023.",
        ],
        "1 LSB = 10,24 V / 1024 = 10 mV. V(200h) = 512 × 10 mV = 5,12 V (đúng nửa thang). V(3FFh) = 1023 × 10 mV = 10,23 V (= V<sub>thang</sub> − 1 LSB).",
      ),
      exercise(
        "Bài 2 (vận dụng)",
        "DAC 8 bit có dải 0 … (8 V − 1 LSB). Mã 00h đo được 0,020 V; mã FFh đo được 7,94 V. Tính OE và GE theo LSB và theo % thang (để đơn giản, bài này coi hai lỗi độc lập nên không trừ OE khi tính GE; nếu muốn tách chính xác thì phải trừ OE trước, xem đáp án).",
        [
          "1 LSB = 8 V / 256.",
          "OE dùng số đo ở mã 00h. GE dùng hiệu giữa 7,94 V và giá trị lý tưởng của FFh.",
          "Giá trị lý tưởng ở FFh là 255 × 1 LSB, không phải 8 V.",
        ],
        "1 LSB = 31,25 mV. OE = 20 mV / 31,25 mV = <strong>0,64 LSB</strong> = 0,02 / 8 × 100 % = <strong>0,25 %</strong>. Lý tưởng ở FFh: 255 × 31,25 mV = 7,96875 V. GE = 7,94 − 7,96875 = −28,75 mV = <strong>−0,92 LSB ≈ −0,36 %</strong> (độ lợi hơi thấp).<br>Nếu tách chính xác (trừ OE trước): V<sub>lệch</sub> = 7,94 − 0,02 − 7,96875 = −48,75 mV, nên GE = <strong>−1,56 LSB ≈ −0,61 %</strong>. Đáp án chính của bài là cách không trừ OE ở trên.",
      ),
      exercise(
        "Bài 3 (nhận diện lỗi)",
        "DAC 3 bit (1 LSB = 1 V) cho kết quả đo ở các mã 000, 001, ..., 111 lần lượt là 0, 1, 2, 3, 0, 1, 2, 3 V. Bit nào hỏng và hỏng kiểu gì? DAC có đơn điệu không?",
        [
          "So sánh nửa bảng có b₂ = 1 với nửa bảng có b₂ = 0.",
          "Nếu một bit không đóng góp gì thì trọng số của nó không bao giờ được cộng vào kết quả.",
        ],
        "Các mã có b₂ = 1 cho kết quả giống hệt mã có b₂ = 0 tương ứng, tức trọng số 4 V không bao giờ được cộng: <strong>bit MSB b₂ bị hở (luôn 0)</strong>. Điện áp giảm từ 3 V xuống 0 V ở bước 011 → 100, nên DAC <strong>không đơn điệu</strong>.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Vì sao nhà sản xuất hay ghi độ chính xác tương đối là “±½ LSB” mà không ghi “±2 LSB”? Điều gì xảy ra với hai mã liên tiếp nếu sai số vượt ½ LSB?",
        [
          "Hai mã liên tiếp cách nhau đúng 1 LSB trên đường lý tưởng.",
          "Giả sử mã k lệch +½ LSB và mã k + 1 lệch −½ LSB. Hai mức thực cách nhau bao nhiêu?",
        ],
        "Với sai số mỗi mã không quá ½ LSB, mức thực của mã k + 1 vẫn không thấp hơn mức thực của mã k (trường hợp xấu nhất chúng bằng nhau). Nhờ đó DAC luôn đơn điệu và vẫn phân biệt được các mã. Nếu sai số lớn hơn ½ LSB (ví dụ ±2 LSB), mức của hai mã liên tiếp có thể chồng lên nhau hoặc đảo thứ tự, và ½ LSB chính là giới hạn để chắc chắn tránh điều đó.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Mọi sai số nên quy về <strong>LSB</strong> để so sánh: 1 LSB = V<sub>thang</sub> / 2ⁿ. Dải của DAC là 0 … (V<sub>thang</sub> − 1 LSB), và FS (điện áp ra lớn nhất) khác V<sub>thang</sub> đúng 1 LSB.",
        "<strong>Lỗi lệch</strong> dời cả đường; <strong>lỗi độ lợi</strong> làm sai độ dốc, rõ nhất ở mã lớn; <strong>lỗi tuyến tính</strong> làm các bậc không đều và có thể không đơn điệu (thường do một bit hỏng).",
        "Độ chính xác tương đối ±½ LSB đủ để DAC luôn đơn điệu; với 8 bit đó là ±0,195 % thang.",
        "<strong>Thời gian thiết lập</strong> giới hạn tốc độ cập nhật mã: f<sub>max</sub> ≈ 1 / t<sub>thiết lập</sub>. Ví dụ thực tế: DAC phát nhạc phải theo kịp 44 100 mã mỗi giây.",
        "Bài sau đi theo chiều ngược lại: chuyển điện áp tương tự thành mã số (ADC).",
      ]),
    ),
  );
}

// ============================================================================
// Widget: DAC error lab
// ============================================================================
const LAB_BITS = 3;
const LAB_FAULTS = [
  { id: "off", name: "Lỗi lệch (+½ LSB)", faults: { offsetLsb: 0.5 }, why: "Mọi điểm cùng được nâng lên ½ LSB (mã 000 cho 0,5 V, mã 111 cho 7,5 V, vượt FS vì lỗi lệch không bị chặn); các bậc vẫn đều nhau và vẫn đơn điệu." },
  { id: "gainHi", name: "Độ lợi cao (×1,25)", faults: { gain: 1.25 }, why: "Độ dốc lớn hơn lý tưởng, nên các chấm xa dần đường nét đứt; ngõ ra chạm trần nên hai mã cuối cùng mức." },
  { id: "gainLo", name: "Độ lợi thấp (×0,8)", faults: { gain: 0.8 }, why: "Độ dốc nhỏ hơn lý tưởng; mã càng lớn càng thấp hơn đường nét đứt, nhưng các điểm vẫn tăng đều." },
  { id: "b0", name: "Bit b₀ hở", faults: { stuckBits: [0] }, why: "Mất trọng số 1 V nên các cặp mã (000, 001), (010, 011)... cùng một mức; vẫn đơn điệu nhưng chỉ còn 4 mức." },
  { id: "b1", name: "Bit b₁ hở", faults: { stuckBits: [1] }, why: "Mất trọng số 2 V nên mã có b₁ = 1 trùng mức với mã tương ứng có b₁ = 0; điện áp tụt xuống ở các bước 001 → 010 và 101 → 110: không đơn điệu." },
  { id: "b2", name: "Bit b₂ (MSB) hở", faults: { stuckBits: [2] }, why: "Mất trọng số 4 V nên nửa trên lặp lại nửa dưới: 0 … 3 rồi lại 0 … 3; điện áp tụt mạnh ở bước 011 → 100." },
];

function labWidget() {
  const state = { off: false, gain: 1, stuck: [false, false, false], quiz: null };
  const root = el("div", { class: "card", style: { padding: "12px" } });
  const controls = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "10px" } });
  const info = el("div", { class: "small", style: { margin: "8px 0", minHeight: "20px" } });
  const svgWrap = el("div", { style: { maxWidth: "560px", margin: "0 auto" } });
  const tableWrap = el("div", { style: { overflowX: "auto", marginTop: "8px" } });
  const quizBox = el("div", { style: { marginTop: "12px", borderTop: "1px solid " + COLORS.border, paddingTop: "10px" } });
  root.append(controls, svgWrap, info, tableWrap, quizBox);

  function current() {
    const stuckBits = [0, 1, 2].filter((i) => state.stuck[i]);
    const ideal = dacTransfer(LAB_BITS);
    const real = dacTransfer(LAB_BITS, { offsetLsb: state.off ? 0.5 : 0, gain: state.gain, stuckBits, saturate: state.gain > 1 });
    return { ideal, real };
  }

  function toggleBtn(label, active, onClick) {
    return el("button", {
      class: "btn btn-sm " + (active ? "btn-primary" : "btn-outline"),
      "aria-pressed": active ? "true" : "false",
      text: label,
      onclick: onClick,
    });
  }

  function drawControls() {
    clear(controls);
    if (state.quiz) return;
    controls.appendChild(toggleBtn("Lệch +½ LSB", state.off, () => { state.off = !state.off; redraw(); }));
    controls.appendChild(toggleBtn("Độ lợi cao ×1,25", state.gain === 1.25, () => { state.gain = state.gain === 1.25 ? 1 : 1.25; redraw(); }));
    controls.appendChild(toggleBtn("Độ lợi thấp ×0,8", state.gain === 0.8, () => { state.gain = state.gain === 0.8 ? 1 : 0.8; redraw(); }));
    [0, 1, 2].forEach((i) => controls.appendChild(toggleBtn("Bit b" + "₀₁₂"[i] + " hở", state.stuck[i], () => { state.stuck[i] = !state.stuck[i]; redraw(); })));
    controls.appendChild(el("button", {
      class: "btn btn-sm btn-outline",
      text: "Đặt lại",
      onclick: () => { state.off = false; state.gain = 1; state.stuck = [false, false, false]; redraw(); },
    }));
  }

  function drawPlot(ideal, real, breaks) {
    clear(svgWrap);
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 360 250");
    svg.setAttribute("width", "100%");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Đặc tuyến điện áp ra theo mã của DAC 3 bit");
    svg.style.display = "block";
    staircasePlot(svg, real.map((v, i) => ({ x: i, y: v })), {
      width: 360,
      height: 250,
      mode: "points",
      ideal: ideal.map((v, i) => ({ x: i, y: v })),
      refLines: [{ v: 7, label: "FS = 7", color: COLORS.logic1 }],
      flagged: breaks,
      xMin: -0.5,
      xMax: 7.5,
      yMin: 0,
      yMax: 8,
      xTicks: 8,
      yTicks: 4,
      xTickLabel: (v) => v.toString(2).padStart(LAB_BITS, "0"),
      yTickLabel: (v) => String(v),
      xLabel: "mã vào (b₂b₁b₀)",
      yLabel: "V ra (= số LSB)",
      margin: { l: 40, r: 10, t: 10, b: 32 },
    });
    svgWrap.appendChild(svg);
  }

  function drawTable(ideal, real, breaks, showNotes) {
    clear(tableWrap);
    const th = (t) => el("th", { text: t, style: { padding: "4px 8px", textAlign: "center", whiteSpace: "nowrap" } });
    const head = el("tr", {}, [th("Mã"), th("V lý tưởng"), th("V thực"), th("Sai số (LSB)"), ...(showNotes ? [th("Ghi chú")] : [])]);
    const rows = real.map((v, i) => {
      const err = v - ideal[i];
      const dropped = breaks.includes(i);
      const same = i > 0 && Math.abs(v - real[i - 1]) < 1e-9;
      const note = dropped ? "không đơn điệu (giảm)" : same ? "trùng mức với mã trước" : "";
      const td = (html, mono = true) => el("td", { html, class: mono ? "mono" : "", style: { padding: "3px 8px", textAlign: "center", whiteSpace: "nowrap" } });
      return el("tr", { style: { background: dropped && showNotes ? COLORS.errorBg : "transparent" } }, [
        td(i.toString(2).padStart(LAB_BITS, "0")),
        td(formatSI(ideal[i], "V")),
        td(formatSI(v, "V")),
        td(Math.abs(err) < 1e-9 ? "0" : (err > 0 ? "+" : "") + dec(err, 2)),
        ...(showNotes ? [td(note, false)] : []),
      ]);
    });
    tableWrap.appendChild(el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [el("thead", {}, [head]), el("tbody", {}, rows)]));
  }

  function drawInfo(ideal, real, breaks) {
    const maxErr = Math.max(...real.map((v, i) => Math.abs(v - ideal[i])));
    const mono = breaks.length === 0;
    info.innerHTML =
      "<strong>Sai số lớn nhất:</strong> " + dec(maxErr, 2) + " LSB. <strong>Đặc tuyến:</strong> " +
      (mono ? "đơn điệu." : "<span style='color:#c0392b;font-weight:700'>không đơn điệu</span> (giảm ở " + breaks.length + " chỗ).") +
      (maxErr <= 0.5 + 1e-9 ? " Còn trong giới hạn ±½ LSB." : " Vượt giới hạn ±½ LSB.");
    if (maxErr === 0 && isMonotonic(real)) info.innerHTML = "DAC lý tưởng: các chấm nằm đúng trên đường nét đứt. Hãy bật một lỗi.";
  }

  function redraw() {
    const { ideal, real } = current();
    const breaks = monotonicBreaks(real);
    drawControls();
    drawPlot(ideal, real, breaks);
    if (state.quiz && !state.quiz.done) {
      info.textContent = "Chế độ đố: nhìn các chấm và bảng, rồi chọn tên lỗi ở bên dưới.";
      drawTable(ideal, real, breaks, false);
    } else {
      drawInfo(ideal, real, breaks);
      drawTable(ideal, real, breaks, true);
    }
    drawQuizBox();
  }

  function applyFault(f) {
    state.off = !!f.offsetLsb;
    state.gain = f.gain || 1;
    state.stuck = [0, 1, 2].map((i) => (f.stuckBits || []).includes(i));
  }

  function startQuiz() {
    let pick;
    do {
      pick = LAB_FAULTS[Math.floor(Math.random() * LAB_FAULTS.length)];
    } while (state.quiz && pick.id === state.quiz.target.id && LAB_FAULTS.length > 1);
    applyFault(pick.faults);
    state.quiz = { target: pick, done: false, chosen: null };
    redraw();
  }

  function endQuiz() {
    state.quiz = null;
    state.off = false;
    state.gain = 1;
    state.stuck = [false, false, false];
    redraw();
  }

  function drawQuizBox() {
    clear(quizBox);
    if (!state.quiz) {
      quizBox.appendChild(el("button", { class: "btn btn-sm btn-primary", text: "Chế độ đố: đoán lỗi", onclick: startQuiz }));
      return;
    }
    const q = state.quiz;
    quizBox.appendChild(el("div", { style: { fontWeight: "700", marginBottom: "6px" }, text: "Đây là lỗi gì?" }));
    const opts = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px" } });
    LAB_FAULTS.forEach((f) => {
      let cls = "btn btn-sm btn-outline";
      if (q.done && f.id === q.target.id) cls = "btn btn-sm btn-primary";
      opts.appendChild(el("button", {
        class: cls,
        text: f.name,
        disabled: q.done,
        onclick: () => { q.chosen = f; q.done = true; redraw(); },
      }));
    });
    quizBox.appendChild(opts);
    if (q.done) {
      const ok = q.chosen.id === q.target.id;
      quizBox.appendChild(el("div", { class: ok ? "alert alert-success" : "alert alert-error", style: { marginTop: "8px" }, html:
        "<strong>" + (ok ? "Chính xác! " : "Chưa đúng. ") + "</strong>Đây là: <strong>" + q.target.name + "</strong>. " + q.target.why }));
    }
    const actions = el("div", { style: { display: "flex", gap: "8px", marginTop: "8px", flexWrap: "wrap" } });
    actions.appendChild(el("button", { class: "btn btn-sm btn-primary", text: "Câu khác", onclick: startQuiz }));
    actions.appendChild(el("button", { class: "btn btn-sm btn-outline", text: "Quay lại tự khám phá", onclick: endQuiz }));
    quizBox.appendChild(actions);
  }

  redraw();
  return root;
}
