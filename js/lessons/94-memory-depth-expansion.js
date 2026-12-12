// Lesson 94: Mở rộng dung lượng và giải mã địa chỉ (C12-L15).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import {
  bankExpansionWidget, expansionPlan, memoryMap, locateAddress, chipSelects, decodeLow,
  formatWords, hex, bin, sig,
} from "../utils/memory.js";

export default {
  id: "memory-depth-expansion",
  order: 94,
  title: "Mở rộng dung lượng và giải mã địa chỉ",
  subtitle: "Thêm bit địa chỉ cao, dùng cổng NOT hoặc decoder để chọn chip nào được làm việc.",
  objective:
    "Ghép chip để tăng số ô (giữ độ rộng); xác định bit địa chỉ thêm và cách nối chúng vào chân chọn chip qua cổng NOT hoặc decoder; lập bản đồ bộ nhớ (dải địa chỉ của từng chip); xác định chip và địa chỉ trong chip cho một địa chỉ bất kỳ; kết hợp mở rộng độ rộng và mở rộng dung lượng.",
  render,
};

// ---------------------------------------------------------------------------
// Data of the lesson. Every number shown in text/tables is computed here.
// ---------------------------------------------------------------------------
const H = (n, d = 0) => "0x" + hex(n, d);
// Group a binary string in blocks of 4 from the right: "1011001" -> "101 1001".
const grp = (s) => s.replace(/(?=(?:.{4})+$)/g, " ").trim();
// Show an address split into the "high | low" parts: high bits choose the chip, low bits go inside the chip.
function splitText(addr, plan) {
  const hi = plan.totalLines - plan.chipLines;
  const b = bin(addr, plan.totalLines);
  return `<span class="mono"><strong>${b.slice(0, hi)}</strong> | ${grp(b.slice(hi))}</span>`;
}
const CS = sig("CS", true);
const E0 = sig("E", true, 0);
const E1 = sig("E", true, 1);

// Example 1: two SRAM 512K x 4 -> 1M x 4.
const K512 = 512 * 1024;
const P1 = expansionPlan(K512, 4, 2 * K512, 4);
const MAP1 = memoryMap(K512, 2);
const A1 = 0xb3c5a;
const L1 = locateAddress(A1, K512, 2);
const A1_TRY = [0x7ffff, 0x80000];
const L1_TRY = A1_TRY.map((a) => locateAddress(a, K512, 2));

// Example 2: four 2K x 8 -> 8K x 8.
const P2 = expansionPlan(2048, 8, 8192, 8);
const MAP2 = memoryMap(2048, 4);
const A2 = [0x1a3c, 0x0c50];
const L2 = A2.map((a) => locateAddress(a, 2048, 4));
const A2_EDGE = [0x07ff, 0x0800, 0x1000];
const L2_EDGE = A2_EDGE.map((a) => locateAddress(a, 2048, 4));
const A2_TRY = 0x1e00;
const L2_TRY = locateAddress(A2_TRY, 2048, 4);

// Example 3: 16K x 4 -> 32K x 8.
const P3 = expansionPlan(16384, 4, 32768, 8);
const MAP3 = memoryMap(16384, 2);
const A3 = 0x5abc;
const L3 = locateAddress(A3, 16384, 2);
const A3_TRY = 0x2345;
const L3_TRY = locateAddress(A3_TRY, 16384, 2);

// Example 4: 64K x 1 -> 256K x 4.
const P4 = expansionPlan(65536, 1, 262144, 4);
const MAP4 = memoryMap(65536, 4);
const A4 = 0x2c0de;
const L4 = locateAddress(A4, 65536, 4);
const A4_TRY = 0x3ffff;
const L4_TRY = locateAddress(A4_TRY, 65536, 4);

// Quiz / exercise data.
const QZ_ADDR = 0x1234;
const QZ_L = locateAddress(QZ_ADDR, 2048, 4);
const EX1 = expansionPlan(1024, 8, 4096, 8);
const EX1_MAP = memoryMap(1024, 4);
const EX1_ADDR = 0x9a7;
const EX1_L = locateAddress(EX1_ADDR, 1024, 4);
const EX3 = expansionPlan(8192, 4, 32768, 8);
const EX3_MAP = memoryMap(8192, 4);

const WIDGET_CONFIGS = [
  { chipWords: K512, chipWidth: 4, rows: 2, cols: 1, label: "2 chip 512K × 4 → 1M × 4" },
  { chipWords: 2048, chipWidth: 8, rows: 4, cols: 1, label: "4 chip 2K × 8 → 8K × 8" },
  { chipWords: 16384, chipWidth: 4, rows: 2, cols: 2, label: "4 chip 16K × 4 → 32K × 8" },
  { chipWords: 65536, chipWidth: 1, rows: 4, cols: 4, label: "16 chip 64K × 1 → 256K × 4" },
];

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Tính</strong> số đường địa chỉ cần thêm và số chip cần dùng khi ghép chip để tăng số ô nhớ." }),
        el("li", { html: "<strong>Nối</strong> các bit địa chỉ thấp chung cho mọi chip, và các bit địa chỉ cao vào cổng NOT hoặc decoder để chọn chip (" + CS + " hoặc " + E0 + ")." }),
        el("li", { html: "<strong>Lập</strong> bản đồ bộ nhớ (dải địa chỉ hex của từng chip) và <strong>tìm</strong> chip cùng địa chỉ trong chip cho một địa chỉ bất kỳ." }),
        el("li", { html: "<strong>Kết hợp</strong> mở rộng độ rộng (bài 93) với mở rộng dung lượng, và <strong>giải thích</strong> vì sao bus dữ liệu của các hàng chip được nối chung." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại: mở rộng độ rộng từ ở bài 93, ngõ ra ba trạng thái và chân chọn chip ở bài 83, decoder 2 → 4 có ngõ ra tích cực mức thấp ở bài 23, và số hex ở bài về hệ cơ số.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: thêm chữ số “tầng” vào số phòng",
      p("Một tòa nhà có <strong>2 tầng</strong>, mỗi tầng 100 phòng đánh số <span class='mono'>00</span> đến <span class='mono'>99</span>. Nếu chỉ nói “phòng 42” thì bạn không biết đó là phòng 42 ở tầng nào. Cách sửa rất tự nhiên: thêm <strong>một chữ số đứng trước</strong> để chỉ tầng. Phòng <span class='mono'>042</span> là tầng 0, phòng <span class='mono'>142</span> là tầng 1. Tòa nhà giờ có 200 phòng và mỗi số phòng dài hơn đúng một chữ số."),
      p("Bộ nhớ ghép từ nhiều chip hoạt động y hệt. Mỗi chip là một “tầng” với các ô được đánh địa chỉ bên trong chip. Muốn gọi đúng một ô trong cả cụm chip, ta thêm vài <strong>bit địa chỉ cao</strong> ở phía trước để nói “chip nào”."),
      el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
        el("strong", { text: "Câu hỏi: " }),
        el("span", { html: "bạn có hai chip nhớ, mỗi chip 512K ô (524 288 ô) và đều rộng 4 bit. Ghép lại thành bộ nhớ 1M ô thì địa chỉ cần dài thêm mấy bit? Và khi bộ xử lý đưa ra một địa chỉ, cái gì quyết định chip nào trả lời, còn chip kia làm gì để không “nói chen” vào bus dữ liệu?" }),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Chỗ ví von khác thực tế: " }),
        el("span", { html: "chữ số tầng nằm ở đầu số phòng, và trong bộ nhớ cũng vậy (bit cao chọn chip). Nhưng ở tòa nhà bạn tự đi lên đúng tầng; còn trong mạch, một <strong>mạch giải mã</strong> phải biến các bit cao thành tín hiệu điện bật đúng một chip. Chip không được bật phải <em>im lặng hẳn</em> (trạng thái Z) để không làm nhiễu bus." }),
      ]),
      p("<strong>Tóm ý:</strong> thêm ô nhớ nghĩa là thêm bit địa chỉ cao ở phía trước; các bit này dùng để chọn chip."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: bit cao chọn chip, bit thấp chọn ô trong chip",

      // --- 3a ---
      el("h3", { text: "Hai cách ghép chip: nhớ lại để không nhầm" }),
      p("Ở bài 93 bạn đã đặt các chip “cạnh nhau” để <strong>rộng hơn</strong>. Bài này đặt chúng “chồng lên nhau” để <strong>nhiều ô hơn</strong>. Hai cách trái ngược nhau ở gần như mọi đường nối:"),
      tableCard(
        ["", "Mở rộng độ rộng (bài 93)", "Mở rộng dung lượng (bài này)"],
        [
          ["<strong>Thay đổi gì</strong>", "Số bit mỗi ô tăng, số ô giữ nguyên", "Số ô tăng, số bit mỗi ô giữ nguyên"],
          ["<strong>Đường địa chỉ</strong>", "Giữ nguyên số đường", "Thêm đường địa chỉ <em>cao</em>"],
          ["<strong>Chọn chip</strong>", "Mọi chip được chọn cùng lúc (chung tín hiệu cho phép)", "Mỗi lúc chỉ <em>một</em> hàng chip được chọn"],
          ["<strong>Bus dữ liệu</strong>", "Riêng: mỗi chip lo một nhóm bit", "Chung: các chip cùng lái đúng các đường D đó"],
        ],
        { wide: true },
      ),
      p("<span class='small text-2'><strong>mở rộng dung lượng (depth / capacity expansion):</strong> ghép nhiều chip để tăng số ô nhớ, còn số bit mỗi ô giữ nguyên.</span>"),
      p("<strong>Tóm ý:</strong> độ rộng = chip làm việc song song cùng lúc; dung lượng = chip làm việc luân phiên, mỗi lúc một chip."),

      // --- 3b ---
      el("h3", { text: "Quy tắc nối: ba nhóm đường" }),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Bit địa chỉ thấp</strong> (đủ để đánh số mọi ô trong <em>một</em> chip) nối <strong>song song</strong> vào mọi chip. Chip nào cũng nhận cùng một địa chỉ trong chip." }),
        el("li", { html: "<strong>Bit địa chỉ cao</strong> (phần thêm vào) <strong>không</strong> đi vào chip. Chúng đi vào một mạch giải mã, và ngõ ra của mạch giải mã nối vào chân chọn chip (" + CS + " hoặc " + E0 + ") của từng chip." }),
        el("li", { html: "<strong>Bus dữ liệu</strong> các chip nối <strong>chung</strong>. Việc này an toàn vì mỗi lúc chỉ chip được chọn lái bus; chip không được chọn để ngõ ra ở trạng thái Z (tổng trở cao, như đã học ở bài 83), tức là “rút ra” khỏi bus." }),
      ]),
      p("<strong>bank (hàng chip):</strong> nhóm chip được chọn cùng nhau bằng một tín hiệu chọn. Khi chỉ cần mở rộng dung lượng thì mỗi bank là một chip; khi kết hợp thêm mở rộng độ rộng, mỗi bank gồm vài chip cạnh nhau. <strong>bản đồ bộ nhớ (memory map):</strong> bảng cho biết bank nào chiếm dải địa chỉ nào."),
      p("Số bit địa chỉ cần thêm = log<sub>2</sub>(số bank). Hai bank cần 1 bit, bốn bank cần 2 bit, tám bank cần 3 bit. Cách tách một địa chỉ <span class='mono'>A<sub>T−1</sub>…A<sub>0</sub></span> gồm hai phần:"),
      tableCard(
        ["Phần", "Các bit", "Việc làm"],
        [
          ["Bit cao", "Từ A<sub>n</sub> trở lên (n = số đường địa chỉ của một chip)", "Chọn bank (qua NOT hoặc decoder)"],
          ["Bit thấp", "A<sub>n−1</sub> … A<sub>0</sub>", "Chọn ô trong chip (nối chung mọi chip)"],
        ],
        { wide: true },
      ),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lỗi hay gặp khi đếm đường địa chỉ: " }),
        el("span", { html: "các đường <span class='mono'>A<sub>0</sub>…A<sub>18</sub></span> là <strong>19</strong> đường, không phải 18. Bit được đánh số từ 0 nên số đường = chỉ số lớn nhất + 1. Cách chắc chắn nhất: số ô = 2<sup>N</sup> thì N là số đường (512K = 2<sup>19</sup>)." }),
      ]),
      exampleCard("Ví dụ 1: hai SRAM " + formatWords(K512) + " × 4 ghép thành " + formatWords(2 * K512) + " × 4", {
        given: "Mỗi chip có " + K512 + " ô × 4 bit (hai chân chọn chip " + E0 + ", " + E1 + " tích cực mức thấp). Ghép hai chip thành bộ nhớ " + formatWords(2 * K512) + " × 4. Hãy nêu số đường địa chỉ, cách nối bit cao, bản đồ bộ nhớ, và xác định địa chỉ " + H(A1, 5) + " nằm ở chip nào.",
        steps: [
          ["Một chip có " + K512 + " ô = 2<sup>" + P1.chipLines + "</sup> nên cần <strong>" + P1.chipLines + " đường</strong> A<sub>0</sub>…A<sub>" + (P1.chipLines - 1) + "</sub>. Nối chúng song song vào cả hai chip.", "Số ô là 2 mũ số đường; mọi chip giống nhau nên dùng chung địa chỉ trong chip."],
          ["Cả bộ nhớ có " + 2 * K512 + " ô = 2<sup>" + P1.totalLines + "</sup> nên cần " + P1.totalLines + " đường, tức thêm " + P1.extraLines + " đường: <strong>A<sub>" + P1.chipLines + "</sub></strong>.", "Gấp đôi số ô chỉ cần thêm đúng một bit, vì một bit có hai giá trị."],
          ["A<sub>" + P1.chipLines + "</sub> nối thẳng vào " + E0 + " của RAM 0, và qua cổng NOT vào " + E0 + " của RAM 1. Chân " + E1 + " của cả hai nối tín hiệu cho phép của hệ thống.", "Chân chọn chip tích cực mức thấp: A<sub>" + P1.chipLines + "</sub> = 0 làm RAM 0 được chọn; A<sub>" + P1.chipLines + "</sub> = 1 qua NOT thành 0 nên RAM 1 được chọn. Hai chip không bao giờ cùng được chọn."],
          ["Bản đồ bộ nhớ: RAM 0 chiếm " + MAP1[0].fromHex + " – " + MAP1[0].toHex + " (A<sub>" + P1.chipLines + "</sub> = 0); RAM 1 chiếm " + MAP1[1].fromHex + " – " + MAP1[1].toHex + " (A<sub>" + P1.chipLines + "</sub> = 1).", "Mỗi bank có đúng " + K512 + " ô liên tiếp; RAM 1 bắt đầu ngay sau ô cuối của RAM 0."],
          ["Địa chỉ " + H(A1, 5) + " viết nhị phân " + P1.totalLines + " bit: " + splitText(A1, P1) + " (bit cao | " + P1.chipLines + " bit thấp). Bit cao = " + bin(L1.bank, 1) + " nên chọn <strong>RAM " + L1.bank + "</strong>.", "Bit cao quyết định chip; bit thấp chỉ là vị trí trong chip."],
          ["Địa chỉ trong chip = " + P1.chipLines + " bit thấp = <strong>" + H(L1.offset, 5) + "</strong>.", "Bỏ bit cao tức là trừ đi địa chỉ đầu bank: " + H(A1, 5) + " − " + MAP1[1].fromHex + " = " + H(L1.offset, 5) + "."],
        ],
        result: "Cần " + P1.totalLines + " đường địa chỉ (thêm A<sub>" + P1.chipLines + "</sub>). " + H(A1, 5) + " ở RAM " + L1.bank + ", địa chỉ trong chip " + H(L1.offset, 5) + ". Dung lượng " + P1.totalWords + " × 4 = " + P1.totalBits + " bit.",
        check: "Ghép lại: " + MAP1[1].fromHex + " + " + H(L1.offset, 5) + " = " + H(A1, 5) + ". Bank 1 kết thúc ở " + MAP1[1].toHex + " = 2<sup>" + P1.totalLines + "</sup> − 1, đúng ô cuối của bộ nhớ.",
        mistake: "Đếm “A0 đến A18” thành 18 đường (đúng là 19), rồi kết luận sai số bit thêm vào. Đếm bằng 2<sup>N</sup> thì không nhầm.",
      }),
      tryCard("Với cùng bộ nhớ ở Ví dụ 1, địa chỉ " + H(A1_TRY[0], 5) + " và " + H(A1_TRY[1], 5) + " nằm ở chip nào? Chúng cách nhau mấy ô?", H(A1_TRY[0], 5) + " có A<sub>19</sub> = 0 nên ở <strong>RAM " + L1_TRY[0].bank + "</strong> (ô cuối cùng, địa chỉ trong chip " + H(L1_TRY[0].offset, 5) + "). " + H(A1_TRY[1], 5) + " có A<sub>19</sub> = 1 nên ở <strong>RAM " + L1_TRY[1].bank + "</strong> (ô đầu tiên, địa chỉ trong chip " + H(L1_TRY[1].offset, 5) + "). Chúng chỉ hơn kém nhau 1 ô nhưng thuộc hai chip khác nhau."),
      p("<strong>Tóm ý:</strong> bit thấp chung cho mọi chip, bit cao chọn chip; số đường tổng = log<sub>2</sub>(số ô tổng)."),

      // --- 3c ---
      el("h3", { text: "Chọn chip: cổng NOT cho hai chip, decoder cho bốn chip trở lên" }),
      p("Có hai chip thì một bit cao là đủ: bit đó nối thẳng vào chân chọn chip của chip 0 và qua <strong>cổng NOT</strong> vào chân của chip 1 (đúng như Ví dụ 1). Có bốn chip thì cần hai bit cao, và ta dùng <strong>decoder 2 → 4 có ngõ ra tích cực mức thấp</strong> (bài 23): hai bit vào, bốn ngõ ra " + sig("Y", true, 0) + "…" + sig("Y", true, 3) + ", trong đó đúng một ngõ ra xuống 0."),
      tableCard(
        ["Bit cao (mã vào)", sig("Y", true, 0), sig("Y", true, 1), sig("Y", true, 2), sig("Y", true, 3), "Chip được chọn"],
        [0, 1, 2, 3].map((k) => [bin(k, 2), ...decodeLow(2, k), "Chip " + k]),
      ),
      p("Ngõ ra " + ov("Y") + "<sub>k</sub>" + " nối vào chân " + E0 + " của chip k. Mã vào bằng k thì chỉ ngõ ra " + ov("Y") + "<sub>k</sub>" + " bằng 0, nên đúng chip k được chọn. Chân " + E1 + " của mọi chip nối tín hiệu cho phép chung của hệ thống (hoặc nối đất nếu chip luôn được phép). Nếu decoder có chân Enable (bài 23), cũng có thể nối tín hiệu cho phép đó vào Enable."),
      exampleCard("Ví dụ 2: bốn chip 2K × 8 ghép thành 8K × 8", {
        given: "Bốn chip SRAM 2K × 8, bốn ngõ ra decoder " + sig("Y", true, 0) + "…" + sig("Y", true, 3) + ". Hãy nêu các đường địa chỉ chung, các bit vào decoder, lập bản đồ bộ nhớ và xác định chip cho địa chỉ " + H(A2[0], 4) + " và " + H(A2[1], 4) + ".",
        steps: [
          ["2K = 2<sup>" + P2.chipLines + "</sup> nên <strong>A<sub>0</sub>…A<sub>" + (P2.chipLines - 1) + "</sub></strong> (" + P2.chipLines + " đường) nối chung vào cả bốn chip.", "Đường chung phải đủ đánh số mọi ô trong một chip."],
          ["8K = 2<sup>" + P2.totalLines + "</sup> nên cần " + P2.totalLines + " đường, thêm " + P2.extraLines + " đường: <strong>A<sub>" + (P2.totalLines - 1) + "</sub>, A<sub>" + P2.chipLines + "</sub></strong> vào decoder 2 → 4 (A<sub>" + (P2.totalLines - 1) + "</sub> là bit cao hơn).", "Bốn chip cần 2 bit để phân biệt: 00, 01, 10, 11."],
          ["Mỗi " + ov("Y") + "<sub>k</sub>" + " nối " + E0 + " của chip k. Ta được bản đồ ở bảng dưới.", "Chip k bắt đầu tại k × 2048 = k × " + H(2048, 3) + "."],
          ["Địa chỉ " + H(A2[0], 4) + " = " + splitText(A2[0], P2) + ". Hai bit cao = " + bin(L2[0].bank, 2) + " ⇒ <strong>chip " + L2[0].bank + "</strong>; địa chỉ trong chip = " + H(L2[0].offset, 3) + ".", "Bit cao tra bảng decoder; bit thấp cho vị trí trong chip."],
          ["Địa chỉ " + H(A2[1], 4) + " = " + splitText(A2[1], P2) + ". Hai bit cao = " + bin(L2[1].bank, 2) + " ⇒ <strong>chip " + L2[1].bank + "</strong>; địa chỉ trong chip = " + H(L2[1].offset, 3) + ".", "Làm đúng cách như trên."],
        ],
        result: "A<sub>0</sub>…A<sub>10</sub> chung; A<sub>12</sub>A<sub>11</sub> vào decoder. " + H(A2[0], 4) + " ⇒ chip " + L2[0].bank + ", ô " + H(L2[0].offset, 3) + "; " + H(A2[1], 4) + " ⇒ chip " + L2[1].bank + ", ô " + H(L2[1].offset, 3) + ".",
        check: "Chip " + L2[0].bank + " bắt đầu ở " + MAP2[L2[0].bank].fromHex + ": " + MAP2[L2[0].bank].fromHex + " + " + H(L2[0].offset, 3) + " = " + H(A2[0], 4) + ". Chip " + L2[1].bank + " bắt đầu ở " + MAP2[L2[1].bank].fromHex + ": " + MAP2[L2[1].bank].fromHex + " + " + H(L2[1].offset, 3) + " = " + H(A2[1], 4) + ". Cả hai đều nằm trong dải của chip tương ứng.",
        mistake: "Đảo nhóm bit: lấy hai bit thấp A<sub>1</sub>A<sub>0</sub> vào decoder và để A<sub>12</sub>A<sub>11</sub> chạy vào chip. Khi đó vẫn có địa chỉ khác nhau cho mỗi ô, nhưng ô liền kề nằm ở chip khác nhau, bản đồ không còn là các dải liên tiếp.",
      }),
      tableCard(
        ["Chip", "A12 A11", "Dải địa chỉ"],
        MAP2.map((m) => [String(m.bank), bin(m.bank, 2), m.fromHex + " – " + m.toHex]),
      ),
      p("Chú ý các biên: " + A2_EDGE.map((a, i) => H(a, 4) + " ở chip " + L2_EDGE[i].bank + " (ô " + H(L2_EDGE[i].offset, 3) + ")").join("; ") + ". Địa chỉ cuối của chip này và địa chỉ đầu của chip kế khác nhau đúng 1 đơn vị nhưng chuyển sang chip khác."),
      tryCard("Địa chỉ " + H(A2_TRY, 4) + " nằm ở chip nào, địa chỉ trong chip là bao nhiêu?", H(A2_TRY, 4) + " = " + splitText(A2_TRY, P2) + ". Hai bit cao = " + bin(L2_TRY.bank, 2) + " ⇒ <strong>chip " + L2_TRY.bank + "</strong>, địa chỉ trong chip <strong>" + H(L2_TRY.offset, 3) + "</strong> (" + H(A2_TRY, 4) + " − " + MAP2[L2_TRY.bank].fromHex + ")."),
      p("<strong>Tóm ý:</strong> NOT cho hai chip, decoder (ngõ ra tích cực mức thấp) cho bốn chip trở lên; mỗi lúc đúng một ngõ ra xuống 0 nên đúng một bank được chọn."),

      // --- 3d ---
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
        el("span", { html: "(1) Ở ví dụ ghép hai SRAM 512K × 4, giáo trình đếm “18 đường địa chỉ A0 đến A18”. Đếm đúng là <strong>19</strong> đường (2<sup>19</sup> = 512K); bài này dùng 19. (2) Hình ghép bộ nhớ trong giáo trình ghi nhãn chip là ROM 2M × 8 dù đang minh họa cấu hình RAM: cách ghép bit cao chọn chip hoàn toàn giống nhau cho RAM và ROM. (3) Giáo trình gọi chip là RAM 1, RAM 2; bài này đánh số từ 0 như mọi chỉ số khác (RAM 0, RAM 1)." }),
      ]),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước: kết hợp độ rộng và dung lượng",
      p("Thực tế ta thường cần <strong>cả hai</strong>: nhiều ô hơn và rộng hơn. Khi đó chip xếp thành lưới: mỗi <strong>hàng</strong> là một bank (các chip cạnh nhau như bài 93, cùng được chọn một lúc), và các hàng chồng lên nhau như bài này. Hai tỉ lệ độc lập nhau nên chỉ cần nhân lại:"),
      el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
        el("div", { style: { textAlign: "center", fontWeight: "700" }, html: "số chip = (số ô đích ÷ số ô mỗi chip) × (độ rộng đích ÷ độ rộng mỗi chip)" }),
        el("div", { class: "small", style: { textAlign: "center" }, html: "= số bank × số chip trong mỗi bank" }),
      ]),
      p("Quy trình 5 bước: (1) tính số bank và số chip mỗi bank; (2) đường địa chỉ chung = log<sub>2</sub>(số ô một chip); (3) bit địa chỉ thêm = log<sub>2</sub>(số bank), nối vào NOT hoặc decoder; (4) trong một bank, mỗi chip lo một nhóm bit của từ; (5) các bank chung bus dữ liệu; lập bản đồ bộ nhớ."),

      exampleCard("Ví dụ 3: 16K × 4 thành 32K × 8", {
        given: "Chỉ có chip SRAM 16K × 4. Cần bộ nhớ 32K × 8. Hãy tính số chip, thiết kế cách nối, lập bản đồ bộ nhớ và định vị địa chỉ " + H(A3, 4) + ".",
        steps: [
          ["Số bank = 32K ÷ 16K = " + P3.rows + ". Số chip mỗi bank = 8 ÷ 4 = " + P3.cols + ". Tổng = " + P3.rows + " × " + P3.cols + " = <strong>" + P3.chips + " chip</strong>.", "Nhân hai tỉ lệ độc lập: gấp đôi số ô và gấp đôi độ rộng."],
          ["16K = 2<sup>" + P3.chipLines + "</sup> nên A<sub>0</sub>…A<sub>" + (P3.chipLines - 1) + "</sub> (" + P3.chipLines + " đường) nối chung vào cả " + P3.chips + " chip.", "Mọi chip có số ô như nhau."],
          ["32K = 2<sup>" + P3.totalLines + "</sup>, thêm 1 đường <strong>A<sub>" + P3.chipLines + "</sub></strong>. Bank 0: " + E0 + " = A<sub>" + P3.chipLines + "</sub>. Bank 1: " + E0 + " = NOT A<sub>" + P3.chipLines + "</sub>. Hai chip trong cùng bank dùng chung một " + E0 + ".", "Hai bank nên dùng NOT; hai chip cùng bank phải được chọn cùng lúc để cho ra đủ 8 bit."],
          ["Trong mỗi bank: chip thấp nối D<sub>0</sub>–D<sub>3</sub>, chip cao nối D<sub>4</sub>–D<sub>7</sub>. Bus D<sub>0</sub>–D<sub>7</sub> nối chung cho hai bank.", "Cách chia bit như bài 93; chung bus được vì bank không chọn ở trạng thái Z."],
          ["Bản đồ: bank 0 " + MAP3[0].fromHex + " – " + MAP3[0].toHex + "; bank 1 " + MAP3[1].fromHex + " – " + MAP3[1].toHex + ".", "Mỗi bank có 16K = " + 16384 + " ô."],
          ["Địa chỉ " + H(A3, 4) + " = " + splitText(A3, P3) + ". A<sub>" + P3.chipLines + "</sub> = " + bin(L3.bank, 1) + " ⇒ <strong>bank " + L3.bank + "</strong>, ô " + H(L3.offset, 4) + " trong cả hai chip của bank.", "Cả hai chip của bank cùng nhận ô đó, mỗi chip đưa ra 4 bit của mình."],
        ],
        result: P3.chips + " chip; A<sub>0</sub>…A<sub>13</sub> chung; A<sub>14</sub> chọn bank bằng NOT; " + H(A3, 4) + " ở bank " + L3.bank + ", ô " + H(L3.offset, 4) + ".",
        check: MAP3[L3.bank].fromHex + " + " + H(L3.offset, 4) + " = " + H(A3, 4) + ". Dung lượng " + P3.totalWords + " × 8 = " + P3.totalBits + " bit = " + P3.chips + " × (16384 × 4) = " + P3.chips * 16384 * 4 + " bit: khớp, không dư không thiếu chip.",
        mistake: "Dùng một NOT cho từng chip (4 chip, 4 chân riêng) rồi quên rằng hai chip cùng bank phải chung tín hiệu chọn. Chọn lệch nhau thì từ 8 bit chỉ có nửa số bit hợp lệ.",
      }),
      tryCard("Với cùng bộ nhớ, địa chỉ " + H(A3_TRY, 4) + " ở bank nào, ô nào? Chip nào của bank lái D<sub>7</sub>…D<sub>4</sub>?", H(A3_TRY, 4) + " nhỏ hơn " + MAP3[1].fromHex + " nên A<sub>14</sub> = 0 ⇒ <strong>bank " + L3_TRY.bank + "</strong>, ô <strong>" + H(L3_TRY.offset, 4) + "</strong> (không đổi vì bank 0 bắt đầu ở 0). D<sub>7</sub>…D<sub>4</sub> do <strong>chip cao</strong> của bank 0 lái; chip thấp lái D<sub>3</sub>…D<sub>0</sub>."),

      exampleCard("Ví dụ 4: 64K × 1 thành 256K × 4 (cần decoder)", {
        given: "Chỉ có chip 64K × 1. Cần bộ nhớ 256K × 4. Hãy tính số chip, các bit vào decoder, bản đồ bộ nhớ và định vị địa chỉ " + H(A4, 5) + ".",
        steps: [
          ["Số bank = 256K ÷ 64K = " + P4.rows + ". Số chip mỗi bank = 4 ÷ 1 = " + P4.cols + ". Tổng = " + P4.rows + " × " + P4.cols + " = <strong>" + P4.chips + " chip</strong>.", "Chip chỉ rộng 1 bit nên cần 4 chip cạnh nhau mới đủ 4 bit."],
          ["64K = 2<sup>" + P4.chipLines + "</sup> nên A<sub>0</sub>…A<sub>" + (P4.chipLines - 1) + "</sub> chung cho cả " + P4.chips + " chip.", "Đường chung = đủ đánh số một chip."],
          ["256K = 2<sup>" + P4.totalLines + "</sup>, thêm " + P4.extraLines + " đường: <strong>A<sub>17</sub>A<sub>16</sub></strong> vào decoder 2 → 4 tích cực mức thấp. Ngõ ra " + ov("Y") + "<sub>k</sub>" + " nối " + E0 + " của <em>cả bốn chip</em> ở hàng k.", "Bốn bank cần 2 bit. Một ngõ ra điều khiển nhiều chip nên bốn chip cùng hàng được chọn cùng lúc."],
          ["Trong mỗi hàng, chip 0 lo D<sub>0</sub>, chip 1 lo D<sub>1</sub>, chip 2 lo D<sub>2</sub>, chip 3 lo D<sub>3</sub>. Bốn hàng nối chung D<sub>0</sub>…D<sub>3</sub>.", "Mỗi chip đưa ra 1 bit; bốn chip ghép đủ nửa byte (4 bit)."],
          ["Bản đồ: " + MAP4.map((m) => "hàng " + m.bank + " " + m.fromHex + " – " + m.toHex).join("; ") + ".", "Mỗi hàng 64K = " + 65536 + " ô, bắt đầu ở bội của " + H(65536, 5) + "."],
          ["Địa chỉ " + H(A4, 5) + " = " + splitText(A4, P4) + ". A<sub>17</sub>A<sub>16</sub> = " + bin(L4.bank, 2) + " ⇒ " + sig("Y", true, L4.bank) + " = 0 ⇒ <strong>hàng " + L4.bank + "</strong>, ô " + H(L4.offset, 4) + " trong cả bốn chip của hàng.", "Chỉ ngõ ra thứ " + L4.bank + " của decoder xuống 0."],
        ],
        result: P4.chips + " chip; decoder 2 → 4 nhận A<sub>17</sub>A<sub>16</sub>; " + H(A4, 5) + " ở hàng " + L4.bank + ", ô " + H(L4.offset, 4) + ".",
        check: MAP4[L4.bank].fromHex + " + " + H(L4.offset, 4) + " = " + H(A4, 5) + ". Số bit: " + P4.totalWords + " × 4 = " + P4.totalBits + " = " + P4.chips + " × 65536 = " + P4.chips * 65536 + ". Khớp.",
        mistake: "Nối A<sub>17</sub>A<sub>16</sub> vào đầu vào địa chỉ của chip. Chip 64K × 1 chỉ có " + P4.chipLines + " chân địa chỉ; hai bit cao đi vào decoder, không đi vào chip.",
      }),
      tryCard("Địa chỉ " + H(A4_TRY, 5) + " ở hàng nào, ô nào? Decoder ra " + sig("Y", true, 0) + sig("Y", true, 1) + sig("Y", true, 2) + sig("Y", true, 3) + " bằng bao nhiêu?", "A<sub>17</sub>A<sub>16</sub> = " + bin(L4_TRY.bank, 2) + " ⇒ <strong>hàng " + L4_TRY.bank + "</strong>, ô <strong>" + H(L4_TRY.offset, 4) + "</strong> (ô cuối của hàng). Ngõ ra decoder = <strong>" + decodeLow(2, L4_TRY.bank).join("") + "</strong>: chỉ " + sig("Y", true, L4_TRY.bank) + " bằng 0."),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Hai lỗi nối dây điển hình: " }),
        el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px", margin: "4px 0 0" }, html:
          "<li><strong>Quên cổng NOT</strong> ở bank thứ hai: cả hai bank cùng được chọn khi bit địa chỉ cao (A<sub>19</sub> trong Ví dụ 1) bằng 0, cả hai lái bus dữ liệu cùng lúc, và khi dữ liệu khác nhau ta có xung đột (bài 83).</li>" +
          "<li><strong>Nhầm cực tính:</strong> chân " + E0 + " có gạch trên, được chọn khi bằng <em>0</em>. Decoder phải có ngõ ra tích cực mức thấp (hoặc thêm NOT sau decoder tích cực mức cao).</li>" }),
      ]),
      p("<strong>Tóm ý:</strong> số chip = số bank × số chip mỗi bank; bit địa chỉ thêm vào NOT/decoder, ngõ ra decoder điều khiển cả hàng chip."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: bản đồ bộ nhớ và chip được chọn",
      p("<strong>Cách dùng:</strong> (1) chọn một trong bốn cấu hình ở các nút phía trên (đều là bốn ví dụ vừa học); (2) gõ địa chỉ hex, hoặc bấm “−1/+1”, hoặc bấm một bank trong bản đồ bộ nhớ để nhảy tới địa chỉ đầu bank; (3) nhìn ba thứ: các bit cao được tô màu khác bit thấp, ngõ ra " + CS + " nào đang bằng 0, và bank nào sáng (bank khác hiện <strong>Z</strong>)."),
      p("<strong>Hãy dự đoán trước:</strong> bấm <strong>Đố tôi</strong>. Widget cho một địa chỉ ngẫu nhiên; bạn chọn bank và gõ địa chỉ trong chip, rồi bấm Kiểm tra. Làm vài câu ở mỗi cấu hình."),
      bankExpansionWidget({ configs: WIDGET_CONFIGS }),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Gợi ý thí nghiệm: " }),
        el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px", margin: "4px 0 0" } }, [
          el("li", { html: "Cấu hình 2 chip 512K × 4: đặt địa chỉ " + H(A1_TRY[0], 5) + " rồi bấm +1. Bank đổi từ 0 sang 1 ở đâu, và phần địa chỉ trong chip trở về giá trị nào?" }),
          el("li", { html: "Cấu hình 4 chip 16K × 4 → 32K × 8: bấm Ghi một giá trị, rồi đổi địa chỉ sang bank kia và bấm Đọc. Vì sao không đọc lại được giá trị vừa ghi? (Ô ở bank kia chưa từng được ghi; widget mô phỏng là 0, còn RAM thật cho giá trị không xác định.)" }),
          el("li", { html: "Cấu hình 16 chip: có bao nhiêu chip cùng sáng khi một địa chỉ được chọn? Ngõ ra decoder nào xuống 0?" }),
          el("li", { html: "Chọn cấu hình 4 chip 2K × 8 và thử địa chỉ " + H(0x07ff, 4) + ", " + H(0x0800, 4) + ", " + H(0x1000, 4) + ": quan sát bản đồ bộ nhớ ở các biên." }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> với mọi địa chỉ chỉ một bank sáng, các bank còn lại ở Z, nên bus dữ liệu chung vẫn không bị xung đột."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("memory-depth-expansion", [
      {
        prompt: "Ghép hai chip 512K × 4 thành bộ nhớ 1M × 4 cần thêm bao nhiêu đường địa chỉ?",
        options: [{ label: "1" }, { label: "2" }, { label: "4" }, { label: "20" }],
        answer: 0,
        hint: "Gấp đôi số ô cần thêm bao nhiêu bit?",
        explanation: "Chip đã có " + P1.chipLines + " đường; bộ nhớ ghép cần " + P1.totalLines + " đường, tức thêm 1 (A<sub>19</sub>). Số 20 là tổng đường địa chỉ, không phải số đường thêm.",
      },
      {
        prompt: "Trong cấu hình ở Ví dụ 2 (bốn chip 2K × 8 ghép thành 8K × 8), địa chỉ " + H(QZ_ADDR, 4) + " thuộc chip nào?",
        options: [{ label: "0" }, { label: "1" }, { label: "2" }, { label: "3" }],
        answer: QZ_L.bank,
        hint: "Viết địa chỉ nhị phân 13 bit rồi lấy hai bit cao A<sub>12</sub>A<sub>11</sub>.",
        explanation: H(QZ_ADDR, 4) + " = " + splitText(QZ_ADDR, P2) + " ⇒ hai bit cao = " + bin(QZ_L.bank, 2) + " ⇒ chip " + QZ_L.bank + ", ô " + H(QZ_L.offset, 3) + ".",
      },
      {
        prompt: "Khi mở rộng dung lượng, bus dữ liệu của các bank được nối:",
        options: [{ label: "Riêng cho từng bank" }, { label: "Chung" }, { label: "Qua decoder" }, { label: "Không nối" }],
        answer: 1,
        hint: "Mỗi lúc có mấy bank được chọn? Bank không được chọn để ngõ ra ở trạng thái nào?",
        explanation: "Chỉ bank được chọn lái bus, các bank khác ở Z nên không xung đột; vì vậy được nối chung. Decoder chỉ đưa tín hiệu chọn chip, không nằm trên đường dữ liệu.",
      },
      {
        prompt: "Cần bao nhiêu chip 64K × 1 để tạo bộ nhớ 256K × 4?",
        options: [{ label: "4" }, { label: "8" }, { label: "16" }, { label: "32" }],
        answer: 2,
        hint: "Nhân hai tỉ lệ: số ô và độ rộng.",
        explanation: "(256K ÷ 64K) × (4 ÷ 1) = " + P4.rows + " × " + P4.cols + " = " + P4.chips + ". Chỉ làm một tỉ lệ sẽ ra 4 chip (thiếu độ rộng hoặc thiếu ô).",
      },
      {
        prompt: "Decoder chọn hàng chip trong Ví dụ 4 (256K × 4) cần mấy ngõ vào địa chỉ?",
        options: [{ label: "1" }, { label: "2" }, { label: "4" }, { label: "16" }],
        answer: 1,
        hint: "Có mấy hàng chip cần phân biệt, và cần mấy bit để đánh số chúng?",
        explanation: "Có " + P4.rows + " hàng, cần log<sub>2</sub>" + P4.rows + " = 2 bit: A<sub>17</sub>A<sub>16</sub>. Số 16 là số chip, không phải số hàng.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Hãy tự làm trước, mở gợi ý khi cần, và chỉ mở đáp án để kiểm tra."),
      exercise(
        "Bài 1 (dễ): 4K × 8 từ chip 1K × 8",
        "Dùng chip 1K × 8 để tạo bộ nhớ 4K × 8. Cần bao nhiêu chip? Tổng cộng bao nhiêu đường địa chỉ? Bit nào đi vào decoder?",
        ["Số chip = số ô đích ÷ số ô chip (độ rộng không đổi).", "1K = 2<sup>10</sup>, 4K = 2<sup>12</sup>."],
        "<strong>" + EX1.chips + " chip</strong>; <strong>" + EX1.totalLines + " đường</strong> (A<sub>0</sub>…A<sub>" + (EX1.totalLines - 1) + "</sub>); decoder 2 → 4 nhận <strong>A<sub>11</sub>, A<sub>10</sub></strong>, còn A<sub>0</sub>…A<sub>9</sub> nối chung.",
      ),
      exercise(
        "Bài 2 (vừa): bản đồ bộ nhớ của bài 1",
        "Lập bản đồ bộ nhớ (dải địa chỉ hex của từng chip) cho bài 1. Địa chỉ " + H(EX1_ADDR, 3) + " thuộc chip nào, địa chỉ trong chip là bao nhiêu?",
        ["Mỗi chip có 1K = 1024 = " + H(1024, 3) + " ô; chip k bắt đầu ở k × " + H(1024, 3) + ".", "Viết " + H(EX1_ADDR, 3) + " thành 12 bit và lấy hai bit cao."],
        EX1_MAP.map((m) => "chip " + m.bank + ": " + m.fromHex + " – " + m.toHex).join("; ") + ". " + H(EX1_ADDR, 3) + " = " + splitText(EX1_ADDR, EX1) + " ⇒ hai bit cao " + bin(EX1_L.bank, 2) + " ⇒ <strong>chip " + EX1_L.bank + "</strong>, địa chỉ trong chip <strong>" + H(EX1_L.offset, 3) + "</strong> (" + H(EX1_ADDR, 3) + " − " + EX1_MAP[EX1_L.bank].fromHex + ").",
      ),
      exercise(
        "Bài 3 (khó): 32K × 8 từ chip 8K × 4",
        "Dùng chip 8K × 4 tạo bộ nhớ 32K × 8. Cần bao nhiêu chip, bao nhiêu đường địa chỉ? Mô tả cách nối decoder và dữ liệu, và lập bản đồ bộ nhớ.",
        ["Số chip = (32 ÷ 8) × (8 ÷ 4).", "32K cần " + EX3.totalLines + " đường; mỗi chip 8K dùng " + EX3.chipLines + " đường chung.", "Bit địa chỉ thêm là A<sub>14</sub>A<sub>13</sub> đi vào decoder 2 → 4; mỗi ngõ ra điều khiển một cặp chip."],
        "<strong>" + EX3.chips + " chip</strong> (" + EX3.rows + " bank × " + EX3.cols + " chip); <strong>" + EX3.totalLines + " đường</strong> A<sub>0</sub>…A<sub>14</sub>. A<sub>0</sub>…A<sub>12</sub> nối chung vào mọi chip. A<sub>14</sub>A<sub>13</sub> vào decoder 2 → 4 tích cực mức thấp; " + ov("Y") + "<sub>k</sub>" + " nối " + E0 + " của cả hai chip của cặp k. Mỗi cặp: chip thấp lo D<sub>0</sub>–D<sub>3</sub>, chip cao lo D<sub>4</sub>–D<sub>7</sub>; bốn cặp nối chung bus D<sub>0</sub>–D<sub>7</sub>. Bản đồ: " + EX3_MAP.map((m) => m.fromHex + " – " + m.toHex).join("; ") + ".",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời): chung hay riêng bus dữ liệu",
        "Khi mở rộng dung lượng, vì sao các chip được nối chung bus dữ liệu mà không xung đột, trong khi ở mở rộng độ rộng (bài 93) dữ liệu phải nối riêng? Hãy giải thích bằng lời của bạn.",
        ["Tại mỗi thời điểm có bao nhiêu bank được chọn?", "Chip không được chọn để ngõ ra ở trạng thái nào (bài 83)?"],
        "Decoder (hoặc NOT) bảo đảm tại mỗi thời điểm <strong>chỉ một bank</strong> được chọn; các bank còn lại có ngõ ra ở trạng thái Z nên không lái bus, vì thế chung bus an toàn. Ở mở rộng độ rộng, <em>mọi</em> chip được chọn cùng lúc và mỗi chip lái một nhóm bit khác nhau của từ, nên mỗi chip phải có đường dữ liệu riêng; nếu nối chung thì các chip sẽ tranh nhau cùng đường.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>Bit thấp chung, bit cao chọn chip:</strong> đường địa chỉ tổng = đường trong chip + log<sub>2</sub>(số bank).",
        "<strong>Chọn chip:</strong> một cổng NOT cho hai chip; decoder có ngõ ra tích cực mức thấp cho bốn chip trở lên. Đúng một bank được chọn tại mỗi thời điểm.",
        "<strong>Bus dữ liệu chung</strong> được nhờ ngõ ra ba trạng thái: bank không được chọn ở trạng thái Z.",
        "<strong>Bản đồ bộ nhớ:</strong> mỗi bank chiếm một dải liên tiếp; địa chỉ trong chip = địa chỉ trừ đi địa chỉ đầu bank.",
        "<strong>Số chip</strong> = (số ô đích ÷ số ô chip) × (độ rộng đích ÷ độ rộng chip).",
      ]),

      el("h3", { text: "Ôn lại cả chương 12: các họ bộ nhớ" }),
      p("Bạn đã đi từ một tế bào nhớ 1 bit đến cả hệ thống chip ghép. Bảng sau ôn lại các họ bộ nhớ đã học:"),
      tableCard(
        ["Họ", "Mất điện thì sao?", "Ghi lại được không?", "Điểm nhớ chính"],
        [
          ["<strong>SRAM</strong>", "Mất dữ liệu", "Có, nhanh", "Tế bào kiểu chốt, không cần làm tươi (bài 82–85)"],
          ["<strong>DRAM</strong>", "Mất dữ liệu", "Có", "Tế bào gồm transistor và tụ, phải làm tươi; địa chỉ chia thành hàng/cột (bài 86–87)"],
          ["<strong>Mask ROM</strong>", "Giữ nguyên", "Không", "Nội dung quyết định lúc sản xuất (bài 88)"],
          ["<strong>PROM</strong>", "Giữ nguyên", "Lập trình một lần", "Đốt cầu chì"],
          ["<strong>EPROM</strong>", "Giữ nguyên", "Có, xóa bằng tia cực tím", "Phải tháo chip khỏi mạch để xóa"],
          ["<strong>EEPROM</strong>", "Giữ nguyên", "Có, xóa bằng điện", "Xóa và ghi ngay trên mạch"],
          ["<strong>Flash</strong>", "Giữ nguyên", "Có, xóa bằng điện", "Dung lượng lớn, dùng làm bộ nhớ lưu trữ"],
        ],
        { wide: true },
      ),
      p("Mọi họ trên đều ghép được theo hai cách của bài 93 và bài này: thêm chip cạnh nhau để rộng hơn, thêm bit cao và decoder để nhiều ô hơn."),
      tryCard("Chọn họ bộ nhớ phù hợp: (a) chương trình khởi động của máy, hầu như không đổi; (b) vùng nhớ làm việc cần đọc ghi liên tục, dung lượng lớn; (c) vùng lưu thiết lập người dùng, giữ khi tắt máy và thỉnh thoảng được sửa.", "(a) ROM (mask ROM, hoặc Flash nếu cần cập nhật firmware): không đổi, không mất khi tắt điện. (b) DRAM (hoặc SRAM nếu cần nhanh nhưng dung lượng nhỏ): đọc ghi nhanh, nhiều bit rẻ. (c) EEPROM hoặc Flash: không bay hơi và ghi lại được."),
      p("<strong>Bài kế tiếp (chương 13):</strong> tới giờ mọi thứ đều là các bit 0 và 1. Nhưng loa, động cơ hay đèn cần điện áp biến thiên liên tục. Chương 13 bắt đầu với <strong>bộ chuyển đổi số sang tương tự (DAC)</strong>, mạch biến một số nhị phân thành một điện áp tương ứng."),
    ),
  );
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
