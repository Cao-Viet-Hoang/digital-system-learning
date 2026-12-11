// Lesson 34 (C5-L5): Số có dấu — dấu-độ lớn, bù 1, bù 2.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { addBits, toTwos, fromTwos, toSignMagnitude, toOnes, interpretBits } from "../utils/arith.js";
import { bitRow, numberWheel } from "../utils/arith-ui.js";

export default {
  id: "signed-numbers",
  order: 34,
  title: "Số có dấu: dấu-độ lớn, bù 1, bù 2",
  subtitle: "Ba cách biểu diễn số âm bằng bit — và vì sao máy tính chọn bù 2.",
  objective:
    "Phân biệt số không dấu và số có dấu; biểu diễn một số âm theo dấu-độ lớn, bù 1 và bù 2; đổi số bù 2 sang thập phân; nêu phạm vi biểu diễn của n bit; mở rộng dấu khi tăng số bit.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Phân biệt</strong> số không dấu và số có dấu: cùng một dãy bit nhưng cách đọc khác nhau." }),
        el("li", { html: "<strong>Biểu diễn</strong> một số âm theo ba cách: dấu-độ lớn, bù 1 và bù 2." }),
        el("li", { html: "<strong>Đổi</strong> số bù 2 sang thập phân, và đổi dấu một số bằng cách lấy bù 2." }),
        el("li", { html: "<strong>Nêu</strong> phạm vi biểu diễn của n bit trong từng cách, và <strong>giải thích</strong> vì sao bù 2 được chọn." }),
        el("li", { html: "<strong>Mở rộng dấu</strong> khi tăng số bit của một số bù 2." }),
      ]),
      p("<span class='small text-2'>Bạn cần biết: trọng số của bit (bài 07) và cộng nhị phân có số nhớ (bài 30). Bài này dùng cả hai.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Làm sao chỉ với 0 và 1 mà viết được dấu “−”?",
      p(
        "Hãy nhìn một công-tơ-mét có <strong>3 chữ số</strong>, đang hiện <span class='mono'>000</span>. Bạn cho xe lùi 1 km. Đồng hồ không có chỗ để hiện “−1”, nên nó quay ngược và hiện <span class='mono'>999</span>. Nếu ta <em>quy ước</em> rằng “999 nghĩa là −1”, thì đồng hồ đã biểu diễn được số âm mà không cần ký hiệu nào mới.",
      ),
      p(
        "Mạch số làm điều tương tự với bit. Dùng 4 bit: <span class='mono'>0000</span> lùi 1 sẽ thành <span class='mono'>1111</span>. Vậy ta có thể quy ước <span class='mono'>1111</span> là −1. Đó chính là ý tưởng của <strong>bù 2</strong>, cách biểu diễn mà gần như mọi máy tính dùng.",
      ),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Điểm khác với đồng hồ: " }),
        el("span", { html: "đồng hồ thật chỉ có một cách đọc. Còn với bit, <em>chính ta chọn quy ước</em>. Có nhiều quy ước khác nhau, và bài này so sánh ba quy ước phổ biến nhất." }),
      ]),
      p("<strong>Tóm ý:</strong> số âm không cần ký hiệu mới. Chỉ cần thống nhất một quy ước đọc dãy bit."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Số không dấu, số có dấu và ba quy ước biểu diễn",
      el("h3", { text: "Cùng một dãy bit, hai cách đọc" }),
      p(
        "<strong>Số không dấu (unsigned number):</strong> mọi bit đều là phần giá trị, chỉ biểu diễn số 0 trở lên. Dãy 4 bit <span class='mono'>1011</span> đọc là 8 + 2 + 1 = 11.",
      ),
      p(
        "<strong>Số có dấu (signed number):</strong> một số bit được dành để cho biết số đó dương hay âm. Bit ngoài cùng bên trái (MSB) gọi là <strong>bit dấu (sign bit)</strong>: <span class='mono'>0</span> nghĩa là dương (hoặc 0), <span class='mono'>1</span> nghĩa là âm. Cả ba cách dưới đây đều theo quy tắc này.",
      ),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Quan trọng: " }),
        el("span", { html: "chính dãy bit <em>không</em> cho biết nó là số có dấu hay không dấu. Ta phải biết trước quy ước. Ví dụ <span class='mono'>1111 1111</span> là 255 nếu coi là không dấu, nhưng là −1 nếu coi là bù 2 (8 bit)." }),
      ]),
      exampleCard("Ví dụ minh hoạ 1: cùng dãy 1100, hai cách đọc", {
        given: "Dãy 4 bit <span class='mono'>1100</span>. Hãy đọc nó (a) như số không dấu, (b) như số có dấu theo bù 2.",
        steps: [
          ["(a) Không dấu: mọi bit có trọng số dương 8, 4, 2, 1. Bit 1 ở trọng số 8 và 4, nên 8 + 4 = 12.", "số không dấu không có bit dấu, mọi bit đều là phần giá trị."],
          ["(b) Có dấu: bit trái nhất là bit dấu, bằng 1 nên đây là số âm. Dù theo quy ước nào nó cũng không thể là 12.", "bit dấu 1 nghĩa là âm."],
        ],
        result: "<span class='mono'>1100</span> là <strong>12</strong> nếu không dấu, và là <strong>một số âm</strong> nếu có dấu.",
        check: "12 > 0, còn số có dấu này < 0, nên hai cách đọc chắc chắn khác nhau.",
        mistake: "Trả lời “1100 là bao nhiêu?” mà không hỏi “số có dấu hay không dấu?”. Dãy bit một mình không đủ để biết.",
      }),
      el("h3", { text: "Ba quy ước cho số âm" }),
      p("Dùng số −5 với 4 bit làm ví dụ. Trước hết, +5 luôn là <span class='mono'>0101</span> trong cả ba cách."),
      el("div", { class: "grid grid-3", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("h3", { text: "① Dấu-độ lớn", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "<strong>Sign-magnitude:</strong> bit dấu đứng riêng, các bit còn lại ghi <em>độ lớn</em> (giá trị không dấu của số đó)." }),
          el("div", { class: "mono", style: { textAlign: "center", fontSize: "16px" }, html: "−5 = <span style='color:" + COLORS.roseDeep + "'>1</span> 101" }),
          el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "Dễ đọc nhất: “1” = âm, “101” = 5." }),
        ]),
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("h3", { text: "② Bù 1", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "<strong>One’s complement:</strong> số âm = <em>đảo tất cả các bit</em> của số dương tương ứng (0 thành 1, 1 thành 0)." }),
          el("div", { class: "mono", style: { textAlign: "center", fontSize: "16px" }, html: "0101 → đảo → " + "<span style='color:" + COLORS.roseDeep + "'>1</span>010" }),
          el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "−5 = 1010. Mỗi bit bᵢ thành " + ov("b") + "ᵢ." }),
        ]),
        el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
          el("h3", { text: "③ Bù 2", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "<strong>Two’s complement:</strong> số âm = <em>bù 1 rồi cộng thêm 1</em>." }),
          el("div", { class: "mono", style: { textAlign: "center", fontSize: "16px" }, html: "1010 + 1 = <span style='color:" + COLORS.roseDeep + "'>1</span>011" }),
          el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "−5 = 1011. Cách mà máy tính dùng." }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> ba cách đều có bit dấu ở bên trái. Chúng khác nhau ở cách ghi phần còn lại của số âm."),
      exampleCard("Ví dụ minh hoạ 2: viết −7 theo cả ba quy ước (4 bit)", {
        given: "Viết −7 bằng 4 bit theo dấu-độ lớn, bù 1 và bù 2. Hãy tự làm trước, rồi mở đáp án.",
        steps: [
          ["Viết số dương +7: 7 = 4 + 2 + 1 nên 3 bit thấp là 111, bit dấu 0: <span class='mono'>0111</span>.", "số dương luôn giống nhau ở cả ba cách."],
          ["Dấu-độ lớn: giữ độ lớn 111, đổi bit dấu thành 1: <span class='mono'>1111</span>.", "quy ước nói “bit dấu 1 là âm, các bit còn lại là độ lớn”."],
          ["Bù 1: đảo cả 4 bit của 0111 được <span class='mono'>1000</span>.", "quy ước bù 1 là “đảo tất cả các bit”, kể cả bit dấu."],
          ["Bù 2: lấy bù 1 cộng 1: 1000 + 1 = <span class='mono'>1001</span>.", "cột 0 là 0 + 1 = 1, không có số nhớ nên các cột khác giữ nguyên."],
        ],
        result: "−7 là <span class='mono'>1111</span> (dấu-độ lớn), <span class='mono'>1000</span> (bù 1) và <span class='mono'>1001</span> (bù 2).",
        check: "Đọc ngược: dấu-độ lớn 1 | 111 = −7; bù 1: bit dấu 1, đảo lại 0111 = 7 nên −7; bù 2: đi ngược hai bước, 1001 − 1 = 1000, đảo lại được 0111 = 7, nên 1001 là bù 2 của +7, tức −7. Cả ba cùng cho −7.",
        mistake: "Viết −7 là 1000 trong bù 2. Đó mới là bù 1, còn thiếu bước +1.",
      }),
      el("h3", { text: "Vì sao “bù 1 rồi cộng 1” lại biểu diễn đúng số âm?" }),
      p(
        "Hãy thử cộng +5 với kết quả bù 1 của nó trong 4 bit. Ở mỗi cột, một số có bit 1 và số kia có bit 0, nên tổng mỗi cột là 1 và <em>không có số nhớ</em>:",
      ),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", lineHeight: "1.9", overflowX: "auto" } }, [
        el("div", { html: "&nbsp;&nbsp;0101&nbsp;&nbsp;<span class='small text-3'>(+5)</span>" }),
        el("div", { html: "+ 1010&nbsp;&nbsp;<span class='small text-3'>(bù 1 của 5)</span>" }),
        el("div", { html: "= 1111&nbsp;&nbsp;<span class='small text-3'>(toàn bit 1)</span>" }),
      ]),
      p(
        "Toàn bit 1 là số lớn nhất của 4 bit. Cộng thêm 1 nữa thì <span class='mono'>1111 + 1 = 1 0000</span>: bit nhớ ra khỏi cột trái nhất, còn 4 bit giữ lại là <span class='mono'>0000</span>. Như vậy:",
      ),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", lineHeight: "1.9", overflowX: "auto" } }, [
        el("div", { html: "&nbsp;&nbsp;0101&nbsp;&nbsp;<span class='small text-3'>(+5)</span>" }),
        el("div", { html: "+ 1011&nbsp;&nbsp;<span class='small text-3'>(bù 2 của 5)</span>" }),
        el("div", { html: "= 1 0000&nbsp;&nbsp;<span class='small text-3'>⇒ giữ 4 bit: 0000</span>" }),
      ]),
      p(
        "Trong 4 bit, một số cộng với bù 2 của nó cho kết quả <strong>0</strong> (bỏ bit nhớ ra ngoài). Đó chính là định nghĩa của số đối: <em>x + (−x) = 0</em>. Vì vậy bù 2 của x đóng vai −x. Đây cũng là lý do ở bài sau, phép trừ biến thành phép cộng.",
      ),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Liên hệ công-tơ-mét: " }),
        el("span", { html: "đồng hồ 3 chữ số quay đủ 1000 km thì về lại 000. Dãy 4 bit quay đủ 2⁴ = 16 bước thì về lại 0000. Nên “lùi 5” cũng giống “tiến 11” (16 − 5 = 11 = 1011)." }),
      ]),
      p("<strong>Tóm ý:</strong> bù 2 của x là số cộng với x cho tổng 2ⁿ, tức là 0 khi bỏ bit nhớ ra ngoài n bit. Nên nó hoạt động như −x."),
      exampleCard("Ví dụ minh hoạ 3: kiểm tra x + (−x) = 0 với x = +2 (4 bit)", {
        given: "Tìm bù 2 của <span class='mono'>0010</span> (+2), rồi cộng nó với chính 0010 và xem kết quả 4 bit.",
        steps: [
          ["Bù 1 của 0010: đảo bit được <span class='mono'>1101</span>.", "định nghĩa bù 1."],
          ["Cộng 1: 1101 + 1 = <span class='mono'>1110</span>. Đây là bù 2, tức −2.", "định nghĩa bù 2 = bù 1 + 1."],
          ["Cộng 0010 + 1110 theo cột: cột 0: 0 + 0 = 0; cột 1: 1 + 1 = 10, ghi 0 nhớ 1; cột 2: 0 + 1 + 1 (nhớ) = 10, ghi 0 nhớ 1; cột 3: 0 + 1 + 1 (nhớ) = 10, ghi 0 nhớ 1. Được <span class='mono'>1 0000</span>.", "đây là phép cộng có nhớ của bài 30, áp dụng đúng quy tắc từng cột."],
          ["Giữ 4 bit thấp, bỏ bit nhớ ra ngoài: <span class='mono'>0000</span>.", "thanh ghi chỉ có 4 bit nên chỉ lưu được 4 bit."],
        ],
        result: "0010 + 1110 = 1 0000, giữ lại 4 bit là <strong>0000</strong> = 0, đúng như x + (−x) = 0.",
        check: "Theo thập phân không dấu: 2 + 14 = 16 = 2⁴, đúng bằng tổng mà bài nói “bù 2 của x cộng x cho 2ⁿ”.",
        mistake: "Cho rằng kết quả 1 0000 “sai” vì có 5 bit. Bit thứ 5 là số nhớ ra ngoài, bị bỏ; 4 bit còn lại mới là kết quả.",
      }),

      el("h3", { text: "Đọc trực tiếp số bù 2: bit dấu có trọng số âm" }),
      p(
        "Có cách đọc nhanh hơn việc lấy bù 2 hai lần. Trong số bù 2 n bit, bit dấu có trọng số <strong>−2ⁿ⁻¹</strong> (âm), còn các bit khác có trọng số dương như thường (bit 0 có trọng số 1, bit 1 có trọng số 2…).",
      ),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", lineHeight: "2", overflowX: "auto" } }, [
        el("div", { html: "4 bit: trọng số = <strong>−8</strong>, 4, 2, 1" }),
        el("div", { html: "1011 = −8 + 0 + 2 + 1 = −5" }),
        el("div", { html: "8 bit: trọng số = <strong>−128</strong>, 64, 32, 16, 8, 4, 2, 1" }),
      ]),
      p(
        "<span class='small text-2'>Vì sao đúng? Với bit dấu = 1, giá trị không dấu của 4 bit là 8 + phần còn lại. Số âm tương ứng là giá trị đó trừ đi 16: (8 + phần còn lại) − 16 = −8 + phần còn lại. Ví dụ 11 − 16 = −5.</span>",
      ),
      p("<strong>Tóm ý:</strong> để đọc số bù 2, cộng các trọng số của bit 1, trong đó bit dấu tính là −2ⁿ⁻¹."),
      exampleCard("Ví dụ minh hoạ 4: đọc số bù 2 8 bit 1010 0110", {
        given: "Đổi <span class='mono'>1010 0110</span> (bù 2, 8 bit) sang thập phân bằng trọng số.",
        steps: [
          ["Ghi trọng số 8 bit từ trái sang phải: −128, 64, 32, 16, 8, 4, 2, 1.", "n = 8 nên bit dấu có trọng số −2⁷ = −128."],
          ["Đặt các bit lên: 1, 0, 1, 0, 0, 1, 1, 0. Chọn các trọng số có bit 1: −128, 32, 4, 2.", "bit 0 đóng góp 0, bit 1 đóng góp đúng trọng số của nó."],
          ["Cộng: −128 + 32 + 4 + 2 = −128 + 38 = −90.", "phép cộng thường; chỉ riêng bit dấu mang giá trị âm."],
        ],
        result: "<span class='mono'>1010 0110</span> = <strong>−90</strong>.",
        check: "Lấy bù 2 để ra số dương: đảo thành 0101 1001, cộng 1 được 0101 1010 = 64 + 16 + 8 + 2 = 90. Vậy số ban đầu là −90. Dãy 1100 ở Ví dụ minh hoạ 1 theo bù 2 là −8 + 4 = −4.",
        mistake: "Cộng mọi trọng số dương rồi chỉ thêm dấu “−” (kiểu dấu-độ lớn): −(32 + 4 + 2) = −38. Sai, vì ở bù 2 bit dấu là −128 chứ không chỉ là dấu.",
      }),

      el("h3", { text: "Hai mẹo hay dùng" }),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
          el("strong", { text: "Mẹo tìm bù 2 nhanh" }),
          el("p", { class: "small", html: "Đi từ <strong>phải sang trái</strong>: chép nguyên các bit cho đến hết <strong>bit 1 đầu tiên</strong> (kể cả bit 1 đó), rồi <strong>đảo</strong> tất cả các bit còn lại." }),
          el("div", { class: "mono small", html: "0010 1100<br>→ 1101 0100" }),
          el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "Vì sao đúng: các bit 0 ở bên phải, khi đảo thành 1 rồi +1, sẽ lan nhớ qua và trả về 0; bit 1 đầu tiên nhận số nhớ rồi trở lại 1." }),
        ]),
        el("div", { class: "card card-soft-lavender", style: { padding: "12px" } }, [
          el("strong", { text: "Lấy bù 2 hai lần" }),
          el("p", { class: "small", html: "Lấy bù 2 chính là <strong>đổi dấu</strong>. Đổi dấu hai lần thì trở về số ban đầu: −(−x) = x." }),
          el("div", { class: "mono small", html: "0101 → 1011 → 0101" }),
          el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "Nhờ vậy, muốn biết một số bù 2 âm là bao nhiêu, ta lấy bù 2 để ra số dương rồi thêm dấu “−”." }),
        ]),
      ]),

      p("<strong>Tóm ý:</strong> tìm bù 2 = đảo bit rồi +1, hoặc dùng mẹo “chép đến bit 1 đầu tiên, đảo phần còn lại”. Lấy bù 2 hai lần thì về số cũ."),
      exampleCard("Ví dụ minh hoạ 5: dùng mẹo để đổi dấu +104 (8 bit)", {
        given: "Tìm bù 2 của <span class='mono'>0110 1000</span> (+104) bằng mẹo “chép đến bit 1 đầu tiên”, rồi kiểm tra bằng cách đảo + 1, và bằng cách lấy bù 2 lần nữa.",
        steps: [
          ["Đi từ phải sang trái: ba bit 0 đầu tiên (000) rồi gặp bit 1 đầu tiên. Chép nguyên 1000 (ba bit 0 và bit 1 đó).", "ba bit 0 sau khi đảo thành 1 rồi +1 sẽ lan nhớ qua và trả về 0; bit 1 đầu tiên nhận nhớ rồi trở lại 1."],
          ["Đảo các bit còn lại bên trái: 0110 thành 1001. Ghép lại: <span class='mono'>1001 1000</span>.", "các bit này không bị số nhớ tác động nên chỉ còn việc đảo."],
          ["Kiểm tra bằng định nghĩa: đảo 0110 1000 được 1001 0111, cộng 1 được <span class='mono'>1001 1000</span>.", "đây là cách đầy đủ “bù 1 rồi +1”, ra cùng kết quả."],
          ["Lấy bù 2 lần nữa của 1001 1000: đảo được 0110 0111, cộng 1 được <span class='mono'>0110 1000</span>.", "đổi dấu hai lần thì trở về số ban đầu."],
        ],
        result: "Bù 2 của 0110 1000 là <strong>1001 1000</strong> (= −104); lấy thêm một lần nữa thì về 0110 1000.",
        check: "Đọc 1001 1000 theo trọng số: −128 + 16 + 8 = −104. Khớp với −(+104).",
        mistake: "Đảo luôn cả bit 1 đầu tiên và các bit 0 bên phải nó, ra 1001 0111. Đó chỉ là bù 1 (−105 theo bù 2), thiếu mất bước +1.",
      }),

      el("h3", { text: "Bảng so sánh ba cách (4 bit)" }),
      p("Hãy đọc bảng theo từng hàng và <strong>so sánh ba cột bên phải</strong>. Chú ý các số dương giống hệt nhau, còn số âm thì khác nhau; và chú ý hàng 0 và hàng −8."),
      fourBitTable(),
      el("div", { class: "grid grid-2", style: { gap: "10px", marginTop: "8px" } }, [
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { text: "Hai số 0 " }),
          el("span", { class: "small", html: "Dấu-độ lớn có <span class='mono'>0000</span> (+0) và <span class='mono'>1000</span> (−0). Bù 1 có <span class='mono'>0000</span> và <span class='mono'>1111</span> (−0). Hai mã cho cùng một giá trị gây phiền: mạch so sánh “bằng 0” phải kiểm tra cả hai." }),
        ]),
        el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
          el("strong", { text: "Bù 2 có một số 0 " }),
          el("span", { class: "small", html: "Mã <span class='mono'>1000</span> không phải “−0” mà là <strong>−8</strong>. Nhờ vậy bù 2 biểu diễn được thêm một số, và chỉ có một mã cho số 0." }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> dấu-độ lớn và bù 1 có hai số 0, còn bù 2 chỉ có một số 0 và có thêm số âm nhỏ nhất."),
      exampleCard("Ví dụ minh hoạ 6: dãy 1000 (4 bit) trong ba quy ước", {
        given: "Đọc dãy <span class='mono'>1000</span> theo dấu-độ lớn, bù 1 và bù 2. Dự đoán trước: ba giá trị có bằng nhau không?",
        steps: [
          ["Dấu-độ lớn: bit dấu 1 (âm), độ lớn là 000 = 0. Được −0.", "quy ước dấu-độ lớn chỉ tách bit dấu và độ lớn."],
          ["Bù 1: bit dấu 1 nên là số âm. Đảo tất cả bit được 0111 = 7, vậy giá trị là −7.", "bù 1 của một số là số đối của nó, nên đảo lại để tìm độ lớn."],
          ["Bù 2: bit dấu có trọng số −8, các bit khác bằng 0, nên giá trị là −8.", "cách đọc trọng số âm của bù 2."],
        ],
        result: "<span class='mono'>1000</span> là <strong>−0</strong> (dấu-độ lớn), <strong>−7</strong> (bù 1), <strong>−8</strong> (bù 2).",
        check: "Đối chiếu bảng 4 bit ở trên: hàng 0 có 1000 ở cột dấu-độ lớn; hàng −7 có 1000 ở cột bù 1; hàng −8 có 1000 ở cột bù 2.",
        mistake: "Cho rằng 1000 luôn là “−0”. Đó chỉ đúng với dấu-độ lớn; trong bù 2 nó là số âm nhỏ nhất, −8.",
      }),

      el("h3", { text: "Phạm vi biểu diễn của n bit" }),
      p("n bit có 2ⁿ mã khác nhau. Cách chia các mã đó cho số âm và số dương tạo ra phạm vi khác nhau:"),
      rangeTable(),
      p(
        "<span class='small text-2'>Vì sao bù 2 lệch về phía âm? Mã 0 chiếm một mã ở “nửa dương” (bit dấu = 0), nên nửa dương chỉ có 2ⁿ⁻¹ − 1 số khác 0. Nửa âm (bit dấu = 1) có đủ 2ⁿ⁻¹ mã, đều là số âm.</span>",
      ),
      p("<strong>Tóm ý:</strong> bù 2 n bit biểu diễn từ −2ⁿ⁻¹ đến +(2ⁿ⁻¹ − 1). Với 8 bit là −128 … +127."),
      exampleCard("Ví dụ minh hoạ 7: phạm vi của 6 bit", {
        given: "Dùng công thức, tìm phạm vi 6 bit (a) không dấu, (b) bù 2. Sau đó cho biết +40 và −33 có biểu diễn được bằng bù 2 6 bit không.",
        steps: [
          ["Số mã: 2⁶ = 64.", "n bit có 2ⁿ mã khác nhau."],
          ["(a) Không dấu: 0 … 2⁶ − 1 = 0 … 63.", "mọi mã đều là số không âm."],
          ["(b) Bù 2: 2ⁿ⁻¹ = 2⁵ = 32, nên phạm vi là −32 … +(32 − 1) = −32 … +31.", "nửa âm có 32 mã (−32 … −1), nửa dương có 32 mã (0 … +31)."],
          ["+40 > 31 nên không vừa. −33 < −32 nên cũng không vừa.", "một số chỉ biểu diễn được khi nằm trong phạm vi."],
        ],
        result: "Không dấu: <strong>0 … 63</strong>. Bù 2: <strong>−32 … +31</strong>. Cả +40 và −33 đều nằm ngoài phạm vi.",
        check: "Mã nhỏ nhất 10 0000 = −32 và mã lớn nhất 01 1111 = +31; tổng số giá trị −32 … 31 là 64 = 2⁶, đủ khớp số mã.",
        mistake: "Viết phạm vi là −31 … +31 hoặc −32 … +32. Hai nửa không đối xứng: nửa dương mất một mã cho số 0.",
      }),

      el("h3", { text: "Mở rộng dấu khi thêm bit" }),
      p(
        "Giả sử bạn có số bù 2 4 bit và cần dùng nó trong thanh ghi 8 bit. Ta phải thêm 4 bit bên trái, nhưng không được tùy tiện. <strong>Mở rộng dấu (sign extension)</strong> nghĩa là <em>chép bit dấu</em> sang các bit mới.",
      ),
      signExtDemo(),
      p(
        "Vì sao đúng? Xét 1011 = −8 + 3. Thêm một bit 1 bên trái ta có 11011, trong đó bit mới có trọng số −16. Giá trị là −16 + 8 + 3 = −5, vẫn bằng như cũ, vì −16 + 8 = −8 đúng bằng trọng số −8 trước đó. Với số dương, thêm bit 0 không đổi giá trị.",
      ),
      p("<strong>Tóm ý:</strong> mở rộng dấu = chép bit dấu sang trái. Thêm toàn bit 0 chỉ đúng với số dương."),
      exampleCard("Ví dụ minh hoạ 8: mở rộng dấu −7 và +6 từ 4 lên 8 bit", {
        given: "Mở rộng <span class='mono'>1001</span> (−7) và <span class='mono'>0110</span> (+6) từ 4 bit lên 8 bit, rồi kiểm tra giá trị không đổi.",
        steps: [
          ["1001: bit dấu là 1, chép 4 bit 1 sang trái: <span class='mono'>1111 1001</span>.", "mở rộng dấu = chép bit dấu."],
          ["0110: bit dấu là 0, chép 4 bit 0: <span class='mono'>0000 0110</span>.", "với số dương, chép bit dấu chính là thêm 0."],
          ["Đọc lại bằng trọng số 8 bit: 1111 1001 = −128 + 64 + 32 + 16 + 8 + 1 = −7; 0000 0110 = 4 + 2 = 6.", "trọng số −128 của bit dấu mới bù lại 64 + 32 + 16 + 8 = 120 của các bit thêm vào, nên giá trị không đổi."],
        ],
        result: "−7 thành <strong>1111 1001</strong>; +6 thành <strong>0000 0110</strong>. Giá trị giữ nguyên.",
        check: "Thử cả 16 mã 4 bit: mở rộng dấu lên 8 bit đều giữ nguyên giá trị.",
        mistake: "Thêm 0000 vào 1001 được 0000 1001 = +9, không phải −7.",
      }),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Vì sao máy tính chọn bù 2? " }),
        el("span", { html: "(1) Chỉ có <strong>một</strong> số 0. (2) Cộng số âm dùng <strong>đúng mạch cộng</strong> đã học cho số không dấu, không cần mạch riêng. Điều (2) sẽ được kiểm chứng ở bài tiếp theo." }),
      ]),
      el("div", { class: "card card-soft-sky", style: { padding: "12px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ thực tế: nhiệt độ âm trong nhiệt kế điện tử", style: { marginTop: 0 } }),
        el("p", { class: "small", html: "Một cảm biến nhiệt độ gửi kết quả đo cho vi điều khiển (chip điều khiển nhỏ) dưới dạng <strong>một byte 8 bit</strong>. Để ghi được cả ngày nóng lẫn ngày lạnh, byte này là <strong>số bù 2</strong>. Phạm vi −128 … +127 đủ rộng cho khoảng đo thường gặp như −40 … +85 °C. Giả sử mỗi đơn vị là 1 °C." }),
        el("ul", { class: "small", style: { lineHeight: "1.8", margin: "4px 0" } }, [
          el("li", { html: "<span class='mono'>0001 1001</span> = +25 °C." }),
          el("li", { html: "<span class='mono'>1111 1011</span> = −5 °C (bù 2 của +5, giống ví dụ −5 ở trên nhưng 8 bit)." }),
          el("li", { html: "<span class='mono'>1101 1000</span> = −128 + 64 + 16 + 8 = −40 °C." }),
        ]),
        el("p", { class: "small", style: { marginBottom: 0 }, html: "<strong>Nếu không có quy ước bù 2:</strong> chương trình sẽ đọc <span class='mono'>1111 1011</span> là 251 và hiển thị “251 °C” giữa mùa đông. Nhờ bit dấu, nó biết đây là số âm. <strong>Hãy thử:</strong> ở widget A bên dưới, chọn 8 bit và đặt <span class='mono'>1111 1011</span>, rồi so cách đọc không dấu với bù 2." }),
      ]),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước: biểu diễn −45 bằng 8 bit",
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("h3", { text: "Đề bài: viết −45 theo dấu-độ lớn, bù 1 và bù 2 (8 bit)", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Viết số dương +45.</strong> 45 = 32 + 8 + 4 + 1 (các trọng số 2⁵, 2³, 2², 2⁰). Đặt bit 1 ở các vị trí 5, 3, 2, 0: <span class='mono'>0010 1101</span>. Bit dấu = 0 vì số dương." }),
          el("li", { html: "<strong>Dấu-độ lớn:</strong> giữ nguyên độ lớn, chỉ đổi bit dấu từ 0 thành 1: <span class='mono'>1010 1101</span>. Vì sao hợp lệ? Quy ước này nói “bit dấu = 1 là âm, phần còn lại là độ lớn 45”." }),
          el("li", { html: "<strong>Bù 1:</strong> đảo <em>tất cả 8 bit</em> của 0010 1101: <span class='mono'>1101 0010</span>. Bit dấu cũng được đảo, nên nó tự trở thành 1." }),
          el("li", { html: "<strong>Bù 2:</strong> lấy bù 1 cộng 1. Cột 0: 0 + 1 = 1, không có số nhớ, nên các cột còn lại giữ nguyên: <span class='mono'>1101 0010 + 1 = 1101 0011</span>." }),
          el("li", { html: "<strong>Kiểm tra bằng trọng số âm:</strong> 1101 0011 = −128 + 64 + 16 + 2 + 1 = −128 + 83 = <strong>−45</strong>. Đúng." }),
          el("li", { html: "<strong>Kiểm tra bằng cách đổi dấu lại:</strong> bù 2 của 1101 0011 là đảo thành 0010 1100 rồi + 1 = 0010 1101 = +45. Đổi dấu hai lần về số ban đầu, đúng." }),
        ]),
        el("div", { class: "card mono", style: { padding: "10px", marginTop: "10px", lineHeight: "1.9", overflowX: "auto" } }, [
          el("div", { html: "<span class='small text-3'>dấu-độ lớn&nbsp;</span> 1010 1101" }),
          el("div", { html: "<span class='small text-3'>bù 1&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span> 1101 0010" }),
          el("div", { html: "<span class='small text-3'>bù 2&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span> <strong>1101 0011</strong>" }),
        ]),
        revealTry(
          "<strong>Tự thử:</strong> hãy viết −20 bằng bù 2 (8 bit). Dự đoán trước, rồi mở đáp án để so sánh.",
          "+20 = 0001 0100. Đảo: 1110 1011. Cộng 1: 1110 1100. Kiểm tra: −128 + 64 + 32 + 8 + 4 = −20. Dùng mẹo: chép từ phải đến bit 1 đầu tiên (“100”), đảo phần còn lại (“0001 0” thành “1110 1”), được 1110 1100 giống nhau.",
        ),
      ]),

      el("h3", { text: "Một dãy bit, ba cách đọc" }),
      p("Cùng một dãy <span class='mono'>1000 0001</span>, nhưng đọc theo mỗi quy ước ta được giá trị khác nhau. Hãy dự đoán trước khi xem:"),
      el("div", { class: "card", style: { padding: "12px" } }, [
        el("ul", { style: { lineHeight: "1.9", margin: 0, paddingLeft: "20px" } }, [
          el("li", { html: "<strong>Dấu-độ lớn:</strong> bit dấu = 1 (âm), độ lớn 000 0001 = 1 ⇒ <strong>−1</strong>." }),
          el("li", { html: "<strong>Bù 1:</strong> bit dấu = 1 nên là số âm. Đảo lại để lấy độ lớn: 0111 1110 = 126 ⇒ <strong>−126</strong>." }),
          el("li", { html: "<strong>Bù 2:</strong> −128 + 1 = <strong>−127</strong>." }),
        ]),
      ]),
      p("<strong>Tóm ý (cả phần ví dụ):</strong> để viết số âm theo bù 2: viết số dương, đảo bit, cộng 1; rồi kiểm tra bằng trọng số âm. Cùng một dãy bit có thể mang nhiều giá trị, tùy quy ước."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác",
      el("h3", { text: "A. Một dãy bit, bốn cách đọc" }),
      p("Bấm vào từng bit để đổi 0 và 1. <strong>Gợi ý cách chơi:</strong> trước khi nhìn kết quả, hãy tự đoán giá trị theo bù 2. Thử <span class='mono'>1000</span> (4 bit), <span class='mono'>1111</span>, <span class='mono'>0111</span>, rồi đổi sang 8 bit. Bit dấu được tô màu hồng."),
      interpretWidget(),
      p("<strong>Điều cần nhận ra:</strong> khi bit dấu = 0, cả ba cách có giá trị như nhau. Chỉ khi bit dấu = 1 (số âm) chúng mới khác nhau."),

      el("h3", { text: "B. Đổi dấu bằng bù 2", style: { marginTop: "20px" } }),
      p("Chọn số bit và nhập một số thập phân. Nút <strong>Đổi dấu</strong> sẽ thực hiện từng bước: đảo bit (bù 1), cộng 1 (bù 2). Bấm lần nữa để thấy số quay về ban đầu. Thử nhập 0 và −8 (4 bit) và xem chuyện gì xảy ra."),
      negateWidget(),

      el("h3", { text: "C. Vòng tròn số 4 bit", style: { marginTop: "20px" } }),
      p("Dãy 4 bit có 16 mã, xếp thành vòng tròn như công-tơ-mét: sau 1111 lại về 0000. Chữ ngoài là mã bit, chữ trong là giá trị bù 2. Bấm “+ 1” liên tục và quan sát chỗ nhảy từ <strong>+7 sang −8</strong>. Rồi bấm “− 1” từ 0000 để thấy −1 chính là 1111."),
      numberWheel(4, { start: 0 }),
      p("<span class='small text-2'>Chỗ nhảy +7 sang −8 là điều cần chú ý: cộng hai số dương mà kết quả “đổi dấu” nghĩa là kết quả không còn vừa trong 4 bit. Hiện tượng này gọi là tràn số và là chủ đề của bài sau.</span>"),
      p("<strong>Tóm ý:</strong> số bù 2 sắp xếp trên một vòng tròn. Đi tới +1 hoặc lùi −1 chỉ là xoay vòng, và chỗ nối vòng nằm giữa +7 và −8."),
    ),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❶ Quên “+1”", style: { marginTop: 0 } }),
          el("p", { html: "Đảo bit mới chỉ là <strong>bù 1</strong>. Muốn bù 2 phải cộng thêm 1. Ví dụ −5: đảo 0101 ra 1010 (đó là bù 1, bằng −5 theo bù 1 nhưng bằng −6 theo bù 2). Phải +1 để được 1011." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❷ Đảo các bit khi viết số âm dấu-độ lớn", style: { marginTop: 0 } }),
          el("p", { html: "Dấu-độ lớn chỉ đổi bit dấu, giữ nguyên các bit độ lớn. −5 là 1 101 (bit dấu 1, độ lớn 101), không phải 1010. Đảo mọi bit của 0101 ra 1010 là thao tác của bù 1, và 1010 chỉ là −5 theo bù 1 (theo dấu-độ lớn, 1010 là −2)." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❸ Nghĩ 1000 (4 bit) là “−0” trong bù 2", style: { marginTop: 0 } }),
          el("p", { html: "“−0” chỉ có trong dấu-độ lớn và bù 1. Trong bù 2, <span class='mono'>1000</span> là <strong>−8</strong> (trọng số −8, các bit còn lại bằng 0). Số 0 chỉ có một mã: 0000." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❹ Mở rộng số âm bằng bit 0", style: { marginTop: 0 } }),
          el("p", { html: "Thêm 0 vào bên trái <span class='mono'>1011</span> thành <span class='mono'>0000 1011</span> sẽ đổi −5 thành +11. Phải chép bit dấu: <span class='mono'>1111 1011</span>." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❺ Đọc 1111 1111 là 255 trong khi đề nói số có dấu", style: { marginTop: 0 } }),
          el("p", { html: "Trước khi đọc, hỏi: “đây là số có dấu hay không dấu?”. Với bù 2 8 bit, 1111 1111 = −1. Với không dấu, nó là 255." }),
        ]),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
        el("span", { html: "giáo trình định nghĩa bù 1 là “đảo các bit <em>trừ bit dấu</em>”, và một vài ví dụ trộn lẫn dạng bù 2 với dạng dấu-độ lớn của cùng một số âm, nên có chỗ dễ nhầm. Bài này dùng định nghĩa chuẩn: <strong>bù 1 đảo tất cả các bit, bù 2 = bù 1 + 1</strong>. Thao tác “đảo các bit trừ bit dấu rồi +1” mà giáo trình dùng thật ra là <em>đổi qua lại</em> giữa dạng bù 2 và dạng dấu-độ lớn của cùng số âm. Ví dụ −45: bù 2 là 1101 0011; đảo trừ bit dấu được 1010 1100; +1 được 1010 1101, đây chính là dạng dấu-độ lớn của −45. Nếu thấy chỗ nào trong giáo trình không khớp, hãy hỏi giảng viên." }),
      ]),
    ),
  );

  // ===== 7. Quiz =====
  container.appendChild(
    quizSection("signed-numbers", [
      {
        prompt: "Số bù 2 4 bit <span class='mono'>1111</span> có giá trị là?",
        options: [{ label: "15" }, { label: "−7" }, { label: "−1" }, { label: "−0" }],
        answer: 2,
        hint: "Bit dấu có trọng số −8, các bit còn lại là 4, 2, 1.",
        explanation: "−8 + 4 + 2 + 1 = −1. (15 là cách đọc không dấu; −7 là dấu-độ lớn; −0 không tồn tại trong bù 2.)",
      },
      {
        prompt: "Phạm vi của số bù 2 8 bit là?",
        options: [{ label: "0 … 255" }, { label: "−127 … +127" }, { label: "−128 … +127" }, { label: "−128 … +128" }],
        answer: 2,
        hint: "Công thức: −2ⁿ⁻¹ … 2ⁿ⁻¹ − 1 với n = 8.",
        explanation: "2⁷ = 128 nên phạm vi là −128 … +127. Phương án 0…255 là không dấu; −127…+127 là dấu-độ lớn hoặc bù 1.",
      },
      {
        prompt: "Cách biểu diễn nào có <strong>hai</strong> mã cho số 0?",
        options: [{ label: "Chỉ bù 2" }, { label: "Dấu-độ lớn và bù 1" }, { label: "Chỉ bù 1" }, { label: "Không cách nào" }],
        answer: 1,
        hint: "Tìm “−0” trong bảng 4 bit.",
        explanation: "Dấu-độ lớn có 0000 và 1000; bù 1 có 0000 và 1111. Bù 2 chỉ có 0000.",
      },
      {
        prompt: "−6 trong bù 2 4 bit là?",
        options: [{ label: "1110" }, { label: "1001" }, { label: "1010" }, { label: "0110" }],
        answer: 2,
        hint: "+6 = 0110. Đảo bit, rồi cộng 1.",
        explanation: "0110 đảo thành 1001, cộng 1 được 1010. Kiểm tra: −8 + 2 = −6. (1110 là dấu-độ lớn của −6, 1001 là bù 1 của −6; hai phương án này cố ý đặt để bẫy.)",
      },
      {
        prompt: "Mở rộng số bù 2 <span class='mono'>1101</span> (4 bit, bằng −3) lên 8 bit được?",
        options: [{ label: "0000 1101" }, { label: "1000 0011" }, { label: "1111 1101" }, { label: "1000 1101" }],
        answer: 2,
        hint: "Mở rộng dấu: chép bit dấu sang các bit mới.",
        explanation: "Bit dấu là 1 nên thêm bốn bit 1: 1111 1101 = −128 + 64 + 32 + 16 + 8 + 4 + 1 = −3. 0000 1101 là +13 (thêm 0 nhầm cho số âm). 1000 0011 là dấu-độ lớn của −3, còn 1000 1101 là dấu-độ lớn của −13; cả hai không còn là bù 2.",
      },
    ]),
  );

  // ===== 8. Bài tập =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "Viết −6 ở cả ba dạng 4 bit: dấu-độ lớn, bù 1, bù 2.",
        ["+6 = 0110. Dấu-độ lớn: chỉ đổi bit dấu. Bù 1: đảo tất cả. Bù 2: bù 1 + 1."],
        "Dấu-độ lớn: <span class='mono'>1110</span>. Bù 1: đảo 0110 được <span class='mono'>1001</span>. Bù 2: 1001 + 1 = <span class='mono'>1010</span>. Kiểm tra bù 2: −8 + 2 = −6.",
      ),
      exercise(
        "Bài 2 (cơ bản)",
        "Tìm biểu diễn bù 2 8 bit của −50 và −100.",
        ["Viết 50 và 100 ở dạng nhị phân 8 bit trước (50 = 32 + 16 + 2; 100 = 64 + 32 + 4).", "Đảo tất cả bit, rồi cộng 1. Hoặc dùng mẹo “chép đến bit 1 đầu tiên”."],
        "50 = 0011 0010 ⇒ đảo 1100 1101 ⇒ +1 = <span class='mono'>1100 1110</span>. 100 = 0110 0100 ⇒ đảo 1001 1011 ⇒ +1 = <span class='mono'>1001 1100</span>. Kiểm tra: −128 + 64 + 8 + 4 + 2 = −50; −128 + 16 + 8 + 4 = −100.",
      ),
      exercise(
        "Bài 3 (vận dụng)",
        "Số bù 2 8 bit <span class='mono'>1111 0110</span> bằng bao nhiêu trong hệ thập phân?",
        ["Cách 1: cộng trọng số, nhớ bit dấu có trọng số −128.", "Cách 2: lấy bù 2 để ra số dương, rồi thêm dấu “−”."],
        "Cách 1: −128 + 64 + 32 + 16 + 4 + 2 = −10. Cách 2: đảo 1111 0110 được 0000 1001, +1 được 0000 1010 = 10 ⇒ số ban đầu là <strong>−10</strong>.",
      ),
      exercise(
        "Bài 4 (vận dụng)",
        "Mở rộng số bù 2 <span class='mono'>1010</span> (4 bit) lên 8 bit. Hãy kiểm tra giá trị không đổi.",
        ["Bit dấu của 1010 là gì? Chép nó sang bốn bit mới."],
        "Bit dấu = 1 ⇒ <span class='mono'>1111 1010</span>. Giá trị 4 bit: −8 + 2 = −6. Giá trị 8 bit: −128 + 64 + 32 + 16 + 8 + 2 = −6. Giữ nguyên.",
      ),
      exercise(
        "Bài 5 (vận dụng)",
        "Dùng công thức −2ⁿ⁻¹ … 2ⁿ⁻¹ − 1, hãy cho biết phạm vi số bù 2 của 10 bit. Nếu coi cùng 10 bit đó là không dấu thì phạm vi là gì?",
        ["Tính 2⁹ và 2¹⁰."],
        "Bù 2: −512 … +511 (vì 2⁹ = 512). Không dấu: 0 … 1023 (vì 2¹⁰ = 1024). Hai phạm vi cùng chứa 1024 giá trị, chỉ khác cách phân chia.",
      ),
      exercise(
        "Bài 6 (giải thích bằng lời)",
        "Vì sao trong bù 2 không có “−0” còn trong bù 1 thì có? Và mã <span class='mono'>1000</span> (4 bit) trong bù 2 được dùng làm gì?",
        ["Tìm bù 1 của 0000.", "Tìm bù 2 của 0000. Lưu ý bit nhớ ra ngoài 4 bit bị bỏ."],
        "Bù 1 của 0000 là 1111, khác 0000, nên bù 1 có hai mã cho số 0 (+0 và −0). Bù 2: 1111 + 1 = 1 0000, bỏ bit nhớ ra ngoài thì còn 0000, trở lại chính nó, nên chỉ có một mã cho số 0. Mã 1000 thừa ra nên được dùng cho số −8, thêm một số âm.",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Cùng một dãy bit có thể là số không dấu hoặc có dấu. <strong>Bit dấu</strong> (MSB): 0 là dương, 1 là âm.",
        "Ba cách biểu diễn số âm: <strong>dấu-độ lớn</strong> (đổi bit dấu), <strong>bù 1</strong> (đảo tất cả bit), <strong>bù 2</strong> (bù 1 + 1).",
        "Bù 2: bit dấu có trọng số <strong>−2ⁿ⁻¹</strong>; lấy bù 2 là đổi dấu; chỉ có một số 0. Phạm vi n bit: −2ⁿ⁻¹ … +(2ⁿ⁻¹ − 1). Ví dụ thực tế: byte nhiệt độ âm của cảm biến (1111 1011 = −5 °C).",
        "Mở rộng dấu: chép bit dấu sang trái, không thêm bit 0 cho số âm.",
        "Bài tiếp theo: <strong>cộng số bù 2 và tràn số</strong>. Ta sẽ dùng chính mạch cộng đã học để cộng số âm, và biết khi nào kết quả “vượt rào” (chỗ nhảy +7 sang −8 trên vòng tròn).",
      ]),
    ),
  );
}

// ============================================================================
// Small helpers
// ============================================================================

// "11010011" -> "1101 0011"
const fmt = (bits) => String(bits).replace(/(\d)(?=(\d{4})+$)/g, "$1 ");
const minus = (v) => (v < 0 ? "−" + Math.abs(v) : String(v));
const signed = (v) => (v > 0 ? "+" + v : minus(v));

// Worked-example card: given -> steps (each with a reason) -> hidden result/check/mistake.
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

// Prediction prompt + hidden answer.
function revealTry(promptHtml, answerHtml) {
  return el("div", { style: { marginTop: "10px" } }, [
    el("p", { class: "small", style: { marginBottom: "4px" }, html: promptHtml }),
    el("details", {}, [
      el("summary", { class: "small", style: { cursor: "pointer", color: COLORS.text2, fontWeight: "600" }, text: "Xem đáp án" }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: answerHtml }),
    ]),
  ]);
}

// Bit string with the sign bit highlighted (HTML).
function signHighlight(bits) {
  return `<span style="background:${COLORS.rose};border-radius:4px;padding:0 3px">${bits[0]}</span>${bits.slice(1)}`;
}

function th(html) {
  return el("th", { html });
}
function td(html, style = {}) {
  return el("td", { class: "mono", style: { textAlign: "center", ...style }, html });
}

// ============================================================================
// Static tables
// ============================================================================
function fourBitTable() {
  const rows = [];
  for (let v = 7; v >= -8; v--) {
    const sm = toSignMagnitude(v, 4);
    const ones = toOnes(v, 4);
    const twos = toTwos(v, 4);
    let smTxt = sm, onesTxt = ones;
    let bg = {};
    if (v === 0) {
      smTxt = "0000 và 1000 <span class='small'>(−0)</span>";
      onesTxt = "0000 và 1111 <span class='small'>(−0)</span>";
      bg = { background: COLORS.peach };
    } else if (v === -8) {
      smTxt = "—";
      onesTxt = "—";
      bg = { background: COLORS.successBg };
    }
    rows.push(
      el("tr", {}, [
        td(`<strong>${signed(v)}</strong>`, bg),
        td(smTxt, bg),
        td(onesTxt, bg),
        td(`<strong>${twos}</strong>`, bg),
      ]),
    );
  }
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, [th("Giá trị"), th("Dấu-độ lớn"), th("Bù 1"), th("Bù 2")])]),
      el("tbody", {}, rows),
    ]),
    el("div", { class: "small text-3", style: { textAlign: "center", marginTop: "6px" }, html: "“—” nghĩa là cách đó không có mã cho −8 trong 4 bit." }),
  ]);
}

function rangeTable() {
  const row = (name, f, zeros) =>
    el("tr", {}, [
      el("th", { text: name, style: { textAlign: "left" } }),
      ...[4, 8, 16].map((n) => td(f(n), { whiteSpace: "nowrap" })),
      td(zeros),
    ]);
  const half = (n) => 2 ** (n - 1);
  const sym = (n) => `${minus(-(half(n) - 1))} … +${half(n) - 1}`;
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [
        el("tr", {}, [
          th("Cách biểu diễn"), th("4 bit"), th("8 bit"), th("16 bit"), th("Số mã của 0"),
        ]),
      ]),
      el("tbody", {}, [
        row("Không dấu (0 … 2ⁿ − 1)", (n) => `0 … ${2 ** n - 1}`, "1"),
        row("Dấu-độ lớn (−(2ⁿ⁻¹ − 1) … +(2ⁿ⁻¹ − 1))", sym, "2"),
        row("Bù 1 (−(2ⁿ⁻¹ − 1) … +(2ⁿ⁻¹ − 1))", sym, "2"),
        row("Bù 2 (−2ⁿ⁻¹ … +(2ⁿ⁻¹ − 1))", (n) => `${minus(-half(n))} … +${half(n) - 1}`, "1"),
      ]),
    ]),
  ]);
}

// ============================================================================
// Sign extension demo: pick a 4-bit two's complement number, see it widened to 8 bits.
// ============================================================================
function signExtDemo() {
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const out = el("div", { style: { marginTop: "10px" } });
  const row = bitRow({ n: 4, value: 0b1011, labels: ["b₃", "b₂", "b₁", "b₀"], onChange: () => paint() });
  card.append(
    el("div", { class: "small text-2", style: { marginBottom: "6px" }, text: "Bấm các bit của số bù 2 4 bit (mặc định 1011 = −5):" }),
    row,
    out,
  );
  function paint() {
    const bits4 = row.getValue().toString(2).padStart(4, "0");
    const v = fromTwos(bits4);
    const copied = bits4[0].repeat(4);
    const bits8 = copied + bits4;
    const mark = (s, bg) => `<span style="background:${bg};border-radius:4px;padding:0 2px">${s}</span>`;
    out.innerHTML =
      `<div class="mono" style="line-height:2">4 bit: ${bits4} = <strong>${minus(v)}</strong><br>` +
      `8 bit: ${mark(copied, COLORS.mint)} ${bits4} = <strong>${minus(fromTwos(bits8))}</strong></div>` +
      `<div class="small text-2" style="margin-top:4px">Bốn bit mới (xanh) là bản sao của bit dấu <span class="mono">${bits4[0]}</span>. ` +
      `Giá trị không đổi. ${bits4[0] === "1" ? "Nếu thêm 0000 thay vì 1111, bạn sẽ được " + (parseInt("0000" + bits4, 2)) + " — sai." : "Với số dương, thêm 0 cũng là chép bit dấu."}</div>`;
  }
  paint();
  return card;
}

// ============================================================================
// Widget A: one bit pattern, four readings
// ============================================================================
function interpretWidget() {
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const modeBar = el("div", { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", marginBottom: "8px" } });
  const rowHost = el("div");
  const out = el("div", { style: { marginTop: "10px" } });
  card.append(modeBar, rowHost, out);

  let n = 4;
  let value = 0b1011;
  const btns = {};

  function weightsText(bits, signedMsb) {
    const parts = [];
    for (let i = 0; i < bits.length; i++) {
      if (bits[i] !== "1") continue;
      const pos = bits.length - 1 - i;
      parts.push(signedMsb && i === 0 ? -(2 ** pos) : 2 ** pos);
    }
    if (!parts.length) return "0";
    return parts.map((v, k) => (k === 0 ? minus(v) : v < 0 ? "− " + Math.abs(v) : "+ " + v)).join(" ");
  }

  function paint() {
    const bits = value.toString(2).padStart(n, "0");
    const info = interpretBits(bits);
    const neg = bits[0] === "1";
    const body = bits.slice(1);
    const inv = bits.split("").map((c) => (c === "1" ? "0" : "1")).join("");
    const magOnes = parseInt(inv.slice(1), 2);

    const lines = [
      ["Không dấu", weightsText(bits, false) + ` = <strong>${info.unsigned}</strong>`, "mọi bit đều có trọng số dương"],
      [
        "Dấu-độ lớn",
        `bit dấu ${bits[0]} ⇒ ${neg ? "âm" : "dương"}; độ lớn ${fmt(body)} = ${parseInt(body, 2)} ⇒ <strong>${minus(info.signMag)}</strong>` +
          (neg && parseInt(body, 2) === 0 ? " <span class='small'>(đây là “−0”)</span>" : ""),
        "bit dấu chỉ cho biết dấu",
      ],
      [
        "Bù 1",
        neg
          ? `bit dấu 1 ⇒ âm; đảo tất cả bit được ${fmt(inv)} = ${parseInt(inv, 2)} ⇒ <strong>${minus(info.ones)}</strong>` +
            (magOnes === 0 ? " <span class='small'>(đây là “−0”)</span>" : "")
          : `bit dấu 0 ⇒ dương, giữ nguyên ⇒ <strong>${info.ones}</strong>`,
        "số âm = đảo bit của số dương",
      ],
      ["Bù 2", weightsText(bits, true) + ` = <strong>${minus(info.twos)}</strong>`, `bit dấu có trọng số −${2 ** (n - 1)}`],
    ];

    out.replaceChildren(
      el("div", { class: "mono", style: { textAlign: "center", fontSize: "20px", marginBottom: "8px" }, html: signHighlight(fmt(bits)) }),
      el("div", { style: { overflowX: "auto" } }, [
        el("table", { class: "tbl tbl-bordered", style: { width: "100%", fontSize: "14px" } }, [
          el("thead", {}, [el("tr", {}, [th("Cách đọc"), th("Tính"), th("Ghi chú")])]),
          el("tbody", {}, lines.map(([a, b, c], k) =>
            el("tr", { style: k === 3 ? { background: COLORS.successBg } : {} }, [
              el("td", { html: `<strong>${a}</strong>`, style: { whiteSpace: "nowrap" } }),
              el("td", { class: "mono", html: b }),
              el("td", { class: "small text-2", text: c }),
            ]))),
        ]),
      ]),
      neg
        ? el("div", { class: "small text-2", style: { marginTop: "6px" }, html: "Bit dấu = 1: ba cách đọc cho ba giá trị khác nhau." })
        : el("div", { class: "small text-2", style: { marginTop: "6px" }, html: "Bit dấu = 0: số dương, ba cách có giá trị giống nhau. Hãy bật bit dấu để thấy chúng tách ra." }),
    );
  }

  function build() {
    value = value & (2 ** n - 1);
    const row = bitRow({ n, value, labels: "b", onChange: (v) => { value = v; paint(); } });
    rowHost.replaceChildren(row);
    for (const k of [4, 8]) {
      btns[k].style.fontWeight = k === n ? "700" : "400";
      btns[k].style.background = k === n ? COLORS.butter : "";
    }
    paint();
  }

  modeBar.appendChild(el("span", { class: "small", text: "Số bit:" }));
  for (const k of [4, 8]) {
    btns[k] = el("button", { type: "button", class: "btn btn-outline btn-sm", text: `${k} bit` });
    btns[k].addEventListener("click", () => { n = k; build(); });
    modeBar.appendChild(btns[k]);
  }
  build();
  return card;
}

// ============================================================================
// Widget B: negate by two's complement, step by step
// ============================================================================
function negateWidget() {
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const bar = el("div", { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", marginBottom: "8px" } });
  const view = el("div");
  card.append(bar, view);

  let n = 8;
  let bits = toTwos(45, 8);
  let last = null; // { from, inv, one, carryIn, to, cout }
  const nBtns = {};
  const input = el("input", {
    type: "number", value: "45", "aria-label": "Số thập phân cần biểu diễn",
    style: { width: "90px", padding: "6px 8px", borderRadius: "8px", border: `1px solid ${COLORS.borderStrong}` },
  });
  const warn = el("span", { class: "small", style: { color: COLORS.roseDeep } });
  const negBtn = el("button", { type: "button", class: "btn btn-primary btn-sm", text: "Đổi dấu (lấy bù 2)" });

  function stepsTable() {
    const cell = (c, style = {}) => el("td", { class: "mono", style: { textAlign: "center", minWidth: "30px", padding: "5px 3px", ...style }, text: c });
    const label = (t) => el("td", { class: "small", style: { color: COLORS.text2, textAlign: "right", paddingRight: "8px", whiteSpace: "nowrap" }, text: t });
    const rowOf = (name, str, styleFor = () => ({})) =>
      el("tr", {}, [label(name), ...str.split("").map((c, i) => cell(c, styleFor(i)))]);
    const carryStr = last.carryIn.slice().reverse().join("");
    const signStyle = (i) => (i === 0 ? { background: COLORS.rose } : {});
    return el("div", { style: { overflowX: "auto", marginTop: "8px" } }, [
      el("table", { style: { borderCollapse: "collapse", margin: "0 auto" } }, [
        el("tbody", {}, [
          rowOf("Số ban đầu", last.from, signStyle),
          rowOf("① Đảo bit (bù 1)", last.inv, signStyle),
          rowOf("Nhớ vào", carryStr, (i) => ({ color: carryStr[i] === "1" ? COLORS.logic1 : COLORS.text3, fontWeight: "700" })),
          rowOf("② Cộng với", last.one),
          el("tr", {}, [label("Kết quả (bù 2)"), ...last.to.split("").map((c, i) => cell(c, { fontWeight: "700", borderTop: `2px solid ${COLORS.text}`, ...signStyle(i) }))]),
        ]),
      ]),
    ]);
  }

  function paint() {
    const v = fromTwos(bits);
    const rows = [
      el("div", { class: "mono", style: { textAlign: "center", fontSize: "20px" }, html: `${signHighlight(fmt(bits))} = <strong>${minus(v)}</strong>` }),
    ];
    if (!last) {
      rows.push(el("div", { class: "small text-2", style: { textAlign: "center", marginTop: "6px" }, html: `<strong>Dự đoán trước:</strong> đổi dấu ${minus(v)} sẽ cho mã bù 2 nào? Viết ra giấy rồi bấm nút để kiểm tra.` }));
    } else {
      rows.push(stepsTable());
      const nv = fromTwos(last.to);
      const notes = [`Kết quả: <strong>${minus(fromTwos(last.from))}</strong> đổi dấu thành <strong>${minus(nv)}</strong>.`];
      if (last.cout) notes.push("Phép +1 có <strong>nhớ ra ngoài</strong> cột trái nhất. Bit nhớ này bị bỏ, vì mạch chỉ giữ " + n + " bit.");
      if (fromTwos(last.from) === -(2 ** (n - 1))) notes.push(`Đây là số âm nhỏ nhất: +${2 ** (n - 1)} không vừa ${n} bit nên đổi dấu ra chính nó.`);
      else if (fromTwos(last.from) === 0) notes.push("Số 0 đổi dấu vẫn là 0: không có “−0” trong bù 2.");
      rows.push(el("div", { class: "small", style: { marginTop: "6px", padding: "8px 10px", background: COLORS.surface2, borderRadius: "8px" }, html: notes.join("<br>") }));
    }
    view.replaceChildren(...rows);
    input.value = String(v);
  }

  function setFromInput() {
    const lo = -(2 ** (n - 1)), hi = 2 ** (n - 1) - 1;
    const x = Number(input.value);
    if (input.value === "" || !Number.isInteger(x) || x < lo || x > hi) {
      warn.textContent = `Nhập số nguyên từ ${minus(lo)} đến ${hi}.`;
      return;
    }
    warn.textContent = "";
    bits = toTwos(x, n);
    last = null;
    paint();
  }

  negBtn.addEventListener("click", () => {
    const from = bits;
    const inv = from.split("").map((c) => (c === "1" ? "0" : "1")).join("");
    const r = addBits(inv, 1, n);
    last = { from, inv, one: "0".repeat(n - 1) + "1", carryIn: r.carryIn, to: r.bits, cout: r.cout };
    bits = r.bits;
    warn.textContent = "";
    paint();
  });
  input.addEventListener("input", setFromInput);

  function setN(k) {
    n = k;
    for (const m of [4, 8]) {
      nBtns[m].style.fontWeight = m === n ? "700" : "400";
      nBtns[m].style.background = m === n ? COLORS.butter : "";
    }
    const lo = -(2 ** (n - 1)), hi = 2 ** (n - 1) - 1;
    const keep = Math.min(hi, Math.max(lo, n === 8 ? 45 : 5));
    input.min = String(lo);
    input.max = String(hi);
    input.value = String(keep);
    bits = toTwos(keep, n);
    last = null;
    warn.textContent = "";
    paint();
  }

  bar.appendChild(el("span", { class: "small", text: "Số bit:" }));
  for (const m of [4, 8]) {
    nBtns[m] = el("button", { type: "button", class: "btn btn-outline btn-sm", text: `${m} bit` });
    nBtns[m].addEventListener("click", () => setN(m));
    bar.appendChild(nBtns[m]);
  }
  bar.append(el("span", { class: "small", text: "Số thập phân:" }), input, negBtn, warn);
  setN(8);
  return card;
}
