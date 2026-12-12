// Lesson 93: Mở rộng độ rộng từ dữ liệu (C12-L14).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { addrLines, formatWords, bin, hex, sig, expansionPlan, chipsNeeded, splitWord, joinWord, bankExpansionWidget } from "../utils/memory.js";

export default {
  id: "memory-word-expansion",
  order: 93,
  title: "Mở rộng độ rộng từ dữ liệu",
  subtitle: "Đặt các chip “cạnh nhau”: chung địa chỉ, chung điều khiển, mỗi chip lo một phần bit.",
  objective:
    "Ghép nhiều chip để tăng số bit mỗi ô (giữ nguyên số ô); xác định số chip cần, đường nào nối chung, đường nào nối riêng; tính dung lượng sau khi ghép; xác định chip nào chứa những bit nào của một từ dữ liệu.",
  render,
};

// ---------------------------------------------------------------------------
// Data: every number shown in the text is computed here, not typed by hand.
// ---------------------------------------------------------------------------
const CS = sig("CS", true);
const D = (i) => "D<sub>" + i + "</sub>";
const gap = (s) => s.replace(/(.{4})(?=.)/g, "$1 ");

// Ví dụ 1: hai chip 64K x 4 -> 64K x 8
const V1_CW = 65536;
const V1 = expansionPlan(V1_CW, 4, V1_CW, 8);
const V1_N = V1.chipLines; // 16
// Ví dụ 2: bốn chip 64K x 4 -> 64K x 16
const V2 = expansionPlan(V1_CW, 4, V1_CW, 16);
// Ví dụ 3: hai chip 1K x 4 -> 1K x 8, ghi 0xA5 vào 0x2F3
const V3_CW = 1024;
const V3 = expansionPlan(V3_CW, 4, V3_CW, 8);
const V3_ADDR = 0x2f3;
const V3_DATA = 0xa5;
const V3_SL = splitWord(V3_DATA, 8, 4); // [low, high]
const V3_BACK = joinWord(V3_SL, 4);
// Ví dụ 4: đếm chip
const V4A = chipsNeeded(65536, 1, 65536, 8); // 8
const V4B = chipsNeeded(2048, 8, 2048, 32); // 4

// Bài tập
const E1 = expansionPlan(4096, 4, 4096, 8); // 2 chip, 12 lines, 32768 bit
const E2 = expansionPlan(8192, 4, 8192, 12); // 3 chips
const E3_ADDR = 0x100;
const E3_DATA = 0x3c;
const E3_SL = splitWord(E3_DATA, 8, 4);
const Q3 = chipsNeeded(16384, 1, 16384, 8); // 8
const Q4 = expansionPlan(65536, 4, 65536, 16); // 16 address lines

const widgetConfigs = [
  { chipWords: 1024, chipWidth: 4, rows: 1, cols: 2 },
  { chipWords: 65536, chipWidth: 4, rows: 1, cols: 2 },
  { chipWords: 65536, chipWidth: 4, rows: 1, cols: 4 },
  { chipWords: 65536, chipWidth: 1, rows: 1, cols: 8 },
];

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Giải thích</strong> mở rộng độ rộng từ: số ô giữ nguyên, số bit mỗi ô tăng." }),
        el("li", { html: "<strong>Tính</strong> số chip cần dùng và dung lượng bộ nhớ sau khi ghép." }),
        el("li", { html: "<strong>Phân biệt</strong> đường nào nối chung cho mọi chip (địa chỉ, điều khiển), đường nào nối riêng (dữ liệu)." }),
        el("li", { html: "<strong>Xác định</strong> chip nào giữ những bit nào của một từ dữ liệu, khi ghi và khi đọc." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại: dung lượng " + formatWords(1024) + " × 4 và số đường địa chỉ (bài 80), đọc/ghi một ô (bài 81), chân " + CS + " và bus dữ liệu ba trạng thái (bài 83).</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: hai cuốn sổ, một số trang",
      p("Bạn có hai cuốn sổ giống nhau. Mỗi trang chỉ ghi được <strong>4 chữ số</strong>. Nhưng bạn cần mỗi “trang” chứa <strong>8 chữ số</strong>, và vẫn chỉ cần số trang như cũ."),
      p("Cách làm đơn giản: lúc nào cũng mở <strong>cùng một số trang</strong> ở cả hai cuốn. Ghi 4 chữ số đầu vào cuốn thứ nhất, 4 chữ số sau vào cuốn thứ hai. Muốn đọc lại thì mở cả hai cuốn ở trang đó và đọc nối hai nửa."),
      p("Chip nhớ làm đúng như vậy. Một chip có thể chỉ có 4 bit mỗi ô, trong khi máy tính cần từ dữ liệu 8, 16 hoặc 32 bit. Ta đặt nhiều chip <strong>cạnh nhau</strong>, cho chúng cùng nhận một địa chỉ, và mỗi chip lo một phần bit."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Chỗ ví von khác thực tế: " }),
        el("span", { html: "hai cuốn sổ không tự “cùng mở một trang”, còn các chip thì được nối chung dây địa chỉ nên tự động cùng truy xuất một ô. Ta không cần ai lật sổ cho từng chip." }),
      ]),
      p("<strong>Tóm ý:</strong> muốn ô rộng hơn thì đặt thêm chip cạnh nhau, cùng địa chỉ, mỗi chip giữ một nhóm bit."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: ba nhóm dây, hai công thức",

      el("h3", { text: "Mở rộng độ rộng từ là gì?" }),
      p("<strong>Từ dữ liệu</strong> (word) là các bit nằm trong một ô nhớ, đọc hoặc ghi cùng một lúc; độ rộng của nó là số bit mỗi ô (bài 80). <strong>Mở rộng độ rộng từ</strong> (word-width expansion) là ghép nhiều chip để có từ rộng hơn một chip, trong khi <strong>số ô giữ nguyên</strong>."),
      p("Ví dụ: ghép hai chip " + formatWords(1024) + " × 4 ta được bộ nhớ " + formatWords(1024) + " × 8. Vẫn " + formatWords(1024) + " ô, nhưng mỗi ô giờ có 8 bit."),

      el("h3", { text: "Quy tắc nối dây" }),
      p("Có ba nhóm dây. Mỗi nhóm nối một kiểu:"),
      el("div", { style: { overflowX: "auto", margin: "8px 0" } }, [
        el("table", { class: "tbl tbl-bordered", style: { width: "100%", minWidth: "320px" } }, [
          el("thead", {}, [el("tr", {}, ["Nhóm dây", "Cách nối", "Lý do"].map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
          el("tbody", {}, [
            ["<strong>Bus địa chỉ</strong> (" + sig("A", false, 0) + "…)", "<strong>Chung</strong>: mỗi dây nối vào mọi chip", "mọi chip phải cùng trỏ đến <em>ô thứ n</em>"],
            ["<strong>Điều khiển</strong> (" + CS + ", " + sig("WE", true) + ", " + sig("OE", true) + ")", "<strong>Chung</strong>: cùng mức tích cực cho mọi chip", "mọi chip cùng được chọn, cùng đọc, cùng ghi"],
            ["<strong>Bus dữ liệu</strong>", "<strong>Riêng</strong>: mỗi chip nối một nhóm bit liên tiếp", "mỗi chip đóng góp một phần của từ"],
          ].map((r) => el("tr", {}, r.map((c) => el("td", { style: { textAlign: "left" }, html: c }))))),
        ]),
      ]),
      p("Khi truy xuất một ô, <strong>mọi chip cùng làm việc</strong>. Mỗi chip cho ra (hoặc nhận vào) phần bit của riêng nó, cùng lúc. Ghép các phần lại ta được từ hoàn chỉnh."),
      p("Quy ước phân nhóm bit: chip 0 giữ các bit thấp nhất, chip 1 giữ nhóm kế tiếp, v.v. Nếu mỗi chip rộng <em>w</em> bit thì chip <em>k</em> giữ " + D("(k·w)") + " … " + D("(k·w + w − 1)") + " của từ (bit đánh số từ 0)."),

      el("h3", { text: "Hai công thức" }),
      el("div", { class: "card", style: { padding: "10px", textAlign: "center", fontFamily: "monospace", lineHeight: "1.8" } }, [
        el("div", { html: "số chip = độ rộng mong muốn ÷ độ rộng một chip" }),
        el("div", { html: "dung lượng = số ô × (tổng số bit mỗi ô)" }),
      ]),
      p("Công thức đầu cần phép chia hết. Số ô không có trong công thức vì nó <strong>không đổi</strong>; do đó số đường địa chỉ cũng không đổi."),
      el("div", { class: "alert alert-danger" }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px", margin: "4px 0 0" } }, [
          el("li", { html: "Nối <em>chung</em> chân dữ liệu của các chip: hai chip cùng lái một dây bus, dễ xung đột (bài 83)." }),
          el("li", { html: "Thêm đường địa chỉ khi mở rộng độ rộng. Số ô không đổi nên địa chỉ không đổi." }),
          el("li", { html: "Đảo nhóm bit cao và nhóm bit thấp giữa các chip." }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> địa chỉ chung, điều khiển chung, dữ liệu riêng. Số chip tỉ lệ với độ rộng; số ô và số đường địa chỉ giữ nguyên."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(buildExamples());

  // ===== 5. Minh họa tương tác =====
  container.appendChild(buildInteractive());

  // ===== 6. Quiz =====
  container.appendChild(buildQuiz());

  // ===== 7. Bài tập =====
  container.appendChild(buildExercises());

  // ===== 8. Tóm tắt =====
  container.appendChild(buildSummary());
}

// ============================================================================
// Static pieces
// ============================================================================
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

// "Tự thử" card: the learner predicts first, then opens the answer.
function tryCard(question, answer) {
  return el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
    el("strong", { text: "Tự thử: " }),
    el("span", { html: question }),
    el("details", { style: { marginTop: "6px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án (dự đoán trước khi mở)" }),
      el("div", { class: "small", style: { paddingTop: "6px" }, html: answer }),
    ]),
  ]);
}

// Simple table. rows = array of arrays (html strings).
function tableCard(head, rows) {
  return el("div", { style: { overflowX: "auto", margin: "8px 0" } }, [
    el("table", { class: "tbl tbl-bordered", style: { minWidth: "240px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c) => el("td", { class: "mono", style: { textAlign: "center" }, html: String(c) }))))),
    ]),
  ]);
}

function buildExamples() {
  const lowBits = bin(V3_SL[0], 4);
  const highBits = bin(V3_SL[1], 4);
  const addrBits3 = bin(V3_ADDR, V3.chipLines);
  const aMax = (n) => sig("A", false, n - 1);
  return section(
    "Ví dụ từng bước: từ hai chip đến bốn chip",

    exampleCard("Ví dụ 1: ghép hai chip " + formatWords(V1_CW) + " × 4 thành " + formatWords(V1_CW) + " × 8", {
      given: "Có hai chip ROM, mỗi chip " + formatWords(V1_CW) + " × 4 (" + V1_CW + " ô, mỗi ô 4 bit, " + V1_N + " đường địa chỉ " + sig("A", false, 0) + "…" + aMax(V1_N) + ", ngõ ra O<sub>0</sub>…O<sub>3</sub>, chân chọn chip nối chung). Hãy ghép thành bộ nhớ " + formatWords(V1_CW) + " × 8: nối dây thế nào, được bao nhiêu bit?",
      steps: [
        ["Số chip = 8 ÷ 4 = <strong>" + V1.cols + "</strong>.", "Mỗi chip cho 4 bit; cần 8 bit mỗi ô nên cần hai chip."],
        ["Nối " + V1_N + " dây " + sig("A", false, 0) + "…" + aMax(V1_N) + " vào <strong>cả hai</strong> chip.", "Cả hai chip phải trỏ đến cùng một ô khi bộ nhớ nhận một địa chỉ."],
        ["Nối chân chọn chip của hai chip với <strong>cùng một</strong> tín hiệu cho phép của hệ thống.", "Hai chip phải được bật và tắt cùng lúc. Chip ROM trong giáo trình có hai chân chọn " + sig("E", true, 0) + ", " + sig("E", true, 1) + ": mỗi chân đều nối chung."],
        ["Chip 0: O<sub>0</sub>…O<sub>3</sub> → " + D(0) + "…" + D(3) + ". Chip 1: O<sub>0</sub>…O<sub>3</sub> → " + D(4) + "…" + D(7) + ".", "Mỗi chip đóng góp 4 bit liên tiếp, chip 0 ở nhóm thấp, chip 1 ở nhóm cao."],
        ["Dung lượng = " + V1_CW + " × 8 = <strong>" + V1.totalBits + " bit</strong>.", "Số ô × tổng bit mỗi ô."],
      ],
      result: "Bộ nhớ " + formatWords(V1.totalWords) + " × " + V1.totalWidth + ": " + V1_N + " đường địa chỉ, " + V1.totalWidth + " đường dữ liệu, " + V1.totalBits + " bit.",
      check: "Hai chip, mỗi chip " + V1_CW + " × 4 = " + V1_CW * 4 + " bit; hai chip cộng lại " + 2 * V1_CW * 4 + " = " + V1.totalBits + ". Số đường địa chỉ vẫn là " + V1_N + ", vì " + V1_CW + " = 2<sup>" + V1_N + "</sup>.",
      mistake: "Thêm đường địa chỉ vì nghĩ hai chip nghĩa là gấp đôi số ô. Thực ra mở rộng độ rộng giữ nguyên số ô, chỉ tăng số bit mỗi ô.",
    }),
    tryCard("Ghép hai chip " + formatWords(V1_CW) + " × 4 thì cần dây điều khiển hay địa chỉ bao nhiêu so với một chip? Đoán, rồi mở đáp án.", "Bằng đúng một chip: " + V1_N + " dây địa chỉ, các dây điều khiển nối chung. Chỉ có dây dữ liệu tăng từ 4 lên 8."),

    exampleCard("Ví dụ 2: bốn chip " + formatWords(V1_CW) + " × 4 thành " + formatWords(V1_CW) + " × 16", {
      given: "Cùng loại chip như Ví dụ 1. Cần từ 16 bit. Mỗi chip nhận những bit nào của từ?",
      steps: [
        ["Số chip = 16 ÷ 4 = <strong>" + V2.cols + "</strong>.", "Mỗi chip đóng góp 4 bit nên cần bốn chip để đủ 16 bit."],
        ["Chip <em>k</em> giữ các bit " + D("(4k)") + "…" + D("(4k+3)") + ", với k = 0, 1, 2, 3.", "Chip k nằm sau k nhóm 4 bit, nên bit đầu của nó là 4k."],
        ...[0, 1, 2, 3].map((k) => ["Chip " + k + " ⇒ " + D(4 * k) + "…" + D(4 * k + 3) + ".", "Thay k = " + k + " vào công thức ở bước trên."]),
        ["Địa chỉ và điều khiển nối chung cho cả bốn chip. Dung lượng = " + V1_CW + " × 16 = <strong>" + V2.totalBits + " bit</strong>.", "Quy tắc nối không thay đổi khi số chip tăng."],
      ],
      result: "Chip 0: D0–D3; chip 1: D4–D7; chip 2: D8–D11; chip 3: D12–D15. Dung lượng " + V2.totalBits + " bit.",
      check: "4 chip × 4 bit = 16 bit, mỗi bit D0…D15 thuộc đúng một chip, không bit nào bị trùng hay bỏ sót. " + V1_CW + " × 16 = " + V2.totalBits + ".",
      mistake: "Nối hai chip cùng vào D<sub>0</sub>…D<sub>3</sub>. Hai chip khi đó lái cùng một bus và bỏ trống D<sub>4</sub>…D<sub>7</sub>.",
    }),
    tryCard("Dùng chip " + formatWords(V1_CW) + " × 4 để có " + formatWords(V1_CW) + " × 12. Mấy chip? Chip cuối giữ bit nào?", "12 ÷ 4 = 3 chip. Chip 2 giữ " + D(8) + "…" + D(11) + "."),

    exampleCard("Ví dụ 3: ghi rồi đọc một từ qua hai chip RAM " + formatWords(V3_CW) + " × 4", {
      given: "Hai chip RAM " + formatWords(V3_CW) + " × 4 ghép thành " + formatWords(V3_CW) + " × 8 (" + V3.chipLines + " đường địa chỉ). Ghi giá trị 0x" + hex(V3_DATA, 2) + " vào địa chỉ 0x" + hex(V3_ADDR, 3) + ", rồi đọc lại. Mỗi chip nhận và trả gì?",
      steps: [
        ["Viết dữ liệu nhị phân: 0x" + hex(V3_DATA, 2) + " = <span class='mono'>" + gap(bin(V3_DATA, 8)) + "</span>.", "Mỗi chữ số hex tương ứng đúng 4 bit (bài về số hex)."],
        ["Chia thành hai nhóm 4 bit: nhóm thấp " + D(3) + "…" + D(0) + " = <strong>" + lowBits + "</strong>, nhóm cao " + D(7) + "…" + D(4) + " = <strong>" + highBits + "</strong>.", "Chip 0 nối với " + D(3) + "…" + D(0) + ", chip 1 nối với " + D(7) + "…" + D(4) + "."],
        ["Địa chỉ 0x" + hex(V3_ADDR, 3) + " = <span class='mono'>" + addrBits3 + "</span> trên " + V3.chipLines + " dây, đến cả hai chip.", "Bus địa chỉ nối chung."],
        ["Ghi: chip 0 lưu <strong>" + lowBits + "</strong> và chip 1 lưu <strong>" + highBits + "</strong>, mỗi chip tại ô 0x" + hex(V3_ADDR, 3) + " <em>của chính nó</em>.", "Hai chip cùng nhận tín hiệu ghi và cùng địa chỉ, nên cùng ghi ở ô số " + V3_ADDR + " của mình."],
        ["Đọc cùng địa chỉ: chip 0 xuất " + lowBits + " lên " + D(3) + "…" + D(0) + ", chip 1 xuất " + highBits + " lên " + D(7) + "…" + D(4) + ".", "Hai chip cùng được chọn và cùng cho phép xuất, nhưng lái <em>các dây khác nhau</em> nên không xung đột."],
        ["Ghép: " + highBits + " | " + lowBits + " = " + gap(highBits + lowBits) + " = 0x" + hex(V3_BACK, 2) + ".", "Nhóm cao đứng trước, nhóm thấp đứng sau; đúng thứ tự như lúc chia."],
      ],
      result: "Chip thấp lưu " + lowBits + ", chip cao lưu " + highBits + "; đọc lại được 0x" + hex(V3_BACK, 2) + ".",
      check: "Giá trị đọc lại bằng giá trị đã ghi: 0x" + hex(V3_BACK, 2) + " = 0x" + hex(V3_DATA, 2) + ".",
      mistake: "Đưa " + highBits + " vào chip thấp. Từ đọc ra sẽ là " + gap(lowBits + highBits) + " (0x" + hex(parseInt(lowBits + highBits, 2), 2) + "), sai hai nửa.",
    }),
    tryCard("Ghi 0x7E (" + gap(bin(0x7e, 8)) + ") vào cùng bộ nhớ. Chip thấp và chip cao nhận gì?", "Chip thấp: " + bin(splitWord(0x7e, 8, 4)[0], 4) + " (0xE). Chip cao: " + bin(splitWord(0x7e, 8, 4)[1], 4) + " (0x7). Nhớ: mỗi chữ số hex đúng một chip khi chip rộng 4 bit."),

    exampleCard("Ví dụ 4: đếm số chip", {
      given: "(a) Chip " + formatWords(65536) + " × 1, cần " + formatWords(65536) + " × 8. (b) Chip " + formatWords(2048) + " × 8, cần " + formatWords(2048) + " × 32. Mỗi trường hợp cần bao nhiêu chip?",
      steps: [
        ["(a) Số ô đã bằng nhau, chỉ khác độ rộng: 8 ÷ 1 = <strong>" + V4A + "</strong> chip.", "Chỉ cần mở rộng độ rộng, nên chỉ chia độ rộng."],
        ["(b) Số ô đã bằng nhau: 32 ÷ 8 = <strong>" + V4B + "</strong> chip.", "Lý do giống (a)."],
        ["Kiểm: (a) mỗi chip " + 65536 * 1 + " bit nhân " + V4A + " = " + 65536 * 1 * V4A + " bit; (b) " + 2048 * 8 + " bit nhân " + V4B + " = " + 2048 * 8 * V4B + " bit.", "Tổng bit của các chip phải bằng " + 65536 + " × 8 = " + 65536 * 8 + " và " + 2048 + " × 32 = " + 2048 * 32 + "."],
      ],
      result: "(a) " + V4A + " chip; (b) " + V4B + " chip.",
      check: "Dung lượng bit của các chip cộng lại đúng bằng dung lượng bit của bộ nhớ đích.",
    }),
    tryCard("Chip 8K × 2, cần 8K × 16. Mấy chip?", "16 ÷ 2 = " + chipsNeeded(8192, 2, 8192, 16) + " chip."),

    el("div", { class: "alert alert-warning" }, [
      el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
      el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px", margin: "4px 0 0" } }, [
        el("li", { html: "Ví dụ 12-2 trong giáo trình ghi nhãn “64 × 4”, nhưng hình có " + V1_N + " đường địa chỉ, nghĩa là " + formatWords(V1_CW) + " × 4. Bài này dùng " + formatWords(V1_CW) + "." }),
        el("li", { html: "Giáo trình gọi hai chip là ROM 1 và ROM 2; bài này đánh số chip từ 0 cho thống nhất với số thứ tự bit." }),
      ]),
    ]),
    p("<strong>Tóm ý:</strong> số chip = độ rộng đích ÷ độ rộng chip; chip k giữ nhóm bit thứ k; ghi thì cắt từ thành nhóm, đọc thì ghép nhóm lại."),
  );
}
function buildInteractive() {
  return section(
    "Minh họa tương tác: ghép chip cạnh nhau",
    p("<strong>Cách dùng:</strong> chọn một cấu hình ở dải nút phía trên. Widget vẽ đủ số chip, một bus địa chỉ chung và bus dữ liệu chia nhánh. Nhập địa chỉ (hex) và dữ liệu (hex), bấm <strong>Ghi</strong> rồi <strong>Đọc</strong>. Mỗi chip hiện phần bit nó nhận hoặc xuất."),
    p("<strong>Hãy dự đoán trước:</strong> với cấu hình " + formatWords(1024) + " × 4 ghép hai chip, ghi dữ liệu 0x" + hex(V3_DATA, 2) + " vào địa chỉ 0x" + hex(V3_ADDR, 3) + ". Chip nào nhận 0x5, chip nào nhận 0xA? Sau đó bấm Ghi để kiểm."),
    bankExpansionWidget({ chipWords: 1024, chipWidth: 4, rows: 1, cols: 2, configs: widgetConfigs }),
    el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
      el("strong", { text: "Gợi ý thí nghiệm: " }),
      el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px", margin: "4px 0 0" } }, [
        el("li", { html: "Đổi sang cấu hình bốn chip " + formatWords(65536) + " × 4. Ghi 0x1234. Mỗi chip nhận chữ số hex nào?" }),
        el("li", { html: "Ghi một giá trị ở địa chỉ A, đổi sang địa chỉ B rồi đọc. Giá trị có đổi không? Quay lại A để kiểm." }),
        el("li", { html: "Đổi sang tám chip " + formatWords(65536) + " × 1. Mỗi chip chỉ giữ đúng một bit của từ. Ghi 0x81 và xem chip nào giữ bit 1." }),
        el("li", { html: "Đếm số đường địa chỉ ở từng cấu hình. Số đó có thay đổi khi bạn tăng số chip không?" }),
      ]),
    ]),
    p("<strong>Tóm ý:</strong> đổi số chip chỉ làm đổi số đường dữ liệu; địa chỉ và dung lượng theo ô không đổi."),
  );
}

function buildQuiz() {
  return quizSection("memory-word-expansion", [
    {
      prompt: "Khi mở rộng độ rộng từ, nhóm dây nào được nối <strong>riêng</strong> cho từng chip?",
      options: [{ label: "Địa chỉ" }, { label: "Điều khiển" }, { label: "Dữ liệu" }, { label: "Cả ba nhóm" }],
      answer: 2,
      hint: "Mỗi chip giữ một phần bit khác nhau của từ.",
      explanation: "Chỉ dữ liệu nối riêng: mỗi chip đóng góp một nhóm bit khác nhau. Địa chỉ và điều khiển nối chung để mọi chip cùng truy xuất một ô.",
    },
    {
      prompt: "Ghép hai chip 512 × 4 theo độ rộng ta được bộ nhớ nào?",
      options: [{ label: "1K × 4" }, { label: "512 × 8" }, { label: "512 × 4" }, { label: "1K × 8" }],
      answer: 1,
      hint: "Số ô có đổi không?",
      explanation: "Mở rộng độ rộng giữ nguyên số ô (512) và cộng độ rộng: 4 + 4 = 8. Kết quả 512 × 8. Nếu ra 1K thì đó là ghép tăng số ô, không phải bài này.",
    },
    {
      prompt: "Cần bao nhiêu chip 16K × 1 để có 16K × 8?",
      options: [{ label: "1" }, { label: "2" }, { label: String(Q3) }, { label: "16" }],
      answer: 2,
      hint: "Độ rộng đích chia độ rộng một chip.",
      explanation: "8 ÷ 1 = " + Q3 + " chip, mỗi chip giữ đúng một bit của từ.",
    },
    {
      prompt: "Sau khi ghép bốn chip " + formatWords(65536) + " × 4 thành " + formatWords(65536) + " × 16, số đường địa chỉ là:",
      options: [{ label: String(Q4.totalLines) }, { label: "18" }, { label: "64" }, { label: "20" }],
      answer: 0,
      hint: "Số ô có đổi không?",
      explanation: "Số ô vẫn là " + formatWords(65536) + " = 2<sup>" + Q4.totalLines + "</sup>, nên vẫn " + Q4.totalLines + " đường địa chỉ. Chỉ đường dữ liệu tăng từ 4 lên 16.",
    },
  ]);
}

function buildExercises() {
  return section(
    "Bài tập",
    p("Làm từ dễ đến khó. Tự làm trước, mở gợi ý khi cần, và chỉ mở đáp án để kiểm tra."),
    exercise(
      "Bài 1 (dễ): dùng chip 4K × 4",
      "Dùng chip 4K × 4 tạo bộ nhớ 4K × 8. Hỏi số chip, số đường địa chỉ và dung lượng (bit).",
      ["Số chip = độ rộng đích ÷ độ rộng chip.", "4K = 2 mũ mấy? Địa chỉ có đổi không?"],
      "<strong>" + E1.chips + " chip</strong>; <strong>" + E1.totalLines + " đường địa chỉ</strong> (4K = 2<sup>" + E1.totalLines + "</sup>); dung lượng " + E1.totalWords + " × 8 = <strong>" + E1.totalBits + " bit</strong>.",
    ),
    exercise(
      "Bài 2 (vừa): ba chip 8K × 4",
      "Ghép ba chip 8K × 4 theo độ rộng thì được bộ nhớ nào? Có hợp lý không?",
      ["Nhân độ rộng với số chip.", "Độ rộng của từ dữ liệu thường là các lũy thừa của 2 hay không?"],
      "Được " + formatWords(E2.totalWords) + " × " + E2.totalWidth + " (" + E2.totalBits + " bit). Về điện thì hợp lệ. Nhưng độ rộng 12 ít dùng vì từ dữ liệu thường rộng 8, 16, 32; nên đây chỉ là câu thảo luận.",
    ),
    exercise(
      "Bài 3 (vừa): ghi vào ô 0x" + hex(E3_ADDR, 3),
      "Với bộ nhớ 1K × 8 của Ví dụ 3, ghi 0x" + hex(E3_DATA, 2) + " vào ô 0x" + hex(E3_ADDR, 3) + ". Mỗi chip nhận nhị phân nào?",
      ["Viết 0x" + hex(E3_DATA, 2) + " thành 8 bit.", "Chip thấp nhận 4 bit thấp."],
      "0x" + hex(E3_DATA, 2) + " = " + gap(bin(E3_DATA, 8)) + ". Chip thấp nhận <strong>" + bin(E3_SL[0], 4) + "</strong>, chip cao nhận <strong>" + bin(E3_SL[1], 4) + "</strong>; cả hai tại ô 0x" + hex(E3_ADDR, 3) + " của mình.",
    ),
    exercise(
      "Bài 4 (giải thích bằng lời): vì sao chung địa chỉ và chung tín hiệu cho phép?",
      "Vì sao các chip trong mở rộng độ rộng phải có chung bus địa chỉ và chung tín hiệu cho phép? Giải thích bằng lời.",
      ["Một từ 8 bit phải nằm cùng một “vị trí” trong cả hai chip.", "Nếu chỉ một chip được cho phép thì nửa kia của bus dữ liệu nhận gì?"],
      "Các nửa của một từ phải cùng ở một địa chỉ và được đọc hoặc ghi cùng lúc. Nếu địa chỉ khác nhau, hai nửa nằm ở hai ô khác nhau và ghép sai. Nếu chỉ một chip được cho phép thì nửa còn lại của bus ở Z (không có dữ liệu) hoặc không được ghi, nên từ bị thiếu một nửa.",
    ),
  );
}

function buildSummary() {
  return section(
    "Tóm tắt",
    summary(null, [
      "Mở rộng độ rộng từ ghép chip cạnh nhau để tăng số bit mỗi ô; số ô giữ nguyên.",
      "Bus địa chỉ và tín hiệu điều khiển nối chung cho mọi chip; bus dữ liệu nối riêng, mỗi chip một nhóm bit liên tiếp (chip 0 giữ nhóm thấp).",
      "Số chip = độ rộng đích ÷ độ rộng chip; dung lượng = số ô × tổng số bit; số đường địa chỉ không đổi.",
      "Ghi: cắt từ thành nhóm cho từng chip. Đọc: ghép các nhóm theo đúng thứ tự.",
      "Bài kế tiếp: muốn tăng số ô thì phải thêm đường địa chỉ và dùng mạch giải mã để chọn chip nào làm việc (mở rộng dung lượng).",
    ]),
  );
}
