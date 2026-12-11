// Lesson 44 (C6-L1): Mạch tuần tự và flip-flop R'S' dùng cổng NAND.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { crossNandLatch, functionTable, simulateLatch, nandLatchSettle } from "../utils/flipflop.js";
import { timingDiagram, timingPractice } from "../utils/waveform.js";

const QN = "Qₙ";

export default {
  id: "sr-latch-nand",
  order: 44,
  title: "Mạch tuần tự và flip-flop R'S' dùng NAND",
  subtitle: "Mạch đầu tiên biết “nhớ”: hai cổng NAND nối chéo giữ lại một bit.",
  objective:
    "Phân biệt mạch tổ hợp và mạch tuần tự; giải thích vì sao hai cổng NAND nối hồi tiếp chéo có thể lưu một bit; lập và đọc bảng chức năng của flip-flop R'S' (đặt, xóa, giữ, cấm); vẽ ngõ ra Q theo một chuỗi ngõ vào cho trước.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      p("Sau bài này, bạn có thể:"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Phân biệt</strong> mạch tổ hợp (không nhớ) với mạch tuần tự (có nhớ)." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao hai cổng NAND nối chéo nhau có thể giữ được một bit." }),
        el("li", { html: "<strong>Lập và đọc</strong> bảng chức năng của flip-flop R'S': đặt, xóa, giữ và cấm." }),
        el("li", { html: "<strong>Vẽ</strong> ngõ ra Q theo một chuỗi ngõ vào cho trước, và nhận ra vì sao mạch này dùng để chống dội phím." }),
      ]),
      p("<span class='small text-2'>Bạn đã biết cổng NAND (bài 13, 14) và cách tính ngõ ra của mạch nhiều cổng (bài 15). Bài này chỉ dùng hai kiến thức đó.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: làm sao mạch nhớ được?",
      p(
        "Bấm nút chuông cửa thì chuông kêu, buông tay thì chuông im. Chuông chỉ phản ứng với <em>lúc này</em> nút đang ra sao. Mọi mạch bạn đã học (cộng, so sánh, mã hóa, đa hợp...) đều như vậy.",
      ),
      p(
        "Bây giờ nghĩ tới <strong>đèn báo “có người gọi”</strong> trên bàn lễ tân. Khách bấm xong, buông tay, bỏ đi, mà đèn vẫn sáng cho tới khi lễ tân tắt nó. Đèn này <em>nhớ</em> rằng đã có người bấm.",
      ),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Câu hỏi của bài: " }),
        el("span", { html: "mạch điện tử nào giữ được một bit (0 hoặc 1) sau khi tín hiệu gây ra nó đã biến mất?" }),
      ]),
      p("<strong>Hãy dự đoán trước:</strong> nếu bạn nhấn rồi buông nút, đèn nào còn sáng? Sau đó bấm thử bên dưới."),
      doorbellWidget(),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Điểm cần nhìn: " }),
        el("span", { html: "khi nút đang <em>buông</em>, ngõ vào là như nhau, nhưng đèn B lúc sáng lúc tắt. Muốn biết đèn B thế nào, phải biết <em>trước đó</em> nút đã được nhấn hay chưa. Đó là dấu hiệu của bộ nhớ." }),
      ]),
      p("<strong>Tóm ý:</strong> mạch tổ hợp chỉ nhìn ngõ vào hiện tại. Ta cần một loại mạch mới, có thêm “ký ức”."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi",
      el("h3", { text: "Mạch tổ hợp và mạch tuần tự" }),
      p("<strong>Mạch tổ hợp</strong> (combinational circuit): mạch có ngõ ra chỉ phụ thuộc <em>ngõ vào hiện tại</em>. Cộng, so sánh, đa hợp đều thuộc loại này (bài 18)."),
      p("<strong>Mạch tuần tự</strong> (sequential circuit): mạch có ngõ ra phụ thuộc <em>ngõ vào hiện tại</em> <strong>và</strong> <em>giá trị đã được lưu từ trước</em>."),
      p("<strong>Trạng thái</strong> (state) là giá trị đang được lưu. Với mạch trong bài này, trạng thái chính là ngõ ra <span class='mono'>Q</span>."),
      el("h3", { text: "Bí mật của bộ nhớ: hồi tiếp" }),
      p("<strong>Hồi tiếp</strong> (feedback) là nối ngõ ra của một cổng quay trở lại ngõ vào của cổng khác. Ở mạch tổ hợp, tín hiệu chỉ đi một chiều từ ngõ vào tới ngõ ra. Khi có hồi tiếp, ngõ ra tự “nghe” lại chính mình, nên nó có thể tự giữ giá trị."),
      el("div", { class: "card", style: { padding: "14px", background: COLORS.surface2 } }, [
        el("div", { style: { fontWeight: "700", marginBottom: "6px" }, text: "Mạch của bài này: hai cổng NAND nối chéo" }),
        el("ul", { style: { lineHeight: "1.8", margin: 0 } }, [
          el("li", { html: "<strong>NAND 1</strong> có hai ngõ vào là " + ov("S") + " và " + ov("Q") + ", ngõ ra là <span class='mono'>Q</span>." }),
          el("li", { html: "<strong>NAND 2</strong> có hai ngõ vào là " + ov("R") + " và <span class='mono'>Q</span>, ngõ ra là " + ov("Q") + "." }),
        ]),
        el("div", { class: "mono", style: { textAlign: "center", lineHeight: "2", marginTop: "8px", fontSize: "16px" }, html:
          "Q = NOT(" + ov("S") + " · " + ov("Q") + ")<br>" + ov("Q") + " = NOT(" + ov("R") + " · Q)" }),
        el("div", { class: "small text-2", style: { marginTop: "6px" }, html: "“Nối chéo” nghĩa là ngõ ra của cổng này đi vào cổng kia, và ngược lại. Hình vẽ có thể bấm thử nằm ở phần minh họa phía dưới." }),
      ]),
      el("h3", { text: "Đọc các ký hiệu" }),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<span class='mono'>Q</span> là ngõ ra chính (bit đang lưu). " + ov("Q") + " (đọc “Q bù”) là ngõ ra bù: khi mạch làm việc bình thường, " + ov("Q") + " luôn <em>ngược</em> với Q." }),
        el("li", { html: ov("S") + " và " + ov("R") + " là hai ngõ vào. Gạch trên nghĩa là <strong>tích cực mức thấp</strong>: ngõ vào chỉ “ra lệnh” khi bằng <strong>0</strong>. Chữ S là Set (đặt Q = 1), chữ R là Reset (xóa Q = 0)." }),
        el("li", { html: QN + " là giá trị cũ của Q, tức giá trị Q ngay trước khi ngõ vào đổi. Ta cần ký hiệu này để nói “giữ nguyên”." }),
        el("li", { html: "<strong>Flip-flop</strong> (viết tắt FF) là phần tử nhớ 1 bit, có hai trạng thái ổn định là Q = 0 và Q = 1." }),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Về tên gọi: " }),
        el("span", { html: "giáo trình gọi mạch này là <strong>flip-flop R'S'</strong> và viết ngõ vào là S', R'. Bài giảng giữ tên “flip-flop R'S'” nhưng viết ngõ vào bằng gạch trên (" + ov("S") + ", " + ov("R") + ") cho thống nhất với các bài trước. Nhiều sách khác gọi mạch này là <em>chốt SR</em> (SR latch) vì nó không có xung clock." }),
      ]),
      el("div", { class: "card card-soft-sky", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Tính chất NAND dùng để lý luận: " }),
        el("div", { style: { lineHeight: "1.8" }, html: "1) Chỉ cần <strong>một ngõ vào bằng 0</strong> thì ngõ ra NAND bằng <strong>1</strong>, bất kể ngõ vào kia.<br>2) Khi một ngõ vào bằng <strong>1</strong>, NAND chỉ còn là cổng NOT của ngõ vào kia: NAND(1, x) = " + ov("x") + "." }),
      ]),
      exampleCard("Ví dụ minh hoạ 1: chạy hai phương trình, từng cổng một", {
        given: "Mạch đang có Q = 1, " + ov("Q") + " = 0. Bất ngờ ngõ vào đổi thành " + ov("S") + " = 1, " + ov("R") + " = 0. Hãy tính Q và " + ov("Q") + " khi mạch đã yên.",
        steps: [
          ["Tính NAND 1: Q = NOT(" + ov("S") + " · " + ov("Q") + ") = NOT(1 · 0) = 1. Q vẫn là 1.", "Ngõ vào " + ov("Q") + " đang là 0, nên theo tính chất 1 của NAND, ngõ ra là 1."],
          ["Tính NAND 2: " + ov("Q") + " = NOT(" + ov("R") + " · Q) = NOT(0 · 1) = 1. Bây giờ " + ov("Q") + " đổi từ 0 thành 1.", "" + ov("R") + " = 0 nên theo tính chất 1, ngõ ra phải bằng 1, bất kể Q."],
          ["" + ov("Q") + " đã đổi, nên tính lại NAND 1: Q = NOT(1 · 1) = 0. Q đổi từ 1 thành 0.", "Phương trình của NAND 1 phải đúng với giá trị mới của " + ov("Q") + ", vì hồi tiếp đưa giá trị mới này về ngõ vào."],
          ["Tính lại NAND 2: " + ov("Q") + " = NOT(0 · 0) = 1. Không đổi, và NAND 1 cũng không đổi nữa: mạch đã yên.", "Khi cả hai phương trình cùng đúng với các giá trị hiện có, không cổng nào còn lý do để đổi."],
        ],
        result: "Q = 0, " + ov("Q") + " = 1. Ngõ vào mới đã ghi đè giá trị cũ Q = 1.",
        check: "Thay ngược vào hai phương trình: NOT(1 · 1) = 0 = Q đúng; NOT(0 · 0) = 1 = " + ov("Q") + " đúng. Thử cả bốn trạng thái ban đầu (Q, " + ov("Q") + ") với cùng ngõ vào (1, 0), mô phỏng hai NAND cả bốn trường hợp đều cho kết quả cuối giống nhau là Q = 0, " + ov("Q") + " = 1.",
        mistake: "Dừng sau bước 2 và kết luận Q = 1, " + ov("Q") + " = 1 là sai: lúc đó NAND 1 có ngõ vào (1, 1) nên phải cho 0, không thể là 1. Phải tính lại cổng đầu tiên mỗi khi một ngõ hồi tiếp đổi.",
      }),
      p("<strong>Tóm ý:</strong> mạch tuần tự có ngõ ra phụ thuộc cả trạng thái đã lưu. Hồi tiếp là cách để mạch giữ trạng thái. Flip-flop R'S' là mạch tuần tự đơn giản nhất: hai NAND nối chéo."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước: bốn cách đặt ngõ vào",
      p("Mỗi ngõ vào " + ov("S") + ", " + ov("R") + " chỉ có 0 hoặc 1, nên có <strong>4 tổ hợp</strong>. Ta lý luận từng tổ hợp bằng hai phương trình ở trên và tính chất của NAND. Hãy tự đoán Q trước khi đọc kết luận mỗi ca."),
      caseCard("Ca a: " + ov("S") + " = 0, " + ov("R") + " = 1", COLORS.peach, [
        "NAND 1 có một ngõ vào là " + ov("S") + " = 0. Theo tính chất 1, ngõ ra <strong>Q = 1</strong>.",
        "Q = 1 đi sang NAND 2, cùng với " + ov("R") + " = 1. NAND 2 tính: NOT(1 · 1) = 0. Vậy " + ov("Q") + " = <strong>0</strong>.",
        "Kiểm tra lại NAND 1: ngõ vào " + ov("S") + " = 0 nên Q = 1 vẫn đúng, dù " + ov("Q") + " = 0. Mọi thứ nhất quán, mạch đã ổn định.",
      ], "Q = 1, " + ov("Q") + " = 0: <strong>Đặt (Set)</strong>."),
      caseCard("Ca b: " + ov("S") + " = 1, " + ov("R") + " = 0", COLORS.sky, [
        "NAND 2 có một ngõ vào là " + ov("R") + " = 0. Theo tính chất 1, ngõ ra " + ov("Q") + " = <strong>1</strong>.",
        ov("Q") + " = 1 đi sang NAND 1, cùng với " + ov("S") + " = 1. NAND 1 tính: NOT(1 · 1) = 0. Vậy Q = <strong>0</strong>.",
        "Kiểm tra lại NAND 2: ngõ vào " + ov("R") + " = 0 nên " + ov("Q") + " = 1 vẫn đúng. Mạch ổn định.",
      ], "Q = 0, " + ov("Q") + " = 1: <strong>Xóa (Reset)</strong>."),
      caseCard("Ca c: " + ov("S") + " = 1, " + ov("R") + " = 1", COLORS.mint, [
        "Cả hai ngõ vào ngoài đều bằng 1, nên theo tính chất 2, mỗi NAND chỉ còn là cổng NOT của ngõ hồi tiếp. Ngõ ra Q chỉ còn phụ thuộc " + ov("Q") + ", và " + ov("Q") + " chỉ còn phụ thuộc Q.",
        "<strong>Giả sử mạch đang có Q = 0, " + ov("Q") + " = 1.</strong> NAND 1: NOT(1 · 1) = 0 = Q, không đổi. NAND 2: NOT(1 · 0) = 1 = " + ov("Q") + ", không đổi.",
        "<strong>Giả sử mạch đang có Q = 1, " + ov("Q") + " = 0.</strong> NAND 1: NOT(1 · 0) = 1 = Q, không đổi. NAND 2: NOT(1 · 1) = 0 = " + ov("Q") + ", không đổi.",
        "Cả hai giả sử đều tự nhất quán: mạch có <em>hai trạng thái ổn định</em> và ở lại trạng thái nào nó đang có.",
      ], "Q = " + QN + ", " + ov("Q") + " = " + ov(QN) + ": <strong>Giữ nguyên</strong> giá trị cũ. Đây chính là bộ nhớ."),
      caseCard("Ca d: " + ov("S") + " = 0, " + ov("R") + " = 0", COLORS.errorBg, [
        "NAND 1 có " + ov("S") + " = 0 nên Q = 1. NAND 2 có " + ov("R") + " = 0 nên " + ov("Q") + " = 1.",
        "Hai ngõ ra cùng bằng 1: không còn quan hệ “" + ov("Q") + " ngược với Q”. Đây là <strong>trạng thái cấm</strong> (forbidden state): ta không dùng nó để lưu bit.",
        "Điều nguy hiểm hơn là lúc thoát ra. Nếu cả hai ngõ vào cùng về 1 một lúc, hai cổng đều thấy ngõ hồi tiếp bằng 1 và cùng muốn đổi ra 0. Trên thực tế luôn có một cổng nhanh hơn một chút và thắng. Ta không đoán trước được cổng nào, nên không biết Q sẽ là 0 hay 1. Hiện tượng này gọi là <strong>chạy đua</strong> (race).",
      ], "Q = " + ov("Q") + " = 1: <strong>Cấm</strong>. Ngõ ra vẫn xác định, nhưng sai quy ước, và kết quả sau khi thả ra là không đoán trước được."),

      exampleCard("Ví dụ minh hoạ 2: thoát khỏi trạng thái cấm", {
        given: "Mạch đang ở (" + ov("S") + ", " + ov("R") + ") = (0, 0), tức Q = " + ov("Q") + " = 1. Sau đó trả về (1, 1) theo ba cách: (a) thả " + ov("S") + " trước, rồi thả " + ov("R") + "; (b) thả " + ov("R") + " trước, rồi thả " + ov("S") + "; (c) thả cả hai cùng lúc. Hãy dự đoán Q cuối cùng cho từng cách.",
        steps: [
          ["(a) Thả " + ov("S") + " trước: ngõ vào là (1, 0). NAND 2 có " + ov("R") + " = 0 nên " + ov("Q") + " = 1; NAND 1 có (1, 1) nên Q = NOT(1 · 1) = 0. Rồi thả " + ov("R") + ": ngõ vào (1, 1), mạch giữ nguyên Q = 0, " + ov("Q") + " = 1.", "Bước giữa là ca b (Xóa), một trạng thái bình thường, nên kết quả đoán trước được."],
          ["(b) Thả " + ov("R") + " trước: ngõ vào là (0, 1). NAND 1 có " + ov("S") + " = 0 nên Q = 1; NAND 2 có (1, 1) nên " + ov("Q") + " = 0. Rồi thả " + ov("S") + ": giữ nguyên Q = 1, " + ov("Q") + " = 0.", "Bước giữa là ca a (Đặt), cũng bình thường."],
          ["(c) Thả cả hai cùng lúc: cả hai NAND đều thấy (1, 1) ở ngõ vào ngoài và ngõ hồi tiếp bằng 1, nên cả hai cùng muốn ra 0. Nếu NAND 1 đổi trước: Q = 0, rồi NAND 2 có (1, 0) nên " + ov("Q") + " = 1 (kết quả Q = 0). Nếu NAND 2 đổi trước: " + ov("Q") + " = 0, rồi Q = 1 (kết quả Q = 1).", "Hai cổng thực tế không bao giờ nhanh bằng nhau tuyệt đối, nên ta không biết cổng nào đổi trước."],
        ],
        result: "(a) Q = 0. (b) Q = 1. (c) Q = 0 hoặc 1, không đoán trước được: đó là chạy đua.",
        check: "Mô phỏng hai NAND theo hai thứ tự cập nhật cổng khi thả cùng lúc, kết quả cuối lần lượt là Q = 0 và Q = 1, đều là trạng thái yên hợp lệ. Hai cách thả lần lượt luôn cho 0 và 1 như trên.",
        mistake: "Cho rằng thả cùng lúc “chắc chắn giữ Q = 1 như lúc cấm” là sai: ở (1, 1) không có gì ép Q = 1, và cả hai cổng đang cùng muốn đổi.",
      }),
      el("h3", { text: "Vì sao ca c giữ được? Nhìn vào số 0 “khóa” cổng" }),
      p("Giả sử vừa Set xong: Q = 1, " + ov("Q") + " = 0. Sau đó " + ov("S") + " trở về 1. NAND 1 vẫn thấy ở ngõ vào hồi tiếp số <strong>0</strong> (chính là " + ov("Q") + "), mà một ngõ vào bằng 0 đủ để ép Q = 1. Còn " + ov("Q") + " = 0 được giữ vì NAND 2 thấy hai ngõ vào 1 và 1. Hai cổng “giữ” nhau: <strong>Q giữ " + ov("Q") + ", " + ov("Q") + " giữ Q</strong>."),
      el("h3", { text: "Bảng chức năng" }),
      p("<strong>Bảng chức năng</strong> (function table) liệt kê ngõ ra của <em>một</em> flip-flop theo từng cách đặt ngõ vào. Giáo trình gọi bảng này là “bảng trạng thái”. Gom 4 ca trên lại ta có:"),
      functionTable("SRBAR"),
      el("div", { class: "small text-2", style: { marginTop: "6px" }, html: "Chỉ hàng cuối (" + ov("S") + " = " + ov("R") + " = 1) có ngõ ra phụ thuộc " + QN + ". Ba hàng còn lại, ngõ ra được quyết định hoàn toàn bởi ngõ vào." }),

      el("h3", { text: "Theo dõi Q qua nhiều khoảng thời gian" }),
      p("Bây giờ cho ngõ vào đổi theo thời gian. Mỗi cột là một khoảng thời gian, trong khoảng đó ngõ vào giữ ổn định. Q ban đầu bằng 0. Đọc từng cột bằng bảng chức năng; riêng hàng (1, 1) thì chép lại Q của cột trước."),
      chainTable(),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Bằng chứng mạch có nhớ: " }),
        el("span", { html: "cột 3 và cột 5 có <em>cùng</em> ngõ vào (" + ov("S") + ", " + ov("R") + ") = (1, 1), nhưng Q lần lượt là 1 và 0. Ngõ vào giống nhau mà ngõ ra khác nhau, chỉ vì lần Set/Reset gần nhất khác nhau." }),
      ]),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Tự thử", style: { marginTop: 0 } }),
        el("p", { style: { margin: "0 0 6px" }, html: "Mạch đang có Q = 0. Đặt (" + ov("S") + ", " + ov("R") + ") = (0, 1), rồi đổi sang (1, 1). Hãy <strong>dự đoán</strong> Q và " + ov("Q") + " sau mỗi bước, và nói đường hồi tiếp nào giữ Q sau bước thứ hai." }),
        el("details", {}, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Xem đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px", lineHeight: "1.8" }, html:
            "Bước 1, (0, 1): ca a, Q = 1, " + ov("Q") + " = 0.<br>" +
            "Bước 2, (1, 1): ca c, giữ nguyên, Q = 1, " + ov("Q") + " = 0.<br>" +
            "Đường hồi tiếp: " + ov("Q") + " = 0 đi vào NAND 1, ép Q = 1. Q = 1 đi vào NAND 2 (cùng " + ov("R") + " = 1) nên " + ov("Q") + " = NOT(1 · 1) = 0. Hai cổng giữ nhau." }),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 3: vừa cấp nguồn, chưa biết Q", {
        given: "Mạch vừa được cấp nguồn, không ai biết Q đang là 0 hay 1. Ngõ vào lần lượt là (" + ov("S") + ", " + ov("R") + ") = (1, 1), (1, 0), (1, 1). Hãy cho biết Q sau mỗi bước, và sau bước nào thì ta biết chắc Q.",
        steps: [
          ["Bước 1, (1, 1): hàng giữ nguyên, Q = " + QN + ". Vì " + QN + " chưa biết nên Q cũng chưa biết (0 hoặc 1).", "Bảng chức năng nói ở (1, 1) mạch chỉ chép lại giá trị cũ, nó không tự tạo ra giá trị."],
          ["Bước 2, (1, 0): hàng Xóa, Q = 0, " + ov("Q") + " = 1, bất kể Q trước đó là gì.", "Với " + ov("R") + " = 0, NAND 2 ra 1 mà không cần biết Q; rồi NAND 1 có (1, 1) nên Q = 0."],
          ["Bước 3, (1, 1): giữ nguyên, Q = " + QN + " = 0.", "Giá trị cũ bây giờ đã biết (là 0 từ bước 2), nên giữ nguyên cho kết quả chắc chắn."],
        ],
        result: "Q sau ba bước: chưa biết, 0, 0. Ta chỉ biết chắc Q từ bước 2, khi gặp một lệnh Đặt hoặc Xóa.",
        check: "Thử cả hai khả năng ban đầu. Bắt đầu từ Q = 0 ra (0, 0, 0). Bắt đầu từ Q = 1 ra (1, 0, 0). Hai chuỗi giống nhau từ bước 2 trở đi.",
        mistake: "Kết luận Q = 0 ngay ở bước 1 vì “mặc định” là sai: mạch không có giá trị mặc định. Vì vậy hệ thống thật thường Xóa hoặc Đặt mạch ngay sau khi cấp nguồn.",
      }),
      p("<strong>Tóm ý:</strong> (0, 1) đặt Q = 1, (1, 0) xóa Q = 0, (1, 1) giữ nguyên, (0, 0) bị cấm. Hàng giữ nguyên là nơi bộ nhớ nằm."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác",
      el("h3", { text: "A. Thử trên mạch thật" }),
      p("Bấm vào ngõ vào " + ov("S") + " hoặc " + ov("R") + " (chấm bên trái hình, hoặc nút bên dưới) để đổi 0 và 1. Dây màu cam mang mức 1, dây màu xanh mang mức 0. Quan sát tín hiệu chạy qua hai cổng và hàng nào của bảng chức năng được tô sáng."),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Kéo " + ov("S") + " xuống 0 (Set), rồi thả lại 1. Q có ở lại 1 không?" }),
        el("li", { html: "Kéo " + ov("R") + " xuống 0 (Reset), rồi thả lại 1. Lần này Q ở lại giá trị nào?" }),
        el("li", { html: "Đưa cả hai xuống 0. Chuyện gì xảy ra với Q và " + ov("Q") + "? Bấm “Thả cả hai cùng lúc” vài lần và xem kết quả." }),
      ]),
      crossNandLatch(),
      p("<strong>Tóm ý:</strong> mạch chỉ đổi trạng thái khi một ngõ vào được kéo xuống 0; khi cả hai ở 1, nó giữ nguyên."),

      el("h3", { text: "B. Dự đoán Q" }),
      p("Hệ thống cho Q hiện tại và một cặp ngõ vào mới. Bạn chọn Q sau khi ngõ vào đổi. Cặp (0, 0) được bỏ qua vì đã biết là cấm."),
      predictWidget(),

      el("h3", { text: "C. Vẽ giản đồ thời gian của Q" }),
      p("Giản đồ thời gian vẽ mỗi tín hiệu theo trục thời gian từ trái sang phải. Ở đây mỗi cột là một khoảng thời gian, ngõ vào giữ ổn định trong khoảng đó. Q ban đầu bằng 0. Bấm vào từng ô của dòng Q (đang để trống) để chọn 0 hoặc 1, rồi bấm Kiểm tra."),
      qPractice(),
      p("<strong>Tóm ý:</strong> để vẽ Q, đọc từng cột: nếu có một ngõ vào bằng 0 thì Q theo lệnh đó; nếu cả hai bằng 1 thì chép Q của cột trước."),

      el("h3", { text: "D. Ví dụ thực tế: chống dội phím" }),
      el("div", { class: "card card-soft-mint", style: { padding: "14px", marginBottom: "10px" } }, [
        el("div", { style: { lineHeight: "1.8" }, html:
          "<strong>Ở đâu?</strong> Phím bấm, nút nhấn và công tắc gạt cơ khí nối vào mạch số (bảng điều khiển, nút của mạch đếm) đều có thể bị dội phím. Flip-flop R'S' được đặt ngay sau công tắc để lọc tín hiệu.<br>" +
          "<strong>Thiếu nó thì hỏng gì?</strong> Bạn gạt công tắc đúng một lần, nhưng bộ đếm phía sau có thể đếm 3 hay 4 lần. Có flip-flop R'S', Q chỉ lên 1 đúng một lần." }),
      ]),
      p("Công tắc cơ khi gạt thường <strong>nảy</strong>: tiếp điểm chạm, bật ra, chạm lại vài lần trong vài phần nghìn giây. Mạch số thấy mỗi lần chạm là một xung, nên một lần gạt có thể bị đếm thành nhiều lần. <strong>Chống dội phím</strong> (switch debouncing) là làm sạch hiện tượng này."),
      p("Gạt công tắc sang vị trí Set. Ngõ vào " + ov("S") + " bị nảy theo dãy 1, 0, 1, 0, 1, 0, 0, 0, còn " + ov("R") + " luôn bằng 1:"),
      bounceDiagram(),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Lần chạm đầu tiên " + ov("S") + " = 0 đặt Q = 1." }),
        el("li", { html: "Mỗi lần nảy lên làm " + ov("S") + " về 1, tức (1, 1): đây là <em>giữ nguyên</em>, nên Q đứng yên ở 1." }),
        el("li", { html: "Các lần chạm lại chỉ là Set thêm một lần nữa khi Q đã bằng 1, không đổi gì." }),
      ]),
      p("Kết quả: Q chỉ có <strong>một</strong> lần chuyển từ 0 lên 1, dù " + ov("S") + " nảy nhiều lần. Để dùng được mạch này, công tắc phải là loại hai vị trí (một tiếp điểm nối " + ov("S") + ", một tiếp điểm nối " + ov("R") + ") để chắc chắn không bao giờ chạm cả hai cùng lúc."),
      p("<strong>Tóm ý:</strong> tính chất “giữ nguyên” biến mạch thành bộ lọc: lần chạm đầu quyết định, các lần nảy sau bị bỏ qua."),
    ),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        warnCard("1. Tưởng " + ov("S") + " = 1 là Set", "Ngõ vào tích cực mức thấp: phải kéo xuống <strong>0</strong> mới có tác dụng. Khi thấy gạch trên (hoặc vòng tròn nhỏ ở ngõ vào trên ký hiệu), đọc là “bằng 0 mới ra lệnh”."),
        warnCard("2. Nhầm trạng thái cấm của NAND và NOR", "Với NAND, trạng thái cấm là Q = " + ov("Q") + " = <strong>1</strong>. Với NOR (bài tập 3), trạng thái cấm là Q = " + ov("Q") + " = <strong>0</strong>. Tự lý luận bằng tính chất của cổng thay vì nhớ máy móc."),
        warnCard("3. Tính Q chỉ từ " + ov("S") + ", " + ov("R"), "Ở hàng (1, 1), chỉ nhìn ngõ vào sẽ không tính được Q. Phải biết trạng thái trước đó (" + QN + ")."),
        warnCard("4. Nghĩ “cấm” nghĩa là mạch hỏng", "Mạch không cháy; ngõ ra vẫn xác định (Q = " + ov("Q") + " = 1), chỉ là sai quy ước “" + ov("Q") + " ngược Q”. Điều nguy hiểm là khi thoát: nếu hai ngõ vào cùng về 1, kết quả không đoán trước được."),
      ]),
    ),
  );

  // ===== 7. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("sr-latch-nand", [
      {
        prompt: "Điểm khác cơ bản giữa mạch tuần tự và mạch tổ hợp là gì?",
        options: [
          { label: "Mạch tuần tự dùng nhiều cổng hơn" },
          { label: "Ngõ ra của mạch tuần tự phụ thuộc cả trạng thái đã lưu" },
          { label: "Mạch tuần tự chỉ dùng cổng NAND" },
          { label: "Mạch tuần tự không có ngõ vào" },
        ],
        answer: 1,
        hint: "“Nhớ” nghĩa là gì với một mạch?",
        explanation: "Mạch tuần tự có bộ nhớ (nhờ hồi tiếp), nên cùng một ngõ vào có thể cho ngõ ra khác nhau tùy trạng thái đã lưu.",
      },
      {
        prompt: "Flip-flop R'S' dùng NAND đang có Q = 1. Đặt " + ov("S") + " = 1, " + ov("R") + " = 1 thì Q bằng?",
        options: [{ label: "0" }, { label: "1" }, { label: "Cấm" }, { label: "Không xác định" }],
        answer: 1,
        hint: "Hàng (1, 1) của bảng chức năng là gì?",
        explanation: "(1, 1) là giữ nguyên, nên Q vẫn bằng 1.",
      },
      {
        prompt: "Muốn xóa Q về 0 thì phải đặt?",
        options: [
          { label: ov("S") + " = 0, " + ov("R") + " = 1" },
          { label: ov("S") + " = 1, " + ov("R") + " = 0" },
          { label: ov("S") + " = 0, " + ov("R") + " = 0" },
          { label: ov("S") + " = 1, " + ov("R") + " = 1" },
        ],
        answer: 1,
        hint: "Ngõ vào tích cực mức thấp, và R là Reset.",
        explanation: ov("R") + " = 0 làm NAND 2 ra " + ov("Q") + " = 1; " + ov("Q") + " = 1 cùng " + ov("S") + " = 1 vào NAND 1 cho Q = 0.",
      },
      {
        prompt: "Vì sao " + ov("S") + " = " + ov("R") + " = 0 bị gọi là trạng thái cấm?",
        options: [
          { label: "Vì cổng NAND bị cháy" },
          { label: "Vì Q và " + ov("Q") + " cùng bằng 1, không còn ngược nhau" },
          { label: "Vì Q và " + ov("Q") + " cùng bằng 0" },
          { label: "Vì mạch dao động mãi" },
        ],
        answer: 1,
        hint: "NAND có một ngõ vào bằng 0 thì ra mấy?",
        explanation: "Cả hai NAND đều có một ngõ vào bằng 0 nên cả hai ra 1. Đáp án “cùng bằng 0” đúng cho mạch dùng NOR, không phải NAND.",
      },
    ]),
  );

  // ===== 8. Bài tập =====
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (dễ): theo dõi Q",
        "Q ban đầu bằng 1. Chuỗi (" + ov("S") + ", " + ov("R") + ") lần lượt là (1, 1), (1, 0), (1, 1), (0, 1), (1, 1). Ghi Q sau mỗi bước.",
        ["Tra bảng chức năng cho từng cặp.", "Với hàng (1, 1), chép lại Q của bước trước."],
        "Q lần lượt là <strong>1, 0, 0, 1, 1</strong>. Bước 1 giữ 1; bước 2 xóa nên 0; bước 3 giữ 0; bước 4 đặt nên 1; bước 5 giữ 1.",
      ),
      exercise(
        "Bài 2 (trung bình): giải thích bằng lời",
        "Hai khoảng thời gian đều có " + ov("S") + " = 1, " + ov("R") + " = 1, nhưng Q một lần bằng 0, một lần bằng 1. Hãy <strong>giải thích bằng lời</strong> vì sao điều này không mâu thuẫn.",
        ["Ở (1, 1), ngõ ra của mỗi NAND còn phụ thuộc vào ngõ nào nữa?", "Giá trị ở ngõ đó đến từ đâu?"],
        "Ở (1, 1), ngõ ra của mỗi cổng chỉ phụ thuộc ngõ hồi tiếp từ cổng kia, tức là phụ thuộc trạng thái trước đó. Vì vậy mạch giữ lại giá trị đã được Đặt hoặc Xóa gần nhất. Ngõ ra phụ thuộc lịch sử, không chỉ ngõ vào hiện tại: đó là đặc trưng của mạch tuần tự, nên không có mâu thuẫn.",
      ),
      exercise(
        "Bài 3 (trung bình): dùng NOR",
        "Một flip-flop dùng hai cổng NOR nối chéo: Q = NOR(R, " + ov("Q") + "), " + ov("Q") + " = NOR(S, Q). Ngõ vào S, R ở đây tích cực <strong>mức cao</strong> (không có gạch trên). Hãy lý luận để lập bảng chức năng cho 4 cặp (S, R).",
        ["Với NOR, chỉ cần một ngõ vào bằng 1 thì ngõ ra bằng 0.", "Xét lần lượt R = 1, rồi S = 1, rồi cả hai bằng 0, rồi cả hai bằng 1."],
        "(S, R) = (0, 0): giữ nguyên. (1, 0): Q = 1, " + ov("Q") + " = 0 (Đặt). (0, 1): Q = 0, " + ov("Q") + " = 1 (Xóa). (1, 1): Q = " + ov("Q") + " = 0 (Cấm).<br>Ví dụ (1, 0): " + ov("Q") + " = NOR(1, Q) = 0; rồi Q = NOR(0, 0) = 1. Chú ý: ở mạch NOR, trạng thái cấm cho Q = " + ov("Q") + " = 0, khác với NAND.",
      ),
      exercise(
        "Bài 4 (khó): chống dội phím",
        "Công tắc gạt sang vị trí Set bị nảy: " + ov("S") + " nhận dãy 0, 1, 0, 1, 0 rồi ổn định ở 0, còn " + ov("R") + " luôn bằng 1. Q ban đầu bằng 0. Q đổi giá trị mấy lần? Giải thích vì sao mạch này được dùng để chống dội phím.",
        ["Lần đầu " + ov("S") + " = 0 làm gì?", "(1, 1) là chế độ nào?"],
        "Q đổi đúng <strong>1 lần</strong> (0 lên 1) ở lần chạm đầu tiên. Mỗi lần nảy lên tạo (1, 1) = giữ nguyên, Q vẫn 1. Mỗi lần chạm lại tạo (0, 1) = Đặt, mà Q đã bằng 1 nên không đổi gì. Vì vậy ngõ ra Q chỉ có một cạnh lên sạch, dù tín hiệu ở ngõ vào nảy nhiều lần.",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Mạch tuần tự có <strong>bộ nhớ</strong> nhờ <strong>hồi tiếp</strong>: ngõ ra phụ thuộc cả ngõ vào hiện tại và trạng thái đã lưu.",
        "Flip-flop R'S' (hai NAND nối chéo) tích cực mức thấp: " + ov("S") + " = 0 đặt Q = 1, " + ov("R") + " = 0 xóa Q = 0, cả hai bằng 1 thì <strong>giữ nguyên</strong>.",
        ov("S") + " = " + ov("R") + " = 0 là <strong>trạng thái cấm</strong> vì Q = " + ov("Q") + " = 1; thả cả hai cùng lúc thì kết quả không đoán trước được.",
        "Cùng ngõ vào có thể cho ngõ ra khác nhau, tùy trạng thái trước: đó là bằng chứng của bộ nhớ. Ứng dụng thực tế: chống dội phím cho công tắc cơ khí.",
        "Bài sau: mạch này đổi trạng thái ngay khi ngõ vào đổi. Làm sao để chỉ cho phép đổi khi ta muốn? Ta sẽ thêm một ngõ cho phép E.",
      ]),
    ),
  );
}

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

function warnCard(title, html) {
  return el("div", { class: "card card-soft-peach" }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html }),
  ]);
}

// ============================================================================
// Widgets and helpers
// ============================================================================

const lampStyle = (on) => ({
  textAlign: "center",
  padding: "10px 14px",
  borderRadius: "12px",
  minWidth: "130px",
  flex: "1 1 130px",
  border: `2px solid ${on ? COLORS.butterDeep : COLORS.border}`,
  background: on ? COLORS.butter : COLORS.surface,
});

// Intuition widget: a plain "doorbell" (follows the button) versus a "reception lamp" (remembers).
function doorbellWidget() {
  const st = { pressed: false, latched: false };
  const host = el("div");
  const card = el("div", { class: "card" }, [host]);

  function draw() {
    const lamp = (title, note, on) =>
      el("div", { style: lampStyle(on) }, [
        el("div", { style: { fontWeight: "700" }, text: title }),
        el("div", { class: "mono", style: { fontSize: "20px", margin: "4px 0" }, text: on ? "SÁNG" : "tắt" }),
        el("div", { class: "small text-2", text: note }),
      ]);
    host.replaceChildren(
      el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", justifyContent: "center" } }, [
        el("button", {
          class: "btn btn-primary btn-sm",
          text: st.pressed ? "Đang nhấn nút (bấm để buông)" : "Đang buông nút (bấm để nhấn)",
          onclick: () => {
            st.pressed = !st.pressed;
            if (st.pressed) st.latched = true;
            draw();
          },
        }),
        el("button", {
          class: "btn btn-outline btn-sm",
          text: "Lễ tân tắt đèn B",
          onclick: () => {
            st.latched = st.pressed;
            draw();
          },
        }),
      ]),
      el("div", { style: { display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "10px" } }, [
        lamp("Đèn A: chuông", "chỉ sáng khi nút đang nhấn", st.pressed),
        lamp("Đèn B: đèn báo của lễ tân", "sáng từ lúc có người nhấn, tới khi bị tắt", st.latched),
      ]),
      el("div", { class: "small text-2", style: { marginTop: "8px", textAlign: "center" }, html: "Lưu ý: đèn B ở đây chỉ là phép ví von. Ở phần sau ta sẽ thấy mạch thật làm việc này bằng hai cổng NAND." }),
    );
  }
  draw();
  return card;
}

// Card that walks through one input combination: numbered reasoning steps, then the result.
function caseCard(title, bg, steps, result) {
  return el("div", { class: "card", style: { padding: "14px", marginBottom: "10px", borderLeft: `6px solid ${bg}` } }, [
    el("div", { style: { fontWeight: "700", marginBottom: "6px" }, html: title }),
    el("ol", { style: { lineHeight: "1.8", margin: "0 0 6px", paddingLeft: "22px" } }, steps.map((s) => el("li", { html: s }))),
    el("div", { style: { padding: "8px 10px", borderRadius: "8px", background: COLORS.surface2 }, html: "<strong>Kết luận:</strong> " + result }),
  ]);
}

// Worked time chain from the outline (8 intervals, Q starts at 0). Q is computed by the simulator.
const CHAIN_SBAR = [1, 0, 1, 1, 1, 0, 1, 1];
const CHAIN_RBAR = [1, 1, 1, 0, 1, 1, 1, 0];
const CHAIN_NOTE = ["giữ", "Đặt", "giữ (nhớ 1)", "Xóa", "giữ (nhớ 0)", "Đặt", "giữ", "Xóa"];

function chainTable() {
  const res = simulateLatch("SRBAR", CHAIN_SBAR.map((s, i) => ({ Sbar: s, Rbar: CHAIN_RBAR[i] })), 0);
  const bitTd = (v, extra = {}) =>
    el("td", { class: "mono", style: { textAlign: "center", background: v === 1 ? COLORS.logic1Bg : COLORS.logic0Bg, ...extra }, text: String(v) });
  const mark = (i) => (i === 2 || i === 4 ? { outline: `2px solid ${COLORS.butterDeep}`, outlineOffset: "-2px" } : {});
  const row = (label, cells, strong) =>
    el("tr", {}, [
      el("th", { style: { textAlign: "left", whiteSpace: "nowrap" }, html: label }),
      ...cells.map((v, i) => bitTd(v, { ...mark(i), fontWeight: strong ? "700" : "400" })),
    ]);
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, [el("th", { text: "Khoảng" }), ...CHAIN_SBAR.map((_, i) => el("th", { style: { textAlign: "center" }, text: String(i + 1) }))])]),
      el("tbody", {}, [
        row(ov("S"), CHAIN_SBAR),
        row(ov("R"), CHAIN_RBAR),
        row("Q", res.map((r) => r.q), true),
        row(ov("Q"), res.map((r) => r.qb), true),
        el("tr", {}, [
          el("th", { style: { textAlign: "left" }, text: "Ghi chú" }),
          ...CHAIN_NOTE.map((t, i) => el("td", { class: "small", style: { textAlign: "center", ...mark(i) }, text: t })),
        ]),
      ]),
    ]),
    el("div", { class: "small text-3", style: { marginTop: "6px" }, text: "Hai cột có viền vàng (3 và 5) có cùng ngõ vào nhưng khác Q." }),
  ]);
}

// "Predict Q" quiz game: current Q + a new input pair, learner picks the next Q.
function predictWidget() {
  const st = { q: 0, qb: 1, sbar: 0, rbar: 1, answered: null, right: 0, total: 0 };
  const host = el("div");
  const card = el("div", { class: "card" }, [host]);

  function nextInput() {
    const r = Math.random();
    const pair = r < 0.4 ? [1, 1] : r < 0.7 ? [0, 1] : [1, 0];
    st.sbar = pair[0];
    st.rbar = pair[1];
    st.answered = null;
  }
  nextInput();

  function explain(sbar, rbar, q) {
    if (sbar === 0) return `Ca a: ${ov("S")} = 0 nên NAND 1 ra Q = 1 (Đặt).`;
    if (rbar === 0) return `Ca b: ${ov("R")} = 0 nên NAND 2 ra ${ov("Q")} = 1, kéo Q về 0 (Xóa).`;
    return `Ca c: (1, 1) là giữ nguyên, nên Q vẫn là ${q}, như trước khi ngõ vào đổi.`;
  }

  function answer(guess) {
    const r = nandLatchSettle(st.sbar, st.rbar, st.q, st.qb);
    st.answered = { guess, truth: r, prevQ: st.q, sbar: st.sbar, rbar: st.rbar };
    st.total += 1;
    if (guess === r.q) st.right += 1;
    st.q = r.q;
    st.qb = r.qb;
    draw();
  }

  function draw() {
    const a = st.answered;
    const showSbar = a ? a.sbar : st.sbar;
    const showRbar = a ? a.rbar : st.rbar;
    const shownQ = a ? a.prevQ : st.q;
    const children = [
      el("div", { class: "mono", style: { fontSize: "16px", lineHeight: "2", textAlign: "center" }, html:
        `Q hiện tại = <strong>${shownQ}</strong> &nbsp;|&nbsp; ngõ vào mới: ${ov("S")} = <strong>${showSbar}</strong>, ${ov("R")} = <strong>${showRbar}</strong>` }),
    ];
    if (!a) {
      children.push(
        el("div", { class: "row", style: { gap: "8px", justifyContent: "center", flexWrap: "wrap" } }, [
          el("span", { class: "small text-2", text: "Q sau khi ngõ vào đổi là:" }),
          el("button", { class: "btn btn-outline btn-sm", text: "Q = 0", onclick: () => answer(0) }),
          el("button", { class: "btn btn-outline btn-sm", text: "Q = 1", onclick: () => answer(1) }),
        ]),
      );
    } else {
      const ok = a.guess === a.truth.q;
      children.push(
        el("div", { style: { marginTop: "8px", padding: "8px 10px", borderRadius: "8px", background: ok ? COLORS.successBg : COLORS.errorBg }, html:
          `<strong>${ok ? "Đúng." : "Chưa đúng."}</strong> Q sau khi đổi = <strong>${a.truth.q}</strong>, ${ov("Q")} = ${a.truth.qb}. ` + explain(a.sbar, a.rbar, a.prevQ) }),
        el("div", { class: "row", style: { justifyContent: "center", marginTop: "8px" } }, [
          el("button", { class: "btn btn-primary btn-sm", text: "Câu tiếp", onclick: () => { nextInput(); draw(); } }),
        ]),
      );
    }
    children.push(el("div", { class: "small text-2", style: { textAlign: "center", marginTop: "8px" }, text: `Điểm: ${st.right} / ${st.total}` }));
    host.replaceChildren(...children);
  }
  draw();
  return card;
}

// Fill-in timing diagram: learner draws Q for 8 intervals.
const PRACTICE_SBAR = [1, 0, 1, 1, 0, 1, 1, 1];
const PRACTICE_RBAR = [1, 1, 1, 0, 1, 1, 0, 1];

function qPractice() {
  const slots = PRACTICE_SBAR.map((s, i) => ({ Sbar: s, Rbar: PRACTICE_RBAR[i] }));
  const answer = simulateLatch("SRBAR", slots, 0).map((r) => r.q);
  return timingPractice({
    signals: [
      { name: "S", bar: true, kind: "bit", values: PRACTICE_SBAR },
      { name: "R", bar: true, kind: "bit", values: PRACTICE_RBAR },
      { name: "Q", kind: "bit", role: "output", values: [] },
    ],
    target: 2,
    answer,
    mode: "slot",
    edge: "none",
    labels: PRACTICE_SBAR.map((_, i) => String(i + 1)),
  });
}

// Bouncing switch on the Set side: S-bar bounces, the latch output makes a single clean edge.
function bounceDiagram() {
  const sbar = [1, 0, 1, 0, 1, 0, 0, 0];
  const rbar = [1, 1, 1, 1, 1, 1, 1, 1];
  const res = simulateLatch("SRBAR", sbar.map((s, i) => ({ Sbar: s, Rbar: rbar[i] })), 0);
  return el("div", { class: "card" }, [
    timingDiagram({
      signals: [
        { name: "S", bar: true, kind: "bit", values: sbar },
        { name: "R", bar: true, kind: "bit", values: rbar },
        { name: "Q", kind: "bit", role: "output", values: res.map((r) => r.q) },
      ],
      mode: "slot",
      edge: "none",
      labels: sbar.map((_, i) => String(i + 1)),
      showValues: true,
      width: 560,
    }),
    el("div", { class: "small text-3", style: { marginTop: "6px" }, html: "Q ban đầu bằng 0. Dù " + ov("S") + " nảy nhiều lần, Q chỉ lên 1 một lần và ở yên." }),
  ]);
}
