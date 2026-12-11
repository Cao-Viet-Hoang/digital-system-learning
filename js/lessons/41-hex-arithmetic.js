// Lesson 41: Cộng và trừ số thập lục phân (C5-L12).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { addDigits, subDigits, addBits, subBits } from "../utils/arith.js";
import { columnOpTable } from "../utils/arith-ui.js";
import { toHex } from "../utils/conversions.js";

export default {
  id: "hex-arithmetic",
  order: 41,
  title: "Cộng và trừ số hex",
  subtitle: "Giống cộng trừ thập phân, chỉ khác: nhớ khi tổng đạt 16, mượn thì được cộng thêm 16.",
  objective:
    "Cộng nhiều số hex theo từng cột (số nhớ có thể lớn hơn 1); trừ hai số hex có mượn; kiểm tra kết quả bằng thập phân; và nhận biết kết quả âm qua số mượn cuối bằng 1.",
  render,
};

// Hex literal with suffix h, e.g. hx("3A7") -> 3A7h
const hx = (s) => `<span class='mono'>${s}h</span>`;
const mono = (s) => `<span class='mono'>${s}</span>`;

// Small "Ý chính" line shown at the end of a big section.
function keyIdea(html) {
  return el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
    el("strong", { text: "Ý chính: " }),
    el("span", { html }),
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
        el("li", { html: "<strong>Cộng</strong> hai hay nhiều số hex theo từng cột, biết khi nào phải nhớ và nhớ bao nhiêu." }),
        el("li", { html: "<strong>Trừ</strong> hai số hex theo từng cột, biết khi nào phải mượn và vì sao cột đó được cộng thêm 16." }),
        el("li", { html: "<strong>Kiểm tra</strong> kết quả bằng cách đổi các số sang thập phân." }),
        el("li", { html: "<strong>Giải thích</strong> ý nghĩa của số mượn cuối bằng 1 (kết quả là số âm)." }),
        el("li", { html: "<strong>Liên hệ</strong> một cột hex với một mạch cộng 4 bit." }),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
        el("strong", { text: "Bạn cần biết trước: " }),
        el("span", { html: "16 chữ số hex <span class='mono'>0–9, A–F</span> và giá trị của chúng (bài Hệ thập lục phân); cách cộng nhị phân từng cột có số nhớ (bài Cộng hai số nhị phân); khái niệm số mượn khi trừ nhị phân (bài Trừ nhị phân)." }),
      ]),
      p("<span class='small text-2'><strong>Về cách viết:</strong> bài này viết số hex với hậu tố <span class='mono'>h</span>, ví dụ " + hx("3A7") + " (giáo trình viết chữ H hoa; bài Hệ thập lục phân viết tiền tố <span class='mono'>0x</span>, nghĩa là <span class='mono'>0x3A7</span> và " + hx("3A7") + " là cùng một số). Số không có hậu tố là số thập phân.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: cộng hai địa chỉ bộ nhớ",
      p("Một chương trình đặt dữ liệu ở địa chỉ " + hx("3A7") + ". Bảng dữ liệu đó dài " + hx("1C9") + " ô nhớ. Hỏi địa chỉ ngay sau bảng là gì? Địa chỉ viết bằng hex, độ dài cũng viết bằng hex. Ta có cần đổi sang thập phân, cộng, rồi đổi ngược lại không?"),
      p("<strong>Không cần.</strong> Ta cộng thẳng trên hex, từng cột, đúng như đã cộng thập phân và nhị phân. Chỉ có một thứ thay đổi: cột “đầy” ở đâu."),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Phép ví von đồng hồ. " }),
        el("span", { html: "Cộng 45 phút với 30 phút được 75 phút. Cột phút chỉ chứa 0 đến 59, nên ta ghi <strong>15</strong> phút và <em>nhớ 1 giờ</em> sang cột giờ. Ngược lại, tính 2 giờ 20 phút trừ 50 phút: 20 phút không đủ trừ 50, nên ta <em>mượn</em> 1 giờ, cột phút được thêm <strong>60</strong>: 60 + 20 − 50 = 30 phút, còn 1 giờ 30 phút.<br><span class='small text-2'><strong>Chỗ khác với thực tế:</strong> đồng hồ có hai cơ số (60 phút, 24 giờ), còn mọi cột của số hex đều có cùng cơ số 16.</span>" }),
      ]),
      el("div", { class: "grid grid-3", style: { gap: "10px", marginTop: "10px" } }, [
        baseCard("Thập phân", "mỗi cột có 10 chữ số (0–9)", "đầy ở 10", COLORS.logic1Bg),
        baseCard("Nhị phân", "mỗi cột có 2 chữ số (0, 1)", "đầy ở 2", COLORS.logic0Bg),
        baseCard("Hex", "mỗi cột có 16 chữ số (0–F)", "đầy ở 16", COLORS.successBg),
      ]),
      p("<strong>Hãy đoán trước:</strong> trong hex, " + hx("9") + " + " + hx("8") + " bằng bao nhiêu? Chú ý 9 + 8 = 17 trong thập phân, nhưng cột hex chưa đầy ở 10."),
      el("details", { style: { marginTop: "6px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Xem câu trả lời" }),
        el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "9 + 8 = 17. Cột hex chứa được tới 15 (chữ số F), nên 17 là <em>đầy</em>: 17 = 1 × 16 + 1. Ghi <strong>1</strong>, nhớ <strong>1</strong> sang cột trái. Kết quả là " + hx("11") + " (thập phân là 17). Nếu bạn đoán " + hx("17") + ", bạn vừa dùng thói quen thập phân: " + hx("17") + " có giá trị 23, không phải 17." }),
      ]),
      keyIdea("cộng hex giữ nguyên cách làm từng cột. Chỉ khác ở chỗ cột chứa được 16 giá trị: tổng đạt 16 thì nhớ."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: nhớ khi đạt 16, mượn được 16",
      p("Hex cũng làm từng <strong>cột</strong>, từ phải sang trái. Một cột gồm các chữ số cùng trọng số (cột 0 có trọng số 16⁰ = 1, cột 1 có 16¹ = 16, cột 2 có 16² = 256, …). Số nhớ và số mượn chỉ đi từ cột phải sang cột trái, nên ta tính cột 0 trước."),
      p("Trước khi tính, <strong>đổi mỗi chữ số thành giá trị của nó</strong>. Các chữ số 0–9 giữ nguyên, còn chữ cái đổi như sau:"),
      el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", margin: "6px 0 10px" } },
        ["A", "B", "C", "D", "E", "F"].map((ch, i) =>
          el("span", { class: "mono", style: { padding: "4px 10px", borderRadius: "8px", background: COLORS.surface2, border: `1px solid ${COLORS.border}` }, text: `${ch} = ${10 + i}` }))),

      el("h3", { text: "Cộng một cột" }),
      p("<strong>Tổng cột</strong> (ký hiệu T) là tổng giá trị của các chữ số trong cột, cộng thêm số nhớ nhận từ cột bên phải. Sau đó:"),
      el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
        el("ol", { style: { margin: "0", paddingLeft: "20px", lineHeight: "1.7" } }, [
          el("li", { html: "Đổi chữ số thành giá trị rồi cộng, kể cả số nhớ vào, được T." }),
          el("li", { html: "Chia T cho 16. <strong>Phần dư</strong> là chữ số <strong>ghi</strong> vào kết quả (đổi 10–15 lại thành A–F)." }),
          el("li", { html: "<strong>Phần nguyên</strong> của phép chia là số <strong>nhớ</strong> k, chuyển sang cột bên trái." }),
        ]),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Vì sao đúng? " }),
        el("span", { html: "Một đơn vị ở cột bên trái có giá trị gấp 16 lần một đơn vị ở cột này. Cứ gom đủ 16 đơn vị của cột này thì đổi thành 1 đơn vị ở cột bên trái. Số lần gom được là k, phần lẻ còn lại là chữ số ghi. Đây chính là phép chia có dư." }),
      ]),
      p("Bảng dưới cho thấy T thuộc khoảng nào thì ghi gì, nhớ bao nhiêu:"),
      carryRangeTable(),
      exampleCard("Ví dụ minh hoạ 1: một cột có chữ cái và số nhớ vào, B + 7 + 1", {
        given: "Một cột có chữ số B của số thứ nhất, chữ số 7 của số thứ hai và số nhớ vào là 1. Hãy tìm chữ số ghi và số nhớ ra.",
        steps: [
          ["Đổi chữ cái thành giá trị: B = 11.", "Bảng A = 10 … F = 15 ở trên: phải đổi trước rồi mới cộng."],
          ["T = 11 + 7 + 1 = 19.", "T là tổng các chữ số của cột cộng với số nhớ vào (bước 1 của quy tắc)."],
          ["Chia 16: 19 = 1 × 16 + 3, nên phần dư là 3, phần nguyên là 1.", "T nằm trong khoảng 16 … 31 của bảng, nên ghi T − 16 và nhớ 1."],
          ["Ghi <strong>3</strong>, nhớ <strong>1</strong> sang cột bên trái.", "Phần dư là chữ số ghi (3 nhỏ hơn 10 nên không cần đổi lại thành chữ cái), phần nguyên là số nhớ."],
        ],
        result: "Ghi <span class='mono'>3</span>, nhớ <span class='mono'>1</span>: cột cho kết quả <span class='mono'>13</span> (đọc theo giá trị là 1 × 16 + 3).",
        check: "Dựng lại: 1 × 16 + 3 = 19 = T ✔.",
        mistake: "Làm theo thói quen thập phân: 19 = 1 × 10 + 9, ghi 9 nhớ 1. Sai, vì cột hex chỉ đầy ở 16, nên 19 phải tách thành 16 + 3.",
      }),
      p("Khi cộng <strong>hai</strong> số, T lớn nhất là F + F + 1 = 31, nên nhớ chỉ là 0 hoặc 1. Khi cộng <strong>nhiều số</strong> cùng lúc, T có thể lớn hơn nhiều và số nhớ có thể là 2, 3, … Bạn sẽ tự giải thích điều này trong phần bài tập."),
      exampleCard("Ví dụ minh hoạ 2: cột của ba số, nhớ lớn hơn 1, 9 + A + F", {
        given: "Một cột có ba chữ số 9, A, F và số nhớ vào là 0. Hãy tìm chữ số ghi và số nhớ ra.",
        steps: [
          ["Đổi chữ cái: A = 10, F = 15.", "Chỉ đổi giá trị, chưa cộng."],
          ["T = 9 + 10 + 15 = 34.", "Cộng giá trị các chữ số cùng cột, số nhớ vào là 0."],
          ["34 nằm trong khoảng 32 … 47 của bảng: 34 = 2 × 16 + 2.", "Đã đầy hai lần nên phần nguyên là 2, phần dư là 2."],
          ["Ghi <strong>2</strong>, nhớ <strong>2</strong> sang cột bên trái.", "Số nhớ k = 2 vẫn nghĩa là 2 đơn vị ở cột kế bên, mỗi đơn vị trị giá 16 của cột này."],
        ],
        result: "Ghi <span class='mono'>2</span>, nhớ <span class='mono'>2</span>.",
        check: "Dựng lại: 2 × 16 + 2 = 34 = T ✔.",
        mistake: "Chỉ nhớ 1 (và ghi 18, vì 34 − 16 = 18) là sai: 18 không phải một chữ số hex, và cột kế bên thiếu mất 16 đơn vị. Số nhớ phải bằng số lần đầy, ở đây là 2.",
      }),

      el("h3", { text: "Trừ một cột" }),
      p("Ở mỗi cột, tính <strong>R = chữ số trên − chữ số dưới − số mượn vào</strong> (số mượn vào là 1 nếu cột bên phải đã mượn của cột này, ngược lại là 0)."),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card", style: { padding: "12px", background: COLORS.successBg } }, [
          el("strong", { html: "R ≥ 0: đủ trừ" }),
          el("p", { class: "small", style: { margin: "6px 0 0" }, html: "Ghi R (đổi lại sang chữ số hex). <strong>Mượn ra = 0.</strong>" }),
        ]),
        el("div", { class: "card", style: { padding: "12px", background: COLORS.warningBg } }, [
          el("strong", { html: "R &lt; 0: không đủ trừ" }),
          el("p", { class: "small", style: { margin: "6px 0 0" }, html: "<strong>Mượn 1</strong> ở cột bên trái. Cột này được cộng thêm <strong>16</strong>: ghi R + 16. <strong>Mượn ra = 1.</strong>" }),
        ]),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Vì sao được cộng 16? " }),
        el("span", { html: "1 đơn vị ở cột bên trái bằng đúng 16 đơn vị ở cột này (giống đồng hồ: 1 giờ = 60 phút). Khi mượn, cột bên trái mất 1 (nên cột đó phải trừ thêm số mượn), còn cột này được thêm 16. Giá trị tổng không đổi. R + 16 luôn nằm trong khoảng 0–15 vì R thấp nhất là 0 − 15 − 1 = −16." }),
      ]),
      exampleCard("Ví dụ minh hoạ 3: một cột phải mượn, có mượn vào, 4 − 9 − 1", {
        given: "Một cột có chữ số trên là 4, chữ số dưới là 9, và cột bên phải đã mượn của cột này (mượn vào = 1). Hãy tìm chữ số ghi và số mượn ra.",
        steps: [
          ["R = 4 − 9 − 1 = −6.", "Đúng công thức R = trên − dưới − mượn vào; phải trừ cả số mượn vào vì cột này đã bị mượn mất 1."],
          ["R = −6 &lt; 0, nên không đủ trừ: mượn 1 ở cột bên trái, mượn ra = 1.", "Quy tắc nhánh R &lt; 0."],
          ["Cột này được cộng thêm 16: R + 16 = −6 + 16 = 10.", "1 đơn vị ở cột trái bằng 16 đơn vị ở cột này, nên giá trị tổng không đổi."],
          ["Đổi lại thành chữ số hex: 10 = A. Ghi <strong>A</strong>.", "Giá trị 10 đến 15 phải viết bằng chữ cái A đến F."],
        ],
        result: "Ghi <span class='mono'>A</span>, mượn ra <span class='mono'>1</span>.",
        check: "Dựng lại: A = 10, trừ đi 16 đã mượn thì 10 − 16 = −6 = R ✔. Chữ số ghi 10 nằm trong khoảng 0 đến 15 như đã nói.",
        mistake: "Cộng thêm 10 thay vì 16 sẽ được −6 + 10 = 4, ghi 4. Sai, vì 1 đơn vị ở cột trái bằng 16 chứ không phải 10 đơn vị của cột này.",
      }),

      el("h3", { text: "Mượn cuối bằng 1 nghĩa là gì?" }),
      p("Nếu cột trái nhất vẫn phải mượn (<strong>mượn cuối = 1</strong>), nghĩa là còn thiếu mà không còn cột nào để mượn: <strong>số bị trừ nhỏ hơn số trừ</strong>, hiệu là số âm. Các chữ số hiện ra khi đó không phải là hiệu, mà là <strong>16ⁿ − |hiệu|</strong> (n là số chữ số của phép tính). Muốn biết độ lớn của hiệu, tính lại 16ⁿ trừ đi kết quả đọc được. Ví dụ minh hoạ dưới đây và Ví dụ 4 ở phần sau sẽ làm rõ."),
      exampleCard("Ví dụ minh hoạ 4: mượn cuối bằng 1 với một chữ số, 2 − 9", {
        given: "Trừ hai số chỉ có một chữ số hex: 2 − 9. Chỉ có một cột và không còn cột nào bên trái để mượn.",
        steps: [
          ["Cột 0: R = 2 − 9 = −7 &lt; 0.", "Công thức R = trên − dưới − mượn vào, với mượn vào = 0 vì đây là cột đầu tiên."],
          ["Mượn, cột được cộng thêm 16: −7 + 16 = 9. Ghi <strong>9</strong>, mượn ra = 1.", "Quy tắc nhánh R &lt; 0."],
          ["Đây cũng là cột trái nhất nên mượn cuối = 1: số bị trừ nhỏ hơn số trừ.", "Không còn cột nào để cho mượn: khoản mượn là một cột ảo trị giá 16ⁿ = 16¹ = 16."],
          ["Độ lớn của hiệu = 16 − (chữ số đọc được) = 16 − 9 = 7.", "Chữ số đọc được bằng 16ⁿ − |hiệu|, nên |hiệu| = 16ⁿ − chữ số đọc được."],
        ],
        result: "Các chữ số đọc được là <span class='mono'>9</span> với mượn cuối = 1. Hiệu thật là −7.",
        check: "Đổi về thập phân: 2 − 9 = −7 ✔, và 16 − 7 = 9 đúng bằng chữ số đọc được.",
        mistake: "Đọc thẳng " + hx("9") + " là hiệu (dương 9) mà bỏ qua mượn cuối = 1. Đây là kết quả của −7 cộng 16, không phải hiệu.",
      }),

      el("h3", { text: "Mỗi cột hex là một mạch cộng 4 bit" }),
      p("Mỗi chữ số hex đúng bằng một nhóm 4 bit. Vì vậy cộng một cột hex <strong>chính là</strong> cộng hai nhóm 4 bit, và <strong>nhớ ra của cột hex chính là bit nhớ ra khỏi bit 3 của nhóm</strong>. Đây là cơ sở để mạch cộng 4 bit nối với nhau thành mạch cộng 8, 12, 16 bit. Bảng đối chiếu (dấu “+ 1” ở cuối phép cộng là số nhớ vào):"),
      nibbleTable(),
      exampleCard("Ví dụ minh hoạ 5: cột hex E + 5 + 1 viết dưới dạng 4 bit", {
        given: "Một cột có chữ số E, chữ số 5 và số nhớ vào là 1. Tính theo hex, rồi tính lại bằng cách cộng nhóm 4 bit và so sánh.",
        steps: [
          ["Theo hex: E = 14, T = 14 + 5 + 1 = 20 = 1 × 16 + 4. Ghi 4, nhớ 1.", "Quy tắc cộng một cột ở trên."],
          ["Đổi sang 4 bit: E = 1110 và 5 = 0101.", "Mỗi chữ số hex đúng bằng một nhóm 4 bit (E = 14 = 8 + 4 + 2)."],
          ["Cộng nhị phân: 1110 + 0101 + 1 (nhớ vào) = 10100, tức 5 bit.", "Phép cộng nhị phân thường, 14 + 5 + 1 = 20 = 10100₂."],
          ["Tách 5 bit: bit cao nhất là 1, còn lại 4 bit là 0100.", "Bit thứ 5 (ngoài bit 3 của nhóm) chính là bit nhớ ra khỏi nhóm."],
        ],
        result: "Nhớ ra = 1; nhóm 4 bit <span class='mono'>0100</span> = chữ số hex <span class='mono'>4</span>. Khớp hoàn toàn với tính theo hex: ghi 4, nhớ 1.",
        check: "20 = 16 + 4 và 10100₂ = 16 + 4 = 20 ✔.",
        mistake: "Coi 5 bit 10100 là một chữ số hex. Chữ số hex chỉ có 4 bit; bit thứ 5 phải tách ra thành số nhớ chuyển sang cột trái.",
      }),
      p("<span class='small text-2'>Hàng cuối là phép trừ: 3 − 7 trong nhóm 4 bit cho 1100 = C và <em>mượn ra 1</em>. Nhóm 4 bit mượn 1 từ bit cao hơn tức là được thêm 2⁴ = 16, đúng bằng quy tắc “mượn thì cộng 16” ở trên.</span>"),

      el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
        el("strong", { text: "Lỗi thường gặp" }),
        el("ul", { style: { margin: "6px 0 0", paddingLeft: "20px", lineHeight: "1.7" } }, [
          el("li", { html: "<strong>Nhớ khi tổng ≥ 10</strong> (thói quen thập phân). Cột hex chỉ nhớ khi tổng ≥ 16. Tổng 12 hay 15 vẫn là một chữ số (C, F)." }),
          el("li", { html: "<strong>Viết “16”, “23” như một chữ số</strong>. Tổng 16 phải viết là " + hx("10") + ": ghi 0, nhớ 1. Tổng 23 là " + hx("17") + ": ghi 7, nhớ 1." }),
          el("li", { html: "<strong>Mượn được 10 thay vì 16.</strong> Mượn 1 ở cột trái thì cộng thêm 16." }),
          el("li", { html: "<strong>Quên đổi A–F sang giá trị</strong> trước khi cộng trừ, hoặc quên đổi kết quả 10–15 ngược lại thành A–F." }),
          el("li", { html: "<strong>Quên trừ số mượn</strong> ở cột kế tiếp sau khi đã mượn." }),
        ]),
      ]),
      keyIdea("cộng: T = các chữ số + nhớ vào; ghi phần dư của T ÷ 16, nhớ phần nguyên của T ÷ 16. Trừ: R = trên − dưới − mượn vào; R &lt; 0 thì cộng 16 và mượn ra 1. Mượn cuối = 1 báo kết quả âm."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      p("Bốn ví dụ chính, mỗi ví dụ nhấn mạnh một điều khác, và một ví dụ bổ sung về cộng nhiều số. Bấm <em>Bước tiếp</em> trong từng bảng và <strong>tự đoán</strong> chữ số ghi, số nhớ trước khi bấm."),

      // ---- Ví dụ 1
      el("h3", { text: "Ví dụ 1: 3A7h + 1C9h (cộng, nhớ ở hai cột)" }),
      p("<strong>Đầu vào:</strong> " + hx("3A7") + " và " + hx("1C9") + ". <strong>Chuẩn bị:</strong> viết hai số thẳng hàng, chữ số cuối cùng của số này nằm dưới chữ số cuối cùng của số kia. Có vậy mới cộng được các chữ số cùng trọng số."),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Cột 0:</strong> 7 + 9 = 16. Cột chỉ chứa tới 15 nên đã đầy: 16 = 1 × 16 + 0. Ghi <strong>0</strong>, nhớ <strong>1</strong>. (Vì sao không ghi 16? Vì mỗi cột chỉ viết được <em>một</em> chữ số.)" }),
        el("li", { html: "<strong>Cột 1:</strong> A + C + 1 (nhớ vào). Đổi chữ cái trước: A = 10, C = 12. Vậy 10 + 12 + 1 = 23 = 1 × 16 + 7. Ghi <strong>7</strong>, nhớ <strong>1</strong>. Phải cộng số nhớ vì nó là 16 đơn vị vừa “đổi” từ cột 0 sang." }),
        el("li", { html: "<strong>Cột 2:</strong> 3 + 1 + 1 (nhớ vào) = 5 &lt; 16. Ghi <strong>5</strong>, nhớ <strong>0</strong>." }),
      ]),
      hexTable("+", ["3A7", "1C9"]),
      p("<strong>Kết quả:</strong> " + hx("570") + ". Địa chỉ ngay sau bảng dữ liệu trong tình huống đầu bài là " + hx("570") + ". Bảng đã tự kiểm tra bằng thập phân ở cuối: 935 + 457 = 1392 và 1392 đổi sang hex đúng là " + hx("570") + "."),
      tryIt("<strong>Thử tự làm:</strong> tính " + hx("2B6") + " + " + hx("1D5") + ". Hãy ghi ra giấy từng cột trước khi mở đáp án.",
        "Cột 0: 6 + 5 = 11 = B, nhớ 0. Cột 1: B + D = 11 + 13 = 24 = 1 × 16 + 8, ghi 8, nhớ 1. Cột 2: 2 + 1 + 1 = 4. Kết quả " + hx("48B") + ". Kiểm tra: 694 + 469 = 1163 = 4 × 256 + 139 = " + hx("48B") + " (139 = 8 × 16 + 11)."),

      el("div", { class: "card card-soft-sky", style: { padding: "14px", marginTop: "12px" } }, [
        el("h3", { text: "Ví dụ thực tế: tính địa chỉ cuối của một vùng nhớ", style: { marginTop: 0 } }),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "Bộ nhớ của máy tính hay vi điều khiển được đánh địa chỉ, và lập trình viên, trình gỡ lỗi viết địa chỉ bằng hex vì mỗi chữ số hex ứng với đúng 4 bit." }),
          el("li", { html: "Một bảng dữ liệu bắt đầu ở " + hx("3A7") + " và dài " + hx("1C9") + " ô nhớ. Địa chỉ ngay sau bảng là " + hx("3A7") + " + " + hx("1C9") + " = " + hx("570") + " (Ví dụ 1 ở mục Ví dụ từng bước). Ô cuối cùng của bảng nằm trước đó một ô: " + hx("570") + " − " + hx("1") + " = " + hx("56F") + "." }),
          el("li", { html: "Nếu tính sai, hoặc cộng theo thói quen thập phân, chương trình có thể ghi đè lên dữ liệu kế bên hoặc đọc nhầm ô, và lỗi này rất khó tìm." }),
        ]),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "<strong>Hãy thử:</strong> ở phần “Hãy thử” bên dưới, chọn chế độ trừ và tính " + hx("570") + " − " + hx("1") + " để tự thấy " + hx("56F") + ": cột 0 phải mượn, nên 0 − 1 thành 16 + 0 − 1 = F." }),
      ]),

      // ---- Ví dụ 2
      el("h3", { text: "Ví dụ 2: 9AF4h + 7B5Ch (nhớ ở mọi cột, kết quả dài thêm một chữ số)" }),
      p("Ví dụ này có bốn cột, <em>cột nào cũng nhớ</em>. Nhìn hàng “Số nhớ” để thấy số nhớ truyền từ cột phải sang cột trái như dòng nước chảy."),
      hexTable("+", ["9AF4", "7B5C"]),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "Cột 0: 4 + C = 4 + 12 = 16 ⇒ ghi 0, nhớ 1." }),
        el("li", { html: "Cột 1: F + 5 + 1 = 15 + 5 + 1 = 21 = 1 × 16 + 5 ⇒ ghi 5, nhớ 1." }),
        el("li", { html: "Cột 2: A + B + 1 = 10 + 11 + 1 = 22 = 1 × 16 + 6 ⇒ ghi 6, nhớ 1." }),
        el("li", { html: "Cột 3: 9 + 7 + 1 = 17 = 1 × 16 + 1 ⇒ ghi 1, nhớ 1." }),
        el("li", { html: "Không còn cột nào, nhưng vẫn còn số nhớ 1. Số nhớ này tự thành một chữ số mới ở cột 4: ghi <strong>1</strong>." }),
      ]),
      p("<strong>Kết quả:</strong> " + hx("11650") + " (5 chữ số, trong khi hai số hạng chỉ có 4). Nếu chỉ lưu 4 chữ số hex (16 bit) thì số nhớ cuối này bị mất. Đó là tràn không dấu, giống ở bài cộng nhị phân."),
      tryIt("<strong>Thử tự làm:</strong> tính " + hx("FFFF") + " + " + hx("1") + ". Bạn dự đoán số nhớ truyền đi thế nào?",
        "Cột 0: F + 1 = 16 ⇒ ghi 0, nhớ 1. Cột 1, 2, 3: F + 0 + 1 = 16 ⇒ ghi 0, nhớ 1 (số nhớ chạy suốt dọc theo số). Số nhớ cuối thành chữ số 1. Kết quả " + hx("10000") + " = 65536 = 65535 + 1. Giống 9999 + 1 = 10000 trong thập phân."),

      // ---- Ví dụ 3
      el("h3", { text: "Ví dụ 3: 8C3h − 2E7h (trừ có mượn hai lần)" }),
      p("<strong>Đầu vào:</strong> số bị trừ " + hx("8C3") + ", số trừ " + hx("2E7") + ". Mỗi cột tính R = trên − dưới − mượn vào."),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Cột 0:</strong> 3 − 7 = −4 &lt; 0, không đủ trừ. Mượn 1 ở cột 1, cột 0 được thêm 16: 16 + 3 − 7 = 12 = C. Ghi <strong>C</strong>, mượn ra <strong>1</strong>." }),
        el("li", { html: "<strong>Cột 1:</strong> C − E − 1 (đã bị cột 0 mượn) = 12 − 14 − 1 = −3 &lt; 0. Lại mượn: 16 + 12 − 14 − 1 = 13 = D. Ghi <strong>D</strong>, mượn ra <strong>1</strong>." }),
        el("li", { html: "<strong>Cột 2:</strong> 8 − 2 − 1 = 5 ≥ 0. Ghi <strong>5</strong>, mượn ra <strong>0</strong>." }),
      ]),
      hexTable("-", ["8C3", "2E7"]),
      p("<strong>Kết quả:</strong> " + hx("5DC") + ". Mượn cuối = 0 nên hiệu là số dương, bảng đã kiểm tra: 2243 − 743 = 1500 = " + hx("5DC") + "."),
      tryIt("<strong>Thử tự làm:</strong> tính " + hx("7B2") + " − " + hx("3F5") + ".",
        "Cột 0: 2 − 5 = −3 ⇒ 16 + 2 − 5 = 13 = D, mượn 1. Cột 1: B − F − 1 = 11 − 15 − 1 = −5 ⇒ 16 − 5 = 11 = B, mượn 1. Cột 2: 7 − 3 − 1 = 3. Kết quả " + hx("3BD") + ". Kiểm tra: 1970 − 1013 = 957 = 3 × 256 + 189 = " + hx("3BD") + "."),

      // ---- Ví dụ 4
      el("h3", { text: "Ví dụ 4: 2E7h − 8C3h (số nhỏ trừ số lớn, mượn cuối bằng 1)" }),
      p("Hai số giống Ví dụ 3 ở trên nhưng đổi chỗ. <strong>Hãy đoán trước:</strong> " + hx("2E7") + " nhỏ hơn " + hx("8C3") + ", vậy hiệu dương hay âm? Chuyện gì xảy ra ở cột trái nhất, khi đã không còn cột nào để mượn?"),
      hexTable("-", ["2E7", "8C3"]),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "Cột 0: 7 − 3 = 4 ≥ 0 ⇒ ghi 4, không mượn." }),
        el("li", { html: "Cột 1: E − C = 14 − 12 = 2 ⇒ ghi 2, không mượn." }),
        el("li", { html: "Cột 2: 2 − 8 = −6 &lt; 0 ⇒ cần mượn, nhưng bên trái không còn cột nào. Ta vẫn tính như thường: 16 − 6 = 10 = A, ghi <strong>A</strong>, mượn ra <strong>1</strong>. Đây là <strong>mượn cuối = 1</strong>." }),
      ]),
      p("<strong>Kết quả đọc được:</strong> " + hx("A24") + ". Nhưng đó <em>không phải</em> hiệu. Cột 2 đã “vay” một khoản từ một cột ảo bên trái, khoản vay đó trị giá 16³ = 4096 = " + hx("1000") + ". Nên " + hx("A24") + " = " + hx("1000") + " − (độ lớn của hiệu). Suy ra độ lớn của hiệu = " + hx("1000") + " − " + hx("A24") + " = " + hx("5DC") + ". Vậy hiệu thật là <strong>−" + hx("5DC") + "</strong> = −1500, đúng với Ví dụ 3 ở trên đổi chiều (8C3h − 2E7h = 5DCh)."),
      tryIt("<strong>Thử tự làm:</strong> tính " + hx("3F5") + " − " + hx("7B2") + " rồi tìm hiệu thật.",
        "Cột 0: 5 − 2 = 3. Cột 1: F − B = 15 − 11 = 4. Cột 2: 3 − 7 = −4 ⇒ 16 − 4 = 12 = C, mượn cuối 1. Đọc được " + hx("C43") + ". Độ lớn hiệu = " + hx("1000") + " − " + hx("C43") + " = 4096 − 3139 = 957 = " + hx("3BD") + ". Hiệu thật là −" + hx("3BD") + " = −957, khớp với bài thử ở Ví dụ 3 ở trên."),

      // ---- Ví dụ bổ sung
      el("h3", { text: "Ví dụ bổ sung: cộng bốn số, số nhớ lớn hơn 1" }),
      p("Bốn số hạng: " + hx("8F") + " + " + hx("7E") + " + " + hx("6D") + " + " + hx("5C") + ". Cột 0 có bốn chữ số nên T có thể rất lớn."),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Cột 0:</strong> F + E + D + C = 15 + 14 + 13 + 12 = 54 = 3 × 16 + 6. Ghi <strong>6</strong>, nhớ <strong>3</strong>. Số nhớ ở đây là 3, vì 54 đã đầy ba lần." }),
        el("li", { html: "<strong>Cột 1:</strong> 8 + 7 + 6 + 5 + 3 (nhớ vào) = 29 = 1 × 16 + 13. Ghi <strong>D</strong>, nhớ <strong>1</strong>." }),
        el("li", { html: "<strong>Cột 2:</strong> chỉ còn số nhớ 1, ghi <strong>1</strong>." }),
      ]),
      hexTable("+", ["8F", "7E", "6D", "5C"]),
      p("<strong>Kết quả:</strong> " + hx("1D6") + " (470). Cách làm không đổi: tính T rồi chia 16, chỉ khác là phần nguyên có thể là 2 hoặc 3."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Hãy thử: cộng và trừ hex theo cột",
      p("Nhập các số hex (0–9, A–F, tối đa 4 chữ số). Chế độ <strong>cộng</strong> nhận tới 4 số hạng (để trống ô nào bạn không dùng); chế độ <strong>trừ</strong> dùng hai ô đầu. Thử trước: hãy <strong>đoán kết quả</strong> rồi bấm “Kiểm tra dự đoán”, sau đó bấm <em>Bước tiếp</em> để xem từng cột. Bật “xem dạng nhị phân” để thấy mỗi cột hex là một nhóm 4 bit."),
      hexPlayground(),
      el("h3", { text: "Thử một cột" }),
      p("Luyện nhanh phần quan trọng nhất: một cột. Đọc đề, tự tính ngoài giấy, rồi chọn chữ số ghi và số nhớ (hoặc mượn)."),
      columnDrill(),
      keyIdea("hãy luôn kiểm tra bằng thập phân ở cuối. Nếu kết quả hex đổi sang thập phân không khớp, tìm cột sai bằng cách tính lại từng cột từ phải sang trái."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("hex-arithmetic", [
      {
        prompt: "Trong hex, " + hx("9") + " + " + hx("8") + " bằng bao nhiêu?",
        options: [{ label: hx("17") }, { label: hx("11") }, { label: hx("1F") }, { label: hx("10") }],
        answer: 1,
        hint: "9 + 8 = 17 trong thập phân. Hỏi 17 là mấy lần 16 và còn dư bao nhiêu.",
        explanation: "17 = 1 × 16 + 1, nên ghi 1 và nhớ 1: kết quả " + hx("11") + ". Chọn " + hx("17") + " là nhầm giá trị thập phân 17 thành chữ số hex (" + hx("17") + " có giá trị 23).",
      },
      {
        prompt: hx("F") + " + " + hx("1") + " bằng bao nhiêu?",
        options: [{ label: hx("10") }, { label: hx("16") }, { label: "G" }, { label: hx("F1") }],
        answer: 0,
        hint: "F có giá trị 15. Chữ số lớn nhất của hex là F.",
        explanation: "15 + 1 = 16 = 1 × 16 + 0: ghi 0, nhớ 1, được " + hx("10") + ". Hex không có chữ số “G” hay “16”; hết chữ số F là phải nhớ sang cột trái.",
      },
      {
        prompt: "Một cột có A + B + 1 (số nhớ vào). Ghi gì và nhớ bao nhiêu?",
        options: [
          { label: "Ghi 6, nhớ 1" },
          { label: "Ghi 22, nhớ 0" },
          { label: "Ghi 2, nhớ 2" },
          { label: "Ghi C, nhớ 1" },
        ],
        answer: 0,
        hint: "Đổi chữ cái thành giá trị rồi cộng cả số nhớ.",
        explanation: "10 + 11 + 1 = 22 = 1 × 16 + 6: ghi 6, nhớ 1. “Ghi 22” sai vì một cột chỉ ghi một chữ số; “ghi C” là nhầm 12 (tổng trừ 10) theo thói quen thập phân.",
      },
      {
        prompt: "Khi trừ hex, cột hiện tại mượn 1 từ cột bên trái thì được cộng thêm bao nhiêu?",
        options: [{ label: "10" }, { label: "2" }, { label: "16" }, { label: "15" }],
        answer: 2,
        hint: "1 đơn vị ở cột trái bằng bao nhiêu đơn vị ở cột này? Nhớ cơ số của hex.",
        explanation: "Cơ số là 16 nên 1 đơn vị ở cột trái bằng 16 đơn vị ở cột này. Số 10 là của thập phân, số 2 là của nhị phân.",
      },
      {
        prompt: "Tính " + hx("2E7") + " − " + hx("8C3") + " được chữ số " + hx("A24") + " và mượn cuối = 1. Điều đó nghĩa là gì?",
        options: [
          { label: "Hiệu đúng bằng " + hx("A24") },
          { label: "Số bị trừ nhỏ hơn số trừ, hiệu thật là −" + hx("5DC") },
          { label: "Phép tính bị lỗi, phải làm lại" },
          { label: "Không thể trừ hai số này trong hex" },
        ],
        answer: 1,
        hint: "Mượn cuối = 1 nghĩa là đã mượn từ một cột không có. So sánh hai số xem số nào lớn hơn.",
        explanation: hx("2E7") + " &lt; " + hx("8C3") + " nên hiệu âm. Các chữ số " + hx("A24") + " bằng 16³ − |hiệu|, tức " + hx("1000") + " − " + hx("5DC") + ". Hiệu thật là −" + hx("5DC") + " (−1500).",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập",
      p("Sắp xếp từ dễ đến khó. Hãy tự làm trước, dùng gợi ý khi bí, rồi mở đáp án. Luôn kiểm tra bằng thập phân."),
      exercise(
        "Bài 1 (dễ): " + hx("4D") + " + " + hx("3B"),
        "Cộng hai số hex " + hx("4D") + " và " + hx("3B") + " theo từng cột.",
        ["Cột 0 là D + B. Đổi D = 13, B = 11.", "13 + 11 = 24. Chia 24 cho 16 được thương 1, dư 8."],
        "Cột 0: D + B = 13 + 11 = 24 = 1 × 16 + 8 ⇒ ghi 8, nhớ 1. Cột 1: 4 + 3 + 1 = 8 ⇒ ghi 8. Kết quả <strong>" + hx("88") + "</strong>. Kiểm tra: 77 + 59 = 136 = 8 × 16 + 8 ✓.",
      ),
      exercise(
        "Bài 2 (dễ): " + hx("C8") + " + " + hx("5F"),
        "Cộng " + hx("C8") + " và " + hx("5F") + ". Kết quả có mấy chữ số?",
        ["Cột 0: 8 + F = 8 + 15.", "Cột 1: C + 5 + (nhớ vào). Nếu tổng ≥ 16 thì số nhớ cuối thành một chữ số mới."],
        "Cột 0: 8 + 15 = 23 = 1 × 16 + 7 ⇒ ghi 7, nhớ 1. Cột 1: 12 + 5 + 1 = 18 = 1 × 16 + 2 ⇒ ghi 2, nhớ 1. Số nhớ cuối thành chữ số 1. Kết quả <strong>" + hx("127") + "</strong> (3 chữ số). Kiểm tra: 200 + 95 = 295 = 1 × 256 + 39 = " + hx("127") + " ✓.",
      ),
      exercise(
        "Bài 3 (vừa): " + hx("1A3") + " − " + hx("0F7"),
        "Trừ " + hx("0F7") + " khỏi " + hx("1A3"),
        ["Cột 0: 3 − 7 không đủ. Mượn thì cộng thêm bao nhiêu?", "Cột 1: A − F − 1, nhớ trừ cả số mượn vào. Cột 2: 1 − 0 − (mượn vào)."],
        "Cột 0: 3 − 7 = −4 &lt; 0 ⇒ 16 + 3 − 7 = 12 = C, mượn 1. Cột 1: 10 − 15 − 1 = −6 &lt; 0 ⇒ 16 − 6 = 10 = A, mượn 1. Cột 2: 1 − 0 − 1 = 0. Kết quả <strong>" + hx("0AC") + "</strong>, mượn cuối = 0. Kiểm tra: 419 − 247 = 172 = 10 × 16 + 12 = " + hx("AC") + " ✓.",
      ),
      exercise(
        "Bài 4 (vừa): tìm chỗ sai",
        "Một bạn tính " + hx("9E") + " + " + hx("4B") + " như sau. Cột 0: E + B = 14 + 11 = 25, ghi 5, nhớ 2. Cột 1: 9 + 4 + 2 = 15 = F. Kết quả " + hx("F5") + ". Bạn đó sai ở đâu? Hãy tính lại cho đúng.",
        ["Bạn ấy chia 25 cho mấy để ra “ghi 5, nhớ 2”?", "Kiểm tra bằng thập phân: " + hx("9E") + " = 158, " + hx("4B") + " = 75."],
        "Bạn đó chia 25 cho <strong>10</strong> (thói quen thập phân) thay vì cho 16. Đúng: 25 = 1 × 16 + 9 ⇒ ghi 9, nhớ 1. Cột 1: 9 + 4 + 1 = 14 = E. Kết quả đúng <strong>" + hx("E9") + "</strong>. Kiểm tra: 158 + 75 = 233 = 14 × 16 + 9 = " + hx("E9") + " ✓, trong khi " + hx("F5") + " = 245 ≠ 233.",
      ),
      exercise(
        "Bài 5 (khó): hiệu âm, " + hx("05A") + " − " + hx("1C3"),
        "Tính " + hx("05A") + " − " + hx("1C3") + " theo từng cột. Mượn cuối bằng bao nhiêu? Hiệu thật là số nào (hex và thập phân)?",
        ["Cột 0: A − 3. Cột 1: 5 − C − (mượn vào), có đủ trừ không? Cột 2: 0 − 1 − (mượn vào).", "Nếu mượn cuối = 1, độ lớn hiệu = 1000h − (các chữ số đọc được). Cột 0 không mượn.", "Kiểm tra: 90 − 451."],
        "Cột 0: 10 − 3 = 7, không mượn. Cột 1: 5 − 12 = −7 &lt; 0 ⇒ 16 − 7 = 9, mượn 1. Cột 2: 0 − 1 − 1 = −2 &lt; 0 ⇒ 16 − 2 = 14 = E, mượn 1. Đọc được <strong>" + hx("E97") + "</strong> với mượn cuối = 1: số bị trừ nhỏ hơn số trừ. Độ lớn hiệu = " + hx("1000") + " − " + hx("E97") + " = 4096 − 3735 = 361 = " + hx("169") + ". Hiệu thật là <strong>−" + hx("169") + " = −361</strong>. Kiểm tra: 90 − 451 = −361 ✓.",
      ),
      exercise(
        "Bài 6 (giải thích bằng lời)",
        "Vì sao khi cộng <em>hai</em> số hex thì số nhớ không bao giờ vượt quá 1, còn khi cộng <em>bốn</em> số thì số nhớ có thể là 3?",
        ["Tổng lớn nhất của một cột khi cộng hai số là bao nhiêu (nhớ cả số nhớ vào)?", "Với bốn số, tổng lớn nhất của một cột gồm bốn chữ số F và số nhớ vào lớn nhất. Hỏi tổng đó chia 16 được thương tối đa bao nhiêu?"],
        "Số nhớ là phần nguyên của T ÷ 16. <strong>Hai số:</strong> T lớn nhất = F + F + 1 (nhớ vào tối đa 1) = 15 + 15 + 1 = 31 &lt; 32, nên 31 ÷ 16 chỉ được thương 1: nhớ tối đa 1. <strong>Bốn số:</strong> cột có bốn chữ số F và số nhớ vào tối đa là 3 (ta sẽ thấy con số này tự nhất quán): T lớn nhất = 4 × 15 + 3 = 63 &lt; 64. 63 ÷ 16 được thương 3 (dư 15), nên nhớ tối đa 3, và đúng bằng số nhớ vào ta đã giả sử. Nói chung, cộng m số thì nhớ tối đa là m − 1.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>Cộng hex:</strong> mỗi cột đổi chữ số sang giá trị, cộng cả số nhớ vào được T. Ghi phần dư của T ÷ 16, nhớ phần nguyên. Cộng nhiều số thì nhớ có thể là 2, 3, …",
        "<strong>Trừ hex:</strong> R = trên − dưới − mượn vào. Nếu R &lt; 0 thì mượn 1 ở cột trái, cột này được cộng thêm <strong>16</strong>, rồi ghi R + 16.",
        "<strong>Mượn cuối = 1</strong> nghĩa là số bị trừ nhỏ hơn số trừ: các chữ số đọc được bằng 16ⁿ − |hiệu|, hiệu thật là số âm.",
        "<strong>Mỗi chữ số hex là một nhóm 4 bit</strong>, nên một cột hex là một mạch cộng 4 bit; số nhớ ra của cột chính là bit nhớ ra của nhóm.",
        "<strong>Luôn kiểm tra</strong> bằng thập phân; lỗi hay gặp là nhớ ở 10 thay vì 16 và mượn được 10 thay vì 16. Ứng dụng: cộng địa chỉ đầu với kích thước rồi trừ 1 để tìm địa chỉ ô cuối của một vùng nhớ.",
      ]),
      p("<strong>Bài kế tiếp:</strong> mã BCD cũng dùng nhóm 4 bit, nhưng mỗi nhóm chỉ dùng từ 0 đến 9. Điều đó làm phép cộng nhóm 4 bit “đầy” ở 16 trong khi chữ số thập phân đầy ở 10, nên ta phải hiệu chỉnh kết quả. Đó là chủ đề của bài cộng BCD."),
    ),
  );
}

// Worked-example card: given, numbered steps (each with a reason), then hidden answer.
function exampleCard(title, { given, steps, result, check, mistake }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px", padding: "12px" } }, [
    el("h3", { text: title, style: { marginTop: 0 } }),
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

function baseCard(name, line1, line2, bg) {
  return el("div", { class: "card", style: { padding: "10px", background: bg } }, [
    el("strong", { text: name }),
    el("div", { class: "small", style: { marginTop: "4px" }, text: line1 }),
    el("div", { class: "small", style: { fontWeight: "700" }, text: line2 }),
  ]);
}

// Table: tổng cột T -> ghi, nhớ.
function carryRangeTable() {
  const rows = [
    ["0 … 15", "T", "0", "0 … 15 nên không đầy"],
    ["16 … 31", "T − 16", "1", "đầy một lần"],
    ["32 … 47", "T − 32", "2", "đầy hai lần (chỉ khi cộng từ ba số)"],
    ["48 … 63", "T − 48", "3", "đầy ba lần (chỉ khi cộng từ bốn số)"],
  ];
  const tbl = el("table", { class: "tbl", style: { minWidth: "460px" } }, [
    el("thead", {}, [el("tr", {}, ["Tổng cột T", "Chữ số ghi (giá trị)", "Số nhớ k", "Ghi chú"].map((h) => el("th", { text: h })))]),
    el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c, i) => el("td", { class: i < 3 ? "mono" : "small", text: c }))))),
  ]);
  return el("div", { class: "card", style: { overflowX: "auto" } }, [tbl]);
}

// Table: một cột hex = cộng/trừ hai nhóm 4 bit (tính bằng addBits/subBits).
function nibbleTable() {
  const rows = [];
  const add = (a, b, cin) => {
    const r = addBits(parseInt(a, 16), parseInt(b, 16), 4, cin);
    rows.push([
      `${a} + ${b}${cin ? " + 1" : ""}`,
      `${toBits4(a)} + ${toBits4(b)}${cin ? " + 1" : ""}`,
      r.bits,
      String(r.cout),
      `ghi ${toHex(r.sum)}, nhớ ${r.cout}`,
    ]);
  };
  add("9", "8", 0);
  add("A", "C", 1);
  add("F", "1", 0);
  const s = subBits(3, 7, 4, 0);
  rows.push(["3 − 7", `${toBits4("3")} − ${toBits4("7")}`, s.bits, String(s.bout), `ghi ${toHex(s.diff)}, mượn ${s.bout}`]);
  const tbl = el("table", { class: "tbl", style: { minWidth: "520px" } }, [
    el("thead", {}, [el("tr", {}, ["Một cột hex", "Dạng 4 bit", "Kết quả 4 bit", "Nhớ / mượn ra", "Đọc lại thành hex"].map((h) => el("th", { text: h })))]),
    el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c) => el("td", { class: "mono", text: c }))))),
  ]);
  return el("div", { class: "card", style: { overflowX: "auto" } }, [tbl]);
}

function toBits4(hexDigit) {
  return parseInt(hexDigit, 16).toString(2).padStart(4, "0");
}

// Details block: "try it yourself" question with a hidden answer.
function tryIt(questionHtml, answerHtml) {
  return el("div", { class: "card card-soft-lavender", style: { padding: "12px", margin: "10px 0 14px" } }, [
    el("div", { html: questionHtml }),
    el("details", { style: { marginTop: "6px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Xem đáp án (sau khi đã tự làm)" }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: answerHtml }),
    ]),
  ]);
}

// ---------------------------------------------------------------- column tables

const hexChar = (v) => v.toString(16).toUpperCase();

// Value 10..15 is also shown as its letter, e.g. "13 (= D)".
function withLetter(v) {
  return v >= 10 ? `${v} (= ${hexChar(v)})` : String(v);
}

// Steps for columnOpTable, op "+", from addDigits(…, 16).
function addSteps(operands) {
  const r = addDigits(operands, 16);
  const steps = r.columns.map((c, i) => {
    if (c.digits.length === 0) {
      return {
        digit: c.digit,
        carry: c.carryOut,
        note: `<b>Cột ${i}:</b> không còn chữ số nào, chỉ còn số nhớ ${c.carryIn}. Ghi <b>${c.digit}</b> xuống kết quả.`,
      };
    }
    const names = c.digits.map(hexChar);
    const nums = c.digits.map(String);
    if (c.carryIn) { names.push(`${c.carryIn} (nhớ vào)`); nums.push(String(c.carryIn)); }
    const hasLetter = c.digits.some((v) => v >= 10);
    const lhs = hasLetter ? `${names.join(" + ")} = ${nums.join(" + ")}` : names.join(" + ");
    const rem = c.total - 16 * c.carryOut;
    const split = c.carryOut ? `${c.total} = ${c.carryOut} × 16 + ${rem}` : `${c.total} &lt; 16`;
    return {
      digit: c.digit,
      carry: c.carryOut,
      note: `<b>Cột ${i}:</b> ${lhs} = ${c.total}; ${split} ⇒ ghi <b>${c.digit}</b>${rem >= 10 ? ` (${rem} = ${c.digit})` : ""}, nhớ <b>${c.carryOut}</b>.`,
    };
  });
  return { r, steps };
}

// Steps for columnOpTable, op "-", from subDigits(…, 16).
function subSteps(a, b) {
  const r = subDigits(a, b, 16);
  const steps = r.columns.map((c, i) => {
    const names = `${hexChar(c.a)} − ${hexChar(c.b)}${c.borrowIn ? " − 1 (mượn)" : ""}`;
    const nums = `${c.a} − ${c.b}${c.borrowIn ? " − 1" : ""}`;
    const lhs = c.a >= 10 || c.b >= 10 ? `${names} = ${nums} = ${c.raw}` : `${names} = ${c.raw}`;
    const tail = c.raw >= 0
      ? `≥ 0: đủ trừ ⇒ ghi <b>${c.digit}</b>, mượn <b>0</b>.`
      : `&lt; 0: không đủ ⇒ mượn 1, cột này được thêm 16: 16 + ${c.a} − ${c.b}${c.borrowIn ? " − 1" : ""} = ${c.raw + 16}${c.raw + 16 >= 10 ? ` (= ${c.digit})` : ""} ⇒ ghi <b>${c.digit}</b>, mượn <b>1</b>.`;
    return { digit: c.digit, carry: c.borrowOut, note: `<b>Cột ${i}:</b> ${lhs} ${tail}` };
  });
  return { r, steps };
}

const headersFor = (n) => Array.from({ length: n }, (_, i) => `Cột ${n - 1 - i}`);

// Full columnOpTable for a hex "+" (any number of operands) or "-" (two operands).
function hexTable(op, operands) {
  if (op === "+") {
    const { r, steps } = addSteps(operands);
    const dec = operands.map((s) => parseInt(s, 16)).join(" + ");
    const finalNote = `${steps[steps.length - 1].note}<br><b>Kiểm tra bằng thập phân:</b> ${dec} = ${r.value}; đổi ${r.value} sang hex được ${hx(toHex(r.value))}. ${toHex(r.value) === r.result ? "Khớp ✓" : "Không khớp ✗"}`;
    return columnOpTable({
      base: 16, op: "+", operands, steps, carryLabel: "Nhớ vào cột",
      headers: headersFor(steps.length), finalNote,
    });
  }
  const [a, b] = operands;
  const { r, steps } = subSteps(a, b);
  const n = steps.length;
  const lastNote = steps[n - 1].note;
  const da = parseInt(a, 16), db = parseInt(b, 16);
  let finalNote, resultDecimal;
  if (!r.negative) {
    finalNote = `${lastNote}<br><b>Kiểm tra bằng thập phân:</b> ${da} − ${db} = ${r.value}; đổi ${r.value} sang hex được ${hx(toHex(r.value))}. ${toHex(r.value) === r.result.replace(/^0+(?=.)/, "") ? "Khớp ✓" : "Không khớp ✗"}`;
  } else {
    const mag = -r.value;
    finalNote = `${lastNote}<br><b style="color:${COLORS.roseDeep}">Mượn cuối = 1:</b> số bị trừ nhỏ hơn số trừ. Các chữ số ${hx(r.result)} không phải hiệu mà là 16<sup>${n}</sup> − |hiệu|, tức ${hx((16 ** n).toString(16).toUpperCase())} − ${hx(r.result)} = ${hx(toHex(mag))}. Hiệu thật = −${hx(toHex(mag))} = −${mag}. Kiểm tra: ${da} − ${db} = ${r.value} ✓`;
    resultDecimal = `đọc thẳng = ${parseInt(r.result, 16)}; hiệu thật = ${r.value}`;
  }
  return columnOpTable({
    base: 16, op: "-", operands, steps, carryLabel: "Mượn vào cột",
    headers: headersFor(n), finalNote, resultDecimal,
  });
}

// ---------------------------------------------------------------- playground

const stripZeros = (s) => s.replace(/^0+(?=.)/, "");

function hexPlayground() {
  const root = el("div", { class: "card", style: { padding: "12px" } });
  let op = "+";

  const opBtns = {};
  const opBar = el("div", { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } }, [
    el("span", { class: "small", text: "Phép tính:" }),
  ]);
  for (const [k, label] of [["+", "Cộng (+)"], ["-", "Trừ (−)"]]) {
    const b = el("button", { type: "button", class: "btn btn-outline btn-sm", text: label });
    b.addEventListener("click", () => { op = k; update(); });
    opBtns[k] = b;
    opBar.appendChild(b);
  }

  const inputs = [];
  const inputBar = el("div", { style: { display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "10px" } });
  const defaults = ["3A7", "1C9", "", ""];
  for (let i = 0; i < 4; i++) {
    const inp = el("input", { type: "text", class: "input input-mono", maxLength: 4, value: defaults[i], placeholder: i < 2 ? "bắt buộc" : "tuỳ chọn", style: { width: "110px" } });
    inp.addEventListener("input", update);
    inputs.push(inp);
    inputBar.appendChild(el("label", { class: "small", style: { display: "flex", flexDirection: "column", gap: "2px" } }, [
      el("span", { class: "text-2", text: `Số ${i + 1}` }), inp,
    ]));
  }

  const msg = el("div", { class: "small", style: { marginTop: "8px", color: COLORS.roseDeep, minHeight: "18px" } });
  const host = el("div", { style: { marginTop: "6px" } });

  // prediction
  const predInp = el("input", { type: "text", class: "input input-mono", maxLength: 8, placeholder: "kết quả hex", style: { width: "130px" } });
  const predBtn = el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Kiểm tra dự đoán" });
  const predMsg = el("span", { class: "small", style: { fontWeight: "600" } });
  const predBar = el("div", { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", marginTop: "12px" } }, [
    el("span", { class: "small", text: "Dự đoán của bạn:" }), predInp, predBtn, predMsg,
  ]);

  // binary view
  const binChk = el("input", { type: "checkbox" });
  binChk.addEventListener("change", paintBinary);
  const binBar = el("label", { class: "small", style: { display: "flex", gap: "6px", alignItems: "center", marginTop: "12px", cursor: "pointer" } }, [
    binChk, el("span", { text: "Xem dạng nhị phân (mỗi chữ số hex = 4 bit)" }),
  ]);
  const binHost = el("div", { style: { marginTop: "8px" } });

  root.append(opBar, inputBar, msg, host, predBar, binBar, binHost);

  let current = null; // { operands, result, negative, value }

  function readOperands() {
    const used = op === "+" ? inputs : inputs.slice(0, 2);
    const vals = used.map((i) => i.value.trim().toUpperCase());
    const ops = vals.filter((v, idx) => v !== "" || idx < 2);
    if (ops.length < 2) return null;
    return ops;
  }

  function update() {
    for (const k of Object.keys(opBtns)) {
      const on = k === op;
      opBtns[k].style.background = on ? COLORS.mint : "";
      opBtns[k].style.fontWeight = on ? "700" : "";
    }
    inputs[2].disabled = op === "-";
    inputs[3].disabled = op === "-";
    predMsg.textContent = "";
    const ops = readOperands();
    host.replaceChildren();
    binHost.replaceChildren();
    current = null;
    if (!ops || ops.some((s) => !/^[0-9A-F]{1,4}$/.test(s))) {
      msg.textContent = "Hãy nhập hai số đầu, chỉ gồm chữ số 0–9 và chữ cái A–F, tối đa 4 chữ số.";
      return;
    }
    msg.textContent = "";
    host.appendChild(hexTable(op, ops));
    if (op === "+") {
      const r = addDigits(ops, 16);
      current = { ops, result: stripZeros(r.result), raw: r.result, negative: false, value: r.value };
    } else {
      const r = subDigits(ops[0], ops[1], 16);
      current = { ops, result: stripZeros(r.result), raw: r.result, negative: r.negative, value: r.value };
    }
    paintBinary();
  }

  function paintBinary() {
    binHost.replaceChildren();
    if (!binChk.checked || !current) return;
    binHost.appendChild(binaryView(op, current.ops, current.raw));
  }

  predBtn.addEventListener("click", () => {
    if (!current) { predMsg.textContent = "Hãy nhập số hợp lệ trước."; predMsg.style.color = COLORS.roseDeep; return; }
    const guess = stripZeros(predInp.value.trim().toUpperCase().replace(/H$/, ""));
    if (guess === "") { predMsg.textContent = "Hãy nhập dự đoán."; predMsg.style.color = COLORS.roseDeep; return; }
    let ok = guess === current.result;
    let extra = "";
    if (current.negative) {
      const mag = toHex(-current.value);
      ok = ok || guess === "-" + mag;
      extra = " Chú ý: mượn cuối = 1, kết quả âm. Chữ số đọc thẳng là " + current.result + ", còn hiệu thật là −" + mag + ".";
    }
    predMsg.style.color = ok ? COLORS.success : COLORS.roseDeep;
    predMsg.textContent = ok ? "Đúng!" + (ok && extra ? extra : "") : "Chưa đúng. Bấm Bước tiếp, xem từng cột và tìm chỗ khác nhau.";
  });

  update();
  return root;
}

// Nibble view of the current calculation (operands + result as 4-bit groups per hex digit).
function binaryView(op, operands, result) {
  const width = Math.max(result.length, ...operands.map((s) => s.length));
  const pad = (s) => s.padStart(width, "0");
  const rows = [
    ...operands.map((s, i) => ({ label: `Số ${i + 1}`, digits: pad(s) })),
    { label: "Kết quả", digits: pad(result), bold: true },
  ];
  const th = (t) => el("th", { text: t });
  const head = el("tr", {}, [th("")].concat(Array.from({ length: width }, (_, i) => th(`Cột ${width - 1 - i}`))));
  const body = rows.map((r) => el("tr", {}, [
    el("td", { class: "small", style: { whiteSpace: "nowrap" }, text: r.label }),
    ...r.digits.split("").map((d) => el("td", { class: "mono", style: { textAlign: "center", fontWeight: r.bold ? "700" : "400" }, html: `<b>${d}</b><br><span class='small text-2'>${toBits4(d)}</span>` })),
  ]));
  const tbl = el("table", { class: "tbl", style: { minWidth: "300px" } }, [el("thead", {}, [head]), el("tbody", {}, body)]);
  const wrap = el("div", {}, [el("div", { class: "card", style: { overflowX: "auto" } }, [tbl])]);

  const lines = [];
  if (operands.length === 2) {
    const A = pad(operands[0]), B = pad(operands[1]);
    let c = 0;
    for (let i = 0; i < width; i++) {
      const da = parseInt(A[width - 1 - i], 16), db = parseInt(B[width - 1 - i], 16);
      if (op === "+") {
        const r = addBits(da, db, 4, c);
        lines.push(`Cột ${i}: ${toBits4(A[width - 1 - i])} + ${toBits4(B[width - 1 - i])}${c ? " + 1" : ""} = ${r.cout} ${r.bits} ⇒ ghi ${toHex(r.sum)}, nhớ ra ${r.cout}`);
        c = r.cout;
      } else {
        const r = subBits(da, db, 4, c);
        lines.push(`Cột ${i}: ${toBits4(A[width - 1 - i])} − ${toBits4(B[width - 1 - i])}${c ? " − 1" : ""} = ${r.bits} ⇒ ghi ${toHex(r.diff)}, mượn ra ${r.bout}`);
        c = r.bout;
      }
    }
  }
  wrap.appendChild(el("div", { class: "small", style: { marginTop: "8px", lineHeight: "1.7" } }, [
    el("div", { class: "mono", html: lines.join("<br>") }),
    lines.length
      ? el("div", { class: "text-2", style: { marginTop: "6px" }, text: "Mỗi dòng là một mạch cộng (hoặc trừ) 4 bit. Số nhớ ra của dòng này là số nhớ vào của dòng kế tiếp." })
      : el("div", { class: "text-2", text: "Có từ ba số hạng thì số nhớ có thể là 2 hoặc 3, không còn là một bit nữa, nên không vẽ từng nhóm 4 bit cho từng cột. Mạch thật cộng từng cặp số một." }),
  ]));
  return wrap;
}

// ---------------------------------------------------------------- one-column drill

function columnDrill() {
  const root = el("div", { class: "card", style: { padding: "12px" } });
  let mode = "+";
  let q = null;
  let right = 0, total = 0;

  const modeSel = el("select", { class: "input", style: { width: "auto" } }, [
    el("option", { value: "+", text: "Cộng" }),
    el("option", { value: "-", text: "Trừ" }),
  ]);
  const prompt = el("div", { class: "mono", style: { fontSize: "18px", margin: "10px 0" } });
  const digitSel = el("select", { class: "input", style: { width: "auto" } },
    Array.from({ length: 16 }, (_, v) => el("option", { value: String(v), text: hexChar(v) })));
  const carrySel = el("select", { class: "input", style: { width: "auto" } }, [
    el("option", { value: "0", text: "0" }), el("option", { value: "1", text: "1" }),
  ]);
  const carryLbl = el("span", { class: "small" });
  const checkBtn = el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Kiểm tra" });
  const nextBtn = el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Câu khác" });
  const fb = el("div", { class: "small", style: { marginTop: "10px", minHeight: "38px", padding: "8px 10px", background: COLORS.surface2, borderRadius: "8px" } });
  const score = el("span", { class: "small text-2" });

  root.append(
    el("div", { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } }, [el("span", { class: "small", text: "Loại cột:" }), modeSel, score]),
    prompt,
    el("div", { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } }, [
      el("span", { class: "small", text: "Chữ số ghi:" }), digitSel, carryLbl, carrySel, checkBtn, nextBtn,
    ]),
    fb,
  );

  const rnd = (n) => Math.floor(Math.random() * n);

  function newQuestion() {
    mode = modeSel.value;
    const a = rnd(16), b = rnd(16), c = rnd(2);
    q = { a, b, c };
    if (mode === "+") {
      prompt.innerHTML = `${hexChar(a)} + ${hexChar(b)}${c ? " + 1 (nhớ vào)" : ""} = ?`;
      carryLbl.textContent = "Số nhớ ra:";
    } else {
      prompt.innerHTML = `${hexChar(a)} − ${hexChar(b)}${c ? " − 1 (mượn vào)" : ""} = ?`;
      carryLbl.textContent = "Số mượn ra:";
    }
    digitSel.value = "0";
    carrySel.value = "0";
    fb.innerHTML = "Hãy tự tính trước, rồi chọn và bấm <b>Kiểm tra</b>.";
    fb.style.background = COLORS.surface2;
    checkBtn.disabled = false;
  }

  function check() {
    if (!q) return;
    const { a, b, c } = q;
    let digit, out, expl;
    if (mode === "+") {
      const t = a + b + c;
      digit = t % 16; out = t >= 16 ? 1 : 0;
      expl = `${a} + ${b}${c ? " + 1" : ""} = ${t}` + (out ? ` = 1 × 16 + ${digit}` : ` &lt; 16`) + ` ⇒ ghi ${hexChar(digit)}, nhớ ${out}.`;
    } else {
      const r = a - b - c;
      out = r < 0 ? 1 : 0; digit = r < 0 ? r + 16 : r;
      expl = `${a} − ${b}${c ? " − 1" : ""} = ${r}` + (out ? `, âm nên mượn: 16 + (${r}) = ${digit}` : `, không âm nên không mượn`) + ` ⇒ ghi ${hexChar(digit)}, mượn ${out}.`;
    }
    const ok = Number(digitSel.value) === digit && Number(carrySel.value) === out;
    total += 1;
    if (ok) right += 1;
    score.textContent = `Đúng ${right} / ${total}`;
    fb.style.background = ok ? COLORS.successBg : COLORS.errorBg;
    fb.innerHTML = (ok ? "<b>Đúng.</b> " : "<b>Chưa đúng.</b> ") + expl;
    checkBtn.disabled = true;
  }

  modeSel.addEventListener("change", newQuestion);
  checkBtn.addEventListener("click", check);
  nextBtn.addEventListener("click", newQuestion);
  newQuestion();
  return root;
}

