// Lesson 64: Thiết kế mạch đếm dùng FF JK (C8-L5).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, ov, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { kmapView } from "../utils/kmap-view.js";
import {
  designBoard, buildStateTable, deriveEquations, simulateAll, findLockouts, compareFFTypes, qNames,
} from "../utils/counter-design.js";
import { qBits } from "../utils/counter-sim.js";

const Qn = "Q<sub>n</sub>";
const Qn1 = "Q<sub>n+1</sub>";

export default {
  id: "counter-design-jk",
  order: 64,
  title: "Thiết kế mạch đếm dùng FF JK",
  subtitle: "Bảng kích thích JK có rất nhiều ô X — tận dụng chúng để có mạch gọn.",
  objective:
    "Áp dụng bảng kích thích FF JK để điền cột J, K cho mạch đếm; rút gọn với nhiều ô X; thiết kế mạch đếm lên 2 bit và mod 6 dùng FF JK, kiểm tra tự khởi động; so sánh ba loại FF T, D, JK.",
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
        el("li", { html: "<strong>điền</strong> cột J và K của một bảng trạng thái từ bảng kích thích FF JK, bằng mẹo “hàng " + Qn + " = 0 thì K = X, hàng " + Qn + " = 1 thì J = X”;" }),
        el("li", { html: "<strong>giải thích</strong> vì sao bảng kích thích JK có nhiều ô X và vì sao điều đó giúp bìa Karnaugh gộp được nhóm lớn;" }),
        el("li", { html: "<strong>thiết kế</strong> mạch đếm lên 2 bit và mod 6 dùng FF JK với <strong>hai</strong> bìa K cho mỗi FF, rồi <strong>kiểm tra</strong> tự khởi động;" }),
        el("li", { html: "<strong>nhận ra</strong> khi nào J = K và FF JK đang làm việc như một FF T;" }),
        el("li", { html: "<strong>so sánh</strong> độ phức tạp của mạch dùng FF T, FF D và FF JK." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại quy trình 6 bước ở bài 60, cách xử lý trạng thái không dùng ở bài 62, thiết kế bằng FF D ở bài 63, FF JK ở bài 47 và bảng kích thích JK ở bài 49.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: hai cách cùng đến một đích",
      p("Bạn muốn đi từ nhà đến trường. Có hai tuyến xe buýt khác nhau, cả hai đều tới đúng cổng trường. Khi chỉ đường cho một người bạn, bạn không cần chọn tuyến nào: tuyến nào cũng được. Trong thiết kế, “tuyến nào cũng được” nghĩa là ta được <strong>tự do</strong>, và sự tự do này thường dùng để làm cho mạch gọn hơn."),
      el("div", { class: "card card-soft-butter", style: { padding: "14px" } }, [
        el("strong", { text: "Câu hỏi: " }),
        el("span", { html: "FF JK đang có Q = 0 và ta muốn sau xung CK nó có Q = 1. Có mấy cách đặt (J, K) để làm được việc này? Nhớ lại bài 47: J = 1, K = 0 là “đặt”; J = 1, K = 1 là “đảo”. Dự đoán số cách, rồi bấm xem." }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Dự đoán trước, rồi bấm xem đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Có <strong>hai</strong> cách: (J, K) = (1, 0) đặt Q lên 1, hoặc (J, K) = (1, 1) đảo Q từ 0 lên 1. Cả hai cho cùng kết quả. Vậy J bắt buộc bằng 1, còn K bằng 0 hay 1 đều được: K là “gì cũng được”, ta viết <strong>K = X</strong>." }),
        ]),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Ví von này khác thực tế ở đâu? " }),
        el("span", { html: "hai tuyến xe buýt có thể tốn thời gian khác nhau, còn hai lệnh (1, 0) và (1, 1) cho kết quả giống hệt nhau ở cạnh CK kế tiếp. Điểm khác duy nhất nằm ở phần cứng: mỗi lệnh cần cổng logic khác nhau để tạo ra K." }),
      ]),
      p("Ở bài 63, bảng kích thích của FF D không có ô X nào, và phương trình D khá dài. Bảng của FF JK thì ngược lại: <em>một nửa</em> số ô là X. Càng nhiều ô X, bìa Karnaugh càng dễ gộp nhóm lớn. Bài này kiểm chứng điều đó."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi",
      el("h3", { text: "Nhớ lại: bảng kích thích của FF JK" }),
      el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
        el("strong", { text: "Nhớ lại bài 49: " }),
        el("span", { html: "<strong>bảng kích thích</strong> trả lời câu hỏi “muốn FF đi từ " + Qn + " sang " + Qn1 + " thì đặt J và K bằng bao nhiêu?”. Khác với <em>bảng đặc tính</em> (cho J, K, " + Qn + " rồi hỏi " + Qn1 + "), bảng kích thích đi theo chiều ngược lại." }),
      ]),
      excitationJKTable(),
      p("Ví dụ cho dòng 0 → 1: “đặt” (1, 0) hoặc “đảo” (1, 1) đều thành công, nên J = 1 còn K là X. Ba dòng còn lại suy ra tương tự; bạn đã làm ở bài 49 nên ở đây ta không suy lại."),

      el("h3", { text: "Mẹo điền nhanh cho bảng nhiều bit" }),
      p("Khi điền bảng trạng thái của mạch đếm, bạn không cần tra bảng bốn dòng cho từng ô. Chỉ cần nhìn giá trị hiện tại " + Qn + " của bit đó:"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>" + Qn + " = 0:</strong> <strong>K = X</strong> và <strong>J = " + Qn1 + "</strong>. (Bit đang là 0; muốn lên 1 thì J = 1, muốn ở 0 thì J = 0.)" }),
        el("li", { html: "<strong>" + Qn + " = 1:</strong> <strong>J = X</strong> và <strong>K = " + ov("Q<sub>n+1</sub>") + "</strong>. (Bit đang là 1; muốn về 0 thì K = 1, muốn ở lại 1 thì K = 0.)" }),
      ]),
      p("<strong>Vì sao K không quan trọng khi Q = 0?</strong> K là đường “đưa Q về 0” (lệnh xóa hoặc đảo). Nếu Q đã là 0 thì lệnh xóa không đổi gì; còn lệnh đảo chỉ xảy ra khi J = 1 và khi đó cũng đưa Q lên 1, giống lệnh đặt. Nên K không quyết định gì. Tương tự, khi Q = 1 thì J không quyết định gì. Đây cũng là lý do nửa số ô của bảng là X."),

      el("h3", { text: "Hai bìa K cho mỗi flip-flop" }),
      p("Mỗi FF D hoặc FF T có <strong>một</strong> ngõ vào nên cần một bìa K. FF JK có <strong>hai</strong> ngõ vào J và K nên cần hai bìa K: một cho J, một cho K. Mạch 3 bit có 6 cột (J2, K2, J1, K1, J0, K0). Với trạng thái không dùng (bài 62), ô tương ứng là X ở <em>cả hai</em> bìa."),

      el("h3", { text: "Khi J = K, FF JK trở thành FF T" }),
      p("Từ bài 47: J = K = 0 thì giữ, J = K = 1 thì đảo. Nếu hai phương trình giống nhau, J<sub>i</sub> = K<sub>i</sub> = A, thì FF đó giữ khi A = 0 và đảo khi A = 1; đó đúng là FF T với T = A. Ở kết quả bên dưới, bạn sẽ thấy nhiều FF của mạch đếm nhị phân rơi vào trường hợp này."),

      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Ba lỗi hay gặp: " }),
        el("ul", { style: { margin: "4px 0 0", paddingLeft: "20px", lineHeight: "1.7" } }, [
          el("li", { html: "Dùng <em>bảng đặc tính</em> (J, K, " + Qn + " → " + Qn1 + ") thay cho bảng kích thích (" + Qn + " → " + Qn1 + " ⇒ J, K). Cách tránh: ở bước 4, bạn đã biết " + Qn + " và " + Qn1 + " và cần <em>tìm</em> J, K." }),
          el("li", { html: "Điền 0 thay cho X. Nếu viết 0 thì bạn đã tự bỏ mất một nhóm có thể gộp, và phương trình dài ra không cần thiết." }),
          el("li", { html: "Quên rằng mỗi FF JK cần <strong>hai</strong> bìa K, nên bỏ sót một trong hai phương trình." }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> bảng kích thích JK: 0 → 0 là (0, X); 0 → 1 là (1, X); 1 → 0 là (X, 1); 1 → 1 là (X, 0). Mẹo: " + Qn + " = 0 thì K = X, " + Qn + " = 1 thì J = X."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const eqUp2 = design([0, 1, 2, 3], 2);
  const eqMod6 = design([0, 1, 2, 3, 4, 5], 3);
  const eqMod10 = design([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
  const card = (kids, extra = {}) => el("div", { class: "card card-soft-lavender", style: { padding: "14px", ...extra } }, kids);
  const small = (html, mt = "8px") => el("p", { class: "small text-2", style: { margin: mt + " 0 0" }, html });
  const reveal = (html) => el("details", { style: { marginTop: "6px" } }, [
    el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
    el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html }),
  ]);
  const ul = (items) => el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, items.map((h) => el("li", { html: h })));

  container.appendChild(
    section(
      "Ví dụ từng bước",
      // Ví dụ 1
      card([
        el("h3", { text: "Ví dụ 1: mạch đếm lên 2 bit (0 → 3 → 0) dùng FF JK", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Bước 1:</strong> 4 trạng thái nên cần n = 2 FF, loại FF JK. Không có trạng thái thừa." }),
          el("li", { html: "<strong>Bước 2–3:</strong> trình tự 00 → 01 → 10 → 11 → 00; cột trạng thái kế viết trong bảng bên dưới." }),
          el("li", { html: "<strong>Bước 4 (điền J, K):</strong> với mỗi bit, nhìn " + Qn + " và " + Qn1 + " rồi dùng mẹo. Ví dụ hàng 01 → 10: bit Q1 đi 0 → 1 nên (J1, K1) = (1, X); bit Q0 đi 1 → 0 nên (J0, K0) = (X, 1)." }),
        ]),
        stateTableJK(eqUp2, 2, false),
        el("ol", { start: 5, style: { lineHeight: "1.9", margin: "8px 0 0" } }, [
          el("li", { html: "<strong>Bước 5 (bốn bìa K):</strong> cột J0 (theo thứ tự ô 0 đến 3) là 1, X, 1, X và cột K0 là X, 1, X, 1. Mỗi ô đều là 1 hoặc X, nên một nhóm 4 ô phủ trọn bìa, cho <strong>J0 = 1, K0 = 1</strong>. Hai bìa của FF1 vẽ ở dưới." }),
        ]),
        kmapRow(eqUp2, ["J1", "K1"], 2),
        ul([
          "<strong>J1</strong> = 1 ở ô 1; ô 0 bằng 0; ô 2, 3 là X. Ô 1 gộp với ô X là ô 3 thành nhóm đôi {1, 3} (cột Q0 = 1), cho <strong>J1 = Q0</strong>.",
          "<strong>K1</strong> = 1 ở ô 3; ô 2 bằng 0; ô 0, 1 là X. Ô 3 gộp với ô X là ô 1 thành nhóm đôi {1, 3}, cho <strong>K1 = Q0</strong>.",
        ]),
        el("ol", { start: 6, style: { lineHeight: "1.9", margin: "8px 0 0" } }, [
          el("li", { html: "<strong>Bước 6 (kiểm tra hàng 01):</strong> Q0 = 1 nên J1 = K1 = 1, FF1 đảo từ 0 lên 1; J0 = K0 = 1 nên FF0 đảo từ 1 xuống 0. Kết quả 10, đúng. Hàng 10: Q0 = 0 nên J1 = K1 = 0, FF1 giữ 1; FF0 đảo lên 1. Kết quả 11, đúng." }),
        ]),
        p("<strong>Nhận xét:</strong> kết quả là J0 = K0 = 1 và J1 = K1 = Q0. Đây chính là mạch FF T ở bài 60 (T0 = 1, T1 = Q0), vì mỗi FF có J = K. Nhờ các ô X, hai bìa K của mỗi FF cho cùng một đáp án."),
        small("<strong>Tự thử (biến thể):</strong> thiết kế mạch đếm <em>xuống</em> 2 bit (11 → 10 → 01 → 00 → 11) bằng FF JK. Dự đoán J1, K1 trước, rồi mở đáp án."),
        reveal("<strong>J0 = K0 = 1; J1 = K1 = " + ov("Q0") + "</strong>. Lý do: ở đếm xuống, bit Q1 đổi khi Q0 = 0 (ví dụ 10 → 01). Vẫn là FF T trá hình, nhưng điều kiện đảo là Q0 = 0 thay vì Q0 = 1."),
      ]),

      // Ví dụ 2
      card([
        el("h3", { text: "Ví dụ 2: mạch đếm lên 3 bit dùng FF JK", style: { marginTop: 0 } }),
        p("Cách làm hệt như Ví dụ 1, chỉ thêm một FF. Với bit Q2: J2 bằng 1 duy nhất ở hàng 011 (bit Q2 đi 0 → 1), bằng 0 ở các hàng 000, 001, 010, và là X ở các hàng có Q2 = 1. K2 bằng 1 duy nhất ở hàng 111 (bit Q2 đi 1 → 0), bằng 0 ở hàng 100, 101, 110, và là X ở các hàng có Q2 = 0."),
        ul([
          "<strong>J2</strong>: ô 3 (= 011) gộp với ô X là ô 7 (= 111) thành nhóm {3, 7} = Q1Q0. Vậy <strong>J2 = Q1Q0</strong>.",
          "<strong>K2</strong>: ô 7 gộp với ô X là ô 3 thành nhóm {3, 7} = Q1Q0. Vậy <strong>K2 = Q1Q0</strong>.",
          "Hai FF còn lại giống Ví dụ 1: <strong>J1 = K1 = Q0</strong>, <strong>J0 = K0 = 1</strong>.",
        ]),
        p("Kết quả: <strong>J0 = K0 = 1; J1 = K1 = Q0; J2 = K2 = Q1Q0</strong>. Mọi FF có J = K nên mạch này là mạch đếm dùng FF T của bài 60, và chỉ cần <strong>1 cổng AND</strong>. Với FF D (bài 63), cùng mạch này tốn nhiều cổng hơn hẳn."),
      ], { marginTop: "10px" }),

      // Ví dụ 3
      card([
        el("h3", { text: "Ví dụ 3: mạch đếm lên mod 6 (0 → 5 → 0) dùng FF JK", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Bước 1:</strong> 6 trạng thái, 2² = 4 &lt; 6 ≤ 2³ = 8 nên n = 3. Trạng thái <strong>6 và 7 không dùng</strong>." }),
          el("li", { html: "<strong>Bước 2–4:</strong> điền J, K bằng mẹo. Hàng 6, 7 ghi X ở cả sáu cột (như bài 62)." }),
        ]),
        stateTableJK(eqMod6, 3, false),
        el("ol", { start: 5, style: { lineHeight: "1.9", margin: "8px 0 0" } }, [
          el("li", { html: "<strong>Bước 5:</strong> J0 và K0 bằng 1 hoặc X ở mọi hàng nên <strong>J0 = K0 = 1</strong>. Bốn bìa K còn lại:" }),
        ]),
        kmapRow(eqMod6, ["J2", "K2", "J1", "K1"], 3),
        ul([
          "<strong>J2</strong> = 1 ở ô 3; ô 0, 1, 2 bằng 0; ô 4 đến 7 là X. Nhóm {3, 7} (mượn X ở ô 7) = Q1Q0. Vậy <strong>J2 = Q1Q0</strong>.",
          "<strong>K2</strong> = 1 ở ô 5; ô 4 bằng 0; ô 0, 1, 2, 3, 6, 7 là X. Nhóm 4 ô {1, 3, 5, 7} (mượn X ở ô 1, 3, 7) = Q0. Vậy <strong>K2 = Q0</strong>.",
          "<strong>J1</strong> = 1 ở ô 1; ô 0, 4, 5 bằng 0; ô 2, 3, 6, 7 là X. Nhóm {1, 3} (mượn X ở ô 3) = " + ov("Q2") + "Q0. Không thể mở rộng thành {1, 3, 5, 7} vì ô 5 bằng 0. Vậy <strong>J1 = " + ov("Q2") + "Q0</strong>.",
          "<strong>K1</strong> = 1 ở ô 3; ô 2 bằng 0; ô 0, 1, 4, 5, 6, 7 là X. Nhóm 4 ô {1, 3, 5, 7} = Q0. Vậy <strong>K1 = Q0</strong>.",
        ]),
        p("Kết quả: <strong>J2 = Q1Q0, K2 = Q0; J1 = " + ov("Q2") + "Q0, K1 = Q0; J0 = K0 = 1</strong>. Chú ý: ở mod 6 thì J2 ≠ K2 và J1 ≠ K1, nên hai FF này <em>không</em> còn là FF T; hai ngõ vào khác nhau là cái giá của sự tự do mà ô X mang lại."),
        el("ol", { start: 6, style: { lineHeight: "1.9", margin: "8px 0 0" } }, [
          el("li", { html: "<strong>Kiểm tra hàng 101 (số 5):</strong> Q2 = 1, Q1 = 0, Q0 = 1. J2 = 0, K2 = 1 ⇒ Q2 về 0. J1 = " + ov("Q2") + "Q0 = 0, K1 = 1 ⇒ Q1 về 0 (đang là 0 nên vẫn 0). FF0 đảo từ 1 xuống 0. Kết quả 000: đúng, 5 → 0." }),
          el("li", { html: "<strong>Kiểm tra trạng thái không dùng:</strong> hàng 110: J2 = 1·0 = 0, K2 = 0 nên Q2 giữ 1; J1 = 0, K1 = 0 nên Q1 giữ 1; Q0 đảo lên 1 ⇒ 111. Hàng 111: J2 = K2 = 1 nên Q2 đảo về 0; J1 = 0, K1 = 1 nên Q1 về 0; Q0 đảo về 0 ⇒ 000. Vậy <strong>6 → 7 → 0</strong>: mạch <strong>tự khởi động</strong>." }),
        ]),
        el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
          el("strong", { text: "Đừng bỏ bước kiểm tra cuối: " }),
          el("span", { html: "ô X được bìa K tự chọn là 0 hay 1, nên chỉ sau khi tính lại từng hàng thừa bạn mới biết mạch có tự khởi động hay không (như bài 62 và 63). Lần này thì có, nhưng đó là kết quả, không phải điều được bảo đảm." }),
        ]),
        small("<strong>Tự thử:</strong> trong mạch mod 6 trên, nếu chẳng may mạch đang ở 110 thì sau 2 xung đến đâu? (Trạng thái 6 đi đâu?) Tự tính, rồi mở đáp án."),
        reveal("110 → 111 → 000. Sau đúng 2 xung mạch vào lại chu trình đếm."),
      ], { marginTop: "10px" }),

      // Ví dụ 4
      card([
        el("h3", { text: "Ví dụ 4: mạch đếm lên mod 10 (0 → 9 → 0) dùng FF JK", style: { marginTop: 0 } }),
        p("Mod 10 cần n = 4 FF (2³ = 8 &lt; 10 ≤ 2⁴ = 16), có 6 trạng thái thừa (10 đến 15). Làm đúng quy trình như trên, ta được tám bìa K (J3, K3, ..., J0, K0) và các phương trình:"),
        el("div", { class: "card mono", style: { padding: "12px", lineHeight: "1.9", textAlign: "center" }, html: eqMod10.eq.names.map((nm) => eqMod10.eq.html(nm)).join("<br>") }),
        ul([
          "J0 = K0 = 1 và J2 = K2 = Q1Q0 là hai FF “giống FF T”; J1 = " + ov("Q3") + "Q0, J3 = Q2Q1Q0 và K1 = K3 = Q0 là các FF có hai ngõ vào khác nhau.",
          "<strong>Kiểm tra trạng thái thừa</strong> (tính từng hàng như ở Ví dụ 3): 10 → 11 → 4; 12 → 13 → 4; 14 → 15 → 0. Mọi trạng thái thừa đều đi vào chu trình đếm, nên mạch <strong>tự khởi động</strong>.",
        ]),
        p("Các phương trình này đã được mô phỏng đầy đủ cho cả 16 trạng thái. Phần so sánh ở mục sau sẽ cho bạn thấy số cổng của mod 10 khi dùng FF T, D và JK."),
      ], { marginTop: "10px" }),
      p("<strong>Tóm ý:</strong> mọi ví dụ đều làm như nhau: điền J, K bằng mẹo, vẽ bìa K cho từng cột (mượn X để nhóm to hơn), rút gọn, rồi kiểm tra cả trạng thái thừa. FF nào có J = K thì chính là một FF T."),
    ),
  );

  // ===== 5. Ví dụ thực tế + minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: thấy các ô X và so sánh ba loại FF",
      el("div", { class: "card card-soft-peach", style: { padding: "14px" } }, [
        el("h3", { text: "Ví dụ thực tế: chữ số hàng chục của giây trong đồng hồ số", style: { marginTop: 0 } }),
        el("ul", { style: { lineHeight: "1.8", margin: 0, paddingLeft: "20px" } }, [
          el("li", { html: "<strong>Thiết bị:</strong> đồng hồ điện tử hiển thị phút:giây. Chữ số hàng chục của giây chỉ chạy <strong>0, 1, 2, 3, 4, 5</strong> rồi về 0 (vì sau 59 giây là 00 giây), tức là một bộ đếm <strong>mod 6</strong>." }),
          el("li", { html: "<strong>Dùng ở đâu:</strong> bộ đếm mod 6 này làm bằng 3 FF. IC loại 74HC112 chứa hai FF JK, nên hai IC là đủ. Dùng phương trình của Ví dụ 3: J0 = K0 = 1; K1 = K2 = Q0; J1 = " + ov("Q2") + "Q0; J2 = Q1Q0. Cả mạch chỉ cần hai cổng AND và một cổng NOT." }),
          el("li", { html: "<strong>Nếu thiết kế không tận dụng X:</strong> điền 0 cho các ô thừa thay vì X sẽ khiến phương trình dài hơn, tốn thêm cổng. <strong>Nếu dùng đếm nhị phân 3 bit không giới hạn:</strong> bộ đếm sẽ đếm tới 6 và 7 và màn hình hiện chữ số không tồn tại ở hàng chục giây." }),
          el("li", { html: "<strong>Hãy thử:</strong> ở bàn thiết kế bên dưới, chọn M = 6 và xem sơ đồ trạng thái: 6 và 7 phải đi đâu để mạch tự trở về chu trình?" }),
        ]),
      ]),

      el("h3", { text: "Xem quy luật các ô X" }),
      p("Chọn một trình tự rồi bấm <strong>Mẹo</strong>. Các ô tô tím là ô X <em>chắc chắn</em> (hàng có Q<sub>n</sub> = 0 thì cột K; hàng có Q<sub>n</sub> = 1 thì cột J). Hãy <strong>đoán trước</strong>: chúng chiếm bao nhiêu phần trăm số ô J, K của các hàng đang dùng?"),
      tipLab(),
      p("<strong>Tóm ý:</strong> đúng một nửa số ô J, K của các hàng đang dùng là X, bất kể trình tự nào, vì mỗi bit ở mỗi hàng có một ngõ vào bị “bỏ qua”."),

      el("h3", { text: "Bàn thiết kế 6 bước với FF JK" }),
      p("<strong>Cách dùng:</strong> (1) chọn M; (2) mỗi ô J hoặc K xoay vòng <span class='mono'>? → 0 → 1 → X</span> khi bấm; điền cả bảng (dùng <em>Gợi ý</em> nếu kẹt); (3) bấm <em>Kiểm tra</em>; (4) đọc sáu hoặc nhiều hơn bìa K và phương trình; (5) mô phỏng và xem sơ đồ trạng thái. Thử M = 6 rồi M = 8 và so các phương trình."),
      designBoard({ sequenceMode: "mod", modOptions: [5, 6, 7, 8], mod: 6, ffType: "JK", title: "Thiết kế mạch đếm lên mod M dùng FF JK (M = 8 là mạch đếm đủ 3 bit)." }),
      p("<strong>Tóm ý:</strong> điền J, K nhanh nhờ mẹo; công việc thật sự nằm ở bìa K và kiểm tra trạng thái thừa."),

      el("h3", { text: "So sánh T, D và JK: dự đoán rồi xem số liệu" }),
      p("Chọn một trình tự, <strong>đoán</strong> loại FF nào cho số cổng ít nhất, rồi xem số liệu. Số cổng tính theo cổng 2 ngõ vào ở dạng tổng các tích; cổng NOT không tính; trạng thái thừa là ô X."),
      compareLab(),
      p("<strong>Tóm ý:</strong> JK thường gọn nhất hoặc gần gọn nhất nhờ nhiều ô X; T gọn với đếm nhị phân; D gọn với mã Gray. Không có loại FF nào tốt nhất cho mọi mạch."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection(
      "counter-design-jk",
      [
        {
          prompt: "FF JK đi từ " + Qn + " = 0 sang " + Qn1 + " = 1 cần (J, K) = ?",
          options: [{ label: "J = 1, K = 0" }, { label: "J = 1, K = X" }, { label: "J = X, K = 1" }, { label: "J = 0, K = X" }],
          answer: 1,
          hint: "Có hai lệnh cùng đưa Q từ 0 lên 1. K khác nhau ở hai lệnh đó.",
          explanation: "Lệnh đặt (1, 0) và lệnh đảo (1, 1) đều đưa Q lên 1, nên J bắt buộc bằng 1 còn K là X. Đáp án A đúng nhưng chưa tận dụng được sự tự do (làm mất ô X).",
        },
        {
          prompt: "FF JK giữ nguyên " + Qn + " = 1 → " + Qn1 + " = 1 cần (J, K) = ?",
          options: [{ label: "J = X, K = 0" }, { label: "J = 1, K = X" }, { label: "J = 0, K = 0" }, { label: "J = X, K = 1" }],
          answer: 0,
          hint: "Q đang là 1 thì J có tác dụng gì không? Còn K = 1 sẽ làm gì với Q?",
          explanation: "Giữ 1 làm được bằng (0, 0) giữ, hoặc (1, 0) đặt (Q vốn đã 1). Vậy K phải bằng 0 và J là X. K = 1 sẽ đưa Q về 0 (hoặc đảo), sai.",
        },
        {
          prompt: "Trong bảng trạng thái của một mạch đếm, ở hàng có Q<sub>i</sub> = 1 thì cột J<sub>i</sub> luôn là gì?",
          options: [{ label: "0" }, { label: "1" }, { label: "X" }, { label: "Q<sub>i</sub>" }],
          answer: 2,
          hint: "Bit đang là 1. J là lệnh đưa bit lên 1 (đặt hoặc đảo). Lệnh đó còn quyết định gì không?",
          explanation: "Khi Q = 1, J không quyết định kết quả: K quyết định tất cả (K = 0 giữ 1, K = 1 đưa về 0). Nên J luôn là X ở các hàng đó.",
        },
        {
          prompt: "Nếu tìm được J<sub>i</sub> = K<sub>i</sub> = Q1Q0 thì FF thứ i hoạt động như loại FF nào?",
          options: [{ label: "FF D với D = Q1Q0" }, { label: "FF T với T = Q1Q0" }, { label: "FF luôn giữ nguyên" }, { label: "FF RS" }],
          answer: 1,
          hint: "J = K = 0 thì giữ, J = K = 1 thì đảo. Đó là hành vi của loại FF nào?",
          explanation: "Với J = K = A, FF giữ khi A = 0 và đảo khi A = 1. Đó đúng là FF T với T = A = Q1Q0.",
        },
        {
          prompt: "Mạch mod 6 dùng FF JK có J2 = Q1Q0, K2 = Q0, J1 = " + ov("Q2") + "Q0, K1 = Q0, J0 = K0 = 1. Đang ở trạng thái 101 (số 5), trạng thái kế là?",
          options: [{ label: "110" }, { label: "000" }, { label: "100" }, { label: "111" }],
          answer: 1,
          hint: "Tính J, K của từng FF với Q2 = 1, Q1 = 0, Q0 = 1 rồi dùng bảng chức năng của JK.",
          explanation: "J2 = 0, K2 = 1 nên Q2 về 0; J1 = 0, K1 = 1 nên Q1 về 0; J0 = K0 = 1 nên Q0 đảo từ 1 xuống 0. Vậy 000: mạch quay về đầu chu trình.",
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
        "Bài 1 (Dễ): điền J, K cho từng chuyển",
        "Điền (J, K) cho bốn chuyển của một bit: Q = 0 → 0; 1 → 0; 1 → 1; 0 → 1.",
        [
          "Nhìn " + Qn + ": nếu " + Qn + " = 0 thì K = X; nếu " + Qn + " = 1 thì J = X.",
          "Cột còn lại: khi " + Qn + " = 0 thì J = " + Qn1 + "; khi " + Qn + " = 1 thì K = " + ov("Q<sub>n+1</sub>") + ".",
        ],
        "0 → 0: <strong>(0, X)</strong>; 1 → 0: <strong>(X, 1)</strong>; 1 → 1: <strong>(X, 0)</strong>; 0 → 1: <strong>(1, X)</strong>.",
      ),
      exercise(
        "Bài 2 (Vừa): mạch đếm xuống 3 bit",
        "Thiết kế mạch đếm xuống 3 bit (7 → 6 → 5 → ... → 0 → 7) dùng FF JK: viết J2, K2, J1, K1, J0, K0.",
        [
          "Bit Q0 đổi ở mọi xung, bit Q1 đổi khi Q0 = 0. Bit Q2 đổi khi nào? Hãy xem các cặp 000 → 111 và 100 → 011.",
          "Q2 đổi đúng ở hai hàng có Q1 = Q0 = 0 (000 và 100). Ở hàng 000 bit Q2 đi 0 → 1, ở hàng 100 nó đi 1 → 0; mẹo cho J2 và K2 có ô X ở những hàng nào?",
        ],
        "<strong>J0 = K0 = 1; J1 = K1 = " + ov("Q0") + "; J2 = K2 = " + ov("Q1") + ov("Q0") + "</strong>. J = K ở mọi FF nên mạch này chính là mạch đếm xuống dùng FF T ở bài 61.",
      ),
      exercise(
        "Bài 3 (Khó): trình tự 0 → 1 → 3 → 7 → 6 → 4 → 0",
        "Thiết kế mạch đếm theo trình tự 0 → 1 → 3 → 7 → 6 → 4 → 0 dùng FF JK. Sau đó kiểm tra điều gì xảy ra khi mạch khởi động ở trạng thái 010 hoặc 101.",
        [
          "Cần 3 FF; hai trạng thái 2 (010) và 5 (101) không thuộc trình tự nên là ô X ở mọi cột.",
          "Kết quả rút gọn: J2 = Q1, K2 = " + ov("Q1") + "; J1 = Q0, K1 = " + ov("Q0") + "; J0 = " + ov("Q2") + ", K0 = Q2.",
          "Mô phỏng từ 010: tính J, K của từng FF rồi áp dụng bảng chức năng, ghi lại trạng thái kế, lặp lại vài xung.",
        ],
        "Phương trình: <strong>J2 = Q1, K2 = " + ov("Q1") + "; J1 = Q0, K1 = " + ov("Q0") + "; J0 = " + ov("Q2") + ", K0 = Q2</strong>. Từ 010: J2 = 1, K2 = 0 nên Q2 lên 1; J1 = 0, K1 = 1 nên Q1 về 0; J0 = 1, K0 = 0 nên Q0 lên 1 ⇒ 101. Từ 101 làm tương tự về lại 010. Mạch <strong>bị khóa</strong> ở vòng 010 ↔ 101 và không bao giờ vào lại chu trình đếm. Cách sửa dùng ở bài sau (bài 65).",
      ),
      exercise(
        "Bài 4 (Giải thích bằng lời)",
        "Vì sao bảng kích thích của FF JK có nhiều ô X hơn FF T và FF D, và điều đó có lợi gì khi thiết kế?",
        [
          "Với mỗi chuyển Q<sub>n</sub> → Q<sub>n+1</sub>, có bao nhiêu lệnh (J, K) cùng thực hiện được?",
          "Ô X trên bìa K giúp được gì khi gộp nhóm?",
        ],
        "Mỗi chuyển Q<sub>n</sub> → Q<sub>n+1</sub> có thể đạt bằng hai lệnh khác nhau của FF JK (ví dụ 0 → 1 bằng “đặt” hoặc “đảo”), nên một trong hai ngõ vào là X; nửa số ô của bảng là X. Trên bìa K, ô X có thể coi là 0 hoặc 1 tùy ý, nên ta kéo chúng vào nhóm để có nhóm lớn hơn và phương trình ngắn hơn. Cái giá là mỗi FF có hai ngõ vào, tức hai phương trình cần tìm.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Bảng kích thích JK: <strong>0 → 0 là (0, X); 0 → 1 là (1, X); 1 → 0 là (X, 1); 1 → 1 là (X, 0)</strong>. Mẹo: " + Qn + " = 0 thì K = X; " + Qn + " = 1 thì J = X.",
        "Mỗi FF JK cần <strong>hai</strong> bìa K; nhiều ô X giúp gộp nhóm lớn nên phương trình gọn (mod 6: J2 = Q1Q0, K2 = Q0, J1 = " + ov("Q2") + "Q0, K1 = Q0, J0 = K0 = 1; mạch tự khởi động 6 → 7 → 0).",
        "Khi J = K thì FF JK hoạt động như <strong>FF T</strong> (mạch đếm nhị phân là ví dụ).",
        "So sánh: T gọn với đếm nhị phân, D gọn với mã Gray, JK thường gọn hoặc gần gọn nhất nhờ nhiều ô X, đổi lại có hai phương trình cho mỗi FF.",
        "<strong>Ví dụ thực tế:</strong> chữ số hàng chục của giây trong đồng hồ số là bộ đếm mod 6, làm được bằng hai IC FF JK kép.",
      ]),
      p("<strong>Bài kế tiếp:</strong> bài 65 thiết kế mạch đếm theo một trình tự tùy ý, vẽ sơ đồ trạng thái và xử lý lỗi bị khóa như ở Bài 3 trên."),
    ),
  );
}

// =====================================================================
// Hàm phụ (cục bộ cho bài này)
// =====================================================================

const thStyle = { textAlign: "center", padding: "4px 10px" };
const tdStyle = { textAlign: "center", padding: "3px 10px" };
const wrapTable = (table) => el("div", { style: { overflowX: "auto", maxWidth: "100%", marginTop: "6px" } }, [table]);

// Bảng kích thích của FF JK (4 hàng, ô X tô nền khác).
function excitationJKTable() {
  const rows = [
    [0, 0, "0", "X", "giữ (hoặc xóa)"],
    [0, 1, "1", "X", "đặt (hoặc đảo)"],
    [1, 0, "X", "1", "xóa (hoặc đảo)"],
    [1, 1, "X", "0", "giữ (hoặc đặt)"],
  ].map(([a, b, j, k, note]) =>
    el("tr", {}, [
      ...[a, b, j, k].map((v, i) => el("td", { class: "mono", style: { ...tdStyle, fontWeight: i >= 2 ? "700" : "400", background: i >= 2 ? (v === "X" ? COLORS.surface2 : COLORS.butter) : "transparent" }, text: String(v) })),
      el("td", { class: "small text-2", style: { padding: "3px 10px" }, text: note }),
    ]));
  return wrapTable(el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto" } }, [
    el("thead", {}, [el("tr", {}, [Qn, Qn1, "J", "K", "Các lệnh dùng được"].map((h) => el("th", { style: thStyle, html: h })))]),
    el("tbody", {}, rows),
  ]));
}

// Thiết kế một trình tự bằng FF JK: trả { seq, n, eq }.
function design(seq, n) {
  const eq = deriveEquations(buildStateTable(seq, n, "JK"), n, "JK");
  return { seq, n, eq };
}

// Bảng trạng thái của mạch đếm dùng FF JK: Qn | Qn+1 | (J, K) của từng FF (MSB trước).
// tip = true: tô nổi các ô X "chắc chắn" (hàng có Qn của bit đó = 0 thì K, = 1 thì J).
function stateTableJK(d, n, tip) {
  const qn = qNames(n);
  const idx = qn.map((q) => Number(q.slice(1)));
  const head = el("tr", {}, [
    el("th", { style: thStyle, colSpan: n, html: Qn + " (hiện tại)" }),
    el("th", { style: thStyle, colSpan: n, html: Qn1 + " (kế)" }),
    ...idx.map((i) => el("th", { style: thStyle, colSpan: 2, text: "FF" + i })),
  ]);
  const head2 = el("tr", {}, [...qn, ...qn, ...idx.flatMap((i) => ["J" + i, "K" + i])].map((h) => el("th", { style: thStyle, text: h })));
  const mk = (v, o = {}) => el("td", { class: "mono", style: { ...tdStyle, fontWeight: o.bold ? "700" : "400", color: o.dim ? COLORS.text3 : COLORS.text, background: o.bg || "transparent" }, text: String(v) });
  const rows = d.eq.rows.map((r) => {
    const cells = [];
    qBits(r.present, n).reverse().forEach((b) => cells.push(mk(b, { bold: true, dim: !r.used })));
    if (r.used) qBits(r.next, n).reverse().forEach((b) => cells.push(mk(b)));
    else for (let k = 0; k < n; k++) cells.push(mk("X", { dim: true }));
    idx.forEach((i) => {
      ["J", "K"].forEach((key) => {
        const v = r.inputs[key + i];
        const forced = r.used && ((qBits(r.present, n)[i] === 0 && key === "K") || (qBits(r.present, n)[i] === 1 && key === "J"));
        const bg = !r.used ? "transparent" : tip && forced ? COLORS.lavender : v === "x" ? COLORS.surface2 : COLORS.butter;
        cells.push(mk(v === "x" ? "X" : v, { bold: r.used, bg, dim: !r.used }));
      });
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

// Lab "Mẹo": bảng J, K của một trình tự, nút bật/tắt tô các ô X chắc chắn.
function tipLab() {
  const CASES = [
    { label: "Đếm lên 3 bit", seq: [0, 1, 2, 3, 4, 5, 6, 7], n: 3 },
    { label: "Mod 6", seq: [0, 1, 2, 3, 4, 5], n: 3 },
    { label: "Đếm xuống 3 bit", seq: [7, 6, 5, 4, 3, 2, 1, 0], n: 3 },
  ];
  let current = 0;
  let tip = false;
  const out = el("div", { style: { marginTop: "10px" } });
  const btn = (text, onclick, kind = "outline") => el("button", { class: `btn btn-${kind} btn-sm`, text, onclick });
  function draw() {
    const c = CASES[current];
    const d = design(c.seq, c.n);
    const usedRows = d.eq.rows.filter((r) => r.used).length;
    const total = usedRows * 2 * c.n;
    const forced = usedRows * c.n;
    const kids = [
      el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", alignItems: "center" } }, [
        el("span", { class: "small text-2", text: "Trình tự:" }),
        ...CASES.map((k, i) => btn(k.label, () => { current = i; draw(); }, i === current ? "primary" : "outline")),
        btn(tip ? "Tắt mẹo" : "Mẹo: tô các ô X chắc chắn", () => { tip = !tip; draw(); }, tip ? "primary" : "outline"),
      ]),
      stateTableJK(d, c.n, tip),
    ];
    if (tip) {
      kids.push(el("div", { class: "alert alert-info", style: { marginTop: "8px" }, html: `Trong ${usedRows} hàng đang dùng có ${total} ô J, K; <strong>${forced} ô (đúng 50%)</strong> là X chắc chắn, chỉ nhìn Q<sub>n</sub> là biết. Các ô X còn lại (nền xám) chỉ nằm ở các hàng trạng thái không dùng.` }));
    }
    out.replaceChildren(...kids);
  }
  draw();
  return el("div", { class: "card" }, [out]);
}

// Bộ so sánh FF T / D / JK: học viên đoán trước, rồi xem số liệu.
function compareLab() {
  const CASES = [
    { key: "up3", label: "Đếm lên 3 bit", seq: [0, 1, 2, 3, 4, 5, 6, 7], n: 3 },
    { key: "mod6", label: "Mod 6", seq: [0, 1, 2, 3, 4, 5], n: 3 },
    { key: "mod10", label: "Mod 10", seq: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], n: 4 },
    { key: "gray2", label: "Mã Gray 2 bit", seq: [0, 1, 3, 2], n: 2 },
  ];
  const results = CASES.map((c) => {
    const rows = compareFFTypes(c.seq, c.n);
    const min = Math.min(...rows.map((r) => r.gates));
    return { ...c, rows, best: rows.filter((r) => r.gates === min).map((r) => r.type) };
  });
  let current = 0;
  let guess = null;
  const out = el("div", { style: { marginTop: "10px" } });
  const btn = (text, onclick, kind = "outline") => el("button", { class: `btn btn-${kind} btn-sm`, text, onclick });
  const row = (kids) => el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", alignItems: "center", marginTop: "8px" } }, kids);
  const EXPLAIN = {
    up3: "FF T chỉ cần một cổng AND (T2 = Q1Q0). FF JK có J = K nên thực chất cũng chỉ cần một cổng nối tới cả J lẫn K; bảng đếm J2 và K2 riêng nên hiện số gấp đôi. FF D tốn nhiều nhất vì phải mang cả giá trị cũ của bit.",
    mod6: "Ở đây FF JK thắng: các ô X của JK cho phép các nhóm lớn (K2 = K1 = Q0, J2 = Q1Q0, J1 = " + ov("Q2") + "Q0), còn FF T và FF D phải xử lý nhiều số hạng hơn.",
    mod10: "Lại là FF JK gọn nhất: ô X của trạng thái thừa cộng ô X của JK giúp nhóm lớn. FF D tốn nhiều cổng nhất.",
    gray2: "Với mã Gray 2 bit, FF D chỉ cần dây (D1 = Q0) và một cổng NOT (D0 = " + ov("Q1") + "); FF JK cũng không cần cổng nào nhưng có hai ngõ vào mỗi FF nên tổng literal nhiều hơn; FF T phải tính “bit nào đổi” nên cần nhiều cổng.",
  };
  function draw() {
    const r = results[current];
    const kids = [];
    kids.push(row([el("span", { class: "small text-2", text: "Trình tự:" }), ...CASES.map((c, i) => btn(c.label, () => { current = i; guess = null; draw(); }, i === current ? "primary" : "outline"))]));
    kids.push(el("div", { class: "small text-2", style: { marginTop: "6px" }, text: `Trình tự ${r.seq.join(" → ")} → (về ${r.seq[0]}), dùng ${r.n} FF.` }));
    kids.push(row([el("span", { style: { fontWeight: "600" }, text: "Bạn đoán loại nào ít cổng nhất?" }), ...["T", "D", "JK"].map((t) => btn("FF " + t, () => { guess = t; draw(); }, guess === t ? "primary" : "outline"))]));
    if (guess) {
      const body = r.rows.map((x) => el("tr", {}, [
        el("td", { style: { padding: "4px 10px" }, text: "FF " + x.type }),
        el("td", { style: tdStyle, text: String(x.literals) }),
        el("td", { style: { ...tdStyle, fontWeight: r.best.includes(x.type) ? "700" : "400", background: r.best.includes(x.type) ? COLORS.mint : "transparent" }, text: String(x.gates) }),
        el("td", { style: tdStyle, text: r.seq.length === 1 << r.n ? "không có trạng thái thừa" : x.selfStarting ? "có" : "không" }),
      ]));
      kids.push(wrapTable(el("table", { class: "tbl tbl-bordered", style: { width: "auto" } }, [
        el("thead", {}, [el("tr", {}, ["Loại", "Số literal", "Số cổng 2 ngõ vào", "Tự khởi động"].map((h) => el("th", { style: thStyle, text: h })))]),
        el("tbody", {}, body),
      ])));
      const ok = r.best.includes(guess);
      kids.push(el("div", { class: "alert " + (ok ? "alert-success" : "alert-warning"), style: { marginTop: "8px" }, html: (ok ? "<strong>Đúng.</strong> " : "<strong>Chưa đúng.</strong> ") + "Ít cổng nhất: " + r.best.map((t) => "FF " + t).join(" và ") + ". " + EXPLAIN[r.key] }));
    }
    out.replaceChildren(...kids);
  }
  draw();
  return el("div", { class: "card" }, [
    el("div", { class: "small text-2", text: "Số liệu tính trực tiếp từ bảng trạng thái và bìa Karnaugh (ô X cho trạng thái thừa)." }),
    out,
  ]);
}
