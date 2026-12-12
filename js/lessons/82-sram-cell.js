// Lesson 82: Họ RAM và tế bào nhớ SRAM (C12-L3).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { drawGate, drawWire } from "../utils/gates.js";
import { memoryRWWidget } from "../utils/memory.js";

const Qn = "Q<sub>n</sub>";
const Qn1 = "Q<sub>n+1</sub>";
const WR = "W/" + ov("R"); // W/R̅ : 1 = ghi, 0 = đọc (ngược với R/W̅)
const SVG_NS = "http://www.w3.org/2000/svg";

export default {
  id: "sram-cell",
  order: 82,
  title: "Họ RAM và tế bào nhớ SRAM",
  subtitle: "SRAM nhớ bằng flip-flop: hai trạng thái bền, giữ mãi khi còn điện",
  objective:
    "Kể tên hai họ RAM (SRAM, DRAM) và các loại con; giải thích vì sao hai bộ đảo nối chéo nhớ được 1 bit; mô tả vai trò của đường chọn hàng và đường dữ liệu trong tế bào SRAM; mô tả ma trận SRAM n × 4 đọc/ghi cả hàng.",
  render,
};

// ---------------------------------------------------------------------------
// Pure model of one SRAM cell (logic level). q: 0 | 1 | null (unknown after power loss).
// Returns the next state and what the data line shows.
// out: 0/1 (cell drives the line), "Z" (switch open), "-" (write circuit drives the line).
// ---------------------------------------------------------------------------
function cellStep(q, { row, w, din }) {
  if (!row) return { q, out: "Z" };
  if (!w) return { q, out: q === null ? "?" : q };
  return { q: din, out: "-" };
}

// Matrix model for the 4 x 4 example: rows are bit strings (MSB = D3 on the left).
function matrixOp(rows, op) {
  const next = rows.slice();
  if (op.kind === "write") next[op.row] = op.data;
  return { rows: next, dataOut: op.kind === "read" ? rows[op.row] : null };
}

// ---- Data for the worked examples (every number on screen comes from here) ----
// VD1: single cell, starts at Q = 0.
const VD1_OPS = [
  { label: "Row = 0, không làm gì", ctl: { row: 0, w: 0, din: 0 } },
  { label: "Row = 1, ghi 1", ctl: { row: 1, w: 1, din: 1 } },
  { label: "Row = 0 (bỏ chọn)", ctl: { row: 0, w: 0, din: 0 } },
  { label: "Row = 1, đọc", ctl: { row: 1, w: 0, din: 0 } },
];
const VD1_ROWS = [];
{
  let q = 0;
  for (const op of VD1_OPS) {
    const r = cellStep(q, op.ctl);
    VD1_ROWS.push({ ...op, before: q, after: r.q, out: r.out });
    q = r.q;
  }
}

// VD2: matrix 4 x 4.
const MAT0 = ["1010", "0110", "1111", "0001"];
const MAT_A = matrixOp(MAT0, { kind: "read", row: 2 }); // read row 2
const MAT_B = matrixOp(MAT0, { kind: "write", row: 1, data: "0011" }); // write row 1
const MAT_C = matrixOp(MAT_B.rows, { kind: "read", row: 1 }); // read row 1 again

// Exercise 2: cell starts at 0, four steps.
const EX2_STEPS = [
  { row: 0, w: 1, din: 1 },
  { row: 1, w: 0, din: 0 },
  { row: 1, w: 1, din: 1 },
  { row: 0, w: 0, din: 0 },
];
const EX2_RES = [];
{
  let q = 0;
  for (const s of EX2_STEPS) {
    const r = cellStep(q, s);
    EX2_RES.push({ ...s, q: r.q, out: r.out });
    q = r.q;
  }
}

const show = (v) => (v === null ? "?" : String(v));
const showOut = (v) => (v === "Z" ? "Z (không nối)" : v === "-" ? "– (mạch ghi lái)" : String(v));

// ---- Small presentation helpers (same look as lesson 66) ----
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

function tableCard(head, rows) {
  return el("div", { style: { overflowX: "auto", margin: "8px 0" } }, [
    el("table", { class: "tbl tbl-bordered", style: { minWidth: "240px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c) => el("td", { style: { textAlign: "center" }, html: String(c) }))))),
    ]),
  ]);
}

function warn(title, html) {
  return el("div", { class: "alert alert-warning" }, [el("strong", { text: title + " " }), el("span", { html })]);
}

// Family tree of RAM (redrawn with plain HTML boxes).
function ramFamilyTree() {
  const box = (text, bg, bold = false) =>
    el("div", {
      style: {
        padding: "6px 12px", borderRadius: "8px", background: bg, border: `1.5px solid ${COLORS.text3}`,
        fontWeight: bold ? "700" : "500", textAlign: "center", fontSize: "14px",
      },
      html: text,
    });
  const branch = (title, titleBg, kids, kidBg) =>
    el("div", { style: { flex: "1 1 220px", minWidth: "200px" } }, [
      box(title, titleBg, true),
      el("div", { style: { width: "2px", height: "12px", background: COLORS.text3, margin: "0 auto" } }),
      el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", justifyContent: "center" } }, kids.map((k) => box(k, kidBg))),
    ]);
  return el("div", { class: "card", style: { padding: "14px" } }, [
    el("div", { style: { display: "flex", justifyContent: "center" } }, [box("RAM (đọc/ghi, bay hơi)", COLORS.surface, true)]),
    el("div", { style: { width: "2px", height: "12px", background: COLORS.text3, margin: "0 auto" } }),
    el("div", { style: { display: "flex", flexWrap: "wrap", gap: "16px" } }, [
      branch("SRAM (RAM tĩnh)", COLORS.logic0Bg, [
        "ASRAM<br><span class='small text-3'>không đồng bộ</span>",
        "SB SRAM<br><span class='small text-3'>đồng bộ, burst</span>",
      ], COLORS.surface),
      branch("DRAM (RAM động)", COLORS.logic1Bg, ["FPM DRAM", "EDO DRAM", "BEDO DRAM", "SDRAM"], COLORS.surface),
    ]),
  ]);
}

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Kể tên</strong> hai họ RAM (SRAM, DRAM) và xếp đúng các loại con vào từng họ." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao hai bộ đảo (cổng NOT) nối chéo nhớ được 1 bit." }),
        el("li", { html: "<strong>Mô tả</strong> vai trò của đường chọn hàng và đường dữ liệu khi đọc/ghi một tế bào SRAM, và dự đoán " + Qn1 + "." }),
        el("li", { html: "<strong>Mô tả</strong> ma trận SRAM n × 4: chọn một hàng thì đọc hoặc ghi cả 4 bit của hàng đó cùng lúc." }),
      ]),
      p("<span class='small text-2'>Bài này chỉ dạy ở mức logic/khối. Ta không phân tích từng transistor bên trong tế bào.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: hai người luôn làm ngược nhau",
      p("Ở bài trước, ta đã biết bộ nhớ gồm rất nhiều <strong>tế bào nhớ</strong>, mỗi tế bào giữ 1 bit. Câu hỏi hôm nay: <strong>bên trong một tế bào, thứ gì giữ được bit đó?</strong>"),
      el("h3", { text: "Phép ví von: hai người đối diện" }),
      p("Hai người A và B đứng đối diện nhau, và luật chơi là: <strong>B luôn làm ngược lại A</strong>. A giơ tay thì B hạ tay. B hạ tay thì A nhìn thấy “B hạ” và (theo luật) A giơ tay. Cả hệ <em>tự khóa</em> ở trạng thái đó: không ai cần ra lệnh, nó cứ thế giữ mãi."),
      p("Muốn đổi, phải có một người bên ngoài <strong>ép</strong> A hạ tay. Khi đó B giơ tay, và cả hệ khóa sang trạng thái ngược lại. Hai trạng thái “A giơ – B hạ” và “A hạ – B giơ” đều <strong>bền</strong>: chính là 1 bit."),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Trong mạch: " }),
        el("span", { html: "A và B là hai <strong>cổng NOT</strong> (bộ đảo: ngõ ra luôn ngược ngõ vào). Ngõ ra của cổng này nối vào ngõ vào của cổng kia. Đây cũng là tinh thần của mạch chốt SR ở bài 44: hai trạng thái bền, và một cú “ép” từ ngoài để đổi trạng thái." }),
      ]),
      warn("Chỗ ví von khác thực tế:", "hai người thật có thể lưỡng lự. Hai cổng NOT thì phản ứng gần như tức thì và luôn nhất quán. Điểm cần nhớ: <em>vòng khép kín ngược dấu</em> mới là thứ giữ bit, chứ không phải chuyện “ép”."),
      p("<strong>Tóm ý:</strong> hai bộ đảo nối chéo có đúng hai trạng thái bền, đủ để nhớ 1 bit chừng nào còn điện."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi",
      el("h3", { text: "3.1 Họ RAM" }),
      p("RAM (bài 81) chia làm <strong>hai họ</strong>, khác nhau ở cách một tế bào giữ bit:"),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>SRAM (Static RAM, RAM tĩnh):</strong> tế bào là một <em>flip-flop</em> (mạch nhớ hai trạng thái bền). Còn điện thì còn dữ liệu, không cần làm gì thêm. Nhanh, nhưng mỗi tế bào tốn khoảng 6 transistor nên chip chứa được ít bit, giá cao." }),
        el("li", { html: "<strong>DRAM (Dynamic RAM, RAM động):</strong> tế bào là một <em>tụ điện</em> nhỏ, điện tích rò dần nên phải <em>làm tươi</em> (nạp lại) đều đặn. Rẻ, chứa được rất nhiều bit. Chi tiết ở bài 86 trở đi." }),
      ]),
      ramFamilyTree(),
      p("Hiện bạn chỉ cần nhớ <strong>tên và nhánh</strong>; mỗi loại con sẽ có bài riêng. Mỗi tên cho biết đặc điểm chính: ASRAM = SRAM <em>A</em>synchronous (không đồng bộ, không theo xung nhịp hệ thống), SB SRAM = <em>S</em>ynchronous <em>B</em>urst (đồng bộ, đọc liên tiếp)."),
      warn("Hiểu lầm hay gặp:", "“tĩnh” (static) không có nghĩa là <em>không mất dữ liệu khi tắt điện</em>. Cả SRAM lẫn DRAM đều <strong>bay hơi</strong>: mất điện là mất dữ liệu. “Tĩnh” chỉ nói rằng khi còn điện, SRAM không cần được làm tươi."),
      exampleCard("Ví dụ: xếp loại bốn tên chip", {
        given: "Bạn gặp các tên “SB SRAM”, “EDO DRAM”, “SDRAM”, “ASRAM”. Mỗi tên thuộc họ nào, và dùng tế bào gì?",
        steps: [
          ["“SB SRAM” và “ASRAM” đều chứa chữ SRAM.", "Tên có SRAM nghĩa là thuộc họ SRAM, do đó tế bào là flip-flop."],
          ["“EDO DRAM” chứa chữ DRAM.", "Tên có DRAM nghĩa là thuộc họ DRAM, tế bào là tụ điện."],
          ["“SDRAM” là S + DRAM (DRAM đồng bộ), không phải SRAM.", "Hãy đọc kỹ chữ cái: SDRAM có chữ <em>D</em> ở giữa, và S ở đầu chỉ là “Synchronous”. Dễ nhầm với SRAM."],
        ],
        result: "SB SRAM, ASRAM thuộc <strong>SRAM</strong> (flip-flop); EDO DRAM, SDRAM thuộc <strong>DRAM</strong> (tụ điện).",
        check: "Đối chiếu với cây ở trên: SRAM có hai con (ASRAM, SB SRAM), DRAM có bốn con (FPM, EDO, BEDO, SDRAM). Các tên vừa xếp đều khớp.",
        mistake: "Thấy chữ “S” ở đầu SDRAM rồi vội xếp vào SRAM.",
      }),
      tryCard("Xếp “BEDO DRAM” và “FPM DRAM” vào họ nào, và vì sao?", "Cả hai thuộc <strong>DRAM</strong>, vì tên có chữ DRAM (tế bào là tụ điện, cần làm tươi)."),
      p("<strong>Tóm ý:</strong> SRAM = flip-flop, nhanh, mật độ thấp; DRAM = tụ điện, rẻ, mật độ cao; cả hai đều bay hơi."),

      el("h3", { text: "3.2 Tế bào SRAM: lõi là hai bộ đảo nối chéo" }),
      p("Lõi của tế bào SRAM là hai cổng NOT nối chéo. Gọi ngõ ra của NOT thứ nhất là <strong>Q</strong>, ngõ ra của NOT thứ hai là <strong>" + ov("Q") + "</strong> (đọc “Q ngược”). Vì mỗi cổng đảo cái cổng kia đưa sang, Q và " + ov("Q") + " <strong>luôn ngược nhau</strong>. Ta quy ước: <strong>Q = 1 nghĩa là tế bào đang lưu 1</strong>."),
      p("Để đọc hoặc ghi, lõi này cần hai “cửa” nối ra ngoài. Hai cửa là hai <strong>công tắc truy xuất</strong>: một nối Q với <strong>đường dữ liệu</strong> <span class='mono'>data</span>, một nối " + ov("Q") + " với đường dữ liệu <em>ngược</em>, ký hiệu " + ov("data") + ". Hai công tắc này do <strong>đường chọn hàng</strong> (Row) điều khiển, cũng gọi là <em>word line</em> (đường từ)."),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Row = 0:</strong> hai công tắc mở. Tế bào “bị bỏ ngoài”, tự giữ bit, và không đụng vào đường dữ liệu." }),
        el("li", { html: "<strong>Row = 1, đọc:</strong> công tắc đóng, mạch đọc <em>nhìn</em> đường dữ liệu để biết Q. Tế bào không bị đổi." }),
        el("li", { html: "<strong>Row = 1, ghi:</strong> công tắc đóng, mạch ghi <em>ép</em> đường dữ liệu theo bit cần ghi; hai bộ đảo bị ép lật theo rồi tự khóa ở trạng thái mới." }),
      ]),
      el("details", { class: "card", style: { padding: "10px 14px", marginTop: "8px" } }, [
        el("summary", { text: "Đọc thêm: bên trong hai “bộ đảo” và công tắc là gì?", style: { cursor: "pointer", fontWeight: "600" } }),
        el("p", { class: "small", html: "Trong chip thật, mỗi bộ đảo là vài transistor (loại BJT trong sách cũ, loại MOSFET trong chip hiện đại) và mỗi công tắc truy xuất cũng là một transistor. Cộng lại cỡ 6 transistor mỗi tế bào MOSFET. Giáo trình phân tích từng transistor này; bài học này cố ý bỏ qua vì với người học lần đầu, ta chỉ cần hành vi logic ở trên. Điều đáng nhớ: để ghi được, mạch ghi phải <em>mạnh hơn</em> bộ đảo đang giữ bit cũ, nên nó ép được trạng thái mới." }),
      ]),
      p("<strong>Tóm ý:</strong> hai NOT nối chéo giữ bit; đường chọn hàng quyết định tế bào có được nối với đường dữ liệu hay không."),

      el("h3", { text: "3.3 Ma trận SRAM n × 4" }),
      p("Một chip chứa rất nhiều tế bào, xếp thành <strong>ma trận</strong> (hàng × cột). Mỗi <strong>hàng</strong> có <strong>một đường chọn hàng chung</strong> cho mọi tế bào của hàng đó. Mỗi <strong>cột</strong> có <strong>một cặp đường dữ liệu chung</strong> (data và " + ov("data") + "), nối với mạch đệm vào/ra D3…D0."),
      p("Ma trận <em>n × 4</em> có n hàng, mỗi hàng 4 tế bào. Vì bốn tế bào cùng hàng dùng chung đường chọn, <strong>chọn một hàng là đọc hoặc ghi cả 4 bit cùng lúc</strong>. Đó chính là một ô nhớ 4 bit (bài 80) và đường chọn hàng chính là ngõ ra của <em>mạch giải mã địa chỉ</em> (bài 81)."),
      p("<strong>Ví dụ số:</strong> ma trận 4 × 4 có 4 × 4 = <strong>16</strong> tế bào, cần 2 bit địa chỉ (2² = 4 hàng); mỗi lần đọc/ghi 4 bit, không phải 1 bit và cũng không phải 16 bit. Ta sẽ chạy thử ở phần sau."),
      warn("Nhầm lẫn hay gặp:", "mỗi <em>ô nhớ</em> không phải một tế bào. Ô nhớ 4 bit gồm <strong>4 tế bào</strong> (bốn flip-flop), một tế bào mỗi bit. Và “chọn hàng” chỉ là <em>cho phép truy xuất</em>; việc đọc hay ghi do tín hiệu " + WR + " quyết định (xem phần sau)."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const tblBehaviour = [
    ["0", "x", "x", Qn + " (giữ)", "Z (không nối)"],
    ["1", "0 (đọc)", "x", Qn + " (giữ)", Qn],
    ["1", "1 (ghi)", "0", "0", "– (mạch ghi lái)"],
    ["1", "1 (ghi)", "1", "1", "– (mạch ghi lái)"],
  ];
  container.appendChild(
    section(
      "Ví dụ từng bước",
      el("h3", { text: "4.1 Bảng hành vi của một tế bào" }),
      p("Mọi điều ở mục 3.2 gói gọn trong một bảng. Thêm hai ký hiệu: <strong>" + WR + "</strong> là tín hiệu chọn đọc/ghi của tế bào (<strong>1 = ghi, 0 = đọc</strong>), và <strong>Data in</strong> là bit bên ngoài muốn ghi. Chữ <span class='mono'>x</span> nghĩa là “giá trị nào cũng được”. " + Qn + " là bit đang lưu, " + Qn1 + " là bit lưu sau thao tác."),
      tableCard(["Row (chọn)", WR, "Data in", Qn1, "Data out"], tblBehaviour),
      warn("Cẩn thận với ký hiệu:", "ở tế bào này " + WR + " = 1 là <strong>ghi</strong>. Nhiều tài liệu và chip khác dùng R/" + ov("W") + ", trong đó R = 1 là <strong>đọc</strong>, hoàn toàn ngược lại. Chip SRAM thật ở bài sau dùng chân " + ov("WE") + " (tích cực thấp). Luôn đọc xem mức nào là mức tích cực."),
      exampleCard("Ví dụ 1: một tế bào giữ trạng thái qua bốn bước", {
        given: "Tế bào đang lưu 0 (Q = 0, " + ov("Q") + " = 1). Thực hiện lần lượt: (a) Row = 0, không ghi; (b) Row = 1, ghi 1; (c) Row = 0; (d) Row = 1, đọc. Tìm " + Qn1 + " và Data out ở mỗi bước.",
        steps: VD1_ROWS.map((r, i) => {
          const why = [
            "Hàng không được chọn nên công tắc mở: tế bào cô lập với đường dữ liệu, chỉ có vòng hai NOT giữ bit. Đường dữ liệu không bị lái (Z).",
            "Công tắc đóng và " + WR + " = 1, mạch ghi ép data = 1, " + ov("data") + " = 0. Ép Q lên 1 thì NOT thứ hai cho " + ov("Q") + " = 0, vòng khóa ở trạng thái mới.",
            "Bỏ chọn: công tắc mở lại. Không còn gì tác động từ ngoài, vòng NOT vẫn khóa ở Q = 1 (dữ liệu được giữ nhờ điện, không cần mạch ghi).",
            "Chọn lại với " + WR + " = 0: mạch đọc chỉ nhìn đường dữ liệu mà không ép gì, nên Q không đổi và data = Q.",
          ][i];
          return [
            "(" + "abcd"[i] + ") " + r.label + ": " + Qn + " = " + r.before + " ⇒ " + Qn1 + " = <strong>" + r.after + "</strong>, Data out = " + showOut(r.out) + ".",
            why,
          ];
        }),
        result: "Chuỗi " + Qn1 + ": " + VD1_ROWS.map((r) => r.after).join(", ") + ". Data out: " + VD1_ROWS.map((r) => r.out).join(", ") + " (chỉ bước đọc mới đưa Q ra đường dữ liệu).",
        check: "Chỉ có bước (b) đổi Q (từ 0 lên 1), và đúng là bước duy nhất có Row = 1 cùng " + WR + " = 1. Bước (d) đọc ra 1 khớp với giá trị vừa ghi ở (b), dù đã bỏ chọn ở (c).",
        mistake: "Cho rằng bỏ chọn (Row = 0) làm Q về 0. Row = 0 chỉ ngắt tế bào khỏi đường dữ liệu; bit vẫn nằm trong vòng hai NOT.",
      }),
      tableCard(
        ["Bước", "Row", WR, "Data in", Qn, Qn1, "Data out"],
        VD1_ROWS.map((r, i) => ["abcd"[i], r.ctl.row, r.ctl.row ? r.ctl.w : "x", r.ctl.row && r.ctl.w ? r.ctl.din : "x", r.before, r.after, showOut(r.out)]),
      ),
      tryCard("Tế bào đang lưu 1. Thực hiện: (Row = 1, ghi 0), rồi (Row = 0), rồi (Row = 1, đọc). Dự đoán " + Qn1 + " sau mỗi bước.", (() => {
        const t = [{ row: 1, w: 1, din: 0 }, { row: 0, w: 0, din: 0 }, { row: 1, w: 0, din: 0 }];
        let q = 1;
        const out = t.map((s) => { const r = cellStep(q, s); q = r.q; return r; });
        return "Q = " + out.map((r) => r.q).join(", ") + "; bước cuối đọc ra " + out[2].out + ". Ghi 0 ép Q xuống 0, bỏ chọn không đổi gì, đọc chỉ lấy Q ra.";
      })()),
      p("<strong>Tóm ý:</strong> chỉ khi Row = 1 và " + WR + " = 1 thì bit mới đổi; mọi trường hợp khác tế bào giữ nguyên."),

      el("h3", { text: "4.2 Ma trận SRAM 4 × 4" }),
      p("Bây giờ ghép 16 tế bào thành ma trận 4 hàng × 4 cột. Dùng đúng quy tắc trên, nhưng cho cả hàng cùng làm. Ký hiệu: hàng đánh số từ 0, và bốn bit viết theo thứ tự D3 D2 D1 D0 (D3 bên trái)."),
      exampleCard("Ví dụ 2: đọc hàng 2, ghi hàng 1, đọc lại hàng 1", {
        given: "Nội dung ban đầu của hàng 0…3 là " + MAT0.join(", ") + ". (a) chọn hàng 2 và đọc; (b) chọn hàng 1 và ghi 0011; (c) chọn hàng 1 và đọc lại.",
        steps: [
          ["(a) Hàng 2 sáng, " + WR + " = 0. Bốn công tắc của hàng 2 đóng, bốn cột báo <strong>D3…D0 = " + MAT_A.dataOut + "</strong>.", "Mỗi cột chỉ nối tới <em>một</em> tế bào đang được chọn (ở hàng 2). Ba hàng còn lại có công tắc mở nên không chen vào đường dữ liệu."],
          ["(b) Hàng 1 sáng, " + WR + " = 1, Data in = 0011. Bốn mạch ghi ép bốn cột theo 0, 0, 1, 1. Hàng 1 đổi từ " + MAT0[1] + " thành <strong>" + MAT_B.rows[1] + "</strong>.", "Cả bốn tế bào của hàng 1 cùng được chọn nên cùng bị ghi. Hàng 0, 2, 3 không có Row = 1 nên giữ " + [MAT_B.rows[0], MAT_B.rows[2], MAT_B.rows[3]].join(", ") + "."],
          ["(c) Hàng 1 sáng, " + WR + " = 0, đọc ra <strong>" + MAT_C.dataOut + "</strong>.", "Đọc không đổi bit; giá trị đọc là giá trị vừa ghi, giá trị cũ " + MAT0[1] + " đã bị ghi đè."],
        ],
        result: "(a) " + MAT_A.dataOut + "; (b) hàng 1 = " + MAT_B.rows[1] + "; (c) " + MAT_C.dataOut + ". Ma trận cuối: " + MAT_C.rows.join(", ") + ".",
        check: "So ma trận trước và sau: chỉ hàng 1 khác nhau (" + MAT0[1] + " → " + MAT_B.rows[1] + "), ba hàng kia giữ nguyên. Bước (c) trùng giá trị ghi ở (b).",
        mistake: "Nghĩ rằng chọn hàng 2 thì chỉ đọc được 1 bit. Chọn một hàng là đọc cả 4 bit của hàng đó.",
      }),
      tryCard("Từ ma trận cuối của ví dụ 2, chọn hàng 3 và ghi 1100, rồi chọn hàng 0 và đọc. Kết quả?", (() => {
        const m1 = matrixOp(MAT_C.rows, { kind: "write", row: 3, data: "1100" });
        const m2 = matrixOp(m1.rows, { kind: "read", row: 0 });
        return "Hàng 3 thành " + m1.rows[3] + ", sau đó đọc hàng 0 được " + m2.dataOut + " (hàng 0 không bị đụng tới).";
      })()),
      p("<strong>Tóm ý:</strong> một hàng = một ô nhớ; chọn hàng thì cả 4 tế bào của hàng cùng đọc hoặc cùng ghi."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác",
      el("h3", { text: "A. Một tế bào SRAM" }),
      p("Đặt Row, " + WR + " và Data in. <strong>Hãy dự đoán " + Qn1 + " rồi mới bấm “Thực hiện”.</strong> Quan sát: khi Row = 0 hai đường dữ liệu xám (không nối); khi Row = 1 chúng nhận màu của bit đang chạy qua. Màu cam = 1, màu xanh = 0, xám = không có tín hiệu/không biết."),
      sramCellWidget(),
      p("Thử: bấm “Tắt nguồn” rồi chọn Row = 1, đọc. Q thành “?” vì SRAM <strong>bay hơi</strong>: mất điện là mất bit, dù nó là flip-flop."),
      el("h3", { text: "B. Ma trận SRAM 4 × 4" }),
      p("Hai công tắc địa chỉ A1 A0 chọn <strong>một trong 4 hàng</strong> (mạch giải mã bật đúng một đường chọn hàng). Công tắc D3…D0 là dữ liệu cần ghi. Đọc/ghi luôn xảy ra trên cả bốn bit của hàng được chọn."),
      memoryRWWidget({ words: 4, width: 4, initial: MAT0, mode: "ram", controlStyle: "buttons", showDecoder: true }),
      p("<strong>Tóm ý:</strong> sơ đồ A cho thấy một tế bào; sơ đồ B cho thấy bốn tế bào cùng hàng chạy chung một đường chọn."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("sram-cell", [
      {
        prompt: "Tế bào nhớ của SRAM là:",
        options: [{ label: "Một tụ điện" }, { label: "Một flip-flop" }, { label: "Một cầu chì" }, { label: "Một vùng từ trường" }],
        answer: 1,
        hint: "SRAM là RAM “tĩnh”: không cần nạp lại.",
        explanation: "Tế bào SRAM là flip-flop (hai bộ đảo nối chéo). Tụ điện là của DRAM, cầu chì là của PROM, vùng từ trường là của đĩa từ.",
      },
      {
        prompt: "Một tế bào SRAM đang lưu 1 và không có thao tác ghi nào khác. Dữ liệu của nó mất đi khi nào?",
        options: [
          { label: "Khi bị đọc nhiều lần" },
          { label: "Sau vài mili giây nếu không được làm tươi" },
          { label: "Khi mất nguồn điện" },
          { label: "Không bao giờ" },
        ],
        answer: 2,
        hint: "SRAM vẫn là bộ nhớ bay hơi, nhưng nó dùng flip-flop.",
        explanation: "Flip-flop giữ trạng thái mãi chừng nào còn điện; đọc không phá dữ liệu; SRAM không cần làm tươi (đó là chuyện của DRAM). Nhưng mất điện thì vòng hai NOT ngừng hoạt động và bit mất. “Không bao giờ” sai vì SRAM vẫn bay hơi.",
      },
      {
        prompt: "Vì sao hai bộ đảo nối chéo nhớ được 1 bit?",
        options: [
          { label: "Mỗi bộ đảo giữ ngõ vào của bộ kia, tạo ra hai trạng thái bền" },
          { label: "Vì hai bộ đảo cộng lại thành một tụ điện" },
          { label: "Vì đường chọn hàng luôn bằng 1" },
          { label: "Vì cổng NOT có thể lưu dữ liệu một mình" },
        ],
        answer: 0,
        hint: "Nếu Q = 1 thì ngõ vào bộ đảo thứ hai là gì, và nó trả lại gì cho bộ đảo thứ nhất?",
        explanation: "Q = 1 ⇒ bộ đảo 2 cho " + ov("Q") + " = 0 ⇒ bộ đảo 1 (ngõ vào 0) lại cho Q = 1: vòng tự khóa. Tương tự với Q = 0. Có hai trạng thái bền nên nhớ được 1 bit. Một cổng NOT riêng lẻ không nhớ gì.",
      },
      {
        prompt: "Ma trận SRAM n × 4: khi chọn một hàng thì bao nhiêu bit được đọc cùng lúc?",
        options: [{ label: "1" }, { label: "n" }, { label: "4" }, { label: "4n" }],
        answer: 2,
        hint: "Một hàng có bao nhiêu tế bào, và chúng dùng chung đường nào?",
        explanation: "Mỗi hàng có 4 tế bào dùng chung một đường chọn hàng, nên chọn hàng là đọc cả 4 bit. n là số hàng, không phải số bit mỗi lần.",
      },
      {
        prompt: "Tế bào có Row = 0, " + WR + " = 1 (ghi), Data in = 1. Sau thao tác, " + Qn1 + " bằng gì (biết " + Qn + " = 0)?",
        options: [{ label: "0, vì tế bào không được chọn nên không ghi" }, { label: "1, vì Data in = 1" }, { label: "Z" }, { label: "Không xác định" }],
        answer: 0,
        hint: "Muốn ghi được, công tắc truy xuất phải đóng. Điều gì đóng chúng?",
        explanation: "Row = 0 nên hai công tắc mở: tín hiệu ghi không tới được tế bào, " + Qn1 + " = " + Qn + " = 0. Z là trạng thái của đường dữ liệu, không phải của Q.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Hãy tự làm trước, mở gợi ý khi cần, và chỉ mở đáp án để kiểm tra."),
      exercise(
        "Bài 1 (dễ): phân loại tên chip",
        "Xếp các tên sau vào SRAM hoặc DRAM: ASRAM, EDO, SDRAM, SB SRAM, FPM, BEDO.",
        ["Tên nào có chữ SRAM? Những tên còn lại thuộc loại DRAM mà chữ “DRAM” đã bị lược đi (EDO, FPM, BEDO) hoặc chữ D nằm giữa (SDRAM)."],
        "<strong>SRAM:</strong> ASRAM, SB SRAM. <strong>DRAM:</strong> FPM, EDO, BEDO, SDRAM.",
      ),
      exercise(
        "Bài 2 (vừa): theo dõi một tế bào",
        "Tế bào đang lưu 0. Thực hiện lần lượt: (1) Row = 0, ghi 1; (2) Row = 1, đọc; (3) Row = 1, ghi 1; (4) Row = 0, đọc. Ghi " + Qn1 + " sau mỗi bước, và Data out ở bước đọc.",
        ["Đối chiếu từng bước với bảng hành vi (mục 4.1): trước hết xem Row.", "Bước 1 và 4 có Row = 0: tế bào có nối với đường dữ liệu không?"],
        "<ol><li>" + Qn1 + " = <strong>" + EX2_RES[0].q + "</strong> (Row = 0 nên không ghi được).</li><li>Đọc ra <strong>" + EX2_RES[1].out + "</strong>, Q = <strong>" + EX2_RES[1].q + "</strong>.</li><li>Q = <strong>" + EX2_RES[2].q + "</strong> (đã ghi).</li><li>Data out = <strong>Z</strong> (không nối), Q = <strong>" + EX2_RES[3].q + "</strong>, vẫn giữ.</li></ol>Ghi chú: ở bước 4, " + WR + " = 0 hay 1 cũng không quan trọng vì Row = 0.",
      ),
      exercise(
        "Bài 3 (giải thích bằng lời): vì sao vẫn dùng DRAM?",
        "SRAM nhanh hơn DRAM, nhưng bộ nhớ chính của máy tính vẫn là DRAM. Hãy giải thích bằng lời của bạn.",
        ["Một tế bào SRAM cần khoảng bao nhiêu transistor? Một tế bào DRAM cần gì?", "Nghĩ về số bit chứa được trên cùng một diện tích chip, và về giá mỗi bit."],
        "Một tế bào SRAM cần khoảng 6 transistor, còn tế bào DRAM chỉ cần 1 transistor và 1 tụ điện. Do đó trên cùng diện tích, DRAM chứa được nhiều bit hơn rất nhiều và rẻ hơn trên mỗi bit. Bộ nhớ chính cần dung lượng lớn (hàng tỉ bit) nên chọn DRAM. SRAM đắt, dung lượng nhỏ nhưng nhanh, nên dùng ở chỗ cần tốc độ như bộ nhớ cache (bài 85).",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "RAM có hai họ: <strong>SRAM</strong> (tế bào là flip-flop; loại con ASRAM, SB SRAM) và <strong>DRAM</strong> (tế bào là tụ điện; FPM, EDO, BEDO, SDRAM). Cả hai đều bay hơi.",
        "Tế bào SRAM = hai NOT nối chéo, hai trạng thái bền Q = 0 / Q = 1; giữ bit chừng nào còn điện, nhanh nhưng tốn khoảng 6 transistor.",
        "Truy xuất qua <strong>đường chọn hàng</strong>: Row = 0 tế bào bị cô lập (Q giữ); Row = 1 thì " + WR + " = 0 đọc, " + WR + " = 1 ghi (ngược với R/" + ov("W") + ").",
        "Ma trận n × 4: mỗi hàng chung một đường chọn, mỗi cột chung cặp đường dữ liệu; chọn một hàng đọc/ghi cả 4 bit.",
        "Tiếp theo (bài 83): một chip SRAM thật có những chân nào, và làm sao nhiều chip dùng chung một bus dữ liệu?",
      ]),
    ),
  );
}

// ---------------------------------------------------------------------------
// Widget A: one SRAM cell (two cross-coupled NOT gates + two access switches).
// ---------------------------------------------------------------------------
function sramCellWidget() {
  const state = { q: 0, row: 0, w: 0, din: 0, pred: null, log: [], msg: "", msgKind: "info" };
  const card = el("div", { class: "card", style: { padding: "12px" } });

  const svgEl = (tag, attrs = {}) => {
    const n = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return n;
  };
  const label = (svg, x, y, text, { anchor = "middle", size = 13, color = COLORS.text2, over = false, bold = false } = {}) => {
    const t = svgEl("text", { x, y, "font-size": size, "font-family": "Inter", fill: color, "text-anchor": anchor });
    if (over) t.setAttribute("text-decoration", "overline");
    if (bold) t.setAttribute("font-weight", "700");
    t.textContent = text;
    svg.appendChild(t);
    return t;
  };
  let svg = null;

  function lineVals() {
    // Value on the data / data-bar lines now (null = floating).
    if (!state.row) return { d: null, db: null };
    if (state.w) return { d: state.din, db: 1 - state.din };
    return state.q === null ? { d: null, db: null } : { d: state.q, db: 1 - state.q };
  }

  function drawSvg() {
    svg = svgEl("svg", { viewBox: "0 0 540 250", width: "100%", style: "max-width:560px;display:block;margin:0 auto" });
    const q = state.q;
    const qb = q === null ? null : 1 - q;
    const g1 = drawGate(svg, "NOT", 200, 40, {});
    const g2 = drawGate(svg, "NOT", 200, 150, {});
    // Q = output of NOT 1, feeds NOT 2. Q-bar = output of NOT 2, feeds NOT 1.
    const xq = g1.out.x + 40;
    const xqb = g2.out.x + 80;
    drawWire(svg, [g1.out, { x: xq, y: g1.out.y }, { x: xq, y: 105 }, { x: 150, y: 105 }, { x: 150, y: g2.inA.y }, g2.inA], q);
    drawWire(svg, [g2.out, { x: xqb, y: g2.out.y }, { x: xqb, y: 130 }, { x: 110, y: 130 }, { x: 110, y: g1.inA.y }, g1.inA], qb);
    // Node dots + labels
    for (const [x, y] of [[xq, g1.out.y], [xqb, g2.out.y]]) svg.appendChild(svgEl("circle", { cx: x, cy: y, r: 4, fill: COLORS.text }));
    label(svg, xq - 6, g1.out.y - 10, "Q = " + show(q), { size: 13, bold: true, color: COLORS.text });
    label(svg, xqb - 6, g2.out.y + 26, " = " + show(qb), { size: 13, bold: true, color: COLORS.text, anchor: "start" });
    label(svg, xqb - 22, g2.out.y + 26, "Q", { size: 13, bold: true, color: COLORS.text, over: true });

    // Access switches
    const closed = !!state.row;
    const { d, db } = lineVals();
    const sw = (y, nodeX, v, name, overName) => {
      drawWire(svg, [{ x: nodeX, y }, { x: 385, y }], closed ? v : null);
      if (closed) drawWire(svg, [{ x: 385, y }, { x: 415, y }], v);
      else drawWire(svg, [{ x: 385, y }, { x: 413, y: y - 16 }], null, { width: 2.5 });
      const right = drawWire(svg, [{ x: 415, y }, { x: 470, y }], closed ? v : null);
      if (!closed) right.setAttribute("stroke-dasharray", "5 4");
      svg.appendChild(svgEl("circle", { cx: 385, cy: y, r: 3.5, fill: COLORS.text }));
      svg.appendChild(svgEl("circle", { cx: 415, cy: y, r: 3.5, fill: COLORS.text }));
      const txt = label(svg, 478, y + 5, name, { anchor: "start", size: 14, bold: true, color: COLORS.text, over: overName });
      label(svg, 478, y + 22, v === null || !closed ? "Z" : String(v), { anchor: "start", size: 12, color: COLORS.text2 });
      return txt;
    };
    sw(g1.out.y, xq, d, "data", false);
    sw(g2.out.y, xqb, db, "data", true);
    // Row line
    const rowColor = state.row ? COLORS.peachDeep : COLORS.skyDeep;
    svg.appendChild(svgEl("line", { x1: 400, y1: g1.out.y - 30, x2: 400, y2: g2.out.y + 8, stroke: rowColor, "stroke-width": 3, "stroke-dasharray": "6 4" }));
    label(svg, 400, g1.out.y - 36, "Row = " + state.row, { size: 13, bold: true, color: COLORS.text });
    label(svg, 280, 238, "hai NOT nối chéo: hai ngõ ra luôn ngược nhau", { size: 12, color: COLORS.text3 });
    return svg;
  }

  function toggleRow(labelText, key, opts) {
    return el("div", { style: { display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" } }, [
      el("span", { class: "small", style: { minWidth: "70px", fontWeight: "600" }, html: labelText }),
      ...opts.map(([text, val]) =>
        el("button", {
          class: state[key] === val ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm",
          html: text,
          onclick: () => { state[key] = val; draw(); },
        })),
    ]);
  }

  function execute() {
    const ctl = { row: state.row, w: state.w, din: state.din };
    const before = state.q;
    const r = cellStep(before, ctl);
    const hasPred = state.pred !== null;
    const ok = hasPred ? (state.pred === "?" ? r.q === null : state.pred === r.q) : null;
    state.q = r.q;
    state.log.unshift({ ...ctl, before, after: r.q, out: r.out });
    state.log = state.log.slice(0, 6);
    if (hasPred) {
      state.msg = ok
        ? "Đúng: " + Qn1 + " = " + show(r.q) + "."
        : "Chưa đúng: bạn đoán " + state.pred + " nhưng " + Qn1 + " = " + show(r.q) + ". " +
          (!ctl.row ? "Row = 0 nên tế bào không được nối, bit giữ nguyên." : !ctl.w ? "Đang đọc nên bit không đổi." : "Ghi thì Q lấy theo Data in.");
      state.msgKind = ok ? "success" : "warning";
    } else {
      state.msg = Qn1 + " = " + show(r.q) + ". Lần sau hãy thử dự đoán trước.";
      state.msgKind = "info";
    }
    state.pred = null;
    draw();
  }

  function draw() {
    card.innerHTML = "";
    card.appendChild(drawSvg());
    card.appendChild(el("div", { style: { display: "flex", flexDirection: "column", gap: "8px", marginTop: "10px" } }, [
      toggleRow("Row", "row", [["0 (không chọn)", 0], ["1 (chọn)", 1]]),
      toggleRow(WR, "w", [["0 đọc", 0], ["1 ghi", 1]]),
      toggleRow("Data in", "din", [["0", 0], ["1", 1]]),
      toggleRow("Dự đoán " + Qn1, "pred", [["0", 0], ["1", 1], ["?", "?"]]),
      el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap" } }, [
        el("button", { class: "btn btn-primary btn-sm", text: "Thực hiện", onclick: execute }),
        el("button", { class: "btn btn-outline btn-sm", text: "Tắt nguồn", onclick: () => { state.q = null; state.msg = "Mất nguồn: Q không còn giá trị xác định (bay hơi)."; state.msgKind = "warning"; draw(); } }),
        el("button", { class: "btn btn-outline btn-sm", text: "Đặt lại (Q = 0)", onclick: () => { state.q = 0; state.log = []; state.msg = ""; state.pred = null; draw(); } }),
      ]),
    ]));
    if (state.msg) card.appendChild(el("div", { class: "alert alert-" + state.msgKind, style: { marginTop: "10px" }, html: state.msg }));
    if (state.log.length) {
      card.appendChild(tableCard(
        ["Row", WR, "Data in", Qn, Qn1, "Data out"],
        state.log.map((l) => [l.row, l.row ? l.w : "x", l.row && l.w ? l.din : "x", show(l.before), show(l.after), showOut(l.out)]),
      ));
    }
  }
  draw();
  return card;
}
