// Lesson 42: Cộng BCD và mạch cộng BCD (C5-L13).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { drawWire, drawPort } from "../utils/gates.js";
import { bcdAddDigit } from "../utils/arith.js";
import { columnOpTable } from "../utils/arith-ui.js";
import { adderBlock } from "../utils/adders.js";

const SVG_NS = "http://www.w3.org/2000/svg";

export default {
  id: "bcd-adder",
  order: 42,
  title: "Cộng BCD và mạch cộng BCD",
  subtitle: "Cộng như nhị phân, rồi “hiệu chỉnh +6” khi kết quả vượt quá 9.",
  objective:
    "Cộng hai số BCD bằng cách cộng nhị phân từng nhóm 4 bit rồi cộng thêm 0110 khi kết quả lớn hơn 9 hoặc có nhớ ra; lập biểu thức phát hiện V = CO + P₃P₂ + P₃P₁; giải thích sơ đồ mạch cộng BCD gồm hai mạch cộng 4 bit; và cộng BCD nhiều chữ số.",
  render,
};

// ============================================================================
// Small formatting helpers
// ============================================================================
const b = (s) => `<span class='mono'>${s}₂</span>`; // binary literal with subscript 2
const mono = (s) => `<span class='mono'>${s}</span>`;
const bin = (v, n = 4) => v.toString(2).padStart(n, "0");
const CO = "C<sub>O</sub>";
const CI = "C<sub>I</sub>";
const P3P2 = "P₃P₂";
const P3P1 = "P₃P₁";
const VEXPR = `V = ${CO} + ${P3P2} + ${P3P1}`;

function keyIdea(html) {
  return el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
    el("strong", { text: "Ý chính: " }),
    el("span", { html }),
  ]);
}

function warnBox(title, html) {
  return el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
    el("strong", { text: title + " " }),
    el("span", { html }),
  ]);
}

// "Tự thử" card: the answer stays hidden until the learner opens it.
function tryIt(promptHtml, answerHtml) {
  return el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
    el("strong", { text: "Tự thử: " }),
    el("span", { html: promptHtml }),
    el("details", { style: { marginTop: "6px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Xem đáp án (hãy dự đoán trước)" }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: answerHtml }),
    ]),
  ]);
}

// Worked-example card: Đề -> từng bước (kèm lý do) -> đáp án giấu trong <details>.
function exampleCard(title, { given, steps, result, check, mistake }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html: "<strong>Đề:</strong> " + given }),
    el("div", { style: { overflowX: "auto" } }, [
      el("ol", { style: { lineHeight: "1.7", paddingLeft: "20px" } }, steps.map(([a, why]) =>
        el("li", { html: a + "<br><span class='small text-3'>Vì sao hợp lệ: " + why + "</span>" }),
      )),
    ]),
    el("details", { style: { marginTop: "8px" } }, [
      el("summary", { text: "Xem kết quả và kiểm tra", style: { cursor: "pointer", fontWeight: "600" } }),
      el("p", { html: "<strong>Kết quả:</strong> " + result }),
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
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
      p("Sau bài này, bạn có thể:"),
      el("ul", { style: { lineHeight: "1.8", margin: "0 0 8px", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Cộng</strong> hai chữ số BCD: cộng nhị phân, rồi cộng thêm " + b("0110") + " nếu kết quả lớn hơn 9 hoặc có nhớ ra." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao số hiệu chỉnh là 6 (= 16 − 10)." }),
        el("li", { html: "<strong>Lập</strong> biểu thức phát hiện cần hiệu chỉnh: " + VEXPR + "." }),
        el("li", { html: "<strong>Đọc</strong> sơ đồ mạch cộng BCD (hai mạch cộng 4 bit và một mạch nhỏ tạo V) và <strong>cộng</strong> BCD nhiều chữ số." }),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
        el("strong", { text: "Bạn cần biết trước: " }),
        el("span", { html: "BCD là cách ghi mỗi chữ số thập phân bằng một nhóm 4 bit (bài 10); mạch cộng 4 bit nối tiếp số nhớ với C<sub>I</sub>, C<sub>O</sub> (bài 33); cách đọc bìa Karnaugh 4 biến (bài 19–20); và việc chuyển nhị phân ↔ BCD ở bài 40." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: máy tính bỏ túi cộng 7 + 5",
      p("Máy tính bỏ túi giữ mỗi chữ số của màn hình bằng một nhóm BCD 4 bit, và mỗi nhóm điều khiển một LED 7 đoạn (bài 10, bài 24). Bạn bấm <strong>7 + 5</strong>. Màn hình phải hiện <strong>1 2</strong>, tức hai nhóm " + b("0001") + " và " + b("0010") + "."),
      p("Mạch cộng 4 bit ở bài 33 chỉ biết cộng nhị phân. Hãy xem nó cho ra gì:"),
      el("div", { class: "card", style: { overflowX: "auto", padding: "12px" } }, [
        el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
          el("thead", {}, [el("tr", {}, ["Phép cộng", "Cộng nhị phân 4 bit", "BCD cần có", "Nhận xét"].map((h) => el("th", { text: h })))]),
          el("tbody", {}, [
            introRow("3 + 4", "0011 + 0100 = 0111", "0000 0111", "Khớp. Không cần sửa.", true),
            introRow("7 + 5", "0111 + 0101 = 1100", "0001 0010", "1100 không phải chữ số BCD nào.", false),
            introRow("9 + 8", "1001 + 1000 = 1 0001", "0001 0111", "Phần 0001 trông hợp lệ nhưng sai.", false),
          ]),
        ]),
      ]),
      p("Hai dòng cuối cho thấy mạch cộng nhị phân <em>không tự cho ra BCD đúng</em> khi tổng từ 10 trở lên. Ta cần một bước sửa. Câu hỏi của bài này: <strong>sửa thế nào, và khi nào cần sửa?</strong>"),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Phép ví von bộ đếm cơ khí. " }),
        el("span", { html: "Hãy tưởng tượng một bánh xe có <strong>16 răng</strong>, nhưng chỉ in các số 0 đến 9 lên 10 răng đầu; 6 răng sau để trống. Khi bánh quay qua số 9, nó phải <em>nhảy qua 6 răng trống</em> mới về số 0 và đẩy bánh bên cạnh lên một nấc. Việc “nhảy qua răng trống” chính là việc cộng thêm 6.<br><span class='small text-2'><strong>Chỗ khác với thực tế:</strong> một bộ đếm cơ khí thật chỉ có 10 răng nên không có răng trống. Ở đây ta mô tả mạch nhị phân: nhóm 4 bit luôn có 16 trạng thái, dù BCD chỉ dùng 10.</span>" }),
      ]),
      keyIdea("nhóm 4 bit có 16 trạng thái, chữ số thập phân chỉ có 10. Sáu trạng thái dư là nguồn gốc của mọi rắc rối khi cộng BCD."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: cộng nhị phân rồi hiệu chỉnh +6",

      el("h3", { text: "Nhắc lại và đặt tên" }),
      p("Một nhóm BCD hợp lệ có giá trị từ " + b("0000") + " đến " + b("1001") + " (0 đến 9). Sáu tổ hợp " + b("1010") + " … " + b("1111") + " (10 đến 15) không biểu diễn chữ số nào; ta gọi chúng là <strong>trạng thái bỏ</strong> (còn gọi là nibble không hợp lệ ở bài 10)."),
      p("Khi cộng hai chữ số BCD X và Y, mạch cộng 4 bit cho ra " + mono("C<sub>O</sub> P₃P₂P₁P₀") + ". Đây là <strong>kết quả thô</strong>: kết quả của phép cộng nhị phân thông thường, <em>trước</em> khi sửa. Trong đó " + CO + " là số nhớ ra, còn P₃P₂P₁P₀ là bốn bit tổng thô. Nếu có thêm số nhớ vào " + CI + " từ chữ số thấp hơn, tổng thật là X + Y + " + CI + "; vì mỗi chữ số tối đa 9 nên tổng thật tối đa 9 + 9 + 1 = <strong>19</strong>."),
      exampleCard("Ví dụ minh hoạ 1: đọc kết quả thô " + CO + " P₃P₂P₁P₀", {
        given: "Hai trường hợp: (a) X = " + b("0110") + " (6), Y = " + b("0011") + " (3), " + CI + " = 0; (b) X = " + b("0101") + " (5), Y = " + b("0101") + " (5), " + CI + " = 1 (có số nhớ vào từ chữ số thấp hơn). Với mỗi trường hợp, ghi kết quả thô và cho biết P₃P₂P₁P₀ có phải chữ số BCD hợp lệ không.",
        steps: [
          ["(a) Cộng nhị phân: " + b("0110") + " + " + b("0011") + " = " + b("1001") + ". Không có nhớ ra nên " + CO + " = 0. Kết quả thô = " + mono("0 1001") + ".", "mạch cộng 4 bit (bài 33) cộng như nhị phân thường; tổng 9 nhỏ hơn 16 nên không sinh bit nhớ ra."],
          ["(a) P₃P₂P₁P₀ = " + b("1001") + " = 9, nằm trong khoảng " + b("0000") + " … " + b("1001") + " ⇒ <strong>hợp lệ</strong>.", "nhóm BCD hợp lệ có giá trị 0 đến 9; 9 là giá trị lớn nhất còn hợp lệ."],
          ["(b) Cộng cả số nhớ vào: " + b("0101") + " + " + b("0101") + " + 1 = " + b("1011") + ". " + CO + " = 0. Kết quả thô = " + mono("0 1011") + ".", CI + " đi vào cột bit 0 như ở bài 33, nên tổng thật là X + Y + " + CI + " = 5 + 5 + 1 = 11."],
          ["(b) P₃P₂P₁P₀ = " + b("1011") + " = 11, nằm trong " + b("1010") + " … " + b("1111") + " ⇒ <strong>trạng thái bỏ</strong>.", "sáu tổ hợp 10 đến 15 không ứng với chữ số thập phân nào."],
        ],
        result: "(a) thô " + mono("0 1001") + ", hợp lệ (chữ số 9). (b) thô " + mono("0 1011") + ", rơi vào trạng thái bỏ.",
        check: "Đổi về thập phân: (a) 6 + 3 = 9 = " + b("1001") + " ✔; (b) 5 + 5 + 1 = 11 = " + b("1011") + " ✔. Cả hai tổng đều không vượt quá 19.",
        mistake: "quên cộng " + CI + " ở (b): " + b("0101") + " + " + b("0101") + " = " + b("1010") + " (10). Kết quả vẫn là trạng thái bỏ nhưng sai giá trị (10 thay vì 11), nên chữ số cuối cùng sẽ lệch đi 1.",
      }),

      el("h3", { text: "Quy tắc hiệu chỉnh" }),
      el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
        el("ol", { style: { margin: 0, paddingLeft: "20px", lineHeight: "1.8" } }, [
          el("li", { html: "Cộng hai nhóm (và số nhớ vào) như nhị phân, được kết quả thô " + mono("C<sub>O</sub> P₃P₂P₁P₀") + "." }),
          el("li", { html: "Nếu kết quả thô <strong>lớn hơn 9</strong> <em>hoặc</em> <strong>có nhớ ra</strong> (" + CO + " = 1, tức tổng thật ≥ 16): cộng thêm " + b("0110") + " vào 4 bit P₃P₂P₁P₀ và đặt <strong>số nhớ BCD</strong> sang chữ số kế = 1." }),
          el("li", { html: "Ngược lại: giữ nguyên P₃P₂P₁P₀, số nhớ BCD = 0." }),
        ]),
      ]),
      p("<span class='small text-2'><strong>Số nhớ BCD</strong> là số nhớ sang chữ số thập phân kế tiếp (mang giá trị 10), khác với " + CO + " là số nhớ của phép cộng nhị phân (mang giá trị 16). Hai số nhớ này có thể khác nhau, và ta sẽ thấy vì sao ngay sau đây.</span>"),
      exampleCard("Ví dụ minh hoạ 2: áp dụng quy tắc cho hai nhánh “lớn hơn 9” và “có nhớ ra”", {
        given: "(a) X = " + b("0100") + " (4), Y = " + b("0101") + " (5), " + CI + " = 1. (b) X = " + b("1001") + " (9), Y = " + b("1001") + " (9), " + CI + " = 1 (tổng lớn nhất có thể, 19). Áp dụng ba bước của quy tắc. Hãy dự đoán trước: trường hợp nào rơi vào nhánh “lớn hơn 9”, trường hợp nào rơi vào nhánh “có nhớ ra”?",
        steps: [
          ["(a) Bước 1: " + b("0100") + " + " + b("0101") + " + 1 = " + b("1010") + ", " + CO + " = 0. Thô = " + mono("0 1010") + ".", "cộng như nhị phân, gồm cả số nhớ vào."],
          ["(a) Bước 2: P = " + b("1010") + " = 10 > 9 ⇒ cộng " + b("0110") + ": " + b("1010") + " + " + b("0110") + " = " + b("1 0000") + ". Giữ 4 bit " + b("0000") + ", số nhớ BCD = 1.", "nhánh “lớn hơn 9” của quy tắc; 10 là 1 chục và 0 đơn vị."],
          ["(b) Bước 1: " + b("1001") + " + " + b("1001") + " + 1 = " + b("1 0011") + ". Thô: " + CO + " = 1, P = " + b("0011") + ".", "tổng 19 ≥ 16 nên mạch cộng 4 bit sinh nhớ ra."],
          ["(b) Bước 2: P = " + b("0011") + " = 3 <em>không</em> lớn hơn 9, nhưng " + CO + " = 1 ⇒ vẫn cộng " + b("0110") + ": " + b("0011") + " + " + b("0110") + " = " + b("1001") + ". Số nhớ BCD = 1.", "nhánh “có nhớ ra” của quy tắc; chỉ cần một trong hai điều kiện đúng là phải hiệu chỉnh."],
        ],
        result: "(a) số nhớ BCD 1, chữ số " + b("0000") + " ⇒ BCD <strong>0001 0000</strong> = 10. (b) số nhớ BCD 1, chữ số " + b("1001") + " ⇒ BCD <strong>0001 1001</strong> = 19.",
        check: "Số nhớ BCD × 10 + chữ số: (a) 1 × 10 + 0 = 10 = 4 + 5 + 1 ✔; (b) 1 × 10 + 9 = 19 = 9 + 9 + 1 ✔. Để ý ở (b): phép cộng " + b("0011") + " + " + b("0110") + " <em>không</em> sinh nhớ, nhưng số nhớ BCD vẫn là 1 vì đã có " + CO + " = 1. Đó là lý do số nhớ BCD và " + CO + " là hai thứ khác nhau.",
        mistake: "ở (b), chỉ xét “lớn hơn 9” rồi giữ nguyên " + b("0011") + ", đọc thành 1 | 3 = 13 thay vì 19.",
      }),

      el("h3", { text: "Vì sao cộng đúng 6?" }),
      p("Thử mọi tổng thật từ 10 đến 19. Với mỗi tổng, ta muốn có <em>số nhớ BCD = 1</em> và chữ số = (tổng − 10). Bảng cho thấy +6 làm được điều đó ở cả hai trường hợp:"),
      whyPlus6Table(),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Tổng 10 đến 15:</strong> kết quả thô rơi vào sáu trạng thái bỏ. Cộng 6 đẩy nó vượt qua 16, 4 bit còn lại là tổng − 10, và nhớ ra của phép cộng này chính là số nhớ BCD." }),
        el("li", { html: "<strong>Tổng 16 đến 19:</strong> 4 bit đã “quay vòng” về 0000…0011 (mất 16). Nhưng một chục thập phân chỉ đáng 10, nên cần bù thêm 16 − 10 = 6 để được tổng − 10." }),
      ]),
      p("Lý do gốc: nhóm 4 bit “đầy” sau 16 giá trị, còn chữ số thập phân “đầy” sau 10. Chênh nhau <strong>16 − 10 = 6</strong>, đúng bằng số trạng thái bỏ. Cộng 6 là nhảy qua chúng."),
      warnBox("Lỗi hay gặp:", "chỉ hiệu chỉnh khi kết quả thô <em>lớn hơn 9</em>. Với 9 + 8 = " + b("1 0001") + ", phần 4 bit " + b("0001") + " trông hợp lệ, nhưng đã có nhớ ra nên vẫn <strong>phải cộng 6</strong>. Hãy luôn kiểm tra cả " + CO + "."),
      exampleCard("Ví dụ minh hoạ 3: vì sao +6 cho đúng chữ số với tổng 11", {
        given: "Lấy lại kết quả thô " + mono("0 1011") + " (tổng 11) ở Ví dụ minh hoạ 1(b). Chữ số đơn vị cần có là 11 − 10 = 1, nhớ 1 chục. Hãy cho thấy “cộng " + b("0110") + " rồi giữ 4 bit thấp” chính là “bớt đi 10”.",
        steps: [
          ["Cộng 6: " + b("1011") + " + " + b("0110") + " = " + b("1 0001") + ", tức 11 + 6 = 17.", "cộng nhị phân thường; 17 cần 5 bit nên sinh bit nhớ ra."],
          ["Giữ 4 bit thấp " + b("0001") + ", tách bit nhớ ra (bit này mang giá trị 16): 17 − 16 = 1.", "nhóm 4 bit chỉ giữ được 0 đến 15; bit thứ năm có trọng số 2⁴ = 16."],
          ["Gộp hai bước: +6 rồi −16 tức là −10. Chữ số còn lại " + b("0001") + " = 11 − 10.", "6 − 16 = −10: ta đã “trả” đúng 10 cho hàng chục, và bit nhớ ra trở thành số nhớ BCD."],
        ],
        result: "Chữ số " + b("0001") + ", nhớ BCD 1 ⇒ BCD <strong>0001 0001</strong> = 11.",
        check: "Dòng tổng 11 trong bảng phía trên cũng cho " + b("0001") + " ✔. Với nhánh có nhớ ra (Ví dụ minh hoạ 2(b), tổng 19): P = " + b("0011") + " = 19 − 16, cộng 6 được " + b("1001") + " = 9 = 19 − 10 ✔. Cả hai nhánh đều bớt đúng 10.",
        mistake: "nghĩ rằng phải cộng 10 vì “một chục là 10”: " + b("1011") + " + " + b("1010") + " = " + b("1 0101") + ", 4 bit thấp " + b("0101") + " (5) là sai. Ta cần <em>bớt</em> 10 khỏi nhóm này; trong nhóm 4 bit, bớt 10 tương đương cộng 6 rồi bỏ bit 16.",
      }),

      el("h3", { text: "Mạch phát hiện: lập biểu thức V" }),
      p("Mạch không “nhìn” rồi tự quyết như người. Ta cần một tín hiệu <strong>V</strong> (V = 1 nghĩa là cần hiệu chỉnh) tính từ " + CO + " và P₃P₂P₁P₀. Đây là bài toán thiết kế mạch tổ hợp quen thuộc (bài 18): lập bảng chân trị, rồi rút gọn. Có 5 đầu vào, nhưng chỉ có các tổng thật 0 đến 19 xảy ra:"),
      vTruthTable(),
      p("Hãy rút gọn bằng bìa Karnaugh. Trước hết xét <strong>" + CO + " = 0</strong> (tổng 0 đến 15): V = 1 đúng khi P ≥ 10, tức các ô 1010 … 1111 (bài 19–20):"),
      kmapV(),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Nhóm 4 ô hàng P₃P₂ = 11</strong> (các ô 12 … 15): cho số hạng " + P3P2 + "." }),
        el("li", { html: "<strong>Nhóm 4 ô P₃ = 1 và P₁ = 1</strong> (các ô 10, 11, 14, 15): cho số hạng " + P3P1 + "." }),
        el("li", { html: "Khi <strong>" + CO + " = 1</strong> (tổng 16 đến 19): V luôn bằng 1, vì cần hiệu chỉnh bất kể P. Ta thêm số hạng " + CO + "." }),
      ]),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", fontSize: "18px", fontWeight: "700" }, html: VEXPR }),
      p("Đọc bằng lời: “cần hiệu chỉnh nếu có nhớ ra, hoặc P ≥ 12 (P₃P₂), hoặc P là 10, 11, 14, 15 (P₃P₁)”. Mạch chỉ cần <strong>2 cổng AND và 1 cổng OR</strong> (OR ba ngõ vào, hoặc hai OR hai ngõ vào ghép nối)."),
      warnBox("Đừng nhầm V với cờ tràn:", "ở bài 35, chữ <strong>V</strong> là cờ tràn số của số có dấu. Trong bài này, theo cách gọi của giáo trình, V là tín hiệu “cần hiệu chỉnh”, đồng thời là số nhớ BCD. Hai thứ này không liên quan nhau."),
      exampleCard("Ví dụ minh hoạ 4: tính V cho ba kết quả thô", {
        given: "Tính " + VEXPR + " cho: (a) thô " + mono("0 1001") + " (tổng 9); (b) thô " + mono("0 1010") + " (tổng 10); (c) thô " + mono("1 0000") + " (tổng 16).",
        steps: [
          ["(a) " + CO + " = 0; P₃P₂ = 1·0 = 0; P₃P₁ = 1·0 = 0 ⇒ V = 0 + 0 + 0 = <strong>0</strong>.", "AND bằng 1 chỉ khi cả hai bit bằng 1; OR bằng 0 khi mọi số hạng bằng 0."],
          ["(b) " + CO + " = 0; P₃P₂ = 1·0 = 0; P₃P₁ = 1·1 = 1 ⇒ V = 0 + 0 + 1 = <strong>1</strong>.", "chỉ cần một số hạng bằng 1 thì OR bằng 1. Trên bìa Karnaugh, ô 10 nằm trong nhóm xanh " + P3P1 + "."],
          ["(c) " + CO + " = 1; P₃P₂ = 0·0 = 0; P₃P₁ = 0·0 = 0 ⇒ V = 1 + 0 + 0 = <strong>1</strong>.", "số hạng " + CO + " một mình đã bằng 1, dù cả 4 bit P đều bằng 0."],
        ],
        result: "(a) V = 0, giữ nguyên; (b) V = 1; (c) V = 1.",
        check: "Đối chiếu bảng chân trị V phía trên: tổng 9 thuộc dòng “0 … 9” có V = 0; dòng 10 và dòng 16 có V = 1 ✔. Cũng khớp quy tắc bằng lời: 9 không lớn hơn 9 và không có nhớ ra; 10 > 9; 16 có nhớ ra.",
        mistake: "bỏ số hạng " + CO + " (dùng V = " + P3P2 + " + " + P3P1 + ") thì (c) cho V = 0, mạch quên sửa tổng 16. Còn nếu dùng mỗi P₃ thì (a) cho V = 1, mạch sửa nhầm chữ số 9 vốn hợp lệ.",
      }),

      el("h3", { text: "Sơ đồ mạch cộng BCD một chữ số" }),
      p("Dòng tín hiệu đi qua mạch (hình sống ở phần Minh họa bên dưới) như sau:"),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Mạch cộng 4 bit thứ nhất</strong> cộng X₃…X₀ + Y₃…Y₀ (và " + CI + ") ra kết quả thô " + mono("C<sub>O</sub> P₃…P₀") + "." }),
        el("li", { html: "<strong>Mạch phát hiện</strong> (2 AND + 1 OR) nhận " + CO + " và P₃, P₂, P₁, rồi tính V." }),
        el("li", { html: "<strong>Mạch cộng 4 bit thứ hai</strong> cộng P₃…P₀ với số hiệu chỉnh " + mono("0VV0") + ". Nếu V = 0 thì cộng " + b("0000") + " (không đổi); nếu V = 1 thì cộng " + b("0110") + ". Ngõ ra S₃…S₀ là chữ số BCD kết quả." }),
        el("li", { html: "<strong>V chính là số nhớ BCD</strong> đưa sang chữ số kế. Số nhớ ra của mạch cộng thứ hai được bỏ qua, vì V đã nói đủ." }),
      ]),
      p("<strong>Vì sao ngõ vào “0VV0”?</strong> Số hiệu chỉnh chỉ có thể là " + b("0000") + " hoặc " + b("0110") + ". Viết bit 3 đến bit 0: bit 3 và bit 0 luôn bằng 0 nên nối thẳng xuống đất (GND); bit 2 và bit 1 luôn bằng nhau và bằng V. Không cần thêm mạch nào khác."),
      exampleCard("Ví dụ minh hoạ 5: lần theo tín hiệu qua từng khối của mạch", {
        given: "Lần theo tín hiệu qua mạch với hai bộ đầu vào: (a) X = " + b("0100") + " (4), Y = " + b("1001") + " (9), " + CI + " = 1; (b) X = " + b("0010") + " (2), Y = " + b("0101") + " (5), " + CI + " = 1. Ghi giá trị ở ngõ ra của từng khối.",
        steps: [
          ["<strong>Mạch cộng thứ nhất:</strong> (a) " + b("0100") + " + " + b("1001") + " + 1 = " + mono("0 1110") + "; (b) " + b("0010") + " + " + b("0101") + " + 1 = " + mono("0 1000") + ".", "khối này chỉ cộng nhị phân, kể cả " + CI + "; nó chưa biết gì về BCD."],
          ["<strong>Mạch phát hiện:</strong> (a) P₃P₂ = 1·1 = 1 và P₃P₁ = 1·1 = 1, cả hai cổng AND đều ra 1 ⇒ V = 1; (b) P₃ = 1 nhưng P₂ = P₁ = 0 nên hai cổng AND ra 0, " + CO + " = 0 ⇒ V = 0.", VEXPR + ". Ở (a), P = 14 là ô cam trên bìa Karnaugh (thuộc cả hai nhóm)."],
          ["<strong>Ngõ vào thứ hai của mạch cộng thứ hai:</strong> (a) " + mono("0VV0") + " = " + b("0110") + "; (b) " + mono("0VV0") + " = " + b("0000") + ".", "bit 3 và bit 0 nối GND, bit 2 và bit 1 nối V."],
          ["<strong>Mạch cộng thứ hai:</strong> (a) " + b("1110") + " + " + b("0110") + " = " + b("1 0100") + " ⇒ S₃…S₀ = " + b("0100") + ", bỏ bit nhớ ra; (b) " + b("1000") + " + " + b("0000") + " = " + b("1000") + " ⇒ S₃…S₀ = " + b("1000") + ".", "nhớ ra của mạch cộng thứ hai bị bỏ qua; số nhớ BCD đưa sang chữ số kế là V."],
        ],
        result: "(a) nhớ BCD V = 1, S₃…S₀ = " + b("0100") + " ⇒ <strong>0001 0100</strong> = 14. (b) nhớ BCD V = 0, S₃…S₀ = " + b("1000") + " ⇒ <strong>0000 1000</strong> = 8.",
        check: "(a) 4 + 9 + 1 = 14 ✔; (b) 2 + 5 + 1 = 8 ✔. Ở (b), P₃ = 1 mà V vẫn bằng 0: đúng vì 8 là chữ số hợp lệ. Bạn có thể chọn X = 4, Y = 9, " + CI + " = 1 ở widget phần Minh họa để thấy đúng các đèn này sáng.",
        mistake: "lấy nhớ ra của mạch cộng thứ hai làm số nhớ BCD. Ở (a) tình cờ đúng (cùng bằng 1), nhưng với tổng 19 ở Ví dụ minh hoạ 2(b), mạch thứ hai cộng " + b("0011") + " + " + b("0110") + " = " + b("1001") + " không sinh nhớ, nên sẽ mất một chục: đọc thành 9 thay vì 19.",
      }),
      el("h3", { text: "Nhiều chữ số" }),
      p("Mỗi chữ số thập phân dùng một khối như trên. Giống bài 33, ta nối <strong>V của khối thấp vào " + CI + " của mạch cộng thứ nhất ở khối cao</strong>. Chữ số đơn vị cộng trước (" + CI + " = 0), rồi V của nó “chảy” sang chữ số chục, v.v. Khối cao nhất cho V cuối cùng; nếu V cuối bằng 1 thì kết quả dài thêm một chữ số."),
      exampleCard("Ví dụ minh hoạ 6: nối hai khối để cộng 18 + 25", {
        given: "18 = " + b("0001 1000") + " và 25 = " + b("0010 0101") + " (BCD). Dùng hai khối mạch cộng BCD: khối đơn vị và khối chục. Dây nào nối hai khối với nhau?",
        steps: [
          ["<strong>Khối đơn vị</strong> (" + CI + " = 0): " + b("1000") + " + " + b("0101") + " = " + mono("0 1101") + " (13). P₃P₂ = 1 ⇒ V = 1 ⇒ " + b("1101") + " + " + b("0110") + " = " + b("1 0011") + " ⇒ S = " + b("0011") + ".", "chữ số đơn vị cộng trước, với " + CI + " = 0 vì không có chữ số nào thấp hơn."],
          ["<strong>Dây nối:</strong> V = 1 của khối đơn vị đi vào " + CI + " của mạch cộng thứ nhất ở khối chục.", "V là số nhớ BCD, mang giá trị một chục sang chữ số kế."],
          ["<strong>Khối chục</strong> (" + CI + " = 1): " + b("0001") + " + " + b("0010") + " + 1 = " + mono("0 0100") + " (4). " + CO + " = 0, P₃ = 0 ⇒ V = 0 ⇒ cộng " + b("0000") + ", S = " + b("0100") + ".", "V = 0 nên mạch cộng thứ hai giữ nguyên P."],
          ["<strong>V cuối</strong> của khối chục = 0 ⇒ không có thêm chữ số hàng trăm.", "chỉ khi V của khối cao nhất bằng 1 thì kết quả mới dài thêm một chữ số."],
        ],
        result: "BCD <strong>0100 0011</strong> = 43.",
        check: "18 + 25 = 43 ✔ (chục 4, đơn vị 3).",
        mistake: "nối " + CO + " của mạch cộng thứ nhất ở khối đơn vị sang khối chục thay vì V. Vì 8 + 5 = 13 < 16 nên " + CO + " = 0; khối chục nhận 0 và cho " + b("0011") + ", kết quả sai thành 33. Phải nối V.",
      }),
      keyIdea("cộng BCD = cộng nhị phân + hiệu chỉnh 6. Cần hiệu chỉnh khi <strong>" + VEXPR + "</strong> bằng 1; V cũng là số nhớ sang chữ số kế."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const card = (title, ...kids) =>
    el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "12px" } }, [
      el("h3", { html: title, style: { marginTop: 0 } }),
      ...kids,
    ]);
  const steps = (items) => el("ol", { style: { lineHeight: "1.9", margin: 0, paddingLeft: "20px" }, }, items.map((h) => el("li", { html: h })));

  container.appendChild(
    section(
      "Ví dụ từng bước",
      p("Quy ước ghi: “thô” là kết quả cộng nhị phân; “V” là tín hiệu cần hiệu chỉnh; “nhớ BCD” là V."),

      // VD1
      card("Ví dụ 1 (không cần hiệu chỉnh): 3 + 4",
        p("<strong>Đầu vào:</strong> " + b("0011") + " (3) và " + b("0100") + " (4), chưa có nhớ vào."),
        steps([
          "<strong>Cộng nhị phân:</strong> " + b("0011") + " + " + b("0100") + " = " + b("0111") + ". Thô = " + b("0 0111") + " (7).",
          "<strong>Xét V:</strong> " + CO + " = 0, P₃P₂ = 0·0 = 0, P₃P₁ = 0·1 = 0 ⇒ V = 0. <em>Vì sao đúng:</em> 7 ≤ 9 là chữ số hợp lệ.",
          "<strong>Kết quả:</strong> giữ nguyên " + b("0111") + ", nhớ BCD = 0. BCD <strong>0000 0111</strong> = 7. ✔",
        ]),
        tryIt("tính 2 + 5 bằng BCD. Có cần hiệu chỉnh không?", "0010 + 0101 = 0111 = 7 ≤ 9, V = 0, không cần hiệu chỉnh. Kết quả <strong>0000 0111</strong>."),
      ),

      // VD2
      card("Ví dụ 2 (rơi vào trạng thái bỏ): 7 + 5",
        p("<strong>Đầu vào:</strong> " + b("0111") + " (7) và " + b("0101") + " (5)."),
        steps([
          "<strong>Cộng nhị phân:</strong> " + b("0111") + " + " + b("0101") + " = " + b("1100") + ". Thô = " + b("0 1100") + " (12), nằm trong sáu trạng thái bỏ.",
          "<strong>Xét V:</strong> " + CO + " = 0, nhưng P₃P₂ = 1·1 = 1 ⇒ V = 1. Cần hiệu chỉnh. <em>Vì sao đúng:</em> theo " + VEXPR + ", chỉ một số hạng bằng 1 là đủ; 12 > 9.",
          "<strong>Cộng 0110:</strong> " + b("1100") + " + " + b("0110") + " = " + b("1 0010") + ". Giữ 4 bit thấp " + b("0010") + " (chữ số 2); bit nhớ ra 1 chính là nhớ BCD. <em>Vì sao hợp lệ:</em> 12 − 10 = 2 và nhớ một chục.",
          "<strong>Ghép:</strong> nhớ BCD 1 thành chữ số chục " + b("0001") + ", đơn vị " + b("0010") + ": BCD <strong>0001 0010</strong> = 12. ✔",
        ]),
        tryIt("tính 6 + 8 bằng BCD.", "0110 + 1000 = 1110 (14), P₃P₂ = 1 ⇒ V = 1. 1110 + 0110 = 1 0100 ⇒ đơn vị 0100 (4), nhớ 1. Kết quả <strong>0001 0100</strong> = 14."),
      ),

      // VD3
      card("Ví dụ 3 (có nhớ ra): 9 + 8",
        p("<strong>Đầu vào:</strong> " + b("1001") + " (9) và " + b("1000") + " (8)."),
        steps([
          "<strong>Cộng nhị phân:</strong> " + b("1001") + " + " + b("1000") + " = " + b("1 0001") + ". Thô: " + CO + " = 1, P = " + b("0001") + ".",
          "<strong>Xét V:</strong> " + CO + " = 1 ⇒ V = 1 (dù P₃P₂ = 0 và P₃P₁ = 0). Phần " + b("0001") + " <em>trông</em> hợp lệ nhưng đã mất 16 do quay vòng, nên sai.",
          "<strong>Cộng 0110:</strong> " + b("0001") + " + " + b("0110") + " = " + b("0111") + " (7). Nhớ BCD = V = 1. <em>Vì sao hợp lệ:</em> 4 bit đã mất 16, cộng 6 bù lại để được 17 − 10 = 7.",
          "<strong>Ghép:</strong> BCD <strong>0001 0111</strong> = 17. ✔ (Nếu quên hiệu chỉnh, ta sẽ đọc nhầm thành 1 | 1 = 11.)",
        ]),
        tryIt("tính 9 + 9 bằng BCD.", "1001 + 1001 = 1 0010 (" + CO + " = 1) ⇒ V = 1. 0010 + 0110 = 1000 (8), nhớ 1. Kết quả <strong>0001 1000</strong> = 18."),
      ),

      // VD4
      card("Ví dụ 4 (hai chữ số): 47 + 38",
        p("<strong>Đầu vào:</strong> 47 = " + b("0100 0111") + " và 38 = " + b("0011 1000") + ". Cộng từng chữ số, <em>bắt đầu từ đơn vị</em>, rồi chuyển nhớ BCD sang chục."),
        steps([
          "<strong>Đơn vị:</strong> " + b("0111") + " + " + b("1000") + " = " + b("1111") + " (15), P₃P₂ = 1 ⇒ V = 1. Cộng " + b("0110") + ": " + b("1111") + " + " + b("0110") + " = " + b("1 0101") + ". Ghi " + b("0101") + " (5), nhớ BCD = 1.",
          "<strong>Chục:</strong> " + b("0100") + " + " + b("0011") + " + <em>1 (nhớ từ đơn vị)</em> = " + b("1000") + " (8). " + CO + " = 0, P₃P₂ = 0, P₃P₁ = 0 ⇒ V = 0, giữ nguyên. <em>Vì sao phải cộng 1:</em> V của chữ số đơn vị là số nhớ vào " + CI + " của chữ số chục.",
          "<strong>Kết quả:</strong> BCD <strong>1000 0101</strong> = 85. ✔ (47 + 38 = 85.)",
        ]),
        warnBox("Lỗi hay gặp:", "quên cộng số nhớ BCD vào chữ số kế. Nếu bỏ nhớ ở bước 2, chục sẽ là 4 + 3 = 7 và kết quả sai thành 75. Cũng đừng cộng 6 vào mọi chữ số; chữ số chục ở đây không cần."),
        tryIt("tính 26 + 37 bằng BCD.", "Đơn vị: 0110 + 0111 = 1101 (13) ⇒ V = 1 ⇒ + 0110 = 1 0011 ⇒ ghi 0011 (3), nhớ 1. Chục: 0010 + 0011 + 1 = 0110 (6), V = 0. Kết quả <strong>0110 0011</strong> = 63."),
      ),

      // VD5
      card("Ví dụ 5 (cả hai chữ số đều hiệu chỉnh): 59 + 67",
        p("<strong>Đầu vào:</strong> 59 = " + b("0101 1001") + " và 67 = " + b("0110 0111") + "."),
        steps([
          "<strong>Đơn vị:</strong> " + b("1001") + " + " + b("0111") + " = " + b("1 0000") + ". " + CO + " = 1 ⇒ V = 1. Cộng " + b("0110") + ": " + b("0000") + " + " + b("0110") + " = " + b("0110") + ". Ghi " + b("0110") + " (6), nhớ BCD = 1. (Đúng: 9 + 7 = 16 = 1 chục 6 đơn vị.)",
          "<strong>Chục:</strong> " + b("0101") + " + " + b("0110") + " + 1 = " + b("1100") + " (12). P₃P₂ = 1 ⇒ V = 1. Cộng " + b("0110") + ": " + b("1100") + " + " + b("0110") + " = " + b("1 0010") + ". Ghi " + b("0010") + " (2), nhớ BCD = 1.",
          "<strong>Nhớ cuối:</strong> V của chữ số chục bằng 1 và không còn chữ số nào để nhận, nên nó trở thành chữ số hàng trăm " + b("0001") + ".",
          "<strong>Kết quả:</strong> BCD <strong>0001 0010 0110</strong> = 126. ✔ (59 + 67 = 126.)",
        ]),
        tryIt("tính 88 + 99 bằng BCD.", "Đơn vị: 1000 + 1001 = 1 0001 ⇒ V = 1 ⇒ 0001 + 0110 = 0111 (7), nhớ 1. Chục: 1000 + 1001 + 1 = 1 0010 (" + CO + " = 1) ⇒ V = 1 ⇒ 0010 + 0110 = 1000 (8), nhớ 1. Trăm = 0001. Kết quả <strong>0001 1000 0111</strong> = 187."),
      ),
      keyIdea("mỗi chữ số làm đủ ba việc: cộng nhị phân (cùng số nhớ vào), kiểm tra V, cộng 0110 nếu V = 1. Sau đó V trở thành số nhớ vào của chữ số kế."),

      // Ví dụ thực tế
      el("div", { class: "card card-soft-mint", style: { padding: "14px", marginTop: "12px" } }, [
        el("h3", { text: "Ví dụ thực tế: máy tính tiền cộng giá hàng", style: { marginTop: 0 } }),
        el("div", { style: { lineHeight: "1.8" }, html:
          "Một máy tính bỏ túi hay máy tính tiền ở quầy phải <strong>cộng giá tiền rồi hiện đúng từng chữ số thập phân</strong> lên màn hình LED 7 đoạn. Nếu bộ phận cộng làm việc theo mã BCD (mỗi chữ số một nhóm 4 bit), thì ở <strong>ngay sau mạch cộng của từng chữ số</strong> phải có khối hiệu chỉnh +6 của bài này.<br>" +
          "Ví dụ khách mua hai món giá 47 và 38. Chữ số đơn vị: 7 + 8 = " + b("1111") + " (15), thô không phải chữ số nào nên V = 1, cộng " + b("0110") + " được " + b("0101") + " (5) và nhớ 1 sang hàng chục. Chữ số chục: 4 + 3 + 1 = 8. Màn hình hiện <strong>85</strong>.<br>" +
          "<strong>Thiếu khối hiệu chỉnh thì sao?</strong> Hàng đơn vị là " + b("1111") + ", hàng chục là " + b("0111") + " (7). Bộ giải mã LED 7 đoạn không có chữ số nào ứng với " + b("1111") + " nên màn hình hiện sai (hoặc tắt trống), và tổng tiền không còn đáng tin.<br>" +
          "<strong>Hãy thử:</strong> ở widget “Hai chữ số” bên dưới, chọn 47 + 38 và xem hàng “Nhớ BCD (V)”. Sau đó thử 59 + 67 để thấy máy tính tiền cần thêm cả chữ số hàng trăm." }),
      ]),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: mạch cộng BCD",
      p("<strong>Cách dùng:</strong> chọn hai chữ số (0 đến 9) và số nhớ vào " + CI + ". Trước khi mạch hiện kết quả, hãy <strong>dự đoán</strong>: kết quả thô có cần hiệu chỉnh +6 không? Sau đó nhìn tín hiệu đi qua từng khối: mạch cộng thứ nhất, mạch phát hiện V, mạch cộng thứ hai."),
      bcdDigitWidget(),
      el("h3", { text: "Hai chữ số: V của đơn vị đi vào chục" }),
      p("Chọn bốn chữ số. Bảng tính từng cột từ đơn vị sang chục; hàng “Nhớ BCD” cho thấy V của khối đơn vị trở thành số nhớ vào của khối chục. Hãy thử 47 + 38 và 59 + 67, rồi tìm một cặp mà <em>chữ số chục</em> chỉ cần hiệu chỉnh vì có nhớ vào."),
      bcdTwoDigitWidget(),
    ),
  );

  // ===== 6. Quiz =====
  container.appendChild(
    quizSection("bcd-adder", [
      {
        prompt: "Cộng hai chữ số BCD 0101 + 0011. Có cần hiệu chỉnh +6 không?",
        options: [{ label: "Có" }, { label: "Không" }],
        answer: 1,
        hint: "Đổi sang thập phân: 5 + 3.",
        explanation: "5 + 3 = 8 ≤ 9. Kết quả thô 0000 1000 hợp lệ và C<sub>O</sub> = 0, nên V = 0 và giữ nguyên.",
      },
      {
        prompt: "Khi nào phải cộng thêm 0110 vào kết quả cộng nhị phân của một chữ số BCD?",
        options: [
          { label: "Khi kết quả lớn hơn 9 hoặc có nhớ ra" },
          { label: "Chỉ khi có nhớ ra" },
          { label: "Chỉ khi kết quả lớn hơn 9" },
          { label: "Luôn luôn" },
        ],
        answer: 0,
        hint: "Có hai cách để kết quả sai: rơi vào trạng thái bỏ, hoặc quay vòng qua 16.",
        explanation: "Kết quả 10 đến 15 là trạng thái bỏ (lớn hơn 9). Kết quả từ 16 trở lên có nhớ ra và 4 bit thấp trông hợp lệ nhưng sai. Cả hai đều cần +6; hai trường hợp còn lại bỏ sót một cách sai.",
      },
      {
        prompt: "9 + 8 cho kết quả thô 1 0001. Phần 4 bit 0001 trông hợp lệ. Có cần hiệu chỉnh không?",
        options: [{ label: "Không, vì 0001 là chữ số hợp lệ" }, { label: "Có, vì C<sub>O</sub> = 1" }],
        answer: 1,
        hint: "Tổng thật là 17. Chữ số đơn vị phải là mấy?",
        explanation: "C<sub>O</sub> = 1 nghĩa là tổng đã vượt 16 và 4 bit đã quay vòng. Cộng 0110 cho 0111 (7) và nhớ BCD 1, đúng 17.",
      },
      {
        prompt: "Biểu thức của tín hiệu cần hiệu chỉnh V là gì?",
        options: [
          { label: "P₃P₂ + P₃P₁" },
          { label: "C<sub>O</sub> + P₃P₂ + P₃P₁" },
          { label: "C<sub>O</sub> + P₃" },
          { label: "P₃ + P₂ + P₁" },
        ],
        answer: 1,
        hint: "Thiếu C<sub>O</sub> thì tổng 16 đến 19 sẽ sai. Còn P₃ một mình thì bắt cả 8 và 9.",
        explanation: "Cần hiệu chỉnh khi có nhớ ra (C<sub>O</sub>), hoặc P ≥ 12 (P₃P₂), hoặc P là 10, 11, 14, 15 (P₃P₁). Các đáp án khác thiếu số hạng hoặc bắt nhầm 8 và 9.",
      },
      {
        prompt: "Vì sao số hiệu chỉnh là 6?",
        options: [
          { label: "Vì 16 − 10 = 6 trạng thái bỏ" },
          { label: "Vì BCD có 6 bit" },
          { label: "Đó chỉ là quy ước" },
          { label: "Vì 0110 dễ nhớ" },
        ],
        answer: 0,
        hint: "Nhóm 4 bit đầy sau bao nhiêu giá trị, chữ số thập phân đầy sau bao nhiêu?",
        explanation: "Nhóm 4 bit có 16 trạng thái, chữ số thập phân chỉ dùng 10. Phải nhảy qua 6 trạng thái thừa để nhớ sang chữ số kế đúng giá trị 10.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý hoặc đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "Cộng BCD: 7 + 6. Ghi kết quả thô, V và kết quả BCD.",
        ["Cộng " + b("0111") + " + " + b("0110") + " như nhị phân.", "Kết quả thô rơi vào trạng thái bỏ hay không?"],
        b("0111") + " + " + b("0110") + " = " + b("1101") + " (13), P₃P₂ = 1 ⇒ V = 1. " + b("1101") + " + " + b("0110") + " = " + b("1 0011") + ": đơn vị " + b("0011") + ", nhớ 1. BCD <strong>0001 0011</strong> = 13. ✔",
      ),
      exercise(
        "Bài 2 (cơ bản)",
        "Cộng BCD: 28 + 19.",
        ["Làm đơn vị trước: " + b("1000") + " + " + b("1001") + ".", "Đừng quên cộng số nhớ BCD vào chữ số chục."],
        "Đơn vị: " + b("1000") + " + " + b("1001") + " = " + b("1 0001") + " ⇒ V = 1 ⇒ " + b("0001") + " + " + b("0110") + " = " + b("0111") + ", nhớ 1. Chục: " + b("0010") + " + " + b("0001") + " + 1 = " + b("0100") + ", V = 0. Kết quả <strong>0100 0111</strong> = 47. ✔",
      ),
      exercise(
        "Bài 3 (vận dụng)",
        "Cộng BCD: 66 + 77.",
        ["Cả hai chữ số đều có thể cần hiệu chỉnh.", "Chữ số chục cộng thêm nhớ từ đơn vị, và có thể sinh nhớ ra thành hàng trăm."],
        "Đơn vị: " + b("0110") + " + " + b("0111") + " = " + b("1101") + " ⇒ V = 1 ⇒ + " + b("0110") + " = " + b("1 0011") + ", ghi " + b("0011") + ", nhớ 1. Chục: " + b("0110") + " + " + b("0111") + " + 1 = " + b("1110") + " ⇒ V = 1 ⇒ + " + b("0110") + " = " + b("1 0100") + ", ghi " + b("0100") + ", nhớ 1. Hàng trăm = " + b("0001") + ". Kết quả <strong>0001 0100 0011</strong> = 143. ✔",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Trong mạch cộng BCD, vì sao các bit V₃ và V₀ của số hiệu chỉnh luôn nối GND, còn V₂ và V₁ nối cùng tín hiệu V? Giải thích bằng lời.",
        ["Viết 0 và 6 dưới dạng 4 bit.", "Số được cộng thêm có thể nhận những giá trị nào?"],
        "Số cộng thêm chỉ có thể là " + b("0000") + " (khi V = 0) hoặc " + b("0110") + " (khi V = 1). Ở cả hai số, bit 3 và bit 0 đều bằng 0 nên nối thẳng xuống GND. Bit 2 và bit 1 đều bằng 0 khi V = 0 và đều bằng 1 khi V = 1, nên chúng luôn bằng V. Vì vậy ngõ vào thứ hai của mạch cộng thứ hai là " + mono("0VV0") + ".",
      ),
      exercise(
        "Bài 5 (nâng cao)",
        "Chứng minh " + VEXPR + " bằng bìa Karnaugh 4 biến P₃P₂P₁P₀. Gợi ý: xét riêng " + CO + " = 0, khi đó các ô 10 đến 15 bằng 1.",
        [
          "Vẽ bìa 4 × 4 và đánh dấu 1 vào các ô ứng với P = 10, 11, 12, 13, 14, 15.",
          "Tìm nhóm 4 ô liền kề lớn nhất: một nhóm theo P₃P₂ = 11, một nhóm theo P₃ = 1 và P₁ = 1.",
          "Còn trường hợp " + CO + " = 1 (tổng 16 đến 19) thì V có giá trị gì?",
        ],
        "Khi " + CO + " = 0: nhóm hàng P₃P₂ = 11 (ô 12, 13, 14, 15) cho " + P3P2 + "; nhóm các ô 10, 11, 14, 15 (P₃ = 1, P₁ = 1) cho " + P3P1 + ". Hai nhóm phủ kín sáu ô 10 … 15 và không phủ ô nào của 0 … 9. Khi " + CO + " = 1, V = 1 với mọi P, nên thêm số hạng " + CO + ". Vậy <strong>" + VEXPR + "</strong>.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Cộng BCD = <strong>cộng nhị phân từng nhóm 4 bit</strong> rồi <strong>hiệu chỉnh +6</strong> (cộng " + b("0110") + ") khi cần.",
        "Cần hiệu chỉnh khi kết quả thô <strong>lớn hơn 9 hoặc có nhớ ra</strong>. Số 6 = 16 − 10 là số trạng thái bỏ cần nhảy qua.",
        "Tín hiệu cần hiệu chỉnh: <strong>" + VEXPR + "</strong>. V cũng là <strong>số nhớ BCD</strong> sang chữ số kế.",
        "Mạch cộng BCD một chữ số gồm <strong>hai mạch cộng 4 bit</strong>, hai cổng AND và một cổng OR; mạch thứ hai cộng thêm " + mono("0VV0") + ".",
        "Nhiều chữ số: nối V của khối thấp vào C<sub>I</sub> của khối cao. Nhờ vậy máy tính tiền hay máy tính bỏ túi dùng BCD cộng giá 47 + 38 vẫn hiện đúng 85. Bài tiếp theo: <strong>trừ hai số BCD</strong>, dùng lại ý tưởng hiệu chỉnh nhưng theo chiều ngược lại (trừ 6 khi có mượn).",
      ]),
    ),
  );
}

function introRow(label, raw, want, note, good) {
  const bg = { background: good ? COLORS.successBg : COLORS.errorBg };
  return el("tr", {}, [
    el("td", { class: "mono", style: { textAlign: "center", fontWeight: "700" }, text: label }),
    el("td", { class: "mono", style: { textAlign: "center" }, text: raw }),
    el("td", { class: "mono", style: { textAlign: "center" }, text: want }),
    el("td", { class: "small", style: bg, text: note }),
  ]);
}

// ============================================================================
// Static tables
// ============================================================================
const TD = (html, style = {}) => el("td", { class: "mono", style: { textAlign: "center", ...style }, html });
const tableCard = (head, rows, fontSize = "14px") =>
  el("div", { class: "card", style: { overflowX: "auto", padding: "12px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { html: h })))]),
      el("tbody", {}, rows),
    ]),
  ]);

// Why +6: for every true sum 10..19, raw result and result after adding 0110.
function whyPlus6Table() {
  const rows = [];
  for (let s = 10; s <= 19; s++) {
    const co = s >= 16 ? 1 : 0;
    const pp = s % 16;
    const total = pp + 6;
    const digit = total % 16;
    rows.push(el("tr", {}, [
      TD(String(s), { fontWeight: "700" }),
      TD(`${co} ${bin(pp)}`, { background: pp > 9 || co ? COLORS.errorBg : "" }),
      TD(bin(digit)),
      TD("1"),
      TD(`${bin(digit)} (${digit})`, { background: COLORS.successBg, fontWeight: "700" }),
    ]));
  }
  return el("div", {}, [
    tableCard(["Tổng thật", "Kết quả thô C<sub>O</sub> P₃…P₀", "Thô + 0110 (giữ 4 bit thấp, bỏ nhớ ra của mạch thứ hai)", "Nhớ BCD", "Chữ số = tổng − 10"], rows, "13px"),
    p("<span class='small text-2'>Cột “Kết quả thô” tô đỏ vì sai: hoặc là trạng thái bỏ, hoặc là đã có nhớ ra. Cột cuối luôn bằng tổng − 10.</span>"),
  ]);
}

// Truth table of V for true sums 0..19.
function vTruthTable() {
  const row = (label, co, pp, v, bg) => el("tr", {}, [
    TD(label), TD(String(co)), TD(pp), TD(String(v), { fontWeight: "700", background: v ? COLORS.peach : COLORS.successBg, ...bg }),
  ]);
  const rows = [row("0 … 9", 0, "0000 … 1001", 0)];
  for (let s = 10; s <= 19; s++) rows.push(row(String(s), s >= 16 ? 1 : 0, bin(s % 16), 1));
  return el("div", {}, [
    tableCard(["Tổng thật", "C<sub>O</sub>", "P₃P₂P₁P₀", "V"], rows),
    p("<span class='small text-2'>V = 1 nghĩa là cần hiệu chỉnh. Tổng 19 là trường hợp chữ số 9 + 9 và còn nhớ vào 1.</span>"),
  ]);
}

// Karnaugh map of V when C_O = 0 (rows P3P2, columns P1P0 in Gray order).
function kmapV() {
  const gray = ["00", "01", "11", "10"];
  const head = el("tr", {}, [
    el("th", { html: "P₃P₂ \\ P₁P₀" }),
    ...gray.map((g) => el("th", { class: "mono", text: g })),
  ]);
  const body = gray.map((r) =>
    el("tr", {}, [
      el("th", { class: "mono", text: r }),
      ...gray.map((c) => {
        const pv = parseInt(r + c, 2);
        const v = pv >= 10 ? 1 : 0;
        const g1 = r === "11"; // P3P2
        const g2 = r[0] === "1" && c[0] === "1"; // P3P1
        const bg = !v ? {} : g1 && g2 ? { background: COLORS.peach } : g1 ? { background: COLORS.butter } : { background: COLORS.sky };
        return el("td", {
          class: "mono",
          style: { textAlign: "center", minWidth: "54px", fontWeight: v ? "700" : "400", ...bg },
          html: `${v}<sub style="font-weight:400;color:${COLORS.text3}">${pv}</sub>`,
        });
      }),
    ]),
  );
  return el("div", { class: "card", style: { overflowX: "auto", padding: "12px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto" } }, [el("thead", {}, [head]), el("tbody", {}, body)]),
    el("div", { class: "small text-2", style: { textAlign: "center", marginTop: "8px", lineHeight: "1.7" }, html:
      `Chỉ số nhỏ là giá trị P (0 … 15). <span style="background:${COLORS.butter};padding:1px 6px">vàng</span> chỉ thuộc nhóm ${P3P2}; ` +
      `<span style="background:${COLORS.sky};padding:1px 6px">xanh</span> chỉ thuộc nhóm ${P3P1}; ` +
      `<span style="background:${COLORS.peach};padding:1px 6px">cam</span> thuộc cả hai (các ô 14 và 15).` }),
  ]);
}

// ============================================================================
// Interactive widgets
// ============================================================================
const btn = (text, onclick, primary = false) =>
  el("button", { type: "button", class: `btn ${primary ? "btn-primary" : "btn-outline"} btn-sm`, html: text, onclick });

const digitSelect = (label, value, onChange) => {
  const sel = el("select", { "aria-label": label, style: { padding: "6px 8px", borderRadius: "8px", border: `1px solid ${COLORS.borderStrong}` } });
  for (let d = 0; d <= 9; d++) sel.appendChild(el("option", { value: String(d), text: String(d) }));
  sel.value = String(value);
  sel.addEventListener("change", () => onChange(Number(sel.value)));
  return sel;
};

// "C_O P3..P0" text for a raw sum, e.g. raw 17 -> "1 0001".
const rawStr = (r) => `${r.cout ? "1 " : ""}${bin(r.P)}`;

function lamp(label, on) {
  return el("span", {
    style: {
      display: "inline-block", padding: "4px 10px", borderRadius: "999px", fontFamily: "monospace", fontWeight: "700", fontSize: "13px",
      background: on ? COLORS.logic1Bg : COLORS.logic0Bg, border: `2px solid ${on ? COLORS.logic1 : COLORS.logic0}`,
    },
    html: `${label} = ${on}`,
  });
}

function svgTxt(svg, x, y, str, o = {}) {
  const t = document.createElementNS(SVG_NS, "text");
  t.setAttribute("x", x);
  t.setAttribute("y", y);
  t.setAttribute("font-size", o.size || "12");
  t.setAttribute("font-family", o.mono ? "monospace" : "Inter");
  t.setAttribute("fill", o.fill || COLORS.text2);
  t.setAttribute("text-anchor", o.anchor || "middle");
  if (o.weight) t.setAttribute("font-weight", o.weight);
  t.style.pointerEvents = "none";
  t.textContent = str;
  svg.appendChild(t);
}

function dot(svg, x, y) {
  const c = document.createElementNS(SVG_NS, "circle");
  c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", "3.5"); c.setAttribute("fill", COLORS.text);
  svg.appendChild(c);
}

// Block diagram of the one-digit BCD adder with live values.
function bcdDiagram(r, x, y, ci, onToggleCi) {
  const W = 484, H = 332;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.style.width = W + "px";
  svg.style.maxWidth = "none";
  svg.style.display = "block";
  svg.style.margin = "0 auto";
  const wire = (pts, v) => drawWire(svg, pts, v, { width: 2.5 });
  const total2 = r.P + (r.V ? 6 : 0);
  const S = r.corrected;

  // block 1: first 4-bit adder
  const a1 = adderBlock(svg, 200, 50, {
    title: "Cộng 4 bit (1)",
    inputs: ["X₃…X₀", "Y₃…Y₀", { label: "C_I", side: "right", value: ci }],
    outputs: ["P₃…P₀", { label: "C_O", side: "left", value: r.cout }],
    w: 160, h: 56,
  });
  const sx = a1.pins["X₃…X₀"], sy = a1.pins["Y₃…Y₀"];
  wire([sx, { x: sx.x, y: 26 }], null);
  wire([sy, { x: sy.x, y: 26 }], null);
  svgTxt(svg, sx.x, 18, `X=${bin(x)}`, { size: "11", mono: true, weight: "700", fill: COLORS.text });
  svgTxt(svg, sy.x, 18, `Y=${bin(y)}`, { size: "11", mono: true, weight: "700", fill: COLORS.text });
  // carry in port (clickable)
  const pci = a1.pins["C_I"];
  wire([pci, { x: 420, y: pci.y }], ci);
  const port = drawPort(svg, 420, pci.y, null, ci);
  port.style.cursor = "pointer";
  port.addEventListener("click", onToggleCi);
  svgTxt(svg, 420, pci.y - 15, "C_I", { size: "12", weight: "600" });

  // detector
  const det = adderBlock(svg, 40, 138, {
    title: "Phát hiện V",
    fill: COLORS.butter,
    inputs: ["C_O", "P₃…P₁"],
    outputs: [{ label: "V", side: "right", value: r.V }, { label: "nhớ BCD", side: "bottom", value: r.V }],
    w: 150, h: 56,
  });

  // block 2: second 4-bit adder
  const a2 = adderBlock(svg, 200, 210, {
    title: "Cộng 4 bit (2)",
    inputs: ["0VV0", "P₃…P₀", { label: "C_I", side: "right", value: 0 }],
    outputs: ["S₃…S₀", { label: "C_O", side: "left", value: null }],
    w: 160, h: 56,
  });

  // wires
  const p1 = a1.pins["P₃…P₀"];
  wire([a1.pins["C_O"], { x: det.pins["C_O"].x, y: a1.pins["C_O"].y }, det.pins["C_O"]], r.cout);
  wire([p1, { x: det.pins["P₃…P₁"].x, y: p1.y }, det.pins["P₃…P₁"]], null);
  wire([p1, { x: p1.x, y: 150 }, { x: a2.pins["P₃…P₀"].x, y: 150 }, a2.pins["P₃…P₀"]], null);
  dot(svg, p1.x, p1.y);
  wire([det.pins["V"], { x: a2.pins["0VV0"].x, y: det.pins["V"].y }, a2.pins["0VV0"]], r.V);
  const vb = det.pins["nhớ BCD"];
  wire([vb, { x: vb.x, y: 296 }], r.V);
  const gnd = a2.pins["C_I"];
  wire([gnd, { x: 420, y: gnd.y }], 0);
  svgTxt(svg, 430, gnd.y + 4, "0 (GND)", { size: "11", anchor: "start", weight: "700", fill: COLORS.text });
  const s2 = a2.pins["S₃…S₀"];
  wire([s2, { x: s2.x, y: 296 }], null);
  svgTxt(svg, p1.x + 12, p1.y - 3, `P=${bin(r.P)}`, { size: "11", mono: true, anchor: "start", weight: "700", fill: COLORS.text });
  svgTxt(svg, s2.x, 312, `S=${bin(S)}`, { size: "12", mono: true, weight: "700", fill: COLORS.text });
  svgTxt(svg, vb.x, 312, `V=${r.V} (nhớ BCD)`, { size: "12", weight: "700", fill: COLORS.text });
  svgTxt(svg, 430, a2.pins["C_O"].y + 4, total2 >= 16 ? "bỏ qua" : "", { size: "10", anchor: "start", fill: COLORS.text3 });

  return el("div", { style: { overflowX: "auto", paddingBottom: "4px" } }, [svg]);
}

function bcdDigitWidget() {
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const st = { x: 7, y: 5, ci: 0, guess: null, show: false };
  const controls = el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", marginBottom: "10px" } });
  const body = el("div");
  card.append(controls, body);

  const reset = () => { st.guess = null; st.show = false; };

  function paint() {
    clear(controls);
    controls.append(
      el("span", { class: "small text-2", text: "X =" }),
      digitSelect("Chữ số X", st.x, (v) => { st.x = v; reset(); paint(); }),
      el("span", { class: "small text-2", text: "Y =" }),
      digitSelect("Chữ số Y", st.y, (v) => { st.y = v; reset(); paint(); }),
      btn(`Số nhớ vào C<sub>I</sub> = ${st.ci} (bấm để đổi)`, () => { st.ci ^= 1; reset(); paint(); }),
    );
    clear(body);
    const r = bcdAddDigit(st.x, st.y, st.ci);
    const sumTxt = `${st.x} + ${st.y}${st.ci ? " + 1" : ""} = ${r.raw}`;

    if (!st.show) {
      body.appendChild(p(`Phép tính: <strong>${sumTxt.split(" = ")[0]}</strong> (cộng nhị phân ${b(bin(st.x))} + ${b(bin(st.y))}${st.ci ? " + " + b("1") : ""}).`));
      body.appendChild(el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" } }, [
        el("strong", { text: "Dự đoán: kết quả thô có cần hiệu chỉnh +6 không?" }),
        btn("Có", () => { st.guess = true; st.show = true; paint(); }),
        btn("Không", () => { st.guess = false; st.show = true; paint(); }),
        btn("Hiện luôn", () => { st.show = true; paint(); }),
      ]));
      return;
    }

    if (st.guess !== null) {
      const ok = st.guess === !!r.V;
      body.appendChild(el("div", { class: ok ? "quiz-feedback ok" : "quiz-feedback hint", style: { marginBottom: "10px" },
        text: (ok ? "Đúng: " : "Chưa đúng: ") + (r.V ? "kết quả thô cần hiệu chỉnh (V = 1)." : "kết quả thô đã hợp lệ (V = 0).") }));
    }

    // 1) raw result
    const bad = r.P > 9 ? "trạng thái bỏ (lớn hơn 9)" : r.cout ? "trông hợp lệ nhưng đã có nhớ ra" : "chữ số hợp lệ";
    const rawBox = el("div", { class: "card", style: { padding: "10px", marginBottom: "8px", background: r.V ? COLORS.errorBg : COLORS.successBg } }, [
      el("div", { html: `<strong>1. Mạch cộng thứ nhất:</strong> ${sumTxt}, kết quả thô ${CO} P₃…P₀ = <span class='mono'><strong>${rawStr(r)}</strong></span>.` }),
      el("div", { class: "small", text: `Nhận xét: ${bad}.` }),
    ]);
    // 2) detector lamps
    const lampBox = el("div", { class: "card", style: { padding: "10px", marginBottom: "8px" } }, [
      el("div", { html: `<strong>2. Mạch phát hiện:</strong> ${VEXPR}`, style: { marginBottom: "6px" } }),
      el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" } }, [
        lamp("C<sub>O</sub>", r.terms.cout), el("span", { text: "+" }),
        lamp("P₃P₂", r.terms.p3p2), el("span", { text: "+" }),
        lamp("P₃P₁", r.terms.p3p1), el("span", { text: "⇒" }),
        lamp("V", r.V),
      ]),
    ]);
    // 3) second adder
    const total2 = r.P + (r.V ? 6 : 0);
    const addBox = el("div", { class: "card", style: { padding: "10px", marginBottom: "8px" } }, [
      el("div", { html: `<strong>3. Mạch cộng thứ hai:</strong> P₃…P₀ + 0VV0 = <span class='mono'>${bin(r.P)} + ${r.V ? "0110" : "0000"} = ${total2 >= 16 ? "1 " : ""}${bin(r.corrected)}</span>` }),
      el("div", { class: "small", text: total2 >= 16 ? "Nhớ ra của mạch cộng thứ hai bị bỏ qua; nhớ BCD đã có sẵn là V." : r.V ? "Cộng 0110 để nhảy qua sáu trạng thái bỏ." : "V = 0 nên cộng 0000, giữ nguyên." }),
    ]);
    const res = el("div", { class: "card card-soft-mint", style: { padding: "10px", marginBottom: "10px" } }, [
      el("div", { class: "mono", style: { fontWeight: "700" }, text: `Kết quả: nhớ BCD V = ${r.V}, chữ số S₃…S₀ = ${bin(r.corrected)}` }),
      el("div", { class: "small", text: `Kiểm tra: ${r.V} × 10 + ${r.corrected} = ${r.V * 10 + r.corrected}, đúng bằng tổng thật ${r.raw}. ✔` }),
    ]);
    body.append(bcdDiagram(r, st.x, st.y, st.ci, () => { st.ci ^= 1; reset(); paint(); }),
      el("div", { class: "small text-2", style: { textAlign: "center", margin: "4px 0 10px" }, html: "Bấm vòng tròn C<sub>I</sub> bên phải để đổi số nhớ vào. Dây cam là 1, dây xanh là 0, dây xám là nhóm nhiều bit." }),
      rawBox, lampBox, addBox, res,
      btn("Thử phép khác (ẩn kết quả)", () => { reset(); paint(); }));
  }
  paint();
  return card;
}

function bcdTwoDigitWidget() {
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const st = { xt: 4, xu: 7, yt: 3, yu: 8 };
  const controls = el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", marginBottom: "10px" } });
  const host = el("div");
  card.append(controls, host);

  function paint() {
    clear(controls);
    const set = (k) => (v) => { st[k] = v; paint(); };
    controls.append(
      el("span", { class: "small text-2", text: "X (chục, đơn vị):" }), digitSelect("X chục", st.xt, set("xt")), digitSelect("X đơn vị", st.xu, set("xu")),
      el("span", { class: "small text-2", text: "Y (chục, đơn vị):" }), digitSelect("Y chục", st.yt, set("yt")), digitSelect("Y đơn vị", st.yu, set("yu")),
    );
    const ru = bcdAddDigit(st.xu, st.yu, 0);
    const rt = bcdAddDigit(st.xt, st.yt, ru.carry);
    const note = (name, a, bb, cin, r) => {
      const t = r.P + 6;
      return `<strong>${name}:</strong> ${b(bin(a))} + ${b(bin(bb))}${cin ? " + 1 (nhớ BCD vào)" : ""} = ${b(rawStr(r))} (${r.raw}). V = ${r.V}` +
        (r.V ? ` ⇒ cộng ${b("0110")}: ${b(bin(r.P))} + ${b("0110")} = ${b((t >= 16 ? "1 " : "") + bin(t % 16))} ⇒ ghi ${b(bin(r.corrected))}, nhớ BCD = 1.`
          : ` ⇒ giữ nguyên ${b(bin(r.corrected))}, nhớ BCD = 0.`);
    };
    const total = st.xt * 10 + st.xu + st.yt * 10 + st.yu;
    const bcd = (rt.carry ? "0001 " : "") + bin(rt.corrected) + " " + bin(ru.corrected);
    clear(host);
    host.appendChild(columnOpTable({
      base: 10,
      op: "+",
      operands: [`${bin(st.xt)} ${bin(st.xu)}`, `${bin(st.yt)} ${bin(st.yu)}`],
      operandLabels: ["X", "Y"],
      steps: [
        { digit: bin(ru.corrected), carry: ru.carry, note: note("Đơn vị", st.xu, st.yu, 0, ru) },
        { digit: bin(rt.corrected), carry: rt.carry, note: note("Chục", st.xt, st.yt, ru.carry, rt) },
      ],
      carryLabel: "Nhớ BCD (V)",
      headers: ["Chục", "Đơn vị"],
      decimalNote: false,
      finalNote: `Kết quả BCD: <span class='mono'><strong>${bcd}</strong></span> = ${total}. ${rt.carry ? "V của chữ số chục bằng 1 nên có thêm chữ số hàng trăm " + b("0001") + " (cột trái nhất, hiển thị gọn là 1)." : "Không có nhớ ra khỏi chữ số chục."}`,
    }));
  }
  paint();
  return card;
}
