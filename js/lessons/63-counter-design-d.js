// Lesson 63: Thiết kế mạch đếm dùng FF D (C8-L4).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, ov, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { kmapView } from "../utils/kmap-view.js";
import {
  designBoard, buildStateTable, deriveEquations, simulateAll, findLockouts, equationCost, qNames,
} from "../utils/counter-design.js";
import { qBits } from "../utils/counter-sim.js";

const Qn = "Q<sub>n</sub>";
const Qn1 = "Q<sub>n+1</sub>";
const XOR = "⊕";

export default {
  id: "counter-design-d",
  order: 63,
  title: "Thiết kế mạch đếm dùng FF D",
  subtitle: "Với FF D, ngõ vào chính là trạng thái kế: D = Qₙ₊₁.",
  objective:
    "Áp dụng bảng kích thích FF D (D = Qₙ₊₁) để thiết kế mạch đếm lên 3 bit; rút gọn D0 = Q̄0, D1 = Q1 ⊕ Q0, D2 = Q2 ⊕ Q1Q0; so sánh độ phức tạp với thiết kế dùng FF T; thiết kế mạch đếm mod 6 và mod 5 dùng FF D và kiểm tra tự khởi động.",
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
        el("li", { html: "<strong>giải thích</strong> vì sao với FF D thì cột ngõ vào D chính là cột trạng thái kế " + Qn1 + ";" }),
        el("li", { html: "<strong>thiết kế</strong> mạch đếm lên 3 bit dùng FF D theo quy trình 6 bước và <strong>rút gọn</strong> D0, D1, D2 bằng bìa Karnaugh;" }),
        el("li", { html: "<strong>chuyển</strong> qua lại giữa phương trình FF T và FF D bằng công thức D<sub>i</sub> = Q<sub>i</sub> " + XOR + " T<sub>i</sub>;" }),
        el("li", { html: "<strong>so sánh</strong> độ phức tạp của mạch FF T và FF D và <strong>giải thích</strong> vì sao chúng khác nhau;" }),
        el("li", { html: "<strong>thiết kế</strong> mạch mod 6 dùng FF D và <strong>kiểm tra</strong> tự khởi động." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại quy trình 6 bước ở bài 60 và cách kiểm tra trạng thái không dùng ở bài 62, bìa Karnaugh có ô X ở bài 20, cổng XOR ở bài 14 và bảng kích thích FF D ở bài 51.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: hộp thư chỉ biết chép",
      p("Hãy nhớ lại FF D (bài 51): tại mỗi cạnh CK, nó <strong>chép</strong> giá trị đang có ở ngõ vào D vào ngõ ra Q, rồi giữ giá trị đó cho tới cạnh kế tiếp. Có thể hình dung nó như một hộp thư: đến giờ thu thư (cạnh CK), người ta lấy tờ giấy đang nằm ở khe D bỏ vào hộp Q."),
      el("div", { class: "card card-soft-butter", style: { padding: "14px" } }, [
        el("strong", { text: "Câu hỏi: " }),
        el("span", { html: "mạch đếm lên 3 bit đang ở trạng thái <span class='mono'>Q2Q1Q0 = 011</span> (số 3). Sau xung CK kế tiếp nó phải là 100 (số 4). Muốn vậy, bạn phải đặt giá trị nào vào D2, D1, D0 <em>trước</em> cạnh CK? Dự đoán, rồi bấm xem." }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Dự đoán trước, rồi bấm xem đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Hộp thư chỉ chép, nên muốn Q2 mới là 1 thì đặt D2 = 1; muốn Q1 mới là 0 thì D1 = 0; muốn Q0 mới là 0 thì D0 = 0. Vậy <span class='mono'>D2D1D0 = 100</span>: <strong>đúng bằng trạng thái kế</strong>. Không cần tra bảng nào cả." }),
        ]),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Ví von này khác thực tế ở đâu? " }),
        el("span", { html: "hộp thư thật nhận thư lúc nào cũng được; FF D chỉ “nhìn” D tại <em>đúng cạnh CK</em>. Giá trị D thay đổi giữa hai cạnh không ảnh hưởng gì. Ngoài ra D không tự có sẵn: chính các cổng logic ta thiết kế phải tính ra nó từ Q hiện tại." }),
      ]),
      p("Nếu cột D <em>chính là</em> cột trạng thái kế thì bước khó nhất của FF T (tra bảng kích thích) biến mất. Vậy FF D có phải luôn dễ hơn không? Bài này sẽ cho bạn câu trả lời có hai vế."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi",
      el("h3", { text: "Nhớ lại: bảng kích thích của FF D" }),
      el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
        el("strong", { text: "Nhớ lại bài 51: " }),
        el("span", { html: "phương trình đặc tính của FF D là " + Qn1 + " = D. <strong>Bảng kích thích</strong> trả lời câu hỏi ngược lại: muốn FF đi từ " + Qn + " sang " + Qn1 + " thì phải đặt ngõ vào D bằng bao nhiêu?" }),
      ]),
      excitationDTable(),
      p("Cột D <strong>giống hệt</strong> cột " + Qn1 + ", và không phụ thuộc " + Qn + ". Lý do: FF D không có chế độ “giữ” hay “đảo” riêng; nó luôn chép D. Muốn giữ nguyên bit đang là 1 thì D phải bằng 1; muốn giữ nguyên bit đang là 0 thì D phải bằng 0."),
      p("<strong>Tóm ý:</strong> với FF D, D = " + Qn1 + "."),

      el("h3", { text: "Hệ quả 1: bước 4 của quy trình trở nên rất ngắn" }),
      p("Quy trình 6 bước ở bài 60 vẫn giữ nguyên. Nhưng ở bước 4 (điền cột ngõ vào), thay vì tra bảng kích thích cho từng bit, ta chỉ việc <strong>chép cột trạng thái kế</strong>. Với mạch 3 bit, D2D1D0 của mỗi hàng chính là Q2Q1Q0 của hàng kế tiếp."),

      exampleCard("Ví dụ minh hoạ 1: mạch đếm mod 3 (0 → 1 → 2 → 0) dùng FF D, chép cột trạng thái kế", {
        given: "Thiết kế mạch đếm lên theo chu trình 00 → 01 → 10 → 00 bằng hai FF D (Q1 là bit cao, Q0 là bit thấp). Chọn trạng thái 11 là trạng thái không dùng (ô X).",
        steps: [
          ["Bảng trạng thái, cột Qₙ₊₁: 00 → 01, 01 → 10, 10 → 00, còn 11 ghi X.", "Trình tự do đề cho; trạng thái 11 không nằm trong chu trình nên trạng thái kế của nó là “không quan tâm”."],
          ["Chép cột D: D1D0 = 01, 10, 00 ở ba hàng đầu và XX ở hàng 11.", "FF D có D = Qₙ₊₁ (bảng kích thích), nên không phải tra gì thêm."],
          ["Bìa K của D1 (ô đánh số theo Q1Q0): ô 0 = 0, ô 1 = 1, ô 2 = 0, ô 3 = X. Gom {1, 3} (mượn X) cho <strong>D1 = Q0</strong>.", "Hai ô kề nhau (chỉ khác Q1) nên được gộp; ô X được phép tính là 1 nếu giúp nhóm to hơn."],
          ["Bìa K của D0: ô 0 = 1, ô 1 = 0, ô 2 = 0, ô 3 = X. Ô 0 không kề ô 3 (khác cả hai bit), nên ô 0 đứng riêng: <strong>D0 = " + ov("Q1") + ov("Q0") + "</strong>.", "Ô 0 chỉ có thể gộp với ô 1 hoặc ô 2, mà cả hai đều bằng 0."],
          ["Chạy lại mạch: 00 cho D1D0 = 0, 1 ⇒ 01; 01 cho 1, 0 ⇒ 10; 10 cho 0, 0 ⇒ 00; 11 cho 1, 0 ⇒ 10.", "Mô phỏng tính lại D từ phương trình ở từng trạng thái, kể cả trạng thái thừa."],
        ],
        result: "D1 = Q0, D0 = " + ov("Q1") + ov("Q0") + ". Chu trình 0 → 1 → 2 → 0 đúng, và trạng thái thừa 3 → 2 nên mạch tự khởi động.",
        check: "Cả 4 trạng thái đã được tính lại từ phương trình (không chỉ 3 trạng thái dùng): 0 → 1, 1 → 2, 2 → 0, 3 → 2 ✔.",
        mistake: "Dùng D0 = " + ov("Q0") + " (như mạch đếm lên 2 bit đủ 4 trạng thái) cho 10 → D1D0 = 0, 1 ⇒ 01, mạch đi 2 → 1 thay vì 2 → 0 và kẹt trong vòng 1 → 2 → 1. Phương trình phải phục vụ <em>đúng trình tự đề cho</em>.",
      }),

      el("h3", { text: "Hệ quả 2: phương trình thường dài hơn FF T" }),
      p("Hãy nhìn bit Q0 của mạch đếm lên. Nó đảo ở <em>mọi</em> xung, nên với FF T chỉ cần T0 = 1 (một dây nối lên mức 1). Với FF D thì D0 phải bằng giá trị mới của Q0: khi Q0 đang là 0 phải đưa D0 = 1, khi Q0 đang là 1 phải đưa D0 = 0. Vậy D0 = " + ov("Q0") + ", cần một cổng NOT nối Q0 về D0."),
      p("Với các bit cao hơn, sự khác biệt rõ hơn. Ở FF T, phần lớn các hàng bảng là “giữ nguyên” nên T = 0, và các số 0 đó dễ gom nhóm. Ở FF D, mỗi FF phải được “nói” giá trị mới của nó ở <strong>mọi</strong> xung, kể cả khi nó giữ nguyên. Khi giữ nguyên, giá trị cần nói chính là giá trị cũ Q<sub>i</sub>, nên Q<sub>i</sub> xuất hiện trong phương trình của chính D<sub>i</sub> và phương trình dài ra."),

      exampleCard("Ví dụ minh hoạ 2: bit Q2 của mạch đếm lên 3 bit, so cột T2 với cột D2", {
        given: "Với mạch đếm lên 0 → 7 → 0, xét riêng bit Q2 ở 8 trạng thái hiện tại. Với mỗi hàng, tìm T2 (FF T) và D2 (FF D), rồi đếm số ô 1 của mỗi cột.",
        steps: [
          ["Q2 hiện tại ở các hàng 0 đến 7 là 0, 0, 0, 0, 1, 1, 1, 1. Q2 kế tiếp (đếm lên) là 0, 0, 0, 1, 1, 1, 1, 0.", "Đếm lên 1 đơn vị: Q2 chỉ đổi từ 3 sang 4 (0 → 1) và từ 7 sang 0 (1 → 0)."],
          ["T2 = 1 khi Q2 đổi: chỉ ở hàng 3 và 7. Vậy cột T2 có <strong>2</strong> ô 1.", "FF T: T = Q ⊕ Qₙ₊₁, bằng 1 khi bit đổi."],
          ["D2 = Qₙ₊₁ của Q2 = 1 ở các hàng 3, 4, 5, 6. Cột D2 có <strong>4</strong> ô 1.", "FF D: D chép giá trị mới. Hàng 4, 5, 6 bit giữ nguyên ở 1 nên D2 phải là 1."],
          ["So sánh: ba hàng 4, 5, 6 là “giữ nguyên”: T2 = 0 (dễ gom thành nhóm 0), còn D2 = 1 = Q2 nên phải được phủ bằng các số hạng chứa Q2.", "Với FF D, bit giữ nguyên vẫn phải được “nói” giá trị cũ ở mỗi xung, nên Q2 xuất hiện trong chính phương trình D2."],
        ],
        result: "Cột T2 có 2 ô 1 (hàng 3, 7); cột D2 có 4 ô 1 (hàng 3, 4, 5, 6), nên D2 dài hơn T2.",
        check: "Đối chiếu: cột D2 (0, 0, 0, 1, 1, 1, 1, 0) trùng cột Q2 kế tiếp ở bước 1. Riêng hàng 7 cả hai FF đều “đổi” nhưng T2 = 1 còn D2 = 0, vì D là giá trị mới chứ không phải “có đổi hay không” ✔.",
        mistake: "Đặt D2 = 0 ở các hàng giữ nguyên 4, 5, 6 (nghĩ “không đổi nghĩa là 0”). Khi đó D2 chỉ bằng 1 ở hàng 3 và dãy đếm thành 0, 1, 2, 3, 4, 1, 2, 3, 4, … (4 → 1 thay vì 4 → 5): Q2 rơi về 0 ngay sau khi lên 1, và mạch không bao giờ tới 5, 6, 7.",
      }),

      el("h3", { text: "Cầu nối giữa FF T và FF D" }),
      p("Từ bài 50, FF T có " + Qn1 + " = T " + XOR + " " + Qn + ". Từ bài 51, FF D có " + Qn1 + " = D. Muốn hai FF cho cùng một trạng thái kế thì phải có <strong>D = T " + XOR + " Q</strong>. Viết cho từng bit của mạch đếm:"),
      el("div", { class: "card mono", style: { padding: "14px", textAlign: "center", fontSize: "16px" }, html: "D<sub>i</sub> = Q<sub>i</sub> " + XOR + " T<sub>i</sub>" }),
      p("Bảng 4 hàng sau cho thấy vì sao công thức đúng (T = 1 thì D là giá trị đảo của Q; T = 0 thì D giữ nguyên Q):"),
      dFromTTable(),
      p("Ví dụ: ở mạch đếm lên, T2 = Q1Q0, nên <span class='mono'>D2 = Q2 " + XOR + " (Q1Q0)</span>. Phép XOR đọc là “đảo Q2 khi Q1Q0 = 1, còn lại giữ Q2”. Đây chính là điều mà FF T làm sẵn bên trong.", ),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Hai lỗi hay gặp: " }),
        el("ul", { style: { margin: "4px 0 0", paddingLeft: "20px", lineHeight: "1.7" } }, [
          el("li", { html: "Đưa giá trị “có đổi hay không” (cột T) vào cột D. Cột D là <em>giá trị mới của bit</em>, không phải “có đổi hay không”. Cách tránh: luôn đọc cột D từ vế " + Qn1 + "." }),
          el("li", { html: "Quên rằng khi bit giữ nguyên thì D phải bằng <em>giá trị hiện tại</em> của bit (bằng Q), không phải bằng 0. Bit đang là 1 mà đưa D = 0 sẽ làm nó rơi về 0." }),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 3: đổi bit cao nhất của mạch đếm lên 4 bit từ FF T sang FF D", {
        given: "Mạch đếm lên 4 bit (0 → 15 → 0) dùng FF T có bit cao nhất T3 = Q2Q1Q0 (Q3 chỉ đảo khi ba bit thấp hơn đều bằng 1). Dùng D<sub>i</sub> = Q<sub>i</sub> " + XOR + " T<sub>i</sub> để viết D3, rồi kiểm tra ở một số hàng.",
        steps: [
          ["Viết công thức cho bit 3: D3 = Q3 " + XOR + " T3 = <strong>Q3 " + XOR + " (Q2Q1Q0)</strong>.", "Thay T3 = Q2Q1Q0 vào D<sub>i</sub> = Q<sub>i</sub> " + XOR + " T<sub>i</sub> (bảng 4 hàng ở trên)."],
          ["Đọc phép XOR: khi Q2Q1Q0 = 0 thì D3 = Q3 (giữ); khi Q2Q1Q0 = 1 thì D3 = " + ov("Q3") + " (đảo).", "A " + XOR + " 0 = A và A " + XOR + " 1 = " + ov("A") + "."],
          ["Khai triển thành tổng các tích: <strong>D3 = Q3" + ov("Q2") + " + Q3" + ov("Q1") + " + Q3" + ov("Q0") + " + " + ov("Q3") + "Q2Q1Q0</strong>.", "Q3 " + XOR + " x = Q3·" + ov("x") + " + " + ov("Q3") + "·x với x = Q2Q1Q0; theo De Morgan " + ov("x") + " = " + ov("Q2") + " + " + ov("Q1") + " + " + ov("Q0") + "."],
          ["Thử hàng 0111 (số 7): Q2Q1Q0 = 111 nên T3 = 1, D3 = 0 " + XOR + " 1 = 1. Thử hàng 1011 (số 11): Q2Q1Q0 = 011 nên T3 = 0, D3 = 1 " + XOR + " 0 = 1. Thử hàng 1111 (số 15): T3 = 1, D3 = 1 " + XOR + " 1 = 0.", "Trạng thái kế của 7 là 8 (Q3 lên 1), của 11 là 12 (Q3 giữ 1), của 15 là 0 (Q3 về 0): đúng các giá trị D3 vừa tính."],
        ],
        result: "D3 = Q3 " + XOR + " Q2Q1Q0 = Q3" + ov("Q2") + " + Q3" + ov("Q1") + " + Q3" + ov("Q0") + " + " + ov("Q3") + "Q2Q1Q0.",
        check: "Đã tính lại cả 16 hàng (0000 đến 1111): D3 = 1 ở các hàng từ 0111 đến 1110 (số 7 đến 14) và D3 = 0 ở các hàng còn lại (số 0 đến 6 và số 15). Cột này trùng bit Q3 của trạng thái kế (số + 1, quay vòng) ở cả 16 hàng ✔.",
        mistake: "Viết D3 = Q2Q1Q0 (lấy T3 làm D3). Ở hàng 1000, Q2Q1Q0 = 000 nên D3 = 0 và Q3 rơi về 0 ngay (8 → 0 thay vì 8 → 9). Cột T là “có đổi hay không”, còn D là giá trị mới của bit.",
      }),
      p("<strong>Tóm ý:</strong> bước 4 dễ hơn (chép " + Qn1 + "); bước 5 thường dài hơn vì D phải mang cả giá trị cũ của bit; D<sub>i</sub> = Q<sub>i</sub> " + XOR + " T<sub>i</sub>."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const eqUp3 = design([0, 1, 2, 3, 4, 5, 6, 7], 3);
  const eqGray2 = design([0, 1, 3, 2], 2);
  const eqMod6 = design([0, 1, 2, 3, 4, 5], 3);

  container.appendChild(
    section(
      "Ví dụ từng bước",
      // Ví dụ 1
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("h3", { text: "Ví dụ 1: mạch đếm lên 3 bit (0 → 7 → 0) dùng FF D", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Bước 1 (số FF và loại FF):</strong> 8 trạng thái nên cần n = 3 FF, loại FF D. Không có trạng thái thừa (2³ = 8 = số trạng thái)." }),
          el("li", { html: "<strong>Bước 2–3 (trình tự và bảng trạng thái):</strong> đếm 0, 1, 2, …, 7 rồi về 0. Cột trạng thái kế viết ở bảng bên dưới." }),
          el("li", { html: "<strong>Bước 4 (cột ngõ vào):</strong> D = " + Qn1 + " nên <em>chép</em> ba bit của trạng thái kế thành D2D1D0, không cần tra bảng." }),
        ]),
        stateTableD(eqUp3, 3),
        el("ol", { start: 5, style: { lineHeight: "1.9", margin: "8px 0 0" } }, [
          el("li", { html: "<strong>Bước 5 (bìa Karnaugh):</strong> lập một bìa K cho mỗi cột D. Ô được đánh số theo trạng thái <em>hiện tại</em> (ô 0 là 000, ô 7 là 111). Hàng chọn bởi Q2, cột chọn bởi Q1Q0, theo thứ tự Gray 00, 01, 11, 10." }),
        ]),
        kmapRow(eqUp3, ["D2", "D1", "D0"], 3),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "<strong>D0</strong> bằng 1 ở các ô 0, 2, 4, 6, tức mọi ô có Q0 = 0. Một nhóm 4 ô cho <strong>D0 = " + ov("Q0") + "</strong>." }),
          el("li", { html: "<strong>D1</strong> bằng 1 ở các ô 1, 2, 5, 6. Hai nhóm đôi: {1, 5} = " + ov("Q1") + "Q0 và {2, 6} = Q1" + ov("Q0") + ". Vậy D1 = " + ov("Q1") + "Q0 + Q1" + ov("Q0") + ", đúng là định nghĩa của XOR: <strong>D1 = Q1 " + XOR + " Q0</strong>." }),
          el("li", { html: "<strong>D2</strong> bằng 1 ở các ô 3, 4, 5, 6. Nhóm {4, 5} = Q2" + ov("Q1") + ", nhóm {4, 6} = Q2" + ov("Q0") + ". Ô 3 phải đứng riêng (ô 7 kề nó bằng 0) nên cho " + ov("Q2") + "Q1Q0. Vậy <strong>D2 = Q2" + ov("Q1") + " + Q2" + ov("Q0") + " + " + ov("Q2") + "Q1Q0</strong>." }),
        ]),
        el("p", { style: { margin: "8px 0 0" }, html: "<strong>Vì sao D2 = Q2 " + XOR + " Q1Q0?</strong> Hai số hạng đầu gộp lại: Q2" + ov("Q1") + " + Q2" + ov("Q0") + " = Q2 · " + ov("Q1Q0") + " (Q2 AND “Q1Q0 không đồng thời bằng 1”). Cộng thêm " + ov("Q2") + "·(Q1Q0). Đó đúng là “Q2 khi Q1Q0 = 0, đảo Q2 khi Q1Q0 = 1” tức Q2 " + XOR + " (Q1Q0), khớp với D<sub>i</sub> = Q<sub>i</sub> " + XOR + " T<sub>i</sub> và T2 = Q1Q0." }),
        el("ol", { start: 6, style: { lineHeight: "1.9", margin: "8px 0 0" } }, [
          el("li", { html: "<strong>Bước 6 (kiểm tra):</strong> lấy hàng 011. Q2 = 0, Q1 = 1, Q0 = 1 nên Q2" + ov("Q1") + " = 0, Q2" + ov("Q0") + " = 0, " + ov("Q2") + "Q1Q0 = 1, suy ra D2 = 1. D1 = 1 " + XOR + " 1 = 0. D0 = " + ov("Q0") + " = 0 (vì Q0 = 1). Vậy D2D1D0 = 100; tại cạnh CK các FF chép được 100, đúng là số 4." }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Tự thử:</strong> hàng 101 (số 5) cho D2D1D0 = ? Tính từng phương trình trước rồi mở đáp án." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Q2 = 1, Q1 = 0, Q0 = 1. D0 = " + ov("Q0") + " = 0. D1 = 0 " + XOR + " 1 = 1. D2 = Q2 " + XOR + " Q1Q0 = 1 " + XOR + " 0 = 1. Vậy D2D1D0 = <strong>110</strong> (số 6), đúng." }),
        ]),
      ]),

      // So sánh T / D
      el("div", { class: "card", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "So sánh nhanh: FF T và FF D cho cùng mạch đếm lên 3 bit", style: { marginTop: 0 } }),
        compareStatic(),
        p("FF T chỉ cần <strong>1 cổng AND</strong>. FF D cần thêm cổng NOT cho D0 và hai cổng XOR (hoặc dạng tổng các tích với 3 + 2 + 1 số hạng). Sự chênh lệch này đến từ “Hệ quả 2” ở phần khái niệm."),
        exampleCard("Ví dụ minh hoạ 4: đếm số cổng 2 ngõ vào của mạch đếm lên 3 bit, dạng tổng các tích", {
          given: "Dùng D0 = " + ov("Q0") + ", D1 = " + ov("Q1") + "Q0 + Q1" + ov("Q0") + ", D2 = " + ov("Q2") + "Q1Q0 + Q2" + ov("Q1") + " + Q2" + ov("Q0") + " và T0 = 1, T1 = Q0, T2 = Q1Q0. Đếm cổng AND, OR 2 ngõ vào (cổng NOT không tính).",
          steps: [
            ["D0 = " + ov("Q0") + ": không có cổng AND/OR nào (chỉ một NOT): <strong>0</strong> cổng.", "Một số hạng một biến cần 0 cổng AND và không có OR."],
            ["D1 có 2 số hạng, mỗi số hạng 2 biến: 2 cổng AND + 1 cổng OR = <strong>3</strong> cổng.", "Số hạng k biến cần k − 1 cổng AND 2 ngõ vào; n số hạng cần n − 1 cổng OR."],
            ["D2 có 3 số hạng với 3, 2, 2 biến: AND = 2 + 1 + 1 = 4; OR = 3 − 1 = 2; tổng <strong>6</strong> cổng.", "Cùng quy tắc đếm."],
            ["Tổng FF D: 0 + 3 + 6 = <strong>9</strong> cổng. FF T: chỉ T2 = Q1Q0 cần <strong>1</strong> cổng AND (T0 = 1 là dây nối, T1 = Q0 là dây nối).", "Biểu thức chỉ một biến hoặc hằng số không cần cổng AND/OR."],
          ],
          result: "FF D (dạng tổng các tích): 9 cổng; FF T: 1 cổng.",
          check: "Con số 9 và 1 trùng với bộ so sánh ở phần minh họa (chọn “Đếm lên 3 bit”). Nếu dùng cổng XOR như bảng trên (1 NOT + 1 AND + 2 XOR) thì ít cổng hơn dạng tổng các tích, nhưng vẫn nhiều hơn FF T ✔.",
          mistake: "Đếm cả cổng NOT hoặc đếm số hạng thay cho số cổng. Quy ước ở đây: cổng NOT không tính, và mỗi số hạng k biến cần k − 1 cổng AND.",
        }),
      ]),

      // Ví dụ 2
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 2: đếm theo mã Gray 2 bit: 00 → 01 → 11 → 10 → 00", style: { marginTop: 0 } }),
        p("Mã Gray (bài 11) là dãy số mà hai số liền nhau chỉ khác nhau đúng một bit. Đây là một trình tự đếm <em>không phải nhị phân</em>, nên không có công thức quen thuộc; nhưng quy trình vẫn như cũ."),
        stateTableD(eqGray2, 2),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "D1 bằng 1 ở các ô 1 và 3 (cột Q0 = 1): <strong>D1 = Q0</strong>." }),
          el("li", { html: "D0 bằng 1 ở các ô 0 và 1 (hàng Q1 = 0): <strong>D0 = " + ov("Q1") + "</strong>." }),
        ]),
        kmapRow(eqGray2, ["D1", "D0"], 2),
        p("<strong>Kiểm tra từng hàng</strong> (D1 = Q0, D0 = " + ov("Q1") + "): 00 cho D1D0 = 0, 1 ⇒ 01. 01 cho D1D0 = 1, 1 ⇒ 11. 11 cho D1D0 = 1, 0 ⇒ 10. 10 cho D1D0 = 0, 0 ⇒ 00. Đúng chu trình 00 → 01 → 11 → 10 → 00."),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Nhận xét:</strong> với mã Gray, mỗi D chỉ là một dây hoặc một cổng NOT, còn FF T lại phức tạp hơn nhiều (bạn sẽ thấy số liệu ở phần minh họa). Vậy “FF T luôn gọn hơn” chỉ đúng cho đếm nhị phân." }),
      ]),

      // Ví dụ 3
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 3: mạch đếm lên mod 6 (0 → 5 → 0) dùng FF D", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Bước 1:</strong> 6 trạng thái, 2² = 4 &lt; 6 ≤ 2³ = 8 nên n = 3. Các trạng thái <strong>6 và 7 không dùng</strong>." }),
          el("li", { html: "<strong>Bước 2–4:</strong> chép trạng thái kế vào D2D1D0. Hàng 6, 7 ghi X (không quan tâm), như bài 62." }),
        ]),
        stateTableD(eqMod6, 3),
        el("ol", { start: 5, style: { lineHeight: "1.9", margin: "8px 0 0" } }, [
          el("li", { html: "<strong>Bước 5:</strong> ô 6 và 7 là X nên có thể được kéo vào nhóm khi giúp nhóm to hơn." }),
        ]),
        kmapRow(eqMod6, ["D2", "D1", "D0"], 3),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "<strong>D2</strong> = 1 ở ô 3 và 4. {3, 7} (mượn X ở ô 7) = Q1Q0; {4, 6} (mượn X ở ô 6) = Q2" + ov("Q0") + ". Vậy <strong>D2 = Q1Q0 + Q2" + ov("Q0") + "</strong>." }),
          el("li", { html: "<strong>D1</strong> = 1 ở ô 1 và 2. {2, 6} (mượn X ở ô 6) = Q1" + ov("Q0") + ". Ô 1 đứng riêng vì ô kề nó là ô 0, 3, 5 đều bằng 0: " + ov("Q2") + ov("Q1") + "Q0. Vậy <strong>D1 = " + ov("Q2") + ov("Q1") + "Q0 + Q1" + ov("Q0") + "</strong>." }),
          el("li", { html: "<strong>D0</strong> = 1 ở ô 0, 2, 4 và ô 6 là X: nhóm 4 ô {0, 2, 4, 6} cho <strong>D0 = " + ov("Q0") + "</strong>." }),
        ]),
        el("ol", { start: 6, style: { lineHeight: "1.9", margin: "8px 0 0" } }, [
          el("li", { html: "<strong>Bước 6 (kiểm tra hàng 101):</strong> Q2 = 1, Q1 = 0, Q0 = 1. D2 = 0·1 + 1·0 = 0; D1 = 0 + 0·0 = 0; D0 = " + ov("Q0") + " = 0 (Q0 = 1) ⇒ 000. Đúng: 5 → 0." }),
          el("li", { html: "<strong>Kiểm tra trạng thái không dùng:</strong> hàng 110: D2 = 1·0 + 1·1 = 1; D1 = 0 + 1·1 = 1; D0 = 1 ⇒ 111. Hàng 111: D2 = 1·1 + 1·0 = 1; D1 = 0 + 1·0 = 0; D0 = 0 ⇒ 100. Vậy <strong>6 → 7 → 4</strong>: sau 2 xung mạch vào lại chu trình, tức là <strong>tự khởi động</strong>." }),
        ]),
        el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
          el("strong", { text: "Đừng bỏ bước kiểm tra cuối: " }),
          el("span", { html: "bìa K tự chọn X là 0 hay 1 tùy theo nhóm nào lớn hơn, nên ta chỉ biết mạch xử lý trạng thái thừa ra sao <em>sau</em> khi tính lại từng hàng (đúng như bài 62). Lần này mạch tự khởi động; không có gì bảo đảm điều đó với mọi mạch." }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Tự thử:</strong> thiết kế mạch đếm lên mod 5 (0 → 4 → 0) dùng FF D. Gợi ý: có 3 trạng thái thừa là 5, 6, 7. Dự đoán D1 trước (có phải cũng là Q1 " + XOR + " Q0 không?), rồi mở đáp án." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "<strong>D2 = Q1Q0, D1 = Q1 " + XOR + " Q0, D0 = " + ov("Q2") + ov("Q0") + "</strong>. Trạng thái thừa: 5 → 2, 6 → 2, 7 → 4, đều vào lại chu trình nên tự khởi động." }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> mọi ví dụ đều theo cùng thủ tục: chép trạng thái kế vào D, vẽ bìa K cho từng D, rút gọn (mượn X nếu có), rồi kiểm tra cả trạng thái thừa."),
    ),
  );

  // ===== 5. Ví dụ thực tế + minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: tự thiết kế và so sánh FF T với FF D",
      el("div", { class: "card card-soft-peach", style: { padding: "14px" } }, [
        el("h3", { text: "Ví dụ thực tế: bộ đếm trong chip FPGA", style: { marginTop: 0 } }),
        el("ul", { style: { lineHeight: "1.8", margin: 0, paddingLeft: "20px" } }, [
          el("li", { html: "<strong>Thiết bị:</strong> FPGA (chip logic lập trình được). Mỗi “ô logic” của nó thường gồm một <em>bảng tra</em> (LUT: tính một hàm logic nhỏ từ vài ngõ vào) nối với một <strong>flip-flop D</strong>. IC rời loại 74HC74 cũng chứa hai FF D." }),
          el("li", { html: "<strong>Dùng ở đâu:</strong> bộ đếm chia xung nhịp hoặc đếm giây trong thiết kế FPGA. Với mạch 3 bit của Ví dụ 1, LUT tính D2 = Q2 " + XOR + " Q1Q0 từ ba ngõ Q, rồi FF D chép kết quả tại cạnh CK. Chính các phương trình D bạn vừa rút gọn là nội dung được nạp vào LUT." }),
          el("li", { html: "<strong>Nếu không có FF D:</strong> chip chỉ có FF D mà ta lại thiết kế bằng FF T thì phải ghép thêm cổng XOR cho mỗi bit (D = T " + XOR + " Q). Thiết kế thẳng bằng FF D bỏ qua được bước đổi này." }),
          el("li", { html: "<strong>Lưu ý:</strong> LUT tính được hàm bất kỳ của vài biến, nên ở FPGA việc có “nhiều số hạng hơn” ít tốn kém hơn so với trên mạch rời, nơi mỗi cổng là một linh kiện phần cứng thật. Phần so sánh bên dưới đếm cổng theo kiểu mạch rời." }),
          el("li", { html: "<strong>Hãy thử:</strong> ở bộ so sánh bên dưới, chọn “Mã Gray 2 bit” và xem FF nào gọn hơn." }),
        ]),
      ]),
      el("h3", { text: "Bàn thiết kế 6 bước với FF D" }),
      p("<strong>Cách dùng:</strong> (1) chọn số trạng thái M; (2) điền cột D của từng hàng (hoặc bấm <em>Chép cột Qₙ₊₁</em> và tự giải thích vì sao cột D lại giống hệt cột trạng thái kế); (3) bấm <em>Kiểm tra</em>; (4) đọc bìa K và phương trình ở bước 5; (5) mô phỏng ở bước 6. Nếu M không phải 8, hãy chú ý sơ đồ trạng thái và đường đi của các trạng thái thừa."),
      designBoard({ sequenceMode: "mod", modOptions: [5, 6, 7, 8], mod: 6, ffType: "D", title: "Thiết kế mạch đếm lên mod M dùng FF D (M = 8 là mạch đếm đủ 3 bit)." }),
      p("<strong>Tóm ý:</strong> cột D chỉ cần chép từ trạng thái kế; công việc thật sự nằm ở bìa K và kiểm tra trạng thái thừa."),
      el("h3", { text: "Bộ so sánh: dự đoán FF T hay FF D gọn hơn?" }),
      p("Chọn một trình tự, <strong>đoán trước</strong> loại FF cho mạch gọn hơn, rồi xem số liệu. Số cổng tính theo cổng 2 ngõ vào (AND trong từng số hạng và OR giữa các số hạng) ở dạng tổng các tích; cổng NOT không tính; các bảng đã dùng ô X cho trạng thái thừa."),
      compareLab(),
      p("<strong>Tóm ý:</strong> với đếm nhị phân FF T gọn hơn rõ rệt; với trình tự khác (mã Gray) thì FF D có thể gọn hơn. Không có loại FF nào tốt nhất cho mọi mạch."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection(
      "counter-design-d",
      [
        {
          prompt: "FF D đi từ " + Qn + " = 1 sang " + Qn1 + " = 0 cần D = ?",
          options: [{ label: "1" }, { label: "0" }, { label: "X (không quan tâm)" }, { label: "Q" }],
          answer: 1,
          hint: "Với FF D, D luôn bằng giá trị mới mà ta muốn Q có sau cạnh CK.",
          explanation: "D = " + Qn1 + " = 0. Không có ô X nào trong bảng kích thích của FF D: ngõ vào D luôn được xác định đầy đủ, dù " + Qn + " là gì.",
        },
        {
          prompt: "Ở mạch đếm lên 3 bit dùng FF D, D0 bằng gì?",
          options: [{ label: "1" }, { label: "Q0" }, { label: ov("Q0") }, { label: "Q1Q0" }],
          answer: 2,
          hint: "Bit Q0 đảo ở mọi xung. Giá trị mới của Q0 so với giá trị cũ thế nào?",
          explanation: "Q0 mới luôn ngược Q0 cũ, mà D0 = Q0 mới nên D0 = " + ov("Q0") + ". Đáp án “1” là T0 của FF T, không phải D0. Đáp án “Q0” sẽ làm Q0 đứng yên.",
        },
        {
          prompt: "D1 = " + ov("Q1") + "Q0 + Q1" + ov("Q0") + " có thể viết gọn là?",
          options: [{ label: "Q1 + Q0" }, { label: "Q1 " + XOR + " Q0" }, { label: "Q1 ⊙ Q0" }, { label: "Q1Q0" }],
          answer: 1,
          hint: "Biểu thức bằng 1 khi hai bit khác nhau hay khi hai bit giống nhau?",
          explanation: "Biểu thức bằng 1 khi Q1 và Q0 khác nhau, đó chính là XOR. Đáp án C (XNOR) bằng 1 khi hai bit giống nhau; A (OR) bằng 1 cả khi Q1 = Q0 = 1.",
        },
        {
          prompt: "Vì sao mạch đếm dùng FF D thường cần nhiều cổng hơn FF T?",
          options: [
            { label: "Vì FF D phải được cấp đúng giá trị mới ở mọi xung, kể cả khi bit giữ nguyên" },
            { label: "Vì FF D chậm hơn FF T" },
            { label: "Vì FF D không có ngõ vào CK" },
            { label: "Vì không thể dùng bìa Karnaugh cho FF D" },
          ],
          answer: 0,
          hint: "Khi một bit không đổi, FF T chỉ cần T = 0. FF D cần gì?",
          explanation: "Với FF T, “giữ nguyên” chỉ cần T = 0 (dễ gom nhóm). Với FF D, giữ nguyên nghĩa là D = Q, nên Q phải được đưa trở lại D qua các cổng. FF D có CK như mọi FF, và bìa K dùng được cho mọi ngõ vào.",
        },
        {
          prompt: "Mạch mod 6 dùng FF D có D2 = Q1Q0 + Q2" + ov("Q0") + ", D1 = " + ov("Q2") + ov("Q1") + "Q0 + Q1" + ov("Q0") + ", D0 = " + ov("Q0") + ". Đang ở trạng thái 110 (số 6), trạng thái kế là?",
          options: [{ label: "000" }, { label: "111" }, { label: "100" }, { label: "010" }],
          answer: 1,
          hint: "Thay Q2 = 1, Q1 = 1, Q0 = 0 vào từng phương trình để tìm D2, D1, D0.",
          explanation: "D2 = 1·0 + 1·1 = 1; D1 = 0 + 1·1 = 1; D0 = 1 ⇒ 111 (số 7). Đây là một trạng thái thừa; ở xung sau, 111 → 100, tức là mạch tự vào lại chu trình.",
        },
      ],
    ),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Hãy tự làm trước khi mở gợi ý; mở từng gợi ý một, chỉ mở đáp án sau cùng."),
      exercise(
        "Bài 1 (Dễ): mạch đếm lên 2 bit dùng FF D",
        "Thiết kế mạch đếm lên 2 bit (00 → 01 → 10 → 11 → 00) dùng FF D: viết phương trình D1 và D0.",
        [
          "Lập bảng trạng thái 4 hàng. Cột D1D0 của mỗi hàng là trạng thái kế của hàng đó.",
          "D0 bằng 1 ở các hàng 00 và 10; D1 bằng 1 ở các hàng 01 và 10.",
        ],
        "Bảng: 00 → 01, 01 → 10, 10 → 11, 11 → 00. D0 = 1 ở ô 0 và 2 nên <strong>D0 = " + ov("Q0") + "</strong>. D1 = 1 ở ô 1 và 2 nên D1 = " + ov("Q1") + "Q0 + Q1" + ov("Q0") + " = <strong>Q1 " + XOR + " Q0</strong>.",
      ),
      exercise(
        "Bài 2 (Vừa): kiểm tra hai dạng của D2",
        "Chứng minh D2 = Q2" + ov("Q1") + " + Q2" + ov("Q0") + " + " + ov("Q2") + "Q1Q0 và Q2 " + XOR + " (Q1Q0) là cùng một hàm, bằng cách lập bảng 8 hàng và tính cả hai.",
        [
          "Lập bảng với cột Q2Q1Q0, rồi cột Q1Q0, cột Q2 " + XOR + " (Q1Q0), và cột dạng ba số hạng.",
          "Chú ý: Q1Q0 chỉ bằng 1 ở hai hàng có Q1 = Q0 = 1 (011 và 111).",
        ],
        "Cả hai đều bằng 1 ở <strong>011, 100, 101, 110</strong> và bằng 0 ở 000, 001, 010, 111. Ví dụ hàng 111: Q2 " + XOR + " (1·1) = 1 " + XOR + " 1 = 0; dạng ba số hạng: 1·0 + 1·0 + 0·1·1 = 0. Hai cột trùng nhau trên cả 8 hàng nên hai biểu thức bằng nhau.",
      ),
      exercise(
        "Bài 3 (Vừa): đổi từ FF T sang FF D",
        "Mạch đếm xuống 2 bit (11 → 10 → 01 → 00 → 11) dùng FF T có T0 = 1 và T1 = " + ov("Q0") + ". Dùng công thức D<sub>i</sub> = Q<sub>i</sub> " + XOR + " T<sub>i</sub> để viết D1 và D0, rồi kiểm tra bằng cách xét hàng 10 và hàng 00.",
        [
          "D0 = Q0 " + XOR + " 1. Nhớ rằng A " + XOR + " 1 = " + ov("A") + ".",
          "D1 = Q1 " + XOR + " " + ov("Q0") + ". Đây là XNOR của Q1 và Q0 (ký hiệu ⊙).",
        ],
        "D0 = Q0 " + XOR + " 1 = <strong>" + ov("Q0") + "</strong>. D1 = Q1 " + XOR + " " + ov("Q0") + " = <strong>Q1 ⊙ Q0</strong> (bằng 1 khi hai bit giống nhau). Kiểm tra hàng 10: D1 = 1 ⊙ 0 = 0, D0 = " + ov("Q0") + " = 1 ⇒ 01 (đúng: 2 → 1). Hàng 00: D1 = 0 ⊙ 0 = 1, D0 = 1 ⇒ 11 (đúng: 0 → 3).",
      ),
      exercise(
        "Bài 4 (Khó): mạch đếm mã Gray 3 bit",
        "Thiết kế mạch đếm dùng FF D theo mã Gray 3 bit: 000 → 001 → 011 → 010 → 110 → 111 → 101 → 100 → 000. Viết D2, D1, D0.",
        [
          "Trình tự dùng đủ 8 trạng thái nên không có trạng thái thừa và không có ô X.",
          "Lập bảng 8 hàng theo giá trị trạng thái <em>hiện tại</em> (0 đến 7): trạng thái kế của 0 là 1, của 1 là 3, của 3 là 2, của 2 là 6, của 6 là 7, của 7 là 5, của 5 là 4, của 4 là 0.",
          "Cột D2 là bit cao của trạng thái kế, D1 là bit giữa, D0 là bit thấp. Đọc từng cột để biết các ô bằng 1, rồi vẽ bìa K và ghép nhóm đôi.",
        ],
        "Trạng thái kế theo từng ô: ô 0 → 001, ô 1 → 011, ô 2 → 110, ô 3 → 010, ô 4 → 000, ô 5 → 100, ô 6 → 111, ô 7 → 101. Đọc từng cột: D2 = 1 ở ô 2, 5, 6, 7. D1 = 1 ở ô 1, 2, 3, 6. D0 = 1 ở ô 0, 1, 6, 7. Rút gọn: <strong>D2 = Q1" + ov("Q0") + " + Q2Q0</strong>; <strong>D1 = " + ov("Q2") + "Q0 + Q1" + ov("Q0") + "</strong>; <strong>D0 = " + ov("Q2") + ov("Q1") + " + Q2Q1 (= Q2 ⊙ Q1)</strong>.",
      ),
      exercise(
        "Bài 5 (Giải thích bằng lời)",
        "Một bạn nói: “Thiết kế với FF D dễ hơn FF T vì không phải tra bảng kích thích.” Bạn có đồng ý không? Giải thích bằng lời.",
        [
          "So sánh độ khó của bước 4 (điền cột ngõ vào) và bước 5 (rút gọn).",
          "Nhớ lại D0 và T0 của mạch đếm lên: cái nào đơn giản hơn?",
        ],
        "Đồng ý một nửa. Đúng là bước 4 dễ hơn: chỉ chép cột " + Qn1 + ". Nhưng các hàm D thường có nhiều số hạng hơn (D2 có ba số hạng, trong khi T2 = Q1Q0), nên bước rút gọn và mạch cuối cùng phức tạp hơn. Với mạch đếm nhị phân, FF T cho mạch gọn hơn. Ngược lại, với mã Gray, FF D lại đơn giản hơn. Vậy “dễ hơn” hay không còn tùy loại mạch cần thiết kế.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "FF D chép D tại cạnh CK, nên <strong>D = " + Qn1 + "</strong>: bước 4 chỉ là chép cột trạng thái kế.",
        "Mạch đếm lên 3 bit: <strong>D0 = " + ov("Q0") + ", D1 = Q1 " + XOR + " Q0, D2 = Q2 " + XOR + " Q1Q0</strong>. Quan hệ chung với FF T: <strong>D<sub>i</sub> = Q<sub>i</sub> " + XOR + " T<sub>i</sub></strong>.",
        "Phương trình D thường dài hơn T trong mạch đếm nhị phân, vì mỗi FF phải được cấp giá trị mới ở mọi xung kể cả khi giữ nguyên; mã Gray là ví dụ ngược lại.",
        "Dùng ô X cho trạng thái thừa vẫn có lợi, nhưng phải <strong>kiểm tra tự khởi động</strong> (mod 6: 6 → 7 → 4).",
        "<strong>Ví dụ thực tế:</strong> FPGA có sẵn FF D trong mỗi ô logic, nên bộ đếm ở đó thiết kế theo phương trình D.",
      ]),
      p("<strong>Bài kế tiếp:</strong> FF JK có bảng kích thích với rất nhiều ô X. Nhiều ô X thì bìa K dễ gom nhóm hơn, vậy mạch đếm dùng FF JK có gọn hơn nữa không? Hãy thử ở bài sau."),
    ),
  );
}

// =====================================================================
// Hàm phụ (cục bộ cho bài này)
// =====================================================================

const thStyle = { textAlign: "center", padding: "4px 10px" };
const tdStyle = { textAlign: "center", padding: "3px 10px" };
const wrapTable = (table) => el("div", { style: { overflowX: "auto", maxWidth: "100%", marginTop: "6px" } }, [table]);

// Thẻ ví dụ minh hoạ: đề, các bước (mỗi bước kèm lý do), đáp án giấu trong <details>.
function exampleCard(title, { given, steps, result, check, mistake }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px", maxWidth: "100%" } }, [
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

// Thiết kế một trình tự bằng FF D: trả { seq, n, eq }.
function design(seq, n) {
  const eq = deriveEquations(buildStateTable(seq, n, "D"), n, "D");
  return { seq, n, eq };
}

// Bảng kích thích của FF D (bảng tĩnh 4 hàng).
function excitationDTable() {
  const rows = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) =>
    el("tr", {}, [a, b, b].map((v, k) => el("td", { class: "mono", style: { ...tdStyle, fontWeight: k === 2 ? "700" : "400", background: k === 2 ? COLORS.butter : "transparent" }, text: String(v) }))));
  return wrapTable(el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto" } }, [
    el("thead", {}, [el("tr", {}, [Qn, Qn1, "D (cần đặt)"].map((h) => el("th", { style: thStyle, html: h })))]),
    el("tbody", {}, rows),
  ]));
}

// Bảng D = Q xor T (4 hàng).
function dFromTTable() {
  const rows = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([q, t]) => {
    const note = t === 0 ? "T = 0: giữ nguyên, D = Q" : "T = 1: đảo, D = " + ov("Q");
    return el("tr", {}, [
      ...[q, t, q ^ t].map((v, k) => el("td", { class: "mono", style: { ...tdStyle, fontWeight: k === 2 ? "700" : "400", background: k === 2 ? COLORS.butter : "transparent" }, text: String(v) })),
      el("td", { class: "small text-2", style: { padding: "3px 10px" }, html: note }),
    ]);
  });
  return wrapTable(el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto" } }, [
    el("thead", {}, [el("tr", {}, ["Q<sub>i</sub>", "T<sub>i</sub>", "D<sub>i</sub> = Q<sub>i</sub> " + XOR + " T<sub>i</sub>", "Ý nghĩa"].map((h) => el("th", { style: thStyle, html: h })))]),
    el("tbody", {}, rows),
  ]));
}

// Bảng trạng thái của mạch đếm dùng FF D: Q hiện tại | Qn+1 | D (hàng không dùng ghi X, nền xám).
function stateTableD(d, n) {
  const qn = qNames(n);
  const dn = qn.map((q) => "D" + q.slice(1));
  const head = el("tr", {}, [
    el("th", { style: thStyle, colSpan: n, html: Qn + " (hiện tại)" }),
    el("th", { style: thStyle, colSpan: n, html: Qn1 + " (kế)" }),
    el("th", { style: thStyle, colSpan: n, text: "Ngõ vào D" }),
  ]);
  const head2 = el("tr", {}, [...qn, ...qn, ...dn].map((h) => el("th", { style: thStyle, text: h })));
  const rows = d.eq.rows.map((r) => {
    const cells = [];
    const mk = (v, o = {}) => el("td", { class: "mono", style: { ...tdStyle, fontWeight: o.bold ? "700" : "400", color: o.dim ? COLORS.text3 : COLORS.text, background: o.bg || "transparent" }, text: String(v) });
    qBits(r.present, n).reverse().forEach((b) => cells.push(mk(b, { bold: true, dim: !r.used })));
    if (r.used) qBits(r.next, n).reverse().forEach((b) => cells.push(mk(b)));
    else for (let k = 0; k < n; k++) cells.push(mk("X", { dim: true }));
    dn.forEach((name) => {
      const v = r.inputs[name];
      cells.push(mk(v === "x" ? "X" : v, { bold: r.used, bg: r.used ? COLORS.butter : "transparent", dim: !r.used }));
    });
    return el("tr", { style: r.used ? {} : { background: COLORS.surface2 } }, cells);
  });
  return wrapTable(el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto" } }, [el("thead", {}, [head, head2]), el("tbody", {}, rows)]));
}

// Hàng các bìa K (mỗi cột ngõ vào một bìa) với nhóm đã vẽ.
function kmapRow(d, names, n) {
  return el("div", { style: { display: "flex", flexWrap: "wrap", gap: "14px", justifyContent: "center", marginTop: "10px" } },
    names.map((name) => {
      const e = d.eq.equations[name];
      return el("div", { class: "card", style: { padding: "8px", maxWidth: "100%" } }, [
        kmapView({ vars: qNames(n), cells: e.cells, groups: e.groups, title: name + " = " + e.expr, cellSize: 42 }),
      ]);
    }));
}

// Bảng so sánh tĩnh cho đếm lên 3 bit.
function compareStatic() {
  const row = (a, b, c, d) => el("tr", {}, [a, b, c, d].map((t, k) => el("td", { class: k === 0 ? "" : "mono", style: { padding: "4px 10px", textAlign: k === 0 ? "left" : "center" }, html: t })));
  return wrapTable(el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto" } }, [
    el("thead", {}, [el("tr", {}, ["Loại FF", "Phương trình", "Cổng cần dùng"].map((h) => el("th", { style: thStyle, text: h })))]),
    el("tbody", {}, [
      el("tr", {}, [
        el("td", { style: { padding: "4px 10px" }, text: "FF T" }),
        el("td", { class: "mono", style: { padding: "4px 10px", textAlign: "center", lineHeight: "1.8" }, html: "T0 = 1<br>T1 = Q0<br>T2 = Q1Q0" }),
        el("td", { style: { padding: "4px 10px", textAlign: "center" }, text: "1 AND" }),
      ]),
      el("tr", {}, [
        el("td", { style: { padding: "4px 10px" }, text: "FF D" }),
        el("td", { class: "mono", style: { padding: "4px 10px", textAlign: "center", lineHeight: "1.8" }, html: "D0 = " + ov("Q0") + "<br>D1 = Q1 " + XOR + " Q0<br>D2 = Q2 " + XOR + " Q1Q0" }),
        el("td", { style: { padding: "4px 10px", textAlign: "center" }, text: "1 NOT + 1 AND + 2 XOR" }),
      ]),
    ]),
  ]));
}

// Bộ so sánh FF T / FF D: học viên đoán trước, rồi xem phương trình và số cổng.
function compareLab() {
  const CASES = [
    { key: "up3", label: "Đếm lên 3 bit", seq: [0, 1, 2, 3, 4, 5, 6, 7], n: 3 },
    { key: "mod6", label: "Mod 6", seq: [0, 1, 2, 3, 4, 5], n: 3 },
    { key: "mod5", label: "Mod 5", seq: [0, 1, 2, 3, 4], n: 3 },
    { key: "gray2", label: "Mã Gray 2 bit", seq: [0, 1, 3, 2], n: 2 },
  ];
  const results = CASES.map((c) => {
    const rec = { ...c };
    for (const type of ["T", "D"]) {
      const eq = deriveEquations(buildStateTable(c.seq, c.n, type), c.n, type);
      const an = findLockouts(simulateAll(eq, c.n, type), c.seq);
      rec[type] = { eq, cost: equationCost(eq), selfStarting: an.selfStarting, sequenceOk: an.sequenceOk };
    }
    rec.winner = rec.T.cost.gates < rec.D.cost.gates ? "T" : rec.D.cost.gates < rec.T.cost.gates ? "D" : "=";
    return rec;
  });
  let current = 0;
  let guess = null;
  const out = el("div", { style: { marginTop: "10px" } });
  const row = (kids) => el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", alignItems: "center", marginTop: "8px" } }, kids);
  const btn = (text, onclick, kind = "outline") => el("button", { class: `btn btn-${kind} btn-sm`, text, onclick });

  function eqList(r, type) {
    return r[type].eq.names.map((nm) => r[type].eq.html(nm)).join("<br>");
  }
  function draw() {
    const r = results[current];
    const kids = [];
    kids.push(row([el("span", { class: "small text-2", text: "Trình tự:" }), ...CASES.map((c, i) => btn(c.label, () => { current = i; guess = null; draw(); }, i === current ? "primary" : "outline"))]));
    kids.push(el("div", { class: "small text-2", style: { marginTop: "6px" }, text: `Trình tự ${r.seq.join(" → ")} → (về ${r.seq[0]}), dùng ${r.n} FF.` }));
    kids.push(row([el("span", { style: { fontWeight: "600" }, text: "Bạn đoán mạch nào gọn hơn?" }), btn("FF T", () => { guess = "T"; draw(); }, guess === "T" ? "primary" : "outline"), btn("FF D", () => { guess = "D"; draw(); }, guess === "D" ? "primary" : "outline")]));
    if (guess) {
      const rowOf = (type) => el("tr", {}, [
        el("td", { style: { padding: "4px 10px" }, text: "FF " + type }),
        el("td", { class: "mono", style: { padding: "4px 10px", lineHeight: "1.7", whiteSpace: "nowrap" }, html: eqList(r, type) }),
        el("td", { style: tdStyle, text: String(r[type].cost.literals) }),
        el("td", { style: tdStyle, text: String(r[type].cost.gates) }),
        el("td", { style: tdStyle, text: r.n === 3 && r.seq.length < 8 ? (r[type].selfStarting ? "có" : "không") : "không có trạng thái thừa" }),
      ]);
      kids.push(wrapTable(el("table", { class: "tbl tbl-bordered", style: { width: "auto" } }, [
        el("thead", {}, [el("tr", {}, ["Loại", "Phương trình (tổng các tích)", "Số literal", "Số cổng 2 ngõ vào", "Tự khởi động"].map((h) => el("th", { style: thStyle, text: h })))]),
        el("tbody", {}, [rowOf("T"), rowOf("D")]),
      ])));
      const ok = guess === r.winner;
      const winnerTxt = r.winner === "=" ? "hai loại bằng nhau" : "FF " + r.winner + " gọn hơn";
      kids.push(el("div", { class: "alert " + (ok ? "alert-success" : "alert-warning"), style: { marginTop: "8px" }, html: (ok ? "<strong>Đúng.</strong> " : "<strong>Chưa đúng.</strong> ") + "Kết quả: " + winnerTxt + ". " + explain(r) }));
    }
    out.replaceChildren(...kids);
  }
  function explain(r) {
    if (r.key === "up3") return "FF T chỉ cần T0 = 1, T1 = Q0, T2 = Q1Q0; ba hàm D đều phải mang cả giá trị cũ của bit. (Số liệu ở dạng tổng các tích; dạng XOR ở Ví dụ 1 gọn hơn nhưng vẫn nhiều hơn FF T.)";
    if (r.key === "gray2") return "Ở mã Gray, bit mới chỉ là một dây (D1 = Q0) hoặc đảo của bit kia (D0 = " + ov("Q1") + "). Còn FF T phải tính “bit nào đổi” theo kiểu XOR nên phức tạp hơn.";
    return "Các trạng thái thừa là X giúp cả hai loại gọn đi, nhưng các số hạng giữ-nguyên của FF D vẫn nhiều hơn.";
  }
  draw();
  return el("div", { class: "card" }, [
    el("div", { class: "small text-2", text: "Số liệu tính trực tiếp từ bảng trạng thái và bìa Karnaugh (có ô X cho trạng thái thừa)." }),
    out,
  ]);
}
