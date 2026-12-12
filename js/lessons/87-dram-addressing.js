// Lesson 87: Đa hợp địa chỉ RAS/CAS, đọc theo trang và các loại DRAM (C12-L8).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { timingDiagram } from "../utils/waveform.js";
import { addrLines, capacityInfo, hex, bin } from "../utils/memory.js";

export default {
  id: "dram-addressing",
  order: 87,
  title: "Đa hợp địa chỉ RAS/CAS, đọc theo trang và các loại DRAM",
  subtitle: "Gửi địa chỉ hai nửa trên cùng một bộ chân: nửa hàng chốt bằng RAS̅, nửa cột chốt bằng CAS̅.",
  objective:
    "Giải thích đa hợp địa chỉ trong DRAM và tính số chân địa chỉ cần có; tách địa chỉ thành địa chỉ hàng/cột; đọc giản đồ RAS̅/CAS̅ cho chu kỳ đọc, ghi; giải thích kiểu đọc theo trang (page mode) và vì sao nhanh hơn; nêu đặc điểm FPM, EDO, BEDO, SDRAM; nêu hai kiểu làm tươi RAS̅-only và CAS̅-trước-RAS̅.",
  render,
};

// ---------------------------------------------------------------------------
// Data of the lesson. Every number shown in the text is computed here
// (not typed by hand) so that text, tables and widgets can never disagree.
// ---------------------------------------------------------------------------
const RAS = ov("RAS");
const CAS = ov("CAS");
const RW = "R/" + ov("W");

// 1 000 000 -> "1 048 576" (thin grouping with no-break spaces, project style).
const grp = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
// Decimal comma, e.g. 2.745 -> "2,75".
const dec = (x, d = 2) => x.toFixed(d).replace(".", ",");

// Split a total-bit address into row (high half) and column (low half).
// ASSUMPTION OF THE LESSON: row = high half, column = low half (the textbook does not fix this).
function splitAddr(addr, totalBits) {
  const half = totalBits / 2;
  const row = Math.floor(addr / 2 ** half);
  const col = addr % 2 ** half;
  return { half, row, col, rowBits: bin(row, half), colBits: bin(col, half) };
}

// --- VD1: pins of multiplexed DRAMs ----------------------------------------
const SIZES = [20, 22, 24].map((n) => {
  const side = 2 ** (n / 2);
  return { n, words: 2 ** n, side, pins: n / 2, ...capacityInfo(2 ** n, 1) };
});
const [S1M, S4M, S16M] = SIZES;
const TRY1_N = 26; // 64M x 1
const TRY1_WORDS = 2 ** TRY1_N;
const TRY1_PINS = TRY1_N / 2;

// --- Mini example of the split: chip 64K x 1 (16-bit address, 8 pins) ------
const MINI_ADDR = 0xb6c3;
const MINI = splitAddr(MINI_ADDR, 16);
const MINI_BITS = bin(MINI_ADDR, 16);
const MINI_BACK = MINI.row * 2 ** MINI.half + MINI.col;
const MINI_ADDR2 = 0x2f51;
const MINI2 = splitAddr(MINI_ADDR2, 16);

// --- VD2 of the outline: 1M x 1, address 0x5A3C7 --------------------------
const ADDR = 0x5a3c7;
const ADDR_BITS = bin(ADDR, 20);
const SPLIT = splitAddr(ADDR, 20);
const PAGE = [0, 1, 2].map((i) => ({ addr: ADDR + i, ...splitAddr(ADDR + i, 20) }));
const PAGE_BACK = SPLIT.row * 1024 + SPLIT.col;

// --- VD3: normal vs page mode (illustrative timing) -------------------------
const T_NORMAL = 110; // ns per cell, normal cycle
const T_FIRST = 110; // ns, first cell of a page
const T_NEXT = 40; // ns, each following cell in page mode
const normalTime = (k) => k * T_NORMAL;
const pageTime = (k) => (k < 1 ? 0 : T_FIRST + (k - 1) * T_NEXT);
const FULL_ROW = 1024;
const T_ROW_NORMAL = normalTime(FULL_ROW);
const T_ROW_PAGE = pageTime(FULL_ROW);
const SPEEDUP = T_ROW_NORMAL / T_ROW_PAGE;
const EX3_NORMAL = normalTime(16);
const EX3_PAGE = pageTime(16);

// --- Refresh by internal counter (CBR) -------------------------------------
const ROWS = 1024;
const CBR_START = 1021;
const CBR_ROWS = [0, 1, 2, 3].map((i) => (CBR_START + i) % ROWS); // 1021, 1022, 1023, 0
const REFRESH_PERIOD_US = 8000; // 8 ms (from the previous lesson)
const GAP_US = REFRESH_PERIOD_US / ROWS; // 7.8125

// --- Types of DRAM: illustrative per-cell timing ----------------------------
const T_FPM = 40;
const T_EDO = 25;
const TYPES_CELLS = 4;
const fpm4 = T_FIRST + (TYPES_CELLS - 1) * T_FPM;
const edo4 = T_FIRST + (TYPES_CELLS - 1) * T_EDO;

// --- Exercises --------------------------------------------------------------
const EX1_WORDS = 256 * 1024;
const EX1_N = addrLines(EX1_WORDS);
const EX1_SIDE = 2 ** (EX1_N / 2);
const EX1_PINS = EX1_N / 2;
const EX2_ADDR = 0x00401;
const EX2 = splitAddr(EX2_ADDR, 20);

// Timing diagram of a (multiplexed) DRAM access. Steps are equal slots.
function dramDiagram({ steps, A, RASv, CASv, RWv, D, labels, highlightStep }) {
  return timingDiagram({
    mode: "slot",
    steps,
    width: 680,
    nameWidth: 70,
    edgeMarkers: false,
    labels,
    highlightStep,
    signals: [
      { name: "A", kind: "bus", role: "input", values: A },
      { name: RAS, kind: "bit", role: "input", values: RASv },
      { name: CAS, kind: "bit", role: "input", values: CASv },
      { name: RW, kind: "bit", role: "input", values: RWv },
      { name: "D", kind: "bus", role: "output", values: D },
    ],
  });
}

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Giải thích</strong> vì sao DRAM gửi địa chỉ hai lần (đa hợp) và <strong>tính</strong> số chân địa chỉ cần có." }),
        el("li", { html: "<strong>Tách</strong> một địa chỉ thành địa chỉ hàng và địa chỉ cột, rồi <strong>đọc</strong> giản đồ " + RAS + "/" + CAS + " của một chu kỳ đọc, ghi." }),
        el("li", { html: "<strong>Giải thích</strong> kiểu đọc theo trang (page mode) và <strong>tính</strong> thời gian tiết kiệm được." }),
        el("li", { html: "<strong>Nêu</strong> đặc điểm của FPM, EDO, BEDO, SDRAM và hai kiểu làm tươi " + RAS + "-only, " + CAS + " trước " + RAS + "." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại: <em>mạch chốt</em> (giữ một bit lại khi tín hiệu chốt tác động), <em>bộ chọn dữ liệu</em> (MUX) ở bài đa hợp, <em>làm tươi</em> và <em>tế bào DRAM</em> ở bài trước, và ý <em>truy xuất burst</em> ở bài SRAM đồng bộ.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: đọc số điện thoại qua đường dây hẹp",
      p("Bạn cần đọc một số điện thoại 10 chữ số cho người ở đầu dây bên kia, nhưng đường dây chỉ truyền được <strong>5 chữ số mỗi lần</strong>. Cách làm tự nhiên:"),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "Đọc 5 chữ số đầu rồi nói “<strong>xong nửa đầu</strong>”. Người nghe ghi lại và nhớ."  }),
        el("li", { html: "Đọc 5 chữ số sau rồi nói “<strong>xong nửa sau</strong>”. Người nghe ghép hai nửa lại." }),
      ]),
      p("DRAM làm đúng như vậy. Một chip DRAM 1M ô cần <strong>20 bit địa chỉ</strong>, nhưng nếu đưa ra 20 chân thì vỏ chip to và đắt. Chip chỉ lấy <strong>10 chân</strong>, gửi địa chỉ làm <strong>hai nửa</strong>. Câu “xong nửa đầu” là tín hiệu " + RAS + "; câu “xong nửa sau” là tín hiệu " + CAS + ". Người nghe ghi nhớ nửa đầu chính là một <strong>mạch chốt</strong>."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Chỗ ví von khác thực tế: " }),
        el("span", { html: "với số điện thoại, nửa đầu và nửa sau có ý nghĩa như nhau. Trong DRAM, hai nửa có <strong>vai trò khác nhau</strong>: một nửa chọn <em>hàng</em>, nửa kia chọn <em>cột</em>, và ô nhớ nằm ở giao điểm. Cũng khác ở chỗ đây là tín hiệu điện, không có người nghe “hiểu ý”: chip chỉ chốt khi " + RAS + " hoặc " + CAS + " <em>đi xuống mức thấp</em>." }),
      ]),
      p("<strong>Tóm ý:</strong> đa hợp địa chỉ = chia địa chỉ làm hai nửa, gửi lần lượt qua cùng một bộ chân, mỗi nửa kèm một tín hiệu báo “chốt đi”."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  const readA = ["x", "Hàng", "Hàng", "Cột", "Cột", "Cột", "x"];
  const stepLabels = ["nghỉ", "①", "②", "③", "④", "⑤", "hết"];
  const pageStepLabels = ["nghỉ", "①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "hết"];
  container.appendChild(
    section(
      "Khái niệm cốt lõi: đa hợp, chốt hàng/cột, chu kỳ đọc ghi, theo trang, làm tươi, các loại DRAM",

      // --- 3a. Multiplexing and pin count ---
      el("h3", { text: "Đa hợp địa chỉ: ít chân hơn, thêm một bước" }),
      p("<strong>Đa hợp (multiplexing):</strong> dùng chung một nhóm đường cho nhiều thông tin, mỗi thông tin đi ở một thời điểm riêng. Bạn đã gặp ý này ở bộ chọn dữ liệu (MUX): nhiều nguồn, một đường ra. Ở DRAM, “nhiều nguồn” là hai nửa của một địa chỉ."),
      p("Ma trận nhớ của DRAM thường xếp <strong>vuông</strong>: N bit địa chỉ chọn trong 2<sup>N</sup> ô, xếp thành 2<sup>N/2</sup> hàng × 2<sup>N/2</sup> cột. Mỗi nửa địa chỉ có <strong>N/2 bit</strong>, nên chip chỉ cần <strong>N/2 chân địa chỉ</strong> (bài này chỉ xét N chẵn):"),
      el("div", { class: "card card-soft-sky", style: { padding: "10px 14px", margin: "8px 0" } }, [
        el("div", { html: "<strong>Số chân địa chỉ = N / 2</strong>, số hàng = số cột = 2<sup>N/2</sup>, số ô = 2<sup>N</sup>." }),
      ]),
      p("Hai tín hiệu đi kèm là <strong>tín hiệu chốt</strong> (strobe, xung bảo chip “giữ lại giá trị đang có trên chân”): " + RAS + " (<strong>R</strong>ow <strong>A</strong>ddress <strong>S</strong>trobe, chốt nửa hàng) và " + CAS + " (<strong>C</strong>olumn <strong>A</strong>ddress <strong>S</strong>trobe, chốt nửa cột). Gạch trên nghĩa là <strong>tích cực mức thấp</strong>: chip chốt khi tín hiệu đi <em>xuống</em> 0."),
      exampleCard("Ví dụ 1: đếm chân địa chỉ của DRAM 1M × 1, 4M × 1, 16M × 1", {
        given: "Ba chip DRAM có ma trận vuông, mỗi ô 1 bit, dùng đa hợp. Mỗi chip cần bao nhiêu chân địa chỉ, ma trận cỡ nào?",
        steps: [
          ["Chip 1M ô: 1M = 2<sup>" + S1M.n + "</sup> = " + grp(S1M.words) + " ô nên N = " + S1M.n + ".", "Số ô là lũy thừa của 2; số mũ chính là số bit địa chỉ."],
          ["Chia đôi: " + S1M.pins + " bit cho hàng, " + S1M.pins + " bit cho cột. Ma trận " + S1M.side + " × " + S1M.side + "; số chân = " + S1M.pins + ".", "Mỗi nửa đi qua cùng " + S1M.pins + " chân ở hai lần khác nhau, nên chân chỉ cần bằng một nửa."],
          ["Chip 4M ô: 2<sup>" + S4M.n + "</sup> = " + grp(S4M.words) + " ô, N = " + S4M.n + " ⇒ <strong>" + S4M.pins + " chân</strong>, ma trận " + S4M.side + " × " + S4M.side + ".", "Cùng cách làm: N / 2 = " + S4M.n + " / 2."],
          ["Chip 16M ô: 2<sup>" + S16M.n + "</sup> = " + grp(S16M.words) + " ô, N = " + S16M.n + " ⇒ <strong>" + S16M.pins + " chân</strong>, ma trận " + S16M.side + " × " + S16M.side + ".", "Dung lượng tăng 4 lần chỉ thêm 1 chân, vì mỗi nửa địa chỉ chỉ thêm 1 bit."],
        ],
        result: "1M: " + S1M.pins + " chân (" + S1M.side + " × " + S1M.side + "); 4M: " + S4M.pins + " chân (" + S4M.side + " × " + S4M.side + "); 16M: " + S16M.pins + " chân (" + S16M.side + " × " + S16M.side + ").",
        check: "Kiểm lại số ô: " + S1M.side + " × " + S1M.side + " = " + grp(S1M.side * S1M.side) + " = 2<sup>" + S1M.n + "</sup>. Nếu không đa hợp, chip 1M cần " + S1M.n + " chân thay vì " + S1M.pins + ".",
        mistake: "Nghĩ đa hợp làm <strong>giảm dung lượng</strong>. Không: số ô vẫn là 2<sup>N</sup>; ta chỉ đổi “nhiều chân, một lần” lấy “ít chân, hai lần”.",
      }),
      tryCard("Chip DRAM 64M × 1 (2<sup>" + TRY1_N + "</sup> ô) có ma trận vuông, đa hợp. Cần bao nhiêu chân địa chỉ?", TRY1_PINS + " chân: 64M = 2<sup>" + TRY1_N + "</sup> = " + grp(TRY1_WORDS) + " ô, N = " + TRY1_N + ", N / 2 = " + TRY1_PINS + "."),
      p("<strong>Tóm ý:</strong> N bit địa chỉ, ma trận vuông, đa hợp ⇒ N/2 chân. Cái giá phải trả là phải gửi hai lần."),

      // --- 3b. Row/column address, latches ---
      el("h3", { text: "Địa chỉ hàng, địa chỉ cột và hai mạch chốt" }),
      p("Bên trong chip có <strong>hai nhánh giống nhau</strong>. Mỗi nhánh có một <strong>mạch chốt</strong> (giữ nửa địa chỉ lại để chân được dùng cho nửa kia) và một <strong>mạch giải mã</strong> (biến nửa địa chỉ thành một đường chọn, như decoder ở các bài trước):"),
      blockDiagram(S1M.pins, S1M.side),
      p("Nhánh hàng chọn <strong>một hàng</strong>, nhánh cột chọn <strong>một cột</strong>. Tế bào nằm ở giao điểm của hàng và cột đó là ô được đọc/ghi. Nhờ mạch chốt, sau khi " + RAS + " xuống, chân địa chỉ được thả tự do để gửi nửa cột; nửa hàng vẫn được giữ."),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Quy ước của bài (giả định): " }),
        el("span", { html: "với chip 1M × 1, bài này lấy <strong>10 bit cao (bit 19…10) làm địa chỉ hàng</strong> và <strong>10 bit thấp (bit 9…0) làm địa chỉ cột</strong>. Giáo trình không quy định cách chia này; đây là quy ước để ta có số liệu cụ thể. Lý do chọn: các ô có địa chỉ liên tiếp sẽ cùng hàng, rất hợp với đọc theo trang ở mục sau. Đừng nhầm “bit địa chỉ 19…0” (địa chỉ cả hệ thống) với “chân A<sub>9</sub>…A<sub>0</sub>” (chỉ 10 chân của chip, mang nửa hàng rồi nửa cột)." }),
      ]),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
        el("span", { html: "ở Hình 12-18, khối bên dưới được ghi nhầm là “Row address latch / Row decoder” (chốt/giải mã hàng) trong khi đó là khối cho <strong>cột</strong>: chốt địa chỉ cột, giải mã cột. Bài này dùng tên đúng: <strong>chốt/giải mã hàng</strong> ở nhánh " + RAS + ", <strong>chốt/giải mã cột</strong> ở nhánh " + CAS + "." }),
      ]),
      exampleCard("Ví dụ 2: tách địa chỉ " + hex(MINI_ADDR, 4) + " của chip 64K × 1", {
        given: "Chip 64K × 1 có 16 bit địa chỉ, ma trận vuông, đa hợp. Theo quy ước của bài (nửa cao là hàng, nửa thấp là cột), địa chỉ <span class='mono'>0x" + hex(MINI_ADDR, 4) + "</span> nằm ở hàng nào, cột nào? Cần mấy chân?",
        steps: [
          ["64K = 2<sup>16</sup> = " + grp(65536) + " ô ⇒ N = 16 ⇒ " + MINI.half + " chân, ma trận " + 2 ** MINI.half + " × " + 2 ** MINI.half + ".", "Dùng lại công thức N / 2 ở trên."],
          ["Viết địa chỉ 16 bit: 0x" + hex(MINI_ADDR, 4) + " = " + MINI_BITS.slice(0, 4) + " " + MINI_BITS.slice(4, 8) + " " + MINI_BITS.slice(8, 12) + " " + MINI_BITS.slice(12) + "<sub>2</sub>.", "Mỗi chữ số hex đúng bằng 4 bit nhị phân."],
          ["Nửa cao 8 bit làm hàng: " + MINI.rowBits + "<sub>2</sub> = <strong>" + MINI.row + "</strong>.", "Nửa cao là địa chỉ hàng theo quy ước; đổi nhị phân sang thập phân bằng trọng số 2<sup>7</sup>…2<sup>0</sup>."],
          ["Nửa thấp 8 bit làm cột: " + MINI.colBits + "<sub>2</sub> = <strong>" + MINI.col + "</strong>.", "Nửa thấp là địa chỉ cột."],
        ],
        result: "Ô ở <strong>hàng " + MINI.row + ", cột " + MINI.col + "</strong>; gửi qua " + MINI.half + " chân: lần 1 là " + MINI.rowBits + ", lần 2 là " + MINI.colBits + ".",
        check: "Ghép lại: hàng × " + 2 ** MINI.half + " + cột = " + MINI.row + " × " + 2 ** MINI.half + " + " + MINI.col + " = " + MINI_BACK + " = 0x" + hex(MINI_BACK, 4) + " ✓ (đúng địa chỉ ban đầu).",
        mistake: "Đổi cả 16 bit thành <em>một</em> số rồi dùng làm số hàng. Phải cắt đôi trước, rồi đổi từng nửa.",
      }),
      tryCard("Cùng chip 64K × 1, địa chỉ <span class='mono'>0x" + hex(MINI_ADDR2, 4) + "</span> nằm ở hàng, cột nào?", "0x" + hex(MINI_ADDR2, 4) + " = " + bin(MINI_ADDR2, 16).slice(0, 8) + " " + bin(MINI_ADDR2, 16).slice(8) + "<sub>2</sub> ⇒ hàng " + MINI2.rowBits + "<sub>2</sub> = <strong>" + MINI2.row + "</strong>, cột " + MINI2.colBits + "<sub>2</sub> = <strong>" + MINI2.col + "</strong>."),
      p("<strong>Tóm ý:</strong> nửa gửi trước (hàng) được chốt bởi " + RAS + ", nửa gửi sau (cột) được chốt bởi " + CAS + "; giao điểm hàng-cột là ô cần truy cập."),

      // --- 3c. Read and write cycles ---
      el("h3", { text: "Chu kỳ đọc và chu kỳ ghi" }),
      p("<strong>Chu kỳ</strong> là một lần truy cập trọn vẹn từ lúc gửi địa chỉ đến lúc có dữ liệu. Thứ tự luôn là <strong>hàng trước, cột sau</strong>:"),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("h3", { text: "Chu kỳ đọc", style: { marginTop: 0 } }),
          el("ol", { class: "small", style: { lineHeight: "1.7", paddingLeft: "18px", margin: 0 } }, [
            el("li", { html: "Đặt nửa hàng lên chân A." }),
            el("li", { html: RAS + " ↓: chốt hàng." }),
            el("li", { html: "Đặt nửa cột lên chân A." }),
            el("li", { html: CAS + " ↓: chốt cột." }),
            el("li", { html: RW + " = 1 (đọc): bit của ô ra chân dữ liệu D." }),
            el("li", { html: "Cuối chu kỳ " + RAS + ", " + CAS + " lên cao trở lại." }),
          ]),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("h3", { text: "Chu kỳ ghi", style: { marginTop: 0 } }),
          el("ol", { class: "small", style: { lineHeight: "1.7", paddingLeft: "18px", margin: 0 } }, [
            el("li", { html: "Đặt nửa hàng; " + RAS + " ↓." }),
            el("li", { html: "Đặt nửa cột; " + CAS + " ↓." }),
            el("li", { html: RW + " = 0 (ghi)." }),
            el("li", { html: "Bit cần ghi phải <strong>có sẵn và ổn định</strong> trên chân D để chip chép vào ô." }),
            el("li", { html: "Cuối chu kỳ cả hai lên cao." }),
          ]),
        ]),
      ]),
      p("Giản đồ thời gian của chu kỳ đọc. Mỗi cột là một bước; cột đánh số là bước làm cho tín hiệu đổi:"),
      dramDiagram({
        steps: 7,
        A: readA,
        RASv: [1, 1, 0, 0, 0, 0, 1],
        CASv: [1, 1, 1, 1, 0, 0, 1],
        RWv: [1, 1, 1, 1, 1, 1, 1],
        D: ["x", "x", "x", "x", "x", "Ra", "x"],
        labels: stepLabels,
      }),
      p("Giản đồ chu kỳ ghi: chỉ khác ở " + RW + " = 0 và chân D lúc này là dữ liệu <em>vào</em>, phải sẵn sàng khi " + CAS + " đã chốt:"),
      dramDiagram({
        steps: 7,
        A: readA,
        RASv: [1, 1, 0, 0, 0, 0, 1],
        CASv: [1, 1, 1, 1, 0, 0, 1],
        RWv: [1, 1, 1, 1, 1, 0, 1],
        D: ["x", "x", "x", "Vào", "Vào", "Vào", "x"],
        labels: stepLabels,
      }),
      p("<span class='small text-2'>Vùng gạch chéo nghĩa là giá trị chưa xác định hoặc chưa hợp lệ. Thông số thời gian chi tiết của chip thật phức tạp hơn; ở đây ta chỉ quan tâm <em>thứ tự</em> các sự kiện.</span>"),
      exampleCard("Ví dụ 3: đọc ô (hàng " + MINI.row + ", cột " + MINI.col + ") của chip 64K × 1", {
        given: "Dùng chip ở Ví dụ 2 (8 chân A). Liệt kê các bước của một chu kỳ đọc ô ở hàng " + MINI.row + ", cột " + MINI.col + ".",
        steps: [
          ["Đặt " + MINI.rowBits + " (hàng " + MINI.row + ") lên 8 chân A.", "Hàng đi trước vì chip cần biết hàng nào để mở cả hàng đó."],
          [RAS + " ↓: mạch chốt hàng giữ " + MINI.rowBits + ".", "Cạnh xuống của " + RAS + " là lệnh “chốt nửa hàng”; từ giờ chân A không cần giữ nửa hàng nữa."],
          ["Đặt " + MINI.colBits + " (cột " + MINI.col + ") lên <em>chính 8 chân đó</em>.", "Chân được dùng lại lần hai; không có chân riêng cho cột."],
          [CAS + " ↓: mạch chốt cột giữ " + MINI.colBits + ".", "Bây giờ chip biết đủ cả hàng lẫn cột."],
          [RW + " = 1: bit tại giao điểm hàng " + MINI.row + ", cột " + MINI.col + " ra chân D.", "Mức 1 của " + RW + " là lệnh đọc."],
          ["Đưa " + RAS + " và " + CAS + " lên cao, kết thúc chu kỳ.", "Chip sẵn sàng cho lần truy cập sau."],
        ],
        result: "8 chân A mang " + 2 + " nửa địa chỉ (" + 16 + " bit) trong hai lần; D có bit của ô cần đọc.",
        check: "Thứ tự trên giản đồ: " + RAS + " xuống ở bước ②, " + CAS + " xuống ở bước ④. " + CAS + " luôn xuống <em>sau</em> " + RAS + " vì cột phải đến sau hàng.",
        mistake: "Gửi cột trước hàng, hoặc quên rằng " + RAS + ", " + CAS + " <strong>tích cực mức thấp</strong> (chốt khi xuống 0, không phải khi lên 1).",
      }),
      tryCard("Muốn <em>ghi</em> bit 1 vào đúng ô đó thì trình tự khác gì so với đọc?", "Hai nửa địa chỉ và " + RAS + ", " + CAS + " làm y như cũ. Khác ở " + RW + " = 0 và chân D phải mang sẵn bit 1 ổn định khi chip ghi."),
      p("<strong>Tóm ý:</strong> chu kỳ truy cập = hàng, " + RAS + " ↓, cột, " + CAS + " ↓, rồi dữ liệu (đọc: ra; ghi: vào) theo " + RW + "."),

      // --- 3d. Page mode ---
      el("h3", { text: "Đọc theo trang (page mode): hàng đã chốt thì đừng gửi lại" }),
      p("Mỗi chu kỳ thường mất thời gian cho <em>cả hai</em> bước chốt. Nhưng nếu cần đọc nhiều ô <strong>cùng hàng</strong> thì gửi lại hàng là phí. Ý tưởng: <strong>giữ " + RAS + " ở mức thấp</strong> (hàng được giữ nguyên), chỉ <strong>đổi địa chỉ cột và nhấp " + CAS + "</strong> cho từng ô."),
      p("<strong>Trang (page):</strong> tập hợp mọi ô có cùng địa chỉ hàng. Theo quy ước của bài, chip 1M có 1024 trang, mỗi trang 1024 ô."),
      dramDiagram({
        steps: 10,
        A: ["x", "Hàng", "Hàng", "Cột 1", "Cột 1", "Cột 2", "Cột 2", "Cột 3", "Cột 3", "x"],
        RASv: [1, 1, 0, 0, 0, 0, 0, 0, 0, 1],
        CASv: [1, 1, 1, 1, 0, 1, 0, 1, 0, 1],
        RWv: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        D: ["x", "x", "x", "x", "d1", "x", "d2", "x", "d3", "x"],
        labels: pageStepLabels,
      }),
      p("Nhìn giản đồ: " + RAS + " chỉ xuống <em>một lần</em>; " + CAS + " xuống ba lần, mỗi lần chốt một cột mới và cho ra một ô (d1, d2, d3). Bước gửi hàng chỉ xảy ra một lần cho cả ba ô."),
      p("Để thấy lợi ích, ta dùng số liệu <strong>minh họa tự đặt</strong> (không phải của một chip thật): chu kỳ thường mất " + T_NORMAL + " ns cho mỗi ô; ở chế độ trang, ô đầu vẫn mất " + T_FIRST + " ns (phải gửi cả hàng lẫn cột), mỗi ô tiếp theo chỉ " + T_NEXT + " ns."),
      exampleCard("Ví dụ 4: đọc 1024 ô cùng hàng, thường và theo trang", {
        given: "Dùng số liệu minh họa: thường " + T_NORMAL + " ns/ô; theo trang: ô đầu " + T_FIRST + " ns, mỗi ô sau " + T_NEXT + " ns. Đọc hết 1024 ô của một hàng mất bao lâu mỗi cách?",
        steps: [
          ["Cách thường: mỗi ô là một chu kỳ trọn vẹn: " + FULL_ROW + " × " + T_NORMAL + " = " + grp(T_ROW_NORMAL) + " ns ≈ " + dec(T_ROW_NORMAL / 1000, 1) + " µs.", "Mỗi ô đều gửi lại cả hàng lẫn cột, nên cùng giá " + T_NORMAL + " ns."],
          ["Theo trang: ô đầu " + T_FIRST + " ns; còn " + (FULL_ROW - 1) + " ô sau, mỗi ô " + T_NEXT + " ns: " + T_FIRST + " + " + (FULL_ROW - 1) + " × " + T_NEXT + " = " + grp(T_ROW_PAGE) + " ns ≈ " + dec(T_ROW_PAGE / 1000, 1) + " µs.", "Hàng chỉ gửi và chốt một lần, ở ô đầu; các ô sau chỉ cần nhấp " + CAS + "."],
          ["Tỉ số: " + grp(T_ROW_NORMAL) + " / " + grp(T_ROW_PAGE) + " ≈ " + dec(SPEEDUP) + ".", "So sánh hai thời gian cho cùng một công việc."],
        ],
        result: "Thường ≈ " + dec(T_ROW_NORMAL / 1000, 1) + " µs; theo trang ≈ " + dec(T_ROW_PAGE / 1000, 1) + " µs: nhanh khoảng " + dec(SPEEDUP) + " lần.",
        check: "Tiết kiệm = " + grp(T_ROW_NORMAL) + " − " + grp(T_ROW_PAGE) + " = " + grp(T_ROW_NORMAL - T_ROW_PAGE) + " ns, và " + (FULL_ROW - 1) + " × (" + T_NORMAL + " − " + T_NEXT + ") = " + grp((FULL_ROW - 1) * (T_NORMAL - T_NEXT)) + " ns ✓: mỗi ô sau ô đầu tiết kiệm " + (T_NORMAL - T_NEXT) + " ns.",
        mistake: "Nghĩ rằng theo trang nhanh với <strong>mọi</strong> chuỗi truy cập. Chỉ khi các ô <strong>cùng hàng</strong> mới được lợi; đổi sang hàng khác phải gửi lại hàng.",
      }),
      tryCard("Đọc 8 ô cùng hàng với số liệu trên: thường và theo trang mất bao nhiêu ns?", "Thường: 8 × " + T_NORMAL + " = <strong>" + normalTime(8) + " ns</strong>. Theo trang: " + T_FIRST + " + 7 × " + T_NEXT + " = <strong>" + pageTime(8) + " ns</strong>."),
      p("<strong>Tóm ý:</strong> trang = các ô cùng hàng. Giữ " + RAS + " thấp, chỉ đổi cột và nhấp " + CAS + " ⇒ bỏ được bước gửi hàng cho mọi ô sau ô đầu."),

      // --- 3e. Refresh styles ---
      el("h3", { text: "Hai kiểu làm tươi: " + RAS + "-only và " + CAS + " trước " + RAS }),
      p("Ở bài trước ta biết DRAM phải <strong>làm tươi</strong> từng hàng. Câu hỏi mới: <em>ai cung cấp địa chỉ của hàng cần làm tươi?</em> Có hai cách:"),
      tableCard(
        ["Kiểu", "Tín hiệu", "Địa chỉ hàng đến từ đâu?"],
        [
          ["<strong>" + RAS + "-only</strong>", RAS + " ↓, giữ " + CAS + " ở mức cao", "Mạch ngoài đưa lên chân A; " + RAS + " chốt nó. Mạch ngoài phải tự đếm hàng."],
          ["<strong>" + CAS + " trước " + RAS + "</strong> (CBR)", CAS + " ↓ <em>trước</em>, rồi " + RAS + " ↓", "Một <strong>bộ đếm bên trong chip</strong> tự tạo địa chỉ hàng; mỗi lần làm tươi bộ đếm tăng 1."],
        ],
        { wide: true },
      ),
      p("Với CBR, chip dùng một <strong>bộ chọn dữ liệu (MUX)</strong> để chọn giữa hai nguồn: địa chỉ từ chân A (khi truy cập bình thường) hoặc giá trị bộ đếm (khi làm tươi). Chip nhận ra chế độ làm tươi nhờ thứ tự “" + CAS + " xuống trước " + RAS + "”, thứ tự này không bao giờ xuất hiện trong chu kỳ đọc/ghi thường (ở đó " + RAS + " luôn xuống trước)."),
      exampleCard("Ví dụ 5: bộ đếm làm tươi bên trong chip 1024 hàng", {
        given: "Chip có " + ROWS + " hàng, bộ đếm 10 bit đang giữ " + CBR_START + ". Bộ điều khiển thực hiện 4 lần làm tươi CBR liên tiếp. Những hàng nào được làm tươi?",
        steps: [
          ["Lần 1: bộ đếm = " + CBR_ROWS[0] + " ⇒ làm tươi hàng " + CBR_ROWS[0] + ", rồi bộ đếm tăng lên " + (CBR_ROWS[0] + 1) + ".", "CBR: chip lấy địa chỉ hàng từ bộ đếm, không cần mạch ngoài đưa địa chỉ."],
          ["Lần 2: hàng " + CBR_ROWS[1] + "; lần 3: hàng " + CBR_ROWS[2] + ".", "Mỗi lần bộ đếm tăng đúng 1."],
          ["Lần 4: bộ đếm đã tới " + ROWS + " nhưng bộ đếm 10 bit chỉ đếm tới " + (ROWS - 1) + ", nên quay về <strong>" + CBR_ROWS[3] + "</strong>.", "Bộ đếm 10 bit có " + ROWS + " giá trị (0…" + (ROWS - 1) + "); sau giá trị lớn nhất nó quay về 0."],
        ],
        result: "Các hàng được làm tươi: " + CBR_ROWS.join(", ") + " (quay vòng).",
        check: "Sau đúng " + ROWS + " lần CBR, mọi hàng được làm tươi đúng một lần. Nếu cách nhau " + dec(GAP_US, 4) + " µs (làm tươi phân tán) thì " + ROWS + " × " + dec(GAP_US, 4) + " = " + (ROWS * GAP_US) / 1000 + " ms, đúng chu kỳ làm tươi 8 ms.",
        mistake: "Nhầm hai tên: ở RAS-only <strong>mạch ngoài</strong> cung cấp địa chỉ hàng; ở CBR thì <strong>chip tự tạo</strong> bằng bộ đếm.",
      }),
      p("<strong>Tóm ý:</strong> " + RAS + "-only: địa chỉ hàng từ ngoài. CBR: " + CAS + " xuống trước, bộ đếm trong chip tự cung cấp địa chỉ hàng."),

      // --- 3f. Types of DRAM ---
      el("h3", { text: "Các loại DRAM: FPM, EDO, BEDO, SDRAM" }),
      p("Cùng một ý ma trận 1T1C, nhưng cách <em>đưa dữ liệu ra</em> được cải tiến dần để nhanh hơn:"),
      tableCard(
        ["Loại", "Điểm mới", "Vì sao nhanh hơn"],
        [
          ["<strong>FPM</strong><br><span class='small'>fast page mode</span>", "Đọc theo trang.", "Không gửi lại hàng. Nhưng khi " + CAS + " lên cao thì dữ liệu ra bị <em>cấm</em>, nên phải chờ ô trước xong mới sang ô sau."],
          ["<strong>EDO</strong><br><span class='small'>extended data output</span>", "Khi " + CAS + " lên cao, dữ liệu ra <strong>không bị cấm</strong>; giữ đến lần " + CAS + " kế.", "Có thể đặt cột kế tiếp trong lúc dữ liệu cũ còn ở đầu ra: hai việc <em>chồng lấn</em>, chu kỳ mỗi ô ngắn lại."],
          ["<strong>BEDO</strong><br><span class='small'>burst EDO</span>", "EDO + truy xuất <strong>burst</strong>: một địa chỉ cột, chip tự đưa ra 4 ô liên tiếp.", "Không phải gửi từng cột, giống ý burst của SRAM đồng bộ ở bài trước."],
          ["<strong>SDRAM</strong><br><span class='small'>synchronous DRAM</span>", "Hoạt động <strong>đồng bộ với clock</strong> của hệ thống.", "Giống SRAM đồng bộ: thao tác chạy theo nhịp clock, CPU không phải chờ DRAM xong mới làm việc khác."],
        ],
        { wide: true },
      ),
      p("<span class='small text-2'>Đây là thứ tự ra đời: FPM → EDO → BEDO → SDRAM. Mỗi loại giữ ý của loại trước và thêm một cải tiến.</span>"),
      exampleCard("Ví dụ 6: đọc 4 ô cùng hàng bằng FPM và EDO", {
        given: "Số liệu <strong>minh họa tự đặt</strong>: ô đầu mất " + T_FIRST + " ns ở cả hai loại; mỗi ô sau mất " + T_FPM + " ns (FPM) hoặc " + T_EDO + " ns (EDO). Đọc " + TYPES_CELLS + " ô cùng hàng mất bao lâu?",
        steps: [
          ["FPM: " + T_FIRST + " + " + (TYPES_CELLS - 1) + " × " + T_FPM + " = <strong>" + fpm4 + " ns</strong>.", "Ô đầu gồm gửi hàng và cột; ba ô sau chỉ đổi cột."],
          ["EDO: " + T_FIRST + " + " + (TYPES_CELLS - 1) + " × " + T_EDO + " = <strong>" + edo4 + " ns</strong>.", "Mỗi ô sau ngắn hơn vì EDO đặt cột kế tiếp khi dữ liệu cũ vẫn còn ở đầu ra."],
          ["Chênh lệch: " + fpm4 + " − " + edo4 + " = " + (fpm4 - edo4) + " ns.", "Cùng việc, EDO xong sớm hơn."],
        ],
        result: "FPM " + fpm4 + " ns; EDO " + edo4 + " ns; EDO nhanh hơn " + (fpm4 - edo4) + " ns.",
        check: (TYPES_CELLS - 1) + " × (" + T_FPM + " − " + T_EDO + ") = " + (TYPES_CELLS - 1) * (T_FPM - T_EDO) + " ns ✓, đúng bằng chênh lệch.",
        mistake: "Nghĩ EDO nhanh hơn vì xung nhịp nhanh hơn hay vì có burst. Nguyên nhân là <strong>dữ liệu ra không bị cấm khi " + CAS + " lên</strong>, nên các bước chồng lấn.",
      }),
      p("<strong>Tóm ý:</strong> FPM = đọc theo trang; EDO = dữ liệu ra được giữ nên chồng lấn; BEDO = EDO + burst 4 ô; SDRAM = đồng bộ theo clock."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const EDGE = splitAddr(0x5a3ff, 20);
  const NEXT = splitAddr(0x5a400, 20);
  container.appendChild(
    section(
      "Ví dụ từng bước: một địa chỉ 20 bit, rồi ba ô liên tiếp",
      p("Ta quay lại chip <strong>1M × 1</strong> (20 bit địa chỉ, 10 chân A<sub>9</sub>…A<sub>0</sub>, ma trận 1024 × 1024) và dùng quy ước của bài: hàng = bit 19…10, cột = bit 9…0."),
      exampleCard("Ví dụ 7: gửi địa chỉ 0x" + hex(ADDR, 5) + " bằng hai lần trên 10 chân", {
        given: "Đọc ô có địa chỉ <span class='mono'>0x" + hex(ADDR, 5) + "</span> của chip 1M × 1. Hàng, cột là bao nhiêu và chân A mang gì ở hai lần gửi?",
        steps: [
          ["Đổi hex sang nhị phân, mỗi chữ số 4 bit: 0x" + hex(ADDR, 5) + " = " + ADDR_BITS.replace(/(.{4})(?=.)/g, "$1 ") + "<sub>2</sub> (20 bit).", "Chữ số hex nào cũng bằng đúng 4 bit; 5 chữ số cho 20 bit khớp với N = 20."],
          ["Cắt đôi: 10 bit đầu = <strong>" + SPLIT.rowBits + "</strong>, 10 bit sau = <strong>" + SPLIT.colBits + "</strong>.", "Theo quy ước của bài: nửa cao là hàng, nửa thấp là cột."],
          ["Đổi từng nửa: hàng " + SPLIT.rowBits + "<sub>2</sub> = <strong>" + SPLIT.row + "</strong>; cột " + SPLIT.colBits + "<sub>2</sub> = <strong>" + SPLIT.col + "</strong>.", "Mỗi nửa là một số 10 bit từ 0 đến 1023, khớp với ma trận 1024 × 1024."],
          ["Lần 1: đặt " + SPLIT.rowBits + " lên A<sub>9</sub>…A<sub>0</sub>, rồi " + RAS + " ↓.", "Hàng đi trước, " + RAS + " chốt nó."],
          ["Lần 2: đặt " + SPLIT.colBits + " lên <em>cùng các chân</em>, rồi " + CAS + " ↓.", "Cột đến sau, " + CAS + " chốt nó; sau bước này chip có đủ 20 bit."],
        ],
        result: "Ô ở <strong>hàng " + SPLIT.row + ", cột " + SPLIT.col + "</strong>. Chân A mang " + SPLIT.rowBits + " rồi " + SPLIT.colBits + ".",
        check: SPLIT.row + " × 1024 + " + SPLIT.col + " = " + PAGE_BACK + " = 0x" + hex(PAGE_BACK, 5) + " ✓. Hai nửa 10 bit ghép lại thành 20 bit, đúng địa chỉ ban đầu.",
        mistake: "Cắt sai chỗ (ví dụ 8 bit + 12 bit). Ma trận vuông 1024 × 1024 luôn cần hai nửa <strong>bằng nhau</strong>, mỗi nửa 10 bit.",
      }),
      tryCard("Với chip 1M × 1 và quy ước của bài, địa chỉ <span class='mono'>0x" + hex(EX2_ADDR, 5) + "</span> ở hàng, cột nào? (Đây cũng là bài tập 2 ở dưới; bạn thử trước khi xem.)", "0x" + hex(EX2_ADDR, 5) + " = " + bin(EX2_ADDR, 20).slice(0, 10) + " " + bin(EX2_ADDR, 20).slice(10) + "<sub>2</sub> ⇒ hàng <strong>" + EX2.row + "</strong>, cột <strong>" + EX2.col + "</strong>."),

      exampleCard("Ví dụ 8: đọc ba ô liên tiếp theo trang, rồi bước qua ranh giới trang", {
        given: "Đọc ba ô có địa chỉ <span class='mono'>0x" + hex(PAGE[0].addr, 5) + "</span>, <span class='mono'>0x" + hex(PAGE[1].addr, 5) + "</span>, <span class='mono'>0x" + hex(PAGE[2].addr, 5) + "</span>. Có thể dùng đọc theo trang không? Cần gửi gì?",
        steps: [
          ["Tách từng địa chỉ: " + PAGE.map((x) => "0x" + hex(x.addr, 5) + " ⇒ hàng " + x.row + ", cột " + x.col).join("; ") + ".", "Cộng 1 vào địa chỉ chỉ làm thay đổi các bit thấp (cột), trừ khi cột đã đầy."],
          ["Cả ba có cùng hàng <strong>" + SPLIT.row + "</strong> ⇒ chúng cùng một trang, dùng được đọc theo trang.", "Điều kiện của page mode là các ô cùng hàng."],
          ["Gửi hàng một lần: đặt " + SPLIT.rowBits + ", " + RAS + " ↓ và <em>giữ</em> " + RAS + " ở mức thấp.", "Hàng đã chốt; không phải gửi lại."],
          ["Với mỗi ô: đặt cột rồi nhấp " + CAS + ": " + PAGE.map((x) => x.colBits + " (cột " + x.col + ")").join(", ") + ".", "Chỉ nửa cột đổi; mỗi lần " + CAS + " xuống chip chốt cột mới và cho ra một ô."],
          ["Kết thúc: đưa " + RAS + " và " + CAS + " lên cao.", "Trang xong."],
        ],
        result: "Một lần " + RAS + " ↓, ba lần " + CAS + " ↓. Cột lần lượt " + PAGE.map((x) => x.col).join(", ") + ".",
        check: "Thời gian theo số liệu minh họa: " + T_FIRST + " + 2 × " + T_NEXT + " = " + pageTime(3) + " ns, so với 3 × " + T_NORMAL + " = " + normalTime(3) + " ns nếu mỗi ô một chu kỳ thường.",
        mistake: "Cho rằng hai địa chỉ liên tiếp <strong>luôn</strong> cùng trang. Hãy xem ví dụ tự thử dưới: ở cột cuối cùng của hàng thì không.",
      }),
      tryCard("Đọc tiếp hai ô liên tiếp <span class='mono'>0x" + hex(0x5a3ff, 5) + "</span> rồi <span class='mono'>0x" + hex(0x5a400, 5) + "</span>. Có còn cùng trang không?", "Không. 0x" + hex(0x5a3ff, 5) + " ⇒ hàng " + EDGE.row + ", cột " + EDGE.col + " (cột cuối); 0x" + hex(0x5a400, 5) + " ⇒ hàng <strong>" + NEXT.row + "</strong>, cột " + NEXT.col + ". Cột đầy nên phần nhớ nhảy sang hàng kế; phải nhả " + RAS + " lên cao và gửi hàng mới."),
      p("<strong>Tóm ý:</strong> tách địa chỉ = cắt đôi rồi đổi từng nửa; các ô liên tiếp thường cùng hàng nên đọc theo trang rất có lợi, trừ khi vượt qua cột cuối của hàng."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: tự gửi địa chỉ hai nửa và so sánh hai cách đọc",
      el("h3", { text: "A. Gửi địa chỉ hai nửa" }),
      p("<strong>Cách dùng:</strong> gõ một địa chỉ hex 5 chữ số (chip 1M × 1), rồi bấm <strong>Bước tiếp</strong> từng bước. Quan sát: 10 chân A mang nửa nào, tín hiệu " + RAS + ", " + CAS + " khi nào xuống, mạch chốt nào sáng, và ô nào được chọn trên lưới."),
      p("<strong>Hãy dự đoán trước:</strong> trước mỗi lần bấm, tự nói xem bước kế sẽ làm gì (đặt nửa nào? tín hiệu nào xuống?). Hãy thử cả hai địa chỉ liên tiếp như 5A3C7 và 5A3C8: hàng có đổi không?"),
      addressSplitWidget(),
      p("<strong>Tóm ý:</strong> hai nửa đi qua cùng 10 chân ở hai lần; " + RAS + " chốt hàng, " + CAS + " chốt cột; ô được chọn chỉ xuất hiện sau khi <em>cả hai</em> mạch chốt đã nhận nửa của mình."),

      el("h3", { text: "B. Đọc thường và đọc theo trang" }),
      p("Kéo thanh trượt để chọn số ô cần đọc trong <strong>cùng một hàng</strong>. Hai thanh cho thấy tổng thời gian ở mỗi cách (số liệu minh họa: " + T_NORMAL + " ns mỗi ô thường; theo trang: ô đầu " + T_FIRST + " ns, ô sau " + T_NEXT + " ns). <strong>Dự đoán:</strong> khi chỉ đọc 1 ô, hai cách có khác nhau không? Khi đọc 1024 ô thì khác bao nhiêu?"),
      pageCompareWidget(),
      p("<strong>Tóm ý:</strong> với 1 ô hai cách bằng nhau (cùng phải gửi cả hàng và cột); càng đọc nhiều ô cùng hàng, đọc theo trang càng có lợi."),
    ),
  );

  // @@SECTION6
  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("dram-addressing", [
      {
        prompt: "DRAM 4M × 1 dùng đa hợp địa chỉ (ma trận vuông) cần mấy chân địa chỉ?",
        options: [{ label: "22" }, { label: "11" }, { label: "12" }, { label: "10" }],
        answer: 1,
        hint: "4M = 2 mũ mấy? Rồi chia đôi.",
        explanation: "4M = 2<sup>22</sup> ô nên N = 22; đa hợp cần N / 2 = 11 chân. 22 là số chân nếu không đa hợp; 10 là của chip 1M; 12 là của chip 16M.",
      },
      {
        prompt: "Tín hiệu nào chốt địa chỉ <strong>cột</strong>?",
        options: [{ label: RAS }, { label: CAS }, { label: RW }, { label: ov("OE") }],
        answer: 1,
        hint: "Chữ C trong tên tín hiệu là viết tắt của gì?",
        explanation: CAS + " (Column Address Strobe) chốt nửa cột. " + RAS + " chốt nửa hàng; " + RW + " chọn đọc hay ghi; " + ov("OE") + " cho phép đầu ra.",
      },
      {
        prompt: "Trong kiểu đọc theo trang, cái gì được giữ cố định?",
        options: [{ label: "Địa chỉ cột" }, { label: "Địa chỉ hàng" }, { label: "Dữ liệu" }, { label: RW }],
        answer: 1,
        hint: "Trang là tập các ô có chung điều gì?",
        explanation: "Trang là các ô cùng hàng, nên " + RAS + " giữ ở mức thấp và hàng không đổi; chỉ cột đổi theo từng lần " + CAS + ".",
      },
      {
        prompt: "EDO nhanh hơn FPM vì:",
        options: [
          { label: "Có burst" },
          { label: "Đồng bộ với clock" },
          { label: "Dữ liệu ra không bị cấm khi " + CAS + " lên cao" },
          { label: "Không cần làm tươi" },
        ],
        answer: 2,
        hint: "Điểm khác nằm ở chuyện gì xảy ra với dữ liệu ra khi " + CAS + " lên.",
        explanation: "EDO giữ dữ liệu ra đến lần " + CAS + " kế tiếp nên các bước chồng lấn. Burst là của BEDO, đồng bộ clock là của SDRAM, và mọi DRAM đều cần làm tươi.",
      },
      {
        prompt: "Kiểu làm tươi dùng bộ đếm bên trong chip để tự tạo địa chỉ hàng là:",
        options: [
          { label: RAS + "-only" },
          { label: CAS + " trước " + RAS },
          { label: "Đọc theo trang" },
          { label: "Làm tươi burst" },
        ],
        answer: 1,
        hint: "Thứ tự “CAS xuống trước” báo cho chip biết điều gì?",
        explanation: "Khi " + CAS + " xuống trước " + RAS + ", chip hiểu là làm tươi và lấy địa chỉ hàng từ bộ đếm bên trong (CBR). Ở " + RAS + "-only địa chỉ hàng do mạch ngoài đưa vào.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Hãy tự làm trước, mở gợi ý khi cần và chỉ mở đáp án để kiểm tra. Các bài tách địa chỉ dùng quy ước của bài: nửa cao là hàng, nửa thấp là cột."),
      exercise(
        "Bài 1 (dễ): kích thước ma trận",
        "DRAM 256K × 1 có ma trận vuông và dùng đa hợp. Có bao nhiêu hàng, bao nhiêu cột, bao nhiêu chân địa chỉ?",
        ["256K = 256 × 1024 = 2 mũ mấy?", "Số chân bằng một nửa số bit địa chỉ."],
        "256K = " + grp(EX1_WORDS) + " = 2<sup>" + EX1_N + "</sup> ⇒ N = " + EX1_N + ". Ma trận <strong>" + EX1_SIDE + " × " + EX1_SIDE + "</strong> (" + EX1_SIDE + " × " + EX1_SIDE + " = " + grp(EX1_SIDE * EX1_SIDE) + " ✓), <strong>" + EX1_PINS + " chân</strong> địa chỉ.",
      ),
      exercise(
        "Bài 2 (vừa): tách địa chỉ",
        "Chip 1M × 1, quy ước của bài (hàng = bit 19…10, cột = bit 9…0). Địa chỉ 0x" + hex(EX2_ADDR, 5) + " nằm ở hàng nào, cột nào?",
        ["Đổi 0x" + hex(EX2_ADDR, 5) + " sang 20 bit nhị phân (mỗi chữ số hex 4 bit).", "Cắt đôi 10 bit + 10 bit rồi đổi từng nửa sang thập phân."],
        "0x" + hex(EX2_ADDR, 5) + " = " + bin(EX2_ADDR, 20).replace(/(.{4})(?=.)/g, "$1 ") + "<sub>2</sub>. Hàng = " + bin(EX2_ADDR, 20).slice(0, 10) + "<sub>2</sub> = <strong>" + EX2.row + "</strong>; cột = " + bin(EX2_ADDR, 20).slice(10) + "<sub>2</sub> = <strong>" + EX2.col + "</strong>. Kiểm: " + EX2.row + " × 1024 + " + EX2.col + " = " + (EX2.row * 1024 + EX2.col) + " = 0x" + hex(EX2_ADDR, 5) + " ✓.",
      ),
      exercise(
        "Bài 3 (vừa): thời gian đọc theo trang",
        "Dùng số liệu minh họa của bài: thường " + T_NORMAL + " ns/ô; theo trang: ô đầu " + T_FIRST + " ns, mỗi ô sau " + T_NEXT + " ns. Đọc 16 ô cùng hàng mất bao nhiêu ns mỗi cách?",
        ["Cách thường: 16 chu kỳ như nhau.", "Cách theo trang: một ô đầu, rồi 15 ô sau."],
        "Thường: 16 × " + T_NORMAL + " = <strong>" + EX3_NORMAL + " ns</strong>. Theo trang: " + T_FIRST + " + 15 × " + T_NEXT + " = <strong>" + EX3_PAGE + " ns</strong>. Theo trang nhanh hơn " + (EX3_NORMAL - EX3_PAGE) + " ns (khoảng " + dec(EX3_NORMAL / EX3_PAGE) + " lần).",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời): vì sao đa hợp hợp với DRAM hơn SRAM nhỏ?",
        "Vì sao đa hợp địa chỉ phù hợp với DRAM nhưng SRAM nhỏ thường không dùng? Hãy giải thích bằng lời của bạn.",
        ["DRAM có dung lượng rất lớn: số bit địa chỉ là nhiều hay ít?", "Đa hợp tiết kiệm chân nhưng làm thêm điều gì với thời gian truy cập?"],
        "DRAM dung lượng rất lớn nên cần nhiều bit địa chỉ; đa hợp giảm số chân địa chỉ đi một nửa, nhờ vậy vỏ chip nhỏ, rẻ. SRAM nhỏ ít bit địa chỉ nên số chân không phải vấn đề, và SRAM ưu tiên tốc độ, mà đa hợp phải gửi địa chỉ hai lần (thêm một bước). Vì vậy SRAM thường đưa đủ địa chỉ ngay một lần.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>Đa hợp địa chỉ:</strong> gửi địa chỉ làm hai nửa qua cùng một bộ chân. " + RAS + " chốt nửa hàng, " + CAS + " chốt nửa cột; ma trận vuông 2<sup>N</sup> ô chỉ cần <strong>N/2 chân</strong>, dung lượng không đổi.",
        "Một chu kỳ truy cập: <strong>hàng, " + RAS + " ↓, cột, " + CAS + " ↓</strong>, rồi dữ liệu theo " + RW + ". " + RAS + ", " + CAS + " tích cực mức thấp. (Cách chia hàng = bit cao, cột = bit thấp là quy ước của bài.)",
        "<strong>Đọc theo trang:</strong> trang = các ô cùng hàng. Giữ " + RAS + " thấp, chỉ đổi cột và nhấp " + CAS + " ⇒ nhanh hơn nhiều khi đọc nhiều ô cùng hàng.",
        "Các loại DRAM: <strong>FPM → EDO → BEDO → SDRAM</strong> (đọc theo trang; dữ liệu ra được giữ nên chồng lấn; thêm burst; đồng bộ clock). Làm tươi: <strong>" + RAS + "-only</strong> (địa chỉ hàng từ ngoài) và <strong>" + CAS + " trước " + RAS + "</strong> (bộ đếm trong chip).",
        "Bài kế tiếp: DRAM và SRAM đều mất dữ liệu khi tắt điện. Ta chuyển sang bộ nhớ <strong>không bay hơi</strong>: ROM.",
      ]),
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

// Block diagram of the two address branches inside a multiplexed DRAM.
function blockDiagram(pins, side) {
  const box = (html, bg) =>
    el("div", {
      html,
      style: {
        background: bg, border: "1.5px solid " + COLORS.borderStrong, borderRadius: "8px",
        padding: "6px 10px", textAlign: "center", fontSize: "13px", minWidth: "96px", flex: "0 0 auto",
      },
    });
  const arrow = () => el("span", { text: "→", style: { fontWeight: "700", color: COLORS.text2, flex: "0 0 auto" } });
  const branch = (strobe, latch, dec, pick, bg) =>
    el("div", { style: { display: "flex", alignItems: "center", gap: "6px", margin: "6px 0" } }, [
      box(strobe, COLORS.butter), arrow(), box(latch, bg), arrow(), box(dec, bg), arrow(), box(pick, COLORS.surface2),
    ]);
  return el("div", { style: { overflowX: "auto", margin: "10px 0" } }, [
    el("div", { class: "card", style: { padding: "10px 12px", minWidth: "560px" } }, [
      el("div", { class: "small", html: "<strong>" + pins + " chân A<sub>" + (pins - 1) + "</sub>…A<sub>0</sub></strong> (dùng chung, đi vào cả hai nhánh)" }),
      branch(RAS + " ↓", "Chốt địa chỉ <strong>hàng</strong>", "Giải mã hàng<br>" + pins + " → " + side, "chọn 1 trong " + side + " <strong>hàng</strong>", COLORS.mint),
      branch(CAS + " ↓", "Chốt địa chỉ <strong>cột</strong>", "Giải mã cột<br>" + pins + " → " + side, "chọn 1 trong " + side + " <strong>cột</strong>", COLORS.sky),
      el("div", { class: "small", html: "Giao điểm của hàng được chọn và cột được chọn = <strong>một tế bào</strong> ⇒ bit đọc/ghi qua chân dữ liệu D." }),
    ]),
  ]);
}

const SVG_NS = "http://www.w3.org/2000/svg";
function svgEl(tag, attrs, parent) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

// Widget A: send the address in two halves, step by step.
function addressSplitWidget() {
  const STEPS = [
    "Đang nghỉ: " + RAS + " và " + CAS + " đều ở mức cao, chưa có gì được chốt.",
    "Bước ①: đặt <strong>nửa hàng</strong> lên 10 chân A.",
    "Bước ②: hạ " + RAS + " ⇒ mạch <strong>chốt hàng</strong> giữ lại nửa hàng.",
    "Bước ③: đặt <strong>nửa cột</strong> lên cùng 10 chân A (nửa hàng đã nằm trong mạch chốt nên không mất).",
    "Bước ④: hạ " + CAS + " ⇒ mạch <strong>chốt cột</strong> giữ lại nửa cột.",
    "Bước ⑤: đủ hàng và cột ⇒ ô ở giao điểm được chọn (sáng trên lưới).",
  ];
  const state = { addr: ADDR, step: 0, text: hex(ADDR, 5) };
  const root = el("div", { class: "card", style: { padding: "12px" } });
  const body = el("div");
  const msg = el("div", { class: "small", style: { color: COLORS.error, minHeight: "18px" } });

  const input = el("input", {
    type: "text", value: state.text, size: "7", maxLength: "5", "aria-label": "Địa chỉ 20 bit (hex, 5 chữ số)",
    style: { fontFamily: "monospace", padding: "5px 7px", fontSize: "15px" },
    onInput: () => {
      const t = input.value.trim();
      if (/^[0-9a-fA-F]{1,5}$/.test(t)) {
        state.addr = parseInt(t, 16);
        state.step = 0;
        msg.textContent = "";
        draw();
      } else msg.textContent = "Nhập 1 đến 5 chữ số hex (0-9, A-F).";
    },
  });
  const btn = (label, fn, primary) => el("button", { type: "button", class: "btn btn-sm" + (primary ? " btn-primary" : ""), text: label, onClick: fn });

  const lamp = (label, v) => {
    const bg = v === 1 ? COLORS.logic1Bg : v === 0 ? COLORS.logic0Bg : COLORS.surface3;
    const bd = v === 1 ? COLORS.logic1 : v === 0 ? COLORS.logic0 : COLORS.border;
    return el("div", { style: { display: "inline-block", textAlign: "center", margin: "1px" } }, [
      el("div", { html: label, class: "small text-3" }),
      el("span", {
        text: v == null ? "–" : String(v),
        style: { display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: "26px", height: "28px", borderRadius: "6px", fontFamily: "monospace", fontWeight: "700", background: bg, border: "1.5px solid " + bd },
      }),
    ]);
  };

  const levelBadge = (name, v) =>
    el("span", { html: name + " = <strong>" + v + "</strong>", style: { display: "inline-block", padding: "3px 8px", borderRadius: "6px", marginRight: "6px", fontFamily: "monospace", background: v === 0 ? COLORS.logic0Bg : COLORS.logic1Bg, border: "1.5px solid " + (v === 0 ? COLORS.logic0 : COLORS.logic1) } });

  const latchBox = (title, content, on) =>
    el("div", { style: { flex: "1 1 180px", padding: "8px 10px", borderRadius: "8px", border: "1.5px solid " + (on ? COLORS.mintDeep : COLORS.border), background: on ? COLORS.mint : COLORS.surface2 } }, [
      el("div", { class: "small", html: title }),
      el("div", { html: content, style: { fontFamily: "monospace", fontWeight: "700", marginTop: "2px" } }),
    ]);

  function grid(s, step) {
    const N = 32, C = 8;
    const rb = s.row >> 5, cb = s.col >> 5;
    const svg = svgEl("svg", { viewBox: `0 0 ${N * C} ${N * C}`, width: N * C, height: N * C, role: "img", "aria-label": "Lưới thu nhỏ của ma trận 1024 × 1024" });
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        let fill = COLORS.surface2;
        const inRow = step >= 2 && r === rb;
        const inCol = step >= 4 && c === cb;
        if (inRow) fill = COLORS.mint;
        if (inCol) fill = COLORS.sky;
        if (step >= 5 && r === rb && c === cb) fill = COLORS.logic1;
        svgEl("rect", { x: c * C, y: r * C, width: C, height: C, fill, stroke: COLORS.border, "stroke-width": 0.5 }, svg);
      }
    }
    return el("div", { style: { overflowX: "auto" } }, [svg]);
  }

  function draw() {
    clear(body);
    const s = splitAddr(state.addr, 20);
    const step = state.step;
    const shown = step === 0 ? null : step <= 2 ? s.rowBits : s.colBits;
    const lamps = [];
    for (let i = 0; i < 10; i++) lamps.push(lamp("A<sub>" + (9 - i) + "</sub>", shown == null ? null : Number(shown[i])));

    body.appendChild(el("div", { style: { margin: "8px 0" } }, [
      el("div", { html: "Địa chỉ 0x<strong>" + hex(state.addr, 5) + "</strong> = " + bin(state.addr, 20) + "<sub>2</sub> ⇒ nửa hàng <span class='mono'>" + s.rowBits + "</span> (" + s.row + "), nửa cột <span class='mono'>" + s.colBits + "</span> (" + s.col + ")" }),
    ]));
    body.appendChild(el("div", { style: { padding: "8px 10px", background: COLORS.butter, borderRadius: "8px", margin: "6px 0" }, html: STEPS[step] }));
    body.appendChild(el("div", { style: { margin: "6px 0", overflowX: "auto", whiteSpace: "nowrap" } }, [
      el("span", { class: "small", text: "10 chân A: " }), ...lamps,
    ]));
    body.appendChild(el("div", { style: { margin: "6px 0" } }, [levelBadge(RAS, step >= 2 ? 0 : 1), levelBadge(CAS, step >= 4 ? 0 : 1)]));
    body.appendChild(el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", margin: "6px 0" } }, [
      latchBox("Chốt hàng (" + RAS + ")", step >= 2 ? s.rowBits + " = hàng " + s.row : "chưa chốt", step >= 2),
      latchBox("Chốt cột (" + CAS + ")", step >= 4 ? s.colBits + " = cột " + s.col : "chưa chốt", step >= 4),
    ]));
    body.appendChild(dramDiagram({
      steps: 6,
      A: ["x", "Hàng " + s.row, "Hàng " + s.row, "Cột " + s.col, "Cột " + s.col, "Cột " + s.col],
      RASv: [1, 1, 0, 0, 0, 0],
      CASv: [1, 1, 1, 1, 0, 0],
      RWv: [1, 1, 1, 1, 1, 1],
      D: ["x", "x", "x", "x", "x", "Bit"],
      labels: ["nghỉ", "①", "②", "③", "④", "⑤"],
      highlightStep: step,
    }));
    body.appendChild(el("div", { class: "small text-2", style: { margin: "8px 0 2px" }, html: "Lưới thu nhỏ 32 × 32: mỗi ô vuông gộp 32 × 32 ô thật (vì 1024 × 1024 ô thì không vẽ nổi). Màu xanh lá = hàng đã chốt, xanh dương = cột đã chốt, cam = ô được chọn." }));
    body.appendChild(grid(s, step));
    if (step >= 5) body.appendChild(el("div", { style: { marginTop: "6px", fontWeight: "600" }, html: "Ô được chọn: hàng " + s.row + ", cột " + s.col + " (ô vuông thu nhỏ hàng " + (s.row >> 5) + ", cột " + (s.col >> 5) + ")." }));
  }

  root.appendChild(el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" } }, [
    el("label", { html: "Địa chỉ hex: ", class: "small" }), input,
    btn("Bước tiếp", () => { if (state.step < 5) { state.step++; draw(); } }, true),
    btn("Bước trước", () => { if (state.step > 0) { state.step--; draw(); } }),
    btn("Về đầu", () => { state.step = 0; draw(); }),
  ]));
  root.appendChild(msg);
  root.appendChild(body);
  draw();
  return root;
}

// Widget B: normal read vs page-mode read of k cells in the same row.
function pageCompareWidget() {
  const state = { k: 8 };
  const root = el("div", { class: "card", style: { padding: "12px" } });
  const out = el("div");
  const label = el("strong");
  const slider = el("input", {
    type: "range", min: "1", max: String(FULL_ROW), value: String(state.k), "aria-label": "Số ô cần đọc trong cùng hàng",
    style: { width: "100%" },
    onInput: () => { state.k = Number(slider.value); draw(); },
  });

  const bar = (name, ns, max, color) =>
    el("div", { style: { margin: "8px 0" } }, [
      el("div", { class: "small", html: name + ": <strong>" + grp(ns) + " ns</strong> ≈ " + dec(ns / 1000, 2) + " µs" }),
      el("div", { style: { background: COLORS.surface2, borderRadius: "6px", overflow: "hidden", height: "22px" } }, [
        el("div", { style: { width: Math.max(0.5, (ns / max) * 100) + "%", height: "100%", background: color } }),
      ]),
    ]);

  function draw() {
    const k = state.k;
    const nT = normalTime(k);
    const nP = pageTime(k);
    label.textContent = "Số ô đọc trong cùng hàng: " + k;
    clear(out);
    out.appendChild(bar("Đọc thường (" + k + " × " + T_NORMAL + " ns)", nT, T_ROW_NORMAL, COLORS.peachDeep));
    out.appendChild(bar("Đọc theo trang (" + T_FIRST + " + " + (k - 1) + " × " + T_NEXT + " ns)", nP, T_ROW_NORMAL, COLORS.mintDeep));
    out.appendChild(el("div", { html: "Nhanh hơn: <strong>" + dec(nT / nP) + " lần</strong>; tiết kiệm " + grp(nT - nP) + " ns. <span class='small text-2'>(Thanh dùng chung thang đo với trường hợp đọc thường 1024 ô.)</span>" }));
  }

  root.appendChild(label);
  root.appendChild(slider);
  root.appendChild(out);
  draw();
  return root;
}
