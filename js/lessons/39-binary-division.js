// Lesson 39: Chia nhị phân (C5-L10) — bài bổ sung ngoài giáo trình chính, nối với trừ (36) và nhân (38).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { longDivisionSteps } from "../utils/arith.js";
import { bitRow } from "../utils/arith-ui.js";

export default {
  id: "binary-division",
  order: 39,
  title: "Chia hai số nhị phân",
  subtitle: "Chia dài kiểu “hạ bit, so sánh, trừ” — ở nhị phân mỗi bit thương chỉ là 0 hoặc 1.",
  objective:
    "Chia hai số nhị phân bằng phương pháp chia dài; xác định thương và số dư; mở rộng sang phần lẻ nhị phân; giải thích mối liên hệ giữa phép chia, phép so sánh và phép trừ.",
  render,
};

// Binary literal with subscript 2, e.g. b("0101") -> 0101₂
const b = (s) => `<span class='mono'>${s}₂</span>`;

// Small "Ý chính" line shown at the end of a big section.
function keyIdea(html) {
  return el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
    el("strong", { text: "Ý chính: " }),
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
      el("ul", { style: { lineHeight: "1.8", margin: "0 0 8px", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Chia</strong> hai số nhị phân bằng phương pháp chia dài: hạ bit, so sánh, trừ." }),
        el("li", { html: "<strong>Xác định</strong> thương và số dư, rồi <strong>kiểm tra</strong> bằng công thức số bị chia = thương × số chia + số dư." }),
        el("li", { html: "<strong>Đọc và viết</strong> số nhị phân có phần lẻ, rồi <strong>mở rộng</strong> phép chia sang phần lẻ." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao chia nhị phân thực chất là lặp lại phép so sánh và phép trừ." }),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
        el("strong", { text: "Bạn cần biết trước: " }),
        el("span", { html: "cách trừ nhị phân có số mượn (bài trừ nhị phân) và ý tưởng “nhân là dịch trái rồi cộng” (bài nhân nhị phân). Việc so sánh hai số xem số nào lớn hơn đã gặp ở bài mạch so sánh. Bài này là bài <em>bổ sung</em>: giáo trình chỉ cho ví dụ tính tay, không có mạch chia." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: chia kẹo, mỗi lần chỉ hỏi “đủ chưa?”",
      p("Bạn có <strong>150</strong> viên kẹo và muốn chia đều cho <strong>6</strong> bạn. Trên giấy, bạn làm phép chia dài thập phân. Ở mỗi bước, bạn hạ một chữ số xuống rồi tự hỏi: <em>“Số đang có chứa được bao nhiêu lần số 6?”</em> Bạn phải thử các chữ số 1, 2, 3, … cho đến khi vừa."),
      p("Ở nhị phân, câu hỏi dễ hơn nhiều. Mỗi chữ số thương chỉ có thể là 0 hoặc 1, nên chỉ còn <strong>một câu hỏi có/không</strong>:"),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
          el("strong", { text: "Phần đang xét ≥ số chia?" }),
          el("p", { class: "small", style: { margin: "6px 0 0" }, html: "<strong>Có</strong> → ghi <strong>1</strong> vào thương, rồi trừ số chia đi." }),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { text: "Phần đang xét < số chia?" }),
          el("p", { class: "small", style: { margin: "6px 0 0" }, html: "<strong>Không</strong> → ghi <strong>0</strong> vào thương, không trừ gì cả." }),
        ]),
      ]),
      p("Câu hỏi “≥ hay <” chính là việc của <em>mạch so sánh</em>, còn “trừ đi” là việc của <em>mạch trừ</em>. Vì vậy phép chia chỉ là hai phép toán bạn đã biết, lặp đi lặp lại."),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Phép ví von chia kẹo. " }),
        el("span", { html: "Hãy tưởng tượng bạn lấy ra từng nhóm 6 viên từ đống kẹo, mỗi lần xem còn đủ 6 viên để lấy hay không. Đếm số lần lấy được chính là thương.<br><span class='small text-2'><strong>Chỗ khác với thực tế:</strong> phép chia dài không lấy cả đống một lúc. Nó đi từ bit cao xuống bit thấp, mỗi lần chỉ xét một phần của số bị chia, và phần còn thừa được “đổi” thành đơn vị nhỏ hơn rồi mang xuống bước sau.</span>" }),
      ]),
      keyIdea("chia nhị phân mỗi bước chỉ cần trả lời một câu hỏi có/không (“đủ chia chưa?”). Bit thương là câu trả lời: 1 nếu đủ, 0 nếu chưa."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: chia dài nhị phân",
      el("h3", { text: "Bốn thuật ngữ" }),
      p("Phép chia có bốn con số. Ví dụ 150 ÷ 6 = 25 (dư 0):"),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        termCard("Số bị chia (dividend)", "là số đem đi chia. Ở trên là 150."),
        termCard("Số chia (divisor)", "là số dùng để chia. Ở trên là 6. Số chia phải khác 0."),
        termCard("Thương (quotient)", "là số lần số chia “chứa được” trong số bị chia. Ở trên là 25."),
        termCard("Số dư (remainder)", "là phần còn thừa, nhỏ hơn số chia. Ở trên là 0."),
      ]),
      el("div", { class: "card card-soft-sky", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Công thức kiểm tra: " }),
        el("span", { class: "mono", html: "số bị chia = thương × số chia + số dư, &nbsp;với 0 ≤ số dư &lt; số chia" }),
        el("div", { class: "small text-2", style: { marginTop: "6px" }, html: "Điều kiện “số dư &lt; số chia” cho biết khi nào thì dừng: nếu số dư còn lớn hơn hoặc bằng số chia thì vẫn còn chia thêm được, tức là thương chưa đủ lớn." }),
      ]),

      el("h3", { text: "Thuật toán: hạ bit, so sánh, trừ" }),
      p("Ta xử lý số bị chia từng bit một, <strong>từ bit cao (trái) sang bit thấp (phải)</strong>. Ta luôn giữ một <strong>phần đang xét</strong>: đó là số dư của bước trước, cộng thêm bit vừa hạ xuống. Mỗi bước gồm ba việc:"),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Hạ bit:</strong> viết bit kế tiếp của số bị chia vào bên phải phần đang xét." }),
        el("li", { html: "<strong>So sánh:</strong> phần đang xét có ≥ số chia không?" }),
        el("li", { html: "<strong>Ghi và trừ:</strong> nếu có, ghi 1 vào thương và lấy phần đang xét trừ số chia (phần còn lại là số dư mới). Nếu không, ghi 0 và giữ nguyên phần đang xét làm số dư mới." }),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Vì sao “hạ bit” là viết thêm một bit bên phải? " }),
        el("span", { html: "Số dư còn thừa ở bước trước đang tính theo cột cao. Khi ta sang bit kế bên phải, mỗi đơn vị thừa đó đổi thành <strong>2</strong> đơn vị của cột mới (cột phải có trọng số bằng nửa cột trái). Do đó số dư được nhân đôi, tức viết thêm một chữ số bên phải, rồi cộng bit vừa hạ. Công thức: <span class='mono'>phần đang xét = 2 × số dư cũ + bit vừa hạ</span>. Ở thập phân, hạ một chữ số cũng là nhân số dư với 10 rồi cộng chữ số đó." }),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
        el("strong", { text: "Vì sao bit thương không bao giờ vượt quá 1? " }),
        el("span", { html: "Số dư cũ luôn nhỏ hơn số chia, nên phần đang xét = 2 × số dư cũ + bit nhỏ hơn 2 × số chia. Vậy số chia chứa được tối đa <em>một</em> lần, và bit thương chỉ có thể là 0 hoặc 1." }),
      ]),
      p("<span class='small text-2'>Chữ “≥” là so sánh “lớn hơn hoặc bằng”. Bạn có thể xem nó là “G hoặc E” trong ba ngõ ra của mạch so sánh. Một cách khác để so sánh là <em>trừ thử</em>: nếu phép trừ phải mượn ở cột trái nhất (số mượn cuối = 1) thì phần đang xét nhỏ hơn số chia.</span>"),
      keyIdea("mỗi bước: phần đang xét = 2 × số dư cũ + bit vừa hạ; nếu ≥ số chia thì ghi 1 và trừ, nếu không thì ghi 0. Kết thúc bằng số dư nhỏ hơn số chia."),
      exampleCard("Ví dụ minh hoạ 1: chia dài một phép nhỏ, 1010 ÷ 11 (10 ÷ 3)", {
        given: "chia " + b("1010") + " (10) cho " + b("11") + " (3). Hãy dự đoán trước: thương có mấy bit, và có dư không?",
        steps: [
          ["Hạ bit 1: phần đang xét 1. So sánh 1 &lt; 3, ghi <strong>0</strong>, không trừ, số dư 1.", "1 chưa đủ một lần số chia nên bit thương là 0."],
          ["Hạ bit 0: phần đang xét 2 × 1 + 0 = 2 (" + b("10") + "). So sánh 2 &lt; 3, ghi <strong>0</strong>, số dư 2.", "số dư cũ được nhân đôi rồi cộng bit vừa hạ; 2 vẫn chưa đủ 3."],
          ["Hạ bit 1: phần đang xét 2 × 2 + 1 = 5 (" + b("101") + "). So sánh 5 ≥ 3, ghi <strong>1</strong>, trừ " + b("101") + " − " + b("11") + " = " + b("10") + " (2), số dư 2.", "5 chứa được số chia 3 một lần nên ghi 1 và trừ."],
          ["Hạ bit 0: phần đang xét 2 × 2 + 0 = 4 (" + b("100") + "). So sánh 4 ≥ 3, ghi <strong>1</strong>, trừ " + b("100") + " − " + b("11") + " = " + b("1") + " (1), số dư 1.", "lại đủ một lần số chia; hết bit nên dừng, số dư 1 nhỏ hơn 3."],
        ],
        result: "thương " + b("0011") + " = <strong>3</strong>, số dư " + b("1") + " = <strong>1</strong>.",
        check: "thương × số chia + số dư = 3 × 3 + 1 = 10 ✓, và số dư 1 nhỏ hơn số chia 3.",
        mistake: "ở bước 3 ghi 1 nhưng quên trừ, giữ nguyên 5 làm số dư. Bước 4 sẽ thành 2 × 5 + 0 = 10, lớn hơn rất nhiều so với 4 và cho thương sai. Mỗi lần ghi 1 là phải trừ số chia.",
      }),

      el("h3", { text: "Số nhị phân có phần lẻ" }),
      p("Để chia tiếp khi đã hết bit mà số dư chưa bằng 0, ta cần số có <strong>phần lẻ</strong>. Điều này giống thập phân: 2,75 = 2 + 7/10 + 5/100. Các chữ số <em>sau dấu phẩy</em> có trọng số 1/10, 1/100, …"),
      p("Ở nhị phân, ta viết <strong>dấu chấm nhị phân</strong> (dấu chấm ngăn cách phần nguyên và phần lẻ) và các bit sau dấu chấm có trọng số nửa dần: 2⁻¹ = 1/2 = 0,5; 2⁻² = 1/4 = 0,25; 2⁻³ = 1/8 = 0,125; … Mỗi vị trí sang phải thì giảm một nửa, nối tiếp dãy 4, 2, 1 của phần nguyên."),
      p("<span class='small text-2'>Quy ước trong bài: số nhị phân dùng dấu <strong>chấm</strong> (" + b("10.11") + "); số thập phân dùng dấu <strong>phẩy</strong> kiểu Việt Nam (2,75).</span>"),
      p("Bấm vào các bit để xem giá trị thay đổi. <strong>Dự đoán trước:</strong> " + b("10.11") + " bằng bao nhiêu? Rồi bật tắt các bit để kiểm tra."),
      fractionDemo(),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Ví dụ: " }),
        el("span", { html: b("10.11") + " = 2 + 0,5 + 0,25 = <strong>2,75</strong>. &nbsp; " + b("11001.1") + " = 16 + 8 + 1 + 0,5 = <strong>25,5</strong>." }),
      ]),
      exampleCard("Ví dụ minh hoạ 2: đọc số nhị phân có phần lẻ", {
        given: "đổi " + b("101.011") + " sang thập phân. Hãy dự đoán trước: phần lẻ " + b("011") + " đóng góp bao nhiêu?",
        steps: [
          ["Phần nguyên " + b("101") + " = 4 + 0 + 1 = 5.", "các bit trước dấu chấm có trọng số 4, 2, 1 như đã học."],
          ["Phần lẻ " + b("011") + ": bit đầu (trọng số 1/2) bằng 0, bit hai (1/4) bằng 1, bit ba (1/8) bằng 1. Cộng 0 + 0,25 + 0,125 = 0,375.", "chỉ cộng trọng số của những bit bằng 1; các bit sau dấu chấm có trọng số 2⁻¹, 2⁻², 2⁻³."],
          ["Cộng hai phần: 5 + 0,375.", "giá trị số là tổng phần nguyên và phần lẻ."],
        ],
        result: b("101.011") + " = <strong>5,375</strong>.",
        check: "5,375 × 8 = 43 = " + b("101011") + ": dịch dấu chấm 3 bit sang phải đúng là nhân 2³ = 8 ✓. Cũng có thể kiểm tra: 5 + 3/8 = 5,375.",
        mistake: "bỏ qua dấu chấm và đọc " + b("101011") + " = 43. Dấu chấm chia số thành hai phần có trọng số khác nhau, không thể bỏ.",
      }),
      p("<span class='small text-2'>Lưu ý: không phải số thập phân nào cũng viết gọn được. Ví dụ 0,1 trong nhị phân là " + b("0.000110011…") + " (lặp mãi). Bài này chỉ dùng các phần lẻ vừa vặn.</span>"),
      p("<strong>Chia tiếp phần lẻ:</strong> khi đã hạ hết bit của số bị chia, ta đặt dấu chấm nhị phân vào thương, rồi hạ thêm các bit <strong>0</strong> (thêm số 0 vào cuối phần lẻ của số bị chia không đổi giá trị, như 2,5 = 2,50). Các bước còn lại giống hệt: so sánh, ghi, trừ. Thương sẽ có thêm các bit sau dấu chấm."),
      exampleCard("Ví dụ minh hoạ 3: chia tiếp phần lẻ, 101 ÷ 100 (5 ÷ 4)", {
        given: "tính " + b("101") + " (5) ÷ " + b("100") + " (4), lấy hai bit sau dấu chấm. Hãy dự đoán trước: phần nguyên của thương là mấy, và còn dư bao nhiêu?",
        steps: [
          ["Phần nguyên: hạ bit 1, phần đang xét 1 &lt; 4, ghi 0. Hạ bit 0: 2 × 1 + 0 = 2 &lt; 4, ghi 0, số dư 2. Hạ bit 1: 2 × 2 + 1 = 5 ≥ 4, ghi 1, trừ 5 − 4 = 1.", "đây là chia dài thường: ba bit hạ cho ba bit thương " + b("001") + ", tức phần nguyên là 1, dư 1."],
          ["Đặt dấu chấm vào thương, rồi hạ bit 0: 2 × 1 = 2 &lt; 4, ghi <strong>0</strong>, số dư 2.", "hết bit nên thêm bit 0 vào cuối số bị chia; việc này không đổi giá trị (5 = 5,0)."],
          ["Hạ thêm bit 0: 2 × 2 = 4 ≥ 4, ghi <strong>1</strong>, trừ 4 − 4 = 0.", "đủ một lần số chia; số dư về 0 nên dừng."],
        ],
        result: "thương " + b("1.01") + " = 1 + 0 + 0,25 = <strong>1,25</strong>, số dư cuối 0.",
        check: "1,25 × 4 = 5 ✓, đúng bằng số bị chia.",
        mistake: "viết thương là " + b("101") + " (5) mà quên dấu chấm. Hai bit sau dấu chấm có trọng số 1/2 và 1/4, nên phải viết " + b("1.01") + ".",
      }),

      el("h3", { text: "Chia cho 2, 4, 8, … là dịch phải" }),
      p("Giống nhân với 2ᵏ là <em>dịch trái</em> k bit, chia cho 2ᵏ (lấy phần nguyên) là <strong>dịch phải k bit</strong>. Các bit rơi ra ngoài ở bên phải chính là số dư. Ví dụ " + b("1001 0110") + " (150) ÷ " + b("100") + " (4): dịch phải 2 bit cho thương " + b("10 0101") + " = 37, hai bit rơi ra là " + b("10") + " = 2 là số dư. Kiểm tra: 37 × 4 + 2 = 150 ✓."),

      exampleCard("Ví dụ minh hoạ 4: chia cho 8 bằng cách dịch phải", {
        given: "tính " + b("0110 1011") + " (107) ÷ " + b("1000") + " (8) mà không làm chia dài. Hãy dự đoán trước: dịch phải mấy bit?",
        steps: [
          ["8 = 2³ nên cần dịch phải <strong>3 bit</strong>.", "chia cho 2ᵏ là dịch phải k bit, ở đây k = 3."],
          ["Tách 3 bit cuối: " + b("0110 1") + " | " + b("011") + ".", "3 bit rơi ra bên phải sẽ là số dư."],
          ["Phần còn lại " + b("01101") + " = 8 + 4 + 1 = 13 là thương; " + b("011") + " = 3 là số dư.", "các bit còn lại đều dịch sang cột có trọng số nhỏ hơn 8 lần, nên giá trị chia cho 8."],
        ],
        result: "thương <strong>13</strong>, số dư <strong>3</strong>.",
        check: "13 × 8 + 3 = 107 ✓ (số dư 3 nhỏ hơn số chia 8).",
        mistake: "dịch sai số bit, ví dụ dịch 2 bit: thương " + b("011010") + " = 26, dư " + b("11") + " = 3, nhưng 26 là thương của phép chia cho 4, không phải cho 8.",
      }),
      el("h3", { text: "Mạch chia: chỉ nêu ý" }),
      p("Giáo trình không vẽ mạch chia, nên bài này chỉ nêu ý tưởng. Mạch lặp lại ba việc <strong>so sánh — trừ — dịch</strong>, dùng mạch trừ (hoặc mạch cộng/trừ) và <em>thanh ghi dịch</em>, một khối nhớ có thể dịch các bit sang trái hoặc phải mỗi nhịp (sẽ học ở chương mạch dãy). Mỗi bit thương cần một lần lặp, nên chia số n bit cần khoảng n lần lặp."),
      exampleCard("Ví dụ minh hoạ 5: đếm lần lặp so sánh – trừ – dịch", {
        given: "chia " + b("1101") + " (13) cho " + b("11") + " (3). Số bị chia có 4 bit; hãy dự đoán trước: mạch cần mấy lần lặp?",
        steps: [
          ["Lặp 1: hạ bit 1, phần đang xét 1. So sánh 1 &lt; 3, bit thương 0, không trừ, số dư 1.", "bước so sánh quyết định có trừ hay không."],
          ["Lặp 2: hạ bit 1, phần đang xét 2 × 1 + 1 = 3. So sánh 3 ≥ 3, bit thương 1, trừ 3 − 3 = 0.", "phần đang xét bằng số chia nên vẫn đủ để trừ."],
          ["Lặp 3: hạ bit 0, phần đang xét 0. So sánh 0 &lt; 3, bit thương 0, số dư 0.", "không đủ chia nên không trừ."],
          ["Lặp 4: hạ bit 1, phần đang xét 1. So sánh 1 &lt; 3, bit thương 0, số dư 1.", "bit cuối cùng đã hạ, nên dừng."],
        ],
        result: "cần <strong>4 lần lặp</strong> (bằng số bit của số bị chia); thương " + b("0100") + " = 4, số dư " + b("1") + " = 1. Trong 4 lần lặp chỉ có 1 lần trừ.",
        check: "4 × 3 + 1 = 13 ✓ và số dư 1 nhỏ hơn số chia 3.",
      }),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      p("Ta làm ba ví dụ: chia hết, chia có dư, và chia ra phần lẻ. Mỗi ví dụ có một bảng ghi lại <strong>từng bước</strong>. Hãy che cột “Bit thương” lại và tự đoán trước khi nhìn."),

      // ---- Ví dụ 1
      el("h3", { text: "Ví dụ 1: 1001 0110 ÷ 110 (150 ÷ 6, chia hết)" }),
      p("<strong>Đầu vào:</strong> số bị chia " + b("1001 0110") + " (8 bit, bằng 150), số chia " + b("110") + " (bằng 6). Bắt đầu với phần đang xét là rỗng (số dư 0), rồi hạ lần lượt 8 bit từ trái sang phải."),
      divTable("10010110", "110", 0),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px", marginTop: "10px" } }, [
        el("li", { html: "<strong>Ba bit đầu</strong> (1, rồi 10, rồi 100) lần lượt bằng 1, 2, 4. Cả ba đều nhỏ hơn 6, nên ghi <strong>0</strong> và không trừ. Các bit 0 này đứng ở đầu thương, nên chưa ảnh hưởng giá trị." }),
        el("li", { html: "<strong>Bit thứ tư:</strong> hạ bit 1, phần đang xét là " + b("1001") + " = 9 ≥ 6. Ghi <strong>1</strong>, rồi trừ: " + b("1001") + " − " + b("110") + " = " + b("11") + " (3)." }),
        el("li", { html: "<strong>Bit thứ năm:</strong> số dư 3 được nhân đôi rồi cộng bit 0 vừa hạ: 2 × 3 + 0 = 6 (" + b("110") + "). 6 ≥ 6 nên ghi <strong>1</strong>, trừ còn 0." }),
        el("li", { html: "<strong>Bit thứ sáu và thứ bảy:</strong> số dư 0, hạ bit 1 được 1 (nhỏ hơn 6, ghi 0); rồi 2 × 1 + 1 = 3 (nhỏ hơn 6, ghi 0). Số dư còn 3." }),
        el("li", { html: "<strong>Bit cuối:</strong> 2 × 3 + 0 = 6 ≥ 6. Ghi <strong>1</strong>, trừ còn 0." }),
      ]),
      p("<strong>Kết quả:</strong> các bit thương là " + b("0001 1001") + ", bỏ các số 0 đứng đầu cho " + b("11001") + " = 16 + 8 + 1 = <strong>25</strong>, số dư <strong>0</strong>."),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Kiểm tra: " }),
        el("span", { html: "thương × số chia + số dư = 25 × 6 + 0 = 150 = số bị chia ✓. Cách kiểm tra này đúng vì chia là phép ngược của nhân, nên nhân lại phải cho số ban đầu." }),
      ]),
      exercise(
        "Tự thử (biến thể của Ví dụ 1: 150 ÷ 6)",
        "Tính " + b("0111 1000") + " ÷ " + b("101") + " (120 ÷ 5). Dự đoán trước: có dư không?",
        [],
        "Hạ lần lượt: 0 (0 &lt; 5, ghi 0); 01 = 1 (ghi 0); 011 = 3 (ghi 0); 0111 = 7 ≥ 5 → ghi 1, 7 − 5 = 2; 2 × 2 + 1 = 5 ≥ 5 → ghi 1, dư 0; 2 × 0 + 0 = 0 → ghi 0; 0 → ghi 0; 0 → ghi 0. Thương " + b("0001 1000") + " = " + b("11000") + " = 24, dư 0. Kiểm tra: 24 × 5 = 120 ✓.",
      ),

      // ---- Ví dụ 2
      el("h3", { text: "Ví dụ 2: 1110 ÷ 11 (14 ÷ 3, có dư)" }),
      p("<strong>Đầu vào:</strong> số bị chia " + b("1110") + " (14), số chia " + b("11") + " (3). 14 không chia hết cho 3 nên ta sẽ có số dư khác 0."),
      divTable("1110", "11", 0),
      p("Bit 1 đầu: 1 &lt; 3, ghi 0. Bit 1 tiếp: 2 × 1 + 1 = 3 ≥ 3, ghi <strong>1</strong>, trừ còn 0. Bit 1 tiếp: 2 × 0 + 1 = 1 &lt; 3, ghi 0. Bit 0 cuối: 2 × 1 + 0 = 2 &lt; 3, ghi 0 và dừng vì hết bit."),
      p("<strong>Kết quả:</strong> thương " + b("0100") + " = <strong>4</strong>, số dư " + b("10") + " = <strong>2</strong>. Số dư 2 nhỏ hơn số chia 3 nên đúng yêu cầu."),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Kiểm tra: " }),
        el("span", { html: "4 × 3 + 2 = 14 ✓." }),
      ]),
      exercise(
        "Tự thử (biến thể của Ví dụ 2: 14 ÷ 3)",
        "Tính " + b("1101") + " ÷ " + b("10") + " (13 ÷ 2). Dự đoán số dư là bao nhiêu và có liên hệ gì với bit cuối của số bị chia?",
        [],
        "Hạ lần lượt: 1 (1 &lt; 2, ghi 0); 2 × 1 + 1 = 3 ≥ 2 → ghi 1, dư 1; 2 × 1 + 0 = 2 ≥ 2 → ghi 1, dư 0; 2 × 0 + 1 = 1 &lt; 2 → ghi 0, dư 1. Thương " + b("0110") + " = 6, dư " + b("1") + " = 1. Kiểm tra: 6 × 2 + 1 = 13 ✓. Số dư chính là bit cuối của số bị chia, vì chia cho 2 là dịch phải một bit và bit rơi ra là số dư.",
      ),

      // ---- Ví dụ 3
      el("h3", { text: "Ví dụ 3: 1011 ÷ 100, lấy tới phần lẻ (11 ÷ 4)" }),
      p("<strong>Đầu vào:</strong> số bị chia " + b("1011") + " (11), số chia " + b("100") + " (4). Ta chia phần nguyên trước, rồi đặt dấu chấm nhị phân và hạ thêm bit 0 để chia tiếp phần dư."),
      divTable("1011", "100", 2),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px", marginTop: "10px" } }, [
        el("li", { html: "<strong>Phần nguyên:</strong> 1 và 2 đều nhỏ hơn 4 (ghi 0, 0). Rồi 2 × 2 + 1 = 5 ≥ 4: ghi 1, dư 1. Cuối cùng 2 × 1 + 1 = 3 &lt; 4: ghi 0, dư " + b("11") + " = 3. Phần nguyên của thương là " + b("10") + " = 2, dư 3." }),
        el("li", { html: "<strong>Đặt dấu chấm</strong> vào thương. Hạ bit 0: 2 × 3 + 0 = 6 (" + b("110") + ") ≥ 4. Ghi <strong>1</strong>, trừ còn 2." }),
        el("li", { html: "<strong>Hạ thêm bit 0:</strong> 2 × 2 + 0 = 4 (" + b("100") + ") ≥ 4. Ghi <strong>1</strong>, trừ còn 0. Số dư bằng 0 nên có thể dừng." }),
      ]),
      p("<strong>Kết quả:</strong> thương " + b("10.11") + " = 2 + 0,5 + 0,25 = <strong>2,75</strong>."),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Kiểm tra: " }),
        el("span", { html: "2,75 × 4 = 11 ✓. Với thương có phần lẻ và dư bằng 0, ta kiểm tra bằng cách nhân thương với số chia ra đúng số bị chia." }),
      ]),
      exercise(
        "Tự thử (biến thể của Ví dụ 3: 11 ÷ 4)",
        "Tính " + b("101") + " ÷ " + b("10") + " (5 ÷ 2), lấy một bit sau dấu chấm. Kết quả thập phân là bao nhiêu?",
        [],
        "Phần nguyên: 1 (1 &lt; 2, ghi 0); 2 × 1 + 0 = 2 ≥ 2 → ghi 1, dư 0; 2 × 0 + 1 = 1 &lt; 2 → ghi 0, dư 1. Phần nguyên " + b("010") + " = 2, dư 1. Đặt dấu chấm, hạ bit 0: 2 × 1 + 0 = 2 ≥ 2 → ghi 1, dư 0. Thương " + b("10.1") + " = 2 + 0,5 = 2,5. Kiểm tra: 2,5 × 2 = 5 ✓.",
      ),
      exampleCard("Ví dụ minh hoạ 6: phần dư không bao giờ về 0 (1 ÷ 3)", {
        given: "tính " + b("1") + " ÷ " + b("11") + " (1 ÷ 3), lấy 4 bit sau dấu chấm. Số bị chia nhỏ hơn số chia. Hãy dự đoán trước: số dư có về 0 không?",
        steps: [
          ["Phần nguyên: hạ bit 1, phần đang xét 1 &lt; 3, ghi 0, số dư 1. Phần nguyên của thương là 0.", "số bị chia nhỏ hơn số chia nên phần nguyên bằng 0 và số dư chính là số bị chia."],
          ["Đặt dấu chấm, hạ bit 0: 2 × 1 = 2 &lt; 3, ghi 0, số dư 2.", "chưa đủ chia nên không trừ."],
          ["Hạ bit 0: 2 × 2 = 4 ≥ 3, ghi 1, 4 − 3 = 1.", "đủ chia nên ghi 1 và trừ."],
          ["Hạ bit 0: 2 × 1 = 2 &lt; 3, ghi 0, số dư 2. Rồi hạ bit 0: 2 × 2 = 4 ≥ 3, ghi 1, số dư 1.", "cặp phần đang xét 2 rồi 4 lặp lại, nên bit thương lặp 0, 1, 0, 1, …"],
        ],
        result: "thương " + b("0.0101") + " = 0,25 + 0,0625 = <strong>0,3125</strong>, số dư cuối vẫn là 1 (tính theo đơn vị của bit lẻ cuối, tức 1/16), nên đây chỉ là giá trị gần đúng của 1/3. Muốn chính xác hơn thì lấy thêm bit lẻ.",
        check: "0,3125 × 3 = 0,9375, còn thiếu 1 − 0,9375 = 0,0625 = 1/16, đúng bằng số dư cuối 1 đơn vị của bit lẻ cuối ✓.",
        mistake: "dừng ngay và cho rằng " + b("0.0101") + " là kết quả chính xác. Chỉ khi số dư cuối bằng 0 thì thương mới chính xác; ở đây số dư luôn lặp 1, 2, 1, 2, … nên không bao giờ về 0.",
      }),
      el("div", { class: "card card-soft-sky", style: { padding: "14px", marginTop: "12px" } }, [
        el("h3", { text: "Ví dụ thực tế: đổi số giây thành phút:giây trên đồng hồ bấm giờ", style: { marginTop: 0 } }),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "Đồng hồ bấm giờ số đếm thời gian bằng <em>một số nguyên nhị phân</em>: số giây đã trôi qua. Nhưng màn hình lại cần hiện dạng phút:giây." }),
          el("li", { html: "Mạch phải lấy số giây <strong>chia cho 60</strong>. Thương là số phút, <strong>số dư</strong> là số giây lẻ. Với 150 giây (" + b("1001 0110") + "): 150 ÷ 60 = 2 dư 30, nên màn hình hiện <strong>2:30</strong>. Kiểm tra: 2 × 60 + 30 = 150." }),
          el("li", { html: "Thiếu phép chia có dư, màn hình chỉ biết “150” mà không tách được phút và giây. Cùng ý đó, chia cho 10 lấy dư sẽ tách được từng chữ số thập phân để hiện lên LED, đúng thứ bài sau cần." }),
        ]),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "<strong>Hãy thử:</strong> ở phần “Thử nghiệm” bên dưới, chọn số bị chia " + b("1001 1100") + " (156) và số chia " + b("1010") + " (10). Thương 15 và số dư 6 là chữ số 6 hàng đơn vị và phần còn lại 15." }),
      ]),
      keyIdea("ví dụ nào ở trên cũng làm cùng một việc: hạ bit, so sánh với số chia, ghi 1 hoặc 0, trừ nếu ghi 1. Cuối cùng luôn kiểm tra bằng thương × số chia + số dư."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Thử nghiệm: chia dài từng bước",
      p("Bây giờ đến lượt bạn điều khiển phép chia. Làm theo bốn bước:"),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "Chọn số bị chia (tối đa 8 bit) và số chia (tối đa 4 bit) bằng cách bấm các bit, hoặc chọn một phép chia mẫu." }),
        el("li", { html: "Ở mỗi bước, quan sát bit vừa hạ xuống và phần đang xét." }),
        el("li", { html: "<strong>Đoán</strong> bit thương là 0 hay 1, rồi bấm <em>Kiểm tra</em>." }),
        el("li", { html: "Cuối cùng, xem phép kiểm tra thương × số chia + số dư." }),
      ]),
      divisionPlayground(),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Thử thách: " }),
        el("span", { html: "đặt số chia là " + b("0010") + " (2) rồi thử vài số bị chia khác nhau. Thương và số dư liên hệ thế nào với số bị chia? Sau đó thử số chia " + b("0100") + " (4)." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Chia cho 2: thương chính là số bị chia bỏ bit cuối (dịch phải 1 bit), số dư là bit cuối bị bỏ. Chia cho 4: bỏ hai bit cuối, hai bit đó là số dư. Đó là lý do chia cho 2ᵏ chỉ là dịch phải k bit." }),
        ]),
      ]),
      p("<span class='small text-2'>Lưu ý: các bit 0 đứng đầu số bị chia không được hạ xuống (giống như không viết số 0 đứng đầu khi chia thập phân). Vì vậy bảng có thể có ít bước hơn 8.</span>"),
      keyIdea("bit thương chỉ phụ thuộc vào một phép so sánh: phần đang xét có ≥ số chia hay không. Nếu bạn đoán đúng mà không cần tính nhẩm “số chia chứa mấy lần”, bạn đã nắm được ý chính."),
    ),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        pitfall("❶ Bỏ bit 0 của thương khi chưa đủ chia", "Mỗi bit hạ xuống phải cho ra <em>một</em> bit thương, kể cả bit 0. Ở Ví dụ 1 (150 ÷ 6), bỏ ba bit 0 đầu thì thương bị ngắn và các bit sau lệch cột. Cách tránh: đếm số bit thương bằng số bit đã hạ."),
        pitfall("❷ Trừ sai khi phải mượn", "Phép trừ trong bước chia là phép trừ nhị phân có số mượn (bài trừ nhị phân). Cách tránh: đổi hai số sang thập phân để kiểm tra phép trừ nhỏ, ví dụ 9 − 6 = 3."),
        pitfall("❸ Quên dấu chấm nhị phân khi lấy phần lẻ", "Nếu viết thương là " + b("1011") + " thay vì " + b("10.11") + ", giá trị khác hẳn (11 thay vì 2,75). Cách tránh: đặt dấu chấm ngay khi hạ bit 0 đầu tiên sau bit cuối của số bị chia."),
        pitfall("❹ Kết thúc khi số dư còn ≥ số chia", "Số dư phải nhỏ hơn số chia. Nếu không, bạn đã ghi thiếu một bit 1 ở đâu đó. Cách tránh: sau mỗi bước, đảm bảo số dư &lt; số chia."),
        pitfall("❺ Chia cho 0", "Số chia bằng 0 không có thương hợp lệ (phần đang xét luôn ≥ 0, nên bước nào cũng “đủ chia” mà không bao giờ hết). Máy tính phải kiểm tra trước. Trình mô phỏng ở trên cũng không cho chia cho 0."),
      ]),
    ),
  );

  // ===== 7. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("binary-division", [
      {
        prompt: "Trong chia nhị phân, mỗi bit của thương có thể là?",
        options: [{ label: "Từ 0 đến 9" }, { label: "0 hoặc 1" }, { label: "0, 1 hoặc 2" }, { label: "Bất kỳ số nào" }],
        answer: 1,
        hint: "Phần đang xét luôn nhỏ hơn 2 lần số chia. Số chia chứa được mấy lần?",
        explanation: "Số dư cũ nhỏ hơn số chia nên phần đang xét nhỏ hơn 2 × số chia. Số chia chứa được tối đa một lần, vậy bit thương chỉ là 0 hoặc 1. “0 đến 9” là của chia thập phân.",
      },
      {
        prompt: "Tính " + b("1100") + " ÷ " + b("11") + ".",
        options: [{ label: "100" }, { label: "11" }, { label: "110" }, { label: "101" }],
        answer: 0,
        hint: "Đổi sang thập phân: 12 ÷ 3 = ?",
        explanation: "12 ÷ 3 = 4 = " + b("100") + ". Theo từng bước: 1 &lt; 3 (ghi 0); 11 = 3 ≥ 3 (ghi 1, dư 0); rồi hai bit 0 cho hai bit thương 0. Thương " + b("0100") + " = " + b("100") + ".",
      },
      {
        prompt: "Bit thương bằng 1 khi nào?",
        options: [
          { label: "Khi bit vừa hạ xuống là 1" },
          { label: "Khi phần đang xét ≥ số chia" },
          { label: "Khi số chia là số lẻ" },
          { label: "Khi phần đang xét < số chia" },
        ],
        answer: 1,
        hint: "Bit thương trả lời câu hỏi “đủ chia chưa?”.",
        explanation: "Bit thương là 1 khi phần đang xét lớn hơn hoặc bằng số chia; lúc đó ta trừ số chia. Bit vừa hạ chỉ góp phần tạo ra phần đang xét, không quyết định bit thương. Nếu phần đang xét nhỏ hơn số chia thì bit thương là 0.",
      },
      {
        prompt: "Chia một số nguyên cho " + b("10") + " (tức 2) rồi lấy phần nguyên tương đương với phép nào?",
        options: [
          { label: "Dịch phải 1 bit" },
          { label: "Dịch trái 1 bit" },
          { label: "Đảo tất cả các bit" },
          { label: "Trừ đi 2" },
        ],
        answer: 0,
        hint: "Nhớ lại: nhân với 2 là dịch trái. Chia là phép ngược.",
        explanation: "Chia cho 2 là phép ngược của nhân 2, nên là dịch phải 1 bit; bit rơi ra là số dư. Ví dụ " + b("1101") + " (13) dịch phải 1 bit thành " + b("110") + " (6), dư 1.",
      },
    ]),
  );

  // ===== 8. Bài tập =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm bài từ dễ đến khó. Hãy tự làm trên giấy trước, rồi dùng gợi ý nếu bị kẹt, và cuối cùng mới mở đáp án. Bạn có thể dùng trình mô phỏng ở trên để kiểm tra."),
      exercise(
        "Bài 1 (cơ bản)",
        "Tính " + b("1100100") + " ÷ " + b("101") + " (100 ÷ 5). Cho biết thương và số dư.",
        [
          "Đổi sang thập phân để biết trước kết quả cần đạt: 100 ÷ 5 = ?",
          "Ba bit đầu cho phần đang xét lần lượt là " + b("1") + ", " + b("11"  ) + ", " + b("110") + " (tức 1, 3, 6). Bit đầu tiên nào có phần đang xét ≥ 5?",
        ],
        "Bảy bit hạ lần lượt là 1, 1, 0, 0, 1, 0, 0. Bước 1: 1 (&lt; 5) → ghi 0, dư 1. Bước 2: 2 × 1 + 1 = 3 (&lt; 5) → ghi 0, dư 3. Bước 3: 2 × 3 + 0 = 6 ≥ 5 → ghi 1, dư 1. Bước 4: 2 × 1 + 0 = 2 → ghi 0, dư 2. Bước 5: 2 × 2 + 1 = 5 ≥ 5 → ghi 1, dư 0. Bước 6 và 7: phần đang xét 0 → ghi 0, 0. Thương " + b("0010100") + " = " + b("10100") + " = 20, số dư 0. Kiểm tra: 20 × 5 = 100 ✓.",
      ),
      exercise(
        "Bài 2 (cơ bản)",
        "Tính " + b("11111") + " ÷ " + b("110") + " (31 ÷ 6). Cho biết thương và số dư.",
        [
          "Đáp án thập phân: 31 = 6 × ? + ?",
          "Ba bit đầu 1, 11, 111: bit nào là bit đầu tiên có phần đang xét ≥ 6?",
        ],
        "Hạ lần lượt: 1 (&lt; 6, ghi 0); 11 = 3 (&lt; 6, ghi 0); 111 = 7 ≥ 6 → ghi 1, dư 1; 2 × 1 + 1 = 3 (&lt; 6, ghi 0); 2 × 3 + 1 = 7 ≥ 6 → ghi 1, dư 1. Thương " + b("00101") + " = " + b("101") + " = 5, số dư " + b("1") + " = 1. Kiểm tra: 5 × 6 + 1 = 31 ✓.",
      ),
      exercise(
        "Bài 3 (vận dụng)",
        "Tính " + b("11011") + " ÷ " + b("100") + " (27 ÷ 4). Viết thương và số dư, rồi viết kết quả dạng có phần lẻ (hai bit sau dấu chấm) và đổi sang thập phân.",
        [
          "Chia cho 4 là dịch phải mấy bit? Bit nào rơi ra làm số dư?",
          "Với số dư " + b("11") + " (3), hạ bit 0: 2 × 3 = 6 so với 4. Sau đó số dư mới là bao nhiêu?",
        ],
        "Dịch phải 2 bit: thương " + b("110") + " = 6, hai bit rơi ra " + b("11") + " = 3 là số dư. Kiểm tra: 6 × 4 + 3 = 27 ✓. Phần lẻ: hạ 0 → 2 × 3 = 6 ≥ 4, ghi 1, dư 2; hạ 0 → 2 × 2 = 4 ≥ 4, ghi 1, dư 0. Kết quả " + b("110.11") + " = 4 + 2 + 0,5 + 0,25 = 6,75. Kiểm tra: 6,75 × 4 = 27 ✓.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Vì sao chia nhị phân <em>không cần “đoán”</em> chữ số thương như chia thập phân? Hãy giải thích bằng lời của bạn.",
        [
          "Khi chia thập phân, mỗi bước bạn phải thử bao nhiêu chữ số thương?",
          "Ở nhị phân, mỗi bước có bao nhiêu khả năng cho bit thương? Phép toán nào đủ để chọn giữa chúng?",
        ],
        "Ở thập phân, chữ số thương có thể là 0 đến 9 nên phải thử nhiều lần nhân số chia. Ở nhị phân, bit thương chỉ là 0 hoặc 1, nên mỗi bước chỉ cần <strong>một</strong> phép so sánh (phần đang xét ≥ số chia hay không) và nếu có thì một phép trừ. Đó cũng là lý do phép chia hợp với mạch so sánh và mạch trừ: mạch chỉ cần lặp lại hai khối quen thuộc, không phải “đoán”.",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Chia dài nhị phân lặp lại ba việc: <strong>hạ bit — so sánh — trừ</strong>. Phần đang xét = 2 × số dư cũ + bit vừa hạ; nếu ≥ số chia thì ghi 1 và trừ, nếu không thì ghi 0.",
        "Mỗi bit thương chỉ là <strong>0 hoặc 1</strong>, nên mỗi bước cần đúng một phép so sánh. Vì thế phép chia dùng lại mạch so sánh và mạch trừ.",
        "Luôn kiểm tra bằng <strong>số bị chia = thương × số chia + số dư</strong>, với số dư nhỏ hơn số chia.",
        "Muốn lấy phần lẻ, đặt dấu chấm nhị phân vào thương rồi hạ thêm bit 0. Các bit sau dấu chấm có trọng số 1/2, 1/4, 1/8, …",
        "Chia cho 2ᵏ là <strong>dịch phải k bit</strong>; các bit rơi ra là số dư. Ứng dụng: đồng hồ bấm giờ chia số giây cho 60 để hiện phút:giây (150 giây thành 2:30).",
        "<strong>Bài kế tiếp:</strong> khi đổi số nhị phân sang BCD (mỗi chữ số thập phân thành một nhóm 4 bit), ta cần lấy chữ số hàng đơn vị, hàng chục, … của một số. Đó chính là chia cho 10 và lấy số dư, nên phép chia của bài này sẽ được dùng lại.",
      ]),
    ),
  );
}

// ============================================================================
// Helpers
// ============================================================================

function termCard(title, html) {
  return el("div", { class: "card", style: { padding: "12px", background: COLORS.surface2 } }, [
    el("strong", { text: title }),
    el("p", { class: "small", style: { margin: "6px 0 0" }, html }),
  ]);
}

// Worked-example card: given, numbered steps (each with a reason), then hidden answer.
function exampleCard(title, { given, steps, result, check, mistake }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html: "<strong>Đề:</strong> " + given }),
    el("div", { style: { overflowX: "auto" } }, [
      el("ol", { style: { lineHeight: "1.7", paddingLeft: "20px" } }, steps.map(([a, why]) =>
        el("li", { html: a + "<br><span class='small text-3'>Vì sao hợp lệ: " + why + "</span>" }),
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

// Warning card for the "Lỗi thường gặp" section.
function pitfall(title, html) {
  return el("div", { class: "card card-soft-peach" }, [
    el("h3", { text: title, style: { marginTop: 0 } }),
    el("p", { html }),
  ]);
}

// Decimal with a Vietnamese comma: 2.75 -> "2,75".
const vn = (x) => String(x).replace(".", ",");
const bin = (x) => x.toString(2);

// Interactive "weights after the binary point": 6 bit switches (4 2 1 . 1/2 1/4 1/8).
function fractionDemo() {
  const weights = [4, 2, 1, 0.5, 0.25, 0.125];
  const names = ["2²", "2¹", "2⁰", "2⁻¹", "2⁻²", "2⁻³"];
  const vals = [1, 0, 0, 0, 0, 0];
  const root = el("div", { class: "card", style: { padding: "12px" } });
  const row = el("div", { style: { display: "flex", gap: "6px", alignItems: "flex-end", overflowX: "auto", padding: "2px" } });
  const result = el("div", { style: { marginTop: "10px" } });
  const btns = [];

  function paint() {
    let total = 0;
    const parts = [];
    vals.forEach((v, i) => {
      btns[i].textContent = String(v);
      btns[i].style.background = v ? COLORS.logic1Bg : COLORS.logic0Bg;
      btns[i].style.borderColor = v ? COLORS.logic1 : COLORS.logic0;
      if (v) { total += weights[i]; parts.push(vn(weights[i])); }
    });
    const text = vals.slice(0, 3).join("") + "." + vals.slice(3).join("");
    result.innerHTML =
      `<div class="mono" style="font-size:16px">${text}₂ = ${parts.length ? parts.join(" + ") : "0"} = <strong>${vn(total)}</strong></div>` +
      `<div class="small text-2" style="margin-top:4px">Chỉ cộng trọng số của những bit đang bằng 1.</div>`;
  }

  vals.forEach((_, i) => {
    const btn = el("button", {
      type: "button",
      class: "btn btn-sm",
      "aria-label": `Bit trọng số ${names[i]}, bấm để đổi 0 và 1`,
      style: { width: "40px", height: "40px", padding: "0", fontFamily: "monospace", fontSize: "18px", fontWeight: "700", color: COLORS.text, border: `2px solid ${COLORS.text}`, flex: "0 0 auto" },
      onclick: () => { vals[i] = vals[i] ? 0 : 1; paint(); },
    });
    btns.push(btn);
    row.appendChild(
      el("div", { style: { display: "flex", flexDirection: "column", alignItems: "center", gap: "3px", flex: "0 0 auto" } }, [
        el("div", { class: "small", style: { color: COLORS.text3, minHeight: "16px" }, text: names[i] }),
        el("div", { class: "small", style: { color: COLORS.text3, minHeight: "16px" }, text: vn(weights[i]) }),
        btn,
      ]),
    );
    if (i === 2) {
      row.appendChild(el("div", { class: "mono", style: { alignSelf: "flex-end", fontSize: "26px", fontWeight: "700", padding: "0 2px 4px" }, text: "." }));
    }
  });
  root.append(row, result);
  paint();
  return root;
}

// ---- Rows of the step table (strings), one per division step ----
function stepRows(res, V, count) {
  return res.steps.slice(0, count).map((s, i) => {
    const hasSub = s.ge;
    const cmp = `${bin(s.current)} (${s.current}) ${s.ge ? "≥" : "&lt;"} ${bin(V)} (${V})`;
    const left = hasSub
      ? `${bin(s.current)} − ${bin(V)} = ${bin(s.remainder)} (${s.remainder})`
      : `${bin(s.remainder)} (${s.remainder})`;
    const brought = s.phase === "frac" ? "0 (sau dấu chấm)" : String(s.broughtBit);
    return [String(i + 1), brought, `${bin(s.current)} (${s.current})`, cmp, String(s.qBit), left];
  });
}

function traceTable(rows) {
  const heads = ["Bước", "Hạ bit", "Phần đang xét", "So với số chia", "Bit thương", "Còn lại (số dư)"];
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, heads.map((h) => el("th", { html: h })))]),
      el("tbody", {}, rows.map((r) =>
        el("tr", {}, r.map((c, i) =>
          el("td", {
            class: "mono",
            style: {
              textAlign: "center",
              whiteSpace: "nowrap",
              background: i === 4 ? (c === "1" ? COLORS.logic1Bg : COLORS.logic0Bg) : "transparent",
              fontWeight: i === 4 ? "700" : "400",
            },
            html: c,
          })))),
      ),
    ]),
  ]);
}

// Static step table for a worked example. dividend / divisor are bit strings (spaces allowed).
function divTable(dividend, divisor, fracBits) {
  const res = longDivisionSteps(dividend.replace(/\s/g, ""), divisor.replace(/\s/g, ""), fracBits);
  const V = parseInt(divisor.replace(/\s/g, ""), 2);
  return traceTable(stepRows(res, V, res.steps.length));
}

// ============================================================================
// Interactive widget: long division step by step, predict the quotient bit first.
// ============================================================================
function divisionPlayground() {
  const PRESETS = [
    { label: "150 ÷ 6", D: 150, V: 6, f: 0 },
    { label: "14 ÷ 3 (có dư)", D: 14, V: 3, f: 0 },
    { label: "11 ÷ 4 (phần lẻ)", D: 11, V: 4, f: 2 },
    { label: "27 ÷ 4", D: 27, V: 4, f: 2 },
  ];
  let D = 150, V = 6, frac = 0;
  let shown = 0, pick = null, feedback = "", res = null;

  const btnClass = (on) => (on ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm");
  const root = el("div", { class: "card", style: { padding: "12px" } });
  const presetBar = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" } });
  const inputs = el("div", { style: { marginTop: "10px" } });
  const fracBar = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginTop: "10px" } });
  const stripHost = el("div", { style: { marginTop: "12px" } });
  const tableHost = el("div", { style: { marginTop: "10px" } });
  const panel = el("div", { style: { marginTop: "10px", padding: "10px 12px", background: COLORS.surface2, borderRadius: "8px" } });
  root.append(presetBar, inputs, fracBar, stripHost, tableHost, panel);

  let rowD, rowV;

  function paintBars() {
    presetBar.replaceChildren(
      el("span", { class: "small", text: "Phép chia mẫu:" }),
      ...PRESETS.map((s) =>
        el("button", { type: "button", class: "btn btn-outline btn-sm", text: s.label, onclick: () => apply(s.D, s.V, s.f) }),
      ),
    );
    fracBar.replaceChildren(
      el("span", { class: "small", text: "Số bit lẻ cần lấy thêm sau dấu chấm:" }),
      ...[0, 1, 2, 3].map((k) =>
        el("button", { type: "button", class: btnClass(frac === k), text: String(k), style: { minWidth: "36px" }, onclick: () => { frac = k; paintBars(); recompute(); } }),
      ),
    );
  }

  function buildInputs() {
    rowD = bitRow({ n: 8, value: D, labels: ["7", "6", "5", "4", "3", "2", "1", "0"], onChange: (v) => { D = v; recompute(); } });
    rowV = bitRow({ n: 4, value: V, labels: ["3", "2", "1", "0"], onChange: (v) => { V = v; recompute(); } });
    inputs.replaceChildren(
      el("div", { class: "small text-2", text: "Số bị chia (8 bit; số nhỏ trên nút là chỉ số bit):" }),
      rowD,
      el("div", { class: "small text-2", style: { marginTop: "8px" }, text: "Số chia (4 bit, phải khác 0):" }),
      rowV,
    );
  }

  function apply(d, v, f) {
    D = d; V = v; frac = f;
    paintBars();
    buildInputs();
    recompute();
  }

  function recompute() {
    shown = 0; pick = null; feedback = "";
    res = V > 0 ? longDivisionSteps(D, V, frac) : null;
    paintAll();
  }

  // Dividend bits with the quotient bits underneath, aligned column by column.
  function strip() {
    const bits = D.toString(2).split("");
    const cells = bits.map((c, i) => ({ top: c, kind: i < shown ? (i === shown - 1 ? "now" : "done") : "todo", i }));
    const nInt = bits.length;
    if (frac > 0) {
      cells.push({ top: ".", kind: "dot" });
      for (let k = 0; k < frac; k++) cells.push({ top: "0", kind: nInt + k < shown ? (nInt + k === shown - 1 ? "now" : "done") : "todo", i: nInt + k, dim: true });
    }
    const bg = { now: COLORS.butter, done: COLORS.surface3, todo: COLORS.surface, dot: "transparent" };
    const cellStyle = (k, extra = {}) => ({
      width: "28px", height: "30px", textAlign: "center", fontFamily: "monospace", fontSize: "16px",
      fontWeight: "700", background: bg[k], border: k === "dot" ? "none" : `1px solid ${COLORS.border}`, padding: "0",
      color: COLORS.text, ...extra,
    });
    const topRow = el("tr", {}, [
      el("th", { class: "small", style: { textAlign: "left", paddingRight: "8px", whiteSpace: "nowrap", fontWeight: "600" }, text: "Số bị chia" }),
      ...cells.map((c) => el("td", { style: cellStyle(c.kind, c.dim ? { color: COLORS.text3 } : {}), text: c.top })),
    ]);
    const botRow = el("tr", {}, [
      el("th", { class: "small", style: { textAlign: "left", paddingRight: "8px", whiteSpace: "nowrap", fontWeight: "600" }, text: "Thương" }),
      ...cells.map((c) => {
        if (c.kind === "dot") return el("td", { style: cellStyle("dot"), text: "." });
        const st = res && c.i < shown ? res.steps[c.i] : null;
        return el("td", {
          style: cellStyle(st ? "done" : "todo", st ? { background: st.qBit ? COLORS.logic1Bg : COLORS.logic0Bg } : { color: COLORS.text3 }),
          text: st ? String(st.qBit) : "·",
        });
      }),
    ]);
    return el("div", { style: { overflowX: "auto" } }, [
      el("table", { style: { borderCollapse: "separate", borderSpacing: "2px" } }, [el("tbody", {}, [topRow, botRow])]),
    ]);
  }

  function paintAll() {
    if (!res) {
      stripHost.replaceChildren();
      tableHost.replaceChildren();
      panel.replaceChildren(
        el("div", { class: "alert alert-warning", html: "<strong>Số chia đang bằng 0.</strong> Không thể chia cho 0. Hãy bật ít nhất một bit của số chia." }),
      );
      return;
    }
    stripHost.replaceChildren(strip());
    tableHost.replaceChildren(shown > 0 ? traceTable(stepRows(res, V, shown)) : el("div", { class: "small text-3", text: "Bảng các bước sẽ hiện ở đây khi bạn đi từng bước." }));
    updatePanel();
  }

  function choice() {
    return el("span", { style: { display: "inline-flex", alignItems: "center", gap: "6px", marginRight: "14px" } }, [
      el("strong", { text: "Bit thương:" }),
      ...[0, 1].map((v) =>
        el("button", { type: "button", class: btnClass(pick === v), text: String(v), style: { minWidth: "36px" }, onclick: () => { pick = v; paintAll(); } }),
      ),
    ]);
  }

  function updatePanel() {
    panel.replaceChildren();
    const total = res.steps.length;

    if (shown >= total) {
      const rem = res.remainder;
      let check = `${res.quotient} × ${V} + ${rem} = ${res.quotient * V + rem} = ${D} ✓`;
      let note = "";
      if (frac > 0) {
        const exact = res.finalRemainder === 0;
        check += `<br>Dạng có phần lẻ: ${res.quotientBinary}₂ = ${vn(res.value)}; ${vn(res.value)} × ${V} = ${vn(res.value * V)}`;
        note = exact
          ? " Số dư cuối bằng 0 nên phép chia đã chính xác."
          : ` Số dư cuối chưa bằng 0 (còn ${res.finalRemainder} đơn vị của bit lẻ cuối), nên thương này chỉ gần đúng. Tăng số bit lẻ để chính xác hơn.`;
      }
      const doneNodes = [
        el("div", { html: `<strong>Xong!</strong> ${D} ÷ ${V}: thương = <span class="mono">${res.quotientBits}</span>₂ = ${res.quotient}, số dư = <span class="mono">${bin(rem)}</span>₂ = ${rem}.` }),
        res.quotientBits !== res.quotientBinary
          ? el("div", { style: { marginTop: "6px" }, html: `Thương có phần lẻ: <span class="mono">${res.quotientBinary}</span>₂ = ${vn(res.value)}.${note}` })
          : null,
        el("div", { class: "alert alert-info", style: { marginTop: "8px" }, html: `<strong>Kiểm tra:</strong> ${check}` }),
        el("div", { class: "small text-2", style: { marginTop: "6px" }, html: "Số dư luôn nhỏ hơn số chia, và các bit 0 đứng đầu thương được bỏ khi đọc giá trị." }),
        el("button", { type: "button", class: "btn btn-outline btn-sm", style: { marginTop: "8px" }, text: "Làm lại", onclick: recompute }),
      ];
      panel.append(...doneNodes.filter(Boolean));
      return;
    }

    const s = res.steps[shown];
    const prevRem = shown === 0 ? 0 : res.steps[shown - 1].remainder;
    const what = s.phase === "frac"
      ? `Đã hết bit, hạ bit 0 sau dấu chấm.`
      : `Hạ bit <b>${s.broughtBit}</b>.`;
    const form = shown === 0 && s.phase === "int"
      ? `Phần đang xét = <b>${bin(s.current)}</b> (${s.current})`
      : `Phần đang xét = 2 × ${prevRem} + ${s.broughtBit} = <b>${bin(s.current)}</b> (${s.current})`;
    panel.append(
      el("div", { html: `<strong>Bước ${shown + 1}/${total}:</strong> ${what} ${form}. Số chia = <b>${bin(V)}</b> (${V}).` }),
      el("div", { style: { marginTop: "8px" }, html: "Phần đang xét có ≥ số chia không? Hãy đoán bit thương trước khi kiểm tra." }),
      el("div", { style: { marginTop: "8px" } }, [choice()]),
      el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "10px" } }, [
        el("button", { type: "button", class: "btn btn-primary btn-sm", text: "Kiểm tra", onclick: check }),
        el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Xem đáp án bước này", onclick: () => advance("") }),
        el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Hiện tất cả", onclick: () => { shown = total; pick = null; feedback = ""; paintAll(); } }),
        el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Làm lại", onclick: recompute }),
      ]),
      el("div", { style: { marginTop: "8px", minHeight: "20px" }, html: feedback }),
    );
  }

  function advance(msg) {
    pick = null;
    feedback = msg;
    shown += 1;
    paintAll();
  }

  function check() {
    const s = res.steps[shown];
    if (pick === null) {
      feedback = "Hãy chọn bit thương (0 hoặc 1) trước khi kiểm tra.";
      updatePanel();
      return;
    }
    if (pick === s.qBit) {
      const why = s.ge
        ? `${s.current} ≥ ${V} nên ghi 1 và trừ: ${s.current} − ${V} = ${s.remainder}.`
        : `${s.current} &lt; ${V} nên ghi 0, không trừ; số dư vẫn là ${s.remainder}.`;
      advance(`<strong>✔ Đúng rồi!</strong> ${why}`);
    } else {
      feedback = `<strong>✘ Chưa đúng.</strong> Hãy so sánh phần đang xét (${s.current}) với số chia (${V}): nếu phần đang xét ≥ số chia thì bit thương là 1, ngược lại là 0. Thử lại nhé.`;
      updatePanel();
    }
  }

  paintBars();
  buildInputs();
  recompute();
  return root;
}
