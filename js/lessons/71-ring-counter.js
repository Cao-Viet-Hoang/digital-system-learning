// Lesson 71 (C9-L6): Mạch đếm vòng (ring counter) — thanh ghi dịch xoay phải, một bit 1 chạy vòng.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { sub } from "../utils/mux.js";
import { timingDiagram } from "../utils/waveform.js";
import { simulate, toTimingSignals, shiftRegisterWidget } from "../utils/shift-register.js";

const PREb = ov("PRE");
const CLRb = ov("CLR");

export default {
  id: "ring-counter",
  order: 71,
  title: "Mạch đếm vòng",
  subtitle: "Một bit 1 chạy vòng quanh thanh ghi: n flip-flop cho n trạng thái",
  objective:
    "Vẽ mạch đếm vòng n bit từ thanh ghi dịch bằng cách nối Q cuối về D₀; giải thích vì sao phải khởi động bằng P̅R̅E̅/C̅L̅R̅; lập bảng trạng thái và giản đồ thời gian; tính chu kỳ đếm (MOD) và tần số ngõ ra; so sánh với mạch đếm nhị phân kèm mạch giải mã.",
  render,
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const bits = (s) => s.split("").map(Number);
const qNames = (n) => Array.from({ length: n }, (_, i) => `Q${sub(i)}`);
const ringSteps = (k) => Array.from({ length: k }, () => ({ mode: "ring", io: {} }));
// History of a ring counter from a start string, e.g. ringHistory("1000", 8) -> [[1,0,0,0], ...].
const ringHistory = (start, k) => simulate(bits(start), ringSteps(k));
const str = (q) => q.join("");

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

// "Tự thử" box: question visible, answer hidden until the learner predicts.
function tryBox(question, answer) {
  return el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
    el("div", { html: "<strong>Tự thử:</strong> " + question }),
    el("details", { style: { marginTop: "6px" } }, [
      el("summary", { text: "Dự đoán xong rồi mới bấm để xem đáp án", class: "small", style: { cursor: "pointer", color: COLORS.text2 } }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: answer }),
    ]),
  ]);
}

function note(label, html, kind = "info") {
  return el("div", { class: `alert alert-${kind}`, style: { marginTop: "10px" } }, [
    el("strong", { text: label + " " }),
    el("span", { html }),
  ]);
}

// State table (rows = [{ label, q, tag }]) with Q0..Q(n-1) columns.
function stateTable(rows, n, lastHeader = "Trạng thái") {
  const cell = (v, extra = {}) =>
    el("td", { class: "mono", style: { textAlign: "center", background: v === 1 ? COLORS.logic1Bg : COLORS.logic0Bg, fontWeight: "700", ...extra }, text: String(v) });
  return el("div", { style: { overflowX: "auto", maxWidth: "100%", marginTop: "8px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", minWidth: "280px" } }, [
      el("thead", {}, [el("tr", {}, ["Sau xung", ...qNames(n), lastHeader].map((h) => el("th", { style: { textAlign: "center" }, text: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, [
        el("td", { class: "mono", style: { textAlign: "center" }, text: r.label }),
        ...r.q.map((v) => cell(v)),
        el("td", { class: "small", style: { textAlign: "center" }, html: r.tag || "" }),
      ]))),
    ]),
  ]);
}

function waveCard(start, k) {
  const history = ringHistory(start, k);
  const steps = ringSteps(k);
  return el("div", { style: { overflowX: "auto", maxWidth: "100%", marginTop: "8px" } }, [
    timingDiagram({
      signals: toTimingSignals(history, steps, qNames(start.length)),
      steps: k,
      mode: "period",
      edge: "rising",
      width: 640,
      showValues: true,
      labels: steps.map((_, i) => String(i + 1)),
    }),
  ]);
}

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Vẽ</strong> mạch đếm vòng n bit từ một thanh ghi dịch phải bằng cách nối Q cuối về D₀." }),
        el("li", { html: "<strong>Lập</strong> bảng trạng thái và giản đồ thời gian của mạch đếm vòng." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao phải khởi động mạch bằng " + PREb + " / " + CLRb + " và chuyện gì xảy ra nếu khởi động sai." }),
        el("li", { html: "<strong>Tính</strong> chu kỳ đếm (MOD) và tần số của từng ngõ ra." }),
        el("li", { html: "<strong>So sánh</strong> mạch đếm vòng với mạch đếm nhị phân cộng mạch giải mã." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Bốn bóng đèn sáng lần lượt",
      p(
        "Hãy tưởng tượng một bảng hiệu có <strong>4 bóng đèn</strong> xếp thành hàng. Ta muốn mỗi lúc chỉ <strong>một</strong> bóng sáng, và ánh sáng chạy lần lượt: bóng 0 → bóng 1 → bóng 2 → bóng 3 → rồi quay lại bóng 0.",
      ),
      p(
        "Với những gì đã học, ta làm được như sau: dùng mạch đếm nhị phân 2 bit (đếm 00, 01, 10, 11, lặp lại), rồi thêm mạch giải mã 2→4 (bài 23) để biến mỗi số đếm thành đúng một ngõ ra sáng. Cách này chạy tốt. Nhưng ta phải thêm các cổng giải mã.",
      ),
      note(
        "Câu hỏi:",
        "có cách nào để <strong>không cần mạch giải mã</strong> không? Ý tưởng: thay vì <em>đếm</em> rồi <em>giải mã</em>, ta cho một bit 1 duy nhất <em>đi dạo</em> qua 4 flip-flop. Flip-flop nào đang giữ bit 1 thì bóng đèn tương ứng sáng.",
      ),
      note(
        "Ví von và chỗ khác thực tế:",
        "giống như bốn người đứng thành vòng tròn, chỉ một người cầm quả bóng, và mỗi tiếng còi thì bóng được chuyền sang người bên cạnh. Khác ở chỗ: trong mạch, “chuyền bóng” diễn ra đồng thời ở mọi flip-flop nhờ cùng một cạnh clock, nên bit 1 luôn nhảy đúng một ô mỗi xung.",
        "warning",
      ),
      p("<strong>Tóm ý:</strong> mạch đếm vòng cho các tín hiệu “sáng lần lượt” trực tiếp từ flip-flop, đổi lại phải dùng nhiều flip-flop hơn."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi",
      el("h3", { text: "3.1 Nối đuôi về đầu" }),
      p(
        "Ở bài 70 ta đã biết <strong>phép xoay phải</strong>: bit bị đẩy ra ở ô cuối được đưa lại vào ô đầu, nên không bit nào bị mất. Một thanh ghi dịch có ngõ ra nối ngược về ngõ vào như vậy gọi là <strong>bộ đếm thanh ghi dịch</strong> (shift register counter): các bit đi vòng quanh và trạng thái của thanh ghi lặp lại theo chu kỳ.",
      ),
      p(
        "<strong>Mạch đếm vòng</strong> (ring counter) là loại đơn giản nhất: thanh ghi dịch phải gồm n flip-flop D, với <strong>D₀ = Q cuối</strong>. Với 4 bit, ta nối Q₃ về D₀. Các tầng còn lại vẫn như thanh ghi dịch: D₁ = Q₀, D₂ = Q₁, D₃ = Q₂.",
      ),
      note("Quy ước đọc trạng thái:", "bài này luôn viết trạng thái theo thứ tự trên sơ đồ, <span class='mono'>Q₀Q₁Q₂Q₃</span> (Q₀ ở ngoài cùng bên trái). Nhờ vậy bit 1 chạy sang phải đúng như bạn thấy trên hình. Giáo trình đôi khi viết theo thứ tự ngược Q₃…Q₀; khi đối chiếu, hãy đọc nhãn cột trước."),
      exampleCard("Ví dụ minh hoạ 1: một xung CK đi qua bốn ngõ D", {
        given: "Mạch đếm vòng 4 bit đang ở <span class='mono'>Q₀Q₁Q₂Q₃ = 0100</span>. Tìm trạng thái sau một xung CK.",
        steps: [
          ["Đọc các ngõ Q hiện tại: Q₀ = 0, Q₁ = 1, Q₂ = 0, Q₃ = 0.", "Flip-flop D chỉ nhìn giá trị Q <em>trước</em> cạnh lên của CK."],
          ["Tính ngõ D của từng tầng: D₀ = Q₃ = 0; D₁ = Q₀ = 0; D₂ = Q₁ = 1; D₃ = Q₂ = 0.", "Đó chính là cách nối dây: D₀ lấy từ Q cuối, mỗi tầng còn lại lấy từ tầng đứng trước nó."],
          ["Tại cạnh lên của CK, mỗi flip-flop chép D vào Q: Q₀ = 0, Q₁ = 0, Q₂ = 1, Q₃ = 0.", "Với flip-flop D, Qₙ₊₁ = D. Cả bốn tầng chép cùng lúc nên không bit nào bị đọc sau khi đã đổi."],
        ],
        result: "Sau một xung: <span class='mono'>Q₀Q₁Q₂Q₃ = 0010</span>. Bit 1 nhảy từ Q₁ sang Q₂.",
        check: "Bit 1 chỉ dịch đúng một ô sang phải và vẫn còn đúng một bit 1. Số bit 1 không đổi vì mạch chỉ dịch, không tạo hay xóa bit nào.",
        mistake: "Tưởng D₀ lấy từ Q₀ (kết quả 0100 mãi không đổi). D₀ phải lấy từ Q <em>cuối</em>, tức Q₃; đó là sợi dây “nối đuôi về đầu”.",
      }),
      p("<strong>Tóm ý:</strong> đếm vòng = thanh ghi dịch phải + một sợi dây từ Q cuối về D₀."),

      el("h3", { text: "3.2 Mã one-hot, chu kỳ đếm và tần số" }),
      p(
        "Nếu ban đầu thanh ghi chỉ có <strong>đúng một bit 1</strong> thì sau mỗi xung vẫn chỉ có đúng một bit 1 (xem ví dụ trên). Cách ghi trạng thái mà ở đâu cũng chỉ có một bit 1 gọi là <strong>mã one-hot</strong> (one-hot code). Vị trí của bit 1 cho biết ta đang ở trạng thái nào, nên <em>mỗi Qᵢ tự nó là tín hiệu “đang ở trạng thái i”</em>. Đây là lý do mạch không cần giải mã.",
      ),
      p(
        "Bit 1 phải đi qua n tầng rồi mới quay về Q₀, nên sau <strong>n xung</strong> trạng thái lặp lại: n flip-flop cho <strong>n trạng thái</strong>. Theo thuật ngữ ở bài 54, đó là mạch đếm <strong>MOD-n</strong> (chu kỳ đếm là n trạng thái).",
      ),
      note("Lỗi thường gặp:", "nghĩ rằng n flip-flop thì có 2ⁿ trạng thái như mạch đếm nhị phân. Mạch đếm vòng chỉ dùng n trong số 2ⁿ trạng thái có thể có.", "warning"),
      p(
        "<strong>Tần số.</strong> Mỗi Qᵢ bằng 1 trong đúng một chu kỳ CK, rồi bằng 0 trong n − 1 chu kỳ còn lại. Vậy một chu kỳ của Qᵢ dài n chu kỳ CK, nên <span class='mono'>f(Qᵢ) = f_CK / n</span>. Các ngõ Q chạy lệch nhau đúng một chu kỳ CK.",
      ),
      exampleCard("Ví dụ minh hoạ 2: tần số ngõ ra của đếm vòng 6 bit", {
        given: "Đếm vòng 6 bit, f_CK = 12 kHz. Tìm số trạng thái, tần số của Q₃, thời gian Q₃ ở mức 1 trong mỗi chu kỳ.",
        steps: [
          ["Số trạng thái: n = 6 flip-flop ⇒ MOD-6, tức 6 trạng thái.", "Mỗi xung dịch bit 1 một ô, cần 6 xung để quay lại điểm xuất phát."],
          ["Chu kỳ CK: T_CK = 1 / 12 000 s ≈ 83,3 µs.", "Chu kỳ là nghịch đảo của tần số."],
          ["Chu kỳ của Q₃ = 6 × T_CK = 6 / 12 000 s = 500 µs.", "Q₃ chỉ lặp lại sau đúng một vòng, tức 6 xung."],
          ["Tần số của Q₃ = 1 / 500 µs = 2 kHz (cũng bằng 12 kHz / 6).", "Đúng công thức f_CK / n."],
          ["Q₃ ở mức 1 trong đúng 1 chu kỳ CK ≈ 83,3 µs.", "Bit 1 chỉ đứng ở Q₃ trong một xung, rồi dịch đi."],
        ],
        result: "MOD-6; f(Q₃) = 2 kHz; Q₃ = 1 trong ≈ 83,3 µs mỗi chu kỳ 500 µs.",
        check: "83,3 µs ÷ 500 µs = 1/6: Q₃ ở mức 1 trong 1 phần 6 chu kỳ, khớp với “1 trạng thái trong 6”.",
        mistake: "Lấy f_CK nhân n (được 72 kHz). Mạch đếm vòng là mạch <em>chia</em> tần số, nên ngõ ra chậm hơn CK n lần.",
      }),
      p("<strong>Tóm ý:</strong> one-hot ⇒ mỗi Q là một tín hiệu trạng thái; n flip-flop ⇒ MOD-n; mỗi Q có tần số f_CK / n."),

      el("h3", { text: "3.3 Vì sao phải khởi động" }),
      p(
        "Lúc vừa cấp điện, mỗi flip-flop có thể ở 0 hoặc 1 tùy ý (bài 55). Mạch đếm vòng chỉ <em>xoay</em> các bit đã có, nó không tự tạo ra hay sửa số bit 1. Vì thế ta phải ép trạng thái đầu thành <strong>100…0</strong> bằng các ngõ không đồng bộ (bài 48): kéo " + PREb + " của FF0 xuống 0 để Q₀ = 1, và kéo " + CLRb + " của các flip-flop còn lại xuống 0 để Q = 0. Tín hiệu kéo xuống này có thể lấy từ mạch RC khởi động ở bài 55, rồi thả lên 1 trước khi CK chạy.",
      ),
      exampleCard("Ví dụ minh hoạ 3: khởi động từ một trạng thái bất kỳ", {
        given: "Vừa cấp điện, đếm vòng 4 bit ở <span class='mono'>Q₀Q₁Q₂Q₃ = 0111</span> (ngẫu nhiên). Mạch khởi động kéo " + PREb + "₀ = 0 và " + CLRb + "₁ = " + CLRb + "₂ = " + CLRb + "₃ = 0. Tìm trạng thái sau khi khởi động.",
        steps: [
          ["FF0 có " + PREb + " = 0 ⇒ Q₀ bị ép lên 1 (trước đó là 0).", "Ngõ " + PREb + " tác động mức 0 và là ngõ không đồng bộ: nó thắng mọi giá trị ở D và CK."],
          ["FF1, FF2, FF3 có " + CLRb + " = 0 ⇒ Q₁ = Q₂ = Q₃ = 0 (trước đó cả ba bằng 1).", "Cũng không đồng bộ: chỉ cần mức 0 ở " + CLRb + ", không cần chờ xung CK."],
          ["Thả các đường này lên 1, rồi mới cho CK chạy.", "Nếu vẫn giữ ở 0, ngõ không đồng bộ tiếp tục ép Q và bit 1 không dịch được."],
        ],
        result: "<span class='mono'>Q₀Q₁Q₂Q₃ = 1000</span>, bất kể trạng thái cũ.",
        check: "Trạng thái 1000 có đúng một bit 1 và nằm trong vòng đúng: 1000 → 0100 → 0010 → 0001 → 1000.",
        mistake: "Đặt cả bốn flip-flop về 0 bằng " + CLRb + " (giống mạch đếm nhị phân). Trạng thái 0000 không có bit 1 nào để xoay, nên mạch đứng yên mãi.",
      }),
      p("<strong>Tóm ý:</strong> mạch đếm vòng không tự sửa sai; luôn khởi động về một bit 1 duy nhất."),

      el("h3", { text: "3.4 So sánh với đếm nhị phân cộng giải mã" }),
      el("div", { style: { overflowX: "auto", maxWidth: "100%" } }, [
        el("table", { class: "tbl tbl-bordered", style: { width: "auto", minWidth: "320px" } }, [
          el("thead", {}, [el("tr", {}, ["Tiêu chí", "Đếm vòng", "Đếm nhị phân + giải mã"].map((h) => el("th", { style: { textAlign: "center" }, text: h })))]),
          el("tbody", {}, [
            ["Số flip-flop cho N trạng thái", "N", "⌈log₂N⌉"],
            ["Mạch giải mã", "Không cần", "Cần (N cổng AND)"],
            ["Ngõ ra", "Lấy thẳng từ Q", "Lấy sau giải mã"],
            ["Ưu điểm", "Đơn giản, nhanh, ngõ ra sạch", "Ít flip-flop"],
          ].map((r) => el("tr", {}, r.map((c, i) => el("td", { style: { textAlign: i === 0 ? "left" : "center" }, html: c }))))),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 4: cần 6 tín hiệu sáng lần lượt", {
        given: "Cần 6 ngõ ra, mỗi lúc chỉ một ngõ bằng 1, lần lượt. So sánh hai cách làm.",
        steps: [
          ["Cách 1, đếm vòng: N = 6 ⇒ 6 flip-flop, không cổng giải mã.", "Mỗi Q đã là một ngõ ra “đang ở trạng thái i”."],
          ["Cách 2, đếm nhị phân: cần ⌈log₂ 6⌉ = 3 flip-flop (vì 2² = 4 &lt; 6 ≤ 8 = 2³).", "3 bit đủ biểu diễn 6 số khác nhau; mạch đếm phải reset sau 110 (mod 6, bài 54)."],
          ["Cách 2 còn cần mạch giải mã: 6 cổng AND 3 ngõ vào (kèm cổng NOT).", "Mỗi ngõ ra phải nhận ra đúng một mẫu 3 bit."],
          ["Tổng kết: cách 1 tốn 6 FF, 0 cổng AND; cách 2 tốn 3 FF, 6 cổng AND.", "Đổi 3 flip-flop lấy 6 cổng: đếm vòng đắt hơn về flip-flop nhưng gọn về logic."],
        ],
        result: "Đếm vòng: 6 FF, không giải mã. Nhị phân: 3 FF + giải mã 3→6.",
        check: "Cả hai đều cho 6 trạng thái. Với N = 8 thì đếm vòng cần 8 FF, còn nhị phân cần 3 FF + 8 cổng AND 3 ngõ vào.",
        mistake: "Cho rằng đếm vòng luôn tiết kiệm hơn. Thực tế nó tốn nhiều flip-flop; nó thắng khi ta cần tín hiệu one-hot sạch, không có xung gai ở ngõ ra giải mã.",
      }),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "12px" } }, [
        el("h3", { text: "Ví dụ thực tế: đèn chạy và động cơ bước", style: { marginTop: 0 } }),
        el("p", { class: "small", html: "<strong>Ở đâu:</strong> bảng đèn LED chạy chữ quảng cáo và mạch điều khiển động cơ bước thường cần các tín hiệu “lần lượt từng đường một”. Động cơ bước 4 pha cấp điện cho từng cuộn dây theo thứ tự; mỗi Q của đếm vòng 4 bit đóng vai trò công tắc của một cuộn dây." }),
        el("p", { class: "small", html: "<strong>Nếu không có:</strong> phải thêm mạch giải mã, hoặc hai cuộn dây cùng được cấp điện làm động cơ chạy sai thứ tự. Với f_CK = 200 Hz và 4 bit, mỗi cuộn được cấp điện 200 / 4 = 50 lần mỗi giây, mỗi lần kéo dài 1 chu kỳ CK = 5 ms." }),
        el("p", { class: "small", html: "<strong>Hãy thử:</strong> nếu muốn mỗi cuộn được cấp điện 25 lần mỗi giây với đếm vòng 4 bit thì cần f_CK bao nhiêu? (Đáp: 25 × 4 = 100 Hz.)" }),
      ]),
      p("<strong>Tóm ý:</strong> đếm vòng đổi flip-flop lấy sự đơn giản của logic; hợp khi cần tín hiệu tuần tự từng đường."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const h1 = ringHistory("1000", 8);
  const tag1 = (i) => `S${i % 4}` + (i >= 4 && i % 4 === 0 ? " (lặp)" : "");
  const rows1 = h1.map((q, i) => ({ label: i === 0 ? "đầu" : `CK${i}`, q, tag: tag1(i) }));
  const h2 = ringHistory("10000", 5);
  const rows2 = h2.map((q, i) => ({ label: i === 0 ? "đầu" : `CK${i}`, q, tag: i === 5 ? "S0 (lặp)" : `S${i}` }));
  const h3 = ringHistory("0110", 4);
  const rows3 = h3.map((q, i) => ({ label: i === 0 ? "đầu" : `CK${i}`, q, tag: i === 4 ? "lặp lại" : "" }));

  container.appendChild(
    section(
      "Ví dụ từng bước: bảng trạng thái và giản đồ thời gian",
      el("h3", { text: "Ví dụ 5: đếm vòng 4 bit, 8 xung" }),
      p("<strong>Đề:</strong> khởi động ở <span class='mono'>Q₀Q₁Q₂Q₃ = 1000</span>, cấp 8 xung CK. Lập bảng trạng thái và vẽ giản đồ thời gian. Hãy tự dự đoán vài dòng trước khi nhìn bảng."),
      p(
        "<strong>Giải từng bước.</strong> Ở xung CK1: D₀ = Q₃ = 0 nên Q₀ = 0; D₁ = Q₀ = 1 nên Q₁ = 1; D₂ = Q₁ = 0 nên Q₂ = 0; D₃ = Q₂ = 0 nên Q₃ = 0. Vậy 1000 thành 0100. Mỗi xung sau làm lại đúng quy tắc đó, vì D luôn lấy Q của tầng đứng trước (D₀ lấy Q₃).",
      ),
      stateTable(rows1, 4),
      p("Cột “Trạng thái” đặt tên S0…S3 cho bốn trạng thái. Sau CK4, mạch quay về S0: đó là <strong>một chu kỳ đếm</strong> gồm 4 xung (MOD-4). Giản đồ thời gian của cùng 8 xung (nhãn 1…8 là số thứ tự xung):"),
      waveCard("1000", 8),
      p(
        "<strong>Đọc giản đồ.</strong> Q₀ = 1 trước CK1, rồi lại bằng 1 sau CK4 và CK8. Q₁ = 1 sau CK1 và CK5. Q₂ = 1 sau CK2 và CK6. Q₃ = 1 sau CK3 và CK7. Mỗi ngõ Q lặp lại sau 4 xung, và lệch ngõ trước nó đúng một xung.",
      ),
      note("Kiểm tra:", "ở mọi hàng của bảng chỉ có đúng một bit 1; sau 8 xung (hai chu kỳ đầy đủ) mạch trở về 1000. Đúng như MOD-4 dự đoán."),
      tryBox(
        "đếm vòng 6 bit, khởi động <span class='mono'>Q₀…Q₅ = 100000</span>. Sau 4 xung, trạng thái là gì?",
        "Bit 1 nhảy mỗi xung một ô: 100000 → 010000 → 001000 → 000100 → 000010. Đáp: <span class='mono'>Q₀…Q₅ = 000010</span> (bit 1 ở Q₄).",
      ),

      el("h3", { text: "Ví dụ 6: đếm vòng 5 bit" }),
      p("<strong>Đề:</strong> khởi động 10000, cấp 5 xung. Mạch có bao nhiêu trạng thái? Với 5 bit, Q cuối là Q₄ nên D₀ = Q₄."),
      stateTable(rows2, 5),
      p(
        "<strong>Giải thích:</strong> ở CK5, D₀ = Q₄ = 1 (bit 1 vừa tới cuối) nên Q₀ = 1 và các Q khác = 0, trở về 10000. Có 5 trạng thái khác nhau nên đây là MOD-5. <strong>Kiểm tra:</strong> n = 5 flip-flop ⇒ n = 5 trạng thái, khớp.",
      ),
      note("Lưu ý khi đối chiếu giáo trình:", "giáo trình viết trạng thái theo thứ tự Q₄…Q₀ (00001, 00010, …), nên bit 1 trông như dịch sang trái. Ở đây ta viết Q₀…Q₄, và dòng chữ “đếm vòng 5 bit có 8 trạng thái” trong giáo trình là lỗi in; số đúng là 5.", "warning"),

      el("h3", { text: "Ví dụ 7: khởi động sai" }),
      p("<strong>Đề:</strong> đếm vòng 4 bit bị khởi động nhầm vào 0110 (hai bit 1). Điều gì xảy ra? Còn nếu là 0000?"),
      stateTable(rows3, 4, "Nhận xét"),
      p(
        "<strong>Giải thích:</strong> mạch vẫn chỉ dịch các bit, nên cả hai bit 1 cùng đi vòng và quay lại 0110 sau 4 xung. Mạch có vẻ “chạy”, nhưng mỗi lúc có hai đèn sáng: sai chức năng. Nếu bắt đầu từ 0000 thì D₀ = Q₃ = 0 mãi, nên mạch kẹt ở 0000 với mọi xung.",
      ),
      p(
        "Ta đã thử cả 16 trạng thái bằng mô phỏng: 0000 và 1111 đứng yên; 0101 và 1010 thay nhau mỗi xung; các trạng thái còn lại lặp sau 4 xung. Chỉ 4 trạng thái one-hot (1000, 0100, 0010, 0001) cho đúng chức năng, và không trạng thái nào tự đưa mạch về vòng đúng.",
      ),
      note("Lỗi thường gặp:", "quên mạch khởi động, hoặc khởi động về 0000 vì nghĩ giống mạch đếm nhị phân. Hãy luôn khởi động 100…0.", "warning"),
      tryBox(
        "đếm vòng 4 bit bắt đầu ở <span class='mono'>Q₀Q₁Q₂Q₃ = 1010</span>. Sau 1 xung và sau 2 xung là gì? Có phải một trạng thái one-hot không?",
        "1010 → 0101 → 1010. Mạch luân phiên hai trạng thái, mỗi lúc có hai bit 1, nên không phải one-hot và không đúng chức năng đếm vòng.",
      ),
      p("<strong>Tóm ý:</strong> bảng trạng thái của đếm vòng chỉ là bit 1 dịch đều; chỉ cần xuất phát đúng là mạch chạy đúng mãi."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Thử tự tay: mạch đếm vòng",
      p("Hãy chạy mạch rồi quan sát dòng tín hiệu. Bóng đèn tròn bên dưới sơ đồ sáng khi Qᵢ = 1. Dây hồi tiếp từ Q cuối về D₀ được vẽ vòng phía trên sơ đồ."),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Dự đoán trước:</strong> bấm các nút Q₀…Q₃ ở hàng “Dự đoán” để chọn trạng thái sau xung kế, rồi bấm “Xung CK ↑”. Mạch báo đúng/sai từng bit." }),
        el("li", { html: "Bấm “Tự chạy” và đếm: sau mấy xung trạng thái lặp lại? Đổi số bit n và kiểm tra MOD = n." }),
        el("li", { html: "Bấm “Đặt trạng thái tùy ý”, rồi bấm các Q để tạo <span class='mono'>0000</span> hoặc <span class='mono'>0110</span>. Cấp xung và quan sát: kẹt hoặc hai đèn cùng sáng." }),
        el("li", { html: "Bấm “Khởi động” để đưa mạch về 1000 (mô phỏng " + PREb + " / " + CLRb + ")." }),
      ]),
      shiftRegisterWidget({ n: 4, mode: "ring", allowN: [3, 4, 5, 6, 8], predict: true }),
      note("Câu hỏi suy nghĩ:", "với n = 8, bit 1 mất bao nhiêu xung để đi hết một vòng? Nếu CK = 1 kHz thì Q₀ có tần số bao nhiêu? (Đáp: 8 xung; 1000 / 8 = 125 Hz.)"),
      p("<strong>Tóm ý:</strong> nhìn bảng, giản đồ và đèn cùng lúc, bạn thấy cùng một sự thật: một bit 1 đi vòng, mỗi xung dịch một ô."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("ring-counter", [
      {
        prompt: "Mạch đếm vòng 8 bit có chu kỳ đếm (MOD) là bao nhiêu?",
        options: [{ label: "8" }, { label: "16" }, { label: "256" }, { label: "3" }],
        answer: 0,
        hint: "Bit 1 phải đi qua từng flip-flop một.",
        explanation: "n flip-flop cho n trạng thái. Đừng nhầm với mạch đếm nhị phân 8 bit có 2⁸ = 256 trạng thái.",
      },
      {
        prompt: "Ở mạch đếm vòng 8 bit (Q₀…Q₇), ngõ D của flip-flop FF0 được nối với đâu?",
        options: [{ label: "Q₆" }, { label: "Q₇" }, { label: "Q̅₆" }, { label: "Q̅₇" }],
        answer: 1,
        hint: "Đếm vòng nối đuôi về đầu, không đảo.",
        explanation: "Đếm vòng hồi tiếp Q (không đảo) của tầng cuối, tức Q₇. Hồi tiếp Q̅₇ là mạch Johnson ở bài sau.",
      },
      {
        prompt: "Khi cấp điện, mạch đếm vòng phải được đặt vào trạng thái có:",
        options: [{ label: "Đúng một bit 1" }, { label: "Hai bit 1" }, { label: "Ba bit 1" }, { label: "Tất cả bằng 0" }],
        answer: 0,
        hint: "Mạch chỉ xoay các bit sẵn có, không tạo thêm bit 1.",
        explanation: "Tất cả bằng 0 thì kẹt mãi ở 0000; nhiều bit 1 thì nhiều ngõ ra cùng tích cực. Chỉ trạng thái one-hot cho đúng chức năng.",
      },
      {
        prompt: "Đếm vòng 4 bit đang ở Q₀Q₁Q₂Q₃ = 0010. Sau 3 xung CK, trạng thái là:",
        options: [{ label: "0010" }, { label: "0100" }, { label: "1000" }, { label: "0001" }],
        answer: 1,
        hint: "Mỗi xung, bit 1 sang phải một ô; từ Q₃ quay về Q₀.",
        explanation: "0010 → 0001 → 1000 → 0100. Sau 3 xung, bit 1 ở Q₁.",
      },
      {
        prompt: "CK = 1 kHz, đếm vòng 4 bit. Tần số của Q₂ là:",
        options: [{ label: "1 kHz" }, { label: "500 Hz" }, { label: "250 Hz" }, { label: "4 kHz" }],
        answer: 2,
        hint: "Mỗi Q lặp lại sau n xung.",
        explanation: "f = f_CK / n = 1000 / 4 = 250 Hz.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  const ex1 = ringHistory("100000", 8).map(str).join(", ");
  container.appendChild(
    section(
      "Bài tập",
      exercise(
        "Bài 1 (dễ): đếm vòng 6 bit",
        "Vẽ (bằng lời) cách nối mạch đếm vòng 6 bit từ các flip-flop D và lập bảng trạng thái cho 8 xung, khởi động 100000 (thứ tự Q₀…Q₅).",
        [
          "Các tầng giữa: D₁ = Q₀, D₂ = Q₁, … D₅ = Q₄. Còn D₀ nối với đâu?",
          "Mỗi xung, bit 1 dịch sang phải một ô; khi ở Q₅ thì xung kế quay về Q₀.",
        ],
        "D₀ = Q₅ (Q cuối), D₁ = Q₀, D₂ = Q₁, D₃ = Q₂, D₄ = Q₃, D₅ = Q₄; " + PREb + " của FF0 và " + CLRb + " của FF1…FF5 dùng để khởi động. Chuỗi trạng thái (đầu rồi CK1…CK8): " + ex1 + ". Mạch lặp sau 6 xung.",
      ),
      exercise(
        "Bài 2 (vừa): bit 1 ở đâu?",
        "Đếm vòng 8 bit, khởi động Q₀ = 1 (còn lại 0). Sau 4 xung, bit 1 ở đâu? Viết nội dung theo thứ tự Q₀…Q₇ và theo thứ tự Q₇…Q₀.",
        [
          "Bit 1 bắt đầu ở Q₀ và dịch một ô mỗi xung.",
          "Muốn viết theo thứ tự Q₇…Q₀ thì đảo ngược chuỗi vừa viết.",
        ],
        "Sau 4 xung bit 1 ở Q₄. Theo Q₀…Q₇: <span class='mono'>" + str(ringHistory("10000000", 4)[4]) + "</span>. Theo Q₇…Q₀: <span class='mono'>" + str(ringHistory("10000000", 4)[4].slice().reverse()) + "</span>. Hai cách đọc cho hai chuỗi khác nhau, nên luôn ghi nhãn thứ tự.",
      ),
      exercise(
        "Bài 3 (vừa): hai cách tạo 8 tín hiệu lần lượt",
        "So sánh (a) đếm vòng 8 bit với (b) đếm nhị phân 3 bit cộng giải mã 3→8 ngõ ra tích cực mức cao: số flip-flop, số cổng, dạng sóng ngõ ra.",
        [
          "Đếm số flip-flop trước, rồi nghĩ xem ngõ ra (b) cần thêm gì.",
          "Về dạng sóng lý tưởng, mỗi ngõ ra chiếm 1 trong 8 chu kỳ CK ở cả hai cách.",
        ],
        "(a) 8 flip-flop, không cổng giải mã. (b) 3 flip-flop và 8 cổng AND 3 ngõ vào (kèm cổng NOT). Dạng sóng lý tưởng giống nhau: mỗi ngõ ra bằng 1 trong 1/8 chu kỳ, lần lượt. Khác biệt: ở (b), nếu mạch đếm không đồng bộ thì các bit đổi lệch nhau một chút và giải mã có thể cho xung gai ngắn; (a) không giải mã nên không có vấn đề này.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời): vì sao phải khởi động?",
        "Vì sao mạch đếm vòng <strong>bắt buộc</strong> có mạch khởi động, còn mạch đếm nhị phân thường chỉ cần xóa về 0? Hãy giải thích bằng lời của bạn.",
        [
          "Thử cho đếm vòng 4 bit chạy từ 0000. Chuyện gì xảy ra?",
          "Đếm nhị phân 4 bit dùng bao nhiêu trong 16 trạng thái? Đếm vòng 4 bit dùng bao nhiêu trong 16?",
        ],
        "Đếm vòng 4 bit chỉ dùng 4 trong 16 trạng thái. 12 trạng thái còn lại không bao giờ tự quay về vòng đúng: 0000 và 1111 đứng yên, các mẫu có nhiều bit 1 cứ xoay mãi, nên phải ép trạng thái đầu bằng " + PREb + "/" + CLRb + ". Mạch đếm nhị phân dùng hết 16 trạng thái, nên bắt đầu ở đâu cũng đã nằm trong vòng đếm; xóa về 0 chỉ để có điểm xuất phát đẹp.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Mạch đếm vòng = thanh ghi dịch phải với <strong>D₀ = Q cuối</strong> (phép xoay phải).",
        "n flip-flop ⇒ <strong>MOD-n</strong>; mỗi trạng thái có đúng một bit 1 (one-hot) nên không cần giải mã (hợp với đèn chạy, động cơ bước).",
        "Phải khởi động <strong>100…0</strong> bằng " + PREb + " / " + CLRb + "; mạch không tự sửa sai (0000 kẹt, nhiều bit 1 xoay mãi).",
        "Mỗi Q có tần số <strong>f_CK / n</strong> và các Q lệch nhau một chu kỳ CK.",
        "Bài sau: chỉ thêm một cổng đảo ở đường hồi tiếp (D₀ = Q̅ cuối) là số trạng thái tăng gấp đôi, đó là mạch đếm Johnson.",
      ]),
    ),
  );
}
