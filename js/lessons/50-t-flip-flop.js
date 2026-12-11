// Lesson 50 (C6-L7): Flip-flop T — J, K nối chung thành T; Qₙ₊₁ = T ⊕ Qₙ; chia đôi tần số.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { ffNext, simulateEdgeFF, functionTable, ffSymbol, ffPlayground, FF_EXCITATION, MODE_LABEL } from "../utils/flipflop.js";
import { timingDiagram, timingPractice } from "../utils/waveform.js";

const Qn = "Q<sub>n</sub>";
const Qn1 = "Q<sub>n+1</sub>";
const QnBar = ov("Q<sub>n</sub>");

export default {
  id: "t-flip-flop",
  order: 50,
  title: "Flip-flop T và chia đôi tần số",
  subtitle: "Nối J với K thành một ngõ T: T = 1 thì đảo, T = 0 thì giữ. Nền tảng của mạch đếm.",
  objective:
    "Tạo FF T từ FF JK; lập bảng chức năng, bảng đặc tính và phương trình Qₙ₊₁ = T ⊕ Qₙ; lập bảng kích thích T; vẽ giản đồ ngõ ra Q và nhận ra rằng với T = 1 thì Q có tần số bằng một nửa tần số clock.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Tạo</strong> FF T từ FF JK bằng cách nối J và K chung, và giải thích vì sao chỉ còn hai chế độ: giữ và đảo." }),
        el("li", { html: "<strong>Lập</strong> bảng chức năng, bảng đặc tính và bảng kích thích của FF T; <strong>viết</strong> phương trình " + Qn1 + " = T ⊕ " + Qn + "." }),
        el("li", { html: "<strong>Vẽ</strong> giản đồ ngõ ra Q của FF T theo chuỗi T và các cạnh clock; <strong>tìm</strong> chuỗi T để Q đi theo một dãy cho trước." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao FF T có T = 1 chia đôi tần số, và <strong>tính</strong> tần số ở ngõ ra khi ghép nhiều FF T nối tầng." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Một nút bấm duy nhất: “đổi” hay “đừng đổi”",
      p(
        "Hãy nghĩ tới một chiếc <strong>đèn bàn có nút bấm</strong>. Bấm một lần thì đèn sáng, bấm thêm lần nữa thì đèn tắt. Bạn không cần hai nút “Bật” và “Tắt” riêng. Một nút duy nhất đủ làm mọi việc, vì bạn luôn biết đèn đang sáng hay tắt.",
      ),
      p(
        "Flip-flop JK ở các bài trước có <em>hai</em> ngõ vào J và K để ra bốn lệnh (giữ, xóa, đặt, đảo). Nhiều mạch thực tế chỉ cần <strong>hai</strong> lệnh: “giữ nguyên” hoặc “đổi sang giá trị ngược lại”. Câu hỏi của bài này:",
      ),
      p("<strong>Có thể dùng chỉ một ngõ vào để nói “đổi” hay “đừng đổi” không? Và khi lúc nào cũng nói “đổi” thì ngõ ra Q trông như thế nào?</strong>"),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Chỗ phép ví von khác thực tế: " }),
        el("span", {
          html: "nút đèn đổi mỗi khi tay bạn bấm, bất cứ lúc nào. Flip-flop thì chỉ xét ngõ vào <em>đúng tại cạnh tích cực của clock</em>. Giữa hai cạnh, ngõ vào đổi thế nào cũng không có tác dụng.",
        }),
      ]),
      p("<span class='small text-2'>Tóm ý: ta muốn một FF chỉ có một ngõ vào để chọn giữa “giữ” và “đảo”.</span>"),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: FF JK với J và K nối chung",
      p(
        "<strong>Flip-flop T (T flip-flop, hay toggle flip-flop)</strong> là FF JK mà hai ngõ vào J và K được <strong>nối chung</strong> thành một ngõ duy nhất gọi là <strong>T</strong> (viết tắt của Toggle, nghĩa là “đảo”).",
      ),
      p("Khi J và K luôn bằng nhau (cùng bằng T), trong bảng JK chỉ còn lại hai hàng. Hãy nhìn lại bảng chức năng JK, mỗi hàng có một mã TT:"),
      jkRowsCard(),
      p(
        "Hai hàng bị loại là JK = 01 và JK = 10, vì khi J và K bị nối chung thì chúng <strong>không thể khác nhau</strong>. Vì vậy FF T không thể “xóa” hay “đặt” trực tiếp. Nó chỉ biết <strong>giữ</strong> hoặc <strong>đảo</strong>.",
      ),
      el("h3", { text: "Ký hiệu khối" }),
      p(
        "Ký hiệu FF T giống FF JK nhưng chỉ có một ngõ vào dữ liệu T. Ngõ CK vẫn có tam giác (kích cạnh lên) hoặc vòng tròn cộng tam giác (kích cạnh xuống). Hai ngõ không đồng bộ " + ov("PRE") + " và " + ov("CLR") + " (bài 48) giữ nguyên như ở FF JK. Chúng đặt hoặc xóa Q ngay lập tức, không chờ clock.",
      ),
      el("div", { class: "card", style: { padding: "12px", display: "flex", gap: "28px", justifyContent: "center", flexWrap: "wrap", alignItems: "flex-end" } }, [
        el("div", { style: { textAlign: "center" } }, [ffSymbol("T", { edge: "rising", async: true, label: "kích cạnh lên ↑" }), el("div", { class: "small text-2", text: "có PRE, CLR" })]),
        el("div", { style: { textAlign: "center" } }, [ffSymbol("T", { edge: "falling", label: "kích cạnh xuống ↓" }), el("div", { class: "small text-2", text: "bản rút gọn, không vẽ PRE, CLR" })]),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "nghĩ rằng T = 1 nghĩa là “Q = 1”. Không phải. <strong>T = 1 nghĩa là đảo</strong>: Q đang 0 thì lên 1, Q đang 1 thì xuống 0. Ngõ vào T không nói Q bằng bao nhiêu, chỉ nói Q có đổi hay không." }),
      ]),
      exampleCard("Ví dụ minh hoạ 1: từ T suy ra lệnh JK", {
        given: "FF JK kích cạnh lên có J và K nối chung thành T. Q ban đầu = 1. T tại ba cạnh lên liên tiếp là 0, 1, 0. Tìm lệnh JK và Q sau mỗi cạnh.",
        steps: [
          ["Cạnh 1: T = 0 nên J = K = 0, tra bảng JK ra lệnh <strong>giữ</strong>. Q cũ = 1 nên Q mới = 1.", "J và K nối chung nên luôn bằng T, chỉ có hai tổ hợp 00 và 11."],
          ["Cạnh 2: T = 1 nên J = K = 1, lệnh <strong>đảo</strong>. Q cũ = 1 nên Q mới = 0.", "JK = 11 là hàng TT 7 của bảng JK, lệnh đảo, đổi Q bất kể Q cũ."],
          ["Cạnh 3: T = 0, lệnh giữ. Q cũ = 0 nên Q mới = 0.", "Giữ thì chép lại Q cũ, và Q cũ lúc này là kết quả của cạnh 2."],
        ],
        result: "Q sau ba cạnh là <strong>1, 0, 0</strong> (giữ, đảo, giữ).",
        check: "Đã mô phỏng mạch FF T qua ba xung: ra 1 (giữ), 0 (đảo), 0 (giữ). Cả bốn tổ hợp (T, Q) cũng được so với FF JK có J = K = T: giống nhau.",
        mistake: "Đọc T = 1 là “Q = 1” rồi cho Q = 1 ở cạnh 2 là sai: Q cũ đã bằng 1 và T = 1 là lệnh đảo nên Q xuống 0.",
      }),
      p("<span class='small text-2'>Tóm ý: FF T = FF JK với J = K = T. T = 0 ứng với JK = 00 (giữ), T = 1 ứng với JK = 11 (đảo).</span>"),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const tSeq = [1, 1, 0, 1, 0, 0, 1, 1];
  const tSim = simulateEdgeFF("T", tSeq.map((T) => ({ inputs: { T } })), 0);
  container.appendChild(
    section(
      "Ví dụ từng bước: bảng, phương trình và giản đồ của FF T",
      el("h3", { text: "Bước 1. Bảng chức năng" }),
      p("Lấy bảng chức năng của FF JK, giữ lại hai hàng TT 4 và TT 7, rồi thay hai cột J, K bằng một cột T. Phần không đồng bộ (TT 0 đến 3) giống hệt FF JK. (Giáo trình gọi bảng này là “bảng trạng thái”; trong app ta dành tên đó cho mạch đếm và thanh ghi.)"),
      functionTable("T", { async: true, edge: "rising" }),
      p("<span class='small text-2'>X (tùy định) nghĩa là giá trị nào cũng cho cùng kết quả. Hàng TT 3: nếu không có cạnh ↑ thì T bị bỏ qua và FF giữ nguyên.</span>"),

      exampleCard("Ví dụ minh hoạ 2: đọc bảng chức năng, hàng nào được áp dụng", {
        given: "FF T kích cạnh lên, Q cũ = 0, T = 1. Ba tình huống: (a) " + ov("PRE") + " = " + ov("CLR") + " = 1, không có cạnh ↑; (b) " + ov("PRE") + " = 1, " + ov("CLR") + " = 0, vừa có cạnh ↑; (c) Q cũ = 1, T = 0, " + ov("PRE") + " = " + ov("CLR") + " = 1, vừa có cạnh ↑. Tìm Q mới và số TT của hàng được áp dụng.",
        steps: [
          ["(a) Hai ngõ không đồng bộ không tích cực, không có cạnh ↑: hàng TT 3. Q vẫn = 0.", "Không có cạnh thì ngõ T bị bỏ qua, dù T = 1."],
          ["(b) " + ov("CLR") + " = 0 và " + ov("PRE") + " = 1: hàng TT 2 (xóa Q), Q = 0.", "Ngõ không đồng bộ được xét trước clock và T. Hàng TT 2 có CK = X, T = X."],
          ["(c) " + ov("PRE") + " = " + ov("CLR") + " = 1, có cạnh ↑, T = 0: hàng TT 4 (giữ). Q = 1.", "Chỉ khi hai ngõ không đồng bộ không tích cực thì mới tới các hàng có CK, T."],
        ],
        result: "(a) Q = 0, TT 3. (b) Q = 0, TT 2. (c) Q = 1, TT 4.",
        check: "Đã mô phỏng từng tình huống: ra không đổi, xóa, giữ. Ở (b), nếu coi T = 1 là lệnh đảo thì Q lên 1, khác kết quả của bảng nên đây là chỗ cần xét ngõ không đồng bộ trước.",
        mistake: "Ở (b) tính “T = 1 nên đảo, Q = 1” là sai: " + ov("CLR") + " = 0 đã ép Q = 0 ngay, cạnh clock và T không còn tác dụng.",
      }),

      el("h3", { text: "Bước 2. Bảng đặc tính" }),
      p("Từ bài trước ta biết <strong>bảng đặc tính</strong> liệt kê " + Qn1 + " cho mọi tổ hợp (ngõ vào, " + Qn + "). FF T có một ngõ vào và một " + Qn + ", nên chỉ cần bốn hàng. Mỗi hàng suy ra từ bảng chức năng:"),
      charTable(),
      p("Nhìn cột " + Qn1 + ": nó bằng 1 ở đúng hai hàng, là hàng (T = 0, " + Qn + " = 1) và hàng (T = 1, " + Qn + " = 0). Trong cả hai hàng, T và " + Qn + " <strong>khác nhau</strong>."),

      el("h3", { text: "Bước 3. Phương trình đặc tính" }),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Cách 1, đọc từ bảng.</strong> Mỗi hàng có " + Qn1 + " = 1 cho một số hạng: hàng (T = 0, " + Qn + " = 1) cho " + ov("T") + "·" + Qn + "; hàng (T = 1, " + Qn + " = 0) cho T·" + QnBar + ". Cộng hai số hạng: <strong>" + Qn1 + " = " + ov("T") + "·" + Qn + " + T·" + QnBar + "</strong>." }),
          el("li", { html: "<strong>Nhận ra XOR.</strong> Ở bài về cổng dẫn xuất ta biết A ⊕ B bằng 1 khi hai ngõ vào <em>khác nhau</em>. Biểu thức ở cách 1 chính là định nghĩa đó, nên <strong>" + Qn1 + " = T ⊕ " + Qn + "</strong>." }),
          el("li", { html: "<strong>Cách 2, thay vào phương trình JK.</strong> Phương trình đặc tính của JK là " + Qn1 + " = J·" + QnBar + " + " + ov("K") + "·" + Qn + ". Thay J = T và K = T: " + Qn1 + " = T·" + QnBar + " + " + ov("T") + "·" + Qn + ". Đây đúng là kết quả ở cách 1." }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Vì sao hợp lệ?</strong> FF T chính là FF JK với J = K = T, nên mọi thứ đúng cho JK đều đúng cho T sau khi thay J, K bằng T. Hai cách độc lập cho cùng một đáp án nên ta yên tâm." }),
      ]),
      p("Đọc bằng lời: <strong>“Q mới = T xor Q cũ”</strong>. Nếu T = 0 thì Q ⊕ 0 = Q (giữ). Nếu T = 1 thì Q ⊕ 1 = " + QnBar + " (đảo). XOR với 1 luôn đảo bit, XOR với 0 luôn giữ bit."),

      exampleCard("Ví dụ minh hoạ 3: thay số vào phương trình đặc tính", {
        given: "Tính " + Qn1 + " bằng phương trình " + Qn1 + " = " + ov("T") + "·" + Qn + " + T·" + QnBar + " cho hai trường hợp: (T = 0, " + Qn + " = 1) và (T = 1, " + Qn + " = 1). Rồi đối chiếu với bảng đặc tính.",
        steps: [
          ["(T = 0, Qₙ = 1): " + ov("T") + " = 1 và " + QnBar + " = 0, nên " + Qn1 + " = 1·1 + 0·0 = 1 + 0 = 1.", "Số hạng thứ hai có T = 0 nên bằng 0, số hạng thứ nhất giữ nguyên giá trị Qₙ."],
          ["(T = 1, Qₙ = 1): " + ov("T") + " = 0 và " + QnBar + " = 0, nên " + Qn1 + " = 0·1 + 1·0 = 0 + 0 = 0.", "Cả hai số hạng AND đều có một thừa số bằng 0 nên đều bằng 0."],
          ["Viết dưới dạng XOR: T ⊕ " + Qn + " = 0 ⊕ 1 = 1 và 1 ⊕ 1 = 0.", "XOR bằng 1 khi hai bit khác nhau, đúng như biểu thức tổng các tích ở trên."],
        ],
        result: "Hàng (0, 1) cho " + Qn1 + " = <strong>1</strong> (giữ), hàng (1, 1) cho " + Qn1 + " = <strong>0</strong> (đảo).",
        check: "Đã duyệt cả bốn hàng (T, Qₙ): phương trình tổng các tích, T ⊕ Qₙ, bảng chức năng FF T và FF JK với J = K = T cho cùng kết quả. Đối chiếu bảng đặc tính ở trên: hàng (0, 1) có " + Qn1 + " = 1 và hàng (1, 1) có " + Qn1 + " = 0.",
        mistake: "Viết " + Qn1 + " = T·" + Qn + " + " + ov("T") + "·" + QnBar + " (đây là XNOR) sẽ cho 0 ở hàng (0, 1) và 1 ở hàng (1, 1), ngược hẳn bảng.",
      }),

      el("h3", { text: "Bước 4. Bảng kích thích" }),
      p("Bây giờ làm ngược lại, như bài trước: biết Q cần đi từ " + Qn + " sang " + Qn1 + ", vậy phải đặt T bằng bao nhiêu? Với FF T câu trả lời rất ngắn: <em>cần đổi thì T = 1, không cần đổi thì T = 0</em>."),
      excTable(),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Quy tắc: " }),
        el("span", { html: "<strong>T = " + Qn + " ⊕ " + Qn1 + "</strong>. XOR của hai giá trị bằng 1 đúng khi chúng khác nhau, tức là khi Q cần đổi. Ở Chương 8 ta sẽ dùng chính quy tắc này để tìm ngõ vào T cho mạch đếm. Khác với JK, bảng kích thích của T <strong>không có chữ X</strong>: mỗi chuyển trạng thái chỉ có đúng một giá trị T phù hợp." }),
      ]),

      exampleCard("Ví dụ minh hoạ 4: tìm T để Q đi theo một dãy", {
        given: "FF T kích cạnh lên. Q ban đầu = 1, ta muốn Q sau bốn cạnh liên tiếp là 0, 0, 1, 1. Tìm T tại mỗi cạnh.",
        steps: [
          ["Liệt kê các cặp chuyển " + Qn + " → " + Qn1 + ": 1→0, 0→0, 0→1, 1→1.", "Mỗi cạnh có một Qₙ (kết quả cạnh trước, hoặc Q ban đầu) và một Qₙ₊₁ mong muốn."],
          ["Cặp 1→0 và 0→1 Q đổi nên T = 1. Cặp 0→0 và 1→1 Q giữ nên T = 0.", "Bảng kích thích T: cần đổi thì T = 1, không cần đổi thì T = 0."],
          ["Ghép lại: T = 1, 0, 1, 0.", "Đúng bằng T = Qₙ ⊕ Qₙ₊₁ tính từng cặp: 1⊕0, 0⊕0, 0⊕1, 1⊕1."],
        ],
        result: "T = <strong>1, 0, 1, 0</strong>.",
        check: "Mô phỏng FF T với T = 1, 0, 1, 0 từ Q = 1 cho Q = 0, 0, 1, 1: đúng dãy mong muốn.",
        mistake: "Đặt T bằng chính Qₙ₊₁ mong muốn (T = 0, 0, 1, 1) là sai: mô phỏng cho Q = 1, 1, 0, 1, không phải 0, 0, 1, 1. T nói “đổi hay không”, không nói Q bằng mấy.",
      }),

      el("h3", { text: "Bước 5. Tám cạnh lên liên tiếp" }),
      p("FF T kích cạnh lên, " + ov("PRE") + " = " + ov("CLR") + " = 1 (không dùng ngõ không đồng bộ), Q ban đầu = 0. Tại mỗi cạnh ta lấy T tại đúng cạnh đó, tra lệnh, rồi áp lệnh lên Q cũ."),
      seqTable(tSeq, tSim),
      p("Giản đồ thời gian của cùng chuỗi. Q chỉ đổi <strong>ngay sau</strong> cạnh lên (mũi tên ↑ trên dòng CK) và chỉ khi T = 1 tại cạnh đó. Ở cạnh 3, 5 và 6, T = 0 nên Q đứng yên."),
      timingDiagram({
        signals: [
          { name: "CK", kind: "clock" },
          { name: "T", kind: "bit", values: tSeq },
          { name: "Q", kind: "bit", role: "output", initial: 0, values: tSim.map((r) => r.q) },
        ],
        steps: tSeq.length,
        mode: "period",
        edge: "rising",
        labels: tSeq.map((_, i) => String(i + 1)),
        width: 600,
      }),
      exampleCard("Ví dụ minh hoạ 5: T chỉ được xét đúng tại cạnh clock", {
        given: "FF T kích cạnh lên, Q ban đầu = 0. T = 0 trước cạnh 1, rồi T lên 1 ngay sau cạnh 1 nhưng trở về 0 trước cạnh 2. Sau cạnh 2, T lên 1 lần nữa và giữ ở 1 qua cạnh 3. Tìm Q sau cạnh 1, 2, 3.",
        steps: [
          ["Lấy giá trị T <strong>tại thời điểm từng cạnh lên</strong>: cạnh 1 có T = 0, cạnh 2 có T = 0, cạnh 3 có T = 1.", "FF chỉ đọc ngõ vào tại cạnh tích cực, giữa hai cạnh T đổi thế nào cũng bị bỏ qua."],
          ["Cạnh 1: T = 0, giữ, Q = 0. Cạnh 2: T = 0, giữ, Q = 0.", "Xung T ngắn nằm lọt giữa hai cạnh nên không cạnh nào thấy nó."],
          ["Cạnh 3: T = 1, đảo, Q cũ = 0 nên Q mới = 1.", "Tại cạnh này T = 1 nên có lệnh đảo."],
        ],
        result: "Q sau ba cạnh là <strong>0, 0, 1</strong>.",
        check: "Mô phỏng FF T với T lấy mẫu tại cạnh là 0, 0, 1 cho Q = 0, 0, 1 (giữ, giữ, đảo).",
        mistake: "Cho rằng T = 1 thoáng qua giữa hai cạnh làm Q đảo (Q = 1 từ cạnh 1) là sai. Khác với chốt không có clock, FF kích cạnh bỏ qua mọi thay đổi ngoài cạnh.",
      }),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Tự thử: " }),
        el("span", { html: "FF T kích cạnh lên, Q ban đầu = 1. T tại bốn cạnh liên tiếp là 1, 1, 0, 1. Hãy dự đoán Q sau từng cạnh, rồi mở đáp án." }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Cạnh 1: T = 1, đảo, Q từ 1 xuống 0. Cạnh 2: T = 1, đảo, Q từ 0 lên 1. Cạnh 3: T = 0, giữ, Q vẫn 1. Cạnh 4: T = 1, đảo, Q từ 1 xuống 0. Kết quả: <strong>0, 1, 1, 0</strong>." }),
        ]),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "muốn Q về một giá trị cụ thể mà quên rằng FF T không có lệnh “đặt” hay “xóa” đồng bộ. Phải biết " + Qn + " rồi mới biết T. Nếu cần đưa Q về giá trị cố định bất kể Q hiện tại, hãy dùng ngõ " + ov("PRE") + " hoặc " + ov("CLR") + "." }),
      ]),
      p("<span class='small text-2'>Tóm ý: " + Qn1 + " = T ⊕ " + Qn + ", và ngược lại T = " + Qn + " ⊕ " + Qn1 + ". Tại mỗi cạnh: T = 0 thì giữ, T = 1 thì đảo.</span>"),
    ),
  );

  // ===== 5. Chia đôi tần số =====
  const allOne = Array(8).fill(1);
  const divSim = simulateEdgeFF("T", allOne.map((T) => ({ inputs: { T } })), 0);
  const cascade = [
    { cks: "01", note: "FF0 đảo từ 0 lên 1 (cạnh lên của Q₀), nên FF1 không có cạnh xuống để phản ứng" },
    { cks: "10", note: "Q₀ đi từ 1 xuống 0 (cạnh xuống), nên FF1 đảo từ 0 lên 1" },
    { cks: "11", note: "Q₀ lên 1 lần nữa (cạnh lên), FF1 đứng yên" },
    { cks: "00", note: "Q₀ đi từ 1 xuống 0 (cạnh xuống), nên FF1 đảo từ 1 xuống 0" },
  ];
  container.appendChild(
    section(
      "Ứng dụng đầu tiên: chia đôi tần số",
      p("Điều gì xảy ra nếu ta <strong>luôn</strong> giữ T = 1? Khi đó tại mỗi cạnh tích cực Q đảo một lần, bất kể Q đang là gì."),
      timingDiagram({
        signals: [
          { name: "CK", kind: "clock" },
          { name: "T", kind: "bit", values: allOne },
          { name: "Q", kind: "bit", role: "output", initial: 0, values: divSim.map((r) => r.q) },
        ],
        steps: allOne.length,
        mode: "period",
        edge: "rising",
        labels: allOne.map((_, i) => String(i + 1)),
        width: 600,
      }),
      p("Nhìn vạch dọc nét đứt (các cạnh lên): Q đảo ở <em>mỗi</em> vạch. Q ở mức 1 đúng một chu kỳ clock, rồi ở mức 0 đúng một chu kỳ clock. Vậy Q cần <strong>hai chu kỳ clock</strong> mới lặp lại hình dạng của nó."),
      el("div", { class: "card card-soft-sky", style: { padding: "14px" } }, [
        el("strong", { text: "Từ chu kỳ sang tần số" }),
        el("ul", { style: { lineHeight: "1.9", margin: "6px 0 0" } }, [
          el("li", { html: "<strong>Chu kỳ</strong> là thời gian của một lần lặp. <strong>Tần số</strong> f là số lần lặp mỗi giây, f = 1 / chu kỳ. Đơn vị: Hz (1 kHz = 1000 Hz)." }),
          el("li", { html: "Chu kỳ của Q = 2 × chu kỳ của CK, nên <strong>f<sub>Q</sub> = f<sub>CK</sub> / 2</strong>." }),
          el("li", { html: "Ví dụ: CK = 8 kHz, tức 8000 chu kỳ mỗi giây. Q đảo mỗi chu kỳ CK, nên mỗi giây Q hoàn thành 4000 chu kỳ: <strong>Q = 4 kHz</strong>." }),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 6: đếm xung và tính chu kỳ cụ thể", {
        given: "FF T có T = 1 nhận clock 5 kHz. Tính chu kỳ của CK, chu kỳ và tần số của Q, và đếm số chu kỳ của Q trong 16 chu kỳ CK.",
        steps: [
          ["Chu kỳ CK = 1 / 5000 s = 200 µs.", "Chu kỳ là nghịch đảo của tần số."],
          ["Q đảo mỗi cạnh lên nên mỗi chu kỳ của Q chứa 2 chu kỳ CK: 2 × 200 = 400 µs. Tần số Q = 1 / 400 µs = 2500 Hz = 2,5 kHz.", "Q cần hai cạnh (một lần lên, một lần xuống) mới lặp lại hình dạng."],
          ["16 chu kỳ CK kéo dài 16 × 200 = 3200 µs. Có 16 cạnh lên nên Q đảo 16 lần, tức 8 lần lên và 8 lần xuống.", "Mỗi chu kỳ của Q gồm một lần đảo lên và một lần đảo xuống, nên 16 lần đảo ứng với 16 / 2 = 8 chu kỳ."],
        ],
        result: "Chu kỳ CK = 200 µs. Chu kỳ Q = 400 µs. Tần số Q = <strong>2,5 kHz</strong>. 16 chu kỳ CK cho <strong>8 chu kỳ Q</strong>.",
        check: "Đối chiếu: 8 chu kỳ trong 3200 µs là 8 / 3200 µs = 2500 Hz, trùng với 5 kHz / 2. Mô phỏng 16 cạnh với T = 1 cũng đếm được 8 lần Q lên.",
        mistake: "Đếm 16 chu kỳ Q (mỗi cạnh một chu kỳ) là sai: mỗi cạnh chỉ làm Q đổi mức, chưa phải một chu kỳ trọn vẹn.",
      }),
      el("h3", { text: "Nối tầng: chia 2 rồi lại chia 2" }),
      p("Ngõ ra Q của một FF cũng là một tín hiệu xung vuông, nên ta đưa nó làm clock cho FF T thứ hai (cũng có T = 1). FF thứ hai lại chia đôi tần số: 8 kHz → 4 kHz → <strong>2 kHz</strong>. Mỗi tầng chia 2, nên <strong>n tầng chia cho 2<sup>n</sup></strong>, không phải chia cho 2n. Ba tầng chia 8, tức 8 kHz → 1 kHz."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "tính tần số khi ghép tầng bằng cách chia cho 2n (hai tầng chia 4 thì đúng, ba tầng chia 6 là sai). Hãy nhân 2 từng tầng: 2, 4, 8, 16, …" }),
      ]),
      exampleCard("Ví dụ minh hoạ 7: cần bao nhiêu tầng để chia xuống một tần số cho trước", {
        given: "Có clock 64 kHz. Cần tín hiệu 1 kHz bằng các FF T nối tầng (T = 1). Cần mấy FF?",
        steps: [
          ["Tỉ số cần chia: 64 kHz / 1 kHz = 64.", "Tần số ra = tần số vào chia cho tỉ số."],
          ["Mỗi tầng nhân tỉ số với 2, nên n tầng cho tỉ số 2<sup>n</sup>. Cần 2<sup>n</sup> = 64.", "Quy tắc n tầng chia 2<sup>n</sup> đã nêu ở trên."],
          ["Thử lần lượt: 2, 4, 8, 16, 32, 64 là n = 1, 2, 3, 4, 5, 6. Vậy n = 6.", "Dãy lũy thừa của 2 tăng gấp đôi mỗi bước nên chỉ có một n cho 64."],
        ],
        result: "Cần <strong>6 FF T</strong>. Các tần số qua từng tầng: 32, 16, 8, 4, 2, 1 kHz.",
        check: "Thử n = 0 đến 8: chỉ n = 6 cho 64 kHz / 2<sup>n</sup> = 1 kHz. Dãy 64 → 32 → 16 → 8 → 4 → 2 → 1 có 6 lần chia.",
        mistake: "Lấy n = 64 / 2 = 32 tầng (chia mỗi tầng như cộng) là sai: tỉ số tăng gấp đôi mỗi tầng, không phải tăng thêm 2.",
      }),
      el("div", { class: "card card-soft-sky", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Ví dụ thực tế: đồng hồ điện tử đếm giây" }),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "Nhiều đồng hồ điện tử dùng một <strong>thạch anh</strong> (tinh thể dao động rất đều) có tần số 32,768 kHz, tức 32768 chu kỳ mỗi giây. Con số này không tròn, nhưng nó đúng bằng <strong>2<sup>15</sup></strong> (2 nhân với chính nó 15 lần)." }),
          el("li", { html: "Mạch đồng hồ cho tín hiệu thạch anh đi qua <strong>15 tầng chia đôi</strong> nối tiếp, mỗi tầng là một FF T có T = 1. Ngõ ra tầng cuối có tần số 32768 / 2<sup>15</sup> = <strong>1 Hz</strong>, tức mỗi giây đúng một xung. Xung đó đẩy bộ đếm giây." }),
          el("li", { html: "<strong>Nếu thiếu các tầng chia:</strong> ta chỉ có tín hiệu 32,768 kHz quá nhanh, không có nhịp một giây để đếm giờ. Nếu chọn thạch anh có tần số không phải lũy thừa của 2 thì chia đôi nhiều lần sẽ không ra đúng 1 Hz." }),
        ]),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "<strong>Hãy thử:</strong> ở máy chia tần số (phần minh họa C), thêm từng FF và nhớ rằng mỗi FF chia thêm 2. Với 3 FF, 8 xung vào chỉ cho 1 xung ra." }),
      ]),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Tự thử: " }),
        el("span", { html: "Clock 20 kHz đi qua hai FF T nối tầng (T = 1 cho cả hai). Tần số ở Q của FF thứ hai là bao nhiêu? Dự đoán rồi mở đáp án." }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Tầng 1: 20 / 2 = 10 kHz. Tầng 2: 10 / 2 = 5 kHz. Hoặc gộp lại: 20 / 2² = <strong>5 kHz</strong>." }),
        ]),
      ]),

      el("h3", { text: "Xem trước Chương 7: hai FF T thành bộ đếm" }),
      p("Có một điều đáng chú ý khi ghép tầng. Dùng hai FF T kích <strong>cạnh xuống</strong>, T = 1. FF0 (FF của bit thấp Q₀) nhận CK. FF1 (FF của bit cao Q₁) nhận <strong>Q₀</strong> làm clock. Bắt đầu từ Q₁Q₀ = 00, ta ghi số sau mỗi cạnh xuống của CK. (Số được viết bit cao bên trái. Q₀, Q₁ ở đây là số thứ tự FF, đánh số từ 0.)"),
      cascadeTable(cascade),
      p("FF1 chỉ đảo khi Q₀ đi từ 1 xuống 0. Kết quả: Q₁Q₀ đi qua 00, 01, 10, 11, rồi về 00, tức <strong>đếm nhị phân 0, 1, 2, 3, 0, …</strong>. Chia tần số và đếm thực ra là hai mặt của cùng một mạch. Chi tiết sẽ học ở chương mạch đếm. <em>Lưu ý:</em> bảng trên là mô hình lý tưởng. Trong thực tế Q₁ đổi trễ hơn Q₀ một chút nên có trạng thái trung gian thoáng qua; bài 52 sẽ nói rõ."),
      exampleCard("Ví dụ minh hoạ 8: theo dõi hai FF nối tầng từ một trạng thái khác", {
        given: "Dùng lại mạch hai FF T kích cạnh xuống (T = 1, FF1 nhận Q₀ làm clock) nhưng bắt đầu từ Q₁Q₀ = 10. Tìm Q₁Q₀ sau ba cạnh xuống liên tiếp của CK.",
        steps: [
          ["Cạnh 1: Q₀ từ 0 lên 1 (cạnh lên của Q₀), FF1 không có cạnh xuống nên đứng yên. Q₁Q₀ trước = 10, sau = 11.", "FF1 chỉ đảo khi Q₀ đi từ 1 xuống 0."],
          ["Cạnh 2: Q₀ từ 1 xuống 0 (cạnh xuống), FF1 đảo từ 1 xuống 0. Trước = 11, sau = 00.", "Có cạnh xuống ở clock của FF1 và T = 1 nên FF1 đảo."],
          ["Cạnh 3: Q₀ từ 0 lên 1, FF1 đứng yên. Trước = 00, sau = 01.", "Giống cạnh 1: Q₀ đi lên thì FF1 không đổi."],
        ],
        result: "Q₁Q₀ đi qua <strong>11, 00, 01</strong> (tức 3, 0, 1 theo số thập phân).",
        check: "Chuỗi đếm lên 2 → 3 → 0 → 1 (đếm vòng 0 đến 3): bắt đầu từ 2, cộng ba lần được 5, mà 5 vượt 3 một vòng (trừ 4) nên còn 1 = 01. Mô phỏng cho đúng 11, 00, 01.",
        mistake: "Cho rằng Q₁ đảo ở mỗi cạnh xuống của CK là sai: Q₁ chỉ đảo ở cạnh 2, tức mỗi hai cạnh một lần, vì nó chia đôi tần số của Q₀.",
      }),
      p("<span class='small text-2'>Tóm ý: T = 1 cố định thì Q = CK chia 2. Nối n FF T liên tiếp thì chia 2<sup>n</sup>, và các ngõ Q tạo thành số đếm.</span>"),
    ),
  );

  // ===== 6. Minh họa tương tác =====
  const prT = [1, 0, 1, 1, 0, 1, 1, 1];
  const prSim = simulateEdgeFF("T", prT.map((T) => ({ inputs: { T } })), 0);
  container.appendChild(
    section(
      "Minh họa tương tác",
      el("h3", { text: "A. Đoán trước: T và Qₙ cho ra gì?" }),
      p("Bấm vào các ô để chọn T và " + Qn + ". <strong>Hãy tự dự đoán " + Qn1 + "</strong> bằng hai nút 0/1. Sau đó mạch cho thấy lệnh JK tương ứng và phép XOR."),
      predictWidget(),
      el("h3", { text: "B. Chơi với flip-flop T" }),
      p("Đặt T rồi bấm “Cạnh clock”. Hàng đang áp dụng trong bảng chức năng được tô sáng và giản đồ dài thêm một cột. Thử giữ T = 1 và bấm nhiều lần: Q nhấp nháy mỗi lần một cạnh. Rồi đặt T = 0 và bấm tiếp: Q đứng yên dù clock vẫn chạy."),
      ffPlayground({ type: "T", edge: "rising" }),
      el("h3", { text: "C. Máy chia tần số" }),
      p("Chọn số FF T nối tầng (T = 1, kích cạnh xuống, FF đầu nhận CK, mỗi FF sau nhận Q của FF liền trước). Bấm “Chạy” để clock chạy chậm cho mắt theo kịp, hoặc bấm “1 cạnh xuống” để đi từng bước. <em>Dự đoán:</em> với 3 FF, sau 5 cạnh xuống Q₂Q₁Q₀ bằng bao nhiêu?"),
      frequencyDivider(),
      el("h3", { text: "D. Vẽ giản đồ ngõ ra Q" }),
      p("FF T kích cạnh lên, Q ban đầu = 0. Với chuỗi T cho trước, bấm từng ô của dòng Q để chọn Q <em>sau</em> mỗi cạnh lên, rồi bấm “Kiểm tra”. Nhớ: T = 0 thì giữ giá trị cũ, T = 1 thì đảo."),
      timingPractice({
        signals: [
          { name: "CK", kind: "clock" },
          { name: "T", kind: "bit", values: prT },
          { name: "Q", kind: "bit", role: "output", initial: 0 },
        ],
        target: 2,
        answer: prSim.map((r) => r.q),
        mode: "period",
        edge: "rising",
        labels: prT.map((_, i) => String(i + 1)),
      }),
      el("h3", { text: "E. Ngược lại: muốn Q đi theo dãy này, T phải là gì?" }),
      p("Bấm các ô của dãy Q mong muốn (Q bắt đầu bằng 0). Mạch tính T bằng quy tắc T = " + Qn + " ⊕ " + Qn1 + ", rồi mô phỏng FF T với chuỗi T đó để kiểm tra Q có đúng dãy bạn chọn không."),
      excitationPicker(),
      p("<span class='small text-2'>Tóm ý: nhìn giản đồ thì T = 1 làm Q đổi, T = 0 làm Q đứng yên. Muốn Q đi theo một dãy, chỉ cần đặt T = 1 ở những cạnh mà Q phải đổi.</span>"),
    ),
  );

  // ===== 7. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("t-flip-flop", [
      {
        prompt: "FF T được tạo từ FF JK bằng cách nào?",
        options: [
          { label: "Nối J và K qua một cổng NOT" },
          { label: "Nối J và K chung với nhau thành một ngõ T" },
          { label: "Nối J và K qua cổng NOR" },
          { label: "Nối J và K qua cổng AND" },
        ],
        answer: 1,
        hint: "Hai ngõ J, K phải luôn bằng nhau. Cách nối nào làm được điều đó?",
        explanation: "Nối chung J = K = T thì chỉ còn hai tổ hợp 00 (giữ) và 11 (đảo). Qua NOT thì J và K luôn khác nhau, chỉ còn xóa và đặt, không phải FF T.",
      },
      {
        prompt: "FF T nhận cạnh clock tích cực và đảo trạng thái khi nào?",
        options: [{ label: "T = 0" }, { label: "T = 1" }, { label: "T = 0 và Q = 0" }, { label: "T = 1 và Q = 1" }],
        answer: 1,
        hint: "Đổi sang JK: T = 1 ứng với J = K = 1.",
        explanation: "T = 1 ứng với JK = 11, lệnh đảo, luôn đổi Q bất kể Q đang là 0 hay 1. T = 0 là giữ.",
      },
      {
        prompt: "Phương trình đặc tính của FF T là?",
        options: [
          { label: Qn1 + " = T·" + Qn + " + T·" + QnBar },
          { label: Qn1 + " = " + ov("T") + "·" + Qn + " + T·" + QnBar },
          { label: Qn1 + " = " + ov("T") + "·" + Qn + " + " + ov("T") + "·" + QnBar },
          { label: Qn1 + " = T·" + Qn + " + " + ov("T") + "·" + QnBar },
        ],
        answer: 1,
        hint: "Thử T = 0, " + Qn + " = 1: kết quả phải là giữ, tức 1. Rồi thử T = 1, " + Qn + " = 1: phải đảo, tức 0.",
        explanation: "Phương án B cho 1 khi T và " + Qn + " khác nhau, tức " + Qn1 + " = T ⊕ " + Qn + ". Phương án A rút thành T và phương án C rút thành " + ov("T") + " (cả hai không phụ thuộc " + Qn + "). Phương án D cho 1 khi T và " + Qn + " giống nhau, tức là XNOR, ngược hẳn với đáp án đúng.",
      },
      {
        prompt: "Clock 10 kHz đưa vào một FF T có T = 1. Tần số ở Q là?",
        options: [{ label: "20 kHz" }, { label: "10 kHz" }, { label: "5 kHz" }, { label: "2,5 kHz" }],
        answer: 2,
        hint: "Q đảo mỗi chu kỳ CK. Q cần mấy chu kỳ CK để lặp lại?",
        explanation: "Q cần hai chu kỳ CK mới lặp lại, nên tần số giảm một nửa: 10 / 2 = 5 kHz. Hai tầng mới cho 2,5 kHz.",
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
        "FF T kích cạnh <strong>xuống</strong>, " + ov("PRE") + " = " + ov("CLR") + " = 1, Q ban đầu = 1. T tại năm cạnh xuống liên tiếp là: 0, 1, 1, 0, 1. Ghi Q sau mỗi cạnh.",
        ["Với mỗi cạnh: T = 0 thì chép lại Q cũ, T = 1 thì đảo Q cũ.", "Bắt đầu từ Q = 1 và đi lần lượt, đừng bỏ cạnh nào."],
        "Q = <strong>1, 0, 1, 1, 0</strong>. Chi tiết: T = 0 giữ 1; T = 1 đảo 1 thành 0; T = 1 đảo 0 thành 1; T = 0 giữ 1; T = 1 đảo 1 thành 0.",
      ),
      exercise(
        "Bài 2 (vận dụng)",
        "Dùng một FF T kích cạnh lên, Q ban đầu = 0. Muốn Q đi qua dãy 0 → 0 → 1 → 0 → 0 → 1 (năm cạnh, mỗi cạnh một lần chuyển). Tìm chuỗi T.",
        ["Viết năm cặp chuyển: " + Qn + " → " + Qn1 + ".", "Với mỗi cặp, dùng bảng kích thích: Q đổi thì T = 1, Q không đổi thì T = 0. Hoặc tính T = " + Qn + " ⊕ " + Qn1 + "."],
        "Các cặp chuyển: 0→0, 0→1, 1→0, 0→0, 0→1. Áp dụng T = " + Qn + " ⊕ " + Qn1 + " ta được T = <strong>0, 1, 1, 0, 1</strong>. Kiểm tra lại bằng mô phỏng: Q = 0, 1, 0, 0, 1 (khớp).",
      ),
      exercise(
        "Bài 3 (vận dụng)",
        "Ba FF T nối tầng, T = 1 cho cả ba, clock 16 kHz. Tìm tần số ở Q của FF thứ ba. Và nếu thêm một tầng nữa (tổng bốn FF) thì tần số cuối là bao nhiêu?",
        ["Mỗi tầng chia tần số cho 2. Viết lần lượt: 16, 8, ...", "Đừng chia cho 2 × 3. Hãy chia cho 2 ba lần liên tiếp."],
        "Ba tầng: 16 / 2<sup>3</sup> = 16 / 8 = <strong>2 kHz</strong> (16 → 8 → 4 → 2). Bốn tầng: 16 / 2<sup>4</sup> = <strong>1 kHz</strong>.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Vì sao FF T có T = 1 có thể coi là “bộ đếm 1 bit”? <strong>Giải thích bằng lời.</strong>",
        ["Với T = 1, Q đi qua dãy giá trị nào sau mỗi cạnh clock?", "Khi đếm nhị phân 0, 1, 2, 3, … thì bit thấp nhất (bit 0) đổi thế nào ở mỗi lần cộng 1? Khi bit đó đi từ 1 về 0 thì có chuyện gì xảy ra với bit kế bên?"],
        "Với T = 1, Q đi 0, 1, 0, 1, … sau mỗi cạnh. Đó đúng là dãy của bit thấp nhất khi ta đếm nhị phân: mỗi lần cộng 1 bit này đều đổi. Khi bit này đi từ 1 về 0 thì có “nhớ” sang bit kế. Vì vậy ta lấy Q của FF đầu làm clock cho FF thứ hai (cạnh xuống của Q₀ = lúc có nhớ), và hai FF cùng tạo thành bộ đếm 2 bit.",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "FF T = FF JK với J = K = T. T = 0 ứng với JK = 00 (giữ), T = 1 ứng với JK = 11 (đảo). Không có lệnh đặt hay xóa đồng bộ.",
        "Phương trình đặc tính " + Qn1 + " = T ⊕ " + Qn + ". Bảng kích thích: T = " + Qn + " ⊕ " + Qn1 + " (cần đổi thì T = 1), và không có chữ X.",
        "Với T = 1 cố định, Q đảo ở mỗi cạnh tích cực nên <strong>tần số Q = tần số CK / 2</strong>. Ghép n FF T nối tầng thì chia cho 2<sup>n</sup>. Ví dụ: thạch anh 32768 Hz = 2<sup>15</sup> Hz qua 15 tầng cho 1 Hz đếm giây.",
        "Q chỉ đổi ngay sau cạnh tích cực, và T = 1 không có nghĩa là Q = 1 mà có nghĩa là Q đảo.",
        "Nối sang bài sau: FF D là loại flip-flop thứ ba, chỉ cần một ngõ vào D và sao chép D sang Q ở mỗi cạnh. Còn nhiều FF T nối tầng sẽ trở thành mạch đếm ở chương sau.",
      ]),
    ),
  );
}

// Worked-example card: given, steps (each with the rule that justifies it), then answer in <details>.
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
// Small static tables
// ============================================================================
function bitTd(v, extra = {}) {
  return el("td", {
    class: "mono",
    style: { textAlign: "center", background: v === 1 ? COLORS.logic1Bg : COLORS.logic0Bg, ...extra },
    text: String(v),
  });
}

function tableCard(headers, rows) {
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, headers.map((h) => el("th", { html: h })))]),
      el("tbody", {}, rows),
    ]),
  ]);
}

// The four sync rows of the JK table; rows 5 and 6 are crossed out for the T flip-flop.
function jkRowsCard() {
  const rows = [
    [4, 0, 0, "Giữ", true],
    [5, 0, 1, "Xóa", false],
    [6, 1, 0, "Đặt", false],
    [7, 1, 1, "Đảo", true],
  ].map(([tt, J, K, name, keep]) =>
    el("tr", { style: keep ? {} : { opacity: "0.45", textDecoration: "line-through" } }, [
      el("td", { class: "mono", style: { textAlign: "center" }, text: String(tt) }),
      bitTd(J), bitTd(K),
      el("td", { text: name }),
      el("td", { class: "small", text: keep ? "còn dùng được: J = K" : "bị loại: J khác K" }),
    ]),
  );
  return tableCard(["TT", "J", "K", "Lệnh (tại cạnh tích cực)", "Với FF T"], rows);
}

// Characteristic table T, Qn -> Qn+1, derived from ffNext.
function charTable() {
  const rows = [];
  for (let T = 0; T < 2; T++) {
    for (let q = 0; q < 2; q++) {
      const r = ffNext("T", { T }, q);
      rows.push(el("tr", {}, [
        bitTd(T), bitTd(q), bitTd(r.q, { fontWeight: "700" }),
        el("td", { class: "small", text: r.mode === "toggle" ? "Đảo" : "Giữ" }),
      ]));
    }
  }
  return tableCard(["T", Qn, Qn1, "Lệnh"], rows);
}

// Excitation table from FF_EXCITATION.T: rows keyed "QnQn+1".
function excTable() {
  const rows = ["00", "01", "10", "11"].map((k) => {
    const T = FF_EXCITATION.T[k].T;
    return el("tr", {}, [
      el("td", { class: "mono", style: { textAlign: "center" }, html: `${k[0]} → ${k[1]}` }),
      bitTd(T, { fontWeight: "700" }),
      el("td", { class: "small", text: T ? "Q cần đổi nên T = 1" : "Q giữ nguyên nên T = 0" }),
    ]);
  });
  return tableCard([Qn + " → " + Qn1, "T cần đặt", "Lý do"], rows);
}

// "Cạnh thứ i" table with the command and the reason for each new Q.
function seqTable(seq, sim, q0 = 0) {
  let prev = q0;
  const rows = seq.map((T, i) => {
    const r = sim[i];
    const why = T ? `đảo: Q cũ = ${prev} nên Q mới = ${r.q}` : `giữ: Q vẫn = ${prev}`;
    const tr = el("tr", {}, [
      el("td", { class: "mono", style: { textAlign: "center" }, text: String(i + 1) }),
      bitTd(T), bitTd(prev),
      el("td", { class: "small", text: MODE_LABEL[r.mode] }),
      bitTd(r.q, { fontWeight: "700" }),
      el("td", { class: "small", text: why }),
    ]);
    prev = r.q;
    return tr;
  });
  return tableCard(["Cạnh ↑ thứ", "T", Qn + " (trước cạnh)", "Lệnh", Qn1 + " (sau cạnh)", "Giải thích"], rows);
}

// Preview table of a 2-bit ripple counter (falling-edge FFs, T = 1): rows = falling edges of CK.
function cascadeTable(rows) {
  let prev = "00";
  const body = rows.map((r, i) => {
    const tr = el("tr", {}, [
      el("td", { class: "mono", style: { textAlign: "center" }, text: String(i + 1) }),
      el("td", { class: "mono", style: { textAlign: "center" }, text: prev }),
      el("td", { class: "mono", style: { textAlign: "center", fontWeight: "700" }, text: r.cks }),
      el("td", { class: "small", text: r.note }),
    ]);
    prev = r.cks;
    return tr;
  });
  return tableCard(["Cạnh ↓ thứ", "Q₁Q₀ trước", "Q₁Q₀ sau", "Vì sao"], body);
}

// ============================================================================
// Widgets
// ============================================================================
function chip(label, val, onclick) {
  return el("button", {
    class: "btn btn-outline btn-sm",
    style: {
      minWidth: "64px", fontWeight: "700", border: `2px solid ${val ? COLORS.logic1 : COLORS.logic0}`,
      background: val ? COLORS.logic1Bg : COLORS.logic0Bg,
    },
    html: `${label} = ${val}`,
    onclick,
  });
}

function valBadge(html, v) {
  return el("span", {
    class: "mono",
    style: {
      display: "inline-block", padding: "2px 8px", margin: "2px", borderRadius: "6px",
      background: v ? COLORS.logic1Bg : COLORS.logic0Bg, border: `1px solid ${v ? COLORS.logic1 : COLORS.logic0}`,
    },
    html,
  });
}

// Predict Q(n+1) from T and Qn, then reveal the JK command (J = K = T) and the XOR.
function predictWidget() {
  const st = { T: 1, q: 0, guess: null };
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);

  function rerender() {
    clear(host);
    const set = (k) => () => { st[k] ^= 1; st.guess = null; rerender(); };
    host.appendChild(el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" } }, [
      chip("T", st.T, set("T")), chip("Qₙ", st.q, set("q")),
      el("span", { class: "small text-2", text: "(vừa có một cạnh tích cực)" }),
    ]));
    host.appendChild(el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", marginTop: "10px" } }, [
      el("strong", { html: "Dự đoán " + Qn1 + ":" }),
      ...[0, 1].map((g) => el("button", {
        class: `btn btn-sm ${st.guess === g ? "btn-primary" : "btn-outline"}`,
        text: String(g),
        onclick: () => { st.guess = g; rerender(); },
      })),
    ]));
    if (st.guess === null) {
      host.appendChild(el("div", { class: "small text-2", style: { marginTop: "10px" }, text: "Hãy chọn một dự đoán để xem mạch tính ra gì." }));
      return;
    }
    const res = ffNext("T", { T: st.T }, st.q);
    const jk = ffNext("JK", { J: st.T, K: st.T }, st.q);
    const ok = res.q === st.guess;
    host.appendChild(el("div", {
      style: { marginTop: "10px", padding: "8px 12px", borderRadius: "8px", background: ok ? COLORS.successBg : COLORS.errorBg },
      html: ok
        ? `Đúng! ${Qn1} = <strong>${res.q}</strong>.`
        : `Chưa đúng. ${Qn1} = <strong>${res.q}</strong>. Xem hai cách giải thích bên dưới.`,
    }));
    host.appendChild(el("div", { class: "grid grid-2", style: { gap: "8px", marginTop: "10px" } }, [
      el("div", { class: "card card-soft-sky", style: { padding: "10px" } }, [
        el("div", { class: "small", style: { fontWeight: "700" }, text: "① Nhìn như FF JK" }),
        el("div", { class: "mono small", html: `J = K = T = ${st.T}` }),
        el("div", { class: "small", html: `Lệnh JK = ${st.T}${st.T}: <strong>${MODE_LABEL[jk.mode].toLowerCase()}</strong>. ${Qn} = ${st.q} nên ${Qn1} = ${jk.q}.` }),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "10px" } }, [
        el("div", { class: "small", style: { fontWeight: "700" }, text: "② Dùng phương trình" }),
        el("div", { class: "mono small", html: `${Qn1} = T ⊕ ${Qn} = ${st.T} ⊕ ${st.q} = ` }, [el("strong", { text: String(st.T ^ st.q) })]),
        el("div", { class: "small", text: st.T ? "XOR với 1 luôn đảo bit." : "XOR với 0 luôn giữ bit." }),
      ]),
    ]));
  }
  rerender();
  return card;
}

// n T flip-flops in cascade (T = 1, falling edge). FF0 takes CK; FF(k) takes Q(k-1) as its clock.
// Discrete model with two slots per CK period; propagation delay is ignored.
function dividerWaves(n, periods) {
  const slots = periods * 2;
  const ck = Array.from({ length: slots }, (_, s) => (s % 2 === 0 ? 1 : 0));
  const q = Array.from({ length: n }, () => []);
  const cur = Array(n).fill(0);
  for (let s = 0; s < slots; s++) {
    const prevClk = s === 0 ? ck[0] : ck[s - 1];
    let clkNow = ck[s];
    let clkBefore = prevClk;
    for (let k = 0; k < n; k++) {
      const before = cur[k];
      if (clkBefore === 1 && clkNow === 0) cur[k] ^= 1; // falling edge of this FF's clock
      q[k].push(cur[k]);
      clkBefore = before;
      clkNow = cur[k];
    }
  }
  return { ck, q };
}

function frequencyDivider() {
  const PERIODS = 16;
  const st = { n: 3, k: 0, timer: null };
  const card = el("div", { class: "card" });
  const ctrl = el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" } });
  const leds = el("div", { style: { display: "flex", gap: "14px", flexWrap: "wrap", alignItems: "center", marginTop: "10px" } });
  const diag = el("div", { style: { marginTop: "10px" } });
  const note = el("div", { class: "small text-2", style: { marginTop: "8px" } });
  card.append(ctrl, leds, diag, note);

  function stop() {
    if (st.timer) { clearInterval(st.timer); st.timer = null; }
  }
  function advance() {
    st.k = (st.k + 1) % (PERIODS + 1); // k = 0 .. 16 edges, then wrap
    draw();
  }
  function tick() {
    if (!card.isConnected) { stop(); return; }
    advance();
  }

  function draw() {
    const { ck, q } = dividerWaves(st.n, PERIODS);
    const slot = st.k === 0 ? 0 : 2 * st.k - 1; // slot just after the k-th falling edge
    clear(ctrl);
    ctrl.appendChild(el("strong", { text: "Số FF T:" }));
    [1, 2, 3].forEach((n) => ctrl.appendChild(el("button", {
      class: `btn btn-sm ${st.n === n ? "btn-primary" : "btn-outline"}`,
      text: String(n),
      onclick: () => { st.n = n; draw(); },
    })));
    ctrl.appendChild(el("button", {
      class: "btn btn-outline btn-sm",
      text: st.timer ? "Dừng" : "Chạy",
      onclick: () => {
        if (st.timer) stop(); else st.timer = setInterval(tick, 1000);
        draw();
      },
    }));
    ctrl.appendChild(el("button", { class: "btn btn-outline btn-sm", text: "1 cạnh xuống", onclick: advance }));
    ctrl.appendChild(el("button", { class: "btn btn-outline btn-sm", text: "Về 0", onclick: () => { st.k = 0; draw(); } }));

    clear(leds);
    let word = "";
    let names = "";
    for (let k = st.n - 1; k >= 0; k--) {
      const v = q[k][slot];
      word += v;
      names += `Q${"₀₁₂"[k]}`;
      leds.appendChild(el("div", { style: { textAlign: "center" } }, [
        el("div", {
          style: {
            width: "26px", height: "26px", borderRadius: "50%", margin: "0 auto",
            border: `2px solid ${v ? COLORS.logic1 : COLORS.logic0}`,
            background: v ? COLORS.logic1 : COLORS.logic0Bg,
          },
        }),
        el("div", { class: "mono small", text: `Q${"₀₁₂"[k]}` }),
      ]));
    }
    leds.appendChild(el("div", { class: "mono", style: { fontSize: "18px" }, html: `${names} = <strong>${word}</strong><sub>2</sub>` }));
    leds.appendChild(el("div", { class: "small text-2", text: `Số cạnh xuống đã qua: ${st.k}` }));

    clear(diag);
    const signals = [{ name: "CK", kind: "clock", values: ck }];
    for (let k = 0; k < st.n; k++) signals.push({ name: `Q${"₀₁₂"[k]}`, kind: "bit", values: q[k] });
    diag.appendChild(timingDiagram({
      signals,
      steps: PERIODS * 2,
      mode: "slot",
      edge: "falling",
      highlightStep: slot,
      width: 760,
    }));
    note.innerHTML = "Tần số: " + Array.from({ length: st.n }, (_, k) => `Q${"₀₁₂"[k]} = f/${2 ** (k + 1)}`).join(", ") +
      ". Mỗi tầng đảo ở cạnh xuống của tín hiệu đưa vào nó, nên Q<sub>k</sub> có chu kỳ dài gấp " + "2<sup>k+1</sup>" + " lần chu kỳ CK. (Mô hình bỏ qua độ trễ truyền của từng FF.)";
  }
  draw();
  return card;
}

// Pick a desired Q sequence; the widget derives T = Qn xor Qn+1 and verifies with the T flip-flop model.
function excitationPicker() {
  const st = { q: [0, 1, 1, 0, 0, 1] }; // q[0] = initial Q, then 5 targets
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);

  function rerender() {
    clear(host);
    host.appendChild(el("div", { class: "small text-2", style: { marginBottom: "6px" }, text: "Dãy Q mong muốn (ô đầu là Q ban đầu, cố định bằng 0):" }));
    host.appendChild(el("div", { style: { display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" } }, st.q.map((v, i) =>
      el("button", {
        class: "btn btn-outline btn-sm",
        disabled: i === 0 ? true : undefined,
        style: {
          minWidth: "44px", fontWeight: "700", border: `2px solid ${v ? COLORS.logic1 : COLORS.logic0}`,
          background: v ? COLORS.logic1Bg : COLORS.logic0Bg,
        },
        text: String(v),
        onclick: () => { st.q[i] ^= 1; rerender(); },
      }))));
    const steps = st.q.slice(1).map((v, i) => ({ T: st.q[i] ^ v, from: st.q[i], to: v }));
    host.appendChild(el("div", { style: { marginTop: "10px", overflowX: "auto" } }, [
      el("table", { class: "tbl tbl-bordered", style: { width: "auto", fontSize: "14px" } }, [
        el("thead", {}, [el("tr", {}, [el("th", { text: "Cạnh" }), ...steps.map((_, i) => el("th", { text: String(i + 1) }))])]),
        el("tbody", {}, [
          el("tr", {}, [el("td", { html: Qn + " → " + Qn1 }), ...steps.map((s) => el("td", { class: "mono", style: { textAlign: "center" }, text: `${s.from}→${s.to}` }))]),
          el("tr", {}, [el("td", { html: "T = " + Qn + " ⊕ " + Qn1 }), ...steps.map((s) => bitTd(s.T, { fontWeight: "700" }))]),
        ]),
      ]),
    ]));
    const sim = simulateEdgeFF("T", steps.map((s) => ({ inputs: { T: s.T } })), 0).map((r) => r.q);
    const ok = sim.every((v, i) => v === st.q[i + 1]);
    host.appendChild(el("div", {
      style: { marginTop: "10px", padding: "8px 12px", borderRadius: "8px", background: ok ? COLORS.successBg : COLORS.errorBg },
      html: `Mô phỏng FF T với chuỗi T trên cho Q = <strong>${sim.join(", ")}</strong>. ` + (ok ? "Khớp với dãy mong muốn." : "Chưa khớp (không nên xảy ra)."),
    }));
  }
  rerender();
  return card;
}
