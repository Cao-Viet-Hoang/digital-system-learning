// Lesson 46: Xung clock, kích cạnh, mạch làm hẹp xung (outline C6-L3).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { timingDiagram, timingPractice, svgText } from "../utils/waveform.js";
import { ffSymbol, drawFFSymbol, functionTable, ffNext, latchNext, simulateLatch } from "../utils/flipflop.js";
import { drawGate, drawWire } from "../utils/gates.js";

export default {
  id: "clock-edge-trigger",
  order: 46,
  title: "Xung clock, kích cạnh, mạch làm hẹp xung",
  subtitle:
    "Thu hẹp thời gian cho phép còn một “khoảnh khắc”: flip-flop chỉ đổi trạng thái đúng lúc cạnh lên hoặc cạnh xuống của clock.",
  objective:
    "Nhận biết cạnh lên và cạnh xuống của xung clock; giải thích cách mạch làm hẹp xung (AND + NOT, NOR + NOT) tạo ra xung rất hẹp nhờ độ trễ của cổng NOT; đọc ký hiệu ngõ CK (tam giác, vòng tròn + tam giác); vẽ ngõ ra Q của flip-flop RS kích cạnh lên hoặc kích cạnh xuống theo giản đồ thời gian.",
  render,
};

// ============================================================================
// Small UI helpers
// ============================================================================
const tip = (html) =>
  el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [el("strong", { text: "Tóm ý: " }), el("span", { html })]);

const warn = (title, html) =>
  el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [el("strong", { text: title + " " }), el("span", { html })]);

const mono = (html) => `<span class="mono">${html}</span>`;

function box(cls, children, extra = {}) {
  return el("div", { class: `card ${cls}`, style: { padding: "14px", marginTop: "10px", ...extra } }, children);
}

// Worked-example card: Đề -> steps (each with "vì sao hợp lệ") -> hidden result / check / common mistake.
// `visual` (optional DOM node) is shown right after the statement.
function exampleCard(title, { given, visual, steps, result, check, mistake }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
    el("h3", { text: title, style: { marginTop: 0 } }),
    el("p", { html: "<strong>Đề:</strong> " + given }),
    ...(visual ? [visual] : []),
    el("div", { style: { overflowX: "auto" } }, [
      el("ol", { style: { lineHeight: "1.7", paddingLeft: "20px" } }, steps.map(([a, b]) =>
        el("li", { html: a + "<br><span class='small text-3'>Vì sao hợp lệ: " + b + "</span>" }),
      )),
    ]),
    el("details", {}, [
      el("summary", { text: "Xem kết quả và kiểm tra", style: { cursor: "pointer", fontWeight: "600" } }),
      typeof result === "string" ? el("p", { html: "<strong>Kết quả:</strong> " + result }) : result,
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
    ]),
  ]);
}

// Slot model of an edge-triggered RS flip-flop: an active edge lies between slot i-1 and slot i;
// S, R are read in slot i-1 and the new Q appears from slot i. Q after S = R = 1 is "x".
function slotRS(ck, s, r, edge, q0) {
  const from = edge === "rising" ? 0 : 1;
  let q = q0;
  return ck.map((c, i) => {
    if (i > 0 && ck[i - 1] === from && c === 1 - from) {
      const res = ffNext("SR", { S: s[i - 1], R: r[i - 1] }, q);
      q = res.mode === "forbidden" ? "x" : res.q;
    }
    return q;
  });
}

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      p("Sau bài này, bạn sẽ có thể:"),
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Nhận biết</strong> cạnh lên (↑) và cạnh xuống (↓) trên một xung clock." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao flip-flop có ngõ cho phép E có thể đổi trạng thái nhiều lần trong một xung, còn flip-flop kích cạnh thì tối đa một lần." }),
        el("li", { html: "<strong>Giải thích</strong> cách mạch làm hẹp xung (AND + NOT, NOR + NOT) tạo ra xung rất hẹp nhờ độ trễ của cổng NOT." }),
        el("li", { html: "<strong>Đọc</strong> ký hiệu ngõ CK: tam giác (kích cạnh lên) và vòng tròn + tam giác (kích cạnh xuống)." }),
        el("li", { html: "<strong>Vẽ</strong> ngõ ra Q của flip-flop RS kích cạnh lên hoặc kích cạnh xuống theo giản đồ thời gian." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề: mỗi lần “bấm” chỉ nên tính một lần",
      p(
        "Bạn muốn đếm xem có bao nhiêu người đã bấm chuông cửa. Nếu bạn đếm theo kiểu “chuông đang bị giữ xuống thì tính là một lần”, một người giữ nút thật lâu sẽ làm bạn đếm sai. Cách đúng là chỉ đếm <strong>khoảnh khắc ngón tay vừa chạm vào nút</strong>: mỗi lần chạm tính một lần, dù giữ lâu hay mau.",
      ),
      p(
        "<span class='small text-2'>Chỗ phép ví von này khác thực tế: mạch điện không có “mắt” để nhìn ngón tay. Ở phần sau, “khoảnh khắc” sẽ là một xung điện cực ngắn do chính mạch tạo ra.</span>",
      ),
      p(
        "Hãy nhìn lại điểm yếu ở cuối bài trước. Flip-flop RS có ngõ cho phép E <em>kích mức</em> (level-triggered): suốt thời gian E = 1 nó đều “nghe” S và R. Nếu S và R đổi trong lúc đó, Q có thể đổi nhiều lần.",
      ),
      p("<strong>Hãy dự đoán trước:</strong> trong giản đồ dưới đây, E = 1 trong 4 khoảng liên tiếp. Q ban đầu bằng 0. Theo bạn Q đổi mấy lần?"),
      recallProblemDiagram(),
      el("details", { style: { marginTop: "8px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Xem đáp án" }),
        el("div", {
          class: "small",
          style: { padding: "6px 0 0 12px" },
          html: "Q đổi <strong>2 lần</strong> chỉ trong một lần E = 1: lên 1 khi S = 1 (Set), rồi xuống 0 khi R = 1 (Reset). Vì E vẫn bằng 1 nên cả hai lệnh đều có hiệu lực. Ta muốn một lần “cho phép” chỉ đổi <em>tối đa một lần</em>.",
        }),
      ]),
      p(
        "Ý tưởng sửa lỗi: <strong>thay E bằng một xung cực hẹp</strong> chỉ xuất hiện đúng lúc clock đổi mức. Xung hẹp đến mức flip-flop chỉ kịp đổi một lần. Bài này dạy cách tạo xung hẹp đó và cách gọi tên flip-flop dùng nó.",
      ),
    ),
  );

  // ===== 3. Cạnh lên và cạnh xuống =====
  container.appendChild(
    section(
      "Cạnh lên và cạnh xuống của clock",
      p(
        "Bài 5 đã giới thiệu <strong>xung clock</strong>: tín hiệu vuông lặp đều, luân phiên giữa mức 0 và mức 1. Ký hiệu của ngõ clock trên flip-flop là <strong>CK</strong> (nhiều tài liệu viết CLK). Bài này không quan tâm clock <em>đang</em> ở mức nào, mà quan tâm <em>lúc nó đổi mức</em>.",
      ),
      el("div", { class: "grid grid-2", style: { gap: "10px", marginBottom: "12px" } }, [
        box("card-soft-peach", [
          el("h3", { text: "Cạnh lên (↑)", style: { marginTop: 0 } }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "<strong>Cạnh lên</strong> (rising edge): khoảnh khắc CK đổi từ <span class='mono'>0</span> lên <span class='mono'>1</span>. Ký hiệu <strong>↑</strong>." }),
        ], { marginTop: 0 }),
        box("card-soft-sky", [
          el("h3", { text: "Cạnh xuống (↓)", style: { marginTop: 0 } }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "<strong>Cạnh xuống</strong> (falling edge): khoảnh khắc CK đổi từ <span class='mono'>1</span> xuống <span class='mono'>0</span>. Ký hiệu <strong>↓</strong>." }),
        ], { marginTop: 0 }),
      ]),
      p(
        "<strong>Cạnh</strong> là một <em>khoảnh khắc</em>, còn <strong>mức</strong> là một <em>trạng thái kéo dài</em>. Hãy hình dung công tắc đèn: “đèn đang sáng” là mức, còn “lúc vừa bật công tắc” là cạnh. Mỗi chu kỳ clock có đúng một cạnh lên và một cạnh xuống.",
      ),
      p("<strong>Thử nghiệm:</strong> bấm vào các ô của CK để đổi 0 ↔ 1. Chọn loại cạnh cần đánh dấu, rồi quan sát các vạch đứt tại nơi CK đổi mức. Hãy tự đếm trước, sau đó bấm “Hiện số cạnh” để kiểm tra."),
      edgeFinder(),
      exampleCard("Ví dụ minh hoạ 1: tìm cạnh lên, cạnh xuống trong 8 khoảng", {
        given: "CK được chia thành 8 khoảng bằng nhau (đánh số 1 đến 8), mức trong từng khoảng là <span class='mono'>1 1 0 0 1 0 1 1</span>. Tìm mọi cạnh lên và cạnh xuống. Mỗi cạnh nằm ở ranh giới giữa hai khoảng.",
        visual: timingDiagram({
          mode: "slot",
          edge: "none",
          steps: 8,
          width: 440,
          labels: ["1", "2", "3", "4", "5", "6", "7", "8"],
          signals: [{ name: "CK", kind: "clock", values: [1, 1, 0, 0, 1, 0, 1, 1], showValues: true }],
        }),
        steps: [
          ["Viết từng cặp khoảng liền nhau: (1, 2) = 1 → 1, (2, 3) = 1 → 0, (3, 4) = 0 → 0, (4, 5) = 0 → 1, (5, 6) = 1 → 0, (6, 7) = 0 → 1, (7, 8) = 1 → 1.", "Cạnh là lúc CK <em>đổi</em> mức, nên chỉ cần so mức của hai khoảng kề nhau."],
          ["Cặp có dạng 0 → 1: ranh giới 4|5 và 6|7. Đó là hai <strong>cạnh lên</strong> (↑).", "Theo định nghĩa, cạnh lên là lúc CK đổi từ 0 lên 1."],
          ["Cặp có dạng 1 → 0: ranh giới 2|3 và 5|6. Đó là hai <strong>cạnh xuống</strong> (↓).", "Cạnh xuống là lúc CK đổi từ 1 xuống 0."],
          ["Các cặp 1 → 1 và 0 → 0 (ranh giới 1|2, 3|4, 7|8) không có cạnh nào.", "CK đứng yên ở một mức là <em>mức</em>, không phải cạnh."],
        ],
        result: "2 cạnh lên (4|5, 6|7) và 2 cạnh xuống (2|3, 5|6).",
        check: "Cạnh lên và cạnh xuống phải xen kẽ nhau, vì muốn lên lại thì CK phải xuống trước. Đọc theo thời gian: ↓ (2|3), ↑ (4|5), ↓ (5|6), ↑ (6|7): xen kẽ đúng. Thêm nữa, trong 7 ranh giới chỉ có 4 chỗ hai khoảng kề nhau khác mức, khớp với 2 + 2 cạnh.",
        mistake: "Coi khoảng 1 (CK = 1 ngay từ đầu) là một cạnh lên, hoặc đếm số khoảng có CK = 1 (5 khoảng) rồi gọi đó là 5 cạnh. Không biết CK trước khoảng 1 thì không có cạnh ở đó, và cạnh là chỗ đổi mức chứ không phải chỗ CK bằng 1.",
      }),
      tip("cạnh lên là 0 → 1 (↑), cạnh xuống là 1 → 0 (↓). Cạnh là khoảnh khắc đổi mức, không phải khoảng thời gian clock đứng yên ở 0 hay 1."),
    ),
  );

  // ===== 4. Mạch làm hẹp xung =====
  container.appendChild(
    section(
      "Mạch làm hẹp xung: tạo “khoảnh khắc” bằng độ trễ",
      p(
        "Ta cần một tín hiệu chỉ bằng 1 trong một thời gian <strong>rất ngắn</strong> ngay sau mỗi cạnh của CK. Tín hiệu này sẽ thay cho ngõ E. Giáo trình đặt tên nó là <strong>CK'</strong>.",
      ),
      warn("Lưu ý ký hiệu:", "trong tên <strong>CK'</strong>, dấu phẩy chỉ là một phần của tên, <em>không</em> có nghĩa là phủ định. Ở toàn bộ khóa học này, phủ định luôn được viết bằng gạch trên, ví dụ " + ov("CK") + "."),
      el("h3", { text: "Chất liệu: độ trễ truyền của cổng NOT" }),
      p(
        "Một cổng logic không đổi ngõ ra ngay lập tức. Từ lúc ngõ vào đổi đến lúc ngõ ra đổi theo luôn mất một thời gian rất ngắn, cỡ vài <strong>nano giây</strong> (ns; 1 ns = một phần tỉ giây). Thời gian đó gọi là <strong>độ trễ truyền</strong> (propagation delay). Thông thường đây là điều phiền toái. Ở đây ta lại <em>tận dụng</em> nó. (Chương 10 sẽ học kỹ hơn; bài này chỉ cần hiểu định tính.)",
      ),
      p(
        "Ý tưởng: lấy CK, cho đi qua một cổng NOT để có " + ov("CK") + ". Vì NOT chậm một chút, trong một khoảnh khắc ngắn sau mỗi cạnh, CK đã đổi nhưng " + ov("CK") + " <em>chưa kịp</em> đổi. Lúc đó CK và " + ov("CK") + " tạm thời “giống nhau” (thay vì luôn ngược nhau). Ta dùng một cổng logic bắt đúng khoảnh khắc “giống nhau” này.",
      ),
      el("div", { class: "grid grid-2", style: { gap: "10px", marginBottom: "12px" } }, [
        box("card-soft-peach", [
          el("h3", { text: "Cạnh lên: AND + NOT", style: { marginTop: 0 } }),
          el("div", { class: "mono", style: { textAlign: "center", marginBottom: "6px" }, html: "CK' = CK · " + ov("CK") }),
          pulseCircuit("rise"),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "AND chỉ ra 1 khi <em>cả hai</em> ngõ vào bằng 1: CK = 1 và " + ov("CK") + " (chưa kịp đổi) vẫn = 1." }),
        ], { marginTop: 0 }),
        box("card-soft-sky", [
          el("h3", { text: "Cạnh xuống: NOR + NOT", style: { marginTop: 0 } }),
          el("div", { class: "mono", style: { textAlign: "center", marginBottom: "6px" }, html: "CK' = " + ov("CK + " + ov("CK")) }),
          pulseCircuit("fall"),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "NOR chỉ ra 1 khi <em>cả hai</em> ngõ vào bằng 0: CK = 0 và " + ov("CK") + " (chưa kịp đổi) vẫn = 0." }),
        ], { marginTop: 0 }),
      ]),
      el("h3", { text: "Theo dõi tín hiệu qua năm khoảnh khắc", style: { marginTop: "16px" } }),
      p("Đi theo thời gian từ trên xuống dưới. Hàng được tô vàng là hàng có xung CK'. Hãy tự dự đoán cột AND và NOR trước khi đọc kết quả."),
      momentsTable(),
      p(
        "Để ý: ở hàng 3 và hàng 5, CK và " + ov("CK") + " ngược nhau, cả AND lẫn NOR đều ra 0. Chỉ ở hàng 2 (AND) và hàng 4 (NOR), do NOT chưa kịp đổi, CK và " + ov("CK") + " tạm thời bằng nhau. Xung CK' dài đúng bằng <strong>độ trễ của cổng NOT</strong>, tức vài ns đến khoảng 20 ns.",
      ),
      exampleCard("Ví dụ minh hoạ 2: mạch AND + NOT với NOT trễ 6 ns", {
        given: "CK bằng 0 cho tới thời điểm 100 ns, lên 1 tại 100 ns, rồi xuống 0 tại 300 ns. Cổng NOT trễ 6 ns. Tìm CK' = CK · " + ov("CK") + " ở các thời điểm 50, 103, 200 và 303 ns, rồi cho biết xung CK' bắt đầu, kết thúc lúc nào.",
        steps: [
          ["Tìm lúc ngõ ra NOT đổi: CK lên tại 100 ns nên " + ov("CK") + " xuống 0 tại 100 + 6 = <strong>106 ns</strong>; CK xuống tại 300 ns nên " + ov("CK") + " lên 1 tại <strong>306 ns</strong>.", "Độ trễ truyền: ngõ ra đổi theo ngõ vào sau đúng 6 ns."],
          ["t = 50 ns: CK = 0, " + ov("CK") + " = 1 ⇒ CK' = 0 · 1 = <strong>0</strong>.", "AND có một ngõ vào bằng 0 thì ra 0."],
          ["t = 103 ns: CK = 1 (đã lên từ 100 ns), " + ov("CK") + " vẫn = 1 (106 ns mới đổi) ⇒ CK' = 1 · 1 = <strong>1</strong>.", "Đây là khoảng NOT chưa kịp đổi: hai ngõ vào AND tạm thời cùng bằng 1."],
          ["t = 200 ns: CK = 1, " + ov("CK") + " = 0 ⇒ CK' = <strong>0</strong>.", "Sau 106 ns hai ngõ vào lại ngược nhau, AND ra 0."],
          ["t = 303 ns: CK = 0, " + ov("CK") + " vẫn = 0 (306 ns mới lên) ⇒ CK' = 0 · 0 = <strong>0</strong>.", "Ngay sau cạnh xuống, hai ngõ vào cùng bằng 0; AND vẫn ra 0, nên mạch này không tạo xung ở cạnh xuống."],
        ],
        result: "CK' = 0, 1, 0, 0 tại 50, 103, 200, 303 ns. Có đúng <strong>một xung</strong>, từ 100 ns đến 106 ns, tức rộng <strong>6 ns</strong>, nằm ngay sau cạnh lên.",
        check: "Độ rộng xung phải bằng độ trễ của NOT: 106 − 100 = 6 ns, khớp. So với cả thời gian CK = 1 (300 − 100 = 200 ns), xung chỉ chiếm 6/200 = 3%. Mô phỏng theo từng ns cũng cho: CK' = 1 đúng trong khoảng [100, 106) ns và bằng 0 ở mọi lúc khác.",
        mistake: "Cho rằng CK' = 1 suốt lúc CK = 1 (từ 100 đến 300 ns). Sai, vì từ 106 ns " + ov("CK") + " đã xuống 0 và AND ra 0. Nếu CK' rộng như vậy thì nó chẳng khác gì E = CK.",
      }),
      exampleCard("Ví dụ minh hoạ 3: cùng CK, đổi sang mạch NOR + NOT", {
        given: "Giữ nguyên CK và độ trễ 6 ns của Ví dụ minh hoạ 2 (cố ý dùng lại để so sánh hai mạch). Lần này CK' = " + ov("CK + " + ov("CK")) + ". Tìm CK' tại 103 ns và 303 ns, rồi tìm xung CK'.",
        steps: [
          ["Thời điểm NOT đổi không phụ thuộc cổng phía sau: " + ov("CK") + " vẫn xuống 0 tại 106 ns và lên 1 tại 306 ns.", "Cổng NOT chỉ nhìn CK; ta thay AND bằng NOR chứ không đổi NOT."],
          ["t = 103 ns: CK = 1, " + ov("CK") + " = 1 ⇒ CK + " + ov("CK") + " = 1 ⇒ CK' = <strong>0</strong>.", "NOR ra 0 khi có ít nhất một ngõ vào bằng 1. Mạch cạnh xuống không phản ứng với cạnh lên."],
          ["t = 303 ns: CK = 0, " + ov("CK") + " vẫn = 0 ⇒ CK + " + ov("CK") + " = 0 ⇒ CK' = <strong>1</strong>.", "NOR chỉ ra 1 khi cả hai ngõ vào bằng 0, đúng khoảng NOT chưa kịp lên sau cạnh xuống."],
          ["Từ 306 ns: " + ov("CK") + " = 1 nên NOR lại ra 0.", "Một ngõ vào bằng 1 là đủ để NOR ra 0."],
        ],
        result: "CK' = 0 tại 103 ns và = 1 tại 303 ns. Xung duy nhất kéo dài từ 300 ns đến 306 ns (rộng 6 ns), ngay sau <strong>cạnh xuống</strong>.",
        check: "Đối chiếu với bảng năm khoảnh khắc ở trên: 103 ns là hàng 2 (CK = 1, " + ov("CK") + " = 1, NOR = 0), 303 ns là hàng 4 (CK = 0, " + ov("CK") + " = 0, NOR = 1). Mô phỏng theo từng ns cũng cho CK' = 1 chỉ trong [300, 306) ns.",
        mistake: "Nghĩ NOR + NOT cho xung ở cả hai cạnh vì “cạnh nào NOT cũng chậm”. NOT chậm ở cả hai cạnh thật, nhưng ở cạnh lên hai ngõ vào cùng bằng 1, và NOR thì cần cả hai bằng 0.",
      }),
      tip("mạch làm hẹp xung dùng độ trễ của NOT để tạo xung rất hẹp tại cạnh. AND + NOT bắt cạnh lên, NOR + NOT bắt cạnh xuống. Ở cạnh còn lại, cổng đó luôn ra 0 nên không có xung."),
    ),
  );

  // ===== 5. Kích cạnh và ký hiệu CK =====
  container.appendChild(
    section(
      "Kích cạnh và cách đọc ký hiệu CK",
      p(
        "Bây giờ ghép hai phần: lấy flip-flop RS có ngõ cho phép E của bài trước, rồi <strong>nối E vào CK'</strong> thay vì nối vào clock thô. E chỉ bằng 1 trong vài ns ngay sau một cạnh của CK, nên flip-flop chỉ kịp đổi tối đa một lần rồi lại bị khóa.",
      ),
      pulseBlockDiagram(),
      p(
        "Hành vi nhìn từ bên ngoài: flip-flop <strong>chỉ đổi trạng thái tại một cạnh</strong> của CK và đứng yên ở mọi lúc khác. Ta gọi đó là <strong>kích cạnh</strong> (edge-triggered). Còn flip-flop có E ở bài trước, đổi suốt lúc E = 1, gọi là <strong>kích mức</strong> (level-triggered).",
      ),
      el("div", { class: "grid grid-2", style: { gap: "10px", marginBottom: "12px" } }, [
        box("card-soft-lavender", [
          el("h3", { text: "Kích mức", style: { marginTop: 0 } }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "Được phép đổi <em>suốt thời gian</em> E ở mức 1. Nếu S, R đổi trong lúc đó, Q có thể đổi nhiều lần." }),
        ], { marginTop: 0 }),
        box("card-soft-mint", [
          el("h3", { text: "Kích cạnh", style: { marginTop: 0 } }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "Chỉ “nhìn” S, R <em>đúng tại cạnh</em> được chọn (↑ hoặc ↓). Mọi thay đổi của S, R ở lúc khác đều bị bỏ qua." }),
        ], { marginTop: 0 }),
      ]),
      exampleCard("Ví dụ minh hoạ 4: theo dõi flip-flop RS có E = CK' qua hai cạnh lên", {
        given: "Dùng mạch AND + NOT (NOT trễ 6 ns) nối vào E của flip-flop RS có E. CK lên tại 100 ns, xuống tại 300 ns, lên lại tại 500 ns. S = 1, R = 0 cho tới 350 ns; từ 350 ns trở đi S = 0, R = 1. Q ban đầu = 0. Tính CK', " + ov("S") + ", " + ov("R") + " của lõi và Q tại các thời điểm trong bảng.",
        visual: htmlTable(
          ["t (ns)", "CK", ov("CK"), "CK'", "S", "R", ov("S"), ov("R"), "Q"],
          [
            ["50", "0", "1", "0", "1", "0", "1", "1", "0"],
            ["103", "1", "1", "<strong>1</strong>", "1", "0", "<strong>0</strong>", "1", "<strong>1</strong>"],
            ["200", "1", "0", "0", "1", "0", "1", "1", "1"],
            ["400", "0", "1", "0", "0", "1", "1", "1", "1"],
            ["503", "1", "1", "<strong>1</strong>", "0", "1", "1", "<strong>0</strong>", "<strong>0</strong>"],
            ["600", "1", "0", "0", "0", "1", "1", "1", "0"],
          ],
          { highlightRows: [1, 4] },
        ),
        steps: [
          ["CK' = 1 chỉ trong [100, 106) ns và [500, 506) ns, ở mọi lúc khác CK' = 0.", "Đúng như Ví dụ minh hoạ 2: mỗi cạnh lên cho một xung rộng bằng độ trễ của NOT (6 ns)."],
          ["t = 50 ns: CK' = 0 ⇒ " + ov("S") + " = NOT(0 · 1) = 1, " + ov("R") + " = NOT(0 · 0) = 1 ⇒ lõi giữ, Q = 0.", "Với E = 0, NAND phía trước luôn ra 1 (bài trước), lõi nhận (1, 1) là hàng giữ."],
          ["t = 103 ns: CK' = 1, S = 1 ⇒ " + ov("S") + " = NOT(1 · 1) = 0, " + ov("R") + " = NOT(1 · 0) = 1 ⇒ <strong>Đặt</strong>, Q = 1.", "E = 1 trong lúc xung hẹp, flip-flop thực hiện lệnh S = 1, R = 0."],
          ["t = 200 ns: CK vẫn = 1 nhưng CK' = 0 ⇒ " + ov("S") + " = " + ov("R") + " = 1 ⇒ giữ, Q = 1.", "Cửa chỉ mở 6 ns; hết xung là flip-flop bị khóa lại dù CK còn ở mức 1."],
          ["t = 400 ns: R đã lên 1 từ 350 ns, nhưng CK' = 0 ⇒ " + ov("R") + " = NOT(0 · 1) = 1 ⇒ giữ, Q vẫn = 1.", "Lệnh Xóa đến khi cửa đang khóa nên phải chờ xung kế tiếp."],
          ["t = 503 ns: CK' = 1, R = 1 ⇒ " + ov("R") + " = NOT(1 · 1) = 0, " + ov("S") + " = 1 ⇒ <strong>Xóa</strong>, Q = 0. Đến 600 ns lại giữ Q = 0.", "Xung hẹp thứ hai mở cửa, lõi nhận (1, 0) là hàng xóa."],
        ],
        result: "Q = 0 → 1 tại cạnh lên 100 ns → 0 tại cạnh lên 500 ns. Q chỉ đổi đúng tại hai cạnh lên, không đổi lúc S, R đổi (350 ns) hay lúc CK xuống (300 ns).",
        check: "Mô phỏng theo từng ns (cổng NAND phía trước + bảng chức năng flip-flop RS có E): Q chỉ đổi tại 100 ns và 500 ns. Kiểm tra theo cách nhìn “kích cạnh”: chỉ đọc S, R tại hai cạnh lên. Cạnh 100 ns thấy (S, R) = (1, 0) là Đặt, cạnh 500 ns thấy (0, 1) là Xóa, ra cùng chuỗi Q = 1 rồi 0.",
        mistake: "Cho Q = 0 ngay tại 350 ns vì “R đã lên 1”. Sai: lúc đó CK' = 0 nên " + ov("R") + " của lõi vẫn bằng 1. Lệnh Xóa chỉ có hiệu lực ở xung CK' kế tiếp (500 ns).",
      }),
      el("h3", { text: "Ký hiệu ngõ CK trên khối flip-flop" }),
      p("Trên ký hiệu, ngõ CK có hình <strong>tam giác</strong> nhỏ sát thân khối. Tam giác nghĩa là “ngõ này nhạy với cạnh”. Có thêm vòng tròn nhỏ phía trước tam giác thì cạnh được chọn là cạnh xuống."),
      el("div", { class: "grid grid-2", style: { gap: "10px", marginBottom: "12px" } }, [
        el("div", { class: "card", style: { padding: "12px", textAlign: "center" } }, [
          el("div", { style: { display: "flex", justifyContent: "center" } }, [ffSymbol("SR", { edge: "rising" })]),
          el("div", { style: { fontWeight: "700" }, text: "Tam giác" }),
          el("div", { class: "small text-2", html: "Kích <strong>cạnh lên</strong> (↑)" }),
        ]),
        el("div", { class: "card", style: { padding: "12px", textAlign: "center" } }, [
          el("div", { style: { display: "flex", justifyContent: "center" } }, [ffSymbol("SR", { edge: "falling" })]),
          el("div", { style: { fontWeight: "700" }, text: "Vòng tròn + tam giác" }),
          el("div", { class: "small text-2", html: "Kích <strong>cạnh xuống</strong> (↓)" }),
        ]),
      ]),
      warn(
        "Lỗi dễ gặp:",
        "ở flip-flop R'S' (hai bài trước), vòng tròn nhỏ ở ngõ vào nghĩa là “tích cực mức thấp” (như " + ov("S") + ", " + ov("R") + "). Riêng ở ngõ CK, vòng tròn đứng trước tam giác nghĩa là <strong>kích cạnh xuống</strong>, không nói gì về mức.",
      ),
      symbolExample(),
      p("<span class='small text-2'>Ghi chú: trong IC thực tế, flip-flop kích cạnh thường được xây bằng cấu trúc bên trong khác với mạch làm hẹp xung. Nhưng nhìn từ ngoài, hành vi vẫn là kích cạnh. Bài này dùng mạch làm hẹp xung vì nó cho thấy rõ “khoảnh khắc” đến từ đâu.</span>"),
      box("card-soft-sky", [
        el("h3", { text: "Ví dụ thực tế: thanh ghi 8 bit trong máy tính", style: { marginTop: 0 } }),
        el("ul", { class: "small", style: { lineHeight: "1.8", marginBottom: 0 } }, [
          el("li", { html: "Bộ vi xử lý cất kết quả tính vào <strong>thanh ghi</strong> (register: một nhóm flip-flop lưu một số nhị phân). Thanh ghi 8 bit gồm 8 flip-flop kích cạnh lên, dùng chung một clock CK." }),
          el("li", { html: "Trước mỗi cạnh lên, 8 đường dữ liệu đi qua nhiều cổng logic nên giá trị còn <em>nhấp nháy</em> một lúc rồi mới ổn định. Mỗi lần nhấp nháy như vậy là một <strong>gai</strong>: tín hiệu đổi mức trong chốc lát rồi trở lại. Ví dụ 3 ở phần sau phân tích kỹ một cái gai như vậy." }),
          el("li", { html: "Nhờ kích cạnh, thanh ghi chỉ chép giá trị <strong>tại cạnh lên</strong> rồi giữ nguyên đến cạnh kế tiếp. Nhiễu xảy ra giữa hai cạnh bị bỏ qua." }),
          el("li", { html: "Nếu thanh ghi chỉ kích mức, suốt lúc CK = 1 các gai sẽ lọt vào và số được lưu có thể đổi nhiều lần, tức là bị sai." }),
          el("li", { html: "<strong>Hãy thử (sau khi học Ví dụ 3):</strong> ở Minh họa 2 cuối bài, bấm “Gai S” và coi S là một đường dữ liệu bị nhiễu. Flip-flop nào lưu đúng giá trị?" }),
        ]),
      ]),
      tip("flip-flop kích cạnh chỉ đổi tại cạnh, nên mỗi xung clock nó đổi tối đa một lần. Tam giác ở CK là kích cạnh lên; thêm vòng tròn là kích cạnh xuống."),
    ),
  );

  // ===== 6. Ví dụ 1: xung hẹp xuất hiện thế nào =====
  container.appendChild(
    section(
      "Ví dụ 1: xung hẹp xuất hiện như thế nào?",
      p(
        "<strong>Đầu vào:</strong> clock CK có chu kỳ 8 tick (4 tick ở mức 0, rồi 4 tick ở mức 1). Cổng NOT trễ <strong>1 tick</strong>. Tick là đơn vị thời gian giả định để dễ đếm, không phải giây thật. Ta tìm CK' của hai mạch làm hẹp xung.",
      ),
      tickDiagram(1, 16),
      el("ol", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Viết CK</strong> theo từng tick: <span class='mono'>0 0 0 0 1 1 1 1 0 0 0 0 1 1 1 1</span>." }),
        el("li", { html: "<strong>Tính " + ov("CK") + ".</strong> NOT trễ 1 tick nghĩa là " + ov("CK") + " ở tick t bằng phần bù của CK ở tick <em>t − 1</em>. Trước tick 0 ta coi CK = 0, nên " + ov("CK") + " ở tick 0 bằng 1. Kết quả: <span class='mono'>1 1 1 1 1 0 0 0 0 1 1 1 1 0 0 0</span>." }),
        el("li", { html: "<strong>Cạnh lên: CK' = CK · " + ov("CK") + ".</strong> Chỉ tick 4 và tick 12 ra 1. Xét kỹ tick 4: CK vừa lên 1. " + ov("CK") + " ở tick 4 lấy theo CK ở tick 3 (bằng 0) nên vẫn là 1. Vậy 1 · 1 = <strong>1</strong>. Sang tick 5: " + ov("CK") + " lấy theo CK ở tick 4 (bằng 1) nên đã xuống 0, và 1 · 0 = <strong>0</strong>. Xung CK' rộng đúng 1 tick, bằng độ trễ của NOT." }),
        el("li", { html: "<strong>Cạnh xuống: CK' = " + ov("CK + " + ov("CK")) + ".</strong> Xét tick 8: CK vừa xuống 0. " + ov("CK") + " ở tick 8 lấy theo CK ở tick 7 (bằng 1) nên bằng 0. NOR(0, 0) = <strong>1</strong>. Sang tick 9: " + ov("CK") + " lấy theo CK ở tick 8 (bằng 0) nên lên 1, và NOR(0, 1) = <strong>0</strong>. Giản đồ chỉ vẽ đến tick 15; tick 16 sẽ có thêm một xung cạnh xuống." }),
        el("li", { html: "<strong>Vì sao đúng ở cạnh?</strong> CK' của mạch cạnh lên bằng 1 khi “CK đang là 1 nhưng ngay trước đó vẫn là 0”, tức là CK <em>vừa</em> lên. Cạnh xuống tương tự: “CK đang là 0 nhưng ngay trước đó vẫn là 1”. Khoảng “ngay trước đó” dài đúng bằng độ trễ." }),
      ]),
      p(
        "<strong>Kiểm tra:</strong> trong 16 tick, CK có 2 cạnh lên (3|4 và 11|12) và hàng CK' ↑ có đúng 2 xung, mỗi xung 1 tick, nằm ngay tick sau cạnh. CK có 1 cạnh xuống (7|8) và hàng CK' ↓ có đúng 1 xung ở tick 8. Số xung bằng số cạnh, độ rộng bằng độ trễ: khớp với nhận xét ở bảng năm khoảnh khắc. <strong>Lỗi thường gặp:</strong> dịch " + ov("CK") + " sai chiều, lấy phần bù của CK ở tick <em>t + 1</em>. Khi đó CK' ↑ = 1 ở tick 7 và 15, tức ngay <em>trước</em> cạnh xuống: vô lý, vì cổng NOT không thể biết trước giá trị tương lai của CK.",
      ),
      box("card-soft-lavender", [
        el("strong", { text: "Tự thử: " }),
        el("span", { html: "nếu NOT trễ <strong>2 tick</strong> thay vì 1, xung CK' của mạch cạnh lên rộng mấy tick và nằm ở những tick nào? Hãy dự đoán rồi mở đáp án (có thể kiểm tra bằng thanh trượt ở phần Minh họa)." }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Đáp án" }),
          el("div", {
            class: "small",
            style: { padding: "6px 0 0 12px" },
            html: "CK' = CK · " + ov("CK") + " bằng 1 khi CK = 1 và CK của <em>2 tick trước</em> bằng 0. Ở tick 4 và tick 5 điều đó đúng (CK ở tick 2 và 3 bằng 0); từ tick 6 thì CK ở tick 4 đã bằng 1 nên CK' về 0. Vậy xung rộng <strong>2 tick</strong>, nằm ở tick 4 và 5 (rồi lặp lại ở tick 12 và 13). Độ trễ càng lớn, xung càng rộng.",
          }),
        ]),
      ]),
    ),
  );

  // ===== 7. Ví dụ 2: FF RS kích cạnh =====
  container.appendChild(
    section(
      "Ví dụ 2: flip-flop RS kích cạnh lên",
      p(
        "Bây giờ dùng xung hẹp để điều khiển flip-flop RS. Bảng chức năng dưới đây là của flip-flop RS <strong>kích cạnh lên</strong> (giáo trình gọi bảng này là “bảng trạng thái”, dự án gọi là bảng chức năng). Cột Q là trạng thái <em>sau</em> cạnh.",
      ),
      functionTable("SR", { edge: "rising" }),
      el("ul", { style: { lineHeight: "1.8", marginTop: "10px" } }, [
        el("li", { html: "<strong>Hàng đầu</strong> (không có ↑): Q giữ nguyên bất kể S, R. Giáo trình ghi “CK = 0”, nhưng chính xác hơn là “<em>không có cạnh lên</em>”: CK đứng yên ở 0, đứng yên ở 1 hay đang đi xuống ↓ đều không làm Q đổi." }),
        el("li", { html: "<strong>Bốn hàng còn lại</strong> (có ↑): giống bảng của flip-flop RS có E, chỉ khác là lệnh được thực hiện <em>đúng tại cạnh lên</em>." }),
        el("li", { html: "<strong>S = R = 1 vẫn là Cấm.</strong> Kích cạnh chỉ giải quyết chuyện “đổi nhiều lần”, không giải quyết trạng thái cấm." }),
      ]),
      el("details", { style: { marginTop: "6px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Bảng cho flip-flop RS kích cạnh xuống (thay ↑ bằng ↓)" }),
        el("div", { style: { paddingTop: "8px" } }, [functionTable("SR", { edge: "falling" })]),
      ]),
      el("h3", { text: "Tự vẽ ngõ ra Q theo từng cạnh" }),
      p(
        "<strong>Đầu vào:</strong> Q ban đầu = 0. Giá trị của S và R <em>tại sáu cạnh lên liên tiếp</em> như bảng dưới. S, R chỉ đổi khi CK = 0 (giữa hai cạnh lên), nên chúng ổn định quanh mỗi cạnh.",
      ),
      htmlTable(
        ["Cạnh lên thứ", "1", "2", "3", "4", "5", "6"],
        [
          ["S tại cạnh", "1", "0", "0", "0", "1", "0"],
          ["R tại cạnh", "0", "0", "1", "0", "0", "0"],
        ],
      ),
      p("<strong>Quy trình cho mỗi cạnh:</strong> (1) đọc S, R tại cạnh; (2) tra hàng tương ứng trong bảng; (3) ghi Q mới, và Q này giữ nguyên cho đến cạnh kế tiếp. Hãy dự đoán rồi bấm vào từng ô của dòng Q để chọn 0 hoặc 1:"),
      timingPractice({
        mode: "period",
        edge: "rising",
        labels: ["1", "2", "3", "4", "5", "6"],
        signals: [
          { name: "CK", kind: "clock" },
          { name: "S", kind: "bit", role: "input", values: [1, 0, 0, 0, 1, 0] },
          { name: "R", kind: "bit", role: "input", values: [0, 0, 1, 0, 0, 0] },
          { name: "Q", kind: "bit", role: "output", initial: 0, values: [] },
        ],
        target: 3,
        answer: [1, 1, 0, 0, 1, 1],
      }),
      el("details", { style: { marginTop: "8px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Lời giải từng cạnh" }),
        el("ol", { class: "small", style: { lineHeight: "1.8", paddingLeft: "22px" } }, [
          el("li", { html: "Cạnh 1: S = 1, R = 0 ⇒ <strong>Đặt</strong> ⇒ Q = 1." }),
          el("li", { html: "Cạnh 2: S = 0, R = 0 ⇒ <strong>Giữ</strong> ⇒ Q vẫn là 1." }),
          el("li", { html: "Cạnh 3: S = 0, R = 1 ⇒ <strong>Xóa</strong> ⇒ Q = 0." }),
          el("li", { html: "Cạnh 4: S = 0, R = 0 ⇒ <strong>Giữ</strong> ⇒ Q vẫn là 0." }),
          el("li", { html: "Cạnh 5: S = 1, R = 0 ⇒ <strong>Đặt</strong> ⇒ Q = 1." }),
          el("li", { html: "Cạnh 6: S = 0, R = 0 ⇒ <strong>Giữ</strong> ⇒ Q vẫn là 1." }),
        ]),
        el("div", { class: "small", style: { paddingLeft: "6px" }, html: "Chuỗi Q sau mỗi cạnh: <span class='mono'>1, 1, 0, 0, 1, 1</span>. Hợp lệ vì ở mỗi cạnh ta chỉ áp dụng đúng một hàng của bảng chức năng." }),
      ]),
      box("card-soft-lavender", [
        el("strong", { text: "Tự thử: " }),
        el("span", { html: "Q ban đầu = 1, (S, R) tại bốn cạnh lên liên tiếp là (0, 1), (0, 0), (1, 0), (0, 0). Tìm Q sau mỗi cạnh." }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "(0, 1) Xóa ⇒ 0; (0, 0) Giữ ⇒ 0; (1, 0) Đặt ⇒ 1; (0, 0) Giữ ⇒ 1. Vậy Q = <span class='mono'>0, 0, 1, 1</span>." }),
        ]),
      ]),
      fallingExample(),
      tip("tại mỗi cạnh tích cực, đọc S, R rồi tra bảng; giữa hai cạnh, Q luôn giữ nguyên."),
    ),
  );

  // ===== 8. Ví dụ 3: gai S =====
  container.appendChild(
    section(
      "Ví dụ 3: một “gai” làm hai flip-flop cho kết quả khác nhau",
      p(
        "Đây là điểm mấu chốt của bài. Ta cho <strong>hai flip-flop RS</strong> cùng nhận một clock CK và cùng S, R: một cái <em>kích mức</em> (E = CK, như bài trước) và một cái <em>kích cạnh lên</em>. Cả hai đều bắt đầu ở Q = 0. Trong lúc CK = 1, S nhảy lên 1 trong chốc lát rồi về 0 (một “gai” trên S).",
      ),
      htmlTable(
        ["Khoảnh khắc", "CK", "S", "R", "Q kích mức (E = CK)", "Q kích cạnh ↑"],
        [
          ["1. Cạnh lên, lệnh Xóa", "↑", "0", "1", "Xóa ⇒ <strong>0</strong>", "Xóa ⇒ <strong>0</strong>"],
          ["2. CK vẫn = 1; R về 0, S nhảy lên 1 (gai)", "1", "1", "0", "Đặt ⇒ <strong>1</strong>", "Không có cạnh ⇒ giữ <strong>0</strong>"],
          ["3. S về 0, CK xuống 0", "↓", "0", "0", "Giữ <strong>1</strong>", "Giữ <strong>0</strong> (↓ không phải ↑)"],
          ["4. Cạnh lên kế tiếp, S = R = 0", "↑", "0", "0", "Giữ <strong>1</strong>", "Giữ <strong>0</strong>"],
        ],
        { highlightRows: [1] },
      ),
      p(
        "Sau bốn khoảnh khắc, cùng đầu vào mà kết quả khác nhau: <strong>Q = 1</strong> ở flip-flop kích mức, nhưng <strong>Q = 0</strong> ở flip-flop kích cạnh. Lý do:",
      ),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Flip-flop kích mức “nghe” S, R <em>suốt</em> lúc CK = 1, nên nghe luôn cả cái gai và bị Đặt nhầm." }),
        el("li", { html: "Flip-flop kích cạnh chỉ nhìn S, R tại cạnh lên. Gai nằm giữa hai cạnh nên bị <em>bỏ qua</em>. Nó chỉ thấy S = 0, R = 0 tại cạnh ở khoảnh khắc 4." }),
      ]),
      p(
        "<strong>Kiểm tra bằng bảng chức năng:</strong> flip-flop kích mức ở khoảnh khắc 2 rơi vào hàng E = 1, S = 1, R = 0 của bài trước (Đặt), ở khoảnh khắc 3 và 4 rơi vào hàng E = 0 hoặc S = R = 0 (giữ), nên Q = 0, 1, 1, 1. Flip-flop kích cạnh chỉ dùng hai hàng có ↑: khoảnh khắc 1 là (0, 1) Xóa, khoảnh khắc 4 là (0, 0) Giữ; khoảnh khắc 2 và 3 thuộc hàng “không có ↑”. Vậy Q = 0, 0, 0, 0.",
      ),
      warn(
        "Quy ước khi đọc giản đồ:",
        "giá trị S, R được lấy <strong>tại thời điểm cạnh xuất hiện</strong> (ngõ vào phải ổn định quanh cạnh), không lấy giá trị sau cạnh. Nếu S đổi ngay sau cạnh, flip-flop vẫn dùng giá trị S cũ.",
      ),
      p("Ở phần Minh họa 2 bên dưới, bấm nút “Gai S” để thấy cùng hiện tượng (một gai S trong lúc CK = 1) trên giản đồ, rồi tự thay đổi S, R để thử thêm."),
      tip("kích cạnh giúp flip-flop miễn nhiễm với mọi thay đổi của S, R xảy ra giữa hai cạnh. Đó là lý do hệ thống số thực tế chủ yếu dùng flip-flop kích cạnh."),
    ),
  );

  // ===== 9. Minh họa 1: mạch làm hẹp xung =====
  container.appendChild(
    section(
      "Minh họa 1: tự tay làm hẹp xung",
      p("Chọn loại mạch, kéo thanh trượt để đổi độ trễ của cổng NOT, rồi bấm ◀ ▶ để đi qua từng tick. Quan sát dây trong sơ đồ đổi màu (cam = 1, xanh = 0) và vị trí của xung CK' trên giản đồ."),
      pulseNarrower(),
      el("details", { style: { marginTop: "10px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Dự đoán trước: nếu độ trễ của NOT bằng 0 thì CK' ra sao?" }),
        el("div", {
          class: "small",
          style: { padding: "6px 0 0 12px" },
          html: "Khi đó " + ov("CK") + " đổi cùng lúc với CK nên hai tín hiệu luôn ngược nhau. AND (hoặc NOR) không bao giờ thấy hai ngõ vào bằng nhau, nên CK' luôn bằng 0 và flip-flop không bao giờ được phép đổi. Bạn có thể kéo thanh trượt về 0 để kiểm chứng.",
        }),
      ]),
      tip("xung CK' rộng đúng bằng độ trễ của NOT. Không có độ trễ thì không có xung."),
    ),
  );

  // ===== 10. Minh họa 2: kích mức hay kích cạnh =====
  container.appendChild(
    section(
      "Minh họa 2: kích mức hay kích cạnh?",
      p(
        "Giản đồ dưới đây có 16 khoảng thời gian bằng nhau. Hai flip-flop RS nhận cùng CK, S, R: một cái <strong>kích mức</strong> (E = CK) và một cái <strong>kích cạnh lên</strong>. Bấm vào ô của CK, S hoặc R để đổi giá trị. Q của cả hai được tính lại ngay.",
      ),
      el("ul", { class: "small", style: { lineHeight: "1.8" } }, [
        el("li", { html: "Cột nền vàng là khoảng <em>ngay trước</em> một cạnh lên: đó là chỗ flip-flop kích cạnh lấy mẫu S, R (Q của nó đổi ở khoảng liền sau cạnh)." }),
        el("li", { html: "Ô tô hồng là khoảng mà hai Q khác nhau." }),
        el("li", { html: "Ô x là Q không xác định: sau khi flip-flop thoát khỏi trạng thái cấm (S = R = 1) mà chưa có lệnh Đặt hoặc Xóa. Chính trong khoảng đang cấm thì Q vẫn bằng 1 (như bài 44, 45)." }),
      ]),
      edgeVsLevel(),
      p("<strong>Thử thách:</strong> sau khi xem preset “Gai S”, hãy tự tạo một cái gai trên R (R lên 1 rồi xuống 0 hoàn toàn trong lúc CK = 1) để flip-flop kích mức bị Xóa nhầm còn flip-flop kích cạnh thì không."),
      tip("hai flip-flop chỉ khác nhau ở những khoảng mà S hoặc R đổi giữa hai cạnh. Đó chính là phần mà kích cạnh “bỏ qua”."),
    ),
  );

  // ===== 11. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❶ Hiểu vòng tròn ở CK là “tích cực mức thấp”", style: { marginTop: 0 } }),
          el("p", { html: "Vòng tròn đứng trước tam giác ở ngõ CK nghĩa là kích <strong>cạnh xuống</strong>, không phải “đổi khi CK ở mức 0”." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❷ Nghĩ kích cạnh đổi suốt lúc CK = 1", style: { marginTop: 0 } }),
          el("p", { html: "Flip-flop kích cạnh chỉ có thể đổi tại <em>khoảnh khắc</em> có cạnh. Khi CK đứng yên ở 0 hay ở 1, Q giữ nguyên dù S, R có đổi." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❸ Lấy S, R sau cạnh thay vì tại cạnh", style: { marginTop: 0 } }),
          el("p", { html: "Khi tra bảng, dùng giá trị S, R <strong>tại</strong> cạnh (ổn định ngay trước và quanh cạnh). Giá trị đổi ngay sau cạnh chỉ có tác dụng ở cạnh kế tiếp." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❹ Tưởng kích cạnh hết trạng thái cấm", style: { marginTop: 0 } }),
          el("p", { html: "S = R = 1 tại cạnh vẫn cho Q = " + ov("Q") + " = 1 (Cấm). Kích cạnh chỉ giúp đổi tối đa một lần mỗi xung. Muốn bỏ trạng thái cấm cần flip-flop khác (bài sau)." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❺ Đọc CK' như “CK đảo”", style: { marginTop: 0 } }),
          el("p", { html: "CK' là xung hẹp sinh ra từ CK, không phải phần bù của CK. Phần bù được viết bằng gạch trên: " + ov("CK") + "." }),
        ]),
      ]),
    ),
  );

  // ===== 12. Quiz =====
  container.appendChild(
    quizSection("clock-edge-trigger", [
      {
        prompt: "Mạch làm hẹp xung cho <strong>cạnh lên</strong> dùng hai cổng nào?",
        options: [{ label: "AND và NOT" }, { label: "NOR và NOT" }, { label: "NAND và NOT" }, { label: "OR và NOT" }],
        answer: 0,
        hint: "Cần bắt khoảnh khắc CK = 1 và " + ov("CK") + " (chưa kịp đổi) cũng = 1.",
        explanation: "AND ra 1 trong khoảng ngắn ngay sau cạnh lên, khi CK = 1 và " + ov("CK") + " vẫn còn bằng 1 vì NOT chưa kịp đổi.",
      },
      {
        prompt: "Mạch làm hẹp xung cho <strong>cạnh xuống</strong> dùng hai cổng nào?",
        options: [{ label: "AND và NOT" }, { label: "NOR và NOT" }, { label: "NAND và NOT" }, { label: "OR và NOT" }],
        answer: 1,
        hint: "Sau cạnh xuống CK = 0, còn " + ov("CK") + " chưa kịp lên nên vẫn = 0.",
        explanation: "NOR ra 1 khi cả hai ngõ vào bằng 0. Ngay sau cạnh xuống CK = 0 và " + ov("CK") + " vẫn bằng 0 trong một khoảng ngắn, nên NOR ra 1.",
      },
      {
        prompt: "Độ rộng xung CK' sau mạch làm hẹp xung vào khoảng bao nhiêu?",
        options: [{ label: "Vài mili giây" }, { label: "Vài chục mili giây" }, { label: "Vài nano giây đến khoảng 20 ns" }, { label: "Vài giây" }],
        answer: 2,
        hint: "Xung rộng bằng độ trễ của một cổng NOT.",
        explanation: "Độ trễ truyền của cổng NOT chỉ cỡ vài ns, nên xung CK' có độ rộng cùng bậc (đến khoảng 20 ns).",
      },
      {
        prompt: "Trên khối flip-flop, ngõ CK có <strong>vòng tròn nhỏ trước hình tam giác</strong>. Điều đó nghĩa là gì?",
        options: [{ label: "Kích cạnh lên" }, { label: "Kích cạnh xuống" }, { label: "Không dùng clock" }, { label: "Tích cực mức 1" }],
        answer: 1,
        hint: "Tam giác = nhạy cạnh. Vòng tròn đảo cạnh được chọn.",
        explanation: "Tam giác một mình là kích cạnh lên. Thêm vòng tròn phía trước thì flip-flop kích cạnh xuống. Vòng tròn ở đây không nói về mức logic.",
      },
      {
        prompt: "Flip-flop RS kích cạnh lên đang có Q = 0. Trong lúc CK = 1 (không có cạnh mới), S lên 1 rồi về 0. Q bằng bao nhiêu?",
        options: [{ label: "0" }, { label: "1" }, { label: "Cấm" }, { label: "Dao động" }],
        answer: 0,
        hint: "Có cạnh lên nào xảy ra trong lúc S = 1 không?",
        explanation: "Flip-flop kích cạnh chỉ xét S, R tại cạnh. Cái gai nằm giữa hai cạnh nên bị bỏ qua, Q vẫn bằng 0.",
      },
    ]),
  );

  // ===== 13. Bài tập =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (cơ bản): tìm cạnh xuống",
        "Dãy mức của CK theo thời gian (mỗi số là một khoảng bằng nhau): <span class='mono'>0 1 1 0 1 0 1 1 0</span>. CK có 3 xung. Hãy chỉ ra những chỗ flip-flop <em>kích cạnh xuống</em> được phép đổi trạng thái. Có bao nhiêu chỗ?",
        [
          "Cạnh xuống là chỗ CK chuyển từ 1 xuống 0. Hãy đọc từng cặp số liền nhau.",
          "Tìm các cặp có dạng (1, 0).",
        ],
        "Đánh số các khoảng từ 1 đến 9. Các cặp (1 → 0) là: khoảng 3 → 4, khoảng 5 → 6 và khoảng 8 → 9. Vậy có <strong>3 cạnh xuống</strong>, mỗi cạnh nằm ở cuối một mức 1, ứng với 3 xung. Các chỗ 0 → 1 là cạnh lên nên flip-flop này bỏ qua.",
      ),
      exercise(
        "Bài 2 (trung bình): flip-flop RS kích cạnh xuống",
        "Flip-flop RS kích cạnh <strong>xuống</strong>, Q ban đầu = 1. Giá trị (S, R) tại năm cạnh xuống liên tiếp là: (0, 0), (0, 1), (1, 0), (0, 0), (0, 1). Tìm Q sau mỗi cạnh.",
        [
          "Dùng bảng chức năng, thay ↑ bằng ↓. Mỗi cạnh áp dụng đúng một hàng.",
          "Hàng (0, 0) chép lại Q của bước trước.",
        ],
        "(0, 0) Giữ ⇒ 1; (0, 1) Xóa ⇒ 0; (1, 0) Đặt ⇒ 1; (0, 0) Giữ ⇒ 1; (0, 1) Xóa ⇒ 0. Vậy Q = <span class='mono'>1, 0, 1, 1, 0</span>.",
      ),
      exercise(
        "Bài 3 (giải thích bằng lời): vì sao cần độ trễ?",
        "<strong>Giải thích bằng lời</strong> vì sao mạch làm hẹp xung sẽ không còn tác dụng nếu cổng NOT không có độ trễ.",
        [
          "Khi không có trễ, CK và " + ov("CK") + " ở mọi thời điểm có quan hệ gì với nhau?",
          "AND của một tín hiệu và phần bù của chính nó bằng bao nhiêu? (định lý bù A · " + ov("A") + " = 0)",
        ],
        "Không có trễ thì " + ov("CK") + " luôn là phần bù của CK tại mọi lúc, nên CK · " + ov("CK") + " = 0 (định lý bù). CK' luôn bằng 0 và flip-flop không bao giờ được phép đổi. Chính khoảng trễ ngắn tạo ra lúc CK và " + ov("CK") + " <em>cùng bằng 1</em>, và đó là lúc CK' có xung.",
      ),
      exercise(
        "Bài 4 (khó): kích mức hay kích cạnh?",
        "Hai flip-flop RS cùng Q ban đầu = 0 và cùng CK: một cái có E = CK (kích mức), một cái kích cạnh lên. Trong một lần CK = 1: ngay tại cạnh lên S = 1 và R = 0; sau đó S về 0 và R lên 1, tất cả xảy ra trước khi CK xuống. Tìm Q của mỗi flip-flop khi CK vừa xuống 0, và giải thích.",
        [
          "Flip-flop kích mức nghe S, R suốt lúc CK = 1: nó thực hiện những lệnh nào, theo thứ tự nào?",
          "Flip-flop kích cạnh chỉ đọc S, R tại cạnh lên. Tại cạnh lên S, R bằng bao nhiêu?",
        ],
        "Flip-flop kích mức: Đặt (S = 1) rồi Xóa (R = 1) ⇒ <strong>Q = 0</strong>. Flip-flop kích cạnh lên: tại cạnh chỉ thấy S = 1, R = 0 ⇒ Đặt ⇒ <strong>Q = 1</strong>. R lên 1 sau cạnh nên chỉ có tác dụng ở cạnh lên kế tiếp.",
      ),
    ),
  );

  // ===== 14. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>Cạnh lên (↑)</strong> là lúc CK đổi 0 → 1; <strong>cạnh xuống (↓)</strong> là lúc CK đổi 1 → 0. Cạnh là khoảnh khắc, mức là trạng thái kéo dài.",
        "<strong>Mạch làm hẹp xung</strong> dùng độ trễ của NOT để tạo xung CK' rất hẹp tại cạnh: AND + NOT cho cạnh lên, NOR + NOT cho cạnh xuống. Không có độ trễ thì không có xung.",
        "Flip-flop <strong>kích cạnh</strong> chỉ đổi trạng thái tại cạnh, nên mỗi xung clock đổi tối đa một lần và bỏ qua mọi thay đổi của S, R giữa hai cạnh. Flip-flop kích mức (có E) thì không như vậy. Vì thế thanh ghi trong máy tính dùng flip-flop kích cạnh.",
        "Ký hiệu CK: <strong>tam giác</strong> = kích cạnh lên; <strong>vòng tròn + tam giác</strong> = kích cạnh xuống.",        "Flip-flop RS kích cạnh vẫn còn <strong>trạng thái cấm</strong> (S = R = 1). Bài tiếp theo: <strong>flip-flop JK</strong>, loại bỏ trạng thái cấm bằng cách biến nó thành lệnh “đảo trạng thái”.",
      ]),
    ),
  );
}

// ============================================================================
// SVG helpers
// ============================================================================
const SVG_NS = "http://www.w3.org/2000/svg";

function sv(tag, attrs = {}, parent) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

const WIRE = { colorOn: COLORS.logic1, colorOff: COLORS.logic0, colorIdle: COLORS.text3, width: 2.5 };
const wire = (svg, pts, val) => drawWire(svg, pts, val, WIRE);

function svgCard(svg, maxH) {
  svg.style.width = "100%";
  svg.style.maxHeight = `${maxH}px`;
  svg.style.display = "block";
  return svg;
}

// Pulse-narrowing circuit. kind: "rise" (AND + NOT) | "fall" (NOR + NOT).
// v = { ck, ckb, out } optional logic values used to colour the wires and show 0/1 badges.
function pulseCircuit(kind, v = {}) {
  const svg = svgCard(
    sv("svg", {
      viewBox: "0 0 360 160",
      role: "img",
      "aria-label": kind === "rise" ? "Mạch làm hẹp xung cạnh lên: AND và NOT" : "Mạch làm hẹp xung cạnh xuống: NOR và NOT",
    }),
    190,
  );
  const type = kind === "rise" ? "AND" : "NOR";
  const g = drawGate(svg, type, 200, 45);
  const n = drawGate(svg, "NOT", 100, 95);
  wire(svg, [{ x: 30, y: 53 }, g.inA], v.ck);
  wire(svg, [{ x: 70, y: 53 }, { x: 70, y: 115 }, n.inA], v.ck);
  sv("circle", { cx: 70, cy: 53, r: 3.5, fill: v.ck === 1 ? COLORS.logic1 : v.ck === 0 ? COLORS.logic0 : COLORS.text3 }, svg);
  wire(svg, [n.out, { x: 182, y: n.out.y }, { x: 182, y: g.inB.y }, g.inB], v.ckb);
  wire(svg, [g.out, { x: g.out.x + 40, y: g.out.y }], v.out);
  svgText(svg, 24, 57, "CK", { anchor: "end", size: 12, weight: "600" });
  svgText(svg, 171, 133, "CK", { size: 12, weight: "600", bar: true });
  svgText(svg, 130, 153, "NOT (đổi chậm)", { size: 11, fill: COLORS.text2 });
  svgText(svg, 230, 38, type, { size: 11, fill: COLORS.text3 });
  svgText(svg, g.out.x + 46, g.out.y + 4, "CK'", { anchor: "start", size: 13, weight: "700" });
  const badge = (x, y, val) => val !== undefined && svgText(svg, x, y, String(val), { mono: true, weight: "700", size: 13 });
  badge(50, 47, v.ck);
  badge(193, 104, v.ckb);
  badge(g.out.x + 20, g.out.y - 7, v.out);
  return svg;
}

// Table of the five moments around one pulse (AND and NOR columns computed, not typed).
function momentsTable() {
  const rows = [
    ["CK đang ổn định ở 0", 0, 1],
    ["Ngay sau cạnh lên: NOT chưa kịp đổi", 1, 1],
    ["Sau thời gian trễ: NOT đã đổi", 1, 0],
    ["Ngay sau cạnh xuống: NOT chưa kịp đổi", 0, 0],
    ["Sau thời gian trễ: NOT đã đổi", 0, 1],
  ];
  const cell = (val, extra = {}) =>
    el("td", {
      class: "mono",
      style: { textAlign: "center", background: val === 1 ? COLORS.logic1Bg : COLORS.logic0Bg, ...extra },
      text: String(val),
    });
  const body = rows.map(([what, a, b], i) => {
    const and = a & b;
    const nor = a | b ? 0 : 1;
    const on = and || nor;
    return el("tr", { style: on ? { background: COLORS.butter } : {} }, [
      el("td", { class: "mono", style: { textAlign: "center" }, text: String(i + 1) }),
      el("td", { class: "small", style: { textAlign: "left" }, text: what }),
      cell(a),
      cell(b),
      cell(and, { fontWeight: "700" }),
      cell(nor, { fontWeight: "700" }),
    ]);
  });
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [
        el("tr", {}, [
          el("th", { text: "#" }),
          el("th", { text: "Khoảnh khắc" }),
          el("th", { text: "CK" }),
          el("th", { html: ov("CK") + " (ngõ ra NOT)" }),
          el("th", { html: "AND<br><span class='small'>CK · " + ov("CK") + "</span>" }),
          el("th", { html: "NOR<br><span class='small'>" + ov("CK + " + ov("CK")) + "</span>" }),
        ]),
      ]),
      el("tbody", {}, body),
    ]),
  ]);
}

// Block diagram: clock -> pulse-narrowing block -> CK' -> E of the gated RS flip-flop.
function pulseBlockDiagram() {
  const svg = svgCard(
    sv("svg", { viewBox: "0 0 360 140", role: "img", "aria-label": "Khối làm hẹp xung nối vào ngõ E của flip-flop RS có E" }),
    200,
  );
  const sym = drawFFSymbol(svg, "SR_EN", 190, 12);
  const P = sym.ports;
  const bx = 56;
  const bw = 96;
  const by = P.E.y - 20;
  sv("rect", { x: bx, y: by, width: bw, height: 40, rx: 6, fill: COLORS.lavender, stroke: COLORS.text, "stroke-width": 2 }, svg);
  svgText(svg, bx + bw / 2, by + 17, "Làm hẹp xung", { size: 11, weight: "600" });
  svgText(svg, bx + bw / 2, by + 31, "(cổng + NOT)", { size: 10, fill: COLORS.text2 });
  wire(svg, [{ x: 10, y: P.E.y }, { x: bx, y: P.E.y }]);
  wire(svg, [{ x: bx + bw, y: P.E.y }, P.E]);
  wire(svg, [{ x: 10, y: P.S.y }, P.S]);
  wire(svg, [{ x: 10, y: P.R.y }, P.R]);
  svgText(svg, 12, P.E.y - 6, "CK", { anchor: "start", size: 12, weight: "600" });
  svgText(svg, (bx + bw + 190) / 2, P.E.y - 6, "CK'", { size: 12, weight: "700" });
  svgText(svg, 12, P.S.y - 6, "S", { anchor: "start", size: 12, weight: "600" });
  svgText(svg, 12, P.R.y - 6, "R", { anchor: "start", size: 12, weight: "600" });
  return el("div", { class: "card", style: { padding: "12px" } }, [
    svg,
    el("div", { class: "small text-2", style: { textAlign: "center", marginTop: "6px" }, html: "CK vào khối làm hẹp xung; ngõ ra <strong>CK'</strong> thay cho E. Toàn bộ cụm này hoạt động như một flip-flop RS <strong>kích cạnh</strong>." }),
  ]);
}

// Worked example 5: same clock into a rising-edge and a falling-edge RS flip-flop (Q computed by slotRS).
function symbolExample() {
  const ck = [0, 1, 1, 0, 0, 1, 1, 0];
  const s = ck.map(() => 1);
  const r = ck.map(() => 0);
  const qUp = slotRS(ck, s, r, "rising", 0);
  const qDown = slotRS(ck, s, r, "falling", 0);
  const diff = qUp.map((v, i) => (v !== qDown[i] ? String(i + 1) : null)).filter(Boolean);
  const str = (a) => a.join(" ");
  return exampleCard("Ví dụ minh hoạ 5: cùng một CK, khối tam giác và khối vòng tròn + tam giác", {
    given: "Hai flip-flop RS cùng nhận CK = <span class='mono'>" + str(ck) + "</span> (8 khoảng, đánh số 1 đến 8). Flip-flop A có ngõ CK vẽ <strong>tam giác</strong>, flip-flop B vẽ <strong>vòng tròn + tam giác</strong>. Cả hai luôn có S = 1, R = 0 và bắt đầu ở Q = 0. Mỗi flip-flop được phép đổi ở những ranh giới nào, và Q của nó bằng 1 từ khoảng nào?",
    steps: [
      ["Đọc ký hiệu: A (tam giác) kích cạnh lên; B (vòng tròn + tam giác) kích cạnh xuống.", "Tam giác nghĩa là nhạy cạnh; vòng tròn đứng trước tam giác chọn cạnh xuống."],
      ["Tìm cạnh lên (0 → 1): ranh giới 1|2 và 5|6. Đây là chỗ A được phép đổi.", "So mức của hai khoảng kề nhau, như Ví dụ minh hoạ 1."],
      ["Tìm cạnh xuống (1 → 0): ranh giới 3|4 và 7|8. Đây là chỗ B được phép đổi.", "Cạnh xuống là lúc CK đổi từ 1 xuống 0."],
      ["A: tại cạnh 1|2 có S = 1, R = 0 ⇒ Đặt, Q = 1 từ khoảng 2. Cạnh 5|6 lại Đặt, Q vẫn 1.", "S = 1, R = 0 là lệnh Đặt, như ở flip-flop RS có E của bài trước; chỉ khác là lệnh được thực hiện tại cạnh."],
      ["B: suốt khoảng 1 đến 3 chưa có cạnh xuống nên Q giữ 0. Tại cạnh 3|4 mới Đặt, Q = 1 từ khoảng 4.", "Không có cạnh tích cực thì flip-flop giữ nguyên, dù S = 1."],
    ],
    result: el("div", {}, [
      el("p", { html: "<strong>Kết quả:</strong> A đổi ở 1|2, 5|6 và có Q = 1 từ khoảng 2; B đổi ở 3|4, 7|8 và có Q = 1 từ khoảng 4. Hai Q khác nhau ở khoảng " + diff.join(" và ") + "." }),
      htmlTable(
        ["Khoảng", ...ck.map((_, i) => String(i + 1))],
        [
          ["CK", ...ck.map(String)],
          ["Q của A (↑)", ...qUp.map(String)],
          ["Q của B (↓)", ...qDown.map(String)],
        ],
      ),
    ]),
    check: "Mỗi flip-flop có đúng 2 chỗ được phép đổi trong 8 khoảng, bằng số xung của CK (2 xung). Chỗ đổi của A và B xen kẽ nhau (1|2, 3|4, 5|6, 7|8), đúng vì cạnh lên và cạnh xuống luôn xen kẽ.",
    mistake: "Đọc vòng tròn là “hoạt động khi CK = 0” rồi cho B Đặt ngay trong khoảng 1 (CK = 0), tức Q = 1 từ khoảng 1. Sai: vòng tròn ở ngõ CK chọn <em>cạnh xuống</em>, và cạnh xuống đầu tiên chỉ đến ở ranh giới 3|4.",
  });
}

// Worked example 6: falling-edge RS flip-flop read from a slot waveform (Q computed by slotRS).
function fallingExample() {
  const ck = [0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0];
  const s = [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0];
  const r = [0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0];
  const q = slotRS(ck, s, r, "falling", 0);
  const qWrong = slotRS(ck, s, r, "rising", 0);
  const labels = ck.map((_, i) => String(i + 1));
  return exampleCard("Ví dụ minh hoạ 6: flip-flop RS kích cạnh xuống, đọc từ giản đồ", {
    given: "Flip-flop RS <strong>kích cạnh xuống</strong>, Q ban đầu = 0. CK, S, R cho theo 12 khoảng như giản đồ. Quy ước: tại một cạnh, đọc S, R ở khoảng <em>liền trước</em> cạnh (ngõ vào đã ổn định); Q mới xuất hiện từ khoảng liền sau. Tìm Q trong cả 12 khoảng.",
    visual: timingDiagram({
      mode: "slot",
      edge: "falling",
      steps: 12,
      width: 460,
      labels,
      signals: [
        { name: "CK", kind: "clock", values: ck },
        { name: "S", kind: "bit", values: s, showValues: true },
        { name: "R", kind: "bit", values: r, showValues: true },
      ],
    }),
    steps: [
      ["Tìm cạnh xuống (1 → 0): ranh giới 3|4, 7|8 và 11|12 (vạch đứt trên giản đồ). Chỉ ba chỗ này Q có thể đổi.", "Bảng kích cạnh xuống: hàng “không có ↓” luôn giữ nguyên Q."],
      ["Cạnh 3|4: khoảng 3 có (S, R) = (1, 0) ⇒ <strong>Đặt</strong>, Q = 1 từ khoảng 4.", "Hàng ↓, S = 1, R = 0 của bảng là Đặt."],
      ["Khoảng 6 có S = R = 1 trong lúc CK = 1, nhưng không có cạnh xuống nào đọc khoảng 6 (ranh giới 5|6 là cạnh lên, 6|7 thì CK không đổi). Q giữ 1.", "Trạng thái cấm chỉ xảy ra khi S = R = 1 <em>tại cạnh tích cực</em>; ở lúc khác flip-flop không nhìn S, R."],
      ["Cạnh 7|8: khoảng 7 có (0, 1) ⇒ <strong>Xóa</strong>, Q = 0 từ khoảng 8.", "Hàng ↓, S = 0, R = 1 là Xóa."],
      ["Khoảng 9 có S = 1 đúng lúc cạnh lên 9|10, nhưng flip-flop này bỏ qua cạnh lên. Cạnh 11|12: khoảng 11 có (0, 0) ⇒ <strong>Giữ</strong>, Q vẫn 0.", "Hàng (0, 0) chép lại Q cũ; cạnh lên không có trong bảng kích cạnh xuống."],
    ],
    result: el("div", {}, [
      el("p", { html: "<strong>Kết quả:</strong> Q = <span class='mono'>" + q.join(" ") + "</span> (khoảng 1 đến 12)." }),
      htmlTable(["Khoảng", ...labels], [["Q (↓)", ...q.map(String)]]),
    ]),
    check: "Q chỉ đổi ở khoảng 4 và khoảng 8, đều là khoảng liền sau một cạnh xuống; ở mọi khoảng khác Q bằng Q của khoảng trước. Mô phỏng theo bảng chức năng RS áp dụng tại cạnh cũng cho đúng chuỗi này.",
    mistake: "Dùng nhầm cạnh lên (1|2, 5|6, 9|10) sẽ được Q = <span class='mono'>" + qWrong.join(" ") + "</span>: chỉ Đặt ở cạnh 9|10. Sai vì vòng tròn + tam giác là kích cạnh xuống. Một lỗi khác là kết luận “khoảng 6 bị cấm”: S = R = 1 ở đó không trùng cạnh xuống nào nên vô hại.",
  });
}

// Problem recalled from the previous lesson: E stays at 1 while S and R both pulse.
function recallProblemDiagram() {
  const E = [0, 1, 1, 1, 1, 0];
  const S = [0, 1, 0, 0, 0, 0];
  const R = [0, 0, 0, 1, 0, 0];
  const Q = simulateLatch(
    "SR_EN",
    E.map((e, i) => ({ E: e, S: S[i], R: R[i] })),
    0,
  ).map((r) => r.q);
  return timingDiagram({
    mode: "slot",
    edge: "none",
    steps: 6,
    width: 520,
    highlightStep: [1, 2, 3, 4],
    labels: ["1", "2", "3", "4", "5", "6"],
    signals: [
      { name: "E", kind: "bit", values: E },
      { name: "S", kind: "bit", values: S },
      { name: "R", kind: "bit", values: R },
      { name: "Q", kind: "bit", role: "output", values: Q },
    ],
  });
}

// Mini widget: edit a clock waveform and see its rising / falling edges.
function edgeFinder() {
  const st = { ck: [0, 0, 1, 1, 1, 0, 0, 1, 0, 1, 1, 0], mode: "rising", reveal: false };
  const holder = el("div");
  const result = el("div", { class: "small", style: { marginTop: "8px", minHeight: "1.5em", textAlign: "center" } });
  const modeRow = el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", marginBottom: "8px" } });
  const labels = st.ck.map((_, i) => String(i + 1));

  function count() {
    let up = 0;
    let down = 0;
    for (let i = 1; i < st.ck.length; i++) {
      if (st.ck[i - 1] === 0 && st.ck[i] === 1) up++;
      if (st.ck[i - 1] === 1 && st.ck[i] === 0) down++;
    }
    return { up, down };
  }
  function showResult() {
    if (!st.reveal) {
      result.innerHTML = "Hãy đếm cạnh lên và cạnh xuống rồi bấm “Hiện số cạnh”.";
      return;
    }
    const { up, down } = count();
    result.innerHTML = `Có <strong>${up}</strong> cạnh lên (↑) và <strong>${down}</strong> cạnh xuống (↓). Chỗ CK không đổi mức thì không có cạnh nào.`;
  }
  function draw() {
    holder.replaceChildren(
      timingDiagram({
        mode: "slot",
        edge: st.mode,
        steps: st.ck.length,
        width: 560,
        labels,
        signals: [{ name: "CK", kind: "clock", values: st.ck.slice(), editable: true }],
        onToggle: (_k, i, v) => {
          st.ck[i] = v;
          showResult();
        },
      }),
    );
    modeRow.replaceChildren(
      el("button", { class: st.mode === "rising" ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm", text: "Đánh dấu cạnh lên ↑", onclick: () => { st.mode = "rising"; draw(); } }),
      el("button", { class: st.mode === "falling" ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm", text: "Đánh dấu cạnh xuống ↓", onclick: () => { st.mode = "falling"; draw(); } }),
      el("button", { class: "btn btn-outline btn-sm", text: st.reveal ? "Ẩn số cạnh" : "Hiện số cạnh", onclick: () => { st.reveal = !st.reveal; showResult(); draw(); } }),
    );
  }
  draw();
  showResult();
  return el("div", { class: "card" }, [modeRow, holder, result]);
}

// ============================================================================
// Tables and tick simulation
// ============================================================================

// Plain table; head and cells are HTML strings. First column is left aligned.
function htmlTable(head, rows, { highlightRows = [] } = {}) {
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { html: h, style: { textAlign: "center" } })))]),
      el(
        "tbody",
        {},
        rows.map((r, ri) =>
          el(
            "tr",
            { style: highlightRows.includes(ri) ? { background: COLORS.butter } : {} },
            r.map((c, ci) => el("td", { class: ci === 0 ? "small" : "mono", style: { textAlign: ci === 0 ? "left" : "center" }, html: c })),
          ),
        ),
      ),
    ]),
  ]);
}

// CK has period 8 ticks (4 low, 4 high). The NOT gate delays by `delay` ticks;
// before tick 0 the clock is taken to be 0.
function tickSignals(delay, steps) {
  const ck = Array.from({ length: steps }, (_, t) => (t % 8 >= 4 ? 1 : 0));
  const ckb = ck.map((_, t) => 1 - (t - delay >= 0 ? ck[t - delay] : 0));
  const rise = ck.map((c, t) => c & ckb[t]);
  const fall = ck.map((c, t) => (c | ckb[t] ? 0 : 1));
  return { ck, ckb, rise, fall };
}

const onTicks = (arr) => arr.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);

// Static diagram used by example 1 (all four rows).
function tickDiagram(delay, steps) {
  const m = tickSignals(delay, steps);
  return timingDiagram({
    mode: "slot",
    edge: "none",
    steps,
    width: 680,
    nameWidth: 76,
    labels: m.ck.map((_, t) => String(t)),
    signals: [
      { name: "CK", kind: "clock", values: m.ck, showValues: true },
      { name: "CK", bar: true, kind: "bit", values: m.ckb, showValues: true },
      { name: "CK' ↑", kind: "bit", role: "output", values: m.rise, showValues: true, highlight: onTicks(m.rise) },
      { name: "CK' ↓", kind: "bit", role: "output", values: m.fall, showValues: true, highlight: onTicks(m.fall) },
    ],
  });
}

// ============================================================================
// Widget 1: pulse narrower
// ============================================================================
function pulseNarrower() {
  const STEPS = 20;
  const st = { kind: "rise", delay: 1, tick: 4 };
  const kindRow = el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap" } });
  const delayLabel = el("span", { style: { fontWeight: "600" } });
  const slider = el("input", {
    type: "range",
    min: 0,
    max: 3,
    step: 1,
    value: st.delay,
    "aria-label": "Độ trễ của cổng NOT (tick)",
    style: { flex: "1 1 160px", maxWidth: "260px" },
    onInput: (e) => {
      st.delay = Number(e.target.value);
      drawDyn();
    },
  });
  const delayRow = el("div", { style: { display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap", marginTop: "10px" } }, [delayLabel, slider]);
  const dyn = el("div");

  function reason(a, b, c) {
    const gate = st.kind === "rise" ? "AND" : "NOR";
    if (c === 1) {
      return st.kind === "rise"
        ? "Cả hai ngõ vào cùng bằng 1: CK vừa lên nhưng " + ov("CK") + " chưa kịp xuống. Đây chính là khoảnh khắc có xung."
        : "Cả hai ngõ vào cùng bằng 0: CK vừa xuống nhưng " + ov("CK") + " chưa kịp lên. Đây chính là khoảnh khắc có xung.";
    }
    if (a === b) {
      return st.kind === "rise"
        ? "Cả hai bằng 0, và AND chỉ ra 1 khi cả hai bằng 1. Đây là lúc sau cạnh xuống, mạch cạnh lên không phản ứng."
        : "Cả hai bằng 1, và NOR chỉ ra 1 khi cả hai bằng 0. Đây là lúc sau cạnh lên, mạch cạnh xuống không phản ứng.";
    }
    return `CK và ${ov("CK")} đang ngược nhau nên ${gate} ra 0.`;
  }

  function drawKinds() {
    const b = (kind, text) =>
      el("button", {
        class: st.kind === kind ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm",
        text,
        onclick: () => {
          st.kind = kind;
          drawKinds();
          drawDyn();
        },
      });
    kindRow.replaceChildren(b("rise", "Cạnh lên (AND + NOT)"), b("fall", "Cạnh xuống (NOR + NOT)"));
  }

  function drawDyn() {
    const m = tickSignals(st.delay, STEPS);
    const out = st.kind === "rise" ? m.rise : m.fall;
    const t = st.tick;
    delayLabel.innerHTML = `Độ trễ của NOT: <span class="mono">${st.delay}</span> tick`;
    const outName = st.kind === "rise" ? "CK' ↑" : "CK' ↓";
    const pulses = onTicks(out);
    const gate = st.kind === "rise" ? "AND" : "NOR";

    const circuit = el("div", { style: { maxWidth: "440px", margin: "10px auto 0" } }, [
      pulseCircuit(st.kind, { ck: m.ck[t], ckb: m.ckb[t], out: out[t] }),
    ]);
    const stepper = el("div", { class: "row", style: { gap: "8px", alignItems: "center", justifyContent: "center", flexWrap: "wrap" } }, [
      el("button", { class: "btn btn-outline btn-sm", text: "◀ Tick trước", disabled: t === 0, onclick: () => { st.tick = Math.max(0, t - 1); drawDyn(); } }),
      el("span", { class: "mono", style: { fontWeight: "700", minWidth: "80px", textAlign: "center" }, text: `tick ${t}` }),
      el("button", { class: "btn btn-outline btn-sm", text: "Tick sau ▶", disabled: t === STEPS - 1, onclick: () => { st.tick = Math.min(STEPS - 1, t + 1); drawDyn(); } }),
    ]);
    const diagram = timingDiagram({
      mode: "slot",
      edge: "none",
      steps: STEPS,
      width: 620,
      nameWidth: 70,
      highlightStep: t,
      labels: m.ck.map((_, i) => String(i)),
      signals: [
        { name: "CK", kind: "clock", values: m.ck },
        { name: "CK", bar: true, kind: "bit", values: m.ckb },
        { name: outName, kind: "bit", role: "output", values: out, highlight: pulses },
      ],
    });
    const caption = el("div", {
      class: "small",
      style: { textAlign: "center", margin: "8px 0", lineHeight: "1.7" },
      html: `<strong>Tick ${t}:</strong> CK = <span class="mono">${m.ck[t]}</span>, ${ov("CK")} = <span class="mono">${m.ckb[t]}</span> ⇒ ${gate} cho CK' = <strong class="mono">${out[t]}</strong>. ${reason(m.ck[t], m.ckb[t], out[t])}`,
    });
    const width =
      st.delay === 0
        ? warn("Độ trễ 0:", "CK' luôn bằng 0, nên không có xung nào và mạch không còn tác dụng. Hãy tăng độ trễ lên để xung xuất hiện.")
        : el("div", { class: "small text-2", style: { textAlign: "center" }, html: `Mỗi xung CK' rộng <strong>${st.delay} tick</strong> (bằng độ trễ), trong khi chu kỳ của CK là 8 tick.` });

    dyn.replaceChildren(circuit, stepper, caption, diagram, el("div", { style: { marginTop: "8px" } }, [width]));
  }

  drawKinds();
  drawDyn();
  return el("div", { class: "card" }, [kindRow, delayRow, dyn]);
}

// ============================================================================
// Widget 2: level-triggered vs edge-triggered RS flip-flop
// ============================================================================
function runBoth(ck, s, r) {
  const val = (res) => (res.mode === "forbidden" ? "x" : res.q);
  const level = [];
  const edge = [];
  let ql = 0;
  let qe = 0;
  // Flip-flop kích mức: trong lúc đang cấm (CK = 1, S = R = 1) ngõ ra vẫn xác định (Q = 1, như bài 44, 45).
  // Chỉ khi thoát cấm bằng lệnh Giữ (S = R = 0, hoặc CK về 0) thì Q mới thành x; x kéo dài đến khi có lệnh Đặt/Xóa.
  let inForbidden = false;
  for (let i = 0; i < ck.length; i++) {
    const forbiddenNow = ck[i] === 1 && s[i] === 1 && r[i] === 1;
    if (forbiddenNow) {
      ql = 1;
      inForbidden = true;
    } else {
      const res = latchNext("SR_EN", { E: ck[i], S: s[i], R: r[i] }, ql);
      if (inForbidden && res.mode === "hold") ql = "x";
      else ql = res.q;
      inForbidden = false;
    }
    if (i > 0 && ck[i - 1] === 0 && ck[i] === 1) qe = val(ffNext("SR", { S: s[i - 1], R: r[i - 1] }, qe));
    level.push(ql);
    edge.push(qe);
  }
  return { level, edge };
}

const PRESETS = {
  gai: {
    ck: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1],
    s: [0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
    r: [0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0],
  },
  blank: {
    ck: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1],
    s: new Array(16).fill(0),
    r: new Array(16).fill(0),
  },
};

function edgeVsLevel() {
  const N = 16;
  const st = { ...JSON.parse(JSON.stringify(PRESETS.gai)), hidden: false };
  const holder = el("div");
  const msg = el("div", { class: "small", style: { marginTop: "8px", lineHeight: "1.7" } });
  const bar = el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", marginBottom: "8px" } });

  function load(name) {
    const src = JSON.parse(JSON.stringify(PRESETS[name]));
    st.ck = src.ck;
    st.s = src.s;
    st.r = src.r;
    draw();
  }

  function draw() {
    const { level, edge } = runBoth(st.ck, st.s, st.r);
    const diff = level.map((v, i) => (String(v) !== String(edge[i]) ? i : -1)).filter((i) => i >= 0);
    const sampled = [];
    for (let i = 1; i < N; i++) if (st.ck[i - 1] === 0 && st.ck[i] === 1) sampled.push(i - 1);
    const hide = st.hidden;
    const fill = hide ? undefined : level.map((_, i) => (diff.includes(i) ? COLORS.rose : null));

    holder.replaceChildren(
      timingDiagram({
        mode: "slot",
        edge: "rising",
        steps: N,
        width: 720,
        nameWidth: 112,
        labels: Array.from({ length: N }, (_, i) => String(i + 1)),
        highlightStep: sampled,
        signals: [
          { name: "CK", kind: "clock", values: st.ck.slice(), editable: true },
          { name: "S", kind: "bit", values: st.s.slice(), editable: true },
          { name: "R", kind: "bit", values: st.r.slice(), editable: true },
          { name: "Q kích mức", kind: "bit", role: "output", values: hide ? new Array(N).fill(null) : level, cellFill: fill, hidden: hide },
          { name: "Q kích cạnh ↑", kind: "bit", role: "output", values: hide ? new Array(N).fill(null) : edge, cellFill: fill, hidden: hide },
        ],
        onToggle: (k, i, v) => {
          if (k === 0) st.ck[i] = v;
          else if (k === 1) st.s[i] = v;
          else if (k === 2) st.r[i] = v;
          draw();
        },
      }),
    );

    const b = (text, fn, active) => el("button", { class: active ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm", text, onclick: fn });
    bar.replaceChildren(
      b("Gai S (ví dụ của bài)", () => load("gai")),
      b("Xóa S, R về 0", () => load("blank")),
      b(hide ? "Hiện hai dòng Q" : "Ẩn Q để dự đoán", () => { st.hidden = !st.hidden; draw(); }, hide),
    );

    if (hide) {
      msg.innerHTML = "Hãy tự tính Q của từng flip-flop cho 16 khoảng (Q ban đầu = 0), rồi bấm “Hiện hai dòng Q” để kiểm tra.";
      return;
    }
    const parts = [];
    if (diff.length) {
      parts.push(`Hai dòng Q khác nhau ở <strong>${diff.length}</strong> khoảng (tô hồng), bắt đầu từ khoảng ${diff[0] + 1}. Hãy tìm xem S hoặc R nào đã bị flip-flop kích cạnh bỏ qua vì không trùng với cạnh lên.`);
    } else {
      parts.push("Hai dòng Q trùng nhau ở mọi khoảng. Thử thêm một cái gai của S hoặc R trong lúc CK = 1 để thấy sự khác biệt.");
    }
    if (level.includes("x") || edge.includes("x")) {
      parts.push("Có lúc S = R = 1 khi được phép đổi (trạng thái cấm). Flip-flop kích mức vẫn có Q = 1 trong lúc đang cấm, còn khi thoát cấm (S = R = 0 hoặc CK về 0) hoặc ở flip-flop kích cạnh sau cạnh có S = R = 1 thì Q là x. Từ đó Q giữ x cho đến khi có lệnh Đặt hoặc Xóa.");
    }
    msg.innerHTML = parts.join("<br>");
  }

  draw();
  return el("div", { class: "card" }, [
    bar,
    holder,
    msg,
    el("div", { class: "small text-3", style: { marginTop: "8px" }, html: "Quy ước mô phỏng: flip-flop kích cạnh lấy S, R ở khoảng liền trước cạnh lên và đổi Q ở khoảng liền sau cạnh. Flip-flop kích mức đổi Q trong bất kỳ khoảng nào có CK = 1." }),
  ]);
}
