// Lesson 83: SRAM không đồng bộ và bus ba trạng thái (C12-L4).
import { el, clear } from "../utils/dom.js";
import { COLORS } from "../utils/colors.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { addrLines, formatWords, bin, sig, sramMode, triState, resolveBus, memoryRWWidget, triStateBufferWidget } from "../utils/memory.js";

export default {
  id: "async-sram",
  order: 83,
  title: "SRAM không đồng bộ và bus ba trạng thái",
  subtitle: "Ba chân điều khiển CS̅, WE̅, OE̅ quyết định chip đọc, ghi hay “biến mất” khỏi bus.",
  objective:
    "Đọc ký hiệu logic của chip SRAM 32K × 8 (A0…A14, I/O0…I/O7, CS̅, WE̅, OE̅); lập bảng chế độ hoạt động theo CS̅, WE̅, OE̅; giải thích ngõ ra ba trạng thái (0, 1, Z) và vì sao nhiều chip dùng chung bus cần nó; mô tả tổ chức 256 hàng × 128 cột × 8 bit và cách chia bit địa chỉ cho giải mã hàng/cột.",
  render,
};

// ---------------------------------------------------------------------------
// Data of the lesson: every number in the text is computed here, not typed.
// ---------------------------------------------------------------------------
const CS = sig("CS", true);
const WE = sig("WE", true);
const OE = sig("OE", true);
const IO = (i) => "I/O<sub>" + i + "</sub>";

const WORDS = 32768; // 32K
const WIDTH = 8;
const NA = addrLines(WORDS); // 15
const ROWS = 256;
const COLS = 128;
const ROW_BITS = addrLines(ROWS); // 8
const COL_BITS = addrLines(COLS); // 7
const PINS_SIGNAL = NA + WIDTH + 3; // 26 signal pins (without power)

// Mode table rows: [CSn, WEn, OEn]
const MODE_ROWS = [[1, "x", "x"], [0, 1, 1], [0, 1, 0], [0, 0, 1]];
const modeOf = (cs, we, oe) => sramMode(cs, we === "x" ? 1 : we, oe === "x" ? 1 : oe);
const IO_TEXT = { standby: "Z", disabled: "Z", read: "Ngõ ra: dữ liệu ô đang chọn", write: "Ngõ vào: dữ liệu được ghi" };

// Example: read cell 0x1234 that holds 0xA5.
const ADDR = 0x1234;
const ADDR_BITS = bin(ADDR, NA); // 15 bits
const gap = (s) => s.replace(/(.{4})(?=.)/g, "$1 ");
const addrSpaced = ADDR_BITS.slice(0, 3) + " " + ADDR_BITS.slice(3, 7) + " " + ADDR_BITS.slice(7, 11) + " " + ADDR_BITS.slice(11);
const STORED = 0xa5;
const STORED_BITS = bin(STORED, WIDTH);
// Row / column split (assumption: A7..A0 -> row decoder, A14..A8 -> column decoder).
const ROW_OF = ADDR & (ROWS - 1);
const COL_OF = ADDR >> ROW_BITS;
const ROW_BITS_STR = bin(ROW_OF, ROW_BITS);
const COL_BITS_STR = bin(COL_OF, COL_BITS);

// Example: two chips on one bus.
const Y_DATA = 0x3c;
const Y_BITS = bin(Y_DATA, WIDTH);
const busOK = [...STORED_BITS].map((b, i) => resolveBus([triState(+b, true), triState(+Y_BITS[i], false)]));
const busBad = [...STORED_BITS].map((b, i) => resolveBus([triState(+b, true), triState(+Y_BITS[i], true)]));
const badCount = busBad.filter((r) => r.conflict).length;

// Tri-state buffer example table.
const TRI_ROWS = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([en, d]) => [en, d, triState(d, !!en)]);

// Another size for the matrix example: 16K x 8.
const M2_WORDS = 16384;
const M2_N = addrLines(M2_WORDS);
const M2_ROWS = 128;
const M2_RB = addrLines(M2_ROWS);
const M2_CB = M2_N - M2_RB;
const M2_COLS = 2 ** M2_CB;

// Exercise data.
const EX1_N = addrLines(8192);
const EX3_RB = addrLines(128);
const EX3_CB = addrLines(64);

// Small RAM content for the 8-cell widget.
const INITIAL = ["11001010", "00010111", "11110000", "01010101", "00111100", "10000001", "01101001", "11100011"];

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Đọc</strong> ký hiệu một chip SRAM " + formatWords(WORDS) + " × " + WIDTH + ": các chân địa chỉ, chân dữ liệu I/O và ba chân điều khiển " + CS + ", " + WE + ", " + OE + "." }),
        el("li", { html: "<strong>Lập</strong> bảng chế độ (chờ, cấm xuất, đọc, ghi) từ mức của ba chân điều khiển." }),
        el("li", { html: "<strong>Giải thích</strong> ngõ ra ba trạng thái (0, 1, Z) và vì sao nhiều chip chung một bus phải dùng nó." }),
        el("li", { html: "<strong>Mô tả</strong> cách chia bit địa chỉ cho giải mã hàng và giải mã cột trong ma trận " + ROWS + " hàng × " + COLS + " cột." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại: ô nhớ, bus, thao tác đọc/ghi (bài 81) và tế bào SRAM, đường chọn hàng (bài 82). Tín hiệu <em>tích cực mức thấp</em> (có gạch trên) bạn đã gặp ở chương mạch tổ hợp.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: một micro cho cả lớp",
      p("Cả lớp chỉ có <strong>một micro chung</strong>. Cô giáo gọi tên một bạn, bạn đó nói vào micro, cả lớp nghe được. Nếu hai bạn cùng nói một lúc thì không ai nghe rõ."),
      p("Luật của lớp rất nghiêm: bạn <strong>không được gọi tên</strong> phải <strong>rời hẳn micro</strong>. Không được thì thầm “không”, cũng không được thì thầm “một”. Rời hẳn nghĩa là không ảnh hưởng gì đến micro."),
      p("Chip nhớ giống hệt vậy. Máy tính có nhiều chip nhớ, nhưng chỉ có <strong>một bus dữ liệu</strong> chung. Chip nào được chọn thì “nói” lên bus. Mọi chip còn lại phải “rời micro”. Trạng thái “rời micro” của dây tín hiệu có tên là <strong>tổng trở cao</strong>, ký hiệu <strong>Z</strong>."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Chỗ ví von khác thực tế: " }),
        el("span", { html: "bạn rời micro thì micro vẫn còn đó. Với chip, “rời bus” nghĩa là ngõ ra bị <em>ngắt điện học</em> khỏi dây, như rút phích cắm. Nó không còn lái dây lên mức cao hay xuống mức thấp." }),
      ]),
      p("<strong>Tóm ý:</strong> nhiều chip, một bus. Chỉ một chip được lái bus, các chip khác phải rời bus hoàn toàn. Bài này dạy cách chip làm điều đó."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  const modeTable = tableCard(
    [CS, WE, OE, "Chế độ", "I/O<sub>0</sub>…I/O<sub>7</sub>"],
    MODE_ROWS.map(([cs, we, oe]) => {
      const m = modeOf(cs, we, oe);
      const bold = m.mode === "read" || m.mode === "write";
      return [cs, we, oe, bold ? "<strong>" + m.label + "</strong>" : m.label, IO_TEXT[m.mode]];
    }),
    { wide: true },
  );
  const enRows = MODE_ROWS.filter(([, we, oe]) => we !== "x" && oe !== "x").map(([cs, we, oe]) => {
    const m = sramMode(cs, we, oe);
    return [cs, we, oe, m.enIn ? 1 : 0, m.enOut ? 1 : 0];
  });
  const triTable = tableCard(["Enable (EN)", "Dữ liệu vào D", "Ngõ ra"], TRI_ROWS.map(([en, d, o]) => [en, d, o === "Z" ? "<strong>Z</strong>" : o]));

  container.appendChild(
    section(
      "Khái niệm cốt lõi: chân chip, ba trạng thái, bảng chế độ, ma trận",

      // --- 3a. Không đồng bộ + chân ---
      el("h3", { text: "Chip SRAM không đồng bộ và các chân của nó" }),
      p("<strong>SRAM không đồng bộ</strong> (asynchronous SRAM) là chip SRAM phản ứng <em>ngay</em> khi mức tín hiệu ở các chân thay đổi. Nó không chờ cạnh xung <strong>CK</strong> (clock, xung nhịp) của hệ thống. “Không đồng bộ” chỉ có nghĩa là “không dùng clock”, không phải “chạy tùy tiện”."),
      p("Ta xét chip " + formatWords(WORDS) + " × " + WIDTH + ": " + WORDS + " ô, mỗi ô " + WIDTH + " bit. Các chân tín hiệu của nó là:"),
      tableCard(
        ["Chân", "Số dây", "Tên đầy đủ", "Vai trò"],
        [
          ["A<sub>0</sub>…A<sub>" + (NA - 1) + "</sub>", NA, "Address", "địa chỉ ô nhớ; vì " + formatWords(WORDS) + " = 2<sup>" + NA + "</sup> nên cần " + NA + " dây"],
          ["I/O<sub>0</sub>…I/O<sub>" + (WIDTH - 1) + "</sub>", WIDTH, "Input/Output", "dữ liệu; <strong>hai chiều</strong>: ngõ ra khi đọc, ngõ vào khi ghi"],
          [CS, 1, "Chip Select (chọn chip)", "bằng 0 thì chip được chọn"],
          [WE, 1, "Write Enable (cho phép ghi)", "bằng 0 thì cho phép ghi"],
          [OE, 1, "Output Enable (cho phép xuất)", "bằng 0 thì cho phép xuất dữ liệu ra I/O"],
        ],
        { wide: true },
      ),
      p("Gạch trên tên chân nghĩa là chân đó <strong>tích cực mức thấp</strong> (active-low): chân làm việc khi bằng <strong>0</strong>, nghỉ khi bằng 1. Các chân " + sig("A") + " và I/O không có gạch nên chúng bình thường: 1 là mức cao. Chân I/O dùng chung một bộ dây cho cả vào lẫn ra (không có hai bộ dây riêng), nên chip cần quy tắc để biết lúc nào I/O là ngõ vào, lúc nào là ngõ ra. Đó là việc của ba chân điều khiển."),
      exampleCard("Ví dụ 1: đếm chân tín hiệu của chip " + formatWords(WORDS) + " × " + WIDTH, {
        given: "Chip " + formatWords(WORDS) + " × " + WIDTH + " có bao nhiêu chân tín hiệu (chưa tính chân nguồn và đất)?",
        steps: [
          ["Địa chỉ: " + WORDS + " = 2<sup>" + NA + "</sup> nên " + NA + " chân.", "Bài 80: số ô = 2<sup>N</sup>, N là số đường địa chỉ."],
          ["Dữ liệu: " + WIDTH + " chân I/O.", "Mỗi bit của ô cần một dây; dây dùng chung cho cả đọc và ghi."],
          ["Điều khiển: 3 chân (" + CS + ", " + WE + ", " + OE + ").", "Chọn chip, cho phép ghi, cho phép xuất."],
          ["Tổng: " + NA + " + " + WIDTH + " + 3 = " + PINS_SIGNAL + ".", "Cộng ba nhóm chân không trùng nhau."],
        ],
        result: PINS_SIGNAL + " chân tín hiệu.",
        check: "Nếu nhầm là có hai bộ dây dữ liệu riêng (vào và ra) thì sẽ ra " + (NA + 2 * WIDTH + 3) + " chân, nhiều hơn " + WIDTH + " chân so với thực tế.",
        mistake: "Tính I/O thành hai bộ dây riêng. Trên chip này mỗi bit dữ liệu chỉ có một chân, dùng chung cho đọc và ghi.",
      }),
      tryCard("Chip 4K × 8 có bao nhiêu chân tín hiệu?", "4K = 4096 = 2<sup>12</sup> nên 12 chân địa chỉ. Tổng " + (addrLines(4096) + 8 + 3) + " chân (12 + 8 + 3)."),
      p("<strong>Tóm ý:</strong> chip " + formatWords(WORDS) + " × " + WIDTH + " có " + NA + " chân địa chỉ, " + WIDTH + " chân I/O hai chiều và 3 chân điều khiển tích cực mức thấp."),

      // --- 3b. Ba trạng thái ---
      el("h3", { text: "Ngõ ra ba trạng thái: 0, 1 và Z" }),
      p("Ngõ ra cổng thông thường luôn lái dây lên 1 hoặc xuống 0. Chip nhớ cần thêm một khả năng nữa: <strong>không lái dây</strong>. Trạng thái đó là <strong>Z</strong>, viết tắt của <strong>tổng trở cao</strong> (high impedance): dây của ngõ ra bị hở mạch, như rút phích cắm. Với dây bus, Z nghĩa là “chip này không có ý kiến gì”."),
      p("Ngõ ra có đủ ba trạng thái 0, 1, Z gọi là <strong>ngõ ra ba trạng thái</strong> (tri-state output). Nó dựng từ một <strong>bộ đệm ba trạng thái</strong> (tri-state buffer): bộ đệm có thêm chân <strong>Enable</strong> (EN, cho phép). Nếu EN = 1 thì ngõ ra bằng ngõ vào D. Nếu EN = 0 thì ngõ ra là Z. Trên ký hiệu có thêm một tam giác ngược ▽ cạnh chân ngõ ra."),
      triTable,
      exampleCard("Ví dụ 2: đọc bảng của bộ đệm ba trạng thái", {
        given: "Một bộ đệm ba trạng thái có D = 1. Ngõ ra là gì khi EN = 1, và khi EN = 0?",
        steps: [
          ["EN = 1, D = 1: ngõ ra = <strong>" + triState(1, true) + "</strong>.", "Bộ đệm được cho phép nên nó chép D ra ngõ ra."],
          ["EN = 0, D = 1: ngõ ra = <strong>" + triState(1, false) + "</strong>.", "Bộ đệm bị cấm nên ngắt ngõ ra khỏi dây, bất kể D là gì."],
          ["Đổi D = 0, EN = 0: ngõ ra vẫn <strong>" + triState(0, false) + "</strong>.", "Khi EN = 0, giá trị D không còn quan trọng."],
        ],
        result: "EN = 1: ngõ ra 1. EN = 0: ngõ ra Z (dù D bằng 0 hay 1).",
        check: "Trong bảng, cả hai hàng EN = 0 đều có ngõ ra Z; chỉ hai hàng EN = 1 mới cho ngõ ra bằng D.",
        mistake: "Coi Z là 0. Z không phải mức điện nào cả: dây không được lái. Nếu có chip khác đang lái dây lên 1 thì dây vẫn bằng 1, dù chip này đang ở Z.",
      }),
      tryCard("EN = 1, D = 0. Ngõ ra là gì? Còn nếu EN = 0, D = 0?", "EN = 1: ngõ ra 0 (chép D). EN = 0: ngõ ra Z. Hai trường hợp D giống nhau nhưng kết quả khác nhau: 0 là mức điện thật, Z là không lái."),
      p("<strong>Tóm ý:</strong> bộ đệm ba trạng thái: EN = 1 thì ngõ ra = D; EN = 0 thì ngõ ra = Z. Z không phải 0 và cũng không phải 1."),

      // --- 3c. Bảng chế độ ---
      el("h3", { text: "Bảng chế độ: ba chân điều khiển quyết định mọi thứ" }),
      p("Chip dùng ba chân " + CS + ", " + WE + ", " + OE + " để chọn một trong bốn chế độ. Ký hiệu <strong>x</strong> nghĩa là “không quan tâm” (giá trị nào cũng được):"),
      modeTable,
      p("Cách nhớ: <strong>" + CS + " = 1 là chip tắt hẳn</strong> (I/O ở Z, bất kể hai chân còn lại). Khi " + CS + " = 0, chân " + WE + " quyết định hướng: " + WE + " = 0 là ghi, " + WE + " = 1 là không ghi. Khi không ghi, chân " + OE + " là “van” cho phép dữ liệu đi ra: " + OE + " = 0 thì ra (đọc), " + OE + " = 1 thì chặn (Z)."),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Về chế độ ghi: " }),
        el("span", { html: "bảng trên viết ghi với " + OE + " = 1 để rõ ràng. Nhiều chip thật bỏ qua " + OE + " khi đang ghi (ghi được ưu tiên). Tổ hợp (" + CS + ", " + WE + ", " + OE + ") = (0, 0, 0) vì vậy không đưa vào bảng chính; ta coi nó là ghi." }),
      ]),
      p("Bên trong chip, hai tín hiệu cho phép được suy ra từ ba chân: <strong>bộ đệm vào</strong> (đưa dữ liệu từ chân I/O vào ô nhớ) mở khi “chip được chọn <em>và</em> đang ghi”; <strong>bộ đệm ra</strong> (đưa dữ liệu từ ô nhớ ra chân I/O, là bộ đệm ba trạng thái ở trên) mở khi “chip được chọn <em>và</em> không ghi <em>và</em> cho phép xuất”. Viết bằng mức điện thật trên chân:"),
      el("div", { class: "card", style: { padding: "10px", textAlign: "center", fontFamily: "monospace" } }, [
        el("div", { html: "EN<sub>vào</sub> = (" + CS + " = 0) VÀ (" + WE + " = 0)" }),
        el("div", { html: "EN<sub>ra</sub> = (" + CS + " = 0) VÀ (" + WE + " = 1) VÀ (" + OE + " = 0)" }),
      ]),
      exampleCard("Ví dụ 3: tính EN vào và EN ra từ mức các chân", {
        given: "Cho (" + CS + ", " + WE + ", " + OE + ") = (0, 1, 0). Bộ đệm nào mở? Chế độ là gì?",
        steps: [
          [CS + " = 0 nên điều kiện “chip được chọn” đúng.", "Chân tích cực mức thấp: 0 là đang tích cực."],
          ["EN<sub>vào</sub> = (" + CS + " = 0) VÀ (" + WE + " = 0): " + WE + " = 1 nên <strong>sai</strong>, EN<sub>vào</sub> = 0.", "Muốn ghi phải có " + WE + " = 0; ở đây chân này đang ở mức nghỉ."],
          ["EN<sub>ra</sub> = (" + CS + " = 0) VÀ (" + WE + " = 1) VÀ (" + OE + " = 0): cả ba đúng, EN<sub>ra</sub> = <strong>1</strong>.", "Chip được chọn, không ghi, và được phép xuất."],
          ["Chỉ bộ đệm ra mở ⇒ chế độ <strong>" + sramMode(0, 1, 0).label + "</strong>, I/O là ngõ ra.", "Bộ đệm ra mở thì dữ liệu ô đã chọn đi ra I/O."],
        ],
        result: "EN<sub>vào</sub> = 0, EN<sub>ra</sub> = 1 ⇒ chế độ đọc.",
        check: "Kiểm ba hàng có " + CS + " = 0 của bảng chế độ: (" + CS + ", " + WE + ", " + OE + ") = " + enRows.map((r) => "(" + r.slice(0, 3).join(",") + ") cho EN vào/ra = " + r[3] + "/" + r[4]).join("; ") + ". Không có hàng nào bật cả hai bộ đệm cùng lúc.",
        mistake: "Nghĩ rằng chân " + OE + " = 0 là đủ để đọc. Nếu " + CS + " = 1 thì chip không được chọn, I/O vẫn ở Z.",
      }),
      tryCard("(" + CS + ", " + WE + ", " + OE + ") = (0, 0, 1). EN<sub>vào</sub> và EN<sub>ra</sub> bằng bao nhiêu? Chế độ gì?", "EN<sub>vào</sub> = 1 (chip được chọn, " + WE + " = 0), EN<sub>ra</sub> = 0 (" + WE + " không bằng 1). Chế độ ghi: I/O là ngõ vào."),
      p("<strong>Tóm ý:</strong> " + CS + " = 1 ⇒ chờ (Z). " + CS + " = 0 và " + WE + " = 0 ⇒ ghi. " + CS + " = 0, " + WE + " = 1, " + OE + " = 0 ⇒ đọc. " + CS + " = 0, " + WE + " = 1, " + OE + " = 1 ⇒ cấm xuất (Z)."),

      // --- 3d. Ma trận ---
      el("h3", { text: "Tổ chức ma trận: hàng và cột" }),
      p("Ở bài 82, SRAM sắp các tế bào thành ma trận và chọn nguyên một hàng. Nếu chip " + formatWords(WORDS) + " × " + WIDTH + " dùng " + WORDS + " hàng, mỗi hàng 1 ô, thì cần decoder " + NA + " → " + WORDS + ": cực kỳ lớn. Chip thật “gấp” mảng thành hình gần vuông: <strong>" + ROWS + " hàng × " + COLS + " cột</strong>, mỗi “cột” rộng " + WIDTH + " bit (là một ô nhớ)."),
      p("Số bit địa chỉ cho mỗi chiều: " + ROWS + " = 2<sup>" + ROW_BITS + "</sup> nên cần " + ROW_BITS + " bit cho <strong>giải mã hàng</strong> (row decoder); " + COLS + " = 2<sup>" + COL_BITS + "</sup> nên cần " + COL_BITS + " bit cho <strong>giải mã cột</strong> (column decoder). Tổng " + ROW_BITS + " + " + COL_BITS + " = " + (ROW_BITS + COL_BITS) + " = " + NA + " bit, đúng số chân địa chỉ. Hai decoder nhỏ chỉ có " + (ROWS + COLS) + " ngõ ra thay vì " + WORDS + "."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Giả định của bài: " }),
        el("span", { html: "giáo trình không nói rõ bit nào đi vào giải mã hàng, bit nào vào giải mã cột. Trong bài này ta <strong>giả định</strong>: " + sig("A", false, 0) + "…" + sig("A", false, ROW_BITS - 1) + " đi vào giải mã hàng, " + sig("A", false, ROW_BITS) + "…" + sig("A", false, NA - 1) + " đi vào giải mã cột. Chip thật có thể chia khác; điều bất biến là số bit hàng cộng số bit cột bằng số chân địa chỉ." }),
      ]),
      exampleCard("Ví dụ 4: chia bit cho chip " + formatWords(M2_WORDS) + " × " + WIDTH + " (" + M2_ROWS + " hàng)", {
        given: "Chip " + formatWords(M2_WORDS) + " × " + WIDTH + " tổ chức " + M2_ROWS + " hàng. Có bao nhiêu cột, bao nhiêu bit địa chỉ cho hàng và cho cột?",
        steps: [
          [formatWords(M2_WORDS) + " = 2<sup>" + M2_N + "</sup> nên có " + M2_N + " bit địa chỉ.", "Số ô = 2<sup>N</sup>."],
          [M2_ROWS + " hàng = 2<sup>" + M2_RB + "</sup> nên hàng cần " + M2_RB + " bit.", "Decoder hàng chọn một trong " + M2_ROWS + " hàng nên cần " + M2_RB + " đầu vào."],
          ["Cột còn lại: " + M2_N + " − " + M2_RB + " = " + M2_CB + " bit ⇒ " + M2_COLS + " cột.", "Mỗi tổ hợp (hàng, cột) là một địa chỉ khác nhau, nên hàng × cột phải bằng số ô."],
        ],
        result: M2_RB + " bit cho hàng, " + M2_CB + " bit cho cột, " + M2_COLS + " cột.",
        check: M2_ROWS + " × " + M2_COLS + " = " + M2_ROWS * M2_COLS + " = " + M2_WORDS + " ô. Đúng.",
      }),
      tryCard("Một chip 4K × 8 tổ chức 64 hàng. Bao nhiêu cột? Bao nhiêu bit cho hàng, cho cột?", "4K = 4096 = 2<sup>12</sup>; 64 hàng cần 6 bit; cột cần 12 − 6 = 6 bit ⇒ 64 cột. Kiểm: 64 × 64 = 4096."),
      p("<strong>Tóm ý:</strong> chip gấp mảng nhớ thành ma trận để dùng hai decoder nhỏ thay cho một decoder khổng lồ. Số bit hàng + số bit cột = số chân địa chỉ."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const bitIdx = [...Array(WIDTH).keys()].reverse(); // 7..0, MSB first
  const busTable = (res, ylabel) =>
    tableCard(
      ["Bit", "Chip X", "Chip Y", "Dây bus"],
      bitIdx.map((b, k) => [
        "I/O<sub>" + b + "</sub>",
        STORED_BITS[k],
        ylabel[k],
        res[k].conflict ? "<strong style='color:" + COLORS.error + "'>X (xung đột)</strong>" : res[k].value === "Z" ? "Z" : String(res[k].value),
      ]),
    );
  const yOff = [...Y_BITS].map(() => "Z");
  const yOn = [...Y_BITS];
  const busOKStr = busOK.map((r) => r.value).join("");
  const conflictBits = busBad.map((r, k) => (r.conflict ? "I/O<sub>" + (WIDTH - 1 - k) + "</sub>" : null)).filter(Boolean).join(", ");

  container.appendChild(
    section(
      "Ví dụ từng bước: đọc một ô, chia địa chỉ, hai chip chung bus",

      exampleCard("Ví dụ 5: đọc ô 0x" + ADDR.toString(16) + " rồi cấm xuất", {
        given: "Ô có địa chỉ 0x" + ADDR.toString(16) + " đang chứa " + gap(STORED_BITS) + ". Đặt địa chỉ lên " + sig("A", false, NA - 1) + "…" + sig("A", false, 0) + ", rồi cho (" + CS + ", " + WE + ", " + OE + ") = (0, 1, 0). Sau đó đổi " + OE + " = 1. Các chân I/O là gì ở mỗi bước?",
        steps: [
          ["Địa chỉ 0x" + ADDR.toString(16) + " viết " + NA + " bit " + sig("A", false, NA - 1) + "…" + sig("A", false, 0) + " = <span class='mono'>" + addrSpaced + "</span>.", "Số 0x" + ADDR.toString(16) + " = " + ADDR + " thập phân, viết nhị phân đủ " + NA + " chữ số (thêm 0 ở đầu)."],
          ["Mức (" + CS + ", " + WE + ", " + OE + ") = (0, 1, 0) ⇒ chế độ <strong>" + sramMode(0, 1, 0).label + "</strong>.", "Tra bảng chế độ: " + CS + " = 0 chọn chip, " + WE + " = 1 không ghi, " + OE + " = 0 cho phép xuất."],
          ["EN<sub>ra</sub> = 1 nên bộ đệm ra mở; I/O<sub>7</sub>…I/O<sub>0</sub> = <strong>" + gap(STORED_BITS) + "</strong>.", "Bộ đệm ba trạng thái mở thì chép nội dung ô đã chọn ra các chân I/O."],
          ["Đổi " + OE + " = 1, giữ " + CS + " = 0 và " + WE + " = 1 ⇒ chế độ <strong>" + sramMode(0, 1, 1).label + "</strong>.", "Chip vẫn được chọn và địa chỉ không đổi, nhưng chân " + OE + " đã đóng van ra."],
          ["EN<sub>ra</sub> = 0 nên I/O<sub>7</sub>…I/O<sub>0</sub> = <strong>Z</strong>.", "Bộ đệm ra đóng; ngõ ra rời khỏi bus."],
        ],
        result: "Với " + OE + " = 0: I/O = " + gap(STORED_BITS) + ". Với " + OE + " = 1: I/O = Z (nội dung ô vẫn còn, chỉ không được đưa ra).",
        check: "Đọc không đổi nội dung ô (bài 81), nên đặt lại " + OE + " = 0 sẽ lại thấy " + gap(STORED_BITS) + ". " + STORED_BITS + " = " + STORED + " = 0x" + STORED.toString(16).toUpperCase() + ".",
        mistake: "Nghĩ “" + OE + " = 1 xóa dữ liệu”. Chân " + OE + " chỉ điều khiển bộ đệm ra, không đụng vào nội dung ô.",
      }),
      tryCard("Giữ địa chỉ như trên, cho (" + CS + ", " + WE + ", " + OE + ") = (1, 1, 0). I/O là gì?", "<strong>Z</strong>. " + CS + " = 1 nghĩa là chip không được chọn nên bộ đệm ra đóng, dù " + OE + " = 0."),

      exampleCard("Ví dụ 6: chia " + NA + " bit địa chỉ thành hàng và cột", {
        given: "Chip " + formatWords(WORDS) + " × " + WIDTH + " có " + ROWS + " hàng × " + COLS + " cột. Với giả định của bài (" + sig("A", false, 0) + "…" + sig("A", false, ROW_BITS - 1) + " cho hàng, " + sig("A", false, ROW_BITS) + "…" + sig("A", false, NA - 1) + " cho cột), địa chỉ 0x" + ADDR.toString(16) + " rơi vào hàng nào, cột nào?",
        steps: [
          ["Địa chỉ " + NA + " bit: <span class='mono'>" + ADDR_BITS + "</span>.", "Viết đủ " + NA + " bit, " + sig("A", false, NA - 1) + " ở ngoài cùng bên trái."],
          ["Tách " + ROW_BITS + " bit thấp " + sig("A", false, ROW_BITS - 1) + "…" + sig("A", false, 0) + " = <span class='mono'>" + ROW_BITS_STR + "</span> đưa vào giải mã hàng.", "Theo giả định, bit thấp đi vào giải mã hàng; " + ROW_BITS + " bit đủ chọn trong " + ROWS + " hàng."],
          ["Hàng = " + ROW_BITS_STR + "<sub>2</sub> = <strong>" + ROW_OF + "</strong>.", "Đổi nhị phân sang thập phân như ở chương số học."],
          ["Tách " + COL_BITS + " bit cao " + sig("A", false, NA - 1) + "…" + sig("A", false, ROW_BITS) + " = <span class='mono'>" + COL_BITS_STR + "</span> đưa vào giải mã cột.", "Phần còn lại của địa chỉ; " + COL_BITS + " bit đủ chọn trong " + COLS + " cột."],
          ["Cột = " + COL_BITS_STR + "<sub>2</sub> = <strong>" + COL_OF + "</strong>.", "Đổi nhị phân sang thập phân."],
        ],
        result: "Hàng " + ROW_OF + ", cột " + COL_OF + " (đánh số từ 0). Ô này gồm " + WIDTH + " tế bào nhớ ở hàng " + ROW_OF + ".",
        check: "Ghép lại: cột × " + ROWS + " + hàng = " + COL_OF + " × " + ROWS + " + " + ROW_OF + " = " + (COL_OF * ROWS + ROW_OF) + " = 0x" + (COL_OF * ROWS + ROW_OF).toString(16) + ", đúng địa chỉ ban đầu.",
        mistake: "Nhầm bên nào là hàng. Đây là giả định của bài; nếu chip chia ngược lại thì kết quả đổi, nhưng nguyên tắc tách hai nhóm bit thì không đổi.",
      }),
      tryCard("Với cùng cách chia, địa chỉ 0x0105 (viết " + NA + " bit: " + bin(0x105, NA) + ") nằm ở hàng nào, cột nào?", "Hàng = 8 bit thấp " + bin(0x105 & 255, 8) + " = " + (0x105 & 255) + ". Cột = 7 bit cao " + bin(0x105 >> 8, 7) + " = " + (0x105 >> 8) + ". Kiểm: " + (0x105 >> 8) + " × 256 + " + (0x105 & 255) + " = " + 0x105 + "."),

      exampleCard("Ví dụ 7: hai chip chung một bus dữ liệu", {
        given: "Chip X và chip Y nối chung " + WIDTH + " dây bus. Chip X đang đọc và xuất " + gap(STORED_BITS) + ". Chip Y có " + CS + " = 1. Bus mang giá trị gì? Sau đó nếu chip Y cũng bị chọn và đang đọc ra " + gap(Y_BITS) + " thì sao?",
        steps: [
          ["Chip Y có " + CS + " = 1 ⇒ I/O của Y là Z ở cả " + WIDTH + " bit.", "Bảng chế độ: chip không được chọn thì I/O ở Z."],
          ["Mỗi dây bus chỉ có một bên lái (chip X), bên kia ở Z ⇒ dây lấy giá trị của chip X.", "Z không lái dây nên không tranh chấp."],
          ["Bus = <strong>" + gap(busOKStr) + "</strong>.", "Bằng đúng dữ liệu chip X xuất ra."],
          ["Bây giờ cho " + CS + " của Y = 0, chế độ đọc, Y xuất " + gap(Y_BITS) + ". So từng bit với X: " + badCount + " bit khác nhau.", "Hai chip cùng lái một dây; nếu cùng mức thì tạm yên, nếu khác mức thì tranh chấp."],
          ["Các dây " + conflictBits + " có một chip lái lên 1 và chip kia kéo xuống 0 ⇒ <strong>xung đột bus</strong>.", "Dây nhận hai lệnh trái ngược, mức điện không xác định."],
        ],
        result: "Một chip lái, một chip Z: bus = " + gap(busOKStr) + ". Cả hai cùng lái: xung đột ở " + badCount + " bit.",
        check: "Bảng bên dưới: ở trường hợp đầu không có dây nào lỗi; ở trường hợp sau có đúng " + badCount + " dây lỗi, là những bit mà X và Y khác nhau.",
        mistake: "Cho rằng hai chip cùng đọc thì bus là “AND” hay “OR” của chúng. Hai ngõ ra thông thường nối thẳng vào nhau không cho kết quả logic nào cả, còn có thể quá dòng và hỏng chip.",
      }),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", {}, [el("strong", { text: "Y ở Z (" + CS + " = 1)" }), busTable(busOK, yOff)]),
        el("div", {}, [el("strong", { text: "Y cũng xuất (" + CS + " = 0)" }), busTable(busBad, yOn)]),
      ]),
      tryCard("Nếu hai chip cùng xuất đúng cùng một giá trị " + gap(STORED_BITS) + ", có xung đột không? Có nên làm vậy không?", "Về mặt điện, không dây nào bị tranh chấp nên không xung đột. Nhưng vẫn <strong>không nên</strong>: thiết kế đúng là mỗi lúc chỉ có một chip được chọn, vì chỉ cần dữ liệu hai chip lệch nhau là xung đột."),

      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
        el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px", margin: "4px 0 0" } }, [
          el("li", { html: "Đoạn mô tả <em>chế độ ghi</em> trong giáo trình mở đầu bằng “ở chế độ đọc dữ liệu” và nhắc I/O<sub>1</sub>…I/O<sub>8</sub>. Đây là lỗi in. Đúng là chế độ ghi, và các chân I/O đánh số từ 0 đến 7 như bài này." }),
          el("li", { html: "Giáo trình không nói bit địa chỉ nào dùng cho hàng, bit nào cho cột; cách chia ở Ví dụ 6 là giả định của bài." }),
          el("li", { html: "Giáo trình mô tả ghi với " + OE + " = 1; bài này theo đúng như vậy, và chú thích thêm rằng nhiều chip thật bỏ qua " + OE + " khi ghi." }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> đọc cần ba chân đúng mức; chip không được chọn là Z nên nhiều chip chung bus được; hai chip cùng xuất dữ liệu khác nhau sẽ xung đột; địa chỉ tách thành bit hàng và bit cột."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: bus chung và chip SRAM thu nhỏ",
      el("h3", { text: "A. Hai bộ đệm ba trạng thái trên một dây bus" }),
      p("<strong>Cách dùng:</strong> mỗi bộ đệm (A và B) có công tắc dữ liệu D và công tắc cho phép EN. Bật/tắt chúng và quan sát dây bus chung. <strong>Hãy dự đoán trước</strong> mức trên dây bus (0, 1, Z hay xung đột) rồi đối chiếu."),
      triStateBufferWidget(),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Gợi ý thí nghiệm: " }),
        el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px", margin: "4px 0 0" } }, [
          el("li", { html: "Chỉ bật EN của A, đổi D của A. Dây bus có đi theo D không? Dây của B ở trạng thái gì?" }),
          el("li", { html: "Tắt cả hai EN. Dây bus là gì? (Không ai lái.)" }),
          el("li", { html: "Bật cả hai EN, cho D của A và B <em>giống nhau</em>, rồi <em>khác nhau</em>. Khi nào xuất hiện xung đột?" }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> dây bus nhận đúng giá trị của bên đang lái; không ai lái thì Z; hai bên lái khác nhau thì xung đột."),

      el("h3", { text: "B. Chip SRAM thu nhỏ: ba công tắc " + CS + ", " + WE + ", " + OE }),
      p("Đây là <strong>bản thu nhỏ</strong> của chip " + formatWords(WORDS) + " × " + WIDTH + ": chỉ có 8 ô, nên chỉ dùng 3 bit địa chỉ thấp " + sig("A", false, 2) + sig("A", false, 1) + sig("A", false, 0) + ". Các chân điều khiển và hành vi I/O giống chip thật."),
      p("<strong>Cách dùng:</strong> chọn địa chỉ và đặt dữ liệu ở công tắc; đổi mức " + CS + ", " + WE + ", " + OE + " (công tắc ở mức 0 là tích cực). Dòng trạng thái cho biết chế độ theo bảng chế độ. <strong>Hãy thử:</strong> ghi trước (" + CS + " = 0, " + WE + " = 0), rồi đưa " + WE + " lên 1 và " + OE + " xuống 0 để đọc lại; sau đó đưa " + OE + " lên 1 hoặc " + CS + " lên 1 và xem I/O trở thành Z."),
      memoryRWWidget({ words: 8, width: WIDTH, initial: INITIAL, mode: "ram", controlStyle: "pins", showDecoder: true }),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Gợi ý thí nghiệm: " }),
        el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px", margin: "4px 0 0" } }, [
          el("li", { html: "Đặt (" + CS + ", " + WE + ", " + OE + ") = (0, 1, 0). Dự đoán I/O, rồi so với kết quả." }),
          el("li", { html: "Giữ nguyên rồi chỉ đổi " + CS + " lên 1. Có phải dữ liệu mất không, hay chỉ I/O về Z? Đặt " + CS + " lại 0 để kiểm." }),
          el("li", { html: "Tìm tổ hợp ba công tắc cho chế độ <em>ghi</em>. Còn bao nhiêu tổ hợp trong 8 tổ hợp cho I/O ở Z?" }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> ghi và đọc chỉ xảy ra với tổ hợp công tắc đặc biệt; mọi tổ hợp còn lại (chờ, cấm xuất) đều để I/O ở Z."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("async-sram", [
      {
        prompt: "Chip SRAM có " + CS + " = 1, " + WE + " = 0, " + OE + " = 0. Các đường I/O ở trạng thái nào?",
        options: [{ label: "Mức 1" }, { label: "Mức 0" }, { label: "Tổng trở cao (Z)" }, { label: "Đang ghi" }],
        answer: 2,
        hint: "Chân " + CS + " tích cực ở mức nào?",
        explanation: CS + " = 1 là mức nghỉ, chip không được chọn nên I/O ở Z, bất kể " + WE + " và " + OE + ".",
      },
      {
        prompt: "Để <strong>đọc</strong> SRAM cần đặt (" + CS + ", " + WE + ", " + OE + ") bằng:",
        options: [{ label: "(0, 0, 1)" }, { label: "(0, 1, 0)" }, { label: "(1, 1, 0)" }, { label: "(0, 1, 1)" }],
        answer: 1,
        hint: "Đọc: chọn chip, không ghi, cho phép xuất.",
        explanation: "(0, 1, 0): chọn chip, " + WE + " = 1 (không ghi), " + OE + " = 0 (cho xuất). (0, 0, 1) là ghi; (1, 1, 0) chip không được chọn; (0, 1, 1) bị cấm xuất nên I/O ở Z.",
      },
      {
        prompt: "Đường dữ liệu I/O của SRAM thuộc dạng nào?",
        options: [{ label: "Hai chiều (vào/ra)" }, { label: "Chỉ ra" }, { label: "Chỉ vào" }, { label: "Không có hướng" }],
        answer: 0,
        hint: "Cùng một chân dữ liệu dùng cho đọc và cho ghi.",
        explanation: "Cùng một bộ chân I/O là ngõ ra khi đọc và ngõ vào khi ghi, nên là hai chiều.",
      },
      {
        prompt: "Chip " + formatWords(WORDS) + " × " + WIDTH + " tổ chức " + ROWS + " hàng × " + COLS + " cột. Số bit địa chỉ cho hàng và cho cột lần lượt là:",
        options: [{ label: ROW_BITS + " và " + COL_BITS }, { label: COL_BITS + " và " + ROW_BITS }, { label: NA + " và " + ROW_BITS }, { label: ROW_BITS + " và " + ROW_BITS }],
        answer: 0,
        hint: "Đổi " + ROWS + " và " + COLS + " thành lũy thừa của 2.",
        explanation: ROWS + " = 2<sup>" + ROW_BITS + "</sup> nên hàng cần " + ROW_BITS + " bit; " + COLS + " = 2<sup>" + COL_BITS + "</sup> nên cột cần " + COL_BITS + " bit; tổng " + NA + " bit.",
      },
      {
        prompt: "Đường dữ liệu của bộ nhớ có mấy trạng thái?",
        options: [{ label: "Hai (0, 1)" }, { label: "Một" }, { label: "Ba (0, 1, Z)" }, { label: "Bốn" }],
        answer: 2,
        hint: "Ngoài 0 và 1, còn trạng thái “không lái dây”.",
        explanation: "Ngõ ra ba trạng thái có 0, 1 và Z (tổng trở cao). Z cho phép chip rời khỏi bus khi không được chọn.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  const ex2Rows = [[0, 1, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1]].map(([c, w, o]) => {
    const m = sramMode(c, w, o);
    return "(" + c + ", " + w + ", " + o + "): " + m.label.toLowerCase() + "; I/O " + (m.io === "Z" ? "= Z" : m.io === "out" ? "là ngõ ra" : "là ngõ vào");
  });
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Tự làm trước, mở gợi ý khi cần, và chỉ mở đáp án để kiểm tra."),
      exercise(
        "Bài 1 (dễ): đếm chân",
        "Chip SRAM 8K × 8 có bao nhiêu chân địa chỉ và bao nhiêu chân dữ liệu?",
        ["8K = 8 × 1024 = 2 mũ mấy?"],
        "8K = 8192 = 2<sup>" + EX1_N + "</sup> nên <strong>" + EX1_N + " chân địa chỉ</strong> và <strong>8 chân dữ liệu</strong> (I/O).",
      ),
      exercise(
        "Bài 2 (vừa): bảng chế độ",
        "Với từng bộ (" + CS + ", " + WE + ", " + OE + ") = (0,1,0), (0,0,1), (1,1,0), (0,1,1): nêu chế độ và trạng thái chân I/O.",
        ["Xét " + CS + " trước: bằng 1 thì xong.", "Nếu " + CS + " = 0, xét " + WE + ", rồi " + OE + "."],
        ex2Rows.map((r) => "• " + r).join("<br>"),
      ),
      exercise(
        "Bài 3 (vừa): ma trận 8K × 8",
        "Chip 8K × 8 tổ chức 128 hàng × 64 cột × 8 bit. Cần bao nhiêu bit địa chỉ cho hàng, cho cột? Kiểm tra tổng.",
        ["Đổi 128 và 64 sang lũy thừa của 2.", "Tổng hai số bit phải bằng số chân địa chỉ ở Bài 1."],
        "Hàng: 128 = 2<sup>" + EX3_RB + "</sup> ⇒ <strong>" + EX3_RB + " bit</strong>. Cột: 64 = 2<sup>" + EX3_CB + "</sup> ⇒ <strong>" + EX3_CB + " bit</strong>. Tổng " + EX3_RB + " + " + EX3_CB + " = " + (EX3_RB + EX3_CB) + " ⇒ 2<sup>" + (EX3_RB + EX3_CB) + "</sup> = " + 2 ** (EX3_RB + EX3_CB) + " = 8K ô. Đúng.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời): vì sao cần ba trạng thái?",
        "Vì sao chip nhớ cần ngõ ra ba trạng thái thay cho ngõ ra 0/1 thông thường? Giải thích bằng lời của bạn.",
        ["Nhiều chip cùng nối vào một bus dữ liệu.", "Nếu chip không được chọn mà vẫn xuất 0 hoặc 1 thì chuyện gì xảy ra với chip đang được đọc?"],
        "Chip không được chọn phải <strong>tách khỏi bus</strong> (Z) để chip được chọn lái bus. Nếu nó vẫn xuất 0 hoặc 1, nó sẽ lái dây ngược với chip đang đọc ở những bit khác nhau, gây xung đột bus và có thể hỏng chip.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Chip SRAM " + formatWords(WORDS) + " × " + WIDTH + " có " + NA + " chân địa chỉ, " + WIDTH + " chân I/O hai chiều và ba chân điều khiển tích cực mức thấp " + CS + ", " + WE + ", " + OE + ". Không đồng bộ nghĩa là không dùng clock.",
        "Bảng chế độ: " + CS + " = 1 ⇒ chờ; " + CS + " = 0 và " + WE + " = 0 ⇒ ghi; " + CS + " = 0, " + WE + " = 1, " + OE + " = 0 ⇒ đọc; " + CS + " = 0, " + WE + " = 1, " + OE + " = 1 ⇒ cấm xuất.",
        "Ngõ ra ba trạng thái có 0, 1, Z. Z là rời bus hoàn toàn (không phải 0), giúp nhiều chip dùng chung một bus; hai chip cùng lái khác nhau gây xung đột bus.",
        "Ma trận " + ROWS + " hàng × " + COLS + " cột dùng hai decoder nhỏ (" + ROW_BITS + " và " + COL_BITS + " bit) thay cho một decoder " + NA + " → " + WORDS + ".",
        "Bài kế tiếp (bài 84): trong một lần đọc, các tín hiệu này phải thay đổi theo thứ tự và thời gian nào? Ta sẽ xem giản đồ thời gian của SRAM.",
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
