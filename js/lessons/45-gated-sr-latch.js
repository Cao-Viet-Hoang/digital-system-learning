// Lesson 45 (C6-L2): Flip-flop RS có ngõ cho phép E — thêm "cửa" E vào flip-flop R'S'.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { gatedLatch, latchNext, simulateLatch, ffSymbol } from "../utils/flipflop.js";
import { timingDiagram, timingPractice } from "../utils/waveform.js";

export default {
  id: "gated-sr-latch",
  order: 45,
  title: "Flip-flop RS có ngõ cho phép E",
  subtitle: "Thêm một “cửa” E: chỉ khi E = 1 flip-flop mới được đổi trạng thái.",
  objective:
    "Giải thích vai trò của ngõ cho phép E; lập bảng chức năng flip-flop RS có E từ bảng của R'S'; tính S̄, R̄ và Q cho một chuỗi E, S, R; nhận ra hạn chế: khi E = 1 kéo dài, flip-flop có thể đổi trạng thái nhiều lần.",
  render,
};

const nand = (a, b) => (a && b ? 0 : 1);

// Chuỗi ví dụ của mục 4 (Q ban đầu = 0). Mỗi cột là một khoảng thời gian.
const SEQ = {
  E: [0, 1, 1, 0, 0, 1, 1, 1],
  S: [1, 1, 0, 0, 0, 0, 0, 1],
  R: [0, 0, 0, 1, 1, 0, 1, 0],
  notes: ["E = 0, bỏ qua S", "Đặt", "Giữ", "E = 0, bỏ qua R", "E = 0, bỏ qua R", "Giữ", "Xóa", "Đặt"],
};

// Chuỗi luyện dự đoán ở mục 5 (Q ban đầu = 0), không có tổ hợp cấm.
const PRACTICE = {
  E: [1, 1, 0, 1, 1, 0, 1, 0],
  S: [1, 0, 0, 0, 0, 1, 1, 1],
  R: [0, 0, 1, 1, 0, 0, 0, 1],
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Giải thích</strong> vì sao cần ngõ cho phép E và E làm gì với flip-flop R'S'." }),
        el("li", { html: "<strong>Lập</strong> bảng chức năng của flip-flop RS có E từ bảng của flip-flop R'S'." }),
        el("li", { html: "<strong>Tính</strong> " + ov("S") + ", " + ov("R") + " và Q cho một chuỗi giá trị E, S, R." }),
        el("li", { html: "<strong>Nhận ra</strong> hạn chế: khi E = 1 kéo dài, Q có thể đổi nhiều lần." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Cuốn sổ ai cũng viết được",
      p(
        "Ở bài trước, flip-flop R'S' giống một cuốn sổ đặt giữa lối đi: ai đi ngang qua và đụng vào " + ov("S") + " hay " + ov("R") + " là Q đổi ngay. Một tia nhiễu thoáng qua cũng đủ làm sổ bị ghi đè.",
      ),
      p("Ta muốn một cuốn sổ <strong>có khóa</strong>: bình thường khóa đóng, ai viết gì cũng không có tác dụng. Chỉ khi ta chủ động mở khóa thì nội dung mới được ghi."),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Câu hỏi của bài này: " }),
        el("span", { html: "cần thêm gì vào flip-flop R'S' để có “khóa” như vậy? Hãy nhớ lại ngõ cho phép E của decoder (bài 23): khi E không tích cực, cả khối nghỉ. Ta sẽ làm điều tương tự cho flip-flop." }),
      ]),
      p("<span class='small text-2'>Chỗ phép ví von khác thực tế: cuốn sổ thật giữ chữ mãi mãi, còn flip-flop chỉ giữ bit khi còn được cấp điện. Ngoài ra “khóa” ở đây là một tín hiệu logic 0/1, không phải ổ khóa cơ khí.</span>"),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Thêm ngõ cho phép E vào flip-flop R'S'",
      p(
        "<strong>Ngõ cho phép E</strong> (enable) là một ngõ vào điều khiển: E = 1 nghĩa là “được phép ghi”, E = 0 nghĩa là “khóa, không được ghi”. Ta đặt thêm hai cổng NAND (gọi là NAND3 và NAND4) đứng <em>trước</em> flip-flop R'S' của bài trước. Phần flip-flop R'S' phía sau gọi là <strong>lõi</strong>.",
      ),
      el("div", { class: "card mono", style: { padding: "14px", lineHeight: "2.1", fontSize: "16px", textAlign: "center" } }, [
        el("div", { html: ov("S") + " = NOT(E · S)&nbsp;&nbsp;<span class='small text-3'>(ra của NAND3, vào lõi)</span>" }),
        el("div", { html: ov("R") + " = NOT(E · R)&nbsp;&nbsp;<span class='small text-3'>(ra của NAND4, vào lõi)</span>" }),
      ]),
      p(
        "Để khỏi lẫn, từ nay gọi " + ov("S") + " và " + ov("R") + " này là <strong>ngõ " + ov("S") + " của lõi</strong> và <strong>ngõ " + ov("R") + " của lõi</strong>. Còn S và R (không gạch trên) là hai ngõ vào bên ngoài của cả mạch; ta dùng S để ra lệnh đặt, R để ra lệnh xóa.",
      ),
      el("h3", { text: "Tín hiệu đi qua mạch như thế nào?" }),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("h3", { text: "E = 0: cửa đóng", style: { marginTop: 0 } }),
          el("ol", { style: { lineHeight: "1.8", margin: 0, paddingLeft: "20px" } }, [
            el("li", { html: "NAND3 có một ngõ vào bằng 0 (chính là E)." }),
            el("li", { html: "NAND chỉ cần một ngõ vào bằng 0 là ra 1, nên " + ov("S") + " = 1, bất kể S." }),
            el("li", { html: "Tương tự " + ov("R") + " = 1, bất kể R." }),
            el("li", { html: "Lõi nhận (" + ov("S") + ", " + ov("R") + ") = (1, 1): đây là hàng <strong>giữ nguyên</strong> của bài trước. Q đứng yên." }),
          ]),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("h3", { text: "E = 1: cửa mở", style: { marginTop: 0 } }),
          el("ol", { style: { lineHeight: "1.8", margin: 0, paddingLeft: "20px" } }, [
            el("li", { html: "NAND3 có E = 1, nên " + ov("S") + " = NOT(1 · S) = NOT S." }),
            el("li", { html: "Tương tự " + ov("R") + " = NOT R." }),
            el("li", { html: "Mỗi ngõ của lõi chính là phần bù của S hoặc R: S = 1 làm " + ov("S") + " = 0 (đặt), R = 1 làm " + ov("R") + " = 0 (xóa)." }),
            el("li", { html: "Vậy khi E = 1 mạch hoạt động như flip-flop R'S', chỉ khác là S, R giờ <strong>tích cực mức cao</strong>." }),
          ]),
        ]),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
        el("strong", { text: "Lỗi hay gặp: " }),
        el("span", { html: "dùng nhầm bảng của flip-flop R'S' cho S, R. Ở R'S', số 0 mới là lệnh. Ở mạch có E, số <strong>1</strong> mới là lệnh (khi E = 1). Hai cổng NAND phía trước đã “đảo” giúp bạn." }),
      ]),
      exampleCard("Ví dụ minh hoạ 1: đi qua hai cổng NAND phía trước rồi tới lõi", {
        given: "Q đang bằng 0 (nên " + ov("Q") + " = 1). Cho ba khoảng liên tiếp có (E, S, R) lần lượt là (0, 1, 1), (1, 1, 0), (1, 0, 0). Tính " + ov("S") + ", " + ov("R") + " của lõi và Q sau mỗi khoảng.",
        steps: [
          ["Khoảng 1, (E, S, R) = (0, 1, 1): NAND3 và NAND4 đều có ngõ vào E = 0 nên " + ov("S") + " = " + ov("R") + " = 1. Lõi nhận (1, 1) nên giữ: Q = 0.", "NAND chỉ cần một ngõ vào bằng 0 là ra 1. Vì thế S = R = 1 ở đây bị chặn hoàn toàn."],
          ["Khoảng 2, (1, 1, 0): " + ov("S") + " = NOT(1·1) = 0, " + ov("R") + " = NOT(1·0) = 1. Lõi nhận (0, 1): đặt, nên Q = 1 và " + ov("Q") + " = 0.", "Với E = 1, mỗi NAND chỉ đảo ngõ vào còn lại; lõi nhận (0, 1) là hàng đặt của flip-flop R'S'."],
          ["Khoảng 3, (1, 0, 0): " + ov("S") + " = NOT(1·0) = 1, " + ov("R") + " = NOT(1·0) = 1. Lõi nhận (1, 1) nên giữ: Q vẫn bằng 1.", "Khi S = R = 0, cả hai NAND đều ra 1 dù E = 1; lõi giữ giá trị đã đặt ở khoảng 2."],
        ],
        result: "Q = <strong>0, 1, 1</strong>; " + ov("S") + " của lõi = 1, 0, 1; " + ov("R") + " của lõi = 1, 1, 1.",
        check: "Đối chiếu hai thẻ “E = 0: cửa đóng” và “E = 1: cửa mở” ở trên: E = 0 thì giữ; E = 1, S = 1 thì đặt; S = R = 0 thì lõi nhận (1, 1) nên giữ, khớp. Mô phỏng ở mức cổng (hai NAND nối chéo, lặp tới khi ổn định) cũng cho kết quả trùng.",
        mistake: "Đọc S = 1 ở khoảng 2 như ngõ " + ov("S") + " = 1 của flip-flop R'S' sẽ cho lõi nhận (1, 0) và Q = 0: sai. S, R ở ngoài tích cực mức <strong>cao</strong>, và cổng NAND phía trước đã đảo chúng thành " + ov("S") + " = 0.",
      }),
      el("h3", { text: "Ký hiệu khối" }),
      el("div", { class: "card", style: { display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap", justifyContent: "center" } }, [
        el("div", { style: { width: "130px", maxWidth: "100%" } }, [ffSymbol("SR_EN", { label: "RS có E" })]),
        el("div", { class: "small text-2", style: { flex: "1 1 220px" }, html: "Khối có ba ngõ vào S, E, R ở bên trái và hai ngõ ra Q, " + ov("Q") + " ở bên phải. Không có tam giác clock: mạch này phản ứng theo <em>mức</em> của E, không phải theo cạnh xung (khác biệt này là chủ đề bài sau)." }),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Ghi chú tên gọi: " }),
        el("span", { html: "giáo trình gọi mạch này là “flip-flop RS có ngõ cho phép E”. Nhiều sách khác gọi là <em>chốt SR có cổng</em> (gated SR latch). Cùng một mạch." }),
      ]),
      el("div", { class: "card card-soft-sky", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ thực tế: ô nhớ 1 bit của một bảng điều khiển", style: { marginTop: 0 } }),
        el("div", { style: { lineHeight: "1.8" }, html:
          "Một bảng điều khiển có đèn báo “sự cố”. Đèn nối vào Q của flip-flop RS có E. Mạch cảm biến đưa tín hiệu vào S và R, còn bộ điều khiển chung chỉ đặt <strong>E = 1 trong khoảnh khắc “ghi”</strong>, giống một nút “lưu”.<br>" +
          "Ví dụ Q đang bằng 0. Cảm biến báo S = 1 trong lúc E = 0: đèn vẫn tắt, vì lệnh bị chặn. Khi bộ điều khiển đặt E = 1, lệnh đặt có tác dụng, Q = 1 và đèn sáng. Hạ E về 0, đèn vẫn sáng dù cảm biến thôi báo.<br>" +
          "<strong>Thiếu E thì hỏng gì?</strong> Đèn đổi theo từng tia nhiễu trên dây cảm biến, ở bất kỳ lúc nào, nên người trực không biết đèn đang báo gì. Ý tưởng “chỉ ghi khi có tín hiệu cho phép” cũng là cách ghi vào các ô nhớ trong thanh ghi và bộ nhớ: mỗi ô chỉ đổi khi đường ghi được bật.<br>" +
          "<strong>Hãy thử:</strong> ở thử thách 1 và 2 của phần thực hành, bật S khi E = 0, rồi bật E = 1 và so với câu chuyện của đèn báo." }),
      ]),
      p("<strong>Tóm ý:</strong> hai cổng NAND thêm vào làm E = 0 ép lõi về trạng thái giữ; E = 1 thì để S, R đi qua (đã đảo) vào lõi."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const sbarOf = (i) => nand(SEQ.E[i], SEQ.S[i]);
  const rbarOf = (i) => nand(SEQ.E[i], SEQ.R[i]);
  const seqSim = simulateLatch("SR_EN", SEQ.E.map((e, i) => ({ E: e, S: SEQ.S[i], R: SEQ.R[i] })), 0);

  container.appendChild(
    section(
      "Bảng chức năng và ví dụ từng bước",
      el("h3", { text: "Lập bảng chức năng" }),
      p(
        "<strong>Bảng chức năng</strong> (function table) liệt kê ngõ vào của một flip-flop và kết quả ở ngõ ra. Với mạch này ta chỉ cần nhớ hai việc: tính " + ov("S") + ", " + ov("R") + " của lõi, rồi tra bảng của flip-flop R'S'. <span class='small text-2'>(Giáo trình gọi bảng này là “bảng trạng thái”; bài này dùng tên “bảng chức năng”.)</span>",
      ),
      functionTableWithCore(),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Ký hiệu X (tùy định, don't care): " }),
        el("span", { html: "giống ô X trong bìa Karnaugh, X nghĩa là “giá trị nào cũng cho cùng một kết quả”. Ở hàng đầu, E = 0 thì S, R bằng 0 hay 1 đều không ảnh hưởng, nên ta ghi X." }),
      ]),
      p("<strong>Vì sao hàng cuối là cấm?</strong> E = S = R = 1 cho " + ov("S") + " = " + ov("R") + " = 0, đúng là hàng cấm của flip-flop R'S' (Q = " + ov("Q") + " = 1). Việc thêm E không làm hàng cấm biến mất."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lỗi hay gặp: " }),
        el("span", { html: "quên rằng S = R = 1 vẫn bị cấm khi E = 1. E chỉ “khóa” được mạch khi E = 0; mở khóa rồi thì ta phải tự tránh ra lệnh đặt và xóa cùng lúc." }),
      ]),

      exampleCard("Ví dụ minh hoạ 2: một hàng của bảng phải đúng với cả hai trạng thái trước", {
        given: "Kiểm hàng (E, S, R) = (1, 1, 0) của bảng chức năng: lần lượt giả sử Q trước đó là 0 rồi là 1, tính Q mới.",
        steps: [
          ["Tính ngõ của lõi: " + ov("S") + " = NOT(1·1) = 0, " + ov("R") + " = NOT(1·0) = 1. Hai giá trị này không phụ thuộc Q trước đó.", "Hai cổng NAND3, NAND4 chỉ nhận E, S, R; chúng không nối với Q."],
          ["Trường hợp Qₙ = 0, " + ov("Q") + " = 1: " + ov("S") + " = 0 là một ngõ vào 0 của NAND1 nên Q = 1. Q = 1 cùng " + ov("R") + " = 1 vào NAND2 cho " + ov("Q") + " = 0.", "NAND1 có một ngõ vào bằng 0 thì ra 1, không cần biết ngõ hồi tiếp."],
          ["Trường hợp Qₙ = 1, " + ov("Q") + " = 0: NAND1 vẫn có " + ov("S") + " = 0 nên Q = 1, và " + ov("Q") + " = NOT(1·1) = 0. Không có gì đổi.", "Lệnh đặt cho cùng một kết quả dù trước đó Q là bao nhiêu."],
        ],
        result: "Cả hai trường hợp đều cho Q = 1, " + ov("Q") + " = 0. Vì vậy ô Q của hàng này ghi cố định <strong>1</strong>, không cần ghi Qₙ.",
        check: "Khác với hàng “giữ”, ô Q ghi Qₙ vì kết quả đi theo trạng thái cũ. Thử mọi tổ hợp (E, S, R) không cấm × Qₙ ∈ {0, 1} ở mức cổng đều khớp với bảng.",
        mistake: "Ghi Qₙ cho hàng đặt vì nghĩ “mạch luôn phụ thuộc trạng thái cũ”. Chỉ hàng giữ mới phụ thuộc Qₙ; hàng đặt và xóa cho kết quả cố định.",
      }),
      exampleCard("Ví dụ minh hoạ 3: vì sao hạ E sau tổ hợp cấm cho kết quả không đoán trước", {
        given: "E = S = R = 1 (hàng cấm), sau đó E hạ về 0. Hỏi Q sau khi hạ E.",
        steps: [
          ["Khi E = S = R = 1: " + ov("S") + " = " + ov("R") + " = 0 nên cả hai NAND của lõi ra 1: Q = " + ov("Q") + " = 1.", "Mỗi NAND của lõi có một ngõ vào 0 nên ra 1; đây chính là hàng cấm."],
          ["Hạ E về 0: " + ov("S") + " và " + ov("R") + " cùng quay về 1 một lúc. Lõi nhận (1, 1), tức “giữ”, nhưng giá trị cần giữ là Q = " + ov("Q") + " = 1, không phải một trạng thái hợp lệ.", "Mỗi NAND khi đó có công thức Q = NOT(" + ov("Q") + "), " + ov("Q") + " = NOT(Q): chúng đẩy nhau về hướng ngược lại."],
          ["Hai trạng thái ổn định của lõi với (1, 1) là (Q, " + ov("Q") + ") = (0, 1) hoặc (1, 0): thử vào Q = NOT(" + ov("Q") + ") và " + ov("Q") + " = NOT(Q) thì cả hai đều thỏa. Cổng nào đổi trước thì mạch rơi vào trạng thái đó.", "Tốc độ hai cổng không bao giờ giống hệt nhau, và ta không biết cổng nào nhanh hơn."],
        ],
        result: "Q có thể là 0 hoặc 1, <strong>không đoán trước được</strong>.",
        check: "Thử bốn cặp (Q, " + ov("Q") + ") với hai ngõ của lõi cùng bằng 1: chỉ (0, 1) và (1, 0) ổn định, còn (0, 0) và (1, 1) thì không. Chỉ trong mô hình lý tưởng (hai cổng trễ bằng nhau tuyệt đối, đổi đồng thời) mạch mới dao động (1, 1) → (0, 0) → (1, 1) → …; mạch thật luôn có một cổng nhanh hơn nên rơi vào (0, 1) hoặc (1, 0).",
        mistake: "Kết luận “E = 0 nên giữ, Q vẫn bằng 1”. Q = " + ov("Q") + " = 1 không phải trạng thái giữ được, nên chữ “giữ” ở đây không có nghĩa.",
      }),
      el("h3", { text: "Theo dõi một chuỗi thời gian" }),
      p("Giả sử Q ban đầu bằng 0. Mỗi cột dưới đây là một khoảng thời gian, trong khoảng đó E, S, R đứng yên. Ta đi qua ba cột đầu thật chậm."),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("ol", { style: { lineHeight: "1.9", margin: 0, paddingLeft: "20px" } }, [
          el("li", { html: "<strong>Khoảng 1:</strong> E = 0, S = 1, R = 0. NAND3 có ngõ vào E = 0 nên " + ov("S") + " = 1. NAND4 cũng có E = 0 nên " + ov("R") + " = 1. Lõi nhận (1, 1) = giữ nguyên, nên Q vẫn là 0. <em>Lệnh đặt (S = 1) bị E chặn lại.</em>" }),
          el("li", { html: "<strong>Khoảng 2:</strong> E = 1, S = 1, R = 0. " + ov("S") + " = NOT(1·1) = 0, " + ov("R") + " = NOT(1·0) = 1. Lõi nhận (0, 1) = đặt, nên Q = 1. <em>Lần này E đã mở cửa.</em>" }),
          el("li", { html: "<strong>Khoảng 3:</strong> E = 1, S = 0, R = 0. " + ov("S") + " = NOT(1·0) = 1, " + ov("R") + " = 1. Lõi nhận (1, 1) = giữ, nên Q vẫn là 1 (mạch nhớ lại lệnh đặt ở khoảng 2)." }),
        ]),
      ]),
      p("<strong>Dự đoán trước:</strong> ở khoảng 4, E = 0, S = 0, R = 1. Nếu E bằng 1 thì Q sẽ là bao nhiêu? Còn với E = 0 thì Q là bao nhiêu? Hãy nghĩ rồi bấm nút bên dưới để xem cả bảng."),
      sequenceReveal(sbarOf, rbarOf, seqSim),
      el("div", { class: "small text-2", style: { marginTop: "8px" }, html: "Với E = 1 ở khoảng 4, R = 1 sẽ xóa Q về 0. Nhưng vì E = 0, Q vẫn là 1: chính E đã chặn lệnh xóa. Hãy đối chiếu hai cột 4 và 7 để thấy lệnh R = 1 chỉ có tác dụng khi E = 1." }),
      el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
        el("strong", { text: "Lỗi hay gặp: " }),
        el("span", { html: "nghĩ rằng E = 0 thì Q = 0. Không đúng: E = 0 nghĩa là <strong>giữ</strong> giá trị đang có (cột 4, 5 ở trên: Q vẫn bằng 1), không phải xóa." }),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Tự thử: " }),
        el("span", { html: "Q đang bằng 1. Cho hai khoảng liên tiếp (E, S, R) = (1, 0, 1) rồi (0, 1, 1). Q sau mỗi khoảng là bao nhiêu? Hãy dự đoán rồi mở đáp án." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Khoảng 1: " + ov("S") + " = 1, " + ov("R") + " = 0 nên xóa, Q = 0. Khoảng 2: E = 0 nên " + ov("S") + " = " + ov("R") + " = 1, Q giữ nguyên là 0. Dù S = R = 1 (nếu E = 1 sẽ là tổ hợp cấm), E = 0 đã khóa nên không có chuyện gì xảy ra." }),
        ]),
      ]),

      el("h3", { text: "Hạn chế: E kéo dài thì Q có thể đổi nhiều lần" }),
      p("Giả sử E = 1 suốt 5 khoảng liên tiếp (một lần “mở cửa” kéo dài). Trong lúc cửa mở, S lên 1 rồi xuống, sau đó R lên 1 rồi xuống. Q ban đầu bằng 0."),
      limitDiagram(),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Khoảng 2: S = 1 nên Q đổi 0 → 1." }),
        el("li", { html: "Khoảng 3: S = R = 0 nên giữ, Q vẫn là 1." }),
        el("li", { html: "Khoảng 4: R = 1 nên Q đổi 1 → 0." }),
      ]),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Vấn đề: " }),
        el("span", { html: "chỉ trong <em>một</em> lần E = 1, Q đã đổi <strong>hai</strong> lần. Số lần đổi phụ thuộc E dài bao lâu và S, R thay đổi bao nhiêu lần, mà ta thường không kiểm soát được. Điều ta muốn là: mỗi lần cho phép, flip-flop đổi tối đa một lần. Bài sau sẽ giải quyết bằng xung clock." }),
      ]),
      exampleCard("Ví dụ minh hoạ 4: một xung nhiễu ngắn lọt vào khi E còn mở", {
        given: "Q ban đầu bằng 0, E = 1 suốt bốn khoảng. Ta muốn Q luôn bằng 0 (R = 0 suốt), nhưng S bị nhiễu lên 1 trong đúng khoảng 2: (S, R) = (0, 0), (1, 0), (0, 0), (0, 0). Tìm Q. Rồi làm lại với E = 0 suốt bốn khoảng.",
        steps: [
          ["Khoảng 1: (E, S, R) = (1, 0, 0), lõi nhận (1, 1) nên giữ: Q = 0.", "S = R = 0 là hàng giữ."],
          ["Khoảng 2: (1, 1, 0), " + ov("S") + " = 0 nên đặt: Q = 1.", "E = 1 nên nhiễu S = 1 được coi như một lệnh đặt thật."],
          ["Khoảng 3 và 4: (1, 0, 0), giữ nên Q vẫn bằng 1.", "Nhiễu đã biến mất nhưng không có lệnh xóa; flip-flop nhớ giá trị sai."],
          ["Với E = 0 suốt bốn khoảng: mọi khoảng có " + ov("S") + " = " + ov("R") + " = 1 nên Q = 0, 0, 0, 0.", "E = 0 chặn cả nhiễu lẫn lệnh thật."],
        ],
        result: "E = 1: Q = <strong>0, 1, 1, 1</strong> (nhiễu bị ghi lại). E = 0: Q = <strong>0, 0, 0, 0</strong>.",
        check: "Mô phỏng cả hai chuỗi cho kết quả trùng. Ví dụ này cho thấy hạn chế từ hai phía: E mở lâu thì nhiễu cũng được ghi, và Q đổi ngay trong lúc E còn bằng 1.",
        mistake: "Cho rằng “S chỉ nhiễu một khoảnh khắc nên Q hầu như không bị ảnh hưởng”. Chỉ cần một khoảng ngắn là đủ để đặt Q = 1 và Q giữ lại mãi.",
      }),
      p("<strong>Tóm ý:</strong> bảng chức năng của mạch có E gồm một hàng “E = 0: giữ” và bốn hàng giống R'S' nhưng tích cực mức cao; E kéo dài thì Q có thể đổi nhiều lần."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  const practiceSim = simulateLatch("SR_EN", PRACTICE.E.map((e, i) => ({ E: e, S: PRACTICE.S[i], R: PRACTICE.R[i] })), 0);
  container.appendChild(
    section(
      "Thực hành: bật khóa E và xem tín hiệu lan qua mạch",
      el("h3", { text: "A. Sơ đồ cổng" }),
      p("Bấm vào các ngõ vào E, S, R (hoặc nút bên dưới). Dây màu cam mang mức 1, dây màu xanh mang mức 0. <strong>Hãy đoán Q trước khi bấm</strong>, rồi so với kết quả. Bảng chức năng bên dưới tô sáng hàng đang áp dụng."),
      gatedLatch({ variant: "SR_EN" }),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Ba thử thách: " }),
        el("ol", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "Giữ E = 0 rồi bật S, tắt S, bật R, tắt R. Q có đổi không? Hai ngõ của lõi bằng bao nhiêu?" }),
          el("li", { html: "Bật E = 1 rồi bật S để đặt Q = 1. Tắt S, tắt E. Q có còn bằng 1 không? Vì sao?" }),
          el("li", { html: "Đặt E = 1, S = 1, R = 1 (cấm), sau đó hạ E về 0. Lặp lại vài lần (bật E, hạ E) và để ý Q: có khi ra 0, có khi ra 1. Lý do: hạ E làm hai ngõ của lõi cùng về 1 một lúc, đúng tình huống “thả cả hai cùng lúc” ở bài trước, nên kết quả không đoán trước được." }),
        ]),
      ]),

      el("h3", { text: "B. Dự đoán Q trên giản đồ thời gian" }),
      p("Giản đồ dưới có 8 khoảng, Q ban đầu bằng 0. Hai hàng " + ov("S") + " và " + ov("R") + " (ngõ của lõi) đã được tính sẵn để bạn dựa vào. Hãy bấm vào từng ô của hàng Q (trống) để chọn 0 hoặc 1, rồi bấm Kiểm tra. Nhắc lại: lõi nhận (1, 1) thì giữ giá trị của khoảng trước."),
      timingPractice({
        mode: "slot",
        edge: "none",
        labels: ["1", "2", "3", "4", "5", "6", "7", "8"],
        signals: [
          { name: "E", kind: "bit", values: PRACTICE.E },
          { name: "S", kind: "bit", values: PRACTICE.S },
          { name: "R", kind: "bit", values: PRACTICE.R },
          { name: "S", bar: true, kind: "bit", role: "output", values: PRACTICE.E.map((e, i) => nand(e, PRACTICE.S[i])) },
          { name: "R", bar: true, kind: "bit", role: "output", values: PRACTICE.E.map((e, i) => nand(e, PRACTICE.R[i])) },
          { name: "Q", kind: "bit", role: "output", values: [] },
        ],
        target: 5,
        answer: practiceSim.map((r) => r.q),
      }),
      el("div", { class: "small text-2", style: { marginTop: "6px" }, html: "Gợi ý nếu bị kẹt: tìm các khoảng có E = 0 trước, ở đó Q chép lại khoảng trước. Sau đó xét các khoảng E = 1." }),

      el("h3", { text: "C. Tự vẽ: bạn là người điều khiển" }),
      p("Bấm vào ô của các hàng E, S, R để đổi 0 ↔ 1, hàng Q được tính lại ngay. Hãy thử tạo một tình huống mà E = 1 kéo dài và Q đổi hai lần, hoặc tạo một cột có E = S = R = 1."),
      sandbox(),
      p("<strong>Tóm ý:</strong> E = 0 thì mọi thay đổi của S, R bị bỏ qua; Q chỉ đổi ở những khoảng có E = 1 và S hoặc R bằng 1."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("gated-sr-latch", [
      {
        prompt: "Khi E = 0, flip-flop RS có ngõ cho phép E ở trạng thái nào?",
        options: [{ label: "Xóa (Q = 0)" }, { label: "Đặt (Q = 1)" }, { label: "Giữ nguyên, bất chấp S và R" }, { label: "Cấm" }],
        answer: 2,
        hint: "E = 0 làm " + ov("S") + " và " + ov("R") + " của lõi bằng mấy?",
        explanation: "NAND3 và NAND4 đều có một ngõ vào bằng 0 (là E), nên " + ov("S") + " = " + ov("R") + " = 1. Lõi nhận (1, 1) nên giữ nguyên.",
      },
      {
        prompt: "E = 1, S = 0, R = 1. Q bằng?",
        options: [{ label: "0" }, { label: "1" }, { label: "Qₙ (giữ nguyên)" }, { label: "Cấm" }],
        answer: 0,
        hint: "Tính " + ov("S") + " = NOT(E·S) và " + ov("R") + " = NOT(E·R) trước.",
        explanation: ov("S") + " = NOT(1·0) = 1 và " + ov("R") + " = NOT(1·1) = 0. Lõi nhận (1, 0): xóa, nên Q = 0.",
      },
      {
        prompt: "Trong flip-flop RS có E, các ngõ vào S và R tích cực ở mức nào (khi E = 1)?",
        options: [{ label: "Mức thấp" }, { label: "Mức cao" }, { label: "S mức thấp, R mức cao" }, { label: "Tùy vào E" }],
        answer: 1,
        hint: ov("S") + " = NOT(E·S). S phải bằng bao nhiêu để " + ov("S") + " = 0?",
        explanation: "Cổng NAND phía trước đã đảo. Khi E = 1, S = 1 mới làm " + ov("S") + " của lõi bằng 0 (lệnh đặt). Vậy S, R tích cực mức cao.",
      },
      {
        prompt: "Ngõ vào E = 1, S = 1, R = 1 cho kết quả nào?",
        options: [{ label: "Giữ nguyên" }, { label: "Đảo trạng thái" }, { label: "Q = " + ov("Q") + " = 1 (cấm)" }, { label: "Q = " + ov("Q") + " = 0" }],
        answer: 2,
        hint: "Tính " + ov("S") + " và " + ov("R") + " của lõi, rồi nhớ lại hàng cấm của flip-flop R'S'.",
        explanation: ov("S") + " = " + ov("R") + " = 0, đây là tổ hợp cấm của flip-flop R'S' dùng NAND: cả hai cổng đều ra 1.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "Q ban đầu bằng 1. Cho năm khoảng liên tiếp có (E, S, R) lần lượt là (1, 0, 0), (0, 0, 1), (1, 0, 1), (0, 1, 0), (1, 1, 0). Tìm Q sau mỗi khoảng.",
        ["Khoảng nào có E = 0 thì Q chép lại giá trị của khoảng trước."],
        "Q = <strong>1, 1, 0, 0, 1</strong>.<br>Khoảng 1: E = 1, S = R = 0 nên giữ, Q = 1. Khoảng 2: E = 0 nên giữ, Q = 1 (lệnh R = 1 bị chặn). Khoảng 3: E = 1, S = 0, R = 1 nên xóa, Q = 0. Khoảng 4: E = 0 nên giữ, Q = 0 (lệnh S = 1 bị chặn). Khoảng 5: E = 1, S = 1, R = 0 nên đặt, Q = 1.",
      ),
      exercise(
        "Bài 2 (cơ bản)",
        "Với chuỗi ở bài 1, viết " + ov("S") + " và " + ov("R") + " của lõi cho từng khoảng.",
        ["Dùng " + ov("S") + " = NOT(E·S) và " + ov("R") + " = NOT(E·R). Khoảng có E = 0 cho ngay (1, 1)."],
        ov("S") + " = <strong>1, 1, 1, 1, 0</strong>; " + ov("R") + " = <strong>1, 1, 0, 1, 1</strong>.<br>Khoảng 3: " + ov("R") + " = NOT(1·1) = 0. Khoảng 5: " + ov("S") + " = NOT(1·1) = 0. Các khoảng còn lại đều có ít nhất một ngõ vào NAND bằng 0 nên ra 1.",
      ),
      exercise(
        "Bài 3 (khó, giải thích bằng lời)",
        "Trong <em>một</em> lần E = 1 kéo dài, S lên 1 rồi xuống 0, sau đó R lên 1 rồi xuống 0 (không bao giờ cùng lúc). Q ban đầu bằng 0. Q thay đổi mấy lần trong lần cho phép đó? Hãy <strong>giải thích bằng lời</strong> vì sao đó là vấn đề khi ta muốn “mỗi lần cho phép, flip-flop chỉ đổi một lần”.",
        [
          "E = 1 suốt thời gian đó, nên mọi thay đổi của S và R đều có tác dụng.",
          "Đếm lần đặt (S = 1), rồi đến lần xóa (R = 1). Sau mỗi lần, Q là bao nhiêu?",
        ],
        "Q đổi <strong>2 lần</strong>: 0 → 1 khi S = 1, rồi 1 → 0 khi R = 1.<br>Vấn đề: khi cửa E còn mở, flip-flop làm theo mọi lệnh S, R xuất hiện. Số lần đổi phụ thuộc E dài bao lâu và S, R đổi bao nhiêu lần, nên ta không kiểm soát được. Cần một cách rút ngắn thời gian “cửa mở” để mỗi lần chỉ có tối đa một lần đổi: đó là xung clock ở bài sau.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>E = 0 khóa flip-flop</strong>: " + ov("S") + " = " + ov("R") + " = 1 nên lõi giữ nguyên, bất chấp S và R.",
        "<strong>E = 1 mở cửa</strong>: mạch hoạt động như flip-flop R'S' nhưng S, R <strong>tích cực mức cao</strong> (S = 1 đặt, R = 1 xóa). Ví dụ thực tế: đèn báo trên bảng điều khiển chỉ đổi khi bộ điều khiển đặt E = 1.",
        "<strong>S = R = 1 khi E = 1 vẫn là cấm</strong> (Q = " + ov("Q") + " = 1); E chỉ khóa được khi E = 0.",
        "Nếu E = 1 kéo dài, Q có thể đổi <strong>nhiều lần</strong> theo S, R. Bài sau: <strong>xung clock và kích cạnh</strong>, cách làm cho mỗi lần cho phép chỉ đổi tối đa một lần.",
      ]),
    ),
  );
}

// ============================================================================
// Static / semi-static pieces (section 4)
// ============================================================================
// Thẻ ví dụ: đề -> các bước (mỗi bước kèm lý do) -> đáp án ẩn trong <details>.
function exampleCard(title, { given, steps, result, check, mistake }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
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

function bitTd(v, extra = {}) {
  const bg = v === 1 ? COLORS.logic1Bg : v === 0 ? COLORS.logic0Bg : "transparent";
  return el("td", { class: "mono", style: { textAlign: "center", background: bg, ...extra }, text: String(v) });
}

// Bảng chức năng có thêm hai cột S̄, R̄ của lõi.
function functionTableWithCore() {
  const Qn = "Qₙ";
  const rows = [
    [0, "X", "X", 1, 1, Qn, ov(Qn), "Giữ (E = 0)"],
    [1, 0, 0, 1, 1, Qn, ov(Qn), "Giữ"],
    [1, 0, 1, 1, 0, 0, 1, "Xóa"],
    [1, 1, 0, 0, 1, 1, 0, "Đặt"],
    [1, 1, 1, 0, 0, 1, 1, "Cấm"],
  ];
  const head = ["E", "S", "R", ov("S") + " của lõi", ov("R") + " của lõi", "Q", ov("Q"), "Trạng thái"];
  const cell = (v) =>
    typeof v === "number"
      ? bitTd(v)
      : el("td", { class: "mono", style: { textAlign: "center", color: v === "X" ? COLORS.text2 : COLORS.text }, html: String(v) });
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
      el("tbody", {}, rows.map((r) =>
        el("tr", {}, [
          ...r.slice(0, 7).map(cell),
          el("td", { style: { color: r[7] === "Cấm" ? COLORS.error : "inherit", fontWeight: r[7] === "Cấm" ? "700" : "400" }, text: r[7] }),
        ]))),
    ]),
  ]);
}

// Bảng 8 cột: hàng E, S, R luôn hiện; S̄, R̄, Q, ghi chú ẩn tới khi học viên bấm.
function sequenceReveal(sbarOf, rbarOf, sim) {
  const host = el("div", { class: "card", style: { overflowX: "auto" } });
  const msg = el("div", { class: "small text-2", style: { marginTop: "8px" } });
  let shown = false;
  const btn = el("button", { class: "btn btn-outline btn-sm", text: "Hiện kết quả", onclick: () => { shown = !shown; draw(); } });

  function draw() {
    btn.textContent = shown ? "Ẩn kết quả (dự đoán lại)" : "Hiện kết quả";
    const hid = () => el("td", { class: "mono", style: { textAlign: "center", color: COLORS.text3 }, text: "?" });
    const line = (label, cells, hidden) =>
      el("tr", {}, [el("th", { style: { textAlign: "left" }, html: label }), ...cells.map((c) => (hidden && !shown ? hid() : c))]);
    const nums = (arr) => arr.map((v) => bitTd(v));
    const table = el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, [el("th", { text: "Khoảng" }), ...SEQ.E.map((_, i) => el("th", { style: { textAlign: "center" }, text: String(i + 1) }))])]),
      el("tbody", {}, [
        line("E", nums(SEQ.E)),
        line("S", nums(SEQ.S)),
        line("R", nums(SEQ.R)),
        line(ov("S") + " của lõi", nums(SEQ.E.map((_, i) => sbarOf(i))), true),
        line(ov("R") + " của lõi", nums(SEQ.E.map((_, i) => rbarOf(i))), true),
        line("Q", sim.map((r) => bitTd(r.q, { fontWeight: "700" })), true),
        line("Ghi chú", SEQ.notes.map((n) => el("td", { class: "small", style: { textAlign: "center", minWidth: "74px" }, text: n })), true),
      ]),
    ]);
    host.replaceChildren(table);
    msg.textContent = shown ? "Đọc từng cột: nếu E = 0 thì hai ngõ của lõi đều bằng 1 và Q chép lại giá trị cũ." : "";
  }
  draw();
  return el("div", {}, [host, el("div", { class: "row", style: { marginTop: "8px", gap: "8px" } }, [btn]), msg]);
}

// Giản đồ minh họa hạn chế E kéo dài.
function limitDiagram() {
  const E = [1, 1, 1, 1, 1];
  const S = [0, 1, 0, 0, 0];
  const R = [0, 0, 0, 1, 0];
  const sim = simulateLatch("SR_EN", E.map((e, i) => ({ E: e, S: S[i], R: R[i] })), 0);
  return el("div", { class: "card" }, [
    timingDiagram({
      mode: "slot",
      edge: "none",
      steps: 5,
      labels: ["1", "2", "3", "4", "5"],
      highlightStep: [1, 3],
      signals: [
        { name: "E", kind: "bit", values: E },
        { name: "S", kind: "bit", values: S },
        { name: "R", kind: "bit", values: R },
        { name: "Q", kind: "bit", role: "output", values: sim.map((r) => r.q) },
      ],
    }),
    el("div", { class: "small text-2", style: { marginTop: "6px" }, text: "Hai cột được tô màu là hai lúc Q đổi trong cùng một lần E = 1." }),
  ]);
}

// ============================================================================
// Interactive pieces (section 5)
// ============================================================================

// Tính Q cho chuỗi E, S, R (Q ban đầu = 0). Có xét hậu quả của trạng thái cấm:
// sau khi thoát cấm bằng lệnh giữ, hai ngõ của lõi cùng về 1 nên Q không đoán trước được ("x")
// cho tới khi gặp lệnh đặt hoặc xóa.
function sandboxQ(E, S, R) {
  const out = [];
  const forbidden = [];
  let q = 0;
  let unknown = false;
  let afterForbidden = false;
  for (let i = 0; i < E.length; i++) {
    const r = latchNext("SR_EN", { E: E[i], S: S[i], R: R[i] }, q === "x" ? 0 : q);
    if (r.mode === "forbidden") {
      out.push(1);
      forbidden.push(i);
      q = 1;
      unknown = false;
      afterForbidden = true;
    } else if (r.mode === "hold") {
      if (afterForbidden || unknown) {
        unknown = true;
        out.push("x");
      } else {
        out.push(q);
      }
      afterForbidden = false;
    } else {
      q = r.q;
      unknown = false;
      afterForbidden = false;
      out.push(q);
    }
  }
  return { q: out, forbidden };
}

function sandbox() {
  const state = {
    E: [1, 1, 0, 0, 1, 1, 0, 0],
    S: [1, 0, 1, 0, 0, 0, 0, 0],
    R: [0, 0, 0, 0, 1, 0, 0, 0],
  };
  const holder = el("div");
  const msg = el("div", { class: "small", style: { marginTop: "8px", lineHeight: "1.7" } });

  function draw() {
    const { q, forbidden } = sandboxQ(state.E, state.S, state.R);
    let changes = 0;
    let prev = 0;
    for (const v of q) {
      if (v !== "x" && prev !== "x" && v !== prev) changes += 1;
      prev = v;
    }
    const hasX = q.includes("x");
    holder.replaceChildren(
      timingDiagram({
        mode: "slot",
        edge: "none",
        steps: 8,
        labels: ["1", "2", "3", "4", "5", "6", "7", "8"],
        highlightStep: forbidden,
        signals: [
          { name: "E", kind: "bit", values: state.E, editable: true },
          { name: "S", kind: "bit", values: state.S, editable: true },
          { name: "R", kind: "bit", values: state.R, editable: true },
          { name: "Q", kind: "bit", role: "output", values: q },
        ],
        onToggle: (k, i, v) => {
          state[["E", "S", "R"][k]][i] = v;
          draw();
        },
      }),
    );
    const lines = [`Q đổi giá trị ${changes} lần trong 8 khoảng (Q ban đầu = 0).`];
    if (forbidden.length) {
      lines.push(`<span style="color:${COLORS.error}"><strong>Tổ hợp cấm</strong> ở khoảng ${forbidden.map((i) => i + 1).join(", ")} (E = S = R = 1): Q = ${ov("Q")} = 1, hai ngõ ra không còn ngược nhau.</span>`);
    }
    if (hasX) {
      lines.push("Ô gạch chéo (x): sau tổ hợp cấm, hai ngõ của lõi cùng thả về 1, nên Q không đoán trước được cho tới khi có lệnh đặt hoặc xóa.");
    }
    msg.innerHTML = lines.join("<br>");
  }
  draw();

  return el("div", { class: "card" }, [
    holder,
    msg,
    el("div", { class: "row", style: { marginTop: "10px", gap: "8px", flexWrap: "wrap" } }, [
      el("button", {
        class: "btn btn-outline btn-sm",
        text: "Xóa hết về 0",
        onclick: () => {
          state.E.fill(0); state.S.fill(0); state.R.fill(0);
          draw();
        },
      }),
      el("button", {
        class: "btn btn-outline btn-sm",
        text: "Mẫu: E = 1 kéo dài, Q đổi hai lần",
        onclick: () => {
          state.E = [1, 1, 1, 1, 1, 0, 0, 0];
          state.S = [0, 1, 0, 0, 0, 0, 0, 0];
          state.R = [0, 0, 0, 1, 0, 0, 0, 0];
          draw();
        },
      }),
    ]),
  ]);
}

