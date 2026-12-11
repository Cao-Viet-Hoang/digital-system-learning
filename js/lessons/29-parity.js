// Lesson 29: Kiểm tra chẵn lẻ (Parity) — máy phát tạo bit kiểm tra, máy thu phát hiện lỗi.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { sub } from "../utils/mux.js";
import { drawGate, drawWire, drawPort } from "../utils/gates.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const ov = (t) => `<span style="text-decoration:overline">${t}</span>`;

export default {
  id: "parity",
  order: 29,
  title: "Kiểm tra chẵn lẻ (Parity)",
  subtitle: "Thêm một bit để phát hiện lỗi khi truyền dữ liệu.",
  objective:
    "Giải thích vai trò của bit kiểm tra chẵn lẻ; tính bit parity chẵn/lẻ cho một nhóm dữ liệu; thiết kế mạch tạo bit kiểm tra chẵn ở máy phát và mạch kiểm tra ở máy thu bằng cổng XOR; nhận biết loại lỗi mà parity phát hiện được và không phát hiện được.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Bài toán trực quan =====
  container.appendChild(
    section(
      "Vì sao cần kiểm tra chẵn lẻ?",
      p(
        "Máy tính gửi dữ liệu tới máy in hoặc modem qua dây cáp. Trên đường đi, nhiễu điện có thể làm <strong>một bit bị lật</strong> (0 thành 1 hoặc 1 thành 0). Máy in nhận được dữ liệu sai mà không hề biết — và in ra ký tự sai.",
      ),
      p(
        "<strong>Câu hỏi:</strong> làm sao để máy nhận <em>tự phát hiện</em> được dữ liệu đã bị hỏng, mà chỉ tốn thêm rất ít?",
      ),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Ý tưởng: " }),
        el("span", { html: "trước khi gửi, máy phát gắn thêm <strong>1 bit</strong> vào dữ liệu sao cho <strong>tổng số bit 1 luôn là số chẵn</strong>. Máy thu đếm lại số bit 1: nếu ra số <em>lẻ</em> thì chắc chắn có lỗi. Bit gắn thêm đó gọi là <strong>bit kiểm tra chẵn lẻ (parity bit)</strong>." }),
      ]),
      p("Giống như một nhóm bạn luôn đi theo <em>cặp</em>: nếu đếm lại thấy số người lẻ thì biết ngay có người bị lạc."),
      p("Dữ liệu có thể truyền <strong>nối tiếp</strong> (từng bit lần lượt trên một dây, ví dụ máy tính → modem) hoặc <strong>song song</strong> (mỗi bit một dây, cùng lúc, ví dụ máy tính → máy in). Cách kiểm tra chẵn lẻ dùng được cho cả hai. Trong bài, ta khảo sát hệ truyền <strong>song song 4 bit dữ liệu D₃…D₀ + 1 bit kiểm tra P</strong>, dùng kiểm tra chẵn."),
    ),
  );

  // ===== 2. Khái niệm =====
  container.appendChild(
    section(
      "Parity chẵn và parity lẻ",
      p("Có hai quy ước, máy phát và máy thu phải thống nhất dùng chung một quy ước:"),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
          el("h3", { text: "Parity chẵn (even parity)", style: { marginTop: 0 } }),
          el("p", { html: "Chọn P sao cho <strong>tổng số bit 1</strong> (dữ liệu + P) là <strong>chẵn</strong>." }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "Dữ liệu có số bit 1 lẻ ⇒ P = 1. Dữ liệu có số bit 1 chẵn ⇒ P = 0." }),
        ]),
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("h3", { text: "Parity lẻ (odd parity)", style: { marginTop: 0 } }),
          el("p", { html: "Chọn P sao cho <strong>tổng số bit 1</strong> (dữ liệu + P) là <strong>lẻ</strong>." }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "Luôn ngược với parity chẵn: P<sub>lẻ</sub> = " + ov("P<sub>chẵn</sub>") + "." }),
        ]),
      ]),
      p("<strong>Ví dụ</strong> với dữ liệu 4 bit:"),
      parityExamplesTable(),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Liên hệ với cổng XOR: " }),
        el("span", { html: "XOR của nhiều bit cho ra <strong>1 khi số bit 1 là lẻ</strong>, ra 0 khi số bit 1 là chẵn. Đó chính xác là bit parity chẵn! Vì vậy:" }),
        el("div", { class: "mono", style: { textAlign: "center", fontSize: "17px", marginTop: "8px" }, html: "P<sub>chẵn</sub> = D₃ ⊕ D₂ ⊕ D₁ ⊕ D₀" }),
        el("div", { class: "small", style: { textAlign: "center", marginTop: "6px" }, html: "Nếu dùng parity lẻ thì đảo kết quả — thay cổng XOR cuối cùng bằng cổng <strong>XNOR</strong>." }),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Hay nhầm: " }),
        el("span", { html: "“parity chẵn” <em>không</em> có nghĩa là P = 0. Chữ “chẵn” nói về <strong>tổng số bit 1 sau khi đã thêm P</strong>. Dữ liệu 0111 dùng parity chẵn thì P = 1." }),
      ]),
    ),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 1: Tìm P chẵn và P lẻ cho dữ liệu 0100", {
      given: "Dữ liệu D₃D₂D₁D₀ = 0100. Tìm bit P để khung gửi đi có parity chẵn, rồi parity lẻ.",
      steps: [
        ["Đếm số bit 1 của dữ liệu: 0100 chỉ có một bit 1 ⇒ số bit 1 là <strong>lẻ</strong>.", "Quy ước parity dựa trên tổng số bit 1, nên việc đầu tiên là đếm số bit 1 của dữ liệu."],
        ["Parity chẵn: cần tổng (dữ liệu + P) chẵn. Đang là 1 (lẻ) nên phải thêm 1 ⇒ P<sub>chẵn</sub> = 1.", "Thêm bit 1 làm tổng thành 2 (chẵn); thêm bit 0 thì tổng vẫn là 1 (lẻ) nên không đạt yêu cầu."],
        ["Parity lẻ: cần tổng lẻ. Tổng hiện tại đã lẻ nên không thêm bit 1 ⇒ P<sub>lẻ</sub> = 0.", "P<sub>lẻ</sub> luôn đảo của P<sub>chẵn</sub>: đảo của 1 là 0."],
      ],
      result: "Khung parity chẵn: <span class='mono'>0100 1</span>. Khung parity lẻ: <span class='mono'>0100 0</span>.",
      check: "Đếm lại tổng số bit 1: khung 01001 có 2 bit 1 (chẵn ✔); khung 01000 có 1 bit 1 (lẻ ✔).",
      mistake: "Viết P<sub>chẵn</sub> = 0 vì nghĩ “chẵn là 0” cho khung 01000: tổng số bit 1 là 1, lẻ, nên khung này <em>không</em> có parity chẵn.",
    }),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 2: Dùng XOR để tính P (và đảo bằng XNOR cho parity lẻ)", {
      given: "Dữ liệu D₃D₂D₁D₀ = 0011. Tính P<sub>chẵn</sub> bằng phép XOR, rồi suy ra P<sub>lẻ</sub>.",
      steps: [
        ["Ghép cặp thứ nhất: D₃ ⊕ D₂ = 0 ⊕ 0 = 0.", "XOR của hai bit bằng 0 khi chúng giống nhau (số bit 1 là chẵn: 0 hoặc 2)."],
        ["Ghép cặp thứ hai: D₁ ⊕ D₀ = 1 ⊕ 1 = 0.", "Hai bit 1 giống nhau nên XOR bằng 0; vẫn là số bit 1 chẵn."],
        ["P<sub>chẵn</sub> = 0 ⊕ 0 = 0.", "XOR có tính kết hợp nên ghép cặp hay gộp lần lượt đều cho cùng kết quả."],
        ["P<sub>lẻ</sub>: thay cổng XOR cuối bằng XNOR ⇒ XNOR(0, 0) = 1.", "XNOR là đảo của XOR, và P<sub>lẻ</sub> là đảo của P<sub>chẵn</sub>."],
      ],
      result: "P<sub>chẵn</sub> = 0 (khung 0011 0); P<sub>lẻ</sub> = 1 (khung 0011 1).",
      check: "0011 có hai bit 1 (chẵn). Khung 00110 có 2 bit 1 (chẵn ✔); khung 00111 có 3 bit 1 (lẻ ✔).",
      mistake: "Nhầm XOR với OR: 1 OR 1 = 1 nhưng 1 ⊕ 1 = 0. Nếu dùng OR thì ra P = 1 cho dữ liệu 0011, khung 00111 có 3 bit 1 (lẻ) là sai với parity chẵn.",
    }),
  );

  // ===== 3. Máy phát =====
  container.appendChild(
    section(
      "Máy phát (máy tính) tạo bit kiểm tra chẵn",
      p(
        "<strong>Bài toán:</strong> thiết kế mạch nhận dữ liệu 4 bit D₃D₂D₁D₀ và tạo ra bit parity chẵn P. Sau đó máy tính gửi đi cả 5 bit <span class='mono'>D₃D₂D₁D₀P</span>.",
      ),
      el("h3", { text: "Bước 1 — Bảng chân trị" }),
      p("Với mỗi tổ hợp, đếm số bit 1 của dữ liệu. Lẻ ⇒ P = 1; chẵn ⇒ P = 0."),
      generatorTable(),
      el("h3", { text: "Bước 2 — Thử rút gọn bằng bìa Karnaugh" }),
      parityKmap(),
      p("Các ô 1 xếp thành <strong>hình bàn cờ</strong>: không có hai ô 1 nào kề nhau, nên <em>không gom được nhóm nào</em>. Nếu viết dạng tổng các tích sẽ cần 8 cổng AND 4 ngõ vào — rất tốn. Đây là dấu hiệu quen thuộc của hàm XOR."),
      el("h3", { text: "Bước 3 — Dùng cổng XOR" }),
      p("Vì XOR có tính kết hợp, ta ghép từng cặp: <span class='mono'>P = (D₃ ⊕ D₂) ⊕ (D₁ ⊕ D₀)</span>. Chỉ cần <strong>3 cổng XOR 2 ngõ vào</strong>."),
      p("<strong>Thử nghiệm:</strong> bấm vào D₃…D₀ để đổi giá trị và theo dõi tín hiệu qua từng cổng XOR (dây cam = 1, dây xanh = 0)."),
      xorTreeWidget(false),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ từng bước: dữ liệu 1011", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "Cổng XOR thứ nhất: D₃ ⊕ D₂ = 1 ⊕ 0 = 1. <span class='small text-3'>(Hai bit khác nhau nên XOR bằng 1.)</span>" }),
          el("li", { html: "Cổng XOR thứ hai: D₁ ⊕ D₀ = 1 ⊕ 1 = 0. <span class='small text-3'>(Hai bit giống nhau nên XOR bằng 0.)</span>" }),
          el("li", { html: "Cổng XOR thứ ba: P = 1 ⊕ 0 = <strong>1</strong>. <span class='small text-3'>(Gộp kết quả hai cặp, vì XOR có tính kết hợp.)</span>" }),
          el("li", { html: "Kiểm tra bằng cách đếm: 1011 có ba bit 1 (lẻ) ⇒ cần P = 1 để tổng thành 4 (chẵn). ✔ Máy tính gửi đi <span class='mono'>1011 1</span>." }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Tự thử:</strong> tính P cho dữ liệu 0110 trước, rồi kiểm tra trên mô phỏng." }),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Mở rộng cho mã ASCII 7 bit: " }),
        el("span", { html: "máy tính thường gửi ký tự ASCII 7 bit + 1 bit parity = 8 bit (1 byte). Mạch tạo parity chỉ cần thêm cổng XOR: n bit dữ liệu cần <strong>n − 1</strong> cổng XOR 2 ngõ vào (7 bit ⇒ 6 cổng). Ví dụ chữ <span class='mono'>'C' = 1000011</span> có ba bit 1 ⇒ P<sub>chẵn</sub> = 1." }),
      ]),
    ),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 3: Mạch 3 cổng XOR với dữ liệu 1000", {
      given: "Dữ liệu D₃D₂D₁D₀ = 1000. Cho biết ngõ ra của từng cổng XOR trong mạch 3 cổng và bit P.",
      steps: [
        ["Cổng XOR thứ nhất: D₃ ⊕ D₂ = 1 ⊕ 0 = 1.", "Hai bit khác nhau ⇒ XOR bằng 1."],
        ["Cổng XOR thứ hai: D₁ ⊕ D₀ = 0 ⊕ 0 = 0.", "Hai bit giống nhau ⇒ XOR bằng 0."],
        ["Cổng XOR thứ ba: P = 1 ⊕ 0 = 1.", "Hai bit khác nhau ⇒ XOR bằng 1."],
      ],
      result: "P = 1, khung gửi đi <span class='mono'>1000 1</span>.",
      check: "1000 có 1 bit 1 (lẻ) nên cần thêm bit 1: P = 1, khung có 2 bit 1 (chẵn ✔). Đối chiếu hàng 1000 của bảng chân trị: P = 1 ✔.",
      mistake: "Cho rằng chỉ có một bit 1 thì “gần như không có gì” nên P = 0. Điều quyết định là số bit 1 chẵn hay lẻ: một bit 1 là lẻ nên P phải bằng 1.",
    }),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 4: Mở rộng cho ký tự ASCII 7 bit", {
      given: "Ký tự <span class='mono'>'A'</span> có mã ASCII 7 bit là 1000001 (D₆ là bit cao nhất, D₀ là bit thấp nhất). Tìm P<sub>chẵn</sub> và số cổng XOR cần dùng.",
      steps: [
        ["Ghép cặp: D₆ ⊕ D₅ = 1 ⊕ 0 = 1; D₄ ⊕ D₃ = 0 ⊕ 0 = 0; D₂ ⊕ D₁ = 0 ⊕ 0 = 0; D₀ = 1 đi tiếp.", "7 bit là số lẻ nên còn dư một bit chưa có cặp, ta đưa thẳng nó xuống tầng sau."],
        ["Tầng hai: 1 ⊕ 0 = 1 và 0 ⊕ 1 = 1.", "Mỗi cổng XOR gộp hai tín hiệu thành một."],
        ["Tầng ba: 1 ⊕ 1 = 0 ⇒ P<sub>chẵn</sub> = 0.", "Gộp nốt hai tín hiệu cuối cùng thành P."],
        ["Đếm cổng: tầng một 3 cổng, tầng hai 2 cổng, tầng ba 1 cổng ⇒ 6 cổng.", "Mỗi cổng giảm số tín hiệu đi 1; từ 7 tín hiệu về 1 tín hiệu cần 7 − 1 = 6 cổng."],
      ],
      result: "P<sub>chẵn</sub> = 0, khung 8 bit gửi đi: <span class='mono'>1000001 0</span>; dùng 6 cổng XOR.",
      check: "1000001 có hai bit 1 (chẵn) nên P = 0 ✔. Với 'C' = 1000011 (ba bit 1) thì P = 1, khác với 'A'.",
      mistake: "Đếm 7 cổng XOR vì có 7 bit. Số cổng là n − 1 = 6, không phải n.",
    }),
  );

  // ===== 4. Máy thu =====
  container.appendChild(
    section(
      "Máy thu (modem hoặc máy in) kiểm tra bit chẵn lẻ",
      p(
        "Máy thu nhận được 5 bit <span class='mono'>D₃D₂D₁D₀P</span>. Nó phải trả lời: <em>dữ liệu có bị lỗi không?</em> và báo kết quả bằng <strong>tín hiệu báo lỗi E (error)</strong> gửi ngược về máy tính. Có hai cách nhìn, cho cùng một mạch:",
      ),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
          el("h3", { text: "Cách 1: tạo lại rồi so sánh", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "Máy thu dùng <strong>đúng mạch tạo parity như máy phát</strong> để tính P′ từ 4 bit dữ liệu nhận được, rồi so sánh P′ với bit P nhận được bằng một cổng XOR:" }),
          el("div", { class: "mono", style: { textAlign: "center" }, html: "E = P′ ⊕ P" }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "P′ và P khác nhau ⇒ E = 1 ⇒ có lỗi." }),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("h3", { text: "Cách 2: đếm cả 5 bit", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "Với parity chẵn, tổng số bit 1 của cả 5 bit phải chẵn. XOR cả 5 bit:" }),
          el("div", { class: "mono", style: { textAlign: "center" }, html: "E = D₃ ⊕ D₂ ⊕ D₁ ⊕ D₀ ⊕ P" }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "Số bit 1 lẻ ⇒ E = 1 ⇒ có lỗi." }),
        ]),
      ]),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", marginTop: "10px", lineHeight: "1.9" } }, [
        el("div", { html: "<strong>E = 0</strong> ⇒ không phát hiện lỗi, nhận dữ liệu" }),
        el("div", { html: "<strong>E = 1</strong> ⇒ phát hiện lỗi; tín hiệu E được gửi ngược về máy tính để yêu cầu gửi lại" }),
      ]),
      p("Ghép từng cặp như ở máy phát, ta có phương trình của mạch thu:"),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", fontSize: "17px" } }, [
        el("div", { html: "E = (D₁ ⊕ D₀) ⊕ (D₃ ⊕ D₂) ⊕ P" }),
      ]),
      p("Không cần lập bảng chân trị 32 hàng: hàm có quy luật rõ ràng (đếm chẵn lẻ) nên viết ngay được phương trình. Mạch máy thu = mạch máy phát (3 cổng XOR tạo P′) + <strong>1 cổng XOR</strong> nữa để so sánh với P — tổng cộng 4 cổng XOR. Bấm các bit nhận được để thử:"),
      xorTreeWidget(true),
      el("h3", { text: "Các tình huống khi truyền 1011 1" }),
      p("Máy phát gửi <span class='mono'>10111</span> (dữ liệu 1011, P = 1). Xem điều gì xảy ra ở máy thu:"),
      receiverCasesTable(),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Chú ý hàng thứ tư: " }),
        el("span", { html: "khi <strong>hai</strong> bit cùng bị lật, số bit 1 vẫn chẵn ⇒ E = 0 ⇒ máy thu <em>tưởng</em> dữ liệu đúng. Parity chỉ phát hiện được số bit lỗi <strong>lẻ</strong> (1, 3, 5…)." }),
      ]),
    ),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 5: Máy thu phát hiện lỗi 1 bit", {
      given: "Máy phát có dữ liệu 0101, P chẵn = 0, gửi khung <span class='mono'>01010</span>. Trên đường truyền, D₂ bị lật nên máy thu nhận <span class='mono'>00010</span> (D₃D₂D₁D₀P). Máy thu cho kết luận gì?",
      steps: [
        ["Cách 1 — tạo lại P′ từ 4 bit dữ liệu nhận được 0001: P′ = 0 ⊕ 0 ⊕ 0 ⊕ 1 = 1.", "Máy thu dùng đúng mạch của máy phát, nên P′ là bit parity mà dữ liệu <em>nhận được</em> đáng lẽ phải có."],
        ["So sánh với P nhận được = 0: E = P′ ⊕ P = 1 ⊕ 0 = 1.", "XOR của hai bit bằng 1 khi chúng khác nhau, tức là P′ và P không khớp."],
        ["Cách 2 — XOR cả 5 bit: 0 ⊕ 0 ⊕ 0 ⊕ 1 ⊕ 0 = 1.", "Cách 2 chính là cách 1 viết gọn: P′ ⊕ P = (D₃ ⊕ D₂ ⊕ D₁ ⊕ D₀) ⊕ P."],
      ],
      result: "E = 1 ⇒ máy thu phát hiện lỗi và yêu cầu gửi lại.",
      check: "Khung 00010 có đúng 1 bit 1 (lẻ) ⇒ vi phạm parity chẵn ⇒ có lỗi ✔. Hai cách cho cùng E = 1.",
      mistake: "Chỉ đếm 4 bit dữ liệu 0001 (1 bit 1) mà không xét P: máy thu không có gì để so sánh nên không kết luận được.",
    }),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 6: Lỗi 2 bit lọt qua máy thu", {
      given: "Vẫn khung gửi <span class='mono'>01010</span> (dữ liệu 0101). Lần này D₃ và P cùng bị lật nên máy thu nhận <span class='mono'>11011</span>. Máy thu báo gì? Dữ liệu nhận được có đúng không?",
      steps: [
        ["Tạo lại P′ từ 4 bit dữ liệu nhận được 1101: P′ = 1 ⊕ 1 ⊕ 0 ⊕ 1 = 1.", "Dùng cùng mạch XOR như ở máy phát."],
        ["Bit P nhận được là 1 (đã bị lật từ 0). E = P′ ⊕ P = 1 ⊕ 1 = 0.", "P′ và P giống nhau nên XOR bằng 0."],
        ["Kết luận của máy thu: E = 0 ⇒ không phát hiện lỗi.", "Máy thu chỉ biết số bit 1 của khung nhận được; khung 11011 có 4 bit 1 (chẵn) nên trông hợp lệ."],
      ],
      result: "E = 0, máy thu nhận dữ liệu 1101, nhưng dữ liệu gửi đi là 0101: <strong>lỗi đã lọt qua</strong>.",
      check: "Lật 2 bit làm số bit 1 đổi lượng chẵn: 2 bit 1 ban đầu (01010) thành 4 bit 1 (11011), vẫn chẵn. So sánh khung gửi và khung nhận (khác nhau ở 2 vị trí) xác nhận có lỗi thật.",
      mistake: "Kết luận “E = 0 nên dữ liệu chắc chắn đúng”. E = 0 chỉ có nghĩa là không phát hiện lỗi.",
    }),
  );

  // ===== 5. Mô phỏng toàn hệ thống =====
  container.appendChild(
    section(
      "Mô phỏng: máy phát → đường truyền → máy thu",
      p("Đặt dữ liệu ở máy phát. Trên đường truyền, <strong>bấm vào một bit để giả lập nhiễu làm lật bit đó</strong>. Hãy dự đoán máy thu sẽ báo gì trước khi nhìn kết quả. Thử lật 1 bit, rồi 2 bit, rồi 3 bit."),
      systemWidget(),
    ),
  );

  // ===== 6. Ưu điểm và hạn chế =====
  container.appendChild(
    section(
      "Ưu điểm và hạn chế của parity",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-mint" }, [
          el("h3", { text: "Ưu điểm", style: { marginTop: 0 } }),
          el("ul", { style: { lineHeight: "1.8" } }, [
            el("li", { html: "Chỉ tốn thêm <strong>1 bit</strong> cho mỗi nhóm dữ liệu." }),
            el("li", { html: "Mạch rất đơn giản: chỉ gồm cổng XOR." }),
            el("li", { html: "Phát hiện chắc chắn mọi lỗi <strong>1 bit</strong> — loại lỗi hay gặp nhất." }),
          ]),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "Hạn chế", style: { marginTop: 0 } }),
          el("ul", { style: { lineHeight: "1.8" } }, [
            el("li", { html: "<strong>Không phát hiện</strong> lỗi 2 bit (hoặc số bit lỗi chẵn)." }),
            el("li", { html: "Biết <em>có</em> lỗi nhưng <strong>không biết bit nào</strong> sai." }),
            el("li", { html: "Không tự sửa lỗi — chỉ có thể yêu cầu gửi lại." }),
          ]),
        ]),
      ]),
      p("Các mã phức tạp hơn (như mã Hamming) dùng nhiều bit parity đặt khéo léo để <em>chỉ ra đúng bit sai</em> và tự sửa — nhưng ý tưởng nền tảng vẫn là parity bạn vừa học."),
    ),
  );

  // ===== 7. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❶ Nghĩ “parity chẵn” là P = 0", style: { marginTop: 0 } }),
          el("p", { html: "“Chẵn” nói về <strong>tổng số bit 1 sau khi thêm P</strong>. Dữ liệu có số bit 1 lẻ thì P chẵn = 1." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❷ Quên đếm bit P ở máy thu", style: { marginTop: 0 } }),
          el("p", { html: "Máy thu phải xét <strong>cả 5 bit</strong> (dữ liệu + P), hoặc so P′ với P. Chỉ đếm 4 bit dữ liệu thì không biết có lỗi hay không." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❸ Hai đầu dùng khác quy ước", style: { marginTop: 0 } }),
          el("p", { html: "Máy phát dùng parity chẵn mà máy thu kiểm tra parity lẻ thì mọi khung đều bị báo lỗi. Hai bên phải thống nhất trước." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❹ Tin rằng E = 0 là chắc chắn đúng", style: { marginTop: 0 } }),
          el("p", { html: "E = 0 chỉ có nghĩa là “<em>không phát hiện</em> lỗi”. Nếu 2 bit cùng lật, lỗi vẫn lọt qua." }),
        ]),
      ]),
    ),
  );

  // ===== 8. Quiz =====
  container.appendChild(
    quizSection("parity", [
      {
        prompt: "Dữ liệu 1101 dùng parity chẵn. Bit P bằng bao nhiêu?",
        options: [{ label: "0" }, { label: "1" }],
        answer: 1,
        hint: "Đếm số bit 1 trong 1101.",
        explanation: "1101 có ba bit 1 (lẻ) ⇒ P = 1 để tổng thành 4 (chẵn).",
      },
      {
        prompt: "Dữ liệu 1001 dùng parity lẻ. Bit P bằng bao nhiêu?",
        options: [{ label: "0" }, { label: "1" }],
        answer: 1,
        hint: "Parity lẻ: tổng số bit 1 phải lẻ.",
        explanation: "1001 có hai bit 1 (chẵn) ⇒ cần P = 1 để tổng thành 3 (lẻ).",
      },
      {
        prompt: "Cổng logic nào được dùng để tạo bit parity?",
        options: [{ label: "AND" }, { label: "OR" }, { label: "XOR" }, { label: "NAND" }],
        answer: 2,
        hint: "Cổng nào cho ra 1 khi số bit 1 là lẻ?",
        explanation: "XOR nhiều ngõ vào = 1 khi số bit 1 lẻ — đúng bằng bit parity chẵn.",
      },
      {
        prompt: "Máy thu (parity chẵn) nhận được 10010. Kết luận?",
        options: [
          { label: "Không phát hiện lỗi" },
          { label: "Phát hiện lỗi" },
          { label: "Biết chính xác bit D₁ bị sai" },
        ],
        answer: 0,
        hint: "Đếm số bit 1 của cả 5 bit.",
        explanation: "10010 có hai bit 1 (chẵn) ⇒ E = 0 ⇒ không phát hiện lỗi.",
      },
      {
        prompt: "Trường hợp nào parity KHÔNG phát hiện được?",
        options: [
          { label: "Lật 1 bit dữ liệu" },
          { label: "Lật chính bit P" },
          { label: "Lật 2 bit bất kỳ" },
          { label: "Lật 3 bit bất kỳ" },
        ],
        answer: 2,
        hint: "Lật 2 bit thì tính chẵn/lẻ của tổng số bit 1 có đổi không?",
        explanation: "Lật 2 bit làm số bit 1 thay đổi một lượng chẵn (−2, 0 hoặc +2) nên tính chẵn lẻ giữ nguyên ⇒ E = 0.",
      },
      {
        prompt: "Mạch tạo parity cho dữ liệu 8 bit cần ít nhất bao nhiêu cổng XOR 2 ngõ vào?",
        options: [{ label: "4" }, { label: "7" }, { label: "8" }, { label: "16" }],
        answer: 1,
        hint: "Mỗi cổng XOR 2 ngõ vào “gộp” 2 tín hiệu thành 1.",
        explanation: "Gộp 8 tín hiệu thành 1 cần giảm 7 lần ⇒ 7 cổng XOR (n − 1).",
      },
    ]),
  );

  // ===== 9. Bài tập tự luyện =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý / đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "Tính bit parity chẵn và parity lẻ cho các dữ liệu: a) 0000, b) 0111, c) 1111.",
        ["Đếm số bit 1 của từng dữ liệu. P<sub>lẻ</sub> luôn là đảo của P<sub>chẵn</sub>."],
        "a) 0 bit 1 (chẵn): P<sub>chẵn</sub> = 0, P<sub>lẻ</sub> = 1. b) 3 bit 1: P<sub>chẵn</sub> = 1, P<sub>lẻ</sub> = 0. c) 4 bit 1: P<sub>chẵn</sub> = 0, P<sub>lẻ</sub> = 1.",
      ),
      exercise(
        "Bài 2 (cơ bản)",
        "Dùng mạch 3 cổng XOR, tính P<sub>chẵn</sub> cho dữ liệu 0110. Ghi giá trị ngõ ra của từng cổng.",
        ["Cổng 1: D₃ ⊕ D₂. Cổng 2: D₁ ⊕ D₀. Cổng 3: XOR hai kết quả trên."],
        "D₃ ⊕ D₂ = 0 ⊕ 1 = 1; D₁ ⊕ D₀ = 1 ⊕ 0 = 1; P = 1 ⊕ 1 = 0. Kiểm tra: 0110 có hai bit 1 (chẵn) ⇒ P = 0 ✔.",
      ),
      exercise(
        "Bài 3 (máy thu)",
        "Hệ thống dùng parity chẵn, khung 5 bit D₃D₂D₁D₀P. Máy thu nhận được: a) 11000, b) 01101, c) 11111. Khung nào bị phát hiện lỗi?",
        ["Tính E = XOR cả 5 bit, tức là kiểm tra số bit 1 chẵn hay lẻ."],
        "a) 2 bit 1 ⇒ E = 0, không phát hiện lỗi. b) 3 bit 1 ⇒ E = 1, có lỗi. c) 5 bit 1 ⇒ E = 1, có lỗi.",
      ),
      exercise(
        "Bài 4 (thiết kế)",
        "Viết biểu thức và cho biết số cổng XOR 2 ngõ vào cần thiết để: a) máy phát tạo parity chẵn cho mã ASCII 7 bit; b) máy thu kiểm tra khung 8 bit đó.",
        ["Máy phát: XOR 7 bit dữ liệu.", "Máy thu: XOR cả 8 bit (7 dữ liệu + P)."],
        "a) P = D₆ ⊕ D₅ ⊕ … ⊕ D₀ ⇒ 6 cổng XOR. b) E = D₆ ⊕ … ⊕ D₀ ⊕ P ⇒ 7 cổng XOR (mạch máy phát + 1 cổng so sánh).",
      ),
      exercise(
        "Bài 5 (giải thích bằng lời)",
        "Một bạn nói: “Máy thu báo E = 0 nghĩa là dữ liệu chắc chắn đúng.” Bạn ấy đúng hay sai? Hãy giải thích và cho một ví dụ cụ thể với khung gửi đi là 10111.",
        ["Lật 1 bit thì số bit 1 thay đổi bao nhiêu? Lật 2 bit thì sao?", "Thử lật D₃ và D₀ của 10111."],
        "Sai. Mỗi lần lật 1 bit, số bit 1 tăng hoặc giảm 1 ⇒ tính chẵn lẻ đổi. Lật 2 bit thì tính chẵn lẻ đổi hai lần ⇒ trở lại như cũ. Ví dụ 10111 → lật D₃ và D₀ → 00101: có 2 bit 1 (chẵn) ⇒ E = 0 nhưng dữ liệu đã sai (0010 thay vì 1011). E = 0 chỉ nghĩa là “không phát hiện lỗi”.",
      ),
    ),
  );

  // ===== 10. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>Bit parity</strong> là 1 bit gắn thêm vào dữ liệu để máy thu phát hiện lỗi truyền.",
        "Parity chẵn: tổng số bit 1 (gồm cả P) là chẵn ⇒ <span class='mono'>P = D₃ ⊕ D₂ ⊕ D₁ ⊕ D₀</span>. Parity lẻ: P là đảo của parity chẵn.",
        "<strong>Máy phát</strong>: n bit dữ liệu cần n − 1 cổng XOR để tạo P. <strong>Máy thu</strong>: tạo lại P′ rồi XOR với P (hoặc XOR cả khung) ⇒ tín hiệu báo lỗi E = 1 là có lỗi.",
        "Parity phát hiện mọi lỗi với số bit lẻ, <strong>không</strong> phát hiện lỗi 2 bit, và không chỉ ra được bit nào sai.",
        "Cổng XOR là “máy đếm chẵn lẻ” — bạn sẽ gặp lại nó trong các mạch số học như bộ cộng nhị phân.",
      ]),
    ),
  );
}

// ============================================================================
// Helpers
// ============================================================================
const ones = (bits) => bits.reduce((a, b) => a + b, 0);
const xorAll = (bits) => bits.reduce((a, b) => a ^ b, 0);

function bitCell(v, extra = {}) {
  return el("td", {
    class: "mono",
    style: { textAlign: "center", background: v === 1 ? COLORS.logic1Bg : COLORS.logic0Bg, ...extra },
    text: String(v),
  });
}

function parityExamplesTable() {
  const data = [[1, 0, 1, 0], [1, 1, 1, 0], [0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 1]];
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, ["Dữ liệu", "Số bit 1", "P chẵn", "Khung gửi (chẵn)", "P lẻ", "Khung gửi (lẻ)"].map((h) => el("th", { text: h })))]),
      el("tbody", {}, data.map((d) => {
        const n = ones(d), pe = n % 2, po = pe ^ 1;
        const s = d.join("");
        return el("tr", {}, [
          el("td", { class: "mono", style: { textAlign: "center" }, text: s }),
          el("td", { class: "mono", style: { textAlign: "center" }, text: `${n} (${n % 2 ? "lẻ" : "chẵn"})` }),
          bitCell(pe, { fontWeight: "700" }),
          el("td", { class: "mono", style: { textAlign: "center" }, html: `${s} <strong>${pe}</strong>` }),
          bitCell(po, { fontWeight: "700" }),
          el("td", { class: "mono", style: { textAlign: "center" }, html: `${s} <strong>${po}</strong>` }),
        ]);
      })),
    ]),
  ]);
}

function generatorTable() {
  const rows = [];
  for (let i = 0; i < 16; i++) {
    const d = [3, 2, 1, 0].map((k) => (i >> k) & 1);
    const n = ones(d);
    rows.push(el("tr", {}, [
      ...d.map((b) => bitCell(b)),
      el("td", { class: "mono small", style: { textAlign: "center", color: COLORS.text2 }, text: String(n) }),
      el("td", { class: "mono", style: { textAlign: "center", fontWeight: "700", background: n % 2 ? COLORS.successBg : COLORS.surface2 }, text: String(n % 2) }),
    ]));
  }
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "13px" } }, [
      el("thead", {}, [el("tr", {}, ["D₃", "D₂", "D₁", "D₀", "Số bit 1", "P (chẵn)"].map((h) => el("th", { text: h })))]),
      el("tbody", {}, rows),
    ]),
  ]);
}

function parityKmap() {
  const gray = [0, 1, 3, 2];
  const lab = ["00", "01", "11", "10"];
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("div", { class: "small text-2", style: { textAlign: "center", marginBottom: "6px" }, text: "Bìa K của P (hàng D₃D₂, cột D₁D₀)" }),
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto" } }, [
      el("thead", {}, [el("tr", {}, [
        el("th", { class: "mono small", html: "D₃D₂ \\ D₁D₀" }),
        ...lab.map((t) => el("th", { class: "mono", text: t })),
      ])]),
      el("tbody", {}, gray.map((r, ri) => el("tr", {}, [
        el("th", { class: "mono", text: lab[ri] }),
        ...gray.map((c) => {
          const v = (ones([(r >> 1) & 1, r & 1, (c >> 1) & 1, c & 1])) % 2;
          return el("td", {
            class: "mono",
            style: { textAlign: "center", minWidth: "44px", fontWeight: v ? "700" : "400", background: v ? COLORS.peach : COLORS.surface, color: v ? COLORS.text : COLORS.text3 },
            text: String(v),
          });
        }),
      ]))),
    ]),
  ]);
}

function receiverCasesTable() {
  const sent = [1, 0, 1, 1, 1];
  const cases = [
    { flip: [], desc: "Truyền đúng" },
    { flip: [2], desc: "Lật D₁" },
    { flip: [4], desc: "Lật chính bit P" },
    { flip: [0, 3], desc: "Lật D₃ và D₀" },
    { flip: [0, 1, 2], desc: "Lật D₃, D₂, D₁" },
  ];
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, ["Tình huống", "Khung nhận D₃D₂D₁D₀P", "Số bit 1", "E", "Máy thu kết luận"].map((h) => el("th", { text: h })))]),
      el("tbody", {}, cases.map((cs) => {
        const recv = sent.map((b, i) => (cs.flip.includes(i) ? b ^ 1 : b));
        const n = ones(recv), c = n % 2;
        const realError = cs.flip.length > 0;
        const verdict = c
          ? "Phát hiện lỗi ✔"
          : realError ? "Không phát hiện — lỗi lọt qua ✘" : "Không có lỗi ✔";
        return el("tr", {}, [
          el("td", { text: cs.desc }),
          el("td", { class: "mono", style: { textAlign: "center", letterSpacing: "2px" } }, recv.map((b, i) =>
            el("span", { style: cs.flip.includes(i) ? { color: COLORS.error, fontWeight: "700", textDecoration: "underline" } : {}, text: String(b) }))),
          el("td", { class: "mono", style: { textAlign: "center" }, text: String(n) }),
          el("td", { class: "mono", style: { textAlign: "center", fontWeight: "700", background: c ? COLORS.errorBg : COLORS.successBg }, text: String(c) }),
          el("td", { class: "small", style: { color: !c && realError ? COLORS.error : COLORS.text }, text: verdict }),
        ]);
      })),
    ]),
    el("div", { class: "small text-3", style: { textAlign: "center", marginTop: "6px" }, text: "Bit bị lật được gạch chân màu đỏ." }),
  ]);
}

// XOR-tree circuit. withP = false: generator (D3..D0 → P). withP = true: receiver (D3..D0, P → E).
function xorTreeWidget(withP) {
  const card = el("div", { class: "card" });
  card.appendChild(el("div", {
    class: "small text-2", style: { textAlign: "center", marginBottom: "8px" },
    html: withP ? "Máy thu: bấm các bit <strong>nhận được</strong> D₃…D₀ và P" : "Máy phát: bấm D₃…D₀ để đổi 0 ↔ 1",
  }));
  const W = withP ? 600 : 480, H = withP ? 235 : 185;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.style.width = "100%";
  svg.style.maxHeight = (H + 60) + "px";
  card.appendChild(svg);
  const status = el("div", { style: { textAlign: "center", marginTop: "6px" } });
  card.appendChild(status);

  const st = { d: [1, 0, 1, 1], p: 1 };

  function rerender() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const [d3, d2, d1, d0] = st.d;
    const x1 = d3 ^ d2, x2 = d1 ^ d0, pp = x1 ^ x2;

    // Scale 1.3 spreads each gate's two inputs ~31px apart so ports don't collide.
    const g1 = drawGate(svg, "XOR", 120, 14, { scale: 1.3 });
    const g2 = drawGate(svg, "XOR", 120, 112, { scale: 1.3 });
    const g3 = drawGate(svg, "XOR", 310, 63, { scale: 1.3 });

    const portX = 60;
    const ys = [g1.inA.y, g1.inB.y, g2.inA.y, g2.inB.y];
    ys.forEach((y, i) => drawWire(svg, [{ x: portX, y }, { x: g1.inA.x, y }], st.d[i]));
    drawWire(svg, [g1.out, { x: 272, y: g1.out.y }, { x: 272, y: g3.inA.y }, g3.inA], x1);
    drawWire(svg, [g2.out, { x: 282, y: g2.out.y }, { x: 282, y: g3.inB.y }, g3.inB], x2);
    label(svg, g1.out.x + 6, g1.out.y - 8, `D₃⊕D₂ = ${x1}`, "start");
    label(svg, g2.out.x + 6, g2.out.y + 18, `D₁⊕D₀ = ${x2}`, "start");

    let c = null;
    if (!withP) {
      drawWire(svg, [g3.out, { x: 440, y: g3.out.y }], pp);
      drawPort(svg, 440, g3.out.y, "P", pp);
    } else {
      const g4 = drawGate(svg, "XOR", 450, g3.out.y - 10.4, { scale: 1.3 });
      drawWire(svg, [g3.out, g4.inA], pp);
      label(svg, (g3.out.x + g4.inA.x) / 2, g3.out.y - 8, `P′ = ${pp}`);
      const pY = 215;
      drawWire(svg, [{ x: portX, y: pY }, { x: 420, y: pY }, { x: 420, y: g4.inB.y }, g4.inB], st.p);
      c = pp ^ st.p;
      drawWire(svg, [g4.out, { x: 570, y: g4.out.y }], c);
      drawPort(svg, 570, g4.out.y, "E", c);
      const pPort = drawPort(svg, portX, pY, null, st.p);
      label(svg, portX - 16, pY + 4, "P", "end", true);
      pPort.style.cursor = "pointer";
      pPort.addEventListener("click", () => { st.p ^= 1; rerender(); });
    }

    // Input ports labelled on the left (labels above would collide with the neighbour port).
    ys.forEach((y, i) => {
      const port = drawPort(svg, portX, y, null, st.d[i]);
      label(svg, portX - 16, y + 4, "D" + sub(3 - i), "end", true);
      port.style.cursor = "pointer";
      port.addEventListener("click", () => { st.d[i] ^= 1; rerender(); });
    });

    clear(status);
    if (!withP) {
      const n = ones(st.d);
      status.appendChild(el("div", { class: "small", style: { color: COLORS.text2 }, html: `Dữ liệu ${st.d.join("")} có ${n} bit 1 (${n % 2 ? "lẻ" : "chẵn"}) ⇒ P = ${pp} ⇒ khung gửi <span class="mono"><strong>${st.d.join("")} ${pp}</strong></span> có ${n + pp} bit 1 (chẵn) ✔` }));
    } else {
      status.appendChild(el("div", {
        class: `alert ${c ? "alert-error" : "alert-success"}`,
        style: { display: "inline-block", margin: 0 },
        html: c
          ? `E = 1 — khung ${st.d.join("")}${st.p} có số bit 1 lẻ ⇒ <strong>phát hiện lỗi</strong>, yêu cầu gửi lại.`
          : `E = 0 — khung ${st.d.join("")}${st.p} có số bit 1 chẵn ⇒ <strong>không phát hiện lỗi</strong>.`,
      }));
    }
  }
  rerender();
  return card;
}

function label(svg, x, y, str, anchor = "middle", bold = false) {
  const t = document.createElementNS(SVG_NS, "text");
  t.setAttribute("x", x); t.setAttribute("y", y);
  t.setAttribute("font-size", bold ? "13" : "11");
  t.setAttribute("font-family", bold ? "Inter" : "monospace");
  t.setAttribute("fill", bold ? COLORS.text : COLORS.text2);
  t.setAttribute("text-anchor", anchor);
  if (bold) t.setAttribute("font-weight", "600");
  t.style.pointerEvents = "none";
  t.textContent = str;
  svg.appendChild(t);
}

function chip(label, val, opts = {}) {
  const flipped = !!opts.flipped;
  return el("div", {
    title: opts.title || "",
    style: {
      cursor: opts.onclick ? "pointer" : "default", userSelect: "none", textAlign: "center", padding: "4px 10px",
      borderRadius: "10px", minWidth: "38px",
      border: `2px solid ${flipped ? COLORS.error : val ? COLORS.logic1 : COLORS.logic0}`,
      background: flipped ? COLORS.errorBg : val ? COLORS.logic1Bg : COLORS.logic0Bg,
      boxShadow: opts.isP ? `inset 0 0 0 2px ${COLORS.lavenderDeep}` : "none",
    },
    onclick: opts.onclick || null,
  }, [
    el("div", { class: "small text-2", text: label }),
    el("div", { class: "mono", style: { fontSize: "18px", fontWeight: "700" }, text: String(val) }),
  ]);
}

function systemWidget() {
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);
  const st = { d: [1, 0, 1, 1], flip: [0, 0, 0, 0, 0] };
  const names = ["D₃", "D₂", "D₁", "D₀", "P"];

  function panel(title, bg, children) {
    return el("div", { class: "card", style: { padding: "12px", background: bg } }, [
      el("div", { style: { fontWeight: "700", marginBottom: "8px" }, text: title }),
      ...children,
    ]);
  }
  const row = (kids) => el("div", { style: { display: "flex", gap: "6px", flexWrap: "wrap", justifyContent: "center" } }, kids);

  function rerender() {
    clear(host);
    const P = xorAll(st.d);
    const sent = [...st.d, P];
    const recv = sent.map((b, i) => b ^ st.flip[i]);
    const nFlip = ones(st.flip);
    const E = xorAll(recv);
    const pPrime = xorAll(recv.slice(0, 4));

    const tx = panel("① Máy phát (máy tính)", COLORS.surface2, [
      el("div", { class: "small text-3", style: { marginBottom: "6px" }, text: "Bấm để đặt dữ liệu:" }),
      row([
        ...st.d.map((b, i) => chip(names[i], b, { onclick: () => { st.d[i] ^= 1; rerender(); } })),
        chip("P", P, { isP: true, title: "Bit parity do mạch tạo ra" }),
      ]),
      el("div", { class: "small mono", style: { textAlign: "center", marginTop: "6px", color: COLORS.text2 }, html: `P = ${st.d.join(" ⊕ ")} = ${P}` }),
    ]);

    const ch = panel("② Đường truyền (có nhiễu)", COLORS.butter, [
      el("div", { class: "small text-3", style: { marginBottom: "6px" }, text: "Bấm một bit để giả lập nhiễu lật bit:" }),
      row(recv.map((b, i) => chip(names[i], b, { flipped: !!st.flip[i], isP: i === 4, onclick: () => { st.flip[i] ^= 1; rerender(); } }))),
      el("div", { class: "small", style: { textAlign: "center", marginTop: "6px", color: COLORS.text2 }, html: nFlip ? `Đã lật <strong>${nFlip}</strong> bit (viền đỏ).` : "Chưa có bit nào bị lật." }),
    ]);

    const detected = E === 1;
    const verdictClass = detected ? "alert-error" : nFlip ? "alert-warning" : "alert-success";
    const verdict = detected
      ? "Phát hiện lỗi! Yêu cầu máy tính gửi lại."
      : nFlip
        ? `Không phát hiện lỗi — nhưng thật ra có ${nFlip} bit bị lật! Lỗi đã lọt qua.`
        : "Không phát hiện lỗi. Dữ liệu được chấp nhận.";
    const rx = panel("③ Máy thu (máy in / modem)", COLORS.surface2, [
      el("div", { class: "small mono", style: { color: COLORS.text2, lineHeight: "1.8" } }, [
        el("div", { html: `Khung nhận: <strong>${recv.join("")}</strong> — ${ones(recv)} bit 1` }),
        el("div", { html: `P′ (tạo lại) = ${recv.slice(0, 4).join(" ⊕ ")} = ${pPrime}` }),
        el("div", { html: `E = P′ ⊕ P = ${pPrime} ⊕ ${recv[4]} = <strong>${E}</strong>` }),
      ]),
      el("div", { class: `alert ${verdictClass}`, style: { marginTop: "8px", marginBottom: 0 }, text: verdict }),
    ]);

    host.appendChild(el("div", { style: { display: "grid", gap: "10px" } }, [tx, ch, rx]));
    host.appendChild(el("div", { style: { textAlign: "center", marginTop: "10px" } }, [
      el("button", { class: "btn btn-outline btn-sm", text: "Xoá nhiễu", onclick: () => { st.flip = [0, 0, 0, 0, 0]; rerender(); } }),
    ]));
  }
  rerender();
  return card;
}

// Exercise card with progressive hints and a hidden answer.
function exercise(title, question, hints, answer) {
  return el("div", { class: "card", style: { padding: "14px", marginBottom: "10px" } }, [
    el("div", { style: { fontWeight: "700", marginBottom: "4px" }, text: title }),
    el("div", { html: question }),
    ...hints.map((h, i) =>
      el("details", { style: { marginTop: "8px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", color: COLORS.text2 }, text: `Gợi ý ${i + 1}` }),
        el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: h }),
      ])),
    el("details", { style: { marginTop: "8px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", color: COLORS.text2, fontWeight: "600" }, text: "Đáp án" }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: answer }),
    ]),
  ]);
}

// Worked-example card: given -> steps (action + why) -> result/check hidden in <details>.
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
