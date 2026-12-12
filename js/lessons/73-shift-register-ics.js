// Lesson 73 (C9-L8): Vi mạch thanh ghi dịch 74LS164 và 74LS194 — đọc bảng chức năng, ghép IC, dựng đếm vòng / Johnson.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { sub } from "../utils/mux.js";
import { svgText } from "../utils/waveform.js";
import { nextState } from "../utils/shift-register.js";

const MRb = ov("MR");
const Q3b = ov("Q₃");

export default {
  id: "shift-register-ics",
  order: 73,
  title: "Vi mạch 74LS164 và 74LS194",
  subtitle: "Đọc bảng chức năng của IC thật và dùng chúng để dựng thanh ghi, đếm vòng, Johnson",
  objective:
    "Đọc sơ đồ chân và bảng chức năng của 74LS164 (SIPO 8 bit) và 74LS194 (thanh ghi đa năng 4 bit); lập bảng trạng thái khi điều khiển IC; ghép IC để mở rộng số bit; dựng mạch đếm vòng và Johnson từ IC.",
  render,
};

// ---------------------------------------------------------------------------
// Small shared pieces
// ---------------------------------------------------------------------------
const bits = (s) => s.split("").map(Number);
const str = (q) => q.join("");
const qNames = (n, from = 0) => Array.from({ length: n }, (_, i) => `Q${sub(i + from)}`);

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

// "Tự thử" box: the question is visible, the answer is hidden until the learner predicts.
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

// Generic table: headers and cells are HTML strings; hl(rowIndex) marks a highlighted row.
function tbl(headers, rows, { hl, minWidth = "280px", mono = true } = {}) {
  return el("div", { style: { overflowX: "auto", maxWidth: "100%", marginTop: "8px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", minWidth } }, [
      el("thead", {}, [el("tr", {}, headers.map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
      el("tbody", {}, rows.map((r, ri) =>
        el("tr", { style: hl && hl(ri) ? { background: COLORS.butter } : {} },
          r.map((c) => el("td", { class: mono ? "mono" : "", style: { textAlign: "center" }, html: String(c) })))),
      ),
    ]),
  ]);
}

// ---------------------------------------------------------------------------
// Function tables (shown in the lesson and highlighted by the widgets)
// ---------------------------------------------------------------------------
const FN164_HEAD = [MRb, "CP", "A", "B", "Q₀", "Q₁ … Q₇"];
const FN164_ROWS = [
  ["L", "X", "X", "X", "L", "L … L"],
  ["H", "↑", "l", "l", "L", "q₀ … q₆"],
  ["H", "↑", "l", "h", "L", "q₀ … q₆"],
  ["H", "↑", "h", "l", "L", "q₀ … q₆"],
  ["H", "↑", "h", "h", "H", "q₀ … q₆"],
];
const fn164Table = (hlRow = -1) => tbl(FN164_HEAD, FN164_ROWS, { hl: (i) => i === hlRow, minWidth: "320px", mono: false });

const FN194_HEAD = [MRb, "S₁", "S₀", "CP", "Chế độ", "Q₀", "Q₁", "Q₂", "Q₃"];
const FN194_ROWS = [
  ["L", "X", "X", "X", "Xóa", "L", "L", "L", "L"],
  ["H", "L", "L", "↑", "Giữ", "q₀", "q₁", "q₂", "q₃"],
  ["H", "L", "H", "↑", "Dịch phải", "D_SR", "q₀", "q₁", "q₂"],
  ["H", "H", "L", "↑", "Dịch trái", "q₁", "q₂", "q₃", "D_SL"],
  ["H", "H", "H", "↑", "Nạp song song", "P₀", "P₁", "P₂", "P₃"],
];
const fn194Table = (hlRow = -1) => tbl(FN194_HEAD, FN194_ROWS, { hl: (i) => i === hlRow, minWidth: "420px", mono: false });

// ---------------------------------------------------------------------------
// render
// ---------------------------------------------------------------------------
function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Đọc</strong> bảng chức năng của IC: hiểu H, L, h, l, X, q và dấu ↑ trong bảng." }),
        el("li", { html: "<strong>Điều khiển</strong> 74LS164 (SIPO 8 bit) và <strong>lập bảng trạng thái</strong> theo từng xung CP." }),
        el("li", { html: "<strong>Chọn chế độ</strong> giữ / dịch phải / dịch trái / nạp song song của 74LS194 bằng S₁S₀." }),
        el("li", { html: "<strong>Ghép</strong> nhiều IC để mở rộng số bit của thanh ghi dịch." }),
        el("li", { html: "<strong>Dựng</strong> mạch đếm vòng và mạch đếm Johnson từ một 74LS194." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại: thanh ghi dịch và phép xoay (bài 66 đến 70), mạch đếm vòng (bài 71), mạch đếm Johnson (bài 72), bộ chọn kênh MUX (bài 25), và ý niệm chân xóa không đồng bộ. Ta không lắp flip-flop rời nữa mà <em>dùng IC có sẵn</em>.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Mua một IC, rồi dùng thế nào?",
      p(
        "Trong thực tế không ai ráp 8 flip-flop rời để làm một thanh ghi dịch 8 bit. Người ta mua một <strong>IC</strong> (vi mạch: một con chip đã đóng gói, có nhiều chân kim loại), bên trong đã có sẵn flip-flop và dây nối. Với 74LS164, IC nhỏ có <strong>14 chân</strong>.",
      ),
      note(
        "Hãy tự hỏi trước khi đọc tiếp:",
        "bạn cầm trên tay con chip 14 chân, chỉ nhìn thấy các chân kim loại. Làm sao biết nên nối dữ liệu vào chân nào, chân nào là xung clock, và <em>mỗi xung clock</em> chip sẽ làm gì với 8 bit bên trong?",
      ),
      p(
        "Câu trả lời nằm ở <strong>bảng chức năng</strong> (function table: bảng do nhà sản xuất cung cấp, cho biết với mỗi tổ hợp mức ở các chân điều khiển thì ngõ ra sẽ ra sao). Đọc bảng chức năng là kỹ năng chính của bài này.",
      ),
      note(
        "Ví von và chỗ khác thực tế:",
        "IC giống một chiếc <em>điều khiển từ xa</em> có sách hướng dẫn: nút nào bấm thì máy làm gì đều ghi trong sách. Khác ở chỗ: IC không bao giờ “tự quyết”. Nó chỉ làm đúng một hàng của bảng, theo mức điện áp bạn đặt lên các chân <em>ngay tại cạnh lên của xung CP</em>.",
        "warning",
      ),
      p("<strong>Tóm ý:</strong> muốn dùng IC, ta không cần biết dây bên trong; ta chỉ cần biết tên chân và đọc đúng bảng chức năng."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: đọc IC và bảng chức năng",
      el("h3", { text: "3.1 Cách đọc một bảng chức năng" }),
      p(
        "Mỗi hàng của bảng là một <em>tình huống</em>: vế trái ghi mức ở các chân vào, vế phải ghi ngõ ra sau đó. Bảng dùng một số ký hiệu riêng, hãy học thuộc chúng trước:",
      ),
      tbl(
        ["Ký hiệu", "Ý nghĩa"],
        [
          ["H, L", "mức cao (High, tương ứng logic 1) và mức thấp (Low, tương ứng logic 0)"],
          ["h, l (chữ thường)", "mức của chân vào <strong>ngay trước</strong> cạnh lên của CP"],
          ["X", "tùy ý (don't care): chân đó mức nào cũng không ảnh hưởng"],
          ["↑", "cạnh lên của xung clock (từ L lên H)"],
          ["q₀, q₁, …", "giá trị <strong>cũ</strong> của Q₀, Q₁, … trước cạnh lên"],
        ],
        { mono: false, minWidth: "300px" },
      ),
      p(
        "Datasheet (tài liệu kỹ thuật của IC) gọi chân clock là <strong>CP</strong> (Clock Pulse). Đó chính là CK mà ta đã dùng suốt chương này. Tên chân xóa là <strong>" + MRb + "</strong> (Master Reset: xóa chủ). Dấu gạch trên nghĩa là chân này <strong>tác động mức thấp</strong>: kéo xuống L thì mới xóa.",
      ),
      exampleCard("Ví dụ minh hoạ 1: đọc một bảng chức năng (IC giả 2 bit)", {
        given:
          "Một IC giả có hai flip-flop với bảng: <span class='mono'>" + MRb + " = L</span> thì Q₀ = Q₁ = L; còn <span class='mono'>" + MRb + " = H</span> và CP ↑ thì Q₀ = D (H nếu d = h, L nếu d = l), Q₁ = q₀. Cho " +
          MRb + " = H, ban đầu <span class='mono'>Q₀Q₁ = 10</span>. Ngay trước cạnh lên, chân D = H. Tìm Q₀Q₁ sau xung.",
        steps: [
          ["Chọn hàng: " + MRb + " = H, CP có cạnh ↑, D = h.", "Chỉ có đúng một hàng khớp với các mức đang đặt trên chân; ta chỉ đọc hàng đó."],
          ["Ngõ Q₀ = D. Vì D = h nên Q₀ = H = 1.", "Ngõ vào D được lấy mẫu tại cạnh lên; chữ thường h chỉ đúng thời điểm đó."],
          ["Ngõ Q₁ = q₀. Giá trị cũ q₀ = 1 nên Q₁ = 1.", "Chữ thường q nghĩa là giá trị <em>trước</em> cạnh, nên Q₁ lấy Q₀ cũ, không lấy Q₀ mới."],
        ],
        result: "<span class='mono'>Q₀Q₁ = 11</span>.",
        check: "Đây đúng là phép dịch phải 1 ô với bit vào D = 1: bit mới vào Q₀, bit cũ của Q₀ sang Q₁. Nếu ngay sau cạnh lên D đổi thành 0, Q vẫn là 11 cho tới cạnh sau.",
        mistake: "Dùng Q₀ <em>mới</em> (đã bằng 1 nhờ D) để tính Q₁. Trong trường hợp này kết quả vô tình giống nhau, nhưng nếu D = l thì Q₁ vẫn phải bằng q₀ cũ = 1, không phải 0.",
      }),
      p("<strong>Tóm ý:</strong> chữ thường (h, l, q) nói về lúc <em>trước</em> cạnh lên; X là tùy ý; chân có gạch trên tác động khi ở mức L."),

      el("h3", { text: "3.2 74LS164: thanh ghi dịch 8 bit vào nối tiếp, ra song song" }),
      p(
        "<strong>74LS164</strong> là thanh ghi dịch phải <strong>SIPO 8 bit</strong> (vào nối tiếp, ra song song, bài 68). Chữ “LS” chỉ họ mạch tích hợp (họ logic), ta sẽ gặp ở chương sau; bây giờ chỉ cần coi nó là tên IC. Sơ đồ chân (nhìn từ trên xuống, khe tròn ở phía trên):",
      ),
      el("div", { style: { display: "flex", justifyContent: "center", overflowX: "auto" } }, [drawIC(IC164_SPEC())]),
      tbl(
        ["Chân", "Tên", "Vai trò"],
        [
          ["1, 2", "A, B", "ngõ vào dữ liệu nối tiếp (hai chân, xem dưới)"],
          ["8", "CP", "xung clock, tác động cạnh lên"],
          ["9", MRb, "xóa tất cả Q về 0, tác động mức thấp"],
          ["3, 4, 5, 6", "Q₀ … Q₃", "ngõ ra song song"],
          ["10, 11, 12, 13", "Q₄ … Q₇", "ngõ ra song song"],
          ["14 và 7", "V<sub>CC</sub> và GND", "nguồn +5 V và mass (nối cho IC có điện)"],
        ],
        { mono: false, minWidth: "320px" },
      ),
      p(
        "Điểm lạ: IC có <strong>hai</strong> chân dữ liệu A và B. Bên trong, hai chân đi qua một cổng AND, và kết quả <strong>A · B</strong> mới là bit đi vào tầng đầu tiên (Q₀). Vì AND chỉ ra 1 khi cả hai cùng 1, ta dùng hai chân như sau: một chân là <em>dữ liệu</em>, chân kia là <em>cho phép</em>. Nếu chân cho phép bằng 0 thì bất kể dữ liệu là gì, chỉ có số 0 đi vào.",
      ),
      p("Bảng chức năng của 74LS164 (A, B viết theo mức ngay trước cạnh lên):"),
      fn164Table(),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Hàng 1: <strong>" + MRb + " = L</strong> thì mọi Q về L ngay, <em>không cần CP</em> (đây là xóa <strong>không đồng bộ</strong>: không chờ xung)." }),
        el("li", { html: "Bốn hàng còn lại (" + MRb + " = H, có cạnh ↑): Q₀ nhận A · B, còn Q₁ … Q₇ nhận q₀ … q₆: <strong>dịch phải một ô</strong>." }),
      ]),
      exampleCard("Ví dụ minh hoạ 2: một xung CP trên 74LS164", {
        given: "74LS164 đang ở <span class='mono'>Q₀…Q₇ = 10100000</span>, " + MRb + " = H. Tính trạng thái sau một cạnh lên CP trong hai trường hợp: (a) A = 1, B = 1; (b) A = 1, B = 0.",
        steps: [
          ["(a) Dữ liệu vào tầng 0 là A · B = 1 · 1 = 1.", "Cổng AND bên trong cho 1 khi cả hai chân cùng bằng 1."],
          ["(a) Q₀ ← 1, rồi Q₁ ← q₀ = 1, Q₂ ← q₁ = 0, Q₃ ← q₂ = 1, Q₄ … Q₇ ← 0, 0, 0, 0.", "Tất cả tầng chép cùng lúc từ giá trị <em>cũ</em> (bảng: Q₁ … Q₇ = q₀ … q₆)."],
          ["(b) Dữ liệu vào tầng 0 là A · B = 1 · 0 = 0 (dù A = 1).", "B = 0 làm cổng AND ra 0: chân B đang “chặn” dữ liệu."],
          ["(b) Q₀ ← 0; các tầng còn lại dịch giống (a).", "Phần dịch không phụ thuộc A, B; chỉ bit vào Q₀ phụ thuộc."],
        ],
        result: "(a) <span class='mono'>" + str(nextState(bits("10100000"), "right", { ser: 1 })) + "</span>; (b) <span class='mono'>" + str(nextState(bits("10100000"), "right", { ser: 0 })) + "</span> (thứ tự Q₀…Q₇).",
        check: "Hai kết quả chỉ khác nhau ở Q₀, đúng như ta đã nói: A, B chỉ quyết định bit vào. Ở cả hai trường hợp, Q₁ … Q₇ = <span class='mono'>1010000</span>, chính là Q₀ … Q₆ cũ (1010000) dịch sang phải một ô.",
        mistake: "Cho rằng A = 1 là đủ để đưa bit 1 vào. Nếu B = 0 thì vẫn chỉ đưa số 0 vào. Cần cả A = 1 và B = 1.",
      }),
      note("Lỗi thường gặp:", "nối chân B của 74LS164 xuống 0 thì chỉ có số 0 đi vào thanh ghi. Để hở thì họ LS thường được hiểu là H nhưng dễ nhiễu (với 74HC thì không xác định), nên luôn nối chân thừa <strong>tường minh</strong> lên mức H.", "warning"),
      p("<strong>Tóm ý:</strong> 74LS164 = thanh ghi SIPO 8 bit; bit vào = A · B; " + MRb + " = L xóa ngay, không chờ CP."),

      el("h3", { text: "3.3 74LS194: thanh ghi dịch đa năng 4 bit" }),
      p(
        "74LS164 chỉ biết một việc: dịch phải. <strong>74LS194</strong> là thanh ghi dịch <strong>đa năng</strong> (universal shift register): một IC làm được bốn việc là giữ nguyên, dịch phải, dịch trái và nạp song song. Hai chân chọn chế độ <strong>S₁</strong> và <strong>S₀</strong> (Select: chân chọn) cho IC biết ở xung này phải làm việc nào.",
      ),
      el("div", { style: { display: "flex", justifyContent: "center", overflowX: "auto" } }, [drawIC(IC194_SPEC())]),
      tbl(
        ["Chân", "Tên", "Vai trò"],
        [
          ["1", MRb, "xóa tất cả Q về 0, tác động mức thấp, không đồng bộ"],
          ["2", "D_SR", "ngõ vào nối tiếp khi <strong>dịch phải</strong> (Serial Right)"],
          ["7", "D_SL", "ngõ vào nối tiếp khi <strong>dịch trái</strong> (Serial Left)"],
          ["3, 4, 5, 6", "P₀ … P₃", "ngõ vào song song, dùng khi nạp"],
          ["9, 10", "S₀, S₁", "chọn chế độ"],
          ["11", "CP", "xung clock, tác động cạnh lên"],
          ["15, 14, 13, 12", "Q₀, Q₁, Q₂, Q₃", "ngõ ra song song"],
          ["16 và 8", "V<sub>CC</sub> và GND", "nguồn và mass"],
        ],
        { mono: false, minWidth: "320px" },
      ),
      note(
        "Chú ý thứ tự chân Q:",
        "trên vỏ IC, Q₀ ở chân 15 còn Q₃ ở chân 12, tức là số chân đi <em>ngược</em> với chỉ số Q. Khi nối dây, hãy tra theo tên (Q₀, Q₃), đừng đoán theo thứ tự số chân.",
        "warning",
      ),
      p(
        "Hướng dịch của IC trùng với quy ước của cả chương: <strong>dịch phải là Q₀ → Q₃</strong>, dịch trái là Q₃ → Q₀. Bảng chức năng (khi " + MRb + " = H, các hàng có cạnh lên CP):",
      ),
      fn194Table(),
      p(
        "<strong>Vì sao một IC làm được bốn việc?</strong> Bên trong, trước mỗi flip-flop có một bộ chọn kênh <strong>MUX 4 → 1</strong> (bài 25). S₁S₀ chính là hai chân chọn của MUX, và bốn ngõ vào của MUX là: chính Q của tầng đó (giữ), Q của tầng bên trái (dịch phải), Q của tầng bên phải (dịch trái), chân P (nạp). Ở bài 69 và 70 bạn đã gặp MUX 2 → 1 trước flip-flop; ở đây chỉ mở rộng lên 4 nguồn. (Mạch trong IC dùng flip-flop RS có cổng đảo, nhưng hoạt động tương đương flip-flop D.)",
      ),
      exampleCard("Ví dụ minh hoạ 3: cùng một trạng thái, bốn chế độ", {
        given:
          "74LS194 đang ở <span class='mono'>Q₀Q₁Q₂Q₃ = 0110</span>, " + MRb + " = H, P₀P₁P₂P₃ = 1101, D_SR = 1, D_SL = 0. Tính trạng thái sau một cạnh lên CP với S₁S₀ = 00, 01, 10, 11.",
        steps: [
          ["S₁S₀ = 00 (giữ): Q₀Q₁Q₂Q₃ = q₀q₁q₂q₃ = 0110.", "Hàng “Giữ” của bảng: mỗi tầng nạp lại chính giá trị của nó."],
          ["S₁S₀ = 01 (dịch phải): Q₀ = D_SR = 1, Q₁ = q₀ = 0, Q₂ = q₁ = 1, Q₃ = q₂ = 1 ⇒ 1011.", "Hàng “Dịch phải”: bit vào ở đầu Q₀, các bit cũ trượt về phía Q₃; q₃ cũ bị đẩy ra ngoài."],
          ["S₁S₀ = 10 (dịch trái): Q₀ = q₁ = 1, Q₁ = q₂ = 1, Q₂ = q₃ = 0, Q₃ = D_SL = 0 ⇒ 1100.", "Hàng “Dịch trái”: bit vào ở đầu Q₃, các bit cũ trượt về phía Q₀; q₀ cũ bị đẩy ra ngoài."],
          ["S₁S₀ = 11 (nạp): Q₀Q₁Q₂Q₃ = P₀P₁P₂P₃ = 1101.", "Hàng “Nạp song song”: dữ liệu cũ bị bỏ; tại cạnh lên CP, Q = P."],
        ],
        result: "Lần lượt: giữ <span class='mono'>" + str(nextState(bits("0110"), "hold", {})) + "</span>; phải <span class='mono'>" + str(nextState(bits("0110"), "right", { dsr: 1 })) + "</span>; trái <span class='mono'>" + str(nextState(bits("0110"), "left", { dsl: 0 })) + "</span>; nạp <span class='mono'>" + str(nextState(bits("0110"), "load", { p: bits("1101") })) + "</span> (thứ tự Q₀Q₁Q₂Q₃).",
        check: "Bốn chế độ cho bốn kết quả khác nhau (0110, 1011, 1100, 1101) từ cùng một trạng thái và cùng các ngõ vào, nên S₁S₀ thực sự chọn hàng của bảng. Ở hai chế độ dịch, bit bị đẩy ra ngoài (q₃ khi dịch phải, q₀ khi dịch trái) biến mất khỏi IC.",
        mistake: "Nhầm S₁S₀ = 01 với 10. Dịch <em>phải</em> là <span class='mono'>S₁S₀ = 01</span> (dùng D_SR); dịch <em>trái</em> là <span class='mono'>10</span> (dùng D_SL). Nhầm chân D_SR với D_SL cũng cho kết quả sai tương tự.",
      }),
      tryBox(
        "74LS194 đang ở <span class='mono'>Q₀Q₁Q₂Q₃ = 1100</span>, S₁S₀ = 01, D_SR = 0. Sau một CP, trạng thái là gì?",
        "Dịch phải: Q₀ ← D_SR = 0, Q₁ ← q₀ = 1, Q₂ ← q₁ = 1, Q₃ ← q₂ = 0. Đáp: <span class='mono'>" + str(nextState(bits("1100"), "right", { dsr: 0 })) + "</span>.",
      ),
      p("<strong>Tóm ý:</strong> 74LS194 = bốn chế độ chọn bằng S₁S₀ (00 giữ, 01 phải, 10 trái, 11 nạp); " + MRb + " = L xóa ngay."),

      el("h3", { text: "3.4 Ghép nhiều IC để có thêm bit" }),
      p(
        "Một IC chỉ có 4 hoặc 8 bit. Muốn nhiều bit hơn, ta <strong>ghép nối tiếp</strong>: bit bị đẩy ra ở Q cuối của IC thứ nhất được đưa vào ngõ vào nối tiếp của IC thứ hai, giống như hai hàng người nối đuôi nhau. Quy tắc:",
      ),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Dịch phải: <strong>Q cuối của IC1 → ngõ vào nối tiếp của IC2</strong>; dữ liệu mới vào ngõ vào nối tiếp của IC1." }),
        el("li", { html: "Dịch trái thì ngược lại: Q đầu (Q₀) của IC2 → ngõ vào nối tiếp trái của IC1." }),
        el("li", { html: "Các chân <strong>chung</strong> phải nối chung hai IC để chúng hành động đồng bộ: CP, " + MRb + ", và với 74LS194 còn có S₁, S₀." }),
      ]),
      exampleCard("Ví dụ minh hoạ 4: hai 74LS194 thành thanh ghi 8 bit dịch phải", {
        given:
          "IC1 và IC2 đều là 74LS194, cùng S₁S₀ = 01 (dịch phải), CP chung, ban đầu cả hai là 0000. Nối <span class='mono'>Q₃(IC1) → D_SR(IC2)</span>. Đưa D_SR(IC1) = 1 trong 5 xung đầu, sau đó D_SR(IC1) = 0. Viết trạng thái (Q₀…Q₃ của IC1, rồi Q₀…Q₃ của IC2) sau mỗi xung.",
        steps: [
          ["Xung 1: IC1 dịch phải và nhận 1 ⇒ 1000. IC2 nhận Q₃ cũ của IC1 (0) ⇒ 0000.", "IC2 lấy Q₃ của IC1 <em>trước</em> cạnh lên, giống hai tầng liền kề trong một thanh ghi dịch."],
          ["Xung 2, 3, 4: IC1 lần lượt 1100, 1110, 1111; IC2 vẫn 0000.", "Mỗi xung thêm một bit 1 vào đầu IC1; Q₃(IC1) vẫn bằng 0 cho tới khi bit 1 đầu tiên đến nơi."],
          ["Xung 5: IC1 = 1111 (vẫn nhận 1); Q₃(IC1) cũ = 1 nên IC2 = 1000.", "Bit 1 đầu tiên bước qua ranh giới từ IC1 sang IC2."],
          ["Xung 6 (D_SR(IC1) = 0): IC1 = 0111, IC2 = 1100.", "Số 0 mới vào Q₀ của IC1; Q₃(IC1) cũ = 1 tiếp tục sang IC2."],
        ],
        result: "Sau xung 5: IC1 = <span class='mono'>1111</span>, IC2 = <span class='mono'>1000</span>; sau xung 6: IC1 = <span class='mono'>0111</span>, IC2 = <span class='mono'>1100</span>.",
        check: "Ghép lại thành một dãy 8 bit Q₀…Q₇ = IC1 rồi IC2: sau xung 5 là 11111000 (năm bit 1 đã vào, đứng liền nhau từ đầu), sau xung 6 là 01111100: cả dãy đã trượt một ô sang phải và bit 0 vào đầu. Đúng hành vi của một thanh ghi 8 bit.",
        mistake: "Quên nối chung CP của hai IC (hoặc để S₁S₀ khác nhau). Khi đó hai nửa không dịch cùng lúc, và bit đi qua ranh giới bị mất hoặc nhân đôi.",
      }),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "12px" } }, [
        el("h3", { text: "Ví dụ thực tế: thêm chân ra cho vi điều khiển", style: { marginTop: 0 } }),
        el("p", { class: "small", html: "<strong>Ở đâu:</strong> một vi điều khiển nhỏ chỉ có vài chân. Muốn điều khiển 8 đèn LED mà không đủ chân, người ta nối một IC thanh ghi dịch SIPO (như 74LS164 hoặc họ hàng của nó). Vi điều khiển chỉ cần <strong>hai chân</strong>: một chân dữ liệu (nối với A, còn B nối H) và một chân xung CP. Nó đẩy lần lượt 8 bit vào, và 8 ngõ ra Q₀ … Q₇ giữ trạng thái cho 8 LED." }),
        el("p", { class: "small", html: "<strong>Nếu không có:</strong> 8 đèn LED cần 8 chân riêng. Ghép thêm IC theo cách ở mục 3.4 thì 16 LED vẫn chỉ cần <strong>hai chân</strong> (dây CP dùng chung), và 24 LED cũng vậy." }),
        el("p", { class: "small", html: "<strong>Hãy thử:</strong> để thắp 8 LED theo mẫu 10100000 (Q₀ … Q₇) bạn phải đưa vào bao nhiêu bit và theo thứ tự nào? (Đáp: 8 bit, đưa <em>bit của Q₇ trước</em>, tức 0, 0, 0, 0, 0, 1, 0, 1; vì bit vào đầu tiên sẽ bị đẩy đến cuối dãy.)" }),
      ]),
      p("<strong>Tóm ý:</strong> ghép IC = nối Q cuối của IC này vào ngõ vào nối tiếp của IC kia, và dùng chung CP, " + MRb + " (cùng S₁S₀ nếu có)."),

    ),
  );

  // ===== 4. Ví dụ từng bước =====
  // VD1: 74LS164, tables are generated by the same nextState() used by the widgets.
  const AB = [[1, 1], [1, 1], [0, 1], [1, 0], [1, 1], [0, 1], [1, 1], [1, 1]];
  let q164 = bits("00000000");
  const rows164 = [["đầu", "–", "–", "–", str(q164)]];
  AB.forEach(([a, b], i) => {
    q164 = nextState(q164, "right", { ser: a & b });
    rows164.push([`CP${i + 1}`, a, b, a & b, str(q164)]);
  });
  // VD2: 74LS194 with mixed modes.
  const STEPS194 = [
    { s: "11", data: "P₀P₁P₂P₃ = 1001", mode: "load", io: { p: bits("1001") }, why: "nạp song song: Q = P" },
    { s: "01", data: "D_SR = 1", mode: "right", io: { dsr: 1 }, why: "dịch phải: Q₀ ← 1, Q₁ ← 1, Q₂ ← 0, Q₃ ← 0" },
    { s: "10", data: "D_SL = 0", mode: "left", io: { dsl: 0 }, why: "dịch trái: Q₀ ← 1, Q₁ ← 0, Q₂ ← 0, Q₃ ← 0" },
    { s: "00", data: "–", mode: "hold", io: {}, why: "giữ nguyên" },
    { s: "10", data: "D_SL = 1", mode: "left", io: { dsl: 1 }, why: "dịch trái: Q₀ ← 0, Q₁ ← 0, Q₂ ← 0, Q₃ ← 1" },
    { s: "01", data: "D_SR = 0", mode: "right", io: { dsr: 0 }, why: "dịch phải: Q₀ ← 0, Q₁ ← 0, Q₂ ← 0, Q₃ ← 0" },
  ];
  let q194 = bits("0000");
  const rows194 = [["đầu", "–", "–", str(q194), ""]];
  STEPS194.forEach((st, i) => {
    q194 = nextState(q194, st.mode, st.io);
    rows194.push([`CP${i + 1}`, st.s, st.data, str(q194), st.why]);
  });
  // VD3: ring counter, VD4: Johnson.
  let qr = nextState(bits("0000"), "load", { p: bits("1000") });
  const rowsRing = [["đầu", "–", "0000"], ["CP1", "11 (nạp 1000)", str(qr)]];
  for (let i = 2; i <= 6; i++) {
    qr = nextState(qr, "right", { dsr: qr[3] });
    rowsRing.push([`CP${i}`, "01", str(qr)]);
  }
  let qj = bits("0000");
  const rowsJ = [["đầu (sau khi xóa)", "–", str(qj), "0 → 1"]];
  for (let i = 1; i <= 9; i++) {
    const dsr = 1 - qj[3];
    qj = nextState(qj, "right", { dsr });
    rowsJ.push([`CP${i}`, "01", str(qj), ""]);
  }
  // fill the "D_SR = NOT Q3" column from the previous row
  for (let i = 1; i < rowsJ.length; i++) rowsJ[i][3] = String(1 - Number(rowsJ[i - 1][2][3]));
  rowsJ[0][3] = "–";

  container.appendChild(
    section(
      "Ví dụ từng bước: điều khiển IC qua nhiều xung",
      el("h3", { text: "Ví dụ 5: 74LS164 nhận một chuỗi (A, B)" }),
      p(
        "<strong>Đề:</strong> " + MRb + " = H, ban đầu 74LS164 đã xóa <span class='mono'>Q₀…Q₇ = 00000000</span>. Tại 8 cạnh lên CP liên tiếp, cặp (A, B) lần lượt là (1,1), (1,1), (0,1), (1,0), (1,1), (0,1), (1,1), (1,1). Lập bảng trạng thái. Hãy tự dự đoán vài hàng trước khi nhìn bảng.",
      ),
      p(
        "<strong>Giải từng bước.</strong> Ở mỗi xung, ta làm hai việc: (1) tính bit vào <span class='mono'>A · B</span>; (2) dịch phải cả dãy một ô và đặt bit vào ở Q₀. Ví dụ CP1: A · B = 1, nên Q₀ = 1 và các Q còn lại là Q cũ dịch phải (toàn 0): 10000000. CP2: A · B = 1 nên Q₀ = 1, Q₁ = q₀ cũ = 1: 11000000. CP3: A · B = 0 nên Q₀ = 0, Q₁ = q₀ cũ = 1, Q₂ = q₁ cũ = 1: 01100000. Các hàng sau làm tương tự:",
      ),
      tbl(["Sau CP", "A", "B", "A·B", "Q₀Q₁Q₂Q₃Q₄Q₅Q₆Q₇"], rows164, { minWidth: "360px", hl: (i) => i === 4 }),
      p(
        "<strong>Chú ý hàng CP4 (tô màu):</strong> A = 1 nhưng B = 0 nên A · B = 0, chỉ số 0 đi vào. Nếu lúc này kéo " + MRb + " xuống L thì cả 8 ngõ ra về <span class='mono'>00000000</span> ngay lập tức, không cần chờ CP.",
      ),
      note(
        "Kiểm tra:",
        "đọc cột A · B từ trên xuống: 1, 1, 0, 0, 1, 0, 1, 1. Bit vào sau cùng (CP8, bằng 1) đang ở Q₀, bit vào đầu tiên (CP1, bằng 1) đã đi tới Q₇. Cuối cùng, <span class='mono'>Q₀…Q₇ = 11010011</span>, tức dãy bit vào đọc <em>ngược</em> thời gian. Đây là điểm cần nhớ: bit nào vào trước thì nằm xa Q₀ hơn.",
      ),
      tryBox(
        "giữ nguyên chuỗi A như trên (1, 1, 0, 1) nhưng B luôn bằng 1. Sau 4 xung đầu, <span class='mono'>Q₀…Q₇</span> là gì?",
        "Bit vào là 1, 1, 0, 1. Bit vào gần nhất (1) nằm ở Q₀, kế đó là 0, rồi 1, 1. Đáp: <span class='mono'>10110000</span>.",
      ),

      el("h3", { text: "Ví dụ 6: 74LS194 đổi chế độ liên tục" }),
      p(
        "<strong>Đề:</strong> " + MRb + " = H, ban đầu <span class='mono'>Q₀Q₁Q₂Q₃ = 0000</span>. Sáu xung CP liên tiếp dùng S₁S₀ và dữ liệu cho trong bảng. Lập bảng trạng thái.",
      ),
      p(
        "<strong>Giải từng bước.</strong> Với mỗi xung, bạn tra S₁S₀ trong bảng chức năng, chọn đúng hàng, rồi tính từng Q từ giá trị cũ. Hàng CP1: S₁S₀ = 11 là nạp, nên tại cạnh lên CP, Q = P = 1001. Hàng CP2: S₁S₀ = 01 là dịch phải với D_SR = 1: Q₀ = 1, Q₁ = q₀ = 1, Q₂ = q₁ = 0, Q₃ = q₂ = 0 ⇒ 1100. Các xung sau tương tự.",
      ),
      tbl(["Sau CP", "S₁S₀", "Dữ liệu", "Q₀Q₁Q₂Q₃", "Giải thích"], rows194, { minWidth: "460px", hl: (i) => i === 4 }),
      p(
        "<strong>Chú ý hàng CP4 (tô màu):</strong> S₁S₀ = 00 nên IC giữ nguyên dù CP vẫn chạy. Đây là cách “tạm dừng” một thanh ghi mà không cần tắt clock.",
      ),
      note("Kiểm tra:", "ở CP5 (dịch trái), bit 1 ở Q₀ bị đẩy ra ngoài còn D_SL = 1 đi vào Q₃: 1000 thành 0001. Ở CP6 (dịch phải), bit 1 ở Q₃ bị đẩy ra ngoài còn D_SR = 0 đi vào Q₀: 0001 thành 0000. Bit đã rơi ra ngoài không quay lại, nên cuối cùng chỉ còn 0000."),
      tryBox(
        "74LS194 đang <span class='mono'>Q₀Q₁Q₂Q₃ = 1010</span>, S₁S₀ = 10, D_SL = 1. Sau một CP là gì?",
        "Đáp: <span class='mono'>" + str(nextState(bits("1010"), "left", { dsl: 1 })) + "</span>. Dịch trái: Q₀ ← q₁ = 0, Q₁ ← q₂ = 1, Q₂ ← q₃ = 0, Q₃ ← D_SL = 1.",
      ),

      el("h3", { text: "Ví dụ 7: đếm vòng bằng một 74LS194" }),
      p(
        "<strong>Cách nối:</strong> nối <span class='mono'>D_SR = Q₃</span>. Khi dịch phải, bit ra khỏi Q₃ quay về Q₀: đúng phép xoay phải của mạch đếm vòng (bài 71). Khác với bài 71, ta không cần các chân " + ov("PRE") + " / " + ov("CLR") + " để khởi động: chỉ cần một xung ở chế độ nạp (S₁S₀ = 11) với P₀P₁P₂P₃ = 1000, rồi chuyển sang S₁S₀ = 01.",
      ),
      p("<strong>Đề:</strong> khởi động như trên và cấp tiếp 5 xung dịch phải. Lập bảng trạng thái."),
      tbl(["Sau CP", "S₁S₀", "Q₀Q₁Q₂Q₃"], rowsRing, { minWidth: "300px", hl: (i) => i === 5 }),
      p(
        "<strong>Giải thích:</strong> CP1 nạp 1000. Ở CP2, D_SR = Q₃ = 0 nên Q₀ = 0 và bit 1 dịch sang Q₁ (0100). Cứ thế bit 1 đi qua Q₂, Q₃. Ở CP5 (hàng tô màu), Q₃ = 1 nên D_SR = 1 và Q₀ nhận lại bit 1: 1000. Vậy mạch lặp sau 4 xung (MOD-4).",
      ),
      note("Kiểm tra:", "mọi hàng đều có đúng một bit 1 (one-hot) và trạng thái lặp lại sau 4 xung, giống hệt mạch đếm vòng 4 bit ở bài 71."),
      tryBox(
        "nạp P₀P₁P₂P₃ = 0010 rồi dịch phải 2 xung (D_SR = Q₃). Kết quả?",
        "0010 → 0001 → 1000. Đáp: <span class='mono'>1000</span>; bit 1 từ Q₂ sang Q₃, rồi quay vòng về Q₀.",
      ),

      el("h3", { text: "Ví dụ 8: mạch đếm Johnson bằng một 74LS194" }),
      p(
        "<strong>Cách nối:</strong> <span class='mono'>D_SR = " + Q3b + "</span>, tức là đưa Q₃ qua một cổng NOT rồi mới vào D_SR (mạch Johnson ở bài 72). Khởi động bằng cách kéo " + MRb + " xuống L một lúc (xóa không đồng bộ về 0000), thả lên H, rồi đặt S₁S₀ = 01 và cấp xung.",
      ),
      p("<strong>Đề:</strong> bắt đầu 0000, cấp 9 xung dịch phải. Lập bảng trạng thái và ghi giá trị D_SR đang đặt trước mỗi xung."),
      tbl(["Sau CP", "S₁S₀", "Q₀Q₁Q₂Q₃", "D_SR = " + Q3b + " lúc cạnh lên"], rowsJ, { minWidth: "380px", hl: (i) => i === 8 }),
      p(
        "<strong>Giải thích:</strong> ban đầu Q₃ = 0 nên D_SR = " + Q3b + " = 1, các xung đầu đưa dần số 1 vào: 1000, 1100, 1110, 1111. Sau CP4, Q₃ = 1 nên D_SR = 0 và số 0 bắt đầu được đưa vào: 0111, 0011, 0001, 0000. Ở CP8 (hàng tô màu), mạch quay về 0000, nên có <strong>8 trạng thái</strong> khác nhau (bằng 2 × số bit, đúng với mạch Johnson). CP9 lặp lại 1000.",
      ),
      note("Kiểm tra:", "dãy 0000 → 1000 → 1100 → 1110 → 1111 → 0111 → 0011 → 0001 → 0000 khớp với chuỗi đã học ở bài Johnson; mỗi lần chỉ đổi đúng một bit."),
      tryBox(
        "Johnson 4 bit từ 0000. Sau 5 xung CP, trạng thái là gì?",
        "1000 → 1100 → 1110 → 1111 → 0111. Đáp: <span class='mono'>0111</span> (Q₀Q₁Q₂Q₃).",
      ),
      note(
        "Lỗi thường gặp:",
        "(1) Nghĩ " + MRb + " chờ cạnh CP. Thực tế xóa <strong>ngay</strong>, và khi " + MRb + " = L thì mọi xung CP bị bỏ qua. (2) Dùng D_SR khi dịch trái hoặc ngược lại: chỉ chân của <em>chế độ đang chọn</em> mới được đọc. (3) Quên chuyển S₁S₀ từ 11 về 01 sau khi nạp: IC cứ nạp lại 1000 ở mọi xung, đếm vòng đứng yên.",
        "warning",
      ),
      p("<strong>Tóm ý:</strong> điều khiển IC chỉ là lặp lại ba bước: xem S₁S₀ và mức các chân, chọn hàng bảng, tính Q mới từ Q cũ. Hồi tiếp Q₃ thành đếm vòng, hồi tiếp " + Q3b + " thành Johnson."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Thử tự tay: hai IC ảo",
      p("Hai IC dưới đây chạy đúng bảng chức năng ở trên. Mức điện áp từng chân được tô màu trên hình IC (cam là 1, xanh là 0), và <strong>hàng của bảng đang được dùng sẽ sáng lên</strong>. Hãy dự đoán trước, rồi mới bấm CP."),
      el("h3", { text: "IC thứ nhất: 74LS164" }),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Đặt A = 1, B = 1 rồi bấm CP vài lần. Q₀ nhận bit nào, các Q khác làm gì?" }),
        el("li", { html: "Đặt B = 0 (giữ A = 1) và bấm CP: có bit 1 nào vào được không? Hàng nào của bảng sáng lên?" }),
        el("li", { html: "Chọn dự đoán Q₀ (0 hoặc 1) trước khi bấm CP; widget báo bạn đoán đúng hay sai." }),
        el("li", { html: "Bấm " + MRb + " về L khi chưa bấm CP: các Q có xóa ngay không?" }),
      ]),
      ic164Widget(),
      el("h3", { text: "IC thứ hai: 74LS194", style: { marginTop: "18px" } }),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Nạp trước: S₁ = 1, S₀ = 1, chọn P₀P₃ bất kỳ, bấm CP. Sau đó đổi S₁S₀ sang 01, 10, 00 và quan sát từng chế độ." }),
        el("li", { html: "Dự đoán cả bốn bit (bấm vào các ô dự đoán) trước khi bấm CP." }),
        el("li", { html: "Thử ví dụ 7 và 8 bằng hai nút “Cài sẵn”; hoặc tự đổi ô “Nối D_SR với”." }),
      ]),
      ic194Widget(),
      note("Câu hỏi suy nghĩ:", "ở 74LS194, nếu S₁S₀ = 01 nhưng bạn đổi D_SL liên tục, ngõ ra có bị ảnh hưởng không? (Đáp: không. Chế độ dịch phải chỉ đọc D_SR, còn D_SL chỉ được đọc khi S₁S₀ = 10.)"),
      p("<strong>Tóm ý:</strong> với IC, bạn chỉ cần xác định hàng đang dùng của bảng; widget vừa làm giúp bạn nhìn thấy hàng đó thay đổi theo S₁S₀ và các chân điều khiển."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("shift-register-ics", [
      {
        prompt: "74LS164 có A = 1, B = 0, " + MRb + " = H. Sau một cạnh lên CP, Q₀ bằng bao nhiêu?",
        options: [{ label: "0" }, { label: "1" }, { label: "Giữ nguyên" }, { label: "Không xác định" }],
        answer: 0,
        hint: "Bit đi vào Q₀ là tích của hai chân A và B.",
        explanation: "Dữ liệu vào là A · B = 1 · 0 = 0 nên Q₀ = 0.",
      },
      {
        prompt: "Kéo " + MRb + " của 74LS164 xuống L khi CP đang đứng yên (không có cạnh lên). Điều gì xảy ra?",
        options: [
          { label: "Mọi Q về 0 ngay" },
          { label: "Xóa ở cạnh CP kế tiếp" },
          { label: "Không ảnh hưởng" },
          { label: "Chỉ Q₀ về 0" },
        ],
        answer: 0,
        hint: "Xóa đồng bộ hay không đồng bộ?",
        explanation: MRb + " là ngõ xóa không đồng bộ: có hiệu lực ngay khi ở mức L, không chờ CP.",
      },
      {
        prompt: "74LS194 với S₁S₀ = 01 thực hiện chức năng nào?",
        options: [
          { label: "Giữ" },
          { label: "Dịch phải (Q₀ ← D_SR)" },
          { label: "Dịch trái" },
          { label: "Nạp song song" },
        ],
        answer: 1,
        hint: "Dịch phải: dữ liệu đi Q₀ → Q₃.",
        explanation: "S₁S₀ = 01 là dịch phải, dùng D_SR. Dịch trái là 10, nạp là 11, giữ là 00.",
      },
      {
        prompt: "74LS194 đang Q₀Q₁Q₂Q₃ = 0110, S₁S₀ = 10, D_SL = 0. Sau một CP, trạng thái là:",
        options: [{ label: "0011" }, { label: "1100" }, { label: "0110" }, { label: "1101" }],
        answer: 1,
        hint: "Dịch trái: mỗi Q nhận giá trị cũ của Q bên phải, Q₃ nhận D_SL.",
        explanation: "Q₀ ← q₁ = 1, Q₁ ← q₂ = 1, Q₂ ← q₃ = 0, Q₃ ← D_SL = 0, được 1100.",
      },
      {
        prompt: "Muốn 74LS194 giữ nguyên dữ liệu dù CP vẫn chạy, ta đặt S₁S₀ bằng:",
        options: [{ label: "00" }, { label: "01" }, { label: "10" }, { label: "11" }],
        answer: 0,
        hint: "Chế độ giữ là hàng đầu tiên của bảng chế độ.",
        explanation: "S₁S₀ = 00 là chế độ giữ: mỗi tầng nạp lại chính giá trị của nó.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  const exA = simulateLoadShift();
  container.appendChild(
    section(
      "Bài tập",
      exercise(
        "Bài 1 (dễ): nạp rồi dịch phải",
        "74LS194 ban đầu <span class='mono'>Q₀Q₁Q₂Q₃ = 0000</span>. Nạp 0111 (S₁S₀ = 11, một xung CP), rồi dịch phải 2 xung với D_SR = 0. Viết trạng thái sau mỗi xung.",
        [
          "Xung đầu ở chế độ nạp: tại cạnh lên CP, Q = P.",
          "Hai xung sau ở S₁S₀ = 01: Q₀ ← D_SR = 0 và các bit cũ dịch sang phải một ô.",
        ],
        "Chuỗi trạng thái (thứ tự Q₀Q₁Q₂Q₃): đầu 0000, sau xung nạp <span class='mono'>" + exA[0] + "</span>, sau xung dịch phải thứ nhất <span class='mono'>" + exA[1] + "</span>, sau xung thứ hai <span class='mono'>" + exA[2] + "</span>. Mỗi xung dịch phải đưa số 0 vào Q₀ và đẩy một bit ra khỏi Q₃.",
      ),
      exercise(
        "Bài 2 (vừa): hai 74LS164 thành thanh ghi 16 bit",
        "Hãy nêu cách nối hai 74LS164 thành một thanh ghi dịch 16 bit.",
        [
          "Dữ liệu mới vào IC nào trước? Bit đi ra khỏi IC1 cần đi tới đâu?",
          "Những chân nào hai IC phải dùng chung để chạy cùng nhịp?",
        ],
        "Nối <strong>Q₇ của IC1 vào chân A của IC2</strong>; chân B của IC2 nối mức H (hoặc nối cả A và B của IC2 với Q₇). CP của hai IC nối chung và " + MRb + " của hai IC nối chung. Dữ liệu nối tiếp đưa vào A · B của IC1 (B của IC1 nối H nếu A là dữ liệu). 16 ngõ ra gồm Q₀ … Q₇ của IC1 rồi Q₀ … Q₇ của IC2. Kiểm tra bằng ví dụ 4 (cùng ý ghép nối tiếp): bit vào ở IC1 đi hết 8 xung mới sang IC2.",
      ),
      exercise(
        "Bài 3 (vừa): Johnson 8 bit bằng một 74LS164",
        "Thiết kế mạch đếm Johnson 8 bit chỉ dùng một 74LS164 và một cổng logic. Mạch có bao nhiêu trạng thái?",
        [
          "Mạch Johnson hồi tiếp đảo của Q cuối về ngõ vào nối tiếp.",
          "Ngõ vào nối tiếp của 74LS164 là A · B; chân còn lại phải làm gì để A · B = hồi tiếp?",
        ],
        "Dùng một cổng NOT đưa Q₇ về chân A, nối chân B lên mức H (hoặc nối A và B cùng vào " + ov("Q₇") + "). CP là xung đếm. Khởi động bằng cách kéo " + MRb + " xuống L khi cấp điện để bắt đầu từ 00000000. Mạch có <strong>16 trạng thái</strong> (2 × 8): 00000000, 10000000, 11000000, …, 11111111, 01111111, …, 00000001 rồi lặp lại.",
      ),
      exercise(
        "Bài 4 (khó): hai 74LS194 thành thanh ghi 8 bit hai chiều",
        "Ghép hai 74LS194 thành thanh ghi 8 bit có thể dịch phải và dịch trái. Nêu các đường nối cần thiết.",
        [
          "Gợi ý 1: dịch phải, dữ liệu đi Q₀ → Q₃ của IC1 rồi sang IC2. Bit rơi ra ở Q₃(IC1) cần đi vào chân nào của IC2?",
          "Gợi ý 2: dịch trái, dữ liệu đi từ IC2 trở về IC1. Bit rơi ra ở Q₀(IC2) cần đi vào chân nào của IC1?",
        ],
        "Nối chung S₁, S₀, CP, " + MRb + " của hai IC. <strong>Dịch phải:</strong> Q₃(IC1) → D_SR(IC2); ngõ vào nối tiếp cho cả dãy là D_SR(IC1). <strong>Dịch trái:</strong> Q₀(IC2) → D_SL(IC1); ngõ vào nối tiếp cho cả dãy là D_SL(IC2). Nối cả hai đường thì được thanh ghi 8 bit hai chiều; P₀ … P₃ của hai IC dùng để nạp song song 8 bit.",
      ),
      exercise(
        "Bài 5 (giải thích bằng lời): vì sao gọi là đa năng?",
        "Vì sao 74LS194 được gọi là thanh ghi “đa năng”? Hãy liệt kê các loại thanh ghi đã học mà nó làm được và chỉ ra cách nối hoặc chế độ S₁S₀ tương ứng.",
        [
          "Nhìn lại các loại thanh ghi ở bài 67 đến 71 (SISO, SIPO, PISO, PIPO, hai chiều, đếm vòng).",
          "Với mỗi loại, hỏi: cần chế độ nào của S₁S₀, và ngõ ra nào của IC được lấy ra dùng?",
        ],
        "Chỉ bằng S₁S₀ và cách nối chân, một IC 74LS194 làm được: SISO (dịch phải hoặc trái, lấy ngõ ra ở Q₃ hoặc Q₀), SIPO (dịch rồi đọc cả bốn Q), PISO (nạp bằng S₁S₀ = 11, rồi dịch và lấy một Q), PIPO (chỉ nạp), thanh ghi hai chiều (đổi S₁S₀ giữa 01 và 10), phép xoay và đếm vòng (nối D_SR = Q₃), đếm Johnson (nối D_SR = " + Q3b + "). Vì có thể chọn một trong bốn chế độ ngay lúc chạy và còn tuỳ cách nối bên ngoài, một IC thay được nhiều loại thanh ghi riêng lẻ.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Đọc bảng chức năng: <strong>h/l</strong> là mức chân vào trước cạnh lên, <strong>q</strong> là giá trị cũ, <strong>X</strong> là tùy ý, chân có gạch trên tác động ở mức L.",
        "<strong>74LS164</strong>: thanh ghi SIPO 8 bit, bit vào = <strong>A · B</strong>; " + MRb + " xóa ngay (không đồng bộ).",
        "<strong>74LS194</strong>: bốn chế độ chọn bằng S₁S₀ (<strong>00</strong> giữ, <strong>01</strong> phải, <strong>10</strong> trái, <strong>11</strong> nạp); nối D_SR = Q₃ thành đếm vòng, D_SR = " + Q3b + " thành Johnson.",
        "Ghép IC: nối Q cuối của IC này vào ngõ vào nối tiếp của IC kia, dùng chung CP, " + MRb + " (và S₁S₀). Ứng dụng quen thuộc: mở rộng chân ra cho vi điều khiển.",
        "Kết thúc chương: từ flip-flop đến thanh ghi, truyền nối tiếp và bộ đếm thanh ghi dịch, rồi đến IC thật. Chương sau chuyển sang <strong>đặc tính điện của IC</strong>: mức điện áp, dòng điện và các họ logic.",
      ]),
    ),
  );
}

// Exercise 1 trace: load 0111 then two right shifts with D_SR = 0 (Q0Q1Q2Q3 strings).
function simulateLoadShift() {
  let q = nextState(bits("0000"), "load", { p: bits("0111") });
  const out = [str(q)];
  for (let i = 0; i < 2; i++) {
    q = nextState(q, "right", { dsr: 0 });
    out.push(str(q));
  }
  return out;
}

// ---------------------------------------------------------------------------
// IC drawing (DIP package, pins numbered counter-clockwise from the notch)
// ---------------------------------------------------------------------------
const SVG_NS = "http://www.w3.org/2000/svg";
function sv(tag, attrs = {}, parent) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

const pinSub = (name) => name.replace(/(\d)/g, (d) => sub(d));

// Pin spec: { n: pin number, label, bar?: true, level?: 0 | 1 | "↑", power?: "+5V" | "GND" }.
function IC164_SPEC(lv = {}) {
  const q = lv.q || [];
  return {
    title: "74LS164",
    left: [
      { n: 1, label: "A", level: lv.a },
      { n: 2, label: "B", level: lv.b },
      { n: 3, label: "Q₀", level: q[0] },
      { n: 4, label: "Q₁", level: q[1] },
      { n: 5, label: "Q₂", level: q[2] },
      { n: 6, label: "Q₃", level: q[3] },
      { n: 7, label: "GND", power: "0V" },
    ],
    right: [
      { n: 14, label: "VCC", power: "+5V" },
      { n: 13, label: "Q₇", level: q[7] },
      { n: 12, label: "Q₆", level: q[6] },
      { n: 11, label: "Q₅", level: q[5] },
      { n: 10, label: "Q₄", level: q[4] },
      { n: 9, label: "MR", bar: true, level: lv.mr },
      { n: 8, label: "CP", level: lv.cp },
    ],
  };
}

function IC194_SPEC(lv = {}) {
  const q = lv.q || [];
  const p4 = lv.p || [];
  return {
    title: "74LS194",
    left: [
      { n: 1, label: "MR", bar: true, level: lv.mr },
      { n: 2, label: "D_SR", level: lv.dsr },
      { n: 3, label: "P₀", level: p4[0] },
      { n: 4, label: "P₁", level: p4[1] },
      { n: 5, label: "P₂", level: p4[2] },
      { n: 6, label: "P₃", level: p4[3] },
      { n: 7, label: "D_SL", level: lv.dsl },
      { n: 8, label: "GND", power: "0V" },
    ],
    right: [
      { n: 16, label: "VCC", power: "+5V" },
      { n: 15, label: "Q₀", level: q[0] },
      { n: 14, label: "Q₁", level: q[1] },
      { n: 13, label: "Q₂", level: q[2] },
      { n: 12, label: "Q₃", level: q[3] },
      { n: 11, label: "CP", level: lv.cp },
      { n: 10, label: "S₁", level: lv.s1 },
      { n: 9, label: "S₀", level: lv.s0 },
    ],
  };
}

function drawIC(spec) {
  const rowH = 28, top = 34, padL = 30, stub = 28, bodyW = 140;
  const rows = spec.left.length;
  const bodyH = rows * rowH + 8;
  const W = padL + stub + bodyW + stub + padL;
  const H = top + bodyH + 10;
  const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": "Sơ đồ chân " + spec.title });
  svg.style.maxWidth = "100%";
  svg.style.height = "auto";
  const bx = padL + stub;
  sv("rect", { x: bx, y: top, width: bodyW, height: bodyH, rx: 6, fill: COLORS.surface2, stroke: COLORS.borderStrong, "stroke-width": 2 }, svg);
  sv("path", { d: `M ${bx + bodyW / 2 - 9} ${top} A 9 9 0 0 0 ${bx + bodyW / 2 + 9} ${top}`, fill: COLORS.surface, stroke: COLORS.borderStrong, "stroke-width": 2 }, svg);
  svgText(svg, W / 2, 20, spec.title, { size: 13, weight: "700", fill: COLORS.text2 });

  const drawPin = (pin, i, side) => {
    const y = top + 4 + i * rowH + rowH / 2;
    const isL = side === "L";
    const x0 = isL ? padL : bx + bodyW;
    const lvl = pin.level;
    const has = lvl === 0 || lvl === 1 || lvl === "↑";
    const col = pin.power ? COLORS.borderStrong : !has ? COLORS.borderStrong : lvl === 0 ? COLORS.logic0 : COLORS.logic1;
    sv("line", { x1: x0, y1: y, x2: x0 + stub, y2: y, stroke: col, "stroke-width": 4, "stroke-linecap": "round" }, svg);
    svgText(svg, isL ? x0 + stub - 2 : x0 + 2, y - 5, String(pin.n), { size: 9, fill: COLORS.text3, anchor: isL ? "end" : "start", mono: true });
    svgText(svg, isL ? bx + 8 : bx + bodyW - 8, y + 4, pin.label, { size: 12, weight: "600", anchor: isL ? "start" : "end", bar: pin.bar });
    const cx = isL ? padL - 14 : bx + bodyW + stub + 14;
    if (pin.power) {
      svgText(svg, cx, y + 3, pin.power, { size: 10, fill: COLORS.text3 });
    } else if (has) {
      sv("circle", { cx, cy: y, r: 11, fill: lvl === 0 ? COLORS.logic0Bg : COLORS.logic1Bg, stroke: col, "stroke-width": 2 }, svg);
      svgText(svg, cx, y + 4, String(lvl), { size: 12, weight: "700", mono: true });
    }
  };
  spec.left.forEach((pin, i) => drawPin(pin, i, "L"));
  spec.right.forEach((pin, i) => drawPin(pin, i, "R"));
  return svg;
}

// ---------------------------------------------------------------------------
// Shared widget pieces
// ---------------------------------------------------------------------------
function lamp(name, v, changed) {
  return el("div", { style: { textAlign: "center", minWidth: "36px" } }, [
    el("div", { class: "small text-3", text: name }),
    el("div", {
      class: "mono",
      style: {
        width: "32px", height: "32px", lineHeight: "28px", margin: "2px auto 0", borderRadius: "50%", fontWeight: "700", fontSize: "15px",
        border: `2px solid ${changed ? COLORS.roseDeep : v ? COLORS.logic1 : COLORS.logic0}`,
        background: v ? COLORS.logic1Bg : COLORS.logic0Bg,
      },
      text: String(v),
    }),
  ]);
}

function pinBtn(labelHtml, v, onclick, { disabled = false } = {}) {
  return el("button", {
    class: "btn btn-outline btn-sm mono",
    disabled,
    style: { background: v ? COLORS.logic1Bg : COLORS.logic0Bg, minWidth: "72px" },
    onclick,
    html: `${labelHtml} = ${v}`,
  });
}

// ---------------------------------------------------------------------------
// Widget A: ic164Widget
// ---------------------------------------------------------------------------
function ic164Widget() {
  const st = { q: Array(8).fill(0), a: 1, b: 1, mr: 1, cp: 0, n: 0, changed: [], guess: null, msg: "Bấm CP để cấp một cạnh lên.", hist: [] };
  st.hist.push({ ev: "đầu", a: st.a, b: st.b, mr: st.mr, q: str(st.q) });
  const root = el("div", { class: "card", style: { padding: "12px", marginTop: "8px" } });

  const push = (ev) => {
    st.hist.push({ ev, a: st.a, b: st.b, mr: st.mr, q: str(st.q) });
    if (st.hist.length > 9) st.hist.shift();
  };
  function setMR() {
    st.mr = st.mr ? 0 : 1;
    st.changed = [];
    if (st.mr === 0) {
      st.q = Array(8).fill(0);
      st.msg = "M̅R̅ = L: tất cả Q về 0 NGAY, không cần CP (xóa không đồng bộ).";
      push("M̅R̅→L (xóa ngay)");
    } else {
      st.msg = "M̅R̅ đã thả lên H; IC lại nhận xung CP.";
    }
  }
  function pulse() {
    if (st.mr === 0) {
      st.msg = "Xung bị bỏ qua vì M̅R̅ đang ở L (xóa luôn thắng xung CP).";
      st.changed = [];
      return;
    }
    const before = st.q.slice();
    const bitIn = st.a & st.b;
    st.q = nextState(st.q, "right", { ser: bitIn });
    st.n += 1;
    st.changed = st.q.map((v, i) => (v !== before[i] ? i : -1)).filter((i) => i >= 0);
    st.cp = "↑";
    let m = `CP${st.n}: A · B = ${st.a} · ${st.b} = ${bitIn} đi vào Q₀; Q₁ … Q₇ nhận q₀ … q₆ cũ.`;
    if (st.guess !== null) {
      m += st.guess === st.q[0] ? ` Dự đoán Q₀ = ${st.guess} của bạn ĐÚNG.` : ` Dự đoán Q₀ = ${st.guess} chưa đúng; thực tế Q₀ = ${st.q[0]} vì A · B = ${bitIn}.`;
      st.guess = null;
    }
    st.msg = m;
    push(`CP${st.n}`);
  }

  function draw() {
    clear(root);
    const hlRow = st.mr === 0 ? 0 : 1 + st.a * 2 + st.b;
    const svg = drawIC(IC164_SPEC({ a: st.a, b: st.b, mr: st.mr, cp: st.cp === "↑" ? "↑" : 0, q: st.q }));
    st.cp = 0;
    root.appendChild(el("div", { style: { display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "flex-start", justifyContent: "center" } }, [
      el("div", { style: { maxWidth: "100%", overflowX: "auto" } }, [svg]),
      el("div", { style: { flex: "1 1 260px", minWidth: "240px" } }, [
        el("div", { class: "small", style: { fontWeight: "600", marginBottom: "4px" }, text: "Công tắc ngõ vào" }),
        el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "8px" } }, [
          pinBtn("A", st.a, () => { st.a ^= 1; draw(); }),
          pinBtn("B", st.b, () => { st.b ^= 1; draw(); }),
          pinBtn(MRb, st.mr, () => { setMR(); draw(); }),
        ]),
        el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center", marginBottom: "8px" } }, [
          el("span", { class: "small", text: "Dự đoán Q₀ sau CP:" }),
          ...[0, 1].map((g) => el("button", {
            class: "btn btn-outline btn-sm mono",
            style: { background: st.guess === g ? COLORS.butter : "" },
            onclick: () => { st.guess = st.guess === g ? null : g; draw(); },
            text: String(g),
          })),
          el("button", { class: "btn btn-primary btn-sm", onclick: () => { pulse(); draw(); }, text: "Xung CP ↑" }),
        ]),
        el("div", { class: "small", style: { color: COLORS.text2, minHeight: "40px" }, text: st.msg }),
      ]),
    ]));
    root.appendChild(el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", justifyContent: "center", margin: "10px 0" } },
      st.q.map((v, i) => lamp(`Q${sub(i)}`, v, st.changed.includes(i)))));
    root.appendChild(el("div", { class: "small", style: { fontWeight: "600" }, text: "Hàng của bảng chức năng đang dùng:" }));
    root.appendChild(fn164Table(hlRow));
    root.appendChild(el("div", { class: "small", style: { fontWeight: "600", marginTop: "10px" }, text: "Lịch sử (thứ tự cột Q₀ … Q₇):" }));
    root.appendChild(tbl(["Sự kiện", "A", "B", MRb, "Q₀…Q₇"], st.hist.map((h) => [h.ev, h.a, h.b, h.mr, h.q]), { minWidth: "300px" }));
  }
  draw();
  return root;
}

// ---------------------------------------------------------------------------
// Widget B: ic194Widget
// ---------------------------------------------------------------------------
function ic194Widget() {
  const st = {
    q: [0, 0, 0, 0], s1: 0, s0: 1, mr: 1, dsr: 1, dsl: 0, p: [1, 0, 0, 1], src: "sw", n: 0, cp: 0,
    changed: [], guess: [null, null, null, null], msg: "Bấm CP để cấp một cạnh lên.", hist: [],
  };
  const root = el("div", { class: "card", style: { padding: "12px", marginTop: "8px" } });
  const dsrEff = () => (st.src === "sw" ? st.dsr : st.src === "q3" ? st.q[3] : 1 - st.q[3]);
  const modeOf = () => ["hold", "right", "left", "load"][st.s1 * 2 + st.s0];
  const dataText = () => {
    const m = modeOf();
    return m === "right" ? `D_SR = ${dsrEff()}` : m === "left" ? `D_SL = ${st.dsl}` : m === "load" ? `P = ${str(st.p)}` : "–";
  };
  const push = (ev) => {
    st.hist.push({ ev, s: `${st.s1}${st.s0}`, d: dataText(), q: str(st.q) });
    if (st.hist.length > 9) st.hist.shift();
  };
  push("đầu");

  function setMR() {
    st.mr = st.mr ? 0 : 1;
    st.changed = [];
    if (st.mr === 0) {
      st.q = [0, 0, 0, 0];
      st.msg = "M̅R̅ = L: Q về 0000 NGAY, không cần CP.";
      push("M̅R̅→L (xóa ngay)");
    } else st.msg = "M̅R̅ đã thả lên H; IC lại nhận xung CP.";
  }
  function pulse() {
    if (st.mr === 0) { st.msg = "Xung bị bỏ qua vì M̅R̅ đang ở L."; st.changed = []; return; }
    const before = st.q.slice();
    const mode = modeOf();
    const io = { dsr: dsrEff(), dsl: st.dsl, p: st.p };
    const data = dataText();
    st.q = nextState(st.q, mode, io);
    st.n += 1;
    st.cp = "↑";
    st.changed = st.q.map((v, i) => (v !== before[i] ? i : -1)).filter((i) => i >= 0);
    const names = { hold: "giữ", right: "dịch phải", left: "dịch trái", load: "nạp song song" };
    let m = `CP${st.n}: S₁S₀ = ${st.s1}${st.s0} là ${names[mode]}; ${data}. ${str(before)} thành ${str(st.q)}.`;
    const asked = st.guess.map((g, i) => (g === null ? null : g === st.q[i])).filter((x) => x !== null);
    if (asked.length) {
      const good = asked.filter(Boolean).length;
      m += good === asked.length ? ` Bạn đoán đúng ${good}/${asked.length} bit đã chọn.` : ` Bạn đoán đúng ${good}/${asked.length} bit đã chọn; hãy tra lại hàng sáng của bảng.`;
    }
    st.guess = [null, null, null, null];
    st.msg = m;
    push(`CP${st.n}`);
  }
  function preset(kind) {
    st.n = 0; st.hist = []; st.changed = []; st.mr = 1; st.guess = [null, null, null, null];
    if (kind === "ring") {
      st.q = [0, 0, 0, 0]; st.src = "q3"; st.p = [1, 0, 0, 0]; st.s1 = 1; st.s0 = 1;
      st.msg = "Cài sẵn đếm vòng (D_SR = Q₃, P = 1000, S₁S₀ = 11). Bấm CP một lần để nạp 1000, rồi đặt S₁S₀ = 01 và bấm CP nhiều lần.";
    } else {
      st.q = [1, 1, 0, 1]; st.src = "nq3"; st.s1 = 0; st.s0 = 1;
      push("đầu (trạng thái bất kỳ)");
      st.mr = 0; st.q = [0, 0, 0, 0]; push("M̅R̅→L (xóa ngay)"); st.mr = 1;
      st.msg = "Cài sẵn Johnson: đã xóa về 0000 bằng M̅R̅, D_SR = NOT Q₃ (qua cổng NOT), S₁S₀ = 01. Bấm CP 8 lần và đếm số trạng thái.";
      return;
    }
    push("đầu");
  }

  function draw() {
    clear(root);
    const hlRow = st.mr === 0 ? 0 : 1 + st.s1 * 2 + st.s0;
    const svg = drawIC(IC194_SPEC({ mr: st.mr, dsr: dsrEff(), dsl: st.dsl, p: st.p, s1: st.s1, s0: st.s0, cp: st.cp === "↑" ? "↑" : 0, q: st.q }));
    st.cp = 0;
    const mode = modeOf();
    const arrow = st.mr === 0 ? "M̅R̅ = L: đang xóa" : mode === "right" ? "D_SR → Q₀ → Q₁ → Q₂ → Q₃" : mode === "left" ? "Q₀ ← Q₁ ← Q₂ ← Q₃ ← D_SL" : mode === "load" ? "P₀ P₁ P₂ P₃ ↓ nạp thẳng vào Q" : "giữ nguyên (mỗi Q nạp lại chính nó)";
    root.appendChild(el("div", { style: { display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "flex-start", justifyContent: "center" } }, [
      el("div", { style: { maxWidth: "100%", overflowX: "auto" } }, [svg]),
      el("div", { style: { flex: "1 1 280px", minWidth: "250px" } }, [
        el("div", { class: "small", style: { fontWeight: "600", marginBottom: "4px" }, text: "Chọn chế độ và các ngõ vào" }),
        el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "6px" } }, [
          pinBtn("S₁", st.s1, () => { st.s1 ^= 1; draw(); }),
          pinBtn("S₀", st.s0, () => { st.s0 ^= 1; draw(); }),
          pinBtn(MRb, st.mr, () => { setMR(); draw(); }),
        ]),
        el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "6px" } }, [
          pinBtn("D_SR", dsrEff(), () => { st.dsr ^= 1; draw(); }, { disabled: st.src !== "sw" }),
          pinBtn("D_SL", st.dsl, () => { st.dsl ^= 1; draw(); }),
        ]),
        el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "6px" } },
          st.p.map((v, i) => pinBtn(`P${sub(i)}`, v, () => { st.p[i] ^= 1; draw(); }))),
        el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center", marginBottom: "6px" } }, [
          el("span", { class: "small", text: "Nối D_SR với:" }),
          el("select", { onchange: (e) => { st.src = e.target.value; draw(); } }, [
            el("option", { value: "sw", text: "công tắc D_SR", selected: st.src === "sw" }),
            el("option", { value: "q3", text: "Q₃ (đếm vòng)", selected: st.src === "q3" }),
            el("option", { value: "nq3", text: "NOT Q₃ (Johnson)", selected: st.src === "nq3" }),
          ]),
        ]),
        el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center", marginBottom: "6px" } }, [
          el("span", { class: "small", text: "Cài sẵn:" }),
          el("button", { class: "btn btn-outline btn-sm", onclick: () => { preset("ring"); draw(); }, text: "Ví dụ 7: đếm vòng" }),
          el("button", { class: "btn btn-outline btn-sm", onclick: () => { preset("johnson"); draw(); }, text: "Ví dụ 8: Johnson" }),
        ]),
      ]),
    ]));
    root.appendChild(el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", justifyContent: "center", alignItems: "center", margin: "10px 0 2px" } }, [
      ...st.q.map((v, i) => lamp(`Q${sub(i)}`, v, st.changed.includes(i))),
    ]));
    root.appendChild(el("div", { class: "mono small text-2", style: { textAlign: "center", marginBottom: "8px" }, text: arrow }));
    root.appendChild(el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center", justifyContent: "center", marginBottom: "6px" } }, [
      el("span", { class: "small", text: "Dự đoán trước khi bấm CP (bấm để đổi ?, 0, 1):" }),
      ...st.guess.map((g, i) => el("button", {
        class: "btn btn-outline btn-sm mono",
        style: { background: g === null ? "" : COLORS.butter },
        onclick: () => { st.guess[i] = g === null ? 0 : g === 0 ? 1 : null; draw(); },
        text: `Q${sub(i)}: ${g === null ? "?" : g}`,
      })),
      el("button", { class: "btn btn-primary btn-sm", onclick: () => { pulse(); draw(); }, text: "Xung CP ↑" }),
    ]));
    root.appendChild(el("div", { class: "small", style: { color: COLORS.text2, minHeight: "40px", textAlign: "center" }, text: st.msg }));
    root.appendChild(el("div", { class: "small", style: { fontWeight: "600" }, text: "Hàng của bảng chức năng đang dùng:" }));
    root.appendChild(fn194Table(hlRow));
    root.appendChild(el("div", { class: "small", style: { fontWeight: "600", marginTop: "10px" }, text: "Lịch sử (thứ tự cột Q₀Q₁Q₂Q₃):" }));
    root.appendChild(tbl(["Sự kiện", "S₁S₀", "Dữ liệu", "Q₀Q₁Q₂Q₃"], st.hist.map((h) => [h.ev, h.s, h.d, h.q]), { minWidth: "320px" }));
  }
  draw();
  return root;
}

