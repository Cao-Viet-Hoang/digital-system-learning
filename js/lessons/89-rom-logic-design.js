// Lesson 89: Thiết kế mạch tổ hợp bằng ROM (C12-L10). Bài ứng dụng mở rộng ngoài giáo trình.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { romGridWidget, romFromFn, romSize, bin, hex, fuseIndex, fusesToBlow } from "../utils/memory.js";
import { sevenSegSVG, digitSegments } from "../utils/seven-seg.js";

export default {
  id: "rom-logic-design",
  order: 89,
  title: "Thiết kế mạch tổ hợp bằng ROM",
  subtitle: "Bảng chân trị → kích thước ROM → nội dung từng địa chỉ. Không cần bìa Karnaugh.",
  objective:
    "Áp dụng quy trình 4 bước để thiết kế mạch tổ hợp bằng ROM; xác định kích thước ROM 2ⁿ × m; lập bảng nội dung ROM cho bộ cộng toàn phần, BCD → mã quá 3, BCD → LED 7 đoạn anode chung; xác định cầu chì cần đốt trong PROM để tạo hàm X³.",
  render,
};

// ---------------------------------------------------------------------------
// Data of the lesson. Every number shown in text/tables is computed here.
// ---------------------------------------------------------------------------
const SEG_NAMES = ["a", "b", "c", "d", "e", "f", "g"];

// Mini example: half adder as ROM 4 x 2 (address = A B, data = Cout S)
const HA = Array.from({ length: 4 }, (_, a) => bin(((a >> 1) & 1) + (a & 1), 2));

// VD1: full adder, address A B Cin (Cin = A0), data Cout S
const FA = Array.from({ length: 8 }, (_, a) => bin(((a >> 2) & 1) + ((a >> 1) & 1) + (a & 1), 2));
const FA_ADDR = 0b011;
const FA_TRY = 0b101;
const FA_ONES = FA.join("").split("").filter((c) => c === "1").length;

// VD2: BCD -> excess-3, 16 x 4. Unused addresses hold 0000.
const XS3 = Array.from({ length: 16 }, (_, a) => (a <= 9 ? bin(a + 3, 4) : "0000"));
const XS3_ADDR = 0b0101;
const XS3_TRY = 0b1000;
const XS3_DEF_TRY = 6;

// VD3: BCD -> 7 segment, common anode (lit = 0), bits a b c d e f g
function caCode(d) {
  const s = digitSegments(d);
  return SEG_NAMES.map((n) => (s[n] ? "0" : "1")).join("");
}
const CA = Array.from({ length: 16 }, (_, a) => (a <= 9 ? caCode(a) : "1111111"));
const CA_ADDR = 0b0001;
const CA_TRY = 4;
const CA_TRY7 = 7;
const lit = (code) => SEG_NAMES.filter((_, i) => code[i] === "0");
const segObj = (code) => Object.fromEntries(SEG_NAMES.map((n, i) => [n, code[i] === "0" ? 1 : 0]));

// VD4: PROM 8 x 9 holding X^3
const CUBE = Array.from({ length: 8 }, (_, x) => bin(x ** 3, 9));
const CUBE_DATA = romFromFn(8, 9, (x) => x ** 3);
const CUBE_BLOWN = fusesToBlow(CUBE_DATA, 9);
const CUBE_ROW_BLOWN = (x) => fusesToBlow([x ** 3], 9).map((n) => n + 9 * x);
const CUBE_ROW_ONES = (x) => CUBE[x].split("").filter((c) => c === "1").length;
const CUBE_KEPT = 72 - CUBE_BLOWN.length;
const CUBE_X = 3;
// Try: PROM 8 x 6 for X^2, row 5
const SQ_X = 5;
const SQ_BITS = bin(SQ_X * SQ_X, 6);
const SQ_BLOWN = fusesToBlow([SQ_X * SQ_X], 6).map((n) => n + 6 * SQ_X);

// Mini PROM example: row 2 of a 4-column PROM holding 1010
const PM_ROW = 2;
const PM_DATA = "1010";
const PM_BLOWN = fusesToBlow([0b1010], 4).map((n) => n + 4 * PM_ROW);

// VD5: multipliers
const MUL4 = romSize(8, 8);
const MUL3 = romSize(6, 6);
const MUL8 = romSize(16, 16);

// Mini example: half adder sizes, comparator and squares for exercises
const CMP = (a, b) => (a > b ? "100" : a === b ? "010" : "001");
const EX3 = [11, 15];

const FA_LABELS = ["C<sub>out</sub>", "S"];
const XS3_LABELS = [3, 2, 1, 0].map((i) => "D<sub>" + i + "</sub>");
const SEG_LABELS = SEG_NAMES.slice();
const CUBE_LABELS = [8, 7, 6, 5, 4, 3, 2, 1, 0].map((i) => "2<sup>" + i + "</sup>");

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Áp dụng</strong> quy trình 4 bước (đếm ngõ vào/ngõ ra, chọn ROM, lập bảng nội dung, lập trình) để thiết kế một mạch tổ hợp bằng ROM." }),
        el("li", { html: "<strong>Xác định</strong> kích thước ROM 2<sup>n</sup> × m và quy định rõ bit nào của ngõ vào nối vào A<sub>0</sub>." }),
        el("li", { html: "<strong>Lập</strong> bảng nội dung ROM cho bộ cộng toàn phần, bộ đổi BCD → mã quá 3 và bộ giải mã BCD → LED 7 đoạn anode chung." }),
        el("li", { html: "<strong>Xác định</strong> các cầu chì cần đốt trong PROM để tạo hàm X<sup>3</sup>." }),
        el("li", { html: "<strong>So sánh</strong> thiết kế bằng ROM với thiết kế bằng cổng logic." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại: ROM là bảng tra, quy ước nối = 1 (bài 88); bộ cộng toàn phần (bài 32); mã BCD; thiết kế mạch tổ hợp bằng bảng chân trị; giải mã LED 7 đoạn anode chung (bài 24). Đây là bài <strong>ứng dụng mở rộng</strong>: giáo trình chỉ có phần bài tập về chủ đề này, nên bài được viết thành một quy trình hoàn chỉnh.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: chép bảng chân trị vào chip",
      p("Ở bài 24 bạn đã giải mã LED 7 đoạn. Công việc gồm: lập bảng chân trị, viết <strong>7 biểu thức</strong> (một cho mỗi đoạn), rút gọn từng biểu thức bằng bìa Karnaugh, rồi vẽ mạch cổng. Chỉ cần sai một ô trong một bìa là một đoạn LED sáng sai."),
      p("Bài 88 cho ta một cách nhìn khác: ROM là <strong>bảng chân trị lưu sẵn</strong>. Vậy có cách nào bỏ qua hết các bước rút gọn không?"),
      el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
        el("strong", { text: "Câu hỏi: " }),
        el("span", { html: "nếu bảng chân trị đã có sẵn, ta có thể <strong>chép nguyên bảng đó vào chip</strong>: ngõ vào của mạch làm địa chỉ, mỗi hàng của bảng làm một hàng ROM không? Khi đó cần bao nhiêu hàng, bao nhiêu cột? Và hàng không dùng đến thì ghi gì?" }),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Ví von và chỗ khác thực tế: " }),
        el("span", { html: "giống việc học thuộc bảng cửu chương thay vì tính từng phép nhân: trả lời nhanh, không cần suy luận, nhưng phải có chỗ chứa <em>cả bảng</em>. Với ROM, “chỗ chứa” tăng gấp đôi mỗi khi thêm một ngõ vào, nên cách này có giá riêng của nó." }),
      ]),
      p("<strong>Tóm ý:</strong> thiết kế bằng ROM = chép bảng chân trị vào chip, bỏ qua rút gọn; cái giá là phải chứa đủ mọi hàng."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: quy trình 4 bước",

      // --- 3a ---
      el("h3", { text: "Bốn bước thiết kế" }),
      p("<strong>Thiết kế bằng ROM (ROM-based design)</strong> là dùng ROM làm mạch tổ hợp: ngõ vào của mạch nối vào các đường địa chỉ, ngõ ra của mạch lấy từ các đường dữ liệu. Quy trình gồm 4 bước:"),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "22px" } }, [
        el("li", { html: "<strong>Đếm:</strong> mạch có <strong>n</strong> ngõ vào và <strong>m</strong> ngõ ra." }),
        el("li", { html: "<strong>Chọn ROM 2<sup>n</sup> × m:</strong> ngõ vào → đường địa chỉ, ngõ ra → đường dữ liệu. <em>Ghi rõ bit nào của ngõ vào nối vào A<sub>0</sub></em> (A<sub>0</sub> là bit địa chỉ thấp nhất, và cột trái nhất của dữ liệu là bit cao nhất)." }),
        el("li", { html: "<strong>Lập bảng nội dung:</strong> với mỗi địa chỉ, ghi giá trị ngõ ra mà bảng chân trị yêu cầu. Với <strong>tổ hợp không dùng</strong> (unused input combination: tổ hợp ngõ vào không bao giờ xảy ra, ví dụ mã BCD 1010 đến 1111), ghi 0 hoặc một giá trị an toàn và chú thích “không dùng”." }),
        el("li", { html: "<strong>Lập trình:</strong> mask ROM nối transistor ở ô bằng <strong>1</strong>; PROM đốt cầu chì ở ô bằng <strong>0</strong> (vì PROM xuất xưởng với mọi cầu chì còn nguyên, tức mọi ô bằng 1)." }),
      ]),
      p("Điểm khó duy nhất nằm ở bước 2 và 3: đặt đúng thứ tự bit. Phần còn lại chỉ là chép bảng."),
      exampleCard("Ví dụ khởi động: mạch cộng bán phần bằng ROM", {
        given: "Mạch cộng bán phần (cộng hai bit A, B) có ngõ ra tổng S và số nhớ C<sub>out</sub>. Thiết kế bằng ROM, rồi cho biết nội dung ở địa chỉ 11.",
        steps: [
          ["Bước 1: 2 ngõ vào (A, B), 2 ngõ ra (C<sub>out</sub>, S) ⇒ n = 2, m = 2.", "Đếm theo đúng định nghĩa n, m."],
          ["Bước 2: ROM 2<sup>2</sup> × 2 = <strong>4 × 2</strong>. Quy ước: A nối A<sub>1</sub> (bit cao), B nối A<sub>0</sub>; C<sub>out</sub> ở cột trái, S ở cột phải.", "Phải chốt thứ tự trước khi điền, vì cùng một bảng đọc ngược sẽ ra mạch khác."],
          ["Bước 3: mỗi địa chỉ AB, tính A + B rồi viết thành hai bit C<sub>out</sub>S: " + HA.map((r, a) => bin(a, 2) + " → " + r).join("; ") + ".", "Phép cộng hai bit cho kết quả tối đa 10<sub>2</sub>, vừa đủ hai bit."],
          ["Bước 4: nối transistor ở các ô bằng 1 (mask ROM). Địa chỉ 11 chứa " + HA[3] + ".", "Chỉ ô bằng 1 mới có transistor."],
        ],
        result: "ROM 4 × 2, nội dung " + HA.join(", ") + "; địa chỉ 11 ⇒ C<sub>out</sub> S = <strong>" + HA[3] + "</strong>.",
        check: "1 + 1 = 2 = 10<sub>2</sub>, nên C<sub>out</sub> = 1 và S = 0. Khớp.",
        mistake: "Viết thành ROM 2 × 2 (lấy số ngõ vào làm số hàng). Số hàng là 2<sup>n</sup> = 4.",
      }),
      tryCard("Một mạch có 3 ngõ vào và 5 ngõ ra. ROM cần có kích thước nào?", "n = 3 ⇒ 2<sup>3</sup> = " + romSize(3, 5).rows + " hàng; m = 5 cột ⇒ ROM <strong>" + romSize(3, 5).rows + " × " + romSize(3, 5).cols + "</strong> (" + romSize(3, 5).bits + " bit)."),
      p("<strong>Tóm ý:</strong> đếm n, m ⇒ ROM 2<sup>n</sup> × m ⇒ điền bảng ⇒ lập trình ô 1 (mask) hoặc ô 0 (PROM)."),

      // --- 3b ---
      el("h3", { text: "Tổ hợp không dùng: ghi gì?" }),
      p("Khi ngõ vào là mã BCD 4 bit, chỉ có 10 trong 16 tổ hợp là hợp lệ (0000…1001). ROM vẫn có đủ 16 hàng, vì decoder bên trong ROM luôn chọn được cả 16 địa chỉ. Sáu hàng thừa không thể bỏ, nên ta phải ghi <em>một cái gì đó</em> vào đó. Cách làm của bài: ghi 0 (hoặc một giá trị an toàn, như tắt hết LED) và chú thích “không dùng”."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Hiểu lầm hay gặp: " }),
        el("span", { html: "ghi 0 ở hàng không dùng <em>không có nghĩa</em> là ROM tính ra kết quả “đúng” cho mã đó. Nó chỉ là giá trị chỗ trống, vì ngõ vào đó không bao giờ xảy ra nếu hệ thống hoạt động đúng. Ở bìa Karnaugh, ta có thể coi tổ hợp này là “tùy định” (X) để rút gọn thêm; ở ROM thì không được tiết kiệm hàng, nhưng ta cũng không phải suy nghĩ về chúng." }),
      ]),
      p("<strong>Tóm ý:</strong> ROM luôn có đủ 2<sup>n</sup> hàng; hàng không dùng được ghi 0 hoặc giá trị an toàn kèm chú thích."),

      // --- 3c ---
      el("h3", { text: "Mã quá 3 (Excess-3)" }),
      p("Bài toán thứ hai của bài dùng một mã mà ta chưa gặp. <strong>Mã quá 3 (Excess-3, XS-3)</strong> là mã BCD <strong>cộng thêm 3</strong> (0011<sub>2</sub>): chữ số d được mã hóa bằng 4 bit của d + 3. Ví dụ chữ số 0 ⇒ 0 + 3 = 3 ⇒ 0011."),
      tryCard("Mã quá 3 của chữ số " + XS3_DEF_TRY + " là gì?", XS3_DEF_TRY + " + 3 = " + (XS3_DEF_TRY + 3) + " ⇒ <strong>" + bin(XS3_DEF_TRY + 3, 4) + "</strong>."),
      p("<strong>Tóm ý:</strong> mã quá 3 của chữ số d là 4 bit của d + 3; chữ số hợp lệ 0…9 ứng với 0011…1100."),

      // --- 3d ---
      el("h3", { text: "Lập trình: nối ở ô 1 hay đốt ở ô 0?" }),
      p("Hai loại ROM đi cùng hai hướng ngược nhau. <strong>Mask ROM</strong> (bài 88): mặc định chưa có transistor nào; ô bằng 1 được <em>thêm</em> transistor. <strong>PROM</strong>: mặc định mọi <strong>cầu chì</strong> (fuse: dây nhỏ nối sẵn, có thể đốt đứt một lần) còn nguyên, tức mọi ô đều đọc 1; ô cần bằng 0 thì <em>đốt</em> cầu chì. Cầu chì đã đứt không nối lại được."),
      exampleCard("Ví dụ minh hoạ 1: cầu chì cần đốt cho một hàng PROM", {
        given: "PROM có 4 cột. Hàng " + PM_ROW + " phải chứa " + PM_DATA + ". Cầu chì được đánh số từ 1, trái sang phải, từng hàng một (hàng 0 có cầu chì 1 đến 4, hàng 1 có 5 đến 8, ...). Cần đốt những cầu chì nào?",
        steps: [
          ["Hàng " + PM_ROW + " bắt đầu ở cầu chì số " + (PM_ROW * 4 + 1) + " (đã có " + PM_ROW + " hàng × 4 = " + PM_ROW * 4 + " cầu chì phía trước).", "Mỗi hàng đứng trước chiếm đủ số cột."],
          ["Hàng này gồm các cầu chì " + [0, 1, 2, 3].map((c) => fuseIndex(PM_ROW, c, 4)).join(", ") + ", ứng với các bit " + PM_DATA.split("").join(", ") + " (từ trái sang phải).", "Số cầu chì tăng đúng theo thứ tự cột."],
          ["PROM mới đọc 1 ở mọi ô, nên chỉ cần đốt ở ô cần bằng <strong>0</strong>: bit thứ 2 và thứ 4 ⇒ cầu chì " + PM_BLOWN.join(" và ") + ".", "Ô cần 1 thì giữ nguyên cầu chì; đốt nhầm không sửa lại được."],
        ],
        result: "Đốt cầu chì <strong>" + PM_BLOWN.join(", ") + "</strong>; giữ " + (PM_ROW * 4 + 1) + " và " + (PM_ROW * 4 + 3) + ".",
        check: "Sau khi đốt, hàng đọc ra: cầu chì " + (PM_ROW * 4 + 1) + " còn = 1, " + PM_BLOWN[0] + " đứt = 0, " + (PM_ROW * 4 + 3) + " còn = 1, " + PM_BLOWN[1] + " đứt = 0 ⇒ " + PM_DATA + ". Đúng.",
        mistake: "Đốt cầu chì ở ô bằng 1 (nhầm với mask ROM nối ở ô 1). PROM làm ngược: đốt ở ô 0.",
      }),
      tryCard("Hàng 1 của một PROM 4 cột phải chứa 0110. Đốt cầu chì số mấy?", "Hàng 1 có cầu chì 5, 6, 7, 8. Cần 0 ở bit 1 và bit 4 ⇒ đốt <strong>" + fusesToBlow([0b0110], 4).map((n) => n + 4).join(" và ") + "</strong>."),
      p("<strong>Tóm ý:</strong> mask ROM nối ô 1; PROM đốt ô 0. Chi tiết về cách đốt và xóa sẽ học ở bài ROM lập trình được."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const faRows = FA.map((r, a) => [bin(a, 3), r[0], r[1]]);
  const xs3Rows = XS3.map((r, a) => [bin(a, 4), a <= 9 ? r : r + " <span class='small'>(không dùng)</span>"]);
  const caRows = CA.map((r, a) => [a <= 9 ? String(a) : "—", bin(a, 4), r + (a > 9 ? " <span class='small'>(không dùng)</span>" : ""), hex(parseInt(r, 2), 2)]);
  const cubeRows = CUBE.map((r, x) => [x, x ** 3, r, CUBE_ROW_BLOWN(x).join(", ")]);
  const cubeRanges = CUBE_BLOWN.length;
  container.appendChild(
    section(
      "Ví dụ từng bước: bốn mạch và một bài chọn kích thước",
      p("Mỗi ví dụ đi đúng 4 bước của quy trình. Hãy tự điền vài hàng trước khi mở bảng."),

      // VD1
      el("h3", { text: "Ví dụ 2: bộ cộng toàn phần" }),
      p("Nhắc lại từ bài 32: bộ cộng toàn phần cộng ba bit A, B, C<sub>in</sub> (C<sub>in</sub>: số nhớ vào), cho tổng S = A ⊕ B ⊕ C<sub>in</sub> và số nhớ ra C<sub>out</sub> = 1 khi có ít nhất hai ngõ vào bằng 1."),
      exampleCard("Ví dụ minh hoạ 2: ROM 8 × 2 cho bộ cộng toàn phần", {
        given: "Thiết kế bộ cộng toàn phần bằng ROM. Kiểm tra địa chỉ " + bin(FA_ADDR, 3) + ".",
        steps: [
          ["Bước 1: 3 ngõ vào (A, B, C<sub>in</sub>), 2 ngõ ra (C<sub>out</sub>, S).", "Đếm đúng ngõ vào và ngõ ra của bảng chân trị bài 32."],
          ["Bước 2: ROM 2<sup>3</sup> × 2 = <strong>8 × 2</strong>. Nối A → A<sub>2</sub>, B → A<sub>1</sub>, C<sub>in</sub> → A<sub>0</sub>. Dữ liệu: D<sub>1</sub> = C<sub>out</sub>, D<sub>0</sub> = S.", "Thứ tự A B C<sub>in</sub> trùng thứ tự cột của bảng chân trị nên địa chỉ đọc như số nhị phân từ trái sang phải."],
          ["Bước 3: với mỗi địa chỉ, đếm số bit 1 của A B C<sub>in</sub>, rồi viết số đó thành hai bit C<sub>out</sub>S (xem bảng dưới).", "Tổng ba bit nhỏ hơn hoặc bằng 3 = 11<sub>2</sub>, nên hai cột là đủ."],
          ["Bước 4: nối transistor ở các ô bằng 1: tổng cộng " + FA_ONES + " ô.", "Mask ROM nối ở ô 1."],
          ["Kiểm tra địa chỉ " + bin(FA_ADDR, 3) + ": A = 0, B = 1, C<sub>in</sub> = 1 ⇒ 0 + 1 + 1 = 2 = 10<sub>2</sub> ⇒ C<sub>out</sub> = 1, S = 0; bảng ghi " + FA[FA_ADDR] + ".", "Đây là hàng có hai bit 1, nên số nhớ ra là 1."],
        ],
        result: "ROM 8 × 2, nội dung " + FA.join(", ") + ". Địa chỉ " + bin(FA_ADDR, 3) + " chứa C<sub>out</sub> S = <strong>" + FA[FA_ADDR] + "</strong>.",
        check: "Cột C<sub>out</sub> có 1 ở các địa chỉ 011, 101, 110, 111 (ít nhất hai bit 1); cột S có 1 ở 001, 010, 100, 111 (số lẻ bit 1). Hai quy tắc này khớp bảng.",
        mistake: "Đảo thứ tự cột và ghi S rồi mới đến C<sub>out</sub>. Nếu quy ước C<sub>out</sub> bên trái thì hàng 011 phải là 10.",
      }),
      tableCard(["A B C<sub>in</sub>", "C<sub>out</sub>", "S"], faRows),
      tryCard("Địa chỉ " + bin(FA_TRY, 3) + " chứa gì? Hãy đếm số bit 1 trước.", "A = 1, B = 0, C<sub>in</sub> = 1 ⇒ hai bit 1 ⇒ 10<sub>2</sub> ⇒ C<sub>out</sub> S = <strong>" + FA[FA_TRY] + "</strong>."),

      // VD2
      el("h3", { text: "Ví dụ 3: BCD → mã quá 3" }),
      exampleCard("Ví dụ minh hoạ 3: ROM 16 × 4 đổi BCD sang mã quá 3", {
        given: "Ngõ vào là mã BCD 4 bit, ngõ ra là mã quá 3 của cùng chữ số. Thiết kế bằng ROM và đọc địa chỉ " + bin(XS3_ADDR, 4) + ".",
        steps: [
          ["Bước 1: 4 ngõ vào (B<sub>3</sub>B<sub>2</sub>B<sub>1</sub>B<sub>0</sub>), 4 ngõ ra (D<sub>3</sub>D<sub>2</sub>D<sub>1</sub>D<sub>0</sub>).", "Cả hai đều 4 bit."],
          ["Bước 2: ROM 2<sup>4</sup> × 4 = <strong>16 × 4</strong>; B<sub>0</sub> → A<sub>0</sub>, …, B<sub>3</sub> → A<sub>3</sub>.", "Địa chỉ chính là giá trị BCD của chữ số."],
          ["Bước 3: địa chỉ 0 đến 9: ghi d + 3 bằng 4 bit; địa chỉ 10 đến 15 ghi 0000 và chú thích “không dùng”.", "BCD không bao giờ tạo ra 1010…1111."],
          ["Kiểm tra địa chỉ " + bin(XS3_ADDR, 4) + " (chữ số " + XS3_ADDR + "): " + XS3_ADDR + " + 3 = " + (XS3_ADDR + 3) + " = " + XS3[XS3_ADDR] + ".", "Bảng tra khớp phép cộng 3."],
        ],
        result: "ROM 16 × 4, địa chỉ " + bin(XS3_ADDR, 4) + " chứa <strong>" + XS3[XS3_ADDR] + "</strong>; 6 hàng cuối là 0000 (không dùng).",
        check: "Chữ số 9 cho 12 = 1100, hàng lớn nhất của mã hợp lệ; chữ số 0 cho 3 = 0011. Mã quá 3 hợp lệ nằm trong khoảng 0011…1100.",
        mistake: "Cho rằng hàng 1010…1111 phải chứa d + 3 tính tiếp. Đó là mã BCD không hợp lệ; chỉ cần một giá trị chỗ trống.",
      }),
      tableCard(["Địa chỉ B<sub>3</sub>B<sub>2</sub>B<sub>1</sub>B<sub>0</sub>", "D<sub>3</sub>D<sub>2</sub>D<sub>1</sub>D<sub>0</sub>"], xs3Rows),
      tryCard("Địa chỉ " + bin(XS3_TRY, 4) + " chứa gì? (Gợi ý: đổi địa chỉ sang chữ số rồi cộng 3.)", bin(XS3_TRY, 4) + " là chữ số " + XS3_TRY + "; " + XS3_TRY + " + 3 = " + (XS3_TRY + 3) + " ⇒ <strong>" + XS3[XS3_TRY] + "</strong>."),

      // VD3
      el("h3", { text: "Ví dụ 4: BCD → LED 7 đoạn anode chung" }),
      p("Nhắc lại bài 24: LED 7 đoạn <strong>anode chung</strong> sáng đoạn nào khi ngõ ra của đoạn đó bằng <strong>0</strong>. Dùng cùng tên đoạn a…g với bài 24. Dữ liệu viết theo thứ tự a b c d e f g (cột trái là đoạn a)."),
      exampleCard("Ví dụ minh hoạ 4: ROM 16 × 7 giải mã LED 7 đoạn anode chung", {
        given: "Thiết kế bộ giải mã BCD → LED 7 đoạn anode chung bằng ROM. Lập hàng cho chữ số " + CA_ADDR + " và kiểm tra bằng cách vẽ LED.",
        steps: [
          ["Bước 1: 4 ngõ vào (BCD), 7 ngõ ra (a…g).", "Mỗi đoạn LED là một ngõ ra."],
          ["Bước 2: ROM 2<sup>4</sup> × 7 = <strong>16 × 7</strong> (" + 16 * 7 + " bit); BCD → A<sub>3</sub>…A<sub>0</sub>, cột trái = a, cột phải = g.", "Ba bước đầu giống hai ví dụ trước, chỉ khác bề rộng dữ liệu."],
          ["Bước 3: chữ số " + CA_ADDR + " sáng các đoạn " + lit(CA[CA_ADDR]).join(", ") + ", còn lại tắt. Trước tiên viết mã “đoạn sáng = 1”: " + SEG_NAMES.map((n) => digitSegments(CA_ADDR)[n]).join("") + ".", "Đây là mã cathode chung ở bài 24."],
          ["Anode chung nên <strong>đảo từng bit</strong> (sáng = 0, tắt = 1): " + CA[CA_ADDR] + " = 0x" + hex(parseInt(CA[CA_ADDR], 2), 2) + ".", "Bước đảo mức này rất dễ quên."],
          ["Địa chỉ 10…15: ghi " + CA[10] + " (tắt hết, giá trị an toàn).", "Không muốn LED hiện số vô nghĩa khi mã sai."],
        ],
        result: "Hàng " + bin(CA_ADDR, 4) + " = <strong>" + CA[CA_ADDR] + "</strong> (0x" + hex(parseInt(CA[CA_ADDR], 2), 2) + "), sáng các đoạn " + lit(CA[CA_ADDR]).join(", ") + ".",
        check: "Mã này là đảo từng bit của mã cathode chung ở bài 24; 7 cột có đúng " + lit(CA[CA_ADDR]).length + " bit 0, tương ứng " + lit(CA[CA_ADDR]).length + " đoạn sáng. Bảng đầy đủ ở dưới; chữ số 8 là 0000000 (sáng cả 7 đoạn).",
        mistake: "Quên đảo mức: ghi mã cathode chung vào ROM nối với LED anode chung, LED sẽ hiện đoạn ngược (đoạn nên sáng thì tắt).",
      }),
      el("div", { style: { margin: "6px 0", textAlign: "center" } }, [
        el("div", { class: "small", style: { fontWeight: "600" }, text: "Hình LED cho hàng 0001 (đoạn sáng khi bit = 0):" }),
        el("div", { style: { display: "inline-block" } }, [sevenSegSVG(segObj(CA[CA_ADDR]), { showLabels: true, size: 0.8 })]),
      ]),
      tableCard(["Chữ số", "Địa chỉ", "a b c d e f g", "Hex (a = MSB)"], caRows),
      tryCard("Chữ số " + CA_TRY7 + " sáng đoạn a, b, c. Mã a…g cho LED anode chung là gì?", "Đoạn sáng = 0, tắt = 1: a, b, c = 0 và d, e, f, g = 1 ⇒ <strong>" + CA[CA_TRY7] + "</strong>."),
      tryCard("Chữ số " + CA_TRY + " sáng đoạn " + lit(CA[CA_TRY]).join(", ") + ". Mã a…g anode chung là gì?", "Các đoạn sáng nhận 0, còn lại 1 ⇒ <strong>" + CA[CA_TRY] + "</strong>."),

      // VD4
      el("h3", { text: "Ví dụ 5: PROM tạo X³" }),
      p("Bài toán cuối dùng PROM: với X = 0…7 (3 bit địa chỉ), ROM phải cho X<sup>3</sup>. Giá trị lớn nhất là 7<sup>3</sup> = " + 7 ** 3 + ". Vì 2<sup>8</sup> = 256 &lt; " + 7 ** 3 + " ≤ 2<sup>9</sup> − 1 = 511 nên cần <strong>9 bit</strong> (2<sup>8</sup>…2<sup>0</sup>), không phải 8."),
      exampleCard("Ví dụ minh hoạ 5: PROM 8 × 9 chứa X<sup>3</sup>", {
        given: "Cầu chì đánh số 1…72, trái sang phải, từng hàng một; cột trái nhất là bit 2<sup>8</sup>. Với hàng X = " + CUBE_X + ", cần đốt cầu chì nào?",
        steps: [
          ["Kích thước: 3 ngõ vào ⇒ 8 hàng; 9 bit ra ⇒ PROM <strong>8 × 9</strong> = 72 cầu chì.", "Đếm n = 3, m = 9."],
          ["X = " + CUBE_X + " ⇒ X<sup>3</sup> = " + CUBE_X ** 3 + " = " + CUBE[CUBE_X] + " (9 bit).", "Đổi sang nhị phân và đệm số 0 cho đủ 9 bit."],
          ["Hàng " + CUBE_X + " bắt đầu ở cầu chì " + (9 * CUBE_X + 1) + " (đã có " + CUBE_X + " hàng × 9 = " + 9 * CUBE_X + " cầu chì trước đó); công thức: cầu chì của bit b ở hàng X là <strong>9X + (8 − b) + 1</strong>.", "Cột 2<sup>8</sup> là cầu chì đầu tiên của hàng, mỗi cột sang phải tăng thêm 1."],
          ["Các bit 0 của " + CUBE[CUBE_X] + " nằm ở 2<sup>8</sup>, 2<sup>7</sup>, 2<sup>6</sup>, 2<sup>5</sup> và 2<sup>2</sup> ⇒ cầu chì " + CUBE_ROW_BLOWN(CUBE_X).join(", ") + ".", "PROM đốt ở ô 0. Bốn ô 1 (2<sup>4</sup>, 2<sup>3</sup>, 2<sup>1</sup>, 2<sup>0</sup>) giữ nguyên."],
        ],
        result: "Hàng X = " + CUBE_X + " đốt <strong>" + CUBE_ROW_BLOWN(CUBE_X).join(", ") + "</strong> (" + CUBE_ROW_BLOWN(CUBE_X).length + " cầu chì), giữ " + CUBE_ROW_ONES(CUBE_X) + ".",
        check: "Số cầu chì đốt + số cầu chì giữ = " + CUBE_ROW_BLOWN(CUBE_X).length + " + " + CUBE_ROW_ONES(CUBE_X) + " = 9, đủ một hàng. Số giữ bằng số bit 1 của " + CUBE_X ** 3 + " (" + CUBE[CUBE_X] + ").",
        mistake: "Dùng 8 bit ra (đủ cho đến 255): X = 7 cho 343 bị cắt mất bit cao. Hoặc đốt ở các ô bằng 1.",
      }),
      tableCard(["X", "X<sup>3</sup>", "Nhị phân 2<sup>8</sup>…2<sup>0</sup>", "Cầu chì cần đốt (bit 0)"], cubeRows),
      p("Cả bảng: đốt <strong>" + cubeRanges + "</strong> cầu chì, giữ lại <strong>" + CUBE_KEPT + "</strong>; số cầu chì giữ bằng tổng số bit 1 của 8 giá trị (0, 1, 8, 27, 64, 125, 216, 343)."),
      tryCard("Nếu đổi sang PROM 8 × 6 chứa X<sup>2</sup>, hàng X = " + SQ_X + " (" + SQ_X * SQ_X + " = " + SQ_BITS + ") cần đốt cầu chì số mấy? (Mỗi hàng có 6 cầu chì.)", "Hàng " + SQ_X + " bắt đầu ở cầu chì " + (6 * SQ_X + 1) + ". Các bit 0 là bit thứ 1, 4, 5 từ trái ⇒ cầu chì <strong>" + SQ_BLOWN.join(", ") + "</strong>."),

      // VD5
      el("h3", { text: "Ví dụ 6: chọn kích thước ROM cho bộ nhân" }),
      exampleCard("Ví dụ minh hoạ 6: ROM cho bộ nhân 4 bit × 4 bit", {
        given: "Bộ nhân nhận hai số 4 bit và cho tích. ROM cần kích thước nào?",
        steps: [
          ["Số ngõ vào: 4 + 4 = 8 bit (cả hai số đều là địa chỉ) ⇒ " + MUL4.rows + " hàng.", "Tích phụ thuộc cả hai số nên chúng phải cùng nằm trong địa chỉ."],
          ["Tích lớn nhất: 15 × 15 = 225 &lt; 256 = 2<sup>8</sup> ⇒ 8 bit ra.", "225 viết được trong 8 bit; 7 bit chỉ chứa đến 127."],
          ["ROM <strong>" + MUL4.rows + " × " + MUL4.cols + "</strong> = " + MUL4.bits + " bit.", "Hàng × cột."],
        ],
        result: "ROM " + MUL4.rows + " × " + MUL4.cols + ", " + MUL4.bits + " bit.",
        check: "225 = 11100001<sub>2</sub> có đúng 8 bit; hai số 4 bit tạo 16 × 16 = 256 cặp = số hàng.",
        mistake: "Dùng 4 bit địa chỉ vì “hai số 4 bit”. Phải cộng độ rộng các ngõ vào.",
      }),
      tryCard("Bộ nhân 3 bit × 3 bit cần ROM nào? Và nếu là 8 bit × 8 bit?", "3 × 3: 6 ngõ vào ⇒ " + MUL3.rows + " hàng; tích lớn nhất 7 × 7 = 49 &lt; 64 ⇒ 6 bit ra ⇒ <strong>" + MUL3.rows + " × " + MUL3.cols + "</strong> (" + MUL3.bits + " bit). 8 × 8: 16 ngõ vào ⇒ <strong>" + MUL8.rows + " × " + MUL8.cols + "</strong> = " + MUL8.bits + " bit (1 Mbit): thêm ngõ vào làm bảng phình rất nhanh."),
      p("<strong>Tóm ý:</strong> mỗi bài toán đều giải bằng 4 bước; sai sót thường nằm ở số bit ra, thứ tự bit và mức logic của LED."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  const panel = el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px", textAlign: "center" } });
  function drawPanel(info) {
    clear(panel);
    const addrBits = Math.round(Math.log2(info.data.length));
    const head = "Địa chỉ " + bin(info.addr, addrBits) + " (" + info.addr + ") đang chọn hàng chứa <strong class='mono'>" + info.bits.join("") + "</strong>";
    panel.appendChild(el("div", { class: "small", html: head }));
    if (info.bits.length === 7) {
      // Common anode: a segment is lit when its bit is 0.
      const seg = Object.fromEntries(SEG_NAMES.map((n, i) => [n, info.bits[i] === 0 ? 1 : 0]));
      panel.appendChild(el("div", { style: { display: "inline-block", marginTop: "6px" } }, [sevenSegSVG(seg, { showLabels: true, size: 0.7 })]));
      panel.appendChild(el("div", { class: "small text-2", html: "LED anode chung: bit 0 = đoạn sáng, bit 1 = đoạn tắt." }));
    } else {
      panel.appendChild(el("div", { class: "small text-2", html: "Giá trị ngõ ra hiểu như số nhị phân: <strong>" + parseInt(info.bits.join(""), 2) + "</strong> (thập phân)." }));
    }
  }
  container.appendChild(
    section(
      "Minh họa tương tác: tự lập trình ROM và PROM",
      el("h3", { text: "A. Bộ thiết kế ROM" }),
      p("<strong>Cách dùng:</strong> (1) chọn một bài toán; (2) bấm vào ô để nối (1) hoặc bỏ (0) transistor, đặt <em>từng hàng</em> theo bảng chân trị bạn đã lập; (3) bấm <strong>Kiểm tra</strong>: hàng sai tô đỏ. Chọn địa chỉ để thấy dữ liệu ra; với bài LED 7 đoạn, hình LED hiện ngay bên dưới."),
      p("<strong>Hãy dự đoán trước:</strong> tự điền cả bảng trên giấy, rồi mới bấm ô. Nút “Hiện bảng đích” chỉ dùng khi bạn đã thử xong."),
      romGridWidget({
        hideTarget: true,
        onChange: drawPanel,
        presets: [
          { label: "Cộng toàn phần (8 × 2)", rows: 8, cols: 2, data: null, target: romFromFn(8, 2, (a) => parseInt(FA[a], 2)), colLabels: FA_LABELS },
          { label: "BCD → quá 3 (16 × 4)", rows: 16, cols: 4, data: null, target: romFromFn(16, 4, (a) => parseInt(XS3[a], 2)), colLabels: XS3_LABELS },
          { label: "BCD → 7 đoạn CA (16 × 7)", rows: 16, cols: 7, data: null, target: romFromFn(16, 7, (a) => parseInt(CA[a], 2)), colLabels: SEG_LABELS },
        ],
      }),
      panel,
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Gợi ý thí nghiệm: " }),
        el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px", margin: "4px 0 0" } }, [
          el("li", { html: "Bài LED: nối ô theo mã <em>cathode chung</em> (đoạn sáng = 1) rồi chọn địa chỉ. Hình LED hiện gì? Đó chính là lỗi quên đảo mức." }),
          el("li", { html: "Bài cộng toàn phần: kiểm tra cột C<sub>out</sub> có 1 đúng ở những địa chỉ có ít nhất hai bit 1 không." }),
          el("li", { html: "Bài quá 3: để 6 hàng cuối trống rồi bấm Kiểm tra. Chúng có bị tô đỏ không? Vì sao?" }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> mask ROM: điền bảng bằng cách nối ô 1; sai một ô là sai cả hàng."),

      el("h3", { text: "B. Đốt cầu chì PROM tạo X³" }),
      p("PROM 8 × 9 xuất xưởng với mọi cầu chì còn nguyên (mọi ô bằng 1). Bấm vào ô để <strong>đốt</strong> thành 0 (không quay lại được; nếu lỡ tay hãy bấm “Làm lại chip mới”). Số nhỏ trong ô là số cầu chì. Mục tiêu: nhận được X<sup>3</sup> ở mọi hàng, với đúng 49 cầu chì đốt."),
      romGridWidget({
        mode: "fuse",
        rows: 8,
        cols: 9,
        target: CUBE_DATA,
        hideTarget: true,
        colLabels: CUBE_LABELS,
        rowLabel: (r) => "X = " + r + " (" + bin(r, 3) + ")",
      }),
      p("<strong>Tóm ý:</strong> PROM chỉ đốt ô 0; đốt nhầm một ô 1 là hỏng chip, không sửa được."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("rom-logic-design", [
      {
        prompt: "Mạch có 4 ngõ vào và 7 ngõ ra cần ROM kích thước:",
        options: [{ label: "4 × 7" }, { label: "16 × 7" }, { label: "7 × 16" }, { label: "128 × 4" }],
        answer: 1,
        hint: "Ngõ vào là địa chỉ: hãy đếm số địa chỉ 4 bit tạo ra.",
        explanation: "4 ngõ vào ⇒ 2<sup>4</sup> = 16 hàng; 7 ngõ ra ⇒ 7 cột: ROM 16 × 7. Phương án 4 × 7 lấy số ngõ vào làm số hàng; 128 × 4 đã đảo vai trò.",
      },
      {
        prompt: "Trong ROM BCD → quá 3, địa chỉ 0111 chứa:",
        options: [{ label: "0111" }, { label: XS3[7] }, { label: "1001" }, { label: "0100" }],
        answer: 1,
        hint: "0111 là chữ số 7. Mã quá 3 của nó là bao nhiêu?",
        explanation: "7 + 3 = 10 = 1010. Đáp án 0111 chính là địa chỉ (quên cộng 3).",
      },
      {
        prompt: "Với LED anode chung, chữ số 1 (đoạn b, c sáng) có mã a…g là:",
        options: [{ label: "0110000" }, { label: CA[1] }, { label: "1111001" }, { label: "0000110" }],
        answer: 1,
        hint: "Anode chung: đoạn sáng = 0. Đoạn nào sáng trong chữ số 1?",
        explanation: "b, c sáng ⇒ hai bit đó = 0, các bit còn lại = 1: a b c d e f g = 1001111. 0110000 là mã cathode chung (chưa đảo mức).",
      },
      {
        prompt: "PROM 8 × 9 tạo X<sup>3</sup>: hàng X = 2 cần <strong>giữ lại</strong> mấy cầu chì?",
        options: [{ label: String(CUBE_ROW_ONES(2)) }, { label: "2" }, { label: "8" }, { label: "9" }],
        answer: 0,
        hint: "Cầu chì giữ lại là ô bằng 1. 8 viết nhị phân 9 bit là gì?",
        explanation: "X<sup>3</sup> = 8 = " + CUBE[2] + " chỉ có một bit 1 ⇒ giữ 1 cầu chì, đốt " + CUBE_ROW_BLOWN(2).length + " cầu chì còn lại.",
      },
      {
        prompt: "Muốn lập trình PROM để ô lưu giá trị 0, ta phải:",
        options: [{ label: "Đốt cầu chì ở ô đó" }, { label: "Nối thêm transistor ở ô đó" }, { label: "Đốt cầu chì ở ô lưu 1" }, { label: "Không làm gì" }],
        answer: 0,
        hint: "PROM mới có mọi ô bằng mấy?",
        explanation: "PROM mới đọc 1 ở mọi ô (cầu chì còn nguyên), nên muốn có 0 phải đốt cầu chì. “Nối transistor ở ô 1” là cách của mask ROM.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Hãy tự làm trước, mở gợi ý khi cần, và chỉ mở đáp án để kiểm tra."),
      exercise(
        "Bài 1 (dễ): đọc ROM cộng toàn phần",
        "Ở ROM cộng toàn phần (địa chỉ A B C<sub>in</sub>), địa chỉ 110 chứa gì?",
        ["Đếm số bit 1 của 110.", "Viết số đó thành hai bit C<sub>out</sub>S."],
        "110 có hai bit 1 ⇒ 1 + 1 + 0 = 10<sub>2</sub> ⇒ C<sub>out</sub> = <strong>" + FA[0b110][0] + "</strong>, S = <strong>" + FA[0b110][1] + "</strong>.",
      ),
      exercise(
        "Bài 2 (vừa): ROM so sánh hai số 2 bit",
        "Thiết kế ROM so sánh hai số 2 bit A<sub>1</sub>A<sub>0</sub> và B<sub>1</sub>B<sub>0</sub> với ba ngõ ra G (A &gt; B), E (A = B), L (A &lt; B), liên hệ bài 28. Kích thước ROM? Địa chỉ (A<sub>1</sub>A<sub>0</sub>B<sub>1</sub>B<sub>0</sub>) = 1001 và 0111 chứa gì?",
        ["Có bao nhiêu ngõ vào? Mỗi số 2 bit đóng góp mấy bit địa chỉ?", "Tách địa chỉ thành hai nửa: nửa trái là A, nửa phải là B, rồi so sánh."],
        "4 ngõ vào, 3 ngõ ra ⇒ ROM <strong>16 × 3</strong>. Địa chỉ 1001: A = 10 (2), B = 01 (1) ⇒ A &gt; B ⇒ G E L = <strong>" + CMP(2, 1) + "</strong>. Địa chỉ 0111: A = 01 (1), B = 11 (3) ⇒ A &lt; B ⇒ G E L = <strong>" + CMP(1, 3) + "</strong>.",
      ),
      exercise(
        "Bài 3 (khó): ROM bình phương cho X 4 bit",
        "Thiết kế ROM tính X<sup>2</sup> với X = 0…15. Kích thước? Ghi nội dung tại địa chỉ " + bin(EX3[0], 4) + " và " + bin(EX3[1], 4) + ".",
        ["15<sup>2</sup> = 225 cần mấy bit?", "Số bit ra tính theo giá trị lớn nhất, không theo số bit vào.", "Với địa chỉ " + bin(EX3[0], 4) + " = " + EX3[0] + ", tính " + EX3[0] + "<sup>2</sup> rồi đổi sang nhị phân 8 bit."],
        "225 &lt; 256 nên 8 bit ra; ROM <strong>16 × 8</strong>. Địa chỉ " + bin(EX3[0], 4) + " (X = " + EX3[0] + ") ⇒ " + EX3[0] ** 2 + " = <strong>" + bin(EX3[0] ** 2, 8).replace(/(\d{4})(\d{4})/, "$1 $2") + "</strong>. Địa chỉ " + bin(EX3[1], 4) + " (X = " + EX3[1] + ") ⇒ " + EX3[1] ** 2 + " = <strong>" + bin(EX3[1] ** 2, 8).replace(/(\d{4})(\d{4})/, "$1 $2") + "</strong>.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời): cổng logic hay ROM?",
        "So sánh thiết kế bộ giải mã 7 đoạn bằng cổng logic (bài 24) và bằng ROM: ưu và nhược của mỗi cách. Hãy giải thích bằng lời của bạn.",
        ["Muốn đổi hình chữ số 6, cách nào sửa dễ hơn?", "So sánh số cổng với số bit ROM, và xét 6 hàng không dùng."],
        "ROM: không cần rút gọn, thiết kế nhanh và ít sai, muốn đổi hình chữ số chỉ đổi nội dung một hàng; nhưng luôn tốn đủ 2<sup>n</sup> hàng, kể cả 6 hàng không dùng (10…15). Cổng logic: sau rút gọn có thể nhỏ và nhanh hơn với hàm đơn giản, không lãng phí hàng không dùng; nhưng mỗi lần đổi bảng phải rút gọn và vẽ lại mạch.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>Bốn bước:</strong> đếm n, m ⇒ chọn ROM 2<sup>n</sup> × m (ghi rõ bit nào nối A<sub>0</sub>) ⇒ lập bảng nội dung ⇒ lập trình.",
        "<strong>Tổ hợp không dùng:</strong> ROM vẫn có đủ hàng; ghi 0 hoặc giá trị an toàn và chú thích “không dùng”.",
        "<strong>Lập trình:</strong> mask ROM nối ô 1; PROM đốt cầu chì ở ô 0.",
        "<strong>Hay sai:</strong> quên đảo mức cho LED anode chung; thiếu bit ngõ ra (X<sup>3</sup> cần 9 bit); đảo thứ tự bit.",
        "Bài kế tiếp: bên trong ROM thật không phải một decoder khổng lồ mà là ma trận được tổ chức vuông với giải mã hàng và giải mã cột.",
      ]),
    ),
  );
}

// ============================================================================
// Static pieces (same style as lesson 88)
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
function tableCard(head, rows, { wide = false } = {}) {
  return el("div", { style: { overflowX: "auto", margin: "8px 0" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: wide ? "100%" : "auto", minWidth: "240px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c) => el("td", {
        class: wide ? "" : "mono",
        style: { textAlign: wide ? "left" : "center" },
        html: String(c),
      }))))),
    ]),
  ]);
}
