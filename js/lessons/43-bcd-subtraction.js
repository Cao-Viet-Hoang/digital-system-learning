// Lesson 43: Trừ hai số BCD — C5-L14.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { bcdSubSteps } from "../utils/arith.js";
import { columnOpTable } from "../utils/arith-ui.js";

const BI = "B<sub>I</sub>";
const BO = "B<sub>O</sub>";

export default {
  id: "bcd-subtraction",
  order: 43,
  title: "Trừ hai số BCD",
  subtitle: "Trừ như nhị phân theo từng nhóm 4 bit; nhóm nào phải mượn thì trừ thêm 6.",
  objective:
    "Trừ hai số BCD nhiều chữ số; nhận biết nhóm cần hiệu chỉnh (nhóm phát sinh mượn); hiệu chỉnh bằng cách trừ 0110; giải thích vì sao kết quả “trông hợp lệ” vẫn có thể sai.",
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
        el("li", { html: "<strong>Trừ</strong> hai số BCD nhiều chữ số bằng cách trừ nhị phân từng nhóm 4 bit, mượn giữa các nhóm như bình thường." }),
        el("li", { html: "<strong>Nhận biết</strong> nhóm nào cần hiệu chỉnh: đó là nhóm <em>phát sinh mượn</em>." }),
        el("li", { html: "<strong>Hiệu chỉnh</strong> bằng cách trừ thêm <span class='mono'>0110</span> (tức 6) cho nhóm đó." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao kết quả thô vẫn có thể “trông hợp lệ” (từ 0 đến 9) mà vẫn sai." }),
        el("li", { html: "<strong>Đọc</strong> số mượn cuối: nó báo số bị trừ nhỏ hơn số trừ." }),
      ]),
      p("<span class='small text-2'>Bạn cần biết: mã BCD (bài 10), trừ nhị phân có mượn (bài 36) và ý tưởng “hiệu chỉnh 6” khi cộng BCD (bài 42). Bài này làm phép ngược lại với bài 42.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Tình huống: kết quả trông hợp lệ nhưng sai",
      p("Máy tính bỏ túi hiển thị từng chữ số thập phân bằng một nhóm 4 bit. Hãy xem nó tính <span class='mono'>40 − 18</span> theo cách trừ từng nhóm. Đầu tiên là cách viết BCD (mỗi chữ số một nhóm 4 bit, bài 10):"),
      el("div", { class: "card", style: { overflowX: "auto", padding: "10px 12px" } }, [
        el("div", { class: "mono", style: { lineHeight: "1.9", whiteSpace: "nowrap" }, html:
          "40 = 0100 0000<br>18 = 0001 1000" }),
      ]),
      p("Ta làm từ nhóm bên phải (hàng đơn vị), giống như trừ tay:"),
      el("ol", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "Nhóm đơn vị: <span class='mono'>0000 − 1000</span> (0 − 8) không trừ được, nên <strong>mượn</strong> 1 từ nhóm bên trái. Mạch nhị phân trả ra <span class='mono'>1000</span> = 8." }),
        el("li", { html: "Nhóm chục: bị mượn mất 1, nên <span class='mono'>0100 − 0001 − 1 = 0010</span> = 2." }),
      ]),
      p("Ghép lại ta được <span class='mono'>0010 1000</span> = <strong>28</strong>. Nhưng ta biết <span class='mono'>40 − 18 = 22</span>. Nhóm <span class='mono'>1000</span> là mã BCD hợp lệ nên chẳng có gì báo lỗi, vậy mà đáp số sai."),
      p("<strong>Dự đoán trước:</strong> đơn vị đúng phải là 2, mạch lại ra 8. Hai số này chênh nhau bao nhiêu?"),
      el("details", { style: { marginBottom: "10px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Xem đáp án" }),
        el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Chênh nhau <strong>6</strong> (8 − 2 = 6). Lý do: khi mượn, nhóm 4 bit được cộng thêm <strong>16</strong>, nhưng trong thập phân mượn 1 chục chỉ được cộng thêm <strong>10</strong>. Thừa 16 − 10 = 6, và số 6 thừa đó phải trừ đi." }),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Ý tưởng cốt lõi: " }),
        el("span", { html: "mạch nhị phân “nghĩ” rằng mượn 1 là được 16, còn người dùng thập phân “nghĩ” mượn 1 là được 10. Phần chênh <strong>6</strong> phải được trả lại: nhóm nào đã mượn thì trừ thêm 6." }),
      ]),
      p("<strong>Phép ví von:</strong> bạn đổi 1 tờ lớn lấy 16 đồng xu lẻ, nhưng quy ước thập phân chỉ cho phép 10 xu lẻ cho mỗi tờ lớn, nên bạn phải trả lại 6 xu. <em>Chỗ khác thực tế:</em> trong mạch điện không có đồng xu nào được trả lại; “trừ 6” chỉ là một phép trừ nhị phân nữa, trừ đi <span class='mono'>0110</span>."),
      p("<strong>Tóm ý:</strong> trừ BCD từng nhóm bằng mạch nhị phân cho kết quả lệch 6 ở nhóm đã mượn. Bài này tìm cách phát hiện và sửa chỗ lệch đó."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Quy tắc: nhóm nào mượn thì trừ thêm 6",
      p("Đầu tiên là vài tên gọi, dùng lại từ các bài trước:"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Nhóm:</strong> một chữ số thập phân viết thành 4 bit BCD, ví dụ 7 là <span class='mono'>0111</span>. Số nhiều chữ số là nhiều nhóm viết cách nhau một khoảng trắng." }),
        el("li", { html: "<strong>Mượn vào " + BI + ", mượn ra " + BO + ":</strong> như bài 36. " + BO + " = 1 nghĩa là nhóm này phải mượn từ nhóm bên trái; đó cũng là " + BI + " của nhóm bên trái." }),
        el("li", { html: "<strong>Kết quả thô:</strong> 4 bit mạch trừ nhị phân trả ra cho một nhóm, <em>trước</em> khi hiệu chỉnh." }),
      ]),
      el("h3", { text: "Ba bước cho mỗi nhóm", style: { fontSize: "16px", margin: "12px 0 4px" } }),
      stepList([
        {
          title: "Trừ nhị phân nhóm này",
          body: "thô = a − b − " + BI + " &nbsp;(làm trên 4 bit)",
          why: "Mạch trừ 4 bit ở bài 36 không biết gì về BCD; nó chỉ trừ các bit. Ta cứ để nó làm việc như bình thường, rồi sửa sau.",
        },
        {
          title: "Xem nhóm có mượn không (" + BO + ")",
          body: BO + " = 1 &nbsp;⇔&nbsp; a − b − " + BI + " &lt; 0",
          why: "Đây đúng là số mượn ra của mạch trừ, không cần mạch nào thêm. Nó cũng là mượn vào của nhóm kế bên trái.",
        },
        {
          title: "Nếu " + BO + " = 1: trừ thêm 0110",
          body: "kết quả = thô − 0110 &nbsp;(nếu " + BO + " = 0: giữ nguyên thô)",
          why: "Nhóm đã mượn thì được cộng thừa 16 − 10 = 6; trừ 6 để trả lại phần thừa đó.",
        },
      ]),
      p("<strong>Vì sao đúng?</strong> Khi nhóm mượn, nhị phân tính <span class='mono'>16 + a − b − " + BI + "</span>. Giá trị đúng theo thập phân phải là <span class='mono'>10 + a − b − " + BI + "</span>. Hai số chênh đúng 6, nên trừ 6 là đủ."),
      exampleCard("Ví dụ minh hoạ 1: một nhóm 4 − 6, mượn vào " + BI + " = 0", {
        given: "Một nhóm có chữ số bị trừ a = 4 (<span class='mono'>0100</span>), chữ số trừ b = 6 (<span class='mono'>0110</span>). Nhóm bên phải không mượn nên " + BI + " = 0. Đi lần lượt qua ba bước.",
        steps: [
          ["Bước 1: trừ nhị phân <span class='mono'>0100 − 0110</span> từng bit, từ bit 0. Bit 0: 0 − 0 = 0. Bit 1: 0 − 1 phải mượn, ghi 1. Bit 2: 1 − 1 − 1 phải mượn, ghi 1. Bit 3: 0 − 0 − 1 phải mượn, ghi 1. Thô = <span class='mono'>1110</span> (14).",
            "Đây đúng là quy tắc trừ nhị phân có mượn của bài 36; mạch trừ 4 bit chỉ làm việc này, không biết gì về BCD."],
          ["Bước 2: bit 3 vẫn phải mượn, nên " + BO + " = 1. Đối chiếu: a − b − " + BI + " = 4 − 6 − 0 = −2 &lt; 0, và thô = 16 + (−2) = 14.",
            "Mượn ra của bit 3 chính là " + BO + " của cả nhóm; " + BO + " = 1 ⇔ a − b − " + BI + " &lt; 0."],
          ["Bước 3: " + BO + " = 1 nên trừ thêm 0110: <span class='mono'>1110 − 0110 = 1000</span> (8). Phép trừ này không phải mượn bit nào.",
            "Nhóm đã mượn được cộng 16 thay vì 10; trừ 6 để trả lại phần thừa."],
        ],
        result: "Chữ số của nhóm là <span class='mono'>1000</span> (8), và nhóm gửi " + BO + " = 1 sang nhóm bên trái (nhóm đó phải trừ thêm 1).",
        check: "Theo thập phân: mượn 1 chục thì nhóm có 10 + 4 = 14, và 14 − 6 = 8 ✔. Cũng khớp công thức “chữ số đúng = 10 + a − b − " + BI + "” = 10 − 2 = 8.",
        mistake: "Dừng ở bước 1 và ghi <span class='mono'>1110</span>: đó là 14, một trạng thái bỏ (mã 1010 đến 1111, bài 42), không phải chữ số thập phân nào.",
      }),
      exampleCard("Ví dụ minh hoạ 2: cùng nhóm 5 − 5, chỉ khác mượn vào", {
        given: "a = 5 (<span class='mono'>0101</span>), b = 5 (<span class='mono'>0101</span>). Tính hai lần: (A) " + BI + " = 0; (B) " + BI + " = 1, tức nhóm bên phải đã mượn.",
        steps: [
          ["(A) Gọi t = a − b − " + BI + ". Ở đây t = 5 − 5 − 0 = 0 ≥ 0 ⇒ thô = <span class='mono'>0000</span>, " + BO + " = 0.", "Bước 1 và 2: kết quả không âm nên nhóm không mượn."],
          ["(A) " + BO + " = 0 ⇒ giữ nguyên <span class='mono'>0000</span> (0).", "Bước 3: không mượn thì không có phần thừa 6 nào để trừ."],
          ["(B) t = 5 − 5 − 1 = −1 &lt; 0 ⇒ mượn, thô = 16 − 1 = 15 = <span class='mono'>1111</span>, " + BO + " = 1.", BI + " = 1 là một phần của phép trừ ở bước 1; chính nó làm t âm."],
          ["(B) " + BO + " = 1 ⇒ <span class='mono'>1111 − 0110 = 1001</span> (9).", "Bước 3: nhóm đã mượn nên trừ 6."],
        ],
        result: "(A) cho <span class='mono'>0000</span>, không mượn. (B) cho <span class='mono'>1001</span> = 9 và mượn ra 1. Chỉ khác " + BI + " mà nhóm chuyển từ “không sửa” sang “phải sửa”.",
        check: "(B) theo thập phân: mượn 1 chục được 10 + 5 = 15, trừ 5 rồi trừ 1 (đã bị nhóm phải mượn) còn 9 ✔.",
        mistake: "Quên " + BI + " ở trường hợp (B), tính 5 − 5 = 0 rồi ghi <span class='mono'>0000</span>, không mượn: chữ số sai (0 thay vì 9), và nhóm bên trái cũng thiếu một lần trừ 1.",
      }),
      el("h3", { text: "Nhìn mọi trường hợp có mượn", style: { fontSize: "16px", margin: "14px 0 4px" } }),
      p("Khi nhóm có mượn, <span class='mono'>t = a − b − " + BI + "</span> chỉ có thể là −10, −9, …, −1 (số nhỏ nhất là 0 − 9 − 1 = −10). Bảng dưới liệt kê cả 10 trường hợp:"),
      borrowCaseTable(),
      p("Hai điều rút ra từ bảng:"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Kết quả thô luôn từ 6 đến 15.</strong> Nên trừ 0110 (6) không bao giờ làm kết quả âm, tức <strong>không gây thêm mượn</strong>. Sau khi trừ ta luôn nhận được chữ số từ 0 đến 9." }),
        el("li", { html: "<strong>4 dòng đầu (thô từ 6 đến 9) trông là chữ số BCD hợp lệ</strong> nhưng vẫn sai. Nếu chỉ kiểm tra “kết quả có lớn hơn 9 không” như một số người quen khi cộng, ta sẽ bỏ sót đúng 4 dòng này, giống tình huống 40 − 18 ở đầu bài." }),
      ]),
      exampleCard("Ví dụ minh hoạ 3: tra bảng cho nhóm 2 − 9 và nhóm 0 − 9 − 1", {
        given: "Nhóm P: a = 2, b = 9, " + BI + " = 0. Nhóm Q: a = 0, b = 9, " + BI + " = 1 (trường hợp nhỏ nhất của bảng). Tìm dòng tương ứng trong bảng, rồi tự trừ 0110 từng bit để thấy phép sửa không gây thêm mượn.",
        steps: [
          ["Nhóm P: t = 2 − 9 − 0 = −7 ⇒ dòng t = −7: thô = <span class='mono'>1001</span> (9), trông như chữ số hợp lệ.",
            "t &lt; 0 nên nhóm có mượn, và thô = 16 + t = 16 − 7 = 9."],
          ["Trừ <span class='mono'>1001 − 0110</span> từng bit: bit 0: 1 − 0 = 1. Bit 1: 0 − 1 phải mượn, ghi 1. Bit 2: 0 − 1 − 1 phải mượn, ghi 0. Bit 3: 1 − 0 − 1 = 0, không mượn. Được <span class='mono'>0011</span> (3).",
            "Bên trong nhóm có mượn giữa các bit, nhưng bit 3 không mượn ra ngoài, vì thô 9 ≥ 6."],
          ["Nhóm Q: t = 0 − 9 − 1 = −10 ⇒ dòng đầu: thô = <span class='mono'>0110</span> (6), thô nhỏ nhất có thể.",
            "−10 là giá trị nhỏ nhất của t, nên 16 + t nhỏ nhất là 6."],
          ["<span class='mono'>0110 − 0110 = 0000</span> (0), không mượn.",
            "Thô nhỏ nhất bằng đúng 6, nên trừ 6 về đúng 0, không bao giờ xuống số âm."],
        ],
        result: "P cho <span class='mono'>0011</span> (3), Q cho <span class='mono'>0000</span> (0). Cả hai có thô trông hợp lệ nhưng đều phải sửa, và phép trừ 0110 không gửi thêm mượn nào sang trái.",
        check: "Theo thập phân: P: 10 + 2 − 9 = 3 ✔. Q: 10 + 0 − 9 − 1 = 0 ✔. Cả hai khớp cột “Chữ số đúng = 10 + t”. Thử mọi a, b từ 0 đến 9 với " + BI + " = 0 và 1 (200 trường hợp) đều khớp bảng: khi có mượn, thô luôn từ 6 đến 15, và thô − 6 luôn từ 0 đến 9.",
        mistake: "Thấy thô <span class='mono'>1001</span> không lớn hơn 9 nên giữ nguyên: nhóm P sẽ ra 9 thay vì 3, lệch đúng 6.",
      }),
      p("Giáo trình phát biểu: kết quả sai khi “rơi vào 6 trạng thái bỏ (1010 đến 1111) <em>hoặc</em> bit mượn bằng 1”. Khi trừ từng nhóm, mọi trường hợp rơi vào trạng thái bỏ đều đã có mượn rồi (xem bảng), nên ta chỉ cần nhìn <strong>bit mượn</strong>, gọn hơn và không sót."),
      exampleCard("Ví dụ minh hoạ 4: so hai cách phát hiện trên ba nhóm", {
        given: "Ba nhóm (a − b − " + BI + "): <span class='mono'>7 − 2 − 0</span>, <span class='mono'>3 − 8 − 0</span>, <span class='mono'>1 − 8 − 1</span>. Với mỗi nhóm, quyết định có sửa không theo cách của giáo trình (trạng thái bỏ <em>hoặc</em> bit mượn) và theo cách của bài (chỉ bit mượn).",
        steps: [
          ["Nhóm 7 − 2 − 0: t = 5 ≥ 0, thô <span class='mono'>0101</span> không phải trạng thái bỏ, " + BO + " = 0. Cả hai cách: không sửa, ghi <span class='mono'>0101</span>.",
            "Hai vế của “hoặc” đều sai nên giáo trình nói không sửa; bit mượn bằng 0 cũng nói vậy."],
          ["Nhóm 3 − 8 − 0: t = −5, thô <span class='mono'>1011</span> (11) là trạng thái bỏ, và " + BO + " = 1. Cả hai cách: sửa, <span class='mono'>1011 − 0110 = 0101</span>.",
            "Hai vế của “hoặc” đều đúng; riêng bit mượn đã đủ báo."],
          ["Nhóm 1 − 8 − 1: t = −8, thô <span class='mono'>1000</span> (8) không phải trạng thái bỏ, nhưng " + BO + " = 1. Cả hai cách: sửa, <span class='mono'>1000 − 0110 = 0010</span>.",
            "Vế “bit mượn bằng 1” bắt được nhóm này. Đây là kiểu nhóm mà cách “chỉ xét lớn hơn 9” bỏ sót."],
        ],
        table: smallTable(
          ["Nhóm", "Thô", "Trạng thái bỏ?", BO, "Giáo trình", "Bài này", "Chỉ xét &gt; 9", "Chữ số đúng"],
          [
            ["7 − 2 − 0", "0101", "không", "0", "không sửa", "không sửa", "không sửa", "0101"],
            ["3 − 8 − 0", "1011", "có", "1", "sửa", "sửa", "sửa", "0101"],
            ["1 − 8 − 1", "1000", "không", "1", "sửa", "sửa", "<b>không sửa ✘</b>", "0010"],
          ],
        ),
        result: "Cách của giáo trình và cách chỉ nhìn " + BO + " cho cùng quyết định ở cả ba nhóm. Chữ số: 5, 5 và 2.",
        check: "Nhóm không mượn: 7 − 2 = 5 ✔. Nhóm có mượn: chữ số đúng = 10 + t, tức 10 − 5 = 5 ✔ và 10 − 8 = 2 ✔. Thử cả 200 bộ (a, b, " + BI + ") đều khớp: không bộ nào rơi vào trạng thái bỏ mà không mượn, nên hai cách trùng nhau ở cả 200 bộ; có đúng 16 bộ có mượn mà thô vẫn từ 6 đến 9.",
        mistake: "Dùng “chỉ sửa khi lớn hơn 9” cho nhóm 1 − 8 − 1 sẽ giữ <span class='mono'>1000</span> (8), lệch 6 so với chữ số đúng 2.",
      }),
      el("div", { class: "grid grid-2", style: { marginTop: "10px" } }, [
        warnCard("Chỉ sửa khi kết quả lớn hơn 9", "Đây là lỗi hay gặp nhất, do học từ phép cộng. Phép trừ thì khác: <span class='mono'>40 − 18</span> cho thô 8, vẫn nhỏ hơn 9 nhưng phải sửa thành 2. Hãy nhìn bit mượn, đừng nhìn giá trị."),
        warnCard("Trừ 6 vào nhóm không mượn", "Nhóm không mượn thì không có gì thừa. Ví dụ <span class='mono'>8 − 3 = 0101</span>: trừ 6 ở đây sẽ ra kết quả sai (và âm)."),
        warnCard("Quên mượn vào ở nhóm kế", "Nhóm bên trái của nhóm đã mượn phải trừ thêm 1. Quên bước này thì cả nhóm đó lẫn các nhóm sau đều sai, như khi trừ nhị phân thường."),
      ]),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Nâng cao: khi số bị trừ nhỏ hơn số trừ" }),
        el("div", { class: "small", style: { marginTop: "4px", lineHeight: "1.7" }, html:
          "Nếu <strong>nhóm cao nhất vẫn phải mượn</strong>, bên trái nó không còn nhóm nào để mượn. Đó là <strong>mượn cuối = 1</strong>: số bị trừ nhỏ hơn số trừ, hiệu thật là số âm. Kết quả các nhóm khi đó không phải hiệu thật mà là <strong>bù 10</strong> của hiệu (ten’s complement: lấy 10<sup>n</sup> trừ đi độ lớn của hiệu, n là số chữ số).<br>" +
          "Ví dụ <span class='mono'>789 − 987</span>: đơn vị 9 − 7 = 2; chục 8 − 8 = 0; trăm 7 − 9 phải mượn, thô <span class='mono'>1110</span> (14), trừ 6 còn <span class='mono'>1000</span> (8). Các nhóm cho <span class='mono'>802</span> với mượn cuối 1. Hiệu thật có độ lớn <span class='mono'>1000 − 802 = 198</span>, nên kết quả là <strong>−198</strong>. Kiểm tra: 789 − 987 = −198 ✔. Bạn có thể thử phép này ở phần minh họa." }),
      ]),
      exampleCard("Ví dụ minh hoạ 5 (nâng cao): 23 − 47, mượn cuối = 1", {
        given: "23 = <span class='mono'>0010 0011</span>, 47 = <span class='mono'>0100 0111</span> (n = 2 nhóm). Số bị trừ nhỏ hơn số trừ; xem mạch báo điều đó ra sao và đọc hiệu thật.",
        steps: [
          ["Nhóm đơn vị: 3 − 7 − 0 = −4 &lt; 0 ⇒ mượn, thô = 16 − 4 = 12 = <span class='mono'>1100</span>; trừ 0110 ⇒ <span class='mono'>0110</span> (6). " + BO + " = 1.",
            "Ba bước của quy tắc; t = −4 ứng với dòng −4 của bảng trên."],
          ["Nhóm chục: 2 − 4 − 1 = −3 &lt; 0 ⇒ mượn, thô = 16 − 3 = 13 = <span class='mono'>1101</span>; trừ 0110 ⇒ <span class='mono'>0111</span> (7). " + BO + " = 1.",
            BI + " = 1 vì nhóm đơn vị đã mượn."],
          ["Nhóm chục là nhóm cao nhất mà vẫn mượn ⇒ <strong>mượn cuối = 1</strong>. Các nhóm cho <span class='mono'>0111 0110</span> = 76.",
            "Bên trái không còn nhóm nào cho mượn, nên mượn này báo số bị trừ nhỏ hơn số trừ."],
          ["76 là bù 10 của độ lớn hiệu: độ lớn = 10² − 76 = 100 − 76 = 24. Vậy hiệu = −24.",
            "Theo định nghĩa trong khung trên: bù 10 = 10<sup>n</sup> − độ lớn, ở đây n = 2."],
        ],
        result: "Hiệu là <strong>−24</strong> (các nhóm cho <span class='mono'>0111 0110</span>, mượn cuối 1).",
        check: "23 − 47 = −24 ✔. Kiểm thêm: mượn cuối giống như đã mượn thêm 100, và 100 + 23 − 47 = 76, đúng là số các nhóm cho ra. Nếu nhập 23 − 47 vào phần minh họa bên dưới (luôn dùng 3 nhóm), nhóm trăm 0 − 0 − 1 cũng mượn nên các nhóm cho 976; khi đó lấy 1000 − 976 = 24, cùng đáp số.",
        mistake: "Đọc luôn 76 (hoặc +76) là đáp số. Mượn cuối = 1 nghĩa là hiệu âm; phải lấy 10<sup>n</sup> − 76 rồi thêm dấu trừ.",
      }),
      p("<strong>Tóm ý:</strong> trừ từng nhóm như nhị phân; nhóm nào có mượn ra thì trừ thêm 0110; nhìn bit mượn chứ không nhìn giá trị kết quả thô."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      p("Ta làm từ nhóm đơn vị (bên phải) sang trái. <strong>Vì sao đúng thứ tự này?</strong> Nhóm bên phải có thể mượn từ nhóm bên trái, nên phải biết nhóm phải có mượn hay không rồi mới tính được nhóm trái. Trong các bảng dưới đây, hàng “Mượn vào cột” cho biết nhóm bên phải đã mượn từ cột đó hay chưa."),

      el("h3", { html: "Ví dụ 1: 8 − 3, không mượn", style: { fontSize: "16px", margin: "10px 0 4px" } }),
      stepList([
        { title: "Đổi sang BCD", body: "8 = 1000 &nbsp;&nbsp; 3 = 0011", why: "Mỗi chữ số thập phân một nhóm 4 bit." },
        { title: "Trừ nhị phân", body: "1000 − 0011 = 0101 (5)", why: "8 − 3 = 5 không âm nên không cần mượn." },
        { title: "Hiệu chỉnh?", body: BO + " = 0 ⇒ giữ nguyên <strong>0101</strong> = 5", why: "Không mượn thì không có phần thừa 6 nào, nên không được trừ thêm." },
      ]),
      p("<strong>Kết quả:</strong> <span class='mono'>0101</span> = 5. Kiểm tra bằng cộng: 5 + 3 = 8 ✔."),

      el("h3", { html: "Ví dụ 2: 52 − 27, nhóm đơn vị phải mượn", style: { fontSize: "16px", margin: "18px 0 4px" } }),
      stepList([
        { title: "Đổi sang BCD", body: "52 = 0101 0010 &nbsp;&nbsp; 27 = 0010 0111", why: "Chữ số 5, 2 của 52 và chữ số 2, 7 của 27, mỗi chữ số một nhóm." },
        {
          title: "Nhóm đơn vị: 0010 − 0111",
          body: "2 − 7 &lt; 0 ⇒ mượn: thô = 16 + 2 − 7 = 11 = 1011; " + BO + " = 1<br>1011 − 0110 = <strong>0101</strong> (5)",
          why: "Có mượn nên nhóm được cộng 16 thay vì 10, ta trừ 6 để sửa. Kiểm tra: 12 − 7 = 5 ✔.",
        },
        {
          title: "Nhóm chục: 0101 − 0010 − 1",
          body: "5 − 2 − 1 = 2 = <strong>0010</strong>; " + BO + " = 0 ⇒ giữ nguyên",
          why: "Nhóm chục đã bị nhóm đơn vị mượn mất 1 (" + BI + " = 1) nên phải trừ thêm 1. Kết quả không âm, không mượn, không sửa.",
        },
      ]),
      bcdTable(52, 27, 2),
      p("<strong>Kết quả:</strong> <span class='mono'>0010 0101</span> = 25. Kiểm tra bằng cộng: 25 + 27 = 52 ✔."),
      tryIt(
        "Tự thử: tính <span class='mono'>15 − 7</span>. Dự đoán từng nhóm và kết quả thô của nhóm đơn vị trước khi mở đáp án.",
        "15 = 0001 0101, 7 = 0000 0111. Đơn vị: 5 − 7 &lt; 0 ⇒ mượn, thô = 16 + 5 − 7 = 14 = 1110, trừ 0110 ⇒ <span class='mono'>1000</span> (8). Chục: 1 − 0 − 1 = 0 ⇒ <span class='mono'>0000</span>. Kết quả <span class='mono'>0000 1000</span> = 08 ✔ (15 − 7 = 8).",
      ),

      el("h3", { html: "Ví dụ 3 (bẫy): 40 − 18, kết quả thô trông hợp lệ", style: { fontSize: "16px", margin: "18px 0 4px" } }),
      p("Đây là phép tính ở đầu bài. Lần này ta làm đủ ba bước."),
      stepList([
        { title: "Đổi sang BCD", body: "40 = 0100 0000 &nbsp;&nbsp; 18 = 0001 1000", why: "Mỗi chữ số một nhóm." },
        {
          title: "Nhóm đơn vị: 0000 − 1000",
          body: "0 − 8 &lt; 0 ⇒ mượn: thô = 16 + 0 − 8 = 8 = 1000; " + BO + " = 1<br>1000 − 0110 = <strong>0010</strong> (2)",
          why: "1000 là mã BCD hợp lệ, nhìn vào giá trị thì không thấy gì lạ. Nhưng bit mượn bằng 1, nên vẫn phải trừ 6. Đáp số đúng của hàng đơn vị là 2.",
        },
        {
          title: "Nhóm chục: 0100 − 0001 − 1",
          body: "4 − 1 − 1 = 2 = <strong>0010</strong>; " + BO + " = 0",
          why: "Trừ thêm 1 vì nhóm đơn vị đã mượn. Không âm nên không sửa.",
        },
      ]),
      bcdTable(40, 18, 2),
      p("<strong>Kết quả:</strong> <span class='mono'>0010 0010</span> = 22 ✔. Nếu quên hiệu chỉnh ta sẽ có <span class='mono'>0010 1000</span> = 28, một đáp số sai nhưng nhìn hoàn toàn bình thường."),
      tryIt(
        "Tự thử: tính <span class='mono'>50 − 17</span>. Kết quả thô của nhóm đơn vị là bao nhiêu và có “trông hợp lệ” không?",
        "50 = 0101 0000, 17 = 0001 0111. Đơn vị: 0 − 7 &lt; 0 ⇒ mượn, thô = 16 + 0 − 7 = 9 = 1001 (hợp lệ!), trừ 0110 ⇒ <span class='mono'>0011</span> (3). Chục: 5 − 1 − 1 = 3 ⇒ <span class='mono'>0011</span>. Kết quả <span class='mono'>0011 0011</span> = 33 ✔.",
      ),

      el("h3", { html: "Ví dụ 4: 803 − 456, hai nhóm cùng phải hiệu chỉnh", style: { fontSize: "16px", margin: "18px 0 4px" } }),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Đơn vị:</strong> 3 − 6 &lt; 0 ⇒ mượn, thô = 16 + 3 − 6 = 13 = <span class='mono'>1101</span>; trừ 0110 ⇒ <span class='mono'>0111</span> (7)." }),
        el("li", { html: "<strong>Chục:</strong> 0 − 5 − 1 &lt; 0 (đã bị mượn nên trừ thêm 1) ⇒ mượn, thô = 16 + 0 − 5 − 1 = 10 = <span class='mono'>1010</span>; trừ 0110 ⇒ <span class='mono'>0100</span> (4)." }),
        el("li", { html: "<strong>Trăm:</strong> 8 − 4 − 1 = 3 = <span class='mono'>0011</span>, không mượn ⇒ giữ nguyên." }),
      ]),
      p("Nhóm chục có thô là <span class='mono'>1010</span> (10), một trạng thái bỏ: mạch thấy ngay đây không phải chữ số hợp lệ. Còn nhóm đơn vị có thô 13, cũng là trạng thái bỏ. Cả hai đều có mượn, nên bit mượn phát hiện được cả hai."),
      bcdTable(803, 456, 3),
      p("<strong>Vì sao hợp lệ:</strong> mỗi nhóm đi đúng ba bước của quy tắc; nhóm chục phải trừ thêm 1 vì nhóm đơn vị đã mượn, nhóm trăm cũng trừ thêm 1 vì nhóm chục đã mượn. Nhóm trăm không mượn nên không sửa."),
      p("<strong>Kết quả:</strong> <span class='mono'>0011 0100 0111</span> = 347. Kiểm tra bằng cộng: 347 + 456 = 803 ✔."),
      tryIt(
        "Tự thử: tính <span class='mono'>700 − 235</span>. Có bao nhiêu nhóm phải hiệu chỉnh?",
        "700 = 0111 0000 0000, 235 = 0010 0011 0101. Đơn vị: 0 − 5 ⇒ mượn, thô 1011 (11), trừ 6 ⇒ <span class='mono'>0101</span>. Chục: 0 − 3 − 1 ⇒ mượn, thô 1100 (12), trừ 6 ⇒ <span class='mono'>0110</span>. Trăm: 7 − 2 − 1 = 4 = <span class='mono'>0100</span>, không mượn. Hai nhóm phải hiệu chỉnh. Kết quả <span class='mono'>0100 0110 0101</span> = 465 ✔.",
      ),
      el("div", { class: "card card-soft-mint", style: { padding: "14px", marginTop: "12px" } }, [
        el("h3", { text: "Ví dụ thực tế: máy tính tiền tính tiền thối", style: { marginTop: 0 } }),
        el("div", { style: { lineHeight: "1.8" }, html:
          "Khách đưa tờ 100 để trả hóa đơn 63. Máy tính tiền phải hiện <strong>tiền thối = 100 − 63</strong>. Nếu máy lưu và hiển thị số theo BCD (mỗi chữ số một nhóm 4 bit), phép trừ này nằm ở <strong>mạch trừ BCD</strong> của bài, ngay trước màn hình.<br>" +
          "Làm từng nhóm từ phải sang trái: đơn vị 0 − 3 phải mượn, thô <span class='mono'>1101</span> (13), trừ 0110 còn <span class='mono'>0111</span> (7). Chục 0 − 6 − 1 lại mượn, thô <span class='mono'>1001</span> (9), trừ 0110 còn <span class='mono'>0011</span> (3). Trăm 1 − 0 − 1 = 0, không mượn. Màn hình hiện <strong>037</strong>, tức 37.<br>" +
          "<strong>Thiếu bước trừ 6 thì sao?</strong> Máy sẽ hiện <span class='mono'>0000 1001 1101</span>: chữ số chục là 9 (trông hợp lệ nhưng sai), chữ số đơn vị là <span class='mono'>1101</span> không phải chữ số nào. Khách nhận tiền thối sai.<br>" +
          "<strong>Hãy thử:</strong> gõ 100 − 63 vào phần minh họa tương tác bên dưới. Dự đoán trước nhóm nào phải hiệu chỉnh, rồi bấm “Kiểm tra”." }),
      ]),
      p("<strong>Tóm ý:</strong> mỗi nhóm đi qua ba bước: trừ nhị phân, xem bit mượn, trừ 0110 nếu có mượn. Nhóm không mượn thì giữ nguyên, kể cả khi nhóm bên cạnh phải sửa."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: trừ BCD có hiệu chỉnh",
      p("Nhập số bị trừ và số trừ (từ 0 đến 999), hoặc chọn một phép mẫu. Ứng dụng đổi hai số sang BCD, rồi đi qua từng nhóm từ phải sang trái. Với mỗi nhóm, bạn <strong>tự dự đoán</strong> “nhóm này có cần trừ thêm 0110 không?”, rồi bấm “Kiểm tra”. Kết quả thô, bit mượn và kết quả sau hiệu chỉnh chỉ hiện sau khi bạn trả lời."),
      bcdPlayground(),
      el("div", { class: "card", style: { padding: "12px", background: COLORS.surface2, marginTop: "10px" } }, [
        el("div", { style: { fontWeight: "700", marginBottom: "4px" }, text: "Thử thách khi bạn bấm" }),
        el("ol", { class: "small", style: { lineHeight: "1.8", margin: "0", paddingLeft: "20px" } }, [
          el("li", { html: "Chọn <strong>40 − 18</strong>. Nhóm đơn vị có thô trông hợp lệ nhưng ứng dụng tô màu cảnh báo. Bạn có đoán đúng không?" }),
          el("li", { html: "Chọn <strong>20 − 19</strong>. Nhóm đơn vị có thô là bao nhiêu, và có phải sửa không? Vì sao nhóm chục không cần sửa?" }),
          el("li", { html: "Tìm một phép trừ mà <em>không</em> nhóm nào cần hiệu chỉnh. Điều kiện chung của các phép này là gì?" }),
          el("li", { html: "Chọn <strong>789 − 987</strong> và quan sát số mượn cuối. Hiệu thật là số nào?" }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> chỉ cần nhìn bit mượn của từng nhóm là biết nhóm đó phải trừ 0110 hay không; kết quả thô có thể từ 0 đến 9 mà vẫn sai."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("bcd-subtraction", [
      {
        prompt: "Trừ BCD hai số 0111 − 0011 (7 − 3). Có cần hiệu chỉnh không?",
        options: [{ label: "Có" }, { label: "Không" }],
        answer: 1,
        hint: "Nhóm này có phải mượn không?",
        explanation: "7 − 3 = 4 = 0100, không âm nên không mượn. Không có phần thừa 6 nào, nên giữ nguyên 0100. Trừ 6 ở đây sẽ làm kết quả sai.",
      },
      {
        prompt: "Nhóm BCD nào phải trừ thêm 0110?",
        options: [
          { label: "Nhóm có kết quả thô lớn hơn 9" },
          { label: "Nhóm phát sinh mượn" },
          { label: "Mọi nhóm" },
          { label: "Nhóm cao nhất" },
        ],
        answer: 1,
        hint: "Nghĩ xem phần thừa 6 sinh ra từ đâu.",
        explanation: "Phần thừa 6 sinh ra khi nhóm mượn (được cộng 16 thay vì 10). Nên chỉ nhóm có mượn ra mới trừ 6. “Kết quả thô lớn hơn 9” bỏ sót các trường hợp thô từ 6 đến 9 (như 40 − 18). Nhóm không mượn thì không được trừ 6.",
      },
      {
        prompt: "Khi tính 40 − 18, nhóm đơn vị cho kết quả thô 1000. Phát biểu nào đúng?",
        options: [
          { label: "Đúng, vì 1000 là mã BCD hợp lệ" },
          { label: "Sai, vì đã mượn nên phải trừ 6 và được 0010" },
        ],
        answer: 1,
        hint: "Nhóm 0000 − 1000 có phải mượn không?",
        explanation: "0 − 8 phải mượn, nên thô 1000 (8) thừa 6. Trừ 0110 được 0010 (2), kết quả đúng là 22. Mã hợp lệ chưa chắc là kết quả đúng: phải nhìn bit mượn.",
      },
      {
        prompt: "Số mượn cuối của phép trừ BCD bằng 1 nghĩa là gì?",
        options: [
          { label: "Số bị trừ nhỏ hơn số trừ" },
          { label: "Kết quả bằng 0" },
          { label: "Mạch bị lỗi" },
          { label: "Phải cộng thêm 6" },
        ],
        answer: 0,
        hint: "Nhóm cao nhất vẫn phải mượn, nhưng bên trái nó không còn nhóm nào.",
        explanation: "Mượn cuối bằng 1 nghĩa là hiệu thật là số âm, tức số bị trừ nhỏ hơn số trừ. Đây là tình huống bình thường, không phải lỗi. Việc hiệu chỉnh là trừ 6, không phải cộng 6.",
      },
    ]),
  );

  // ===== 7. Bài tập tự luyện =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "Tính <span class='mono'>61 − 25</span> bằng BCD. Ghi kết quả thô và kết quả sau hiệu chỉnh của từng nhóm.",
        [
          "61 = 0110 0001, 25 = 0010 0101. Làm từ nhóm đơn vị: 1 − 5 có phải mượn không?",
          "Nhóm chục phải trừ thêm 1 nếu nhóm đơn vị đã mượn.",
        ],
        "Đơn vị: 1 − 5 &lt; 0 ⇒ mượn, thô = 16 + 1 − 5 = 12 = 1100, trừ 0110 ⇒ <span class='mono'>0110</span> (6). Chục: 6 − 2 − 1 = 3 = <span class='mono'>0011</span>, không mượn. Kết quả <span class='mono'>0011 0110</span> = 36 ✔.",
      ),
      exercise(
        "Bài 2",
        "Tính <span class='mono'>30 − 12</span> bằng BCD. Nhóm nào phải hiệu chỉnh?",
        [
          "30 = 0011 0000, 12 = 0001 0010. Nhóm đơn vị: 0 − 2.",
          "Sau khi đơn vị mượn, nhóm chục chỉ còn 3 − 1 − 1.",
        ],
        "Đơn vị: 0 − 2 &lt; 0 ⇒ mượn, thô = 16 + 0 − 2 = 14 = 1110, trừ 0110 ⇒ <span class='mono'>1000</span> (8). Chục: 3 − 1 − 1 = 1 = <span class='mono'>0001</span>, không mượn. Chỉ nhóm đơn vị phải hiệu chỉnh. Kết quả <span class='mono'>0001 1000</span> = 18 ✔.",
      ),
      exercise(
        "Bài 3 (ba chữ số)",
        "Tính <span class='mono'>452 − 178</span> bằng BCD. Có bao nhiêu nhóm phải hiệu chỉnh?",
        [
          "452 = 0100 0101 0010, 178 = 0001 0111 1000.",
          "Đơn vị: 2 − 8. Chục: 5 − 7 − (số mượn của nhóm đơn vị). Trăm: 4 − 1 − (số mượn của nhóm chục).",
        ],
        "Đơn vị: 2 − 8 &lt; 0 ⇒ mượn, thô = 16 + 2 − 8 = 10 = 1010, trừ 6 ⇒ <span class='mono'>0100</span> (4). Chục: 5 − 7 − 1 = −3 &lt; 0 ⇒ mượn, thô = 13 = 1101, trừ 6 ⇒ <span class='mono'>0111</span> (7). Trăm: 4 − 1 − 1 = 2 = <span class='mono'>0010</span>, không mượn. Hai nhóm phải hiệu chỉnh. Kết quả <span class='mono'>0010 0111 0100</span> = 274 ✔.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Khi cộng BCD ta hiệu chỉnh nếu kết quả lớn hơn 9 (hoặc có nhớ ra). Vì sao khi <strong>trừ</strong> BCD ta không thể chỉ kiểm tra “kết quả lớn hơn 9”? Hãy giải thích bằng lời của bạn.",
        [
          "Làm lại phép 40 − 18 và xem kết quả thô của nhóm đơn vị.",
          "Khi một nhóm mượn, kết quả thô bằng 16 cộng với một số từ −10 đến −1. Thô nằm trong khoảng nào?",
        ],
        "Khi nhóm mượn, thô = 16 + (a − b − mượn vào), với phần trong ngoặc từ −10 đến −1, nên thô nằm từ 6 đến 15. Các giá trị 10 đến 15 là trạng thái bỏ, dễ nhận ra. Nhưng 6, 7, 8, 9 vẫn trông là chữ số BCD hợp lệ dù thừa 6 (ví dụ 40 − 18 cho thô 8, đáp án đúng là 2). Nếu chỉ kiểm tra “lớn hơn 9” ta sẽ bỏ sót các trường hợp đó. Vì vậy phải dựa vào bit mượn.",
      ),
      exercise(
        "Bài 5 (nâng cao): thiết kế mạch trừ một chữ số BCD",
        "Thiết kế mạch trừ một chữ số BCD giống mạch cộng BCD ở bài 42, dùng hai mạch trừ 4 bit. Số hiệu chỉnh đưa vào mạch trừ thứ hai là gì? Có cần cổng phát hiện nào thêm không?",
        [
          "Mạch trừ 4 bit thứ nhất trừ hai chữ số (và mượn vào), cho kết quả thô và số mượn ra " + BO + ".",
          "Mạch cộng BCD ở bài 42 cộng 0VV0. Ở đây ta trừ đi một số có dạng tương tự, chỉ khác điều kiện.",
        ],
        "Mạch trừ thứ hai trừ kết quả thô cho <span class='mono'>0 " + BO + " " + BO + " 0</span>: bằng 0110 khi " + BO + " = 1 và 0000 khi " + BO + " = 0. <strong>Không cần cổng phát hiện thêm</strong>, vì số mượn ra " + BO + " của mạch thứ nhất đã là điều kiện hiệu chỉnh (khác phép cộng, phải lập V = C<sub>O</sub> + P₃P₂ + P₃P₁). " + BO + " cũng là số mượn sang nhóm kế bên trái. Số mượn ra của mạch trừ thứ hai bị bỏ qua, vì khi " + BO + " = 1 thô luôn từ 6 đến 15 nên trừ 6 không gây thêm mượn.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Trừ BCD: <strong>trừ nhị phân từng nhóm 4 bit</strong>, mượn giữa các nhóm như bình thường (bài 36).",
        "Nhóm nào <strong>phát sinh mượn</strong> thì <strong>trừ thêm 0110</strong>; nhóm không mượn giữ nguyên. Lý do: mượn cho thêm 16 nhưng thập phân chỉ cần 10, thừa 6. Máy tính tiền tính tiền thối 100 − 63 = 37 cũng làm đúng như vậy.",
        "Kết quả thô từ 0 đến 9 vẫn có thể sai nếu nhóm đã mượn (ví dụ 40 − 18): phải nhìn <strong>bit mượn</strong>, không nhìn giá trị.",
        "<strong>Mượn cuối = 1</strong> báo số bị trừ nhỏ hơn số trừ; các nhóm khi đó cho bù 10 của hiệu và hiệu thật là số âm.",
        "Kết thúc chương: cộng, trừ, nhân, chia, BCD và hex đều được xây từ mạch cộng toàn phần. Các mạch đó chưa có “trí nhớ”. Chương tiếp theo là <strong>flip-flop</strong>: mạch có khả năng ghi nhớ.",
      ]),
    ),
  );
}

// ============================================================================
// Helpers: small layout pieces
// ============================================================================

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

// Worked-example card: given -> steps (each with a reason) -> optional table -> hidden result/check/mistake.
function exampleCard(title, { given, steps, table, result, check, mistake }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html: "<strong>Đề:</strong> " + given }),
    el("div", { style: { overflowX: "auto" } }, [
      el("ol", { style: { lineHeight: "1.7", paddingLeft: "20px" } }, steps.map(([a, b]) =>
        el("li", { html: a + "<br><span class='small text-3'>Vì sao hợp lệ: " + b + "</span>" }),
      )),
    ]),
    ...(table ? [table] : []),
    el("details", {}, [
      el("summary", { text: "Xem kết quả và kiểm tra", style: { cursor: "pointer", fontWeight: "600" } }),
      el("p", { html: "<strong>Kết quả:</strong> " + result }),
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
    ]),
  ]);
}

// Small static table (header row + rows of html cells), scrolls sideways on mobile.
function smallTable(head, rows) {
  return el("div", { style: { overflowX: "auto", marginBottom: "8px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { html: h, style: { textAlign: "center" } })))]),
      el("tbody", {}, rows.map((r) =>
        el("tr", {}, r.map((c) => el("td", { class: "mono", style: { textAlign: "center" }, html: String(c) }))))),
    ]),
  ]);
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

// ============================================================================
// Helpers: static table of the 10 cases in which a group borrows
// ============================================================================

const b4 = (n) => n.toString(2).padStart(4, "0");

function borrowCaseTable() {
  const head = ["t = a − b − " + BI, "Thô = 16 + t", "Thô trông như", "Trừ 0110", "Chữ số đúng = 10 + t"];
  const rows = [];
  for (let t = -10; t <= -1; t++) {
    const raw = 16 + t;
    rows.push({ t, raw, ok: raw <= 9 });
  }
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { html: h, style: { textAlign: "center" } })))]),
      el("tbody", {}, rows.map((r) =>
        el("tr", {}, [
          el("td", { class: "mono", style: { textAlign: "center" }, text: String(r.t) }),
          el("td", { class: "mono", style: { textAlign: "center", fontWeight: "700" }, text: `${b4(r.raw)} (${r.raw})` }),
          el("td", {
            class: "small",
            style: { textAlign: "center", background: r.ok ? COLORS.butter : COLORS.peach },
            text: r.ok ? "chữ số hợp lệ nhưng sai" : "trạng thái bỏ",
          }),
          el("td", { class: "mono", style: { textAlign: "center" }, text: b4(r.raw - 6) }),
          el("td", { class: "mono", style: { textAlign: "center", fontWeight: "700", background: COLORS.logic1Bg }, text: String(10 + r.t) }),
        ]))),
    ]),
  ]);
}

// ============================================================================
// Helpers: BCD column subtraction (steps for columnOpTable, built from bcdSubSteps)
// ============================================================================

const GROUP_NAMES = ["đơn vị", "chục", "trăm"];
const GROUP_HEADERS = ["Đơn vị", "Chục", "Trăm"];

// "52" with 2 digits -> "0101 0010"
const bcdStr = (v, d) => String(v).padStart(d, "0").split("").map((c) => b4(Number(c))).join(" ");

// Builds the steps and the table notes for a - b with d groups (d >= 2).
function bcdData(a, b, d) {
  const st = bcdSubSteps(a, b, d);
  const steps = st.map((s, i) => {
    const bin = s.borrowIn ? " − 0001 (đã bị mượn)" : "";
    const sub = `${b4(s.aDigit)} − ${b4(s.bDigit)}${bin}`;
    const dec = `${s.aDigit} − ${s.bDigit}${s.borrowIn ? " − 1" : ""}`;
    const name = GROUP_NAMES[i];
    let note;
    if (!s.borrow) {
      note = `<b>Nhóm ${name}:</b> ${sub} = ${b4(s.raw)} (${s.raw}). Không phải mượn nên không sửa: ghi <b>${b4(s.raw)}</b>, mượn ra <b>0</b>.`;
    } else {
      const warn = s.warn
        ? ` <b style="color:${COLORS.roseDeep}">Thô ${s.raw} trông hợp lệ nhưng vẫn sai, vì nhóm đã mượn.</b>`
        : ` Thô ${s.raw} lớn hơn 9 nên chắc chắn không phải chữ số hợp lệ.`;
      const last = i === d - 1 ? " Nhóm cao nhất vẫn phải mượn: đây là <b>mượn cuối</b>." : "";
      note =
        `<b>Nhóm ${name}:</b> ${dec} &lt; 0 → mượn từ nhóm bên trái. Thô = 16 + ${dec} = <b>${b4(s.raw)}</b> (${s.raw}).${warn}` +
        `<br>Đã mượn nên trừ 0110: ${b4(s.raw)} − 0110 = <b>${b4(s.corrected)}</b> (${s.corrected}). Mượn ra <b>1</b>.${last}`;
    }
    return { digit: b4(s.corrected), carry: s.borrow, note };
  });
  return { st, steps };
}

// Closing note: result in decimal, with the final-borrow case explained.
function bcdFinalNote(a, b, d, data) {
  const st = data.st;
  const digits = st.map((s) => s.corrected).reverse().join("");
  const val = Number(digits);
  const last = data.steps[d - 1].note;
  const result = st.map((s) => b4(s.corrected)).reverse().join(" ");
  if (!st[d - 1].borrow) {
    return `${last}<br><b>Mượn cuối = 0.</b> Kết quả BCD: <span class="mono">${result}</span> = ${val}. Thập phân: ${a} − ${b} = ${a - b} ${val === a - b ? "✓" : "✗"}.`;
  }
  const mag = 10 ** d - val;
  return `${last}<br><b style="color:${COLORS.roseDeep}">Mượn cuối = 1 → số bị trừ nhỏ hơn số trừ.</b> Các nhóm cho <span class="mono">${result}</span> = ${digits}, đó là bù 10 của hiệu: 10<sup>${d}</sup> − ${digits} = ${mag}. Vậy hiệu thật là <b>−${mag}</b>. Thập phân: ${a} − ${b} = ${a - b} ${-mag === a - b ? "✓" : "✗"}.`;
}

// Column table for a - b with d groups. all = show every group at once.
function bcdTable(a, b, d, { all = true, onStep } = {}) {
  const data = bcdData(a, b, d);
  const t = columnOpTable({
    base: 2,
    op: "-",
    operands: [bcdStr(a, d), bcdStr(b, d)],
    steps: data.steps,
    carryLabel: "Mượn vào cột",
    headers: GROUP_HEADERS.slice(0, d).reverse(),
    operandLabels: [a + " =", b + " ="],
    decimalNote: false,
    finalNote: bcdFinalNote(a, b, d, data),
    onStep,
  });
  if (all) t.api.all();
  return t;
}

// ============================================================================
// Interactive: enter two numbers, predict "needs -0110?" for each group
// ============================================================================
function bcdPlayground() {
  const D = 3;
  const PRESETS = [
    { label: "52 − 27", a: 52, b: 27 },
    { label: "40 − 18 (bẫy)", a: 40, b: 18 },
    { label: "20 − 19", a: 20, b: 19 },
    { label: "803 − 456", a: 803, b: 456 },
    { label: "789 − 987 (âm)", a: 789, b: 987 },
  ];
  let A = 40, B = 18;
  let shown = 0, pick = null, feedback = "", res = null, table = null;

  const btnClass = (on) => (on ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm");
  const root = el("div", { class: "card", style: { padding: "12px" } });
  const presetBar = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" } });
  const inputBar = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center", marginTop: "10px" } });
  const tableHost = el("div", { style: { marginTop: "10px" } });
  const panel = el("div", { style: { marginTop: "10px", padding: "10px 12px", background: COLORS.surface2, borderRadius: "8px" } });
  root.append(presetBar, inputBar, tableHost, panel);

  const clamp = (v) => Math.max(0, Math.min(999, Math.floor(Number(v)) || 0));

  function numberInput(label, value, onChange) {
    const input = el("input", {
      type: "number", min: "0", max: "999", value: String(value), inputmode: "numeric",
      "aria-label": label,
      style: { width: "90px", padding: "6px 8px", borderRadius: "8px", border: `1px solid ${COLORS.borderStrong}`, fontFamily: "monospace", fontSize: "16px" },
    });
    input.addEventListener("change", () => {
      const v = clamp(input.value);
      input.value = String(v);
      onChange(v);
    });
    return el("label", { class: "small", style: { display: "inline-flex", alignItems: "center", gap: "6px", fontWeight: "600" } }, [label, input]);
  }

  function paintPresets() {
    presetBar.replaceChildren(
      el("span", { class: "small", text: "Phép trừ mẫu:" }),
      ...PRESETS.map((s) =>
        el("button", { type: "button", class: "btn btn-outline btn-sm", text: s.label, onclick: () => apply(s.a, s.b) }),
      ),
    );
  }

  function buildInputs() {
    inputBar.replaceChildren(
      numberInput("Số bị trừ", A, (v) => { A = v; recompute(); }),
      numberInput("Số trừ", B, (v) => { B = v; recompute(); }),
      el("span", { class: "small text-3", text: "Số ít chữ số được thêm nhóm 0000 ở bên trái." }),
    );
  }

  function apply(a, b) {
    A = a; B = b;
    buildInputs();
    recompute();
  }

  function recompute() {
    shown = 0; pick = null; feedback = "";
    res = bcdSubSteps(A, B, D);
    table = bcdTable(A, B, D, { all: false, onStep: (k) => { shown = k; updatePanel(); } });
    table.lastElementChild.style.display = "none"; // steps are driven by the prediction panel
    tableHost.replaceChildren(table);
    table.children[1].innerHTML = "Hãy dự đoán nhóm đơn vị ở khung bên dưới. Kết quả thô, bit mượn và lời giải thích sẽ hiện ở đây.";
    updatePanel();
  }

  function choice(label, value) {
    return el("button", {
      type: "button", class: btnClass(pick === value), text: label, style: { minWidth: "90px" },
      onclick: () => { pick = value; updatePanel(); },
    });
  }

  function updatePanel() {
    panel.replaceChildren();
    if (!res) return;

    if (shown >= D) {
      const val = res.map((s) => s.corrected).reverse().join("");
      const neg = res[D - 1].borrow;
      const shownVal = neg ? `−${10 ** D - Number(val)}` : String(Number(val));
      const fixed = res.filter((s) => s.borrow).length;
      panel.append(
        el("div", { html: `<strong>Xong!</strong> ${A} − ${B}: có <strong>${fixed}</strong> nhóm phải hiệu chỉnh. Kết quả BCD <span class="mono">${res.map((s) => b4(s.corrected)).reverse().join(" ")}</span> ⇒ ${shownVal}. Thập phân: ${A} − ${B} = ${A - B} ${Number(shownVal.replace("−", "-")) === A - B ? "✔" : "✘"}.` }),
        el("button", { type: "button", class: "btn btn-outline btn-sm", style: { marginTop: "8px" }, text: "Làm lại", onclick: recompute }),
      );
      return;
    }

    const s = res[shown];
    const bin = s.borrowIn ? ` − 0001 (nhóm bên phải đã mượn)` : "";
    const status = el("div", { style: { marginTop: "8px", minHeight: "20px" }, html: feedback });
    panel.append(
      el("div", { html: `<strong>Nhóm ${GROUP_NAMES[shown]}:</strong> <span class="mono">${b4(s.aDigit)} − ${b4(s.bDigit)}${bin}</span> (tức ${s.aDigit} − ${s.bDigit}${s.borrowIn ? " − 1" : ""})` }),
      el("div", { style: { marginTop: "8px", fontWeight: "600" }, text: "Nhóm này có cần trừ thêm 0110 không?" }),
      el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "6px" } }, [
        choice("Có, trừ 0110", 1),
        choice("Không, giữ nguyên", 0),
      ]),
      el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "10px" } }, [
        el("button", { type: "button", class: "btn btn-primary btn-sm", text: "Kiểm tra", onclick: check }),
        el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Xem đáp án nhóm này", onclick: () => reveal("") }),
        el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Hiện tất cả", onclick: () => { feedback = ""; table.api.all(); } }),
        el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Làm lại", onclick: recompute }),
      ]),
      status,
    );
  }

  function reveal(msg) {
    pick = null; feedback = msg;
    table.api.next();
  }

  function check() {
    const s = res[shown];
    if (pick === null) {
      feedback = "Hãy chọn “Có” hoặc “Không” trước khi kiểm tra.";
      updatePanel();
      return;
    }
    if (pick === s.borrow) {
      const extra = s.warn
        ? ` <span style="color:${COLORS.roseDeep}">Cẩn thận: thô là ${s.raw}, trông hợp lệ nhưng vẫn phải sửa.</span>`
        : "";
      reveal(`<strong>✔ Đúng rồi!</strong> Nhóm ${GROUP_NAMES[shown]} đã được điền vào bảng.${extra}`);
    } else {
      const t = s.aDigit - s.bDigit - s.borrowIn;
      feedback = `<strong>✘ Chưa đúng.</strong> Gợi ý: tính ${s.aDigit} − ${s.bDigit}${s.borrowIn ? " − 1" : ""} = <b>${t}</b>. Nếu kết quả âm thì nhóm phải mượn và cần trừ 0110; nếu không âm thì không mượn và giữ nguyên. Đừng nhìn xem thô lớn hơn 9 hay không. Thử lại nhé.`;
      updatePanel();
    }
  }

  paintPresets();
  buildInputs();
  recompute();
  return root;
}
