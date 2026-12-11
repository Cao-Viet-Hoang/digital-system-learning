// Lesson 37: Mạch cộng/trừ dùng bù 2 (phần mở rộng, nối bài cộng bù 2 với bài trừ nhị phân).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { addBits, subBits } from "../utils/arith.js";
import { bitRow, columnOpTable, numberWheel } from "../utils/arith-ui.js";
import { rippleAdderWidget } from "../utils/adders.js";

const XOR = "⊕";

export default {
  id: "adder-subtractor",
  order: 37,
  title: "Mạch cộng/trừ dùng bù 2",
  subtitle: "A − B = A + (bù 2 của B): một mạch cộng và vài cổng XOR là đủ làm cả hai phép tính.",
  objective:
    "Thực hiện phép trừ bằng cách cộng với bù 2; giải thích vai trò của cổng XOR như một bộ đảo có điều khiển; thiết kế mạch cộng/trừ 4 bit với tín hiệu chọn phép tính M; đọc cờ nhớ C và cờ tràn V sau phép trừ.",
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
        el("li", { html: "<strong>Tính</strong> A − B bằng cách cộng A với bù 2 của B." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao cổng XOR với một tín hiệu điều khiển M có thể “giữ nguyên” hoặc “đảo” một bit." }),
        el("li", { html: "<strong>Vẽ</strong> mạch cộng/trừ 4 bit từ 4 mạch cộng toàn phần và 4 cổng XOR, chỉ ra đường đi của M." }),
        el("li", { html: "<strong>Đọc</strong> cờ C và cờ V sau phép trừ, và nói được C = 1 nghĩa là <em>không</em> mượn." }),
      ]),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Nhắc lại từ các bài trước: " }),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0" } }, [
          el("li", { html: "<strong>Bù 2 của B</strong> (đóng vai −B) = đảo tất cả các bit của B rồi cộng 1." }),
          el("li", { html: "<strong>Mạch cộng toàn phần</strong> (FA) cộng X + Y + C<sub>I</sub>; ghép 4 khối FA nối số nhớ ta được mạch cộng 4 bit. C₃ là số nhớ cuối." }),
          el("li", { html: "<strong>Cờ tràn</strong> V = C₃ " + XOR + " C₂ dành cho số có dấu bù 2; <strong>cờ nhớ</strong> C = C₃ dành cho số không dấu." }),
          el("li", { html: "<strong>Mạch trừ toàn phần</strong> (bài trước) trừ từng cột và truyền <em>số mượn</em>; số mượn cuối = 1 nghĩa là A &lt; B." }),
        ]),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Phần mở rộng: " }),
        el("span", { html: "bài này không có mục riêng trong giáo trình. Nó nối hai ý đã học (cộng số bù 2 và mạch trừ) để trả lời câu hỏi: <em>mạch thật thường làm phép trừ như thế nào?</em>" }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề: có cần hai mạch riêng không?",
      p(
        "Ở các bài trước ta đã có mạch cộng 4 bit (4 khối FA) và mạch trừ 4 bit (4 khối trừ toàn phần). Nếu máy tính cần cả hai phép tính, ta phải dựng <strong>cả hai mạch</strong> — tốn gần gấp đôi linh kiện. Có cách nào chỉ dùng <em>một</em> mạch cộng mà vẫn trừ được không?",
      ),
      p(
        "Hãy nghĩ tới <strong>công-tơ-mét</strong> 3 chữ số của xe máy đang hiện <span class='mono'>500</span>. Ta muốn “lùi 3 km”. Có hai cách: lùi 3 km, hoặc <em>chạy tiến thêm 997 km</em>. Cả hai đều cho <span class='mono'>497</span>, vì 500 + 997 = 1497 và chữ số “1” thừa bị bỏ đi (đồng hồ chỉ có 3 chữ số). Nghĩa là: <strong>lùi 3 = tiến (1000 − 3)</strong>.",
      ),
      p("Khác với thực tế: máy tính 4 bit là công-tơ-mét có 16 mã (0000 … 1111) chứ không phải 1000 vị trí. Vòng quay đầy là <strong>16</strong>, nên “lùi 3” sẽ tương đương “tiến 16 − 3 = 13”."),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Dự đoán trước khi thử: " }),
        el("span", { html: "vòng tròn dưới đang đứng ở <span class='mono'>0111</span> (+7). Nếu bấm <strong>+ 13</strong>, bạn nghĩ sẽ dừng ở số nào? Sau đó thử <strong>− 3</strong> từ cùng vị trí và so sánh hai kết quả." }),
      ]),
      p("<strong>Cách thử:</strong> chọn <em>Bước k = 13</em> rồi bấm <strong>+ 13</strong>. Muốn quay lại vị trí 0111, bấm chấm có nhãn 0111 trên vòng. Sau đó chọn k = 3 và bấm <strong>− 3</strong>."),
      numberWheel(4, { start: 7 }),
      p(
        "Cả hai đều dừng ở <span class='mono'>0100</span> (+4). Con số 13 = 16 − 3 chính là <strong>mã không dấu của −3</strong>: <span class='mono'>1101</span>. Vậy muốn trừ 3, ta chỉ việc <em>cộng với mã bù 2 của 3</em>.",
      ),
      exampleCard("Ví dụ minh hoạ 1: lùi 5 bước từ 0010, đi vòng qua số 0", {
        given: "Vòng 4 bit (16 mã) đang đứng ở <span class='mono'>0010</span> (2). Muốn lùi 5 bước. Tìm mã đích bằng hai cách: lùi 5, và tiến 16 − 5 bước.",
        steps: [
          ["Lùi 5 từ 2: 2 − 5 = −3. Vòng không có mã âm, nên đi vòng qua 0 và quay về cuối vòng: −3 + 16 = 13, tức <span class='mono'>1101</span>.", "Vòng chỉ có 16 mã, đi quá 0 thì quay lại 15 (1111), nên cộng 16."],
          ["Tiến 16 − 5 = 11 bước từ 2: 2 + 11 = 13 = <span class='mono'>1101</span>. Không vượt quá 15 nên không phải bỏ gì.", "Vòng đầy là 16, nên lùi k bước giống hệt tiến 16 − k bước (đúng như hai lần bấm + 13 và − 3 ở trên)."],
        ],
        result: "Cả hai cách cùng dừng ở <span class='mono'>1101</span> (13).",
        check: "Cộng ngược: lùi rồi tiến lại 5 bước, 13 + 5 = 18, bỏ 16 còn 2 ✔ (về đúng 0010).",
        mistake: "Nghĩ rằng lùi từ 2 xuống dưới 0 thì dừng ở 0 hoặc ra số âm. Trên vòng 4 bit, qua 0 là quay về 1111, nên kết quả là 13 chứ không phải −3.",
      }),
      el("div", { class: "card card-soft-mint", style: { padding: "10px 12px", marginTop: "8px" } }, [
        el("strong", { text: "Tóm ý: " }),
        el("span", { text: "trên vòng 2ⁿ mã, đi lùi k bước giống hệt đi tiến (2ⁿ − k) bước. Vì thế mạch cộng đã đủ để làm cả phép trừ, miễn là ta có mã của −B." }),
      ]),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi",

      // --- 3a ---
      el("h3", { html: "Ý 1: A − B = A + " + ov("B") + " + 1" }),
      p("Ký hiệu " + ov("B") + " (đọc “B gạch”) là số B sau khi <strong>đảo từng bit</strong>: 0 thành 1, 1 thành 0. Ví dụ B = 0011 thì " + ov("B") + " = 1100."),
      p("<strong>Vì sao có thể trừ bằng cách cộng?</strong> Làm từng bước với số 4 bit:"),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "Ở mỗi vị trí bit, một bit và bit đảo của nó luôn cộng ra 1 (0 + 1 hoặc 1 + 0). Nên <span class='mono'>B + " + ov("B") + " = 1111 = 15 = 2⁴ − 1</span>, với mọi B." }),
          el("li", { html: "Chuyển vế: <span class='mono'>" + ov("B") + " = 15 − B</span>. Cộng thêm 1 hai bên: <span class='mono'>" + ov("B") + " + 1 = 16 − B</span>." }),
          el("li", { html: "Đó chính là <strong>bù 2 của B</strong>, và từ bài 34 ta biết 16 − B đóng vai −B trong vòng 16 mã." }),
          el("li", { html: "Vậy <span class='mono'>A + " + ov("B") + " + 1 = A + 16 − B = 16 + (A − B)</span>. Số 16 chính là số nhớ bị đẩy ra khỏi 4 bit; <strong>bỏ nó đi</strong> còn đúng A − B." }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "Thử với B = 0011: " + ov("B") + " = 1100 = 12, cộng 1 được 1101 = 13 = 16 − 3. Đúng như vòng tròn ở mục trước: lùi 3 giống tiến 13." }),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Công thức cần nhớ: " }),
        el("span", { class: "mono", html: "A − B = A + " + ov("B") + " + 1" }),
        el("span", { html: " (đảo bit của B, rồi cộng thêm 1)." }),
      ]),
      exampleCard("Ví dụ minh hoạ 2: 0110 − 0001 (6 − 1) bằng A + " + ov("B") + " + 1", {
        given: "A = <span class='mono'>0110</span> (6), B = <span class='mono'>0001</span> (1). Tính A − B chỉ bằng phép đảo bit và phép cộng.",
        steps: [
          ["Đảo từng bit của B: " + ov("B") + " = <span class='mono'>1110</span> (14).", "Đảo bit là bước đầu của bù 2; B + " + ov("B") + " luôn bằng 1111 = 15 (0001 + 1110 = 1111)."],
          ["Cộng 1: " + ov("B") + " + 1 = <span class='mono'>1111</span> (15) = 16 − 1.", "Ý 1, bước 2: " + ov("B") + " + 1 = 16 − B, nên đây là mã đóng vai −1 trong vòng 16 mã."],
          ["Cộng với A: <span class='mono'>0110 + 1111 = 1 0101</span> (6 + 15 = 21).", "Ý 1, bước 4: A + " + ov("B") + " + 1 = 16 + (A − B), ở đây 21 = 16 + 5."],
          ["Bỏ số nhớ cuối (bit thứ 5, trọng số 16): còn <span class='mono'>0101</span> = 5.", "Số 16 nằm ngoài 4 bit; bỏ nó đi còn đúng A − B."],
        ],
        result: "0110 − 0001 = <span class='mono'>0101</span> = 5.",
        check: "Thập phân: 6 − 1 = 5 ✔. Cộng ngược: 5 + 1 = 6 ✔.",
        mistake: "Quên cộng 1, chỉ cộng với " + ov("B") + ": 0110 + 1110 = 1 0100, bỏ số nhớ cuối còn <span class='mono'>0100</span> = 4. Kém đúng 1 đơn vị so với 5.",
      }),

      // --- 3b ---
      el("h3", { text: "Ý 2: cổng XOR là “bộ đảo có điều khiển”" }),
      p("Ta cần một mạch lúc thì <em>giữ nguyên</em> B (khi cộng), lúc thì <em>đảo</em> B (khi trừ). Hãy nhìn lại bảng chân trị của cổng XOR (cho 1 khi hai ngõ vào khác nhau), coi một ngõ vào là bit B và ngõ kia là tín hiệu điều khiển M:"),
      tbl(
        ["B", "M", "B " + XOR + " M", "Nhận xét"],
        [
          ["0", "0", "0", "M = 0: ngõ ra = B"],
          ["1", "0", "1", "M = 0: ngõ ra = B"],
          ["0", "1", "1", "M = 1: ngõ ra = " + ov("B")],
          ["1", "1", "0", "M = 1: ngõ ra = " + ov("B")],
        ],
      ),
      p("Viết gọn: <span class='mono'>B " + XOR + " 0 = B</span> và <span class='mono'>B " + XOR + " 1 = " + ov("B") + "</span>. Cổng XOR làm đúng việc ta cần, nên gọi là <strong>bộ đảo có điều khiển</strong> (controlled inverter): M = 0 thì cho qua, M = 1 thì đảo."),
      p("<strong>Thử trước khi đọc tiếp:</strong> đặt B = 0110, M = 1. Bạn đoán ngõ ra là gì? Rồi bấm thử bên dưới."),
      controlledInverter(),
      exampleCard("Ví dụ minh hoạ 3: B = 1001 qua bốn cổng XOR, với M = 0 rồi M = 1", {
        given: "B = <span class='mono'>1001</span> (B₃B₂B₁B₀ = 1, 0, 0, 1). Cùng một tín hiệu M đi vào cả bốn cổng XOR. Tìm ngõ ra B " + XOR + " M khi M = 0 và khi M = 1.",
        steps: [
          ["M = 0: bit 3: 1 " + XOR + " 0 = 1; bit 2: 0 " + XOR + " 0 = 0; bit 1: 0 " + XOR + " 0 = 0; bit 0: 1 " + XOR + " 0 = 1. Ngõ ra <span class='mono'>1001</span>.", "XOR với 0: hai ngõ vào khác nhau đúng khi bit B bằng 1, nên ngõ ra luôn bằng B."],
          ["M = 1: bit 3: 1 " + XOR + " 1 = 0; bit 2: 0 " + XOR + " 1 = 1; bit 1: 0 " + XOR + " 1 = 1; bit 0: 1 " + XOR + " 1 = 0. Ngõ ra <span class='mono'>0110</span>.", "XOR với 1: hai ngõ vào khác nhau đúng khi bit B bằng 0, nên ngõ ra luôn bằng " + ov("B") + " (đảo)."],
        ],
        result: "M = 0 cho <span class='mono'>1001</span> (= B); M = 1 cho <span class='mono'>0110</span> (= " + ov("B") + ").",
        check: "Khi M = 1, B + ngõ ra = 1001 + 0110 = 1111 (mỗi vị trí bit một bit và bit đảo của nó cộng ra 1) ✔.",
        mistake: "Nghĩ rằng M = 1 làm ngõ ra XOR bằng 1 hết (như cổng OR), tức 1111. Sai: XOR cho 1 chỉ khi hai ngõ vào <em>khác nhau</em>, nên bit B = 1 gặp M = 1 cho 0.",
      }),

      // --- 3c ---
      el("h3", { text: "Ý 3: ghép thành mạch cộng/trừ 4 bit" }),
      p("Lấy mạch cộng 4 bit đã có, thêm đúng <strong>4 cổng XOR</strong> và một đường điều khiển. Tín hiệu <strong>M</strong> (mode — <strong>tín hiệu chọn phép tính</strong>) đi đến hai nơi:"),
      el("ol", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Tới 4 cổng XOR.</strong> Mỗi bit B<sub>i</sub> đi qua một cổng XOR cùng với M; ngõ ra B<sub>i</sub> " + XOR + " M được nối vào ngõ Y của khối FA thứ i. (A<sub>i</sub> nối thẳng vào ngõ X.)" }),
        el("li", { html: "<strong>Tới C<sub>I</sub> của khối FA đầu tiên</strong> (bit 0). Chính đường này “cộng thêm 1” để hoàn tất bù 2." }),
      ]),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("strong", { text: "M = 0 (cộng)" }),
          el("div", { class: "mono", style: { marginTop: "4px" }, html: "Y = B " + XOR + " 0 = B<br>C<sub>I</sub> = 0<br>⇒ A + B + 0 = <strong>A + B</strong>" }),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { text: "M = 1 (trừ)" }),
          el("div", { class: "mono", style: { marginTop: "4px" }, html: "Y = B " + XOR + " 1 = " + ov("B") + "<br>C<sub>I</sub> = 1<br>⇒ A + " + ov("B") + " + 1 = <strong>A − B</strong>" }),
        ]),
      ]),
      p("Chú ý: M làm <em>hai việc cùng lúc</em>. Nếu chỉ nối M vào các cổng XOR mà để C<sub>I</sub> = 0, mạch chỉ tính A + " + ov("B") + " = A − B − 1. Phải có thêm C<sub>I</sub> = M thì mới đúng."),
      exampleCard("Ví dụ minh hoạ 4: A = 0100, B = 0010 qua mạch với M = 0 rồi M = 1", {
        given: "A = <span class='mono'>0100</span> (4), B = <span class='mono'>0010</span> (2). Chạy cùng cặp A, B qua mạch cộng/trừ 4 bit, lần đầu M = 0, lần sau M = 1.",
        steps: [
          ["M = 0: XOR cho Y = B = <span class='mono'>0010</span>, C<sub>I</sub> = 0. Mạch cộng <span class='mono'>0100 + 0010 + 0 = 0110</span>.", "M = 0 giữ nguyên B và không cộng thêm gì, nên mạch làm phép cộng A + B = 4 + 2 = 6."],
          ["M = 1: XOR đảo B thành Y = <span class='mono'>1101</span>, và C<sub>I</sub> = M = 1.", "M đi tới cả hai nơi: bốn cổng XOR (đảo B) và C<sub>I</sub> của FA bit 0 (phần “+1” của bù 2)."],
          ["Cộng từng khối FA, từ bit 0 sang bit 3. Bit 0: 0 + 1 + 1 = 2 ⇒ S₀ = 0, nhớ 1. Bit 1: 0 + 0 + 1 = 1 ⇒ S₁ = 1, nhớ 0. Bit 2: 1 + 1 + 0 = 2 ⇒ S₂ = 0, nhớ 1. Bit 3: 0 + 1 + 1 = 2 ⇒ S₃ = 0, nhớ 1.", "Mỗi khối FA cộng X + Y + số nhớ vào; số nhớ ra của khối này là số nhớ vào của khối kế bên trái."],
          ["Kết quả 4 bit S₃S₂S₁S₀ = <span class='mono'>0010</span> = 2; số nhớ cuối C₃ = 1 nằm ngoài 4 bit nên bỏ đi.", "Đúng như Ý 1: A + " + ov("B") + " + 1 = 16 + (A − B), bỏ 16 còn A − B."],
        ],
        result: "M = 0 cho <span class='mono'>0110</span> (4 + 2 = 6); M = 1 cho <span class='mono'>0010</span> (4 − 2 = 2). Cùng một mạch, chỉ đổi M.",
        check: "Thập phân: 4 + 2 = 6 ✔ và 4 − 2 = 2 ✔. Cộng ngược: 2 + 2 = 4 ✔.",
        mistake: "Nối M vào cổng XOR nhưng để C<sub>I</sub> = 0 khi M = 1: mạch tính <span class='mono'>0100 + 1101 + 0 = 1 0001</span>, ra <span class='mono'>0001</span> = 1 thay vì 2, kém đúng 1.",
      }),

      // --- 3d ---
      el("h3", { text: "Ý 4: đọc kết quả bằng hai cờ" }),
      p("Cách đọc không đổi so với bài cộng bù 2: <strong>V = C₃ " + XOR + " C₂</strong> cho số có dấu và <strong>C = C₃</strong> cho số không dấu. Nhưng khi <em>trừ</em>, ý nghĩa của C bị đảo lại:"),
      tbl(
        ["Cách đọc", "Cờ", "Giá trị", "Ý nghĩa khi M = 1 (trừ)"],
        [
          ["Có dấu (bù 2)", "V", "1", "tràn: kết quả thật nằm ngoài −8 … +7, n bit đọc ra bị sai"],
          ["Có dấu (bù 2)", "V", "0", "kết quả đúng"],
          ["Không dấu", "C", "1", "<strong>không mượn</strong>: A ≥ B, kết quả đúng"],
          ["Không dấu", "C", "0", "<strong>có mượn</strong>: A &lt; B, kết quả là A − B + 16"],
        ],
      ),
      p("<strong>Vì sao C = 1 lại là “không mượn”?</strong> Từ Ý 1, mạch tính <span class='mono'>A + (16 − B) = 16 + (A − B)</span>. Nếu A ≥ B thì tổng ≥ 16, vượt khỏi 4 bit nên <em>có số nhớ ra</em>: C = 1. Nếu A &lt; B thì tổng &lt; 16, không có số nhớ: C = 0. Vậy <strong>C = NOT (số mượn cuối)</strong> của mạch trừ ở bài trước."),
      exampleCard("Ví dụ minh hoạ 5: đọc cờ khi hai số bằng nhau, 0010 − 0010 (2 − 2)", {
        given: "A = B = <span class='mono'>0010</span>, M = 1. Tính kết quả 4 bit, các số nhớ C₃C₂C₁C₀, rồi đọc C và V.",
        steps: [
          ["Đảo B: " + ov("B") + " = <span class='mono'>1101</span>, C<sub>I</sub> = 1.", "M = 1 đảo B và cộng thêm 1."],
          ["Cộng từng cột: bit 0: 0 + 1 + 1 = 2 ⇒ ghi 0, nhớ 1. Bit 1: 1 + 0 + 1 = 2 ⇒ ghi 0, nhớ 1. Bit 2: 0 + 1 + 1 = 2 ⇒ ghi 0, nhớ 1. Bit 3: 0 + 1 + 1 = 2 ⇒ ghi 0, nhớ 1.", "Cứ mỗi cột X + Y + số nhớ vào = 2, nên ghi 0 và nhớ 1; số nhớ chạy suốt từ cột 0 đến cột 3."],
          ["Kết quả 4 bit <span class='mono'>0000</span>, C₃C₂C₁C₀ = <span class='mono'>1111</span>.", "Tổng thật là 0010 + 1101 + 1 = 10000 = 16: bốn bit là 0000, còn 16 là số nhớ cuối."],
          ["Đọc cờ: C = C₃ = 1 và V = C₃ " + XOR + " C₂ = 1 " + XOR + " 1 = 0.", "Công thức cờ ở bảng trên: không dấu nhìn C, có dấu nhìn V."],
        ],
        result: "Kết quả <span class='mono'>0000</span>; C = 1 (không mượn), V = 0 (không tràn).",
        check: "A ≥ B (2 ≥ 2) nên không mượn, khớp C = 1; 2 − 2 = 0 đúng với 0000 ✔. Tổng thật bằng 16 + (A − B) = 16 + 0, đúng ngưỡng 16 nên vẫn có số nhớ ra.",
        mistake: "Thấy kết quả bằng 0 rồi đoán C = 0 (có mượn). Sai: không mượn gì cả; tổng chạm đúng 16 nên C = 1. C = 0 chỉ khi A &lt; B.",
      }),
      el("div", { class: "card card-soft-mint", style: { padding: "10px 12px", marginTop: "8px" } }, [
        el("strong", { text: "Tóm ý: " }),
        el("span", { html: "A − B = A + " + ov("B") + " + 1. XOR với M đảo hoặc giữ B; M cũng vào C<sub>I</sub> để cộng 1. Khi trừ: V báo tràn có dấu, C = 1 nghĩa là không mượn." }),
      ]),
      el("div", { class: "card card-soft-sky", style: { padding: "12px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ thực tế: ALU của CPU so sánh hai số", style: { marginTop: 0 } }),
        el("p", { class: "small", html: "<strong>ALU</strong> (arithmetic logic unit, khối làm toán và logic trong CPU) thường chỉ có <strong>một bộ cộng dùng chung</strong>. Lệnh cộng và lệnh trừ chỉ khác nhau ở tín hiệu M. Nhờ vậy CPU không cần xây thêm một mạch trừ riêng." }),
        el("p", { class: "small", html: "Lệnh <strong>so sánh</strong> (thường gọi là CMP) cũng dùng mạch này. CPU tính A − B với M = 1, <em>vứt kết quả đi</em> và chỉ giữ lại các cờ. Ví dụ A = 0011, B = 0111: C = 0 (có mượn) nên CPU biết A &lt; B, rồi lệnh rẽ nhánh kế tiếp dựa vào cờ để quyết định đi đâu. Lưu ý: một số CPU quy ước cờ nhớ ngược lại khi trừ, nên bài này chỉ nói về mạch cộng/trừ đã học." }),
        el("p", { class: "small", style: { marginBottom: 0 }, html: "<strong>Hãy thử:</strong> ở mạch phần “Thực hành”, đặt M = 1, A = 0011, B = 0111 và đọc cờ C." }),
      ]),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      el("h3", { text: "Ví dụ chính: 0111 − 0011 (7 − 3)" }),
      p("<strong>Đầu vào:</strong> A = 0111 (7), B = 0011 (3), M = 1 vì ta muốn trừ. Dự đoán trước: kết quả phải là 4 = 0100. Xem mạch có ra đúng không."),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Qua cổng XOR.</strong> M = 1 nên mỗi bit của B bị đảo: <span class='mono'>0011 → 1100</span>. Đây là " + ov("B") + "." }),
          el("li", { html: "<strong>Số nhớ vào.</strong> M = 1 cũng đi vào C<sub>I</sub> của khối FA bit 0, nên C<sub>I</sub> = 1. Đây là phần “+1” của bù 2." }),
          el("li", { html: "<strong>Cộng từng cột</strong> (bảng dưới). Mạch cộng không biết ta đang trừ; nó chỉ cộng <span class='mono'>0111 + 1100 + 1</span>. Tổng là <span class='mono'>1 0100</span>." }),
          el("li", { html: "<strong>Bỏ số nhớ cuối.</strong> Bit thứ 5 (C₃ = 1) nằm ngoài 4 bit nên bỏ đi. Còn <span class='mono'>0100</span> = 4 ✔." }),
          el("li", { html: "<strong>Đọc cờ.</strong> Các số nhớ C₃C₂C₁C₀ = 1111 nên C = 1 (không mượn, đúng vì 7 ≥ 3) và V = C₃ " + XOR + " C₂ = 1 " + XOR + " 1 = 0 (không tràn)." }),
        ]),
      ]),
      p("<strong>Bảng cộng cột.</strong> Bấm <em>Bước tiếp</em> để cộng từng cột từ phải sang trái. Hàng “Nhớ vào cột” nằm trên cột kế bên vì đó là số nhớ <em>vào</em> cột ấy; số nhớ vào cột 0 chính là C<sub>I</sub> = M = 1 (nằm ngoài bảng)."),
      subTable("0111", "0011"),
      el("div", { class: "card card-soft-sky", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Tự thử: " }),
        el("span", { html: "tính <span class='mono'>0101 − 0010</span> (5 − 2) bằng mạch cộng/trừ. Dự đoán: " + ov("B") + " là gì? Kết quả 4 bit là gì? C bằng mấy? Viết ra giấy rồi mới mở đáp án." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "B = 0010 nên " + ov("B") + " = 1101. " + subSummary("0101", "0010") }),
        ]),
      ]),

      el("h3", { text: "Khi A nhỏ hơn B: 0011 − 0111 (3 − 7)", style: { marginTop: "18px" } }),
      p("Lần này A &lt; B nên kết quả thật là số âm. Ta không làm gì khác: vẫn đảo B (0111 → 1000), vẫn C<sub>I</sub> = 1, vẫn cộng."),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<span class='mono'>0011 + 1000 + 1 = 1100</span>, không có số nhớ cuối (C = 0)." }),
        el("li", { html: "<strong>Đọc không dấu:</strong> C = 0 nghĩa là <em>có mượn</em> (3 &lt; 7), 4 bit chứa 3 − 7 + 16 = 12 = 1100." }),
        el("li", { html: "<strong>Đọc có dấu:</strong> 1100 = −8 + 4 = <strong>−4</strong> = 3 − 7 ✔. C₃ = 0 và C₂ = 0 nên V = 0, không tràn." }),
      ]),
      p("So với bài trừ nhị phân: trừ trực tiếp từng cột cũng ra <span class='mono'>1100</span> với số mượn cuối = 1. Hai mạch khác nhau nhưng cho cùng 4 bit, và hai cờ <em>trái nhau</em> (mượn = 1 tương ứng C = 0)."),

      el("h3", { text: "Bốn ví dụ để so sánh", style: { marginTop: "18px" } }),
      p("Chọn từng ví dụ. <strong>Trước khi bấm “Bước tiếp”</strong>, hãy tự đoán xem V và C sẽ bằng bao nhiêu. Hai ví dụ cuối là phép trừ bị <em>tràn có dấu</em>."),
      fourExamples(),
      exampleCard("Ví dụ minh hoạ 6: cùng một dãy bit, đúng theo không dấu nhưng tràn theo có dấu, 0111 − 1111", {
        given: "A = <span class='mono'>0111</span>, B = <span class='mono'>1111</span>, M = 1. Đọc theo không dấu đó là 7 − 15; đọc theo bù 2 đó là 7 − (−1). Tính kết quả và đọc cả hai cờ.",
        steps: [
          ["Đảo B: " + ov("B") + " = <span class='mono'>0000</span>, C<sub>I</sub> = 1.", "M = 1 đảo B và cộng thêm 1."],
          ["Cộng từng cột: bit 0: 1 + 0 + 1 = 2 ⇒ ghi 0, nhớ 1. Bit 1: 1 + 0 + 1 = 2 ⇒ ghi 0, nhớ 1. Bit 2: 1 + 0 + 1 = 2 ⇒ ghi 0, nhớ 1. Bit 3: 0 + 0 + 1 = 1 ⇒ ghi 1, nhớ 0.", "Mỗi cột cộng X + Y + số nhớ vào; số nhớ ra chuyển sang cột bên trái."],
          ["Kết quả 4 bit <span class='mono'>1000</span>; C₃C₂C₁C₀ = <span class='mono'>0111</span>, nên C₃ = 0 và C₂ = 1.", "Số nhớ của bốn cột đọc từ cột 3 xuống cột 0: 0, 1, 1, 1."],
          ["Không dấu: C = C₃ = 0 ⇒ có mượn (7 &lt; 15), 4 bit chứa 7 − 15 + 16 = 8 = 1000 ✔.", "Bảng cờ: C = 0 nghĩa là A &lt; B, kết quả là A − B + 16."],
          ["Có dấu: V = C₃ " + XOR + " C₂ = 0 " + XOR + " 1 = 1 ⇒ tràn. Kết quả thật 7 − (−1) = 8 nằm ngoài −8 … +7, còn 1000 đọc bù 2 là −8, sai.", "Bảng cờ: V = 1 báo kết quả thật ngoài khoảng biểu diễn của 4 bit."],
        ],
        result: "Kết quả <span class='mono'>1000</span>, C = 0, V = 1. Theo không dấu thì đúng (8); theo có dấu thì tràn.",
        check: "Hai phép kiểm: 7 − 15 + 16 = 8 = 1000 (không dấu); 7 + 1 = 8 &gt; 7 nên không biểu diễn được bằng bù 2 4 bit (có dấu).",
        mistake: "Thấy C = 0 rồi kết luận “tràn”. C = 0 chỉ báo có mượn khi đọc không dấu; tràn có dấu là việc của V. Hai cờ trả lời hai câu hỏi khác nhau; ví dụ 0011 − 0111 ở trên có C = 0 mà V = 0 (không tràn).",
      }),
      el("div", { class: "card card-soft-mint", style: { padding: "10px 12px", marginTop: "10px" } }, [
        el("strong", { text: "Tóm ý: " }),
        el("span", { html: "dù A ≥ B hay A &lt; B, mạch vẫn làm đúng một việc: đảo B, thêm 1, cộng. Chỉ có cách đọc cờ khác nhau. (Giáo trình có ví dụ cộng số âm thay cho trừ: 85 + (−75) = 10 — cùng ý với bài này.)" }),
      ]),
    ),
  );

  // ===== 5. Minh hoạ tương tác =====
  container.appendChild(
    section(
      "Thực hành: mạch cộng/trừ 4 bit",
      p("Dưới đây là mạch cộng/trừ hoàn chỉnh. Hàng cổng XOR nằm phía trên, hàng 4 khối FA nằm phía dưới. Tín hiệu đi như sau:"),
      el("ol", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "Bit B<sub>i</sub> đi xuống cổng XOR của nó. Cổng này nhận thêm M từ đường ngang phía trên." }),
        el("li", { html: "Ngõ ra XOR đi vào ngõ Y của khối FA. A<sub>i</sub> đi thẳng vào ngõ X." }),
        el("li", { html: "M còn rẽ sang phải, xuống C<sub>I</sub> của khối FA bit 0. Số nhớ rồi chạy từ phải sang trái qua các khối." }),
      ]),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Gợi ý quan sát: " }),
        el("span", { html: "bấm <strong>M</strong> mà không đổi A và B. Chữ “B ⊕ M” trong dòng giải thích đổi thế nào? Số nhớ vào khối bit 0 đổi ra sao? Kết quả đổi từ A + B sang A − B ra sao?" }),
      ]),
      rippleAdderWidget(4, { xorRow: true }),
      el("div", { class: "card card-soft-lavender", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Ba thử thách nhỏ" }),
        el("ol", { style: { lineHeight: "1.8", margin: "6px 0 0" } }, [
          el("li", { html: "Đặt M = 1, A = 0011, B = 0111. <em>Dự đoán trước</em> C và V, rồi đối chiếu với ví dụ ở mục trước." }),
          el("li", { html: "Tìm một cặp A, B với M = 1 làm <strong>V = 1</strong> (gợi ý: VD3 hoặc VD4)." }),
          el("li", { html: "Đặt B = 0000 rồi bấm M. Vì sao kết quả A − 0 vẫn đúng? (Gợi ý: " + ov("B") + " = 1111, cộng thêm 1 sẽ làm gì?)" }),
        ]),
      ]),

      el("h3", { text: "Trò chơi: C = 1 hay C = 0?", style: { marginTop: "18px" } }),
      p("Máy ra đề hai số 4 bit A, B và bắt đầu phép <em>trừ không dấu</em> A − B. Bạn đoán <strong>trước</strong>: phép trừ có phải mượn không (A &lt; B)? Sau đó máy cho xem mạch cộng/trừ tính, và so với mạch trừ ở bài trước."),
      borrowGame(),
    ),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❶ Quên cộng 1", style: { marginTop: 0 } }),
          el("p", { html: "Chỉ đảo bit của B mới là <strong>bù 1</strong>. Nếu C<sub>I</sub> = 0 khi trừ, mạch tính A + " + ov("B") + " = A − B − 1: kém đúng 1 đơn vị. Ví dụ 0111 − 0011 sẽ ra 0011 (3) thay vì 0100 (4). <em>Cách tránh:</em> nhớ M đi tới <em>hai nơi</em>, cả cổng XOR lẫn C<sub>I</sub>." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❷ Đọc C = 1 là “có mượn”", style: { marginTop: 0 } }),
          el("p", { html: "Khi trừ, C = 1 nghĩa là <strong>không</strong> mượn (A ≥ B). C = 0 mới là có mượn. Ngược hẳn với số mượn B<sub>O</sub> của mạch trừ riêng. <em>Cách tránh:</em> nhớ C = NOT (mượn cuối)." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❸ Dùng C để báo tràn có dấu", style: { marginTop: 0 } }),
          el("p", { html: "Với số có dấu, tràn do <strong>V = C₃ " + XOR + " C₂</strong> quyết định. Phép 1011 − 0100 có C = 1 nhưng V = 1 (tràn); phép 0011 − 0111 có C = 0 nhưng V = 0 (đúng). <em>Cách tránh:</em> số có dấu nhìn V, số không dấu nhìn C." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❹ Đặt cổng XOR vào nhầm số", style: { marginTop: 0 } }),
          el("p", { html: "Hàng XOR đặt ở đường <strong>B</strong> (số trừ), không phải A (số bị trừ). Nếu đảo A, mạch tính " + ov("A") + " + B + 1 = B − A, ra kết quả ngược dấu. <em>Cách tránh:</em> trong A − B, chỉ B bị biến đổi." }),
        ]),
      ]),
    ),
  );

  // ===== 7. Quiz =====
  container.appendChild(
    quizSection("adder-subtractor", [
      {
        prompt: "Khi M = 1, ngõ ra của cổng XOR nối với bit B<sub>i</sub> là gì?",
        options: [{ label: "B<sub>i</sub>" }, { label: ov("B") + "<sub>i</sub> (đảo của B<sub>i</sub>)" }, { label: "Luôn bằng 0" }, { label: "Luôn bằng 1" }],
        answer: 1,
        hint: "Nhớ lại: B " + XOR + " 1 = ?",
        explanation: "XOR với 1 làm đảo bit: 0 " + XOR + " 1 = 1 và 1 " + XOR + " 1 = 0. Nên khi M = 1 mỗi bit B bị đảo; khi M = 0 bit đi qua nguyên vẹn.",
      },
      {
        prompt: "Vì sao tín hiệu M còn được nối vào C<sub>I</sub> của khối FA đầu tiên?",
        options: [
          { label: "Để cộng thêm 1, hoàn tất bù 2 (đảo bit rồi +1)" },
          { label: "Để đặt lại (reset) mạch" },
          { label: "Để tính cờ V" },
          { label: "Không cần thiết, nối cho đẹp" },
        ],
        answer: 0,
        hint: "Bù 2 của B = đảo bit B rồi làm gì?",
        explanation: "Đảo bit mới chỉ là bù 1. Số nhớ vào C<sub>I</sub> = M = 1 cộng thêm 1, nên khi M = 1 mạch tính A + " + ov("B") + " + 1 = A − B. Khi M = 0, C<sub>I</sub> = 0 nên không cộng gì thêm.",
      },
      {
        prompt: "Mạch cộng/trừ 4 bit tính 0101 − 0110 (M = 1). Kết quả 4 bit là?",
        options: [{ label: "1111" }, { label: "0001" }, { label: "1011" }, { label: "0111" }],
        answer: 0,
        hint: "Đảo 0110 được 1001. Cộng 0101 + 1001 + 1.",
        explanation: "0101 + 1001 + 1 = 1111. Đọc bù 2: 1111 = −1 = 5 − 6 ✔. Không có số nhớ cuối nên C = 0 (có mượn, vì 5 &lt; 6).",
      },
      {
        prompt: "Trừ hai số không dấu bằng mạch cộng/trừ (M = 1). Nếu C = 0 thì có nghĩa là?",
        options: [{ label: "A ≥ B" }, { label: "A &lt; B (có mượn)" }, { label: "Tràn có dấu" }, { label: "Kết quả bằng 0" }],
        answer: 1,
        hint: "C = NOT (số mượn cuối).",
        explanation: "Mạch tính A + (16 − B) = 16 + (A − B). Nếu A &lt; B thì tổng nhỏ hơn 16, không có số nhớ ra nên C = 0. Vậy C = 0 nghĩa là có mượn, tức A &lt; B.",
      },
      {
        prompt: "Muốn mạch cộng/trừ làm phép <strong>cộng</strong> A + B thì đặt M bằng?",
        options: [{ label: "M = 1, vì cần đảo B" }, { label: "M = 0 và C<sub>I</sub> = 1" }, { label: "M = 0 (XOR giữ nguyên B, C<sub>I</sub> = 0)" }, { label: "M nào cũng được" }],
        answer: 2,
        hint: "Khi cộng ta muốn B đi qua nguyên vẹn và không cộng thêm 1.",
        explanation: "M = 0 làm XOR cho B qua nguyên và C<sub>I</sub> = M = 0, nên mạch tính A + B + 0. Vì M điều khiển cả hai nơi nên không thể đặt C<sub>I</sub> riêng.",
      },
    ]),
  );

  // ===== 8. Bài tập tự luyện =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó, trên giấy trước. Với mỗi phép trừ, ghi ra " + ov("B") + ", kết quả 4 bit, và các số nhớ C₃…C₀. Chỉ mở gợi ý khi bị kẹt."),
      exercise(
        "Bài 1 (cơ bản)",
        "Tính <span class='mono'>0101 − 0110</span> (5 − 6) bằng cách cộng bù 2. Cho biết C.",
        ["Đảo từng bit của 0110.", "Cộng 0101 + (kết quả vừa đảo) + 1, nhớ ghi số nhớ cuối."],
        "B = 0110 nên " + ov("B") + " = 1001. " + subSummary("0101", "0110"),
      ),
      exercise(
        "Bài 2 (cơ bản)",
        "Tính <span class='mono'>1100 − 0011</span> bằng mạch cộng/trừ. Đọc kết quả theo cả hai cách (không dấu và có dấu) và kiểm tra bằng số thập phân.",
        ["B = 0011 nên " + ov("B") + " = 1100. Cộng 1100 + 1100 + 1.", "1100 đọc không dấu là 12, đọc bù 2 là −4."],
        "B = 0011 nên " + ov("B") + " = 1100. " + subSummary("1100", "0011") + "<br>Cùng một dãy bit đúng cho cả hai cách đọc (xem Bài 5).",
      ),
      exercise(
        "Bài 3 (vận dụng): trừ bị tràn",
        "Tính <span class='mono'>1000 − 0001</span> (−8 − 1, số bù 2 4 bit). Kết quả có đúng không? Cho biết C₃, C₂ và V.",
        ["−8 là số nhỏ nhất của 4 bit. Trừ 1 nữa thì kết quả thật là bao nhiêu, có nằm trong −8 … +7 không?", "Đảo 0001 được 1110. Cộng 1000 + 1110 + 1 rồi ghi số nhớ từng cột."],
        "B = 0001 nên " + ov("B") + " = 1110. " + subSummary("1000", "0001"),
      ),
      exercise(
        "Bài 4 (vận dụng): vẽ mạch",
        "Vẽ mạch cộng/trừ 4 bit từ 4 khối FA và 4 cổng XOR. Dùng bút màu tô <strong>đường của M</strong>, và ghi rõ các điểm mà M đi tới.",
        ["Mỗi bit B<sub>i</sub> đi qua một cổng XOR trước khi vào FA. Cổng XOR còn một ngõ vào nữa là gì?", "Ngoài 4 cổng XOR, M còn nối tới một chân nữa. Chân nào?"],
        "Với i = 0 … 3: A<sub>i</sub> nối thẳng vào X của FA<sub>i</sub>; B<sub>i</sub> và M vào hai ngõ của cổng XOR<sub>i</sub>; ngõ ra XOR<sub>i</sub> nối vào Y của FA<sub>i</sub>. Số nhớ ra C<sub>i</sub> của FA<sub>i</sub> nối vào C<sub>I</sub> của FA<sub>i+1</sub>. Đường M đi tới <strong>5 nơi</strong>: 4 cổng XOR và C<sub>I</sub> của FA<sub>0</sub>. Ngõ ra là S₃S₂S₁S₀ cùng C = C₃ và V = C₃ " + XOR + " C₂.",
      ),
      exercise(
        "Bài 5 (giải thích bằng lời)",
        "Ở Bài 2, kết quả của <span class='mono'>1100 − 0011</span> là <span class='mono'>1001</span>. Đọc không dấu thì đó là 12 − 3 = 9; đọc bù 2 thì đó là (−4) − 3 = −7. Cả hai đều đúng! Vì sao <em>cùng một dãy bit</em> lại đúng cho cả hai cách đọc? Giải thích bằng lời của bạn.",
        ["1001 đọc không dấu ra bao nhiêu? Đọc theo bù 2 ra bao nhiêu?", "Hai giá trị đó chênh nhau bao nhiêu? Con số đó liên quan gì đến vòng 4 bit?"],
        "1001 đọc không dấu là 9 = 12 − 3 (đúng với 12 − 3); đọc bù 2 là −7 = (−4) − 3 (đúng với (−4) − 3, vì 1100 = −4). Hai giá trị 9 và −7 chênh nhau 16 = 2⁴. Mạch cộng tính theo vòng 2⁴ (bỏ số nhớ cuối), nên cùng một dãy bit đúng cho cả hai cách đọc, miễn là cờ tương ứng không báo lỗi: C = 1 cho cách đọc không dấu (không mượn) và V = 0 cho cách đọc có dấu (không tràn).",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>A − B = A + " + ov("B") + " + 1</strong>: đảo từng bit của B, cộng thêm 1 (bù 2), rồi cộng với A và bỏ số nhớ cuối.",
        "<strong>Cổng XOR là bộ đảo có điều khiển:</strong> B " + XOR + " 0 = B (giữ), B " + XOR + " 1 = " + ov("B") + " (đảo).",
        "Tín hiệu <strong>M</strong> vừa điều khiển 4 cổng XOR vừa nối vào <strong>C<sub>I</sub></strong> của FA bit 0: M = 0 thì A + B, M = 1 thì A − B. Một mạch cộng làm được cả hai phép tính; ALU của CPU dùng đúng ý này, kể cả để so sánh hai số.",
        "Cờ vẫn đọc như cũ: <strong>V = C₃ " + XOR + " C₂</strong> cho số có dấu. Với số không dấu, khi trừ <strong>C = 1 nghĩa là không mượn</strong> (C = NOT mượn cuối).",
        "Có phép cộng và trừ rồi, bài tiếp theo là <strong>phép nhân nhị phân</strong>: nhân thực chất là nhiều lần cộng các tích riêng phần đã dịch.",
      ]),
    ),
  );
}

// ============================================================================
// Small shared pieces
// ============================================================================
const SUBS = "₀₁₂₃₄₅₆₇₈₉";
const sb = (i) => String(i).split("").map((d) => SUBS[d]).join(""); // 3 -> ₃
const fmt = (v) => (v < 0 ? `−${-v}` : String(v)); // signed decimal with a real minus sign
const bitsOf = (v, n) => v.toString(2).padStart(n, "0");
const invert = (s) => s.split("").map((c) => (c === "1" ? "0" : "1")).join("");

// Plain table inside a scrollable card. Cells are HTML strings.
function tbl(headers, rows, opts = {}) {
  return el("div", { class: "card", style: { overflowX: "auto", padding: "8px", marginTop: "6px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: opts.fontSize || "14px" } }, [
      el("thead", {}, [el("tr", {}, headers.map((h) => el("th", { html: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c) => el("td", { html: String(c) }))))),
    ]),
  ]);
}

// Worked-example card: Đề -> steps (each with a reason) -> hidden answer (result, check, common mistake).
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

// Row of coloured bit chips; `marks` (same length) highlights chosen positions.
function chipRow(bits, marks) {
  return el("div", { style: { display: "flex", gap: "6px", overflowX: "auto", padding: "2px" } },
    bits.split("").map((c, k) => el("div", {
      class: "mono",
      style: {
        width: "40px", height: "40px", flex: "0 0 auto", display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: "18px", fontWeight: "700", borderRadius: "10px",
        border: `2px solid ${marks && marks[k] ? COLORS.roseDeep : c === "1" ? COLORS.logic1 : COLORS.logic0}`,
        background: marks && marks[k] ? COLORS.rose : c === "1" ? COLORS.logic1Bg : COLORS.logic0Bg,
      },
      text: c,
    })));
}

// Demo of "XOR as a controlled inverter": B switches, M switch, row of B XOR M.
function controlledInverter() {
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const st = { b: 6, m: 0 };
  const out = el("div", { style: { marginTop: "10px" } });
  const mBtn = el("button", { type: "button", class: "btn btn-outline btn-sm" });
  const bRow = bitRow({ n: 4, value: st.b, labels: "B", onChange: (v) => { st.b = v; paint(); } });

  function paint() {
    mBtn.textContent = `M = ${st.m} (${st.m ? "đảo" : "giữ nguyên"}) — bấm để đổi`;
    const b = bitsOf(st.b, 4);
    const y = st.m ? invert(b) : b;
    const marks = b.split("").map((c, k) => c !== y[k]);
    out.replaceChildren(
      el("div", { class: "small text-2", style: { marginBottom: "4px" }, html: "Ngõ ra B<sub>i</sub> " + XOR + " M (bit bị đảo được tô hồng):" }),
      chipRow(y, marks),
      el("div", { class: "small", style: { marginTop: "8px" }, html: st.m
        ? `M = 1: mỗi bit bị đảo, <span class="mono">${b} → <strong>${y}</strong></span> (đây là ${ov("B")}).`
        : `M = 0: các bit đi qua nguyên vẹn, <span class="mono"><strong>${y}</strong> = B</span>.` }),
    );
  }
  mBtn.addEventListener("click", () => { st.m ^= 1; paint(); });
  card.append(
    el("div", { style: { fontWeight: "700", marginBottom: "4px" }, text: "Số B (bấm từng bit để đổi)" }),
    bRow,
    el("div", { style: { marginTop: "10px" } }, [mBtn]),
    out,
  );
  paint();
  return card;
}

// ============================================================================
// Subtraction examples (values always computed, never typed in)
// ============================================================================

// Run A - B on the adder-subtractor (M = 1): A + (B xor 1111) + 1, 4 bits.
function runSub(a, b) {
  const be = invert(b);
  const r = addBits(a, be, 4, 1);
  const ua = parseInt(a, 2), ub = parseInt(b, 2);
  const sa = ua >= 8 ? ua - 16 : ua, sbv = ub >= 8 ? ub - 16 : ub;
  return { be, r, ua, ub, sa, sbv };
}

// HTML summary of one subtraction: result, C (borrow reading) and V (signed reading).
function subSummary(a, b) {
  const { be, r, ua, ub, sa, sbv } = runSub(a, b);
  const cs = r.carries.slice().reverse().join("");
  const c3 = r.carries[3], c2 = r.carries[2];
  const trueSigned = sa - sbv;
  let s = `Cộng <span class="mono">${a} + ${be} + 1</span> cho kết quả 4 bit <strong class="mono">${r.bits}</strong>; số nhớ C₃…C₀ = <span class="mono">${cs}</span>.<br>`;
  s += `<strong>Không dấu:</strong> C = ${c3} ⇒ ${c3 ? `không mượn (${ua} ≥ ${ub}), kết quả đúng: ${ua} − ${ub} = ${ua - ub}` : `có mượn (${ua} &lt; ${ub}), 4 bit chứa ${ua} − ${ub} + 16 = ${r.unsigned}`}.<br>`;
  s += `<strong>Có dấu:</strong> V = C₃ ${XOR} C₂ = ${c3} ${XOR} ${c2} = <strong>${r.overflow}</strong> ⇒ `;
  if (r.overflow) {
    s += `<strong style="color:${COLORS.roseDeep}">tràn</strong>: kết quả thật ${fmt(sa)} − ${sbv < 0 ? `(${fmt(sbv)})` : sbv} = ${fmt(trueSigned)} nằm ngoài −8 … +7, nên 4 bit đọc ra ${fmt(r.signed)} là sai.`;
  } else {
    s += `không tràn, ${fmt(sa)} − ${sbv < 0 ? `(${fmt(sbv)})` : sbv} = ${fmt(trueSigned)} = ${fmt(r.signed)} ✔.`;
  }
  return s;
}

// Column table for A - B done as A + (B xor 1) + 1.
function subTable(a, b) {
  const { be, r } = runSub(a, b);
  const steps = [];
  for (let i = 0; i < 4; i++) {
    const xi = Number(a[3 - i]), yi = Number(be[3 - i]), cin = r.carryIn[i];
    const total = xi + yi + cin;
    steps.push({
      digit: String(total % 2),
      carry: total >> 1,
      note: `Bit ${i}: ${xi} + ${yi} + ${cin}${i === 0 ? " (C<sub>I</sub> = M = 1)" : ""} = ${total} ⇒ ghi <strong>${total % 2}</strong>, nhớ ra C${sb(i)} = <strong>${total >> 1}</strong>.`,
    });
  }
  return columnOpTable({
    base: 2,
    op: "+",
    operands: [a, be],
    operandLabels: ["A", "B đảo"],
    carryLabel: "Nhớ vào cột",
    steps,
    decimalNote: false,
    finalNote:
      (r.cout ? "Cột thừa bên trái chính là C₃ = 1: nó nằm ngoài 4 bit nên <strong>bỏ đi</strong>.<br>" : "") + subSummary(a, b),
  });
}

const FOUR = [
  { a: "0111", b: "0011", tag: "VD1: 7 − 3, đúng cả hai cách đọc" },
  { a: "0011", b: "0111", tag: "VD2: 3 − 7, A < B (có mượn)" },
  { a: "0110", b: "1101", tag: "VD3: 6 − (−3), tràn có dấu" },
  { a: "1011", b: "0100", tag: "VD4: (−5) − 4, tràn có dấu" },
];

function fourExamples() {
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const chips = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "10px" } });
  const body = el("div");
  card.append(chips, body);
  let idx = 0;

  function show() {
    const c = FOUR[idx];
    clear(chips);
    FOUR.forEach((k, i) => {
      chips.appendChild(el("button", {
        type: "button",
        class: "btn btn-sm " + (i === idx ? "btn-primary" : "btn-outline"),
        text: `VD${i + 1}`,
        "aria-label": k.tag,
        onclick: () => { idx = i; show(); },
      }));
    });
    clear(body);
    const { sa, sbv } = runSub(c.a, c.b);
    body.appendChild(el("div", { style: { fontWeight: "700", marginBottom: "2px" }, text: c.tag }));
    body.appendChild(el("div", {
      class: "small text-2",
      style: { marginBottom: "8px" },
      html: `A = <span class="mono">${c.a}</span> (không dấu ${parseInt(c.a, 2)}, có dấu ${fmt(sa)}), B = <span class="mono">${c.b}</span> (không dấu ${parseInt(c.b, 2)}, có dấu ${fmt(sbv)}), M = 1.`,
    }));
    body.appendChild(subTable(c.a, c.b));
  }
  show();
  return card;
}

// Prediction game: learner guesses "borrow / no borrow" before the adder-subtractor result is shown.
function borrowGame() {
  const card = el("div", { class: "card", style: { padding: "12px" } });
  let score = 0, tries = 0, pair = null, answered = false;
  const rnd = (hi) => Math.floor(Math.random() * hi);

  function newPair() {
    pair = { a: rnd(16), b: rnd(16) };
    answered = false;
  }

  function paint(feedback) {
    const A = bitsOf(pair.a, 4), B = bitsOf(pair.b, 4);
    const guessBtn = (label, guessBorrow) => el("button", {
      type: "button",
      class: "btn btn-outline btn-sm",
      text: label,
      disabled: answered,
      onclick: () => {
        const real = pair.a < pair.b;
        tries += 1;
        if (guessBorrow === real) score += 1;
        answered = true;
        paint({ ok: guessBorrow === real, real });
      },
    });
    const parts = [
      el("div", { style: { textAlign: "center", fontSize: "18px", marginBottom: "6px" }, html: `<strong class="mono">${A} − ${B}</strong> <span class="small text-2">(${pair.a} − ${pair.b}, không dấu)</span>` }),
      el("div", { style: { display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap", marginTop: "10px" } }, [
        guessBtn("Có mượn (A < B)", true),
        guessBtn("Không mượn (A ≥ B)", false),
      ]),
    ];
    if (feedback) {
      const bo = subBits(A, B, 4).bout;
      const c = addBits(A, invert(B), 4, 1).cout;
      parts.push(el("div", {
        class: "alert " + (feedback.ok ? "alert-success" : "alert-warning"),
        style: { marginTop: "10px" },
        html: `<strong>${feedback.ok ? "Đúng!" : "Chưa đúng."}</strong> Phép này ${feedback.real ? "<strong>có</strong>" : "<strong>không</strong>"} mượn.<br>` +
          `Mạch trừ riêng: số mượn cuối = <strong>${bo}</strong>. Mạch cộng/trừ: C = <strong>${c}</strong>. Luôn có C = NOT (mượn cuối).<br>${subSummary(A, B)}`,
      }));
      parts.push(subTable(A, B));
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

