// Lesson 35: Cộng số bù 2 và hiện tượng tràn số (Overflow).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { addBits, toTwos } from "../utils/arith.js";
import { bitRow, columnOpTable, numberWheel } from "../utils/arith-ui.js";

const XOR = "⊕";

export default {
  id: "twos-complement-overflow",
  order: 35,
  title: "Cộng số bù 2 và tràn số",
  subtitle: "Cùng một mạch cộng cho cả số có dấu — chỉ cần biết khi nào kết quả “vượt rào”.",
  objective:
    "Cộng hai số bù 2 bằng mạch cộng thông thường và bỏ số nhớ ra khỏi bit dấu; phát hiện tràn số bằng quy tắc dấu và bằng công thức V = C(n−1) ⊕ C(n−2); phân biệt cờ nhớ C (số không dấu) với cờ tràn V (số có dấu); biết cách tránh tràn bằng mở rộng dấu.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      p("Sau bài này, bạn có thể:"),
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Cộng</strong> hai số bù 2 bằng đúng mạch cộng đã học, rồi bỏ số nhớ ra khỏi bit dấu." }),
        el("li", { html: "<strong>Nhận biết</strong> khi nào kết quả bị <em>tràn số</em> bằng quy tắc về dấu." }),
        el("li", { html: "<strong>Tính</strong> cờ tràn V = C<sub>n−1</sub> " + XOR + " C<sub>n−2</sub> từ các số nhớ của mạch cộng." }),
        el("li", { html: "<strong>Phân biệt</strong> cờ nhớ C (dành cho số không dấu) và cờ tràn V (dành cho số có dấu)." }),
        el("li", { html: "<strong>Sửa</strong> một phép cộng bị tràn bằng cách thêm bit (mở rộng dấu)." }),
      ]),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Nhắc lại từ hai bài trước: " }),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0" } }, [
          el("li", { html: "Số bù 2 có <strong>bit dấu</strong> ở ngoài cùng bên trái, với trọng số <em>âm</em>. Số 4 bit: <span class='mono'>1011 = −8 + 2 + 1 = −5</span>." }),
          el("li", { html: "Số bù 2 <strong>n bit</strong> biểu diễn được từ <strong>−2<sup>n−1</sup></strong> đến <strong>+(2<sup>n−1</sup> − 1)</strong>. 4 bit: −8 … +7. 8 bit: −128 … +127." }),
          el("li", { html: "Trong mạch cộng nhiều bit, <strong>C<sub>i</sub> là số nhớ <em>ra</em> của tầng i</strong>. Ví dụ mạch 4 bit có C₀, C₁, C₂, C₃; C₃ là số nhớ cuối cùng." }),
        ]),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề: 5 + 4 = −7 ?",
      p(
        "Một máy tính nhỏ dùng số bù 2 <strong>4 bit</strong>. Ta bảo nó tính <span class='mono'>5 + 4</span>. Bạn chắc chắn mong đợi kết quả 9. Nhưng liệu máy có đưa ra 9 không?",
      ),
      p(
        "Hãy nghĩ tới <strong>công-tơ-mét</strong> (đồng hồ đếm km) của xe máy. Nó chỉ có một số chữ số cố định. Khi chạy quá số lớn nhất, nó <em>quay về 0</em> chứ không hiện thêm chữ số mới. Bộ nhớ 4 bit cũng vậy: chỉ có 16 mã, từ 0000 đến 1111, xếp thành một <strong>vòng tròn</strong> — sau 1111 lại là 0000.",
      ),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Dự đoán trước khi thử: " }),
        el("span", { html: "vòng tròn bên dưới đang đứng ở <span class='mono'>0101</span> (+5). Nếu đi thêm <strong>4 bước</strong> theo chiều tăng, bạn nghĩ sẽ dừng ở số nào? Hãy đoán rồi mới bấm." }),
      ]),
      p("<strong>Cách thử:</strong> chọn <em>Bước k = 4</em> trong ô chọn, rồi bấm nút <strong>+ 4</strong>. Đọc dòng “có dấu” ở phía dưới vòng tròn."),
      numberWheel(4, { start: 5 }),
      p(
        "Bạn sẽ thấy máy dừng ở <span class='mono'>1001</span>, mà theo cách đọc bù 2 thì <span class='mono'>1001 = −8 + 1 = −7</span>. Máy không “tính sai”: nó cộng bit đúng quy tắc. Vấn đề là kết quả thật là 9, mà <strong>9 không nằm trong phạm vi −8 … +7</strong> nên không có mã nào để ghi. Đi qua đường đứt màu hồng (từ 0111 sang 1000), ta bị “quấn” từ phía dương sang phía âm.",
      ),
      p("Hiện tượng này gọi là <strong>tràn số có dấu</strong> (overflow). Phần còn lại của bài trả lời ba câu hỏi: máy cộng số âm như thế nào, làm sao <em>biết</em> đã tràn, và làm sao tránh được."),
      el("div", { class: "card card-soft-mint", style: { padding: "10px 12px", marginTop: "8px" } }, [
        el("strong", { text: "Tóm ý: " }),
        el("span", { text: "bộ nhớ n bit có vòng tròn 2ⁿ mã; đi quá đường biên giữa +7 và −8 thì kết quả bị quấn sang dấu ngược lại." }),
      ]),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  const Cn1 = "C<sub>n−1</sub>", Cn2 = "C<sub>n−2</sub>";
  container.appendChild(
    section(
      "Khái niệm cốt lõi",

      // --- 3a: quy tắc cộng ---
      el("h3", { text: "Quy tắc 1: cộng như số không dấu, rồi bỏ số nhớ cuối" }),
      p(
        "Điều thú vị nhất của số bù 2: <strong>không cần mạch cộng riêng cho số âm</strong>. Ta đưa hai dãy bit vào mạch cộng n bit như thể chúng là số không dấu, lấy n bit tổng, và <strong>bỏ số nhớ ra khỏi bit dấu</strong> (C<sub>n−1</sub>) đi. Bỏ vì mạch chỉ có n bit kết quả, không có chỗ cho bit thứ n + 1.",
      ),
      p("<strong>Vì sao cách này đúng?</strong> Hãy xem 5 + (−2) với 4 bit:"),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "Mã bù 2 của −2 là <span class='mono'>1110</span>. Nếu đọc như số không dấu thì nó là <span class='mono'>14 = 16 − 2</span>." }),
          el("li", { html: "Tổng quát: mã của số âm <strong>−x</strong> (n bit) khi đọc không dấu luôn bằng <strong>2<sup>n</sup> − x</strong>. Với n = 4 thì 2<sup>n</sup> = 16." }),
          el("li", { html: "Mạch cộng tính <span class='mono'>5 + 14 = 19 = 16 + 3</span>. Dạng nhị phân: <span class='mono'>0101 + 1110 = 1 0011</span>." }),
          el("li", { html: "Phần <strong>16 = 2<sup>n</sup></strong> chính là số nhớ bị đẩy ra ngoài bit dấu. Bỏ nó đi còn <span class='mono'>0011 = 3</span> — đúng bằng 5 − 2." }),
        ]),
        el("p", {
          class: "small text-2",
          style: { marginBottom: 0 },
          html: "<strong>Phép ví von công-tơ-mét:</strong> công-tơ-mét 3 chữ số đang ở 005, lùi 2 km thì hiện 003. Cũng có thể coi là <em>tiến thêm 998 km</em>: 005 + 998 = 1003, chữ số “1” thừa bị bỏ đi, còn 003. Khác với thực tế: máy tính không “biết” số nào là số âm; ta quy ước cách đọc, còn mạch cộng chỉ cộng bit.",
        }),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Ghi nhớ: " }),
        el("span", { html: "nếu kết quả thật nằm trong phạm vi của n bit thì n bit tổng (sau khi bỏ số nhớ cuối) <strong>đúng</strong>, bất kể hai số hạng dương hay âm." }),
      ]),
      exampleCard("Ví dụ minh hoạ 1: (−3) + 5 với số bù 2 4 bit", {
        given: "Tính <span class='mono'>(−3) + 5</span> bằng mạch cộng 4 bit, theo Quy tắc 1.",
        steps: [
          ["Viết mã bù 2 4 bit: −3 = <span class='mono'>1101</span> (−8 + 4 + 1), +5 = <span class='mono'>0101</span>.", "Mạch chỉ nhận dãy bit, nên trước hết phải đổi cả hai số sang bù 2 cùng số bit (bài trước)."],
          ["Cộng từng cột từ bit 0: bit 0: 1 + 1 = 10 ⇒ ghi 0, C₀ = 1; bit 1: 0 + 0 + 1 = 1 ⇒ ghi 1, C₁ = 0; bit 2: 1 + 1 + 0 = 10 ⇒ ghi 0, C₂ = 1; bit 3: 1 + 0 + 1 = 10 ⇒ ghi 0, C₃ = 1.", "Quy tắc 1: cộng y như số không dấu, dùng đúng bảng cộng một cột đã học."],
          ["Kết quả có 5 chữ số <span class='mono'>1 0010</span>. Bỏ số nhớ ra khỏi bit dấu (C₃ = 1), còn 4 bit <span class='mono'>0010</span>.", "Mạch chỉ có 4 bit kết quả; số nhớ cuối là phần 2<sup>4</sup> = 16 thừa ra."],
          ["Đọc theo bù 2: bit dấu = 0 nên là số dương, <span class='mono'>0010</span> = +2.", "Bit dấu 0 nghĩa là đọc như nhị phân bình thường."],
        ],
        result: "(−3) + 5 = <span class='mono'>0010</span> = <strong>+2</strong>.",
        check: "Thập phân: −3 + 5 = 2 ✔. Cách nhìn “2<sup>n</sup> − x”: 1101 đọc không dấu là 13 = 16 − 3, và 13 + 5 = 18 = 16 + 2; bỏ phần 16 còn 2 ✔.",
        mistake: "Giữ cả số nhớ cuối và đọc <span class='mono'>1 0010</span> = 18 là sai: bit thứ 5 không tồn tại trong mạch 4 bit.",
      }),
      exampleCard("Ví dụ minh hoạ 2: hai số âm (−1) + (−2)", {
        given: "Tính <span class='mono'>(−1) + (−2)</span> với số bù 2 4 bit. Kết quả lần này phải là số âm.",
        steps: [
          ["Mã bù 2: −1 = <span class='mono'>1111</span>, −2 = <span class='mono'>1110</span>.", "Đổi sang bù 2 4 bit như bài trước (−1 = −8 + 4 + 2 + 1, −2 = −8 + 4 + 2)."],
          ["Cộng từng cột: bit 0: 1 + 0 = 1 ⇒ ghi 1, C₀ = 0; bit 1: 1 + 1 = 10 ⇒ ghi 0, C₁ = 1; bit 2: 1 + 1 + 1 = 11 ⇒ ghi 1, C₂ = 1; bit 3: 1 + 1 + 1 = 11 ⇒ ghi 1, C₃ = 1.", "Vẫn là cộng không dấu (Quy tắc 1); cột có ba bit 1 thì ghi 1 nhớ 1."],
          ["Kết quả <span class='mono'>1 1101</span>; bỏ C₃ = 1, còn <span class='mono'>1101</span>.", "Bỏ số nhớ ra khỏi bit dấu, giữ đúng 4 bit."],
          ["Bit dấu = 1 nên là số âm: <span class='mono'>1101</span> = −8 + 4 + 1 = −3.", "Bit dấu có trọng số −8 trong số 4 bit."],
        ],
        result: "(−1) + (−2) = <span class='mono'>1101</span> = <strong>−3</strong>.",
        check: "Thập phân: −1 + (−2) = −3 ✔. Đọc không dấu: 15 + 14 = 29 = 16 + 13, và 13 = 16 − 3 chính là mã của −3 ✔.",
        mistake: "Thấy số nhớ cuối bằng 1 rồi kết luận “tràn” là sai: số nhớ cuối luôn bị bỏ, còn tràn hay không là chuyện của mục tiếp theo.",
      }),

      // --- 3b: tràn số ---
      el("h3", { text: "Tràn số có dấu là gì?" }),
      p(
        "<strong>Tràn số có dấu</strong> (overflow, ký hiệu <strong>V</strong>) xảy ra khi <em>kết quả thật</em> của phép cộng nằm <strong>ngoài phạm vi</strong> −2<sup>n−1</sup> … 2<sup>n−1</sup> − 1 của n bit. Lúc đó n bit tổng không đủ chứa kết quả, và giá trị đọc ra bị sai.",
      ),
      p(
        "V là một <strong>cờ</strong> (flag): tín hiệu 1 bit cho biết một tính chất của kết quả vừa tính. V = 1 nghĩa là “kết quả có dấu đang sai vì tràn”, V = 0 nghĩa là “kết quả có dấu đáng tin”. (Giáo trình viết cờ này là OV.)",
      ),
      exampleCard("Ví dụ minh hoạ 3: sát biên phạm vi, 6 + 1 và 6 + 2 (4 bit)", {
        given: "Với số bù 2 4 bit, phép nào bị tràn: <span class='mono'>6 + 1</span> hay <span class='mono'>6 + 2</span>? Dùng đúng định nghĩa (so kết quả thật với phạm vi).",
        steps: [
          ["Phạm vi 4 bit: −2<sup>3</sup> … 2<sup>3</sup> − 1 = −8 … +7.", "Công thức phạm vi n bit với n = 4."],
          ["Kết quả thật: 6 + 1 = 7 nằm trong phạm vi; 6 + 2 = 8 lớn hơn +7, nằm ngoài.", "Định nghĩa: tràn khi kết quả thật nằm ngoài phạm vi."],
          ["Cộng bit để xem máy ra gì: <span class='mono'>0110 + 0001 = 0111</span>; <span class='mono'>0110 + 0010 = 1000</span>.", "Quy tắc 1: cộng như số không dấu (cả hai phép đều không có số nhớ cuối)."],
          ["Đọc theo bù 2: <span class='mono'>0111</span> = +7; <span class='mono'>1000</span> = −8.", "Bit dấu 1 có trọng số −8."],
        ],
        result: "6 + 1 = +7: <strong>không tràn</strong> (V = 0). 6 + 2 đọc ra −8: <strong>tràn</strong> (V = 1).",
        check: "Kết quả máy khớp với kết quả thật ở phép đầu (7 = 7), lệch ở phép sau (−8 ≠ 8). Lệch đúng 16 = 2<sup>4</sup>: kết quả bị quấn đúng một vòng.",
        mistake: "Nghĩ rằng +7 “chạm biên” nên đã tràn là sai: +7 vẫn thuộc phạm vi. Tràn chỉ khi vượt <em>qua</em> biên.",
      }),

      // --- 3c: quy tắc dấu ---
      el("h3", { text: "Cách 1 phát hiện tràn: nhìn dấu" }),
      p("Dấu của số là bit ngoài cùng bên trái. Chỉ cần so dấu hai số hạng với dấu kết quả:"),
      tbl(
        ["Hai số hạng", "Dấu kết quả đúng phải là", "Dấu kết quả máy đưa ra", "Kết luận"],
        [
          ["dương + dương", "dương", "âm", "<strong>TRÀN</strong>"],
          ["âm + âm", "âm", "dương", "<strong>TRÀN</strong>"],
          ["dương + âm (hoặc âm + dương)", "tuỳ", "tuỳ", "<strong>không bao giờ tràn</strong>"],
        ],
      ),
      p(
        "<em>Quy tắc:</em> chỉ tràn khi <strong>hai số hạng cùng dấu</strong> mà <strong>kết quả khác dấu</strong>. Trực giác: cộng hai số cùng phía thì tổng đi <em>xa hơn</em> về phía đó; nếu đi quá xa sẽ vượt biên và quấn sang phía bên kia. Cộng hai số khác phía thì tổng nằm giữa chúng nên luôn an toàn.",
      ),
      exampleCard("Ví dụ minh hoạ 4: dùng quy tắc dấu cho hai phép cộng 4 bit", {
        given: "Không đổi kết quả ra thập phân, chỉ nhìn dấu, cho biết phép nào tràn: (a) <span class='mono'>1100 + 1011</span>; (b) <span class='mono'>0011 + 1001</span>.",
        steps: [
          ["(a) Bit dấu hai số hạng: 1 và 1 ⇒ âm + âm.", "Dấu là bit ngoài cùng bên trái."],
          ["(a) Cộng: <span class='mono'>1100 + 1011 = 1 0111</span>, bỏ số nhớ cuối còn <span class='mono'>0111</span>. Bit dấu kết quả = 0 ⇒ dương.", "Quy tắc 1 (cộng không dấu, bỏ số nhớ cuối)."],
          ["(a) Cùng âm mà kết quả dương ⇒ <strong>tràn</strong>.", "Hàng “âm + âm” của bảng quy tắc dấu."],
          ["(b) Bit dấu hai số hạng: 0 và 1 ⇒ khác dấu ⇒ <strong>không tràn</strong>, chưa cần cộng.", "Hàng “dương + âm” của bảng: không bao giờ tràn."],
          ["(b) Cộng để lấy kết quả: <span class='mono'>0011 + 1001 = 1100</span> (không có số nhớ cuối).", "Quy tắc 1."],
        ],
        result: "(a) tràn; (b) không tràn, kết quả <span class='mono'>1100</span>.",
        check: "Đổi ra thập phân: (a) −4 + (−5) = −9 &lt; −8, nằm ngoài phạm vi, và máy đọc ra <span class='mono'>0111</span> = +7 (sai) ✔. (b) 3 + (−7) = −4, và <span class='mono'>1100</span> = −8 + 4 = −4 ✔.",
        mistake: "Thấy kết quả (b) là số âm rồi nói “tràn” là sai: một số dương cộng một số âm lớn hơn thì kết quả âm là đúng.",
      }),

      // --- 3d: công thức V ---
      el("h3", { text: "Cách 2 phát hiện tràn: nhìn số nhớ trong mạch" }),
      p(
        "Mạch cộng không so sánh dấu bằng mắt như ta. Nó có sẵn các số nhớ, nên người ta dùng công thức chỉ cần <strong>một cổng XOR</strong>:",
      ),
      el("div", { class: "card mono", style: { padding: "14px", textAlign: "center", fontSize: "17px" } }, [
        el("div", { html: "V = " + Cn1 + " " + XOR + " " + Cn2 }),
        el("div", { class: "small text-2", style: { marginTop: "6px" }, html: "8 bit: V = C₇ " + XOR + " C₆ &nbsp;|&nbsp; 4 bit: V = C₃ " + XOR + " C₂" }),
      ]),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>" + Cn1 + "</strong>: số nhớ <em>ra khỏi</em> bit dấu (số nhớ cuối cùng của mạch)." }),
        el("li", { html: "<strong>" + Cn2 + "</strong>: số nhớ <em>đi vào</em> bit dấu (số nhớ ra của tầng ngay bên phải bit dấu)." }),
        el("li", { html: "<strong>" + XOR + "</strong> (XOR) cho 1 khi hai bit <em>khác nhau</em>. Vậy V = 1 khi số nhớ vào và số nhớ ra bit dấu khác nhau." }),
      ]),
      p("<strong>Vì sao công thức này đúng?</strong> Xét riêng cột bit dấu. Nó cộng X + Y + " + Cn2 + " (X, Y là hai bit dấu), ghi bit dấu kết quả S và đẩy ra " + Cn1 + ". Có ba khả năng:"),
      tbl(
        ["Bit dấu của hai số", "Cột bit dấu cộng", Cn1, "Khi nào tràn?", "V = " + Cn1 + " " + XOR + " " + Cn2],
        [
          ["0 và 0 (dương + dương)", "0 + 0 + " + Cn2, "luôn 0", "bit dấu kết quả S = " + Cn2 + " nên tràn khi " + Cn2 + " = 1 (kết quả hiện là âm)", "0 " + XOR + " " + Cn2 + " = " + Cn2 + " ✔"],
          ["1 và 1 (âm + âm)", "1 + 1 + " + Cn2, "luôn 1", "bit dấu kết quả S = " + Cn2 + " nên tràn khi " + Cn2 + " = 0 (kết quả hiện là dương)", "1 " + XOR + " " + Cn2 + " = 1 khi " + Cn2 + " = 0 ✔"],
          ["0 và 1 (khác dấu)", "0 + 1 + " + Cn2, "bằng " + Cn2, "không bao giờ", Cn2 + " " + XOR + " " + Cn2 + " = 0 ✔"],
        ],
        { fontSize: "13px" },
      ),
      p("Ba hàng này trùng khít với quy tắc dấu ở trên. Như vậy cổng XOR làm đúng việc “so dấu” mà không cần so sánh gì cả."),
      exampleCard("Ví dụ minh hoạ 5: tính V từ số nhớ, 0111 + 0011 (4 bit)", {
        given: "Mạch cộng 4 bit nhận <span class='mono'>0111 + 0011</span>. Hãy ghi lại C₀ … C₃ rồi tính V = C₃ " + XOR + " C₂.",
        steps: [
          ["Bit 0: 1 + 1 + 0 = 10 ⇒ ghi 0, C₀ = 1.", "Cột đầu tiên không có số nhớ vào."],
          ["Bit 1: 1 + 1 + 1 = 11 ⇒ ghi 1, C₁ = 1.", "Cộng cả số nhớ C₀ từ cột bên phải."],
          ["Bit 2: 1 + 0 + 1 = 10 ⇒ ghi 0, C₂ = 1. Đây là số nhớ <em>đi vào</em> bit dấu.", "Với n = 4, C<sub>n−2</sub> = C₂."],
          ["Bit 3 (bit dấu): 0 + 0 + 1 = 1 ⇒ ghi 1, C₃ = 0. Đây là số nhớ <em>ra khỏi</em> bit dấu.", "Với n = 4, C<sub>n−1</sub> = C₃."],
          ["V = C₃ " + XOR + " C₂ = 0 " + XOR + " 1 = <strong>1</strong>.", "XOR cho 1 khi hai bit khác nhau."],
        ],
        result: "Tổng 4 bit <span class='mono'>1010</span>, C₃C₂C₁C₀ = <span class='mono'>0111</span>, <strong>V = 1: tràn</strong>.",
        check: "Thập phân: 7 + 3 = 10 &gt; +7, nằm ngoài phạm vi ✔. Máy đọc <span class='mono'>1010</span> = −8 + 2 = −6. Quy tắc dấu: dương + dương ra âm ⇒ tràn, khớp với V ✔. Đây là hàng “0 và 0” của bảng trên: bit dấu kết quả bằng C₂ = 1.",
        mistake: "Lấy V = C₃ = 0 (chỉ nhìn số nhớ cuối) sẽ kết luận “không tràn”, sai. Phải so cả số nhớ vào bit dấu.",
      }),
      exampleCard("Ví dụ minh hoạ 6: nhánh âm + âm, 1100 + 1011 (4 bit)", {
        given: "Tính V = C₃ " + XOR + " C₂ cho phép <span class='mono'>1100 + 1011</span> (phép (a) ở Ví dụ minh hoạ 4) và so với kết luận của quy tắc dấu.",
        steps: [
          ["Bit 0: 0 + 1 = 1 ⇒ C₀ = 0. Bit 1: 0 + 1 + 0 = 1 ⇒ C₁ = 0. Bit 2: 1 + 0 + 0 = 1 ⇒ C₂ = 0.", "Cộng từng cột như mạch cộng nhiều bit; không cột nào đủ hai bit 1."],
          ["Bit 3 (bit dấu): 1 + 1 + 0 = 10 ⇒ ghi 0, C₃ = 1.", "Hai bit dấu đều 1 nên cột này luôn nhớ ra (hàng “1 và 1” của bảng trên)."],
          ["V = C₃ " + XOR + " C₂ = 1 " + XOR + " 0 = <strong>1</strong>.", "Số nhớ vào và ra bit dấu khác nhau."],
        ],
        result: "C₃C₂C₁C₀ = <span class='mono'>1000</span>, tổng 4 bit <span class='mono'>0111</span>, <strong>V = 1: tràn</strong>.",
        check: "Trùng với Ví dụ minh hoạ 4 (a): âm + âm ra dương ⇒ tràn; −4 + (−5) = −9 &lt; −8 ✔. Đối chiếu một phép âm + âm <em>không</em> tràn: ở Ví dụ minh hoạ 2, (−1) + (−2) có C₃ = 1, C₂ = 1 ⇒ V = 0 ✔.",
        mistake: "Thấy C₃ = 1 ở cả Ví dụ minh hoạ 2 và 6 rồi nghĩ cả hai đều tràn là sai: chỉ ở Ví dụ minh hoạ 6 thì C₂ khác C₃.",
      }),

      // --- 3e: C và V ---
      el("h3", { text: "Cờ nhớ C và cờ tràn V: hai cờ cho hai cách đọc" }),
      p(
        "<strong>Cờ nhớ C</strong> (carry flag) chính là số nhớ ra khỏi bit cao nhất, C = C<sub>n−1</sub>. Nó cho biết kết quả có bị tràn <em>khi ta coi hai số là số không dấu</em>. Cùng một phép cộng bit có thể cho (C, V) khác nhau vì ta hiểu dãy bit theo hai cách:",
      ),
      cVTable(),
      el("div", { class: "card card-soft-peach", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Điều cần nhớ: " }),
        el("span", { html: "với số <strong>có dấu</strong>, chỉ nhìn <strong>V</strong>. C = 1 <em>không</em> có nghĩa là tràn (hàng 3: −2 + 5 có C = 1 nhưng kết quả 3 hoàn toàn đúng). Với số <strong>không dấu</strong>, chỉ nhìn <strong>C</strong>." }),
      ]),
      exampleCard("Ví dụ minh hoạ 7: một phép cộng bit, hai cách đọc", {
        given: "Mạch cộng 4 bit nhận <span class='mono'>1010 + 0111</span>. Tính C và V, rồi cho biết kết quả đúng hay sai nếu (a) đây là số không dấu, (b) đây là số bù 2.",
        steps: [
          ["Cộng từng cột: bit 0: 0 + 1 = 1, C₀ = 0; bit 1: 1 + 1 = 10, C₁ = 1; bit 2: 0 + 1 + 1 = 10, C₂ = 1; bit 3: 1 + 0 + 1 = 10, C₃ = 1. Tổng 4 bit <span class='mono'>0001</span>.", "Mạch cộng không biết cách đọc, nên phép cộng bit chỉ làm một lần."],
          ["C = C₃ = 1. V = C₃ " + XOR + " C₂ = 1 " + XOR + " 1 = 0.", "Định nghĩa cờ nhớ C và công thức V."],
          ["(a) Không dấu: 1010 = 10, 0111 = 7. C = 1 ⇒ tràn không dấu: 4 bit <span class='mono'>0001</span> = 1 là sai.", "Với số không dấu chỉ nhìn C."],
          ["(b) Bù 2: 1010 = −8 + 2 = −6, 0111 = +7. V = 0 ⇒ kết quả <span class='mono'>0001</span> = +1 đáng tin.", "Với số có dấu chỉ nhìn V."],
        ],
        result: "C = 1, V = 0. Không dấu: <strong>sai</strong> (tràn). Có dấu: <strong>đúng</strong>, bằng +1.",
        check: "Thập phân: 10 + 7 = 17 &gt; 15 nên 4 bit không đủ (17 = 16 + 1, đúng phần 16 bị đẩy ra C) ✔. −6 + 7 = 1 ✔. Quy tắc dấu: âm + dương không bao giờ tràn, khớp V = 0 ✔.",
        mistake: "Kết luận “C = 1 nên kết quả có dấu sai” là nhầm cờ: C chỉ báo cho cách đọc không dấu.",
      }),
      el("div", { class: "card card-soft-mint", style: { padding: "10px 12px", marginTop: "8px" } }, [
        el("strong", { text: "Tóm ý: " }),
        el("span", { html: "cộng bù 2 = cộng không dấu rồi bỏ số nhớ cuối; tràn khi hai số cùng dấu mà kết quả khác dấu; mạch phát hiện bằng V = " + Cn1 + " " + XOR + " " + Cn2 + "." }),
      ]),
      el("div", { class: "card card-soft-sky", style: { padding: "12px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ thực tế: cộng dồn số đo trong vi điều khiển", style: { marginTop: 0 } }),
        el("p", { class: "small", html: "Một vi điều khiển 8 bit cộng dồn các số đo có dấu (ví dụ độ chênh nhiệt độ) vào một biến 8 bit. Biến đang là <span class='mono'>+100</span>, lần đo mới là <span class='mono'>+60</span>. Mạch cộng của CPU chỉ cộng bit, nên kết quả là <span class='mono'>1010 0000</span> và hiện ra <strong>−96</strong>: hai số dương mà tổng âm." }),
        el("p", { class: "small", html: "CPU <strong>không tự dừng chương trình</strong>. Nó chỉ đặt cờ V = 1 trong thanh ghi trạng thái. Nếu chương trình không kiểm tra cờ này, hệ thống có thể hiểu một nơi đang nóng thành “lạnh −96” và tắt nhầm bộ sưởi. Nếu có kiểm tra, nó sẽ dùng số rộng hơn (ví dụ 16 bit) hoặc giới hạn giá trị ở +127." }),
        el("p", { class: "small", style: { marginBottom: 0 }, html: "<strong>Hãy thử:</strong> ở phần “Sáu trường hợp”, chọn tình huống b) (100 + 60) và xem C₇, C₆ cùng cờ V." }),
      ]),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      el("h3", { text: "Ví dụ chính: +100 + (+60) với số bù 2 8 bit" }),
      p("<strong>Đầu vào:</strong> hai số dương 100 và 60. Phạm vi 8 bit là −128 … +127. Ta dự đoán trước: 100 + 60 = 160 &gt; 127, nên có vẻ sẽ tràn. Hãy xem mạch cộng phản ứng thế nào."),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Đổi sang bù 2 (8 bit).</strong> 100 = 64 + 32 + 4 = <span class='mono'>0110 0100</span>; 60 = 32 + 16 + 8 + 4 = <span class='mono'>0011 1100</span>. Hai số dương nên viết giống nhị phân bình thường (bit dấu = 0)." }),
          el("li", { html: "<strong>Cộng từng cột như mạch cộng nhiều bit</strong> (bảng bên dưới). Mạch không quan tâm đây là số có dấu hay không dấu, nên cách cộng không đổi. Kết quả 8 bit: <span class='mono'>1010 0000</span>." }),
          el("li", { html: "<strong>Bỏ số nhớ cuối.</strong> Số nhớ ra khỏi bit dấu là C₇ = 0, nên không có gì phải bỏ." }),
          el("li", { html: "<strong>Đọc kết quả theo bù 2.</strong> Bit dấu = 1 nên đây là số âm: −128 + 32 = <strong>−96</strong>. Hai số dương cộng lại ra số âm — vô lý!" }),
          el("li", { html: "<strong>Kiểm tra bằng quy tắc dấu:</strong> dương + dương = âm ⇒ <strong>tràn</strong>." }),
          el("li", { html: "<strong>Kiểm tra bằng số nhớ:</strong> các số nhớ là C₇…C₀ = <span class='mono'>0111 1100</span>, nên C₇ = 0 và C₆ = 1 ⇒ V = C₇ " + XOR + " C₆ = 0 " + XOR + " 1 = <strong>1</strong>. Hai cách cho cùng kết luận." }),
          el("li", { html: "<strong>Cách sửa:</strong> mở rộng dấu lên 9 bit (thêm một bit 0 bên trái mỗi số) rồi cộng lại: <span class='mono'>0 0110 0100 + 0 0011 1100 = 0 1010 0000</span> = +160. Lần này đúng vì 9 bit chứa được đến +255." }),
        ]),
      ]),
      p(
        "<strong>Bảng cộng cột.</strong> Bấm <em>Bước tiếp</em> để cộng từng cột từ phải sang trái. Lưu ý: con số ở hàng “Nhớ vào cột” nằm <em>trên đầu cột kế bên</em> vì đó là số nhớ <em>vào</em> cột ấy.",
      ),
      signedTable(100, 60, 8),
      el("div", { class: "card card-soft-sky", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Tự thử: " }),
        el("span", { html: "với số bù 2 8 bit, tính <span class='mono'>+70 + (+70)</span>. Dự đoán: có tràn không? C₇ và C₆ bằng bao nhiêu? Kết quả đọc ra là số nào? Viết ra giấy rồi mới mở đáp án." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: caseSummary(70, 70, 8) }),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 8: sửa tràn khi hai số đều âm (mở rộng dấu 4 → 5 bit)", {
        given: "Ở Ví dụ minh hoạ 4 và 6, phép <span class='mono'>1100 + 1011</span> (−4 + (−5)) bị tràn trong 4 bit. Hãy mở rộng dấu lên 5 bit rồi cộng lại.",
        steps: [
          ["Mở rộng dấu: <span class='mono'>1100 → 11100</span>, <span class='mono'>1011 → 11011</span>.", "Số âm thì chép bit dấu 1 sang trái; giá trị không đổi (11100 = −16 + 8 + 4 = −4; 11011 = −16 + 8 + 2 + 1 = −5)."],
          ["Cộng 5 bit: bit 0–2 giống hệt lúc trước (C₀ = C₁ = C₂ = 0); bit 3: 1 + 1 + 0 = 10 ⇒ ghi 0, C₃ = 1; bit 4: 1 + 1 + 1 = 11 ⇒ ghi 1, C₄ = 1.", "Quy tắc 1, cộng như số không dấu; bây giờ bit dấu là bit 4."],
          ["Kết quả <span class='mono'>1 10111</span>; bỏ số nhớ cuối C₄, còn <span class='mono'>10111</span>.", "Mạch 5 bit giữ đúng 5 bit kết quả."],
          ["V = C₄ " + XOR + " C₃ = 1 " + XOR + " 1 = 0.", "Với n = 5: V = C<sub>n−1</sub> " + XOR + " C<sub>n−2</sub> = C₄ " + XOR + " C₃."],
        ],
        result: "<span class='mono'>10111</span> = −16 + 4 + 2 + 1 = <strong>−9</strong>, V = 0: hết tràn.",
        check: "−4 + (−5) = −9, nằm trong phạm vi 5 bit −16 … +15 ✔. Quy tắc dấu: âm + âm ra âm (bit dấu 1) ⇒ không tràn, khớp V = 0 ✔.",
        mistake: "Thêm bit 0 cho số âm (<span class='mono'>01100</span>, <span class='mono'>01011</span>) là sai: hai mã này là +12 và +11, không còn là −4 và −5.",
      }),

      el("h3", { text: "Sáu trường hợp cần nhận biết", style: { marginTop: "18px" } }),
      p("Hai số hạng có thể là dương hay âm, kết quả có thể đúng hay tràn: có sáu tình huống tiêu biểu. Chọn từng tình huống. <strong>Trước khi bấm “Bước tiếp”</strong>, hãy dùng quy tắc dấu để đoán xem phép cộng có tràn không."),
      sixCasesWidget(),
      el("div", { class: "card card-soft-mint", style: { padding: "10px 12px", marginTop: "10px" } }, [
        el("strong", { text: "Tóm ý: " }),
        el("span", { html: "chỉ hai trường hợp cùng dấu và kết quả đổi dấu (b và f) là tràn. Ở c và e có C₇ = 1 nhưng V = 0 — số nhớ cuối bị bỏ mà kết quả vẫn đúng." }),
      ]),
    ),
  );

  // ===== 5. Minh hoạ tương tác =====
  container.appendChild(
    section(
      "Thực hành: máy cộng có dấu",
      p(
        "Bên dưới là một mạch cộng bù 2 thu nhỏ. Bấm vào từng bit của X và Y để đổi 0/1. Bảng cho thấy số nhớ ở từng cột; hai số nhớ quan trọng nhất được tô màu: <span style='background:" + COLORS.peach + ";padding:1px 6px;border-radius:4px'>C<sub>n−1</sub></span> (nhớ ra khỏi bit dấu) và <span style='background:" + COLORS.butter + ";padding:1px 6px;border-radius:4px'>C<sub>n−2</sub></span> (nhớ vào bit dấu).",
      ),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Gợi ý quan sát: " }),
        el("span", { html: "máy đang đặt 5 + 4 (4 bit) — đúng phép tính ở đầu bài, và V = 1. Hãy bấm <strong>8 bit</strong>: số được <em>mở rộng dấu</em> nên vẫn là 5 và 4, nhưng lần này V = 0 và kết quả 9 đúng." }),
      ]),
      signedMachine(),

      el("h3", { text: "Trò chơi: đoán trước rồi kiểm tra", style: { marginTop: "18px" } }),
      p("Máy ra đề hai số 4 bit. Bạn chọn “tràn” hay “không tràn” <em>trước</em>, rồi máy mới cho xem bảng cộng. Mẹo: cộng hai số thập phân trong đầu, rồi xem tổng có nằm trong phạm vi −8 … +7 không (nhớ rằng hai số khác dấu thì không bao giờ tràn)."),
      overflowGame(),
    ),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❶ Coi C = 1 là tràn", style: { marginTop: 0 } }),
          el("p", { html: "Với số <strong>có dấu</strong>, tràn do <strong>V</strong> quyết định, không phải C. Ví dụ −2 + 5 có C = 1 nhưng kết quả +3 hoàn toàn đúng. <em>Cách tránh:</em> số có dấu thì nhìn V, số không dấu thì nhìn C." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❷ Giữ số nhớ cuối làm bit kết quả", style: { marginTop: 0 } }),
          el("p", { html: "Mạch cộng 8 bit chỉ cho 8 bit kết quả. Số nhớ C₇ là bit thứ 9 nên phải <strong>bỏ đi</strong>. Nếu ghép nó vào, ví dụ 45 + (−20) sẽ thành 1 0001 1001 = 281 thay vì 25. <em>Cách tránh:</em> luôn đọc đúng n bit." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❸ Quên mở rộng dấu khi thêm bit", style: { marginTop: 0 } }),
          el("p", { html: "Muốn đổi −5 từ 4 bit sang 8 bit, phải chép <strong>bit dấu</strong> sang trái: 1011 → 1111 1011. Nếu thêm toàn số 0 (0000 1011) ta được +11, sai hoàn toàn. <em>Cách tránh:</em> số âm thêm bit 1, số dương thêm bit 0." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❹ Nghĩ kết quả âm luôn là tràn", style: { marginTop: 0 } }),
          el("p", { html: "Kết quả âm có thể hoàn toàn bình thường: 20 + (−45) = −25 là đúng. Chỉ đáng ngờ khi <strong>hai số dương</strong> cộng ra số âm (hoặc hai số âm cộng ra số dương). <em>Cách tránh:</em> so dấu hai số hạng với dấu kết quả." }),
        ]),
      ]),
    ),
  );

  // ===== 7. Quiz =====
  container.appendChild(
    quizSection("twos-complement-overflow", [
      {
        prompt: "Cộng 0110 0100 + 0011 1100 (số bù 2, 8 bit). Có tràn số không?",
        options: [{ label: "Có" }, { label: "Không" }],
        answer: 0,
        hint: "Đổi hai số ra thập phân (100 và 60) rồi so tổng với phạm vi −128 … +127.",
        explanation: "100 + 60 = 160 > 127 nên tràn. Trong mạch: C₇ = 0, C₆ = 1 ⇒ V = 0 " + XOR + " 1 = 1.",
      },
      {
        prompt: "Cộng một số dương với một số âm (cùng số bit) thì sao?",
        options: [
          { label: "Luôn tràn" },
          { label: "Không bao giờ tràn" },
          { label: "Tràn khi C = 1" },
          { label: "Tràn khi kết quả âm" },
        ],
        answer: 1,
        hint: "Tổng nằm giữa hai số hạng hay nằm ngoài chúng?",
        explanation: "Tổng của một số dương và một số âm luôn nằm giữa hai số đó, mà cả hai đều trong phạm vi nên tổng cũng trong phạm vi. C = 1 hay kết quả âm đều không nói lên điều gì về tràn.",
      },
      {
        prompt: "Số bù 2 4 bit: 1110 + 0101 = 1 0011 (có số nhớ cuối). Kết quả có dấu đúng là gì?",
        options: [{ label: "19" }, { label: "3" }, { label: "−13" }, { label: "Bị tràn" }],
        answer: 1,
        hint: "1110 là số nào? Bỏ số nhớ cuối rồi đọc 0011.",
        explanation: "1110 = −2 và 0101 = +5. Bỏ số nhớ cuối, 0011 = +3 = −2 + 5. Đây là trường hợp C = 1 nhưng V = 0 (không tràn).",
      },
      {
        prompt: "Công thức cờ tràn cho mạch cộng 8 bit là?",
        options: [
          { label: "V = C₇" },
          { label: "V = C₇ " + XOR + " C₆" },
          { label: "V = C₀ " + XOR + " C₇" },
          { label: "V = S₇" },
        ],
        answer: 1,
        hint: "Cần so số nhớ ra khỏi bit dấu với số nhớ đi vào bit dấu.",
        explanation: "Bit dấu là bit 7. Số nhớ ra khỏi nó là C₇, số nhớ đi vào nó là C₆ (nhớ ra của bit 6). V = C₇ " + XOR + " C₆. Chỉ dùng C₇ thì chính là cờ nhớ C (cho số không dấu).",
      },
      {
        prompt: "Cộng hai số âm trong mạch 8 bit bị tràn khi kết quả thật như thế nào?",
        options: [
          { label: "Lớn hơn 127" },
          { label: "Nhỏ hơn −128" },
          { label: "Lớn hơn 128" },
          { label: "Nhỏ hơn −127" },
        ],
        answer: 1,
        hint: "Số âm nhỏ nhất biểu diễn được trong 8 bit là bao nhiêu?",
        explanation: "Phạm vi 8 bit là −128 … +127. Hai số âm cộng lại chỉ có thể vượt biên ở phía âm, tức là kết quả thật nhỏ hơn −128 (ví dụ −90 + (−60) = −150).",
      },
    ]),
  );

  // ===== 8. Bài tập tự luyện =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó, trên giấy trước. Với mỗi phép cộng hãy ghi ra các số nhớ C₇…C₀. Chỉ mở gợi ý khi bị kẹt, và mở đáp án để so sánh."),
      exercise(
        "Bài 1 (cơ bản)",
        "Cộng hai số bù 2 8 bit: <span class='mono'>0100 1000 + 0011 1001</span> (72 + 57). Có tràn không? Dùng cả quy tắc dấu lẫn V = C₇ " + XOR + " C₆.",
        ["Cộng từng cột từ phải sang trái, ghi lại số nhớ ra của mỗi cột.", "Hai số hạng đều dương. Bit dấu của kết quả là bao nhiêu?"],
        "Kết quả 8 bit: <span class='mono'>1000 0001</span>. Các số nhớ C₇…C₀ = <span class='mono'>0111 1000</span>, nên C₇ = 0, C₆ = 1 ⇒ V = 1. Quy tắc dấu: dương + dương ra âm ⇒ tràn. Thật ra 72 + 57 = 129 &gt; 127; máy đọc sai thành −127.",
      ),
      exercise(
        "Bài 2 (cơ bản)",
        "Cộng <span class='mono'>1110 0110 + 0001 1101</span> (số bù 2, 8 bit). Đổi hai số ra thập phân, tính kết quả, và cho biết C, V.",
        ["Đổi 1110 0110: −128 + 64 + 32 + 4 + 2 = −26. Đổi 0001 1101 = +29.", "Nhớ bỏ số nhớ cuối khi đọc kết quả."],
        "−26 + 29 = +3. Phép cộng nhị phân cho <span class='mono'>1 0000 0011</span>; bỏ số nhớ cuối còn <span class='mono'>0000 0011</span> = +3. C = 1 nhưng V = 0 (hai số khác dấu nên không thể tràn).",
      ),
      exercise(
        "Bài 3 (vận dụng)",
        "Cộng <span class='mono'>1001 1000 + 1010 0000</span> (số bù 2, 8 bit). Kết quả đọc ra là gì? Có tràn không? Kết quả thật là bao nhiêu?",
        ["Đổi: 1001 1000 = −128 + 16 + 8 = −104; 1010 0000 = −128 + 32 = −96.", "Hai số âm cộng lại, kết quả thật phải là số âm lớn cỡ nào so với −128?"],
        "Phép cộng cho <span class='mono'>1 0011 1000</span>; bỏ số nhớ cuối còn <span class='mono'>0011 1000</span> = +56 (sai). C₇ = 1, C₆ = 0 ⇒ V = 1: tràn. Kết quả thật là −104 + (−96) = −200 &lt; −128.",
      ),
      exercise(
        "Bài 4 (vận dụng): sửa phép cộng bị tràn",
        "Với phép cộng ở Bài 3, hãy mở rộng dấu hai số lên 9 bit rồi cộng lại. Lúc này kết quả là gì và V bằng bao nhiêu?",
        ["Mở rộng dấu: số âm thì chép bit dấu 1 thêm vào bên trái.", "Hai số 9 bit là 1 1001 1000 và 1 1010 0000. Đọc kết quả với bit dấu có trọng số −256."],
        "Cộng 9 bit: <span class='mono'>1 1001 1000 + 1 1010 0000</span> cho <span class='mono'>1 0011 1000</span> (số nhớ cuối bị bỏ). Đọc bù 2: −256 + 56 = <strong>−200</strong> ✔. Phạm vi 9 bit là −256 … +255 nên không còn tràn (V = 0; C₈ = 1 và C₇ = 1 giống nhau).",
      ),
      exercise(
        "Bài 5 (giải thích bằng lời)",
        "Vì sao cộng một số dương với một số âm thì không bao giờ tràn? Hãy giải thích bằng lời của bạn, không dùng bảng.",
        ["Tổng nằm giữa hai số hạng hay ngoài chúng? Thử với 6 + (−2) và 6 + (−9).", "Cả hai số hạng đều nằm trong phạm vi biểu diễn."],
        "Cộng một số ≥ 0 với một số &lt; 0 thì tổng luôn nằm <strong>giữa</strong> hai số hạng đó (nó kéo số dương xuống, hoặc kéo số âm lên). Mà hai số hạng đều nằm trong phạm vi −2<sup>n−1</sup> … 2<sup>n−1</sup> − 1 nên tổng, nằm giữa chúng, cũng thuộc phạm vi ấy. Vì vậy không thể tràn.",
      ),
      exercise(
        "Bài 6 (nâng cao)",
        "Cho mạch cộng 4 bit có hai bit dấu X₃, Y₃ và bit dấu kết quả S₃. Hãy viết biểu thức của V chỉ theo X₃, Y₃, S₃.",
        ["Viết quy tắc dấu thành hai trường hợp: (dương + dương = âm) và (âm + âm = dương).", "Dương ứng với bit dấu 0, âm ứng với bit dấu 1. Mỗi trường hợp là một tích của ba bit (có hoặc không có gạch trên)."],
        "V = " + ov("X₃") + ov("Y₃") + "S₃ + X₃Y₃" + ov("S₃") + ". Số hạng đầu: X₃ = 0, Y₃ = 0 mà S₃ = 1 (dương + dương ra âm). Số hạng sau: X₃ = 1, Y₃ = 1 mà S₃ = 0 (âm + âm ra dương). Biểu thức này tương đương V = C₃ " + XOR + " C₂.",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Cộng số bù 2 = <strong>cộng như số không dấu rồi bỏ số nhớ ra khỏi bit dấu</strong>; không cần mạch riêng cho số âm.",
        "<strong>Tràn số</strong> chỉ xảy ra khi hai số hạng <em>cùng dấu</em> mà kết quả <em>khác dấu</em>. Dương + âm không bao giờ tràn.",
        "Mạch phát hiện tràn bằng <strong>V = C<sub>n−1</sub> " + XOR + " C<sub>n−2</sub></strong> (8 bit: V = C₇ " + XOR + " C₆).",
        "<strong>C</strong> dành cho số không dấu, <strong>V</strong> dành cho số có dấu; hai cờ có thể khác nhau với cùng một phép cộng bit. Trong CPU thật, tràn không làm máy dừng: chương trình phải tự kiểm tra cờ V.",
        "Muốn hết tràn thì <strong>thêm bit</strong> (mở rộng dấu trước khi cộng). Bài tiếp theo: <strong>phép trừ nhị phân</strong> — và ta sẽ thấy vì sao máy tính thích trừ bằng cách cộng số bù 2.",
      ]),
    ),
  );
}

// ============================================================================
// Small shared pieces
// ============================================================================
const fmt = (v) => (v < 0 ? `−${-v}` : String(v)); // signed decimal with a real minus sign
const grp4 = (s) => s.replace(/(\d{4})(?=\d)/g, "$1 "); // 10100000 -> 1010 0000

// Plain table inside a scrollable card. Cells are HTML strings.
function tbl(headers, rows, opts = {}) {
  return el("div", { class: "card", style: { overflowX: "auto", padding: "8px", marginTop: "6px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: opts.fontSize || "14px" } }, [
      el("thead", {}, [el("tr", {}, headers.map((h) => el("th", { html: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c) => el("td", { html: String(c) }))))),
    ]),
  ]);
}

// Worked-example card: Đề -> steps (each with a reason) -> hidden result / check / common mistake.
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

// Table that shows C and V for four 4-bit additions (values computed, not typed in).
function cVTable() {
  const cases = [
    [3, 2, "đúng với cả hai cách đọc"],
    [5, 4, "không dấu đúng (9); có dấu sai (−7)"],
    [-2, 5, "có dấu đúng (3); bỏ qua C"],
    [-3, -6, "có dấu sai (+7), cần thêm bit"],
  ];
  const rows = cases.map(([a, b, meaning]) => {
    const x = toTwos(a, 4), y = toTwos(b, 4);
    const r = addBits(x, y, 4);
    return [
      `${fmt(a)} + ${b < 0 ? `(${fmt(b)})` : b}`,
      `<span class="mono">${x} + ${y}</span>`,
      `<span class="mono">${r.bits}</span>`,
      `<span class="mono">${r.cout}</span>`,
      `<span class="mono"><strong>${r.overflow}</strong></span>`,
      meaning,
    ];
  });
  return tbl(["Phép cộng", "Bit", "Kết quả 4 bit", "C", "V", "Ý nghĩa"], rows);
}

// ============================================================================
// Worked-example helpers
// ============================================================================
const SUBS = "₀₁₂₃₄₅₆₇₈₉";
const sb = (i) => String(i).split("").map((d) => SUBS[d]).join(""); // 7 -> ₇

// HTML summary of one addition: carries, V, and how to read the result.
function caseSummary(a, b, n) {
  const x = toTwos(a, n), y = toTwos(b, n);
  const r = addBits(x, y, n);
  const lo = -(2 ** (n - 1)), hi = 2 ** (n - 1) - 1;
  const cs = r.carries.slice().reverse().join("");
  const cTop = r.carries[n - 1], cIn = r.carries[n - 2];
  let s = `Số nhớ C${sb(n - 1)}…C₀ = <span class="mono">${grp4(cs)}</span>, nên C${sb(n - 1)} = ${cTop}, C${sb(n - 2)} = ${cIn} ⇒ V = ${cTop} ${XOR} ${cIn} = <strong>${r.overflow}</strong>.<br>`;
  s += `Kết quả ${n} bit: <span class="mono">${grp4(r.bits)}</span>, đọc theo bù 2 là <strong>${fmt(r.signed)}</strong>. `;
  if (r.overflow) {
    s += `<strong style="color:${COLORS.roseDeep}">Tràn số:</strong> kết quả thật là ${fmt(a + b)}, nằm ngoài phạm vi ${fmt(lo)} … ${hi}.`;
  } else {
    s += `Không tràn: ${fmt(a)} + ${b < 0 ? `(${fmt(b)})` : b} = ${fmt(a + b)}, khớp với kết quả.`;
    if (cTop) s += ` Số nhớ cuối C${sb(n - 1)} = 1 được bỏ đi mà kết quả vẫn đúng.`;
  }
  return s;
}

// Step-by-step column table for a + b in n-bit two's complement.
function signedTable(a, b, n) {
  const x = toTwos(a, n), y = toTwos(b, n);
  const r = addBits(x, y, n);
  const steps = [];
  for (let i = 0; i < n; i++) {
    const xi = Number(x[n - 1 - i]), yi = Number(y[n - 1 - i]), cin = r.carryIn[i];
    const total = xi + yi + cin;
    steps.push({
      digit: String(total % 2),
      carry: total >> 1,
      note: `Bit ${i}${i === n - 1 ? " (<strong>bit dấu</strong>)" : ""}: ${xi} + ${yi} + ${cin} = ${total} ⇒ ghi <strong>${total % 2}</strong>, nhớ ra C${sb(i)} = <strong>${total >> 1}</strong>.`,
    });
  }
  const tag = (v) => `(${v >= 0 ? "+" : ""}${fmt(v)})`;
  return columnOpTable({
    base: 2,
    op: "+",
    operands: [x, y],
    steps,
    operandLabels: [tag(a), tag(b)],
    carryLabel: "Nhớ vào cột",
    decimalNote: false,
    finalNote:
      (r.cout ? `Cột thừa bên trái chính là C${sb(n - 1)} = 1: nó nằm ngoài ${n} bit, ta <strong>bỏ đi</strong>.<br>` : "") + caseSummary(a, b, n),
  });
}

const SIX_CASES = [
  { key: "a", name: "Dương + dương, không tràn", a: 37, b: 50 },
  { key: "b", name: "Dương + dương, tràn", a: 100, b: 60 },
  { key: "c", name: "Dương + âm, kết quả dương", a: 45, b: -20 },
  { key: "d", name: "Dương + âm, kết quả âm", a: 20, b: -45 },
  { key: "e", name: "Âm + âm, không tràn", a: -30, b: -40 },
  { key: "f", name: "Âm + âm, tràn", a: -90, b: -60 },
];

function sixCasesWidget() {
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const chips = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "10px" } });
  const body = el("div");
  card.append(chips, body);
  let idx = 0;

  function show() {
    const c = SIX_CASES[idx];
    clear(chips);
    SIX_CASES.forEach((k, i) => {
      chips.appendChild(el("button", {
        type: "button",
        class: "btn btn-sm " + (i === idx ? "btn-primary" : "btn-outline"),
        text: k.key + ")",
        "aria-label": `Trường hợp ${k.key}: ${k.name}`,
        onclick: () => { idx = i; show(); },
      }));
    });
    clear(body);
    const sign = (v) => (v >= 0 ? "dương" : "âm");
    body.appendChild(el("div", { style: { fontWeight: "700", marginBottom: "2px" }, text: `${c.key}) ${c.name}` }));
    body.appendChild(el("div", {
      class: "small text-2",
      style: { marginBottom: "8px" },
      html: `Phép tính (8 bit): <span class="mono">${fmt(c.a)} + ${c.b < 0 ? `(${fmt(c.b)})` : c.b}</span>. Hai số hạng: ${sign(c.a)} và ${sign(c.b)}.`,
    }));
    body.appendChild(signedTable(c.a, c.b, 8));
  }
  show();
  return card;
}

// ============================================================================
// Interactive widgets
// ============================================================================
const bitsOf = (v, n) => v.toString(2).padStart(n, "0");
const signedOf = (v, n) => (v >= 2 ** (n - 1) ? v - 2 ** n : v);

function flagLamp(name, desc, on) {
  return el("div", {
    style: {
      textAlign: "center", padding: "8px 14px", borderRadius: "12px", minWidth: "120px",
      border: `2px solid ${on ? COLORS.roseDeep : COLORS.border}`,
      background: on ? COLORS.rose : COLORS.surface,
    },
  }, [
    el("div", { class: "mono", style: { fontSize: "18px", fontWeight: "700" }, text: `${name} = ${on ? 1 : 0}` }),
    el("div", { class: "small text-2", text: desc }),
  ]);
}

function signedMachine() {
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const st = { n: 4, x: 5, y: 4 };
  const found = { cNoV: false, vNoC: false };
  const modeBar = el("div", { style: { display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap", marginBottom: "10px" } });
  const inputs = el("div");
  const out = el("div", { style: { marginTop: "10px" } });
  card.append(modeBar, inputs, out);
  let xRead, yRead;

  function build() {
    clear(modeBar);
    modeBar.appendChild(el("span", { class: "small text-2", text: "Số bit:" }));
    [4, 8].forEach((n) => {
      modeBar.appendChild(el("button", {
        type: "button",
        class: "btn btn-sm " + (st.n === n ? "btn-primary" : "btn-outline"),
        text: `${n} bit`,
        onclick: () => {
          if (st.n === n) return;
          // Keep the signed value when growing (sign extension); keep the low bits when shrinking.
          const m = 2 ** n;
          const nx = (((signedOf(st.x, st.n) % m) + m) % m);
          const ny = (((signedOf(st.y, st.n) % m) + m) % m);
          st.n = n; st.x = nx; st.y = ny;
          build();
        },
      }));
    });
    clear(inputs);
    xRead = el("div", { class: "mono small", style: { color: COLORS.text2, marginTop: "2px" } });
    yRead = el("div", { class: "mono small", style: { color: COLORS.text2, marginTop: "2px" } });
    const inputBlock = (label, row, read) =>
      el("div", { style: { marginBottom: "8px" } }, [el("strong", { text: label }), row, read]);
    inputs.append(
      inputBlock("Số X", bitRow({ n: st.n, value: st.x, labels: "X", onChange: (v) => { st.x = v; update(true); } }), xRead),
      inputBlock("Số Y", bitRow({ n: st.n, value: st.y, labels: "Y", onChange: (v) => { st.y = v; update(true); } }), yRead),
    );
    update();
  }

  // byUser = true only when the learner just clicked a bit (so the starting state never counts as a solved challenge).
  function update(byUser = false) {
    const n = st.n;
    const r = addBits(st.x, st.y, n);
    const sx = signedOf(st.x, n), sy = signedOf(st.y, n);
    const lo = -(2 ** (n - 1)), hi = 2 ** (n - 1) - 1;
    const cTop = r.carries[n - 1], cIn = r.carries[n - 2];
    const V = r.overflow, C = r.cout;

    xRead.innerHTML = `= ${st.x} (không dấu) &nbsp;|&nbsp; = ${fmt(sx)} (có dấu)`;
    yRead.innerHTML = `= ${st.y} (không dấu) &nbsp;|&nbsp; = ${fmt(sy)} (có dấu)`;

    // Column table: carry OUT of each bit sits in the same column as that bit.
    const cell = (text, extra = {}) => el("td", {
      class: "mono",
      style: { textAlign: "center", minWidth: "30px", padding: "4px 6px", ...extra },
      text: String(text),
    });
    const head = el("tr", {}, [el("th", { text: "" })]);
    const rowC = el("tr", {}, [el("td", { class: "small", html: "Nhớ ra C<sub>i</sub>", style: { whiteSpace: "nowrap" } })]);
    const rowX = el("tr", {}, [el("td", { class: "small", text: "X" })]);
    const rowY = el("tr", {}, [el("td", { class: "small", text: "+ Y" })]);
    const rowS = el("tr", {}, [el("td", { class: "small", style: { fontWeight: "700" }, text: "Tổng S" })]);
    for (let i = n - 1; i >= 0; i--) {
      const hl = i === n - 1 ? COLORS.peach : i === n - 2 ? COLORS.butter : "transparent";
      head.appendChild(el("th", { class: "small", style: { padding: "2px 6px", background: i === n - 1 ? COLORS.rose : "" }, html: i === n - 1 ? `bit ${i}<br>(dấu)` : `bit ${i}` }));
      rowC.appendChild(cell(r.carries[i], { background: hl, fontWeight: "700", color: r.carries[i] ? COLORS.text : COLORS.text3 }));
      rowX.appendChild(cell(bitsOf(st.x, n)[n - 1 - i], { background: i === n - 1 ? COLORS.logic0Bg : "" }));
      rowY.appendChild(cell(bitsOf(st.y, n)[n - 1 - i], { background: i === n - 1 ? COLORS.logic0Bg : "", borderBottom: `2px solid ${COLORS.text}` }));
      rowS.appendChild(cell(r.bits[n - 1 - i], { fontWeight: "700", background: i === n - 1 ? COLORS.logic0Bg : "" }));
    }
    const table = el("table", { style: { borderCollapse: "collapse", margin: "0 auto" } }, [head, rowC, rowX, rowY, rowS]);
    const tableWrap = el("div", { style: { overflowX: "auto", paddingBottom: "4px" } }, [table]);

    const formula = el("div", { class: "mono", style: { textAlign: "center", marginTop: "8px", lineHeight: "1.9" }, html:
      `V = C${sb(n - 1)} ${XOR} C${sb(n - 2)} = ${cTop} ${XOR} ${cIn} = <strong>${V}</strong><br>` +
      `<span class="small text-2">C = C${sb(n - 1)} = <strong>${C}</strong></span>` });

    const lamps = el("div", { style: { display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap", marginTop: "8px" } }, [
      flagLamp("C", "cờ nhớ (không dấu)", C),
      flagLamp("V", "cờ tràn (có dấu)", V),
    ]);

    const unsignedNote = C
      ? `<span style="color:${COLORS.peachDeep};font-weight:700">tràn không dấu</span>: kết quả thật ${st.x + st.y} cần thêm 1 bit`
      : "đúng";
    const signedNote = V
      ? `<strong style="color:${COLORS.roseDeep}">TRÀN</strong>: kết quả thật = ${fmt(sx + sy)}, nằm ngoài phạm vi ${fmt(lo)} … ${hi}`
      : "đúng";
    const reads = el("div", { class: "grid grid-2", style: { gap: "10px", marginTop: "10px" } }, [
      el("div", { class: "card card-soft-peach", style: { padding: "10px" } }, [
        el("div", { class: "small", style: { fontWeight: "700" }, text: "Đọc như số KHÔNG DẤU (nhìn C)" }),
        el("div", { class: "mono small", html: `${st.x} + ${st.y} = ${st.x + st.y}<br>${n} bit: ${r.unsigned}` }),
        el("div", { class: "small", html: unsignedNote }),
      ]),
      el("div", { class: "card card-soft-sky", style: { padding: "10px" } }, [
        el("div", { class: "small", style: { fontWeight: "700" }, text: "Đọc như số CÓ DẤU bù 2 (nhìn V)" }),
        el("div", { class: "mono small", html: `${fmt(sx)} + ${sy < 0 ? `(${fmt(sy)})` : sy} = ${fmt(sx + sy)}<br>${n} bit: ${fmt(r.signed)}` }),
        el("div", { class: "small", html: signedNote }),
      ]),
    ]);

    // Cross-check with the sign rule.
    const sameSign = (sx < 0) === (sy < 0);
    const resNeg = r.signed < 0;
    const signRule = sameSign
      ? `Quy tắc dấu: hai số hạng cùng ${sx < 0 ? "âm" : "dương"}, kết quả ${resNeg ? "âm" : "dương"} ⇒ ${(sx < 0) !== resNeg ? "<strong>đổi dấu ⇒ tràn</strong>" : "giữ dấu ⇒ không tràn"}.`
      : "Quy tắc dấu: hai số hạng khác dấu ⇒ <strong>không bao giờ tràn</strong>.";
    const rule = el("div", { class: "small text-2", style: { marginTop: "8px", textAlign: "center" }, html: signRule + " (Luôn khớp với V.)" });

    // Challenges.
    if (byUser && C === 1 && V === 0) found.cNoV = true;
    if (byUser && V === 1 && C === 0) found.vNoC = true;
    const chal = (done, text) => el("div", { class: "small", style: { padding: "4px 0" }, html: `${done ? "✅" : "⬜"} ${text}` });
    const challenges = el("div", { class: "card card-soft-lavender", style: { padding: "10px 12px", marginTop: "10px" } }, [
      el("strong", { text: "Thử thách nhỏ" }),
      chal(found.cNoV, "Tìm một cặp số làm <strong>C = 1 nhưng V = 0</strong>."),
      chal(found.vNoC, "Tìm một cặp số làm <strong>V = 1 nhưng C = 0</strong>."),
      el("div", { class: "small text-3", text: "Gợi ý: nhìn lại bảng ở mục 3. Một số âm cộng với một số dương lớn hơn nó cho C = 1 mà V = 0; hai số dương đủ lớn cho V = 1 mà C = 0." }),
    ]);

    out.replaceChildren(tableWrap, formula, lamps, reads, rule, challenges);
  }

  build();
  return card;
}

// Prediction game: random 4-bit pair, learner guesses "overflow / no overflow" first.
function overflowGame() {
  const card = el("div", { class: "card", style: { padding: "12px" } });
  let score = 0, tries = 0, pair = null, answered = false;
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));

  function newPair() {
    const wantOv = Math.random() < 0.5;
    let a, b;
    do { a = rnd(-8, 7); b = rnd(-8, 7); } while ((a + b < -8 || a + b > 7) !== wantOv);
    pair = { a, b };
    answered = false;
  }

  function paint(feedback) {
    const { a, b } = pair;
    const x = toTwos(a, 4), y = toTwos(b, 4);
    const bBtn = (label, guess) => el("button", {
      type: "button",
      class: "btn btn-outline btn-sm",
      text: label,
      disabled: answered,
      onclick: () => {
        const real = addBits(x, y, 4).overflow === 1;
        tries += 1;
        if (guess === real) score += 1;
        answered = true;
        paint({ ok: guess === real, real });
      },
    });
    const parts = [
      el("div", { style: { textAlign: "center", fontSize: "18px", marginBottom: "6px" }, html: `<strong class="mono">${fmt(a)} + ${b < 0 ? `(${fmt(b)})` : b}</strong> <span class="small text-2">(số bù 2, 4 bit)</span>` }),
      el("div", { class: "mono small", style: { textAlign: "center", color: COLORS.text2 }, text: `${x} + ${y}` }),
      el("div", { style: { display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap", marginTop: "10px" } }, [
        bBtn("Sẽ tràn", true),
        bBtn("Không tràn", false),
      ]),
    ];
    if (feedback) {
      parts.push(el("div", {
        class: "alert " + (feedback.ok ? "alert-success" : "alert-warning"),
        style: { marginTop: "10px" },
        html: `<strong>${feedback.ok ? "Đúng!" : "Chưa đúng."}</strong> Phép này ${feedback.real ? "<strong>có</strong>" : "<strong>không</strong>"} tràn.<br>${caseSummary(a, b, 4)}`,
      }));
      parts.push(signedTable(a, b, 4));
    }
    parts.push(el("div", { style: { display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap", justifyContent: "center", marginTop: "10px" } }, [
      el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Đề khác", onclick: () => { newPair(); paint(); } }),
      el("span", { class: "small text-2", text: `Điểm: ${score} / ${tries}` }),
    ]));
    card.replaceChildren(...parts);
  }

  newPair();
  paint();
  return card;
}

