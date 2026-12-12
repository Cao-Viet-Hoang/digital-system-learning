// Lesson 88: ROM: dữ liệu cố định và ROM như bảng tra (C12-L9).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { binToGray } from "../utils/conversions.js";
import { romGridWidget, romFromFn, romSize, bin, capacityInfo, addrLines, sig } from "../utils/memory.js";

export default {
  id: "rom-basics",
  order: 88,
  title: "ROM: dữ liệu cố định và ROM như bảng tra",
  subtitle: "Có transistor nối vào hàng thì đọc ra 1, không nối thì đọc ra 0: dữ liệu “đúc” vào chip.",
  objective:
    "Kể tên các loại ROM (mask ROM, PROM, EPROM, UV EPROM, EEPROM) và điểm khác nhau chính; giải thích tế bào mask ROM (có hay không nối cổng transistor với hàng); đọc nội dung từ ma trận ROM; dùng ROM làm bảng tra (LUT) và lập bảng nội dung ROM đổi nhị phân 4 bit sang mã Gray.",
  render,
};

// ---------------------------------------------------------------------------
// Data of the lesson. Every number shown in text/tables is computed here.
// ---------------------------------------------------------------------------

// VD1: ROM 4 x 4 read through the mask cells.
const MASK_ROWS = ["1010", "0111", "0001", "1100"];
const MASK_N = 4;
const MASK_ADDR = 0b10;
const MASK_ONES = MASK_ROWS.map((r) => r.split("").filter((c) => c === "1").length);
const MASK_TOTAL = MASK_ONES.reduce((a, b) => a + b, 0);
const MASK_ADDR2 = 0b11;

// VD2: size of a ROM
const ROM_A = capacityInfo(16, 8); // 16 x 8
const ROM_B = romSize(5, 3); // 5 inputs, 3 outputs
const ROM_B_LINES = addrLines(ROM_B.rows);

// VD3: binary -> Gray, 16 x 4
const GRAY = Array.from({ length: 16 }, (_, a) => binToGray(bin(a, 4)));
const GRAY_COUNT_ONES = [0, 1, 2, 3].map((c) => GRAY.filter((g) => g[c] === "1").length);
const GRAY_TOTAL = GRAY_COUNT_ONES.reduce((a, b) => a + b, 0);
const GRAY_CHECK_ADDR = 0b0110;
const GRAY_TRY_ADDR = 0b1001;
const GRAY_TRY_B = bin(GRAY_TRY_ADDR, 4);

// VD4: squares, 8 x 6
const SQ = Array.from({ length: 8 }, (_, x) => bin(x * x, 6));
const SQ_ADDR = 0b101;
const SQ_TRY_ADDR = 0b111;

// Quiz / exercise numbers
const EX1_A = 0b1101;
const EX1_B = 0b0100;
const EX2 = Array.from({ length: 8 }, (_, x) => bin(2 * x + 1, 4));
const EX3_ROWS = ["0110", "1001", "1111", "0000"];
const EX3_TOTAL = EX3_ROWS.join("").split("").filter((c) => c === "1").length;
const QZ_ADDR = 0b1011;
const QZ_GRAY = binToGray(bin(QZ_ADDR, 4));

// Rows of the L9 widgets. romFromFn gives bit arrays (MSB first).
const GRAY_DATA = romFromFn(16, 4, (a) => parseInt(GRAY[a], 2));
const SQ_DATA = romFromFn(8, 6, (x) => x * x);
const grayLabels = [3, 2, 1, 0].map((i) => "G<sub>" + i + "</sub>");

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Kể tên</strong> các loại ROM (mask ROM, PROM, EPROM, UV EPROM, EEPROM) và nêu điểm khác nhau chính giữa chúng." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao một tế bào mask ROM đọc ra 1 hay 0 tùy cổng transistor có nối vào hàng hay không." }),
        el("li", { html: "<strong>Đọc</strong> nội dung của một ma trận ROM và <strong>tính</strong> kích thước ROM cho một hàm cho trước." }),
        el("li", { html: "<strong>Dùng</strong> ROM làm bảng tra (LUT) và <strong>lập</strong> bảng nội dung ROM đổi nhị phân 4 bit sang mã Gray." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại: địa chỉ, ô nhớ và decoder ở bài 81 (đọc ghi bộ nhớ), dung lượng 2<sup>N</sup> × độ rộng ở bài 80, và mã Gray ở chương mã hóa. MOSFET ở đây chỉ cần hiểu như một <em>công tắc</em>: cổng = 1 thì dẫn, cổng = 0 thì không dẫn (bài 86 dùng lại ý này).</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: cuốn sổ tra cứu in sẵn",
      p("Bạn có một cuốn sổ tra cứu <strong>in sẵn bằng mực</strong>. Muốn biết nội dung, bạn lật đến số trang cần tìm (địa chỉ) và đọc dòng chữ ở đó (dữ liệu). Bạn không sửa được chữ đã in. Nhưng tắt đèn, đóng sổ, hôm sau mở lại thì chữ vẫn còn nguyên."),
      p("Đó chính là <strong>ROM</strong> (Read-Only Memory, bộ nhớ chỉ đọc): dữ liệu được đưa vào chip một lần và sau đó chỉ để đọc. Câu hỏi để suy nghĩ:"),
      el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
        el("strong", { text: "Câu hỏi: " }),
        el("span", { html: "để đổi số nhị phân 4 bit sang mã Gray, bạn có nhất thiết phải thiết kế mạch cổng logic (rút gọn biểu thức, vẽ mạch) không? Hay chỉ cần một “cuốn sổ” ghi sẵn: tra số nhị phân là ra ngay mã Gray?" }),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Chỗ ví von khác thực tế: " }),
        el("span", { html: "chữ trong sổ đọc bằng mắt, còn ROM đọc bằng <strong>điện</strong>: địa chỉ vào decoder, decoder bật một hàng, và các bit của hàng đó hiện ra ở ngõ ra. Cũng không phải ROM nào cũng bất biến mãi: có loại xóa và ghi lại được, ta sẽ điểm qua ngay sau đây." }),
      ]),
      p("<strong>Tóm ý:</strong> ROM là sổ tra điện tử: địa chỉ vào, dữ liệu cố định ra, tắt điện không mất."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: họ ROM, tế bào mask ROM, kích thước và bảng tra",

      // --- 3a ---
      el("h3", { text: "ROM dùng để làm gì?" }),
      p("ROM lưu dữ liệu <strong>cố định hoặc rất ít thay đổi</strong>, và <strong>không bay hơi</strong> (tắt điện vẫn còn, khái niệm ở bài 81). Vì thế nó hợp với những thứ máy cần có sẵn ngay khi bật nguồn: chương trình khởi động, bảng mã ký tự, và các bảng đổi giá trị (sẽ thấy ở dưới)."),
      p("Như bài 81 đã nói, ROM vẫn có <strong>địa chỉ</strong>, vẫn có decoder chọn hàng, và ngõ ra dữ liệu thường là loại ba trạng thái (bài 83) để nối chung vào bus; phần này ta chỉ cần nhớ: địa chỉ vào, một hàng được chọn, các bit của hàng đó ra ngõ ra."),

      // --- 3b ---
      el("h3", { text: "Họ ROM: khác nhau ở chỗ “ghi” được hay không" }),
      p("Chữ “chỉ đọc” hơi nói quá: có những ROM ghi lại được, chỉ là việc ghi chậm và phức tạp hơn nhiều so với RAM, nên ta vẫn xếp chúng vào họ ROM."),
      tableCard(
        ["Loại", "Ai lập trình, khi nào?", "Xóa và ghi lại?"],
        [
          ["<strong>Mask ROM</strong> (ROM mặt nạ)", "Nhà máy, lúc sản xuất chip", "Không bao giờ"],
          ["<strong>PROM</strong> (Programmable ROM)", "Người dùng, <em>một lần</em>", "Không"],
          ["<strong>EPROM</strong> (Erasable PROM)", "Người dùng", "Có, xóa rồi lập trình lại"],
          ["<strong>UV EPROM</strong>", "Người dùng", "Xóa bằng tia cực tím, mất vài phút (tháo chip ra khỏi mạch)"],
          ["<strong>EEPROM</strong> hay E<sup>2</sup>PROM (Electrically Erasable PROM)", "Người dùng", "Xóa bằng xung điện, vài mili giây"],
        ],
        { wide: true },
      ),
      p("<span class='small text-2'><strong>lập trình ROM (programming):</strong> đưa nội dung vào chip. UV EPROM là một kiểu EPROM, xóa bằng ánh sáng; EEPROM là kiểu xóa bằng điện. Cách PROM, EPROM, EEPROM thực hiện việc này sẽ học ở các bài sau về ROM lập trình được; bài này tập trung vào mask ROM, loại đơn giản nhất.</span>"),
      tryCard("Nhà sản xuất cần 100 000 chip cùng chứa một bảng mã cố định, không bao giờ đổi. Nên chọn loại nào? Một kỹ sư đang thử nghiệm chương trình, sửa nhiều lần mỗi ngày thì nên chọn loại nào?", "Bảng mã cố định, số lượng lớn: <strong>mask ROM</strong> (nội dung đúc ngay khi sản xuất). Kỹ sư thử nghiệm: loại xóa được, tốt nhất là <strong>EEPROM</strong> vì xóa bằng điện ngay trên mạch, không phải tháo chip và chiếu tia cực tím."),

      // --- 3c ---
      el("h3", { text: "Tế bào mask ROM: có nối hay không nối" }),
      p("Mỗi bit của mask ROM là một chỗ giao nhau giữa <strong>hàng</strong> (đường do decoder điều khiển) và <strong>cột</strong> (đường dữ liệu ra). Tại chỗ giao đó, nhà máy chọn một trong hai cách khi “đúc” chip:"),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
          el("h3", { text: "Có nối: lưu 1", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "Cổng của một MOSFET được nối vào đường <strong>hàng</strong>. Khi hàng được chọn (= 1), transistor <em>dẫn</em> và kéo đường cột lên mức cao: đọc ra <strong>1</strong>." }),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("h3", { text: "Không nối: lưu 0", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "Không có transistor nào nối cổng vào hàng. Dù hàng được chọn, không gì kéo cột lên; một <strong>điện trở kéo xuống</strong> giữ cột ở mức thấp: đọc ra <strong>0</strong>." }),
        ]),
      ]),
      p("Quy ước dùng trong cả bài: <strong>nối = 1, không nối = 0</strong>. Hàng không được chọn thì mọi transistor của hàng đó đều không dẫn, nên không ảnh hưởng đến cột. Vì chuyện “nối hay không” được quyết định bằng hình mặt nạ lúc chế tạo, ta không sửa được sau này."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Hiểu lầm hay gặp: " }),
        el("span", { html: "không phải mọi ô đều có transistor. Ô lưu 0 là ô <em>thiếu</em> kết nối. Vì vậy, <strong>số transistor được nối = số bit 1</strong> trong nội dung ROM." }),
      ]),
      exampleCard("Ví dụ 1: đọc ROM " + MASK_N + " × " + MASK_N + " qua các ô nối", {
        given: "ROM có 4 hàng (địa chỉ 00 đến 11), 4 cột O<sub>3</sub>…O<sub>0</sub>. Nội dung (mỗi dòng là một hàng): " + MASK_ROWS.map((r, i) => bin(i, 2) + " → " + r).join("; ") + ". Đặt địa chỉ " + bin(MASK_ADDR, 2) + ". Dữ liệu ra là gì? Cả ROM có bao nhiêu transistor được nối?",
        steps: [
          ["Địa chỉ " + bin(MASK_ADDR, 2) + "<sub>2</sub> = " + MASK_ADDR + ": decoder 2 → 4 bật hàng " + MASK_ADDR + ", ba hàng còn lại ở mức 0.", "Decoder chỉ bật đúng một hàng (như bài 81)."],
          ["Hàng " + MASK_ADDR + " lưu " + MASK_ROWS[MASK_ADDR] + ": chỉ cột O<sub>0</sub> có transistor nối.", "Ô nào có bit 1 là ô nối; ô có bit 0 là ô không nối."],
          ["Cột O<sub>0</sub> được transistor kéo lên 1; ba cột O<sub>3</sub>, O<sub>2</sub>, O<sub>1</sub> không có transistor nên điện trở giữ ở 0.", "Theo quy ước nối = 1, không nối = 0."],
          ["Dữ liệu ra O<sub>3</sub>O<sub>2</sub>O<sub>1</sub>O<sub>0</sub> = " + MASK_ROWS[MASK_ADDR] + ".", "Các hàng khác không được chọn nên không ảnh hưởng."],
          ["Đếm transistor: số bit 1 mỗi hàng là " + MASK_ONES.join(", ") + ", tổng " + MASK_TOTAL + ".", "Mỗi bit 1 tương ứng đúng một transistor được nối."],
        ],
        result: "Dữ liệu ra = <strong>" + MASK_ROWS[MASK_ADDR] + "</strong>; ROM dùng <strong>" + MASK_TOTAL + "</strong> transistor nối trên tổng " + MASK_N * MASK_N + " ô.",
        check: "Đối chiếu nội dung hàng " + bin(MASK_ADDR, 2) + " trong đề: " + MASK_ROWS[MASK_ADDR] + ". Đúng bằng dữ liệu ra. Số 1 trong cả bảng cũng đếm được " + MASK_TOTAL + ".",
        mistake: "Cho rằng ô lưu 0 là ô “có transistor nhưng ra 0”. Ở mask ROM, ô lưu 0 là ô không có kết nối.",
      }),
      tryCard("Với ROM trên, đặt địa chỉ " + bin(MASK_ADDR2, 2) + ". Dữ liệu ra là gì và hàng này có mấy transistor nối?", "Địa chỉ " + bin(MASK_ADDR2, 2) + " = " + MASK_ADDR2 + ", hàng " + MASK_ADDR2 + " lưu <strong>" + MASK_ROWS[MASK_ADDR2] + "</strong>, có <strong>" + MASK_ONES[MASK_ADDR2] + "</strong> transistor nối (hai ô đầu hàng)."),
      p("<strong>Tóm ý:</strong> mask ROM: ô nối vào hàng đọc ra 1, ô không nối đọc ra 0; nội dung quyết định lúc sản xuất."),

      // --- 3d ---
      el("h3", { html: "Kích thước ROM: số hàng là 2<sup>n</sup>" }),
      p("ROM <strong>hàng × cột</strong> giống cách ghi dung lượng ở bài 80: số hàng là số ô (số địa chỉ), số cột là độ rộng dữ liệu. Với <strong>n</strong> đường địa chỉ có <strong>2<sup>n</sup></strong> hàng; <strong>m</strong> cột là <strong>m</strong> đường dữ liệu ra. Dung lượng = 2<sup>n</sup> × m bit."),
      exampleCard("Ví dụ 2: ROM " + ROM_A.words + " × " + ROM_A.width + " và ROM cho hàm 5 vào 3 ra", {
        given: "(a) Cho ROM " + ROM_A.words + " × " + ROM_A.width + ": cần bao nhiêu đường địa chỉ, dung lượng bao nhiêu? (b) Muốn dùng ROM thay một mạch có 5 ngõ vào, 3 ngõ ra thì ROM cần kích thước bao nhiêu?",
        steps: [
          ["(a) " + ROM_A.words + " hàng = 2<sup>" + ROM_A.lines + "</sup> nên cần " + ROM_A.lines + " đường địa chỉ; decoder " + ROM_A.lines + " → " + ROM_A.words + " chọn hàng.", "Số hàng bằng số địa chỉ khác nhau mà n bit tạo ra."],
          ["Có " + ROM_A.width + " cột, vậy " + ROM_A.width + " đường dữ liệu ra.", "Mỗi cột là một bit ra."],
          ["Dung lượng = " + ROM_A.words + " × " + ROM_A.width + " = " + ROM_A.bits + " bit = " + ROM_A.bytes + " byte.", "Mỗi hàng " + ROM_A.width + " bit = 1 byte, " + ROM_A.words + " hàng."],
          ["(b) 5 ngõ vào là địa chỉ: 2<sup>5</sup> = " + ROM_B.rows + " hàng. 3 ngõ ra là 3 cột.", "Ngõ vào của mạch chính là địa chỉ; ngõ ra là dữ liệu."],
          ["ROM cần " + ROM_B.rows + " × " + ROM_B.cols + " (" + ROM_B.bits + " bit).", "Hàng × cột = 2<sup>5</sup> × 3."],
        ],
        result: "(a) " + ROM_A.lines + " đường địa chỉ, " + ROM_A.bits + " bit = " + ROM_A.bytes + " byte. (b) ROM <strong>" + ROM_B.rows + " × " + ROM_B.cols + "</strong>.",
        check: "(a) 2<sup>" + ROM_A.lines + "</sup> = " + 2 ** ROM_A.lines + " = số hàng. Ngược lại " + ROM_B.rows + " hàng cần " + ROM_B_LINES + " đường địa chỉ, đúng bằng 5 ngõ vào ở câu (b).",
        mistake: "Lấy số ngõ vào (5) làm số hàng và viết ROM 5 × 3. Số hàng là 2 mũ số ngõ vào: " + ROM_B.rows + ".",
      }),
      tryCard("Một ROM có 6 đường địa chỉ và 4 đường dữ liệu. Kích thước và dung lượng là bao nhiêu?", "2<sup>6</sup> = <strong>" + romSize(6, 4).rows + " × " + romSize(6, 4).cols + "</strong>, dung lượng " + romSize(6, 4).bits + " bit."),
      p("<strong>Tóm ý:</strong> ROM 2<sup>n</sup> × m: n bit địa chỉ chọn một trong 2<sup>n</sup> hàng, m bit ra."),

      // --- 3e ---
      el("h3", { text: "ROM như bảng tra (LUT)" }),
      p("Hãy đọc lại ROM theo cách khác. Nếu coi <strong>địa chỉ là ngõ vào</strong> của một hàm và <strong>dữ liệu lưu ở địa chỉ đó là ngõ ra</strong>, thì ROM chính là <strong>bảng chân trị đã lưu sẵn</strong>. Cách dùng này gọi là <strong>bảng tra (look-up table, LUT)</strong>."),
      p("Ưu điểm: không cần rút gọn Boolean, không cần Karnaugh, không cần chọn cổng. Chỉ cần biết hàm cho ra gì với từng ngõ vào. Quy trình gồm 3 bước: (1) ngõ vào bao nhiêu bit ⇒ số hàng; (2) ngõ ra bao nhiêu bit ⇒ số cột; (3) điền mỗi hàng bằng giá trị của hàm rồi nối transistor ở các ô bằng 1. Hai ví dụ ở mục kế tiếp làm đúng như vậy."),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
        el("span", { html: "giáo trình thường đánh số hàng và cột ma trận bắt đầu từ 1 và gọi ROM đầu tiên là “ROM 1”. Trong bài này hàng và cột bắt đầu từ <strong>0</strong> (hàng 0 có địa chỉ 0), khớp với cách đánh số bit ở mọi bài khác. Nội dung ví dụ đổi nhị phân sang Gray cùng ý với giáo trình nhưng số liệu viết lại và kiểm bằng chương trình." }),
      ]),
      p("<strong>Tóm ý:</strong> ROM + địa chỉ = ngõ vào, dữ liệu = ngõ ra ⇒ ROM là bảng chân trị lưu sẵn; thay được mạch tổ hợp bất kỳ (nhưng hàng tăng theo 2<sup>n</sup>)."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const grayRows = GRAY.map((g, a) => [String(a), bin(a, 4), g]);
  container.appendChild(
    section(
      "Ví dụ từng bước: ROM đổi nhị phân sang Gray, ROM lưu bình phương",
      p("Nhắc lại cách tính mã Gray (bài về mã Gray): <span class='mono'>G<sub>3</sub> = B<sub>3</sub></span>, và với các bit còn lại <span class='mono'>G<sub>i</sub> = B<sub>i+1</sub> ⊕ B<sub>i</sub></span> (⊕ là XOR: hai bit khác nhau thì ra 1)."),
      exampleCard("Ví dụ 3: lập ROM 16 × 4 đổi nhị phân sang Gray", {
        given: "Ngõ vào: số nhị phân B<sub>3</sub>B<sub>2</sub>B<sub>1</sub>B<sub>0</sub>. Ngõ ra: mã Gray G<sub>3</sub>G<sub>2</sub>G<sub>1</sub>G<sub>0</sub>. Lập nội dung ROM, rồi kiểm tra địa chỉ " + bin(GRAY_CHECK_ADDR, 4) + ".",
        steps: [
          ["Ngõ vào 4 bit ⇒ 2<sup>4</sup> = 16 hàng; ngõ ra 4 bit ⇒ 4 cột. ROM cần có kích thước <strong>16 × 4</strong>.", "Mỗi tổ hợp của B<sub>3</sub>…B<sub>0</sub> là một địa chỉ riêng; mỗi hàng chứa 4 bit Gray."],
          ["Với mỗi địa chỉ B, tính G theo công thức ở trên và ghi vào hàng đó (xem bảng bên dưới).", "Hàm đổi mã được định nghĩa bằng bảng này; ROM chỉ chép lại bảng."],
          ["“Lập trình”: ở mỗi hàng, ô nào có bit 1 thì nối transistor; ô có bit 0 thì để trống.", "Theo quy ước mask ROM: nối = 1."],
          ["Kiểm tra hàng " + bin(GRAY_CHECK_ADDR, 4) + ": G<sub>3</sub> = 0; G<sub>2</sub> = 0 ⊕ 1 = 1; G<sub>1</sub> = 1 ⊕ 1 = 0; G<sub>0</sub> = 1 ⊕ 0 = 1 ⇒ " + GRAY[GRAY_CHECK_ADDR] + ".", "Mỗi bit Gray là XOR của hai bit nhị phân kề nhau; XOR hai bit giống nhau ra 0, khác nhau ra 1."],
        ],
        result: "ROM 16 × 4 với nội dung ở bảng dưới. Đọc địa chỉ " + bin(GRAY_CHECK_ADDR, 4) + " ra <strong>" + GRAY[GRAY_CHECK_ADDR] + "</strong>.",
        check: "Công thức và nội dung bảng cùng cho " + GRAY[GRAY_CHECK_ADDR] + ". Hai địa chỉ liền nhau luôn cho mã Gray khác nhau đúng 1 bit (đặc tính của mã Gray). Số ô bằng 1: mỗi cột có " + GRAY_COUNT_ONES.join(", ") + " số 1 (G<sub>3</sub>, G<sub>2</sub>, G<sub>1</sub>, G<sub>0</sub>), tổng " + GRAY_TOTAL + " transistor nối.",
        mistake: "Đảo thứ tự cột (đặt G<sub>0</sub> bên trái). Quy ước của bài: cột trái là bit cao nhất (G<sub>3</sub>).",
      }),
      tableCard(["Địa chỉ (thập phân)", "B₃B₂B₁B₀", "G₃G₂G₁G₀"], grayRows),
      tryCard("Dùng bảng trên: địa chỉ " + GRAY_TRY_B + " đọc ra gì? Hãy tính bằng công thức G trước, rồi đối chiếu bảng.", "G<sub>3</sub> = " + GRAY_TRY_B[0] + "; G<sub>2</sub> = " + GRAY_TRY_B[0] + " ⊕ " + GRAY_TRY_B[1] + " = " + (GRAY_TRY_B[0] ^ GRAY_TRY_B[1]) + "; G<sub>1</sub> = " + GRAY_TRY_B[1] + " ⊕ " + GRAY_TRY_B[2] + " = " + (GRAY_TRY_B[1] ^ GRAY_TRY_B[2]) + "; G<sub>0</sub> = " + GRAY_TRY_B[2] + " ⊕ " + GRAY_TRY_B[3] + " = " + (GRAY_TRY_B[2] ^ GRAY_TRY_B[3]) + " ⇒ <strong>" + binToGray(GRAY_TRY_B) + "</strong>; bảng ở hàng " + GRAY_TRY_ADDR + " cũng ghi " + GRAY[GRAY_TRY_ADDR] + "."),

      exampleCard("Ví dụ 4: đọc ROM 8 × 6 lưu bình phương", {
        given: "ROM 8 × 6 lưu X<sup>2</sup> với X = 0…7 (địa chỉ = X). Vì 7<sup>2</sup> = " + 49 + " &lt; 64 nên 6 bit là đủ. Địa chỉ " + bin(SQ_ADDR, 3) + " đọc ra gì?",
        steps: [
          ["Địa chỉ " + bin(SQ_ADDR, 3) + "<sub>2</sub> = " + SQ_ADDR + " ⇒ X = " + SQ_ADDR + ".", "Địa chỉ chính là ngõ vào X."],
          ["Hàm cho X<sup>2</sup> = " + SQ_ADDR + " × " + SQ_ADDR + " = " + SQ_ADDR * SQ_ADDR + ".", "Đây là giá trị ghi ở hàng " + SQ_ADDR + "."],
          ["Đổi " + SQ_ADDR * SQ_ADDR + " sang nhị phân 6 bit: " + SQ[SQ_ADDR] + ".", "16 + 8 + 1 = 25; 6 bit để đủ độ rộng cột."],
          ["Hàng " + SQ_ADDR + " được chọn, ra " + SQ[SQ_ADDR] + " trên 6 cột.", "Các ô bằng 1 là ô có nối transistor."],
        ],
        result: "Đọc ra <strong>" + SQ[SQ_ADDR] + "</strong> = " + parseInt(SQ[SQ_ADDR], 2) + " thập phân.",
        check: parseInt(SQ[SQ_ADDR], 2) + " = " + SQ_ADDR + "<sup>2</sup>. Cả 8 hàng: " + SQ.join(", ") + ".",
        mistake: "Dùng 3 cột cho dữ liệu vì ngõ vào chỉ 3 bit. Số cột phụ thuộc <em>độ rộng của kết quả</em> (6 bit), không phải của ngõ vào.",
      }),
      tryCard("Địa chỉ " + bin(SQ_TRY_ADDR, 3) + " của ROM bình phương đọc ra gì (nhị phân 6 bit và thập phân)?", "X = " + SQ_TRY_ADDR + ", X<sup>2</sup> = " + SQ_TRY_ADDR * SQ_TRY_ADDR + " ⇒ <strong>" + SQ[SQ_TRY_ADDR] + "</strong>."),
      p("<strong>Tóm ý:</strong> LUT = chọn kích thước từ số ngõ vào/ngõ ra, rồi điền từng hàng bằng giá trị của hàm; ô bằng 1 nối transistor."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: nối hay không nối transistor",
      el("h3", { text: "A. Đọc một ROM có sẵn" }),
      p("<strong>Cách dùng:</strong> (1) chọn một bảng mẫu bằng các nút bên trên; (2) bật/tắt các công tắc địa chỉ (" + sig("A", false, 3) + "…" + sig("A", false, 0) + " với bảng 16 hàng, " + sig("A", false, 2) + "…" + sig("A", false, 0) + " với bảng 8 hàng) (hoặc bấm vào số địa chỉ của một hàng): ngõ ra decoder Y của hàng đó sáng lên; (3) đọc các đèn ngõ ra. Ô có số 1 là ô có transistor nối."),
      p("<strong>Hãy dự đoán trước:</strong> tick “Chế độ dự đoán”, gõ các bit bạn nghĩ sẽ đọc ra rồi bấm “Xem kết quả”. Bạn cũng có thể bấm vào một ô để <em>đổi</em> nối/không nối và xem ngõ ra thay đổi theo."),
      romGridWidget({
        presets: [
          { label: "Nhị phân → Gray (16 × 4)", rows: 16, cols: 4, data: GRAY_DATA, colLabels: grayLabels },
          { label: "Bình phương (8 × 6)", rows: 8, cols: 6, data: SQ_DATA, colLabels: [5, 4, 3, 2, 1, 0].map((i) => "Q<sub>" + i + "</sub>") },
          { label: "Trống (8 × 4)", rows: 8, cols: 4, data: null },
        ],
      }),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Gợi ý thí nghiệm: " }),
        el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px", margin: "4px 0 0" } }, [
          el("li", { html: "Chọn bảng Gray, đặt địa chỉ " + bin(0b0111, 4) + " rồi " + bin(0b1000, 4) + ". Ngõ ra Gray đổi mấy bit? Vì sao mã Gray hữu ích khi địa chỉ đếm tăng dần?" }),
          el("li", { html: "Chọn bảng bình phương, đọc địa chỉ 011 và 100. Giá trị có khớp 3<sup>2</sup> = 9 và 4<sup>2</sup> = 16 không?" }),
          el("li", { html: "Chọn bảng “Trống”: ngõ ra mọi hàng là 0. Bấm vài ô để “nối transistor”, chọn lại địa chỉ rồi quan sát đúng những cột đã nối lên 1." }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> địa chỉ chọn hàng; các ô nối của hàng đó quyết định bit nào lên 1."),

      el("h3", { text: "B. Thử thách: tự lập trình ROM Gray" }),
      p("Bảng đích đang ẩn. Hãy tự tính mã Gray của từng địa chỉ, bấm ô để nối transistor ở bit bằng 1, rồi bấm <strong>Kiểm tra</strong>: hàng sai sẽ tô đỏ. (Nút “Hiện bảng đích” chỉ nên dùng khi bạn đã thử xong.)"),
      romGridWidget({ rows: 16, cols: 4, data: null, target: GRAY_DATA, hideTarget: true, colLabels: grayLabels }),
      p("<strong>Tóm ý:</strong> lập trình mask ROM chỉ là quyết định ô nào nối; sai một ô là sai cả một hàng dữ liệu."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("rom-basics", [
      {
        prompt: "Trong tế bào mask ROM MOS, nếu cổng transistor <strong>không</strong> nối với đường hàng thì bit lưu là:",
        options: [{ label: "1" }, { label: "0" }, { label: "Z (tổng trở cao)" }, { label: "Không xác định" }],
        answer: 1,
        hint: "Điện trở kéo xuống giữ đường cột ở mức nào khi không có transistor dẫn?",
        explanation: "Không có transistor kéo cột lên, điện trở kéo xuống giữ cột ở mức thấp nên đọc ra 0. Ô nối đọc ra 1.",
      },
      {
        prompt: "ROM 16 × 8 có dung lượng:",
        options: [{ label: "16 bit" }, { label: "128 bit" }, { label: "24 bit" }, { label: "256 bit" }],
        answer: 1,
        hint: "Dung lượng = số hàng × số bit mỗi hàng.",
        explanation: "16 × 8 = " + ROM_A.bits + " bit (" + ROM_A.bytes + " byte). 24 là phép cộng 16 + 8; 256 là 16 × 16.",
      },
      {
        prompt: "Trong ROM Gray ở Ví dụ 3, địa chỉ " + bin(QZ_ADDR, 4) + " đọc ra:",
        options: [{ label: "1101" }, { label: QZ_GRAY }, { label: "1011" }, { label: "0111" }],
        answer: 1,
        hint: "Tính G<sub>3</sub> = B<sub>3</sub>, rồi các bit còn lại bằng XOR hai bit nhị phân kề nhau.",
        explanation: "B = " + bin(QZ_ADDR, 4) + ": G<sub>3</sub> = 1; G<sub>2</sub> = 1 ⊕ 0 = 1; G<sub>1</sub> = 0 ⊕ 1 = 1; G<sub>0</sub> = 1 ⊕ 1 = 0 ⇒ " + QZ_GRAY + ". Đáp án 1011 là chính địa chỉ (quên đổi mã).",
      },
      {
        prompt: "Loại ROM xóa được bằng <strong>xung điện</strong> trong vài mili giây là:",
        options: [{ label: "UV EPROM" }, { label: "Mask ROM" }, { label: "PROM" }, { label: "EEPROM" }],
        answer: 3,
        hint: "Chữ E đầu tiên của EEPROM là Electrically.",
        explanation: "EEPROM xóa bằng điện. UV EPROM cần tia cực tím và mất vài phút; PROM chỉ lập trình một lần; mask ROM không đổi được.",
      },
      {
        prompt: "Muốn dùng ROM thay một mạch tổ hợp có 5 ngõ vào, 3 ngõ ra, kích thước ROM cần là:",
        options: [{ label: "5 × 3" }, { label: "32 × 3" }, { label: "8 × 5" }, { label: "32 × 5" }],
        answer: 1,
        hint: "Ngõ vào là địa chỉ: hãy đếm số địa chỉ 5 bit tạo ra.",
        explanation: "5 ngõ vào ⇒ 2<sup>5</sup> = 32 hàng; 3 ngõ ra ⇒ 3 cột: ROM 32 × 3. Lỗi hay gặp là lấy số ngõ vào làm số hàng (5 × 3).",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Hãy tự làm trước, mở gợi ý khi cần, và chỉ mở đáp án để kiểm tra."),
      exercise(
        "Bài 1 (dễ): đọc bảng Gray",
        "Dùng bảng ở Ví dụ 3: địa chỉ " + bin(EX1_A, 4) + " và " + bin(EX1_B, 4) + " đọc ra gì?",
        ["Tìm hàng có B<sub>3</sub>B<sub>2</sub>B<sub>1</sub>B<sub>0</sub> bằng địa chỉ đó, hoặc tính G bằng XOR."],
        "Địa chỉ " + bin(EX1_A, 4) + " ⇒ <strong>" + GRAY[EX1_A] + "</strong>; địa chỉ " + bin(EX1_B, 4) + " ⇒ <strong>" + GRAY[EX1_B] + "</strong>.",
      ),
      exercise(
        "Bài 2 (vừa): lập ROM 8 × 4 lưu 2X + 1",
        "Lập bảng nội dung ROM 8 × 4 lưu 2X + 1 với X = 0…7 (ngõ ra 4 bit).",
        ["Tính 2X + 1 thập phân cho từng X, rồi đổi sang nhị phân 4 bit.", "Giá trị lớn nhất là 2 × 7 + 1 = 15, vừa đủ 4 bit."],
        "Nội dung từ hàng 0 đến hàng 7: <span class='mono'>" + EX2.join(", ") + "</span> (tương ứng 1, 3, 5, …, 15).",
      ),
      exercise(
        "Bài 3 (vừa): lập trình ROM 4 × 4",
        "ROM 4 × 4 có nội dung hàng 0…3 lần lượt là " + EX3_ROWS.join(", ") + ". Ô nào phải nối transistor? Có tất cả bao nhiêu transistor được nối?",
        ["Ô nối là ô lưu 1. Cột trái nhất là O<sub>3</sub>, cột phải nhất là O<sub>0</sub>.", "Đếm số 1 của từng hàng rồi cộng lại."],
        "Hàng 0 (" + EX3_ROWS[0] + "): O<sub>2</sub>, O<sub>1</sub>. Hàng 1 (" + EX3_ROWS[1] + "): O<sub>3</sub>, O<sub>0</sub>. Hàng 2 (" + EX3_ROWS[2] + "): cả bốn cột. Hàng 3 (" + EX3_ROWS[3] + "): không ô nào. Tổng 2 + 2 + 4 + 0 = <strong>" + EX3_TOTAL + "</strong> transistor.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời): ROM thay mạch tổ hợp",
        "Vì sao nói “ROM có thể thay thế bất kỳ mạch tổ hợp nào”? Có hạn chế gì? Hãy giải thích bằng lời của bạn.",
        ["Mạch tổ hợp là mạch có ngõ ra chỉ phụ thuộc ngõ vào hiện tại. Mạch như vậy mô tả được bằng gì?", "Nếu mạch có n ngõ vào thì ROM cần bao nhiêu hàng?"],
        "Mọi mạch tổ hợp đều mô tả được đầy đủ bằng bảng chân trị, và ROM lưu nguyên bảng đó: ngõ vào là địa chỉ, ngõ ra là dữ liệu. Hạn chế: n ngõ vào cần 2<sup>n</sup> hàng nên kích thước tăng rất nhanh (thêm 1 ngõ vào là gấp đôi số hàng); với mạch đơn giản, vài cổng logic thường rẻ hơn nhiều.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>Họ ROM:</strong> mask ROM (đúc lúc sản xuất), PROM (lập trình một lần), EPROM/UV EPROM (xóa bằng tia cực tím), EEPROM (xóa bằng điện).",
        "<strong>Tế bào mask ROM:</strong> cổng transistor nối vào hàng ⇒ đọc 1; không nối ⇒ đọc 0.",
        "<strong>ROM = bảng chân trị lưu sẵn:</strong> ngõ vào là địa chỉ, ngõ ra là dữ liệu; cách dùng này gọi là bảng tra (LUT).",
        "<strong>Kích thước</strong> 2<sup>n</sup> × m: n ngõ vào ⇒ 2<sup>n</sup> hàng, m ngõ ra ⇒ m cột.",
        "Bài kế tiếp: dùng ROM để thiết kế mạch tổ hợp theo quy trình bảng chân trị → kích thước → nội dung từng địa chỉ.",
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
