// Lesson 61: Thiết kế mạch đếm xuống dùng FF T (C8-L2).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, ov, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { kmapView } from "../utils/kmap-view.js";
import { buildStateTable, deriveEquations, sequenceUp, sequenceDown, simulateAll, findLockouts, designBoard } from "../utils/counter-design.js";
import { stateStr } from "../utils/counter-sim.js";

const Qn = "Qₙ";
const Qn1 = "Qₙ₊₁";
// Q̄i written with an overline on the variable.
const nq = (i) => ov("Q" + i);

export default {
  id: "counter-design-t-down",
  order: 61,
  title: "Thiết kế mạch đếm xuống dùng FF T",
  subtitle: "Lặp lại quy trình thiết kế và phát hiện tính đối xứng giữa đếm lên và đếm xuống.",
  objective:
    "Tự thực hiện đủ 6 bước thiết kế cho mạch đếm xuống 3 bit và 4 bit dùng FF T; thu được T0 = 1, T1 = Q̄0, T2 = Q̄1Q̄0, T3 = Q̄2Q̄1Q̄0; so sánh với mạch đếm lên và giải thích sự đối xứng.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      p("Sau bài này, bạn có thể:"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>thực hiện</strong> đủ 6 bước thiết kế mạch đếm đồng bộ cho trình tự <em>đếm xuống</em> (3 bit rồi 4 bit) dùng FF T;" }),
        el("li", { html: "<strong>lập</strong> bảng trạng thái theo thứ tự 7 … 0 (hoặc 15 … 0) và <strong>đặt đúng</strong> giá trị vào bìa Karnaugh theo số ô của trạng thái hiện tại;" }),
        el("li", { html: "<strong>thu được</strong> " + "T0 = 1, T1 = " + nq(0) + ", T2 = " + nq(1) + nq(0) + ", T3 = " + nq(2) + nq(1) + nq(0) + ";" }),
        el("li", { html: "<strong>so sánh</strong> với mạch đếm lên và <strong>giải thích</strong> vì sao hai phương trình đối xứng với nhau." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại quy trình 6 bước ở bài 60 (mạch đếm lên), bảng kích thích FF T ở bài 50 (T = " + Qn + " ⊕ " + Qn1 + ") và mạch đếm xuống đồng bộ đã phân tích ở bài 57. Lần này ta không phân tích mạch cho sẵn mà tự tìm ra nó.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: đảo chiều thì phương trình đổi thế nào?",
      p("Ở bài trước, bạn đã thiết kế mạch đếm lên và thu được T1 = Q0, T2 = Q1Q0, T3 = Q2Q1Q0. Câu hỏi của bài này nghe có vẻ đơn giản: <strong>nếu chỉ đổi chiều đếm thành 15, 14, 13, …, 0 thì phương trình thay đổi ra sao?</strong>"),
      p("Có thể bạn nghĩ là phải làm lại hoàn toàn. Cũng có thể bạn đoán chỉ cần “đảo” đâu đó một chút. Cách tốt nhất để học là <strong>đoán trước, rồi kiểm chứng</strong>. Hãy chọn dự đoán của bạn cho T1 của mạch đếm xuống:"),
      predictCard(),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Ví von và chỗ khác thực tế: " }),
        el("span", { html: "đếm xuống giống chạy băng đĩa ngược chiều: cùng một cuộn băng nhưng quay ngược. Khác thực tế ở chỗ mạch đếm xuống <em>không</em> lưu “băng” nào để quay ngược; nó chỉ là một mạch tổ hợp mới nhìn các Q hiện tại để quyết định FF nào lật. Vì vậy ta phải tự tìm cổng nối vào T bằng quy trình thiết kế, không thể “chạy ngược” mạch đếm lên." }),
      ]),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: cùng quy trình, hai điểm cần để ý",
      el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
        el("strong", { text: "Nhớ lại (bài 49, 50 và 60): " }),
        el("span", { html: `${Qn} là trạng thái của FF <em>trước</em> cạnh CK, ${Qn1} là trạng thái <em>sau</em> cạnh CK. Với FF T: T = 1 thì lật, T = 0 thì giữ. Vì vậy cột T chỉ cần hỏi “bit này có đổi không?”, tức <span class='mono'>T = ${Qn} ⊕ ${Qn1}</span>. Bài 60 đã áp dụng điều này cho từng bit của mạch đếm lên.` }),
      ]),
      p("<strong>Quy trình 6 bước</strong> không đổi, dù đếm lên hay đếm xuống:"),
      el("ol", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Số FF</strong>: n nhỏ nhất thỏa 2<sup>n</sup> ≥ số trạng thái. Mạch đồng bộ nên CK nối chung cho mọi FF." }),
        el("li", { html: "<strong>Trình tự đếm</strong>: liệt kê các trạng thái theo thứ tự đếm." }),
        el("li", { html: `<strong>Bảng trạng thái</strong>: mỗi hàng là một trạng thái hiện tại ${Qn} và trạng thái kế ${Qn1} của nó.` }),
        el("li", { html: "<strong>Cột ngõ vào FF</strong>: điền T cho từng bit bằng bảng kích thích." }),
        el("li", { html: "<strong>Bìa Karnaugh</strong>: rút gọn từng ngõ vào thành một phương trình (gọi là <strong>phương trình ngõ vào</strong>)." }),
        el("li", { html: "<strong>Vẽ mạch và kiểm tra</strong>: mô phỏng lại trình tự." }),
      ]),
      exampleCard("Ví dụ minh hoạ 1: chạy trọn 6 bước cho mạch đếm xuống 2 bit", {
        given: "Thiết kế mạch đếm xuống 2 bit (3, 2, 1, 0) dùng FF T. Hãy tự điền cột T cho từng hàng và rút gọn T1, T0 trước khi mở đáp án; rồi so với mạch đếm lên 2 bit (T1 = Q0, T0 = 1).",
        steps: [
          ["<strong>Số FF</strong>: 4 trạng thái, 2<sup>2</sup> = 4 nên cần 2 FF (FF1, FF0), CK nối chung.", "n nhỏ nhất thỏa 2<sup>n</sup> ≥ số trạng thái; CK chung để mọi FF đổi cùng một cạnh."],
          ["<strong>Trình tự</strong>: 3 → 2 → 1 → 0 → (về 3), tức 11 → 10 → 01 → 00 → 11.", "Đếm xuống là trừ 1; sau 0 quay lại số lớn nhất vì mạch chỉ có 2 bit."],
          [`<strong>Bảng trạng thái</strong>: ${Qn1} là ${Qn} trừ 1 (hàng 00 quay vòng sang 11).`, "Mỗi hàng chỉ cần biết trạng thái kế của nó."],
          ["<strong>Cột T</strong> (T = " + Qn + " ⊕ " + Qn1 + ", bit đổi thì 1): 11 → 10 cho T1T0 = <span class='mono'>01</span>; 10 → 01 cho <span class='mono'>11</span>; 01 → 00 cho <span class='mono'>01</span>; 00 → 11 cho <span class='mono'>11</span>.", "Bảng kích thích FF T: T = 1 khi Q đổi, T = 0 khi Q giữ."],
          ["<strong>Rút gọn</strong>: T0 = 1 ở cả 4 ô nên T0 = 1. T1 = 1 ở ô 0 và 2 (Q0 = 0) nên T1 = " + nq(0) + ".", "Hai ô 0 và 2 chỉ khác Q1 nên Q1 bị loại; ô K đánh theo giá trị trạng thái hiện tại."],
          ["<strong>Kiểm tra</strong>: từ 11: T1 = " + nq(0) + " = 0, T0 = 1 nên chỉ Q0 lật, ra 10; từ 10: T1 = 1, T0 = 1 nên ra 01; từ 01: T1 = 0 nên ra 00; từ 00: T1 = 1, T0 = 1 nên ra 11.", "FF T lật khi T = 1 và giữ khi T = 0; chạy hết 4 trạng thái để bắt cả hàng quay vòng."],
        ],
        result: "T0 = 1, T1 = " + nq(0) + ". Khác mạch đếm lên 2 bit (T1 = Q0): T1 của đếm xuống bằng 1 ở ô 0, 2 còn đếm lên bằng 1 ở ô 1, 3.",
        check: "Chuỗi mô phỏng của mạch vừa thiết kế: 3 → 2 → 1 → 0 → 3 (khớp bảng trạng thái, mọi hàng đều đúng).",
        mistake: "Dùng T1 = Q0 (phương trình đếm lên): từ 11, T1 = 1 và T0 = 1 nên cả hai bit lật, ra 00 (đếm lên quay vòng) chứ không phải 10.",
        extra: tTable(2, sequenceDown(2)),
      }),
      p("Chỉ có bước 2 và bước 3 là khác khi đổi chiều đếm: trình tự đi từ lớn xuống nhỏ. Bài này không có khái niệm mới, nhưng có hai điểm rất dễ làm sai."),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("h3", { text: "Điểm 1: bảng viết từ trên xuống 7, 6, …, 0", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "Hàng đầu của bảng ứng với trạng thái 7 (<span class='mono'>111</span>), hàng cuối ứng với trạng thái 0. Nhưng <strong>ô của bìa Karnaugh luôn đánh số theo giá trị của trạng thái hiện tại</strong>. Hàng đầu của bảng phải đặt vào <strong>ô 7</strong>, không phải ô 0." }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "Lý do: ô số k của bìa K đại diện cho tổ hợp Q2Q1Q0 = k, và T là hàm của tổ hợp đó. Thứ tự các hàng trong bảng chỉ là cách ta liệt kê." }),
        ]),
        el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
          el("h3", { text: "Điểm 2: hàng quay vòng", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "Sau trạng thái 0, mạch đếm xuống quay lại trạng thái <strong>cao nhất</strong> (7 với 3 bit, 15 với 4 bit), vì mạch chỉ có n bit và không có số âm. Hàng <span class='mono'>000 → 111</span> làm đổi mọi bit nên có T = 1 ở mọi cột." }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "Chú ý: đến cuối bài ta sẽ nhìn lại cả bảng để thấy một quy luật chung." }),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 2: đặt cột T2 của bảng đếm xuống 3 bit vào bìa K", {
        given: "Bảng đếm xuống 3 bit viết từ trên xuống (7 … 0), cột T2 như dưới đây. Hãy cho biết ô nào của bìa K bằng 1 và rút ra T2.",
        table: t2ColumnTable(),
        steps: [
          ["Tìm các hàng có T2 = 1: hàng thứ 4 (hiện tại 100) và hàng thứ 8 (hiện tại 000).", "Chỉ hai hàng này có Q2 đổi; hàng thứ 8 là hàng quay vòng 000 → 111."],
          ["Đổi giá trị hiện tại sang số ô: 100 là ô 4, 000 là ô 0.", "Ô K đánh theo giá trị Q2Q1Q0 hiện tại, không theo vị trí hàng."],
          ["Điền 1 vào ô 0 và 4, các ô còn lại bằng 0. Hai ô đều có Q1Q0 = 00 nên gom thành một nhóm đôi.", "Trong nhóm, Q2 lúc 0 lúc 1 nên bị loại khỏi tích; Q1 và Q0 đều bằng 0."],
        ],
        result: "T2 = " + nq(1) + nq(0) + " (T2 = 1 ở ô 0 và 4).",
        check: "Duyệt cả 8 trạng thái: " + nq(1) + nq(0) + " = 1 đúng ở 000 và 100, khớp cột T2 của bảng; mô phỏng mạch ở 100 cho T2T1T0 = 111 nên 100 → 011 như bảng.",
        mistake: "Đặt theo thứ tự hàng (hàng 4 vào ô 3, hàng 8 vào ô 7): được ô 3 và 7, tức Q1Q0 = 11, ra T2 = Q1Q0, chính là phương trình của mạch đếm lên.",
      }),
      el("div", { class: "alert alert-success", style: { marginTop: "10px" } }, [
        el("strong", { text: "Tóm ý: " }),
        el("span", { text: "quy trình giữ nguyên; chỉ trình tự đếm đổi thành 7 … 0 (hoặc 15 … 0); và ô bìa K luôn đánh theo giá trị trạng thái hiện tại." }),
      ]),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const seq3 = sequenceDown(3);
  const eq3 = deriveEquations(buildStateTable(seq3, 3, "T"), 3, "T");
  const seq4 = sequenceDown(4);
  const eq4 = deriveEquations(buildStateTable(seq4, 4, "T"), 4, "T");
  const sim3 = simChain(eq3, 3, 7);

  container.appendChild(
    section(
      "Ví dụ từng bước",
      el("h3", { text: "Ví dụ 1: đếm xuống 3 bit (7, 6, …, 0)" }),
      p("Ta bắt đầu với 3 bit để bìa K chỉ có 8 ô."),
      el("ol", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Số FF</strong>: trình tự có 8 trạng thái, 2<sup>3</sup> = 8 nên cần <strong>3 FF</strong> (FF2, FF1, FF0), CK nối chung." }),
        el("li", { html: "<strong>Trình tự</strong>: 7 → 6 → 5 → 4 → 3 → 2 → 1 → 0 → (về 7)." }),
        el("li", { html: `<strong>Bảng trạng thái</strong>: ${Qn1} của mỗi hàng là số nhỏ hơn 1; riêng hàng 000 quay vòng sang 111 (xem điểm 2 ở trên).` }),
        el("li", { html: "<strong>Cột T</strong>: với mỗi bit, so cột “hiện tại” và “kế”. Bit đổi thì T = 1, bit giữ thì T = 0." }),
      ]),
      tTable(3, seq3),
      el("div", { class: "card", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Cách điền hai hàng (đọc chậm từng bit)" }),
        el("ul", { style: { lineHeight: "1.8", marginBottom: 0 } }, [
          el("li", { html: "<span class='mono'>100 → 011</span>: Q2 đi 1 → 0 (đổi) nên T2 = 1; Q1 đi 0 → 1 (đổi) nên T1 = 1; Q0 đi 0 → 1 (đổi) nên T0 = 1. Hàng này là <strong>111</strong>. Đây là lần “mượn” lan lên: 4 − 1 = 3 làm đổi cả ba bit." }),
          el("li", { html: "<span class='mono'>101 → 100</span>: chỉ Q0 đi 1 → 0, hai bit trên giữ nguyên. Hàng này là <strong>001</strong>. Trừ 1 từ số lẻ chỉ ảnh hưởng bit thấp nhất." }),
        ]),
      ]),
      p("<strong>Bước 5: bìa Karnaugh.</strong> Mỗi cột T là một hàm của Q2Q1Q0. Ta đặt giá trị vào ô có số bằng <em>trạng thái hiện tại</em> (nhắc lại điểm 1), rồi gom các ô 1."),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>T0</strong> bằng 1 ở cả 8 ô nên <strong>T0 = 1</strong>: bit thấp nhất đổi ở mọi xung." }),
        el("li", { html: "<strong>T1</strong> bằng 1 ở các ô 0, 2, 4, 6, tức các ô có Q0 = 0. Bốn ô này thành một nhóm. Trong nhóm, Q2 và Q1 lúc 0 lúc 1 nên bị loại khỏi tích, chỉ còn Q0 = 0. Vậy <strong>T1 = " + nq(0) + "</strong>." }),
        el("li", { html: "<strong>T2</strong> bằng 1 ở hai ô 0 và 4, tức Q1Q0 = 00 (Q2 thì lúc 0 lúc 1). Vậy <strong>T2 = " + nq(1) + nq(0) + "</strong>." }),
      ]),
      el("div", { style: { display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center" } }, [
        el("div", { class: "card", style: { padding: "8px" } }, [kmapOf(eq3, "T1", 3, "T1")]),
        el("div", { class: "card", style: { padding: "8px" } }, [kmapOf(eq3, "T2", 3, "T2")]),
      ]),
      p("<strong>Bước 6: kiểm tra.</strong> Đặt phương trình vào mô phỏng và cho chạy từ 7. Ta kiểm một trạng thái bằng tay trước: ở <span class='mono'>100</span>, T2 = " + nq(1) + nq(0) + " = 1·1 = 1, T1 = " + nq(0) + " = 1, T0 = 1, nên cả ba FF lật và <span class='mono'>100 → 011</span>. Đúng với bảng. Chuỗi mô phỏng đầy đủ:"),
      el("div", { class: "card mono", style: { padding: "12px", overflowX: "auto", whiteSpace: "nowrap" }, html: sim3 }),
      el("div", { class: "alert alert-success", style: { marginTop: "10px" } }, [
        el("strong", { text: "So với dự đoán ở mục 2: " }),
        el("span", { html: "kết quả là <strong>T1 = " + nq(0) + "</strong>, không phải Q0. Hàng nào Q0 = 0 thì lần trừ 1 kế tiếp phải “mượn” từ bit cao hơn nên Q1 đổi; đó là lý do FF1 lật khi Q0 = 0 chứ không phải khi Q0 = 1." }),
      ]),
      revealTry(
        "Tự thử (biến thể)",
        "Trong mạch đếm xuống 3 bit, hãy điền T2T1T0 cho hàng <span class='mono'>010 → 001</span> bằng cách hỏi từng bit “có đổi không?”, rồi kiểm tra bằng T2 = " + nq(1) + nq(0) + ", T1 = " + nq(0) + ", T0 = 1.",
        "Q2: 0 → 0 giữ, T2 = 0. Q1: 1 → 0 đổi, T1 = 1. Q0: 0 → 1 đổi, T0 = 1. Hàng là <strong>011</strong>. Kiểm bằng phương trình: Q1 = 1 nên T2 = " + nq(1) + nq(0) + " = 0; Q0 = 0 nên T1 = 1; T0 = 1. Cùng kết quả 011.",
      ),

      el("h3", { text: "Ví dụ 2: đếm xuống 4 bit (15, 14, …, 0)", style: { marginTop: "20px" } }),
      p("Làm lại với 4 FF (Q3Q2Q1Q0). Bước 1 và 2: 16 trạng thái nên cần 4 FF, trình tự 15 → 14 → … → 0 → (về 15). Bước 3 và 4: cùng cách hỏi “bit có đổi không?” cho mỗi hàng. Bảng có 16 hàng nên cuộn được:"),
      tTable(4, seq4, { maxHeight: "340px" }),
      el("div", { class: "card", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Cách điền một hàng khó: " }),
        el("span", { html: "<span class='mono'>1100 → 1011</span> (12 → 11). Q3: 1 → 1 giữ, T3 = 0. Q2: 1 → 0 đổi, T2 = 1. Q1: 0 → 1 đổi, T1 = 1. Q0: 0 → 1 đổi, T0 = 1. Hàng này là <strong>0111</strong>. Phép trừ 1100 − 1 phải “mượn” qua hai bit 0 (Q1 và Q0) để lấy từ bit 1 gần nhất là Q2, nên ba bit thấp đều đổi." }),
      ]),
      p("<strong>Bước 5: bìa Karnaugh 4 biến</strong> (hàng Q3Q2, cột Q1Q0, thứ tự Gray 00, 01, 11, 10). Số nhỏ ở góc mỗi ô là số ô, bằng giá trị trạng thái hiện tại. Tìm các ô 1 trước, rồi gom nhóm."),
      el("div", { style: { display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center" } }, [
        el("div", { class: "card", style: { padding: "8px" } }, [kmapOf(eq4, "T1", 4, "T1", 44)]),
        el("div", { class: "card", style: { padding: "8px" } }, [kmapOf(eq4, "T2", 4, "T2", 44)]),
        el("div", { class: "card", style: { padding: "8px" } }, [kmapOf(eq4, "T3", 4, "T3", 44)]),
      ]),
      el("ul", { style: { lineHeight: "1.8", marginTop: "10px" } }, [
        el("li", { html: "<strong>T1</strong> bằng 1 ở mọi ô có Q0 = 0 (tám ô chẵn) nên <strong>T1 = " + nq(0) + "</strong>." }),
        el("li", { html: "<strong>T2</strong> bằng 1 ở các ô 0, 4, 8, 12, tức Q1Q0 = 00 (cả cột đầu tiên của bìa) nên <strong>T2 = " + nq(1) + nq(0) + "</strong>." }),
        el("li", { html: "<strong>T3</strong> bằng 1 chỉ ở hai ô 0 và 8, tức Q2Q1Q0 = 000. Hai ô này nằm ở hàng đầu và hàng cuối của bìa. Chúng vẫn kề nhau vì bìa K “cuộn tròn”: mép trên nối với mép dưới. Nhóm đôi này loại Q3 nên <strong>T3 = " + nq(2) + nq(1) + nq(0) + "</strong>." }),
        el("li", { html: "<strong>T0 = 1</strong> (bằng 1 ở cả 16 ô)." }),
      ]),
      p("<strong>Bước 6</strong>: mô phỏng (chuỗi 15 → 0 → 15):"),
      el("div", { class: "card mono", style: { padding: "12px", overflowX: "auto", whiteSpace: "nowrap" }, html: simChain(eq4, 4, 15) }),

      el("h3", { text: "So sánh với mạch đếm lên", style: { marginTop: "20px" } }),
      compareTable(),
      p("Nhìn hai cột: phương trình đếm xuống giống phương trình đếm lên, chỉ khác là mỗi Q được thay bằng " + ov("Q") + " (Q có gạch trên). Vì sao lại như vậy? Ta sẽ giải thích ở mục sau."),
      exampleCard("Ví dụ minh hoạ 3: cùng một trạng thái 0101, hai phương trình cho hai kết quả", {
        given: "Mạch 4 bit đang ở Q3Q2Q1Q0 = <span class='mono'>0101</span> (5). Tính T3T2T1T0 và trạng thái kế khi mạch đếm lên rồi khi mạch đếm xuống, bằng cách thay vào các phương trình ở bảng so sánh.",
        steps: [
          ["Đếm lên: Q0 = 1, Q1 = 0, Q2 = 1. T1 = Q0 = 1; T2 = Q1Q0 = 0·1 = 0; T3 = Q2Q1Q0 = 1·0·1 = 0; T0 = 1. Vậy T3T2T1T0 = <span class='mono'>0011</span>.", "Phương trình đếm lên lấy từ bảng so sánh, thay giá trị Q hiện tại."],
          ["Đếm xuống: T1 = " + nq(0) + " = 0; T2 = " + nq(1) + nq(0) + " = 1·0 = 0; T3 = " + nq(2) + nq(1) + nq(0) + " = 0·1·0 = 0; T0 = 1. Vậy T3T2T1T0 = <span class='mono'>0001</span>.", "Phương trình đếm xuống: Q thay bằng " + ov("Q") + "; Q0 = 1 nên " + nq(0) + " = 0."],
          ["Lật các bit có T = 1: đếm lên 0101 ⊕ 0011 = <span class='mono'>0110</span> (6); đếm xuống 0101 ⊕ 0001 = <span class='mono'>0100</span> (4).", "FF T lật khi T = 1, nên trạng thái kế là Q xor T."],
        ],
        result: "Đếm lên 5 → 6; đếm xuống 5 → 4.",
        check: "Khớp bảng trạng thái: 5 + 1 = 6 và 5 − 1 = 4. Bảng đếm xuống ở trên cũng có hàng 0101 → 0100 với T = 0001.",
        mistake: "Dùng phương trình đếm lên cho mạch đếm xuống: T = 0011 làm 0101 thành 0110 (6) thay vì 0100 (4).",
      }),
      revealTry(
        "Tự thử (biến thể)",
        "Trong mạch đếm xuống 4 bit, hãy điền T3T2T1T0 cho hàng <span class='mono'>1010 → 1001</span> (10 → 9) bằng cách hỏi từng bit “có đổi không?”. Sau đó kiểm tra bằng phương trình: thay Q3Q2Q1Q0 = 1010 vào T1, T2, T3 có ra cùng kết quả không?",
        "Q3: 1 → 1 giữ, T3 = 0. Q2: 0 → 0 giữ, T2 = 0. Q1: 1 → 0 đổi, T1 = 1. Q0: 0 → 1 đổi, T0 = 1. Hàng là <strong>0011</strong>. Kiểm bằng phương trình: Q0 = 0 nên T1 = " + nq(0) + " = 1; Q1 = 1 nên T2 = " + nq(1) + nq(0) + " = 0; Q1 = 1 nên T3 = " + nq(2) + nq(1) + nq(0) + " = 0; T0 = 1. Cùng kết quả 0011.",
      ),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  const eqUp3 = deriveEquations(buildStateTable(sequenceUp(3), 3, "T"), 3, "T");
  container.appendChild(
    section(
      "Vì sao đối xứng? Ví dụ thực tế và bàn thiết kế",
      el("h3", { text: "Giải thích sự đối xứng" }),
      p("Hãy thử một phép “đổi góc nhìn”: thay vì nhìn Q, ta nhìn <strong>" + ov("Q") + "</strong> (phần bù từng bit của Q: bit 0 thành 1 và bit 1 thành 0). Bảng dưới liệt kê Q của mạch đếm xuống 3 bit cùng " + ov("Q") + " của nó:"),
      complementTable(),
      el("ol", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "Khi Q đếm xuống 7, 6, 5, …, 0 thì " + ov("Q") + " nhận các giá trị 0, 1, 2, …, 7. Lý do: bù từng bit của một số 3 bit cho ra <span class='mono'>7 − số đó</span>, và 7 − 7 = 0, 7 − 6 = 1, …" }),
        el("li", { html: "Vậy <strong>" + ov("Q") + " đang đếm lên</strong>." }),
        el("li", { html: "Một bit của Q lật đúng lúc bit tương ứng của " + ov("Q") + " lật (nếu Q đổi từ 0 sang 1 thì " + ov("Q") + " đổi từ 1 sang 0, và ngược lại)." }),
        el("li", { html: "Với FF T, điều duy nhất cần biết là “bit có lật không”. Điều kiện lật trong mạch đếm lên, viết theo Q (T2 = Q1Q0), cũng đúng cho " + ov("Q") + " đang đếm lên. Viết điều kiện đó theo " + ov("Q") + " ta được T2 = " + nq(1) + nq(0) + "." }),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "6px" } }, [
        el("strong", { text: "Đọc theo ngôn ngữ thường: " }),
        el("span", { html: "đếm lên, một bit lật khi <em>mọi bit thấp hơn đều là 1</em> (sắp có nhớ). Đếm xuống, một bit lật khi <em>mọi bit thấp hơn đều là 0</em> (sắp phải mượn). “Đều là 1” biến thành “đều là 0” khi đổi Q thành " + ov("Q") + "." }),
      ]),
      exampleCard("Ví dụ minh hoạ 4: lật chuỗi bit qua " + ov("Q") + " ở trạng thái 0100", {
        given: "Mạch đếm xuống 4 bit đang ở Q3Q2Q1Q0 = <span class='mono'>0100</span> (4). Dùng ý " + ov("Q") + " đang đếm lên để tìm T3T2T1T0 mà không lập bảng.",
        steps: [
          ["Bù từng bit: " + ov("Q") + " = <span class='mono'>1011</span> (11 = 15 − 4).", "Bù từng bit của số 4 bit cho ra 15 trừ số đó."],
          ["Một xung CK làm Q xuống 3 (<span class='mono'>0011</span>), nên " + ov("Q") + " lên 12 (<span class='mono'>1100</span>), tức cộng 1: 1011 + 1 = 1100.", "Khi Q đếm xuống thì " + ov("Q") + " đếm lên."],
          ["Cộng 1 vào 1011: bit 0 lật (1 → 0) và nhớ sang bit 1; bit 1 lật (1 → 0) và nhớ sang bit 2; bit 2 lật (0 → 1) và hết nhớ; bit 3 giữ.", "Cộng 1 chỉ lật các bit thấp liên tiếp là 1 cùng bit 0 đầu tiên bên trên chúng."],
          ["Viết điều kiện lật theo " + ov("Q") + ": T1 = " + nq(0) + " = 1; T2 = " + nq(1) + nq(0) + " = 1·1 = 1; T3 = " + nq(2) + nq(1) + nq(0) + " = 0·1·1 = 0; T0 = 1.", "Cùng điều kiện lật của mạch đếm lên, chỉ đổi Q thành " + ov("Q") + "."],
        ],
        result: "T3T2T1T0 = <span class='mono'>0111</span>.",
        check: "Đối chiếu bảng đếm xuống: hàng 0100 → 0011 có T = 0100 ⊕ 0011 = 0111 ✔.",
        mistake: "Thay vì " + ov("Q") + " dùng Q: T2 = Q1Q0 = 0 và T1 = Q0 = 0 cho T = 0001, nghĩa là 0100 → 0101 (đếm lên).",
      }),
      p("Bìa Karnaugh của T2 cũng cho thấy điều này. Ô 3 và 7 (đếm lên) và ô 0 và 4 (đếm xuống) cùng là một nhóm đôi; ô k của bìa bên trái “phản chiếu” thành ô 7 − k của bìa bên phải:"),
      el("div", { style: { display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center" } }, [
        el("div", { class: "card", style: { padding: "8px" } }, [kmapOf(eqUp3, "T2", 3, "T2 đếm lên")]),
        el("div", { class: "card", style: { padding: "8px" } }, [kmapOf(eq3, "T2", 3, "T2 đếm xuống")]),
      ]),

      el("div", { class: "card", style: { padding: "14px", marginTop: "14px", borderLeft: `4px solid ${COLORS.mintDeep}` } }, [
        el("h3", { text: "Ví dụ thực tế: bộ định thời đếm xuống trong vi điều khiển", style: { marginTop: 0 } }),
        el("p", { html: "Nhiều vi điều khiển có khối <strong>bộ định thời</strong> (timer) hoạt động ở chế độ đếm xuống: chương trình nạp một số vào thanh ghi đếm, mỗi xung CK làm số giảm 1, và khi số về 0 khối này báo cho CPU (gọi là ngắt). Đây chính là một mạch đếm xuống đồng bộ, vì mọi bit của thanh ghi lấy chung một xung CK." }),
        el("p", { html: "Số nhỏ để kiểm tra: dùng 4 bit, nạp <span class='mono'>1001</span> (9), xung CK chu kỳ 1 ms. Sau 9 xung (9 ms) thanh ghi về <span class='mono'>0000</span> và phát tín hiệu báo. Muốn đợi 5 ms thì nạp 5." }),
        el("p", { html: "<strong>Nếu bit đổi không cùng lúc (mạch không đồng bộ)?</strong> Trong khoảnh khắc chuyển trạng thái, các bit đổi lần lượt nên thanh ghi có thể hiện những số trung gian sai, và mạch phát hiện “về 0” có thể báo nhầm. Mạch đồng bộ thiết kế bằng quy trình ở bài này đổi mọi bit tại cùng một cạnh CK." }),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Hãy thử:</strong> trong bàn thiết kế bên dưới, tự đếm xem từ 5 xuống 0 qua mấy hàng của bảng trạng thái. Hàng nào có T = 1 ở cả ba cột?" }),
      ]),

      el("h3", { text: "Bàn thiết kế mạch đếm xuống", style: { marginTop: "18px" } }),
      p("Làm theo 6 bước. Chọn dự đoán cho T1 và T2 trước, sau đó điền cột T bằng cách bấm các ô (mỗi lần bấm xoay vòng ? → 0 → 1 → ?) rồi bấm <em>Kiểm tra</em>. Nút <em>Gợi ý</em> chỉ ra một ô sai; nếu bí, bấm <em>Điền sẵn</em>. Bước 5 vẽ bìa Karnaugh theo số ô trạng thái hiện tại; bước 6 mô phỏng để bạn thấy mạch có thực sự đếm xuống không."),
      boardTabs(),
    ),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        mistakeCard("❶ Đặt giá trị theo thứ tự hàng của bảng", "Bảng đếm xuống bắt đầu từ trạng thái 7 (hoặc 15), nhưng hàng đầu <strong>không</strong> được đặt vào ô 0. Ô bìa K luôn đánh số theo giá trị trạng thái hiện tại. <em>Cách tránh:</em> ghi thêm một cột “ô K” bên cạnh bảng, như bảng ở mục 4."),
        mistakeCard("❷ Viết T2 = " + ov("Q1Q0") + " thay cho " + nq(1) + nq(0), "Hai biểu thức này khác nhau. " + nq(1) + nq(0) + " bằng 1 khi Q1 = 0 <em>và</em> Q0 = 0. Còn " + ov("Q1Q0") + " (gạch trên cả tích) chỉ bằng 0 khi Q1 = Q0 = 1; nó vẫn bằng 1 khi Q1Q0 = 01 hoặc 10, những chỗ mà FF2 không được lật. <em>Cách tránh:</em> gạch trên từng biến, rồi kiểm lại bằng một hàng của bảng."),
        mistakeCard("❸ Quên hàng quay vòng 000 → 111", "Sau 0, mạch đếm xuống quay về giá trị lớn nhất. Hàng này có T = 1 ở mọi cột. Nếu bỏ sót, ô 0 của bìa K sai và nhóm T2, T3 bị lệch."),
        mistakeCard("❹ Thấy hai phương trình đối xứng rồi bỏ qua bước kiểm tra", "Quy luật “thay Q bằng " + ov("Q") + "” rất tiện, nhưng chỉ đúng cho đếm xuống <em>đủ 2<sup>n</sup> trạng thái</em>. Với trình tự khác (như mod 10 ở bài kế) phải làm đủ 6 bước. Luôn mô phỏng lại ở bước 6."),
      ]),
    ),
  );

  // ===== 7. Quiz =====
  container.appendChild(
    quizSection("counter-design-t-down", [
      {
        prompt: "Mạch đếm xuống: trạng thái hiện tại <span class='mono'>1100</span>, trạng thái kế <span class='mono'>1011</span>. T3T2T1T0 là?",
        options: [{ label: "0011" }, { label: "0111" }, { label: "1111" }, { label: "0001" }],
        answer: 1,
        hint: "So từng bit: bit nào đổi thì T = 1.",
        explanation: "1100 → 1011: Q3 giữ (T3 = 0), Q2 đổi 1 → 0 (T2 = 1), Q1 đổi 0 → 1 (T1 = 1), Q0 đổi 0 → 1 (T0 = 1). Vậy 0111.",
      },
      {
        prompt: "Ở bìa K của T2 (đếm xuống 4 bit), các ô bằng 1 là?",
        options: [{ label: "3, 7, 11, 15" }, { label: "0, 4, 8, 12" }, { label: "0, 8" }, { label: "0, 2, 4, 6" }],
        answer: 1,
        hint: "T2 = 1 khi Q1 = 0 và Q0 = 0. Những số nào có hai bit thấp bằng 00?",
        explanation: "T2 = " + nq(1) + nq(0) + " bằng 1 khi hai bit thấp là 00: các số 0, 4, 8, 12. (3, 7, 11, 15 là đáp án của mạch đếm lên.)",
      },
      {
        prompt: "Phương trình T3 của mạch đếm xuống 4 bit là?",
        options: [{ label: "Q2Q1Q0" }, { label: nq(2) + nq(1) + nq(0) }, { label: ov("Q2Q1Q0") }, { label: nq(3) }],
        answer: 1,
        hint: "Bit cao nhất chỉ lật khi phải “mượn” từ nó, tức khi ba bit thấp đều bằng 0.",
        explanation: "T3 = 1 chỉ ở ô 0 và 8 (Q2Q1Q0 = 000), nên T3 = " + nq(2) + nq(1) + nq(0) + ". Đáp án Q2Q1Q0 là của mạch đếm lên; " + ov("Q2Q1Q0") + " là biểu thức khác (nó bằng 1 gần như mọi nơi).",
      },
      {
        prompt: "Khi lập bảng đếm xuống theo thứ tự 15 → 0, hàng đầu tiên (trạng thái hiện tại 15) được đặt vào ô số mấy của bìa K?",
        options: [{ label: "0" }, { label: "15" }, { label: "1" }, { label: "Tùy thứ tự hàng trong bảng" }],
        answer: 1,
        hint: "Ô bìa K đại diện cho điều gì: số thứ tự hàng hay giá trị Q3Q2Q1Q0?",
        explanation: "Ô của bìa K đánh theo giá trị trạng thái hiện tại (1111 = 15), không theo vị trí hàng trong bảng. Hàng đầu của bảng đếm xuống là ô 15.",
      },
    ]),
  );

  // ===== 8. Bài tập =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "Điền T3T2T1T0 cho các hàng <span class='mono'>1000</span>, <span class='mono'>0110</span> và <span class='mono'>0001</span> của mạch đếm xuống 4 bit.",
        ["Viết trạng thái kế (trừ 1) của từng hàng, rồi so từng bit."],
        "1000 → 0111: cả bốn bit đổi nên <strong>1111</strong>. 0110 → 0101: chỉ Q1 và Q0 đổi nên <strong>0011</strong>. 0001 → 0000: chỉ Q0 đổi nên <strong>0001</strong>.",
      ),
      exercise(
        "Bài 2 (vừa)",
        "Thiết kế mạch đếm xuống 2 bit dùng FF T và mô tả sơ đồ nối dây.",
        ["Lập bảng 4 hàng: 11 → 10, 10 → 01, 01 → 00, 00 → 11. Điền T1T0.", "Dùng bìa K 2 biến (hoặc nhìn bảng) cho T1."],
        "T0 = 1, T1 = " + nq(0) + ". Sơ đồ: CK nối chung vào cả hai FF; ngõ vào T của FF0 nối mức 1; ngõ vào T của FF1 nối vào " + nq(0) + " (lấy từ Q0 qua một cổng NOT). Dòng tín hiệu: khi Q0 = 0, cổng NOT cho T1 = 1 nên cạnh CK kế lật FF1; khi Q0 = 1, T1 = 0 nên FF1 giữ.",
      ),
      exercise(
        "Bài 3 (vừa)",
        "Không lập lại bảng, hãy viết T4 cho mạch đếm xuống 5 bit.",
        ["Nhìn quy luật: T1 = " + nq(0) + ", T2 = " + nq(1) + nq(0) + ", T3 = " + nq(2) + nq(1) + nq(0) + ". Bit k lật khi nào?"],
        "Bit k lật khi mọi bit thấp hơn đều bằng 0, nên <strong>T4 = " + nq(3) + nq(2) + nq(1) + nq(0) + "</strong>. (Bạn có thể kiểm bằng hàng 10000 → 01111: lúc đó Q3Q2Q1Q0 = 0000 nên T4 = 1.)",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Vì sao phương trình của mạch đếm xuống chính là phương trình của mạch đếm lên với mỗi Q được thay bằng " + ov("Q") + "? Hãy giải thích bằng lời của bạn.",
        [
          "So sánh chuỗi đếm lên của " + ov("Q") + " với chuỗi đếm xuống của Q.",
          "Nếu Q đếm xuống 15, 14, 13, … thì " + ov("Q") + " (bù từng bit) là bao nhiêu?",
        ],
        "Bù từng bit của một số 4 bit cho ra <strong>15 − số đó</strong>. Khi Q đếm xuống 15, 14, 13, … thì " + ov("Q") + " là 0, 1, 2, …, tức " + ov("Q") + " đang <em>đếm lên</em>. FF T chỉ quan tâm “có lật không”. Mỗi bit của Q lật đúng lúc bit tương ứng của " + ov("Q") + " lật. Vậy điều kiện lật của mạch đếm xuống chính là điều kiện lật của mạch đếm lên, viết theo " + ov("Q") + ".",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Quy trình 6 bước <strong>giữ nguyên</strong> với mọi trình tự đếm; chỉ có trình tự (bước 2) và bảng trạng thái (bước 3) thay đổi.",
        "Ô của bìa Karnaugh đánh theo <strong>giá trị trạng thái hiện tại</strong>, không theo thứ tự hàng của bảng.",
        "Đếm xuống: <strong>T0 = 1, T1 = " + nq(0) + ", T2 = " + nq(1) + nq(0) + ", T3 = " + nq(2) + nq(1) + nq(0) + "</strong>. Mỗi Ti là tích các " + ov("Q") + " của các bit thấp hơn.",
        "Đối xứng lên/xuống: lấy phương trình đếm lên rồi thay Q bằng " + ov("Q") + ", vì khi Q đếm xuống thì " + ov("Q") + " đếm lên. Ví dụ thực tế: bộ định thời đếm xuống của vi điều khiển.",
        "Bài kế: khi số trạng thái <strong>không phải lũy thừa của 2</strong> (ví dụ mod 10), các trạng thái thừa được xử lý ra sao và mạch có tự quay về chu trình đếm không?",
      ]),
    ),
  );
}

// ============================================================================
// Local helpers
// ============================================================================

// Prediction chips: the learner records a guess; the lesson refers back to it later.
function predictCard() {
  const options = [
    { key: "a", html: "T1 = Q0 (giống mạch đếm lên)" },
    { key: "b", html: "T1 = " + nq(0) + " (đảo Q0)" },
    { key: "c", html: "T1 = Q1" },
    { key: "d", html: "T1 = 1" },
  ];
  const msg = el("div", { class: "small", style: { marginTop: "8px", color: COLORS.text2 } });
  const host = el("div", { class: "card", style: { padding: "12px" } });
  let chosen = null;
  function draw() {
    clear(host);
    host.appendChild(el("div", { style: { fontWeight: "700", marginBottom: "8px" }, text: "Dự đoán của bạn cho T1 (đếm xuống):" }));
    host.appendChild(
      el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px" } }, options.map((o) =>
        el("button", {
          class: `btn ${chosen === o.key ? "btn-primary" : "btn-outline"} btn-sm`,
          html: o.html,
          onclick: () => { chosen = o.key; draw(); },
        }))),
    );
    const chosenOpt = options.find((o) => o.key === chosen);
    msg.innerHTML = chosenOpt
      ? `Đã ghi nhận: <strong>${chosenOpt.html}</strong>. Chưa có đáp án ngay: bạn sẽ so sánh với kết quả bìa Karnaugh ở Ví dụ 1 (mục 4).`
      : "Chọn một phương án (không có phạt nếu đoán sai).";
    host.appendChild(msg);
  }
  draw();
  return host;
}

// Worked-example card: Đề -> steps with the reason each is valid -> answer hidden in <details>.
function exampleCard(title, { given, table, steps, result, check, mistake, extra }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html: "<strong>Đề:</strong> " + given }),
    ...(table ? [table] : []),
    el("div", { style: { overflowX: "auto" } }, [
      el("ol", { style: { lineHeight: "1.7", paddingLeft: "20px" } }, steps.map(([a, b]) =>
        el("li", { html: a + "<br><span class='small text-3'>Vì sao hợp lệ: " + b + "</span>" }),
      )),
    ]),
    el("details", {}, [
      el("summary", { text: "Xem kết quả và kiểm tra", style: { cursor: "pointer", fontWeight: "600" } }),
      ...(extra ? [extra] : []),
      el("p", { html: "<strong>Kết quả:</strong> " + result }),
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
    ]),
  ]);
}

// Column T2 of the 3-bit down counter, rows in counting order (7 ... 0).
function t2ColumnTable() {
  const table = buildStateTable(sequenceDown(3), 3, "T");
  const rows = sequenceDown(3).map((s, k) => ({ k: k + 1, r: table.find((r) => r.present === s) }));
  return el("div", { style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, ["Hàng thứ", `${Qn} (Q2Q1Q0)`, `${Qn1} (Q2Q1Q0)`, "T2"].map((h) => el("th", { text: h })))]),
      el("tbody", {}, rows.map(({ k, r }) => el("tr", {}, [
        el("td", { class: "mono", style: { textAlign: "center", color: COLORS.text2 }, text: String(k) }),
        el("td", { class: "mono", style: { textAlign: "center" }, text: stateStr(r.present, 3) }),
        el("td", { class: "mono", style: { textAlign: "center" }, text: stateStr(r.next, 3) }),
        el("td", { class: "mono", style: { textAlign: "center", fontWeight: "700", background: r.inputs.T2 === 1 ? COLORS.logic1Bg : COLORS.logic0Bg }, text: String(r.inputs.T2) }),
      ]))),
    ]),
  ]);
}

function mistakeCard(title, html) {
  return el("div", { class: "card card-soft-peach" }, [
    el("h3", { text: title, style: { marginTop: 0 } }),
    el("p", { html, style: { marginBottom: 0 } }),
  ]);
}

// Collapsible "try it yourself" box: the answer opens only when the learner asks.
function revealTry(title, question, answer) {
  return el("div", { class: "card card-soft-lavender", style: { padding: "12px", marginTop: "10px" } }, [
    el("strong", { text: title + ": " }),
    el("span", { html: question }),
    el("details", { style: { marginTop: "8px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Dự đoán trước, rồi mở đáp án" }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: answer }),
    ]),
  ]);
}

// State table of a counter with FF T: rows in counting order, with the K-map cell number of each row.
function tTable(n, seq, { maxHeight } = {}) {
  const table = buildStateTable(seq, n, "T");
  const rows = seq.map((s) => table.find((r) => r.present === s));
  const names = Array.from({ length: n }, (_, k) => `T${n - 1 - k}`);
  const qs = Array.from({ length: n }, (_, k) => `Q${n - 1 - k}`).join("");
  const mono = { class: "mono", style: { textAlign: "center" } };
  const head = ["Ô K", `${Qn} (${qs})`, `${Qn1} (${qs})`, ...names];
  return el("div", { class: "card", style: { overflowX: "auto", ...(maxHeight ? { maxHeight, overflowY: "auto" } : {}) } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { text: h })))]),
      el("tbody", {}, rows.map((r) =>
        el("tr", {}, [
          el("td", { ...mono, style: { textAlign: "center", color: COLORS.text2 }, text: String(r.present) }),
          el("td", { ...mono, text: stateStr(r.present, n) }),
          el("td", { ...mono, text: stateStr(r.next, n) }),
          ...names.map((nm) => el("td", {
            class: "mono",
            style: { textAlign: "center", fontWeight: "700", background: r.inputs[nm] === 1 ? COLORS.logic1Bg : COLORS.logic0Bg },
            text: String(r.inputs[nm]),
          })),
        ]))),
    ]),
    el("div", { class: "small text-3", style: { textAlign: "center", marginTop: "6px" }, text: "Ô K = giá trị trạng thái hiện tại = số ô trên bìa Karnaugh. Ô T tô cam là T = 1 (bit lật)." }),
  ]);
}

// K-map of one input equation (cells and groups come from deriveEquations, so it always matches the text).
function kmapOf(eqs, name, n, title, cellSize = 52) {
  const e = eqs.equations[name];
  const vars = Array.from({ length: n }, (_, k) => `Q${n - 1 - k}`);
  return kmapView({ vars, cells: e.cells, groups: e.groups, title: `${title} = ${e.expr}`, cellSize });
}

// Run the derived equations from `start` and show the visited states.
function simChain(eqs, n, start) {
  const next = simulateAll(eqs, n, "T");
  const chain = [start];
  let cur = start;
  do {
    cur = next.get(cur);
    chain.push(cur);
  } while (cur !== start && chain.length <= (1 << n) + 1);
  const ok = findLockouts(next, sequenceDown(n)).sequenceOk;
  const text = chain.map((s) => `${s}<span style="color:${COLORS.text3}">(${stateStr(s, n)})</span>`).join(" → ");
  return `${text} <strong style="color:${ok ? COLORS.success : COLORS.error}">${ok ? "✔ đúng trình tự đếm xuống" : "✘ sai trình tự"}</strong>`;
}

function compareTable() {
  const th = (t) => el("th", { html: t });
  const td = (t, extra = {}) => el("td", { class: "mono", style: { textAlign: "center", ...extra }, html: t });
  const rows = [
    ["T0", "1", "1"],
    ["T1", "Q0", nq(0)],
    ["T2", "Q1Q0", nq(1) + nq(0)],
    ["T3", "Q2Q1Q0", nq(2) + nq(1) + nq(0)],
  ];
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto" } }, [
      el("thead", {}, [el("tr", {}, [th("Ngõ vào"), th("Đếm lên"), th("Đếm xuống")])]),
      el("tbody", {}, rows.map((r) => el("tr", {}, [td(r[0], { fontWeight: "700" }), td(r[1], { background: COLORS.logic0Bg }), td(r[2], { background: COLORS.logic1Bg })]))),
    ]),
  ]);
}

// Q of the 3-bit down counter next to its bitwise complement.
function complementTable() {
  const rows = sequenceDown(3).map((s) => ({ q: s, c: 7 - s }));
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, [el("th", { text: "Q (đếm xuống)" }), el("th", { html: ov("Q") + " (bù từng bit)" }), el("th", { html: ov("Q") + " đọc thành số" })])]),
      el("tbody", {}, rows.map((r) => el("tr", {}, [
        el("td", { class: "mono", style: { textAlign: "center" }, text: `${stateStr(r.q, 3)} (${r.q})` }),
        el("td", { class: "mono", style: { textAlign: "center", background: COLORS.logic1Bg }, text: stateStr(r.c, 3) }),
        el("td", { class: "mono", style: { textAlign: "center", fontWeight: "700" }, text: String(r.c) }),
      ]))),
    ]),
  ]);
}

// Design board with a switch between the 3-bit and 4-bit down counter.
function boardTabs() {
  const host = el("div");
  const tabs = el("div", { style: { display: "flex", gap: "8px", marginBottom: "10px", flexWrap: "wrap" } });
  let n = 3;
  function predictFor(bits) {
    const lead = bits === 3 ? "" : "";
    return [
      { name: "T1", prompt: `${lead}T1 = ?`, options: [{ html: "Q0" }, { html: nq(0), correct: true }, { html: "Q1" }, { html: "1" }] },
      { name: "T2", prompt: `${lead}T2 = ?`, options: [{ html: "Q1Q0" }, { html: nq(1) + nq(0), correct: true }, { html: ov("Q1Q0") }, { html: nq(2) }] },
    ];
  }
  function draw() {
    clear(tabs);
    [3, 4].forEach((b) => tabs.appendChild(el("button", {
      class: `btn ${b === n ? "btn-primary" : "btn-outline"} btn-sm`,
      text: b === 3 ? "3 bit (7 → 0)" : "4 bit (15 → 0)",
      onclick: () => { n = b; draw(); },
    })));
    clear(host);
    host.appendChild(designBoard({ n, ffType: "T", sequence: sequenceDown(n), predict: predictFor(n) }));
  }
  draw();
  return el("div", {}, [tabs, host]);
}
