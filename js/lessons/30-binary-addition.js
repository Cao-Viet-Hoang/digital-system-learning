// Lesson 30: Cộng hai số nhị phân không dấu (C5-L1).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { addDigits } from "../utils/arith.js";
import { bitRow, columnOpTable } from "../utils/arith-ui.js";

export default {
  id: "binary-addition",
  order: 30,
  title: "Cộng hai số nhị phân không dấu",
  subtitle: "Giống cộng thập phân, nhưng chỉ có hai chữ số nên “1 + 1” đã phải nhớ.",
  objective:
    "Cộng hai số nhị phân không dấu theo từng cột, từ phải sang trái, có mang số nhớ; kiểm tra kết quả bằng cách đổi sang thập phân; và nhận biết khi tổng vượt quá số bit đang dùng (tràn không dấu) nhờ bit nhớ ra khỏi cột trái nhất C = 1.",
  render,
};

// Binary literal with subscript 2, e.g. b("0101") -> 0101₂
const b = (s) => `<span class='mono'>${s}₂</span>`;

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
        el("li", { html: "<strong>Cộng</strong> hai số nhị phân không dấu theo từng cột, từ phải sang trái, có mang số nhớ." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao 1 + 1 trong nhị phân được viết là " + b("10") + " (ghi 0, nhớ 1)." }),
        el("li", { html: "<strong>Kiểm tra</strong> kết quả bằng cách đổi các số sang thập phân." }),
        el("li", { html: "<strong>Nhận biết</strong> khi tổng không còn vừa trong số bit đang dùng (<em>tràn không dấu</em>) nhờ bit nhớ ra khỏi cột trái nhất." }),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
        el("strong", { text: "Bạn cần biết trước: " }),
        el("span", { html: "mỗi bit có một trọng số (cột bên phải nhất có trọng số 2⁰ = 1, cột kế bên có 2¹ = 2, rồi 2² = 4, …) và cách đổi nhị phân ↔ thập phân. Trong bài này, <strong>số không dấu</strong> là số chỉ biểu diễn các giá trị từ 0 trở lên, nên không cần bit nào dành cho dấu “−”. Số âm sẽ học ở một bài sau." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: vì sao 1 + 1 phải “nhớ”?",
      p("Bắt đầu từ phép cộng quen thuộc <strong>7 + 5</strong> trong hệ thập phân. Bấm <em>Bước tiếp</em> và xem bạn đã làm gì với từng cột."),
      columnOpTable({
        base: 10,
        op: "+",
        operands: ["7", "5"],
        steps: [
          { digit: "2", carry: 1, note: "<b>Cột đơn vị:</b> 7 + 5 = 12. Một cột chỉ chứa được <em>một</em> chữ số (0 đến 9), nên ghi <b>2</b> và nhớ <b>1</b> sang cột chục." },
          { digit: "1", carry: 0, note: "<b>Cột chục:</b> 0 + 0 + 1 (số nhớ) = 1. Ghi <b>1</b>. Kết quả là 12." },
        ],
        carryLabel: "Nhớ vào cột",
        headers: ["Chục", "Đơn vị"],
      }),
      p("Cột thập phân “đầy” khi vượt quá 9. Cột nhị phân chỉ có hai chữ số là 0 và 1, nên nó “đầy” sớm hơn nhiều: <strong>chỉ cần 1 + 1 = 2</strong> là đã vượt quá chữ số lớn nhất (1). Hai đơn vị không viết vừa trong một cột, nên ta làm y như cột đơn vị ở trên: <strong>ghi 0 và nhớ 1</strong> sang cột bên trái. Vì vậy 1 + 1 được viết là " + b("10") + "."),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Phép ví von đổi tiền xu. " }),
        el("span", { html: "Hãy coi mỗi cột là một hộp đựng các đồng xu cùng giá: hộp ngoài cùng bên phải đựng xu giá 1, hộp kế bên đựng xu giá 2, rồi giá 4, giá 8, … Mỗi hộp chỉ được giữ <em>tối đa một</em> đồng. Khi có hai đồng cùng giá, ta đổi chúng lấy <em>một</em> đồng giá gấp đôi và bỏ sang hộp bên trái. Đó chính là “ghi 0, nhớ 1”.<br><span class='small text-2'><strong>Chỗ khác với thực tế:</strong> trong máy tính không có đồng xu hay bàn tay nào cả. “Số nhớ” chỉ là một bit 0/1 được truyền sang cột bên cạnh. Các bài sau sẽ cho thấy một mạch logic làm việc đó thế nào.</span>" }),
      ]),
      p("<strong>Câu hỏi để bạn nghĩ trước khi đọc tiếp:</strong> nếu trong một cột có <em>ba</em> bit 1 (hai bit dữ liệu cộng với một số nhớ từ cột bên phải), thì ghi mấy và nhớ mấy? Bảng ở phần sau sẽ trả lời."),
      keyIdea("cột nhị phân chỉ chứa 0 hoặc 1. Khi tổng của cột đạt 2 trở lên, ta ghi phần còn lại và <strong>nhớ</strong> sang cột bên trái, giống hệt cách cộng thập phân."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: cộng từng cột và mang số nhớ",
      p("Cộng nhị phân là cộng <strong>từng cột</strong>, bắt đầu từ cột bên phải nhất. Một <strong>cột</strong> gồm các bit có cùng trọng số: bit 0 của hai số nằm chung một cột, bit 1 của hai số nằm chung cột kế bên, và cứ thế (bit được đánh số từ 0, bắt đầu từ bên phải). Ta chỉ cộng các bit cùng cột với nhau, vì chúng có cùng giá trị 2ⁱ."),

      el("h3", { text: "Bảng cộng của một cột" }),
      p("Mỗi cột chỉ có thể rơi vào một trong bốn trường hợp sau. Số nhớ từ cột bên phải cũng chỉ là một bit 1 nữa trong cột, nên hàng cuối (1 + 1 + 1) xảy ra khi cột có hai bit 1 <em>và</em> nhận thêm một số nhớ."),
      oneColumnTable(),
      el("div", { class: "card card-soft-sky", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Quy tắc chung (dùng được cho mọi cột): " }),
        el("ol", { style: { margin: "6px 0 0", paddingLeft: "20px", lineHeight: "1.7" } }, [
          el("li", { html: "<strong>Đếm</strong> số bit 1 trong cột, kể cả số nhớ nhận từ cột bên phải." }),
          el("li", { html: "<strong>Viết</strong> số đếm được dưới dạng nhị phân." }),
          el("li", { html: "Bit cuối cùng (bên phải) là bit <strong>ghi</strong>, đặt vào kết quả. Phần còn lại là số <strong>nhớ</strong>, chuyển sang cột bên trái." }),
        ]),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Vì sao quy tắc này đúng? " }),
        el("span", { html: "Mỗi bit 1 ở cột i có giá trị 2ⁱ. Hai bit 1 cộng lại được 2 × 2ⁱ = 2ⁱ⁺¹, đúng bằng <em>một</em> bit 1 ở cột i + 1. Vậy cứ mỗi cặp bit 1 ta đổi thành một bit 1 ở cột bên trái; nếu còn lẻ một bit (số đếm là số lẻ) thì ghi bit 1 tại chỗ. Đó là lý do bit ghi là số đếm chia 2 lấy phần dư, còn số nhớ là phần nguyên của phép chia đó." }),
      ]),
      exampleCard("Ví dụ minh hoạ 1: áp quy tắc “đếm – viết – tách” cho từng cột", {
        given: b("011") + " + " + b("010") + " (3 bit). Với mỗi cột, hãy tự đếm bit 1 (kể cả số nhớ vào) trước khi nhìn bảng.",
        table: () => colTable(["011", "010"], 3),
        steps: [
          ["<strong>Cột 0:</strong> bit là 1 và 0, chưa có số nhớ vào, nên có <b>1</b> bit 1. Viết nhị phân " + b("1") + ": ghi 1, nhớ 0.", "cột 0 chưa có cột nào bên phải, nên số nhớ vào là 0 (quy tắc bước 1)."],
          ["<strong>Cột 1:</strong> bit là 1 và 1, số nhớ vào 0, nên có <b>2</b> bit 1. Viết nhị phân " + b("10") + ": bit cuối là 0 để ghi, phần còn lại là 1 để nhớ.", "hai bit 1 cùng cột bằng một bit 1 ở cột bên trái (bước 3)."],
          ["<strong>Cột 2:</strong> bit là 0 và 0, nhưng nhận số nhớ 1, nên có <b>1</b> bit 1: ghi 1, nhớ 0.", "số nhớ cũng là một bit 1 của cột này (bước 1), nên không được bỏ quên."],
        ],
        result: "kết quả " + b("101") + "; cột trái nhất không còn số nhớ.",
        check: "3 + 2 = 5 và " + b("101") + " = 4 + 1 = 5 ✓.",
        mistake: "ở cột 1 viết “1 + 1 = 2” rồi ghi 2 vào kết quả. Một cột chỉ chứa 0 hoặc 1, nên phải viết 2 thành " + b("10") + " rồi tách ghi 0, nhớ 1.",
      }),
      p("<span class='small text-2'>Ghi chú: khi cộng từ ba số trở lên, một cột có thể có 4 bit 1 (tổng " + b("100") + "), lúc đó nhớ tới hai cột bên trái. Bài này chủ yếu cộng hai số, nên ta không đi sâu trường hợp ấy.</span>"),

      el("h3", { text: "Số nhớ: tên gọi và ký hiệu" }),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card", style: { padding: "12px", background: COLORS.surface2 } }, [
          el("strong", { text: "Số nhớ (carry)" }),
          el("p", { class: "small", style: { margin: "6px 0 0" }, html: "là bit mà một cột chuyển sang cột bên trái khi tổng của nó đạt từ 2 trở lên. Ký hiệu chung: <strong>C</strong>." }),
        ]),
        el("div", { class: "card", style: { padding: "12px", background: COLORS.surface2 } }, [
          el("strong", { html: "C<sub>i</sub>: nhớ ra của cột i" }),
          el("p", { class: "small", style: { margin: "6px 0 0" }, html: "là số nhớ cột i gửi sang cột i + 1. Cột i <em>nhận vào</em> số nhớ C<sub>i−1</sub> của cột bên phải. Cột 0 chưa có cột nào bên phải nên nhận vào 0." }),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 2: theo dõi số nhớ Cᵢ đi từ cột này sang cột kia", {
        given: b("011") + " + " + b("011") + " (3 + 3). Cột nào nhận số nhớ vào? Số nhớ ra Cᵢ của cột i chính là số nhớ vào của cột nào?",
        table: () => colTable(["011", "011"], 3),
        steps: [
          ["<strong>Cột 0:</strong> nhận vào 0 (không có cột bên phải), bit 1 + 1 = " + b("10") + ": ghi 0, <b>C₀ = 1</b>.", "cột 0 phải được tính trước vì nó không phụ thuộc cột nào."],
          ["<strong>Cột 1:</strong> nhận vào C₀ = 1, cộng với bit 1 và 1 thành ba bit 1 = " + b("11") + ": ghi 1, <b>C₁ = 1</b>.", "C₀ đã biết từ bước trước, nên cột 1 mới tính được."],
          ["<strong>Cột 2:</strong> nhận vào C₁ = 1, bit 0 và 0, có một bit 1: ghi 1, <b>C₂ = 0</b>.", "C₁ đã biết từ bước trước; cột 2 là cột trái nhất nên C₂ là nhớ cuối."],
        ],
        result: "kết quả " + b("110") + ". Số nhớ vào của cột i bằng số nhớ ra Cᵢ₋₁ của cột bên phải.",
        check: "3 + 3 = 6 và " + b("110") + " = 4 + 2 = 6 ✓.",
        mistake: "tính cột 2 trước. Khi đó chưa biết C₁ nên chỉ thấy 0 + 0 = 0 và ghi sai bit 0, trong khi bit đúng là 1.",
      }),
      p("<strong>Vì sao phải cộng từ phải sang trái?</strong> Số nhớ chỉ đi một chiều, từ cột phải sang cột trái. Muốn biết cột i nhận được bao nhiêu thì phải tính xong cột i − 1 trước. Cộng từ trái sang phải thì ta chưa biết số nhớ để cộng vào."),
      p("<span class='small text-2'>Về cách ghi: trong các bảng của bài này, hàng <strong>“Nhớ vào cột”</strong> đặt phía trên mỗi cột số nhớ mà cột <em>đó nhận</em>. Ở các bài về mạch cộng, ta còn dùng cách ghi “nhớ ra Cᵢ” của từng cột; hai hàng này lệch nhau đúng một cột.</span>"),

      el("h3", { text: "Khi tổng không còn vừa: tràn không dấu" }),
      p("Máy tính luôn làm việc với một số bit cố định. n bit có 2ⁿ tổ hợp, bắt đầu từ 0, nên số không dấu n bit lớn nhất là <strong>2ⁿ − 1</strong> (toàn bit 1):"),
      maxValueTable(),
      p("Nếu tổng của hai số lớn hơn giá trị lớn nhất này thì n bit <em>không đủ chỗ</em>. Hiện tượng đó gọi là <strong>tràn không dấu</strong> (unsigned overflow; chữ “không dấu” để phân biệt với tràn của số có dấu, học ở bài sau). Dấu hiệu nhận biết: <strong>có bit nhớ ra khỏi cột trái nhất</strong>. Ta gọi nó là <em>nhớ cuối</em> và ký hiệu C (với số 4 bit, nhớ cuối chính là C₃). Bit nhớ cuối có giá trị 2ⁿ. Nếu bỏ nó đi, kết quả n bit còn lại sẽ thiếu đúng 2ⁿ. Muốn có kết quả đúng, ta viết thêm một bit nữa, tức là dùng n + 1 bit."),
      exampleCard("Ví dụ minh hoạ 3: tràn khi giá trị lớn nhất chỉ là 7 (3 bit)", {
        given: "Dùng 3 bit: giá trị lớn nhất là 2³ − 1 = 7. Cộng " + b("101") + " + " + b("011") + " (5 + 3) và cho biết có tràn không.",
        table: () => colTable(["101", "011"], 3),
        steps: [
          ["<strong>Dự đoán:</strong> 5 + 3 = 8, lớn hơn 7.", "theo định nghĩa, tổng lớn hơn 2ⁿ − 1 thì n bit không đủ chỗ."],
          ["<strong>Cộng từng cột</strong> như bảng trên: cả ba cột đều tạo số nhớ, ba bit kết quả đều là 0.", "mỗi cột vẫn dùng đúng quy tắc đếm bit 1."],
          ["<strong>Nhìn nhớ cuối</strong> ở cột trái nhất.", "C = 1 là dấu hiệu tràn, trùng với dự đoán ở bước 1."],
        ],
        result: "ba bit " + b("000") + " nhưng C = 1, nên kết quả đúng là bốn bit " + b("1 000") + " = 8.",
        check: "bit nhớ cuối có giá trị 2³ = 8, và 8 + " + b("000") + " = 8 = 5 + 3 ✓.",
        mistake: "đọc ba bit " + b("000") + " = 0 làm kết quả. Sai vì đã bỏ mất bit nhớ cuối, tức thiếu đúng 8.",
      }),
      exampleCard("Ví dụ minh hoạ 4: sát mốc 15 nhưng chưa tràn (4 bit)", {
        given: "Cộng " + b("0111") + " + " + b("1000") + " (7 + 8) bằng 4 bit. Tổng đúng bằng giá trị lớn nhất 15 của 4 bit, vậy có tràn không?",
        table: () => colTable(["0111", "1000"], 4),
        steps: [
          ["<strong>Mỗi cột</strong> chỉ có đúng một bit 1 (bit của X hoặc của Y), không cột nào có hai bit 1.", "hai số này không có bit 1 nào trùng cột, nên không sinh số nhớ."],
          ["<strong>Nhìn nhớ cuối:</strong> C = 0.", "tổng 15 không lớn hơn 2⁴ − 1 = 15, nên chưa tràn."],
        ],
        result: "kết quả " + b("1111") + " = 15, vừa đủ 4 bit.",
        check: "7 + 8 = 15 và " + b("1111") + " = 8 + 4 + 2 + 1 = 15 ✓. Chỉ cần cộng thêm " + b("0001") + " nữa (tổng 16) thì mới tràn.",
        mistake: "cho rằng “bằng giá trị lớn nhất là đã tràn”. Tràn chỉ xảy ra khi tổng <em>lớn hơn</em> 15, tức từ 16 trở lên.",
      }),
      el("div", { class: "card card-soft-sky", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Ví dụ thực tế: thanh ghi 8 bit trong CPU" }),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "<strong>Thanh ghi</strong> (register) là nhóm ô nhớ nhỏ nằm ngay trong CPU. Giả sử nó chứa số 8 bit, nên lớn nhất là 255. Khi CPU thực hiện phép cộng số nguyên không dấu, bộ cộng ở bên trong chính là mạch làm đúng các bước cộng cột ở trên." }),
          el("li", { html: "Thử cộng 200 + 100 = 300. Ta có " + b("1100 1000") + " + " + b("0110 0100") + ". Tám bit kết quả chỉ còn " + b("0010 1100") + " = 44, vì bit thứ chín (giá trị 256) bị mất. 300 − 256 = 44." }),
          el("li", { html: "Nhiều CPU có một bit riêng gọi là <strong>cờ nhớ</strong> (carry flag) để giữ đúng bit nhớ ra khỏi cột trái nhất. Nhờ cờ này, chương trình biết kết quả bị tràn, và có thể cộng tiếp phần còn lại để ghép hai phép cộng 8 bit thành một phép cộng 16 bit." }),
          el("li", { html: "<strong>Nếu thiếu bit nhớ cuối:</strong> máy sẽ báo 44 cho phép tính 200 + 100 mà không hề biết có lỗi, ví dụ một bộ đếm bất ngờ quay về số nhỏ." }),
        ]),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "<strong>Hãy thử:</strong> ở máy cộng bên dưới, chọn phép cộng mẫu “11 + 6 (tràn)”. Đó là cùng một hiện tượng ở quy mô 4 bit: bốn bit cho 1, còn nhớ cuối C = 1." }),
      ]),
      keyIdea("mỗi cột: đếm bit 1 (kể cả số nhớ), ghi bit cuối của số đếm, nhớ phần còn lại sang trái. Nếu ra khỏi cột trái nhất vẫn còn số nhớ (C = 1) thì tổng không vừa n bit."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      p("Ta làm bốn ví dụ, mỗi ví dụ nhấn mạnh một điều khác. Hãy bấm <em>Bước tiếp</em> trong mỗi bảng để xem từng cột được tính ra sao, và <strong>tự đoán</strong> bit ghi, bit nhớ trước khi bấm."),

      // ---- Ví dụ 1
      el("h3", { text: "Ví dụ 1: 0101 + 0011 (4 bit, không tràn)" }),
      p("<strong>Đầu vào:</strong> X = " + b("0101") + " và Y = " + b("0011") + ". <strong>Bước chuẩn bị:</strong> viết hai số thẳng hàng sao cho bit 0 nằm dưới bit 0, bit 1 dưới bit 1, … Có vậy mới cộng được các bit cùng trọng số."),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Cột 0:</strong> 1 + 1 có hai bit 1, tức " + b("10") + ". Ghi <strong>0</strong>, nhớ <strong>1</strong>." }),
        el("li", { html: "<strong>Cột 1:</strong> bit của X là 0, bit của Y là 1, cộng thêm số nhớ 1 vừa nhận. Ta có hai bit 1 nên lại ghi <strong>0</strong>, nhớ <strong>1</strong>. Số nhớ phải được cộng vào vì nó là giá trị 2¹ vừa “đổi” từ cột 0 sang." }),
        el("li", { html: "<strong>Cột 2:</strong> 1 + 0 + 1 (nhớ) cũng có hai bit 1: ghi <strong>0</strong>, nhớ <strong>1</strong>." }),
        el("li", { html: "<strong>Cột 3:</strong> 0 + 0 + 1 (nhớ) chỉ có một bit 1: ghi <strong>1</strong>, nhớ <strong>0</strong>." }),
      ]),
      addTable(["0101", "0011"], 4),
      p("<strong>Kết quả:</strong> " + b("1000") + ". Số nhớ ra của các cột là C₀ = 1, C₁ = 1, C₂ = 1, C₃ = 0. Nhớ cuối C₃ = 0 nên không tràn."),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Kiểm tra bằng thập phân. " }),
        el("span", { html: "Đổi hai số hạng: " + b("0101") + " = 4 + 1 = 5 và " + b("0011") + " = 2 + 1 = 3. Cộng thập phân: 5 + 3 = 8. Đổi kết quả: " + b("1000") + " = 8. Hai con đường cho cùng đáp số nên kết quả đáng tin. Cách kiểm tra này hợp lệ vì đổi cơ số không làm đổi giá trị của số; nếu hai đáp số khác nhau thì chắc chắn có một cột bị tính sai." }),
      ]),
      exercise(
        "Tự thử (biến thể của ví dụ 1)",
        "Tính " + b("0110") + " + " + b("0011") + ". Hãy tự tính từng cột trên giấy và kiểm tra bằng thập phân trước khi mở đáp án.",
        [],
        "Cột 0: 0 + 1 = 1, ghi 1, nhớ 0. Cột 1: 1 + 1 = " + b("10") + ", ghi 0, nhớ 1. Cột 2: 1 + 0 + 1 (nhớ) = " + b("10") + ", ghi 0, nhớ 1. Cột 3: 0 + 0 + 1 (nhớ) = 1, ghi 1, nhớ 0. Kết quả " + b("1001") + " = 9. Kiểm tra: 6 + 3 = 9 ✓.",
      ),

      // ---- Ví dụ 2
      el("h3", { text: "Ví dụ 2: 01101 + 00111 (5 bit, có cột ba bit 1)" }),
      p("<strong>Đầu vào:</strong> X = " + b("01101") + " (13) và Y = " + b("00111") + " (7). Cách làm không đổi, chỉ có thêm một cột. Hãy chú ý <strong>cột 2</strong>: ở đó có hai bit dữ liệu bằng 1 <em>và</em> một số nhớ 1, nên có ba bit 1."),
      addTable(["01101", "00111"], 5),
      p("<strong>Kết quả:</strong> " + b("10100") + ". Ở cột 2, ba bit 1 cho tổng " + b("11") + ": ghi 1 và nhớ 1, đúng như hàng cuối của bảng cộng một cột. Số nhớ ra của các cột 0 đến 3 đều bằng 1; cột 4 không nhớ gì. Kiểm tra bằng thập phân: 13 + 7 = 20 và " + b("10100") + " = 16 + 4 = 20 ✓."),
      exercise(
        "Tự thử (biến thể của ví dụ 2)",
        "Tính " + b("01001") + " + " + b("00111") + ". Dự đoán trước: số nhớ sẽ đi qua bao nhiêu cột?",
        [],
        "Cột 0: 1 + 1 → ghi 0, nhớ 1. Cột 1: 0 + 1 + 1 (nhớ) → ghi 0, nhớ 1. Cột 2: 0 + 1 + 1 (nhớ) → ghi 0, nhớ 1. Cột 3: 1 + 0 + 1 (nhớ) → ghi 0, nhớ 1. Cột 4: 0 + 0 + 1 (nhớ) → ghi 1. Số nhớ đi qua bốn cột liên tiếp. Kết quả " + b("10000") + " = 16. Kiểm tra: 9 + 7 = 16 ✓.",
      ),

      // ---- Ví dụ 3
      el("h3", { text: "Ví dụ 3: 1011 + 0110 (4 bit, bị tràn)" }),
      p("<strong>Đầu vào:</strong> X = " + b("1011") + " (11) và Y = " + b("0110") + " (6). Ta chỉ có 4 bit, nhưng 11 + 6 = 17 lớn hơn 15. Hãy xem số nhớ cuối báo điều đó thế nào."),
      addTable(["1011", "0110"], 4),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Đọc kết quả cho đúng: " }),
        el("span", { html: "bốn bit kết quả là " + b("0001") + " = 1, hoàn toàn sai so với 17. Số sai vì ta đã bỏ quên <strong>bit nhớ cuối C = 1</strong>. Ghép bit đó vào bên trái, kết quả đúng là năm bit " + b("1 0001") + " = 16 + 1 = 17 ✓. Bit nhớ cuối có giá trị 2⁴ = 16, đúng bằng phần bị thiếu." }),
      ]),
      exercise(
        "Tự thử (biến thể của ví dụ 3)",
        "Tính " + b("1101") + " + " + b("0111") + " bằng 4 bit. Nhớ cuối là bao nhiêu? Kết quả đúng là mấy?",
        [],
        "Cột 0: 1 + 1 → ghi 0, nhớ 1. Cột 1: 0 + 1 + 1 → ghi 0, nhớ 1. Cột 2: 1 + 1 + 1 (nhớ) = " + b("11") + " → ghi 1, nhớ 1. Cột 3: 1 + 0 + 1 (nhớ) → ghi 0, nhớ 1. Bốn bit kết quả là " + b("0100") + ", nhớ cuối C = 1 nên bị tràn. Kết quả đúng " + b("1 0100") + " = 20. Kiểm tra: 13 + 7 = 20 ✓.",
      ),

      // ---- Ví dụ 4
      el("h3", { text: "Ví dụ 4: cộng ba số, mỗi cột có ba bit 1" }),
      p("Quy tắc “đếm bit 1” vẫn dùng được khi có nhiều hơn hai số. <strong>Đầu vào:</strong> " + b("0111") + " + " + b("0101") + " + " + b("0011") + " (7 + 5 + 3). Ở các cột 0, 1, 2, mỗi cột có đúng ba bit 1 (kể cả số nhớ), tức tổng " + b("11") + ": ghi 1, nhớ 1."),
      addTable(["0111", "0101", "0011"], 4),
      p("<strong>Kết quả:</strong> " + b("1111") + " = 15, và 7 + 5 + 3 = 15 ✓."),
      exercise(
        "Tự thử (biến thể của ví dụ 4)",
        "Tính " + b("0001") + " + " + b("0001") + " + " + b("0001") + " (1 + 1 + 1).",
        [],
        "Cột 0 có ba bit 1: " + b("11") + ", ghi 1, nhớ 1. Cột 1: 0 + 0 + 0 + 1 (nhớ) = 1, ghi 1. Các cột còn lại bằng 0. Kết quả " + b("0011") + " = 3 ✓.",
      ),
      keyIdea("lúc nào cũng làm cùng một việc cho mỗi cột: đếm bit 1, ghi bit cuối, nhớ phần còn lại. Cuối cùng luôn kiểm tra bằng thập phân và nhìn bit nhớ cuối."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Thử nghiệm: máy cộng từng cột",
      p("Bây giờ đến lượt bạn. Làm theo ba bước:"),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "Bấm các ô bit để chọn hai số X và Y (hoặc chọn một phép cộng mẫu)." }),
        el("li", { html: "Với <strong>mỗi cột</strong> (từ phải sang trái), <strong>đoán</strong> bit ghi và bit nhớ ra, rồi bấm <em>Kiểm tra</em>." }),
        el("li", { html: "Nếu đoán đúng, bảng sẽ điền cột đó và giải thích. Nếu chưa đúng, bạn được gợi ý và thử lại." }),
      ]),
      adderPlayground(),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Thử thách: " }),
        el("span", { html: "với 4 bit, hãy tìm hai số X, Y sao cho nhớ cuối C = 1. Tổng thập phân nhỏ nhất của các cặp như vậy là bao nhiêu, và vì sao? (Gợi ý: so với giá trị lớn nhất 15.)" }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Nhỏ nhất là 16, ví dụ " + b("1000") + " + " + b("1000") + " (8 + 8) hay " + b("1111") + " + " + b("0001") + ". Tràn xảy ra đúng khi tổng ≥ 16 = 2⁴, vì khi đó 4 bit không đủ chứa, và phần dư 2⁴ chính là bit nhớ cuối." }),
        ]),
      ]),
      keyIdea("bit nhớ cuối C = 1 khi và chỉ khi tổng lớn hơn 2ⁿ − 1. Bạn có thể kiểm tra điều này cho mọi cặp X, Y bằng cách thử trên máy cộng ở trên."),
    ),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        pitfall("❶ Quên cộng số nhớ vào cột kế", "Số nhớ cũng là một bit 1 của cột bên trái. Cách tránh: viết số nhớ nhỏ phía trên cột, và luôn đếm bit 1 “kể cả số nhớ” trước khi ghi."),
        pitfall("❷ Viết 1 + 1 = 2", "Hệ nhị phân không có chữ số 2. Hai bit 1 cho " + b("10") + " (ghi 0, nhớ 1) và ba bit 1 cho " + b("11") + " (ghi 1, nhớ 1). Cách tránh: đếm số bit 1 rồi mới đổi sang nhị phân."),
        pitfall("❸ Đọc tổng khi đã tràn mà bỏ bit nhớ cuối", "Ở ví dụ 3 (1011 + 0110), đọc 4 bit " + b("0001") + " = 1 là sai. Cách tránh: tính xong luôn nhìn nhớ cuối; nếu C = 1 thì viết nó thành bit cao nhất của kết quả."),
        pitfall("❹ Cộng từ trái sang phải", "Số nhớ đi từ phải sang trái nên phải tính cột phải trước. Cách tránh: luôn bắt đầu từ cột 0."),
        pitfall("❺ Xếp lệch cột khi hai số dài khác nhau", "Ví dụ " + b("101") + " + " + b("11") + ": phải thêm số 0 vào đầu số ngắn thành " + b("011") + " để bit 0 nằm dưới bit 0. Chỉ các bit cùng trọng số mới được cộng với nhau."),
      ]),
    ),
  );

  // ===== 7. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("binary-addition", [
      {
        prompt: "Kết quả của 1 + 1 viết dưới dạng nhị phân là?",
        options: [{ label: "2" }, { label: "10" }, { label: "11" }, { label: "0" }],
        answer: 1,
        hint: "Hệ nhị phân chỉ có chữ số 0 và 1, nên “2” không phải cách viết nhị phân.",
        explanation: "1 + 1 là hai, viết nhị phân là " + b("10") + ": ghi 0 ở cột này và nhớ 1 sang cột bên trái.",
      },
      {
        prompt: "Một cột có 1 + 1 + 1 (kể cả số nhớ từ cột bên phải). Ghi và nhớ là gì?",
        options: [{ label: "Ghi 1, nhớ 1" }, { label: "Ghi 0, nhớ 1" }, { label: "Ghi 1, nhớ 0" }, { label: "Ghi 3" }],
        answer: 0,
        hint: "Đếm bit 1 rồi viết số đếm dưới dạng nhị phân.",
        explanation: "Ba bit 1 cho tổng 3 = " + b("11") + ". Bit cuối là 1 nên ghi 1; phần còn lại là 1 nên nhớ 1. “Ghi 3” sai vì một cột chỉ chứa 0 hoặc 1.",
      },
      {
        prompt: "Tính " + b("0110") + " + " + b("0111") + " (4 bit).",
        options: [{ label: "1101" }, { label: "1111" }, { label: "1011" }, { label: "1100" }],
        answer: 0,
        hint: "Đổi sang thập phân để kiểm tra: 6 + 7 = ?",
        explanation: "6 + 7 = 13 = " + b("1101") + ". Theo cột: cột 0: 0 + 1 = 1; cột 1: 1 + 1 → ghi 0, nhớ 1; cột 2: 1 + 1 + 1 (nhớ) → ghi 1, nhớ 1; cột 3: 0 + 0 + 1 (nhớ) = 1.",
      },
      {
        prompt: "Phép cộng hai số 4 bit không dấu bị tràn khi tổng lớn hơn giá trị nào?",
        options: [{ label: "7" }, { label: "15" }, { label: "16" }, { label: "8" }],
        answer: 1,
        hint: "4 bit biểu diễn được các số từ 0 đến 2⁴ − 1.",
        explanation: "4 bit biểu diễn được 0 đến 15. Tổng lớn hơn 15 (tức từ 16 trở lên) thì không còn vừa 4 bit. Chú ý: 16 là tổng nhỏ nhất đã tràn, còn mốc để so sánh là 15.",
      },
    ]),
  );

  // ===== 8. Bài tập =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm bài từ dễ đến khó. Hãy tự làm trên giấy trước, rồi dùng gợi ý nếu bị kẹt, và cuối cùng mới mở đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "Tính " + b("0011") + " + " + b("0100") + " (4 bit) và kiểm tra bằng thập phân.",
        ["Cột 0: 1 + 0. Có cột nào có hai bit 1 cùng lúc không?"],
        "Không cột nào có hai bit 1, nên không có số nhớ nào. Cột 0: 1; cột 1: 1; cột 2: 1; cột 3: 0. Kết quả " + b("0111") + " = 7. Kiểm tra: 3 + 4 = 7 ✓.",
      ),
      exercise(
        "Bài 2 (cơ bản)",
        "Tính " + b("10110") + " + " + b("01101") + " bằng 5 bit. Có tràn không? Kết quả đúng là bao nhiêu?",
        [
          "Hai cột đầu: cột 0 là 0 + 1, cột 1 là 1 + 0. Chưa có số nhớ.",
          "Cột 2 là 1 + 1 nên tạo ra số nhớ. Từ cột 3 trở đi, mỗi cột đều có số nhớ vào. Nhớ cuối là bao nhiêu?",
        ],
        "Cột 0: 0 + 1 = 1. Cột 1: 1 + 0 = 1. Cột 2: 1 + 1 → ghi 0, nhớ 1. Cột 3: 0 + 1 + 1 (nhớ) → ghi 0, nhớ 1. Cột 4: 1 + 0 + 1 (nhớ) → ghi 0, nhớ 1. Năm bit kết quả là " + b("00011") + " và nhớ cuối C = 1, nên <strong>có tràn 5 bit</strong>. Kết quả đúng là sáu bit " + b("1 00011") + " = 35. Kiểm tra: 22 + 13 = 35 ✓.",
      ),
      exercise(
        "Bài 3 (vận dụng)",
        "Tính " + b("1001") + " + " + b("1001") + " bằng 4 bit. Viết kết quả đúng và kiểm tra bằng thập phân.",
        [
          "Cột 0: 1 + 1. Cột 1: 0 + 0 và số nhớ vào là bao nhiêu?",
          "Cột 3: 1 + 1 cho nhớ ra bao nhiêu? Bit đó là nhớ cuối.",
        ],
        "Cột 0: 1 + 1 → ghi 0, nhớ 1. Cột 1: 0 + 0 + 1 (nhớ) = 1, ghi 1, nhớ 0. Cột 2: 0 + 0 = 0. Cột 3: 1 + 1 → ghi 0, nhớ 1. Bốn bit là " + b("0010") + " và C = 1 (tràn), nên kết quả đúng là " + b("1 0010") + " = 18. Kiểm tra: 9 + 9 = 18 ✓.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Vì sao cộng hai số n bit thì kết quả cần <em>nhiều nhất</em> n + 1 bit, không bao giờ cần n + 2 bit? Hãy giải thích bằng lời của bạn.",
        [
          "Số n bit lớn nhất là bao nhiêu? (Nhớ lại phần “tràn không dấu”.)",
          "Hai số lớn nhất cộng lại được bao nhiêu? Con số đó có vừa n + 1 bit không?",
        ],
        "Số n bit lớn nhất là 2ⁿ − 1. Trường hợp lớn nhất là cộng hai số lớn nhất: (2ⁿ − 1) + (2ⁿ − 1) = 2ⁿ⁺¹ − 2. Con số này nhỏ hơn 2ⁿ⁺¹, mà 2ⁿ⁺¹ − 1 là số lớn nhất của n + 1 bit. Vậy tổng nào cũng vừa n + 1 bit. Cách nói khác: mỗi cột chỉ có thể nhớ nhiều nhất 1, nên phần dư ra khỏi cột trái nhất chỉ là một bit.",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Cộng nhị phân là cộng <strong>từng cột</strong>, từ phải sang trái. Mỗi cột: đếm bit 1 (kể cả số nhớ), ghi bit cuối của số đếm, nhớ phần còn lại sang cột bên trái.",
        "Bảng một cột: 0 + 0 = 0; 0 + 1 = 1; 1 + 1 = " + b("10") + " (ghi 0, nhớ 1); 1 + 1 + 1 = " + b("11") + " (ghi 1, nhớ 1).",
        "Luôn kiểm tra kết quả bằng cách đổi các số sang thập phân và cộng lại.",
        "Trong thực tế, thanh ghi của CPU chỉ có số bit cố định; <strong>cờ nhớ</strong> giữ bit nhớ cuối để chương trình biết phép cộng đã tràn (ví dụ 200 + 100 trong 8 bit chỉ còn 44).",
        "n bit không dấu chứa tối đa <strong>2ⁿ − 1</strong> (4 bit: 15; 5 bit: 31; 8 bit: 255). Bit nhớ ra khỏi cột trái nhất C = 1 báo <strong>tràn không dấu</strong>: cần thêm một bit nữa.",
        "<strong>Bài kế tiếp:</strong> mỗi cột nhận hai bit (và có thể thêm số nhớ), rồi cho ra hai bit (ghi và nhớ). Đó là một mạch tổ hợp. Ta sẽ xây mạch ấy bằng cổng logic, bắt đầu từ cột 0 với <em>mạch cộng bán phần</em>.",
      ]),
    ),
  );
}

// ============================================================================
// Helpers
// ============================================================================

// Steps for columnOpTable, built from addDigits (base 2). Only the first n columns are kept;
// the final carry is shown by columnOpTable as an extra leftmost result column.
function addSteps(ops, n) {
  const r = addDigits(ops, 2);
  const cols = r.columns.slice(0, n);
  const steps = cols.map((c, i) => {
    const parts = c.digits.map(String);
    if (c.carryIn) parts.push("1 (nhớ vào)");
    const last = i === n - 1 ? " Đây là nhớ ra khỏi cột trái nhất." : "";
    return {
      digit: c.digit,
      carry: c.carryOut,
      note: `<b>Cột ${i}:</b> ${parts.join(" + ")} → có ${c.total} bit 1 → viết nhị phân <b>${c.total.toString(2)}</b>₂ → ghi <b>${c.digit}</b>, nhớ <b>${c.carryOut}</b>.${last}`,
    };
  });
  const bitsN = cols.map((c) => c.digit).reverse().join("");
  return { steps, cols, bitsN, cout: cols[n - 1].carryOut, value: r.value };
}

// Column-by-column table for a sum of binary numbers (all with n bits).
// opts.onStep is forwarded to columnOpTable (called with the number of columns revealed).
function addTable(ops, n, opts = {}) {
  const s = addSteps(ops, n);
  const headers = [];
  for (let i = n - 1 + (s.cout ? 1 : 0); i >= 0; i--) headers.push("Cột " + i);
  const dec = ops.map((o) => parseInt(o, 2)).join(" + ") + " = " + s.value;
  const lastNote = s.steps[n - 1].note;
  const finalNote = s.cout
    ? `${lastNote}<br><b style="color:${COLORS.roseDeep}">Nhớ cuối C = 1 → tràn ${n} bit.</b> Chỉ đọc ${n} bit thì được ${parseInt(s.bitsN, 2)} (sai). Kết quả đúng cần ${n + 1} bit: ${s.cout}${s.bitsN}₂ = ${s.value}. Thập phân: ${dec}.`
    : `${lastNote}<br><b>Nhớ cuối C = 0 → vừa ${n} bit:</b> ${s.bitsN}₂ = ${s.value}. Thập phân: ${dec} ✓.`;
  return columnOpTable({
    base: 2,
    op: "+",
    operands: ops,
    steps: s.steps,
    carryLabel: "Nhớ vào cột",
    headers,
    finalNote,
    onStep: opts.onStep,
  });
}

// Worked-example card: given -> steps (each with a reason) -> hidden result/check/mistake.
// `table` is a function returning the per-column table (built from the same addSteps as the other tables).
function exampleCard(title, { given, table, steps, result, check, mistake }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html: "<strong>Đề:</strong> " + given }),
    el("ol", { style: { lineHeight: "1.7", paddingLeft: "20px" } }, steps.map(([a, why]) =>
      el("li", { html: a + "<br><span class='small text-3'>Vì sao hợp lệ: " + why + "</span>" }),
    )),
    el("details", {}, [
      el("summary", { text: "Xem bảng, kết quả và kiểm tra", style: { cursor: "pointer", fontWeight: "600" } }),
      ...(table ? [table()] : []),
      el("p", { html: "<strong>Kết quả:</strong> " + result }),
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
    ]),
  ]);
}

// Static per-column table (from addSteps): bits, carry in, count of 1s, binary total, write, carry out.
function colTable(ops, n) {
  const s = addSteps(ops, n);
  const headers = ["Cột", "Các bit trong cột", "Nhớ vào", "Số bit 1", "Viết nhị phân", "Ghi", "Nhớ ra"];
  const rows = s.cols
    .map((c, i) => [String(i), c.digits.join(" + "), String(c.carryIn), String(c.total), c.total.toString(2), String(c.digit), String(c.carryOut)])
    .reverse();
  return el("div", { class: "card", style: { overflowX: "auto", marginBottom: "8px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, headers.map((h) => el("th", { text: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((t) => el("td", { class: "mono", style: { textAlign: "center" }, text: t }))))),
    ]),
  ]);
}

// Cell with the 0/1 background colours used across the app.
function bitCell(text) {
  return el("td", {
    class: "mono",
    style: { textAlign: "center", background: text === "1" ? COLORS.logic1Bg : text === "0" ? COLORS.logic0Bg : "transparent" },
    html: text,
  });
}

function wideTable(headers, rows) {
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, headers.map((h) => el("th", { html: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c, i) => (i >= 2 ? bitCell(c) : el("td", { class: "mono", style: { textAlign: "center" }, html: c })))))),
    ]),
  ]);
}

// The four cases of one column.
function oneColumnTable() {
  return wideTable(
    ["Trong cột có", "Số bit 1", "Tổng (nhị phân)", "Ghi", "Nhớ"],
    [
      ["0 + 0", "0", "0", "0", "0"],
      ["0 + 1 (hoặc 1 + 0)", "1", "1", "1", "0"],
      ["1 + 1", "2", "10", "0", "1"],
      ["1 + 1 + 1", "3", "11", "1", "1"],
    ],
  );
}

// Largest unsigned value for a few word sizes.
function maxValueTable() {
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, ["Số bit n", "Giá trị lớn nhất 2ⁿ − 1", "Dạng nhị phân"].map((h) => el("th", { html: h })))]),
      el("tbody", {}, [
        [4, 15],
        [5, 31],
        [8, 255],
      ].map(([n, v]) =>
        el("tr", {}, [
          el("td", { class: "mono", style: { textAlign: "center" }, text: String(n) }),
          el("td", { class: "mono", style: { textAlign: "center" }, text: String(v) }),
          el("td", { class: "mono", style: { textAlign: "center" }, text: n === 8 ? "1111 1111" : "1".repeat(n) }),
        ]),
      )),
    ]),
  ]);
}

// ============================================================================
// Interactive widget: predict "ghi" and "nhớ" for each column, then reveal.
// ============================================================================
function adderPlayground() {
  const PRESETS = [
    { label: "5 + 3", n: 4, a: 5, b: 3 },
    { label: "13 + 7 (5 bit)", n: 5, a: 13, b: 7 },
    { label: "11 + 6 (tràn)", n: 4, a: 11, b: 6 },
    { label: "15 + 1 (nhớ lan hết)", n: 4, a: 15, b: 1 },
  ];
  let n = 4, A = 5, B = 3;
  let shown = 0, pickS = null, pickC = null, feedback = "", res = null, table = null;

  const btnClass = (on) => (on ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm");
  const root = el("div", { class: "card", style: { padding: "12px" } });
  const sizeBar = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" } });
  const presetBar = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginTop: "8px" } });
  const rowsHost = el("div", { style: { marginTop: "10px" } });
  const tableHost = el("div", { style: { marginTop: "10px" } });
  const panel = el("div", { style: { marginTop: "10px", padding: "10px 12px", background: COLORS.surface2, borderRadius: "8px" } });
  root.append(sizeBar, presetBar, rowsHost, tableHost, panel);

  const bitsOf = (v) => v.toString(2).padStart(n, "0");

  function paintBars() {
    sizeBar.replaceChildren(
      el("span", { class: "small", text: "Số bit:" }),
      ...[4, 5].map((k) =>
        el("button", { type: "button", class: btnClass(n === k), text: k + " bit", onclick: () => apply(k, A % 2 ** k, B % 2 ** k) }),
      ),
    );
    presetBar.replaceChildren(
      el("span", { class: "small", text: "Phép cộng mẫu:" }),
      ...PRESETS.map((s) =>
        el("button", { type: "button", class: "btn btn-outline btn-sm", text: s.label, onclick: () => apply(s.n, s.a, s.b) }),
      ),
    );
  }

  function buildRows() {
    const rowX = bitRow({ n, value: A, labels: "X", onChange: (v) => { A = v; recompute(); } });
    const rowY = bitRow({ n, value: B, labels: "Y", onChange: (v) => { B = v; recompute(); } });
    rowsHost.replaceChildren(
      el("div", { class: "small text-2", text: "Số X (bấm từng bit để đổi 0 / 1):" }),
      rowX,
      el("div", { class: "small text-2", style: { marginTop: "8px" }, text: "Số Y:" }),
      rowY,
      el("div", { class: "small text-3", style: { marginTop: "6px" }, text: "Đổi bất kỳ bit nào thì phép tính được làm lại từ đầu." }),
    );
  }

  function apply(newN, a, b2) {
    n = newN; A = a; B = b2;
    paintBars();
    buildRows();
    recompute();
  }

  function recompute() {
    shown = 0; pickS = null; pickC = null; feedback = "";
    const ops = [bitsOf(A), bitsOf(B)];
    res = addSteps(ops, n);
    const t = addTable(ops, n, { onStep: (k) => { shown = k; updatePanel(); } });
    table = t;
    t.lastElementChild.style.display = "none"; // we drive the steps ourselves (predict first)
    tableHost.replaceChildren(t);
    showPrompt(t);
    updatePanel();
  }

  // At step 0 the table says "press Next"; replace it with our own prompt.
  function showPrompt(t) {
    if (t && shown === 0) t.children[1].innerHTML = "Hãy đoán cột 0 ở khung bên dưới. Kết quả và lời giải thích sẽ hiện ra ở đây.";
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

    if (shown >= n) {
      const sum = A + B;
      const full = (res.cout ? "1 " : "") + res.bitsN;
      panel.append(
        el("div", { html: `<strong>Xong!</strong> X = ${A}, Y = ${B}, X + Y = ${sum}. Kết quả: <span class="mono">${full}</span>₂.` }),
        res.cout
          ? el("div", { class: "alert alert-warning", style: { marginTop: "8px" }, html: `<strong>Tràn không dấu:</strong> nhớ cuối C = 1 vì ${sum} lớn hơn ${2 ** n - 1}. ${n} bit chỉ cho ${parseInt(res.bitsN, 2)} (sai); cần ${n + 1} bit để có ${sum}.` })
          : el("div", { class: "alert alert-info", style: { marginTop: "8px" }, html: `<strong>Không tràn:</strong> nhớ cuối C = 0 và ${sum} ≤ ${2 ** n - 1}, nên ${n} bit là đủ.` }),
        el("button", { type: "button", class: "btn btn-outline btn-sm", style: { marginTop: "8px" }, text: "Làm lại", onclick: recompute }),
      );
      return;
    }

    const c = res.cols[shown];
    const parts = c.digits.map(String);
    if (c.carryIn) parts.push("1 (nhớ vào)");
    panel.append(
      el("div", { html: `<strong>Cột ${shown}:</strong> <span class="mono">${parts.join(" + ")}</span> = ?` }),
      el("div", { style: { marginTop: "8px" } }, [
        choice("Ghi", pickS, (v) => { pickS = v; }),
        choice("Nhớ ra", pickC, (v) => { pickC = v; }),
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
    pickS = null; pickC = null; feedback = msg;
    table.api.next();
  }

  function check() {
    const c = res.cols[shown];
    if (pickS === null || pickC === null) {
      feedback = "Hãy chọn cả “Ghi” và “Nhớ ra” trước khi kiểm tra.";
      updatePanel();
      return;
    }
    if (pickS === Number(c.digit) && pickC === c.carryOut) {
      reveal(`<strong>✔ Đúng rồi!</strong> Cột ${shown} đã được điền vào bảng.`);
    } else {
      feedback = `<strong>✘ Chưa khớp.</strong> Gợi ý: cột này có <b>${c.total}</b> bit 1 (tính cả số nhớ vào). Viết ${c.total} dưới dạng nhị phân: bit cuối là “ghi”, phần còn lại là “nhớ ra”. Thử lại nhé.`;
      updatePanel();
    }
  }

  paintBars();
  buildRows();
  recompute();
  return root;
}

// Warning card for the "Lỗi thường gặp" section.
function pitfall(title, html) {
  return el("div", { class: "card card-soft-peach" }, [
    el("h3", { text: title, style: { marginTop: 0 } }),
    el("p", { html }),
  ]);
}
