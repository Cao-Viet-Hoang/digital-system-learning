// Lesson 32: Mạch cộng toàn phần (Full Adder) — C5-L3.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { fullAdderWidget } from "../utils/adders.js";

const CI = "C<sub>I</sub>";
const CO = "C<sub>O</sub>";
const XOR = "⊕";

export default {
  id: "full-adder",
  order: 32,
  title: "Mạch cộng toàn phần (Full Adder)",
  subtitle: "Cộng ba bit: hai bit dữ liệu và một bit nhớ từ cột trước.",
  objective:
    "Lập bảng chân trị 8 hàng của mạch cộng toàn phần; rút ra biểu thức của bit tổng S (XOR ba bit) và của số nhớ ra (hàm đa số); xây mạch cộng toàn phần từ hai mạch cộng bán phần và một cổng OR; mô phỏng mạch và giải thích tín hiệu ở từng điểm.",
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
      el("ul", { style: { lineHeight: "1.8", margin: "4px 0 0" } }, [
        el("li", { html: "<strong>Lập</strong> bảng chân trị 8 hàng cho phép cộng ba bit " + CI + " + X + Y." }),
        el("li", { html: "<strong>Rút ra</strong> biểu thức <span class='mono'>S = X " + XOR + " Y " + XOR + " " + CI + "</span> và <span class='mono'>" + CO + " = XY + " + CI + "X + " + CI + "Y</span>." }),
        el("li", { html: "<strong>Giải thích</strong> quy tắc nhớ nhanh: S = 1 khi số bit 1 là lẻ, " + CO + " = 1 khi có ít nhất hai bit 1." }),
        el("li", { html: "<strong>Xây</strong> mạch cộng toàn phần từ hai mạch cộng bán phần và một cổng OR." }),
        el("li", { html: "<strong>Mô phỏng</strong> mạch và theo dõi tín hiệu trung gian P, G, P·" + CI + "." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Tình huống: cột thứ hai đã có ba bit",
      p(
        "Ở bài trước, mạch cộng bán phần (HA) lo được <strong>cột bên phải cùng</strong>, vì cột đó chỉ có hai bit. Giờ hãy nhìn lại phép cộng <span class='mono'>0101 + 0011</span> (5 + 3) và xét cột số 1, ngay bên trái cột đó. Bảng dưới có ghi sẵn <strong>số nhớ vào cột</strong> (bit nhớ mà cột này nhận từ cột bên phải).",
      ),
      carryColumnTable(),
      p("<strong>Dự đoán trước:</strong> ở cột 1 (cột được tô màu), có mấy bit cần cộng? Tổng của chúng là bao nhiêu, ghi mấy và nhớ mấy?"),
      el("details", { style: { marginBottom: "10px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Xem đáp án" }),
        el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Có <strong>ba</strong> bit: số nhớ vào (1), bit của số trên (0) và bit của số dưới (1). Tổng 1 + 0 + 1 = 2 = 10₂, nên <strong>ghi 0, nhớ 1</strong> sang cột bên trái. Mạch cộng bán phần chỉ có hai ngõ vào, nên không tự làm được phép này." }),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Ý tưởng cốt lõi: " }),
        el("span", { html: "từ cột thứ hai trở đi, mỗi cột nhận <strong>ba</strong> bit (hai bit dữ liệu + một bit nhớ vào). Ta cần một “khối cột” có thêm một ngõ để nhận số nhớ. Khối đó là <strong>mạch cộng toàn phần (Full Adder, viết tắt FA)</strong>." }),
      ]),
      p(
        "<strong>Phép ví von:</strong> hãy coi mỗi cột là một trạm kiểm phiếu. Trạm nhận ba lá phiếu mỗi lá ghi 0 hoặc 1, đếm xem có bao nhiêu phiếu 1, rồi báo hai kết quả: chữ số ghi tại trạm, và phần nhớ chuyển sang trạm bên trái. <em>Chỗ khác thực tế:</em> mạch điện không “đếm” lần lượt; các cổng logic tính cả hai kết quả gần như cùng lúc.",
      ),
    ),
  );

  // ===== 3. Khái niệm cốt lõi: ngõ vào, ngõ ra, bảng chân trị =====
  container.appendChild(
    section(
      "Mạch cộng toàn phần: ngõ vào, ngõ ra và bảng chân trị",
      p("Ta gọi tên các tín hiệu trước, mỗi ký hiệu được định nghĩa ngay khi xuất hiện:"),
      portCards(),
      p(
        "Phương trình của mạch viết gọn là <span class='mono'>" + CO + " S = X + Y + " + CI + "</span>. Ở vế trái, <span class='mono'>" + CO + " S</span> đọc như <strong>một số nhị phân hai bit</strong>: " + CO + " là chữ số bên trái (bit cao), S là chữ số bên phải (bit thấp). Vế phải là phép cộng thông thường của ba bit.",
      ),
      p("Ba ngõ vào có 2³ = 8 tổ hợp. <strong>Bảng chân trị</strong> (truth table: bảng liệt kê mọi tổ hợp ngõ vào và ngõ ra tương ứng) có 8 hàng. Mỗi hàng chỉ là một phép cộng nhỏ:"),
      fullAdderTable(),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Quy tắc nhớ nhanh: " }),
        el("span", { html: "đếm số bit 1 trong ba ngõ vào, gọi là k. Khi đó <strong>S = 1 nếu k lẻ</strong> (k = 1 hoặc 3), và <strong>" + CO + " = 1 nếu k ≥ 2</strong>. Vì sao? Vì k viết dưới dạng nhị phân có bit cuối là S và bit đầu là " + CO + " (0 = 00, 1 = 01, 2 = 10, 3 = 11). Bit cuối của k bằng 1 đúng khi k lẻ." }),
      ]),
      p("Hàm cho ra 1 khi “ít nhất hai trong ba ngõ vào bằng 1” có tên riêng là <strong>hàm đa số (majority function)</strong>, vì ngõ ra theo ý kiến của số đông."),
      exampleCard("Ví dụ minh hoạ 1: đọc bảng chân trị theo chiều ngược", {
        given: "Một mạch cộng toàn phần cho ra số 2 bit " + CO + " S = <span class='mono'>10<sub>2</sub></span>. Hãy tìm mọi tổ hợp (" + CI + ", X, Y) có thể đã được đưa vào.",
        steps: [
          ["Đổi <span class='mono'>10<sub>2</sub></span> ra thập phân: 10₂ = 2. Vậy tổng ba bit phải là k = 2.", "Số " + CO + " S là biểu diễn nhị phân của k (" + CO + " là bit cao, S là bit thấp), nên đọc ngược được k."],
          ["Tìm trong bảng các hàng có đúng hai bit 1: " + reverseRowsText(2) + ".", "Hàng có k = 2 là những hàng có " + CO + " S = 10; ta lọc theo cột “Số bit 1 (k)”."],
          ["Thử lại từng hàng bằng phép cộng: " + reverseRowsCheck(2) + ".", "Mỗi phép cộng ba bit đều cho 2 = 10₂, đúng số đã cho."],
        ],
        result: "Có <strong>" + rowsWithK(2).length + "</strong> tổ hợp (" + CI + ", X, Y): " + reverseRowsText(2) + ".",
        check: "Hàng 111 có k = 3 nên cho 11₂, không phải 10₂; các hàng có một bit 1 cho 01₂. Thử cả 8 hàng đều khớp bảng: đúng 3 hàng cho 10₂.",
        mistake: "Nhớ lại ở mạch cộng bán phần chỉ có một hàng (1, 1) cho 10₂ rồi kết luận “chỉ có một cặp” là sai. Với FA có ba ngõ vào nên có <strong>3</strong> hàng cho cùng kết quả.",
      }),
      el("div", { class: "grid grid-2", style: { marginTop: "10px" } }, [
        warnCard("Nhầm thứ tự đọc “" + CO + " S”", "Bit cao là " + CO + ", bit thấp là S. Hàng 1 + 1 + 0 cho " + CO + " S = <strong>10</strong>, tức " + CO + " = 1 và S = 0. Đừng đọc ngược thành S = 1."),
        warnCard("Nhầm thứ tự cột trong bảng", "Bảng này xếp cột theo thứ tự " + CI + ", X, Y. Phép cộng không phụ thuộc thứ tự, nhưng khi tra bảng hãy đọc đúng cột, nhất là hàng 1 0 1 và 1 1 0."),
      ]),
      p("<span class='small text-2'>Lưu ý khi đối chiếu giáo trình: ở phần này giáo trình có một chỗ in nhầm, ghi “phương trình của mạch cộng <em>bán</em> phần” cho phương trình " + CO + " S = X + Y + " + CI + ". Phương trình này thuộc mạch cộng <em>toàn</em> phần như bài này trình bày.</span>"),
      p("<strong>Tóm ý:</strong> FA có 3 ngõ vào (" + CI + ", X, Y) và 2 ngõ ra (S, " + CO + "); nó chỉ thực hiện phép cộng ba bit và viết kết quả thành hai bit."),
    ),
  );

  // ===== 4. Biểu thức của S =====
  container.appendChild(
    section(
      "Từ bảng chân trị đến biểu thức của S",
      p(
        "Ta làm đúng quy trình thiết kế mạch tổ hợp đã học: bảng chân trị → biểu thức → mạch. Nhìn cột S, có <strong>4 hàng</strong> cho S = 1: " + CI + "XY = 001, 010, 100 và 111. Mỗi hàng cho một số hạng (minterm), rồi cộng các số hạng lại:",
      ),
      stepList([
        {
          title: "Viết tổng các minterm",
          body: "S = " + ov(CI) + "·" + ov("X") + "·Y + " + ov(CI) + "·X·" + ov("Y") + " + " + CI + "·" + ov("X") + "·" + ov("Y") + " + " + CI + "·X·Y",
          why: "Mỗi số hạng chỉ bằng 1 đúng ở một hàng của bảng. Cộng (OR) chúng lại thì S = 1 ở đúng 4 hàng cần thiết.",
        },
        {
          title: "Gom theo " + CI,
          body: "S = " + ov(CI) + "·(" + ov("X") + "Y + X" + ov("Y") + ") + " + CI + "·(" + ov("X") + ov("Y") + " + XY)",
          why: "Hai số hạng đầu cùng chứa " + ov(CI) + ", hai số hạng sau cùng chứa " + CI + ". Đặt thừa số chung ra ngoài (luật phân phối).",
        },
        {
          title: "Nhận ra XOR và phủ định của nó",
          body: "X " + XOR + " Y = " + ov("X") + "Y + X" + ov("Y") + " &nbsp;và&nbsp; " + ov("X " + XOR + " Y") + " = " + ov("X") + ov("Y") + " + XY",
          why: "XOR cho 1 khi hai bit <em>khác nhau</em>. Phủ định của nó cho 1 khi hai bit <em>giống nhau</em> (cùng 0 hoặc cùng 1), đúng là hai số hạng ở ngoặc thứ hai.",
        },
        {
          title: "Đặt P = X " + XOR + " Y",
          body: "S = " + ov(CI) + "·P + " + CI + "·" + ov("P"),
          why: "P chỉ là tên gọi tắt cho X ⊕ Y để dễ nhìn. Biểu thức bây giờ nói rằng S = 1 khi " + CI + " và P <em>khác nhau</em>.",
        },
        {
          title: "Nhận ra XOR lần nữa",
          body: "S = P " + XOR + " " + CI + " = <strong>(X " + XOR + " Y) " + XOR + " " + CI + "</strong>",
          why: "Dạng " + ov("a") + "b + a" + ov("b") + " chính là a ⊕ b (ở đây a = " + CI + ", b = P). XOR có tính kết hợp nên bỏ ngoặc cũng được: S = X ⊕ Y ⊕ " + CI + ".",
        },
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Khớp với quy tắc đếm: " }),
        el("span", { html: "XOR của nhiều bit bằng 1 khi <strong>số bit 1 là lẻ</strong>. Đó chính là điều kiện “k lẻ” ở phần trước, nên S = X ⊕ Y ⊕ " + CI + " đúng với cả 8 hàng. Kiểm tra hàng 111: 1 ⊕ 1 ⊕ 1 = 0 ⊕ 1 = 1 ✔." }),
      ]),
      exampleCard("Ví dụ minh hoạ 2: hai cách tính S cho cùng một hàng", {
        given: "Tính S cho hai hàng (" + CI + ", X, Y) = (0, 1, 1) và (1, 1, 1), một lần bằng tổng các minterm ở bước 1, một lần bằng S = X ⊕ Y ⊕ " + CI + ".",
        steps: [
          ["Hàng (0, 1, 1), dạng minterm: cả bốn số hạng " + ov(CI) + ov("X") + "Y, " + ov(CI) + "X" + ov("Y") + ", " + CI + ov("X") + ov("Y") + ", " + CI + "XY đều bằng 0, nên S = 0.", "Mỗi số hạng chỉ bằng 1 ở đúng hàng của nó (001, 010, 100, 111); hàng 011 không phải hàng nào trong bốn hàng đó."],
          ["Hàng (0, 1, 1), dạng XOR: X ⊕ Y = 1 ⊕ 1 = 0, rồi 0 ⊕ " + CI + " = 0 ⊕ 0 = 0.", "XOR cho 1 khi hai ngõ vào khác nhau; ở cả hai lần hai ngõ vào đều giống nhau."],
          ["Hàng (1, 1, 1), dạng minterm: chỉ số hạng " + CI + "XY = 1·1·1 = 1, ba số hạng còn lại bằng 0, nên S = 1.", "Hàng 111 đúng là hàng của số hạng " + CI + "XY, và OR với các số 0 vẫn giữ nguyên 1."],
          ["Hàng (1, 1, 1), dạng XOR: X ⊕ Y = 1 ⊕ 1 = 0, rồi 0 ⊕ " + CI + " = 0 ⊕ 1 = 1.", "Hai bit khác nhau (0 và 1) nên XOR cho 1."],
        ],
        result: "Hàng (0, 1, 1): S = 0. Hàng (1, 1, 1): S = 1. Hai cách cho cùng giá trị ở cả hai hàng.",
        check: "Cộng trực tiếp: 0 + 1 + 1 = 2 = 10₂ nên S = 0; 1 + 1 + 1 = 3 = 11₂ nên S = 1. Cả hai khớp. Thử cả 8 hàng: dạng minterm và dạng XOR cho cùng kết quả ở mọi hàng.",
        mistake: "Chỉ lấy S = X ⊕ Y (quên " + CI + ") cho hàng (1, 1, 1) được S = 0, sai, vì ba bit 1 là số lẻ. Đó là công thức của mạch cộng bán phần.",
      }),
      p("<strong>Tóm ý:</strong> S = X ⊕ Y ⊕ " + CI + " — hai cổng XOR nối tiếp là đủ để tạo bit tổng."),
    ),
  );

  // ===== 5. Biểu thức của C_O (bìa Karnaugh) =====
  container.appendChild(
    section(
      "Biểu thức của số nhớ ra",
      p(
        "Cột " + CO + " có <strong>4 hàng</strong> bằng 1: " + CI + "XY = 011, 101, 110, 111 (đều có ít nhất hai bit 1). Ta rút gọn bằng bìa Karnaugh 3 biến. Mỗi ô của bìa ứng với một hàng của bảng chân trị; hai ô cạnh nhau chỉ khác nhau đúng một biến.",
      ),
      p("<strong>Thử nghiệm:</strong> bấm từng nút để khoanh một nhóm đôi và đọc xem biến nào bị loại. Bật cả ba nhóm để thấy ô 111 được ba nhóm cùng phủ."),
      carryKmap(),
      p(
        "Ba nhóm đôi phủ kín cả 4 ô 1, nên:",
      ),
      el("div", { class: "card mono", style: { padding: "14px", textAlign: "center", fontSize: "17px" } }, [
        el("div", { html: CO + " = XY + " + CI + "·X + " + CI + "·Y" }),
      ]),
      p(
        "Mỗi số hạng có một ý nghĩa dễ hiểu: số nhớ ra xuất hiện khi <em>có hai bit 1 đứng cạnh nhau</em>, và ba số hạng liệt kê ba cặp có thể có: (X, Y), (" + CI + ", X), (" + CI + ", Y). Đây đúng là hàm đa số của ba biến.",
      ),
      exampleCard("Ví dụ minh hoạ 3: tính " + CO + " bằng ba số hạng", {
        given: "Tính " + CO + " = XY + " + CI + "X + " + CI + "Y cho hai hàng (" + CI + ", X, Y) = (0, 1, 1) và (0, 1, 0). Sau đó thử bỏ nhóm XY và xem điều gì xảy ra ở hàng (0, 1, 1).",
        steps: [
          ["Hàng (0, 1, 1): XY = 1·1 = 1, " + CI + "X = 0·1 = 0, " + CI + "Y = 0·1 = 0.", "Mỗi số hạng là một phép AND của hai bit, chỉ bằng 1 khi cả hai bit bằng 1."],
          ["OR ba số hạng: " + CO + " = 1 + 0 + 0 = 1.", "Chỉ cần một số hạng bằng 1 là kết quả OR bằng 1."],
          ["Hàng (0, 1, 0): XY = 1·0 = 0, " + CI + "X = 0, " + CI + "Y = 0, nên " + CO + " = 0 + 0 + 0 = 0.", "Cả ba cặp đều có ít nhất một bit 0, nên không có cặp nào gồm hai bit 1."],
          ["Thử bỏ số hạng XY: hàng (0, 1, 1) còn " + CI + "X + " + CI + "Y = 0 + 0 = 0.", "Khi " + CI + " = 0 thì hai số hạng còn lại đều bằng 0, nên chỉ nhóm XY mới “bắt” được hàng này."],
        ],
        result: "Hàng (0, 1, 1): " + CO + " = 1. Hàng (0, 1, 0): " + CO + " = 0. Nếu bỏ nhóm XY thì hàng (0, 1, 1) bị tính sai thành 0.",
        check: "Cộng trực tiếp: 0 + 1 + 1 = 10₂ nên " + CO + " = 1; 0 + 1 + 0 = 01₂ nên " + CO + " = 0. Khớp. Thử cả 8 hàng đều khớp bảng: ba số hạng cho đúng cột " + CO + " của bảng chân trị.",
        mistake: "Khoanh thiếu một nhóm trên bìa Karnaugh (ví dụ quên nhóm XY) làm một ô 1 không được phủ, nên biểu thức cho " + CO + " = 0 ở hàng đáng ra là 1.",
      }),
      warnCard("Viết thiếu điều kiện", CO + " = XY + " + CI + " là <strong>sai</strong>. Với " + CI + " = 1, X = 0, Y = 0 biểu thức này cho " + CO + " = 1, trong khi 1 + 0 + 0 = 01 nên " + CO + " phải bằng 0. Một mình " + CI + " = 1 chưa đủ để tạo nhớ ra; nó phải gặp thêm một bit 1 nữa."),
      p("<strong>Tóm ý:</strong> " + CO + " = XY + " + CI + "X + " + CI + "Y, tức ít nhất hai ngõ vào bằng 1."),
    ),
  );

  // ===== 6. Ghép từ hai HA và một OR =====
  container.appendChild(
    section(
      "Xây FA từ hai mạch cộng bán phần và một cổng OR",
      p(
        "Ta đã có hai biểu thức, nhưng không cần vẽ mạch từ đầu. Bài trước đã có sẵn mạch cộng bán phần (HA): <span class='mono'>S = A ⊕ B</span> và <span class='mono'>C = A·B</span>. Hãy xem phép cộng ba bit như <strong>hai lần cộng hai bit</strong>: cộng X với Y trước, rồi cộng kết quả với " + CI + ".",
      ),
      stepList([
        {
          title: "HA thứ nhất: cộng X và Y",
          body: "P = X " + XOR + " Y &nbsp;&nbsp; G = X·Y",
          why: "P là bit tổng của X + Y, G là số nhớ của X + Y. P và G chỉ là tên gọi tạm cho hai tín hiệu trung gian.",
        },
        {
          title: "HA thứ hai: cộng P và " + CI,
          body: "S = P " + XOR + " " + CI + " &nbsp;&nbsp; và tín hiệu P·" + CI,
          why: "Bit tổng cuối cùng chính là S = (X ⊕ Y) ⊕ " + CI + ", đúng với biểu thức ở phần trước. P·" + CI + " là số nhớ của lần cộng thứ hai.",
        },
        {
          title: "Cổng OR gom hai số nhớ",
          body: CO + " = G + P·" + CI + " = XY + " + CI + "·(X " + XOR + " Y)",
          why: "Hai lần cộng đều có thể sinh số nhớ, nên số nhớ ra cuối cùng là một trong hai (OR). Hai trường hợp này không bao giờ cùng xảy ra, vì G = 1 thì P = 0.",
        },
      ]),
      p("<strong>Vì sao dạng này đúng?</strong> Số nhớ ra có đúng hai nguồn gốc: (1) X và Y cùng bằng 1, tự chúng đã “đầy” và nhớ sang trái (số hạng XY); (2) X và Y có đúng một bit 1 (P = 1) và " + CI + " = 1, nên bit nhớ vào gặp bit 1 đó và tạo nhớ mới (số hạng P·" + CI + ")."),
      p("<strong>Dạng này và dạng ở phần trước là một.</strong> " + CO + " = XY + " + CI + "(X ⊕ Y) có cùng giá trị với XY + " + CI + "X + " + CI + "Y trên cả 8 hàng của bảng chân trị (bạn sẽ tự chứng minh ở bài tập 3). Giáo trình vẽ mạch theo dạng ba cổng AND và một cổng OR 3 ngõ vào (Hình 5-4). Bài này vẽ theo dạng hai HA vì mọi cổng đều chỉ có 2 ngõ vào và ta tái sử dụng được mạch HA đã biết."),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Tổng cộng: " }),
        el("span", { html: "FA = <strong>2 HA + 1 OR</strong> = 2 cổng XOR + 2 cổng AND + 1 cổng OR. Mạch này tính được cả hai ngõ ra S và " + CO + " cho mọi tổ hợp ngõ vào." }),
      ]),
      exampleCard("Ví dụ minh hoạ 4: chạy mạch 2 HA + OR qua cả 8 hàng", {
        given: "Với mỗi hàng (" + CI + ", X, Y), tính P, G, P·" + CI + ", S và " + CO + " theo ba bước ở trên. Hãy dự đoán: có hàng nào mà G và P·" + CI + " cùng bằng 1 không? Bao nhiêu hàng có số nhớ đến từ G, bao nhiêu hàng từ P·" + CI + "?",
        steps: [
          ["Với mỗi hàng, tính P = X ⊕ Y và G = XY từ HA thứ nhất.", "Đây là bước 1 của mạch: HA thứ nhất chỉ nhìn X và Y."],
          ["Tính S = P ⊕ " + CI + " và P·" + CI + " từ HA thứ hai.", "HA thứ hai cộng P với " + CI + " nên cũng dùng XOR cho tổng và AND cho số nhớ."],
          ["Tính " + CO + " = G + P·" + CI + " bằng cổng OR, rồi ghi G hay P·" + CI + " là nguồn của số nhớ.", "Cổng OR cho 1 khi ít nhất một trong hai số nhớ bằng 1."],
        ],
        result: "Bảng đầy đủ:<br>" + traceTableHtml() + "<br>Không có hàng nào mà G và P·" + CI + " cùng bằng 1. G = 1 ở 2 hàng (011, 111), P·" + CI + " = 1 ở 2 hàng (101, 110), 4 hàng còn lại không có nhớ.",
        check: "Cột S và " + CO + " của bảng trùng cột S và " + CO + " của bảng chân trị ở phần 3 trên cả 8 hàng. Số nhớ ra bằng 1 ở 2 + 2 = 4 hàng, đúng bằng số hàng có ít nhất hai bit 1.",
        mistake: "Thay cổng OR bằng cổng AND thì " + CO + " = G·P·" + CI + " luôn bằng 0 (vì G và P·" + CI + " không bao giờ cùng 1). Mạch sẽ không bao giờ tạo số nhớ ra.",
      }),
      p("<strong>Tóm ý:</strong> HA₁ tạo (P, G) từ X, Y; HA₂ tạo (S, P·" + CI + ") từ P, " + CI + "; cổng OR gom G và P·" + CI + " thành " + CO + "."),
    ),
  );

  // ===== 7. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      el("h3", { html: "Ví dụ 1: " + CI + " = 1, X = 1, Y = 0", style: { fontSize: "16px", margin: "6px 0" } }),
      stepList([
        {
          title: "Cộng trực tiếp",
          body: "1 + 1 + 0 = 2 = 10₂ &nbsp;⇒&nbsp; S = 0, " + CO + " = 1",
          why: "Số 2 viết nhị phân là 10: chữ số bên phải là S, chữ số bên trái là " + CO + ".",
        },
        {
          title: "HA thứ nhất (X, Y)",
          body: "P = 1 " + XOR + " 0 = 1 &nbsp;&nbsp; G = 1·0 = 0",
          why: "X và Y khác nhau nên P = 1; hai bit không cùng bằng 1 nên G = 0.",
        },
        {
          title: "HA thứ hai (P, " + CI + ")",
          body: "S = 1 " + XOR + " 1 = 0 &nbsp;&nbsp; P·" + CI + " = 1·1 = 1",
          why: "P và " + CI + " giống nhau nên XOR cho 0. Cả hai cùng bằng 1 nên AND cho 1.",
        },
        {
          title: "Cổng OR",
          body: CO + " = G + P·" + CI + " = 0 + 1 = 1",
          why: "Chỉ cần một trong hai số nhớ bằng 1 là số nhớ ra bằng 1.",
        },
      ]),
      p("<strong>Kết quả:</strong> S = 0, " + CO + " = 1, khớp với cách cộng trực tiếp ✔. Chú ý số nhớ ra ở đây đến từ <em>P·" + CI + "</em> (bit nhớ vào gặp bit 1)."),

      el("h3", { html: "Ví dụ 2: " + CI + " = 1, X = 1, Y = 1", style: { fontSize: "16px", margin: "14px 0 6px" } }),
      stepList([
        {
          title: "Cộng trực tiếp",
          body: "1 + 1 + 1 = 3 = 11₂ &nbsp;⇒&nbsp; S = 1, " + CO + " = 1",
          why: "Ba bit 1 cho k = 3 (số lẻ nên S = 1, k ≥ 2 nên " + CO + " = 1).",
        },
        {
          title: "Qua hai HA",
          body: "P = 1 " + XOR + " 1 = 0, G = 1·1 = 1 &nbsp;&nbsp; S = 0 " + XOR + " 1 = 1, P·" + CI + " = 0·1 = 0",
          why: "X và Y cùng bằng 1 nên P = 0 và G = 1. HA thứ hai nhận P = 0 và " + CI + " = 1 nên S = 1 và không có nhớ thêm.",
        },
        {
          title: "Cổng OR",
          body: CO + " = 1 + 0 = 1",
          why: "Lần này số nhớ ra đến từ <em>G</em> (X và Y cùng bằng 1), ngược với Ví dụ 1 ở trên.",
        },
      ]),
      p("<strong>Kết quả:</strong> S = 1, " + CO + " = 1 ✔."),
      el("div", { class: "card", style: { padding: "12px", background: COLORS.surface2, marginTop: "10px" } }, [
        el("div", { style: { fontWeight: "700", marginBottom: "4px" }, text: "Biến thể cho bạn tự thử" }),
        el("div", { html: "Với " + CI + " = 0, X = 1, Y = 1, hãy dự đoán S, " + CO + ", và cho biết số nhớ ra đến từ G hay từ P·" + CI + "." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "1 + 1 + 0 = 10₂ nên S = 0, " + CO + " = 1. Qua mạch: P = 1 ⊕ 1 = 0, G = 1; S = 0 ⊕ 0 = 0; P·" + CI + " = 0; " + CO + " = 1 + 0 = 1. Số nhớ đến từ <strong>G</strong>. Ghi chú: khi " + CI + " = 0, FA hoạt động y hệt HA." }),
        ]),
      ]),

      el("h3", { html: "Ví dụ 3: quay lại phép cộng 0101 + 0011", style: { fontSize: "16px", margin: "16px 0 6px" } }),
      p("Cột 0 chỉ có hai bit nên HA làm được (1 + 1 → ghi 0, nhớ 1). Cột 1, 2, 3 cần FA. Mỗi cột nhận số nhớ ra của cột bên phải làm " + CI + ":"),
      columnFaTable(),
      p("<strong>Kết quả:</strong> ghép các bit S từ cột 3 xuống cột 0 được <span class='mono'>1000</span> = 8, đúng với 5 + 3. Cột 1 chính là cột mà phần mở đầu của bài đã hỏi: (" + CI + ", X, Y) = (1, 0, 1) cho S = 0 và " + CO + " = 1 ✔."),
      el("div", { class: "card card-soft-sky", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Ví dụ thực tế: bộ cộng trong ALU của CPU" }),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "<strong>ALU</strong> (arithmetic logic unit, khối số học và logic) là phần của CPU làm các phép tính. Phép cộng nằm ở đây, và mỗi bit của số cần một FA." }),
          el("li", { html: "Một ALU 8 bit cần 8 FA xếp thành hàng. FA ở cột nào nhận số nhớ của cột bên phải, đúng như bảng ở Ví dụ 3 (phần Ví dụ từng bước)." }),
          el("li", { html: "<strong>Nếu thiếu FA</strong> mà chỉ dùng HA ở mọi cột, số nhớ bị bỏ rơi. Thử với 0101 + 0011: cột 0 vẫn đúng, nhưng các cột 1, 2, 3 chỉ cộng hai bit dữ liệu nên được <span class='mono'>0110</span> = 6 thay vì 8. Máy tính sẽ cộng sai." }),
        ]),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "<strong>Hãy thử:</strong> trong mạch ở phần minh họa, đặt " + CI + " = 1, X = 0, Y = 1 (cột 1 của 0101 + 0011). Rồi bấm " + CI + " về 0 (giống như bỏ qua số nhớ): S đổi từ 0 sang 1, tức kết quả sai." }),
      ]),
      p("<strong>Tóm ý:</strong> với mọi hàng, ba cách (cộng trực tiếp, đếm bit 1, đi qua hai HA + OR) luôn cho cùng kết quả."),
    ),
  );

  // ===== 8. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác",
      el("h3", { text: "A. Dự đoán rồi kiểm tra", style: { fontSize: "16px", margin: "6px 0" } }),
      p("Đặt ba ngõ vào, <strong>tự dự đoán</strong> S và " + CO + ", rồi bấm “Kiểm tra”. Bảng chân trị và cách đếm bit 1 chỉ hiện ra sau khi bạn trả lời."),
      predictGame(),
      el("h3", { text: "B. Theo dõi tín hiệu trong mạch", style: { fontSize: "16px", margin: "18px 0 6px" } }),
      p(
        "Tín hiệu đi từ trái sang phải. X và Y vào <strong>XOR₁</strong> (ra P) và <strong>AND₁</strong> (ra G): đó là HA thứ nhất. P đi tiếp cùng với " + CI + " vào <strong>XOR₂</strong> (ra S) và <strong>AND₂</strong> (ra P·" + CI + "): đó là HA thứ hai. Cuối cùng cổng <strong>OR</strong> gom G và P·" + CI + " thành " + CO + ". Dây màu cam mang mức 1, dây màu xanh mang mức 0.",
      ),
      fullAdderWidget(),
      el("div", { class: "card", style: { padding: "12px", background: COLORS.surface2, marginTop: "10px" } }, [
        el("div", { style: { fontWeight: "700", marginBottom: "4px" }, text: "Thử thách khi bạn bấm mạch" }),
        el("ol", { class: "small", style: { lineHeight: "1.8", margin: "0", paddingLeft: "20px" } }, [
          el("li", { html: "Đặt " + CI + " = 0 rồi thử bốn tổ hợp của X, Y. Mạch có giống HA không? (Bài tập 4 sẽ hỏi lý do.)" }),
          el("li", { html: "Tìm mọi tổ hợp cho " + CO + " = 1. Có đúng 4 tổ hợp không? Mỗi tổ hợp có ít nhất hai bit 1 không?" }),
          el("li", { html: "Khi X = Y, tín hiệu P luôn bằng mấy? Khi đó " + CO + " phụ thuộc vào G hay P·" + CI + "?" }),
          el("li", { html: "Tìm một tổ hợp mà <em>cả hai</em> số nhớ G và P·" + CI + " cùng bằng 1. (Gợi ý: có tồn tại không? Xem lại phần 6.)" }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> mạch chỉ đơn giản là hai HA nối tiếp và một cổng OR; mọi tín hiệu trung gian đều tính được bằng tay như ở các ví dụ."),
    ),
  );

  // ===== 9. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("full-adder", [
      {
        prompt: "Mạch cộng toàn phần có bao nhiêu ngõ vào?",
        options: [{ label: "2" }, { label: "3" }, { label: "4" }, { label: "1" }],
        answer: 1,
        hint: "Nó cộng hai bit dữ liệu và thêm một bit nữa.",
        explanation: "FA có 3 ngõ vào: X, Y và số nhớ vào " + CI + ". Mạch cộng bán phần mới là mạch có 2 ngõ vào.",
      },
      {
        prompt: CI + " = 1, X = 0, Y = 1. Giá trị của S và " + CO + " là?",
        options: [
          { label: "S = 0, " + CO + " = 1" },
          { label: "S = 1, " + CO + " = 0" },
          { label: "S = 1, " + CO + " = 1" },
          { label: "S = 0, " + CO + " = 0" },
        ],
        answer: 0,
        hint: "Cộng ba bit rồi viết kết quả thành hai chữ số nhị phân.",
        explanation: "1 + 0 + 1 = 2 = 10₂, chữ số trái là " + CO + " = 1, chữ số phải là S = 0. Đáp án S = 1, " + CO + " = 0 là lỗi đọc ngược thứ tự hai chữ số.",
      },
      {
        prompt: "Biểu thức nào đúng cho bit tổng S?",
        options: [
          { label: "S = X ⊕ Y" },
          { label: "S = X ⊕ Y ⊕ " + CI },
          { label: "S = XY + " + CI },
          { label: "S = X + Y + " + CI },
        ],
        answer: 1,
        hint: "S = 1 khi số bit 1 trong ba ngõ vào là lẻ.",
        explanation: "XOR ba bit bằng 1 đúng khi số bit 1 là lẻ. X ⊕ Y bỏ quên " + CI + " (đó là tổng của HA). XY + " + CI + " và X + Y + " + CI + " là phép OR hoặc AND, không phải phép cộng bit.",
      },
      {
        prompt: CO + " bằng 1 khi nào?",
        options: [
          { label: "Đúng một ngõ vào bằng 1" },
          { label: "Ít nhất hai ngõ vào bằng 1" },
          { label: "Cả ba ngõ vào bằng 1" },
          { label: CI + " = 1" },
        ],
        answer: 1,
        hint: "Nhìn các hàng k = 2 và k = 3 trong bảng chân trị.",
        explanation: "Số nhớ ra xuất hiện khi tổng k ≥ 2, tức có ít nhất hai bit 1 (hàm đa số). “Cả ba” chỉ là một trong bốn hàng có " + CO + " = 1; “" + CI + " = 1” sai vì 1 + 0 + 0 không có nhớ.",
      },
      {
        prompt: "Muốn ghép một mạch cộng toàn phần từ các mạch cộng bán phần, cần những gì?",
        options: [
          { label: "2 HA + 1 cổng OR" },
          { label: "3 HA" },
          { label: "2 HA + 1 cổng AND" },
          { label: "1 HA + 1 cổng XOR" },
        ],
        answer: 0,
        hint: "Hai lần cộng sinh ra hai số nhớ. Cần gom chúng lại thế nào?",
        explanation: "HA₁ cộng X, Y; HA₂ cộng kết quả với " + CI + "; cổng OR gom hai số nhớ thành " + CO + ". Dùng AND sẽ làm mất các trường hợp chỉ có một trong hai số nhớ bằng 1.",
      },
    ]),
  );

  // ===== 10. Bài tập =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (cơ bản): hoàn thành bảng chân trị",
        "Bốn hàng đã điền sẵn, bốn hàng còn lại có dấu “?”. Hãy điền S và " + CO + ".<br>" + partialTableHtml(),
        ["Với mỗi hàng, cộng ba bit rồi viết kết quả thành hai chữ số.", "Hoặc đếm số bit 1: k lẻ thì S = 1, k ≥ 2 thì " + CO + " = 1."],
        "Hàng 0 0 1: S = 1, " + CO + " = 0. Hàng 0 1 0: S = 1, " + CO + " = 0. Hàng 1 0 0: S = 1, " + CO + " = 0 (mỗi hàng có đúng một bit 1). Hàng 1 1 0: 1 + 1 + 0 = 10₂ nên S = 0, " + CO + " = 1.",
      ),
      exercise(
        "Bài 2: kiểm tra bằng bìa Karnaugh",
        "Vẽ bìa K 3 biến cho " + CO + " (hàng là " + CI + ", cột là XY theo thứ tự 00, 01, 11, 10). Khoanh nhóm và xác nhận " + CO + " = XY + " + CI + "X + " + CI + "Y.",
        ["Các ô bằng 1 ứng với k ≥ 2: " + CI + "XY = 011, 101, 110, 111.", "Khoanh ba nhóm đôi; ô 111 được cả ba nhóm cùng phủ. Với mỗi nhóm, biến nào nhận cả 0 và 1 thì bị loại."],
        "Hàng " + CI + " = 0: chỉ ô XY = 11 bằng 1. Hàng " + CI + " = 1: các ô XY = 01, 11, 10 bằng 1. Nhóm {011, 111} cho XY; nhóm {101, 111} cho " + CI + "Y; nhóm {111, 110} cho " + CI + "X. Cộng lại: " + CO + " = XY + " + CI + "Y + " + CI + "X ✔.",
      ),
      exercise(
        "Bài 3 (khó hơn): chứng minh hai dạng của " + CO + " bằng nhau",
        "Chứng minh XY + " + CI + "(X " + XOR + " Y) = XY + " + CI + "X + " + CI + "Y bằng biến đổi đại số (hoặc lập bảng chân trị 8 hàng).",
        [
          "Khai triển XOR: X ⊕ Y = " + ov("X") + "Y + X" + ov("Y") + ". Vế trái thành XY + " + CI + ov("X") + "Y + " + CI + "X" + ov("Y") + ".",
          "Dùng định lý A + " + ov("A") + "B = A + B. Với hai số hạng XY + " + CI + ov("X") + "Y = Y·(X + " + CI + ov("X") + ") = Y·(X + " + CI + ").",
          "Số hạng XY dùng được hai lần (vì A + A = A): một lần với " + CI + ov("X") + "Y, một lần với " + CI + "X" + ov("Y") + ".",
        ],
        "Viết XY = XY + XY. Nhóm thứ nhất: XY + " + CI + ov("X") + "Y = Y(X + " + CI + ov("X") + ") = Y(X + " + CI + ") = XY + " + CI + "Y. Nhóm thứ hai: XY + " + CI + "X" + ov("Y") + " = X(Y + " + CI + ov("Y") + ") = X(Y + " + CI + ") = XY + " + CI + "X. Cộng hai nhóm: XY + " + CI + "Y + " + CI + "X (XY xuất hiện hai lần, gộp thành một) ✔. Cách khác: lập bảng 8 hàng và thấy hai vế khớp ở mọi hàng.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Nếu nối " + CI + " cố định bằng 0 thì mạch cộng toàn phần trở thành mạch gì? Hãy giải thích vì sao, bằng lời của bạn.",
        ["Thay " + CI + " = 0 vào hai biểu thức S = X ⊕ Y ⊕ " + CI + " và " + CO + " = XY + " + CI + "(X ⊕ Y).", "Nhớ lại: X ⊕ 0 bằng gì? Và 0 AND bất kỳ bằng gì?"],
        "Thay " + CI + " = 0: S = X ⊕ Y ⊕ 0 = X ⊕ Y, và " + CO + " = XY + 0·(X ⊕ Y) = XY. Đó chính là hai phương trình của mạch cộng bán phần. Về ý nghĩa: không có số nhớ vào nghĩa là chỉ còn hai bit cần cộng, và việc đó HA đã làm được. Vì vậy cột bên phải cùng của phép cộng có thể dùng HA hoặc FA với " + CI + " = 0.",
      ),
    ),
  );

  // ===== 11. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>FA</strong> cộng <strong>ba bit</strong> (" + CI + ", X, Y) và cho hai ngõ ra: bit tổng S và số nhớ ra " + CO + "; phương trình " + CO + " S = X + Y + " + CI + ".",
        "<strong>S = X ⊕ Y ⊕ " + CI + "</strong>: S = 1 khi số bit 1 là lẻ.",
        "<strong>" + CO + " = XY + " + CI + "X + " + CI + "Y</strong> (hàm đa số): " + CO + " = 1 khi có ít nhất hai bit 1. Dạng tương đương: " + CO + " = XY + " + CI + "(X ⊕ Y).",
        "<strong>FA = 2 HA + 1 cổng OR</strong>; đặt " + CI + " = 0 thì FA trở thành HA.",
        "Ứng dụng thực tế: bộ cộng trong ALU của CPU dùng mỗi bit một FA; thiếu ngõ " + CI + " thì số nhớ bị mất và phép cộng sai.",
        "Bài tiếp theo: <strong>nối nhiều FA thành chuỗi</strong>. Số nhớ ra " + CO + " của khối bên phải sẽ đi vào " + CI + " của khối bên trái, và ta sẽ cộng được các số nhiều bit.",
      ]),
    ),
  );
}

// ============================================================================
// Helpers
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
      el("div", { style: { overflowX: "auto" }, html: "<p><strong>Kết quả:</strong> " + result + "</p>" }),
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
    ]),
  ]);
}

// Rows (C_I, X, Y) of the truth table whose number of 1-bits is k.
function rowsWithK(k) {
  const out = [];
  for (let m = 0; m < 8; m++) {
    const ci = (m >> 2) & 1, x = (m >> 1) & 1, y = m & 1;
    if (ci + x + y === k) out.push([ci, x, y]);
  }
  return out;
}
function reverseRowsText(k) {
  return rowsWithK(k).map((r) => "(" + r.join(", ") + ")").join("; ");
}
function reverseRowsCheck(k) {
  return rowsWithK(k).map((r) => r.join(" + ") + " = " + k).join("; ");
}

// Trace table of the 2-HA + OR circuit over all 8 rows: P, G, P·C_I, S, C_O and the source of C_O.
function traceTableHtml() {
  const th = [CI, "X", "Y", "P = X⊕Y", "G = XY", "P·" + CI, "S = P⊕" + CI, CO + " = G + P·" + CI, "Nhớ ra đến từ"]
    .map((h) => `<th style="text-align:center">${h}</th>`).join("");
  const tr = [];
  for (let m = 0; m < 8; m++) {
    const ci = (m >> 2) & 1, x = (m >> 1) & 1, y = m & 1;
    const P = x ^ y, G = x & y, PC = P & ci;
    const S = P ^ ci, C = G | PC;
    const from = G ? "G" : PC ? "P·" + CI : "không có";
    const cells = [ci, x, y, P, G, PC, S, C, from]
      .map((v) => `<td class="mono" style="text-align:center">${v}</td>`).join("");
    tr.push(`<tr>${cells}</tr>`);
  }
  return `<table class="tbl tbl-bordered" style="width:auto;font-size:13px"><thead><tr>${th}</tr></thead><tbody>${tr.join("")}</tbody></table>`;
}

// Static table of 0101 + 0011 with the carry-in row; column 1 is highlighted.
function carryColumnTable() {
  const rows = [
    { label: "Nhớ vào cột", bits: ["1", "1", "1", "0"] },
    { label: "Số X", bits: ["0", "1", "0", "1"] },
    { label: "Số Y", bits: ["0", "0", "1", "1"] },
  ];
  const cols = [3, 2, 1, 0];
  const cell = (txt, col, extra = {}) =>
    el("td", {
      class: "mono",
      style: {
        textAlign: "center", padding: "6px 12px", minWidth: "34px",
        background: col === 1 ? COLORS.lavender : "transparent",
        ...extra,
      },
      text: txt,
    });
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl", style: { width: "auto", margin: "0 auto", fontSize: "15px" } }, [
      el("thead", {}, [
        el("tr", {}, [
          el("th", { text: "Cột" }),
          ...cols.map((c) => el("th", { style: { textAlign: "center", background: c === 1 ? COLORS.lavender : "" }, text: String(c) })),
        ]),
      ]),
      el("tbody", {}, rows.map((r) =>
        el("tr", {}, [
          el("td", { class: "small text-2", style: { whiteSpace: "nowrap", paddingRight: "12px" }, text: r.label }),
          ...r.bits.map((b, i) => cell(b, cols[i])),
        ]),
      )),
    ]),
  ]);
}

// Card list explaining the five signals of the full adder.
function portCards() {
  const card = (name, role, desc, bg) =>
    el("div", { class: "card", style: { padding: "10px", background: bg } }, [
      el("div", { class: "mono", style: { fontSize: "17px", fontWeight: "700" }, html: name }),
      el("div", { class: "small", style: { fontWeight: "600" }, text: role }),
      el("div", { class: "small text-2", html: desc }),
    ]);
  return el("div", { class: "grid grid-3", style: { gap: "10px", marginBottom: "10px" } }, [
    card(CI, "Ngõ vào: số nhớ vào", "Carry in: bit nhớ do cột bên phải gửi sang.", COLORS.butter),
    card("X, Y", "Ngõ vào: hai bit dữ liệu", "Bit của số thứ nhất và số thứ hai tại cột này.", COLORS.sky),
    card("S", "Ngõ ra: bit tổng", "Sum: chữ số được ghi xuống tại cột này.", COLORS.mint),
    card(CO, "Ngõ ra: số nhớ ra", "Carry out: bit nhớ gửi sang cột bên trái.", COLORS.peach),
  ]);
}

// 8-row truth table in the order C_I X Y. highlight = row index 0..7 (or -1).
function fullAdderTable(highlight = -1) {
  const head = [CI, "X", "Y", "Số bit 1 (k)", CO + " S", "S", CO];
  const rows = [];
  for (let m = 0; m < 8; m++) {
    const ci = (m >> 2) & 1, x = (m >> 1) & 1, y = m & 1;
    const k = ci + x + y;
    rows.push([ci, x, y, k, (k >> 1) + "" + (k & 1), k & 1, k >> 1]);
  }
  const bg = (v) => (String(v) === "1" ? COLORS.logic1Bg : COLORS.logic0Bg);
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { html: h, style: { textAlign: "center" } })))]),
      el("tbody", {}, rows.map((r, i) =>
        el("tr", { style: i === highlight ? { outline: `3px solid ${COLORS.lavenderDeep}`, outlineOffset: "-3px" } : {} },
          r.map((c, j) => el("td", {
            class: "mono",
            style: {
              textAlign: "center",
              background: j === 3 || j === 4 ? COLORS.surface2 : bg(c),
              fontWeight: j >= 5 ? "700" : "400",
            },
            text: String(c),
          })))
      )),
    ]),
  ]);
}

// Small warning card for "common mistakes".
function warnCard(title, html) {
  return el("div", { class: "card card-soft-peach" }, [
    el("h3", { html: "⚠ " + title, style: { marginTop: 0, fontSize: "15px" } }),
    el("p", { class: "small", style: { margin: 0 }, html }),
  ]);
}

// Numbered derivation steps: each has a title, a formula line and a "why this is valid" note.
function stepList(steps) {
  return el("div", {}, steps.map((st, i) =>
    el("div", { class: "card", style: { padding: "10px 12px", marginBottom: "8px", display: "flex", gap: "10px", alignItems: "flex-start" } }, [
      el("div", {
        style: {
          flex: "0 0 26px", height: "26px", borderRadius: "50%", background: COLORS.lavender,
          fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px",
        },
        text: String(i + 1),
      }),
      el("div", { style: { minWidth: 0 } }, [
        el("div", { style: { fontWeight: "600", fontSize: "14px" }, html: st.title }),
        el("div", { class: "mono", style: { margin: "4px 0", overflowX: "auto", fontSize: "15px" }, html: st.body }),
        el("div", { class: "small text-2", html: "<em>Vì sao hợp lệ:</em> " + st.why }),
      ]),
    ]),
  ));
}

// Interactive 3-variable Karnaugh map of C_O (rows = C_I, columns = XY in Gray order).
function carryKmap() {
  const cols = ["00", "01", "11", "10"];
  const val = (r, c) => {
    const x = Number(cols[c][0]), y = Number(cols[c][1]);
    return r + x + y >= 2 ? 1 : 0;
  };
  const groups = [
    { id: "xy", label: "Nhóm XY", color: COLORS.peachDeep, cells: [[0, 2], [1, 2]],
      note: "Hai ô 011 và 111. Trong nhóm này " + CI + " nhận cả 0 và 1 nên bị loại; X = 1, Y = 1 giữ nguyên. Số hạng: <strong>XY</strong>." },
    { id: "ciy", label: "Nhóm " + CI + "·Y", color: COLORS.skyDeep, cells: [[1, 1], [1, 2]],
      note: "Hai ô 101 và 111. X nhận cả 0 và 1 nên bị loại; " + CI + " = 1, Y = 1 giữ nguyên. Số hạng: <strong>" + CI + "·Y</strong>." },
    { id: "cix", label: "Nhóm " + CI + "·X", color: COLORS.mintDeep, cells: [[1, 2], [1, 3]],
      note: "Hai ô 111 và 110. Y nhận cả 0 và 1 nên bị loại; " + CI + " = 1, X = 1 giữ nguyên. Số hạng: <strong>" + CI + "·X</strong>." },
  ];
  const active = new Set();
  const cellEls = {};

  const note = el("div", { class: "small", style: { textAlign: "center", marginTop: "8px", minHeight: "40px", lineHeight: "1.6" } });
  const card = el("div", { class: "card" });

  const table = el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "15px" } }, [
    el("thead", {}, [
      el("tr", {}, [
        el("th", { html: CI + " ↓ &nbsp;XY →", style: { textAlign: "center" } }),
        ...cols.map((c) => el("th", { class: "mono", style: { textAlign: "center" }, text: c })),
      ]),
    ]),
    el("tbody", {}, [0, 1].map((r) =>
      el("tr", {}, [
        el("th", { class: "mono", style: { textAlign: "center" }, text: String(r) }),
        ...cols.map((_, c) => {
          const v = val(r, c);
          const td = el("td", {
            class: "mono",
            style: { textAlign: "center", width: "56px", height: "44px", fontWeight: "700", fontSize: "17px", background: v ? COLORS.logic1Bg : COLORS.logic0Bg },
            text: String(v),
          });
          cellEls[r + "," + c] = td;
          return td;
        }),
      ]),
    )),
  ]);

  function paint() {
    const rings = {};
    groups.forEach((g) => {
      if (!active.has(g.id)) return;
      g.cells.forEach(([r, c]) => { (rings[r + "," + c] ||= []).push(g.color); });
    });
    for (const [key, td] of Object.entries(cellEls)) {
      const list = rings[key] || [];
      td.style.boxShadow = list.map((col, i) => `inset 0 0 0 ${3 * (i + 1)}px ${col}`).join(", ");
    }
    const on = groups.filter((g) => active.has(g.id));
    note.innerHTML = on.length === 0
      ? "Chưa khoanh nhóm nào. Bấm một nút bên dưới."
      : on.map((g) => `<div style="margin-bottom:4px">${g.note}</div>`).join("");
    buttons.forEach((b, i) => {
      const g = groups[i];
      b.style.background = active.has(g.id) ? g.color : "";
    });
  }

  const buttons = groups.map((g) =>
    el("button", {
      type: "button",
      class: "btn btn-outline btn-sm",
      html: g.label,
      onclick: () => { active.has(g.id) ? active.delete(g.id) : active.add(g.id); paint(); },
    }),
  );
  const bar = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center", marginTop: "10px" } }, buttons);

  card.append(el("div", { style: { overflowX: "auto" } }, [table]), bar, note);
  paint();
  return card;
}

// Columns 1..3 of 0101 + 0011 passed through a full adder (column 0 is handled by a half adder).
function columnFaTable() {
  const data = [
    { col: 1, ci: 1, x: 0, y: 1 },
    { col: 2, ci: 1, x: 1, y: 0 },
    { col: 3, ci: 1, x: 0, y: 0 },
  ].map((r) => {
    const k = r.ci + r.x + r.y;
    return { ...r, k, s: k & 1, co: k >> 1 };
  });
  const head = ["Cột", CI + " (nhớ vào)", "X", "Y", "Số bit 1", "S", CO + " (nhớ ra)"];
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { html: h, style: { textAlign: "center" } })))]),
      el("tbody", {}, data.map((r) =>
        el("tr", {}, [r.col, r.ci, r.x, r.y, r.k, r.s, r.co].map((v, j) =>
          el("td", { class: "mono", style: { textAlign: "center", fontWeight: j >= 5 ? "700" : "400" }, text: String(v) }),
        )),
      )),
    ]),
  ]);
}

// Predict-then-check game for the full adder: set (C_I, X, Y), guess S and C_O, then reveal.
function predictGame() {
  const st = { ci: 0, x: 0, y: 0, ps: null, pc: null };
  const card = el("div", { class: "card", style: { padding: "14px" } });

  const bitBtn = (label, value, onClick, size = 44) =>
    el("button", {
      type: "button",
      class: "btn btn-outline btn-sm",
      "aria-label": label,
      style: {
        width: size + "px", height: size + "px", padding: "0", fontFamily: "monospace", fontSize: "18px", fontWeight: "700",
        background: value == null ? COLORS.surface : value ? COLORS.logic1Bg : COLORS.logic0Bg,
      },
      text: value == null ? "?" : String(value),
      onclick: onClick,
    });
  const labelled = (html, btn) =>
    el("div", { style: { display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" } }, [
      el("div", { class: "small", style: { fontWeight: "600" }, html }),
      btn,
    ]);

  const feedback = el("div", { style: { marginTop: "12px" } });
  const body = el("div");
  card.append(body, feedback);

  function resetAnswer() {
    st.ps = null; st.pc = null;
    clear(feedback);
  }

  function draw() {
    clear(body);
    const inputs = el("div", { style: { display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap" } }, [
      labelled(CI, bitBtn("Số nhớ vào, bấm để đổi", st.ci, () => { st.ci ^= 1; resetAnswer(); draw(); })),
      labelled("X", bitBtn("X, bấm để đổi", st.x, () => { st.x ^= 1; resetAnswer(); draw(); })),
      labelled("Y", bitBtn("Y, bấm để đổi", st.y, () => { st.y ^= 1; resetAnswer(); draw(); })),
    ]);
    const guess = el("div", { style: { display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap", marginTop: "12px" } }, [
      labelled("Dự đoán S", bitBtn("Dự đoán S, bấm để đổi", st.ps, () => { st.ps = st.ps ? 0 : 1; draw(); })),
      labelled("Dự đoán " + CO, bitBtn("Dự đoán số nhớ ra, bấm để đổi", st.pc, () => { st.pc = st.pc ? 0 : 1; draw(); })),
    ]);
    const bar = el("div", { style: { display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap", marginTop: "14px" } }, [
      el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Kiểm tra", onclick: check }),
      el("button", {
        type: "button", class: "btn btn-outline btn-sm", text: "Đề ngẫu nhiên",
        onclick: () => {
          const m = Math.floor(Math.random() * 8);
          st.ci = (m >> 2) & 1; st.x = (m >> 1) & 1; st.y = m & 1;
          resetAnswer(); draw();
        },
      }),
    ]);
    body.append(inputs, guess, bar);
  }

  function check() {
    const k = st.ci + st.x + st.y;
    const s = k & 1, co = k >> 1;
    const row = st.ci * 4 + st.x * 2 + st.y;
    clear(feedback);
    if (st.ps == null || st.pc == null) {
      feedback.appendChild(el("div", { class: "alert alert-warning", text: "Hãy bấm để chọn cả hai dự đoán (S và số nhớ ra) trước khi kiểm tra." }));
      return;
    }
    const okS = st.ps === s, okC = st.pc === co;
    const all = okS && okC;
    feedback.appendChild(el("div", { class: "alert " + (all ? "alert-success" : "alert-warning"), html:
      (all ? "<strong>Chính xác!</strong> " : "<strong>Chưa đúng hoàn toàn.</strong> ") +
      "S: bạn đoán " + st.ps + " → " + (okS ? "đúng" : "sai") + ". " + CO + ": bạn đoán " + st.pc + " → " + (okC ? "đúng" : "sai") + "." }));
    feedback.appendChild(el("div", { class: "small", style: { margin: "8px 0", lineHeight: "1.7" }, html:
      "Có <strong>k = " + st.ci + " + " + st.x + " + " + st.y + " = " + k + "</strong> bit 1. " +
      "Viết k nhị phân: <strong>" + (k >> 1) + "" + (k & 1) + "₂</strong>, nên " + CO + " = " + co + ", S = " + s + ". " +
      "Kiểm tra bằng công thức: S = " + st.x + " ⊕ " + st.y + " ⊕ " + st.ci + " = " + s + (k >= 2 ? "; có ít nhất hai bit 1 nên " + CO + " = 1." : "; chỉ có " + k + " bit 1 nên " + CO + " = 0.") }));
    feedback.appendChild(el("div", { class: "small text-2", text: "Hàng tương ứng trong bảng chân trị (viền tím):" }));
    feedback.appendChild(fullAdderTable(row));
  }

  draw();
  return card;
}

// Table with four rows filled in and four rows marked "?" (exercise 1). Returns an HTML string.
function partialTableHtml() {
  const rows = [
    [0, 0, 0, "0", "0"], [0, 0, 1, "?", "?"], [0, 1, 0, "?", "?"], [0, 1, 1, "0", "1"],
    [1, 0, 0, "?", "?"], [1, 0, 1, "0", "1"], [1, 1, 0, "?", "?"], [1, 1, 1, "1", "1"],
  ];
  const th = [CI, "X", "Y", "S", CO].map((h) => `<th style="text-align:center">${h}</th>`).join("");
  const tr = rows.map((r) =>
    "<tr>" + r.map((c) => `<td class="mono" style="text-align:center;background:${c === "?" ? COLORS.butter : "transparent"}">${c}</td>`).join("") + "</tr>").join("");
  return `<div style="overflow-x:auto;margin-top:6px"><table class="tbl tbl-bordered" style="width:auto;font-size:14px"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div>`;
}
