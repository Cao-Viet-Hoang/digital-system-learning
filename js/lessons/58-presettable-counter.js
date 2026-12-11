// Lesson 58 (C7-L7): Mạch đếm đặt trước số đếm (presettable counter).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { drawGate, drawWire } from "../utils/gates.js";
import { timingDiagram, svgText } from "../utils/waveform.js";
import { syncStep, UP_T, DOWN_T, asyncLoad, qBits, stateStr } from "../utils/counter-sim.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const PREb = ov("PRE");
const CLRb = ov("CLR");

export default {
  id: "presettable-counter",
  order: 58,
  title: "Mạch đếm đặt trước số đếm",
  subtitle: "Nạp một giá trị bắt đầu bất kỳ qua các ngõ P3P2P1P0 và tín hiệu PL, rồi đếm từ đó.",
  objective:
    "Giải thích chức năng của các ngõ vào đặt trước P3…P0 và tín hiệu nạp PL; phân tích mạch nạp dùng cổng NAND vào PRE̅/CLR̅; thiết kế mạch đếm lên hoặc xuống trong một khoảng [a, b] bằng cách chọn giá trị đặt trước và trạng thái nạp lại; viết biểu thức PL.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Giải thích</strong> vai trò của các ngõ đặt trước P3P2P1P0 và tín hiệu nạp PL." }),
        el("li", { html: "<strong>Phân tích</strong> mạch nạp: " + PREb + "<sub>i</sub> = NAND(PL, P<sub>i</sub>) và " + CLRb + "<sub>i</sub> = NAND(PL, " + ov("P") + "<sub>i</sub>)." }),
        el("li", { html: "<strong>Thiết kế</strong> mạch đếm lên hoặc xuống trong khoảng [a, b]: chọn giá trị đặt trước P và trạng thái nạp lại." }),
        el("li", { html: "<strong>Viết</strong> biểu thức PL và <strong>giải thích</strong> vì sao PL tự trở về 0 sau khi nạp." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại ngõ vào không đồng bộ " + PREb + "/" + CLRb + " (bài 48), mạch đếm lên/xuống đồng bộ với C = " + ov("U") + "/D (bài 57) và ý tưởng “trạng thái chỉ thoáng qua” của mạch mod M (bài 54).</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Cho mạch đếm một điểm xuất phát tùy ý",
      p(
        "Bạn đặt lò vi sóng <strong>30 giây</strong>, nó đếm xuống 29, 28, … đến 0 rồi kêu. Một bảng tỉ số bóng đá thì có thể phải bắt đầu từ số đã có sẵn. Cả hai đều cần một mạch đếm nhận <strong>một con số bất kỳ</strong> làm điểm xuất phát.",
      ),
      p(
        "Các bài trước chưa làm được điều đó. Mạch đếm chỉ bắt đầu từ 0 (sau khi reset), hoặc từ một giá trị cố định đã nối sẵn trong mạch RC lúc cấp điện (bài 55). Muốn <em>đổi</em> điểm xuất phát bằng các ngõ vào, và nạp lại bất cứ lúc nào, ta cần thêm một cơ chế mới.",
      ),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Ví von và chỗ khác thực tế: " }),
        el("span", {
          html: "giống như đặt kim đồng hồ bấm giờ về đúng vạch bạn muốn trước khi cho nó chạy. Khác ở chỗ: kim thật phải xoay từ từ, còn trong mạch, việc “đặt về vạch” xảy ra <em>gần như tức thời</em>, nhờ ngõ " + PREb + "/" + CLRb + " ép từng flip-flop về 1 hoặc 0 mà không cần chờ xung CK.",
        }),
      ]),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Câu hỏi dự đoán", style: { marginTop: 0 } }),
        el("p", { style: { marginBottom: "0" }, html: "Bạn muốn mạch đếm lên từ <span class='mono'>0011</span> (3) đến <span class='mono'>1100</span> (12), rồi quay lại 3. Mạch đếm 4 bit thường sẽ đếm tiếp 13, 14, 15. <strong>Bạn nghĩ cần làm gì khi mạch chạm 13?</strong> Cứ giữ câu trả lời trong đầu, ta sẽ kiểm tra ở phần sau." }),
      ]),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: P, PL và mạch nạp",
      el("h3", { text: "Bước 1. Hai thành phần mới: P và PL" }),
      p(
        "<strong>Mạch đếm đặt trước số đếm</strong> (presettable counter) là mạch đếm có thêm hai thứ so với bài trước:",
      ),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("strong", { html: "Giá trị đặt trước P3P2P1P0" }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "<strong>Giá trị đặt trước</strong> (preset value): 4 ngõ vào, mỗi ngõ P<sub>i</sub> chứa con số mà Q<sub>i</sub> sẽ nhận. P chỉ là “số chờ sẵn”, chưa làm Q thay đổi." }),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { html: "Tín hiệu nạp PL" }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "<strong>PL</strong> (parallel load, nạp song song): một ngõ điều khiển. Khi PL = 1, cả 4 bit P được chép <em>cùng lúc</em> sang Q3Q2Q1Q0. Khi PL trở về 0, mạch đếm tiếp từ giá trị vừa nạp. Trong bài này PL tích cực ở <strong>mức 1</strong>." }),
        ]),
      ]),
      p("<span class='small text-2' style='display:block;margin-top:8px'>Chữ “song song” nghĩa là 4 bit được nạp cùng một lúc qua 4 đường riêng, không phải từng bit một.</span>"),

      el("h3", { text: "Bước 2. Mạch nạp cho một flip-flop" }),
      p(
        "Ta đã có sẵn công cụ ép Q về một giá trị: ngõ " + PREb + " ép Q = 1 và ngõ " + CLRb + " ép Q = 0. Cả hai <strong>tích cực mức 0</strong>, tác động ngay, không cần CK (bài 48). Với flip-flop thứ i, ta chỉ cần quyết định lúc nào kéo " + PREb + " xuống 0 và lúc nào kéo " + CLRb + " xuống 0. Dùng hai cổng NAND:",
      ),
      el("div", { class: "card mono", style: { padding: "14px", lineHeight: "2.1", fontSize: "16px", textAlign: "center" } }, [
        el("div", { html: PREb + "<sub>i</sub> = NAND(PL, P<sub>i</sub>)" }),
        el("div", { html: CLRb + "<sub>i</sub> = NAND(PL, " + ov("P") + "<sub>i</sub>)" }),
      ]),
      p(
        "<strong>Vì sao NAND?</strong> NAND cho ra 0 chỉ khi <em>cả hai</em> ngõ vào bằng 1. Vậy " + PREb + "<sub>i</sub> = 0 đúng khi “PL = 1 <strong>và</strong> P<sub>i</sub> = 1”: đang được lệnh nạp, và bit cần nạp là 1, nên ép Q<sub>i</sub> = 1. Tương tự " + CLRb + "<sub>i</sub> = 0 đúng khi PL = 1 và P<sub>i</sub> = 0 (tức " + ov("P") + "<sub>i</sub> = 1): ép Q<sub>i</sub> = 0. Khi PL = 0 thì NAND luôn cho 1, cả hai ngõ không tích cực, và mạch đếm bình thường.",
      ),
      el("div", { style: { overflowX: "auto" } }, [functionTable()]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Vì sao không cùng lúc PRE̅ = CLR̅ = 0? " }),
        el("span", { html: "Với P<sub>i</sub> bất kỳ, chỉ một trong hai P<sub>i</sub> và " + ov("P") + "<sub>i</sub> bằng 1. Nên khi PL = 1, đúng một trong hai ngõ bị kéo xuống 0, không bao giờ cả hai. Mỗi flip-flop luôn nhận một lệnh rõ ràng." }),
      ]),
      p("<strong>Hãy thử:</strong> bấm PL và P<sub>i</sub> trong sơ đồ dưới đây. Theo dõi tín hiệu đi từ trái sang phải: PL và P<sub>i</sub> vào hai NAND (một NAND nhận P<sub>i</sub> đã qua cổng NOT), ra " + PREb + " và " + CLRb + ", rồi tới flip-flop."),
      oneFFLab(),
      p("<span class='small text-2' style='display:block;margin-top:8px'>Việc nạp là <strong>không đồng bộ</strong>: vì dùng " + PREb + "/" + CLRb + ", Q đổi ngay khi PL lên 1, không chờ cạnh CK.</span>"),
      exampleCard("Ví dụ minh hoạ 1: mạch nạp ép từng flip-flop về đúng bit của P", {
        given: "PL = 1, P3P2P1P0 = <span class='mono'>0110</span>. Lúc đó Q3Q2Q1Q0 đang là <span class='mono'>1001</span> (giá trị cũ bất kỳ). Tìm " + PREb + "<sub>i</sub>, " + CLRb + "<sub>i</sub> của cả bốn flip-flop và Q sau khi nạp.",
        steps: [
          ["FF3: P3 = 0 nên " + PREb + "<sub>3</sub> = NAND(1, 0) = 1 và " + CLRb + "<sub>3</sub> = NAND(1, " + ov("P") + "<sub>3</sub> = 1) = 0. Ngõ " + CLRb + " tích cực nên Q3 = 0.", "NAND chỉ cho 0 khi cả hai ngõ vào bằng 1; ở " + PREb + " thì P3 = 0 chặn nó, ở " + CLRb + " thì " + ov("P") + "<sub>3</sub> = 1 cho nó qua."],
          ["FF2: P2 = 1 nên " + PREb + "<sub>2</sub> = NAND(1, 1) = 0 và " + CLRb + "<sub>2</sub> = NAND(1, 0) = 1. Ngõ " + PREb + " tích cực nên Q2 = 1.", "Bit 1 của P kéo " + PREb + " xuống 0 (đặt Q = 1), đúng dòng thứ hai của bảng chức năng."],
          ["FF1: P1 = 1 nên giống FF2: " + PREb + "<sub>1</sub> = 0, " + CLRb + "<sub>1</sub> = 1, Q1 = 1.", "Cùng quy tắc, vì mỗi flip-flop chỉ nhìn P<sub>i</sub> của riêng nó."],
          ["FF0: P0 = 0 nên giống FF3: " + PREb + "<sub>0</sub> = 1, " + CLRb + "<sub>0</sub> = 0, Q0 = 0.", "Bit 0 của P kéo " + CLRb + " xuống 0 (xóa Q về 0), đúng dòng thứ ba của bảng chức năng."],
        ],
        result: "Q3Q2Q1Q0 = <span class='mono'>0110</span> (= 6). Các chân tích cực (mức 0) là " + CLRb + "<sub>3</sub>, " + PREb + "<sub>2</sub>, " + PREb + "<sub>1</sub>, " + CLRb + "<sub>0</sub>.",
        check: "Mô phỏng thao tác nạp không đồng bộ cho ra Q = 0110, " + PREb + "<sub>3..0</sub> = 1, 0, 0, 1 và " + CLRb + "<sub>3..0</sub> = 0, 1, 1, 0. Q bằng đúng P và không phụ thuộc giá trị cũ 1001. Ở mọi flip-flop, " + PREb + "<sub>i</sub> và " + CLRb + "<sub>i</sub> không bao giờ cùng bằng 0.",
        mistake: "Đảo vai trò, cho P<sub>i</sub> = 1 kéo " + CLRb + " xuống thì Q ra <span class='mono'>1001</span>, là phần bù của P chứ không phải P.",
      }),
      exampleCard("Ví dụ minh hoạ 2: nạp không đồng bộ và ưu tiên hơn đếm", {
        given: "Mạch đếm lên 4 bit, P = <span class='mono'>0110</span>, Q đang là <span class='mono'>0011</span>. Diễn biến: (a) PL = 0 và có một cạnh CK; (b) rồi PL lên 1, chưa có cạnh CK nào; (c) rồi PL vẫn giữ 1 và có thêm một cạnh CK. Tìm Q sau mỗi sự kiện.",
        steps: [
          ["(a) PL = 0 nên cả " + PREb + " và " + CLRb + " của bốn flip-flop đều bằng 1 (không tích cực). Cạnh CK làm mạch đếm 0011 → <span class='mono'>0100</span>.", "NAND có một ngõ vào bằng 0 thì ra 1, nên P chưa có tác dụng và mạch đếm bình thường."],
          ["(b) PL lên 1, chưa có CK. Mạch nạp ép Q thành P ngay: Q = <span class='mono'>0110</span>.", PREb + "/" + CLRb + " là ngõ không đồng bộ (bài 48): tác động ngay, không cần chờ cạnh CK."],
          ["(c) PL vẫn bằng 1, có cạnh CK. Nếu đếm thì Q sẽ thành 0111, nhưng " + PREb + "/" + CLRb + " vẫn đang ép Q = P nên Q giữ <span class='mono'>0110</span>.", "Ngõ không đồng bộ được xét trước CK (như ở bài 50): lệnh nạp thắng lệnh đếm."],
          ["Sau đó PL về 0 và có thêm một cạnh CK: mạch đếm tiếp 0110 → <span class='mono'>0111</span>.", "Khi PL = 0, hai ngõ không đồng bộ được thả và CK lại có tác dụng."],
        ],
        result: "Q lần lượt là <strong>0100</strong> (a), <strong>0110</strong> (b), <strong>0110</strong> (c), rồi <strong>0111</strong> sau khi PL về 0.",
        check: "Mô phỏng từng sự kiện của mạch (đếm và nạp): (a) 0100 với mọi chân bằng 1; (b) 0110; (c) bước đếm thô cho 0111 nhưng thao tác nạp ghi đè về 0110; sau khi PL = 0 bước đếm cho 0111. Cả bốn kết quả khớp.",
        mistake: "Nghĩ việc nạp chỉ xảy ra ở cạnh CK (như nạp đồng bộ) thì ở (b) sẽ trả lời Q vẫn là 0100. Mạch này nạp không đồng bộ nên Q đổi ngay khi PL lên 1.",
      }),
      el("div", { class: "summary", style: { marginTop: "10px" } }, [
        el("strong", { text: "Tóm ý: " }),
        el("span", { html: "P là số chờ sẵn, PL là lệnh “nạp ngay”. Hai cổng NAND biến PL và P<sub>i</sub> thành lệnh đặt (" + PREb + " = 0) hoặc xóa (" + CLRb + " = 0) cho từng flip-flop." }),
      ]),

      el("h3", { text: "Bước 3. Đếm vòng trong khoảng [a, b]" }),
      p(
        "Giả sử ta muốn mạch đếm từ <strong>a</strong> đến <strong>b</strong> rồi quay về a. Ký hiệu [a, b] chỉ khoảng gồm cả a lẫn b. Ý tưởng giống mạch mod M ở bài 54: để mạch đếm bình thường, nhưng canh đúng lúc nó vừa vượt qua b thì ra lệnh nạp.",
      ),
      el("div", { class: "grid grid-3", style: { gap: "10px" } }, [
        stepCard("card-soft-sky", "① Chọn P = a", "Số nạp vào chính là điểm bắt đầu của khoảng. Với [3, 12] thì P = 0011."),
        stepCard("card-soft-butter", "② Tìm trạng thái nạp lại", "<strong>Trạng thái nạp lại</strong> (reload state) là trạng thái <em>kế tiếp</em> của b: đếm lên là b + 1, đếm xuống là b − 1. Với [3, 12] đếm lên thì đó là 13 = 1101."),
        stepCard("card-soft-mint", "③ Giải mã nó thành PL", "Dùng một cổng logic nhận ra đúng trạng thái đó: PL = 1 khi Q đang bằng trạng thái nạp lại, ngược lại PL = 0."),
      ]),
      p(
        "<strong>Chuyện gì xảy ra ngay khi PL = 1?</strong> Mạch vừa chạm trạng thái nạp lại, bộ giải mã đưa PL lên 1, các NAND kéo " + PREb + "/" + CLRb + " xuống, và Q bị ép thành P. Giờ Q không còn là trạng thái nạp lại nữa, nên bộ giải mã trả PL về 0 và các ngõ " + PREb + "/" + CLRb + " được thả. Mạch đếm tiếp từ P. Vì PL lấy từ chính các ngõ Q rồi quay lại điều khiển Q, ta gọi đây là <strong>vòng hồi tiếp</strong> (feedback loop).",
      ),
      p(
        "Hệ quả: trạng thái nạp lại chỉ tồn tại <strong>thoáng qua</strong> (cỡ vài nano giây), giống trạng thái reset ở mạch mod M. Nó không được tính là một trạng thái đếm. Vì vậy khoảng [a, b] có b − a + 1 trạng thái ổn định.",
      ),
      exampleCard("Ví dụ minh hoạ 3: đếm lên trong khoảng nhỏ [4, 7], theo dõi từng xung CK", {
        given: "Thiết kế mạch đếm lên chỉ đi qua 4, 5, 6, 7 rồi quay lại 4 (C = 0). Tìm P, trạng thái nạp lại, PL, số trạng thái ổn định M, và theo dõi Q cùng PL qua từng xung CK.",
        steps: [
          ["Chọn P = a = 4 = <span class='mono'>0100</span>.", "Bước ① của quy trình: P chính là điểm bắt đầu."],
          ["Trạng thái nạp lại là b + 1 = 8 = <span class='mono'>1000</span>.", "Bước ②: mạch đếm lên bình thường sẽ đi từ 0111 sang 1000, ta bắt nó ngay ở trạng thái kế của b."],
          ["Viết PL: 1000 có một bit 1 là Q3. Các số 4…7 đều có Q3 = 0, nên <span class='mono'>PL = Q3</span> chỉ bằng 1 ở 1000 trong chu kỳ đếm.", "Bước ③: một bộ giải mã chỉ cần phân biệt trạng thái nạp lại với các trạng thái ổn định, không cần kiểm tra cả bốn bit."],
          ["Theo dõi: xung 1: 0100 → 0101. Xung 2: 0101 → 0110. Xung 3: 0110 → 0111. Ở cả ba xung PL = Q3 = 0 nên mạch đếm bình thường.", "PL = 0 làm mọi " + PREb + "/" + CLRb + " bằng 1, theo bảng chức năng ở trên."],
          ["Xung 4: đếm thô cho 0111 → 1000, Q3 lên 1 nên PL = 1 (thoáng qua). Khi đó " + PREb + "<sub>2</sub> = 0 (P2 = 1) và " + CLRb + "<sub>3</sub> = " + CLRb + "<sub>1</sub> = " + CLRb + "<sub>0</sub> = 0 (P3 = P1 = P0 = 0): Q bị ép thành <span class='mono'>0100</span>. Q3 về 0 nên PL tự về 0.", "Đây là vòng hồi tiếp: PL lấy từ Q, nạp xong thì Q đổi và PL biến mất."],
          ["M là số trạng thái ổn định: M = b − a + 1 = 7 − 4 + 1 = 4.", "Trạng thái nạp lại 1000 chỉ thoáng qua nên không được đếm."],
        ],
        result: "P = 0100, nạp lại ở 1000, PL = Q3, M = 4. Chuỗi: 4, 5, 6, 7, (8 thoáng qua), 4, 5, …",
        table: seqTable(4, 0, 7, 6),
        check: "Đã mô phỏng 9 xung của mạch (cả đếm lẫn nạp): chuỗi 4, 5, 6, 7, (8), 4, 5, 6, 7, (8), 4, đúng bảng trên. Với mọi trạng thái 4…7, Q3 = 0 nên không có nạp nhầm. (Dạng " + ov("Q") + "<sub>2</sub> cũng giải mã đúng trong khoảng này; nút “Rút gọn?” ở mục mô phỏng có thể hiện dạng đó.)",
        mistake: "Lấy chính b = 7 làm trạng thái nạp lại, tức PL = Q2·Q1·Q0: mạch nạp ngay khi tới 0111 nên chuỗi chỉ là 4, 5, 6, (7), 4, … Chỉ còn 3 trạng thái ổn định và số 7 không bao giờ hiện lên.",
      }),
      el("h3", { text: "Hai mạch mà giáo trình đã làm sẵn" }),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { text: "Đếm lên 0001 → 1001 (1…9)" }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "P = 0001; nạp lại ở 1010 (10); <span class='mono'>PL = Q3·Q1</span>, một cổng AND. Ở đây ta chỉ cần hai bit 1 của 1010, vì không số nào trong 1…9 có đồng thời Q3 = 1 và Q1 = 1." }),
        ]),
        el("div", { class: "card card-soft-lavender", style: { padding: "12px" } }, [
          el("strong", { html: "Đếm xuống 1001 → 0001 (9…1), C = " + ov("U") + "/D = 1" }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "P = 1001; nạp lại ở 0000 (0); <span class='mono'>PL = " + ov("Q3 + Q2 + Q1 + Q0") + "</span>, một cổng NOR. NOR cho 1 đúng khi cả bốn bit bằng 0." }),
        ]),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
        el("span", {
          html: "chú thích của Hình 7-37 trong giáo trình ghi “đếm xuống”, nhưng đó là mạch đếm <strong>lên/xuống</strong> đặt trước, dùng chung cho cả hai mục (đếm lên và đếm xuống). Hướng đếm do tín hiệu chọn C = " + ov("U") + "/D quyết định, đúng như bài 57.",
        }),
      ]),
      p("<span class='small text-2' style='display:block;margin-top:8px'>Tóm ý: khoảng [a, b] cần P = a và một bộ giải mã nhận ra trạng thái kế tiếp của b. Bộ giải mã đó chính là PL.</span>"),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("h3", { text: "Ví dụ 1: đếm lên 1…9 (giáo trình)", style: { marginTop: 0 } }),
        p("<strong>Yêu cầu:</strong> mạch đếm lên 0001, 0010, …, 1001 rồi quay lại 0001."),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Giá trị đặt trước:</strong> P = a = 1 = <span class='mono'>0001</span>, tức P3P2P1P0 = 0001." }),
          el("li", { html: "<strong>Trạng thái nạp lại:</strong> b = 9 = 1001, đếm lên nên trạng thái kế là 10 = <span class='mono'>1010</span>. (Mạch đếm bình thường đi từ 1001 sang 1010, ta bắt nó ở đó.)" }),
          el("li", { html: "<strong>Biểu thức PL:</strong> 1010 có hai bit 1 là Q3 và Q1. Trong các số 1…9 (0001 đến 1001), không số nào có cả Q3 và Q1 bằng 1, nên trong chu kỳ đếm, <span class='mono'>PL = Q3·Q1</span> chỉ bằng 1 ở 1010. Vì sao đủ rồi? Các bit 0 của 1010 không cần kiểm tra, vì không có trạng thái ổn định nào bị nhận nhầm." }),
          el("li", { html: "<strong>Khi PL = 1</strong> (mạch đang ở 1010): FF0 có P0 = 1 ⇒ " + PREb + "<sub>0</sub> = 0 ⇒ Q0 = 1. FF1, FF2, FF3 có P<sub>i</sub> = 0 ⇒ " + CLRb + "<sub>i</sub> = 0 ⇒ Q<sub>i</sub> = 0. Kết quả Q3Q2Q1Q0 = <span class='mono'>0001</span>." }),
          el("li", { html: "<strong>Kiểm tra:</strong> ở 0001 thì Q3·Q1 = 0 nên PL = 0, mạch đếm tiếp 0010. Chu kỳ gồm 9 trạng thái ổn định (9 − 1 + 1 = 9)." }),
        ]),
        el("div", { class: "small text-2", style: { margin: "10px 0 4px" }, text: "Bảng trạng thái (mỗi hàng là một xung CK; trạng thái trong ngoặc chỉ thoáng qua):" }),
        seqTable(1, 0, 9, 11),
        el("div", { class: "small text-2", style: { margin: "10px 0 4px" }, html: "Các chân tại thời điểm PL = 1 (P = 0001):" }),
        el("div", { style: { overflowX: "auto" } }, [pinTable(1, 1)]),
        el("p", { class: "small text-2", style: { marginBottom: 0, marginTop: "8px" }, html: "<strong>Tự thử:</strong> đếm lên <strong>2…9</strong> thì P và PL là gì? Dự đoán rồi mở đáp án." }),
        reveal("Đáp án", "P = 2 = <span class='mono'>0010</span>. Cuối khoảng vẫn là 9 nên trạng thái nạp lại vẫn là 1010 và <span class='mono'>PL = Q3·Q1</span>. Chỉ có P thay đổi."),
      ]),

      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 2: đếm lên 3…12 (riêng)", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "P = 3 = <span class='mono'>0011</span>." }),
          el("li", { html: "b = 12, nạp lại ở 13 = <span class='mono'>1101</span>." }),
          el("li", { html: "1101 có ba bit 1: Q3, Q2, Q0. Trong 3…12, số nào có cả ba bit này? Các số có Q3 = Q2 = 1 là 12 (1100), 13, 14, 15, nhưng 12 có Q0 = 0. Vậy không số nào thuộc 3…12 khớp, và <span class='mono'>PL = Q3·Q2·Q0</span>." }),
          el("li", { html: "Chuỗi: 3, 4, 5, …, 12, (13 thoáng qua), 3, 4, … Có <strong>10</strong> trạng thái ổn định (12 − 3 + 1 = 10)." }),
          el("li", { html: "<strong>Kiểm tra:</strong> đã mô phỏng 22 xung: chuỗi 3, 4, …, 12, 3, 4, … lặp đúng mỗi 10 xung và 13 không bao giờ là trạng thái ổn định. Khi nạp, FF1 và FF0 có P = 1 (0011) nên " + PREb + " = 0, còn FF3 và FF2 có P = 0 nên " + CLRb + " = 0." }),
        ]),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "Chú ý: PL = 1 cũng xảy ra ở 1111 (15), vì 1111 cũng có Q3 = Q2 = Q0 = 1. Điều này vô hại, vì mạch không bao giờ đến 15 khi khởi động đúng từ 3." }),
      ]),

      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 3: đếm xuống 12…3, C = 1 (riêng)", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "Đặt C = 1 để mạch đếm xuống (bài 57). P = 12 = <span class='mono'>1100</span>." }),
          el("li", { html: "b = 3. Đếm xuống thì trạng thái kế của 3 là 2 = <span class='mono'>0010</span>, đó là trạng thái nạp lại." }),
          el("li", { html: "Giải mã đầy đủ cả 4 bit cho an toàn: <span class='mono'>PL = " + ov("Q3") + "·" + ov("Q2") + "·Q1·" + ov("Q0") + "</span>. (Trạng thái 0010 chỉ có một bit 1 là Q1, nên không thể chỉ kiểm tra Q1: 3, 6, 7, … cũng có Q1 = 1. Thử cả các trạng thái cho thấy bỏ riêng Q1 (chỉ kiểm tra Q3, Q2, Q0 bằng 0) vẫn đúng, vì 0000 không nằm trong 3…12, nhưng giải mã đủ 4 bit là cách an toàn nhất.)" }),
          el("li", { html: "Khi nạp: P = 1100 nên FF3, FF2 có P<sub>i</sub> = 1 ⇒ " + PREb + " = 0 (Q = 1). FF1, FF0 có P<sub>i</sub> = 0 ⇒ " + CLRb + " = 0 (Q = 0)." }),
          el("li", { html: "Chuỗi: 12, 11, 10, …, 3, (2 thoáng qua), 12, … Có 10 trạng thái ổn định." }),
          el("li", { html: "<strong>Kiểm tra:</strong> đã mô phỏng 22 xung đếm xuống: 11, 10, …, 3, 12, 11, … lặp mỗi 10 xung, 2 không bao giờ là trạng thái ổn định. Với P = 1100 thì các bit 1 là P3, P2 nên đúng hai flip-flop đó nhận " + PREb + " = 0." }),
        ]),
      ]),

      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 4: đếm xuống 9…1 (giáo trình)", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "C = 1; P = 9 = <span class='mono'>1001</span>." }),
          el("li", { html: "b = 1, trạng thái kế khi đếm xuống là 0 = <span class='mono'>0000</span> ⇒ nạp lại ở 0000." }),
          el("li", { html: "Trạng thái 0000 không có bit 1 nào để “bắt”, nên ta phải kiểm tra cả bốn bit bằng 0: <span class='mono'>PL = NOR(Q3, Q2, Q1, Q0) = " + ov("Q3 + Q2 + Q1 + Q0") + "</span>." }),
          el("li", { html: "Khi nạp: FF3 và FF0 có P<sub>i</sub> = 1 ⇒ " + PREb + " = 0 (đặt). FF2 và FF1 có P<sub>i</sub> = 0 ⇒ " + CLRb + " = 0 (xóa)." }),
          el("li", { html: "<strong>Kiểm tra:</strong> bảng dưới là kết quả mô phỏng của chính mạch này. Chuỗi 9, 8, …, 1, (0), 9 có 9 trạng thái ổn định (9 − 1 + 1 = 9). Nếu dùng nhầm PL chỉ kiểm tra vài bit thì sẽ nạp lại sớm, ví dụ PL = " + ov("Q3") + "·" + ov("Q2") + " bằng 1 ở cả 0011 (3), là trạng thái nằm trong 9…1." }),
        ]),
        el("div", { class: "small text-2", style: { margin: "10px 0 4px" }, text: "Bảng trạng thái:" }),
        seqTable(9, 1, 1, 11),
      ]),

      el("div", { class: "card card-soft-butter", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ thực tế: bảng gọi số thứ tự ở quầy", style: { marginTop: 0 } }),
        el("p", { html: "Một bảng gọi số một chữ số (như ở quầy giao dịch hay phòng khám) hiển thị <strong>1, 2, …, 9</strong> rồi quay lại 1. Mỗi lần nhân viên bấm “gọi tiếp” là một xung CK cho bộ đếm. Bảng không hiện 0 (không có khách số 0) và không hiện 10…15 (một chữ số thập phân không hiển thị được các giá trị này)." }),
        el("p", { html: "<strong>Nếu chỉ dùng bộ đếm thông thường</strong> thì sau reset bảng hiện 0, và sau 9 nó sẽ hiện các mã vô nghĩa. Dùng bộ đếm đặt trước với <span class='mono'>P = 0001</span> và <span class='mono'>PL = Q3·Q1</span> như Ví dụ 1 thì bảng chạy đúng 1…9 và tự quay về 1." }),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Hãy thử:</strong> quầy chỉ phát số 1…6 thì cần P và PL thế nào? Dùng mô phỏng ở mục sau (chọn đếm lên, P = 0001, cuối = 6) để kiểm tra." }),
      ]),
      p("<span class='small text-2' style='display:block;margin-top:8px'>Tóm ý: cách làm luôn là ba bước. Chọn P = a, tìm trạng thái kế của b, rồi viết PL nhận ra đúng trạng thái đó.</span>"),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: đặt trước và đếm",
      p("Chọn <strong>P</strong> (bấm từng bit), chiều đếm và số <strong>cuối b</strong>. Mạch tự tính trạng thái nạp lại và biểu thức PL. Trước mỗi lần bấm <strong>Xung CK</strong>, hãy thử đoán trạng thái kế."),
      presetLab(),
      el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
        el("strong", { text: "Về giản đồ thời gian: " }),
        el("span", { html: "trạng thái nạp lại (ghi trong ngoặc ở dãy trạng thái) và xung PL chỉ kéo dài cỡ vài nano giây, nên không vẽ vừa vào giản đồ. Trên giản đồ, bạn chỉ thấy Q nhảy thẳng từ b về P ở xung nạp." }),
      ]),
      p("<span class='small text-2' style='display:block;margin-top:8px'>Tóm ý: P quyết định điểm xuất phát, b quyết định trạng thái nạp lại (b + 1 hoặc b − 1), và PL chỉ bằng 1 thoáng qua đúng ở trạng thái đó.</span>"),
    ),
  );

  // ===== Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❶ Dùng chính b làm trạng thái nạp lại", style: { marginTop: 0 } }),
          el("p", { html: "Nếu nạp ngay khi tới b thì b bị bỏ qua và mất một trạng thái. Phải nạp ở trạng thái <strong>kế tiếp</strong> của b (b + 1 khi đếm lên, b − 1 khi đếm xuống)." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❷ Quên đặt C = 1 khi đếm xuống", style: { marginTop: 0 } }),
          el("p", { html: "Mạch lên/xuống đặt trước đếm xuống chỉ khi C = " + ov("U") + "/D = 1. Để C = 0 thì mạch vẫn đếm lên, và trạng thái nạp lại b − 1 không bao giờ xuất hiện." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❸ Đảo vai trò PRE̅ và CLR̅", style: { marginTop: 0 } }),
          el("p", { html: "P<sub>i</sub> = 1 cần <strong>" + PREb + " = 0</strong> (đặt Q = 1), không phải " + CLRb + ". Nhớ: PRE là “đặt lên 1”, CLR là “xóa về 0”, cả hai tích cực mức 0." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❹ Bộ giải mã PL khớp nhầm trạng thái ổn định", style: { marginTop: 0 } }),
          el("p", { html: "Nếu PL = 1 ở một trạng thái nằm trong [a, b], mạch sẽ nạp lại giữa chừng. Khi rút gọn PL (bỏ bớt bit), luôn kiểm tra không có số nào trong [a, b] khớp phần còn lại. Không chắc thì giải mã đủ cả 4 bit." }),
        ]),
      ]),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("presettable-counter", [
      {
        prompt: "PL = 1 và P3P2P1P0 = 0101. Những flip-flop nào có " + PREb + " = 0?",
        options: [{ label: "FF3, FF1" }, { label: "FF2, FF0" }, { label: "Tất cả" }, { label: "Không FF nào" }],
        answer: 1,
        hint: PREb + "<sub>i</sub> = NAND(PL, P<sub>i</sub>). NAND bằng 0 khi cả hai ngõ vào bằng 1.",
        explanation: "Với PL = 1, " + PREb + "<sub>i</sub> = 0 khi P<sub>i</sub> = 1. Trong 0101 các bit 1 là P2 và P0, nên là FF2 và FF0 (FF3, FF1 có P = 0 nên bị " + CLRb + " = 0).",
      },
      {
        prompt: "Khi PL = 0, điều gì xảy ra?",
        options: [
          { label: "Mọi " + PREb + " = " + CLRb + " = 1, mạch đếm bình thường" },
          { label: "Mạch bị xóa về 0" },
          { label: "Mạch nạp giá trị P" },
          { label: "Mạch dừng" },
        ],
        answer: 0,
        hint: "NAND có một ngõ vào bằng 0 thì ngõ ra bằng mấy?",
        explanation: "NAND(0, x) = 1 với mọi x, nên cả hai ngõ " + PREb + " và " + CLRb + " đều không tích cực (mức 1). Flip-flop đếm theo CK như thường.",
      },
      {
        prompt: "Mạch đếm lên từ 0011 đến 1100 có bao nhiêu trạng thái ổn định?",
        options: [{ label: "9" }, { label: "10" }, { label: "12" }, { label: "13" }],
        answer: 1,
        hint: "Đếm các số 3, 4, …, 12 (gồm cả hai đầu).",
        explanation: "12 − 3 + 1 = 10 trạng thái. Trạng thái 13 (nạp lại) chỉ thoáng qua nên không tính.",
      },
      {
        prompt: "Mạch đếm xuống từ 1001 đến 0001 dùng trạng thái nào để nạp lại?",
        options: [{ label: "0001" }, { label: "0000" }, { label: "1010" }, { label: "1001" }],
        answer: 1,
        hint: "Trạng thái nạp lại là trạng thái kế tiếp của giá trị cuối khi đang đếm xuống.",
        explanation: "Giá trị cuối là 0001. Đếm xuống thì trạng thái kế của 0001 là 0000, nên nạp lại ở 0000 (PL = NOR của bốn bit).",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (dễ)",
        "Mạch đếm lên 5…14. Tìm P, trạng thái nạp lại và PL (giải mã đầy đủ).",
        ["P = a. Trạng thái nạp lại là trạng thái kế của 14.", "15 = 1111. Viết PL bằng cách nhận ra từng bit."],
        "P = 5 = <span class='mono'>0101</span>. Nạp lại ở 15 = <span class='mono'>1111</span>. <span class='mono'>PL = Q3·Q2·Q1·Q0</span> (cổng AND 4 ngõ vào). Cần đủ cả 4 bit: nếu bỏ Q0 thì 1110 (14) cũng khớp và bị nạp nhầm.",
      ),
      exercise(
        "Bài 2 (vừa)",
        "Mạch đếm xuống 14…5 (C = 1). Tìm P, trạng thái nạp lại và PL (giải mã đầy đủ).",
        ["Đếm xuống thì mạch đi từ 14 về 5. Trạng thái kế của 5 là bao nhiêu?", "4 = 0100. Bit nào của 0100 bằng 0 thì dùng " + ov("Q") + "."],
        "P = 14 = <span class='mono'>1110</span>; C = 1. Nạp lại ở 4 = <span class='mono'>0100</span>. <span class='mono'>PL = " + ov("Q3") + "·Q2·" + ov("Q1") + "·" + ov("Q0") + "</span>. (Có thể rút gọn: 0000 không nằm trong 5…14 nên bỏ Q2 vẫn đúng. Thử trong mô phỏng.)",
      ),
      exercise(
        "Bài 3 (vừa)",
        "Trong Ví dụ 1 (P = 0001), lập bảng " + PREb + "<sub>i</sub> và " + CLRb + "<sub>i</sub> của cả 4 flip-flop tại thời điểm PL = 1.",
        ["Với mỗi FF, xem P<sub>i</sub> bằng bao nhiêu: P3P2P1P0 = 0001.", "P<sub>i</sub> = 1 thì " + PREb + " = 0 và " + CLRb + " = 1; P<sub>i</sub> = 0 thì ngược lại."],
        "FF0: P0 = 1 ⇒ " + PREb + " = 0, " + CLRb + " = 1 (Q0 = 1). FF1, FF2, FF3: P = 0 ⇒ " + PREb + " = 1, " + CLRb + " = 0 (Q = 0). Kết quả 0001.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Vì sao sau khi nạp xong, PL tự trở về 0? Điều gì xảy ra nếu PL bị giữ ở 1?",
        ["PL được tạo ra từ chính các ngõ Q.", "Sau khi nạp, Q không còn là trạng thái nạp lại."],
        "PL là ngõ ra của bộ giải mã trạng thái nạp lại. Ngay khi Q đổi thành P thì bộ giải mã không còn nhận ra trạng thái đó, nên PL = 0 và mạch đếm tiếp. Nếu PL bị giữ ở 1, " + PREb + "/" + CLRb + " liên tục ép Q = P, mạch đứng yên và không đếm.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Các ngõ <strong>P3…P0</strong> cùng tín hiệu <strong>PL</strong> cho phép mạch đếm bắt đầu từ một số bất kỳ.",
        "Mạch nạp mỗi FF: <span class='mono'>" + PREb + "<sub>i</sub> = NAND(PL, P<sub>i</sub>)</span>, <span class='mono'>" + CLRb + "<sub>i</sub> = NAND(PL, " + ov("P") + "<sub>i</sub>)</span>. Việc nạp không đồng bộ.",
        "Đếm vòng trong [a, b]: <strong>P = a</strong>, nạp lại ở trạng thái <strong>kế tiếp của b</strong> (b + 1 khi đếm lên, b − 1 khi đếm xuống).",
        "PL do một bộ giải mã nhận ra trạng thái nạp lại; vòng hồi tiếp làm trạng thái đó chỉ thoáng qua và PL tự về 0.",
        "Ví dụ thực tế: bảng gọi số thứ tự một chữ số chạy 1…9 (P = 0001, PL = Q3·Q1). Bài sau: các IC đếm thương mại đã tích hợp sẵn chức năng đặt trước, trong đó ngõ nạp thường tích cực mức 0.",
      ]),
    ),
  );
}

// ============================================================================
// Logic helpers
// ============================================================================
const N = 4;
const MASK = (1 << N) - 1;

// Literal of bit i: Qi if v = 1, bar-Qi if v = 0.
function lit(i, v) {
  return v ? `Q<sub>${i}</sub>` : ov(`Q<sub>${i}</sub>`);
}

// Product of the literals of the bits in `mask` that match the pattern `val`, highest bit first.
function product(val, mask) {
  const parts = [];
  for (let i = N - 1; i >= 0; i--) if (mask & (1 << i)) parts.push(lit(i, (val >> i) & 1));
  return parts.join("·");
}

// Design a presettable counter over [a, b]. dir: 0 = up (C = 0), 1 = down (C = 1).
// Returns { valid, msg, reload, stable, full, minMask, minimal }.
function design(P, dir, b) {
  const a = P;
  if (dir === 0 && b < a) return { valid: false, msg: "Đếm lên cần giá trị cuối b không nhỏ hơn P (b ≥ P)." };
  if (dir === 1 && b > a) return { valid: false, msg: "Đếm xuống cần giá trị cuối b không lớn hơn P (b ≤ P)." };
  const reload = dir === 0 ? (b + 1) & MASK : (b - 1) & MASK;
  const stable = [];
  for (let s = a; dir === 0 ? s <= b : s >= b; s += dir === 0 ? 1 : -1) stable.push(s);
  if (stable.includes(reload)) {
    return { valid: false, msg: "Khoảng này gồm cả 16 trạng thái, mạch đếm 4 bit tự quay vòng nên không cần nạp lại (nếu cứ nạp, PL sẽ bị giữ ở 1 tại P và mạch đứng yên)." };
  }
  // Smallest set of bits that no stable state matches.
  let minMask = MASK;
  let best = N + 1;
  for (let m = 1; m <= MASK; m++) {
    const size = [0, 1, 2, 3].filter((i) => m & (1 << i)).length;
    if (size >= best) continue;
    if (stable.every((s) => (s & m) !== (reload & m))) {
      best = size;
      minMask = m;
    }
  }
  return { valid: true, reload, stable, full: product(reload, MASK), minMask, minimal: product(reload, minMask) };
}

// One clock pulse of the presettable counter. Returns the raw next state, whether PL fired, and the settled state.
function presetStep(cur, P, dir, d) {
  const raw = syncStep(cur, N, dir ? DOWN_T : UP_T, "T").next;
  if (raw === d.reload) {
    const ld = asyncLoad(raw, P, 1, { n: N });
    return { raw, pl: 1, next: ld.next, pre: ld.pre, clr: ld.clr };
  }
  const ld = asyncLoad(raw, P, 0, { n: N });
  return { raw, pl: 0, next: raw, pre: ld.pre, clr: ld.clr };
}

// ============================================================================
// Static pieces
// ============================================================================
function stepCard(cls, title, html) {
  return el("div", { class: `card ${cls}`, style: { padding: "12px" } }, [
    el("strong", { text: title }),
    el("p", { class: "small", style: { marginBottom: 0 }, html }),
  ]);
}

function reveal(label, html) {
  return el("details", { style: { marginTop: "6px" } }, [
    el("summary", { class: "small", style: { cursor: "pointer", color: COLORS.text2, fontWeight: "600" }, text: label }),
    el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html }),
  ]);
}

// Thẻ "Ví dụ minh hoạ": đề, các bước kèm lý do, rồi đáp án giấu trong <details>.
function exampleCard(title, { given, steps, result, check, mistake, table }) {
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
      ...(table ? [table] : []),
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
    ]),
  ]);
}

function cell(text, extra = {}, html = false) {
  return el("td", { class: "mono", style: { textAlign: "center", ...extra }, ...(html ? { html: text } : { text: String(text) }) });
}

// Bảng chức năng của mạch nạp một flip-flop.
function functionTable() {
  const rows = [
    ["0", "x", "1", "1", "Đếm bình thường theo CK"],
    ["1", "1", "0", "1", "Q<sub>i</sub> = 1 (đặt)"],
    ["1", "0", "1", "0", "Q<sub>i</sub> = 0 (xóa)"],
  ];
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, ["PL", "P<sub>i</sub>", PREb + "<sub>i</sub>", CLRb + "<sub>i</sub>", "Kết quả"].map((h) => el("th", { html: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, [
        cell(r[0]), cell(r[1]),
        cell(r[2], r[2] === "0" ? { background: COLORS.peach, fontWeight: "700" } : {}),
        cell(r[3], r[3] === "0" ? { background: COLORS.peach, fontWeight: "700" } : {}),
        el("td", { class: "small", html: r[4] }),
      ]))),
    ]),
  ]);
}

// Bảng 4 hàng (một hàng mỗi FF): PL, Pi, PRE-bar, CLR-bar. Chân đang ở mức 0 được tô sáng.
function pinTable(P, PL) {
  const ld = asyncLoad(0, P, PL, { n: N });
  const p = qBits(P, N);
  const rows = [];
  for (let i = N - 1; i >= 0; i--) {
    const preOn = ld.pre[i] === 0, clrOn = ld.clr[i] === 0;
    const result = !PL ? "đếm theo CK" : preOn ? `Q<sub>${i}</sub> = 1` : `Q<sub>${i}</sub> = 0`;
    rows.push(el("tr", {}, [
      cell(`FF${i}`, { fontWeight: "700" }),
      cell(PL), cell(p[i]),
      cell(ld.pre[i], preOn ? { background: COLORS.peach, fontWeight: "700" } : {}),
      cell(ld.clr[i], clrOn ? { background: COLORS.peach, fontWeight: "700" } : {}),
      el("td", { class: "small", html: result }),
    ]));
  }
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, ["FF", "PL", "P<sub>i</sub>", PREb + "<sub>i</sub>", CLRb + "<sub>i</sub>", "Kết quả"].map((h) => el("th", { html: h })))]),
      el("tbody", {}, rows),
    ]),
    el("div", { class: "small text-3", style: { textAlign: "center", marginTop: "6px" }, text: "Ô tô màu cam: chân đang ở mức 0 (tích cực)." }),
  ]);
}

// Bảng trạng thái: mỗi xung CK một hàng, trạng thái nạp lại hiện trong ngoặc với PL = 1.
function seqTable(P, dir, b, maxRows) {
  const d = design(P, dir, b);
  const rows = [];
  let cur = P;
  const push = (label, s, pl, transient) => {
    rows.push(el("tr", { style: transient ? { background: COLORS.butter } : {} }, [
      cell(label), cell(transient ? `(${stateStr(s, N)})` : stateStr(s, N), { fontWeight: "700" }), cell(s), cell(pl),
    ]));
  };
  push("khởi đầu", cur, 0, false);
  for (let k = 1; rows.length < maxRows; k++) {
    const r = presetStep(cur, P, dir, d);
    if (r.pl) {
      push(`CK ${k}`, r.raw, 1, true);
      push("sau khi nạp", r.next, 0, false);
    } else push(`CK ${k}`, r.next, 0, false);
    cur = r.next;
  }
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "13px" } }, [
      el("thead", {}, [el("tr", {}, ["Xung", "Q3Q2Q1Q0", "Số thập phân", "PL"].map((h) => el("th", { text: h })))]),
      el("tbody", {}, rows),
    ]),
  ]);
}

// ============================================================================
// Widgets
// ============================================================================
function bitChip(label, val, onclick) {
  return el("div", {
    style: {
      cursor: "pointer", userSelect: "none", textAlign: "center", padding: "6px 12px",
      borderRadius: "10px", border: `2px solid ${val ? COLORS.logic1 : COLORS.logic0}`,
      background: val ? COLORS.logic1Bg : COLORS.logic0Bg, minWidth: "46px",
    },
    onclick,
  }, [
    el("div", { class: "small text-2", html: label }),
    el("div", { class: "mono", style: { fontSize: "20px", fontWeight: "700" }, text: String(val) }),
  ]);
}

// Mạch nạp của một flip-flop (hai NAND + một NOT), tô màu dây theo mức logic.
function oneFFSVG(PL, Pi) {
  const nand = (a, b) => (a && b ? 0 : 1);
  const pre = nand(PL, Pi);
  const clr = nand(PL, 1 - Pi);
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 480 215");
  svg.style.width = "100%";
  svg.style.maxWidth = "560px";
  const WIRE = { colorOn: COLORS.logic1, colorOff: COLORS.logic0, width: 2.5 };
  const w = (pts, v) => drawWire(svg, pts, v, WIRE);
  const dot = (x, y, v) => {
    const c = document.createElementNS(SVG_NS, "circle");
    c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 4);
    c.setAttribute("fill", v ? COLORS.logic1 : COLORS.logic0);
    svg.appendChild(c);
  };
  const nand1 = drawGate(svg, "NAND", 170, 30);
  const nand2 = drawGate(svg, "NAND", 170, 130);
  const inv = drawGate(svg, "NOT", 80, 152);

  w([{ x: 34, y: 38 }, nand1.inA], PL);
  w([{ x: 44, y: 38 }, { x: 44, y: 138 }, nand2.inA], PL);
  dot(44, 38, PL);
  w([{ x: 34, y: 100 }, { x: 60, y: 100 }], Pi);
  w([{ x: 60, y: 62 }, { x: 60, y: 172 }], Pi);
  w([{ x: 60, y: 62 }, nand1.inB], Pi);
  w([{ x: 60, y: 172 }, inv.inA], Pi);
  dot(60, 100, Pi);
  w([inv.out, { x: 155, y: 172 }, { x: 155, y: 162 }, nand2.inB], 1 - Pi);

  const ffX = 330;
  w([nand1.out, { x: ffX, y: nand1.out.y }], pre);
  w([nand2.out, { x: ffX, y: nand2.out.y }], clr);
  const r = document.createElementNS(SVG_NS, "rect");
  r.setAttribute("x", ffX); r.setAttribute("y", 28); r.setAttribute("width", 100); r.setAttribute("height", 144);
  r.setAttribute("rx", "8"); r.setAttribute("fill", COLORS.surface2); r.setAttribute("stroke", COLORS.text); r.setAttribute("stroke-width", "2");
  svg.appendChild(r);

  svgText(svg, 14, 42, `PL = ${PL}`, { anchor: "start", size: 12, weight: "700", mono: true });
  svgText(svg, 14, 118, `Pi = ${Pi}`, { anchor: "start", size: 12, weight: "700", mono: true });
  svgText(svg, 148, 196, "Pi", { size: 12, bar: true, mono: true, fill: COLORS.text2 });
  const pinLabel = (x, y, name, v) => {
    const col = v === 0 ? COLORS.peachDeep : COLORS.text2;
    svgText(svg, x, y, name, { anchor: "start", size: 12, bar: true, mono: true, fill: col, weight: v === 0 ? "700" : "400" });
    svgText(svg, x + name.length * 7.2, y, `i = ${v}`, { anchor: "start", size: 12, mono: true, fill: col, weight: v === 0 ? "700" : "400" });
  };
  pinLabel(262, 44, "PRE", pre);
  pinLabel(262, 144, "CLR", clr);
  svgText(svg, ffX + 50, 56, "PRE", { size: 11, bar: true, fill: COLORS.text2 });
  svgText(svg, ffX + 50, 156, "CLR", { size: 11, bar: true, fill: COLORS.text2 });
  svgText(svg, ffX + 50, 96, "FF i", { size: 14, weight: "700" });
  svgText(svg, ffX + 50, 114, PL ? `Qi = ${Pi}` : "đếm theo CK", { size: 12, mono: true, weight: "700", fill: PL ? COLORS.peachDeep : COLORS.text2 });
  return svg;
}

// Minh họa nhỏ: bật/tắt PL và Pi, xem hai NAND ép Q.
function oneFFLab() {
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);
  const st = { PL: 0, Pi: 1 };
  function rerender() {
    clear(host);
    host.appendChild(el("div", { style: { display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap", marginBottom: "8px" } }, [
      bitChip("PL", st.PL, () => { st.PL ^= 1; rerender(); }),
      bitChip("P<sub>i</sub>", st.Pi, () => { st.Pi ^= 1; rerender(); }),
    ]));
    host.appendChild(el("div", { style: { display: "flex", justifyContent: "center" } }, [oneFFSVG(st.PL, st.Pi)]));
    const note = !st.PL
      ? "PL = 0: cả hai NAND cho 1, hai ngõ không tích cực. Flip-flop đếm theo CK, P<sub>i</sub> chưa có tác dụng."
      : st.Pi
        ? "PL = 1 và P<sub>i</sub> = 1: NAND phía trên cho 0, " + PREb + " tích cực ⇒ Q<sub>i</sub> = 1."
        : "PL = 1 và P<sub>i</sub> = 0: NAND phía dưới (nhận " + ov("P") + "<sub>i</sub> = 1) cho 0, " + CLRb + " tích cực ⇒ Q<sub>i</sub> = 0.";
    host.appendChild(el("div", { class: "small", style: { textAlign: "center", color: COLORS.text2 }, html: note }));
  }
  rerender();
  return card;
}

// Minh họa chính: chọn P, chiều đếm, b; xem PL, các chân PRE-bar/CLR-bar và dãy trạng thái.
function presetLab() {
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);
  const st = { P: 3, dir: 0, b: 12, cur: 3, hist: [], lastPL: 0, showMin: false, pred: "", feedback: "", timer: null };

  const stop = () => { if (st.timer) clearInterval(st.timer); st.timer = null; };
  const restart = () => { stop(); st.cur = st.P; st.hist = []; st.lastPL = 0; st.feedback = ""; st.pred = ""; };

  function pulse() {
    const d = design(st.P, st.dir, st.b);
    if (!d.valid) return;
    const r = presetStep(st.cur, st.P, st.dir, d);
    if (st.pred !== "") {
      const ok = Number(st.pred) === r.next;
      const extra = r.pl ? ` Mạch chạm trạng thái nạp lại ${stateStr(r.raw, N)} (${r.raw}) nên PL = 1 thoáng qua và Q bị nạp thành P.` : "";
      st.feedback = ok
        ? `<strong>Đúng.</strong> Trạng thái kế là ${r.next}.${extra}`
        : `<strong>Chưa đúng.</strong> Trạng thái kế là ${r.next} (${stateStr(r.next, N)}), bạn đoán ${st.pred}.${extra}`;
    } else st.feedback = "";
    st.hist.push({ from: st.cur, raw: r.raw, pl: r.pl, to: r.next });
    st.cur = r.next;
    st.lastPL = r.pl;
    st.pred = "";
    rerender();
  }

  function toggleRun() {
    if (st.timer) { stop(); rerender(); return; }
    st.timer = setInterval(() => {
      if (!host.isConnected) { stop(); return; }
      pulse();
    }, 700);
    rerender();
  }

  const btn = (label, onclick, extra = {}) => el("button", { class: "btn btn-outline btn-sm", style: extra, onclick, text: label });

  function infoBox(d) {
    if (!d.valid) {
      return el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Chưa hợp lệ: " }), el("span", { text: d.msg }),
      ]);
    }
    const rel = st.dir === 0 ? "b + 1" : "b − 1";
    const box = el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
      el("div", { html: `Khoảng [a, b] = [${st.P}, ${st.b}] đếm ${st.dir === 0 ? "lên" : "xuống"}, có <strong>${d.stable.length}</strong> trạng thái ổn định.` }),
      el("div", { html: `Trạng thái nạp lại = ${rel} = <strong>${d.reload}</strong> = <span class='mono'>${stateStr(d.reload, N)}</span>.` }),
      el("div", { class: "mono", style: { marginTop: "4px" }, html: `PL = ${d.full}` + (d.reload === 0 ? `&nbsp;&nbsp;<span class='small text-2'>(= NOR của bốn bit)</span>` : "") }),
      el("div", { style: { marginTop: "6px" } }, [btn(st.showMin ? "Ẩn rút gọn" : "Rút gọn?", () => { st.showMin = !st.showMin; rerender(); })]),
    ]);
    if (st.showMin) {
      const dropped = [3, 2, 1, 0].filter((i) => !(d.minMask & (1 << i))).map((i) => `Q<sub>${i}</sub>`);
      box.appendChild(el("div", { class: "small", style: { marginTop: "6px", lineHeight: "1.7" }, html:
        dropped.length
          ? `Rút gọn được: <span class='mono'>PL = ${d.minimal}</span>. Bỏ ${dropped.join(", ")} được vì không trạng thái ổn định nào trong [${st.P}, ${st.b}] khớp các bit còn lại. Dạng rút gọn có thể bằng 1 ở cả vài trạng thái ngoài khoảng, vô hại nếu mạch luôn chạy trong [a, b].`
          : `Không rút gọn được: bỏ bất kỳ bit nào thì sẽ có một trạng thái trong [${st.P}, ${st.b}] khớp nhầm và mạch nạp lại sai chỗ.` }));
    }
    return box;
  }

  function lamps() {
    const q = qBits(st.cur, N);
    return el("div", { style: { display: "flex", gap: "8px", justifyContent: "center", alignItems: "center", flexWrap: "wrap", margin: "10px 0 4px" } }, [
      ...[3, 2, 1, 0].map((i) => el("div", {
        style: {
          textAlign: "center", padding: "6px 10px", borderRadius: "10px", minWidth: "44px",
          border: `2px solid ${q[i] ? COLORS.logic1 : COLORS.logic0}`, background: q[i] ? COLORS.logic1Bg : COLORS.logic0Bg,
        },
      }, [el("div", { class: "small text-2", html: `Q<sub>${i}</sub>` }), el("div", { class: "mono", style: { fontSize: "20px", fontWeight: "700" }, text: String(q[i]) })])),
      el("span", { class: "mono", style: { fontWeight: "700" }, text: `= ${st.cur}` }),
    ]);
  }

  function historyLine() {
    if (!st.hist.length) return el("div", { class: "small text-2", style: { textAlign: "center" }, text: "Bấm Xung CK để chạy. Dãy trạng thái sẽ hiện ở đây." });
    const shown = st.hist.slice(-12);
    const nodes = [el("span", { class: "mono", text: String(shown[0].from) })];
    shown.forEach((h) => {
      nodes.push(document.createTextNode(" → "));
      if (h.pl) {
        nodes.push(el("span", { class: "mono", style: { background: COLORS.butter, borderRadius: "6px", padding: "0 4px" }, text: `(${h.raw})` }));
        nodes.push(document.createTextNode(" → "));
      }
      nodes.push(el("span", { class: "mono", text: String(h.to) }));
    });
    return el("div", { style: { textAlign: "center", lineHeight: "1.9" } }, [
      el("div", { class: "small text-2", html: "Dãy trạng thái (số thập phân; trong ngoặc: trạng thái nạp lại, chỉ thoáng qua, PL = 1):" }),
      el("div", {}, nodes),
    ]);
  }

  function waveBox() {
    if (!st.hist.length) return null;
    const h = st.hist.slice(-12);
    const bit = (s, i) => (s >> i) & 1;
    const signals = [{ name: "CK", kind: "clock" }];
    for (let i = 0; i < N; i++) signals.push({ name: `Q${i}`, kind: "bit", role: "output", initial: bit(h[0].from, i), values: h.map((x) => bit(x.to, i)) });
    return el("div", { style: { marginTop: "10px" } }, [
      el("div", { class: "small text-2", style: { marginBottom: "4px" }, text: "Giản đồ thời gian (12 xung gần nhất). Ở xung nạp, Q nhảy thẳng từ b về P." }),
      timingDiagram({ signals, steps: h.length, mode: "period", edge: "falling", width: 560, showValues: true, labels: h.map((_, k) => String(st.hist.length - h.length + k + 1)) }),
    ]);
  }

  function rerender() {
    clear(host);
    const d = design(st.P, st.dir, st.b);
    const q = qBits(st.P, N);
    host.appendChild(el("div", { style: { display: "flex", gap: "8px", alignItems: "center", justifyContent: "center", flexWrap: "wrap" } }, [
      el("strong", { text: "P" }),
      ...[3, 2, 1, 0].map((i) => bitChip(`P<sub>${i}</sub>`, q[i], () => { st.P ^= 1 << i; restart(); rerender(); })),
      el("span", { class: "mono", style: { fontWeight: "700" }, text: `= ${st.P}` }),
    ]));
    host.appendChild(el("div", { style: { display: "flex", gap: "8px", alignItems: "center", justifyContent: "center", flexWrap: "wrap", marginTop: "8px" } }, [
      btn("Đếm lên (C = 0)", () => { st.dir = 0; restart(); rerender(); }, st.dir === 0 ? { background: COLORS.mint } : {}),
      btn("Đếm xuống (C = 1)", () => { st.dir = 1; restart(); rerender(); }, st.dir === 1 ? { background: COLORS.mint } : {}),
      el("label", { class: "small", style: { display: "inline-flex", gap: "6px", alignItems: "center" } }, [
        el("span", { text: "Giá trị cuối b:" }),
        el("select", { onchange: (e) => { st.b = Number(e.target.value); restart(); rerender(); } },
          Array.from({ length: 16 }, (_, v) => el("option", { value: String(v), selected: v === st.b, text: `${v} (${stateStr(v, N)})` }))),
      ]),
    ]));
    host.appendChild(infoBox(d));
    if (!d.valid) return;

    host.appendChild(lamps());
    host.appendChild(el("div", { style: { display: "flex", gap: "8px", alignItems: "center", justifyContent: "center", flexWrap: "wrap", margin: "6px 0" } }, [
      el("label", { class: "small", style: { display: "inline-flex", gap: "6px", alignItems: "center" } }, [
        el("span", { text: "Đoán trạng thái ổn định kế:" }),
        el("select", { onchange: (e) => { st.pred = e.target.value; } }, [
          el("option", { value: "", text: "— chọn —" }),
          ...Array.from({ length: 16 }, (_, v) => el("option", { value: String(v), selected: String(v) === st.pred, text: `${v}` })),
        ]),
      ]),
      btn("Xung CK", pulse),
      btn(st.timer ? "Dừng" : "Chạy", toggleRun),
      btn("Đặt lại về P", () => { restart(); rerender(); }),
    ]));
    if (st.feedback) host.appendChild(el("div", { class: "small", style: { textAlign: "center", margin: "4px 0 8px" }, html: st.feedback }));
    host.appendChild(historyLine());
    host.appendChild(el("div", { class: "small", style: { fontWeight: "700", margin: "12px 0 4px" }, html: st.lastPL
      ? "Các chân tại xung vừa rồi (PL = 1 thoáng qua, đang nạp P):"
      : "Các chân lúc này (PL = 0, chưa nạp). Chạy tới trạng thái nạp lại để thấy PL = 1:" }));
    host.appendChild(pinTable(st.P, st.lastPL));
    const wb = waveBox();
    if (wb) host.appendChild(wb);
  }
  restart();
  rerender();
  return card;
}
