// Lesson 92: Bộ nhớ Flash và so sánh các loại bộ nhớ (C12-L13).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { bin } from "../utils/memory.js";

export default {
  id: "flash-memory",
  order: 92,
  title: "Bộ nhớ Flash và so sánh các loại bộ nhớ",
  subtitle: "Một transistor cổng nổi mỗi bit: không bay hơi, mật độ cao, ghi được ngay trong hệ thống.",
  objective:
    "Mô tả tế bào Flash (nhiều electron ở cổng nổi = 0, ít = 1); giải thích ba thao tác lập trình, đọc, xóa và quy tắc “phải xóa trước khi ghi”; mô tả cách ma trận Flash đọc bằng mạch so sánh; so sánh Flash với ROM, EPROM, EEPROM, SRAM, DRAM theo bốn tiêu chí.",
  render,
};

// ---------------------------------------------------------------------------
// Data of the lesson. Every number shown in text/tables is computed here.
// ---------------------------------------------------------------------------
const FULL = 0xff;
const fmt = (n) => bin(n, 8).slice(0, 4) + " " + bin(n, 8).slice(4); // 1010 0110
// Indices (7..0) of the bits equal to `val`.
const bitsEqual = (n, val) => [7, 6, 5, 4, 3, 2, 1, 0].filter((i) => ((n >> i) & 1) === val);
const dList = (idx) => idx.map((i) => "D<sub>" + i + "</sub>").join(", ");
// Bits that would need 0 -> 1 (not allowed without erase).
const needErase = (cur, target) => target & ~cur & FULL;
const canProgram = (cur, target) => needErase(cur, target) === 0;

// VD1: program a byte
const VD1_TARGET = 0xa6;
const VD1_ZEROS = bitsEqual(VD1_TARGET, 0);
const VD1_ONES = bitsEqual(VD1_TARGET, 1);

// VD2: edit a byte
const VD2_CUR = 0xa6;
const VD2_OK = 0xa4;
const VD2_BAD = 0xe6;
const VD2_OK_CHANGED = bitsEqual(VD2_CUR ^ VD2_OK, 1);
const VD2_BAD_NEED = bitsEqual(needErase(VD2_CUR, VD2_BAD), 1);

// VD3: read one row of 4 cells
const ROW = [0, 1, 1, 0]; // stored O3 O2 O1 O0
const ROW_STR = ROW.join("");

// VD4: block of 4 bytes, change byte 0
const BLOCK = [0xa6, 0x3c, 0xff, 0xff];
const BLOCK_NEW0 = 0xe6;
const BLOCK_ERASED = BLOCK.map(() => FULL);
const BLOCK_AFTER = [BLOCK_NEW0, BLOCK[1], FULL, FULL];
const zerosCount = (n) => bitsEqual(n, 0).length;
const BLOCK_PROG = BLOCK_AFTER.reduce((a, b) => a + zerosCount(b), 0);

// Table 12-2 (+ PROM row added by the lesson).
const MEM_TABLE = [
  { name: "Flash", nv: true, dense: true, oneT: true, insys: true },
  { name: "SRAM", nv: false, dense: false, oneT: false, insys: true },
  { name: "DRAM", nv: false, dense: true, oneT: true, insys: true },
  { name: "ROM (mask)", nv: true, dense: true, oneT: true, insys: false },
  { name: "PROM", nv: true, dense: true, oneT: true, insys: false, extra: true },
  { name: "EPROM", nv: true, dense: true, oneT: true, insys: false },
  { name: "EEPROM", nv: true, dense: false, oneT: false, insys: true },
];
const CRITERIA = [
  { key: "nv", label: "Không bay hơi" },
  { key: "dense", label: "Mật độ cao" },
  { key: "oneT", label: "Tế bào 1 transistor" },
  { key: "insys", label: "Ghi được trong hệ thống" },
];
const matches = (keys) => MEM_TABLE.filter((m) => keys.every((k) => m[k])).map((m) => m.name);
const VD5_MATCH = matches(["nv", "insys"]);
const VD5_MATCH3 = matches(["nv", "dense", "insys"]);
const VD5_TRY = matches(["dense", "oneT", "insys"]);

// Exercises
const EX2_CUR = 0xf0;
const EX2_TARGETS = [0xa0, 0xf8, 0x00];
const EX2_OK = EX2_TARGETS.filter((t) => canProgram(EX2_CUR, t));
const QZ3_CUR = 0xc3;
const QZ3_TARGET = 0xd3;

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Mô tả</strong> tế bào Flash: một transistor có cổng điều khiển và cổng nổi; nhiều electron ở cổng nổi là 0, ít electron là 1." }),
        el("li", { html: "<strong>Giải thích</strong> ba thao tác lập trình, đọc, xóa và quy tắc “phải xóa trước khi ghi lại”." }),
        el("li", { html: "<strong>Quyết định</strong> một byte Flash có lập trình thẳng được thành giá trị mới hay phải xóa trước." }),
        el("li", { html: "<strong>Mô tả</strong> cách ma trận Flash được đọc: mỗi đường bit có một mạch so sánh với điện áp tham chiếu." }),
        el("li", { html: "<strong>So sánh</strong> Flash, SRAM, DRAM, ROM, PROM, EPROM, EEPROM theo bốn tiêu chí và chọn loại phù hợp với một yêu cầu." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại: cổng nổi và EEPROM ở bài 91; ROM ở bài 88 đến 90; SRAM ở bài 82; DRAM ở bài 86. MOSFET chỉ cần hiểu như một <em>công tắc</em> do điện áp ở cổng điều khiển.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: chiếc USB giữ ảnh khi rút ra",
      p("Bạn chép ảnh vào một chiếc USB, rút ra khỏi máy, bỏ vào túi một tháng. Cắm lại, ảnh vẫn còn. Bạn có thể xóa ảnh cũ và chép ảnh mới hàng nghìn lần. Chiếc USB (và thẻ nhớ, ổ SSD) dùng <strong>bộ nhớ Flash</strong>."),
      el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
        el("strong", { text: "Câu hỏi: " }),
        el("span", { html: "RAM mất dữ liệu khi tắt điện; ROM giữ được nhưng hầu như không sửa được. Flash vừa giữ được vừa sửa được. Nó làm điều đó bằng cách nào, và có “mánh” nào không?" }),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Hình dung: " }),
        el("span", { html: "mỗi bit là một <strong>chiếc hộp kín</strong>. Bên trong hộp, có nhiều hạt electron thì bit là 0, ít hạt thì bit là 1. Hộp kín đến mức hạt không tự thoát ra được, nên tắt điện vẫn giữ nguyên. Muốn đổi, ta phải dùng điện áp để “bơm” hạt vào hoặc “hút” hạt ra." }),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Chỗ ví von khác thực tế: " }),
        el("span", { html: "electron không được đếm từng hạt một như bi trong hộp; chỉ cần “nhiều” hay “ít” đủ để chặn hoặc cho phép dòng điện. Và hộp không mở cửa riêng cho từng bit khi xóa: việc “hút hạt ra” được làm cho <strong>cả khối</strong> cùng lúc, đó chính là “mánh” ta sẽ gặp." }),
      ]),
      p("<strong>Tóm ý:</strong> Flash lưu bit bằng lượng electron bị nhốt trong một “hộp” cách ly; tắt điện hạt vẫn ở đó."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: tế bào Flash và ba thao tác",

      // --- 3a ---
      el("h3", { text: "Tế bào Flash: một transistor, hai cổng" }),
      p("Tế bào Flash là <strong>một transistor MOS</strong> có hai cổng chồng lên nhau (bài 91 đã gặp cấu trúc này ở EPROM):"),
      el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>cổng điều khiển (control gate):</strong> cổng ở trên, nối ra ngoài; ta đặt điện áp lên đây để đọc, ghi, xóa." }),
        el("li", { html: "<strong>cổng nổi (floating gate):</strong> cổng ở giữa, bị bọc kín trong lớp oxit cách điện, không nối đi đâu. Electron lọt vào đây thì bị nhốt lại." }),
      ]),
      p("Quy ước lưu bit trong bài này:"),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("h3", { text: "Nhiều electron ⇒ 0", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "Điện tích âm của chúng “triệt tiêu” điện áp dương ở cổng điều khiển, nên transistor <strong>khó dẫn</strong>." }),
        ]),
        el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
          el("h3", { text: "Ít electron ⇒ 1", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "Không có gì cản, transistor <strong>dẫn</strong> bình thường khi cổng điều khiển được đặt điện áp đọc." }),
        ]),
      ]),
      p("<strong>trạng thái đã xóa (erased):</strong> mọi tế bào đều chứa ít electron, tức là toàn bộ bit bằng <strong>1</strong>. Một byte đã xóa là <span class='mono'>" + fmt(FULL) + "</span> (FF hex)."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Hiểu lầm hay gặp: " }),
        el("span", { html: "dễ nghĩ “nhiều electron = 1” (nhiều hơn là có hơn). Hãy nhớ ngược lại: <strong>nhiều electron = 0</strong>. Mẹo nhớ: electron là điện tích âm, “ép” transistor tắt, và tắt thì đọc ra 0." }),
      ]),
      p("<strong>Tóm ý:</strong> tế bào Flash = 1 transistor + cổng nổi; nhiều electron là 0, ít electron là 1, mới xóa là 1."),

      // --- 3b ---
      el("h3", { text: "Lập trình (ghi): chỉ đổi 1 thành 0" }),
      p("<strong>lập trình (program):</strong> ghi dữ liệu vào Flash. Ban đầu mọi tế bào là 1. Với mỗi tế bào cần lưu <strong>0</strong>, ta đặt điện áp dương lên cổng điều khiển (so với cực nguồn). Điện áp này hút electron vào cổng nổi: tế bào chuyển thành 0. Với tế bào cần lưu <strong>1</strong>, ta <strong>không làm gì</strong>."),
      p("Vì thế thao tác lập trình chỉ đi <strong>một chiều: 1 → 0</strong>. Sau khi ghi, dữ liệu được giữ khi mất nguồn; giáo trình nêu cỡ khoảng 100 năm."),
      exampleCard("Ví dụ minh hoạ 1: ghi một byte vào ô đã xóa", {
        given: "Byte vừa xóa là " + fmt(FULL) + ". Cần lưu <span class='mono'>" + fmt(VD1_TARGET) + "</span> (A6 hex). Những tế bào nào phải nạp electron?",
        steps: [
          ["Viết byte đích kèm số bit: D<sub>7</sub>…D<sub>0</sub> = " + bin(VD1_TARGET, 8).split("").join(" ") + ".", "Bit đánh số từ 0 ở bên phải, bit cao nhất D<sub>7</sub> ở bên trái."],
          ["Tìm các bit cần 0: " + dList(VD1_ZEROS) + ".", "Tế bào cần lưu 0 là tế bào cần nhiều electron."],
          ["Với " + VD1_ZEROS.length + " tế bào đó, đặt điện áp dương lên cổng điều khiển để hút electron vào cổng nổi.", "Đó là thao tác lập trình."],
          ["Với " + VD1_ONES.length + " tế bào còn lại (" + dList(VD1_ONES) + "), bỏ qua.", "Chúng đã ở trạng thái 1 sau khi xóa, đúng giá trị cần."],
        ],
        result: "<strong>" + VD1_ZEROS.length + "</strong> tế bào được nạp electron, <strong>" + VD1_ONES.length + "</strong> tế bào giữ nguyên. Byte lưu được là " + fmt(VD1_TARGET) + ".",
        check: "Đọc ngược: bit nào đã nạp electron thì là 0, bit khác là 1: " + fmt(VD1_TARGET) + ", đúng đề. Số bit 0 (" + VD1_ZEROS.length + ") cộng số bit 1 (" + VD1_ONES.length + ") = 8.",
        mistake: "Cố “ghi” cả các bit 1 bằng cách nạp electron. Bit 1 là trạng thái ít electron, không cần (và không thể) ghi thêm.",
      }),
      tryCard("Từ byte vừa xóa, cần lưu 0011 1100 (3C hex). Có bao nhiêu tế bào phải nạp electron? Đó là các bit nào?", "Byte 0011 1100 có các bit 0 là " + dList(bitsEqual(0x3c, 0)) + ", tức <strong>" + zerosCount(0x3c) + "</strong> tế bào cần nạp electron."),

      // --- 3c ---
      el("h3", { text: "Xóa: đưa cả khối về 1, và quy tắc “xóa trước khi ghi”" }),
      p("<strong>xóa (erase):</strong> đưa electron ra khỏi cổng nổi. Cách làm: đặt điện áp dương lên cực nguồn và nối cổng điều khiển xuống mass; electron bị hút khỏi cổng nổi, tế bào trở về <strong>1</strong>. Thao tác xóa tác động lên <strong>cả khối</strong> tế bào chung nhau (không chọn từng bit)."),
      p("Từ đó có một quy tắc quan trọng: lập trình chỉ đổi được 1 → 0, nên muốn đổi một bit <strong>từ 0 lên 1</strong> thì buộc phải <strong>xóa trước</strong> (cả khối về 1), rồi ghi lại toàn bộ giá trị mong muốn."),
      exampleCard("Ví dụ minh hoạ 2: sửa một byte đã ghi", {
        given: "Ô đang lưu <span class='mono'>" + fmt(VD2_CUR) + "</span>. (a) Có lập trình thẳng thành <span class='mono'>" + fmt(VD2_OK) + "</span> được không? (b) Có lập trình thẳng thành <span class='mono'>" + fmt(VD2_BAD) + "</span> được không?",
        steps: [
          ["(a) So sánh từng bit " + fmt(VD2_CUR) + " với " + fmt(VD2_OK) + ": chỉ khác ở " + dList(VD2_OK_CHANGED) + ", đổi từ 1 xuống 0.", "Đổi 1 → 0 chính là thao tác lập trình."],
          ["Vậy chỉ cần nạp thêm electron cho tế bào " + dList(VD2_OK_CHANGED) + ": lập trình thêm được ngay, không cần xóa.", "Các tế bào khác không cần đổi."],
          ["(b) So sánh " + fmt(VD2_CUR) + " với " + fmt(VD2_BAD) + ": bit " + dList(VD2_BAD_NEED) + " phải đổi từ 0 lên 1.", "Bit đang 0 nghĩa là cổng nổi đang đầy electron."],
          ["Lập trình không thể lấy electron ra. Phải xóa cả khối (về " + fmt(FULL) + ") rồi ghi lại " + fmt(VD2_BAD) + " từ đầu.", "Chỉ thao tác xóa mới đưa 0 về 1."],
        ],
        result: "(a) <strong>được</strong>, lập trình thêm. (b) <strong>không</strong> trực tiếp; phải <strong>xóa rồi ghi lại</strong>.",
        check: "Mẹo kiểm nhanh: giá trị đích chỉ nhận được trực tiếp nếu mọi bit 1 của đích đều đang là 1 trong ô. Với (a): các bit 1 của " + fmt(VD2_OK) + " đều là bit 1 của " + fmt(VD2_CUR) + ", đúng. Với (b): bit " + dList(VD2_BAD_NEED) + " của đích là 1 nhưng ô đang 0, sai.",
        mistake: "Nghĩ Flash ghi đè tự do như RAM. RAM đổi bất kỳ bit nào theo hai chiều; Flash chỉ đổi 1 → 0 cho đến khi được xóa.",
      }),
      tryCard("Ô đang lưu 1100 0011. Muốn thành 1101 0011 thì chỉ cần lập trình thêm hay phải xóa? Vì sao?", "Hai giá trị khác nhau ở bit D<sub>4</sub>: đổi từ <strong>0 lên 1</strong>. Lập trình không làm được việc này nên phải <strong>xóa rồi ghi lại</strong>."),
      p("<strong>Tóm ý:</strong> lập trình = 1 → 0 từng tế bào; xóa = về 1 cho cả khối; muốn 0 → 1 thì xóa trước."),

      // --- 3d ---
      el("h3", { text: "Đọc: transistor dẫn hay không?" }),
      p("Khi đọc, ta đặt lên cổng điều khiển một điện áp đọc, gọi là <strong>V<sub>READ</sub></strong>. Nó đủ lớn để mở transistor khi cổng nổi ít electron, nhưng <em>không</em> đủ khi cổng nổi nhiều electron (điện tích âm đã “trừ bớt” nó):"),
      el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px" } }, [
        el("li", { html: "Lưu <strong>1</strong> (ít electron): transistor dẫn, <strong>có dòng điện</strong>, đọc 1." }),
        el("li", { html: "Lưu <strong>0</strong> (nhiều electron): transistor không dẫn, <strong>không có dòng</strong>, đọc 0." }),
      ]),
      p("Đọc không làm thay đổi số electron, nên đọc bao nhiêu lần cũng không mất dữ liệu."),
      exampleCard("Ví dụ minh hoạ 3: đọc hai tế bào", {
        given: "Tế bào A có ít electron ở cổng nổi, tế bào B có nhiều electron. Đặt cùng V<sub>READ</sub> lên cổng điều khiển của cả hai. Đọc được gì?",
        steps: [
          ["Tế bào A: ít electron nên không có điện tích âm cản V<sub>READ</sub>.", "Điện áp ở cổng điều khiển tác động đủ mạnh lên kênh."],
          ["Transistor A dẫn, có dòng điện chạy từ máng sang nguồn.", "Dẫn nghĩa là có dòng."],
          ["Tế bào B: nhiều electron, điện tích âm trừ bớt V<sub>READ</sub>; transistor B không dẫn, không có dòng.", "Điện áp hiệu dụng ở kênh không vượt ngưỡng mở."],
          ["Có dòng ⇒ đọc 1; không dòng ⇒ đọc 0.", "Theo quy ước: ít electron = 1, nhiều electron = 0."],
        ],
        result: "A đọc <strong>1</strong>, B đọc <strong>0</strong>.",
        check: "Khớp với quy ước ở trên: A (ít electron) = 1 và B (nhiều electron) = 0. Hai tế bào chịu cùng V<sub>READ</sub> nhưng cho hai kết quả khác nhau, nên khác biệt chỉ nằm ở lượng electron.",
      }),
      p("<strong>Tóm ý:</strong> đọc Flash là đặt V<sub>READ</sub> rồi xem có dòng không: có dòng là 1, không dòng là 0."),

      // --- 3e ---
      el("h3", { text: "Ma trận Flash: mạch so sánh ở mỗi đường bit" }),
      p("Giống các ROM trước, Flash xếp tế bào thành ma trận. Decoder chọn <strong>một hàng</strong> tại mỗi lúc (đặt V<sub>READ</sub> lên hàng đó). Mỗi <strong>đường bit</strong> (cột) có một <strong>tải</strong> (điện trở nối lên nguồn) và một <strong>mạch so sánh</strong> với điện áp tham chiếu:"),
      el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px" } }, [
        el("li", { html: "Tế bào dẫn: có dòng chạy qua tải, <strong>điện áp rơi</strong> trên tải. Mạch so sánh thấy điện áp này vượt mức tham chiếu và ra <strong>1</strong>." }),
        el("li", { html: "Tế bào không dẫn: không có dòng, không có điện áp rơi, mạch so sánh ra <strong>0</strong>." }),
      ]),
      p("<span class='small text-2'><strong>mạch so sánh (comparator):</strong> mạch cho ra 1 nếu điện áp ở ngõ vào lớn hơn mức tham chiếu, ngược lại ra 0 (ý tưởng giống bài 28, chỉ khác là ở đây so sánh điện áp thay vì so sánh số nhị phân). Nhờ nó, một dòng điện nhỏ cũng được “chuyển” thành mức logic 0 hoặc 1 rõ ràng.</span>"),
      exampleCard("Ví dụ minh hoạ 4: đọc một hàng Flash 4 cột", {
        given: "Hàng được chọn lưu O<sub>3</sub>O<sub>2</sub>O<sub>1</sub>O<sub>0</sub> = " + ROW_STR + ". Cột nào có dòng? Mạch so sánh mỗi cột ra gì?",
        steps: [
          ["Decoder chọn hàng, V<sub>READ</sub> đặt lên cổng điều khiển của 4 tế bào trong hàng.", "Chỉ hàng được chọn mới nhận V<sub>READ</sub>; hàng khác không dẫn."],
          ["Tế bào lưu 1 (O<sub>2</sub>, O<sub>1</sub>) dẫn: có dòng qua tải của cột, điện áp rơi.", "Lưu 1 là ít electron ⇒ dẫn."],
          ["Tế bào lưu 0 (O<sub>3</sub>, O<sub>0</sub>) không dẫn: không dòng, không điện áp rơi.", "Lưu 0 là nhiều electron ⇒ không dẫn."],
          ["Mạch so sánh: cột có điện áp rơi vượt tham chiếu ra 1; cột còn lại ra 0.", "Mạch so sánh biến “có dòng/không dòng” thành mức logic."],
        ],
        result: "Hai cột có dòng; dữ liệu ra O<sub>3</sub>O<sub>2</sub>O<sub>1</sub>O<sub>0</sub> = <strong>" + ROW_STR + "</strong>.",
        check: "Dữ liệu ra bằng đúng nội dung đã lưu (" + ROW_STR + "), và số cột có dòng (" + ROW.filter((b) => b === 1).length + ") bằng số bit 1.",
      }),
      p("<strong>Tóm ý:</strong> mỗi đường bit có tải và mạch so sánh; có dòng ⇒ so sánh ra 1, không dòng ⇒ ra 0."),

      // --- 3f ---
      el("h3", { text: "So sánh các loại bộ nhớ" }),
      p("Có nhiều loại bộ nhớ; ta so sánh theo bốn câu hỏi: (1) tắt điện còn dữ liệu không? (2) chứa được nhiều bit trên một diện tích chip nhỏ không (mật độ cao)? (3) mỗi tế bào chỉ cần 1 transistor? (4) ghi được ngay trong mạch đang chạy (trong hệ thống)? Bảng dưới đây theo Bảng 12-2 của giáo trình, thêm hàng PROM (đánh dấu *) để đủ họ ROM."),
      compareTable(),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
        el("ul", { style: { margin: "4px 0 0", paddingLeft: "20px", lineHeight: "1.6" }, html:
          "<li>Bảng 12-2 coi DRAM là “tế bào 1 transistor”. Chính xác hơn, tế bào DRAM gồm <strong>1 transistor và 1 tụ điện</strong> (bài 86). Bảng ghi “có” vì chỉ đếm transistor; Flash không cần tụ nên đơn giản hơn nữa.</li>" +
          "<li>Trong phần đọc Flash, giáo trình có câu “xem hình 12-26”; con số đúng là <strong>hình 12-36</strong> (nhầm số). Ngoài ra tiêu đề “Hoạt động xóa” bị đặt lệch, nằm ngay trên hình minh họa thao tác đọc. Bài này tách ba thao tác lập trình, đọc, xóa rõ ràng.</li>" +
          "<li>Hàng PROM* là phần bổ sung của bài, không có trong Bảng 12-2.</li>" }),
      ]),
      p("Vài ý đọc từ bảng và từ các bài trước:"),
      el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Flash hơn DRAM:</strong> cùng mật độ cao nhưng không cần tụ, <strong>không cần làm tươi</strong> và tiêu thụ công suất thấp hơn. Vì vậy Flash thay ổ cứng được trong nhiều ứng dụng." }),
        el("li", { html: "<strong>Flash hơn EEPROM:</strong> tế bào đơn giản hơn nên mật độ cao hơn; đổi lại phải xóa theo khối, không xóa từng byte." }),
        el("li", { html: "<strong>SRAM</strong> bay hơi nên muốn giữ dữ liệu phải có pin nuôi; pin hỏng là mất dữ liệu." }),
        el("li", { html: "Flash <strong>không phải</strong> EEPROM hoàn toàn: cùng ý tưởng cổng nổi, nhưng giáo trình phân biệt theo mật độ và cấu trúc tế bào." }),
      ]),
      exampleCard("Ví dụ minh hoạ 5: lọc loại bộ nhớ bằng bảng", {
        given: "Một thiết bị cần bộ nhớ <strong>không bay hơi</strong> và <strong>ghi được trong hệ thống</strong>. Loại nào thỏa? Nếu đòi thêm <strong>mật độ cao</strong> thì còn loại nào?",
        steps: [
          ["Tô các hàng có “Không bay hơi = Có”: " + MEM_TABLE.filter((m) => m.nv).map((m) => m.name).join(", ") + ".", "Đây là tiêu chí thứ nhất, loại SRAM và DRAM vì mất điện là mất dữ liệu."],
          ["Trong các hàng đó, giữ lại hàng “Ghi được trong hệ thống = Có”: " + VD5_MATCH.join(", ") + ".", "Mask ROM, PROM, EPROM không ghi lại được khi chip đang nằm trong mạch."],
          ["Thêm tiêu chí “Mật độ cao = Có”: " + VD5_MATCH3.join(", ") + ".", "EEPROM bị loại vì mật độ thấp."],
        ],
        result: "Hai tiêu chí đầu: <strong>" + VD5_MATCH.join(", ") + "</strong>. Thêm mật độ cao: chỉ còn <strong>" + VD5_MATCH3.join(", ") + "</strong>.",
        check: "Đối chiếu hàng Flash trong bảng: bốn ô đều “Có”, nên Flash luôn qua mọi bộ lọc đó. Mỗi tiêu chí thêm vào chỉ có thể giữ nguyên hoặc làm giảm số loại.",
      }),
      tryCard("Lọc theo ba tiêu chí: mật độ cao, tế bào 1 transistor, ghi được trong hệ thống. Còn những loại nào?", "Kết quả: <strong>" + VD5_TRY.join(", ") + "</strong>. DRAM thỏa nhưng nhớ rằng nó <em>bay hơi</em>; Flash thỏa và còn không bay hơi."),
      p("<strong>Tóm ý:</strong> Flash là loại duy nhất trong bảng có đủ cả bốn tiêu chí; mỗi loại khác thiếu ít nhất một."),
    ),
  );

  // ===== 4. Ví dụ tổng hợp =====
  container.appendChild(
    section(
      "Ví dụ tổng hợp: sửa một byte trong khối 4 byte",
      p("Ta ghép ba thao tác thành một quy trình thực tế. Một khối Flash có 4 byte (xóa chung một lần)."),
      exampleCard("Ví dụ: đổi byte 0 từ " + fmt(BLOCK[0]) + " thành " + fmt(BLOCK_NEW0), {
        given: "Khối đang chứa: " + BLOCK.map((b, i) => "byte " + i + " = " + fmt(b)).join("; ") + ". Cần đổi byte 0 thành " + fmt(BLOCK_NEW0) + ", giữ nguyên các byte khác.",
        steps: [
          ["Kiểm tra: bit " + dList(bitsEqual(needErase(BLOCK[0], BLOCK_NEW0), 1)) + " của byte 0 phải đổi từ 0 lên 1.", "Nếu chỉ có đổi 1 → 0 thì lập trình thẳng; ở đây thì không."],
          ["Chép nội dung các byte khác (byte 1 = " + fmt(BLOCK[1]) + ", byte 2, byte 3) ra bộ nhớ tạm như RAM.", "Xóa là cho cả khối, nên dữ liệu các byte khác cũng bị mất."],
          ["Xóa khối: cả 4 byte thành " + BLOCK_ERASED.map(fmt).join(" | ") + ".", "Xóa đưa electron ra khỏi mọi cổng nổi trong khối."],
          ["Lập trình lại 4 byte với nội dung " + BLOCK_AFTER.map(fmt).join(" | ") + ". Chỉ cần nạp electron cho các bit 0: tổng " + BLOCK_PROG + " tế bào.", "Byte " + fmt(FULL) + " không có bit 0 nên không cần nạp."],
          ["Đọc lại cả khối để so với nội dung dự định.", "Xác nhận không sai sót."],
        ],
        result: "Khối sau khi sửa: " + BLOCK_AFTER.map(fmt).join(" | ") + ". Đã dùng 1 lần xóa và " + BLOCK_PROG + " lần nạp tế bào.",
        check: "Byte 0 mới là " + fmt(BLOCK_NEW0) + ", byte 1 vẫn " + fmt(BLOCK[1]) + ". Đếm số bit 0 của từng byte: " + BLOCK_AFTER.map((b) => zerosCount(b)).join(" + ") + " = " + BLOCK_PROG + ".",
        mistake: "Quên sao chép các byte khác trước khi xóa khối, làm mất dữ liệu không liên quan.",
      }),
      tryCard("Cũng khối trên, nếu chỉ cần đổi byte 0 từ " + fmt(BLOCK[0]) + " thành " + fmt(VD2_OK) + " thì có cần xóa khối không?", "<strong>Không cần.</strong> Chỉ đổi " + dList(VD2_OK_CHANGED) + " từ 1 xuống 0, lập trình thêm được ngay."),
      p("<strong>Tóm ý:</strong> sửa dữ liệu Flash là quy trình: kiểm tra có cần 0 → 1 không; nếu có thì sao lưu, xóa khối, ghi lại, đọc kiểm."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: tế bào, byte và bảng so sánh",
      el("h3", { text: "A. Tế bào Flash" }),
      p("Hãy <strong>dự đoán trước</strong> mỗi lần bấm: bit sẽ là 0 hay 1, có dòng điện hay không? Sau đó bấm để kiểm."),
      cellWidget(),
      p("<strong>Tóm ý:</strong> Lập trình bơm electron vào ⇒ 0 ⇒ đọc không dòng; xóa hút electron ra ⇒ 1 ⇒ đọc có dòng."),
      el("h3", { text: "B. Khối 4 byte Flash" }),
      p("Chọn một byte, bật tắt các bit của <strong>giá trị đích</strong>, rồi bấm “Lập trình”. Thử đổi một bit từ 0 lên 1 và xem điều gì xảy ra. Nút “Xóa khối” xóa cả 4 byte."),
      blockWidget(),
      p("<strong>Tóm ý:</strong> lập trình chỉ cho đổi 1 → 0; muốn 0 → 1 phải xóa khối (mất cả các byte khác)."),
      el("h3", { text: "C. Bảng so sánh tương tác" }),
      p("Chọn các tiêu chí bạn cần; hàng nào không thỏa sẽ mờ đi."),
      compareWidget(),
      p("<strong>Tóm ý:</strong> không có loại bộ nhớ hoàn hảo; chọn loại theo tiêu chí quan trọng nhất của ứng dụng."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("flash-memory", [
      {
        prompt: "Bộ nhớ Flash là loại bộ nhớ:",
        options: [{ label: "Chỉ đọc" }, { label: "Bay hơi" }, { label: "Cả đọc/ghi và không bay hơi" }, { label: "Chỉ ghi" }],
        answer: 2,
        hint: "Chiếc USB giữ ảnh khi rút ra và ghi lại được.",
        explanation: "Flash ghi được (lập trình và xóa) và không bay hơi (giữ dữ liệu khi mất điện). “Chỉ đọc” không đúng vì Flash ghi lại được; “bay hơi” là đặc điểm của RAM.",
      },
      {
        prompt: "Tế bào Flash có <strong>nhiều</strong> electron ở cổng nổi lưu bit:",
        options: [{ label: "1" }, { label: "0" }, { label: "Z (tổng trở cao)" }, { label: "Tùy loại Flash" }],
        answer: 1,
        hint: "Điện tích âm làm transistor khó dẫn. Khó dẫn thì đọc ra gì?",
        explanation: "Nhiều electron ⇒ không dẫn ⇒ không dòng ⇒ đọc 0. Ít electron mới là 1. Z là trạng thái của ngõ ra ba trạng thái, không phải giá trị lưu.",
      },
      {
        prompt: "Byte Flash đang là " + fmt(QZ3_CUR) + ", muốn thành " + fmt(QZ3_TARGET) + ". Cần làm gì?",
        options: [{ label: "Xóa rồi ghi lại" }, { label: "Lập trình thêm" }, { label: "Đọc rồi đảo bit" }, { label: "Không thể bao giờ" }],
        answer: 0,
        hint: "Hai giá trị khác nhau ở bit nào, và đổi theo chiều nào?",
        explanation: "Khác ở bit D<sub>4</sub>: từ 0 lên 1. Lập trình chỉ đổi 1 → 0, nên phải xóa (về " + fmt(FULL) + ") rồi ghi lại " + fmt(QZ3_TARGET) + ". Có thể làm được, chỉ là tốn thêm một lần xóa.",
      },
      {
        prompt: "Loại nào vừa không bay hơi, vừa có tế bào 1 transistor, vừa ghi được trong hệ thống?",
        options: [{ label: "EEPROM" }, { label: "ROM" }, { label: "DRAM" }, { label: "Flash" }],
        answer: 3,
        hint: "Xem bảng so sánh: loại nào có “Có” ở cả ba cột đó?",
        explanation: "Flash thỏa cả ba. EEPROM không có tế bào 1 transistor trong bảng; ROM không ghi được trong hệ thống; DRAM bay hơi.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Hãy tự làm trước, mở gợi ý khi cần, và chỉ mở đáp án để kiểm tra."),
      exercise(
        "Bài 1 (dễ): khối vừa xóa",
        "Sau khi xóa, một khối Flash 4 byte chứa gì?",
        ["Trạng thái đã xóa là mọi tế bào ở mức nào?"],
        "Mọi bit bằng 1, tức 4 byte <strong>FF FF FF FF</strong> (hex).",
      ),
      exercise(
        "Bài 2 (vừa): giá trị nào lập trình thẳng được?",
        "Byte đang là <span class='mono'>" + fmt(EX2_CUR) + "</span>. Trong các giá trị " + EX2_TARGETS.map(fmt).join(", ") + ", giá trị nào lập trình trực tiếp được (không cần xóa)?",
        ["Chỉ đổi được bit 1 → 0. So sánh từng bit.", "Bit nào của đích là 1 mà ô đang là 0?"],
        "Lập trình được: <strong>" + EX2_OK.map(fmt).join(" và ") + "</strong> (chỉ có đổi 1 → 0). " + fmt(EX2_TARGETS[1]) + " cần bit " + dList(bitsEqual(needErase(EX2_CUR, EX2_TARGETS[1]), 1)) + " đổi 0 lên 1 nên phải xóa trước.",
      ),
      exercise(
        "Bài 3 (vừa): so sánh theo bảng",
        "Theo bảng so sánh, nêu 2 tiêu chí mà Flash hơn SRAM và 1 tiêu chí mà SRAM vẫn có.",
        ["Xem hàng Flash và hàng SRAM, so từng cột."],
        "Flash hơn SRAM ở: <strong>không bay hơi</strong>, <strong>mật độ cao</strong>, <strong>tế bào 1 transistor</strong> (nêu hai trong ba). Cả hai đều <strong>ghi được trong hệ thống</strong>. Ngoài bảng, SRAM còn ghi nhanh hơn rất nhiều.",
      ),
      exercise(
        "Bài 4 (vừa): đếm tế bào cần nạp",
        "Từ khối vừa xóa, cần lưu ba byte <span class='mono'>" + [0x0f, 0x81, 0xff].map(fmt).join(", ") + "</span>. Tổng cộng bao nhiêu tế bào phải nạp electron?",
        ["Chỉ các bit 0 mới cần nạp electron.", "Đếm số bit 0 của từng byte rồi cộng."],
        "Số bit 0: " + [0x0f, 0x81, 0xff].map(zerosCount).join(" + ") + " = <strong>" + [0x0f, 0x81, 0xff].reduce((a, b) => a + zerosCount(b), 0) + "</strong> tế bào.",
      ),
      exercise(
        "Bài 5 (giải thích bằng lời): vì sao không dùng Flash thay hẳn DRAM?",
        "Máy tính có Flash không bay hơi và mật độ cao. Vì sao nó vẫn dùng DRAM làm bộ nhớ chính? Hãy giải thích bằng lời của bạn.",
        ["Muốn đổi một bit từ 0 lên 1 trong Flash thì phải làm gì?", "Bộ nhớ chính phải được ghi liên tục với tốc độ rất cao."],
        "Flash phải <strong>xóa theo khối trước khi ghi lại</strong>, và việc xóa, ghi chậm hơn nhiều so với DRAM. Bộ nhớ chính thay đổi dữ liệu liên tục, từng ô một, nên cần ghi nhanh và tự do như DRAM. (Ngoài giáo trình: Flash còn chịu được số lần xóa/ghi giới hạn, trong khi DRAM ghi lại vô hạn.)",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>Tế bào Flash:</strong> 1 transistor có cổng điều khiển và cổng nổi; nhiều electron ở cổng nổi = 0, ít = 1; đã xóa = 1.",
        "<strong>Ba thao tác:</strong> lập trình (1 → 0, nạp electron), đọc (có dòng = 1, không dòng = 0), xóa (cả khối về 1).",
        "<strong>Xóa trước khi ghi:</strong> muốn đổi bit từ 0 lên 1 thì phải xóa khối rồi ghi lại cả giá trị.",
        "<strong>So sánh:</strong> Flash có cả bốn tiêu chí (không bay hơi, mật độ cao, 1 transistor, ghi trong hệ thống); mỗi loại còn lại thiếu ít nhất một.",
        "Bài kế tiếp: ghép nhiều chip nhớ cạnh nhau để có từ dữ liệu rộng hơn.",
      ]),
    ),
  );
}

// ============================================================================
// Widget A: one Flash cell (SVG, electrons animate in/out of the floating gate)
// ============================================================================
const SVG_NS = "http://www.w3.org/2000/svg";
function svgEl(tag, attrs = {}, parent = null) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (parent) parent.appendChild(n);
  return n;
}

function cellWidget() {
  // state: 1 = erased (few electrons), 0 = programmed (many electrons)
  let state = 1;
  let mode = "idle"; // idle | program | read | erase
  const W = 400;
  const H = 270;
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", role: "img", "aria-label": "Tế bào Flash" });
  svg.style.maxWidth = "440px";

  // substrate, source, drain
  svgEl("rect", { x: 20, y: 175, width: 360, height: 75, rx: 6, fill: COLORS.surface3, stroke: COLORS.borderStrong }, svg);
  svgEl("rect", { x: 40, y: 175, width: 80, height: 32, fill: COLORS.skyDeep, opacity: 0.6 }, svg);
  svgEl("rect", { x: 280, y: 175, width: 80, height: 32, fill: COLORS.skyDeep, opacity: 0.6 }, svg);
  const t = (x, y, txt, anchor = "middle", size = 12, fill = COLORS.text) => {
    const n = svgEl("text", { x, y, "text-anchor": anchor, "font-size": size, fill }, svg);
    n.textContent = txt;
    return n;
  };
  t(80, 196, "Nguồn S");
  t(320, 196, "Máng D");
  t(200, 240, "Nền (đế)", "middle", 11, COLORS.text3);
  // channel
  const channel = svgEl("rect", { x: 120, y: 175, width: 160, height: 8, fill: COLORS.skyDeep, opacity: 0 }, svg);
  // oxide + floating gate + control gate
  svgEl("rect", { x: 120, y: 150, width: 160, height: 25, fill: COLORS.butter, opacity: 0.6 }, svg);
  svgEl("rect", { x: 135, y: 112, width: 130, height: 33, rx: 4, fill: COLORS.lavender, stroke: COLORS.lavenderDeep, "stroke-width": 2 }, svg);
  svgEl("rect", { x: 120, y: 55, width: 160, height: 36, rx: 4, fill: COLORS.peach, stroke: COLORS.peachDeep, "stroke-width": 2 }, svg);
  svgEl("rect", { x: 135, y: 91, width: 130, height: 21, fill: COLORS.butter, opacity: 0.6 }, svg);
  t(200, 78, "Cổng điều khiển");
  t(200, 107, "Cổng nổi", "middle", 11, COLORS.lavenderDeep);
  svgEl("line", { x1: 200, y1: 55, x2: 200, y2: 28, stroke: COLORS.text2, "stroke-width": 2 }, svg);
  const vLabel = t(200, 20, "V_G = 0", "middle", 12, COLORS.text2);

  // electrons: "in" positions inside the floating gate, "out" positions in the substrate
  const inPos = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 155 + i * 18, y: 134 }));
  const outPos = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 150 + i * 20, y: 226 }));
  const electrons = inPos.map((pos, i) => {
    const c = svgEl("circle", { cx: pos.x, cy: pos.y, r: 6, fill: COLORS.logic0, stroke: COLORS.text2 }, svg);
    c.style.transition = "transform 0.7s ease";
    svgEl("title", {}, c).textContent = "electron";
    return c;
  });
  const minus = inPos.map((pos) => {
    const m = svgEl("text", { x: pos.x, y: pos.y + 4, "text-anchor": "middle", "font-size": 11, fill: "#fff", "pointer-events": "none" }, svg);
    m.textContent = "−";
    m.style.transition = "transform 0.7s ease";
    return m;
  });
  // current arrow (drain -> source) drawn under the channel
  const arrow = svgEl("g", {}, svg);
  svgEl("path", { d: "M 330 168 C 300 150, 100 150, 70 168", fill: "none", stroke: COLORS.logic1, "stroke-width": 3, "stroke-dasharray": "6 4" }, arrow);
  svgEl("path", { d: "M 70 168 l 9 -2 l -6 -7 z", fill: COLORS.logic1 }, arrow);
  const blocked = t(200, 168, "✕ không dòng", "middle", 11, COLORS.text3);

  const bitLamp = el("span", { class: "mono", style: { fontSize: "1.4rem", fontWeight: "700", padding: "4px 14px", borderRadius: "8px", border: "2px solid " + COLORS.border } });
  const readLamp = el("span", { class: "mono", style: { fontSize: "1.4rem", fontWeight: "700", padding: "4px 14px", borderRadius: "8px", border: "2px solid " + COLORS.border } });
  const msg = el("div", { class: "small", style: { minHeight: "3.2em", marginTop: "6px", lineHeight: "1.6" } });
  let lastRead = "—";

  function paint() {
    const full = state === 0;
    electrons.forEach((c, i) => {
      const from = inPos[i];
      const to = full ? from : outPos[i];
      c.style.transform = `translate(${to.x - from.x}px, ${to.y - from.y}px)`;
      minus[i].style.transform = c.style.transform;
    });
    const reading = mode === "read";
    const conduct = reading && state === 1;
    channel.setAttribute("opacity", conduct ? 0.9 : 0);
    arrow.style.display = conduct ? "" : "none";
    blocked.style.display = reading && state === 0 ? "" : "none";
    vLabel.textContent = { idle: "V_G = 0", program: "V_G dương (lập trình)", read: "V_G = V_READ", erase: "V_S dương, V_G = 0 (xóa)" }[mode];
    bitLamp.textContent = "Bit lưu: " + state;
    bitLamp.style.background = state === 1 ? COLORS.logic1Bg : COLORS.logic0Bg;
    readLamp.textContent = "Đọc được: " + lastRead;
    readLamp.style.background = lastRead === "1" ? COLORS.logic1Bg : lastRead === "0" ? COLORS.logic0Bg : COLORS.surface2;
  }
  function act(m, text) {
    mode = m;
    msg.innerHTML = text;
    paint();
  }
  const btn = (label, cls, fn) => el("button", { class: "btn btn-sm " + cls, text: label, onclick: fn });
  const controls = el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "8px" } }, [
    btn("Lập trình (ghi 0)", "btn-primary", () => {
      state = 0;
      lastRead = "—";
      act("program", "Điện áp dương ở cổng điều khiển <strong>hút electron vào cổng nổi</strong>: nhiều electron ⇒ bit = <strong>0</strong>.");
    }),
    btn("Đọc", "btn-ghost", () => {
      lastRead = String(state);
      act(
        "read",
        state === 1
          ? "Ít electron: transistor <strong>dẫn</strong>, có dòng qua tải của đường bit, điện áp rơi, mạch so sánh ra <strong>1</strong>."
          : "Nhiều electron cản V_READ: transistor <strong>không dẫn</strong>, không dòng, mạch so sánh ra <strong>0</strong>.",
      );
    }),
    btn("Xóa (về 1)", "btn-ghost", () => {
      state = 1;
      lastRead = "—";
      act("erase", "Điện áp dương ở nguồn, cổng điều khiển nối mass: electron <strong>rời cổng nổi</strong>. Bit về <strong>1</strong>.");
    }),
  ]);
  msg.innerHTML = "Tế bào mới xóa: ít electron, bit lưu = 1. Thử bấm một nút.";
  paint();

  return el("div", { class: "card", style: { padding: "12px" } }, [
    el("div", { style: { overflowX: "auto" } }, [svg]),
    controls,
    el("div", { style: { display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "8px" } }, [bitLamp, readLamp]),
    msg,
  ]);
}

// ============================================================================
// Widget B: a block of 4 Flash bytes; program can only change 1 -> 0
// ============================================================================
function blockWidget() {
  const data = [0xa6, 0xff, 0x3c, 0xff];
  let sel = 0;
  let target = data[0];
  let badMask = 0;
  const msg = el("div", { class: "small", style: { minHeight: "3.2em", marginTop: "8px", lineHeight: "1.6" } });
  const host = el("div", { style: { overflowX: "auto" } });

  const cell = (bit, extra = {}) =>
    el("span", {
      class: "mono",
      style: Object.assign(
        {
          display: "inline-block", width: "30px", height: "30px", lineHeight: "28px", textAlign: "center",
          borderRadius: "6px", margin: "1px", fontWeight: "700",
          border: "1.5px solid " + (bit ? COLORS.logic1 : COLORS.logic0),
          background: bit ? COLORS.logic1Bg : COLORS.logic0Bg,
        },
        extra,
      ),
      text: String(bit),
    });

  function draw() {
    clear(host);
    const rows = data.map((v, r) =>
      el("div", { style: { display: "flex", alignItems: "center", gap: "8px", padding: "4px", borderRadius: "8px", background: r === sel ? COLORS.surface2 : "transparent", cursor: "pointer" }, onclick: () => { sel = r; target = data[r]; badMask = 0; msg.textContent = "Đã chọn byte " + r + "."; draw(); } }, [
        el("span", { class: "small", style: { width: "48px" }, text: "Byte " + r }),
        el("span", {}, [7, 6, 5, 4, 3, 2, 1, 0].map((i) => cell((v >> i) & 1, r === sel && (badMask >> i) & 1 ? { outline: "3px solid " + COLORS.error } : {}))),
        el("span", { class: "mono small", text: fmt(v) }),
      ]),
    );
    const bitLabels = el("div", { class: "small text-3", style: { display: "flex", paddingLeft: "56px", marginBottom: "2px" } },
      [7, 6, 5, 4, 3, 2, 1, 0].map((i) => el("span", { style: { width: "32px", textAlign: "center" }, html: "D<sub>" + i + "</sub>" })));
    const tgt = el("div", { style: { display: "flex", alignItems: "center", gap: "8px", marginTop: "10px" } }, [
      el("span", { class: "small", style: { width: "48px", fontWeight: "600" }, text: "Đích" }),
      el("span", {}, [7, 6, 5, 4, 3, 2, 1, 0].map((i) => {
        const b = (target >> i) & 1;
        const c = cell(b, { cursor: "pointer", outline: (badMask >> i) & 1 ? "3px solid " + COLORS.error : "none" });
        c.title = "Bấm để đổi bit";
        c.onclick = () => { target ^= 1 << i; badMask = 0; msg.textContent = ""; draw(); };
        return c;
      })),
      el("span", { class: "mono small", text: fmt(target) }),
    ]);
    const btns = el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "10px" } }, [
      el("button", { class: "btn btn-sm btn-primary", text: "Lập trình byte " + sel, onclick: () => {
        const need = needErase(data[sel], target);
        if (need) {
          badMask = need;
          msg.innerHTML = "<span style='color:" + COLORS.error + ";font-weight:700'>Cần xóa trước.</span> Bit " + dList(bitsEqual(need, 1)) + " phải đổi từ 0 lên 1, mà lập trình chỉ đổi được 1 xuống 0.";
        } else {
          badMask = 0;
          const changed = bitsEqual(data[sel] ^ target, 1);
          data[sel] = target;
          msg.innerHTML = changed.length ? "Đã lập trình: nạp electron cho " + dList(changed) + " (1 → 0)." : "Không có gì phải đổi.";
        }
        draw();
      } }),
      el("button", { class: "btn btn-sm btn-ghost", text: "Xóa khối (cả 4 byte)", onclick: () => {
        data.fill(FULL);
        target = FULL;
        badMask = 0;
        msg.innerHTML = "Đã xóa <strong>cả khối</strong>: 4 byte đều là " + fmt(FULL) + ". Dữ liệu cũ của các byte khác cũng mất.";
        draw();
      } }),
    ]);
    host.append(bitLabels, ...rows, tgt, btns);
  }
  msg.textContent = "Byte 0 đang là " + fmt(data[0]) + ". Thử đổi một bit 0 của đích thành 1 rồi bấm Lập trình.";
  draw();
  return el("div", { class: "card", style: { padding: "12px" } }, [host, msg]);
}

// ============================================================================
// Comparison table (static) and interactive filter
// ============================================================================
const yesNo = (b) => (b ? "Có" : "Không");

function compareTable() {
  return el("div", { style: { overflowX: "auto", margin: "8px 0" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "100%", minWidth: "460px" } }, [
      el("thead", {}, [el("tr", {}, [el("th", { text: "Loại" }), ...CRITERIA.map((c) => el("th", { style: { textAlign: "center" }, text: c.label }))])]),
      el("tbody", {}, MEM_TABLE.map((m) => el("tr", {}, [
        el("td", { html: "<strong>" + m.name + (m.extra ? "*" : "") + "</strong>" }),
        ...CRITERIA.map((c) => el("td", { style: { textAlign: "center", fontWeight: m[c.key] ? "700" : "400", color: m[c.key] ? COLORS.text : COLORS.text3 }, text: yesNo(m[c.key]) })),
      ]))),
    ]),
  ]);
}

function compareWidget() {
  const picked = new Set();
  const result = el("div", { class: "small", style: { marginTop: "8px", lineHeight: "1.6" } });
  const tbody = el("tbody");
  const boxes = CRITERIA.map((c) => {
    const cb = el("input", { type: "checkbox", onchange: () => { cb.checked ? picked.add(c.key) : picked.delete(c.key); paint(); } });
    return el("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", marginRight: "14px", cursor: "pointer" } }, [cb, el("span", { text: c.label })]);
  });
  function paint() {
    clear(tbody);
    const keys = [...picked];
    for (const m of MEM_TABLE) {
      const ok = keys.every((k) => m[k]);
      tbody.appendChild(el("tr", { style: { opacity: ok ? 1 : 0.3, background: ok && keys.length ? COLORS.successBg : "transparent" } }, [
        el("td", { html: "<strong>" + m.name + (m.extra ? "*" : "") + "</strong>" }),
        ...CRITERIA.map((c) => el("td", { style: { textAlign: "center", outline: picked.has(c.key) ? "2px solid " + COLORS.skyDeep : "none" }, text: yesNo(m[c.key]) })),
      ]));
    }
    const hit = matches(keys);
    result.innerHTML = keys.length
      ? (hit.length ? "Thỏa tất cả tiêu chí đã chọn: <strong>" + hit.join(", ") + "</strong>." : "<strong>Không loại nào</strong> thỏa đồng thời các tiêu chí này.")
      : "Chưa chọn tiêu chí nào: mọi loại đều hiển thị.";
  }
  paint();
  return el("div", { class: "card", style: { padding: "12px" } }, [
    el("div", { style: { marginBottom: "8px" } }, boxes),
    el("div", { style: { overflowX: "auto" } }, [
      el("table", { class: "tbl tbl-bordered", style: { width: "100%", minWidth: "460px" } }, [
        el("thead", {}, [el("tr", {}, [el("th", { text: "Loại" }), ...CRITERIA.map((c) => el("th", { style: { textAlign: "center" }, text: c.label }))])]),
        tbody,
      ]),
    ]),
    result,
    el("div", { class: "small text-3", style: { marginTop: "6px" }, text: "* PROM: hàng bổ sung của bài, không có trong Bảng 12-2. DRAM ghi “1 transistor” theo bảng gốc (thực tế 1 transistor + 1 tụ)." }),
  ]);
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
