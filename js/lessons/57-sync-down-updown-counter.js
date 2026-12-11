// Lesson 57: Mạch đếm đồng bộ đếm xuống và đếm lên/xuống (C7-L6).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, ov, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { counterLab } from "../utils/counter-ui.js";
import { drawGate, drawWire } from "../utils/gates.js";
import { svgText } from "../utils/waveform.js";
import { syncStep, DOWN_T, UPDOWN_T, qBits, stateStr } from "../utils/counter-sim.js";

const XOR = "⊕";
const Qs = ["Q₀", "Q₁", "Q₂", "Q₃"];
const Qn1 = "Qₙ₊₁";
const CUD = ov("U") + "/D"; // C = Ū/D

export default {
  id: "sync-down-updown-counter",
  order: 57,
  title: "Mạch đếm đồng bộ đếm xuống và đếm lên/xuống",
  // title/subtitle/objective are rendered as plain text, so use combining overline characters here.
  subtitle: "Đổi Q thành Q̄ để đếm xuống; thêm một tín hiệu chọn Ū/D và cổng XOR để một mạch làm được cả hai việc.",
  objective:
    "Viết phương trình T cho mạch đếm xuống đồng bộ và giải thích quy tắc “lật khi mọi bit thấp hơn đều bằng 0”; phân tích mạch đếm lên/xuống có tín hiệu chọn C = Ū/D; chứng minh khi C = 0 phương trình trở về mạch đếm lên, khi C = 1 về mạch đếm xuống; mô phỏng việc đổi chiều giữa chừng.",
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
        el("li", { html: "<strong>Giải thích</strong> vì sao khi trừ 1, một bit chỉ đổi nếu mọi bit thấp hơn nó đều bằng 0 (phải “mượn”)." }),
        el("li", { html: "<strong>Viết</strong> phương trình T của mạch đếm xuống đồng bộ: T₀ = 1, T₁ = " + ov("Q₀") + ", T₂ = " + ov("Q₁") + ov("Q₀") + ", T₃ = " + ov("Q₂") + ov("Q₁") + ov("Q₀") + "." }),
        el("li", { html: "<strong>Phân tích</strong> mạch đếm lên/xuống có tín hiệu chọn chiều C = " + CUD + " (C = 0 đếm lên, C = 1 đếm xuống)." }),
        el("li", { html: "<strong>Chứng minh</strong> bằng cách thay C = 0 và C = 1 rằng một bộ phương trình dùng cổng XOR chứa cả hai mạch đếm." }),
        el("li", { html: "<strong>Mô phỏng</strong> và dự đoán dãy trạng thái khi chiều đếm bị đổi giữa chừng." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực quan =====
  container.appendChild(
    section(
      "Cần một mạch đếm biết quay đầu",
      p(
        "Hãy nghĩ tới <strong>bảng hiển thị số tầng của thang máy</strong>. Thang máy đi lên thì số tầng tăng: 3, 4, 5. Thang máy đi xuống thì số tầng giảm: 5, 4, 3. Ta không muốn lắp hai mạch riêng. Ta muốn <em>một</em> mạch đếm, và một <em>công tắc</em> để đổi chiều đếm.",
      ),
      p(
        "<span class='small text-2'>Chỗ khác thực tế: thang máy thật còn có cảm biến tầng và bộ điều khiển. Ở đây ta chỉ lấy ý “một bộ đếm, hai chiều”.</span>",
      ),
      p("Trước khi đổi chiều, ta cần biết đếm <strong>xuống</strong> hoạt động thế nào. Bài trước ta đã biết đếm lên: bit Qᵢ lật khi <em>mọi bit thấp hơn đều bằng 1</em>. Còn khi trừ 1 thì sao?"),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("h3", { text: "Câu hỏi dự đoán", style: { marginTop: 0 } }),
        el("p", { style: { marginBottom: "6px" }, html: "Mạch đang ở <span class='mono'>1100</span> (12). Sau khi trừ 1 sẽ là <span class='mono'>1011</span> (11). Hãy nhìn hai dãy bit và tự trả lời: <strong>những bit nào đã đổi? Vì sao chúng đổi mà bit Q₃ thì không?</strong>" }),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "Gợi ý: làm phép trừ 1100 − 1 bằng tay, giống phép trừ thập phân có nhớ. Bit thấp nhất là 0, không trừ được 1, nên phải “mượn” từ bit bên trái." }),
      ]),
      p("Hãy thử với công cụ dưới đây. Chọn chế độ <strong>−1</strong>, bấm các bit để tạo một số, <em>đoán</em> bit nào đổi, rồi bấm “Hiện kết quả”. Thử cả chế độ <strong>+1</strong> để so sánh."),
      borrowWidget(),
      exampleCard("Ví dụ minh hoạ 1: trừ 1, bit nào đổi và vì sao", {
        given: "Trừ 1 cho hai số: (a) hai bit Q₁Q₀ = 10 (số 2); (b) bốn bit Q₃Q₂Q₁Q₀ = 0100 (số 4). Với mỗi bit, xét các bit thấp hơn có đều bằng 0 không, rồi suy ra bit đó có đổi không.",
        steps: [
          ["(a) Q₀ không có bit nào thấp hơn, và luôn đổi: 0 → 1.", "Trừ 1 luôn tác động lên cột thấp nhất trước."],
          ["(a) Q₁ có bit thấp hơn là Q₀ = 0 (đều bằng 0) nên Q₁ đổi: 1 → 0. Kết quả 10 → <strong>01</strong>.", "Q₀ = 0 không trừ được 1, phải mượn 1 từ Q₁, nên Q₁ giảm đi (đổi từ 1 xuống 0)."],
          ["(b) 0100: Q₀ luôn đổi (0 → 1). Q₁ có Q₀ = 0 nên đổi (0 → 1). Q₂ có Q₁Q₀ = 00 (đều bằng 0) nên đổi (1 → 0).", "Q₀ và Q₁ đều là 0, không có gì để cho mượn, nên phép mượn phải đi tiếp sang trái cho tới khi gặp bit 1 đầu tiên là Q₂."],
          ["(b) Q₃ có Q₂Q₁Q₀ = 100, không đều bằng 0 (Q₂ = 1) nên giữ nguyên 0. Kết quả 0100 → <strong>0011</strong>.", "Phép mượn dừng lại ở Q₂, vì Q₂ = 1 đủ để cho mượn, không cần mượn tiếp từ Q₃."],
        ],
        result: "(a) 10 → 01. (b) 0100 → 0011: Q₂, Q₁, Q₀ đổi; Q₃ giữ.",
        check: "Đối chiếu bằng phép trừ thập phân: 2 − 1 = 1 = 01 và 4 − 1 = 3 = 0011. Đã thử cả 16 trạng thái 4 bit, đều khớp: bit Qᵢ đổi khi trừ 1 đúng khi mọi bit thấp hơn bằng 0.",
        mistake: "Áp quy tắc đếm lên cho phép trừ: với 0100, các bit thấp đâu có bằng 1 nên Q₂ “không đổi”. Đó là sai: 0100 − 1 = 0011 chứ không phải 0101 (kết quả nếu chỉ Q₀ đổi theo quy tắc đếm lên).",
      }),
      el("div", { class: "summary", style: { marginTop: "10px" } }, [
        el("strong", { text: "Tóm ý: " }),
        el("span", { html: "khi <strong>cộng 1</strong>, bit Qᵢ đổi nếu mọi bit thấp hơn đều bằng <strong>1</strong>. Khi <strong>trừ 1</strong>, bit Qᵢ đổi nếu mọi bit thấp hơn đều bằng <strong>0</strong>. Bit Q₀ luôn đổi trong cả hai trường hợp." }),
      ]),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: đếm xuống, rồi đổi chiều bằng XOR",
      el("h3", { text: "Bước 1. Mạch đếm xuống đồng bộ" }),
      p(
        "Mạch đếm xuống đồng bộ vẫn dùng FF T, và <strong>CK vẫn nối vào mọi FF</strong> như mạch đếm lên ở bài trước. Chỉ có một thứ đổi: ngõ T của mỗi FF được điều khiển theo quy tắc mới.",
      ),
      el("div", { class: "card card-soft-peach", style: { padding: "14px" } }, [
        el("strong", { html: "Quy tắc đếm xuống: bit Qᵢ lật khi <u>mọi bit thấp hơn nó đều bằng 0</u>." }),
        el("p", { class: "small text-2", style: { margin: "6px 0 0" }, html: "Đây là hệ quả của phép “mượn” khi trừ 1, như bạn vừa thấy ở công cụ phía trên. Riêng Q₀ không có bit nào thấp hơn, và luôn đổi, nên T₀ = 1." }),
      ]),
      p("Viết quy tắc thành phương trình. “Bit nào đó bằng 0” nghĩa là <strong>" + ov("Q") + " = 1</strong> (Q có gạch trên đọc là “Q phủ định”: bằng 1 khi Q bằng 0). Vậy “mọi bit thấp hơn bằng 0” là phép AND của các " + ov("Q") + ":"),
      el("div", { class: "card mono", style: { padding: "14px", lineHeight: "2.1", fontSize: "16px", textAlign: "center" } }, [
        el("div", { html: "T₀ = 1" }),
        el("div", { html: "T₁ = " + ov("Q₀") }),
        el("div", { html: "T₂ = " + ov("Q₁") + " · " + ov("Q₀") + " = " + ov("Q₁") + " · T₁" }),
        el("div", { html: "T₃ = " + ov("Q₂") + " · " + ov("Q₁") + " · " + ov("Q₀") + " = " + ov("Q₂") + " · T₂" }),
      ]),
      p("Dạng thứ hai ở mỗi dòng (<span class='mono'>Tᵢ = " + ov("Q") + "ᵢ₋₁ · Tᵢ₋₁</span>) là <em>dạng nối tiếp</em>: mỗi bit thêm vào chỉ cần một FF và một cổng AND 2 ngõ vào, giống mạch đếm lên."),
      exampleCard("Ví dụ minh hoạ 2: mạch đếm xuống 2 bit", {
        given: "Chỉ xét hai FF: T₀ = 1 và T₁ = " + ov("Q₀") + ". Trạng thái đầu Q₁Q₀ = 10. Cho ba xung CK liên tiếp, theo dõi T₁ và các FF lật.",
        steps: [
          ["Xung 1, Q₁Q₀ = 10: Q₀ = 0 nên " + ov("Q₀") + " = 1 ⇒ T₁ = 1. Cả hai FF có T = 1 nên cùng lật: 10 → <strong>01</strong>.", "Quy tắc: Q₁ lật khi mọi bit thấp hơn (chỉ có Q₀) bằng 0, tức " + ov("Q₀") + " = 1."],
          ["Xung 2, Q₁Q₀ = 01: Q₀ = 1 nên " + ov("Q₀") + " = 0 ⇒ T₁ = 0. Chỉ Q₀ lật: 01 → <strong>00</strong>.", "T₁ = 0 nghĩa là FF₁ giữ nguyên; T₀ = 1 nên FF₀ luôn lật."],
          ["Xung 3, Q₁Q₀ = 00: " + ov("Q₀") + " = 1 ⇒ T₁ = 1. Cả hai lật: 00 → <strong>11</strong>.", "Không có số âm, nên 0 − 1 quay vòng về giá trị lớn nhất của 2 bit là 3 (11)."],
        ],
        result: "Dãy 10 → 01 → 00 → 11, tức 2 → 1 → 0 → 3.",
        check: "Đã mô phỏng, ra đúng dãy này. Dãy tiếp theo (11 → 10) khớp với quy tắc: Q₀ = 1 nên T₁ = 0, chỉ Q₀ lật.",
        mistake: "Cho T₁ = Q₀ (công thức mạch đếm lên) thì ở xung 1 (Q₀ = 0) có T₁ = 0 và ra 11, không phải 01. Mạch đếm xuống phải dùng " + ov("Q₀") + ".",
      }),
      exampleCard("Ví dụ minh hoạ 3: mạch đếm xuống 4 bit, T từng tầng", {
        given: "Mạch đếm xuống ĐB 4 bit, trạng thái đầu Q₃Q₂Q₁Q₀ = 0110 (6). Cho ba xung CK. Ở mỗi xung tính T₁ = " + ov("Q₀") + ", T₂ = " + ov("Q₁") + "·T₁, T₃ = " + ov("Q₂") + "·T₂ và cho biết FF nào lật.",
        steps: [
          ["Xung 1, 0110: T₁ = " + ov("Q₀") + " = 1; T₂ = " + ov("Q₁") + "·T₁ = 0·1 = 0 (Q₁ = 1); T₃ = 0. T₃T₂T₁T₀ = 0011 ⇒ Q₀, Q₁ lật ⇒ <strong>0101</strong>.", "Chuỗi AND bị cắt tại T₂ vì Q₁ = 1: bit Q₁ không phải 0 nên không có “mượn” đi qua nó."],
          ["Xung 2, 0101: T₁ = " + ov("Q₀") + " = 0 (Q₀ = 1) ⇒ T₂ = T₃ = 0. T = 0001 ⇒ chỉ Q₀ lật ⇒ <strong>0100</strong>.", "Một khi T₁ = 0, mọi T cao hơn đều chứa T₁ nên cũng bằng 0."],
          ["Xung 3, 0100: T₁ = 1; T₂ = " + ov("Q₁") + "·T₁ = 1·1 = 1; T₃ = " + ov("Q₂") + "·T₂ = 0·1 = 0 (Q₂ = 1). T = 0111 ⇒ Q₀, Q₁, Q₂ lật cùng lúc ⇒ <strong>0011</strong>.", "Hai bit thấp đều bằng 0 và Q₂ = 1: phép mượn đi qua Q₀, Q₁ và dừng ở Q₂, đúng như Ví dụ minh hoạ 1."],
        ],
        result: "Dãy 0110 → 0101 → 0100 → 0011, tức 6 → 5 → 4 → 3.",
        check: "Mô phỏng mạch đếm xuống ba xung: ra đúng T = 0011, 0001, 0111 và đúng dãy trên; mỗi bước giảm đúng 1.",
        mistake: "Dùng T₂ = " + ov("Q₁Q₀") + " (gạch cả tích) cho trạng thái 0101: " + ov("Q₁Q₀") + " = " + ov("01") + " = 1 nên T₂ = 1 và Q₂ lật nhầm, trong khi Q₀ = 1 đủ để trừ nên không có mượn và đúng ra chỉ Q₀ lật (0101 → 0100).",
      }),
      el("div", { class: "alert alert-info", style: { marginTop: "6px" } }, [
        el("strong", { text: "So sánh đối xứng: " }),
        el("span", { html: "đếm lên dùng Q₀, Q₁, Q₂; đếm xuống dùng " + ov("Q₀") + ", " + ov("Q₁") + ", " + ov("Q₂") + ". Chỉ cần <strong>thay mỗi Q bằng Q phủ định</strong>. Điều đó hợp lý: “bit bằng 1” và “bit bằng 0” là hai mặt của cùng một quy tắc." }),
      ]),
      el("div", { class: "summary", style: { marginTop: "10px" } }, [
        el("strong", { text: "Tóm ý: " }),
        el("span", { html: "đếm lên lật khi các bit thấp đều là 1 (dùng Q). Đếm xuống lật khi các bit thấp đều là 0 (dùng " + ov("Q") + ")." }),
      ]),

      el("h3", { text: "Bước 2. Một công tắc chọn chiều: C = " + CUD }),
      p("Bây giờ ta muốn <em>một</em> mạch làm cả hai việc. Ta thêm một ngõ vào điều khiển, gọi là <strong>tín hiệu chọn chiều đếm</strong> và ký hiệu <strong>C = " + CUD + "</strong>."),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>C = 0</strong>: đếm <strong>lên</strong> (Up)." }),
        el("li", { html: "<strong>C = 1</strong>: đếm <strong>xuống</strong> (Down)." }),
        el("li", { html: "Dấu gạch trên của " + ov("U") + " nghĩa là “U tích cực khi C ở mức 0”. Tên " + CUD + " đọc là “U-gạch / D”: mức 0 chọn U, mức 1 chọn D." }),
      ]),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Đừng nhầm: " }),
        el("span", { html: "C = 0 là đếm <strong>lên</strong>, không phải xuống. Nhiều người đoán ngược vì thường nghĩ “1 = bật = lên”." }),
      ]),
      p("<strong>Câu hỏi then chốt:</strong> mạch lên cần đưa Q vào chuỗi AND, mạch xuống cần đưa " + ov("Q") + ". Làm sao để <em>cùng một dây</em> khi thì là Q, khi thì là " + ov("Q") + "? Câu trả lời là cổng <strong>XOR</strong> (bài 14)."),
      xorSwitchCard(),
      p("Đọc bảng trên: khi <strong>C = 0</strong>, ngõ ra C " + XOR + " Q <strong>bằng Q</strong> (cổng cho Q đi qua nguyên vẹn). Khi <strong>C = 1</strong>, ngõ ra <strong>bằng " + ov("Q") + "</strong> (cổng đảo Q). Vậy XOR đóng vai một <em>công tắc chọn Q hay " + ov("Q") + "</em>. Bạn cũng có thể xem nó như một MUX 2→1 có hai ngõ vào là Q và " + ov("Q") + ", ngõ chọn là C."),
      p("Thay “Q” trong chuỗi AND bằng “C " + XOR + " Q”, ta được phương trình của mạch đếm lên/xuống:"),
      el("div", { class: "card mono", style: { padding: "14px", lineHeight: "2.1", fontSize: "16px", textAlign: "center" } }, [
        el("div", { html: "T₀ = 1" }),
        el("div", { html: "T₁ = C " + XOR + " Q₀ = C·" + ov("Q₀") + " + " + ov("C") + "·Q₀" }),
        el("div", { html: "T₂ = T₁ · (C " + XOR + " Q₁)" }),
        el("div", { html: "T₃ = T₂ · (C " + XOR + " Q₂)" }),
      ]),
      exampleCard("Ví dụ minh hoạ 4: cùng một trạng thái, XOR cho hai kết quả", {
        given: "Mạch lên/xuống ở Q₃Q₂Q₁Q₀ = 0011 (3). Tính T₁, T₂, T₃ bằng các phương trình có XOR, lần lượt với C = 0 rồi C = 1, và cho biết trạng thái kế.",
        steps: [
          ["Tính các cổng XOR với C = 0: C " + XOR + " Q₀ = 0 " + XOR + " 1 = 1; C " + XOR + " Q₁ = 0 " + XOR + " 1 = 1; C " + XOR + " Q₂ = 0 " + XOR + " 0 = 0.", "Khi C = 0, XOR cho Q đi qua nguyên vẹn (bảng XOR ở trên)."],
          ["C = 0: T₁ = 1; T₂ = T₁·(C " + XOR + " Q₁) = 1·1 = 1; T₃ = T₂·(C " + XOR + " Q₂) = 1·0 = 0. T₃T₂T₁T₀ = 0111 ⇒ Q₀, Q₁, Q₂ lật ⇒ <strong>0100</strong> (4).", "Đây là đếm lên: hai bit thấp đều bằng 1 nên có “nhớ” lên Q₂."],
          ["Tính lại với C = 1: C " + XOR + " Q₀ = 1 " + XOR + " 1 = 0 ⇒ T₁ = 0.", "Khi C = 1, XOR đảo Q (đưa " + ov("Q₀") + " = 0 vào chuỗi AND)."],
          ["C = 1: T₁ = 0 nên T₂ = T₁·(…) = 0 và T₃ = 0. T = 0001 ⇒ chỉ Q₀ lật ⇒ <strong>0010</strong> (2).", "T₁ = 0 chặn toàn bộ chuỗi AND phía sau, đúng như Q₀ = 1 thì không phải mượn."],
        ],
        result: "C = 0: 0011 → 0100 (3 + 1 = 4). C = 1: 0011 → 0010 (3 − 1 = 2).",
        check: "Đã mô phỏng mạch đếm lên/xuống: ra T = 0111 với C = 0 và T = 0001 với C = 1, cùng hai trạng thái kế trên. Đối chiếu số học: 3 + 1 = 4 và 3 − 1 = 2.",
        mistake: "Quên XOR ở bước C = 1 và vẫn dùng Q₀ = 1 thì được T₁ = 1: sẽ lật thêm Q₁, Q₂ như đếm lên và ra 0100 thay vì 0010.",
      }),
      p("<strong>Kiểm tra bằng cách thay C:</strong>"),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("h3", { html: "Thay C = 0 (đếm lên)", style: { marginTop: 0 } }),
          el("div", { class: "mono", style: { lineHeight: "1.9" }, html: "T₁ = 0 " + XOR + " Q₀ = Q₀<br>T₂ = T₁·Q₁ = Q₁Q₀<br>T₃ = T₂·Q₂ = Q₂Q₁Q₀" }),
          el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "Đúng phương trình mạch đếm lên của bài trước." }),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("h3", { html: "Thay C = 1 (đếm xuống)", style: { marginTop: 0 } }),
          el("div", { class: "mono", style: { lineHeight: "1.9" }, html: "T₁ = 1 " + XOR + " Q₀ = " + ov("Q₀") + "<br>T₂ = T₁·" + ov("Q₁") + " = " + ov("Q₁") + ov("Q₀") + "<br>T₃ = T₂·" + ov("Q₂") + " = " + ov("Q₂") + ov("Q₁") + ov("Q₀") }),
          el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "Đúng phương trình mạch đếm xuống ở Bước 1." }),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 5: dạng đầy đủ và dạng rút gọn cho cùng kết quả", {
        given: "Hai trường hợp: (a) C = 0, Q₃Q₂Q₁Q₀ = 0111; (b) C = 1, Q₃Q₂Q₁Q₀ = 0110. Tính T₁, T₂, T₃ bằng dạng đầy đủ (có XOR) rồi bằng dạng rút gọn ở trên, và so sánh.",
        steps: [
          ["(a) Dạng đầy đủ, C = 0: T₁ = 0 " + XOR + " 1 = 1; T₂ = 1·(0 " + XOR + " 1) = 1; T₃ = 1·(0 " + XOR + " 1) = 1.", "Đưa Q₀ = Q₁ = Q₂ = 1 vào từng cổng XOR với C = 0."],
          ["(a) Dạng rút gọn, C = 0: T₁ = Q₀ = 1; T₂ = Q₁Q₀ = 1; T₃ = Q₂Q₁Q₀ = 1. Hai dạng trùng nhau ⇒ T = 1111 ⇒ 0111 → <strong>1000</strong>.", "Khi C = 0 phương trình phải trở về mạch đếm lên."],
          ["(b) Dạng đầy đủ, C = 1: T₁ = 1 " + XOR + " 0 = 1; T₂ = 1·(1 " + XOR + " 1) = 0; T₃ = 0·(…) = 0.", "Q₀ = 0 và Q₁ = 1: cổng XOR đưa lần lượt 1 và 0 vào chuỗi AND."],
          ["(b) Dạng rút gọn, C = 1: T₁ = " + ov("Q₀") + " = 1; T₂ = " + ov("Q₁") + ov("Q₀") + " = 0·1 = 0; T₃ = 0. Trùng với dạng đầy đủ ⇒ T = 0011 ⇒ 0110 → <strong>0101</strong>.", "Khi C = 1 phương trình phải trở về mạch đếm xuống."],
        ],
        result: "(a) 0111 → 1000 (7 + 1 = 8). (b) 0110 → 0101 (6 − 1 = 5).",
        check: "Đã thử cả 16 trạng thái với C = 0 và C = 1, đều khớp: dạng đầy đủ, dạng rút gọn, kết quả mô phỏng mạch đếm lên/xuống và phép cộng/trừ 1 đều cho cùng T và cùng trạng thái kế (không có trường hợp lệch).",
        mistake: "Dùng dạng rút gọn của C = 0 (không gạch trên) khi C = 1: ở (b) T₁ = Q₀ = 0 (sai, đúng là 1) nên T = 0001 và ra 0111 thay vì 0101; ở 0000 cũng ra 0001 thay vì 1111.",
      }),
      p("Ký hiệu khối của mạch đếm lên/xuống 4 bit có các chân: <strong>CK</strong> (xung clock), <strong>" + ov("CLR") + "</strong> (xóa không đồng bộ, tích cực mức 0, như bài 48 về " + ov("PRE") + "/" + ov("CLR") + "), <strong>" + CUD + "</strong> (chọn chiều) và bốn ngõ ra <strong>Q₀…Q₃</strong>."),
      el("div", { class: "summary", style: { marginTop: "10px" } }, [
        el("strong", { text: "Tóm ý: " }),
        el("span", { html: "C = " + CUD + ": 0 đếm lên, 1 đếm xuống. Cổng XOR giữa C và Qᵢ chọn đưa Qᵢ hay " + ov("Qᵢ") + " vào chuỗi AND. Một bộ phương trình, hai chiều đếm." }),
      ]),
      el("h3", { text: "Xem tín hiệu chạy qua phần logic T" }),
      p("Công cụ dưới đây vẽ riêng phần logic tạo T₁, T₂, T₃ (phần này nằm <em>trước</em> các FF). Gạt C, đổi Q₀, Q₁, Q₂ rồi xem dây nào bằng 1. Bit Q₃ không xuất hiện vì không có T nào cần nó."),
      tLogicWidget(),
      exampleCard("Ví dụ minh hoạ 6: đọc giá trị trên dây của phần logic T", {
        given: "Đặt C = 1 và Q₂Q₁Q₀ = 010 trong công cụ trên (Q₃ không ảnh hưởng tới T). Tìm giá trị trên ba cổng XOR, T₁, T₂, T₃, và FF nào sẽ lật ở cạnh CK kế tiếp.",
        steps: [
          ["Ba cổng XOR: C " + XOR + " Q₀ = 1 " + XOR + " 0 = 1; C " + XOR + " Q₁ = 1 " + XOR + " 1 = 0; C " + XOR + " Q₂ = 1 " + XOR + " 0 = 1.", "Mỗi cổng XOR nhận C và một bit Q; C = 1 nên ngõ ra là Q đảo."],
          ["T₁ lấy thẳng ngõ ra XOR đầu: T₁ = 1.", "T₀ = 1 không cần logic, và T₁ = C " + XOR + " Q₀ theo phương trình."],
          ["Cổng AND thứ nhất nhận T₁ = 1 và ngõ ra XOR thứ hai = 0 ⇒ T₂ = 0. Cổng AND thứ hai nhận T₂ = 0 và ngõ ra XOR thứ ba = 1 ⇒ T₃ = 0.", "Chuỗi AND: chỉ cần một ngõ vào bằng 0 thì ngõ ra bằng 0, và nó chặn mọi tầng sau."],
          ["T₃T₂T₁T₀ = 0011 ⇒ ở cạnh CK kế tiếp chỉ Q₀ và Q₁ lật.", "FF có T = 1 lật, FF có T = 0 giữ."],
        ],
        result: "Ba XOR ra 1, 0, 1; T₁ = 1, T₂ = 0, T₃ = 0; Q₀ và Q₁ lật.",
        check: "Đã tính lại bằng công thức và so với kết quả mô phỏng mạch đếm lên/xuống cho Q = 0010 và 1010 (C = 1): cả hai cho T = 0011. Đối chiếu số học: 0010 → 0001 và 1010 → 1001.",
        mistake: "Thấy ngõ ra XOR thứ ba bằng 1 mà cho T₃ = 1: sai, vì T₃ = T₂·(C " + XOR + " Q₂) và T₂ đã bằng 0 chặn lại.",
      }),
      el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
        el("span", { html: "ở đoạn mô tả mạch đếm xuống, giáo trình viết trạng thái ban đầu là “các ngõ ra đều bằng 0 – Q₃Q₂Q₁Q₀ = 1111”. Chữ “bằng 0” là lỗi đánh máy: trạng thái ban đầu đúng là <span class='mono'>1111</span> (15), vì mạch đếm xuống bắt đầu từ số lớn nhất." }),
      ]),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      p("Ta dùng lại thủ tục hai bước của bài trước, lặp lại ở mỗi xung: <strong>(1) trước cạnh CK</strong>, tính T₃T₂T₁T₀ từ Q hiện tại; <strong>(2) tại cạnh CK</strong>, FF nào có T = 1 thì lật, FF nào có T = 0 thì giữ."),

      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("h3", { text: "Ví dụ 1: đếm xuống từ 1111, bốn xung", style: { marginTop: 0 } }),
        p("<strong>Đầu vào:</strong> mạch đếm xuống ĐB 4 bit, trạng thái đầu Q₃Q₂Q₁Q₀ = 1111 (15). Phương trình: T₀ = 1, T₁ = " + ov("Q₀") + ", T₂ = " + ov("Q₁") + ov("Q₀") + ", T₃ = " + ov("Q₂") + ov("Q₁") + ov("Q₀") + "."),
        stepTable(1, 15, 4, () => ({ C: 1 })),
        el("p", { class: "small text-2", style: { margin: "6px 0" }, text: "Cột Qₙ là trạng thái hiện tại (trước xung), cột Qₙ₊₁ là trạng thái kế (sau xung)." }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Xung 1</strong>, Qₙ = 1111: Q₀ = 1 nên " + ov("Q₀") + " = 0 ⇒ T₁ = 0. Vì T₂ và T₃ đều chứa T₁ (hoặc " + ov("Q₀") + "), cả hai cũng bằng 0. Chỉ T₀ = 1 ⇒ chỉ Q₀ lật: 1111 → 1110. <em>Vì sao hợp lý:</em> 15 − 1 chỉ cần đổi bit thấp nhất." }),
          el("li", { html: "<strong>Xung 2</strong>, Qₙ = 1110: Q₀ = 0 nên T₁ = " + ov("Q₀") + " = 1. T₂ = " + ov("Q₁") + "·" + ov("Q₀") + " = 0·1 = 0 (vì Q₁ = 1). Vậy T = 0011 ⇒ Q₀ và Q₁ lật: 1110 → 1101. Đúng: 14 − 1 = 13." }),
          el("li", { html: "<strong>Xung 3</strong>, Qₙ = 1101: Q₀ = 1 ⇒ T₁ = 0 ⇒ chỉ Q₀ lật: 1101 → 1100." }),
          el("li", { html: "<strong>Xung 4</strong>, Qₙ = 1100: Q₀ = 0 và Q₁ = 0 nên T₁ = 1 và T₂ = " + ov("Q₁") + ov("Q₀") + " = 1. T₃ = " + ov("Q₂") + "·T₂ = 0·1 = 0 vì Q₂ = 1. T = 0111 ⇒ Q₀, Q₁, Q₂ lật <strong>cùng lúc</strong>: 1100 → 1011. Đây chính là phép “mượn” đã nói ở đầu bài." }),
        ]),
        el("p", { style: { margin: "8px 0 0" }, html: "<strong>Hai trường hợp đặc biệt:</strong> từ <span class='mono'>1000</span>, T = 1111 (cả ba bit thấp bằng 0) ⇒ mọi bit lật ⇒ <span class='mono'>0111</span>. Từ <span class='mono'>0000</span>, T = 1111 ⇒ <span class='mono'>1111</span>: mạch xuống tới 0 rồi <em>quay vòng</em> về 15." }),
      ]),

      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 2: một trạng thái, hai chiều", style: { marginTop: 0 } }),
        p("<strong>Đầu vào:</strong> mạch lên/xuống với Q₃Q₂Q₁Q₀ = 0101 (5). Ta tính trạng thái kế với C = 0 rồi với C = 1."),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>C = 0 (lên):</strong> T₁ = C " + XOR + " Q₀ = 0 " + XOR + " 1 = 1. T₂ = T₁·(C " + XOR + " Q₁) = 1·(0 " + XOR + " 0) = 1·0 = 0. T₃ = T₂·(C " + XOR + " Q₂) = 0·(…) = 0 (T₂ = 0 nên T₃ = 0 dù Q₂ bằng bao nhiêu). Vậy T = 0011 ⇒ Q₀ và Q₁ lật ⇒ <span class='mono'>0110</span> (6). Đúng: 5 + 1 = 6." }),
          el("li", { html: "<strong>C = 1 (xuống):</strong> T₁ = 1 " + XOR + " 1 = 0 ⇒ T₂ = T₁·(C " + XOR + " Q₁) = 0·(…) = 0, nên T₃ = 0. Vậy T = 0001 ⇒ chỉ Q₀ lật ⇒ <span class='mono'>0100</span> (4). Đúng: 5 − 1 = 4." }),
        ]),
        el("p", { style: { margin: "8px 0 0" }, html: "<strong>Vì sao kết quả khác nhau?</strong> Cùng một Q nhưng C khác nên cổng XOR đưa lên chuỗi AND hai giá trị khác nhau. Khi C = 0 mạch nhìn Q₀ = 1 và thấy “có nhớ”. Khi C = 1 mạch nhìn " + ov("Q₀") + " = 0 và thấy “không phải mượn”." }),
      ]),

      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 3: đổi chiều giữa chừng", style: { marginTop: 0 } }),
        p("<strong>Đầu vào:</strong> bắt đầu 0000. Ba xung đầu có C = 0, hai xung sau có C = 1. Tại <em>mỗi</em> xung, ta dùng giá trị C có ở thời điểm đó."),
        mixedTable(0, [0, 0, 0, 1, 1]),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "Nhận xét: mạch không cần “nhớ” là nó từng đếm lên. Nó chỉ nhìn Q hiện tại và C hiện tại, nên đổi chiều ngay ở xung kế tiếp, kể cả giữa chừng. Hai xung cuối quay lại đúng các số 2 và 1 đã đi qua." }),
        el("p", { class: "small text-2", style: { margin: "4px 0 0" }, html: "Dãy đầy đủ đã mô phỏng: C = 0 từ 0 cho 0, 1, …, 15, 0 (quay vòng). C = 1 từ 15 cho 15, 14, …, 0, 15." }),
      ]),

      revealTry(
        "Tự thử",
        "Mạch lên/xuống đang ở <span class='mono'>1000</span> và C = 1. Trạng thái kế là gì? Hãy tự tính T trước rồi mở đáp án.",
        "C = 1 là đếm xuống. T₁ = " + ov("Q₀") + " = 1; T₂ = T₁·" + ov("Q₁") + " = 1·1 = 1; T₃ = T₂·" + ov("Q₂") + " = 1. Cả bốn FF lật: 1000 → <strong>0111</strong> (8 − 1 = 7).",
      ),

      el("div", { class: "card", style: { padding: "14px", marginTop: "12px", borderLeft: `4px solid ${COLORS.mintDeep}` } }, [
        el("h3", { text: "Ví dụ thực tế: đếm số người trong phòng ở cửa ra vào", style: { marginTop: 0 } }),
        el("p", { html: "Ở một cửa có hai cảm biến, hệ thống biết mỗi lần có người <strong>đi vào</strong> hay <strong>đi ra</strong>. Một mạch đếm lên/xuống đồng bộ giữ số người trong phòng: người vào thì C = 0 và đếm lên một, người ra thì C = 1 và đếm xuống một. Chỉ cần một bộ đếm, và tín hiệu xung đi vào CK chung của mọi FF." }),
        el("p", { html: "Số nhỏ để kiểm tra: phòng đang có 3 người (<span class='mono'>0011</span>). Hai người vào: 0100, 0101 (5 người). Một người ra: 0100 (4 người)." }),
        el("p", { html: "<strong>Nếu không có đếm xuống đồng bộ?</strong> Ta phải dùng hai bộ đếm riêng rồi lấy hiệu, tốn mạch hơn. Ngoài ra, với phòng 0 người, một xung “ra” (nhiễu hoặc cảm biến lỗi) sẽ cho <span class='mono'>1111</span> = 15, vì mạch đếm xuống quay vòng như ở Ví dụ 1. Mạch thực tế phải chặn trường hợp này." }),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "Các IC đếm lên/xuống nhị phân 4 bit đồng bộ có sẵn trên thị trường (ví dụ loại 74LS191) cũng có một chân chọn chiều giống C của bài này. <strong>Hãy thử:</strong> trong mô phỏng ở mục sau, đặt C = 1 khi mạch đang ở 0000. Số “15” có ý nghĩa gì với bộ đếm người?" }),
      ]),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  const eq = eqPanel();
  const lab = counterLab({
    n: 4,
    mode: "sync",
    inputFn: UPDOWN_T(),
    arrowKey: "C",
    waveT: true,
    waveBus: true,
    initial: 0,
    controls: [
      { key: "C", label: "C = " + CUD, value: 0, options: [{ value: 0, label: "0 = lên" }, { value: 1, label: "1 = xuống" }] },
    ],
    onChange: (s) => eq.update(s.ctrl.C, s.state),
    onStep: (info) => eq.update(info.ctrl.C, info.after),
  });
  eq.update(0, 0);

  container.appendChild(
    section(
      "Minh họa tương tác",
      el("h3", { text: "Phần A. Mạch đếm xuống đồng bộ" }),
      p("Mạch dưới đây bắt đầu ở 1111 và chỉ đếm xuống. <strong>Trước khi bấm</strong>, hãy gõ trạng thái kế mà bạn dự đoán vào ô “Dự đoán”. Bấm “Bước 1: tính T” để thấy FF nào có T = 1 (được tô sáng), rồi “Bước 2: cạnh CK” để lật đồng loạt. Thử dự đoán trạng thái kế ở các số có nhiều bit 0 thấp như 1100, 1000, 0000."),
      counterLab({
        n: 4,
        mode: "sync",
        inputFn: DOWN_T,
        twoPhase: true,
        initial: 15,
        autoRun: true,
        title: "Mạch đếm xuống ĐB: T₁ = " + "Q̄₀" + ", T₂ = Q̄₁Q̄₀, T₃ = Q̄₂Q̄₁Q̄₀. Reset đưa mạch về 1111.",
      }),
      el("h3", { text: "Phần B. Mạch đếm lên/xuống với công tắc C" }),
      p(
        "Gạt công tắc <strong>C</strong> rồi bấm “Xung CK”. Bảng phương trình bên dưới đổi theo C: nó cho thấy dạng đã rút gọn của T₁, T₂, T₃ và giá trị hiện tại. Lịch sử các số có mũi tên ↑ (xung đó đếm lên) hoặc ↓ (đếm xuống). Giản đồ thời gian có thêm hàng C và các hàng T₁, T₂, T₃ (giá trị ngay <em>trước</em> mỗi cạnh CK).",
      ),
      p("<span class='small text-2'>Lưu ý: hình các FF trong mô phỏng là hình chung của mạch đồng bộ (CK chung, chuỗi cổng AND). Phần XOR và " + ov("Q") + " đã được vẽ ở mục 3. Hãy đọc <em>giá trị T</em> hiện trên dây: chúng luôn đúng với chiều C đang chọn.</span>"),
      eq.node,
      lab,
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Hãy khám phá: " }),
        el("ul", { style: { margin: "6px 0 0", lineHeight: "1.8" }, class: "small" }, [
          el("li", { html: "Đếm lên đến 0011, rồi gạt C = 1. Dãy đi tiếp thế nào? Có “nhớ” rằng vừa đếm lên không?" }),
          el("li", { html: "Đặt C = 1 khi mạch ở 0000: mạch đi tới đâu? Điều này tương ứng với hàng nào trong Ví dụ 1?" }),
          el("li", { html: "Gạt C giữa chừng khi mạch ở 0111 hoặc 1000. Số bit lật nhiều nhất lúc nào, và vì sao?" }),
        ]),
      ]),
      el("div", { class: "summary", style: { marginTop: "10px" } }, [
        el("strong", { text: "Tóm ý: " }),
        el("span", { text: "mạch chỉ nhìn Q hiện tại và C hiện tại để quyết định T. Đổi C là đổi ngay hành vi ở xung kế tiếp." }),
      ]),
    ),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { html: "❶ Nhầm " + ov("Q₁") + ov("Q₀") + " với " + ov("Q₁Q₀"), style: { marginTop: 0 } }),
          el("p", { html: "Gạch trên từng biến (" + ov("Q₁") + ov("Q₀") + ") nghĩa là <em>cả hai</em> đều bằng 0. Gạch trên cả tích (" + ov("Q₁Q₀") + ") theo luật De Morgan bằng " + ov("Q₁") + " + " + ov("Q₀") + ", tức là <em>ít nhất một</em> bit bằng 0. Mạch đếm xuống cần dạng thứ nhất. Ví dụ Q₁Q₀ = 01: " + ov("Q₁") + ov("Q₀") + " = 0 (không lật Q₂), còn " + ov("Q₁Q₀") + " = 1 (lật nhầm)." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❷ Nhầm mức tích cực của " + "Ū/D", style: { marginTop: 0 } }),
          el("p", { html: "C = 0 là đếm <strong>lên</strong>, C = 1 là đếm <strong>xuống</strong>. Dấu gạch trên U nhắc: U tích cực ở mức 0. Cách nhớ: C = 0 thì XOR cho Q đi qua nguyên vẹn, y như mạch đếm lên gốc." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❸ Quên mạch quay vòng", style: { marginTop: 0 } }),
          el("p", { html: "Từ 0000, đếm xuống cho 1111 (không có số âm). Từ 1111, đếm lên cho 0000. Mạch này chỉ biết số nhị phân 4 bit, không biết “hết số”. Nếu ứng dụng cần chặn, phải thêm mạch riêng." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❹ Tính T sau cạnh CK", style: { marginTop: 0 } }),
          el("p", { html: "T phải được tính từ Q <em>trước</em> khi lật, kể cả khi C vừa đổi. Với Q = 0101 và C = 1, T = 0001. Nếu dùng Q sau xung (0100) sẽ tính sai." }),
        ]),
      ]),
    ),
  );

  // ===== 7. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("sync-down-updown-counter", [
      {
        prompt: "Phương trình T của mạch đếm xuống đồng bộ (FF T) là?",
        options: [
          { label: "T₀ = 1, T₁ = Q₀, T₂ = Q₁Q₀, …" },
          { label: "T₀ = 0, T₁ = " + ov("Q₀") + ", …" },
          { label: "T₀ = 1, T₁ = " + ov("Q₀") + ", T₂ = " + ov("Q₁") + ov("Q₀") + ", T₃ = " + ov("Q₂") + ov("Q₁") + ov("Q₀") },
          { label: "T₀ = 1, T₁ = " + ov("Q₀") + ", T₂ = " + ov("Q₁Q₀") + ", T₃ = " + ov("Q₂Q₁Q₀") },
        ],
        answer: 2,
        hint: "Phân biệt " + ov("Q₁") + ov("Q₀") + " (gạch từng biến) với " + ov("Q₁Q₀") + " (gạch cả tích).",
        explanation: "Cần <strong>cả hai</strong> bit thấp bằng 0 mới lật bit cao, nên dùng " + ov("Q₁") + ov("Q₀") + ". Đáp án dùng " + ov("Q₁Q₀") + " = " + ov("Q₁") + " + " + ov("Q₀") + " chỉ cần <em>một</em> bit bằng 0, không phải cả hai. Đáp án đầu là mạch đếm lên.",
      },
      {
        prompt: "Mạch đếm lên/xuống, C = 1, Q₃Q₂Q₁Q₀ = 0101. Trạng thái kế là?",
        options: [{ label: "0110" }, { label: "0100" }, { label: "0011" }, { label: "0101" }],
        answer: 1,
        hint: "C = 1 là đếm xuống. Tính T₁ = C " + XOR + " Q₀ trước.",
        explanation: "T₁ = 1 " + XOR + " 1 = 0 nên T₂ = T₃ = 0. Chỉ Q₀ lật: 0101 → 0100 (5 − 1 = 4). 0110 là kết quả khi C = 0.",
      },
      {
        prompt: "Với tín hiệu chọn chiều C = " + CUD + ", mức nào chọn đếm lên?",
        options: [{ label: "C = 0" }, { label: "C = 1" }],
        answer: 0,
        hint: "Dấu gạch trên U nghĩa là U tích cực khi C ở mức 0.",
        explanation: "C = 0 chọn Up (đếm lên); C = 1 chọn Down (đếm xuống). Thay C = 0 vào T₁ = C " + XOR + " Q₀ cho T₁ = Q₀, đúng mạch đếm lên.",
      },
      {
        prompt: "Vì sao mạch đếm lên/xuống dùng cổng XOR giữa C và mỗi Qᵢ?",
        options: [
          { label: "Để chọn đưa Qᵢ hoặc " + ov("Qᵢ") + " vào chuỗi AND" },
          { label: "Để tăng tốc độ mạch" },
          { label: "Để đảo xung CK" },
          { label: "Để xóa mạch về 0" },
        ],
        answer: 0,
        hint: "Xét C " + XOR + " Q khi C = 0 và khi C = 1.",
        explanation: "C = 0: C " + XOR + " Q = Q. C = 1: C " + XOR + " Q = " + ov("Q") + ". XOR là công tắc chọn Q hay " + ov("Q") + ", không liên quan tới tốc độ hay CK.",
      },
    ]),
  );

  // ===== 8. Bài tập =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước, rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "Mạch đếm xuống ĐB đang ở 1010. Tính T₃T₂T₁T₀ và trạng thái kế.",
        ["Tính lần lượt T₁ = " + ov("Q₀") + ", rồi T₂ = " + ov("Q₁") + ov("Q₀") + ", rồi T₃."],
        "Q₃Q₂Q₁Q₀ = 1010. T₀ = 1; T₁ = " + ov("Q₀") + " = 1; T₂ = " + ov("Q₁") + ov("Q₀") + " = 0·1 = 0 (vì Q₁ = 1); T₃ = 0. T₃T₂T₁T₀ = 0011 ⇒ Q₁ và Q₀ lật ⇒ <strong>1001</strong> (10 − 1 = 9).",
      ),
      exercise(
        "Bài 2 (vừa)",
        "Mạch lên/xuống bắt đầu ở 0110. Chuỗi C cho 5 xung liên tiếp là 0, 0, 1, 1, 1. Liệt kê các trạng thái sau mỗi xung.",
        ["Mỗi xung tính lại T từ Q hiện tại và C của xung đó.", "Cẩn thận ở các xung đổi chiều (xung thứ 3): dùng C = 1 với Q = 1000."],
        "Xung 1 (C = 0): 0110 → <strong>0111</strong>. Xung 2 (C = 0): T = 1111 ⇒ <strong>1000</strong>. Xung 3 (C = 1): từ 1000, T = 1111 ⇒ <strong>0111</strong>. Xung 4 (C = 1): Q₀ = 1 ⇒ T₁ = 0, chỉ Q₀ lật ⇒ <strong>0110</strong>. Xung 5 (C = 1): Q₁Q₀ = 10 ⇒ T₁ = 1, T₂ = " + ov("Q₁") + "·1 = 0 ⇒ Q₀, Q₁ lật ⇒ <strong>0101</strong>. Dãy: 0111, 1000, 0111, 0110, 0101.",
      ),
      exercise(
        "Bài 3 (vừa)",
        "Thay C = 0 và C = 1 vào T₃ = T₂·(C " + XOR + " Q₂). Viết kết quả rút gọn ở mỗi trường hợp.",
        ["T₂ cũng phụ thuộc C: T₂ = T₁·(C " + XOR + " Q₁) và T₁ = C " + XOR + " Q₀. Thay C vào cả ba."],
        "C = 0: C " + XOR + " Q = Q ở mọi bit, nên T₃ = Q₂Q₁Q₀. C = 1: C " + XOR + " Q = " + ov("Q") + ", nên T₃ = " + ov("Q₂") + ov("Q₁") + ov("Q₀") + ".",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Vì sao quy tắc đếm xuống là “bit lật khi mọi bit thấp hơn bằng 0”?",
        ["Làm phép trừ 1000 − 1 bằng tay, từng cột từ phải sang trái.", "Một bit 0 ở dưới không trừ được 1 nên phải “mượn” từ bit bên trái."],
        "Khi trừ 1, bit thấp nhất luôn đổi. Một bit cao hơn chỉ đổi khi phép trừ phải mượn qua nó. Việc mượn xảy ra chỉ khi mọi bit thấp hơn đều bằng 0 (không đủ để trừ nên phải mượn từ bit trên). Ví dụ 1000 − 1: ba bit thấp bằng 0 nên cả bốn bit đổi, ra 0111.",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Đếm xuống ĐB: bit lật khi mọi bit thấp hơn bằng 0 ⇒ T₀ = 1, T₁ = " + ov("Q₀") + ", Tᵢ = " + ov("Q") + "ᵢ₋₁·Tᵢ₋₁.",
        "C = " + CUD + ": <strong>0 là đếm lên, 1 là đếm xuống</strong>.",
        "Cổng XOR là công tắc chọn Q hay " + ov("Q") + ": T₁ = C " + XOR + " Q₀, T₂ = T₁·(C " + XOR + " Q₁), T₃ = T₂·(C " + XOR + " Q₂).",
        "Mạch đổi chiều ngay ở xung kế tiếp, vì chỉ nhìn Q và C hiện tại. Ứng dụng: bộ đếm số người ra vào, IC đếm lên/xuống như 74LS191.",
        "Nối sang bài sau: nếu muốn mạch đếm bắt đầu từ một số khác 0, ta cần <strong>đặt trước số đếm</strong>.",
      ]),
    ),
  );
}

// ============================================================================
// Widgets and helpers
// ============================================================================

// "Cộng 1 / trừ 1": which bits change, and why.
function borrowWidget() {
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);
  const st = { bits: [0, 0, 1, 1], mode: "down", reveal: false }; // index = bit number (Q0..Q3); start 1100

  function rerender() {
    clear(host);
    const down = st.mode === "down";
    const val = st.bits.reduce((s, b, i) => s + (b << i), 0);
    const next = (val + (down ? 15 : 1)) & 15;
    const nb = qBits(next, 4);

    host.appendChild(
      el("div", { style: { display: "flex", gap: "6px", justifyContent: "center", marginBottom: "10px" } }, [
        modeBtn("−1 (đếm xuống)", down, () => { st.mode = "down"; st.reveal = false; rerender(); }),
        modeBtn("+1 (đếm lên)", !down, () => { st.mode = "up"; st.reveal = false; rerender(); }),
      ]),
    );
    host.appendChild(
      el("div", { style: { display: "flex", gap: "8px", justifyContent: "center", alignItems: "center", flexWrap: "wrap" } }, [
        ...[3, 2, 1, 0].map((i) => bitChip(Qs[i], st.bits[i], () => { st.bits[i] ^= 1; st.reveal = false; rerender(); })),
        el("span", { class: "mono", style: { fontWeight: "700", marginLeft: "6px" }, text: `= ${val}` }),
      ]),
    );

    const lowerRule = down ? "0" : "1";
    const rows = [3, 2, 1, 0].map((i) => {
      const lower = st.bits.slice(0, i);
      const ok = lower.every((b) => b === (down ? 0 : 1));
      const changed = nb[i] !== st.bits[i];
      return el("tr", {}, [
        el("td", { class: "mono", text: Qs[i] }),
        el("td", { class: "mono", style: { textAlign: "center" }, text: i === 0 ? "(không có)" : lower.slice().reverse().join("") }),
        el("td", { style: { textAlign: "center" }, text: i === 0 ? "luôn đổi" : ok ? `đều = ${lowerRule}` : `không đều = ${lowerRule}` }),
        el("td", {
          class: "mono",
          style: { textAlign: "center", fontWeight: "700", background: st.reveal ? (changed ? COLORS.butter : COLORS.surface2) : COLORS.surface2 },
          text: st.reveal ? (changed ? "ĐỔI" : "giữ") : "?",
        }),
      ]);
    });
    host.appendChild(
      el("div", { style: { overflowX: "auto", marginTop: "10px" } }, [
        el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
          el("thead", {}, [el("tr", {}, ["Bit", "Các bit thấp hơn", `Có đều bằng ${lowerRule} không?`, "Bit này đổi?"].map((h) => el("th", { text: h })))]),
          el("tbody", {}, rows),
        ]),
      ]),
    );
    host.appendChild(
      el("div", { style: { textAlign: "center", marginTop: "10px" } }, [
        el("button", { class: "btn btn-outline btn-sm", text: st.reveal ? "Ẩn kết quả" : "Hiện kết quả", onclick: () => { st.reveal = !st.reveal; rerender(); } }),
      ]),
    );
    if (st.reveal) {
      host.appendChild(
        el("div", { class: "mono", style: { textAlign: "center", marginTop: "8px" }, html: `${stateStr(val, 4)} (${val}) ${down ? "−" : "+"} 1 = <strong>${stateStr(next, 4)}</strong> (${next})` }),
      );
      host.appendChild(
        el("div", { class: "small text-2", style: { textAlign: "center", marginTop: "4px" }, text: "Hàng nào có “đều bằng …” đúng thì đúng hàng đó đổi. Hai cột cuối luôn khớp nhau." }),
      );
    }
  }
  rerender();
  return card;
}

function modeBtn(text, active, onclick) {
  return el("button", { class: `btn btn-sm ${active ? "btn-primary" : "btn-outline"}`, text, onclick });
}

function bitChip(label, val, onclick) {
  return el("div", {
    style: {
      cursor: "pointer", userSelect: "none", textAlign: "center", padding: "6px 12px", minWidth: "42px",
      borderRadius: "10px", border: `2px solid ${val ? COLORS.logic1 : COLORS.logic0}`,
      background: val ? COLORS.logic1Bg : COLORS.logic0Bg,
    },
    onclick,
  }, [
    el("div", { class: "small text-2", text: label }),
    el("div", { class: "mono", style: { fontSize: "20px", fontWeight: "700" }, text: String(val) }),
  ]);
}

// Small truth table: C xor Q is "Q or not-Q" depending on C.
function xorSwitchCard() {
  const rows = [];
  for (const c of [0, 1]) {
    for (const q of [0, 1]) {
      rows.push(el("tr", {}, [
        cellBit(c), cellBit(q), cellBit(c ^ q, true),
        el("td", { class: "small", html: c === 0 ? "ra = Q (giữ nguyên)" : "ra = " + ov("Q") + " (đảo)" }),
      ]));
    }
  }
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, ["C", "Q", "C " + XOR + " Q", "Ý nghĩa"].map((h) => el("th", { text: h })))]),
      el("tbody", {}, rows),
    ]),
  ]);
}

function cellBit(v, out = false) {
  return el("td", {
    class: "mono",
    style: { textAlign: "center", fontWeight: out ? "700" : "400", background: v ? COLORS.logic1Bg : COLORS.logic0Bg },
    text: String(v),
  });
}

// Interactive picture of the T-logic of the up/down counter (XOR + AND chain), coloured by value.
function tLogicWidget() {
  const card = el("div", { class: "card" });
  const st = { c: 0, q: [1, 0, 1] }; // Q0, Q1, Q2 -> start at 0101 low bits
  const diagram = el("div", { style: { overflowX: "auto", maxWidth: "100%" } });
  const controls = el("div", { style: { display: "flex", gap: "8px", justifyContent: "center", alignItems: "center", flexWrap: "wrap", marginBottom: "10px" } });
  const note = el("div", { class: "small", style: { textAlign: "center", marginTop: "8px", color: COLORS.text2 } });
  card.append(controls, diagram, note);

  function rerender() {
    const { c, q } = st;
    const x = q.map((b) => c ^ b);
    const t = [1, x[0], x[0] & x[1], x[0] & x[1] & x[2]];
    controls.replaceChildren(
      el("span", { class: "small text-2", text: "C =" }),
      modeBtn("0 (lên)", c === 0, () => { st.c = 0; rerender(); }),
      modeBtn("1 (xuống)", c === 1, () => { st.c = 1; rerender(); }),
      el("span", { style: { width: "10px" } }),
      ...[2, 1, 0].map((i) => bitChip(Qs[i], q[i], () => { st.q[i] ^= 1; rerender(); })),
    );
    diagram.replaceChildren(tLogicSVG(c, q, x, t));
    const flips = t.map((v, i) => (v ? Qs[i] : null)).filter(Boolean);
    note.innerHTML =
      `T₃T₂T₁T₀ = <b class="mono">${t[3]}${t[2]}${t[1]}${t[0]}</b>. FF có T = 1 sẽ lật ở cạnh CK kế tiếp: <b>${flips.join(", ")}</b>` +
      (flips.length === 4 ? "" : " (Q₃ chỉ lật nếu T₃ = 1)") + ".";
  }
  rerender();
  return card;
}

function tLogicSVG(c, q, x, t) {
  const NS = "http://www.w3.org/2000/svg";
  const W = 560, H = 248;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Phần logic T của mạch đếm lên/xuống");
  svg.style.display = "block";
  svg.style.width = "100%";
  svg.style.maxWidth = `${W}px`;
  svg.style.minWidth = "420px";
  svg.style.margin = "0 auto";

  const WIRE = { colorOn: COLORS.logic1, colorOff: COLORS.logic0, width: 2.5 };
  const w = (pts, v) => drawWire(svg, pts, v, WIRE);
  const dot = (px, py, v) => {
    const d = document.createElementNS(NS, "circle");
    d.setAttribute("cx", px); d.setAttribute("cy", py); d.setAttribute("r", 3.5);
    d.setAttribute("fill", v ? COLORS.logic1 : COLORS.logic0);
    svg.appendChild(d);
  };
  const tx = (px, py, s, o = {}) => svgText(svg, px, py, s, { size: 12, ...o });

  const rows = [20, 95, 170]; // top y of the gates of row i (bit i)
  // C bus
  tx(24, 12, "C", { weight: "700" });
  w([{ x: 24, y: rows[0] + 8 }, { x: 24, y: rows[2] + 8 }], c);
  rows.forEach((ry, i) => {
    const g = drawGate(svg, "XOR", 110, ry);
    w([{ x: 24, y: g.inA.y }, g.inA], c);
    if (i > 0) dot(24, g.inA.y, c);
    w([{ x: 76, y: g.inB.y }, g.inB], q[i]);
    tx(70, g.inB.y + 4, Qs[i], { anchor: "end", fill: COLORS.text2, weight: "700" });
    tx(180, ry + 12, `C${XOR}${Qs[i]}`, { size: 11, fill: COLORS.text3 });
    rows[i] = { top: ry, xorOut: g.out };
  });

  // Row 0: x0 = T1 goes straight to the right; branch down to AND1.
  const r0 = rows[0].xorOut;
  w([r0, { x: 480, y: r0.y }], x[0]);
  dot(255, r0.y, x[0]);

  // AND1: inputs T1 (A) and x1 (B)
  const and1 = drawGate(svg, "AND", 300, rows[1].top);
  w([{ x: 255, y: r0.y }, { x: 255, y: and1.inA.y }, and1.inA], x[0]);
  const r1 = rows[1].xorOut;
  w([r1, { x: 235, y: r1.y }, { x: 235, y: and1.inB.y }, and1.inB], x[1]);
  w([and1.out, { x: 480, y: and1.out.y }], t[2]);
  dot(410, and1.out.y, t[2]);

  // AND2: inputs T2 (A) and x2 (B)
  const and2 = drawGate(svg, "AND", 300, rows[2].top);
  w([{ x: 410, y: and1.out.y }, { x: 410, y: 152 }, { x: 278, y: 152 }, { x: 278, y: and2.inA.y }, and2.inA], t[2]);
  const r2 = rows[2].xorOut;
  w([r2, { x: 235, y: r2.y }, { x: 235, y: and2.inB.y }, and2.inB], x[2]);
  w([and2.out, { x: 480, y: and2.out.y }], t[3]);

  // Output labels
  [[r0.y, "T₁", t[1]], [and1.out.y, "T₂", t[2]], [and2.out.y, "T₃", t[3]]].forEach(([yy, name, v]) => {
    tx(488, yy + 4, `${name} = ${v}`, { anchor: "start", weight: "700", fill: v ? COLORS.text : COLORS.text2 });
  });
  tx(W / 2, H - 6, "T₀ = 1 (không cần logic): FF₀ lật ở mọi xung.", { size: 11, fill: COLORS.text3 });
  return svg;
}

// ---------------------------------------------------------------------------
// Worked-example tables (values come from the simulator so they cannot drift)
// ---------------------------------------------------------------------------
function exTable(withC, rows) {
  const heads = ["Xung", ...(withC ? ["C"] : []), "Qₙ (Q₃Q₂Q₁Q₀)", "T₃ T₂ T₁ T₀", "FF lật", Qn1];
  return el("div", { style: { overflowX: "auto", marginTop: "6px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, heads.map((h) => el("th", { text: h })))]),
      el("tbody", {}, rows),
    ]),
  ]);
}

function buildRows(start, cs, firstPulse, withC) {
  const rows = [];
  let s = start;
  cs.forEach((c, idx) => {
    const r = syncStep(s, 4, UPDOWN_T(c), "T", { C: c });
    const t = r.inputs.map((o) => o.T);
    const flips = r.toggled.length ? r.toggled.map((i) => Qs[i]).join(", ") : "không";
    rows.push(el("tr", {}, [
      el("td", { class: "mono", style: { textAlign: "center" }, text: String(firstPulse + idx) }),
      ...(withC ? [el("td", { class: "mono", style: { textAlign: "center" }, text: String(c) })] : []),
      el("td", { class: "mono", style: { textAlign: "center" }, text: `${stateStr(s, 4)} (${s})` }),
      el("td", { class: "mono", style: { textAlign: "center", letterSpacing: "4px" }, text: `${t[3]} ${t[2]} ${t[1]} ${t[0]}` }),
      el("td", { class: "small", style: { textAlign: "center" }, text: flips }),
      el("td", { class: "mono", style: { textAlign: "center", fontWeight: "700", background: COLORS.successBg }, text: `${stateStr(r.next, 4)} (${r.next})` }),
    ]));
    s = r.next;
  });
  return rows;
}

// n pulses with a constant control value.
function stepTable(firstPulse, start, count, ctrlFn) {
  const cs = Array.from({ length: count }, () => ctrlFn().C);
  return exTable(false, buildRows(start, cs, firstPulse, false));
}

function mixedTable(start, cs) {
  return exTable(true, buildRows(start, cs, 1, true));
}

// Worked-example card: given, steps (each with the rule that justifies it), then answer in <details>.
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

// "Tự thử": question with a collapsed answer.
function revealTry(title, question, answer) {
  return el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
    el("strong", { text: title + ": " }),
    el("span", { html: question }),
    el("details", { style: { marginTop: "6px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Xem đáp án" }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: answer }),
    ]),
  ]);
}

// Equation panel: shows T1..T3 in full form and in the simplified form for the current C.
function eqPanel() {
  const node = el("div", { class: "card", style: { marginBottom: "10px" } });
  const head = el("div", { class: "small", style: { marginBottom: "6px" } });
  const body = el("div", { style: { overflowX: "auto" } });
  node.append(head, body);

  function update(C, state) {
    const q = qBits(state, 4);
    const x = q.map((b) => b ^ C);
    const t = [1, x[0], x[0] & x[1], x[0] & x[1] & x[2]];
    const down = C === 1;
    head.innerHTML = `<strong>C = ${C}</strong> (${down ? "đếm xuống" : "đếm lên"}). Trạng thái hiện tại Q₃Q₂Q₁Q₀ = <b class="mono">${stateStr(state, 4)}</b> = <b>${state}</b>. T₃T₂T₁T₀ = <b class="mono">${t[3]}${t[2]}${t[1]}${t[0]}</b>.`;
    const nm = (i) => (down ? ov(`Q${"₀₁₂"[i]}`) : `Q${"₀₁₂"[i]}`);
    const bit = (i) => String(x[i]); // value of Q (up) or Q-bar (down) for bit i
    const full = ["C " + XOR + " Q₀", "T₁·(C " + XOR + " Q₁)", "T₂·(C " + XOR + " Q₂)"];
    const simple = [nm(0), nm(1) + nm(0), nm(2) + nm(1) + nm(0)];
    const calc = [bit(0), `${bit(1)}·${bit(0)}`, `${bit(2)}·${bit(1)}·${bit(0)}`];
    const rows = [1, 2, 3].map((i) =>
      el("tr", {}, [
        el("td", { class: "mono", text: `T${"₀₁₂₃"[i]}` }),
        el("td", { class: "mono", html: full[i - 1] }),
        el("td", { class: "mono", style: { background: down ? COLORS.logic1Bg : COLORS.logic0Bg }, html: simple[i - 1] }),
        el("td", { class: "mono", text: `${calc[i - 1]} = ${t[i]}`, style: { fontWeight: "700", textAlign: "center" } }),
      ]));
    body.replaceChildren(
      el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
        el("thead", {}, [el("tr", {}, ["", "Phương trình đầy đủ", `Khi C = ${C}`, "Thay giá trị hiện tại"].map((h) => el("th", { text: h })))]),
        el("tbody", {}, rows),
      ]),
    );
  }
  return { node, update };
}
