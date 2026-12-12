// Lesson 90: Tổ chức bên trong ROM và thời gian truy xuất (C12-L11).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { timingDiagram } from "../utils/waveform.js";
import { hex, bin, sig, capacityInfo } from "../utils/memory.js";

export default {
  id: "rom-internal-access",
  order: 90,
  title: "Tổ chức bên trong ROM và thời gian truy xuất",
  subtitle: "ROM 256 × 4 thực chất là ma trận vuông 32 × 32 với giải mã hàng và giải mã cột.",
  objective:
    "Đọc ký hiệu ROM 256 × 4 (A0…A7, O0…O3, hai chân cho phép E̅0, E̅1 tích cực thấp); giải thích vì sao ma trận được xếp vuông 32 × 32 và cách chia 5 bit hàng, 3 bit cột; xác định hàng và nhóm cột được chọn từ một địa chỉ; định nghĩa thời gian truy xuất t_a và tính tốc độ đọc tối đa.",
  render,
};

// ---------------------------------------------------------------------------
// Data. Every number shown in text is computed here.
// ---------------------------------------------------------------------------
const WORDS = 256;
const WIDTH = 4;
const NA = Math.log2(WORDS); // 8 address lines
const ROWS = 32;
const COLS = 32;
const ROW_BITS = Math.log2(ROWS); // 5: A0..A4
const COL_BITS = NA - ROW_BITS; // 3: A5..A7
const GROUP = 2 ** COL_BITS; // 8 columns per output bit
const BITS = WORDS * WIDTH; // 1024

// Assumed layout: column of output bit O_j is GROUP * j + c.
const rowOf = (a) => a & (ROWS - 1);
const cSel = (a) => a >> ROW_BITS;
const colsOf = (a) => Array.from({ length: WIDTH }, (_, j) => GROUP * j + cSel(a));
// Sample content (a made-up rule, only for the demo): O3..O0 = (7 * a) mod 16.
const dataOf = (a) => (7 * a) % 16;

const VD1 = 0xA7;
const VD2 = [0x00, 0xFF, 0x3C];
const TA = 120; // ns, assumed
const T_CHANGE = 200;
const T_VALID = T_CHANGE + TA;
const RATE = 1e9 / TA; // reads per second
const fmtRate = (r) => (r / 1e6).toFixed(2).replace(".", ",");
const OLD_ADDR = 0x3C;
const NEW_ADDR = 0xA7;

// Quiz / exercise
const QZ_ADDR = 0x47;
const QZ_TA = 200;
const QZ_RATE = 1e9 / QZ_TA / 1e6; // million
const EX1 = capacityInfo(512, 8); // 4096 bits
const EX1_SIDE = Math.sqrt(EX1.bits); // 64
const EX1_ROW_BITS = Math.log2(EX1_SIDE);
const EX1_GROUP = EX1_SIDE / 8;
const EX1_COL_BITS = Math.log2(EX1_GROUP);
const EX2 = 0x9E;
const EX3_BIG = 4096;
const EX3_SIDE = 64;
const T = (s) => `t<sub>${s}</sub>`;
const E0 = () => sig("E", true, 0);
const E1 = () => sig("E", true, 1);
const A = (i) => sig("A", false, i);
const O = (i) => sig("O", false, i);

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Đọc</strong> ký hiệu ROM " + WORDS + " × " + WIDTH + ": " + A(0) + "…" + A(NA - 1) + ", " + O(0) + "…" + O(WIDTH - 1) + ", hai chân cho phép " + E0() + ", " + E1() + "." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao " + BITS + " bit được xếp thành ma trận vuông " + ROWS + " × " + COLS + ", và <strong>chia</strong> địa chỉ thành " + ROW_BITS + " bit hàng, " + COL_BITS + " bit cột." }),
        el("li", { html: "<strong>Xác định</strong> hàng và các cột được chọn từ một địa chỉ cho trước." }),
        el("li", { html: "<strong>Định nghĩa</strong> thời gian truy xuất " + T("a") + " và <strong>tính</strong> số lần đọc tối đa mỗi giây." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại: giải mã hàng/cột và địa chỉ ở bài 87, ngõ ra ba trạng thái ở bài 83, giản đồ thời gian đọc ở bài 84, và ROM là bảng tra ở bài 88. Giải mã cột ở đây thực chất là các bộ chọn kênh (MUX) 8 → 1 như bài 25.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: kệ sách dài hay phòng sách vuông?",
      p("Thư viện có " + BITS + " cuốn sách. Cách 1: xếp thành <strong>một dãy dài " + BITS + " kệ</strong>. Cách 2: chia thành <strong>phòng " + ROWS + " dãy × " + COLS + " kệ</strong>. Muốn lấy một cuốn, bạn phải biết chỗ nó nằm."),
      el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
        el("strong", { text: "Câu hỏi: " }),
        el("span", { html: "với dãy dài, người giữ sách cần " + BITS + " biển chỉ đường, mỗi biển một kệ. Với phòng vuông, chỉ cần " + ROWS + " biển cho dãy và " + COLS + " biển cho kệ. Cách nào ít biển hơn rất nhiều?" }),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Chỗ ví von khác thực tế: " }),
        el("span", { html: "trong ROM, “biển chỉ đường” là một ngõ ra của decoder (một dây dẫn có mạch điều khiển), và việc chọn diễn ra bằng điện chứ không bằng người đi bộ. Điều giống nhau là: tra bằng hai số (dãy, kệ) tiết kiệm biển hơn tra bằng một số thật dài." }),
      ]),
      p("<strong>Tóm ý:</strong> chia địa chỉ thành “hàng” và “cột” giúp ROM lớn dùng các decoder nhỏ."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: ký hiệu, ma trận vuông, giải mã hàng/cột, thời gian truy xuất",

      el("h3", { text: "Ký hiệu ROM " + WORDS + " × " + WIDTH }),
      p("Ký hiệu logic của ROM " + WORDS + " × " + WIDTH + " (" + WORDS + " ô, mỗi ô " + WIDTH + " bit) có bốn nhóm chân:"),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>" + NA + " chân địa chỉ</strong> " + A(0) + "…" + A(NA - 1) + ", vì " + WORDS + " = 2<sup>" + NA + "</sup>." }),
        el("li", { html: "<strong>" + WIDTH + " chân dữ liệu ra</strong> " + O(0) + "…" + O(WIDTH - 1) + ", loại ba trạng thái (0, 1 hoặc Z, bài 83)." }),
        el("li", { html: "<strong>Hai chân cho phép chip</strong> (chip enable) " + E0() + " và " + E1() + ", cùng tích cực thấp (gạch trên: tích cực ở mức 0)." }),
      ]),
      p("Dữ liệu chỉ xuất hiện khi <strong>cả hai</strong> " + E0() + " = 0 <strong>và</strong> " + E1() + " = 0. Chỉ cần một chân bằng 1, ngõ ra O<sub>3</sub>…O<sub>0</sub> ở trạng thái Z (tổng trở cao, như tách khỏi bus)."),
      exampleCard("Ví dụ minh hoạ 1: khi nào ROM cho dữ liệu ra?", {
        given: "ROM " + WORDS + " × " + WIDTH + ", địa chỉ hợp lệ. Xét bốn trường hợp (" + E0() + ", " + E1() + ") = (0, 0), (0, 1), (1, 0), (1, 1). Ngõ ra là dữ liệu hay Z?",
        steps: [
          ["Điều kiện được phép: " + E0() + " = 0 và " + E1() + " = 0 (phép VÀ của hai điều kiện tích cực thấp).", "Chip chỉ mở bộ đệm ngõ ra khi mọi điều kiện cho phép đều thỏa."],
          ["(0, 0): cả hai bằng 0 ⇒ <strong>dữ liệu ra</strong>.", "Cả hai điều kiện đều thỏa."],
          ["(0, 1): " + E1() + " = 1, điều kiện thứ hai không thỏa ⇒ <strong>Z</strong>.", "Dù địa chỉ đúng, thiếu một điều kiện là bộ đệm vẫn đóng."],
          ["(1, 0) và (1, 1): " + E0() + " = 1 ⇒ <strong>Z</strong>.", "Tương tự: một chân ở mức không tích cực là đủ để cấm."],
        ],
        result: "Chỉ trường hợp (0, 0) cho dữ liệu; ba trường hợp còn lại cho Z.",
        check: "Có 4 tổ hợp, đúng 1 tổ hợp cả hai bằng 0: khớp. Đây là lý do nhiều ROM nối chung bus được: chỉ một chip được cho phép tại một thời điểm.",
        mistake: "Nghĩ rằng chỉ cần một chân E bằng 0 là đủ. Phải là cả hai.",
      }),
      tryCard("(" + E0() + ", " + E1() + ") = (1, 0): ngõ ra là gì?", "<strong>Z</strong>, vì " + E0() + " = 1 không thỏa điều kiện."),

      el("h3", { text: "Ma trận " + BITS + " bit xếp thành " + ROWS + " × " + COLS }),
      p("Bài 88 vẽ ROM như bảng " + WORDS + " hàng × " + WIDTH + " cột. Đó là cách <em>nhìn logic</em>. Trên chip thật, người ta xếp " + BITS + " bit thành ma trận <strong>vuông " + ROWS + " hàng × " + COLS + " cột</strong>. Lý do: decoder " + NA + " → " + WORDS + " cần " + WORDS + " ngõ ra và dây dài, còn ma trận vuông chỉ cần hai decoder nhỏ."),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Giải mã hàng</strong> (row decoder): " + A(0) + "…" + A(ROW_BITS - 1) + " (" + ROW_BITS + " bit) vào decoder " + ROW_BITS + " → " + ROWS + ", bật <em>một</em> trong " + ROWS + " hàng." }),
        el("li", { html: "<strong>Giải mã cột</strong> (column decoder): " + A(ROW_BITS) + "…" + A(NA - 1) + " (" + COL_BITS + " bit) chọn <em>1 trong " + GROUP + "</em> cột, và làm điều đó cho <em>từng</em> bit ra. Có " + WIDTH + " bit ra nên ta có " + WIDTH + " bộ chọn 8 → 1 chạy song song (giống MUX 8 → 1 ở bài 25), tổng cộng chọn " + WIDTH + " trong " + COLS + " cột." }),
      ]),
      p("Số ngõ ra decoder: một decoder duy nhất cần " + WORDS + "; hai decoder nhỏ cần " + ROWS + " + " + GROUP + " = <strong>" + (ROWS + GROUP) + "</strong>."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
        el("span", { html: "giáo trình gọi các khối này là “mạch mã hóa” hàng/cột, nhưng chức năng thật là <strong>giải mã</strong>: vào là số nhị phân, ra là một đường được chọn. Bài này dùng “giải mã hàng/giải mã cột”. Giáo trình cũng không vẽ chi tiết cột nào thuộc bit ra nào; cách bố trí ở mục sau là <strong>giả định của bài</strong> để dễ hình dung." }),
      ]),
      p("<strong>Tóm ý:</strong> " + A(0) + "…" + A(4) + " chọn hàng, " + A(5) + "…" + A(7) + " chọn cột trong mỗi nhóm 8; ma trận vuông dùng " + (ROWS + GROUP) + " ngõ ra decoder thay vì " + WORDS + "."),

      el("h3", { html: "Thời gian truy xuất " + T("a") + " (access time)" }),
      p("Khi địa chỉ đổi, tín hiệu phải đi qua giải mã hàng/cột, chọn ô, rồi qua mạch đọc và bộ đệm ngõ ra. Mỗi bước tốn thời gian. <strong>" + T("a") + "</strong> là khoảng thời gian từ lúc <em>địa chỉ mới hợp lệ</em> đến lúc <em>dữ liệu ra hợp lệ</em>, với chip đã được cho phép. Nó tương ứng với " + T("AQ") + " ở bài 84."),
      p("Mỗi lần đọc cần ít nhất " + T("a") + " nên số lần đọc tối đa mỗi giây xấp xỉ <span class='mono'>1 / " + T("a") + "</span>. Đây là ước lượng đơn giản; chip thật còn có các thời gian khác (bài 84)."),
      p("<strong>Tóm ý:</strong> " + T("a") + " là độ trễ từ địa chỉ đến dữ liệu; đọc sớm hơn " + T("a") + " là đọc dữ liệu chưa tin cậy."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const split = (a) => ({ b: bin(a, NA), r: bin(rowOf(a), ROW_BITS), c: bin(cSel(a), COL_BITS) });
  const s1 = split(VD1);
  container.appendChild(
    section(
      "Ví dụ từng bước: từ địa chỉ đến hàng, cột và thời điểm dữ liệu hợp lệ",
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Giả định của bài (giáo trình không vẽ chi tiết): " }),
        el("span", { html: "gọi c = " + A(7) + A(6) + A(5) + " (0…" + (GROUP - 1) + "). Ta <strong>giả định</strong> các cột của bit " + O("j") + " là <span class='mono'>" + GROUP + "j + c</span>, tức nhóm 8 cột liên tiếp cho mỗi bit ra: " + O(0) + " dùng cột 0…7, " + O(1) + " dùng 8…15, " + O(2) + " dùng 16…23, " + O(3) + " dùng 24…31. Chip thật có thể xen kẽ khác; cách chọn không đổi ý nghĩa." }),
      ]),
      exampleCard("Ví dụ minh hoạ 2: địa chỉ 0x" + hex(VD1, 2) + " chọn hàng và cột nào?", {
        given: "Địa chỉ " + A(7) + "…" + A(0) + " = 0x" + hex(VD1, 2) + ". Tìm hàng được chọn và bốn cột được chọn.",
        steps: [
          ["Đổi sang nhị phân 8 bit: 0x" + hex(VD1, 2) + " = <span class='mono'>" + s1.b + "</span><sub>2</sub>.", "Mỗi chữ số hex tương ứng đúng 4 bit."],
          ["Lấy " + ROW_BITS + " bit thấp " + A(4) + "…" + A(0) + " = <span class='mono'>" + s1.r + "</span> = <strong>" + rowOf(VD1) + "</strong> ⇒ hàng " + rowOf(VD1) + ".", "Bit thấp đi vào giải mã hàng (theo cách chia của bài)."],
          ["Lấy " + COL_BITS + " bit cao " + A(7) + A(6) + A(5) + " = <span class='mono'>" + s1.c + "</span> = c = <strong>" + cSel(VD1) + "</strong>.", "Ba bit cao đi vào giải mã cột, chọn thứ tự c trong mỗi nhóm 8 cột."],
          ["Cột của " + O(0) + "…" + O(3) + ": " + colsOf(VD1).map((c, j) => GROUP + "×" + j + " + " + cSel(VD1) + " = " + c).join("; ") + ".", "Áp dụng công thức giả định " + GROUP + "j + c cho từng bit ra."],
          ["Bốn giao điểm (hàng " + rowOf(VD1) + "; cột " + colsOf(VD1).join(", ") + ") là bốn bit được đọc, ghép thành O<sub>3</sub>…O<sub>0</sub>.", "Một hàng được bật, cột nào được chọn thì ô tại giao điểm đưa bit ra."],
        ],
        result: "Hàng <strong>" + rowOf(VD1) + "</strong>; c = <strong>" + cSel(VD1) + "</strong> ⇒ cột <strong>" + colsOf(VD1).join(", ") + "</strong> (" + O(0) + ", " + O(1) + ", " + O(2) + ", " + O(3) + ").",
        check: "Ghép lại: c × 32 + hàng = " + (cSel(VD1) * ROWS + rowOf(VD1)) + " = 0x" + hex(VD1, 2) + " (vì c nằm ở 3 bit cao nên nhân 32). Đúng địa chỉ ban đầu.",
        mistake: "Lấy 5 bit <em>cao</em> làm hàng. Trong bài này hàng là 5 bit <em>thấp</em> " + A(4) + "…" + A(0) + ".",
      }),
      tryCard("Địa chỉ 0x" + hex(VD2[2], 2) + " = " + bin(VD2[2], NA) + "<sub>2</sub> chọn hàng nào và c bằng mấy? Thử thêm 0x" + hex(VD2[0], 2) + " và 0x" + hex(VD2[1], 2) + ".",
        "0x" + hex(VD2[2], 2) + ": hàng " + bin(rowOf(VD2[2]), 5) + " = <strong>" + rowOf(VD2[2]) + "</strong>, c = " + bin(cSel(VD2[2]), 3) + " = <strong>" + cSel(VD2[2]) + "</strong>. 0x" + hex(VD2[0], 2) + ": hàng " + rowOf(VD2[0]) + ", c = " + cSel(VD2[0]) + ". 0x" + hex(VD2[1], 2) + ": hàng " + rowOf(VD2[1]) + ", c = " + cSel(VD2[1]) + " (hai đầu mút của ma trận)."),

      exampleCard("Ví dụ minh hoạ 3: cho phép chip và địa chỉ hợp lệ không đủ", {
        given: "Địa chỉ 0x" + hex(VD1, 2) + " ổn định, nhưng " + E0() + " = 0 và " + E1() + " = 1. Ngõ ra là gì? Nếu đổi " + E1() + " = 0?",
        steps: [
          ["Giải mã hàng/cột vẫn chọn hàng " + rowOf(VD1) + ", cột " + colsOf(VD1).join(", ") + " như Ví dụ 2.", "Việc chọn ô không phụ thuộc chân E."],
          ["Nhưng " + E1() + " = 1 ⇒ điều kiện cho phép chưa đủ ⇒ bộ đệm ngõ ra đóng.", "Quy tắc ở mục khái niệm: phải cả hai E bằng 0."],
          ["Ngõ ra O<sub>3</sub>…O<sub>0</sub> = <strong>Z</strong>.", "Bộ đệm ba trạng thái đóng ⇒ tổng trở cao."],
          ["Đổi " + E1() + " = 0: bộ đệm mở, ngõ ra = giá trị bốn bit tại bốn giao điểm.", "Cả hai điều kiện đã thỏa."],
        ],
        result: "Với (0, 1): <strong>Z</strong>. Với (0, 0): dữ liệu của bốn ô vừa chọn.",
        check: "Cùng một địa chỉ, chỉ thay " + E1() + " mà ngõ ra đổi từ Z sang dữ liệu: chứng tỏ E điều khiển bộ đệm, không điều khiển việc chọn ô.",
        mistake: "Nghĩ rằng địa chỉ hợp lệ thì luôn có dữ liệu ra.",
      }),

      exampleCard("Ví dụ minh hoạ 4: thời gian truy xuất " + T("a") + " = " + TA + " ns", {
        given: T("a") + " = " + TA + " ns (<em>giá trị tự đặt để học</em>, không phải của chip cụ thể). Địa chỉ đổi lúc " + T_CHANGE + " ns. (a) Tối đa bao nhiêu lần đọc mỗi giây? (b) Dữ liệu mới hợp lệ từ lúc nào? (c) Đọc lúc 300 ns thì sao?",
        steps: [
          ["(a) Đổi " + TA + " ns = " + TA + " × 10<sup>−9</sup> s. Số lần đọc tối đa ≈ 1 / (" + TA + " × 10<sup>−9</sup>) = <strong>" + fmtRate(RATE) + " triệu</strong> lần/giây.", "Mỗi lần đọc chiếm ít nhất " + T("a") + ", nên số lần trong 1 giây là 1 giây chia " + T("a") + "."],
          ["(b) Dữ liệu hợp lệ từ " + T_CHANGE + " + " + TA + " = <strong>" + T_VALID + " ns</strong>.", T("a") + " tính từ lúc địa chỉ mới hợp lệ."],
          ["(c) 300 ns &lt; " + T_VALID + " ns: chưa đủ " + T("a") + " (mới trôi " + (300 - T_CHANGE) + " ns).", "Tín hiệu vẫn đang lan qua các khối giải mã, mạch đọc."],
          ["Dữ liệu lúc 300 ns có thể là <strong>dữ liệu cũ hoặc rác</strong>.", "Chưa hết " + T("a") + " thì chưa có gì đảm bảo giá trị ổn định."],
        ],
        result: "(a) ≈ " + fmtRate(RATE) + " triệu lần/giây; (b) từ " + T_VALID + " ns; (c) không tin cậy.",
        check: "Ngược lại: " + fmtRate(RATE) + " triệu lần/giây ⇒ mỗi lần ≈ " + (1e9 / RATE).toFixed(0) + " ns. Khớp " + TA + " ns.",
        mistake: "Đọc dữ liệu ngay khi địa chỉ vừa đổi. Phải chờ đủ " + T("a") + ".",
      }),
      tryCard("Nếu " + T("a") + " = " + QZ_TA + " ns thì đọc tối đa bao nhiêu lần/giây? Nếu địa chỉ đổi lúc 50 ns, dữ liệu hợp lệ từ lúc nào?", "1 / (" + QZ_TA + " × 10<sup>−9</sup>) = <strong>" + QZ_RATE + " triệu</strong> lần/giây; dữ liệu hợp lệ từ 50 + " + QZ_TA + " = <strong>" + (50 + QZ_TA) + " ns</strong>."),
      p("<strong>Tóm ý:</strong> hàng = 5 bit thấp, c = 3 bit cao, cột = 8j + c (giả định); E cùng thấp mới ra dữ liệu; dữ liệu hợp lệ sau " + T("a") + "."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: ma trận " + ROWS + " × " + COLS + " và giản đồ truy xuất",
      el("h3", { text: "A. Ma trận " + ROWS + " × " + COLS }),
      p("<strong>Cách dùng:</strong> bấm các công tắc " + A(7) + "…" + A(0) + " để đổi địa chỉ. Hàng được chọn tô xanh dương, các cột được chọn tô xanh lá, bốn giao điểm tô cam. Bật " + E0() + " hoặc " + E1() + " lên 1 để xem ngõ ra thành Z. Nội dung ROM ở đây là <strong>dữ liệu mẫu</strong>: " + O(3) + "…" + O(0) + " = (7 × địa chỉ) mod 16."),
      p("<strong>Hãy dự đoán trước:</strong> bật “chế độ dự đoán”, đổi địa chỉ, tự tính hàng và c rồi bấm “Xem kết quả”."),
      matrixWidget(),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Gợi ý thí nghiệm: " }),
        el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px", margin: "4px 0 0" } }, [
          el("li", { html: "Chỉ đổi " + A(5) + ", " + A(6) + ", " + A(7) + ": hàng có đổi không? Cột đổi thế nào?" }),
          el("li", { html: "Chỉ đổi " + A(0) + "…" + A(4) + ": cột c có đổi không? Hàng nhảy bao nhiêu?" }),
          el("li", { html: "Đặt 0xFF và 0x00: hai góc nào của ma trận được chọn?" }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> bit thấp quyết định hàng, bit cao quyết định cột; mỗi địa chỉ luôn có đúng một hàng và bốn cột."),

      el("h3", { text: "B. Thời điểm đọc và thời gian truy xuất" }),
      p("Địa chỉ đổi từ 0x" + hex(OLD_ADDR, 2) + " sang 0x" + hex(NEW_ADDR, 2) + " lúc " + T_CHANGE + " ns, " + T("a") + " = " + TA + " ns. Kéo thanh trượt để chọn thời điểm đọc rồi xem dữ liệu bạn nhận được."),
      timeWidget(),
      p("<strong>Tóm ý:</strong> đọc trước " + T_VALID + " ns là đọc dữ liệu chưa chắc đúng."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("rom-internal-access", [
      {
        prompt: "ROM " + WORDS + " × " + WIDTH + " xếp thành " + ROWS + " × " + COLS + ". Có bao nhiêu bit địa chỉ đưa vào giải mã hàng?",
        options: [{ label: String(ROW_BITS) }, { label: String(COL_BITS) }, { label: String(NA) }, { label: String(WIDTH) }],
        answer: 0,
        hint: ROWS + " hàng = 2 mũ mấy?",
        explanation: ROWS + " = 2<sup>" + ROW_BITS + "</sup> nên cần " + ROW_BITS + " bit. " + COL_BITS + " là số bit cột; " + NA + " là tổng.",
      },
      {
        prompt: "Địa chỉ 0x" + hex(QZ_ADDR, 2) + " = " + bin(QZ_ADDR, NA) + "<sub>2</sub> chọn hàng nào?",
        options: [{ label: String(rowOf(QZ_ADDR)) }, { label: String(cSel(QZ_ADDR)) }, { label: "8" }, { label: "4" }],
        answer: 0,
        hint: "Hàng lấy từ " + ROW_BITS + " bit thấp.",
        explanation: A(4) + "…" + A(0) + " = " + bin(rowOf(QZ_ADDR), 5) + " = " + rowOf(QZ_ADDR) + ". Đáp án " + cSel(QZ_ADDR) + " là c (nhầm với bit cao).",
      },
      {
        prompt: "Ngõ ra ROM có dữ liệu khi:",
        options: [{ label: E0() + " = 1, " + E1() + " = 1" }, { label: E0() + " = 0, " + E1() + " = 0" }, { label: E0() + " = 0, " + E1() + " = 1" }, { label: "Bất kỳ tổ hợp nào" }],
        answer: 1,
        hint: "Cả hai chân tích cực thấp.",
        explanation: "Phải cả hai bằng 0; các trường hợp khác cho Z.",
      },
      {
        prompt: T("a") + " = " + QZ_TA + " ns. Đọc tối đa khoảng bao nhiêu lần/giây?",
        options: [{ label: QZ_RATE + " triệu" }, { label: "200 triệu" }, { label: "50 triệu" }, { label: "2 triệu" }],
        answer: 0,
        hint: "Lấy 1 giây chia " + T("a") + ".",
        explanation: "10<sup>9</sup> / " + QZ_TA + " = " + QZ_RATE + " triệu. 200 triệu là nhầm số ns với tần số.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  const ex1Row = EX1_ROW_BITS;
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Tự làm trước, mở gợi ý khi cần, rồi mở đáp án để kiểm tra."),
      exercise(
        "Bài 1 (dễ): chia bit hàng và cột",
        "ROM " + EX1.words + " × " + EX1.width + " = " + EX1.bits + " bit xếp thành ma trận vuông " + EX1_SIDE + " × " + EX1_SIDE + " theo kiểu trong bài. Cần bao nhiêu bit địa chỉ cho hàng, bao nhiêu cho cột?",
        ["Mỗi bit ra có " + EX1_SIDE + " / " + EX1.width + " = " + EX1_GROUP + " cột để chọn."],
        EX1_SIDE + " hàng ⇒ <strong>" + ex1Row + "</strong> bit. Mỗi bit ra chọn 1 trong " + EX1_GROUP + " cột ⇒ <strong>" + EX1_COL_BITS + "</strong> bit. " + ex1Row + " + " + EX1_COL_BITS + " = " + (ex1Row + EX1_COL_BITS) + " = log<sub>2</sub>" + EX1.words + " ✓.",
      ),
      exercise(
        "Bài 2 (vừa): địa chỉ 0x" + hex(EX2, 2),
        "Với ROM " + WORDS + " × " + WIDTH + " trong bài, địa chỉ 0x" + hex(EX2, 2) + " chọn hàng nào, c bằng mấy, và cột của " + O(0) + "…" + O(3) + " là gì?",
        ["Đổi sang nhị phân 8 bit rồi tách 5 bit thấp, 3 bit cao."],
        "0x" + hex(EX2, 2) + " = " + bin(EX2, NA) + "<sub>2</sub>. Hàng = " + bin(rowOf(EX2), 5) + " = <strong>" + rowOf(EX2) + "</strong>; c = " + bin(cSel(EX2), 3) + " = <strong>" + cSel(EX2) + "</strong>; cột " + colsOf(EX2).join(", ") + ".",
      ),
      exercise(
        "Bài 3 (vừa): so sánh số ngõ ra decoder",
        "ROM " + EX3_BIG + " × 1: dùng một decoder 12 → " + EX3_BIG + ", hay hai decoder 6 → " + EX3_SIDE + " (hàng và cột)? Tổng số ngõ ra mỗi cách?",
        ["Cộng số ngõ ra của hai decoder nhỏ."],
        "Một decoder: <strong>" + EX3_BIG + "</strong> ngõ ra. Hai decoder: " + EX3_SIDE + " + " + EX3_SIDE + " = <strong>" + 2 * EX3_SIDE + "</strong>. Ít hơn " + (EX3_BIG / (2 * EX3_SIDE)) + " lần.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời): vì sao không xếp 256 hàng × 4 cột?",
        "Vì sao nhà sản xuất không xếp ROM " + WORDS + " × " + WIDTH + " thành " + WORDS + " hàng × " + WIDTH + " cột? Hãy giải thích bằng lời của bạn.",
        ["Nghĩ đến kích thước decoder.", "Nghĩ đến hình dạng chip dài – hẹp và độ dài đường dây."],
        "Xếp " + WORDS + " hàng cần decoder " + NA + " → " + WORDS + " có " + WORDS + " ngõ ra, trong khi ma trận vuông chỉ cần " + (ROWS + GROUP) + ". Chip dài – hẹp có đường dây dài, chậm và khó bố trí; ma trận vuông gọn, đường dây ngắn và cân đối.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>Ký hiệu:</strong> ROM " + WORDS + " × " + WIDTH + " có " + NA + " chân địa chỉ, " + WIDTH + " ngõ ra ba trạng thái, hai chân " + E0() + ", " + E1() + "; dữ liệu ra chỉ khi cả hai bằng 0, nếu không là Z.",
        "<strong>Ma trận vuông</strong> " + ROWS + " × " + COLS + ": " + ROW_BITS + " bit thấp giải mã hàng, " + COL_BITS + " bit cao giải mã cột (" + WIDTH + " bộ chọn 8 → 1); chỉ " + (ROWS + GROUP) + " ngõ ra decoder thay vì " + WORDS + ".",
        "<strong>Bố trí cột</strong> 8j + c là giả định của bài; ý chính (hàng + cột) không đổi.",
        "<strong>" + T("a") + "</strong> là độ trễ từ địa chỉ hợp lệ đến dữ liệu hợp lệ; số lần đọc tối đa ≈ 1 / " + T("a") + ".",
        "Bài kế tiếp: ROM mà người dùng tự lập trình được (PROM, EPROM, EEPROM).",
      ]),
    ),
  );
}

// ============================================================================
// Widget A: 32 x 32 matrix
// ============================================================================
function matrixWidget() {
  let addr = VD1;
  let e0 = 0;
  let e1 = 0;
  let predict = false;
  let revealed = true;
  const CELL = 9;

  const wrap = el("div", { class: "card", style: { padding: "12px" } });

  // Address switches
  const swRow = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center", marginBottom: "8px" } });
  const bitBtns = [];
  for (let i = NA - 1; i >= 0; i--) {
    const b = el("button", { class: "btn btn-sm", style: { minWidth: "44px" }, title: "Bấm để đổi bit" });
    b.addEventListener("click", () => {
      addr ^= 1 << i;
      onChange();
    });
    bitBtns[i] = b;
    swRow.appendChild(b);
  }
  const eBtns = [0, 1].map((k) => {
    const b = el("button", { class: "btn btn-sm", style: { minWidth: "56px" } });
    b.addEventListener("click", () => {
      if (k === 0) e0 ^= 1;
      else e1 ^= 1;
      update();
    });
    return b;
  });
  const hexBox = el("span", { class: "mono", style: { marginLeft: "6px" } });
  swRow.appendChild(hexBox);

  const eRow = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center", marginBottom: "8px" } }, [
    el("span", { class: "small text-2", text: "Chân cho phép:" }),
    eBtns[0],
    eBtns[1],
  ]);

  const predBox = el("input", { type: "checkbox" });
  predBox.addEventListener("change", () => {
    predict = predBox.checked;
    revealed = !predict;
    update();
  });
  const revealBtn = el("button", { class: "btn btn-sm btn-primary", text: "Xem kết quả" });
  revealBtn.addEventListener("click", () => {
    revealed = true;
    update();
  });
  const predRow = el("div", { style: { display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px", flexWrap: "wrap" } }, [
    el("label", { class: "small" }, [predBox, document.createTextNode(" Chế độ dự đoán")]),
    revealBtn,
  ]);

  // Grid: header strip + 32 x 32 cells
  const strip = el("div", { style: { display: "flex", marginBottom: "2px", width: COLS * (CELL + 1) + "px" } });
  for (let j = 0; j < WIDTH; j++) {
    strip.appendChild(el("div", { class: "small mono", style: { width: GROUP * (CELL + 1) + "px", textAlign: "center", borderBottom: "2px solid " + COLORS.border }, html: O(j) + " (cột " + GROUP * j + "…" + (GROUP * j + GROUP - 1) + ")" }));
  }
  const grid = el("div", { style: { display: "grid", gridTemplateColumns: "repeat(" + COLS + ", " + CELL + "px)", gap: "1px", width: "fit-content" } });
  const cells = [];
  for (let r = 0; r < ROWS; r++) {
    for (let k = 0; k < COLS; k++) {
      const c = el("div", { style: { width: CELL + "px", height: CELL + "px", borderRadius: "2px" } });
      cells.push(c);
      grid.appendChild(c);
    }
  }
  const gridBox = el("div", { style: { overflowX: "auto", paddingBottom: "6px" } }, [strip, grid]);

  const readout = el("div", { class: "card card-soft-sky", style: { padding: "10px", marginTop: "8px", lineHeight: "1.7" } });
  const outRow = el("div", { style: { display: "flex", gap: "6px", marginTop: "8px", alignItems: "center", flexWrap: "wrap" } });

  wrap.append(swRow, eRow, predRow, gridBox, readout, outRow);

  function onChange() {
    if (predict) revealed = false;
    update();
  }

  function update() {
    const row = rowOf(addr);
    const c = cSel(addr);
    const enabled = e0 === 0 && e1 === 0;
    for (let i = 0; i < NA; i++) {
      const v = (addr >> i) & 1;
      bitBtns[i].innerHTML = A(i) + " = " + v;
      bitBtns[i].style.background = v ? COLORS.logic1Bg : COLORS.logic0Bg;
      bitBtns[i].style.border = "1.5px solid " + (v ? COLORS.logic1 : COLORS.logic0);
    }
    hexBox.textContent = "0x" + hex(addr, 2) + " = " + bin(addr, NA);
    [e0, e1].forEach((v, k) => {
      eBtns[k].innerHTML = sig("E", true, k) + " = " + v;
      eBtns[k].style.background = v ? COLORS.logic1Bg : COLORS.logic0Bg;
      eBtns[k].style.border = "1.5px solid " + (v ? COLORS.logic1 : COLORS.logic0);
    });
    revealBtn.style.display = predict && !revealed ? "" : "none";

    for (let r = 0; r < ROWS; r++) {
      for (let k = 0; k < COLS; k++) {
        const isRow = r === row;
        const isCol = k % GROUP === c;
        let bg = COLORS.surface3;
        if (revealed) {
          if (isRow && isCol) bg = COLORS.peachDeep;
          else if (isRow) bg = COLORS.skyDeep;
          else if (isCol) bg = COLORS.mintDeep;
        }
        const cell = cells[r * COLS + k];
        cell.style.background = bg;
        cell.style.opacity = enabled || !revealed ? "1" : isRow && isCol ? "0.45" : "1";
      }
    }

    const colsTxt = colsOf(addr).join(", ");
    if (!revealed) {
      readout.innerHTML = "Hàng = ?; c = ?; cột = ?. Hãy tự tách <span class='mono'>" + bin(addr, NA) + "</span> rồi bấm “Xem kết quả”.";
    } else {
      readout.innerHTML =
        "<strong>Hàng</strong> = " + A(4) + "…" + A(0) + " = <span class='mono'>" + bin(rowOf(addr), ROW_BITS) + "</span> = <strong>" + row + "</strong>.<br>" +
        "<strong>c</strong> = " + A(7) + A(6) + A(5) + " = <span class='mono'>" + bin(c, COL_BITS) + "</span> = <strong>" + c + "</strong> ⇒ cột <strong>" + colsTxt + "</strong> (" + O(0) + ", " + O(1) + ", " + O(2) + ", " + O(3) + ").";
    }

    outRow.innerHTML = "";
    outRow.appendChild(el("span", { class: "small text-2", text: "Ngõ ra:" }));
    const d = dataOf(addr);
    for (let j = WIDTH - 1; j >= 0; j--) {
      let txt = "Z";
      let st = { background: COLORS.logicXBg, border: "1.5px dashed " + COLORS.logicX };
      if (enabled) {
        const v = (d >> j) & 1;
        txt = String(v);
        st = { background: v ? COLORS.logic1Bg : COLORS.logic0Bg, border: "1.5px solid " + (v ? COLORS.logic1 : COLORS.logic0) };
      }
      outRow.appendChild(el("span", { class: "mono", style: { padding: "4px 10px", borderRadius: "6px", ...st }, html: O(j) + " = " + txt }));
    }
    outRow.appendChild(el("span", { class: "small text-2", html: enabled ? "(dữ liệu mẫu " + bin(d, WIDTH) + ")" : "(chip chưa được cho phép)" }));
  }

  update();
  return wrap;
}

// ============================================================================
// Widget B: timing diagram with a "read now" slider
// ============================================================================
function timeWidget() {
  let tRead = 260;
  const wrap = el("div", { class: "card", style: { padding: "12px" } });
  const slider = el("input", { type: "range", min: "0", max: "400", step: "10", value: String(tRead), style: { width: "100%" } });
  const label = el("div", { class: "small", style: { marginBottom: "6px" } });
  const diagHost = el("div");
  const result = el("div", { class: "card card-soft-sky", style: { padding: "10px", marginTop: "8px", lineHeight: "1.7" } });
  wrap.append(label, slider, diagHost, result);
  const oldD = bin(dataOf(OLD_ADDR), WIDTH);
  const newD = bin(dataOf(NEW_ADDR), WIDTH);

  function draw() {
    label.innerHTML = "Thời điểm đọc: <strong>" + tRead + " ns</strong>";
    clear(diagHost);
    diagHost.appendChild(
      timingDiagram({
        mode: "continuous",
        duration: 400,
        width: 700,
        nameWidth: 78,
        axis: { step: 50, unit: "ns" },
        timeLabels: [{ t: tRead, text: "đọc" }],
        signals: [
          { name: "Địa chỉ", kind: "bus", segments: [{ t0: 0, t1: T_CHANGE, label: "0x" + hex(OLD_ADDR, 2), valid: true }, { t0: T_CHANGE, t1: 400, label: "0x" + hex(NEW_ADDR, 2), valid: true }] },
          {
            name: "Dữ liệu ra",
            kind: "bus",
            segments: [
              { t0: 0, t1: T_CHANGE, label: oldD, valid: true },
              { t0: T_CHANGE, t1: T_VALID, valid: false },
              { t0: T_VALID, t1: 400, label: newD, valid: true },
            ],
          },
        ],
        intervals: [{ t0: T_CHANGE, t1: T_VALID, row: 1, from: 0, label: T("a") + " = " + TA + " ns" }],
      }),
    );
    if (tRead < T_CHANGE) {
      result.innerHTML = "Đọc lúc " + tRead + " ns: địa chỉ chưa đổi, bạn đọc <strong>" + oldD + "</strong>, dữ liệu của địa chỉ cũ 0x" + hex(OLD_ADDR, 2) + " (đúng với địa chỉ cũ).";
    } else if (tRead < T_VALID) {
      result.innerHTML = "Đọc lúc " + tRead + " ns: địa chỉ mới đã đổi được " + (tRead - T_CHANGE) + " ns, chưa đủ " + TA + " ns. Dữ liệu là <strong>???</strong> (có thể còn " + oldD + " hoặc giá trị rác). <em>Không đọc lúc này.</em>";
    } else {
      result.innerHTML = "Đọc lúc " + tRead + " ns: đã qua " + T("a") + ", dữ liệu hợp lệ là <strong>" + newD + "</strong> của địa chỉ 0x" + hex(NEW_ADDR, 2) + ".";
    }
  }
  slider.addEventListener("input", () => {
    tRead = Number(slider.value);
    draw();
  });
  draw();
  return wrap;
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
