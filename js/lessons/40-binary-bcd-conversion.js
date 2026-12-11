// Lesson 40: Chuyển đổi nhị phân ↔ BCD (C5-L11).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { doubleDabbleSteps, longDivisionSteps } from "../utils/arith.js";
import { bitRow } from "../utils/arith-ui.js";

export default {
  id: "binary-bcd-conversion",
  order: 40,
  title: "Chuyển nhị phân ↔ BCD",
  subtitle: "Máy tính tính bằng nhị phân, màn hình hiện thập phân: chia cho 10 hoặc “dịch trái – cộng 3”.",
  objective:
    "Chuyển số nhị phân sang BCD bằng hai cách (chia cho 10 lấy số dư; dịch trái rồi cộng 3 vào nhóm ≥ 5), giải thích vì sao phải cộng 3, và chuyển số BCD sang nhị phân bằng cách nhân 10 rồi cộng dồn từng chữ số.",
  render,
};

// ============================================================================
// Small formatting helpers
// ============================================================================
const b = (s) => `<span class='mono'>${s}₂</span>`; // binary literal with subscript 2
const bin = (v, n = 1) => v.toString(2).padStart(n, "0");
// Group a bit string into blocks of 4 from the right: "10011100" -> "1001 1100".
const grp = (s) => s.replace(/(?=(\d{4})+$)/g, " ").trim();

function keyIdea(html) {
  return el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
    el("strong", { text: "Ý chính: " }),
    el("span", { html }),
  ]);
}

function warnBox(title, html) {
  return el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
    el("strong", { text: title + " " }),
    el("span", { html }),
  ]);
}

// "Tự thử" card: the answer stays hidden until the learner opens it.
function tryIt(promptHtml, answerHtml) {
  return el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
    el("strong", { text: "Tự thử: " }),
    el("span", { html: promptHtml }),
    el("details", { style: { marginTop: "6px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Xem đáp án (hãy dự đoán trước)" }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: answerHtml }),
    ]),
  ]);
}

// Worked-example card: Đề -> từng bước (kèm lý do) -> [bảng tuỳ chọn] -> đáp án giấu trong <details>.
function exampleCard(title, { given, steps, table, result, check, mistake }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html: "<strong>Đề:</strong> " + given }),
    el("div", { style: { overflowX: "auto" } }, [
      el("ol", { style: { lineHeight: "1.7", paddingLeft: "20px" } }, steps.map(([a, why]) =>
        el("li", { html: a + "<br><span class='small text-3'>Vì sao hợp lệ: " + why + "</span>" }),
      )),
    ]),
    ...(table ? [table] : []),
    el("details", { style: { marginTop: "8px" } }, [
      el("summary", { text: "Xem kết quả và kiểm tra", style: { cursor: "pointer", fontWeight: "600" } }),
      el("p", { html: "<strong>Kết quả:</strong> " + result }),
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
    ]),
  ]);
}

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      p("Sau bài này, bạn có thể:"),
      el("ul", { style: { lineHeight: "1.8", margin: "0 0 8px", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Chuyển</strong> một số nhị phân sang BCD bằng cách <em>chia liên tiếp cho 10</em> và lấy số dư." }),
        el("li", { html: "<strong>Chuyển</strong> một số nhị phân sang BCD bằng phương pháp <em>dịch trái – cộng 3</em>, không cần mạch chia." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao nhóm BCD từ 5 trở lên phải được cộng 3 (chứ không phải 6) trước khi dịch." }),
        el("li", { html: "<strong>Chuyển</strong> số BCD sang nhị phân bằng cách nhân 10 rồi cộng chữ số kế tiếp." }),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
        el("strong", { text: "Bạn cần biết trước: " }),
        el("span", { html: "BCD là cách ghi mỗi chữ số thập phân bằng một nhóm 4 bit riêng (bài 10); phép nhân nhị phân bằng tích riêng phần (bài 38); phép chia nhị phân kiểu chia dài, thương và số dư (bài 39). Bài này dùng lại cả ba." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: làm sao tách 1001 1100 thành 1 | 5 | 6?",
      p("Một cảm biến đo xong và trả về kết quả nhị phân " + b("1001 1100") + ". Bạn muốn hiện số đó trên <strong>ba</strong> LED 7 đoạn (bài 24). Mỗi LED chỉ hiểu <em>một nhóm BCD 4 bit</em> tương ứng một chữ số thập phân. Vậy ta cần ba nhóm: " + b("0001") + " (trăm), " + b("0101") + " (chục), " + b("0110") + " (đơn vị)."),
      p("Chuỗi " + b("1001 1100") + " là số 156 viết theo kiểu nhị phân. Nó <em>không</em> chứa sẵn các chữ số 1, 5, 6 ở bất kỳ chỗ nào để ta cắt ra. Hãy nhìn so sánh:"),
      el("div", { class: "card", style: { overflowX: "auto", padding: "12px" } }, [
        el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
          el("thead", {}, [el("tr", {}, ["Cách viết số 156", "Các bit"].map((h) => el("th", { text: h })))]),
          el("tbody", {}, [
            el("tr", {}, [el("td", { text: "Nhị phân thuần" }), el("td", { class: "mono", text: "1001 1100" })]),
            el("tr", {}, [el("td", { text: "BCD" }), el("td", { class: "mono", text: "0001 0101 0110" })]),
          ]),
        ]),
      ]),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Phép ví von đổi phút ra giờ. " }),
        el("span", { html: "Đổi 156 phút ra giờ và phút: chia 156 cho 60, được 2 giờ, dư 36 phút. Phép <em>chia lấy số dư</em> đã “tách” con số thành các phần. Với BCD, ta làm tương tự nhưng chia cho <strong>10</strong>: dư là chữ số hàng đơn vị, thương đem chia tiếp cho chục, trăm…<br><span class='small text-2'><strong>Chỗ khác với thực tế:</strong> 60 là cơ số của giờ-phút, còn 10 là cơ số thập phân. Và mạch số phải làm phép chia bằng các cổng logic, vốn là việc tốn kém. Vì thế người ta còn nghĩ ra cách thứ hai, chỉ dùng dịch bit và phép cộng nhỏ.</span>" }),
      ]),
      p("<strong>Câu hỏi để bạn nghĩ:</strong> nếu chỉ được phép <em>dịch bit sang trái</em> (tức nhân đôi) và cộng các số nhỏ, bạn có thể “xây” số 156 theo từng bit của nó không? Phần sau sẽ cho thấy câu trả lời là có."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: hai cách đổi nhị phân sang BCD",

      el("h3", { text: "Nhắc nhanh và cần mấy nhóm BCD?" }),
      p("Ở bài 10, bạn đã biết BCD dùng 4 bit cho <em>mỗi chữ số thập phân</em>. Bài toán hôm nay: cho số nhị phân n bit, tìm các nhóm BCD của nó. Trước hết cần biết có bao nhiêu nhóm. Số n bit lớn nhất là 2ⁿ − 1 (bài 30), đếm xem số đó có mấy chữ số thập phân:"),
      digitsNeededTable(),
      keyIdea("số nhị phân 8 bit (tối đa 255) cần <strong>3</strong> nhóm BCD; 10 bit (tối đa 1023) cần <strong>4</strong> nhóm."),
      exampleCard("Ví dụ minh hoạ 1: cần mấy nhóm BCD cho số 6 bit " + "000101" + "?", {
        given: "Số nhị phân 6 bit " + b("000101") + " (giá trị 5). Hỏi cần mấy nhóm BCD và BCD của nó là gì?",
        steps: [
          ["Giá trị lớn nhất của 6 bit: 2⁶ − 1 = 63.", "Số nhóm phải đủ cho <em>mọi</em> số 6 bit, nên tính theo giá trị lớn nhất."],
          ["63 có 2 chữ số thập phân ⇒ cần <strong>2 nhóm</strong> (chục | đơn vị).", "Mỗi chữ số thập phân dùng đúng một nhóm 4 bit."],
          ["Giá trị 5: chục = 0, đơn vị = 5 ⇒ " + b("0000") + " | " + b("0101") + ".", "Chữ số hàng chục là 0 vẫn phải có nhóm riêng " + b("0000") + "."],
        ],
        result: "2 nhóm: BCD <strong>0000 0101</strong>.",
        check: "Đọc ngược: 0 | 5 ⇒ 05 = 5 ✔ (khớp " + b("000101") + " = 4 + 1 = 5).",
        mistake: "Bỏ nhóm " + b("0000") + " vì “số 5 chỉ có một chữ số”. Mạch có độ rộng cố định cho số 6 bit, và số 63 vẫn cần đủ 2 nhóm, nên nhóm đầu phải giữ (bằng 0).",
      }),

      el("h3", { text: "Cách 1: chia liên tiếp cho 10 (1010₂)" }),
      p("Mọi số nguyên N đều viết được là <span class='mono'>N = 10 × thương + số dư</span>, với số dư từ 0 đến 9. Ví dụ 156 = 10 × 15 + 6. Ý nghĩa: 156 gồm 15 chục và 6 đơn vị lẻ, nên <strong>số dư chính là chữ số hàng đơn vị</strong>. Đem thương 15 chia tiếp cho 10: 15 = 10 × 1 + 5, số dư 5 là chữ số hàng chục. Thương 1 đã nhỏ hơn 10 nên chính là chữ số cuối cùng (hàng trăm)."),
      p("Trong máy, 10 được viết là " + b("1010") + ". Số dư luôn nhỏ hơn 10 nên <em>vừa khít một nhóm 4 bit</em>, và đó chính là nhóm BCD của chữ số ấy. Các bước:"),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "Chia số nhị phân cho " + b("1010") + " (chia dài như bài 39). Số dư là nhóm BCD hàng đơn vị." }),
        el("li", { html: "Chia tiếp <em>thương</em> cho " + b("1010") + ": số dư là nhóm hàng chục." }),
        el("li", { html: "Lặp lại đến khi thương nhỏ hơn 10. Thương cuối là nhóm cao nhất." }),
      ]),
      warnBox("Lỗi hay gặp:", "số dư <strong>đầu tiên</strong> là hàng đơn vị (bên phải nhất), không phải hàng cao nhất. Nếu ghi các số dư theo thứ tự tính ra, bạn sẽ viết ngược số."),
      exampleCard("Ví dụ minh hoạ 2: chia cho 10, số nhỏ " + "100101", {
        given: "Đổi " + b("100101") + " (6 bit) sang BCD bằng cách chia liên tiếp cho " + b("1010") + ". Hãy dự đoán thương và số dư trước.",
        steps: [
          ["Lần chia 1: " + b("100101") + " ÷ " + b("1010") + " = " + b("11") + " (3), dư " + b("0111") + " (7).", "37 = 10 × 3 + 7, nên 7 là phần lẻ không đủ một chục: đó là hàng đơn vị."],
          ["Thương " + b("11") + " = 3 &lt; 10 nên dừng, chữ số hàng chục là " + b("0011") + ".", "Thương nhỏ hơn 10 đã vừa một nhóm BCD, không cần chia tiếp."],
          ["Ghép từ cao xuống thấp: " + b("0011") + " | " + b("0111") + ".", "Thương cuối là chữ số cao nhất, số dư đầu tiên là chữ số thấp nhất."],
        ],
        result: "BCD <strong>0011 0111</strong> (3 | 7).",
        check: "3 × 10 + 7 = 37 và " + b("100101") + " = 32 + 4 + 1 = 37 ✔.",
        mistake: "Ghép theo thứ tự tính (" + b("0111") + " rồi " + b("0011") + ") được 0111 0011 = 73, sai: số dư đầu tiên phải nằm bên phải.",
      }),
      exampleCard("Ví dụ minh hoạ 3: chia cho 10, có chữ số 0 ở giữa " + "11001101", {
        given: "Đổi " + b("1100 1101") + " (205) sang BCD bằng cách chia liên tiếp cho " + b("1010") + ".",
        steps: [
          ["Lần chia 1: " + b("1100 1101") + " ÷ " + b("1010") + " = " + b("1 0100") + " (20), dư " + b("0101") + " (5).", "205 = 10 × 20 + 5, nên đơn vị là 5."],
          ["Lần chia 2: " + b("1 0100") + " ÷ " + b("1010") + " = " + b("10") + " (2), dư " + b("0000") + " (0).", "20 = 10 × 2 + 0. Số dư bằng 0 vẫn là một chữ số thật (hàng chục = 0)."],
          ["Thương " + b("10") + " = 2 &lt; 10 nên dừng, hàng trăm là " + b("0010") + ".", "Thương cuối nhỏ hơn 10 là chữ số cao nhất."],
        ],
        result: "BCD <strong>0010 0000 0101</strong> (2 | 0 | 5).",
        check: "2 × 100 + 0 × 10 + 5 = 205 và " + b("1100 1101") + " = 128 + 64 + 8 + 4 + 1 = 205 ✔.",
        mistake: "Thấy dư 0 rồi bỏ nhóm " + b("0000") + " sẽ ra 0010 0101 = 25, sai: nhóm chục bằng 0 vẫn phải có mặt.",
      }),

      el("h3", { text: "Cách 2: dịch trái – cộng 3 (double dabble)" }),
      p("Cách 1 cần mạch chia. Cách 2 dựa vào một nhận xét: bạn có thể đọc số nhị phân <strong>từ bit cao xuống</strong>, và mỗi lần thêm một bit thì giá trị cũ <em>nhân đôi rồi cộng bit mới</em>. Với 1001 1100:"),
      readingPrefixTable(),
      p("Giả sử ta có sẵn một “bảng đếm” thập phân giữ giá trị của các bit đã đọc, ở dạng BCD. Mỗi bit mới chỉ cần: (1) nhân đôi bảng đếm, (2) cộng bit mới. <strong>Nhân đôi</strong> một số nhị phân chính là <strong>dịch trái 1 bit</strong> (dịch trái: mọi bit dời sang trái một vị trí, vị trí bên phải được điền bit mới). Vấn đề chỉ còn lại: nhân đôi trên nhóm BCD thì phải chú ý điều gì? Đó là lý do cần “cộng 3”."),
      el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
        el("strong", { text: "Quy trình (n = số bit của số nhị phân): " }),
        el("ol", { style: { margin: "6px 0 0", paddingLeft: "20px", lineHeight: "1.8" } }, [
          el("li", { html: "<strong>Chuẩn bị:</strong> đặt các nhóm BCD (trăm, chục, đơn vị) bằng " + b("0000") + " ở bên trái số nhị phân, thành một dãy liền nhau." }),
          el("li", { html: "<strong>Dịch:</strong> dịch cả dãy sang trái 1 bit. Bit cao nhất của phần nhị phân chui vào nhóm đơn vị; bit trồi ra khỏi nhóm đơn vị chui vào nhóm chục; và cứ thế." }),
          el("li", { html: "<strong>Kiểm tra:</strong> nếu <em>chưa phải lần dịch cuối</em>, nhóm BCD nào có giá trị <strong>≥ 5</strong> thì cộng " + b("0011") + " (tức 3) vào nhóm đó." }),
          el("li", { html: "Lặp bước 2 và 3, tổng cộng <strong>n lần dịch</strong>. Sau lần dịch cuối, các nhóm BCD là kết quả." }),
        ]),
      ]),
      p("<span class='small text-2'>Một số sách viết “kiểm tra trước, rồi mới dịch”. Cùng các phép toán, cùng kết quả, chỉ khác chỗ ta tính “kiểm tra” thuộc lần nào. Bài này dịch trước, kiểm tra sau; lần dịch cuối không kiểm tra nữa.</span>"),
      exampleCard("Ví dụ minh hoạ 4: chạy quy trình dịch – cộng 3 trên số 4 bit " + "1101", {
        given: "Đổi " + b("1101") + " sang BCD. Số 4 bit (tối đa 15) cần 2 nhóm (chục | đơn vị) và <strong>4 lần dịch</strong>. Bảng bên dưới do máy sinh ra: nhóm ≥ 5 tô vàng, nhóm vừa cộng 3 tô cam. Hãy dự đoán trước, nhóm nào cần cộng 3?",
        steps: [
          ["Dịch 1: đưa bit 1 vào đơn vị ⇒ " + b("0000 0001") + ". Dịch 2: đưa bit 1 ⇒ " + b("0000 0011") + ".", "Nhân đôi rồi cộng bit mới: 0 × 2 + 1 = 1, 1 × 2 + 1 = 3. Cả hai nhóm đều &lt; 5 nên không sửa."],
          ["Dịch 3: đưa bit 0 ⇒ " + b("0000 0110") + ". Đơn vị = 6 ≥ 5 ⇒ cộng 3 thành " + b("1001") + " (9).", "Bước 3 của quy trình: chưa phải lần dịch cuối và nhóm ≥ 5 thì cộng 3. Cộng trước để lần dịch kế nhân đôi cho đúng."],
          ["Dịch 4 (cuối): đưa bit 1: " + b("1001") + " × 2 + 1 = 19 = 16 + 3 ⇒ nhớ 1 sang chục, đơn vị còn " + b("0011") + ".", "Số 19 vượt 15 nên 4 bit tự nhớ 1 (trọng số 16) và còn lại 3. Đó chính là “1 chục + 3 đơn vị” = 13."],
        ],
        table: el("div", { style: { marginTop: "8px" } }, [dabbleTable(13, 4)]),
        result: "BCD <strong>0001 0011</strong> (1 | 3), cộng 3 đúng một lần (ở dịch 3).",
        check: "1 × 10 + 3 = 13 và " + b("1101") + " = 8 + 4 + 1 = 13 ✔. Các nhóm sau mỗi lần dịch (trừ lần có nhóm “tạm” sau khi cộng 3) khớp giá trị các bit đã đọc: 1, 3, 6, 13.",
        mistake: "Quên cộng 3 ở dịch 3: dịch 4 ra " + b("0110") + " × 2 + 1 = 13 = " + b("1101") + ", tức nhóm " + b("0000 1101") + ", không phải chữ số BCD hợp lệ (1101 = 13 > 9, là nibble không hợp lệ như bài 10).",
      }),

      el("h3", { text: "Vì sao phải cộng 3 khi nhóm ≥ 5?" }),
      p("Nhóm BCD giữ một chữ số d từ 0 đến 9. Khi nhân đôi, ta cần được <em>2d</em>, và nếu 2d ≥ 10 thì phải ghi chữ số (2d − 10) rồi <strong>nhớ 1</strong> sang nhóm kế. Nhưng nhóm 4 bit chỉ “tự nhớ” khi vượt quá 15, không phải 10. Từ 10 đến 15, nhóm sẽ hiện các giá trị 1010…1111: đó là sáu trạng thái bỏ của BCD (tổ hợp 4 bit từ 1010 đến 1111, không phải chữ số BCD nào, như đã thấy ở bài 10, nơi gọi là nibble không hợp lệ)."),
      p("Do đó với d ≥ 5 (2d ≥ 10), nhóm phải <em>nhảy qua</em> sáu trạng thái bỏ đó. Muốn vậy, cộng thêm 6 vào kết quả sau khi nhân đôi. Mà 2d + 6 = 2 × (d + 3), nên ta có thể cộng 3 <em>trước</em> khi dịch, rồi dịch (nhân đôi) là xong. Xem bảng để thấy từng trường hợp:"),
      whyAdd3Table(),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>d ≤ 4:</strong> 2d ≤ 8 vẫn là một chữ số hợp lệ, không cần sửa." }),
        el("li", { html: "<strong>d ≥ 5:</strong> dịch thẳng ra trạng thái bỏ (1010 và hơn) hoặc nhớ sai. Cộng 3 trước thì 4 bit tự nhớ ra đúng chỗ: số nhớ mang giá trị “1 nhóm kế”, đúng bằng 10 đơn vị của nhóm đang xét." }),
      ]),
      p("<span class='small text-2'><strong>Vì sao số nhớ sang nhóm chục lại đúng?</strong> Một đơn vị của nhóm chục có giá trị 10. Số nhớ vừa ra khỏi nhóm đơn vị chính là “một nhóm 10” vừa đủ, nên dịch vào bit thấp nhất của nhóm chục là chính xác.</span>"),
      warnBox("Vì sao ngưỡng là “≥ 5” chứ không phải “> 5”?", "với d = 5 thì 2d = 10, đã là một chục nên đã phải nhớ. Nếu chỉ sửa khi d > 5, số 5 sẽ bị bỏ sót."),
      exampleCard("Ví dụ minh hoạ 5: nhóm đơn vị 0111, bit kế tiếp là 1", {
        given: "Một nhóm đơn vị đang giữ chữ số 7 (" + b("0111") + ") và bit mới đưa vào là 1. Giá trị đúng sau lần dịch là 7 × 2 + 1 = 15, tức BCD " + b("0001 0101") + ". So sánh hai cách làm.",
        steps: [
          ["<strong>Chỉ dịch:</strong> " + b("0111") + " dịch trái, đưa 1 vào ⇒ " + b("1111") + ", không có số nhớ.", "Dịch chỉ nhân đôi theo cơ số 2 của nhóm 4 bit, nên 4 bit chưa tràn (14 + 1 = 15 ≤ 15)."],
          ["Kết quả " + b("0000 1111") + " có nhóm " + b("1111") + " là trạng thái bỏ, và chục = 0, đều sai.", "Cần được chục = 1, đơn vị = 5, nhưng ta chỉ có “0 | 15”."],
          ["<strong>Cộng 3 trước:</strong> 7 ≥ 5 nên " + b("0111") + " + " + b("0011") + " = " + b("1010") + " (10).", "Quy tắc: nhóm ≥ 5 cộng 3 trước khi dịch."],
          ["Dịch trái, đưa 1 vào: " + b("1010") + " × 2 + 1 = 21 = 16 + 5 ⇒ số nhớ 1 sang chục, đơn vị " + b("0101") + ".", "Vượt 15 nên bit thứ 5 tràn sang nhóm chục (nhớ 1 = một chục), phần còn lại 5 là đơn vị."],
        ],
        result: "BCD <strong>0001 0101</strong> (1 | 5), đúng bằng 15.",
        check: "1 × 10 + 5 = 15 = 7 × 2 + 1 ✔. Cũng kiểm bằng bảng ở trên: dòng d = 7 cho thấy cột “chỉ dịch” sai (2d = 14, thêm bit vào 1 thành 15), cột “cộng 3 rồi dịch” đúng.",
        mistake: "Cộng 6 <em>trước</em> khi dịch (" + b("0111") + " + " + b("0110") + " = " + b("1101") + ") rồi dịch ra " + b("1 1011") + " ⇒ đơn vị 11, sai. Cộng trước khi dịch thì chỉ cộng 3 vì phép dịch sẽ nhân đôi nó thành 6.",
      }),
      exampleCard("Ví dụ minh hoạ 6: ngưỡng 4 và 5, nhóm nào phải cộng 3?", {
        given: "Hai nhóm đơn vị: " + b("0100") + " (4) với bit kế tiếp 1, và " + b("0101") + " (5) với bit kế tiếp 0. Tính cả hai mà <em>không</em> cộng 3 rồi so sánh.",
        steps: [
          ["Nhóm 4, bit 1: " + b("0100") + " dịch, đưa 1 vào ⇒ " + b("1001") + " (9).", "4 × 2 + 1 = 9 ≤ 9, vẫn là một chữ số BCD hợp lệ, không nhớ ⇒ <strong>không cần cộng 3</strong>."],
          ["Nhóm 5, bit 0: " + b("0101") + " dịch, đưa 0 vào ⇒ " + b("1010") + " (10).", "5 × 2 + 0 = 10 đã là một chục, nhưng nhóm hiện " + b("1010") + " là trạng thái bỏ ⇒ <strong>phải cộng 3 trước</strong>."],
          ["Nhóm 5 sửa lại: " + b("0101") + " + " + b("0011") + " = " + b("1000") + "; dịch, đưa 0 vào ⇒ " + b("1 0000") + ".", "8 × 2 = 16: nhớ 1 sang chục, đơn vị " + b("0000") + ", tức “1 chục 0 đơn vị” = 10."],
        ],
        result: "Nhóm 4 giữ nguyên ra 9; nhóm 5 cộng 3 ra BCD <strong>0001 0000</strong> (10).",
        check: "4 × 2 + 1 = 9 ✔ và 5 × 2 + 0 = 10 ✔. Ngưỡng nằm giữa 4 và 5: dùng điều kiện “≥ 5” là đúng, “> 5” sẽ bỏ sót đúng trường hợp nhóm bằng 5.",
        mistake: "Dùng điều kiện “> 5”: nhóm 5 không được sửa nên sau khi dịch ra " + b("0000 1010") + ", chứa trạng thái bỏ " + b("1010") + ".",
      }),
      keyIdea("mỗi lần dịch = nhân đôi và đưa thêm một bit vào. Nhóm ≥ 5 nhân đôi sẽ vượt 9, nên cộng 3 <em>trước</em> khi dịch (3 × 2 = 6, vừa đủ nhảy qua sáu trạng thái bỏ)."),

      el("h3", { text: "Chiều ngược lại: BCD sang nhị phân" }),
      p("Đổi từ BCD về nhị phân là nhân với 10 rồi cộng, đúng như cách ta ghép chữ số thập phân. Số 79: lấy chữ số hàng chục 7, nhân 10 được 70, cộng chữ số kế tiếp 9 được 79. Mạch số làm các phép đó bằng nhị phân: 10 là " + b("1010") + ", phép nhân dùng tích riêng phần (bài 38), phép cộng dùng mạch cộng (bài 30–33)."),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", lineHeight: "2" } }, [
        el("div", { html: "2 chữ số:&nbsp; N = chục × 1010₂ + đơn vị" }),
        el("div", { html: "3 chữ số:&nbsp; N = (trăm × 1010₂ + chục) × 1010₂ + đơn vị" }),
      ]),
      p("Mẹo nhớ: lần lượt đi từ chữ số <em>cao</em> xuống thấp, mỗi bước “nhân 10 rồi cộng chữ số mới”. Đây cũng là kiểu đọc từng bit ở phần trên, chỉ khác là hệ số nhân là 10 thay vì 2."),
      exampleCard("Ví dụ minh hoạ 7: đổi BCD " + "0010 0111" + " sang nhị phân", {
        given: "BCD " + b("0010 0111") + ". Mục tiêu: số nhị phân thuần tương ứng.",
        steps: [
          ["Đọc từng nhóm: " + b("0010") + " = 2 (chục), " + b("0111") + " = 7 (đơn vị).", "Mỗi nhóm 4 bit của BCD là một chữ số thập phân."],
          ["Nhân chữ số cao với 10: " + b("0010") + " × " + b("1010") + " = " + b("1 0100") + " (20).", "2 chục là 20 đơn vị, và 10 viết nhị phân là " + b("1010") + "."],
          ["Cộng chữ số kế: " + b("1 0100") + " + " + b("0111") + " = " + b("1 1011") + " (27).", "Phép cộng nhị phân có nhớ thông thường: 20 + 7 = 27."],
        ],
        result: "Nhị phân <strong>1 1011</strong> (27).",
        check: "16 + 8 + 2 + 1 = 27 ✔, và chữ số thập phân 27 trùng với 2 | 7.",
        mistake: "Đọc thẳng 8 bit " + b("0010 0111") + " như số nhị phân thuần: 32 + 4 + 2 + 1 = 39, sai. Đó là BCD, mỗi nhóm 4 bit là một chữ số thập phân.",
      }),
      keyIdea("nhị phân → BCD: <strong>chia 10 lấy dư</strong> hoặc <strong>dịch trái – cộng 3</strong>. BCD → nhị phân: <strong>nhân 10 rồi cộng</strong> chữ số kế."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",

      // ---- VD1: chia 10
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("h3", { html: "Ví dụ 1 (chia cho 10): " + b("1001 1100") + " sang BCD", style: { marginTop: 0 } }),
        p("<strong>Đầu vào:</strong> " + b("1001 1100") + " = 156. <strong>Mục tiêu:</strong> ba nhóm BCD."),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Lần chia 1:</strong> " + b("1001 1100") + " ÷ " + b("1010") + ": thương " + b("1111") + " (15), dư " + b("0110") + " (6). <em>Vì sao dư là hàng đơn vị:</em> 156 = 10 × 15 + 6, nên 6 là phần lẻ không đủ một chục." }),
          el("li", { html: "<strong>Lần chia 2:</strong> chia tiếp thương: " + b("1111") + " ÷ " + b("1010") + ": thương " + b("0001") + " (1), dư " + b("0101") + " (5). <em>Vì sao:</em> 15 = 10 × 1 + 5, và 5 là số chục lẻ không đủ một trăm." }),
          el("li", { html: "<strong>Dừng:</strong> thương " + b("0001") + " = 1 đã nhỏ hơn 10, nên là chữ số hàng trăm." }),
          el("li", { html: "<strong>Ghép</strong> từ cao xuống thấp (thương cuối trước, dư đầu tiên sau cùng): " + b("0001") + " | " + b("0101") + " | " + b("0110") + " = BCD <strong>0001 0101 0110</strong>." }),
          el("li", { html: "<strong>Kiểm tra:</strong> các nhóm là 1, 5, 6 ⇒ 156. ✔" }),
        ]),
        p("<span class='small text-2'>Mỗi phép chia ở đây làm bằng chia dài nhị phân (bài 39): ví dụ 156 ÷ 10 là 8 bước “hạ bit – so sánh – trừ”. Mục tương tác bên dưới cho xem từng bước nhỏ này.</span>"),
        tryIt(
          "đổi " + b("1000 0010") + " (130) sang BCD bằng cách chia cho 10. Dự đoán các nhóm BCD trước khi mở đáp án.",
          "130 ÷ 10 = 13 dư 0 ⇒ đơn vị " + b("0000") + ". 13 ÷ 10 = 1 dư 3 ⇒ chục " + b("0011") + ". Thương cuối 1 ⇒ trăm " + b("0001") + ". BCD: <strong>0001 0011 0000</strong>.",
        ),
      ]),

      // ---- VD2: 45
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "12px" } }, [
        el("h3", { html: "Ví dụ 2 (dịch trái – cộng 3, số nhỏ): " + b("101101") + " (45)", style: { marginTop: 0 } }),
        p("Số 6 bit nên cần <strong>6 lần dịch</strong> và 2 nhóm BCD (chục | đơn vị), vì 6 bit có giá trị tối đa 63. Cột “Nhị phân còn lại” là các bit chưa được dịch vào. Ô tô vàng là nhóm ≥ 5, ô tô cam là nhóm vừa được cộng 3."),
        dabbleTable(45, 6),
        el("ul", { style: { lineHeight: "1.8", marginTop: "10px" } }, [
          el("li", { html: "<strong>Dịch 1–2:</strong> mỗi lần chỉ đưa một bit vào nhóm đơn vị, nhóm đơn vị là 1 rồi 2. Các nhóm đều &lt; 5, không cần sửa." }),
          el("li", { html: "<strong>Dịch 3:</strong> đơn vị = " + b("0101") + " (5) ≥ 5. Cộng 3 để được " + b("1000") + " (8). Chữ số 5 vẫn đúng, nhưng nhóm đã được “nạp trước” để lần dịch kế tiếp nhân đôi và nhớ sang nhóm chục đúng chỗ." }),
          el("li", { html: "<strong>Dịch 4:</strong> " + b("1000") + " dịch thành " + b("1 0001") + ": số nhớ sang nhóm chục, đơn vị còn " + b("0001") + ". Nhóm đọc là " + b("0001 0001") + " = 11, đúng bằng 4 bit đầu " + b("1011") + " = 11. ✔" }),
          el("li", { html: "<strong>Dịch 5:</strong> đưa bit 0 vào, nhóm là " + b("0010 0010") + " = 22 = " + b("10110") + ". Mọi nhóm &lt; 5, không cộng." }),
          el("li", { html: "<strong>Dịch 6 (cuối):</strong> đưa bit 1 vào: " + b("0100 0101") + " = <strong>45</strong>. ✔ Đây là lần dịch cuối nên không kiểm tra nữa." }),
        ]),
        tryIt(
          "đổi " + b("101010") + " (42) sang BCD bằng dịch trái – cộng 3. Khi nào có nhóm ≥ 5?",
          "Chỉ ở <strong>dịch 3</strong>: đơn vị = " + b("0101") + " ≥ 5 ⇒ cộng 3 thành " + b("1000") + ". Dịch 4 ra " + b("0001 0000") + " (10), dịch 5 ra " + b("0010 0001") + " (21), dịch 6 (cuối) ra <strong>0100 0010</strong> = 42.",
        ),
      ]),

      // ---- VD3: 156
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "12px" } }, [
        el("h3", { html: "Ví dụ 3 (dịch trái – cộng 3, đầy đủ): " + b("1001 1100") + " (156)", style: { marginTop: 0 } }),
        p("Cùng số 156 như ví dụ 1, lần này không dùng phép chia. Số 8 bit nên cần 8 lần dịch và 3 nhóm BCD."),
        dabbleTable(156, 8),
        el("ul", { style: { lineHeight: "1.8", marginTop: "10px" } }, [
          el("li", { html: "<strong>Dịch 4:</strong> đơn vị " + b("1001") + " = 9 ≥ 5 ⇒ cộng 3 được " + b("1100") + " (12). Đây là trạng thái “tạm” không còn là chữ số BCD hợp lệ, và ta chấp nhận vì lần dịch kế sẽ đưa nó về dạng đúng." }),
          el("li", { html: "<strong>Dịch 5:</strong> " + b("1100") + " × 2 + 1 = 25 = " + b("1 1001") + ": đơn vị còn " + b("1001") + ", số nhớ 1 sang nhóm chục. Nhóm đọc " + b("0001 1001") + " = 19, đúng bằng 5 bit đầu " + b("10011") + " = 19. ✔" }),
          el("li", { html: "<strong>Dịch 7:</strong> cả chục " + b("0111") + " (7) và đơn vị " + b("1000") + " (8) đều ≥ 5 ⇒ cộng 3 vào <em>cả hai</em> nhóm." }),
          el("li", { html: "<strong>Dịch 8 (cuối):</strong> kết quả " + b("0001 0101 0110") + " = 1 | 5 | 6 = 156, trùng với cách chia cho 10. ✔ Không kiểm tra sau lần dịch cuối." }),
        ]),
        tryIt(
          "đổi " + b("1111") + " (15) bằng dịch trái – cộng 3 (2 nhóm: chục | đơn vị). Bạn sẽ phải cộng 3 ở lần dịch nào?",
          "Dịch 1: " + b("0000 0001") + "; dịch 2: " + b("0000 0011") + "; dịch 3: " + b("0000 0111") + " (7 ≥ 5) ⇒ cộng 3 thành " + b("0000 1010") + "; dịch 4 (cuối): " + b("0001 0101") + " = <strong>15</strong>.",
        ),
      ]),

      // ---- VD4: BCD -> binary
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "12px" } }, [
        el("h3", { html: "Ví dụ 4 (BCD sang nhị phân): " + b("0111 1001"), style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Đọc từng nhóm:</strong> " + b("0111") + " = 7 (chục), " + b("1001") + " = 9 (đơn vị)." }),
          el("li", { html: "<strong>Nhân chữ số cao với 10:</strong> " + b("0111") + " × " + b("1010") + " = " + b("100 0110") + " (70). <em>Vì sao:</em> 7 chục là 70 đơn vị, đó là nhân 7 với 10." }),
          el("li", { html: "<strong>Cộng chữ số kế:</strong> " + b("100 0110") + " + " + b("1001") + " = <strong>" + b("100 1111") + "</strong> (70 + 9 = 79)." }),
          el("li", { html: "<strong>Kiểm tra:</strong> " + b("100 1111") + " = 64 + 8 + 4 + 2 + 1 = 79. ✔" }),
        ]),
        el("div", { class: "card", style: { padding: "10px", marginTop: "10px", background: COLORS.surface2 } }, [
          el("strong", { html: "Ba chữ số: " + b("0010 0101 0011") + " (2 | 5 | 3)" }),
          el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0" } }, [
            el("li", { html: "2 × 10 + 5 = " + b("0010") + " × " + b("1010") + " + " + b("0101") + " = " + b("1 1001") + " (25)." }),
            el("li", { html: "25 × 10 + 3 = " + b("1 1001") + " × " + b("1010") + " + " + b("0011") + " = " + b("1111 1010") + " + " + b("0011") + " = <strong>" + b("1111 1101") + "</strong> (253)." }),
          ]),
        ]),
        tryIt(
          "đổi BCD " + b("0100 0011") + " sang nhị phân.",
          "4 × 10 = 40 = " + b("10 1000") + "; 40 + 3 = 43 = <strong>" + b("10 1011") + "</strong> (32 + 8 + 2 + 1 = 43).",
        ),
      ]),
      el("div", { class: "card card-soft-sky", style: { padding: "14px", marginTop: "12px" } }, [
        el("h3", { text: "Ví dụ thực tế: nhiệt kế số hiện số đo lên LED 7 đoạn", style: { marginTop: 0 } }),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "Cảm biến nhiệt độ, sau khi qua bộ chuyển đổi tương tự–số (<strong>ADC</strong>: mạch biến điện áp đo được thành số nhị phân), cho ra một số nhị phân. Còn mỗi LED 7 đoạn (qua mạch giải mã ở bài 24) chỉ hiểu một nhóm BCD, tức một chữ số 0–9." }),
          el("li", { html: "Nếu cắt thẳng 8 bit thành hai nửa 4 bit rồi đưa vào hai LED: số đo 99 là " + b("0110 0011") + ", hai nửa là " + b("0110") + " (6) và " + b("0011") + " (3), nên màn hình hiện <strong>63</strong>, sai hẳn." }),
          el("li", { html: "Số 156 (" + b("1001 1100") + ") còn tệ hơn: nửa thấp " + b("1100") + " không phải chữ số BCD nào, LED có thể tắt hoặc hiện ký hiệu lạ." }),
          el("li", { html: "Mạch đổi nhị phân → BCD đứng giữa cảm biến và LED. Với 99, nó cho ra " + b("1001 1001") + ", mỗi nhóm đúng một chữ số 9." }),
        ]),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "<strong>Hãy thử:</strong> ở phần minh họa bên dưới, nhập " + b("0110 0011") + " (99) rồi chạy từng bước, và xem nhóm BCD cuối cùng có đúng 9 | 9 không." }),
      ]),
      keyIdea("cả hai cách nhị phân → BCD cho cùng một kết quả (156 ra 0001 0101 0110 ở ví dụ 1 và 3). Cách dịch – cộng 3 chỉ dùng dịch bit và phép cộng 3 nhỏ, nên hợp với mạch số."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: máy đổi nhị phân sang BCD",
      p("<strong>Cách dùng:</strong> bấm các bit để chọn một số nhị phân (hoặc chọn mẫu có sẵn). Có hai chế độ: <em>Dịch – cộng 3</em> và <em>Chia cho 10</em>. Với dịch – cộng 3, sau mỗi lần dịch hãy <strong>dự đoán</strong> “có cần cộng 3 không?” trước khi bấm Bước tiếp."),
      binToBcdWidget(),
      el("h3", { text: "Chiều ngược lại: BCD sang nhị phân" }),
      p("Chọn các chữ số thập phân. Bảng cho thấy từng bước “nhân 10 rồi cộng chữ số kế”, tính bằng nhị phân. Hãy tự tính nhẩm kết quả trước khi nhìn."),
      bcdToBinWidget(),
    ),
  );

  // ===== 6. Lỗi thường gặp, 7. Quiz, 8. Bài tập, 9. Tóm tắt =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❶ Cộng 3 sau lần dịch cuối", style: { marginTop: 0 } }),
          el("p", { html: "Không còn lần dịch nào để nhân đôi nữa, nên cộng 3 sẽ làm kết quả sai (ví dụ 156 ra 0001 1000 1001 thay vì 0001 0101 0110). Lần dịch cuối thì <strong>dừng</strong>, không kiểm tra." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❷ Dùng điều kiện “> 5”", style: { marginTop: 0 } }),
          el("p", { html: "Nhóm bằng đúng 5 cũng phải cộng 3 (5 × 2 = 10 đã là một chục). Điều kiện đúng là <strong>≥ 5</strong>." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❸ Cộng 3 vào phần nhị phân chưa dịch hết", style: { marginTop: 0 } }),
          el("p", { html: "Chỉ các nhóm BCD (bên trái) được kiểm tra và cộng 3. Phần nhị phân còn lại ở bên phải <strong>không được sửa</strong>." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❹ Ghi số dư ngược thứ tự", style: { marginTop: 0 } }),
          el("p", { html: "Khi chia cho 10, số dư <strong>đầu tiên</strong> là hàng đơn vị. Hãy ghép kết quả từ phải sang trái theo thứ tự tính." }),
        ]),
      ]),
    ),
  );

  container.appendChild(
    quizSection("binary-bcd-conversion", [
      {
        prompt: "Một số nhị phân 8 bit cần tối đa bao nhiêu chữ số BCD?",
        options: [{ label: "2" }, { label: "3" }, { label: "4" }, { label: "8" }],
        answer: 1,
        hint: "Số 8 bit lớn nhất là 255.",
        explanation: "255 có 3 chữ số thập phân, nên cần tối đa 3 nhóm BCD (trăm, chục, đơn vị).",
      },
      {
        prompt: "Trong phương pháp dịch trái – cộng 3, sau một lần dịch (chưa phải lần cuối), nhóm BCD bằng 0110. Phải làm gì?",
        options: [{ label: "Giữ nguyên" }, { label: "Cộng 3" }, { label: "Cộng 6" }, { label: "Trừ 3" }],
        answer: 1,
        hint: "0110 = 6. So với 5?",
        explanation: "6 ≥ 5, nên cộng 3 (0110 + 0011 = 1001). Lần dịch kế sẽ nhân đôi để ra đúng chữ số và số nhớ.",
      },
      {
        prompt: "Vì sao cộng 3 mà không cộng 6?",
        options: [
          { label: "Vì sau đó còn dịch trái (nhân 2), và 3 × 2 = 6" },
          { label: "Vì 3 là số lẻ" },
          { label: "Vì có 3 nhóm BCD" },
          { label: "Đó chỉ là quy ước tùy ý" },
        ],
        answer: 0,
        hint: "Thứ tự là cộng rồi mới dịch.",
        explanation: "Cần cộng 6 vào kết quả sau khi nhân đôi để nhảy qua sáu trạng thái bỏ. Cộng 3 trước rồi nhân đôi cho đúng 6.",
      },
      {
        prompt: "Đổi BCD 0101 0010 sang nhị phân.",
        options: [{ label: "110100" }, { label: "1010010" }, { label: "110010" }, { label: "101010" }],
        answer: 0,
        hint: "BCD này là 5 | 2 = 52.",
        explanation: "52 = 32 + 16 + 4 = 110100. Hoặc: 5 × 10 + 2 = 52.",
      },
      {
        prompt: "Khi đổi nhị phân sang BCD bằng cách chia liên tiếp cho 10, số dư của lần chia <em>thứ nhất</em> là chữ số nào?",
        options: [{ label: "Hàng đơn vị" }, { label: "Hàng chục" }, { label: "Hàng cao nhất" }, { label: "Tùy số" }],
        answer: 0,
        hint: "Số = 10 × thương + số dư.",
        explanation: "Số dư của lần chia đầu là phần lẻ sau khi bỏ hết các chục, tức hàng đơn vị. Thương cuối là chữ số cao nhất.",
      },
    ]),
  );

  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý hoặc đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "Đổi " + b("1100 1000") + " (200) sang BCD bằng cách chia cho 10.",
        ["Đổi " + b("1010") + " là 10; tính 200 ÷ 10 rồi lấy thương chia tiếp."],
        "200 ÷ 10 = 20 dư 0 ⇒ đơn vị " + b("0000") + ". 20 ÷ 10 = 2 dư 0 ⇒ chục " + b("0000") + ". Thương cuối 2 ⇒ trăm " + b("0010") + ". BCD: <strong>0010 0000 0000</strong>.",
      ),
      exercise(
        "Bài 2 (cơ bản)",
        "Đổi " + b("0110 0011") + " (99) sang BCD bằng dịch trái – cộng 3. Dùng 8 lần dịch, 2 nhóm (chục | đơn vị). Ghi sau mỗi lần dịch.",
        ["Bit từ trái sang phải: 0, 1, 1, 0, 0, 0, 1, 1.", "Chú ý sau dịch 4 và dịch 7, nhóm đơn vị có ≥ 5 không?"],
        "Dịch 1: 0000 0000; dịch 2: 0000 0001; dịch 3: 0000 0011; dịch 4: 0000 0110 (6 ≥ 5) ⇒ cộng 3 thành 0000 1001; dịch 5: 0001 0010; dịch 6: 0010 0100; dịch 7: 0100 1001 (9 ≥ 5) ⇒ cộng 3 thành 0100 1100; dịch 8 (cuối): <strong>1001 1001</strong> = 99. ✔",
      ),
      exercise(
        "Bài 3 (vận dụng)",
        "Đổi BCD " + b("0110 0100") + " sang nhị phân.",
        ["Đọc từng nhóm thành chữ số.", "Nhân chữ số hàng chục với " + b("1010") + " rồi cộng chữ số hàng đơn vị."],
        "6 × 10 + 4: " + b("0110") + " × " + b("1010") + " = " + b("11 1100") + " (60); " + b("11 1100") + " + " + b("0100") + " = <strong>" + b("100 0000") + "</strong> = 64.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Trong ví dụ 156, nếu <strong>quên</strong> cộng 3 sau lần dịch 4 thì điều gì xảy ra ở lần dịch sau? Giải thích bằng lời.",
        [
          "Viết lại hàng “Dịch 5” khi nhóm đơn vị vẫn là " + b("1001") + " (bit kế tiếp được đưa vào là 1).",
          "5 bit đầu " + b("10011") + " của số nhị phân có giá trị bao nhiêu?",
        ],
        "Không cộng 3 thì dịch 5 cho chục | đơn vị = " + b("0001 0011") + ", đọc là 13. Nhưng giá trị thật của 5 bit đã đọc là " + b("10011") + " = 19, lệch 6. Lý do: số nhớ sang nhóm chục mang trọng số 16 (nhóm 4 bit) thay vì 10. Có cộng 3 (1001 → 1100) thì dịch 5 cho " + b("0001 1001") + " = 19. ✔",
      ),
    ),
  );

  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Nhị phân → BCD có hai cách: <strong>chia liên tiếp cho 10</strong> (số dư đầu tiên là hàng đơn vị) và <strong>dịch trái – cộng 3</strong>.",
        "Dịch trái – cộng 3: dịch cả dãy sang trái; sau mỗi lần dịch (trừ lần cuối) nhóm BCD <strong>≥ 5</strong> được cộng 3. Số lần dịch bằng số bit.",
        "Cộng 3 trước khi dịch vì 3 × 2 = 6: vừa đủ để nhảy qua sáu trạng thái bỏ 1010…1111 của BCD.",
        "BCD → nhị phân: đi từ chữ số cao xuống, mỗi bước <strong>nhân 10 (1010₂) rồi cộng</strong> chữ số kế tiếp.",
        "Ứng dụng: nhiệt kế số đổi kết quả nhị phân của cảm biến sang BCD để hiện trên LED 7 đoạn (bài 24); cắt thẳng 8 bit của 99 sẽ hiện sai thành 63. Bài tiếp theo: <strong>cộng và trừ số thập lục phân</strong>, rồi cộng hai số BCD ngay trên các nhóm 4 bit.",
      ]),
    ),
  );
}

// ============================================================================
// Static tables
// ============================================================================
const TH = (h) => el("th", { html: h });
const TD = (html, style = {}) => el("td", { class: "mono", style: { textAlign: "center", ...style }, html });
const tableCard = (head, rows, fontSize = "14px") =>
  el("div", { class: "card", style: { overflowX: "auto", padding: "12px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize } }, [
      el("thead", {}, [el("tr", {}, head.map(TH))]),
      el("tbody", {}, rows),
    ]),
  ]);

function digitsNeededTable() {
  const rows = [4, 6, 8, 10].map((n) => {
    const max = 2 ** n - 1;
    return el("tr", {}, [TD(String(n)), TD(`2<sup>${n}</sup> − 1 = ${max}`), TD(String(String(max).length), { fontWeight: "700" })]);
  });
  return tableCard(["Số bit n", "Giá trị lớn nhất", "Số nhóm BCD"], rows);
}

// Reading 1001 1100 from the left: value so far = 2 x (old value) + new bit.
function readingPrefixTable() {
  const bits = "10011100";
  const rows = [];
  let val = 0;
  for (let k = 1; k <= bits.length; k++) {
    const bit = Number(bits[k - 1]);
    const calc = k === 1 ? `${bit}` : `${val} × 2 + ${bit} = ${val * 2 + bit}`;
    val = val * 2 + bit;
    rows.push(el("tr", {}, [TD(String(k)), TD(bits.slice(0, k)), TD(calc), TD(String(val), { fontWeight: "700" })]));
  }
  return tableCard(["Đã đọc k bit", "Các bit đã đọc", "Nhân đôi, cộng bit mới", "Giá trị"], rows, "13px");
}

// Why add 3 when a group is >= 5: compare "just shift" and "add 3, then shift" for d = 4..9.
function whyAdd3Table() {
  const OK = { background: COLORS.successBg };
  const BAD = { background: COLORS.errorBg };
  const rows = [];
  for (let d = 4; d <= 9; d++) {
    const want = `${Math.floor((2 * d) / 10)} | ${(2 * d) % 10}`;
    const show = (v) => {
      const c = v >> 4, g = v & 15;
      const good = c * 10 + g === 2 * d && g <= 9;
      return { text: `${c} | ${bin(g, 4)}${g > 9 ? " (trạng thái bỏ)" : ` (${g})`}`, good };
    };
    const direct = show(2 * d);
    const dd = d >= 5 ? d + 3 : d;
    const fixed = show(2 * dd);
    rows.push(el("tr", {}, [
      TD(`${bin(d, 4)} (${d})`),
      TD(want),
      TD(direct.text, direct.good ? OK : BAD),
      TD(d >= 5 ? `${bin(dd, 4)} → ${fixed.text}` : "không cần cộng", fixed.good ? OK : BAD),
    ]));
  }
  return el("div", {}, [
    tableCard(["Nhóm d", "Cần được (nhớ | chữ số)", "Chỉ dịch (nhớ | nhóm)", "Cộng 3 rồi dịch (nhớ | nhóm)"], rows, "13px"),
    p("<span class='small text-2'>“Nhớ | nhóm”: số nhớ sang nhóm kế, rồi 4 bit còn lại trong nhóm. Ô xanh là đúng, ô đỏ là sai. Bit mới đưa vào ở cuối chỉ cộng thêm 0 hoặc 1 nên không đổi kết luận.</span>"),
  ]);
}

// ============================================================================
// Double-dabble table built from doubleDabbleSteps (the helper has no start row).
//   limit = how many helper rows to show (0 = only the start row).
//   hideLastMark = do not colour the >= 5 groups of the last shown shift row yet
//                  (so the learner can predict first).
// ============================================================================
const GROUP_NAMES = ["Đơn vị", "Chục", "Trăm", "Nghìn"];

function dabbleTable(value, nBits, limit = Infinity, hideLastMark = false) {
  const rows = doubleDabbleSteps(value, nBits);
  const count = rows[0].digits.length;
  const names = GROUP_NAMES.slice(0, count).reverse();
  const bitsStr = bin(value, nBits);
  const lines = [{ label: "Ban đầu", digits: new Array(count).fill(0), rest: grp(bitsStr), note: "", mark: [], changed: [] }];
  let shifts = 0;
  let prevOver = [];
  rows.slice(0, Math.min(limit, rows.length)).forEach((r, idx, arr) => {
    const hide = hideLastMark && idx === arr.length - 1;
    if (r.action === "shift") {
      shifts += 1;
      const over = r.over5.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
      const last = shifts === nBits;
      prevOver = over;
      let note = "";
      if (last) note = "lần dịch cuối: không kiểm tra";
      else if (!hide && over.length) note = "≥ 5: " + over.map((i) => names[i].toLowerCase()).join(", ");
      lines.push({ label: `Dịch ${shifts}`, digits: r.digits, rest: r.rest || "—", note, mark: last || hide ? [] : over, changed: [] });
    } else {
      lines.push({ label: "Cộng 3", digits: r.digits, rest: r.rest || "—", note: "cộng 3 vào " + prevOver.map((i) => names[i].toLowerCase()).join(" và "), mark: [], changed: prevOver });
    }
  });
  const head = ["Bước", ...names, "Nhị phân còn lại", "Ghi chú"];
  const body = lines.map((ln) =>
    el("tr", {}, [
      el("td", { class: "small", style: { whiteSpace: "nowrap", fontWeight: "600" }, text: ln.label }),
      ...ln.digits.map((d, i) =>
        TD(bin(d, 4), ln.changed.includes(i) ? { background: COLORS.peach, fontWeight: "700" } : ln.mark.includes(i) ? { background: COLORS.butter, fontWeight: "700" } : {})),
      TD(ln.rest, { color: COLORS.text2, letterSpacing: "1px" }),
      el("td", { class: "small text-2", style: { whiteSpace: "nowrap" }, text: ln.note }),
    ]));
  return tableCard(head, body, "13px");
}

// ============================================================================
// Interactive widgets
// ============================================================================
const btn = (text, onclick, primary = false) =>
  el("button", { type: "button", class: `btn ${primary ? "btn-primary" : "btn-outline"} btn-sm`, text, onclick });

const bcdText = (digits) => digits.map((d) => bin(d, 4)).join(" ");

function binToBcdWidget() {
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const st = { n: 8, value: 156, tab: "dabble", shown: 0, divShown: 0, answer: null };
  const top = el("div");
  const info = el("div", { class: "mono", style: { margin: "6px 0 10px", fontWeight: "600" } });
  const tabs = el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "10px" } });
  const panel = el("div");
  card.append(top, info, tabs, panel);

  function resetRun() {
    st.shown = 0; st.divShown = 0; st.answer = null;
  }

  function buildTop() {
    clear(top);
    const presets = [["156 (8 bit)", 156, 8], ["45 (6 bit)", 45, 6], ["99 (8 bit)", 99, 8], ["255 (8 bit)", 255, 8]];
    const sel = el("select", { "aria-label": "Số bit", style: { padding: "6px 8px", borderRadius: "8px", border: `1px solid ${COLORS.borderStrong}` } });
    for (let k = 4; k <= 8; k++) sel.appendChild(el("option", { value: String(k), text: `${k} bit` }));
    sel.value = String(st.n);
    sel.addEventListener("change", () => {
      st.n = Number(sel.value);
      st.value = Math.min(st.value, 2 ** st.n - 1);
      resetRun(); buildTop(); paint();
    });
    top.append(
      el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", marginBottom: "8px" } }, [
        el("span", { class: "small text-2", text: "Mẫu:" }),
        ...presets.map(([label, v, n]) => btn(label, () => { st.value = v; st.n = n; resetRun(); buildTop(); paint(); })),
        el("span", { class: "small text-2", text: "Số bit:" }),
        sel,
      ]),
      bitRow({ n: st.n, value: st.value, labels: "b", onChange: (v) => { st.value = v; resetRun(); paint(); } }),
    );
  }

  function buildTabs() {
    clear(tabs);
    [["dabble", "Dịch – cộng 3"], ["div", "Chia cho 10"]].forEach(([key, label]) => {
      const active = st.tab === key;
      tabs.appendChild(el("button", {
        type: "button",
        class: `btn ${active ? "btn-primary" : "btn-outline"} btn-sm`,
        "aria-pressed": active ? "true" : "false",
        text: label,
        onclick: () => { st.tab = key; paint(); },
      }));
    });
  }

  function paint() {
    info.innerHTML = `Số nhị phân: ${grp(bin(st.value, st.n))}₂ = ${st.value} (thập phân)`;
    buildTabs();
    clear(panel);
    panel.appendChild(st.tab === "dabble" ? dabblePanel() : divPanel());
  }

  // ---------------- tab 1: shift left, add 3
  function dabblePanel() {
    const rows = doubleDabbleSteps(st.value, st.n);
    const total = rows.length;
    const bits = bin(st.value, st.n);
    const wrap = el("div");
    const last = st.shown > 0 ? rows[st.shown - 1] : null;
    const shiftsDone = rows.slice(0, st.shown).filter((r) => r.action === "shift").length;
    const asking = last && last.action === "shift" && shiftsDone < st.n && st.answer === null;
    wrap.appendChild(dabbleTable(st.value, st.n, st.shown, asking));

    const msg = el("div", { class: "small", style: { marginTop: "10px", padding: "8px 10px", background: COLORS.surface2, borderRadius: "8px", minHeight: "40px", lineHeight: "1.7" } });
    const names = GROUP_NAMES.slice(0, rows[0].digits.length).reverse();
    if (!last) {
      msg.innerHTML = "Bấm <b>Bước tiếp</b> để dịch bit đầu tiên vào nhóm đơn vị.";
    } else if (last.action === "add3") {
      msg.innerHTML = "Vừa <b>cộng 3</b> vào các nhóm ≥ 5. Lần dịch kế tiếp sẽ nhân đôi và đẩy phần thừa sang nhóm bên trái.";
    } else {
      const k = shiftsDone;
      let text = `Vừa <b>dịch lần ${k}</b>: bit <b>${bits[k - 1]}</b> được đưa vào nhóm đơn vị. `;
      const valid = last.digits.every((d) => d <= 9);
      if (valid) {
        const dec = last.digits.reduce((acc, d) => acc * 10 + d, 0);
        text += `Các nhóm đọc là <b>${dec}</b>, đúng bằng giá trị của ${k} bit đầu <span class='mono'>${bits.slice(0, k)}</span>₂ = ${parseInt(bits.slice(0, k), 2)}. `;
      }
      if (k === st.n) text += "Đây là lần dịch <b>cuối</b>, không kiểm tra nữa.";
      msg.innerHTML = text;
    }
    wrap.appendChild(msg);

    if (asking) {
      const q = el("div", { style: { marginTop: "10px" } }, [
        el("strong", { text: "Dự đoán: " }),
        el("span", { text: "sau lần dịch này có nhóm nào ≥ 5 cần cộng 3 không? " }),
        btn("Có", () => { st.answer = true; paint(); }),
        " ",
        btn("Không", () => { st.answer = false; paint(); }),
      ]);
      wrap.appendChild(q);
    } else if (last && last.action === "shift" && shiftsDone < st.n && st.answer !== null) {
      const need = rows[st.shown] && rows[st.shown].action === "add3";
      const over = last.over5.map((v, i) => (v ? names[i].toLowerCase() : null)).filter(Boolean);
      const ok = st.answer === need;
      const why = need ? `nhóm ${over.join(" và ")} ≥ 5 nên cần cộng 3` : "không nhóm nào ≥ 5 nên chỉ cần dịch tiếp";
      wrap.appendChild(el("div", { class: ok ? "quiz-feedback ok" : "quiz-feedback hint", style: { marginTop: "10px" }, text: (ok ? "Đúng: " : "Chưa đúng: ") + why + "." }));
    }

    if (st.shown >= total) {
      const finalDigits = rows[total - 1].digits;
      wrap.appendChild(el("div", { class: "card card-soft-mint", style: { padding: "10px", marginTop: "10px" } }, [
        el("div", { class: "mono", style: { fontWeight: "700" }, text: "BCD: " + bcdText(finalDigits) }),
        el("div", { class: "small", text: `Các chữ số: ${finalDigits.join(" | ")} ⇒ ${finalDigits.join("")}. Khớp với ${st.value}. ✔` }),
      ]));
    }

    const next = () => { if (st.shown < total) { st.shown += 1; st.answer = null; paint(); } };
    wrap.appendChild(el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "10px" } }, [
      Object.assign(btn("Bước tiếp", next, true), { disabled: st.shown >= total }),
      Object.assign(btn("Hiện tất cả", () => { st.shown = total; st.answer = null; paint(); }), { disabled: st.shown >= total }),
      Object.assign(btn("Làm lại", () => { resetRun(); paint(); }), { disabled: st.shown === 0 }),
    ]));
    return wrap;
  }

  // ---------------- tab 2: repeated division by 10
  function divPanel() {
    const steps = [];
    let v = st.value;
    while (v >= 10) {
      const res = longDivisionSteps(v, 10);
      steps.push({ v, q: res.quotient, r: res.remainder, res });
      v = res.quotient;
    }
    const topDigit = v;
    const total = steps.length + 1;
    const wrap = el("div");
    const shownDiv = Math.min(st.divShown, steps.length);
    const showFinal = st.divShown >= total;
    const names = GROUP_NAMES;

    const rows = steps.slice(0, shownDiv).map((s, i) =>
      el("tr", {}, [
        TD(String(i + 1)),
        TD(`${grp(bin(s.v))} ÷ 1010`),
        TD(`${bin(s.q)} (${s.q})`),
        TD(`${bin(s.r, 4)} (${s.r})`, { background: COLORS.butter, fontWeight: "700" }),
        el("td", { class: "small", text: `hàng ${names[i].toLowerCase()}` }),
      ]));
    if (showFinal) {
      rows.push(el("tr", {}, [
        TD("cuối"),
        TD(`${topDigit} &lt; 10 nên dừng`),
        TD("—"),
        TD(`${bin(topDigit, 4)} (${topDigit})`, { background: COLORS.butter, fontWeight: "700" }),
        el("td", { class: "small", text: `hàng ${(names[steps.length] || "cao nhất").toLowerCase()}` }),
      ]));
    }
    if (st.divShown === 0 && steps.length > 0) {
      wrap.appendChild(p("Bấm <b>Bước tiếp</b>. Hãy tự đoán trước thương và số dư của phép chia cho 10 rồi mới xem."));
    } else if (steps.length === 0) {
      wrap.appendChild(p("Số này đã nhỏ hơn 10, không cần chia. Bấm <b>Bước tiếp</b> để xem."));
    }
    if (rows.length) wrap.appendChild(tableCard(["Lần", "Phép chia", "Thương", "Số dư (nhóm BCD)", "Chữ số"], rows, "13px"));

    if (shownDiv > 0) {
      const s = steps[shownDiv - 1];
      const longRows = s.res.steps.map((t) =>
        el("tr", {}, [
          TD(String(t.broughtBit)),
          TD(`${bin(t.current)} (${t.current})`),
          TD(t.ge ? "≥ 10" : "&lt; 10"),
          TD(String(t.qBit), { fontWeight: "700" }),
          TD(`${t.remainder}`),
        ]));
      wrap.appendChild(el("details", { style: { marginTop: "10px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: `Xem chia dài của lần ${shownDiv} (${s.v} ÷ 10)` }),
        el("div", { style: { marginTop: "6px" } }, [tableCard(["Bit hạ", "Phần đang xét", "So với 10", "Bit thương", "Còn lại"], longRows, "12px")]),
      ]));
    }

    if (showFinal) {
      const digits = [topDigit, ...steps.map((s) => s.r).reverse()];
      wrap.appendChild(el("div", { class: "card card-soft-mint", style: { padding: "10px", marginTop: "10px" } }, [
        el("div", { class: "mono", style: { fontWeight: "700" }, text: "BCD: " + bcdText(digits) }),
        el("div", { class: "small", text: `Ghép từ thương cuối (cao nhất) đến số dư đầu tiên (đơn vị): ${digits.join(" | ")} ⇒ ${digits.join("")}. Khớp với ${st.value}. ✔` }),
      ]));
    }

    wrap.appendChild(el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "10px" } }, [
      Object.assign(btn("Bước tiếp", () => { if (st.divShown < total) { st.divShown += 1; paint(); } }, true), { disabled: st.divShown >= total }),
      Object.assign(btn("Hiện tất cả", () => { st.divShown = total; paint(); }), { disabled: st.divShown >= total }),
      Object.assign(btn("Làm lại", () => { resetRun(); paint(); }), { disabled: st.divShown === 0 }),
    ]));
    return wrap;
  }

  buildTop();
  paint();
  return card;
}

// BCD -> binary: "multiply by 10, then add the next digit".
function bcdToBinWidget() {
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const st = { count: 2, digits: [7, 9, 0] }; // used from index 0 .. count-1, MSD first
  const controls = el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", marginBottom: "10px" } });
  const out = el("div");
  card.append(controls, out);

  function paint() {
    clear(controls);
    controls.appendChild(el("span", { class: "small text-2", text: "Số chữ số:" }));
    [2, 3].forEach((c) => controls.appendChild(el("button", {
      type: "button", class: `btn ${st.count === c ? "btn-primary" : "btn-outline"} btn-sm`, text: String(c),
      "aria-pressed": st.count === c ? "true" : "false",
      onclick: () => { st.count = c; paint(); },
    })));
    const labels = st.count === 2 ? ["Chục", "Đơn vị"] : ["Trăm", "Chục", "Đơn vị"];
    for (let i = 0; i < st.count; i++) {
      const sel = el("select", { "aria-label": labels[i], style: { padding: "6px 8px", borderRadius: "8px", border: `1px solid ${COLORS.borderStrong}` } });
      for (let d = 0; d <= 9; d++) sel.appendChild(el("option", { value: String(d), text: String(d) }));
      sel.value = String(st.digits[i]);
      sel.addEventListener("change", () => { st.digits[i] = Number(sel.value); paint(); });
      controls.append(el("span", { class: "small text-2", text: labels[i] + ":" }), sel);
    }

    clear(out);
    const ds = st.digits.slice(0, st.count);
    out.appendChild(el("div", { class: "mono", style: { marginBottom: "8px" }, text: "BCD: " + bcdText(ds) }));
    const lines = [];
    let acc = ds[0];
    lines.push(el("li", { html: `Chữ số cao nhất: ${b(bin(ds[0], 4))} = ${ds[0]}.` }));
    for (let i = 1; i < ds.length; i++) {
      const prod = acc * 10;
      lines.push(el("li", { html: `Nhân 10: ${b(grp(bin(acc)))} × ${b("1010")} = ${b(grp(bin(prod)))} (${prod}).` }));
      acc = prod + ds[i];
      lines.push(el("li", { html: `Cộng chữ số kế ${b(bin(ds[i], 4))} (${ds[i]}): = ${b(grp(bin(acc)))} (${acc}).` }));
    }
    out.appendChild(el("ol", { style: { lineHeight: "1.9", margin: "0 0 8px", paddingLeft: "20px", overflowWrap: "anywhere" } }, lines));
    out.appendChild(el("div", { class: "card card-soft-mint", style: { padding: "10px" } }, [
      el("div", { class: "mono", style: { fontWeight: "700" }, text: `Nhị phân: ${grp(bin(acc))} (= ${acc})` }),
      el("div", { class: "small", text: `Kiểm tra: chữ số thập phân ${ds.join("")} = ${acc}. ✔` }),
    ]));
  }
  paint();
  return card;
}
