// Lesson 60: Thiết kế mạch đếm đồng bộ dùng FF T: đếm lên (C8-L1).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, ov, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { kmapView } from "../utils/kmap-view.js";
import { ffChainSVG } from "../utils/counter-ui.js";
import { qBits, stateStr } from "../utils/counter-sim.js";
import { buildStateTable, deriveEquations, designBoard, sequenceUp, qNames } from "../utils/counter-design.js";

export default {
  id: "counter-design-t-up",
  order: 60,
  title: "Thiết kế mạch đếm đồng bộ dùng FF T: đếm lên",
  subtitle: "Áp dụng bảng kích thích đã học ở chương 6: từ trình tự đếm đến bảng trạng thái, bìa Karnaugh và sơ đồ mạch.",
  objective:
    "Thực hiện quy trình 6 bước thiết kế mạch đếm đồng bộ; lập bảng trạng thái Qₙ → Qₙ₊₁ của mạch đếm nhiều bit; áp dụng bảng kích thích FF T (T = Qₙ ⊕ Qₙ₊₁) để điền cột ngõ vào; rút gọn bằng bìa Karnaugh để thu được T0 = 1, T1 = Q0, T2 = Q1Q0 (và T3 = Q2Q1Q0 cho 4 bit); giải thích vì sao kết quả trùng với mạch đã phân tích ở chương 7.",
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
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>thực hiện</strong> quy trình thiết kế 6 bước cho một mạch đếm đồng bộ;" }),
        el("li", { html: "<strong>lập</strong> bảng trạng thái Qₙ → Qₙ₊₁ cho mạch đếm lên 2, 3 và 4 bit;" }),
        el("li", { html: "<strong>áp dụng</strong> bảng kích thích FF T (T = Qₙ ⊕ Qₙ₊₁) để điền cột T của từng bit;" }),
        el("li", { html: "<strong>rút gọn</strong> từng cột T bằng bìa Karnaugh và đọc ra T0 = 1, T1 = Q0, T2 = Q1Q0, T3 = Q2Q1Q0;" }),
        el("li", { html: "<strong>giải thích</strong> vì sao mạch tự thiết kế trùng với mạch đếm lên đồng bộ đã phân tích ở bài 56." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại: FF T và bảng kích thích (bài 49, 50), mạch đếm lên đồng bộ (bài 56), bìa Karnaugh 3 và 4 biến (bài 19, 20).</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: từ đọc bản đồ sang vẽ bản đồ",
      p("Ở chương 7, ta được <em>cho sẵn</em> một mạch rồi phân tích: nó có những FF nào, T nối vào đâu, vậy nó đếm thế nào. Giống như cầm một tấm bản đồ và đọc xem đường đi về đâu."),
      p("Bây giờ ta đảo ngược câu hỏi. Ta chỉ biết <strong>điều mình muốn</strong>: mạch phải đếm 0, 1, 2, 3, … rồi quay về 0. Chưa có mạch nào cả. Làm sao <em>tự tìm ra</em> các cổng cần nối vào ngõ vào T? Đó là việc vẽ bản đồ."),
      el("div", { class: "card card-soft-butter", style: { padding: "14px" } }, [
        el("strong", { text: "Hãy dự đoán trước: " }),
        el("span", { html: "mạch đếm lên 2 bit có hai FF. FF0 (bit thấp) phải đổi trạng thái ở xung nào? FF1 (bit cao) phải đổi ở xung nào? Ghi dự đoán ra giấy, rồi mở bên dưới." }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Xem gợi ý" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Dãy đếm là 00 → 01 → 10 → 11 → 00. Bit thấp Q0 đi 0, 1, 0, 1: <strong>đổi ở mọi xung</strong>. Bit cao Q1 đi 0, 0, 1, 1: chỉ đổi khi Q0 vừa là 1 (01 → 10 và 11 → 00). Bài này biến quan sát “đổi lúc nào” đó thành phương trình một cách có hệ thống." }),
        ]),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Ví von này khác thực tế ở đâu? " }),
        el("span", { html: "bản đồ giấy thì ta vẽ theo cảm tính. Còn ở đây, quy trình 6 bước cho ra mạch <em>đúng chắc chắn</em> nếu mỗi bước làm đúng, và ta còn kiểm tra lại được bằng mô phỏng." }),
      ]),
      p("<strong>Tóm ý:</strong> phân tích là từ mạch suy ra dãy đếm; thiết kế là từ dãy đếm suy ra mạch."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: quy trình 6 bước",
      recallBox(),
      exampleCard("Ví dụ minh hoạ 1: đọc T từ bảng kích thích cho từng bit", {
        given: "Một mạch đếm lên 3 bit đang ở trạng thái Q2Q1Q0 = 101 (5) và phải chuyển sang 110 (6) ở xung CK kế tiếp. Tìm T2, T1, T0.",
        steps: [
          ["Viết hai trạng thái thẳng hàng theo từng bit: Qₙ = 1 0 1 và Qₙ₊₁ = 1 1 0.", "Mỗi bit có một FF T riêng, nên ta xét từng bit một, độc lập với nhau."],
          ["Q2: 1 → 1, không đổi nên T2 = 1 ⊕ 1 = <strong>0</strong>.", "Dòng (Qₙ = 1, Qₙ₊₁ = 1) của bảng kích thích là “giữ”, T = 0."],
          ["Q1: 0 → 1, có đổi nên T1 = 0 ⊕ 1 = <strong>1</strong>.", "Dòng (0, 1) là “đổi”, T = 1."],
          ["Q0: 1 → 0, có đổi nên T0 = 1 ⊕ 0 = <strong>1</strong>.", "Dòng (1, 0) cũng là “đổi”: FF T chỉ quan tâm đổi hay không, không quan tâm hướng đổi."],
        ],
        result: "T2T1T0 = <strong>011</strong>.",
        check: "Đã thử cả 8 trạng thái của mạch đếm lên 3 bit (cột T lấy từ bảng kích thích, so với Qₙ ⊕ Qₙ₊₁): hàng 101 → 110 cho T2T1T0 = 011. Kiểm ngược: lật Q1 và Q0 của 101 (tức 101 ⊕ 011) ra 110, đúng trạng thái kế.",
        mistake: "Ghi T2T1T0 = 110 (chép luôn trạng thái kế) là nhầm cột Qₙ₊₁ với cột T. Hai cột này chỉ trùng nhau khi Qₙ = 000.",
      }),
      el("h3", { text: "Điểm mới: bảng trạng thái của mạch đếm" }),
      p("<strong>Bảng trạng thái của mạch đếm</strong> (state table) liệt kê <em>mọi</em> trạng thái hiện tại của mạch, kèm trạng thái kế mà mạch phải chuyển sang ở xung CK tiếp theo. Mỗi hàng là một cặp “từ đâu → đến đâu”."),
      p("Ta thêm vào bên phải bảng các <strong>cột ngõ vào FF</strong> (ở bài này là T2, T1, T0): giá trị mỗi ngõ vào phải bằng bao nhiêu <em>trong hàng đó</em> để FF chuyển đúng như bảng yêu cầu. Mỗi cột T là một hàm logic của các biến Q hiện tại. Đã là hàm logic thì ta đặt lên bìa Karnaugh, rút gọn, và được <strong>phương trình ngõ vào FF</strong> (input equation): công thức cho biết cổng nào nối vào chân T."),
      el("h3", { text: "Sáu bước thiết kế" }),
      stepsList(),
      el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
        el("strong", { text: "Vì sao phải theo đúng thứ tự? " }),
        el("span", { html: "Mỗi bước dùng kết quả của bước trước làm nguyên liệu. Nhảy thẳng đến bìa Karnaugh khi chưa có cột T thì không có gì để đặt lên bìa." }),
      ]),
      exampleCard("Ví dụ minh hoạ 2: chạy trọn 6 bước cho mạch đếm lên 2 bit", {
        given: "Thiết kế mạch đếm lên 2 bit dùng FF T: 0 → 1 → 2 → 3 → rồi về 0.",
        steps: [
          ["Bước 1: có 4 trạng thái, 2² = 4 nên n = 2: FF1 (bit cao), FF0 (bit thấp), CK chung.", "n nhỏ nhất để 2ⁿ ≥ 4 là 2, và 4 = 2² nên không có trạng thái thừa."],
          ["Bước 2: trình tự 00 → 01 → 10 → 11 → 00.", "Đây là đúng thứ tự đếm đề yêu cầu; hàng cuối quay về hàng đầu."],
          ["Bước 3–4: lập bảng và điền T = Qₙ ⊕ Qₙ₊₁ cho từng bit (bảng ngay dưới).", "Mỗi bit chỉ hỏi “có đổi không?”, như ở Ví dụ minh hoạ 1."],
          ["Bước 5: bìa K 2 biến (hàng Q1, cột Q0). T0 = 1 ở cả 4 ô ⇒ T0 = 1. T1 = 1 ở ô 1 và 3, tức Q0 = 1 ⇒ T1 = Q0.", "Gom cả 4 ô thì hai biến đều biến mất; gom 2 ô cùng Q0 = 1 thì Q1 biến mất vì trong nhóm nó nhận cả 0 lẫn 1."],
          ["Bước 6: mô phỏng từ 00 với T1 = Q0, T0 = 1 (kết quả ngay dưới bìa K).", "Ở mỗi trạng thái, tính T từ phương trình rồi lật các FF có T = 1."],
        ],
        extra: [
          stateTableEl(2, 1),
          el("div", { class: "grid grid-2", style: { gap: "10px", margin: "8px 0" } }, ["T1", "T0"].map((nm) => tKmap(eqsOf(2), nm, 2, 46))),
          simulateStrip(2, eqsOf(2)),
        ],
        result: "<strong>T1 = Q0, T0 = 1</strong>. Chuỗi mô phỏng: 00 → 01 → 10 → 11 → 00.",
        check: "Đã mô phỏng cả 4 trạng thái: chuỗi ra đúng 0, 1, 2, 3 rồi về 0. Bảng, bìa K và chuỗi ở trên được sinh tự động từ cùng một quy trình thiết kế, không gõ tay.",
        mistake: "Coi 11 là trạng thái cuối nên không cho nó quay về 00 (điền hàng 11 → 11, T1T0 = 00) thì mạch đứng yên ở 11. Bảng của mạch đếm vòng luôn cần hàng cuối trỏ về hàng đầu.",
      }),
      p("<strong>Tóm ý:</strong> thiết kế = bảng trạng thái, rồi cột T (dùng bảng kích thích), rồi bìa K, rồi phương trình, rồi vẽ mạch và kiểm tra."),
    ),
  );

  // Sections 4..8 are appended by the functions below.
  renderExamples(container);
  renderInteractive(container);
  renderQuizAndPractice(container);
}

// ============================================================================
// Static pieces for sections 2-3
// ============================================================================
function recallBox() {
  return el("div", { class: "card card-soft-sky", style: { padding: "14px", marginBottom: "10px" } }, [
    el("h3", { text: "Nhớ lại chương 6 (bài 49 và 50)", style: { marginTop: 0 } }),
    el("ul", { style: { lineHeight: "1.8", margin: 0, paddingLeft: "20px" } }, [
      el("li", { html: "<strong>Qₙ</strong> là trạng thái của flip-flop (FF) <em>ngay trước</em> cạnh CK; <strong>Qₙ₊₁</strong> là trạng thái <em>ngay sau</em> cạnh đó." }),
      el("li", { html: "<strong>FF T</strong>: T = 1 thì ngõ ra <em>đảo</em> (lật) ở cạnh CK; T = 0 thì <em>giữ nguyên</em>." }),
      el("li", { html: "<strong>Bảng kích thích</strong> trả lời câu hỏi ngược: muốn Qₙ → Qₙ₊₁ thì ngõ vào phải bằng bao nhiêu? Với FF T: muốn đổi thì T = 1, muốn giữ thì T = 0. Gọn lại: <span class='mono'>T = Qₙ ⊕ Qₙ₊₁</span> (⊕ là XOR: bằng 1 khi hai bit khác nhau)." }),
    ]),
    el("div", { style: { overflowX: "auto", marginTop: "8px" } }, [
      el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
        el("thead", {}, [el("tr", {}, ["Qₙ", "Qₙ₊₁", "T cần có", "Ý nghĩa"].map((h) => el("th", { text: h })))]),
        el("tbody", {}, [
          ["0", "0", "0", "giữ"], ["0", "1", "1", "đổi"], ["1", "0", "1", "đổi"], ["1", "1", "0", "giữ"],
        ].map((r) => el("tr", {}, r.map((c, i) => el("td", { class: i < 3 ? "mono" : "small", style: { textAlign: "center", fontWeight: i === 2 ? "700" : "400" }, text: c }))))),
      ]),
    ]),
    el("p", { class: "small text-2", style: { marginBottom: 0, marginTop: "8px" }, html: "Ở chương 6 ta làm việc này cho <strong>một</strong> FF. Bây giờ làm riêng cho <strong>từng bit</strong> của mạch có nhiều FF." }),
  ]);
}

function stepsList() {
  const items = [
    ["Số FF", "chọn n nhỏ nhất sao cho 2ⁿ ≥ số trạng thái. Mạch đồng bộ: CK nối chung vào mọi FF."],
    ["Trình tự đếm", "liệt kê các trạng thái theo đúng thứ tự mạch phải đi qua."],
    ["Bảng trạng thái", "mỗi hàng: trạng thái hiện tại Qₙ → trạng thái kế Qₙ₊₁."],
    ["Cột ngõ vào FF", "với từng bit, hỏi “bit này đổi không?” rồi tra bảng kích thích của loại FF đang dùng (bài này: FF T)."],
    ["Bìa Karnaugh", "đặt mỗi cột ngõ vào lên một bìa K và rút gọn thành phương trình. Trạng thái không dùng (nếu có) là X."],
    ["Vẽ mạch và kiểm tra", "nối cổng theo phương trình; mô phỏng lại dãy đếm; nếu có trạng thái không dùng, xem nó có tự quay về chu trình không."],
  ];
  return el("ol", { class: "design-steps", style: { lineHeight: "1.8", paddingLeft: "22px" } },
    items.map(([name, desc]) => el("li", { html: `<strong>${name}:</strong> ${desc}` })));
}

// ============================================================================
// Section 4: worked examples
// ============================================================================
const eqsOf = (n) => deriveEquations(buildStateTable(sequenceUp(n), n, "T"), n, "T");

// State table of the up counter with T columns. highlight = present state to colour.
function stateTableEl(n, highlight) {
  const table = buildStateTable(sequenceUp(n), n, "T");
  const qn = qNames(n);
  const tn = qn.map((q) => "T" + q.slice(1));
  const th = (t) => el("th", { style: { textAlign: "center", padding: "4px 8px" }, text: t });
  const td = (t, o = {}) => el("td", { class: "mono", style: { textAlign: "center", padding: "3px 8px", fontWeight: o.bold ? "700" : "400", background: o.bg || "transparent" }, text: t });
  const rows = table.map((r) => {
    const hl = r.present === highlight;
    const bg = hl ? COLORS.butter : "transparent";
    const pb = qBits(r.present, n).reverse();
    const nb = qBits(r.next, n).reverse();
    return el("tr", {}, [
      td(String(r.present), { bg }),
      ...pb.map((b) => td(String(b), { bg, bold: true })),
      ...nb.map((b) => td(String(b), { bg })),
      ...tn.map((name) => td(String(r.inputs[name]), { bg: hl ? COLORS.butter : r.inputs[name] === 1 ? COLORS.logic1Bg : COLORS.logic0Bg, bold: true })),
    ]);
  });
  const head1 = el("tr", {}, [
    el("th", { rowSpan: 2, style: { textAlign: "center", padding: "4px 8px" }, text: "TP" }),
    el("th", { colSpan: n, style: { textAlign: "center" }, html: "Qₙ (hiện tại)" }),
    el("th", { colSpan: n, style: { textAlign: "center" }, html: "Qₙ₊₁ (kế)" }),
    el("th", { colSpan: n, style: { textAlign: "center" }, text: "Ngõ vào FF T" }),
  ]);
  const head2 = el("tr", {}, [...qn, ...qn, ...tn].map((t) => th(t)));
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [head1, head2]),
      el("tbody", {}, rows),
    ]),
    el("div", { class: "small text-3", style: { textAlign: "center", marginTop: "6px" }, text: "TP = giá trị thập phân của trạng thái hiện tại. Ô T tô cam = 1 (FF lật), tô xanh = 0 (FF giữ)." }),
  ]);
}

// One K-map of a T column (cells and groups come from deriveEquations).
function tKmap(eqs, name, n, cellSize = 46) {
  const e = eqs.equations[name];
  return kmapView({ vars: qNames(n), cells: e.cells, groups: e.groups, title: `Bìa K của ${name}`, cellSize });
}

// Worked-example card: given, numbered steps (each with the reason it is valid), optional extra visuals,
// then the answer (result / check / common mistake) hidden in <details> so learners predict first.
function exampleCard(title, { given, steps, extra = [], result, check, mistake }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html: "<strong>Đề:</strong> " + given }),
    el("ol", { style: { lineHeight: "1.7", paddingLeft: "20px" } }, steps.map(([a, b]) =>
      el("li", { html: a + "<br><span class='small text-3'>Vì sao hợp lệ: " + b + "</span>" }))),
    ...extra,
    el("details", {}, [
      el("summary", { text: "Xem kết quả và kiểm tra", style: { cursor: "pointer", fontWeight: "600" } }),
      el("p", { html: "<strong>Kết quả:</strong> " + result }),
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
    ]),
  ]);
}

function stepCard(title, kids, extra = {}) {
  return el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px", ...extra } }, [
    el("h3", { text: title, style: { marginTop: 0 } }), ...kids,
  ]);
}

function selfTry(prompt, answer) {
  return el("div", { style: { marginTop: "8px" } }, [
    el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Tự thử:</strong> " + prompt }),
    el("details", { style: { marginTop: "6px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án (dự đoán trước rồi hãy mở)" }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: answer }),
    ]),
  ]);
}

function renderExamples(container) {
  const e3 = eqsOf(3);
  const e4 = eqsOf(4);

  // Ví dụ 1: 3 bit
  const ex1 = [
    el("p", { class: "small text-2", html: "Ta bắt đầu bằng 3 bit để bìa Karnaugh còn nhỏ (8 ô)." }),
    el("p", { html: "<strong>Bước 1 – Số FF.</strong> Dãy 0 → 7 có 8 trạng thái và 2³ = 8, nên cần <strong>n = 3</strong> FF T (FF2, FF1, FF0), CK nối chung. Vì 8 = 2³ đúng bằng số trạng thái nên <em>không có</em> trạng thái thừa." }),
    el("p", { html: "<strong>Bước 2 – Trình tự đếm.</strong> 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → rồi về 0." }),
    el("p", { html: "<strong>Bước 3 và 4 – Bảng trạng thái và cột T.</strong> Cột Qₙ₊₁ là hàng kế tiếp trong dãy đếm (hàng cuối quay về 000). Mỗi ô T lấy từ câu hỏi: <em>bit này có đổi giữa Qₙ và Qₙ₊₁ không?</em>" }),
    stateTableEl(3, 3),
    el("div", { class: "card", style: { padding: "12px", background: COLORS.butter, marginTop: "8px" } }, [
      el("strong", { text: "Cách điền một hàng (hàng được tô vàng: 011 → 100):" }),
      el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
        el("li", { html: "Q2 đi từ 0 lên 1: <strong>đổi</strong> ⇒ T2 = 1." }),
        el("li", { html: "Q1 đi từ 1 xuống 0: <strong>đổi</strong> ⇒ T1 = 1." }),
        el("li", { html: "Q0 đi từ 1 xuống 0: <strong>đổi</strong> ⇒ T0 = 1." }),
      ]),
      el("div", { class: "small", style: { marginTop: "6px" }, html: "Với FF T, hướng đổi (0 lên 1 hay 1 xuống 0) <em>không quan trọng</em>: đổi là T = 1." }),
    ]),
    el("p", { style: { marginTop: "10px" }, html: "<strong>Bước 5 – Bìa Karnaugh.</strong> Mỗi cột T là một hàm của Q2Q1Q0, nên ta vẽ bìa K 3 biến: hàng là Q2, cột là Q1Q0 theo thứ tự Gray (00, 01, 11, 10). Số nhỏ ở góc mỗi ô là giá trị thập phân của trạng thái hiện tại. Ta đặt <strong>giá trị T</strong> vào ô (không phải Qₙ₊₁)." }),
    el("div", { class: "grid grid-3", style: { gap: "10px" } }, ["T2", "T1", "T0"].map((nm) => tKmap(e3, nm, 3, 44))),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>T0:</strong> bằng 1 ở <em>cả 8 ô</em> ⇒ gom hết thành một nhóm, mọi biến biến mất ⇒ <span class='mono'>T0 = 1</span>. (Bit thấp nhất đổi ở mọi xung.)" }),
      el("li", { html: "<strong>T1:</strong> bằng 1 ở các ô 1, 3, 5, 7: đó là các ô có Q0 = 1 (cột 01 và 11). Nhóm 4 ô này có Q2 và Q1 thay đổi trong nhóm, chỉ Q0 giữ nguyên bằng 1 ⇒ <span class='mono'>T1 = Q0</span>." }),
      el("li", { html: "<strong>T2:</strong> bằng 1 ở hai ô 3 và 7: cả hai có Q1 = 1, Q0 = 1; chỉ Q2 khác nhau (0 và 1) nên Q2 biến mất ⇒ <span class='mono'>T2 = Q1Q0</span>." }),
    ]),
    el("p", { html: "<strong>Bước 6 – Vẽ mạch và kiểm tra.</strong> Nối T0 vào mức 1, T1 vào Q0, T2 vào ngõ ra của cổng AND(Q1, Q0). Rồi mô phỏng lại: bắt đầu từ 000, tính T từ Q hiện tại, lật các FF có T = 1." }),
    simulateStrip(3, e3),
    selfTry("điền T2T1T0 cho hàng 001 → 010 và hàng 111 → 000 rồi so với bảng. Dự đoán trước hàng nào có nhiều FF lật hơn.",
      "001 ⊕ 010 = <strong>011</strong> (Q1 và Q0 đổi, Q2 giữ). 111 ⊕ 000 = <strong>111</strong> (cả ba bit đổi). Hàng 111 → 000 có nhiều FF lật nhất."),
  ];

  // Ví dụ 2: 4 bit
  const ex2 = [
    el("p", { html: "Làm tương tự cho 4 bit (16 trạng thái, FF3…FF0). Bảng trạng thái có 16 hàng; mỗi hàng điền cột T bằng cùng câu hỏi “bit này có đổi không?”. Ví dụ hàng 0101 → 0110: Q1 và Q0 đổi, Q3 và Q2 giữ, nên T3T2T1T0 = 0011." }),
    stateTableEl(4, 5),
    p("<strong>Bìa Karnaugh 4 biến:</strong> hàng là Q3Q2, cột là Q1Q0 (đúng thứ tự Gray ở cả hai trục). Bấm chọn cột T để xem bìa K và các nhóm được khoanh."),
    kmapSelector(e4, 4),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>T1 = 1</strong> ở mọi ô có Q0 = 1 (8 ô: 1, 3, 5, …, 15) ⇒ <span class='mono'>T1 = Q0</span>." }),
      el("li", { html: "<strong>T2 = 1</strong> ở các ô 3, 7, 11, 15, tức là Q1 = Q0 = 1 ⇒ <span class='mono'>T2 = Q1Q0</span>." }),
      el("li", { html: "<strong>T3 = 1</strong> chỉ ở ô 7 và 15, tức là Q2 = Q1 = Q0 = 1 ⇒ <span class='mono'>T3 = Q2Q1Q0</span>." }),
      el("li", { html: "<strong>T0 = 1</strong> ở cả 16 ô ⇒ <span class='mono'>T0 = 1</span>." }),
    ]),
    el("div", { class: "alert alert-success", style: { marginTop: "8px" } }, [
      el("strong", { text: "Thiết kế gặp phân tích. " }),
      el("span", { html: "Bốn phương trình này đúng là mạch đếm lên đồng bộ mà bài 56 <em>cho sẵn</em>. Lúc đó ta chỉ thấy “bit lật khi mọi bit thấp hơn đều bằng 1”; bây giờ ta <em>chứng minh</em> được nó từ bảng trạng thái, và quy trình này còn dùng được cho những dãy đếm mà không ai cho sẵn mạch." }),
    ]),
    el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "8px" } }, [
      el("strong", { text: "Vì sao quy luật lại như vậy? " }),
      el("span", { html: "Đếm lên nghĩa là cộng thêm 1. Khi cộng 1 vào số nhị phân, bit thấp nhất luôn đổi; một bit chỉ đổi nếu có <em>nhớ</em> truyền lên từ mọi bit thấp hơn, tức là các bit đó đều là 1 (1 + 1 = 10, nhớ 1). Ví dụ 0111 + 1 = 1000: ba bit thấp đều là 1 nên nhớ truyền lên tận bit 3." }),
    ]),
    exampleCard("Ví dụ minh hoạ 3: dùng quy luật cho mạch đếm lên 5 bit, không cần lập bảng", {
      given: "Mạch đếm lên 5 bit (FF4 … FF0) có T0 = 1 và T<sub>i</sub> = Q<sub>i−1</sub>…Q1Q0 (tích của mọi bit thấp hơn). Tìm T4T3T2T1T0 và trạng thái kế khi mạch đang ở 10110, rồi ở 11011.",
      steps: [
        ["Trạng thái 10110: Q4Q3Q2Q1Q0 = 1 0 1 1 0, nên Q0 = 0. T0 = 1 (luôn luôn).", "Quy luật cho T0 = 1 ở mọi trạng thái."],
        ["Mọi T1, T2, T3, T4 đều có thừa số Q0 = 0 trong tích nên bằng 0. Vậy T4T3T2T1T0 = 00001.", "Một tích có thừa số 0 thì bằng 0 (luật AND với 0); cũng đúng với trực giác: bit 0 chưa là 1 thì không có nhớ."],
        ["Trạng thái kế: Q ⊕ T = 10110 ⊕ 00001 = <strong>10111</strong>.", "FF có T = 1 thì đảo, T = 0 thì giữ, tức Qₙ₊₁ = Qₙ ⊕ T."],
        ["Trạng thái 11011: Q1 = Q0 = 1, Q2 = 0. T1 = Q0 = 1; T2 = Q1Q0 = 1; T3 = Q2Q1Q0 = 0·1·1 = 0; T4 = Q3Q2Q1Q0 = 1·0·1·1 = 0; T0 = 1. Vậy T4T3T2T1T0 = 00111.", "Thay giá trị từng bit vào đúng tích của quy luật."],
        ["Trạng thái kế: 11011 ⊕ 00111 = <strong>11100</strong>.", "Ba bit thấp 011 + 1 = 100 (nhớ dừng lại ở Q2 vì Q2 = 0 hấp thụ chuỗi nhớ), hai bit cao giữ nguyên."],
      ],
      result: "10110 → 10111 (T = 00001) và 11011 → 11100 (T = 00111).",
      check: "Đã thử cả 32 trạng thái của mạch 5 bit: T<sub>i</sub> theo quy luật trùng đúng cột T lấy từ bảng kích thích (Qₙ ⊕ Qₙ₊₁), và (Q ⊕ T) bằng Q + 1 (mod 32) ở mọi hàng. Hai ví dụ trên: 22 → 23 và 27 → 28.",
      mistake: "Bỏ sót Q0 khi viết T3 = Q2Q1 (thiếu một thừa số). Ở trạng thái 00110 khi đó T3 = Q2Q1 = 1 nên T4T3T2T1T0 = 01001 và mạch nhảy 00110 → 01111 thay vì 00111, sai dãy đếm. T<sub>i</sub> phải chứa mọi bit thấp hơn i, kể cả Q0.",
    }),
    selfTry("điền cột T3T2T1T0 cho hàng 0011, 1001 và 1101 rồi so với bảng.",
      "0011 → 0100: Q2, Q1, Q0 đổi, Q3 giữ: <strong>0111</strong>. 1001 → 1010: chỉ Q1 và Q0 đổi: <strong>0011</strong>. 1101 → 1110: chỉ Q1 và Q0 đổi: <strong>0011</strong>."),
  ];

  container.appendChild(
    section(
      "Ví dụ từng bước",
      stepCard("Ví dụ 1: mạch đếm lên 3 bit (0 … 7), dùng FF T", ex1),
      stepCard("Ví dụ 2: mạch đếm lên 4 bit (0 … 15), dùng FF T", ex2),
      p("<strong>Tóm ý:</strong> cột T của mỗi bit chỉ hỏi “có đổi không?”. Đọc các ô 1 trên bìa K ra thấy đúng quy luật nhớ của phép cộng 1."),
    ),
  );
}

// Row of states obtained by simulating the derived equations (step 6).
function simulateStrip(n, eqs) {
  const next = (s) => {
    const q = qBits(s, n);
    const t = eqs.inputsFor(s);
    return q.reduce((acc, b, i) => acc | ((b ^ t[i].T) << i), 0);
  };
  const seq = [0];
  for (let k = 0; k < (1 << n); k++) seq.push(next(seq[seq.length - 1]));
  const ok = seq.slice(0, -1).every((s, i) => s === i) && seq[seq.length - 1] === 0;
  return el("div", { class: "card", style: { padding: "10px", marginTop: "6px" } }, [
    el("div", { class: "mono", style: { overflowWrap: "anywhere" }, text: seq.map((s) => stateStr(s, n)).join(" → ") }),
    el("div", { class: "small", style: { marginTop: "4px", color: ok ? COLORS.success : COLORS.error }, text: ok ? "Mô phỏng khớp với dãy cần đếm: 0, 1, 2, …, rồi về 0." : "Mô phỏng KHÔNG khớp dãy cần đếm." }),
  ]);
}

// Select T3..T0 and show that column's K-map.
function kmapSelector(eqs, n) {
  const names = eqs.names;
  const holder = el("div", { style: { marginTop: "6px" } });
  const bar = el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", alignItems: "center" } });
  const eqLine = el("div", { class: "mono", style: { textAlign: "center", fontWeight: "700", marginTop: "6px" } });
  let sel = names[0];
  function draw() {
    bar.replaceChildren(el("span", { class: "small text-2", text: "Chọn cột:" }), ...names.map((nm) =>
      el("button", { class: `btn btn-sm ${nm === sel ? "btn-primary" : "btn-outline"}`, text: nm, onclick: () => { sel = nm; draw(); } })));
    holder.replaceChildren(tKmap(eqs, sel, n, 48));
    eqLine.innerHTML = eqs.html(sel);
  }
  draw();
  return el("div", { class: "card" }, [bar, holder, eqLine]);
}
// ============================================================================
// Sections 5-6: real-world example, interactive demos, common mistakes
// ============================================================================
function mistake(title, text) {
  return el("div", { class: "card card-soft-peach" }, [
    el("h3", { text: title, style: { marginTop: 0 } }),
    el("p", { style: { marginBottom: 0 }, html: text }),
  ]);
}

function realWorldCard() {
  return el("div", { class: "card card-soft-peach", style: { padding: "14px" } }, [
    el("h3", { text: "Ví dụ thực tế: bộ đếm chương trình trong vi điều khiển", style: { marginTop: 0 } }),
    el("ul", { style: { lineHeight: "1.8", margin: 0, paddingLeft: "20px" } }, [
      el("li", { html: "<strong>Thiết bị:</strong> một vi điều khiển hay CPU đơn giản có thanh ghi <em>bộ đếm chương trình</em> (program counter, PC) giữ địa chỉ của lệnh sắp thực hiện. Khi không có lệnh nhảy, sau mỗi chu kỳ xung nhịp PC tăng thêm 1 để sang lệnh kế tiếp." }),
      el("li", { html: "<strong>Khái niệm xuất hiện ở đâu:</strong> phần “tăng thêm 1” chính là một mạch đếm lên đồng bộ như bài này thiết kế (bản thực tế còn thêm đường nạp địa chỉ cho lệnh nhảy). Nó cho ngõ vào T của mỗi bit bằng 1 khi mọi bit thấp hơn đều là 1." }),
      el("li", { html: "<strong>Nếu thiếu:</strong> nếu các bit địa chỉ đổi lệch nhau, ở chuyển <span class='mono'>0111 → 1000</span> địa chỉ có thể thoáng hiện <span class='mono'>0000</span> hoặc <span class='mono'>0110</span>, và bộ nhớ có nguy cơ đọc nhầm lệnh. Mạch đồng bộ cho cả bốn bit đổi trong cùng một cạnh CK." }),
      el("li", { html: "<strong>Hãy thử:</strong> dùng “Bảng soi một hàng” ngay bên dưới, đặt PC = 0111 và dự đoán trước bit nào lật. Rồi đặt 1111: vì sao địa chỉ kế là 0000 (PC 4 bit chỉ có 16 địa chỉ)?" }),
    ]),
  ]);
}

// "Row lens": the learner sets Q3..Q0, predicts T, then reveals the T values and the circuit (synchronous, shown with signals).
function rowExplainer() {
  const n = 4;
  const st = { q: [0, 1, 1, 1], reveal: false }; // index = bit i (Q0 first)
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);

  function draw() {
    const q = st.q;
    const tVals = q.map((_, i) => (q.slice(0, i).every((b) => b === 1) ? 1 : 0));
    const next = q.map((b, i) => b ^ tVals[i]);
    const toVal = (bits) => bits.reduce((a, b, i) => a | (b << i), 0);
    const chip = (i) => el("div", {
      style: {
        cursor: "pointer", userSelect: "none", textAlign: "center", padding: "6px 12px", borderRadius: "10px", minWidth: "44px",
        border: `2px solid ${q[i] ? COLORS.logic1 : COLORS.logic0}`, background: q[i] ? COLORS.logic1Bg : COLORS.logic0Bg,
      },
      onclick: () => { st.q[i] ^= 1; st.reveal = false; draw(); },
    }, [el("div", { class: "small text-2", text: "Q" + i }), el("div", { class: "mono", style: { fontSize: "20px", fontWeight: "700" }, text: String(q[i]) })]);

    const chips = el("div", { style: { display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap", alignItems: "center" } }, [
      el("strong", { text: "Qₙ =" }), ...[3, 2, 1, 0].map(chip),
      el("span", { class: "mono", style: { color: COLORS.text2 }, text: `= ${toVal(q)}` }),
    ]);
    const kids = [
      el("div", { class: "small text-2", style: { textAlign: "center", marginBottom: "6px" }, text: "Bấm vào từng bit để đặt trạng thái hiện tại. Dự đoán T3T2T1T0 và trạng thái kế, rồi bấm “Hiện đáp án”." }),
      chips,
      el("div", { style: { textAlign: "center", marginTop: "8px" } }, [
        el("button", { class: "btn btn-outline btn-sm", text: st.reveal ? "Ẩn đáp án" : "Hiện đáp án", onclick: () => { st.reveal = !st.reveal; draw(); } }),
      ]),
    ];
    if (st.reveal) {
      const lines = [3, 2, 1, 0].map((i) => {
        const why = i === 0 ? "bit thấp nhất luôn đổi (T0 = 1)"
          : tVals[i] ? `mọi bit thấp hơn (${[...Array(i).keys()].reverse().map((k) => "Q" + k).join(", ")}) đều bằng 1 ⇒ T${i} = 1`
            : `có bit thấp hơn bằng 0 (Q${q.findIndex((b, k) => k < i && b === 0)} = 0) ⇒ T${i} = 0, giữ`;
        return el("li", { html: `<strong>Q${i}</strong>: ${q[i]} → ${next[i]} (${q[i] === next[i] ? "giữ" : "đổi"}), <span class='mono'>T${i} = ${tVals[i]}</span>: ${why}.` });
      });
      kids.push(el("div", { class: "mono", style: { textAlign: "center", marginTop: "8px", fontWeight: "700" }, html:
        `T3T2T1T0 = ${tVals.slice().reverse().join("")}&nbsp;&nbsp;|&nbsp;&nbsp;${stateStr(toVal(q), n)} → ${stateStr(toVal(next), n)} (${toVal(q)} → ${toVal(next)})` }));
      kids.push(el("ul", { class: "small", style: { lineHeight: "1.7" } }, lines));
      kids.push(el("div", { style: { overflowX: "auto" } }, [
        ffChainSVG({ n, mode: "sync", edge: "rising", values: q, tValues: tVals, toggling: tVals.map((t, i) => (t ? i : -1)).filter((i) => i >= 0) }),
      ]));
      kids.push(el("div", { class: "small text-2", style: { textAlign: "center" }, text: "Sơ đồ: CK chung vào cả 4 FF; T0 nối mức 1, T1 nối Q0, T2 và T3 qua cổng AND. FF có T = 1 (nền vàng) sẽ lật ở cạnh CK kế tiếp." }));
    }
    host.replaceChildren(...kids);
  }
  draw();
  return card;
}

function boardSwitcher() {
  const wrap = el("div", { class: "card" });
  const bar = el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", alignItems: "center", marginBottom: "8px" } });
  const boardHost = el("div");
  wrap.append(bar, boardHost);
  let cur = 3;
  const predictFor = (n) => n === 3 ? [
    { name: "T1", prompt: "Đoán trước: <strong>T1</strong> =", options: [{ html: "Q0", correct: true }, { html: ov("Q0") }, { html: "Q1Q0" }, { html: "1" }] },
    { name: "T2", prompt: "Đoán trước: <strong>T2</strong> =", options: [{ html: "Q1" }, { html: "Q1Q0", correct: true }, { html: ov("Q1") + ov("Q0") }, { html: "Q2" }] },
  ] : [
    { name: "T3", prompt: "Đoán trước: <strong>T3</strong> =", options: [{ html: "Q2Q1Q0", correct: true }, { html: "Q3Q2Q1" }, { html: "Q2Q1" }, { html: ov("Q2") + ov("Q1") + ov("Q0") }] },
  ];
  function draw() {
    bar.replaceChildren(el("span", { class: "small text-2", text: "Số bit:" }), ...[3, 4].map((n) =>
      el("button", { class: `btn btn-sm ${n === cur ? "btn-primary" : "btn-outline"}`, text: `${n} bit`, onclick: () => { cur = n; draw(); } })));
    boardHost.replaceChildren(designBoard({ n: cur, ffType: "T", predict: predictFor(cur), title: `Mạch đếm lên ${cur} bit, dùng FF T. Trình tự cố định: 0 … ${(1 << cur) - 1}.` }));
  }
  draw();
  return wrap;
}

function renderInteractive(container) {
  container.appendChild(
    section(
      "Minh họa tương tác: bàn thiết kế mạch đếm",
      realWorldCard(),
      el("h3", { text: "Bảng soi một hàng: bit nào phải lật?" }),
      p("Trước khi tự làm cả bảng, hãy luyện câu hỏi cốt lõi của bước 4 trên <strong>một hàng</strong>: ở trạng thái này, FF nào phải đổi ở xung kế?"),
      rowExplainer(),
      el("h3", { text: "Bàn thiết kế: tự làm đủ 6 bước" }),
      p("<strong>Cách dùng:</strong> (1) chọn câu trả lời ở mục “Đoán trước”; (2) ở bước 3–4, bấm vào từng ô T để đổi <em>? → 0 → 1</em> rồi bấm <em>Kiểm tra</em> (ô xanh đúng, ô đỏ sai; <em>Gợi ý</em> chỉ ra một ô sai); (3) khi bảng đúng, bước 5 mở ra: chọn cột T để xem bìa K và các nhóm; (4) bước 6: bấm <em>Mô phỏng</em> để chạy mạch từ chính các phương trình vừa tìm."),
      boardSwitcher(),
      p("<strong>Tóm ý:</strong> mỗi ô trong bảng T là một câu hỏi “bit này có đổi không?”; phần còn lại (bìa K, mô phỏng) chỉ là cơ chế biến các câu trả lời đó thành mạch."),
      el("h3", { text: "Lỗi thường gặp" }),
      el("div", { class: "grid grid-2" }, [
        mistake("❶ Đặt Qₙ₊₁ thay vì T lên bìa K", "Bìa K của T2 chứa giá trị <strong>T2</strong> của từng trạng thái (0 hay 1 tra từ bảng kích thích), không phải bit Q2 kế. Hai cột này khác nhau, ví dụ ở trạng thái 011 → 100: Q1 kế bằng 0, nhưng T1 = 1 vì Q1 <em>đổi</em> từ 1 sang 0."),
        mistake("❷ Dùng sai thứ tự Gray khi vẽ bìa K", "Các ô liền kề phải khác nhau đúng một bit: thứ tự là 00, 01, <strong>11</strong>, 10 (không phải 00, 01, 10, 11). Sai thứ tự thì các nhóm khoanh sẽ không còn hợp lệ."),
        mistake("❸ Nhầm vị trí hàng và cột", "Với 4 biến: <strong>hàng là Q3Q2, cột là Q1Q0</strong>. Với 3 biến: hàng là Q2, cột là Q1Q0. Số nhỏ trong ô là giá trị thập phân của trạng thái hiện tại, dùng nó để kiểm tra nhanh."),
        mistake("❹ Rút gọn xong không mô phỏng lại", "Phương trình viết đúng trên giấy vẫn có thể sai do nhóm nhầm hay chép nhầm. Luôn chạy lại dãy 0, 1, …, rồi về 0 (bước 6) trước khi kết luận."),
      ]),
    ),
  );
}
// ============================================================================
// Sections 7-9: quiz, practice, summary
// ============================================================================
function renderQuizAndPractice(container) {
  container.appendChild(
    quizSection("counter-design-t-up", [
      {
        prompt: "FF T đi từ Qₙ = 1 sang Qₙ₊₁ = 1 thì T cần bằng bao nhiêu?",
        options: [{ label: "1" }, { label: "0" }, { label: "X (không quan tâm)" }, { label: "Tùy xung CK" }],
        answer: 1,
        hint: "Qₙ và Qₙ₊₁ giống nhau, tức là FF giữ nguyên hay đổi?",
        explanation: "Không đổi ⇒ T = 0 (T = Qₙ ⊕ Qₙ₊₁ = 1 ⊕ 1 = 0). FF T không có ô X trong bảng kích thích: mỗi trường hợp có đúng một giá trị T.",
      },
      {
        prompt: "Trạng thái hiện tại 0101, trạng thái kế 0110. T3T2T1T0 bằng?",
        options: [{ label: "0110" }, { label: "0011" }, { label: "0001" }, { label: "0111" }],
        answer: 1,
        hint: "So từng bit của 0101 với 0110: bit nào khác nhau?",
        explanation: "Q1 (0 → 1) và Q0 (1 → 0) đổi nên T1 = T0 = 1; Q3 và Q2 giữ nên T3 = T2 = 0. Vậy T3T2T1T0 = 0011. Đáp án 0110 là nhầm T với Qₙ₊₁.",
      },
      {
        prompt: "Trong mạch đếm lên, vì sao T0 luôn bằng 1?",
        options: [
          { label: "Vì bit thấp nhất đổi ở mọi xung" },
          { label: "Vì FF0 không có ngõ vào" },
          { label: "Vì T0 nối với CK" },
          { label: "Vì Q0 luôn bằng 1" },
        ],
        answer: 0,
        hint: "Nhìn cột Q0 trong dãy 0, 1, 2, 3, …: 0, 1, 0, 1, …",
        explanation: "Q0 đi 0, 1, 0, 1, …: sau mỗi xung nó đều đổi, nên T0 = 1 ở mọi hàng. T0 không nối CK (CK là đồng hồ, T là lệnh “lật hay giữ”), và Q0 thay đổi chứ không luôn bằng 1.",
      },
      {
        prompt: "Cột T2 của mạch đếm lên 3 bit bằng 1 ở những trạng thái nào?",
        options: [{ label: "2 và 6" }, { label: "3 và 7" }, { label: "4 và 5" }, { label: "1, 3, 5, 7" }],
        answer: 1,
        hint: "Q2 chỉ đổi khi Q1 và Q0 đều là 1.",
        explanation: "Q2 đổi ở 011 → 100 (trạng thái 3) và 111 → 000 (trạng thái 7). Đó là hai ô trên bìa K mà Q1 = Q0 = 1, nên T2 = Q1Q0. Dãy 1, 3, 5, 7 là cột T1 (Q0 = 1).",
      },
    ]),
  );

  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "Mạch đếm 2 bit dùng FF T có T0 = 1 nhưng nối nhầm T1 = " + ov("Q0") + ". (a) Lập bảng Qₙ → Qₙ₊₁ bắt đầu từ 00. (b) Mạch đếm theo dãy nào? (c) Để mạch đếm lên thì T1 phải nối vào đâu?",
        ["Với mỗi trạng thái Q1Q0, tính T1 = " + ov("Q0") + " và T0 = 1, rồi lật các FF có T = 1 (Qₙ₊₁ = Qₙ ⊕ T).", "Bắt đầu từ 00: Q0 = 0 nên T1 = 1, T0 = 1, cả hai FF cùng lật. Tiếp tục tương tự cho đến khi gặp lại 00, rồi đọc dãy trạng thái.", "Mạch đếm lên cần T1 = Q0 (bài này đã rút ra ở Ví dụ minh hoạ 2)."],
        "(a) 00 → 11 (T1T0 = 11); 11 → 10 (T1 = " + ov("Q0") + " = 0, T0 = 1); 10 → 01 (T1T0 = 11); 01 → 00 (T1 = 0, T0 = 1). (b) Dãy 00 → 11 → 10 → 01 → 00: mạch <strong>đếm xuống</strong> (3, 2, 1, 0), không phải đếm lên. (c) Muốn đếm lên thì nối <strong>T1 = Q0</strong> (không đảo).",
      ),
      exercise(
        "Bài 2 (vừa)",
        "Điền cột T3T2T1T0 cho các hàng 0111, 1011 và 1111 của mạch đếm lên 4 bit.",
        ["Viết trạng thái kế của từng hàng trước (0111 + 1 = ?).", "Với mỗi bit, so bit hiện tại với bit kế: khác nhau thì T = 1."],
        "0111 → 1000: cả bốn bit đổi ⇒ <strong>1111</strong>. 1011 → 1100: Q3 giữ, ba bit thấp đổi ⇒ <strong>0111</strong>. 1111 → 0000: cả bốn bit đổi ⇒ <strong>1111</strong>.",
      ),
      exercise(
        "Bài 3 (vừa)",
        "Từ bảng 4 bit, tự vẽ bìa K cho T3 (hàng Q3Q2, cột Q1Q0) và rút gọn.",
        ["T3 = 1 chỉ ở 2 ô. Đó là những trạng thái nào mà Q3 đổi?", "Hai ô đó nằm ở hai hàng khác nhau nhưng cùng cột. Gom thành nhóm đôi: biến nào biến mất?"],
        "T3 = 1 ở ô 7 (0111) và ô 15 (1111). Hai ô này cùng Q2 = Q1 = Q0 = 1 và chỉ khác Q3, nên nhóm đôi theo Q3 làm Q3 biến mất ⇒ <strong>T3 = Q2Q1Q0</strong>.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Vì sao với FF T ta chỉ cần hỏi “bit có đổi không” mà không cần quan tâm nó đổi từ 0 lên 1 hay từ 1 xuống 0?",
        ["Nhắc lại FF T làm gì khi T = 1, và khi T = 0."],
        "FF T với T = 1 luôn <em>đảo</em> trạng thái, bất kể đang là 0 hay 1; với T = 0 luôn <em>giữ</em>. Vì vậy chỉ việc “có đổi hay không” quyết định T, tức T = Qₙ ⊕ Qₙ₊₁. (FF khác như FF JK hay FF D thì hướng đổi có ảnh hưởng, ta sẽ thấy ở các bài sau.)",
      ),
    ),
  );

  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Thiết kế mạch đếm đi theo <strong>6 bước</strong>: số FF, trình tự đếm, bảng trạng thái, cột ngõ vào FF, bìa Karnaugh, vẽ mạch và mô phỏng kiểm tra.",
        "Bảng trạng thái của mạch đếm liệt kê Qₙ → Qₙ₊₁ cho từng hàng; cột T lấy từ bảng kích thích FF T đã học ở bài 50: <strong>T = Qₙ ⊕ Qₙ₊₁</strong> (đổi ⇒ 1, giữ ⇒ 0).",
        "Mỗi cột T là một hàm của Q: đặt lên bìa K (đặt <em>giá trị T</em>, không phải Qₙ₊₁) rồi rút gọn thành phương trình ngõ vào.",
        "Kết quả đếm lên: <strong>T0 = 1, T1 = Q0, T2 = Q1Q0, T3 = Q2Q1Q0</strong>, đúng mạch ở bài 56: bit lật khi mọi bit thấp hơn đều bằng 1 (quy luật nhớ của phép cộng 1). Ví dụ thực tế: bộ đếm chương trình của vi điều khiển.",
        "Bài tiếp theo (bài 61): áp dụng cùng quy trình cho mạch <strong>đếm xuống</strong> và xem hai phương trình đối xứng với nhau ra sao.",
      ]),
    ),
  );
}
