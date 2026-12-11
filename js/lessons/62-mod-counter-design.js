// Lesson 62: Thiết kế mạch đếm mod M: trạng thái không dùng (C8-L3).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, ov, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { kmapView } from "../utils/kmap-view.js";
import { qBits, stateStr } from "../utils/counter-sim.js";
import {
  buildStateTable, deriveEquations, simulateAll, findLockouts, stateGraphSVG, designBoard, qNames, equationCost,
} from "../utils/counter-design.js";

export default {
  id: "mod-counter-design",
  order: 62,
  title: "Thiết kế mạch đếm mod M: trạng thái không dùng",
  subtitle: "Biến các trạng thái thừa thành ô “không quan tâm” để rút gọn mạch, rồi kiểm tra mạch có tự khởi động được không.",
  objective:
    "Thiết kế mạch đếm đồng bộ mod 10 và mod 6 dùng FF T không cần CLR̅; dùng trạng thái không dùng làm ô X để rút gọn bìa K; vẽ sơ đồ chuyển trạng thái đầy đủ (gồm trạng thái không dùng) để kiểm tra tính tự khởi động; nhận biết hiện tượng khóa (lockout) và cách sửa.",
  render,
};

// ---------------------------------------------------------------------------
// Data: every design below is computed by the helper, so the lesson never disagrees with the circuit.
// ---------------------------------------------------------------------------
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const SEQ10 = range(0, 9);
const SEQ6 = range(0, 5);

function design(seq, n, opts = {}, forced = {}) {
  const table = buildStateTable(seq, n, "T", opts);
  const eqs = deriveEquations(table, n, "T", forced);
  const nextMap = simulateAll(eqs, n, "T");
  return { seq, n, table, eqs, nextMap, analysis: findLockouts(nextMap, seq) };
}

const D10X = design(SEQ10, 4); // mod 10, spare rows = X
const D10Z = design(SEQ10, 4, { unused: "textbook" }); // mod 10, spare cells treated as 0 (T0 = 1)
const D6X = design(SEQ6, 3); // mod 6, spare rows = X
// Small designs for the "Ví dụ minh hoạ" cards of section 3 (all values come from the helper).
const DM3 = design([0, 1, 2], 2); // mod 3 up: 11 is spare
const SEQ5D = [4, 3, 2, 1, 0];
const DD5 = design(SEQ5D, 3); // mod 5 down, spare rows = X: lockout 5 <-> 6
const DD5F = design(SEQ5D, 3, {}, { 5: 4 }); // same, spare 5 forced to go to 4: self-starting
const DD5F2 = design(SEQ5D, 3, {}, { 5: 2 }); // variation: spare 5 forced to go to 2

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      p("Sau bài này, bạn có thể:"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>nhận ra</strong> trạng thái không dùng (unused state) của một mạch đếm mod M và <strong>đếm</strong> chúng;" }),
        el("li", { html: "<strong>thiết kế</strong> mạch đếm đồng bộ mod 10 và mod 6 dùng FF T, đặt <strong>X</strong> vào các hàng thừa để rút gọn bìa K;" }),
        el("li", { html: "<strong>vẽ</strong> sơ đồ chuyển trạng thái của <em>mọi</em> trạng thái (kể cả trạng thái thừa) và <strong>kết luận</strong> mạch có tự khởi động hay bị khóa;" }),
        el("li", { html: "<strong>sửa</strong> mạch bị khóa bằng cách gán trạng thái kế cụ thể cho một trạng thái thừa rồi rút gọn lại." }),
      ]),
      p("<span class='small text-2'>Bài này dùng tiếp quy trình 6 bước và cột T của bài 60–61, ô X trên bìa K của bài 20, và mạch mod 10 reset bằng " + ov("CLR") + " của bài 54.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: 16 nấc nhưng chỉ dùng 10",
      p("Ở bài 54, ta làm mạch đếm mod 10 bằng cách “xóa khẩn cấp”: để mạch đếm lố sang <span class='mono'>1010</span> (10), cổng NAND phát hiện ra, kéo " + ov("CLR") + " xuống và đưa mạch về 0000. Cách này chạy được, nhưng trạng thái 1010 <em>có xuất hiện</em> trong chốc lát. Đó là một trạng thái thoáng qua, và nó có thể làm bộ giải mã phía sau nhận nhầm."),
      el("div", { class: "card card-soft-butter", style: { padding: "14px" } }, [
        el("strong", { text: "Cách sạch hơn: " }),
        el("span", { html: "thiết kế để từ <span class='mono'>1001</span> (9), ở <em>xung CK kế tiếp</em>, mạch <strong>tự đi</strong> sang <span class='mono'>0000</span>. Không có trạng thái 1010, không có xóa khẩn cấp: mọi FF đổi cùng lúc tại cạnh CK như mạch đồng bộ ở bài 56." }),
      ]),
      p("Nhưng 4 FF có 2⁴ = 16 trạng thái, mà ta chỉ dùng 10. Sáu trạng thái còn lại (1010 đến 1111) thì sao?"),
      el("div", { class: "card card-soft-sky", style: { padding: "14px", marginTop: "10px" } }, [
        el("strong", { text: "Hai câu hỏi để bạn nghĩ trước: " }),
        el("ol", { style: { lineHeight: "1.8", margin: "6px 0 0" } }, [
          el("li", { html: "Khi thiết kế, ta có cần quy định mạch phải làm gì ở 6 trạng thái “không bao giờ dùng” đó không?" }),
          el("li", { html: "Nhưng nếu mạch vô tình rơi vào một trong số đó (ví dụ lúc bật nguồn) thì sao?" }),
        ]),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Dự đoán trước, rồi bấm xem gợi ý" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Câu 1: <strong>không cần</strong> quy định; ta được tự do chọn, và tự do đó giúp mạch gọn hơn (bài này khai thác điều ấy). Câu 2: tự do cũng có giá của nó. Dù ta “không quan tâm”, mạch vẫn là mạch thật và vẫn <em>phải làm một việc gì đó</em> ở các trạng thái này. Nếu việc ấy là quay vòng mãi ngoài chu trình đếm thì mạch hỏng. Vì vậy phải <strong>kiểm tra lại</strong> sau khi thiết kế." }),
        ]),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Ví von và chỗ khác thực tế: " }),
        el("span", { html: "hãy hình dung một công tắc xoay có 16 nấc, nhưng ta chỉ in số 0 đến 9. Khi cần rút gọn, ta nói “6 nấc kia ta không quan tâm”. Khác thực tế ở chỗ: công tắc xoay có thể bị chặn cơ khí để không quay tới nấc 10, còn mạch số <em>không có thanh chặn nào</em>. 6 trạng thái thừa vẫn tồn tại về điện và mạch vẫn có thể rơi vào đó khi bật nguồn hoặc khi bị nhiễu." }),
      ]),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi",
      p("<strong>Nhớ lại quy trình 6 bước</strong> (bài 60): (1) số FF; (2) trình tự đếm; (3) bảng trạng thái; (4) cột ngõ vào T; (5) bìa Karnaugh; (6) vẽ mạch và kiểm tra. Bài này tập trung vào hai bước cuối. Cách điền cột T vẫn như cũ: T = Qₙ ⊕ Qₙ₊₁, bit đổi thì T = 1, bit giữ thì T = 0."),
      stepChips(),
      el("h3", { text: "Trạng thái không dùng" }),
      defCard("card-soft-butter", "Trạng thái không dùng (unused state)", "một tổ hợp giá trị của các FF mà <strong>không nằm trong trình tự đếm</strong>. Mạch mod M dùng n FF với 2ⁿ ≥ M; số trạng thái không dùng là 2ⁿ − M. Mod 10 có n = 4, nên 16 − 10 = <strong>6</strong> trạng thái không dùng (10 đến 15). Mod 6 có n = 3, nên 8 − 6 = <strong>2</strong> (6 và 7)."),
      exampleCard("Ví dụ minh hoạ 1: trạng thái không dùng của mạch mod 3 và mod 12", {
        given: "một mạch đếm mod 3 (đếm 0, 1, 2) và một mạch đếm mod 12 (đếm 0 đến 11). Mỗi mạch cần bao nhiêu FF, có bao nhiêu trạng thái không dùng, và đó là những trạng thái nào?",
        steps: [
          ["Mod 3: thử n = 1 thì 2¹ = 2 &lt; 3, không đủ; thử n = 2 thì 2² = 4 ≥ 3, đủ. Vậy cần <strong>2 FF</strong> (Q1, Q0).",
            "n FF tạo ra đúng 2ⁿ tổ hợp khác nhau; ta cần ít nhất M tổ hợp và chọn n nhỏ nhất để dùng ít FF nhất."],
          ["Số trạng thái không dùng = 2² − 3 = 1. Trình tự dùng <span class='mono'>00, 01, 10</span>, nên trạng thái thừa là <span class='mono'>11</span> (3).",
            "theo định nghĩa: trạng thái không dùng là tổ hợp không nằm trong trình tự đếm."],
          ["Mod 12: 2³ = 8 &lt; 12 ≤ 2⁴ = 16, nên cần <strong>4 FF</strong>. Số trạng thái không dùng = 16 − 12 = 4.",
            "cùng quy tắc chọn n nhỏ nhất với 2ⁿ ≥ M, rồi lấy 2ⁿ − M."],
          ["Trình tự 0 đến 11 dùng hết mọi số nhỏ hơn 12, nên trạng thái thừa là các số từ 12 đến 15: <span class='mono'>1100, 1101, 1110, 1111</span>.",
            "4 FF biểu diễn các số 0 đến 15; bỏ đi các số đã dùng thì còn đúng các số này."],
        ],
        result: "mod 3: 2 FF, <strong>1</strong> trạng thái thừa (<span class='mono'>11</span>). Mod 12: 4 FF, <strong>4</strong> trạng thái thừa (12 đến 15).",
        check: "số trạng thái dùng + số trạng thái thừa phải bằng 2ⁿ: 3 + 1 = 4 = 2²; 12 + 4 = 16 = 2⁴. Đúng.",
        mistake: "chọn 3 FF cho mod 12 vì “12 gần 8”. Sai: 3 FF chỉ có 8 tổ hợp, không đủ cho 12 trạng thái khác nhau. Dấu hiệu nhận ra: 2ⁿ − M = 8 − 12 ra số âm.",
        tryIt: ["mạch đếm mod 7 cần mấy FF và có những trạng thái thừa nào?", "2² = 4 &lt; 7 ≤ 2³ = 8 nên n = 3. Thừa 8 − 7 = 1 trạng thái: <span class='mono'>111</span> (7)."],
      }),
      el("h3", { text: "Ô X: được phép “chọn” 0 hoặc 1" }),
      p("Ở bảng trạng thái, hàng của một trạng thái không dùng <em>không có trạng thái kế</em>: ta chưa quy định. Vì thế ô T của hàng đó cũng chưa biết, và ta ghi <strong>X</strong> (không quan tâm, như bài 20)."),
      p("Trên bìa K, quy tắc của ô X vẫn như bài 20: <strong>được gộp vào nhóm nếu giúp nhóm lớn hơn, không bắt buộc phải phủ</strong>. Nhóm càng lớn thì số biến càng ít, nên phương trình càng gọn."),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Vì sao làm vậy vẫn đúng? " }),
        el("span", { html: "Các hàng <em>được dùng</em> (0 đến 9) luôn được bảo đảm: mọi ô 1 phải được phủ, mọi ô 0 không được phủ. X chỉ nằm ở hàng thừa, nên dù bìa K coi X là 0 hay 1, trình tự 0 → 1 → … → 9 → 0 vẫn đúng. Cái bị “quyết định hộ” chính là hành vi ở các hàng thừa." }),
      ]),
      exampleCard("Ví dụ minh hoạ 2: mạch đếm lên mod 3 dùng FF T, có ô X", {
        given: "thiết kế mạch đếm đồng bộ 0 → 1 → 2 → 0 dùng 2 FF T (Q1, Q0). Trạng thái <span class='mono'>11</span> không dùng (Ví dụ minh hoạ 1).",
        steps: [
          ["Bảng trạng thái có 3 hàng dùng: <span class='mono'>00 → 01</span>, <span class='mono'>01 → 10</span>, <span class='mono'>10 → 00</span>. Hàng <span class='mono'>11</span> chưa có trạng thái kế nên ghi X.",
            "hàng cuối của trình tự (10) quay về trạng thái đầu (00) để khép vòng; trạng thái không dùng không thuộc trình tự nên ta chưa quy định trạng thái kế."],
          ["Cột T, so từng bit Qₙ với Qₙ₊₁: <span class='mono'>00 → 01</span> cho T1T0 = 01; <span class='mono'>01 → 10</span> cho 11; <span class='mono'>10 → 00</span>: Q1 đổi 1→0 (T1 = 1), Q0 giữ 0 (T0 = 0), cho <strong>10</strong>. Hàng 11 cho XX.",
            "bảng kích thích FF T: T = Qₙ ⊕ Qₙ₊₁, bit đổi thì T = 1, bit giữ thì T = 0. Hàng không có Qₙ₊₁ thì T cũng chưa biết, nên là X."],
          stateTableCard(DM3, { highlight: [2] }),
          ["Bìa K của T1: ô 0 = 0, ô 1 = 1, ô 2 = 1, ô 3 = X. Gộp ô 1 với ô X 3 thành {1, 3}: Q0 cố định bằng 1, nên được Q0. Gộp ô 2 với ô X 3 thành {2, 3}: được Q1. Vậy " + DM3.eqs.html("T1") + ".",
            "ô X được gộp vào nhóm khi nó giúp nhóm lớn hơn; một ô (ở đây là ô 3) được phép nằm trong hai nhóm."],
          ["Bìa K của T0: ô 0 = 1, ô 1 = 1, ô 2 = 0, ô 3 = X. Nhóm {0, 1} (Q1 = 0 cố định) đã phủ cả hai ô 1, nên " + DM3.eqs.html("T0") + ". Ô X 3 để ngoài nhóm.",
            "ô X không bắt buộc phải phủ; thêm ô 3 không làm nhóm {0, 1} lớn hơn được (nhóm 4 ô sẽ phủ ô 2 đang bằng 0)."],
          kmapRow(DM3, ["T1", "T0"]),
        ],
        result: "<span class='mono'>" + DM3.eqs.html("T1") + "</span> và <span class='mono'>" + DM3.eqs.html("T0") + "</span>. Mỗi phương trình chỉ cần tối đa một cổng.",
        check: "thay ba trạng thái dùng vào phương trình. <span class='mono'>00</span>: T1 = 0 + 0 = 0, T0 = 1, chỉ Q0 lật nên ra 01 (đúng). <span class='mono'>01</span>: T1 = 1, T0 = 1, cả hai lật nên ra 10 (đúng). <span class='mono'>10</span>: T1 = 0 + 1 = 1, T0 = " + ov("1") + " = 0, chỉ Q1 lật nên ra 00 (đúng). Còn ô X ở 11 đã bị bìa K “quyết định hộ”: T1 = 1 (nằm trong nhóm), T0 = 0 (ngoài nhóm), nên mạch thật đi <span class='mono'>11 → " + stateStr(DM3.nextMap.get(3), 2) + "</span>. Ta sẽ đánh giá kết quả này ngay ở mục tiếp theo.",
        mistake: "điền T0 = 1 ở hàng <span class='mono'>10 → 00</span> vì quen “T0 = 1 ở mọi hàng” của mạch đếm lên 2 bit đầy đủ. Khi đó từ 10 cả hai FF đều lật, mạch đi 10 → 01 và lặp mãi 01 → 10 → 01, không bao giờ về 00. Ở hàng này Q0 giữ 0 nên T0 phải bằng 0.",
      }),
      el("h3", { text: "Tự khởi động và khóa" }),
      p("Vì bìa K coi từng X là 0 hay 1 tùy nhóm, ta không biết trước mạch sẽ làm gì ở trạng thái thừa. Đây là việc của <strong>bước 6</strong>: lấy phương trình đã rút gọn, tính trạng thái kế thật của từng trạng thái thừa. Có hai khả năng:"),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        defCard("card-soft-mint", "Mạch tự khởi động (self-starting)", "dù bật nguồn rơi vào trạng thái không dùng nào, sau một vài xung CK mạch <strong>vẫn đi vào chu trình đếm</strong> và đếm đúng từ đó."),
        defCard("card-soft-peach", "Khóa (lockout)", "mạch rơi vào trạng thái không dùng rồi <strong>quay vòng mãi bên ngoài chu trình chính</strong> (ví dụ 10 → 11 → 10 → …). Xung CK vẫn đến nhưng mạch không bao giờ thoát ra."),
      ]),
      p("Áp dụng ngay cho mạch mod 3 ở Ví dụ minh hoạ 2: trạng thái thừa duy nhất đi <span class='mono'>11 → " + stateStr(DM3.nextMap.get(3), 2) + "</span>, mà 01 nằm trong chu trình, nên sau 1 xung mạch đã đếm đúng. Mạch mod 3 đó <strong>tự khởi động</strong>. Nhưng ô X không phải lúc nào cũng may mắn như vậy:"),
      exampleCard("Ví dụ minh hoạ 3: mạch đếm xuống mod 5 dùng ô X, kiểm tra từng trạng thái thừa", {
        given: "thiết kế mạch đếm xuống 4 → 3 → 2 → 1 → 0 → 4 (lặp lại) dùng FF T, các hàng thừa ghi X, rồi kết luận mạch tự khởi động hay bị khóa.",
        steps: [
          ["2² = 4 &lt; 5 ≤ 2³ = 8 nên cần 3 FF (Q2, Q1, Q0). Thừa 8 − 5 = 3 trạng thái: <span class='mono'>101</span> (5), <span class='mono'>110</span> (6), <span class='mono'>111</span> (7).",
            "chọn n nhỏ nhất với 2ⁿ ≥ M; trình tự dùng 0 đến 4 nên thừa các số 5 đến 7."],
          ["Cột T: hai hàng cần đọc kỹ. <span class='mono'>100 → 011</span>: cả ba bit đổi nên T2T1T0 = 111. <span class='mono'>000 → 100</span> (từ 0 quay về 4): chỉ Q2 đổi nên T2T1T0 = 100. Các hàng còn lại là bước trừ 1 thông thường.",
            "T = Qₙ ⊕ Qₙ₊₁ cho từng bit (bảng kích thích FF T)."],
          stateTableCard(DD5, { highlight: [0, 4], compact: true }),
          ["Bìa K. <strong>T2</strong>: ô 1 ở 0 và 4, kề nhau; mọi nhóm 4 ô chứa chúng đều phủ một ô có giá trị 0 (ô 1 hoặc ô 2), nên chỉ được {0, 4} = " + ov("Q1") + ov("Q0") + ". <strong>T1</strong>: ô 1 ở 2 và 4; {2, 6} (dùng X 6) = Q1" + ov("Q0") + " và {4, 5, 6, 7} (dùng X 5, 6, 7) = Q2. <strong>T0</strong>: ô 1 ở 1, 2, 3, 4; nhờ X, mỗi ô vào một nhóm 4 ô: {1, 3, 5, 7} = Q0, {2, 3, 6, 7} = Q1, {4, 5, 6, 7} = Q2.",
            "gộp nhóm lớn nhất có thể; ô X được dùng khi giúp nhóm lớn hơn; ô 0 không bao giờ được phủ."],
          kmapRow(DD5, ["T2", "T1", "T0"]),
          eqCard(DD5, ["T2", "T1", "T0"]),
          ["Chu trình chính: thay 5 trạng thái dùng vào phương trình, mạch đi đúng 4 → 3 → 2 → 1 → 0 → 4.",
            "các hàng dùng không có X, nên rút gọn luôn giữ đúng giá trị T của chúng."],
          ["Trạng thái thừa, tính T từ phương trình. <span class='mono'>101</span>: T2 = " + ov("Q1") + ov("Q0") + " = 1·0 = 0; T1 = Q1" + ov("Q0") + " + Q2 = 0 + 1 = 1; T0 = Q0 + Q1 + Q2 = 1. Lật Q1, Q0: 101 → <strong>110</strong>. <span class='mono'>110</span>: T2 = 0·1 = 0; T1 = 1·1 + 1 = 1; T0 = 1. Lật Q1, Q0: 110 → <strong>101</strong>. <span class='mono'>111</span>: T2 = 0·0 = 0; T1 = 0 + 1 = 1; T0 = 1. Lật Q1, Q0: 111 → <strong>100</strong>.",
            "mạch thật luôn tính T bằng các cổng logic theo phương trình, kể cả khi đang ở trạng thái không dùng."],
          spareTable(DD5),
        ],
        result: "chu trình 4 → 3 → 2 → 1 → 0 đúng, nhưng mạch <strong>bị khóa</strong>: 101 → 110 → 101 → … quay vòng mãi. Chỉ 111 vào được chu trình (111 → 100, sau 1 xung).",
        check: "nhìn lại bìa K: T2 để cả ba ô X ngoài nhóm (coi là 0), còn T1 và T0 đưa cả ba ô X vào nhóm (coi là 1). Vậy ở mọi trạng thái thừa, T2T1T0 = 011, tức chỉ hai bit thấp lật: 101 → 110, 110 → 101, 111 → 100. Khớp bảng trên.",
        mistake: "chỉ thử 111, thấy 111 → 100 vào chu trình rồi kết luận “tự khởi động”. Sai: phải thử <em>đủ</em> các trạng thái thừa; chỉ cần một vòng khóa là mạch có thể kẹt.",
      }),
      el("h3", { text: "Sơ đồ chuyển trạng thái" }),
      defCard("card-soft-lavender", "Sơ đồ chuyển trạng thái (state diagram)", "mỗi trạng thái là một <strong>vòng tròn</strong>; mỗi <strong>mũi tên</strong> chỉ trạng thái kế sau <em>một xung CK</em>. Trạng thái nào cũng có đúng một mũi tên đi ra, vì với mỗi trạng thái hiện tại, mạch có đúng một trạng thái kế. Sơ đồ cho thấy toàn cảnh: chu trình chính, và các trạng thái thừa đi đâu."),
      exampleCard("Ví dụ minh hoạ 4: vẽ sơ đồ chuyển trạng thái của mạch đếm xuống mod 5", {
        given: "dùng lại (có chủ ý) mạch ở Ví dụ minh hoạ 3 để thấy toàn cảnh: 5 trạng thái trong chu trình và 3 trạng thái thừa, với trạng thái kế thật đã tính bằng phương trình. Hãy vẽ sơ đồ chuyển trạng thái.",
        steps: [
          ["Vẽ 8 vòng tròn, mỗi vòng ghi một trạng thái từ <span class='mono'>000</span> đến <span class='mono'>111</span>.",
            "sơ đồ phải có đủ 2³ = 8 trạng thái, kể cả trạng thái thừa, vì mạch có thể rơi vào bất kỳ trạng thái nào."],
          ["Vẽ 5 mũi tên của chu trình: <span class='mono'>100 → 011 → 010 → 001 → 000 → 100</span>.",
            "ở Ví dụ minh hoạ 3 ta đã kiểm tra mạch đi đúng trình tự đếm ở các hàng dùng."],
          ["Vẽ 3 mũi tên của trạng thái thừa, lấy từ bảng đã tính: <span class='mono'>111 → 100</span>, <span class='mono'>101 → 110</span>, <span class='mono'>110 → 101</span>.",
            "mũi tên phải theo trạng thái kế <em>thật</em> do phương trình sinh ra, không theo mong muốn của ta."],
          ["Đếm mũi tên đi ra: mỗi vòng tròn có đúng 1 mũi tên, tổng cộng 8 mũi tên.",
            "mỗi trạng thái hiện tại có đúng một trạng thái kế."],
          ["Đọc sơ đồ: đi theo mũi tên từ từng nút thừa. Từ 111 chỉ một bước là chạm chu trình. Từ 101 và 110 các mũi tên chỉ vào nhau, tạo một vòng khép kín không chứa nút nào của chu trình.",
            "vòng khép kín nằm hoàn toàn ngoài chu trình chính chính là định nghĩa vòng khóa."],
        ],
        result: "sơ đồ có hai vòng: chu trình chính 5 nút và vòng khóa <span class='mono'>101 ↔ 110</span>; nút 111 là “lối vào” dẫn tới nút 100.",
        resultNodes: [diagramCard(DD5, "Mạch đếm xuống mod 5 dùng X: vòng trong là chu trình 4 → 0 (xanh); hai nút đỏ 5 và 6 là vòng khóa; nút xám 7 có mũi tên vào trạng thái 4.")],
        check: "số mũi tên bằng số nút (8 = 8), và mỗi mũi tên khớp đúng một hàng của bảng trạng thái kế ở Ví dụ minh hoạ 3.",
        mistake: "vẽ mũi tên từ mọi nút thừa về 000 vì nghĩ “trạng thái lạ thì mạch tự về 0”. Sơ đồ như vậy trông đẹp nhưng sai: không có cổng nào trong mạch làm việc đó.",
      }),
      el("h3", { text: "Cách sửa khi bị khóa" }),
      p("Nếu có khóa, ta <strong>thay X bằng một giá trị cụ thể</strong>: chọn một trạng thái thừa trong vòng khóa và <em>quy định</em> trạng thái kế của nó là một trạng thái trong chu trình đếm. Hàng đó có Qₙ₊₁ thật, nên ta điền lại cột T từ bảng kích thích (không còn X), rồi rút gọn bìa K lần nữa. Đổi lại, ô X ở hàng đó mất đi nên phương trình có thể dài hơn."),
      exampleCard("Ví dụ minh hoạ 5: sửa vòng khóa 101 ↔ 110 của mạch đếm xuống mod 5", {
        given: "mạch ở Ví dụ minh hoạ 3 bị khóa ở 101 ↔ 110. Hãy quy định trạng thái kế của <span class='mono'>101</span> là <span class='mono'>100</span> (4, trạng thái đầu của chu trình), rút gọn lại và kiểm tra toàn bộ mạch.",
        steps: [
          ["Chọn trạng thái thừa <span class='mono'>101</span> trong vòng khóa và gán Qₙ₊₁ = <span class='mono'>100</span>.",
            "chỉ cần phá một mắt của vòng là vòng không còn khép kín; 100 nằm trong chu trình nên từ 101 mạch vào chu trình sau 1 xung."],
          ["Điền lại cột T hàng <span class='mono'>101 → 100</span>: Q2 giữ 1 (T2 = 0), Q1 giữ 0 (T1 = 0), Q0 đổi 1→0 (T0 = 1). Vậy T2T1T0 = <strong>" + DD5F.eqs.names.map((nm) => DD5F.eqs.rows[5].inputs[nm]).join("") + "</strong>; ba ô ở hàng 5 không còn là X. Hàng 110 và 111 vẫn là X.",
            "hàng 101 giờ có Qₙ₊₁ thật, nên điền T bằng bảng kích thích FF T như mọi hàng dùng."],
          ["Rút gọn lại từng bìa K. <strong>T2</strong>: ô 5 thành 0; nhóm cũ {0, 4} không phủ ô 5, nên T2 giữ nguyên. <strong>T0</strong>: ô 5 thành 1; nhóm {1, 3, 5, 7} vẫn hợp lệ, nên T0 giữ nguyên. <strong>T1</strong>: ô 5 thành 0, nên nhóm cũ {4, 5, 6, 7} = Q2 phủ nhầm một ô có giá trị 0 và không dùng được nữa. Nhóm lớn nhất chứa ô 4 mà không phủ ô 0 nào là {4, 6} (dùng X 6) = Q2" + ov("Q0") + ".",
            "ô 0 không bao giờ được phủ; khi một ô X đổi thành 0, mọi nhóm đang dùng nó phải được chọn lại."],
          kmapRow(DD5F, ["T1"]),
          eqCard(DD5F, ["T2", "T1", "T0"]),
          ["Kiểm tra lại <em>mọi</em> trạng thái. Chu trình 4 → 3 → 2 → 1 → 0 → 4 vẫn đúng. Trạng thái thừa: <span class='mono'>101</span>: T2 = 1·0 = 0; T1 = 0·0 + 1·0 = 0; T0 = 1, nên 101 → <strong>100</strong>. <span class='mono'>110</span>: T2 = 0·1 = 0; T1 = 1·1 + 1·1 = 1; T0 = 1, nên 110 → <strong>101</strong>. <span class='mono'>111</span>: T2 = 0·0 = 0; T1 = 1·0 + 1·0 = 0; T0 = 1, nên 111 → <strong>110</strong>.",
            "hai ô X còn lại (6, 7) vẫn do bìa K quyết định hộ, và sau khi rút gọn lại, giá trị của chúng có thể đã đổi."],
          spareTable(DD5F),
        ],
        result: "<span class='mono'>" + ["T2", "T1", "T0"].map((nm) => DD5F.eqs.html(nm)).join("; ") + "</span>. Mọi trạng thái thừa vào chu trình: 101 → 100 (1 xung), 110 → 101 → 100 (2 xung), 111 → 110 → 101 → 100 (3 xung). Mạch <strong>tự khởi động</strong>. Giá phải trả: tổng số biến trong các phương trình tăng từ " + equationCost(DD5.eqs).literals + " lên " + equationCost(DD5F.eqs).literals + ".",
        check: "thay 101 vào phương trình mới được T2T1T0 = 001, đúng bằng giá trị ta đã quy định ở bước 2. Năm hàng dùng không đổi giá trị T nên chu trình chính không bị ảnh hưởng.",
        mistake: "sửa xong chỉ kiểm tra 101 rồi dừng. Trước khi sửa, 111 → 100; sau khi sửa, 111 → 110. Rút gọn lại có thể đổi hành vi của các trạng thái thừa khác, nên phải tính lại tất cả.",
        tryIt: ["thay vì 100, gán trạng thái kế của 101 là <span class='mono'>010</span> (2). Hàng 101 có T2T1T0 bằng bao nhiêu, phương trình nào đổi, và các trạng thái thừa đi đâu?",
          "101 → 010: cả ba bit đổi nên T2T1T0 = " + DD5F2.eqs.names.map((nm) => DD5F2.eqs.rows[5].inputs[nm]).join("") + ". Rút gọn lại: <span class='mono'>" + DD5F2.eqs.html("T2") + "</span>; T1 và T0 giữ như Ví dụ minh hoạ 3. Trạng thái thừa: " +
          DD5F2.analysis.unused.map((s) => `${stateStr(s, 3)} → ${stateStr(DD5F2.nextMap.get(s), 3)}`).join(", ") + ", tất cả vào chu trình sau 1 xung."],
      }),
      p("<strong>Tóm ý:</strong> trạng thái không dùng = hàng X; X giúp rút gọn; nhưng luôn phải tính trạng thái kế thật của chúng để biết mạch tự khởi động hay bị khóa; khóa thì gán cụ thể rồi rút gọn lại."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const cost10X = equationCost(D10X.eqs);
  const cost10Z = equationCost(D10Z.eqs);
  container.appendChild(
    section(
      "Ví dụ từng bước",
      // ---- Ví dụ 1 ----
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("h3", { text: "Ví dụ 1: mạch đếm lên mod 10, FF T, dùng ô X", style: { marginTop: 0 } }),
        el("ul", { style: { lineHeight: "1.9", margin: 0, paddingLeft: "20px" } }, [
          el("li", { html: "<strong>Bước 1, 2:</strong> 10 trạng thái cần n = 4 FF (vì 2³ = 8 &lt; 10 ≤ 2⁴ = 16). Trình tự: 0, 1, 2, …, 9, rồi về 0." }),
          el("li", { html: "<strong>Bước 3, 4:</strong> với mỗi hàng, so Qₙ với Qₙ₊₁ từng bit: bit đổi thì T = 1, bit giữ thì T = 0. Sáu hàng 1010 đến 1111 có Qₙ₊₁ và T đều là X." }),
        ]),
        stateTableCard(D10X, { highlight: [7, 9] }),
        p("<strong>Hai hàng cần đọc kỹ.</strong> Hàng <span class='mono'>0111 → 1000</span>: cả bốn bit đổi (0→1, 1→0, 1→0, 1→0) nên T = 1111. Hàng <span class='mono'>1001 → 0000</span> là hàng <em>khác</em> mạch đếm 4 bit đầy đủ: Q3 đi 1→0 (T3 = 1), Q2 giữ 0 (T2 = 0), Q1 giữ 0 (T1 = 0), Q0 đi 1→0 (T0 = 1), nên T3T2T1T0 = <strong>1001</strong>. Ở mạch đếm 4 bit đầy đủ, hàng này là 1001 → 1010 với T = 0011; đây chính là chỗ ta “cắt” chu trình."),
        el("ul", { style: { lineHeight: "1.9", margin: 0, paddingLeft: "20px" } }, [
          el("li", { html: "<strong>Bước 5 (bìa K):</strong> mỗi cột T thành một bìa K 4 biến, ô đánh số theo giá trị trạng thái hiện tại. Hàng thừa là ô X. Bấm từng nút bên dưới để xem cách gộp nhóm." }),
        ]),
        kmapExplorer(D10X),
        el("p", { html: "<strong>Kết quả:</strong>" }),
        eqCard(D10X, ["T0", "T1", "T2", "T3"]),
        el("ul", { style: { lineHeight: "1.9", margin: 0, paddingLeft: "20px" } }, [
          el("li", { html: "<strong>Bước 6, phần 1: kiểm tra chu trình chính.</strong> Mô phỏng từ phương trình cho 0 → 1 → … → 9 → 0 (đúng)." }),
          el("li", { html: "<strong>Bước 6, phần 2: kiểm tra từng trạng thái thừa</strong> (phần dễ bị quên nhất). Dùng phương trình để tính T rồi lật:" }),
        ]),
        spareTable(D10X),
        p("Kiểm tra bằng tay một hàng, trạng thái <span class='mono'>1011</span> (Q3 = 1, Q2 = 0, Q1 = 1, Q0 = 1): T0 = 1; T1 = " + ov("Q3") + "Q0 = 0·1 = 0; T2 = Q1Q0 = 1·1 = 1; T3 = Q3Q0 = 1·1 = 1 (số hạng Q2Q1Q0 bằng 0 nhưng số hạng Q3Q0 bằng 1). Vậy Q3, Q2, Q0 lật: 1011 → <strong>0110</strong> (6)."),
        p("<strong>Kết luận:</strong> trạng thái thừa nào cũng vào được chu trình sau tối đa <strong>2 xung</strong> (10 → 11 → 6; 12 → 13 → 4; 14 → 15 → 2). Mạch này <strong>tự khởi động</strong>."),
        diagramCard(D10X, "Sơ đồ chuyển trạng thái của mạch mod 10 dùng X: vòng tròn trong là chu trình 0 đến 9 (xanh), sáu nút xám bên ngoài là trạng thái thừa, mỗi nút có mũi tên về chu trình."),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Tự thử:</strong> mạch đang ở 1101 (13). Tính T3T2T1T0 từ phương trình và cho biết trạng thái kế. Dự đoán trước, rồi bấm xem đáp án." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Q3 = 1, Q2 = 1, Q1 = 0, Q0 = 1. T0 = 1; T1 = " + ov("Q3") + "Q0 = 0; T2 = Q1Q0 = 0; T3 = Q2Q1Q0 + Q3Q0 = 0 + 1 = 1. Q3 và Q0 lật: 1101 → <strong>0100</strong> (4), khớp sơ đồ." }),
        ]),
      ]),

      // ---- Ví dụ 2 ----
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 2: nếu KHÔNG dùng X (coi các ô thừa là 0)", style: { marginTop: 0 } }),
        p("Một cách làm “an toàn” nghe có vẻ hợp lý: cứ coi các hàng thừa là 0, tức là mạch sẽ đứng yên ở đó (riêng cột T0 vẫn là 1 vì T0 = 1 ở mọi hàng đang dùng, nên ta giữ nó là 1). Hãy xem điều gì xảy ra."),
        stateTableCard(D10Z, { highlight: [9], compact: true }),
        p("Các phương trình rút gọn khi mọi ô thừa đều là hằng số:"),
        eqCard(D10Z, ["T0", "T1", "T2", "T3"]),
        p("So với Ví dụ 1, hai phương trình dài ra: T2 có thêm biến " + ov("Q3") + ", T3 gồm hai số hạng 4 biến. Mô phỏng chu trình chính: vẫn đúng 0 → 1 → … → 9 → 0. Còn trạng thái thừa?"),
        spareTable(D10Z),
        p("Kiểm tra bằng tay ở <span class='mono'>1011</span>: Q3 = 1 nên " + ov("Q3") + " = 0, làm T1 = " + ov("Q3") + "Q0 = 0 và T2 = " + ov("Q3") + "Q1Q0 = 0. Với T3 = " + ov("Q3") + "Q2Q1Q0 + Q3" + ov("Q2") + ov("Q1") + "Q0: số hạng đầu có " + ov("Q3") + " = 0; số hạng sau có " + ov("Q1") + " = 0 vì Q1 = 1; nên T3 = 0. Chỉ T0 = 1, nên chỉ Q0 lật: 1011 → <strong>1010</strong>. Ở 1010 (Q0 = 0) lại chỉ Q0 lật: 1010 → 1011. Mạch đi qua lại giữa hai trạng thái này mãi."),
        p("<strong>Kết luận:</strong> mạch bị <strong>khóa</strong> ở ba vòng 10 ↔ 11, 12 ↔ 13, 14 ↔ 15. Nếu lúc bật nguồn mạch rơi vào một trong sáu trạng thái đó, nó không bao giờ tự về 0 đến 9."),
        diagramCard(D10Z, "Cùng mạch mod 10 nhưng các ô thừa coi là 0: ba cặp nút đỏ là ba vòng khóa."),
        el("div", { class: "card", style: { padding: "12px", marginTop: "8px", overflowX: "auto" } }, [
          el("div", { style: { fontWeight: "700", marginBottom: "6px" }, text: "So sánh hai thiết kế mod 10" }),
          el("table", { class: "tbl tbl-bordered", style: { width: "auto" } }, [
            el("thead", {}, [el("tr", {}, ["", "Dùng X (Ví dụ 1)", "Ô thừa = 0 (Ví dụ 2)"].map((h) => el("th", { text: h })))]),
            el("tbody", {}, [
              cmpRow("Số biến trong các phương trình (cộng tất cả số hạng)", String(cost10X.literals), String(cost10Z.literals)),
              cmpRow("Số cổng 2 ngõ vào (AND và OR, chưa tính cổng NOT)", String(cost10X.gates), String(cost10Z.gates)),
              cmpRow("Chu trình đếm 0 đến 9", "đúng", "đúng"),
              cmpRow("Tự khởi động?", "có (tối đa 2 xung)", "không: 3 vòng khóa"),
            ]),
          ]),
        ]),
        el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
          el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
          el("span", { html: "giáo trình thiết kế mod 10 trước hết theo cách coi ô thừa là 0 (phương trình ở Ví dụ 2) và <em>không nhắc</em> rằng mạch đó bị khóa ở 10 ↔ 11, 12 ↔ 13, 14 ↔ 15. Kết quả này do ta mô phỏng lại từ chính các phương trình ấy; bạn có thể thấy nó ở phòng thí nghiệm bên dưới." }),
        ]),
        el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
          el("strong", { text: "Bài học: " }),
          el("span", { html: "dùng X vừa cho mạch gọn hơn, vừa (<em>trong trường hợp này</em>) cho mạch tự khởi động. Đừng suy ra rằng X luôn tốt: đó là may mắn của cách gộp nhóm cụ thể này. Ví dụ minh hoạ 3 (mod 5 đếm xuống) đã là một phản ví dụ nhỏ, và Bài tập 3 sẽ cho bạn một phản ví dụ nữa. Luôn kiểm tra." }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Tự thử:</strong> với phương trình ở Ví dụ 2, mạch đang ở 1110 (14) thì sau một xung đi đến đâu, và sau xung nữa? Dự đoán trước." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Q3 = 1 nên T1 = T2 = 0; T3 = 0 vì Q0 = 0 (cả hai số hạng cần Q0 = 1). Chỉ T0 = 1 nên 1110 → <strong>1111</strong>. Ở 1111: T3 = 0 vì " + ov("Q1") + " = 0 và " + ov("Q3") + " = 0, T1 = T2 = 0, T0 = 1 nên 1111 → <strong>1110</strong>. Vậy 14 ↔ 15 mãi mãi." }),
        ]),
      ]),

      // ---- Ví dụ 3 ----
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 3: mạch đếm lên mod 6, FF T", style: { marginTop: 0 } }),
        el("ul", { style: { lineHeight: "1.9", margin: 0, paddingLeft: "20px" } }, [
          el("li", { html: "<strong>Bước 1, 2:</strong> 6 trạng thái, 2² = 4 &lt; 6 ≤ 2³ = 8 nên n = 3 FF. Trình tự 0, 1, 2, 3, 4, 5, rồi về 0. Có 8 − 6 = 2 trạng thái thừa là 6 (110) và 7 (111)." }),
          el("li", { html: "<strong>Bước 3, 4:</strong> hàng cuối <span class='mono'>101 → 000</span> là hàng đặc biệt: Q2 1→0 (T2 = 1), Q1 giữ 0 (T1 = 0), Q0 1→0 (T0 = 1), nên T2T1T0 = 101." }),
        ]),
        stateTableCard(D6X, { highlight: [5] }),
        el("ul", { style: { lineHeight: "1.9", margin: 0, paddingLeft: "20px" } }, [
          el("li", { html: "<strong>Bước 5:</strong> bìa K 3 biến (hàng Q2, cột Q1Q0). Cột T0 là 1 ở mọi hàng đang dùng, nên T0 = 1." }),
        ]),
        kmapExplorer(D6X),
        eqCard(D6X, ["T0", "T1", "T2"]),
        el("ul", { style: { lineHeight: "1.9", margin: 0, paddingLeft: "20px" } }, [
          el("li", { html: "<strong>Bước 6:</strong> chu trình chính đúng 0 → … → 5 → 0. Với hai trạng thái thừa, sơ đồ cho thấy 6 → 7 → 2: sau tối đa 2 xung mạch vào chu trình. Mạch <strong>tự khởi động</strong>. (Bạn tự kiểm tra bằng tay ở Bài tập 2.)" }),
        ]),
        diagramCard(D6X, "Sơ đồ chuyển trạng thái của mạch mod 6: hai nút thừa 6 và 7 đi về trạng thái 2."),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Biến thể tự thử:</strong> thiết kế mạch đếm lên <strong>mod 5</strong> dùng FF T (n = 3, thừa 5, 6, 7). Làm trước rồi so đáp án." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Hàng cuối <span class='mono'>100 → 000</span>: Q2 đổi 1→0 còn Q1, Q0 giữ 0, nên T2T1T0 = 100. Rút gọn có X: <strong>T2 = Q2 + Q1Q0, T1 = Q0, T0 = " + ov("Q2") + "</strong>. Trạng thái thừa: 5 → 3, 6 → 2, 7 → 1, tất cả vào chu trình sau đúng 1 xung ⇒ tự khởi động." }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> quy trình luôn như nhau; điều đặc biệt chỉ là hàng cuối của trình tự quay về 0 và các hàng thừa là X. Sau khi rút gọn, <em>bắt buộc</em> tính trạng thái kế của từng trạng thái thừa."),
    ),
  );

  // ===== 5. Ví dụ thực tế + minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: sơ đồ trạng thái và bẫy khóa",
      el("div", { class: "card card-soft-peach", style: { padding: "14px" } }, [
        el("h3", { text: "Ví dụ thực tế: chữ số giây của đồng hồ điện tử", style: { marginTop: 0 } }),
        el("ul", { style: { lineHeight: "1.8", margin: 0, paddingLeft: "20px" } }, [
          el("li", { html: "<strong>Thiết bị:</strong> đồng hồ điện tử hiển thị giây 00 đến 59. Chữ số hàng đơn vị đếm 0 đến 9 (mạch mod 10), chữ số hàng chục đếm 0 đến 5 (mạch mod 6). Ghép lại cho mod 60." }),
          el("li", { html: "<strong>Vấn đề:</strong> lúc cấp điện, các FF có thể khởi đầu ở trạng thái bất kỳ. Mạch mod 6 (3 FF) có thể bật lên ở 110 hoặc 111, không phải chữ số nào. Bộ giải mã 7 đoạn sẽ hiện ký hiệu lạ hoặc tắt hẳn." }),
          el("li", { html: "<strong>Nếu mạch tự khởi động</strong> (như Ví dụ 3): sau tối đa 2 xung của tầng hàng chục (khoảng 20 giây, vì tầng này chỉ nhận 1 xung mỗi 10 giây), mạch vào chu trình và hiện số đúng. <strong>Nếu bị khóa</strong> (như Ví dụ 2 với mod 10): chữ số kẹt mãi ngoài chu trình, dù chờ bao lâu cũng không tự hết, đồng hồ hỏng cho đến khi có người tắt nguồn bật lại." }),
          el("li", { html: "<strong>Ghi chú:</strong> bài 55 cho cách khác là mạch reset khi cấp điện. Nhưng nhiễu giữa chừng (tia tĩnh điện, dao động nguồn) cũng có thể đẩy mạch vào trạng thái thừa mà không có lần cấp điện nào; thiết kế tự khởi động giúp mạch tự sửa trong trường hợp đó." }),
          el("li", { html: "<strong>Hãy thử:</strong> ở phòng thí nghiệm dưới đây chọn M = 6, bấm “Mô phỏng”, rồi “Bật nguồn ngẫu nhiên” vài lần. Bật ở trạng thái 6 mất mấy xung để về chu trình? Ở trạng thái 7 thì sao?" }),
        ]),
      ]),
      el("h3", { text: "Dự đoán trước khi thí nghiệm" }),
      lockoutPredict(),
      el("h3", { text: "Phòng thí nghiệm: mạch đếm mod M" }),
      p("<strong>Cách dùng:</strong> chọn M (số trạng thái) và chiều đếm. Bảng trạng thái và cột T đã được điền sẵn; bấm <em>Mô phỏng</em> để chạy chu trình và hiện sơ đồ chuyển trạng thái. Bấm <em>Bật nguồn ngẫu nhiên</em> để đặt mạch vào một trạng thái thừa và xem đường đi (nút vàng). Nút xám là trạng thái thừa, nút đỏ là vòng khóa."),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "M = 10, công tắc “X”: bật nguồn ngẫu nhiên nhiều lần; đếm số xung cần để về chu trình." }),
        el("li", { html: "Đổi công tắc sang “0 (cách làm trước của giáo trình)”: thấy ba vòng khóa. Dùng “Sửa khóa” để gán trạng thái kế cho từng vòng (một vòng mỗi lần, vì mỗi lần chỉ sửa được một vòng). Xem phương trình dài ra thế nào." }),
        el("li", { html: "Thử M = 6, 7, 5, 9; với M nào mạch có khóa?" }),
        el("li", { html: "Đổi chiều sang “xuống” với M = 10 (giữ công tắc X): đoán trước mạch có tự khởi động không, rồi mô phỏng." }),
      ]),
      designBoard({
        sequenceMode: "mod", modOptions: [5, 6, 7, 8, 9, 10], mod: 10, ffType: "T",
        unusedSwitch: true, directionSwitch: true, studentFill: false,
        title: "Bàn thiết kế mạch đếm mod M (FF T, trạng thái thừa X hoặc 0)",
      }),
      p("<strong>Tóm ý:</strong> sơ đồ chuyển trạng thái cho thấy cả “nhà chính” (chu trình) và “hành lang” từ các trạng thái thừa vào nhà; một vòng khép kín bên ngoài chính là bẫy khóa."),
    ),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        mistake("❶ Coi X như 0 hoặc 1 cố định rồi quên kiểm tra", "Bìa K tự chọn X là 0 hay 1 cho từng nhóm. Muốn biết mạch thật làm gì ở trạng thái thừa, phải tính lại trạng thái kế bằng phương trình đã rút gọn."),
        mistake("❷ Đưa ô 9 vào nhóm của T1", "T1 ở hàng 1001 bằng 0 (Q1 giữ 0), không phải X. Chỉ các ô 10 đến 15 mới là X. Nhóm {1, 3, 5, 7} đúng; nhóm cột Q0 đầy đủ sẽ phủ ô 9 là sai."),
        mistake("❸ Nghĩ mọi thiết kế dùng X đều tự khởi động", "Ví dụ 1 may mắn tự khởi động. Với mạch đếm xuống mod 5 (Ví dụ minh hoạ 3) và mạch đếm xuống 9 → 0 (Bài tập 3), cách gộp nhóm tối giản lại cho ra vòng khóa."),
        mistake("❹ Chỉ kiểm tra chu trình chính", "Chạy 0 → … → 9 → 0 đúng chưa đủ. Phải kiểm tra thêm từng trạng thái thừa; mạch ở Ví dụ 2 đếm đúng chu trình nhưng vẫn bị khóa."),
      ]),
    ),
  );

  // ===== 7. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("mod-counter-design", [
      {
        prompt: "Mạch đếm mod 10 dùng 4 FF có bao nhiêu trạng thái không dùng?",
        options: [{ label: "4" }, { label: "6" }, { label: "10" }, { label: "0" }],
        answer: 1,
        hint: "4 FF có bao nhiêu trạng thái tất cả? Trừ đi số trạng thái đã dùng.",
        explanation: "4 FF có 2⁴ = 16 trạng thái, dùng 10 (0 đến 9), nên còn 16 − 10 = 6 trạng thái không dùng (10 đến 15).",
      },
      {
        prompt: "Ở mạch mod 10 thiết kế bằng FF T, hàng 1001 → 0000 cho T3T2T1T0 bằng?",
        options: [{ label: "0001" }, { label: "1111" }, { label: "0110" }, { label: "1001" }],
        answer: 3,
        hint: "So sánh từng bit của 1001 với 0000: bit nào đổi?",
        explanation: "Q3 đổi 1→0 và Q0 đổi 1→0, còn Q2, Q1 giữ 0. Bit đổi thì T = 1: T3T2T1T0 = 1001.",
      },
      {
        prompt: "“Mạch tự khởi động” nghĩa là gì?",
        options: [
          { label: "Mạch tự bật nguồn khi cần" },
          { label: "Mạch không cần xung CK" },
          { label: "Từ bất kỳ trạng thái thừa nào, sau vài xung mạch vào chu trình đếm" },
          { label: "Mạch luôn bắt đầu đếm ở 0" },
        ],
        answer: 2,
        hint: "Nghĩ tới việc bật nguồn rơi vào một trạng thái không dùng.",
        explanation: "Tự khởi động là khả năng tự “tìm đường về” chu trình đếm từ mọi trạng thái thừa. Nó không liên quan đến nguồn hay việc đếm bắt đầu ở 0.",
      },
      {
        prompt: "Mạch mod 10 có T0 = 1, T1 = " + ov("Q3") + "Q0, T2 = Q1Q0, T3 = Q2Q1Q0 + Q3Q0. Đang ở 1100 thì trạng thái kế là?",
        options: [{ label: "0000" }, { label: "0100" }, { label: "1101" }, { label: "1110" }],
        answer: 2,
        hint: "Q0 = 0. Cái nào trong T1, T2, T3 cần Q0 = 1?",
        explanation: "Q0 = 0 nên T1 = T2 = T3 = 0; chỉ T0 = 1 nên chỉ Q0 lật: 1100 → 1101. (Xung kế tiếp: 1101 → 0100.)",
      },
      {
        prompt: "Vì sao phải kiểm tra trạng thái không dùng sau khi rút gọn bằng X?",
        options: [
          { label: "Vì bìa K có thể đã coi X là 1 hoặc 0 tùy nhóm, tạo ra trạng thái kế bất kỳ cho trạng thái thừa" },
          { label: "Vì X luôn bằng 0" },
          { label: "Vì X luôn bằng 1" },
          { label: "Không cần kiểm tra" },
        ],
        answer: 0,
        hint: "X là “chưa quyết định”. Ai quyết định?",
        explanation: "Quyết định nằm ở cách gộp nhóm, và có thể khác nhau ở mỗi ô X. Kết quả có thể là tự khởi động hoặc khóa, chỉ mô phỏng mới cho biết.",
      },
    ]),
  );

  // ===== 8. Bài tập =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (dễ)",
        "Lập bảng trạng thái và các cột T cho mạch đếm lên mod 6 (chưa cần rút gọn).",
        ["Cần 3 FF. Với mỗi hàng, bit nào đổi thì T = 1.", "Hàng cuối là 101 → 000: những bit nào đổi?"],
        "Như bảng ở Ví dụ 3: 000→001: T2T1T0 = 001; 001→010: 011; 010→011: 001; 011→100: 111; 100→101: 001; 101→000: 101. Hai hàng 110 và 111 là X.",
      ),
      exercise(
        "Bài 2 (vừa)",
        "Với phương trình mod 6 của Ví dụ 3 (T2 = Q1Q0 + Q2Q0, T1 = " + ov("Q2") + "Q0, T0 = 1), tìm trạng thái kế của 110 và của 111.",
        ["Viết Q2, Q1, Q0 của từng trạng thái, rồi tính T2, T1, T0.", "FF nào có T = 1 thì lật."],
        "110: Q0 = 0 nên T2 = 0, T1 = 0, T0 = 1 ⇒ 111. &nbsp; 111: T2 = Q1Q0 = 1, T1 = " + ov("Q2") + "Q0 = 0, T0 = 1 ⇒ lật Q2 và Q0 ⇒ 010 (2). Vậy 6 → 7 → 2.",
      ),
      exercise(
        "Bài 3 (khó)",
        "Thiết kế mạch đếm <strong>xuống</strong> 9, 8, …, 0 (rồi về 9) dùng FF T, và kiểm tra tự khởi động.",
        [
          "Bảng T giống mạch đếm xuống 4 bit, riêng hàng 0000 → 1001 có T = 1001 (Q3 và Q0 đổi).",
          "Kết quả rút gọn có X: T0 = 1, T1 = Q1" + ov("Q0") + " + Q2" + ov("Q0") + " + Q3" + ov("Q0") + ", T2 = Q2" + ov("Q1") + ov("Q0") + " + Q3" + ov("Q0") + ", T3 = " + ov("Q2") + ov("Q1") + ov("Q0") + ".",
          "Dùng các phương trình đó mô phỏng trạng thái 1010 (10): đi đâu, rồi đi đâu?",
        ],
        "Mạch bị <strong>khóa</strong> ở vòng 10 → 13 → 12 → 11 → 10. (14 → 9 và 15 → 14 → 9 thì vào được chu trình.) <strong>Cách sửa:</strong> gán trạng thái kế của 1010 là 1001 (thay X ở hàng 1010 bằng trạng thái kế 9). Điền lại cột T của hàng đó rồi rút gọn: chỉ T2 đổi, thành T2 = Q2" + ov("Q1") + ov("Q0") + " + Q3" + ov("Q1") + ov("Q0") + "; các phương trình khác giữ nguyên. Khi đó 10 → 9; 11 → 10 → 9; 12 → 11 → 10 → 9; và cứ thế, mỗi trạng thái thừa lùi một bước cho tới khi chạm 9. Mạch tự khởi động (trường hợp xa nhất là 15, cần 6 xung: 15 → 14 → 13 → 12 → 11 → 10 → 9). Bạn có thể kiểm tra lại bằng phòng thí nghiệm: chọn chiều xuống, M = 10, công tắc X.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "So sánh mạch mod 10 reset bằng " + ov("CLR") + " (bài 54) với mạch mod 10 thiết kế ở bài này.",
        ["Trạng thái 1010 có xuất hiện ở mỗi mạch không?", "Mạch nào chuyển hoàn toàn theo cạnh CK, không có chuyển động không đồng bộ?"],
        "Mạch ở bài 54 phải chạm 1010 rồi mới bị xóa không đồng bộ, nên có trạng thái thoáng qua và có thể sinh xung nhiễu. Mạch thiết kế ở bài này chuyển thẳng 1001 → 0000 tại cạnh CK, không có trạng thái thoáng qua. Đổi lại, nó cần thêm cổng logic để tạo T1, T2, T3, và phải kiểm tra trạng thái không dùng (có thể bị khóa).",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>Trạng thái không dùng = ô X</strong> trên bìa K: mạch mod M có 2ⁿ − M trạng thái như vậy (mod 10: 6, mod 6: 2).",
        "X cho phép gộp nhóm lớn hơn nên <strong>phương trình gọn hơn</strong>; bảng so sánh ở Ví dụ 2 cho thấy điều đó.",
        "Rút gọn xong <strong>luôn kiểm tra trạng thái kế thật</strong> của từng trạng thái thừa: tự khởi động (vào chu trình sau vài xung) hay khóa (quay vòng bên ngoài). Ví dụ thực tế: chữ số giây của đồng hồ điện tử.",
        "Nếu khóa: <strong>gán trạng thái kế cụ thể</strong> cho một trạng thái trong vòng khóa (thay X bằng giá trị), điền lại cột T và rút gọn lại; lặp lại cho từng vòng khóa.",
        "<strong>Sơ đồ chuyển trạng thái</strong> của mọi 2ⁿ trạng thái cho cái nhìn toàn cảnh. Bài kế tiếp: làm lại quy trình thiết kế với <strong>FF D</strong>.",
      ]),
    ),
  );
}

// ============================================================================
// Static pieces
// ============================================================================
function lockoutPredict() {
  const out = el("div", { class: "small", style: { marginTop: "8px" } });
  const options = [
    { n: 0, ok: false, msg: "Chưa đúng. Hãy xét 1011 như ở Ví dụ 2: có FF nào ngoài Q0 được lật không?" },
    { n: 1, ok: false, msg: "Chưa đúng. Hãy đếm xem ở mỗi cặp 10-11, 12-13, 14-15 mạch làm gì." },
    { n: 3, ok: true, msg: "Đúng. Ở cả sáu trạng thái thừa, T1 = T2 = T3 = 0 và chỉ Q0 lật. Q0 đảo mỗi xung nên mỗi cặp (hai trạng thái chỉ khác Q0) thành một vòng khóa riêng: 10 ↔ 11, 12 ↔ 13, 14 ↔ 15." },
    { n: 6, ok: false, msg: "Chưa đúng. Mỗi vòng khóa chứa nhiều hơn một trạng thái." },
  ];
  const row = el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", marginTop: "6px" } },
    options.map((o) => el("button", {
      class: "btn btn-outline btn-sm", text: `${o.n} vòng khóa`,
      onclick: () => { out.textContent = o.msg; out.style.color = o.ok ? COLORS.success : COLORS.error; },
    })));
  return el("div", { class: "card", style: { padding: "12px" } }, [
    el("div", { html: "Nếu mod 10 được thiết kế bằng cách coi mọi ô thừa là 0 (như Ví dụ 2), theo bạn mạch có <strong>bao nhiêu vòng khóa</strong>? Chọn một đáp án, rồi kiểm tra ở phòng thí nghiệm bên dưới." }),
    row, out,
  ]);
}

function cmpRow(label, a, b) {
  return el("tr", {}, [el("td", { text: label }), el("td", { class: "mono", text: a }), el("td", { class: "mono", text: b })]);
}

// True when every spare row has only X inputs (no fixed T values were assigned).
function allXTable(d) {
  return d.table.filter((r) => !r.used).every((r) => d.eqs.names.every((nm) => r.inputs[nm] === "x"));
}

// State table of a design: used rows one by one, the spare rows merged into one line.
function stateTableCard(d, { highlight = [], compact = false } = {}) {
  const { n, table, eqs } = d;
  const names = eqs.names;
  const th = (t) => el("th", { style: { textAlign: "center", padding: "4px 8px" }, html: t });
  const td = (t, bg, bold) => el("td", { class: "mono", style: { textAlign: "center", padding: "3px 8px", background: bg || "transparent", fontWeight: bold ? "700" : "400" }, text: t });
  const x = (v) => (v === "x" ? "X" : String(v));
  const rows = table.filter((r) => r.used).map((r) => {
    const hl = highlight.includes(r.present) ? COLORS.butter : null;
    return el("tr", {}, [
      td(`${stateStr(r.present, n)} (${r.present})`, hl, true),
      td(`${stateStr(r.next, n)} (${r.next})`, hl),
      ...names.map((nm) => td(x(r.inputs[nm]), hl)),
    ]);
  });
  const spare = table.filter((r) => !r.used);
  if (spare.length) {
    const first = spare[0];
    const lo = stateStr(first.present, n);
    const hi = stateStr(spare[spare.length - 1].present, n);
    const same = (nm) => spare.every((r) => r.inputs[nm] === first.inputs[nm]);
    // Only rows whose T inputs are really X show X. If the spare rows were given fixed T values
    // (textbook mode), the next state is determined (Q xor T), so show the real next states.
    const allX = spare.every((r) => names.every((nm) => r.inputs[nm] === "x"));
    rows.push(el("tr", { style: { background: COLORS.surface2 } }, [
      td(spare.length > 1 ? `${lo} … ${hi}` : lo, null, true),
      td(allX ? "X" : spare.map((r) => stateStr(d.nextMap.get(r.present), n)).join(" / ")),
      ...names.map((nm) => td(same(nm) ? x(first.inputs[nm]) : "?")),
    ]));
  }
  return el("div", { style: { overflowX: "auto", maxWidth: "100%", margin: "8px 0" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto" } }, [
      el("thead", {}, [el("tr", {}, [th(`Qₙ ${qNames(n).join("")} (TP)`), th(`Qₙ₊₁ ${qNames(n).join("")} (TP)`), ...names.map((nm) => th(nm))])]),
      el("tbody", {}, rows),
    ]),
    compact ? null : el("div", { class: "small text-2", style: { marginTop: "4px" }, text: "TP = giá trị thập phân. Hàng xám = các trạng thái không dùng, nơi mạch chưa quy định gì (X). Hàng vàng = hàng cần đọc kỹ." }),
    !allXTable(d) && compact ? el("div", { class: "small text-2", style: { marginTop: "4px" }, text: "Hàng xám = các trạng thái không dùng, đã được gán T cố định nên trạng thái kế xác định (Qₙ ⊕ T)." }) : null,
  ]);
}

// Table of the real behaviour of the spare states, computed from the simplified equations.
function spareTable(d) {
  const { n, analysis, nextMap, eqs } = d;
  const names = eqs.names;
  const th = (t) => el("th", { style: { textAlign: "center", padding: "4px 8px" }, text: t });
  const td = (t, bg) => el("td", { class: "mono", style: { textAlign: "center", padding: "3px 8px", background: bg || "transparent" }, text: t });
  const rows = analysis.unused.map((s) => {
    const locked = analysis.locked.includes(s);
    const path = analysis.paths.get(s);
    const bg = locked ? COLORS.errorBg : null;
    return el("tr", {}, [
      td(`${stateStr(s, n)} (${s})`, bg),
      td(names.map((nm) => eqs.values[nm][s]).join(""), bg),
      td(`${stateStr(nextMap.get(s), n)} (${nextMap.get(s)})`, bg),
      td(path ? `${path.join(" → ")} (${analysis.steps.get(s)} xung)` : "không vào được (khóa)", bg),
    ]);
  });
  return el("div", { style: { overflowX: "auto", maxWidth: "100%", margin: "8px 0" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto" } }, [
      el("thead", {}, [el("tr", {}, ["Trạng thái thừa", names.join(""), "Trạng thái kế", "Đường vào chu trình"].map(th))]),
      el("tbody", {}, rows),
    ]),
  ]);
}

function eqCard(d, order) {
  return el("div", { class: "card mono", style: { padding: "12px", lineHeight: "2", fontSize: "16px", textAlign: "center" } },
    order.map((nm) => el("div", { html: d.eqs.html(nm) })));
}

function diagramCard(d, caption) {
  return el("div", { style: { margin: "10px 0" } }, [
    stateGraphSVG(d.nextMap, d.seq, { n: d.n }),
    el("div", { class: "small text-2", style: { textAlign: "center", marginTop: "4px" }, text: caption }),
  ]);
}

// Buttons that switch between the K-maps of the input columns (T1.., T0 is constant 1 and skipped).
function kmapExplorer(d) {
  const notes = {
    "10": {
      T1: "Ô bằng 1: 1, 3, 5, 7. Ô 9 bằng 0 (hàng 1001 → 0000 giữ Q1), nên <strong>không</strong> được vào nhóm. Nhóm {1, 3, 5, 7}: Q3 = 0 và Q0 = 1 cố định, Q2, Q1 đổi ⇒ " + ov("Q3") + "Q0. Lấy cả cột Q0 sẽ phủ nhầm ô 9.",
      T2: "Ô bằng 1: 3 và 7. Hai ô X ở 11 và 15 nằm sát chúng, nên gộp nhóm 4 ô {3, 7, 11, 15}: Q1 = 1 và Q0 = 1 cố định ⇒ Q1Q0. Không dùng X thì chỉ gộp được {3, 7} = " + ov("Q3") + "Q1Q0, dài hơn.",
      T3: "Ô bằng 1: 7 và 9. Ô 7 gộp với X ở 15: {7, 15} ⇒ Q2Q1Q0. Ô 9 gộp với X ở 11, 13, 15: nhóm 4 ô {9, 11, 13, 15} ⇒ Q3Q0. Hai nhóm này cùng phủ ô X 15; điều đó hợp lệ.",
    },
    "6": {
      T1: "Ô bằng 1: 1 và 3. Ô 5 bằng 0 (hàng 101 → 000 giữ Q1) nên không vào nhóm. Nhóm {1, 3}: Q2 = 0 và Q0 = 1 ⇒ " + ov("Q2") + "Q0.",
      T2: "Ô bằng 1: 3 và 5. Cả hai gộp với X ở 7: {3, 7} ⇒ Q1Q0; {5, 7} ⇒ Q2Q0. Hai nhóm đôi, dùng chung ô X 7.",
    },
  };
  const key = String(d.seq.length);
  const names = d.eqs.names.filter((nm) => nm !== "T0");
  let cur = names[names.length - 1];
  const host = el("div");
  function draw() {
    const e = d.eqs.equations[cur];
    host.replaceChildren(
      el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", margin: "8px 0" } }, names.map((nm) =>
        el("button", { class: `btn ${nm === cur ? "btn-primary" : "btn-outline"} btn-sm`, text: `Bìa K của ${nm}`, onclick: () => { cur = nm; draw(); } }))),
      kmapView({ vars: qNames(d.n), cells: e.cells, groups: e.groups, title: `Bìa Karnaugh của ${cur}` }),
      el("div", { class: "mono", style: { textAlign: "center", fontWeight: "700", margin: "6px 0" }, html: d.eqs.html(cur) }),
      el("div", { class: "small", html: notes[key][cur] }),
    );
  }
  draw();
  return el("div", { style: { overflowX: "auto", maxWidth: "100%" } }, [host]);
}

// ============================================================================
// Small static pieces
// ============================================================================
function defCard(soft, title, html) {
  return el("div", { class: `card ${soft}`, style: { padding: "12px" } }, [
    el("strong", { text: title + ": " }),
    el("span", { html }),
  ]);
}

function stepChips() {
  const steps = ["1 Số FF", "2 Trình tự", "3 Bảng trạng thái", "4 Cột T", "5 Bìa K", "6 Mạch và kiểm tra"];
  return el("div", { class: "row", style: { gap: "6px", flexWrap: "wrap", margin: "8px 0" } }, steps.map((s, i) =>
    el("span", {
      class: "small",
      style: {
        padding: "3px 10px", borderRadius: "999px", border: `1px solid ${COLORS.border}`,
        background: i >= 4 ? COLORS.butter : COLORS.surface2, fontWeight: i >= 4 ? "700" : "400",
      },
      text: s,
    })));
}

// Worked-example card. steps: [html, why] pairs (numbered) or DOM nodes (tables, K-maps) shown in place.
// The result, the independent check and the common mistake stay hidden in <details> so learners predict first.
function exampleCard(title, { given, steps, result, resultNodes = [], check, mistake: wrong, tryIt }) {
  let k = 0;
  const body = steps.map((s) => {
    if (!Array.isArray(s)) return s;
    k += 1;
    return el("div", { style: { margin: "8px 0", lineHeight: "1.7" } }, [
      el("div", { html: `<strong>Bước ${k}:</strong> ${s[0]}` }),
      el("div", { class: "small text-3", html: "Vì sao hợp lệ: " + s[1] }),
    ]);
  });
  return el("div", { class: "card card-soft-sky", style: { padding: "14px", marginTop: "12px" } }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html: "<strong>Đề:</strong> " + given }),
    ...body,
    el("details", { style: { marginTop: "8px" } }, [
      el("summary", { text: "Dự đoán trước, rồi xem kết quả và kiểm tra", style: { cursor: "pointer", fontWeight: "600" } }),
      el("p", { html: "<strong>Kết quả:</strong> " + result }),
      ...resultNodes,
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(wrong ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + wrong })] : []),
    ]),
    ...(tryIt ? [
      el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "<strong>Tự thử:</strong> " + tryIt[0] }),
      el("details", { style: { marginTop: "4px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
        el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: tryIt[1] }),
      ]),
    ] : []),
  ]);
}

// K-maps of the chosen inputs of a design, side by side (wrap on narrow screens).
function kmapRow(d, names, cellSize = 46) {
  return el("div", { style: { display: "flex", flexWrap: "wrap", gap: "14px", justifyContent: "center", margin: "8px 0", overflowX: "auto", maxWidth: "100%" } },
    names.map((nm) => {
      const e = d.eqs.equations[nm];
      return el("div", {}, [kmapView({ vars: qNames(d.n), cells: e.cells, groups: e.groups, title: d.eqs.html(nm), cellSize })]);
    }));
}

function mistake(title, html) {
  return el("div", { class: "card card-soft-peach" }, [
    el("div", { style: { fontWeight: "700", marginBottom: "4px" }, html: title }),
    el("div", { class: "small", html }),
  ]);
}
