// Lesson 31: Mạch cộng bán phần (Half Adder) — cộng 1 bit với 1 bit: S = X ⊕ Y, C_O = X·Y.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { halfAdderWidget } from "../utils/adders.js";

const CO = "C<sub>O</sub>";
const XOR = "⊕";

export default {
  id: "half-adder",
  order: 31,
  title: "Mạch cộng bán phần (Half Adder)",
  subtitle: "Cộng hai bit, cho ra bit tổng S và bit số nhớ ra — chỉ cần một cổng XOR và một cổng AND.",
  objective:
    "Lập bảng chân trị cho phép cộng 1 bit với 1 bit; rút ra S = X ⊕ Y và số nhớ ra CO = XY; vẽ và mô phỏng mạch; giải thích vì sao mạch cộng bán phần không đủ để cộng nhiều bit.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      p("Sau bài này, bạn sẽ làm được những việc sau:"),
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Lập</strong> bảng chân trị cho phép cộng một bit với một bit." }),
        el("li", { html: "<strong>Rút ra</strong> biểu thức <span class='mono'>S = X " + XOR + " Y</span> và <span class='mono'>" + CO + " = X·Y</span> từ bảng chân trị." }),
        el("li", { html: "<strong>Vẽ</strong> và <strong>mô phỏng</strong> mạch cộng bán phần bằng một cổng XOR và một cổng AND." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao mạch cộng bán phần chưa đủ để cộng hai số nhiều bit." }),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Cần nắm trước: " }),
        el("span", { html: "cách cộng nhị phân theo cột có số nhớ (bài trước), cổng AND và XOR, và quy trình thiết kế mạch tổ hợp: bảng chân trị → biểu thức → sơ đồ cổng." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: cột đầu tiên của phép cộng",
      p(
        "Bạn đã cộng nhị phân bằng tay: đi từ cột phải sang cột trái, mỗi cột ghi một chữ số và đôi khi nhớ 1 sang cột kế. Bây giờ ta hỏi một câu khác: <strong>làm sao để một mạch điện tự làm việc đó?</strong> Mạch điện không có bút để ghi và không có trí nhớ để nhớ — nó chỉ có các cổng logic."
      ),
      p(
        "Hãy nhìn riêng <strong>cột phải nhất (cột 0)</strong>. Ở đây chưa có cột nào bên phải đưa số nhớ sang, nên cột chỉ có <strong>đúng hai bit</strong> cần cộng. Với hai bit này, người cộng tay luôn phải trả lời hai câu hỏi:"
      ),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
          el("strong", { text: "Câu hỏi 1: ghi mấy? " }),
          el("span", { html: "Chữ số đặt xuống ngay dưới cột này. Ta gọi nó là <strong>bit tổng</strong>." }),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { text: "Câu hỏi 2: nhớ mấy? " }),
          el("span", { html: "Chữ số đưa sang cột bên trái. Ta gọi nó là <strong>bit nhớ</strong>." }),
        ]),
      ]),
      p(
        "Vì có <em>hai câu hỏi</em> nên mạch cần <strong>hai ngõ ra</strong>: một ngõ cho bit ghi, một ngõ cho bit nhớ. Và vì cột chỉ có hai bit nên mạch có <strong>hai ngõ vào</strong>. Ta có thể coi mạch là một “hộp đen” 2 vào, 2 ra:"
      ),
      blackBoxDiagram(),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Ý chính: " }),
        el("span", { html: "mạch cộng cột đầu tiên là một <em>mạch tổ hợp</em> (ngõ ra chỉ phụ thuộc ngõ vào hiện tại) với 2 ngõ vào và 2 ngõ ra. Nhiệm vụ của ta: tìm xem bên trong hộp cần những cổng nào." }),
      ]),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: mạch cộng bán phần",
      p(
        "<strong>Mạch cộng bán phần</strong> (<em>half adder</em>, viết tắt <strong>HA</strong>) là mạch tổ hợp cộng <strong>một bit với một bit</strong>. Tên “bán phần” (một nửa) vì nó chỉ làm được <em>một nửa</em> công việc của một cột: nó không có chỗ nhận số nhớ từ cột bên phải. Mạch có thêm ngõ nhận số nhớ vào (mạch cộng toàn phần) sẽ học ở bài sau."
      ),
      el("h3", { text: "Tên các tín hiệu" }),
      el("div", { class: "card", style: { overflowX: "auto", padding: "0" } }, [
        el("table", { class: "tbl tbl-bordered", style: { width: "100%", fontSize: "14px" } }, [
          el("thead", {}, [el("tr", {}, ["Ký hiệu", "Loại", "Ý nghĩa"].map((h) => el("th", { text: h })))]),
          el("tbody", {}, [
            nameRow("X, Y", "ngõ vào", "hai bit cần cộng (mỗi bit là 0 hoặc 1)."),
            nameRow("S", "ngõ ra", "<strong>bit tổng</strong> (<em>sum</em>): chữ số được <em>ghi</em> xuống cột."),
            nameRow(CO, "ngõ ra", "<strong>số nhớ ra</strong> (<em>carry out</em>): chữ số được <em>nhớ</em> sang cột bên trái. Chữ O là “out” (ra)."),
          ]),
        ]),
      ]),
      p(
        "Phép cộng mà mạch thực hiện viết là <span class='mono'>" + CO + " S = X + Y</span>. Ở đây <span class='mono'>" + CO + " S</span> <em>không phải</em> phép nhân: nó là một <strong>số nhị phân 2 bit</strong>, trong đó " + CO + " là chữ số bên trái (bit cao) và S là chữ số bên phải (bit thấp). Ví dụ <span class='mono'>1 + 1 = 10<sub>2</sub></span> nên " + CO + " = 1 và S = 0."
      ),
      el("h3", { text: "Bảng chân trị" }),
      p(
        "<strong>Bảng chân trị</strong> (<em>truth table</em>) liệt kê mọi tổ hợp ngõ vào và ngõ ra tương ứng. Hai bit X, Y chỉ có 2² = 4 tổ hợp, nên ta cộng thử cả 4 trường hợp:"
      ),
      halfAdderTable(),
      el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "đọc cột “" + CO + " S” ngược thành “S " + CO + "”. Khi cộng 1 + 1 = 10<sub>2</sub>, chữ số <em>trái</em> (1) là số nhớ " + CO + ", chữ số <em>phải</em> (0) là bit tổng S. Nếu đọc ngược, bạn sẽ có S = 1 và " + CO + " = 0 — sai." }),
      ]),
      exampleCard("Ví dụ minh hoạ 1: đọc bảng chân trị theo chiều ngược", {
        given: "Một mạch cộng bán phần cho ra số 2 bit " + CO + " S = <span class='mono'>01<sub>2</sub></span>. Hỏi cặp (X, Y) nào có thể đã được đưa vào?",
        steps: [
          ["Tách số 2 bit: chữ số trái là " + CO + " = 0, chữ số phải là S = 1.", "Theo quy ước ở trên, " + CO + " là bit cao (bên trái), S là bit thấp (bên phải)."],
          ["Tìm trong cột “" + CO + " S” của bảng các hàng bằng 01: đó là hàng (X, Y) = (0, 1) và hàng (X, Y) = (1, 0).", "Bảng chân trị liệt kê mọi tổ hợp ngõ vào, nên mọi cặp tạo ra kết quả này đều nằm trong bảng."],
          ["Thử lại từng cặp bằng phép cộng: 0 + 1 = 1 = 01<sub>2</sub> và 1 + 0 = 1 = 01<sub>2</sub>.", "Hai phép cộng đều cho đúng số 2 bit đã cho."],
        ],
        result: "Có <strong>hai</strong> cặp: (X, Y) = (0, 1) hoặc (1, 0). Chỉ nhìn kết quả thì không biết cặp nào.",
        check: "Cặp (0, 0) cho 00 và cặp (1, 1) cho 10, đều khác 01 nên bị loại. Thử cả 4 hàng đều khớp bảng.",
        mistake: "Kết luận “chắc chắn là (0, 1)” là sai: phép cộng giao hoán nên hai hàng giữa cho cùng kết quả. Riêng " + CO + " = 1 thì chỉ có một cặp duy nhất là (1, 1).",
      }),
      el("h3", { text: "Từ bảng chân trị đến biểu thức" }),
      p("Ta dùng đúng quy trình thiết kế mạch tổ hợp đã học: nhìn từng cột ngõ ra, tìm các hàng bằng 1, rồi viết biểu thức."),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-mint", style: { padding: "14px" } }, [
          el("h3", { text: "Cột S", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "S = 1 ở hai hàng: (X, Y) = (0, 1) và (1, 0). Mỗi hàng cho một số hạng AND, rồi OR lại:" }),
          el("div", { class: "mono", style: { textAlign: "center", lineHeight: "2" }, html: "S = " + ov("X") + "Y + X" + ov("Y") }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "Biểu thức này đúng bằng định nghĩa của cổng XOR (bài 14): S = 1 khi <em>đúng một</em> trong hai ngõ vào bằng 1. Vậy <strong>S = X " + XOR + " Y</strong>." }),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "14px" } }, [
          el("h3", { html: "Cột " + CO, style: { marginTop: 0 } }),
          el("p", { class: "small", html: CO + " = 1 chỉ ở <em>một</em> hàng: (X, Y) = (1, 1). Hàng đó cho một số hạng duy nhất:" }),
          el("div", { class: "mono", style: { textAlign: "center", lineHeight: "2" }, html: CO + " = X·Y" }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "Đây chính là cổng AND: chỉ khi <em>cả hai</em> bit là 1 thì cột mới “đầy” và phải nhớ 1 sang trái. Vậy <strong>" + CO + " = X·Y</strong>." }),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 2: dùng đúng quy trình cho một cột ngõ ra khác", {
        given: "Giả sử có cột ngõ ra T với T = 1 ở hai hàng (X, Y) = (0, 0) và (1, 1), còn lại T = 0. Hãy viết biểu thức của T theo cùng quy trình đã dùng cho S.",
        steps: [
          ["Hàng (0, 0) cho số hạng AND có mỗi biến “đúng giá trị” của hàng: " + ov("X") + "·" + ov("Y") + " (cả hai bằng 0 nên phải đảo).", "Số hạng AND chỉ bằng 1 đúng ở hàng đó: mỗi biến bằng 0 được lấy phủ định để thành 1."],
          ["Hàng (1, 1) cho số hạng X·Y.", "Cả hai biến bằng 1 nên giữ nguyên, không đảo."],
          ["OR hai số hạng lại: T = " + ov("X") + ov("Y") + " + XY.", "T = 1 khi một trong các hàng có T = 1, nên các số hạng được nối bằng OR."],
        ],
        result: "T = " + ov("X") + ov("Y") + " + XY.",
        check: "Thử cả 4 hàng: (0, 0) cho 1, (0, 1) cho 0, (1, 0) cho 0, (1, 1) cho 1, khớp với cột T. T luôn ngược với S: T bằng 1 khi X và Y <em>giống nhau</em>, nên T là cổng XNOR.",
        mistake: "Quên đảo ở hàng (0, 0) và viết X·Y cho cả hai hàng là sai: số hạng X·Y cho 0 tại (0, 0), mất một hàng có T = 1.",
      }),
      el("div", { class: "card", style: { padding: "14px", marginTop: "10px" } }, [
        el("div", { style: { fontWeight: "700", marginBottom: "6px" }, text: "Dòng tín hiệu đi qua mạch" }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "Bit X và bit Y đi vào mạch; mỗi bit được <strong>chia thành hai nhánh</strong> (một nhánh cho mỗi cổng)." }),
          el("li", { html: "Nhánh thứ nhất vào cổng <strong>XOR</strong>; ngõ ra XOR chính là bit tổng S." }),
          el("li", { html: "Nhánh thứ hai vào cổng <strong>AND</strong>; ngõ ra AND chính là số nhớ " + CO + "." }),
        ]),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "Hai cổng làm việc <em>song song</em> trên cùng hai bit vào, nên mạch chỉ cần hai cổng." }),
      ]),
      exampleCard("Ví dụ minh hoạ 3: theo dõi tín hiệu với X = 1, Y = 0", {
        given: "Đưa X = 1 và Y = 0 vào mạch cộng bán phần. Cho biết giá trị trên từng nhánh và ở hai ngõ ra.",
        steps: [
          ["Mỗi bit chia thành hai nhánh mang cùng giá trị: nhánh XOR nhận (1, 0), nhánh AND nhận (1, 0).", "Một dây có thể nối tới nhiều cổng và luôn mang cùng một mức logic."],
          ["Cổng XOR: S = 1 " + XOR + " 0 = 1.", "XOR cho 1 khi hai ngõ vào khác nhau, mà 1 khác 0."],
          ["Cổng AND: " + CO + " = 1·0 = 0.", "AND chỉ cho 1 khi cả hai ngõ vào bằng 1; ở đây Y = 0 nên ngõ ra bằng 0."],
        ],
        result: "S = 1, " + CO + " = 0, tức " + CO + " S = <span class='mono'>01<sub>2</sub></span>.",
        check: "Cộng thật: 1 + 0 = 1 = 01<sub>2</sub>, khớp. Hàng (1, 0) của bảng chân trị cũng ghi S = 1, " + CO + " = 0; thử cả 4 tổ hợp đều khớp bảng.",
        mistake: "Thấy X = 1 rồi cho " + CO + " = 1 là sai. Số nhớ cần <em>cả hai</em> bit bằng 1; chỉ một bit bằng 1 thì cột vẫn còn chỗ.",
      }),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Tóm ý: " }),
        el("span", { html: "mạch cộng bán phần có 2 vào (X, Y), 2 ra (S, " + CO + "); <span class='mono'>S = X " + XOR + " Y</span> và <span class='mono'>" + CO + " = X·Y</span>." }),
      ]),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("h3", { text: "Ví dụ 1: đi qua cả 4 hàng của bảng chân trị bằng phép cộng thật", style: { marginTop: 0 } }),
        el("p", { class: "small text-2", html: "<strong>Đầu vào:</strong> bốn cặp bit (X, Y). <strong>Cách làm:</strong> cộng hai bit như ở bài trước, viết kết quả thành số 2 bit " + CO + " S, rồi đọc ra S và " + CO + "." }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>X = 0, Y = 0:</strong> 0 + 0 = 0 = <span class='mono'>00<sub>2</sub></span> ⇒ S = 0, " + CO + " = 0. Cột chưa có gì để nhớ." }),
          el("li", { html: "<strong>X = 0, Y = 1:</strong> 0 + 1 = 1 = <span class='mono'>01<sub>2</sub></span> ⇒ S = 1, " + CO + " = 0. Một chữ số 1 vừa khít trong cột." }),
          el("li", { html: "<strong>X = 1, Y = 0:</strong> 1 + 0 = 1 = <span class='mono'>01<sub>2</sub></span> ⇒ S = 1, " + CO + " = 0. Giống hàng trên vì phép cộng không phụ thuộc thứ tự." }),
          el("li", { html: "<strong>X = 1, Y = 1:</strong> 1 + 1 = hai = <span class='mono'>10<sub>2</sub></span> ⇒ S = 0, " + CO + " = 1. Cột chỉ chứa được một chữ số, nên ghi 0 và nhớ 1 sang trái." }),
        ]),
        el("p", { class: "small", style: { margin: "10px 0 0" }, html: "<strong>Vì sao đúng?</strong> Đối chiếu với biểu thức: hàng 4 cho S = 1 " + XOR + " 1 = 0 và " + CO + " = 1·1 = 1. Hai hàng giữa cho S = 0 " + XOR + " 1 = 1 và " + CO + " = 0·1 = 0. Hàng đầu cho 0 và 0. Tất cả khớp với phép cộng." }),
      ]),
      el("div", { class: "card card-soft-sky", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 2: nối với phép cộng 0101 + 0011 ở bài trước", style: { marginTop: 0 } }),
        el("p", { class: "small text-2", html: "<strong>Đầu vào:</strong> cột 0 (cột phải nhất) của <span class='mono'>0101 + 0011</span> (tức 5 + 3)." }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "Lấy bit 0 của từng số: số thứ nhất <span class='mono'>010<strong>1</strong></span> cho X = 1; số thứ hai <span class='mono'>001<strong>1</strong></span> cho Y = 1." }),
          el("li", { html: "Đưa vào mạch cộng bán phần: S = X " + XOR + " Y = 1 " + XOR + " 1 = <strong>0</strong>; " + CO + " = X·Y = 1·1 = <strong>1</strong>." }),
          el("li", { html: "Đọc kết quả: bit 0 của tổng là 0 (ghi 0), và số nhớ 1 được đưa sang cột 1." }),
        ]),
        el("p", { class: "small", style: { margin: "10px 0 0" }, html: "<strong>Kiểm tra:</strong> khi cộng tay ở bài trước, cột 0 cũng cho “1 + 1 = 10 → ghi 0, nhớ 1”. Mạch và tay cho cùng kết quả, vì mạch chỉ là cách làm phép tính cột đó bằng cổng logic." }),
      ]),
      el("div", { class: "card card-soft-sky", style: { padding: "14px", marginTop: "10px" } }, [
        el("strong", { text: "Ví dụ thực tế: mạch “cộng thêm 1” của một bộ đếm" }),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "Một <strong>bộ đếm</strong> (counter) cứ mỗi nhịp lại tăng giá trị của nó thêm 1. Ví dụ bộ đếm địa chỉ lệnh trong CPU, hay bộ đếm giây của đồng hồ số. Phần “tăng thêm 1” này là một phép cộng, và cộng với số 1 thì mỗi cột chỉ có <em>hai</em> bit: bit của số đang đếm và số nhớ từ cột bên phải." }),
          el("li", { html: "Vậy mỗi cột chỉ cần một mạch cộng bán phần. Ví dụ " + "<span class='mono'>0111 + 1</span>: cột 0 có 1 + 1 nên S = 0, " + CO + " = 1. Số nhớ đó đi vào cột 1 (1 + 1) và lại nhớ sang trái. Cuối cùng ta có <span class='mono'>1000</span>." }),
          el("li", { html: "<strong>Nếu thiếu HA:</strong> bộ đếm không thể tự cộng thêm 1 và không đổi được từ 0111 sang 1000." }),
          el("li", { html: "Chú ý: ở đây một số hạng chỉ là 1 nên HA đủ dùng. Muốn cộng hai số bất kỳ thì cột 1 trở đi có ba bit, cần mạch ở bài sau." }),
        ]),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "<strong>Hãy thử:</strong> ở Thí nghiệm 2 bên dưới, bấm Y = 1 rồi đổi X. Bạn sẽ thấy S luôn ngược với X, còn số nhớ ra bằng đúng X." }),
      ]),
      el("div", { class: "card", style: { padding: "14px", marginTop: "10px" } }, [
        el("div", { style: { fontWeight: "700", marginBottom: "4px" }, text: "Tự thử" }),
        el("p", { class: "small", style: { margin: 0 }, html: "Hãy lấy cột 0 của <span class='mono'>0110 + 0111</span>. Dự đoán X, Y, rồi S và " + CO + " <em>trước khi</em> mở đáp án." }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", color: COLORS.text2, fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Bit 0 của <span class='mono'>0110</span> là 0 nên X = 0; bit 0 của <span class='mono'>0111</span> là 1 nên Y = 1. Khi đó S = 0 " + XOR + " 1 = <strong>1</strong> và " + CO + " = 0·1 = <strong>0</strong>. Cột 0 ghi 1, không nhớ gì sang cột 1." }),
        ]),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Tóm ý: " }),
        el("span", { html: "mạch cộng bán phần cho đúng bit ghi và bit nhớ của cột đầu tiên; nó chỉ lặp lại phép cộng tay bằng cổng logic." }),
      ]),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác",
      p("Ba thí nghiệm nhỏ. Hãy <strong>dự đoán trước</strong>, rồi mới kiểm tra."),

      el("h3", { html: "Thí nghiệm 1: dự đoán S và " + CO }),
      p("Chọn X và Y, chọn dự đoán của bạn cho S và " + CO + ", rồi bấm “Kiểm tra”. Hàng tương ứng của bảng chân trị chỉ hiện đáp án sau khi bạn kiểm tra."),
      predictWidget(),

      el("h3", { text: "Thí nghiệm 2: tín hiệu chạy trong mạch", style: { marginTop: "18px" } }),
      p("Dây <strong style='color:" + COLORS.peachDeep + "'>màu cam</strong> mang mức 1, dây <strong style='color:" + COLORS.skyDeep + "'>màu xanh</strong> mang mức 0. Bấm X hoặc Y và theo dõi: mỗi bit chia thành hai nhánh, một nhánh vào XOR (cho S), một nhánh vào AND (cho số nhớ)."),
      halfAdderWidget(),
      el("p", { class: "small text-2", style: { marginTop: "6px" }, html: "Trong sơ đồ này, ngõ ra phía dưới ghi gọn là <strong>C</strong>; đó chính là số nhớ ra " + CO + " của bài học. <strong>Thử:</strong> tìm tổ hợp X, Y làm dây ra của cổng AND sáng cam. Có bao nhiêu tổ hợp như vậy?" }),

      el("h3", { text: "Thí nghiệm 3: hai mạch cộng bán phần có cộng nổi hai số 2 bit không?", style: { marginTop: "18px" } }),
      p("Ta thử cộng A = A₁A₀ với B = B₁B₀. Cách làm “tự nhiên”: dùng <strong>HA₀</strong> cho cột 0 (A₀ + B₀) và <strong>HA₁</strong> cho cột 1 (A₁ + B₁). Hãy bấm các bit và <strong>tìm những tổ hợp làm mạch cho kết quả sai</strong>. Bạn có thấy điểm chung của chúng không?"),
      twoHalfAddersWidget(),
      el("details", { style: { marginTop: "8px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", color: COLORS.text2, fontWeight: "600" }, text: "Điểm chung của các tổ hợp sai" }),
        el("div", { class: "small", style: { padding: "6px 0 0 12px", lineHeight: "1.8" }, html: "Mạch chỉ sai khi <strong>HA₀ cho " + CO + " = 1</strong> (tức A₀ = B₀ = 1). Khi đó cột 1 thật sự phải cộng <em>ba</em> bit: A₁, B₁ và số nhớ từ cột 0. Nhưng HA₁ chỉ có hai ngõ vào, nên số nhớ của HA₀ không có chỗ để đi vào — nó bị bỏ rơi. Mạch “đúng” trong các trường hợp còn lại chỉ vì chưa có số nhớ nào cần chuyển." }),
      ]),
      exampleCard("Ví dụ minh hoạ 4: hai mạch cộng bán phần khi có và khi không có số nhớ", {
        given: "Cộng A = <span class='mono'>10<sub>2</sub></span> (2) với B = <span class='mono'>01<sub>2</sub></span> (1), rồi A = <span class='mono'>11<sub>2</sub></span> (3) với B = <span class='mono'>01<sub>2</sub></span> (1), bằng HA₀ (cột 0) và HA₁ (cột 1). Ghép kết quả thành số 3 bit (" + CO + " của HA₁, S₁, S₀).",
        steps: [
          ["Trường hợp 1: HA₀ nhận (A₀, B₀) = (0, 1) cho S₀ = 1, " + CO + " = 0. HA₁ nhận (A₁, B₁) = (1, 0) cho S₁ = 1, " + CO + " = 0. Ghép: <span class='mono'>011</span>.", "Mỗi HA tính đúng phép cộng hai bit của cột nó."],
          ["Trường hợp 2: HA₀ nhận (1, 1) cho S₀ = 0, " + CO + " = 1. HA₁ nhận (A₁, B₁) = (1, 0) cho S₁ = 1, " + CO + " = 0. Ghép: <span class='mono'>010</span>.", "Ngõ " + CO + " của HA₀ không nối vào đâu cả, vì HA₁ không có ngõ nhận số nhớ."],
          ["Đối chiếu với phép cộng thật: 2 + 1 = 3 = <span class='mono'>011<sub>2</sub></span> và 3 + 1 = 4 = <span class='mono'>100<sub>2</sub></span>.", "Đổi về thập phân và nhị phân 3 bit là cách kiểm độc lập với mạch."],
        ],
        result: "Trường hợp 1 đúng (<span class='mono'>011</span>). Trường hợp 2 sai: mạch cho <span class='mono'>010</span> = 2 trong khi đáp án là <span class='mono'>100</span> = 4.",
        check: "Trường hợp 2 thiếu đúng 2 (= 4 − 2): số nhớ 1 từ cột 0 có trọng số 2, bị bỏ rơi nên cột 1 thiếu một đơn vị 2. Thử cả 16 cặp (A, B): mạch sai ở đúng 4 cặp, và cả 4 đều có A₀ = B₀ = 1.",
        mistake: "Thấy trường hợp 1 đúng rồi kết luận “ghép hai HA là đủ” là sai: mạch chỉ đúng khi HA₀ không tạo số nhớ.",
      }),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Tóm ý: " }),
        el("span", { html: "mạch cộng bán phần đúng cho cột đầu tiên, nhưng khi có số nhớ từ cột bên phải thì nó không có ngõ để nhận. Đó là giới hạn chính của nó." }),
      ]),
    ),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❶ Nhầm S với cổng OR", style: { marginTop: 0 } }),
          el("p", { html: "OR cho 1 ở cả hàng 1 + 1, nhưng 1 + 1 = 10<sub>2</sub> nên bit ghi phải là <strong>0</strong>. Cần cổng XOR: cho 1 khi hai bit <em>khác nhau</em>." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { html: "❷ Đọc “" + CO + " S” ngược", style: { marginTop: 0 } }),
          el("p", { html: CO + " là bit <em>cao</em> (bên trái), S là bit <em>thấp</em> (bên phải). Với 1 + 1 = 10<sub>2</sub>: " + CO + " = 1, S = 0 — không phải ngược lại." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❸ Tưởng nối nhiều HA là cộng được nhiều bit", style: { marginTop: 0 } }),
          el("p", { html: "HA không có ngõ nhận số nhớ vào. Từ cột 1 trở đi mỗi cột có <strong>ba</strong> bit cần cộng, nên ghép HA không đủ (xem thí nghiệm 3)." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❹ Nhầm số nhớ ra với số nhớ vào", style: { marginTop: 0 } }),
          el("p", { html: CO + " là số nhớ mà cột này <em>đưa ra</em> cho cột bên trái. HA không nhận số nhớ từ cột bên phải, nên chỉ dùng cho cột thấp nhất (cột 0)." }),
        ]),
      ]),
    ),
  );

  // ===== 7. Quiz =====
  container.appendChild(
    quizSection("half-adder", [
      {
        prompt: "Mạch cộng bán phần có mấy ngõ vào?",
        options: [{ label: "1" }, { label: "2" }, { label: "3" }, { label: "4" }],
        answer: 1,
        hint: "Hãy đếm xem cột đầu tiên có bao nhiêu bit cần cộng.",
        explanation: "Chỉ có X và Y. Mạch không có ngõ nhận số nhớ vào, vì cột 0 chưa có số nhớ nào từ bên phải.",
      },
      {
        prompt: "X = 1 và Y = 1. Giá trị của S và " + CO + " là?",
        options: [
          { label: "S = 1, " + CO + " = 0" },
          { label: "S = 0, " + CO + " = 1" },
          { label: "S = 1, " + CO + " = 1" },
          { label: "S = 0, " + CO + " = 0" },
        ],
        answer: 1,
        hint: "Cộng 1 + 1 rồi viết kết quả thành số 2 bit " + CO + " S.",
        explanation: "1 + 1 = hai = 10<sub>2</sub>. Chữ số trái là " + CO + " = 1, chữ số phải là S = 0. Kiểm tra bằng biểu thức: S = 1 " + XOR + " 1 = 0; " + CO + " = 1·1 = 1.",
      },
      {
        prompt: "Cổng logic nào tạo ra bit tổng S?",
        options: [{ label: "AND" }, { label: "OR" }, { label: "XOR" }, { label: "XNOR" }],
        answer: 2,
        hint: "S = 1 khi đúng một ngõ vào bằng 1.",
        explanation: "S = " + ov("X") + "Y + X" + ov("Y") + " = X " + XOR + " Y. XOR cho 1 khi hai ngõ vào khác nhau; XNOR thì ngược lại.",
      },
      {
        prompt: "Vì sao không dùng cổng OR để tạo bit tổng S?",
        options: [
          { label: "OR cho 1 ở hàng 1 + 1, nhưng 1 + 1 phải ghi 0" },
          { label: "OR chậm hơn XOR" },
          { label: "OR có 3 ngõ vào" },
          { label: "OR cho 0 ở hàng 0 + 1" },
        ],
        answer: 0,
        hint: "So sánh cột ngõ ra của OR với cột S ở từng hàng, nhất là hàng X = Y = 1.",
        explanation: "OR giống S ở ba hàng đầu nhưng cho 1 ở hàng X = Y = 1, trong khi bit ghi đúng là 0 (vì 1 + 1 = 10<sub>2</sub>). Các lý do còn lại không đúng: OR cũng có hai ngõ vào, và OR vẫn cho 1 ở hàng 0 + 1 (giống S).",
      },
    ]),
  );

  // ===== 8. Bài tập tự luyện =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (cơ bản): điền bảng chân trị",
        "Bảng dưới đây cho X, Y và cột " + CO + "; cột S và cột “" + CO + " S” bị che. Hãy điền hai cột còn thiếu.<br>" +
          maskedTable(),
        [
          "Với mỗi hàng, cộng X + Y rồi viết kết quả thành số nhị phân 2 bit.",
          "S là chữ số bên phải của kết quả 2 bit.",
        ],
        "Cột “" + CO + " S”: 00, 01, 01, 10. Cột S: 0, 1, 1, 0. Cột S trùng với bảng của cổng XOR, cột " + CO + " trùng với bảng của cổng AND.",
      ),
      exercise(
        "Bài 2 (cơ bản): dùng HA cho một cột của phép cộng",
        "Dùng mạch cộng bán phần để tính cột 0 của phép cộng <span class='mono'>1011 + 0110</span>. Ghi rõ X, Y, S, " + CO + ".",
        ["Cột 0 là cột phải nhất. Lấy bit phải nhất của mỗi số."],
        "X = 1 (bit 0 của 1011), Y = 0 (bit 0 của 0110). S = 1 " + XOR + " 0 = <strong>1</strong>, " + CO + " = 1·0 = <strong>0</strong>. Cột 0 ghi 1 và không nhớ sang cột 1.",
      ),
      exercise(
        "Bài 3 (khó hơn): chỉ dùng cổng NAND",
        "Hãy viết " + CO + " và S chỉ bằng cổng NAND. Cần ít nhất bao nhiêu cổng NAND nếu dùng chung được các cổng?",
        [
          CO + " = X·Y là phủ định của NAND(X, Y). Làm sao tạo một cổng NOT từ một cổng NAND? (nối hai ngõ vào của NAND với nhau).",
          "XOR bằng 4 cổng NAND: đặt N1 = NAND(X, Y), rồi tạo thêm NAND(X, N1) và NAND(Y, N1), cuối cùng NAND hai kết quả đó với nhau.",
        ],
        "N1 = NAND(X, Y); N2 = NAND(X, N1); N3 = NAND(Y, N1); <strong>S = NAND(N2, N3)</strong> (đây là XOR, dùng 4 NAND); <strong>" + CO + " = NAND(N1, N1)</strong> = phủ định của N1 = X·Y (thêm 1 NAND làm cổng NOT, dùng chung N1). Tổng cộng <strong>5 cổng NAND</strong>. Có thể kiểm tra từng tổ hợp: với X = Y = 1: N1 = 0, N2 = N3 = 1, S = 0, " + CO + " = 1. ✔",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Muốn cộng hai số 2 bit <span class='mono'>A₁A₀ + B₁B₀</span>, dùng hai mạch cộng bán phần có đủ không? Vì sao?",
        [
          "Cột 1 phải cộng bao nhiêu bit?",
          "Mạch cộng bán phần có chỗ nào để nhận số nhớ từ cột 0 không?",
        ],
        "<strong>Không đủ.</strong> Cột 0 chỉ có hai bit (A₀, B₀) nên HA cộng được. Nhưng cột 1 phải cộng <em>ba</em> bit: A₁, B₁ và số nhớ từ cột 0. HA chỉ có hai ngõ vào nên số nhớ của cột 0 không có chỗ đi vào và bị bỏ rơi. Cần một mạch có thêm ngõ nhận số nhớ vào — mạch cộng toàn phần (bài sau).",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>Mạch cộng bán phần (HA)</strong> cộng hai bit X, Y; có 2 ngõ ra: bit tổng <strong>S</strong> và số nhớ ra <strong>" + CO + "</strong>. Kết quả đọc là số 2 bit <span class='mono'>" + CO + " S</span>.",
        "Từ bảng chân trị: <span class='mono'>S = X " + XOR + " Y</span> (cổng XOR) và <span class='mono'>" + CO + " = X·Y</span> (cổng AND). Mạch chỉ cần hai cổng.",
        "Không dùng OR cho S, vì 1 + 1 phải ghi 0 chứ không phải 1.",
        "HA <strong>không có ngõ nhận số nhớ vào</strong>, nên chỉ dùng được cho cột thấp nhất; ghép nhiều HA không cộng được nhiều bit.",
        "Ứng dụng thực tế: khi chỉ cần <strong>cộng thêm 1</strong> (bộ đếm tăng dần), mỗi cột chỉ có bit dữ liệu và số nhớ, nên chuỗi mạch cộng bán phần là đủ.",
        "Bài tiếp theo: <strong>mạch cộng toàn phần</strong> — thêm ngõ số nhớ vào " + "C<sub>I</sub>" + " để cộng ba bit, và ta sẽ xây nó từ hai mạch cộng bán phần.",
      ]),
    ),
  );
}

// ============================================================================
// Static pieces
// ============================================================================
// Worked-example card: given -> steps (each with a reason) -> hidden result/check/mistake.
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

function nameRow(sym, kind, meaning) {
  return el("tr", {}, [
    el("td", { class: "mono", style: { fontWeight: "700", whiteSpace: "nowrap" }, html: sym }),
    el("td", { style: { whiteSpace: "nowrap" }, text: kind }),
    el("td", { html: meaning }),
  ]);
}

function bitCell(v, extra = {}) {
  return el("td", {
    class: "mono",
    style: { textAlign: "center", background: v === 1 ? COLORS.logic1Bg : COLORS.logic0Bg, ...extra },
    text: String(v),
  });
}

function outCell(v, extra = {}) {
  return el("td", {
    class: "mono",
    style: {
      textAlign: "center", fontWeight: "700",
      background: v ? COLORS.successBg : COLORS.surface2, color: v ? COLORS.text : COLORS.text3, ...extra,
    },
    text: String(v),
  });
}

// Truth table of the half adder. The returned element has .rows (4 <tr>, index = 2X + Y)
// so a widget can highlight the row that matches the current inputs.
function halfAdderTable() {
  const rows = [];
  for (let x = 0; x < 2; x++) {
    for (let y = 0; y < 2; y++) {
      const total = x + y;
      const c = total >> 1, s = total & 1;
      rows.push(
        el("tr", {}, [
          bitCell(x), bitCell(y),
          el("td", { class: "mono small", style: { textAlign: "center", color: COLORS.text2 }, text: `${x} + ${y} = ${c}${s}` }),
          outCell(s), outCell(c),
        ]),
      );
    }
  }
  const wrap = el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [
        el("tr", {}, [
          el("th", { text: "X" }), el("th", { text: "Y" }),
          el("th", { html: "Phép cộng<br><span class='small'>" + CO + " S (nhị phân)</span>" }),
          el("th", { text: "S" }), el("th", { html: CO }),
        ]),
      ]),
      el("tbody", {}, rows),
    ]),
  ]);
  wrap.rows = rows;
  return wrap;
}
function blackBoxDiagram() {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 420 150");
  svg.style.width = "100%";
  svg.style.maxWidth = "420px";
  svg.style.display = "block";
  svg.style.margin = "0 auto";

  const add = (tag, attrs) => {
    const n = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    svg.appendChild(n);
    return n;
  };
  const text = (x, y, s, o = {}) => {
    const t = add("text", {
      x, y, "font-size": o.size || "13", "text-anchor": o.anchor || "middle",
      "font-family": o.mono ? "monospace" : "Inter", fill: o.fill || COLORS.text,
      "font-weight": o.weight || "400",
    });
    t.textContent = s;
    return t;
  };
  const wire = (x1, y1, x2, y2) => add("line", { x1, y1, x2, y2, stroke: COLORS.text2, "stroke-width": "2" });

  add("rect", { x: 150, y: 20, width: 120, height: 110, rx: "10", fill: COLORS.lavender, stroke: COLORS.text, "stroke-width": "2" });
  text(210, 70, "Mạch cộng", { weight: "700" });
  text(210, 90, "cột đầu tiên", { size: "12", fill: COLORS.text2 });

  wire(90, 50, 150, 50);
  wire(90, 100, 150, 100);
  text(70, 54, "X", { weight: "700" });
  text(70, 104, "Y", { weight: "700" });
  text(120, 40, "bit thứ nhất", { size: "10", fill: COLORS.text3 });
  text(120, 122, "bit thứ hai", { size: "10", fill: COLORS.text3 });

  wire(270, 50, 330, 50);
  wire(270, 100, 330, 100);
  text(352, 54, "C", { weight: "700", anchor: "start" });
  text(363, 58, "O", { weight: "700", anchor: "start", size: "10" });
  text(352, 104, "S", { weight: "700", anchor: "start" });
  text(300, 40, "bit nhớ", { size: "10", fill: COLORS.text3 });
  text(300, 122, "bit ghi", { size: "10", fill: COLORS.text3 });

  return el("div", { class: "card", style: { padding: "12px" } }, [svg]);
}

// Truth table for exercise 1: columns S and "C_O S" are masked.
function maskedTable() {
  const rows = [];
  for (let x = 0; x < 2; x++) {
    for (let y = 0; y < 2; y++) {
      const c = (x + y) >> 1;
      rows.push(
        `<tr><td class="mono" style="text-align:center">${x}</td><td class="mono" style="text-align:center">${y}</td>` +
          `<td class="mono" style="text-align:center">?</td><td class="mono" style="text-align:center">?</td>` +
          `<td class="mono" style="text-align:center">${c}</td></tr>`,
      );
    }
  }
  return (
    `<div style="overflow-x:auto;margin-top:8px"><table class="tbl tbl-bordered" style="width:auto;font-size:14px">` +
    `<thead><tr><th>X</th><th>Y</th><th>${CO} S</th><th>S</th><th>${CO}</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`
  );
}

// ============================================================================
// Interactive widgets
// ============================================================================
function bitChip(label, val, onclick) {
  return el("button", {
    type: "button",
    "aria-label": `${label.replace(/<[^>]+>/g, "")} = ${val}, bấm để đổi`,
    style: {
      cursor: "pointer", userSelect: "none", textAlign: "center", padding: "6px 12px",
      borderRadius: "10px", border: `2px solid ${val ? COLORS.logic1 : COLORS.logic0}`,
      background: val ? COLORS.logic1Bg : COLORS.logic0Bg, minWidth: "52px", font: "inherit", color: COLORS.text,
    },
    onclick,
  }, [
    el("div", { class: "small text-2", html: label }),
    el("div", { class: "mono", style: { fontSize: "20px", fontWeight: "700" }, text: String(val) }),
  ]);
}

function rowLabel(text) {
  return el("strong", { style: { minWidth: "110px" }, text });
}

function chipRow(label, chips) {
  return el("div", { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", marginBottom: "8px" } }, [
    rowLabel(label), ...chips,
  ]);
}

// Experiment 1: choose X, Y, predict S and C_O, then check.
function predictWidget() {
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);
  const st = { x: 1, y: 1, gs: 0, gc: 0, done: false };

  function render() {
    clear(host);
    const total = st.x + st.y;
    const c = total >> 1, s = total & 1;
    const resetCheck = () => { st.done = false; render(); };

    const controls = el("div", {}, [
      chipRow("Ngõ vào:", [
        bitChip("X", st.x, () => { st.x ^= 1; resetCheck(); }),
        bitChip("Y", st.y, () => { st.y ^= 1; resetCheck(); }),
      ]),
      chipRow("Bạn dự đoán:", [
        bitChip("S", st.gs, () => { st.gs ^= 1; resetCheck(); }),
        bitChip(CO, st.gc, () => { st.gc ^= 1; resetCheck(); }),
      ]),
      el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "4px" } }, [
        el("button", { type: "button", class: "btn btn-primary btn-sm", text: "Kiểm tra", onclick: () => { st.done = true; render(); } }),
      ]),
    ]);

    let feedback = el("div", { class: "small text-2", style: { marginTop: "10px" }, text: "Cộng X + Y, viết kết quả thành số 2 bit, rồi chọn S và số nhớ." });
    if (st.done) {
      const okS = st.gs === s, okC = st.gc === c;
      const why = `${st.x} + ${st.y} = ${total} = <span class='mono'>${c}${s}<sub>2</sub></span> ⇒ ${CO} = ${c} (chữ số trái), S = ${s} (chữ số phải).`;
      let head;
      if (okS && okC) head = "Chính xác!";
      else if (!okS && !okC) head = "Cả hai ngõ ra chưa đúng.";
      else head = okS ? `S đúng, nhưng ${CO} chưa đúng.` : `${CO} đúng, nhưng S chưa đúng.`;
      feedback = el("div", {
        class: okS && okC ? "quiz-feedback ok" : "quiz-feedback bad",
        style: { marginTop: "10px" },
        html: `<strong>${head}</strong> ${why}`,
      });
    }

    // mini truth table; the current row hides its outputs until the learner checks
    const rows = [];
    for (let x = 0; x < 2; x++) {
      for (let y = 0; y < 2; y++) {
        const cur = x === st.x && y === st.y;
        const t = x + y, rc = t >> 1, rs = t & 1;
        const hide = cur && !st.done;
        const q = (v, mk) => (hide ? el("td", { class: "mono", style: { textAlign: "center", color: COLORS.text3 }, text: "?" }) : mk(v));
        rows.push(el("tr", { style: cur ? { outline: `3px solid ${COLORS.mintDeep}`, outlineOffset: "-2px" } : {} }, [
          bitCell(x), bitCell(y), q(rs, outCell), q(rc, outCell),
        ]));
      }
    }
    const table = el("div", { style: { overflowX: "auto" } }, [
      el("table", { class: "tbl tbl-bordered", style: { width: "auto", fontSize: "14px" } }, [
        el("thead", {}, [el("tr", {}, [el("th", { text: "X" }), el("th", { text: "Y" }), el("th", { text: "S" }), el("th", { html: CO })])]),
        el("tbody", {}, rows),
      ]),
    ]);

    host.appendChild(el("div", { style: { display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "flex-start" } }, [
      el("div", { style: { flex: "1 1 260px" } }, [controls, feedback]),
      el("div", { style: { flex: "0 0 auto" } }, [table]),
    ]));
  }
  render();
  return card;
}

// Experiment 3: two half adders side by side cannot add two 2-bit numbers.
function twoHalfAddersWidget() {
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);
  const st = { a: [0, 1], b: [0, 0] }; // [bit1, bit0]

  const ha = (x, y) => ({ s: x ^ y, c: x & y });

  function render() {
    clear(host);
    const A = st.a[0] * 2 + st.a[1], B = st.b[0] * 2 + st.b[1];
    const h0 = ha(st.a[1], st.b[1]);
    const h1 = ha(st.a[0], st.b[0]);
    const circuit = h1.c * 4 + h1.s * 2 + h0.s;
    const truth = A + B;
    const bits3 = (v) => v.toString(2).padStart(3, "0");
    const same = circuit === truth;

    host.appendChild(chipRow("A:", [
      bitChip("A₁", st.a[0], () => { st.a[0] ^= 1; render(); }),
      bitChip("A₀", st.a[1], () => { st.a[1] ^= 1; render(); }),
      el("span", { class: "mono", style: { color: COLORS.text2, fontWeight: "600" }, text: `= ${A}` }),
    ]));
    host.appendChild(chipRow("B:", [
      bitChip("B₁", st.b[0], () => { st.b[0] ^= 1; render(); }),
      bitChip("B₀", st.b[1], () => { st.b[1] ^= 1; render(); }),
      el("span", { class: "mono", style: { color: COLORS.text2, fontWeight: "600" }, text: `= ${B}` }),
    ]));

    const box = (title, x, y, r, highlight) => el("div", {
      class: "card",
      style: { padding: "10px", background: COLORS.surface2, border: `2px solid ${highlight ? COLORS.roseDeep : COLORS.border}` },
    }, [
      el("div", { class: "small", style: { fontWeight: "700", marginBottom: "4px" }, text: title }),
      el("div", { class: "mono small", html: `vào: ${x}, ${y}` }),
      el("div", { class: "mono small", html: `ra: S = <strong>${r.s}</strong>, ${CO} = <strong>${r.c}</strong>` }),
    ]);
    host.appendChild(el("div", { class: "grid grid-2", style: { gap: "10px", marginTop: "6px" } }, [
      box("HA₀ (cột 0)", `A₀=${st.a[1]}`, `B₀=${st.b[1]}`, h0, h0.c === 1),
      box("HA₁ (cột 1)", `A₁=${st.a[0]}`, `B₁=${st.b[0]}`, h1, false),
    ]));

    host.appendChild(el("div", { class: "mono small", style: { lineHeight: "1.9", marginTop: "10px" } }, [
      el("div", { html: `Mạch ghép 2 HA cho (${CO} của HA₁, S₁, S₀) = <strong>${bits3(circuit)}</strong> = ${circuit}` }),
      el("div", { html: `Phép cộng đúng A + B = ${A} + ${B} = <strong>${bits3(truth)}</strong> = ${truth}` }),
    ]));

    host.appendChild(el("div", {
      class: same ? "quiz-feedback ok" : "quiz-feedback bad",
      style: { marginTop: "8px" },
      html: same
        ? (h0.c === 0
          ? "<strong>Trùng khớp.</strong> HA₀ không tạo số nhớ nên cột 1 không thiếu gì."
          : "<strong>Trùng khớp.</strong>")
        : "<strong>Sai!</strong> Kết quả của mạch thiếu số nhớ từ cột 0 (khung đỏ). HA₁ không có ngõ nào để nhận nó.",
    }));
  }
  render();
  return card;
}
