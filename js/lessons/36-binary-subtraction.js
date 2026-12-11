// Lesson 36: Trừ nhị phân và mạch trừ toàn phần — C5-L7.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { subBits } from "../utils/arith.js";
import { bitRow, columnOpTable } from "../utils/arith-ui.js";
import { fullSubtractorWidget, rippleAdderWidget } from "../utils/adders.js";

const BI = "B<sub>I</sub>";
const BO = "B<sub>O</sub>";
const XOR = "⊕";

export default {
  id: "binary-subtraction",
  order: 36,
  title: "Trừ nhị phân và mạch trừ toàn phần",
  subtitle: "Trừ từng cột, thiếu thì mượn — và xây mạch trừ toàn phần giống như mạch cộng.",
  objective:
    "Trừ hai số nhị phân theo từng cột có số mượn; lập bảng chân trị và biểu thức của mạch trừ bán phần và mạch trừ toàn phần; ghép mạch trừ 4 bit; giải thích ý nghĩa của số mượn cuối.",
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
        el("li", { html: "<strong>Trừ</strong> hai số nhị phân theo từng cột, biết khi nào phải mượn và mượn thì cột hiện tại được cộng thêm bao nhiêu." }),
        el("li", { html: "<strong>Lập</strong> bảng chân trị của mạch trừ bán phần (2 ngõ vào) và mạch trừ toàn phần (3 ngõ vào)." }),
        el("li", { html: "<strong>Rút ra</strong> <span class='mono'>D = X " + XOR + " Y " + XOR + " " + BI + "</span> và <span class='mono'>" + BO + " = " + ov("X") + "Y + " + ov("X") + BI + " + Y" + BI + "</span>, rồi so với mạch cộng toàn phần." }),
        el("li", { html: "<strong>Ghép</strong> mạch trừ toàn phần từ hai mạch trừ bán phần và một cổng OR, rồi nối chuỗi thành mạch trừ 4 bit." }),
        el("li", { html: "<strong>Giải thích</strong> số mượn cuối bằng 1 báo điều gì, và đọc kết quả khi đó." }),
      ]),
      p("<span class='small text-2'>Bạn cần biết: mạch cộng toàn phần (bài 32), cách nối chuỗi các tầng (bài 33) và cách đọc số theo bù 2 (bài 34). Bài này làm với phép trừ đúng những việc đó đã làm với phép cộng.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Tình huống: cột này không đủ để trừ",
      p("Hãy tính tay phép trừ <span class='mono'>52 − 27</span> trong hệ thập phân, chậm từng bước:"),
      el("ol", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "Cột đơn vị: <span class='mono'>2 − 7</span> không trừ được (2 nhỏ hơn 7)." }),
        el("li", { html: "Ta <strong>mượn</strong> 1 chục từ cột bên trái. 1 chục bằng <strong>10</strong> đơn vị, nên cột đơn vị trở thành <span class='mono'>10 + 2 = 12</span>." }),
        el("li", { html: "Giờ trừ được: <span class='mono'>12 − 7 = 5</span>. Ghi 5." }),
        el("li", { html: "Cột chục đã bị mượn mất 1 chục, nên chỉ còn <span class='mono'>5 − 1 = 4</span>. Rồi trừ tiếp: <span class='mono'>4 − 2 = 2</span>. Ghi 2." }),
      ]),
      p("Kết quả <span class='mono'>25</span>. Kiểm tra: 25 + 27 = 52 ✔."),
      p("<strong>Dự đoán trước:</strong> trong hệ nhị phân, cột nào đó có <span class='mono'>0 − 1</span> và ta mượn 1 từ cột bên trái. Lúc đó cột hiện tại được cộng thêm bao nhiêu: 10, 2 hay 1?"),
      el("details", { style: { marginBottom: "10px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Xem đáp án" }),
        el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Được cộng thêm <strong>2</strong>. Ở thập phân, 1 đơn vị của cột bên trái bằng 10 đơn vị của cột này vì cơ số là 10. Ở nhị phân cơ số là 2, nên 1 đơn vị của cột bên trái chỉ bằng <strong>2</strong> đơn vị của cột này. Vậy <span class='mono'>0 − 1</span> trở thành <span class='mono'>2 + 0 − 1 = 1</span>: ghi 1 và nhớ rằng đã mượn." }),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Ý tưởng cốt lõi: " }),
        el("span", { html: "phép trừ nhị phân làm đúng như thập phân, chỉ khác ở chỗ <strong>mượn 1 thì được 2</strong> (không phải 10). Số 1 mà cột bên phải đã mượn được gọi là <strong>số mượn (borrow)</strong>." }),
      ]),
      p("<strong>Phép ví von:</strong> giống như đổi một tờ tiền “hai” thành hai tờ tiền “một” để có đủ tờ lẻ trả cho người ta. <em>Chỗ khác thực tế:</em> trong mạch điện không có tờ tiền nào được đổi; số mượn chỉ là một bit mà cột bên phải gửi sang cột bên trái để báo “tôi đã dùng 1 của bạn”."),
      p("<strong>Tóm ý:</strong> khi cột không đủ để trừ, ta mượn 1 từ cột bên trái; ở nhị phân, 1 đó có giá trị 2 ở cột hiện tại."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi: quy tắc trừ một cột =====
  container.appendChild(
    section(
      "Quy tắc trừ trong một cột",
      p("Đầu tiên là tên gọi. Với phép trừ <span class='mono'>X − Y</span>:"),
      el("div", { class: "grid grid-3", style: { gap: "10px", marginBottom: "10px" } }, [
        nameCard("X", "Số bị trừ", "Minuend: số mà ta lấy bớt đi.", COLORS.sky),
        nameCard("Y", "Số trừ", "Subtrahend: số lượng được lấy đi.", COLORS.butter),
        nameCard("D", "Hiệu", "Difference: kết quả X − Y. Bài này dùng chữ D cho bit hiệu của mỗi cột.", COLORS.mint),
      ]),
      p("Tại mỗi cột, ngoài bit của X và bit của Y còn có thêm hai bit mượn (cùng cách đặt tên với số nhớ ở bài cộng):"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>" + BI + " (borrow in, mượn vào):</strong> bằng 1 nếu cột bên <em>phải</em> vừa mượn 1 từ cột này. Cột này vì thế đã mất 1, phải trừ thêm 1." }),
        el("li", { html: "<strong>" + BO + " (borrow out, mượn ra):</strong> bằng 1 nếu cột này phải mượn 1 từ cột bên <em>trái</em>. Số mượn ra của cột này chính là số mượn vào của cột bên trái." }),
      ]),
      p("Quy tắc gồm hai bước. Gọi <span class='mono'>t = X − Y − " + BI + "</span> (đây là phép trừ bình thường ba số, kết quả chỉ có thể là −2, −1, 0 hoặc 1):"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Nếu <strong>t ≥ 0</strong>: ghi D = t, không mượn (" + BO + " = 0)." }),
        el("li", { html: "Nếu <strong>t &lt; 0</strong>: mượn 1 từ cột trái, cột này được cộng thêm 2. Ghi D = t + 2 và " + BO + " = 1." }),
      ]),
      p("Bảng dưới liệt kê sáu trường hợp thường gặp (hai trường hợp còn lại, <span class='mono'>0 − 0 − 1</span> và <span class='mono'>1 − 0 − 1</span>, xuất hiện trong bảng chân trị ở phần sau):"),
      oneColumnTable(),
      p("<strong>Vì sao “0 − 1” cho ghi 1?</strong> Sau khi mượn, cột này có <span class='mono'>2 + 0 = 2</span> đơn vị, trừ 1 còn 1. Còn “1 − 1 − 1” (cột có 1, phải trừ 1 của Y và 1 do bị mượn) thì <span class='mono'>1 − 1 − 1 = −1</span> &lt; 0, nên mượn: <span class='mono'>2 − 1 = 1</span>, ghi 1."),
      el("div", { class: "grid grid-2", style: { marginTop: "10px" } }, [
        warnCard("Quên trừ số mượn ở cột kế", "Khi cột bên phải đã mượn, cột này luôn phải trừ thêm 1 (đó là " + BI + "). Quên bước này thì mọi cột bên trái sai theo, giống như quên “nhớ 1” khi cộng."),
        warnCard("Mượn mà quên cộng 2", "Ghi <span class='mono'>0 − 1 = 1</span> là đúng chỉ vì ta đã cộng 2 sau khi mượn. Nếu chỉ ghi 1 mà không nhớ ghi “mượn ra = 1” thì cột kế bên trái sẽ không biết phải trừ thêm."),
      ]),
      exampleCard("Ví dụ minh hoạ 1: phép trừ 2 bit 10 − 01 (2 − 1)", {
        given: "X = <span class='mono'>10</span>, Y = <span class='mono'>01</span>. Áp dụng quy tắc cho từng cột, bắt đầu từ cột 0 (bên phải). Cột 0 chưa bị ai mượn nên " + BI + " = 0.",
        steps: [
          ["Cột 0: X = 0, Y = 1, " + BI + " = 0. Tính t = 0 − 1 − 0 = −1.", "Đây là công thức t = X − Y − " + BI + " với số liệu của cột 0."],
          ["t = −1 &lt; 0 nên mượn: ghi D = t + 2 = 1, mượn ra " + BO + " = 1.", "Quy tắc nhánh t &lt; 0: mượn 1 từ cột trái thì cột này được cộng 2."],
          ["Cột 1: X = 1, Y = 0. Cột 0 vừa mượn nên " + BI + " = 1. Tính t = 1 − 0 − 1 = 0.", "Mượn ra của cột 0 chính là mượn vào của cột 1."],
          ["t = 0 ≥ 0 nên ghi D = 0, mượn ra " + BO + " = 0.", "Quy tắc nhánh t ≥ 0: ghi luôn t, không mượn. Đây là trường hợp 1 − 0 − 1 chưa có trong bảng trên."],
        ],
        result: "Hiệu D₁D₀ = <span class='mono'>01</span>, cột trái nhất không mượn.",
        check: "Đổi về thập phân: 10₂ = 2, 01₂ = 1, và 2 − 1 = 1 = 01₂ ✔.",
        mistake: "Quên " + BI + " ở cột 1 và tính 1 − 0 = 1 sẽ ra <span class='mono'>11</span> = 3, sai: cột 1 đã cho cột 0 mượn mất 1 nên phải trừ thêm 1.",
      }),
      exampleCard("Ví dụ minh hoạ 2: mượn lan qua cột có 0 − 0, phép 100 − 001 (4 − 1)", {
        given: "X = <span class='mono'>100</span>, Y = <span class='mono'>001</span>. Cột 0 có " + BI + " = 0.",
        steps: [
          ["Cột 0: t = 0 − 1 − 0 = −1 &lt; 0 ⇒ ghi D = −1 + 2 = 1, " + BO + " = 1.", "Nhánh t &lt; 0: cộng 2 và mượn ra 1."],
          ["Cột 1: " + BI + " = 1, t = 0 − 0 − 1 = −1 &lt; 0 ⇒ ghi D = 1, " + BO + " = 1.", "Dù X và Y của cột này đều là 0, cột vẫn phải trừ " + BI + " = 1 nên t âm và phải mượn tiếp. Đây là trường hợp 0 − 0 − 1."],
          ["Cột 2: " + BI + " = 1, t = 1 − 0 − 1 = 0 ≥ 0 ⇒ ghi D = 0, " + BO + " = 0.", "Nhánh t ≥ 0: ghi t, dừng mượn."],
        ],
        result: "Hiệu D₂D₁D₀ = <span class='mono'>011</span>, mượn ra từng cột (cột 2, 1, 0) = 0 1 1.",
        check: "100₂ = 4, 001₂ = 1, 4 − 1 = 3 = 011₂ ✔.",
        mistake: "Thấy cột 1 là “0 − 0” rồi ghi 0, không mượn, sẽ được <span class='mono'>101</span> = 5, sai. Cột 1 còn phải trừ " + BI + " = 1 mà nó không có gì để trừ, nên phải mượn.",
      }),
      p("<strong>Tóm ý:</strong> mỗi cột tính <span class='mono'>t = X − Y − " + BI + "</span>; nếu t âm thì cộng 2 và mượn ra 1."),
    ),
  );

  // ===== 4. Mạch trừ bán phần và toàn phần: bảng chân trị =====
  container.appendChild(
    section(
      "Từ phép trừ một cột đến mạch trừ",
      p("Ở bài cộng, ta biến “phép cộng một cột” thành mạch cộng. Giờ làm đúng như vậy với phép trừ. Cột ngoài cùng bên phải chưa bị ai mượn (" + BI + " = 0), nên chỉ có hai ngõ vào. Các cột còn lại có ba ngõ vào."),
      el("h3", { text: "Mạch trừ bán phần (half subtractor)", style: { fontSize: "16px", margin: "8px 0 4px" } }),
      p("<strong>Mạch trừ bán phần</strong> trừ hai bit: ngõ vào X, Y; ngõ ra D (hiệu) và " + BO + " (mượn ra). Có đúng 4 hàng:"),
      halfSubTable(),
      p("Nhìn cột D: nó bằng 1 khi X và Y <em>khác nhau</em>, nên <strong>D = X " + XOR + " Y</strong> (giống hệt bit tổng của mạch cộng bán phần). Nhìn cột " + BO + ": nó chỉ bằng 1 ở hàng <span class='mono'>0 − 1</span>, tức khi X = 0 <em>và</em> Y = 1, nên <strong>" + BO + " = " + ov("X") + "·Y</strong>. Chỗ khác với bài cộng: số nhớ là XY, còn số mượn là " + ov("X") + "Y (X bị đảo)."),
      el("div", { class: "small text-2", style: { marginBottom: "10px" }, html: "Giáo trình không có mạch trừ bán phần; bài này thêm vào để song song với mạch cộng bán phần, và sẽ dùng nó để lắp mạch toàn phần." }),
      exampleCard("Ví dụ minh hoạ 3: mạch trừ bán phần với (X, Y) = (0, 1) và (1, 0)", {
        given: "Đưa lần lượt hai cặp vào mạch trừ bán phần: (X, Y) = (0, 1), rồi (X, Y) = (1, 0). Tính D và " + BO + " bằng hai biểu thức vừa rút ra.",
        steps: [
          ["Cặp (0, 1): D = 0 " + XOR + " 1 = 1.", "XOR cho 1 khi hai bit khác nhau."],
          ["Cặp (0, 1): " + ov("X") + " = 1, nên " + BO + " = " + ov("X") + "·Y = 1·1 = 1.", "Đảo X trước, rồi AND với Y."],
          ["Cặp (1, 0): D = 1 " + XOR + " 0 = 1.", "Hai bit vẫn khác nhau nên XOR vẫn cho 1."],
          ["Cặp (1, 0): " + ov("X") + " = 0, nên " + BO + " = 0·0 = 0.", "AND có một ngõ vào bằng 0 thì ngõ ra bằng 0."],
        ],
        result: "(0, 1) cho D = 1, " + BO + " = 1. (1, 0) cho D = 1, " + BO + " = 0. Bit hiệu giống nhau, chỉ số mượn khác.",
        check: "Trừ thật: 0 − 1 &lt; 0 nên mượn, 2 + 0 − 1 = 1 (ghi 1, mượn 1) ✔. 1 − 0 = 1, không mượn ✔. Cả hai khớp hàng tương ứng của bảng trên (thử cả 4 hàng đều khớp bảng).",
        mistake: "Dùng X·" + ov("Y") + " thay cho " + ov("X") + "·Y sẽ cho (1, 0) mượn và (0, 1) không mượn, ngược hẳn. Phép trừ không giao hoán: 0 − 1 khác 1 − 0.",
      }),

      el("h3", { text: "Mạch trừ toàn phần (full subtractor)", style: { fontSize: "16px", margin: "14px 0 4px" } }),
      p("<strong>Mạch trừ toàn phần</strong> có ba ngõ vào: X (số bị trừ), Y (số trừ), " + BI + " (mượn vào); và hai ngõ ra: D (hiệu), " + BO + " (mượn ra). Phương trình viết gọn là <span class='mono'>" + BO + " D = X − Y − " + BI + "</span>."),
      p("Cách đọc <span class='mono'>" + BO + " D</span>: ghép hai bit lại và đọc như <strong>số bù 2 hai bit</strong> (bài 34): 01 = +1, 00 = 0, 11 = −1, 10 = −2. Như vậy " + BO + " = 1 đúng khi kết quả <span class='mono'>X − Y − " + BI + "</span> âm. Ví dụ hàng 0 − 1 − 0 = −1 cho <span class='mono'>" + BO + " D = 11</span>: mượn 2, còn lại 1."),
      fullSubTable(),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Về ký hiệu: " }),
        el("span", { html: "giáo trình gọi bit hiệu là S. Bài này dùng <strong>D</strong> (difference) để khỏi nhầm với bit tổng S của mạch cộng. Thứ tự cột X, Y, " + BI + " giống bảng của giáo trình." }),
      ]),
      exampleCard("Ví dụ minh hoạ 4: một hàng có kết quả −2, X Y " + BI + " = 0 1 1", {
        given: "Mạch trừ toàn phần nhận X = 0, Y = 1, " + BI + " = 1. Tìm " + BO + " D bằng phương trình " + BO + " D = X − Y − " + BI + ".",
        steps: [
          ["Tính X − Y − " + BI + " = 0 − 1 − 1 = −2.", "Đây là phép trừ thường của ba số nguyên."],
          ["Viết −2 thành số bù 2 hai bit: −2 = −2·1 + 1·0, nên " + BO + " D = <span class='mono'>10</span>.", "Trong số bù 2 hai bit, bit trái có trọng số −2, bit phải có trọng số 1 (bài 34)."],
          ["Tách ra: " + BO + " = 1, D = 0.", BO + " là bit trái, D là bit phải của cặp " + BO + " D."],
        ],
        result: BO + " = 1, D = 0.",
        check: "Theo quy tắc cột: t = −2 &lt; 0 nên mượn, D = t + 2 = 0 và " + BO + " = 1 ✔. Hàng 0 1 1 của bảng cũng ghi D = 0, " + BO + " = 1.",
        mistake: "Đọc <span class='mono'>10</span> như số không dấu (= 2) rồi nghĩ “0 − 1 − 1 = 2” là sai. Cặp " + BO + " D phải đọc theo bù 2, vì " + BO + " = 1 báo kết quả âm.",
      }),
      p("<strong>Tóm ý:</strong> mạch trừ bán phần có 2 ngõ vào (X, Y), mạch trừ toàn phần có 3 (X, Y, " + BI + "); cả hai cho ra hiệu D và số mượn ra " + BO + "."),
    ),
  );

  // ===== 5. Biểu thức của D và B_O =====
  container.appendChild(
    section(
      "Biểu thức của hiệu D và số mượn ra",
      el("h3", { html: "Hiệu D", style: { fontSize: "16px", margin: "6px 0 4px" } }),
      p("Nhìn cột D trong bảng chân trị: D = 1 ở bốn hàng <span class='mono'>001, 010, 100, 111</span> (X Y " + BI + "), tức khi <strong>số bit 1 là lẻ</strong>. Đây đúng là điều kiện của XOR ba bit. Có lý do rõ ràng cho việc này:"),
      stepList([
        {
          title: "Chẵn lẻ của t",
          body: "t = X − Y − " + BI + " &nbsp;có cùng tính chẵn lẻ với&nbsp; X + Y + " + BI,
          why: "Trừ 1 hay cộng 1 đều làm số đổi chẵn thành lẻ hoặc ngược lại. Nên đổi dấu một số hạng không thay đổi tính chẵn lẻ của tổng.",
        },
        {
          title: "Bit D chỉ phụ thuộc tính chẵn lẻ",
          body: "D = t nếu t ≥ 0, &nbsp;D = t + 2 nếu t &lt; 0",
          why: "Cộng thêm 2 không đổi tính chẵn lẻ, nên D = 1 khi t lẻ và D = 0 khi t chẵn.",
        },
        {
          title: "Kết luận",
          body: "<strong>D = X " + XOR + " Y " + XOR + " " + BI + "</strong>",
          why: "X + Y + " + BI + " lẻ đúng khi số bit 1 là lẻ, và đó chính là XOR của ba bit. Đây là cùng biểu thức với bit tổng S của mạch cộng toàn phần.",
        },
      ]),
      exampleCard("Ví dụ minh hoạ 5: tính D cho X Y " + BI + " = 1 1 1 theo hai cách", {
        given: "X = 1, Y = 1, " + BI + " = 1. Tìm D bằng lập luận chẵn lẻ, rồi bằng công thức XOR.",
        steps: [
          ["t = 1 − 1 − 1 = −1. Tổng X + Y + " + BI + " = 1 + 1 + 1 = 3.", "Bước 1 ở trên: t và X + Y + " + BI + " có cùng tính chẵn lẻ (−1 và 3 đều lẻ)."],
          ["t lẻ nên D = 1. Cụ thể t &lt; 0 nên D = t + 2 = −1 + 2 = 1.", "Bước 2: cộng 2 không đổi chẵn lẻ, nên D chỉ cần biết t lẻ hay chẵn."],
          ["Công thức: D = 1 " + XOR + " 1 " + XOR + " 1 = (1 " + XOR + " 1) " + XOR + " 1 = 0 " + XOR + " 1 = 1.", "XOR làm lần lượt từng cặp; 1 " + XOR + " 1 = 0 vì hai bit giống nhau."],
        ],
        result: "D = 1.",
        check: "Hai cách cho cùng kết quả, và hàng 1 1 1 của bảng chân trị ghi D = 1 ✔ (đã kiểm D = X " + XOR + " Y " + XOR + " " + BI + " trên đủ 8 hàng đều khớp bảng).",
        mistake: "Nghĩ “X − Y = 0 rồi trừ 1, không trừ được nên D = 0” là sai: không trừ được thì mượn, cột được cộng 2, nên D = 2 + 1 − 1 − 1 = 1.",
      }),
      el("h3", { html: "Số mượn ra " + BO, style: { fontSize: "16px", margin: "14px 0 4px" } }),
      p("Cột " + BO + " bằng 1 ở bốn hàng <span class='mono'>001, 010, 011, 111</span>, đúng những hàng mà <span class='mono'>t = X − Y − " + BI + "</span> âm. Ta tìm biểu thức bằng một mẹo đếm:"),
      stepList([
        {
          title: "Đưa phép trừ về phép đếm",
          body: ov("X") + " + Y + " + BI + " = (1 − X) + Y + " + BI + " = 1 − (X − Y − " + BI + ") = 1 − t",
          why: ov("X") + " nhận giá trị 1 − X (nếu X = 0 thì " + ov("X") + " = 1; nếu X = 1 thì " + ov("X") + " = 0). Phần còn lại chỉ là sắp xếp lại các số hạng.",
        },
        {
          title: "Điều kiện mượn",
          body: BO + " = 1 &nbsp;⇔&nbsp; t &lt; 0 &nbsp;⇔&nbsp; 1 − t ≥ 2",
          why: "Có mượn khi và chỉ khi t âm. Nếu t âm thì 1 − t ít nhất bằng 2, và ngược lại.",
        },
        {
          title: "Đọc theo số bit 1",
          body: "1 − t = số bit 1 trong ba bit (" + ov("X") + ", Y, " + BI + "). Vậy " + BO + " = 1 khi <strong>có ít nhất hai trong ba bit đó bằng 1</strong>.",
          why: "Tổng của ba bit chính là số bit 1 trong chúng, và ‘tổng ≥ 2’ nghĩa là ít nhất hai bit bằng 1. Đây là hàm đa số đã gặp ở bài 32, nhưng áp dụng cho " + ov("X") + ", Y, " + BI + ".",
        },
        {
          title: "Viết thành biểu thức",
          body: "<strong>" + BO + " = " + ov("X") + "Y + " + ov("X") + BI + " + Y" + BI + "</strong>",
          why: "Hàm đa số của ba biến (a, b, c) là ab + ac + bc. Thay a = " + ov("X") + ", b = Y, c = " + BI + ".",
        },
      ]),
      p("Kiểm tra hàng <span class='mono'>X Y " + BI + " = 0 1 1</span>: " + ov("X") + " = 1, Y = 1, " + BI + " = 1, có ba bit 1 nên " + BO + " = 1 ✔ (0 − 1 − 1 = −2, phải mượn). Kiểm tra hàng <span class='mono'>1 0 1</span>: " + ov("X") + " = 0, Y = 0, " + BI + " = 1, chỉ có một bit 1 nên " + BO + " = 0 ✔ (1 − 0 − 1 = 0)."),
      exampleCard("Ví dụ minh hoạ 6: tính " + BO + " cho X Y " + BI + " = 1 1 0", {
        given: "X = 1, Y = 1, " + BI + " = 0. Tính " + BO + " bằng mẹo đếm, rồi bằng biểu thức " + ov("X") + "Y + " + ov("X") + BI + " + Y" + BI + ".",
        steps: [
          ["Ba bit cần đếm: " + ov("X") + " = 0, Y = 1, " + BI + " = 0. Có đúng 1 bit bằng 1.", "Bước 3 ở trên: " + BO + " = 1 khi có ít nhất hai trong ba bit (" + ov("X") + ", Y, " + BI + ") bằng 1."],
          ["Một bit 1 thì chưa đủ hai, nên " + BO + " = 0.", "Mẹo đếm: số bit 1 bằng 1 − t, ở đây 1 − t = 1 &lt; 2."],
          ["Biểu thức: " + ov("X") + "Y = 0·1 = 0; " + ov("X") + BI + " = 0·0 = 0; Y" + BI + " = 1·0 = 0. OR ba số hạng: 0 + 0 + 0 = 0.", "Thay từng giá trị vào biểu thức tổng các tích."],
        ],
        result: BO + " = 0.",
        check: "Trừ thật: t = 1 − 1 − 0 = 0, không âm nên không mượn ✔. Hàng 1 1 0 của bảng chân trị ghi " + BO + " = 0.",
        mistake: "Dùng nhầm số nhớ của mạch cộng XY + X" + BI + " + Y" + BI + " sẽ ra XY = 1·1 = 1, tức báo mượn. Sai, vì 1 − 1 trừ được bình thường; phải đảo X trước khi đếm.",
      }),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "So với mạch cộng toàn phần: " }),
        el("span", { html: "D = X " + XOR + " Y " + XOR + " " + BI + " <strong>giống hệt</strong> S = X " + XOR + " Y " + XOR + " C<sub>I</sub>. Còn " + BO + " chỉ khác C<sub>O</sub> = XY + C<sub>I</sub>X + C<sub>I</sub>Y ở một chỗ: biến X được thay bằng " + ov("X") + "." }),
      ]),
      el("div", { class: "grid grid-2", style: { marginTop: "10px" } }, [
        warnCard("Đảo nhầm biến", "Số mượn là <strong>" + ov("X") + "Y</strong>, không phải X" + ov("Y") + ". Chỉ khi X = 0 mà Y = 1 (số bị trừ nhỏ hơn số trừ) mới phải mượn. Hàng 1 − 0 không bao giờ mượn."),
        warnCard("Nhầm D với S", "D và S có cùng công thức XOR ba bit nhưng khác ý nghĩa: S là bit tổng của phép cộng, D là bit hiệu của phép trừ. Ở mạch trừ ta đọc D, " + BO + "; ở mạch cộng ta đọc S, C<sub>O</sub>."),
      ]),
      p("<strong>Tóm ý:</strong> D = X " + XOR + " Y " + XOR + " " + BI + "; " + BO + " = " + ov("X") + "Y + " + ov("X") + BI + " + Y" + BI + " (hàm đa số của " + ov("X") + ", Y, " + BI + ")."),
    ),
  );

  // ===== 6. Ghép mạch =====
  container.appendChild(
    section(
      "Ghép mạch: hai mạch trừ bán phần và một cổng OR",
      p("Giống mạch cộng toàn phần, ta xem phép trừ ba số là <strong>hai lần trừ hai số</strong>: trừ Y khỏi X trước, rồi trừ " + BI + " khỏi kết quả. Mỗi lần trừ là một mạch trừ bán phần (HS)."),
      stepList([
        {
          title: "HS thứ nhất: X − Y",
          body: "D<sub>1</sub> = X " + XOR + " Y &nbsp;&nbsp; B<sub>1</sub> = " + ov("X") + "·Y",
          why: "Đây đúng là hai phương trình của mạch trừ bán phần. D₁ và B₁ là tên tạm cho hai tín hiệu trung gian.",
        },
        {
          title: "HS thứ hai: D₁ − " + BI,
          body: "D = D<sub>1</sub> " + XOR + " " + BI + " &nbsp;&nbsp; B<sub>2</sub> = " + ov("D<sub>1</sub>") + "·" + BI,
          why: "Ta trừ " + BI + " khỏi kết quả D₁. Bit hiệu cuối cùng D = (X ⊕ Y) ⊕ " + BI + ", đúng biểu thức ở phần trước. B₂ = 1 khi D₁ = 0 mà phải trừ 1, tức phải mượn lần nữa.",
        },
        {
          title: "Cổng OR gom hai số mượn",
          body: BO + " = B<sub>1</sub> + B<sub>2</sub>",
          why: "Lần trừ nào phải mượn thì cả phép trừ cũng phải mượn. Hai lần mượn không bao giờ cùng xảy ra: B₁ = 1 nghĩa là X = 0, Y = 1, khi đó D₁ = 1 nên B₂ = 0.",
        },
      ]),
      p("Cách nối cũng giống mạch cộng: HS₂ nhận D₁ từ HS₁; cổng NOT đảo X (ở HS₁) và D₁ (ở HS₂) trước khi vào cổng AND. Tổng cộng cần <strong>2 cổng XOR + 2 cổng NOT + 2 cổng AND + 1 cổng OR</strong>, mọi cổng có tối đa 2 ngõ vào."),
      p("Dạng này cho cùng giá trị với biểu thức " + ov("X") + "Y + " + ov("X") + BI + " + Y" + BI + " trên cả 8 hàng của bảng chân trị. Ví dụ hàng <span class='mono'>0 0 1</span>: B₁ = 1·0 = 0; D₁ = 0 nên " + ov("D<sub>1</sub>") + " = 1 và B₂ = 1·1 = 1; vậy " + BO + " = 0 + 1 = 1, khớp bảng."),
      exampleCard("Ví dụ minh hoạ 7: cho X Y " + BI + " = 0 1 1 đi qua hai mạch trừ bán phần", {
        given: "X = 0, Y = 1, " + BI + " = 1. Tính D₁, B₁, D, B₂ và " + BO + " theo đúng thứ tự tín hiệu đi trong mạch.",
        steps: [
          ["HS₁: D₁ = 0 " + XOR + " 1 = 1; B₁ = " + ov("X") + "·Y = 1·1 = 1.", "HS₁ chỉ nhìn X và Y, dùng hai phương trình mạch trừ bán phần."],
          ["HS₂: D = D₁ " + XOR + " " + BI + " = 1 " + XOR + " 1 = 0.", "HS₂ nhận D₁ từ HS₁ và " + BI + " từ bên ngoài."],
          ["HS₂: " + ov("D<sub>1</sub>") + " = 0, nên B₂ = 0·1 = 0.", "D₁ = 1 nên trừ " + BI + " = 1 không cần mượn thêm."],
          ["OR: " + BO + " = B₁ + B₂ = 1 + 0 = 1.", "Một lần trừ đã mượn thì cả phép trừ phải mượn."],
        ],
        result: "D = 0, " + BO + " = 1.",
        check: "Bảng chân trị hàng 0 1 1: 0 − 1 − 1 = −2, D = 0, " + BO + " = 1 ✔. Biểu thức gọn: " + ov("X") + "Y + " + ov("X") + BI + " + Y" + BI + " = 1 + 1 + 1 = 1 ✔ (thử cả 8 hàng, hai dạng mạch đều khớp bảng).",
        mistake: "Gom hai số mượn bằng cổng AND (B₁·B₂ = 1·0 = 0) sẽ báo không mượn, sai. Vì B₁ và B₂ không bao giờ cùng bằng 1, cổng AND luôn cho 0; phải dùng OR.",
      }),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình" }),
        el("div", { class: "small", style: { marginTop: "4px" }, html: "Bài này tự vẽ mạch trừ toàn phần theo hai biểu thức D và " + BO + " đã chứng minh ở trên. Nếu sơ đồ trong sách khác cách nối cổng, hãy so lại bằng bảng chân trị: hai mạch đúng thì cho cùng kết quả trên cả 8 hàng." }),
      ]),
      el("h3", { text: "Nối chuỗi thành mạch trừ 4 bit", style: { fontSize: "16px", margin: "16px 0 4px" } }),
      p("Giống như mạch cộng 4 bit: dùng 4 mạch trừ toàn phần (viết tắt FS), mỗi cột một mạch. Nối " + BO + " của tầng i vào " + BI + " của tầng i + 1. Tầng 0 chưa bị ai mượn nên " + BI + " = 0 (nối GND). Ta gọi <strong>B<sub>i</sub></strong> là số mượn <em>ra</em> của tầng i, giống C<sub>i</sub> ở bài trước; <strong>B<sub>3</sub> là số mượn cuối</strong>."),
      p("<strong>Số mượn cuối B₃ = 1 nói lên điều gì?</strong> Cột trái nhất vẫn phải mượn, mà bên trái nó không còn cột nào để mượn. Nghĩa là <strong>số bị trừ nhỏ hơn số trừ</strong> (X &lt; Y) và hiệu thật là số âm. Khi đó 4 bit D₃D₂D₁D₀ cho giá trị <span class='mono'>X − Y + 2⁴ = X − Y + 16</span>, vì mượn cột thứ năm (không có) tương đương cộng thêm 16. Nếu hiệu nằm trong khoảng −8 … −1 thì dãy bit đó cũng chính là dạng bù 2 của hiệu âm (bài 34); xem Ví dụ minh hoạ 8 và 9 ngay dưới."),
      exampleCard("Ví dụ minh hoạ 8: mạch trừ 4 bit với X = 0011, Y = 0101 (3 − 5)", {
        given: "X₃X₂X₁X₀ = <span class='mono'>0011</span>, Y₃Y₂Y₁Y₀ = <span class='mono'>0101</span>, " + BI + " tầng 0 = 0. Tính D và số mượn ra B<sub>i</sub> của từng tầng FS.",
        steps: [
          ["Tầng 0: X = 1, Y = 1, " + BI + " = 0 ⇒ t = 0 ⇒ D₀ = 0, B₀ = 0.", "Mỗi tầng là một mạch trừ toàn phần: tính t = X − Y − " + BI + ", âm thì cộng 2 và mượn."],
          ["Tầng 1: X = 1, Y = 0, " + BI + " = B₀ = 0 ⇒ t = 1 ⇒ D₁ = 1, B₁ = 0.", BI + " của tầng 1 được nối với B₀."],
          ["Tầng 2: X = 0, Y = 1, " + BI + " = B₁ = 0 ⇒ t = −1 ⇒ D₂ = 1, B₂ = 1.", "t âm nên tầng 2 mượn từ tầng 3."],
          ["Tầng 3: X = 0, Y = 0, " + BI + " = B₂ = 1 ⇒ t = −1 ⇒ D₃ = 1, B₃ = 1.", "Tầng 3 không có gì để trừ ngoài số mượn, nên lại phải mượn; bên trái không còn tầng nào."],
        ],
        result: "D₃D₂D₁D₀ = <span class='mono'>1110</span>, số mượn cuối B₃ = 1.",
        check: "B₃ = 1 báo X &lt; Y, đúng vì 3 &lt; 5. Không dấu: 1110₂ = 14 = 3 − 5 + 16 ✔. Hiệu −2 nằm trong −8 … −1 nên đọc bù 2: 1110 = −8 + 4 + 2 = −2 = 3 − 5 ✔.",
        mistake: "Tính từng tầng với " + BI + " = 0 (quên nối B<sub>i</sub> sang tầng kế) sẽ ra <span class='mono'>0110</span> = 6, sai: tầng 3 không biết tầng 2 đã mượn.",
      }),
      exampleCard("Ví dụ minh hoạ 9: hiệu âm quá −8, X = 0001, Y = 1100 (1 − 12)", {
        given: "X = <span class='mono'>0001</span>, Y = <span class='mono'>1100</span>, " + BI + " tầng 0 = 0. Tìm 4 bit D, số mượn cuối, rồi tìm hiệu thật.",
        steps: [
          ["Tầng 0: t = 1 − 0 − 0 = 1 ⇒ D₀ = 1, B₀ = 0. Tầng 1: t = 0 − 0 − 0 = 0 ⇒ D₁ = 0, B₁ = 0.", "Hai tầng đầu trừ được, không mượn."],
          ["Tầng 2: t = 0 − 1 − 0 = −1 ⇒ D₂ = 1, B₂ = 1.", "t âm: cộng 2 và mượn ra 1."],
          ["Tầng 3: t = 0 − 1 − 1 = −2 ⇒ D₃ = 0, B₃ = 1.", "t = −2: cộng 2 được 0, vẫn mượn ra 1."],
          ["4 bit là <span class='mono'>0101</span> = 5, và 5 = X − Y + 16. Vậy hiệu thật X − Y = 5 − 16 = −11.", "Khi B₃ = 1, bốn bit bằng X − Y + 16 (đã giải thích ở trên), nên trừ lại 16."],
        ],
        result: "D₃D₂D₁D₀ = <span class='mono'>0101</span>, B₃ = 1, hiệu thật −11.",
        check: "Thập phân: 1 − 12 = −11 ✔.",
        mistake: "Đọc <span class='mono'>0101</span> theo bù 2 ra +5 là sai. Hiệu −11 nhỏ hơn −8 nên 4 bit bù 2 không chứa nổi; chỉ khi hiệu nằm trong −8 … −1 mới đọc thẳng 4 bit theo bù 2 được. Ở đây phải dùng thêm B₃.",
      }),
      p("<strong>Tóm ý:</strong> mạch trừ toàn phần = 2 mạch trừ bán phần + 1 cổng OR; nối n tầng thành mạch trừ n bit; số mượn cuối = 1 báo X &lt; Y."),
    ),
  );

  // ===== 7. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      p("Ta làm từ cột 0 (bên phải) sang trái. <strong>Vì sao đúng thứ tự này?</strong> Cột bên phải có thể mượn từ cột bên trái, nên muốn biết cột trái còn lại bao nhiêu thì phải làm cột phải trước, giống như khi cộng có nhớ."),

      el("h3", { html: "Ví dụ 1: 1101 − 0110 (13 − 6)", style: { fontSize: "16px", margin: "10px 0 4px" } }),
      p("<span class='small text-2'>Đầu vào: X = 1101 (số bị trừ), Y = 0110 (số trừ), cột 0 chưa bị mượn nên " + BI + " = 0.</span>"),
      stepList([
        { title: "Cột 0", body: "1 − 0 = 1 &nbsp;⇒&nbsp; ghi 1, mượn ra 0", why: "1 đủ để trừ 0 nên không cần mượn." },
        { title: "Cột 1", body: "0 − 1 &lt; 0 ⇒ mượn: 2 + 0 − 1 = 1 &nbsp;⇒&nbsp; ghi 1, mượn ra 1", why: "0 nhỏ hơn 1 nên mượn 1 từ cột 2. Mượn thì cột này được cộng thêm 2 (không phải 10)." },
        { title: "Cột 2", body: "1 − 1 − 1 = −1 &lt; 0 ⇒ mượn: 2 + 1 − 1 − 1 = 1 &nbsp;⇒&nbsp; ghi 1, mượn ra 1", why: "Cột 2 vừa bị cột 1 mượn mất 1, nên phải trừ thêm 1 (" + BI + " = 1). Tổng cộng phải trừ 2 mà chỉ có 1, nên cột 2 lại mượn từ cột 3." },
        { title: "Cột 3", body: "1 − 0 − 1 = 0 &nbsp;⇒&nbsp; ghi 0, mượn ra 0", why: "Cột 3 bị cột 2 mượn mất 1, còn 0. Không âm nên không phải mượn thêm." },
      ]),
      subTable("1101", "0110", 4),
      p("<strong>Kết quả:</strong> D₃D₂D₁D₀ = <span class='mono'>0111</span> = 7, số mượn cuối B₃ = 0. Kiểm tra bằng cộng: 7 + 6 = 13 ✔ (cộng lại số trừ phải ra số bị trừ)."),
      p("<strong>Hai hàng mượn, đừng nhầm.</strong> Hàng <em>mượn ra</em> B₃B₂B₁B₀ = <span class='mono'>0 1 1 0</span>: cột nào đã mượn từ bên trái. Hàng <em>mượn vào cột</em> trong bảng (hàng trên cùng) = <span class='mono'>1 1 0</span> ở cột 3, 2, 1 và cột 0 để trống (không ai mượn của nó). Hai hàng lệch nhau một cột: mượn vào cột i = mượn ra của cột i − 1."),
      tryIt(
        "Tự thử: tính <span class='mono'>1001 − 0011</span> (9 − 3). Dự đoán D₃D₂D₁D₀ và hàng mượn ra trước khi mở đáp án.",
        "Cột 0: 1 − 1 = 0, không mượn. Cột 1: 0 − 1 &lt; 0 ⇒ 2 + 0 − 1 = 1, mượn ra 1. Cột 2: 0 − 0 − 1 = −1 ⇒ 2 + 0 − 0 − 1 = 1, mượn ra 1. Cột 3: 1 − 0 − 1 = 0, không mượn. Kết quả <span class='mono'>0110</span> = 6 ✔ (9 − 3). Mượn ra B₃B₂B₁B₀ = 0 1 1 0.",
      ),

      el("h3", { html: "Ví dụ 2: 1010 − 0011 (10 − 3), mượn lan qua nhiều cột", style: { fontSize: "16px", margin: "18px 0 4px" } }),
      stepList([
        { title: "Cột 0", body: "0 − 1 &lt; 0 ⇒ 2 + 0 − 1 = 1 &nbsp;⇒&nbsp; ghi 1, mượn ra 1", why: "Cột 0 chưa bị mượn; 0 nhỏ hơn 1 nên mượn và được cộng 2." },
        { title: "Cột 1", body: "1 − 1 − 1 = −1 ⇒ 2 + 1 − 1 − 1 = 1 &nbsp;⇒&nbsp; ghi 1, mượn ra 1", why: "Cột 0 đã mượn nên cột 1 phải trừ thêm 1 (" + BI + " = 1); t âm nên mượn tiếp." },
        { title: "Cột 2", body: "0 − 0 − 1 = −1 ⇒ 2 + 0 − 0 − 1 = 1 &nbsp;⇒&nbsp; ghi 1, mượn ra 1", why: "Bit X và Y đều 0 nhưng vẫn còn " + BI + " = 1 phải trừ, nên lại mượn." },
        { title: "Cột 3", body: "1 − 0 − 1 = 0 &nbsp;⇒&nbsp; ghi 0, mượn ra 0", why: "Cột 3 có 1, trừ đi số mượn còn 0; không âm nên chuỗi mượn dừng ở đây." },
      ]),
      subTable("1010", "0011", 4),
      p("<strong>Kết quả:</strong> <span class='mono'>0111</span> = 7 ✔ (10 − 3). Mượn ra B₃…B₀ = <span class='mono'>0 1 1 1</span>. Ba cột liên tiếp cùng mượn: số mượn cũng “lan” từ phải sang trái giống số nhớ ở mạch cộng nối tiếp."),

      el("h3", { html: "Ví dụ 3: số bị trừ nhỏ hơn số trừ, 0101 − 1000 (5 − 8)", style: { fontSize: "16px", margin: "18px 0 4px" } }),
      stepList([
        { title: "Cột 0, 1, 2", body: "1 − 0 = 1; &nbsp;0 − 0 = 0; &nbsp;1 − 0 = 1 &nbsp;⇒&nbsp; không mượn", why: "Ba cột này có bit X không nhỏ hơn bit Y nên đều trừ được." },
        { title: "Cột 3", body: "0 − 1 &lt; 0 ⇒ 2 + 0 − 1 = 1 &nbsp;⇒&nbsp; ghi 1, mượn ra 1", why: "Cột 3 phải mượn, nhưng bên trái nó không còn cột nào. Mạch vẫn ‘mượn’ một đơn vị trọng số 2⁴ = 16 không có thật." },
      ]),
      subTable("0101", "1000", 4),
      p("<strong>Kết quả:</strong> bốn bit <span class='mono'>1101</span>, số mượn cuối B₃ = 1. Đọc theo hai cách:"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Không dấu: 1101 = 13 = 5 − 8 + 16. Đúng như phần trước đã nói, kết quả bị cộng thêm 16 vì mượn 16 không có thật." }),
        el("li", { html: "Bù 2 (bài 34): 1101 = −8 + 4 + 1 = <strong>−3</strong> = 5 − 8 ✔. Đây là hiệu thật." }),
      ]),
      p("Hai cách đọc cùng một dãy bit; số mượn cuối B₃ = 1 là lời nhắc “hiệu đang âm”."),
      tryIt(
        "Tự thử: tính <span class='mono'>0010 − 0111</span> (2 − 7). Cho biết bốn bit kết quả, số mượn cuối, và giá trị khi đọc theo bù 2.",
        "Cột 0: 0 − 1 ⇒ ghi 1, mượn 1. Cột 1: 1 − 1 − 1 = −1 ⇒ ghi 1, mượn 1. Cột 2: 0 − 1 − 1 = −2 ⇒ 2 + 0 − 1 − 1 = 0, ghi 0, mượn 1. Cột 3: 0 − 0 − 1 = −1 ⇒ ghi 1, mượn 1. Kết quả <span class='mono'>1011</span>, B₃ = 1. Không dấu: 11 = 2 − 7 + 16. Bù 2: 1011 = −8 + 2 + 1 = −5 ✔.",
      ),
      el("div", { class: "card card-soft-sky", style: { padding: "12px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ thực tế: tiền thối ở máy tính tiền", style: { marginTop: 0 } }),
        el("p", { class: "small", html: "Máy tính tiền phải tính <strong>tiền thối = tiền khách đưa − tiền hóa đơn</strong>. Giả sử số tiền được lưu bằng nhị phân 8 bit. Khách đưa 100 (nghìn đồng), hóa đơn là 63. Phần cứng trừ <span class='mono'>0110 0100 − 0011 1111</span>." }),
        el("p", { class: "small", html: "Cột 0 đến cột 5 đều phải mượn, nên số mượn <strong>lan qua 6 cột</strong> giống như ví dụ 2. Kết quả <span class='mono'>0010 0101</span> = 37 (nghìn đồng), số mượn cuối = 0 (đã đủ tiền). Nếu khách chỉ đưa 50 và hóa đơn là 63, số mượn cuối = 1: đó là tín hiệu “chưa đủ tiền”, máy phải báo thay vì in ra một số tiền thối vô nghĩa." }),
        el("p", { class: "small", style: { marginBottom: 0 }, html: "<strong>Hãy thử:</strong> ở phần A của mục “Minh họa tương tác”, chọn một phép có X nhỏ hơn Y và xem số mượn cuối." }),
      ]),
      p("<strong>Tóm ý:</strong> mỗi cột trừ X − Y − mượn vào; âm thì cộng 2 và mượn ra; số mượn cuối = 1 nghĩa là hiệu âm."),
    ),
  );

  // ===== 8. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác",
      el("h3", { text: "A. Tự trừ từng cột, rồi kiểm tra", style: { fontSize: "16px", margin: "6px 0" } }),
      p("Chọn số bị trừ X và số trừ Y bằng cách bấm từng bit. Với mỗi cột, <strong>tự dự đoán</strong> bit ghi và số mượn ra, rồi bấm “Kiểm tra”. Thử các phép mẫu để thấy mượn lan qua nhiều cột, và phép có X nhỏ hơn Y."),
      subPlayground(),
      el("h3", { text: "B. Mạch trừ toàn phần: dự đoán, rồi theo dõi tín hiệu", style: { fontSize: "16px", margin: "20px 0 6px" } }),
      p("Đặt ba ngõ vào X, Y, " + BI + ", đoán D và " + BO + ", rồi bấm “Kiểm tra”. Bảng chân trị chỉ hiện ra sau khi bạn trả lời."),
      subPredictGame(),
      p("Bây giờ nhìn bên trong mạch. Tín hiệu đi từ trái sang phải. X và Y vào <strong>XOR₁</strong> (ra D₁) và vào <strong>AND₁</strong> sau khi X đi qua cổng NOT (ra B₁): đó là mạch trừ bán phần thứ nhất. D₁ đi tiếp cùng với " + BI + " vào <strong>XOR₂</strong> (ra D), còn D₁ qua cổng NOT rồi cùng " + BI + " vào <strong>AND₂</strong> (ra B₂): đó là mạch trừ bán phần thứ hai. Cuối cùng cổng <strong>OR</strong> gom B₁ và B₂ thành " + BO + ". Dây màu cam mang mức 1, dây màu xanh mang mức 0."),
      fullSubtractorWidget(),
      el("div", { class: "card", style: { padding: "12px", background: COLORS.surface2, marginTop: "10px" } }, [
        el("div", { style: { fontWeight: "700", marginBottom: "4px" }, text: "Thử thách khi bạn bấm mạch" }),
        el("ol", { class: "small", style: { lineHeight: "1.8", margin: "0", paddingLeft: "20px" } }, [
          el("li", { html: "Đặt " + BI + " = 0 rồi thử bốn tổ hợp của X, Y. Tổ hợp nào làm " + BO + " = 1? Có đúng một tổ hợp không?" }),
          el("li", { html: "Tìm mọi tổ hợp cho " + BO + " = 1. Có đúng 4 tổ hợp không? Với mỗi tổ hợp, kết quả X − Y − " + BI + " có âm không?" }),
          el("li", { html: "Tìm một tổ hợp mà <em>cả hai</em> số mượn B₁ và B₂ cùng bằng 1. (Gợi ý: xem lại phần ghép mạch.)" }),
        ]),
      ]),
      el("h3", { text: "C. Mạch trừ 4 bit", style: { fontSize: "16px", margin: "20px 0 6px" } }),
      p("Mỗi khối “FS” là một mạch trừ toàn phần. Bấm các bit của X, Y và " + BI + " của tầng 0. Số mượn chạy từ <strong>phải sang trái</strong>: " + BO + " của tầng này là " + BI + " của tầng bên cạnh. Hãy tự tính trước bằng bảng cột rồi so với mạch."),
      rippleAdderWidget(4, { mode: "sub" }),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Gợi ý thử nghiệm" }),
        el("ol", { style: { lineHeight: "1.9", margin: "6px 0 0" } }, [
          el("li", { html: "Đặt X = 1101, Y = 0110, " + BI + " = 0. Đối chiếu với Ví dụ 1 (kết quả 0111)." }),
          el("li", { html: "Đặt X = 0101, Y = 1000. Số mượn cuối bằng mấy? Đọc bốn bit D theo bù 2 có ra −3 không?" }),
          el("li", { html: "Đặt X = 1000, Y = 0001 (8 − 1). Số mượn lan qua mấy tầng? Kết quả bằng bao nhiêu? Rồi bấm " + BI + " của tầng 0 thành 1 và xem kết quả đổi thế nào." }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> mạch trừ n bit làm đúng điều ta làm tay: mỗi tầng một phép trừ ba số, số mượn đi từ tầng thấp lên tầng cao."),
    ),
  );

  // ===== 9. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("binary-subtraction", [
      {
        prompt: "Trong một cột chưa bị mượn (" + BI + " = 0), phép trừ 0 − 1 cho kết quả nào?",
        options: [
          { label: "Ghi 1, mượn ra 1" },
          { label: "Ghi 1, mượn ra 0" },
          { label: "Ghi 0, mượn ra 1" },
          { label: "Không trừ được" },
        ],
        answer: 0,
        hint: "Mượn 1 từ cột bên trái thì cột này được cộng thêm bao nhiêu?",
        explanation: "0 nhỏ hơn 1 nên phải mượn. Mượn 1 từ cột trái cho cột này thêm 2, nên tính 2 + 0 − 1 = 1: ghi 1 và mượn ra 1. “Ghi 1, mượn ra 0” quên bước mượn; “ghi 0, mượn ra 1” tính sai phép 2 − 1.",
      },
      {
        prompt: "Biểu thức nào đúng cho bit hiệu D của mạch trừ toàn phần?",
        options: [
          { label: "D = X " + XOR + " Y " + XOR + " " + BI },
          { label: "D = " + ov("X") + "Y" },
          { label: "D = XY + " + BI },
          { label: "D = X " + XOR + " Y" },
        ],
        answer: 0,
        hint: "D = 1 khi số bit 1 trong ba ngõ vào là lẻ.",
        explanation: "X − Y − " + BI + " và X + Y + " + BI + " cùng tính chẵn lẻ, nên D là XOR của cả ba ngõ vào. " + ov("X") + "Y là biểu thức của số mượn ở mạch trừ bán phần. X ⊕ Y bỏ quên " + BI + ".",
      },
      {
        prompt: "Biểu thức nào đúng cho số mượn ra " + BO + " của mạch trừ toàn phần?",
        options: [
          { label: BO + " = XY + X" + BI + " + Y" + BI },
          { label: BO + " = " + ov("X") + "Y + " + ov("X") + BI + " + Y" + BI },
          { label: BO + " = " + ov("X") + ov("Y") + " + " + BI },
          { label: BO + " = X " + XOR + " Y" },
        ],
        answer: 1,
        hint: "Đó là hàm đa số của ba tín hiệu nào?",
        explanation: BO + " = 1 khi ít nhất hai trong ba bit (" + ov("X") + ", Y, " + BI + ") bằng 1. Biểu thức đầu là số nhớ của mạch cộng (X không bị đảo). Hai biểu thức còn lại không khớp bảng chân trị: " + ov("X") + ov("Y") + " + " + BI + " cho 1 ở hàng 0 0 0 (0 − 0 − 0 không mượn), còn X ⊕ Y cho 0 ở hàng 1 1 1 (mà ở đó 1 − 1 − 1 phải mượn).",
      },
      {
        prompt: "Tính 1100 − 0101 (12 − 5).",
        options: [{ label: "0111" }, { label: "1001" }, { label: "0110" }, { label: "1011" }],
        answer: 0,
        hint: "Đổi sang thập phân để kiểm tra: 12 − 5 bằng bao nhiêu?",
        explanation: "12 − 5 = 7 = 0111. Từng cột: cột 0 mượn (ghi 1), cột 1 trừ thêm số mượn nên lại mượn (ghi 1), cột 2 cũng mượn (ghi 1), cột 3 là 1 − 0 − 1 = 0.",
      },
      {
        prompt: "Số mượn cuối của mạch trừ 4 bit bằng 1 nghĩa là gì?",
        options: [
          { label: "Kết quả luôn đúng" },
          { label: "Số bị trừ nhỏ hơn số trừ" },
          { label: "Mạch bị hỏng" },
          { label: "Tràn số có dấu" },
        ],
        answer: 1,
        hint: "Cột trái nhất cần mượn nhưng không còn cột nào bên trái.",
        explanation: "Mượn cuối bằng 1 nghĩa là hiệu thật là số âm, tức X < Y. Khi đó 4 bit cho giá trị X − Y + 16. Đây là tình huống bình thường, không phải lỗi mạch, và cũng chưa phải tràn có dấu.",
      },
    ]),
  );

  // ===== 10. Bài tập tự luyện =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "Tính <span class='mono'>1100 − 0101</span> (12 − 5). Ghi hiệu 4 bit và số mượn ra của từng cột.",
        [
          "Làm từ cột 0. Với mỗi cột tính t = X − Y − mượn vào; nếu t âm thì cộng 2 và mượn ra 1.",
          "Cột 0: 0 − 1 cần mượn. Cột 1 phải trừ thêm số mượn đó.",
        ],
        "Cột 0: 0 − 1 ⇒ 2 + 0 − 1 = 1, ghi 1, mượn ra 1. Cột 1: 0 − 0 − 1 = −1 ⇒ ghi 1, mượn ra 1. Cột 2: 1 − 1 − 1 = −1 ⇒ ghi 1, mượn ra 1. Cột 3: 1 − 0 − 1 = 0, ghi 0, không mượn. Hiệu <span class='mono'>0111</span> = 7 ✔. Mượn ra B₃…B₀ = 0 1 1 1.",
      ),
      exercise(
        "Bài 2 (số bị trừ nhỏ hơn số trừ)",
        "Tính <span class='mono'>0110 − 1001</span> (6 − 9). Cho biết bốn bit kết quả, số mượn cuối, và giá trị khi đọc theo bù 2.",
        [
          "Cột 0 có 0 − 1, phải mượn. Cột 1 sẽ bị mượn mất 1.",
          "Số mượn cuối bằng 1 thì bốn bit bằng X − Y + 16. Đọc theo bù 2 để ra hiệu thật.",
        ],
        "Cột 0: 0 − 1 ⇒ ghi 1, mượn ra 1. Cột 1: 1 − 0 − 1 = 0, ghi 0, không mượn. Cột 2: 1 − 0 = 1, ghi 1. Cột 3: 0 − 1 ⇒ ghi 1, mượn ra 1. Kết quả <span class='mono'>1101</span>, số mượn cuối 1. Không dấu: 13 = 6 − 9 + 16. Bù 2: 1101 = −3 ✔.",
      ),
      exercise(
        "Bài 3 (so sánh mạch trừ với mạch cộng)",
        "Điền cột D và " + BO + " của bảng chân trị mạch trừ toàn phần rồi so với mạch cộng toàn phần (với " + BI + " đóng vai C<sub>I</sub>). Cột nào <em>giống</em>, cột nào <em>khác</em>?<br>" + blankFsTableHtml(),
        [
          "Mỗi hàng tính t = X − Y − " + BI + ". Nếu t ≥ 0 thì D = t, " + BO + " = 0. Nếu t &lt; 0 thì D = t + 2, " + BO + " = 1.",
          "So cột D với bit tổng S của FA: chỉ cần so XOR ba bit.",
          "So " + BO + " với C<sub>O</sub> = 1 khi có ít nhất hai bit 1 trong (X, Y, " + BI + "). Chú ý các hàng mà Y và " + BI + " khác nhau.",
        ],
        "Bảng đầy đủ (X Y " + BI + " → D, " + BO + "): 000 → 0, 0; 001 → 1, 1; 010 → 1, 1; 011 → 0, 1; 100 → 1, 0; 101 → 0, 0; 110 → 0, 0; 111 → 1, 1. Cột D <strong>giống hệt</strong> cột S của FA vì cả hai là XOR ba bit. Cột " + BO + " <strong>khác</strong> cột C<sub>O</sub> ở 4 hàng 001, 010, 101, 110 (đúng các hàng có Y ≠ " + BI + "), và giống ở 4 hàng còn lại. Lý do: " + BO + " là hàm đa số của (" + ov("X") + ", Y, " + BI + ") còn C<sub>O</sub> là hàm đa số của (X, Y, C<sub>I</sub>). Khi Y và " + BI + " khác nhau thì kết quả đa số phụ thuộc vào ngõ thứ ba, nên đảo X làm kết quả đảo theo; khi Y = " + BI + " thì đa số đã quyết định bởi hai ngõ này.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Vì sao khi mượn 1 từ cột bên trái thì cột hiện tại được cộng thêm <strong>2</strong>, không phải 10 như khi trừ thập phân? Hãy giải thích bằng lời của bạn.",
        [
          "Trọng số của một cột so với cột bên phải nó gấp bao nhiêu lần?",
          "Nhớ lại vì sao ở thập phân là 10: 1 chục bằng bao nhiêu đơn vị?",
        ],
        "Mỗi cột bên trái có trọng số gấp cơ số lần cột bên phải. Ở nhị phân cơ số là 2, nên 1 đơn vị của cột trái bằng đúng 2 đơn vị của cột hiện tại. Ở thập phân cơ số là 10 nên 1 chục bằng 10 đơn vị. Mượn thực chất là đổi 1 đơn vị lớn hơn thành các đơn vị nhỏ hơn có cùng giá trị, vì vậy số đơn vị nhận được luôn bằng cơ số.",
      ),
    ),
  );

  // ===== 11. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Mỗi cột tính <strong>t = X − Y − " + BI + "</strong>; nếu t âm thì <strong>mượn 1 từ cột trái, cột này được cộng thêm 2</strong>, ghi t + 2 và " + BO + " = 1.",
        "<strong>Mạch trừ bán phần:</strong> D = X " + XOR + " Y, " + BO + " = " + ov("X") + "Y. <strong>Mạch trừ toàn phần:</strong> D = X " + XOR + " Y " + XOR + " " + BI + ", " + BO + " = " + ov("X") + "Y + " + ov("X") + BI + " + Y" + BI + " (giống mạch cộng, chỉ khác X bị đảo ở số mượn).",
        "Mạch trừ toàn phần = <strong>2 mạch trừ bán phần + 1 cổng OR</strong>; mạch trừ n bit là n mạch nối chuỗi, " + BO + " tầng này vào " + BI + " tầng sau, " + BI + " tầng 0 = 0.",
        "<strong>Số mượn cuối = 1</strong> báo số bị trừ nhỏ hơn số trừ; bốn bit khi đó bằng X − Y + 16, và nếu hiệu nằm trong −8 … −1 thì đọc theo bù 2 sẽ ra đúng hiệu âm. Máy tính tiền dùng tín hiệu này để biết khách đưa chưa đủ tiền.",
        "Bài tiếp theo: ta đã có mạch cộng và mạch trừ riêng. Có cách nào <strong>trừ mà không cần mạch trừ</strong>, chỉ dùng mạch cộng? Câu trả lời nằm ở số bù 2.",
      ]),
    ),
  );
}

// ============================================================================
// Helpers: small layout pieces
// ============================================================================

// Card naming one symbol (name, role, short description).
function nameCard(name, role, desc, bg) {
  return el("div", { class: "card", style: { padding: "10px", background: bg } }, [
    el("div", { class: "mono", style: { fontSize: "17px", fontWeight: "700" }, html: name }),
    el("div", { class: "small", style: { fontWeight: "600" }, text: role }),
    el("div", { class: "small text-2", html: desc }),
  ]);
}

// Small warning card for "common mistakes".
function warnCard(title, html) {
  return el("div", { class: "card card-soft-peach" }, [
    el("h3", { html: "⚠ " + title, style: { marginTop: 0, fontSize: "15px" } }),
    el("p", { class: "small", style: { margin: 0 }, html }),
  ]);
}

// Numbered steps: title, formula line and a "why this is valid" note.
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

// "Try it yourself" box with a collapsible answer.
function tryIt(question, answer) {
  return el("div", { class: "card", style: { padding: "12px", background: COLORS.surface2, marginTop: "10px" } }, [
    el("div", { style: { fontWeight: "700", marginBottom: "4px" }, text: "Biến thể cho bạn tự thử" }),
    el("div", { html: question }),
    el("details", { style: { marginTop: "6px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Đáp án" }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: answer }),
    ]),
  ]);
}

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

// ============================================================================
// Helpers: static tables
// ============================================================================

const bitBg = (v) => (String(v) === "1" ? COLORS.logic1Bg : COLORS.logic0Bg);

function tableCard(head, rows, { plain = [], boldFrom = 99, highlight = -1 } = {}) {
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { html: h, style: { textAlign: "center" } })))]),
      el("tbody", {}, rows.map((r, i) =>
        el("tr", { style: i === highlight ? { outline: `3px solid ${COLORS.lavenderDeep}`, outlineOffset: "-3px" } : {} },
          r.map((c, j) => el("td", {
            class: "mono",
            style: {
              textAlign: "center",
              background: plain.includes(j) ? COLORS.surface2 : bitBg(c),
              fontWeight: j >= boldFrom ? "700" : "400",
            },
            html: String(c),
          })))),
      ),
    ]),
  ]);
}

// Six one-column cases with the rule t = X - Y - B_I.
function oneColumnTable() {
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, ["Phép trừ trong cột", "t", "Ghi D", "Mượn ra " + BO, "Cách tính"].map((h) => el("th", { html: h, style: { textAlign: "center" } })))]),
      el("tbody", {}, [
        ["0 − 0", "0", "0", "0", "Trừ được, không mượn"],
        ["1 − 0", "1", "1", "0", "Trừ được, không mượn"],
        ["1 − 1", "0", "0", "0", "Trừ được, không mượn"],
        ["0 − 1", "−1", "1", "1", "Mượn: 2 + 0 − 1 = 1"],
        ["1 − 1 − 1", "−1", "1", "1", "Mượn: 2 + 1 − 1 − 1 = 1"],
        ["0 − 1 − 1", "−2", "0", "1", "Mượn: 2 + 0 − 1 − 1 = 0"],
      ].map((r) =>
        el("tr", {}, r.map((c, j) => el("td", {
          class: j === 4 ? "small" : "mono",
          style: { textAlign: j === 4 ? "left" : "center", fontWeight: j === 2 || j === 3 ? "700" : "400", background: j === 2 || j === 3 ? bitBg(c) : "transparent" },
          text: c,
        })))),
      ),
    ]),
  ]);
}

// Half subtractor: 4 rows.
function halfSubTable() {
  const rows = [];
  for (let m = 0; m < 4; m++) {
    const x = m >> 1, y = m & 1;
    const t = x - y;
    const bo = t < 0 ? 1 : 0, d = t + 2 * bo;
    rows.push([x, y, `${x} − ${y} = ${t}`, `${bo}${d}`, d, bo]);
  }
  return tableCard(["X", "Y", "X − Y", BO + " D", "D", BO], rows, { plain: [2, 3], boldFrom: 4 });
}

// Full subtractor: 8 rows in the order X Y B_I. highlight = row index 0..7 (or -1).
function fullSubTable(highlight = -1) {
  const rows = [];
  for (let m = 0; m < 8; m++) {
    const x = (m >> 2) & 1, y = (m >> 1) & 1, bi = m & 1;
    const t = x - y - bi;
    const bo = t < 0 ? 1 : 0, d = t + 2 * bo;
    rows.push([x, y, bi, t, `${bo}${d}`, d, bo]);
  }
  return tableCard(["X", "Y", BI, "X − Y − " + BI, BO + " D", "D", BO], rows, { plain: [3, 4], boldFrom: 5, highlight });
}

// Table for exercise 3: D and B_O left blank. Returns an HTML string.
function blankFsTableHtml() {
  const th = ["X", "Y", BI, "D", BO].map((h) => `<th style="text-align:center">${h}</th>`).join("");
  const tr = [];
  for (let m = 0; m < 8; m++) {
    const cells = [(m >> 2) & 1, (m >> 1) & 1, m & 1, "?", "?"];
    tr.push("<tr>" + cells.map((c) => `<td class="mono" style="text-align:center;background:${c === "?" ? COLORS.butter : "transparent"}">${c}</td>`).join("") + "</tr>");
  }
  return `<div style="overflow-x:auto;margin-top:6px"><table class="tbl tbl-bordered" style="width:auto;font-size:14px"><thead><tr>${th}</tr></thead><tbody>${tr.join("")}</tbody></table></div>`;
}

// ============================================================================
// Helpers: column subtraction (steps for columnOpTable, built from subBits)
// ============================================================================

const bitOf = (v, i) => Math.floor(v / 2 ** i) % 2;

// Steps (LSB first) for columnOpTable with op "-". carry = borrow OUT of the column.
function subSteps(a, b, n) {
  const A = parseInt(a, 2), B = parseInt(b, 2);
  const r = subBits(A, B, n);
  const cols = [];
  const steps = [];
  for (let i = 0; i < n; i++) {
    const x = bitOf(A, i), y = bitOf(B, i), bin = r.borrowIn[i];
    const raw = x - y - bin;
    const minus = ` − ${y}${bin ? " − 1 (đã bị mượn)" : ""}`;
    const last = i === n - 1 && r.borrows[i] ? " Cột trái nhất vẫn phải mượn: đây là <b>số mượn cuối</b>." : "";
    const note = raw >= 0
      ? `<b>Cột ${i}:</b> ${x}${minus} = ${raw} → không âm → ghi <b>${raw}</b>, mượn ra <b>0</b>.`
      : `<b>Cột ${i}:</b> ${x}${minus} = ${raw} → âm → mượn 1 từ cột trái, cột này được cộng 2: 2 + ${x} − ${y}${bin ? " − 1" : ""} = ${raw + 2} → ghi <b>${raw + 2}</b>, mượn ra <b>1</b>.${last}`;
    cols.push({ x, y, bin, raw });
    steps.push({ digit: String(r.bits[n - 1 - i]), carry: r.borrows[i], note });
  }
  return { steps, cols, r, A, B };
}

// Closing note under the table: meaning of the final borrow.
function subFinalNote(s, n) {
  const { r, A, B } = s;
  const lastNote = s.steps[n - 1].note;
  const dec = `${A} − ${B} = ${A - B}`;
  if (!r.bout) {
    return `${lastNote}<br><b>Mượn cuối = 0 → kết quả đúng:</b> ${r.bits}₂ = ${r.diff}. Thập phân: ${dec} ✓.`;
  }
  const readTwos = A - B >= -(2 ** (n - 1))
    ? `Đọc theo bù 2: ${r.bits}₂ = <b>${r.signed}</b> = ${A} − ${B} ✓.`
    : `Hiệu thật là ${A - B}, nhỏ hơn −${2 ** (n - 1)} nên ${n} bit bù 2 không đủ chứa; cần thêm bit.`;
  return `${lastNote}<br><b style="color:${COLORS.roseDeep}">Mượn cuối = 1 → số bị trừ nhỏ hơn số trừ.</b> ${n} bit đọc là ${r.bits}₂ = ${r.diff} = ${A} − ${B} + ${2 ** n}. ${readTwos}`;
}

// Column table for a - b (bit strings of the same length). all = show every column at once.
function subTable(a, b, n, { all = true, onStep } = {}) {
  const s = subSteps(a, b, n);
  const headers = [];
  for (let i = n - 1; i >= 0; i--) headers.push("Cột " + i);
  const t = columnOpTable({
    base: 2,
    op: "-",
    operands: [a, b],
    steps: s.steps,
    carryLabel: "Mượn vào cột",
    headers,
    finalNote: subFinalNote(s, n),
    onStep,
  });
  if (all) t.api.all();
  return t;
}

// ============================================================================
// Interactive A: predict "ghi" and "mượn ra" for each column
// ============================================================================
function subPlayground() {
  const N = 4;
  const PRESETS = [
    { label: "13 − 6", a: 13, b: 6 },
    { label: "10 − 3 (mượn lan)", a: 10, b: 3 },
    { label: "8 − 1", a: 8, b: 1 },
    { label: "5 − 8 (X < Y)", a: 5, b: 8 },
  ];
  let A = 13, B = 6;
  let shown = 0, pickD = null, pickB = null, feedback = "", res = null, table = null;

  const btnClass = (on) => (on ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm");
  const root = el("div", { class: "card", style: { padding: "12px" } });
  const presetBar = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" } });
  const rowsHost = el("div", { style: { marginTop: "10px" } });
  const tableHost = el("div", { style: { marginTop: "10px" } });
  const panel = el("div", { style: { marginTop: "10px", padding: "10px 12px", background: COLORS.surface2, borderRadius: "8px" } });
  root.append(presetBar, rowsHost, tableHost, panel);

  const bitsOf = (v) => v.toString(2).padStart(N, "0");

  function paintPresets() {
    presetBar.replaceChildren(
      el("span", { class: "small", text: "Phép trừ mẫu:" }),
      ...PRESETS.map((s) =>
        el("button", { type: "button", class: "btn btn-outline btn-sm", text: s.label, onclick: () => apply(s.a, s.b) }),
      ),
    );
  }

  function buildRows() {
    const rowX = bitRow({ n: N, value: A, labels: "X", onChange: (v) => { A = v; recompute(); } });
    const rowY = bitRow({ n: N, value: B, labels: "Y", onChange: (v) => { B = v; recompute(); } });
    rowsHost.replaceChildren(
      el("div", { class: "small text-2", text: "Số bị trừ X (bấm từng bit để đổi 0 / 1):" }),
      rowX,
      el("div", { class: "small text-2", style: { marginTop: "8px" }, text: "Số trừ Y:" }),
      rowY,
      el("div", { class: "small text-3", style: { marginTop: "6px" }, text: "Đổi bất kỳ bit nào thì phép tính được làm lại từ đầu." }),
    );
  }

  function apply(a, b) {
    A = a; B = b;
    buildRows();
    recompute();
  }

  function recompute() {
    shown = 0; pickD = null; pickB = null; feedback = "";
    res = subSteps(bitsOf(A), bitsOf(B), N);
    const t = subTable(bitsOf(A), bitsOf(B), N, { all: false, onStep: (k) => { shown = k; updatePanel(); } });
    table = t;
    t.lastElementChild.style.display = "none"; // steps are driven by the prediction panel
    tableHost.replaceChildren(t);
    t.children[1].innerHTML = "Hãy đoán cột 0 ở khung bên dưới. Kết quả và lời giải thích sẽ hiện ra ở đây.";
    updatePanel();
  }

  function choice(label, current, set) {
    return el("span", { style: { display: "inline-flex", alignItems: "center", gap: "6px", marginRight: "14px" } }, [
      el("strong", { text: label }),
      ...[0, 1].map((v) =>
        el("button", { type: "button", class: btnClass(current === v), text: String(v), style: { minWidth: "36px" }, onclick: () => { set(v); updatePanel(); } }),
      ),
    ]);
  }

  function updatePanel() {
    panel.replaceChildren();
    if (!res) return;
    const status = el("div", { style: { marginTop: "8px", minHeight: "20px" }, html: feedback });

    if (shown >= N) {
      const r = res.r;
      panel.append(
        el("div", { html: `<strong>Xong!</strong> X = ${A}, Y = ${B}. Hiệu: <span class="mono">${r.bits}</span>₂ = ${r.diff}.` }),
        r.bout
          ? el("div", { class: "alert alert-warning", style: { marginTop: "8px" }, html: `<strong>Mượn cuối = 1:</strong> ${A} nhỏ hơn ${B}. Bốn bit cho ${r.diff} = ${A} − ${B} + 16, không phải hiệu thật ${A - B}. Đọc theo bù 2 sẽ ra ${r.signed}.` })
          : el("div", { class: "alert alert-info", style: { marginTop: "8px" }, html: `<strong>Không mượn cuối:</strong> ${A} − ${B} = ${A - B} và bốn bit cho đúng kết quả.` }),
        el("button", { type: "button", class: "btn btn-outline btn-sm", style: { marginTop: "8px" }, text: "Làm lại", onclick: recompute }),
      );
      return;
    }

    const c = res.cols[shown];
    panel.append(
      el("div", { html: `<strong>Cột ${shown}:</strong> <span class="mono">${c.x} − ${c.y}${c.bin ? " − 1 (đã bị mượn)" : ""}</span> = ?` }),
      el("div", { style: { marginTop: "8px" } }, [
        choice("Ghi", pickD, (v) => { pickD = v; }),
        choice("Mượn ra", pickB, (v) => { pickB = v; }),
      ]),
      el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "10px" } }, [
        el("button", { type: "button", class: "btn btn-primary btn-sm", text: "Kiểm tra", onclick: check }),
        el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Xem đáp án cột này", onclick: () => reveal("") }),
        el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Hiện tất cả", onclick: () => { feedback = ""; table.api.all(); } }),
        el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Làm lại", onclick: recompute }),
      ]),
      status,
    );
  }

  function reveal(msg) {
    pickD = null; pickB = null; feedback = msg;
    table.api.next();
  }

  function check() {
    const c = res.cols[shown];
    const st = res.steps[shown];
    if (pickD === null || pickB === null) {
      feedback = "Hãy chọn cả “Ghi” và “Mượn ra” trước khi kiểm tra.";
      updatePanel();
      return;
    }
    if (pickD === Number(st.digit) && pickB === st.carry) {
      reveal(`<strong>✔ Đúng rồi!</strong> Cột ${shown} đã được điền vào bảng.`);
    } else {
      feedback = `<strong>✘ Chưa khớp.</strong> Gợi ý: tính t = ${c.x} − ${c.y}${c.bin ? " − 1" : ""} = <b>${c.raw}</b>. Nếu t âm thì mượn 1 (mượn ra = 1) và cột được cộng 2; nếu không âm thì ghi luôn t. Thử lại nhé.`;
      updatePanel();
    }
  }

  paintPresets();
  buildRows();
  recompute();
  return root;
}

// ============================================================================
// Interactive B: predict D and B_O of the full subtractor, then show the truth-table row
// ============================================================================
function subPredictGame() {
  const st = { x: 0, y: 0, bi: 0, pd: null, pb: null };
  const card = el("div", { class: "card", style: { padding: "14px" } });

  const bitBtn = (label, value, onClick) =>
    el("button", {
      type: "button",
      class: "btn btn-outline btn-sm",
      "aria-label": label,
      style: {
        width: "44px", height: "44px", padding: "0", fontFamily: "monospace", fontSize: "18px", fontWeight: "700",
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
    st.pd = null; st.pb = null;
    clear(feedback);
  }

  function draw() {
    clear(body);
    const inputs = el("div", { style: { display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap" } }, [
      labelled("X", bitBtn("X, bấm để đổi", st.x, () => { st.x ^= 1; resetAnswer(); draw(); })),
      labelled("Y", bitBtn("Y, bấm để đổi", st.y, () => { st.y ^= 1; resetAnswer(); draw(); })),
      labelled(BI, bitBtn("Mượn vào, bấm để đổi", st.bi, () => { st.bi ^= 1; resetAnswer(); draw(); })),
    ]);
    const guess = el("div", { style: { display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap", marginTop: "12px" } }, [
      labelled("Dự đoán D", bitBtn("Dự đoán D, bấm để đổi", st.pd, () => { st.pd = st.pd ? 0 : 1; draw(); })),
      labelled("Dự đoán " + BO, bitBtn("Dự đoán số mượn ra, bấm để đổi", st.pb, () => { st.pb = st.pb ? 0 : 1; draw(); })),
    ]);
    const bar = el("div", { style: { display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap", marginTop: "14px" } }, [
      el("button", { type: "button", class: "btn btn-primary btn-sm", text: "Kiểm tra", onclick: check }),
      el("button", {
        type: "button", class: "btn btn-outline btn-sm", text: "Đề ngẫu nhiên",
        onclick: () => {
          const m = Math.floor(Math.random() * 8);
          st.x = (m >> 2) & 1; st.y = (m >> 1) & 1; st.bi = m & 1;
          resetAnswer(); draw();
        },
      }),
    ]);
    body.append(inputs, guess, bar);
  }

  function check() {
    const t = st.x - st.y - st.bi;
    const bo = t < 0 ? 1 : 0, d = t + 2 * bo;
    const row = st.x * 4 + st.y * 2 + st.bi;
    clear(feedback);
    if (st.pd == null || st.pb == null) {
      feedback.appendChild(el("div", { class: "alert alert-warning", text: "Hãy bấm để chọn cả hai dự đoán (D và số mượn ra) trước khi kiểm tra." }));
      return;
    }
    const okD = st.pd === d, okB = st.pb === bo;
    const all = okD && okB;
    feedback.appendChild(el("div", { class: "alert " + (all ? "alert-success" : "alert-warning"), html:
      (all ? "<strong>Chính xác!</strong> " : "<strong>Chưa đúng hoàn toàn.</strong> ") +
      "D: bạn đoán " + st.pd + " → " + (okD ? "đúng" : "sai") + ". " + BO + ": bạn đoán " + st.pb + " → " + (okB ? "đúng" : "sai") + "." }));
    feedback.appendChild(el("div", { class: "small", style: { margin: "8px 0", lineHeight: "1.7" }, html:
      "<strong>t = " + st.x + " − " + st.y + " − " + st.bi + " = " + t + "</strong>. " +
      (t < 0
        ? "t âm nên phải mượn: " + BO + " = 1, và D = 2 + (" + t + ") = " + d + "."
        : "t không âm nên không mượn: " + BO + " = 0, và D = " + d + ".") +
      " Kiểm tra bằng công thức: D = " + st.x + " ⊕ " + st.y + " ⊕ " + st.bi + " = " + d + "." }));
    feedback.appendChild(el("div", { class: "small text-2", text: "Hàng tương ứng trong bảng chân trị (viền tím):" }));
    feedback.appendChild(fullSubTable(row));
  }

  draw();
  return card;
}
