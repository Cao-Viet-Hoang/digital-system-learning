// Lesson 51 (C6-L8): Flip-flop D và mạch chốt D — bài cuối của Chương 6.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import {
  ffNext, latchNext, simulateEdgeFF, simulateLatch, functionTable, ffSymbol, ffPlayground, gatedLatch,
  FF_EXCITATION, MODE_LABEL,
} from "../utils/flipflop.js";
import { timingDiagram, timingPractice } from "../utils/waveform.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const Qn = "Q<sub>n</sub>";
const Qn1 = "Q<sub>n+1</sub>";
const QnBar = ov("Q<sub>n</sub>");
const Dbar = ov("D");

// Mẫu giản đồ so sánh: 12 khoảng, CK = E, D không đổi đúng tại các cạnh lên (đầu khoảng 2, 6, 10).
// Quy ước: FF D chụp D tại thời điểm có cạnh, tức giá trị cuối khoảng liền trước cạnh.
const CMP_CK = [0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0];
const CMP_D = [1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1];

// Dạng sóng của ví dụ minh hoạ 5 (8 khoảng, cạnh lên ở đầu khoảng 2 và 5).
const EX_CK = [0, 1, 1, 0, 1, 1, 0, 0];
const EX_D = [0, 0, 1, 1, 1, 0, 1, 0];

export default {
  id: "d-flip-flop-latch",
  order: 51,
  title: "Flip-flop D và mạch chốt D",
  subtitle: "Lưu đúng một bit dữ liệu: FF D chụp D tại cạnh clock, mạch chốt D cho dữ liệu đi qua khi E = 1 và giữ lại khi E = 0.",
  objective:
    "Tạo FF D từ FF JK và lập bảng chức năng, phương trình đặc tính Qₙ₊₁ = D, bảng kích thích D = Qₙ₊₁; phân tích mạch chốt D (thông dữ liệu khi E = 1, chốt dữ liệu khi E = 0); so sánh kích cạnh và kích mức trên cùng một giản đồ thời gian; nêu ứng dụng lưu tạm dữ liệu.",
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
        el("li", { html: "<strong>Tạo</strong> flip-flop D từ flip-flop JK, rồi <strong>lập</strong> bảng chức năng, phương trình đặc tính " + Qn1 + " = D và bảng kích thích của FF D." }),
        el("li", { html: "<strong>Phân tích</strong> mạch chốt D: khi nào dữ liệu đi qua (thông), khi nào bị giữ lại (chốt)." }),
        el("li", { html: "<strong>So sánh</strong> mạch chốt D (kích mức) với FF D (kích cạnh) trên cùng một giản đồ thời gian, và <strong>vẽ</strong> ngõ ra Q của cả hai." }),
        el("li", { html: "<strong>Nêu</strong> ứng dụng lưu tạm dữ liệu, và <strong>nhìn lại</strong> bốn loại flip-flop SR, JK, T, D của cả chương." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Muốn con số đứng yên: nút HOLD",
      p("Một đồng hồ đo nhiệt độ cập nhật liên tục. Số trên màn hình nhảy 25, 26, 25, 27… khiến bạn khó đọc. Bạn muốn có nút <strong>HOLD</strong>: bấm giữ thì con số <em>đứng yên</em>, thả ra thì màn hình lại cập nhật theo phép đo mới."),
      p("Mạch thực hiện việc đó cần ghi nhớ <strong>một bit</strong> và có một tín hiệu cho biết “lúc nào được cập nhật, lúc nào phải giữ”. Nó chính là <strong>mạch chốt D</strong>. Khi nút HOLD thả ra, dữ liệu đi qua tự do; khi bấm HOLD, dữ liệu bị khóa lại."),
      p("Còn một nhu cầu khác: bạn chỉ muốn <strong>chụp</strong> giá trị đúng một khoảnh khắc, như bấm máy ảnh, rồi bỏ qua mọi thay đổi sau đó cho tới lần chụp kế tiếp. Mạch làm việc đó là <strong>flip-flop D</strong>."),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Chỗ phép ví von khác thực tế: " }),
        el("span", { html: "máy ảnh chụp cả khung hình, còn flip-flop D chỉ “chụp” <em>một bit</em>. Máy ảnh cũng chụp lúc ta bấm tay, còn flip-flop chụp đúng tại <em>cạnh tích cực của clock</em>." }),
      ]),
      p("<span class='small text-2'>Tóm ý: mạch chốt D = “cho đi qua rồi giữ lại”; flip-flop D = “chụp đúng một khoảnh khắc”. Cả hai đều lưu một bit dữ liệu D.</span>"),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: chỉ còn một ngõ vào D",
      el("h3", { html: "Flip-flop D: JK với K = " + Dbar }),
      p("Ở bài FF JK, ta có bốn lệnh: giữ, xóa, đặt, đảo. Rất nhiều lúc ta chỉ cần hai lệnh: <strong>đặt</strong> (Q = 1) và <strong>xóa</strong> (Q = 0). Hai lệnh đó ứng với (J, K) = (1, 0) và (0, 1): hai ngõ vào luôn <em>ngược nhau</em>. Vậy chỉ cần <strong>một</strong> dây, rồi đảo nó đi cho ngõ còn lại."),
      p("<strong>Flip-flop D (D flip-flop)</strong> là FF JK có <strong>J = D</strong> và <strong>K = " + Dbar + "</strong>, trong đó " + Dbar + " lấy từ D qua một cổng NOT. Chữ D là <em>Data</em> (dữ liệu). Hình dưới cho thấy dữ liệu đi từ trái sang phải: D vào, tách làm hai nhánh, một nhánh nối thẳng vào J, nhánh kia đi qua NOT rồi vào K."),
      dFromJkSvg(),
      el("div", { class: "grid grid-2", style: { gap: "10px", marginTop: "10px" } }, [
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { text: "D = 1  ⇒  (J, K) = (1, 0)" }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "Lệnh <strong>đặt</strong>: sau cạnh clock, Q = 1." }),
        ]),
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("strong", { text: "D = 0  ⇒  (J, K) = (0, 1)" }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "Lệnh <strong>xóa</strong>: sau cạnh clock, Q = 0." }),
        ]),
      ]),
      p("Hệ quả: FF D chỉ dùng hai trong bốn hàng của bảng JK (hai hàng đặt và xóa). Nó <strong>không có trạng thái cấm</strong>, vì J và K không bao giờ cùng bằng 1. Nó cũng <strong>không có lệnh giữ</strong> hay <strong>đảo</strong> do J, K tạo ra: tại mỗi cạnh, Q luôn được ghi lại bằng D."),

      el("h3", { text: "Mạch chốt D: RS có ngõ E, cộng một cổng NOT" }),
      p("Cách làm tương tự, nhưng xuất phát từ <em>flip-flop RS có ngõ cho phép E</em> (đã học ở đầu chương). Ta nối <strong>S = D</strong> và <strong>R = " + Dbar + "</strong> (qua một cổng NOT). Khi đó hai cổng NAND ở ngõ vào cho " + ov("S") + " = NOT(E·D) và " + ov("R") + " = NOT(E·" + Dbar + "). Đây là <strong>mạch chốt D (D latch)</strong>."),
      p("<strong>mạch chốt (latch):</strong> mạch nhớ <em>kích mức</em>, tức đổi trạng thái theo ngõ vào trong suốt thời gian ngõ cho phép E đang tích cực. Hai trạng thái của mạch chốt D có tên riêng:"),
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>E = 1: thông dữ liệu</strong> (transparent, “trong suốt”). Q luôn bằng D; D đổi thì Q đổi theo ngay." }),
        el("li", { html: "<strong>E = 0: chốt dữ liệu</strong> (latch/hold). Q đứng yên ở giá trị cuối cùng trước khi E về 0, bất kể D làm gì." }),
      ]),
      p("Vì S và R lấy từ D và " + Dbar + " nên không bao giờ cùng bằng 1: mạch chốt D cũng <strong>không có trạng thái cấm</strong>. Mạch này không có mạch làm hẹp xung, nên nó <strong>kích mức</strong>, không phải kích cạnh."),

      el("h3", { text: "Về tên gọi" }),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
        el("span", { html: "giáo trình gọi cả mạch R'S', mạch RS có ngõ E lẫn mạch chốt D là “flip-flop”. Theo cách gọi chặt chẽ hơn, mạch <strong>kích mức</strong> gọi là <strong>mạch chốt (latch)</strong>, còn mạch <strong>kích cạnh</strong> mới gọi là <strong>flip-flop</strong>. Từ đây bài dùng đúng như vậy. Nếu gặp tên khác trong giáo trình, hãy tự hỏi: mạch này kích mức hay kích cạnh?" }),
      ]),
      el("div", { class: "card", style: { padding: "12px", display: "flex", gap: "28px", justifyContent: "center", flexWrap: "wrap", alignItems: "flex-end" } }, [
        el("div", { style: { textAlign: "center" } }, [ffSymbol("D", { edge: "rising", label: "FF D, kích cạnh ↑" }), el("div", { class: "small text-2", text: "có tam giác ở CK" })]),
        el("div", { style: { textAlign: "center" } }, [ffSymbol("D_EN", { label: "mạch chốt D" }), el("div", { class: "small text-2", text: "ngõ E, không có tam giác" })]),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "lẫn mạch chốt D với FF D. Nhìn ký hiệu: ngõ có <strong>tam giác</strong> là kích cạnh (flip-flop); ngõ E <strong>không có tam giác</strong> là kích mức (mạch chốt)." }),
      ]),
      p("<span class='small text-2'>Tóm ý: FF D = JK với J = D, K = " + Dbar + "; mạch chốt D = RS có E với S = D, R = " + Dbar + ". Một mạch kích cạnh, một mạch kích mức, cùng lưu một bit.</span>"),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const dSeq = [1, 1, 0, 1, 0, 0];
  const dSim = simulateEdgeFF("D", dSeq.map((D) => ({ inputs: { D } })), 0);
  const cmp = compareRun(CMP_CK, CMP_D);
  const diffSteps = cmp.latch.map((v, i) => (v !== cmp.ff[i] ? i : -1)).filter((i) => i >= 0);
  container.appendChild(
    section(
      "Ví dụ từng bước",
      el("h3", { text: "Bước 1: FF D chỉ có hai lệnh" }),
      p("Giả sử vừa có cạnh tích cực. Ta lấy D, suy ra J và K, rồi tra bảng JK đã học. Với mỗi D ta thử cả hai giá trị của " + Qn + " (Q ngay trước cạnh)."),
      dFromJkTable(),
      p("<strong>Vì sao hợp lệ?</strong> Mỗi hàng chỉ dùng một điều đã biết: bảng chức năng của FF JK. Kết quả: D = 1 luôn cho Q = 1, D = 0 luôn cho Q = 0, <em>không phụ thuộc</em> " + Qn + ". Gộp lại thành bảng chức năng của FF D kích cạnh lên (hai cột " + ov("PRE") + ", " + ov("CLR") + " và cột TT giống bài về ngõ vào không đồng bộ; ba hàng đầu là phần không đồng bộ):"),
      functionTable("D", { async: true, edge: "rising" }),
      p("<span class='small text-2'>Giáo trình gọi bảng này là “bảng trạng thái”; trong app, đây là <strong>bảng chức năng</strong>. Số TT giữ nguyên như bảng của FF JK: chỉ còn TT 5 (xóa) và TT 6 (đặt) ở phần đồng bộ, vì FF D không có “giữ” (TT 4) và “đảo” (TT 7). Hàng TT 3 nghĩa là: khi không có cạnh tích cực, D bị bỏ qua và Q giữ nguyên.</span>"),
      exampleCard("Ví dụ minh hoạ 1: đi từ D qua J, K tới Q", {
        given: "FF D kích cạnh lên, ngay trước cạnh có " + Qn + " = 1 và D = 0. Tìm " + Qn1 + " bằng cách coi FF D là FF JK.",
        steps: [
          ["J = D = 0.", "J được nối thẳng vào D."],
          ["K = " + Dbar + " = NOT 0 = 1.", "K lấy từ D qua một cổng NOT, nên luôn ngược với D."],
          ["(J, K) = (0, 1) là lệnh <strong>xóa</strong>, nên " + Qn1 + " = 0.", "Bảng chức năng của FF JK: J = 0, K = 1 cho Q = 0, bất kể " + Qn + ". Vì vậy " + Qn + " = 1 cũ bị ghi đè."],
        ],
        result: Qn1 + " = 0.",
        check: "Bảng chức năng của FF D, hàng TT 5 (D = 0) cũng cho Q = 0. Thử " + Qn + " = 0: vẫn (J, K) = (0, 1), vẫn xóa, Q = 0. Kết quả không phụ thuộc " + Qn + ".",
        mistake: "Thấy D = 0 rồi nghĩ “J = K = 0, mạch giữ”, nên cho Q = 1. Sai vì K không bằng 0 mà bằng " + Dbar + " = 1.",
      }),
      exampleCard("Ví dụ minh hoạ 2: sáu sự kiện, mỗi sự kiện tra một hàng của bảng chức năng", {
        given: "FF D kích cạnh lên có " + ov("PRE") + " và " + ov("CLR") + ", Q ban đầu = 0. Sáu sự kiện lần lượt (đề cho " + ov("PRE") + ", " + ov("CLR") + ", cạnh clock, D): (0, 1, không có cạnh, D = 1); (1, 1, không có cạnh, D = 0); (1, 1, có cạnh ↑, D = 0); (1, 1, có cạnh ↑, D = 1); (1, 0, không có cạnh, D = 1); (1, 1, không có cạnh, D = 1). Ghi Q sau mỗi sự kiện và hàng TT đã dùng.",
        steps: [
          ["Sự kiện 1: " + ov("PRE") + " = 0 nên TT 1, Q = 1.", "Ngõ không đồng bộ được xét trước, không chờ clock và không quan tâm D."],
          ["Sự kiện 2: " + ov("PRE") + " = " + ov("CLR") + " = 1 và không có cạnh nên TT 3, Q giữ 1.", "Không có cạnh tích cực thì D = 0 bị bỏ qua."],
          ["Sự kiện 3: có cạnh ↑ và D = 0 nên TT 5, Q = 0.", "Hai ngõ không đồng bộ đều không tích cực, nên FF làm việc đồng bộ và chép D."],
          ["Sự kiện 4: có cạnh ↑ và D = 1 nên TT 6, Q = 1.", "Cùng lý do: chép D tại cạnh."],
          ["Sự kiện 5: " + ov("CLR") + " = 0 nên TT 2, Q = 0.", "Xóa không đồng bộ thắng, dù D = 1."],
          ["Sự kiện 6: không có cạnh nên TT 3, Q giữ 0.", "D = 1 bị bỏ qua vì không có cạnh."],
        ],
        result: "Q sau sáu sự kiện: <strong>1, 1, 0, 1, 0, 0</strong>; hàng TT: 1, 3, 5, 6, 2, 3. Chỉ sự kiện 3 và 4 làm Q đổi theo D.",
        check: "Đếm lại: chỉ hai sự kiện có cạnh ↑ nên chỉ hai lần Q chép D (0 rồi 1); các lần Q đổi khác đều do " + ov("PRE") + " hoặc " + ov("CLR") + ".",
        mistake: "Ở sự kiện 6 cho Q = 1 vì D = 1. Sai: không có cạnh thì D chưa được chụp, Q vẫn là 0.",
      }),

      el("h3", { text: "Bước 2: bảng đặc tính, phương trình, bảng kích thích" }),
      p("Như ở bài về phương trình đặc tính, ta coi " + Qn + " là một biến vào nữa và liệt kê " + Qn1 + " cho mọi tổ hợp:"),
      dCharTable(),
      p("Nhìn cột cuối: " + Qn1 + " luôn trùng với D, dù " + Qn + " là gì. Vậy <strong>phương trình đặc tính</strong> là:"),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", fontSize: "18px", fontWeight: "700" }, html: Qn1 + " = D" }),
      p("Kiểm tra lại bằng phương trình của JK, " + Qn1 + " = J·" + QnBar + " + " + ov("K") + "·" + Qn + ", với J = D và K = " + Dbar + " (nên " + ov("K") + " = D):"),
      el("div", { class: "card mono small", style: { padding: "12px", lineHeight: "2", overflowX: "auto" } }, [
        el("div", { html: Qn1 + " = D·" + QnBar + " + D·" + Qn }),
        el("div", { html: "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= D·(" + QnBar + " + " + Qn + ")&nbsp;&nbsp;&nbsp;(đặt D làm thừa số chung)" }),
        el("div", { html: "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= D·1 = D&nbsp;&nbsp;&nbsp;(vì " + QnBar + " + " + Qn + " = 1)" }),
      ]),
      p("Còn <strong>bảng kích thích</strong> (từ cặp " + Qn + " → " + Qn1 + " suy ra ngõ vào cần đặt) thì đơn giản nhất trong các loại FF:"),
      dExcitationTable(),
      p("Đọc bằng lời: “muốn Q sau cạnh bằng bao nhiêu thì đặt D bằng đúng bấy nhiêu”. Không có chữ X nào, và không cần biết " + Qn + ". Đây là lý do FF D là loại dễ thiết kế nhất."),
      exampleCard("Ví dụ minh hoạ 3: tìm D để Q đi theo một chuỗi cho trước", {
        given: "FF D kích cạnh lên, Q ban đầu = 1. Ta muốn Q sau sáu cạnh liên tiếp lần lượt là 0, 1, 0, 0, 1, 1. Tìm D phải đặt trước mỗi cạnh.",
        steps: [
          ["Cạnh 1: " + Qn + " = 1, muốn " + Qn1 + " = 0. Tra bảng kích thích hàng (1 → 0): D = 0.", "Bảng kích thích cho D = " + Qn1 + "."],
          ["Cạnh 2: (0 → 1) cho D = 1. Cạnh 3: (1 → 0) cho D = 0.", "Mỗi cạnh lại tra đúng một hàng với cặp " + Qn + " → " + Qn1 + " mới."],
          ["Cạnh 4: (0 → 0) cho D = 0. Cạnh 5: (0 → 1) cho D = 1. Cạnh 6: (1 → 1) cho D = 1.", "Hai hàng còn lại (0 → 0 và 1 → 1) cũng chỉ cần D bằng " + Qn1 + ", không có X."],
        ],
        result: "D tại sáu cạnh: <strong>0, 1, 0, 0, 1, 1</strong>, trùng đúng chuỗi Q mong muốn.",
        check: "Chạy lại FF: Q = 1 và D = 0 cho Q = 0; D = 1 cho Q = 1; D = 0 cho Q = 0; D = 0 cho Q = 0; D = 1 cho Q = 1; D = 1 cho Q = 1. Ra 0, 1, 0, 0, 1, 1, khớp với mong muốn.",
        mistake: "Đặt D = " + Qn + " (nghĩ rằng cần “giữ” hoặc cần biết Q hiện tại) thì Q dính ở 1 mãi: 1, 1, 1, 1, 1, 1. D phải bằng giá trị Q muốn có <em>sau</em> cạnh, không phải giá trị hiện tại.",
      }),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "nghĩ FF D “làm trễ” dữ liệu một cách tùy tiện. Thực ra Q bằng D <strong>tại cạnh gần nhất</strong>, không phải D hiện tại. Giữa hai cạnh, D đổi bao nhiêu lần cũng không ảnh hưởng Q." }),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "tưởng FF D có chế độ giữ qua ngõ D. Muốn Q giữ nguyên, phải đưa D = Q (nối ngõ ra về ngõ vào), hoặc ngưng clock. Chỉ để D không đổi thì Q vẫn bị ghi lại tại mỗi cạnh (cùng giá trị đó)." }),
      ]),

      el("h3", { text: "Bước 3: sáu cạnh lên liên tiếp" }),
      p("Q ban đầu = 0. Tại mỗi cạnh lên, ta đọc D rồi chép sang Q. Trong giản đồ, D chỉ đổi ở biên các cột, nên nó ổn định đúng lúc có cạnh (giữa cột)."),
      timingDiagram({
        signals: [
          { name: "CK", kind: "clock" },
          { name: "D", kind: "bit", values: dSeq },
          { name: "Q", kind: "bit", role: "output", initial: 0, values: dSim.map((r) => r.q) },
        ],
        steps: dSeq.length,
        mode: "period",
        edge: "rising",
        labels: dSeq.map((_, i) => String(i + 1)),
        width: 560,
      }),
      p("Nhìn kỹ: Q lần lượt là <strong>" + dSim.map((r) => r.q).join(", ") + "</strong>, chính là chuỗi D. Q chỉ đổi ngay sau cạnh lên, và giá trị đó được giữ cho tới cạnh kế tiếp."),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Tự thử: " }),
        el("span", { html: "FF D kích cạnh lên, Q ban đầu = 1. D tại bốn cạnh liên tiếp là 0, 0, 1, 0. Hãy dự đoán Q sau từng cạnh, rồi mở đáp án." }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Cạnh 1: D = 0 nên Q = 0 (Q cũ = 1 bị ghi đè). Cạnh 2: D = 0 nên Q vẫn 0. Cạnh 3: D = 1 nên Q = 1. Cạnh 4: D = 0 nên Q = 0. Kết quả: <strong>0, 0, 1, 0</strong>. Q mới chỉ phụ thuộc D, không phụ thuộc Q cũ." }),
        ]),
      ]),

      el("h3", { text: "Bước 4: mạch chốt D, theo dòng tín hiệu" }),
      p("Bây giờ đến mạch chốt D. Hai cổng NAND ở ngõ vào cho " + ov("S") + " = NOT(E·D) và " + ov("R") + " = NOT(E·" + Dbar + "); hai ngõ này đi vào lõi R'S' (hai NAND nối chéo). Ta xét ba tình huống:"),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>E = 0:</strong> cả hai cổng NAND có một ngõ vào bằng 0, nên " + ov("S") + " = " + ov("R") + " = 1. Lõi nhận (1, 1) = <strong>giữ</strong>. D là gì cũng không đi tới được lõi: dữ liệu bị <strong>chốt</strong>." }),
          el("li", { html: "<strong>E = 1, D = 0:</strong> " + ov("S") + " = NOT(1·0) = 1 và " + ov("R") + " = NOT(1·1) = 0. Lõi nhận lệnh Reset nên Q = 0. Q bằng D." }),
          el("li", { html: "<strong>E = 1, D = 1:</strong> " + ov("S") + " = NOT(1·1) = 0 và " + ov("R") + " = NOT(1·0) = 1. Lõi nhận lệnh Set nên Q = 1. Q bằng D." }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Vì sao hợp lệ?</strong> Chỉ dùng bảng NAND và bảng lõi R'S'. Hai ngõ " + ov("S") + ", " + ov("R") + " không bao giờ cùng bằng 0 (vì S = D và R = " + Dbar + " không cùng bằng 1), nên lõi không rơi vào trạng thái cấm." }),
      ]),
      latchTable(),
      p("<span class='small text-2'>Giáo trình gọi bảng này là “bảng trạng thái”, và đánh số “Bảng 6-15” cho cả bảng của FF D lẫn bảng của mạch chốt D (trùng số). Ở đây ta gọi chung là <strong>bảng chức năng</strong>.</span>"),
      exampleCard("Ví dụ minh hoạ 4: mạch chốt D qua sáu khoảng, từng cổng NAND", {
        given: "Mạch chốt D, Q ban đầu = 0. Cặp (E, D) ở sáu khoảng liên tiếp: (0, 1), (1, 1), (0, 0), (0, 1), (1, 0), (1, 1). Với mỗi khoảng, tính " + ov("S") + " = NOT(E·D), " + ov("R") + " = NOT(E·" + Dbar + ") rồi tìm Q cuối khoảng.",
        steps: [
          ["Khoảng 1, (0, 1): " + ov("S") + " = NOT(0·1) = 1, " + ov("R") + " = NOT(0·0) = 1. Lõi nhận (1, 1) nên giữ, Q = 0.", "E = 0 làm cả hai NAND ra 1 nên D = 1 không tới được lõi."],
          ["Khoảng 2, (1, 1): " + ov("S") + " = NOT(1·1) = 0, " + ov("R") + " = NOT(1·0) = 1. Lõi nhận Set, Q = 1.", "E = 1 nên mạch thông, Q = D = 1."],
          ["Khoảng 3, (0, 0) và khoảng 4, (0, 1): " + ov("S") + " = " + ov("R") + " = 1 cả hai lần, Q giữ 1.", "E = 0 nên Q giữ nguyên, dù D đổi từ 0 lên 1."],
          ["Khoảng 5, (1, 0): " + ov("S") + " = NOT(1·0) = 1, " + ov("R") + " = NOT(1·1) = 0. Lõi nhận Reset, Q = 0.", "E = 1 nên Q = D = 0."],
          ["Khoảng 6, (1, 1): " + ov("S") + " = 0, " + ov("R") + " = 1, Set, Q = 1.", "E = 1 nên Q = D = 1."],
        ],
        result: "Q cuối mỗi khoảng: <strong>0, 1, 1, 1, 0, 1</strong>.",
        check: "Đối chiếu bảng chức năng: ở các khoảng có E = 1 (2, 5, 6) thì Q = D = 1, 0, 1; ở các khoảng có E = 0 (1, 3, 4) thì Q bằng Q của khoảng trước (0, 1, 1). Hai ngõ " + ov("S") + ", " + ov("R") + " không lần nào cùng bằng 0.",
        mistake: "Ở khoảng 1 cho Q = 1 vì thấy D = 1. Sai: E = 0 nên D bị chặn và Q vẫn là 0.",
      }),

      el("h3", { text: "Bước 5: so sánh hai mạch trên cùng một giản đồ" }),
      p("Đây là điểm nhấn của bài. Ta đưa <strong>cùng một tín hiệu</strong> vào ngõ E của mạch chốt D và ngõ CK của FF D kích cạnh lên. Giản đồ có 12 khoảng thời gian bằng nhau; cạnh lên xảy ra ở đầu khoảng 2, 6 và 10. D được chọn sao cho không đổi đúng tại các cạnh lên. Q ban đầu của cả hai bằng 0. Các khoảng mà hai Q khác nhau được tô nền vàng."),
      cmpDiagram(CMP_CK, CMP_D, cmp, diffSteps),
      el("div", { class: "card", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Đọc kết quả:" }),
        el("ul", { class: "small", style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" }, html:
          "<li><strong>Khoảng 3:</strong> D xuống 0 trong lúc E = 1. Mạch chốt bám theo (Q = 0). FF D vẫn giữ giá trị đã chụp ở cạnh (Q = 1).</li>" +
          "<li><strong>Khoảng 7 và 11:</strong> D lên 1 trong lúc E = 1. Mạch chốt đi theo (Q = 1). FF D không đổi, vì không có cạnh lên.</li>" +
          "<li><strong>Khoảng 8 và 9:</strong> E = 0, mạch chốt giữ nguyên Q = 1, dù D về 0 ở khoảng 9.</li>" +
          "<li><strong>Cạnh ở khoảng 6 và 10:</strong> FF D chụp D = 0, nên Q = 0. Ở khoảng 2, nó chụp D = 1.</li>" }),
      ]),
      p("<strong>Kết luận:</strong> mạch chốt D nhìn D suốt lúc E = 1; FF D chỉ nhìn D tại một khoảnh khắc. Vì vậy, nếu D còn đang dao động lúc E = 1, mạch chốt cho kết quả “bám theo”, còn FF cho kết quả ổn định."),
      exampleCard("Ví dụ minh hoạ 5: một dạng sóng khác, theo dõi hai Q khoảng sau khoảng", {
        given: "Cố ý dùng dạng sóng khác giản đồ trên: tám khoảng, CK = E = 0, 1, 1, 0, 1, 1, 0, 0 (cạnh lên ở đầu khoảng 2 và 5), D = 0, 0, 1, 1, 1, 0, 1, 0. Q ban đầu của cả hai mạch = 0. Quy ước như trên: FF D chụp D của khoảng ngay trước cạnh. Hãy dự đoán hai hàng Q trước khi mở đáp án.",
        steps: [
          ["Khoảng 1 (E = 0) và khoảng 2 (cạnh ↑, D = 0): mạch chốt giữ 0 ở khoảng 1, rồi ở khoảng 2 E = 1 nên Q = D = 0. FF chụp D của khoảng 1 là 0, Q = 0.", "Cả hai đều ra 0 nên chưa có khác biệt."],
          ["Khoảng 3 (E = 1, D lên 1): mạch chốt thông nên Q = 1. FF không có cạnh nên giữ 0. Khoảng 4 (E = 0): mạch chốt giữ 1, FF giữ 0.", "Mạch chốt nhìn D suốt lúc E = 1, FF chỉ nhìn D tại cạnh."],
          ["Khoảng 5 (cạnh ↑, D = 1): FF chụp D của khoảng 4 là 1, Q = 1. Mạch chốt có E = 1 và D = 1 nên Q = 1.", "Đúng tại cạnh, D vừa là 1 cho cả hai nên hai Q gặp nhau."],
          ["Khoảng 6 (E = 1, D xuống 0): mạch chốt thông nên Q = 0, FF giữ 1. Khoảng 7 và 8 (E = 0): mạch chốt giữ 0, FF giữ 1 (D lên 1 rồi xuống 0 cũng không ảnh hưởng).", "Giữa hai cạnh, FF D bỏ qua D; mạch chốt chỉ bỏ qua D khi E = 0."],
        ],
        result: "Q chốt D: <strong>0, 0, 1, 1, 1, 0, 0, 0</strong>. Q FF D: <strong>0, 0, 0, 0, 1, 1, 1, 1</strong>. Hai Q khác nhau ở khoảng 3, 4, 6, 7, 8 (nền vàng trong giản đồ).",
        check: "Quy tắc đối chiếu: Q FF D chỉ đổi ngay sau cạnh (khoảng 5), còn Q chốt D đổi ngay khi D đổi trong lúc E = 1 (khoảng 3 và 6). Mỗi Q đúng với bảng chức năng của mạch tương ứng.",
        mistake: "Cho Q FF D lên 1 ở khoảng 3 vì D lên 1, hoặc cho Q chốt D đổi ở khoảng 7 vì D lên 1. Cả hai đều sai: khoảng 3 không có cạnh, còn khoảng 7 có E = 0.",
        extra: () => { const r = compareRun(EX_CK, EX_D); return cmpDiagram(EX_CK, EX_D, r, r.latch.map((v, i) => (v !== r.ff[i] ? i : -1)).filter((i) => i >= 0)); },
      }),

      el("div", { class: "card card-soft-sky", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Ví dụ thực tế: lưu tạm một byte giữa thiết bị đo và màn hình" }),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "Một mạch chốt D lưu một bit. Muốn lưu một byte (8 bit), ta đặt <strong>tám mạch chốt D song song</strong>, nối chung ngõ E. Trong thực tế có IC gói sẵn tám mạch chốt D (ví dụ 74LS373) và IC gói sẵn tám FF D (ví dụ 74LS374). Hai tên IC này chỉ là ví dụ minh họa, không bắt buộc phải nhớ." }),
          el("li", { html: "Một thiết bị đo trả về kết quả 8 bit liên tục. Màn hình muốn hiện số ổn định trong lúc phép đo kế tiếp đang chạy. Ta để tám mạch chốt D (hoặc tám FF D) giữa thiết bị đo và màn hình, và chỉ cho E (hoặc cạnh clock) đến khi có kết quả mới." }),
          el("li", { html: "<strong>Nếu thiếu khối lưu này:</strong> các bit từ thiết bị đo đổi lúc này lúc khác nên số trên màn hình nhấp nháy, thậm chí lẫn bit của kết quả cũ với bit của kết quả mới." }),
        ]),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "<strong>Hãy thử:</strong> ở phần minh họa C bên dưới, coi hàng D là một bit từ thiết bị đo. Hàng Q của FF D chỉ đổi tại cạnh, nên giữ số ổn định giữa hai lần chụp." }),
      ]),

      el("h3", { text: "Ví dụ thêm: FF D tự đảo" }),
      p("Nối <strong>ngõ ra " + ov("Q") + " ngược về ngõ D</strong>. Khi đó D luôn bằng giá trị ngược của Q hiện tại, nên " + Qn1 + " = D = " + QnBar + ": Q đảo ở mỗi cạnh. Với Q ban đầu 0, sau bốn cạnh lên, Q là <strong>1, 0, 1, 0</strong>. Mạch này đảo mỗi cạnh giống FF T khi T = 1, nên Q có tần số bằng một nửa tần số clock."),
      exampleCard("Ví dụ minh hoạ 6: theo dõi FF D tự đảo với Q ban đầu = 1", {
        given: "FF D kích cạnh lên, ngõ " + ov("Q") + " nối về ngõ D, Q ban đầu = 1. Tìm Q sau bốn cạnh lên đầu tiên (khác ví dụ trên, vốn bắt đầu từ 0).",
        steps: [
          ["Trước cạnh 1: Q = 1 nên D = " + ov("Q") + " = 0. Tại cạnh, Q = D = 0.", "Phương trình đặc tính " + Qn1 + " = D."],
          ["Trước cạnh 2: Q = 0 nên D = 1. Sau cạnh 2: Q = 1.", "Mỗi cạnh D được tính lại từ Q vừa có."],
          ["Cạnh 3: D = 0, Q = 0. Cạnh 4: D = 1, Q = 1.", "Cùng quy tắc."],
        ],
        result: "Q sau bốn cạnh: <strong>0, 1, 0, 1</strong>. Q đổi ở mọi cạnh lên nên một chu kỳ của Q dài bằng hai chu kỳ clock.",
        check: "Ở mọi cạnh, " + Qn1 + " = " + QnBar + ", tức mạch đảo giống FF T với T = 1. Q đổi 4 lần trong 4 cạnh, và dãy 0, 1, 0, 1 có hai lần xuống, hai lần lên.",
        mistake: "Cho Q giữ nguyên vì “D nối với Q thì D = Q”. Sai: D nối với " + ov("Q") + " (ngõ ra đảo), không nối với Q. Nếu nối D = Q thì Q không bao giờ đổi.",
      }),
      p("<span class='small text-2'>Tóm ý: FF D: " + Qn1 + " = D, bảng kích thích D = " + Qn1 + ". Mạch chốt D: E = 1 thì Q = D, E = 0 thì Q giữ. Hai mạch khác nhau ở chỗ nhìn D “suốt lúc E = 1” hay “chỉ tại cạnh”.</span>"),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  const pracD = [1, 0, 1, 1, 0, 1, 0, 0];
  const pracSim = simulateEdgeFF("D", pracD.map((D) => ({ inputs: { D } })), 0);
  container.appendChild(
    section(
      "Minh họa tương tác",
      el("h3", { text: "A. Chơi với flip-flop D" }),
      p("Đặt công tắc D rồi bấm “Cạnh clock”. <strong>Trước khi bấm, hãy đoán Q</strong>. Thử đổi D nhiều lần mà <em>không</em> bấm clock: Q có đổi không? Rồi bấm clock và xem hàng nào của bảng chức năng được tô sáng."),
      ffPlayground({ type: "D", edge: "rising" }),
      el("h3", { text: "B. Mạch chốt D theo từng cổng" }),
      p("Bấm vào ngõ vào E hoặc D (hoặc nút bên dưới). Dây màu cam mang mức 1, dây màu xanh mang mức 0. Sơ đồ có hai cổng NAND ở ngõ vào, một cổng NOT lấy " + Dbar + " từ D, và lõi hai NAND nối chéo."),
      gatedLatch({ variant: "D_EN" }),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Ba thử thách (đoán trước khi bấm): " }),
        el("ol", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" }, html:
          "<li>Giữ E = 1 và bật, tắt D vài lần. Q có luôn bằng D không? Hai ngõ " + ov("S") + ", " + ov("R") + " của lõi có bao giờ cùng bằng 0 không?</li>" +
          "<li>Đặt D = 1, E = 1 để Q = 1. Hạ E về 0, rồi đổi D về 0. Q có đổi không? Vì sao?</li>" +
          "<li>Giữ E = 0 và đổi D thật nhiều lần. Lõi nhận lệnh gì? Sau đó nâng E lên 1: Q nhận giá trị nào?</li>" }),
      ]),
      el("h3", { text: "C. Mạch chốt hay flip-flop? Dự đoán rồi kiểm tra" }),
      p("Cùng một tín hiệu đi vào E của mạch chốt D và CK của FF D (kích cạnh lên). Bấm vào các ô của hàng D để đổi dữ liệu, hoặc bấm “Mẫu” để lấy lại dữ liệu của bài. Chọn <strong>“Dự đoán”</strong>, tự điền hai hàng Q rồi bấm “Kiểm tra”; hoặc chọn “Xem kết quả” để thấy ngay. Các khoảng mà hai Q khác nhau được tô nền vàng."),
      latchVsFlipFlop(),
      el("h3", { text: "D. Vẽ ngõ ra Q của FF D" }),
      p("FF D kích cạnh lên, Q ban đầu = 0. Với D cho trước, hãy bấm từng ô của hàng Q để chọn Q <em>sau</em> mỗi cạnh lên (cạnh nằm giữa mỗi cột), rồi bấm “Kiểm tra”."),
      timingPractice({
        signals: [
          { name: "CK", kind: "clock" },
          { name: "D", kind: "bit", values: pracD },
          { name: "Q", kind: "bit", role: "output", initial: 0 },
        ],
        target: 2,
        answer: pracSim.map((r) => r.q),
        mode: "period",
        edge: "rising",
        labels: pracD.map((_, i) => String(i + 1)),
      }),
      el("div", { class: "grid grid-2", style: { gap: "10px", marginTop: "10px" } }, [
        el("div", { class: "alert alert-warning" }, [
          el("strong", { text: "Lỗi thường gặp: " }),
          el("span", { html: "với mạch chốt D, vẽ Q chỉ đổi tại cạnh clock. Mạch chốt bám theo D <em>suốt lúc E = 1</em>, nên Q có thể đổi bất cứ lúc nào trong khoảng đó." }),
        ]),
        el("div", { class: "alert alert-warning" }, [
          el("strong", { text: "Lỗi thường gặp: " }),
          el("span", { html: "với FF D, vẽ Q đổi theo D ngay khi D đổi. FF D chỉ nhìn D tại cạnh tích cực; D đổi giữa hai cạnh bị bỏ qua." }),
        ]),
      ]),
      p("<span class='small text-2'>Tóm ý: nhìn Q để phân biệt. Q đổi giữa hai cạnh clock, theo D: đó là mạch chốt. Q chỉ đổi ngay sau cạnh: đó là flip-flop.</span>"),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("d-flip-flop-latch", [
      {
        prompt: "FF D thực chất là FF JK với cách nối nào?",
        options: [
          { label: "J = D và K = " + Dbar + " (K lấy từ D qua một cổng NOT)" },
          { label: "J và K nối chung vào D" },
          { label: "J và K nối qua một cổng NOR" },
          { label: "J và K nối qua một cổng AND" },
        ],
        answer: 0,
        hint: "FF D chỉ cần hai lệnh: đặt (J, K = 1, 0) và xóa (0, 1). Hai ngõ vào luôn như thế nào với nhau?",
        explanation: "(J, K) luôn là (1, 0) hoặc (0, 1), tức K luôn ngược J. Muốn vậy, lấy K từ D qua NOT. Nối J, K chung là FF T, không phải FF D.",
      },
      {
        prompt: "Phương trình đặc tính của FF D là?",
        options: [
          { label: Qn1 + " = D·" + Qn },
          { label: Qn1 + " = D" },
          { label: Qn1 + " = " + Dbar },
          { label: Qn1 + " = D·" + QnBar + " + " + Dbar + "·" + Qn },
        ],
        answer: 1,
        hint: "FF D chép D sang Q tại cạnh, không phụ thuộc Q cũ.",
        explanation: "Qₙ₊₁ = D. Đáp án A sai khi Qₙ = 0 và D = 1 (cho 0 thay vì 1). Đáp án C đảo D. Đáp án D là D ⊕ Qₙ, tức phương trình của FF T với T = D.",
      },
      {
        prompt: "Mạch chốt D có E = 0 và D đổi từ 0 sang 1. Q thế nào?",
        options: [{ label: "Theo D, lên 1" }, { label: "Giữ giá trị cũ" }, { label: "Về 0" }, { label: "Trạng thái cấm" }],
        answer: 1,
        hint: "E = 0 thì hai cổng NAND ở ngõ vào cho ra bao nhiêu?",
        explanation: "E = 0 làm " + ov("S") + " = " + ov("R") + " = 1, lõi giữ nguyên. D đổi cũng không tới được lõi. Mạch chốt D không bao giờ rơi vào trạng thái cấm.",
      },
      {
        prompt: "Khác biệt chính giữa mạch chốt D và FF D là gì?",
        options: [
          { label: "Mạch chốt có trạng thái cấm" },
          { label: "Mạch chốt kích mức (thông khi E = 1), FF kích cạnh (chỉ chụp D tại cạnh)" },
          { label: "FF D không có ngõ D" },
          { label: "Không có khác biệt nào" },
        ],
        answer: 1,
        hint: "Hãy nhớ giản đồ 12 khoảng: khi nào hai Q khác nhau?",
        explanation: "Mạch chốt nhìn D suốt thời gian E = 1; FF D nhìn D tại cạnh. Cả hai đều không có trạng thái cấm và đều có ngõ D.",
      },
      {
        prompt: "Muốn Q của FF D chuyển từ 1 xuống 0 sau cạnh kế tiếp, cần đặt D bằng?",
        options: [{ label: "0" }, { label: "1" }, { label: "X (không quan tâm)" }, { label: "Bằng Q hiện tại" }],
        answer: 0,
        hint: "Xem bảng kích thích: D = Qₙ₊₁.",
        explanation: "Bảng kích thích của FF D là D = Qₙ₊₁. Muốn Qₙ₊₁ = 0 thì D = 0, bất kể Qₙ. Nếu đặt D = Q thì Q sẽ giữ nguyên 1.",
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
        "FF D kích cạnh lên, Q ban đầu = 0. D tại sáu cạnh lên liên tiếp là 1, 0, 0, 1, 1, 0. Ghi Q sau mỗi cạnh.",
        ["Tại mỗi cạnh, Q mới bằng gì? Có cần biết Q cũ không?"],
        "Q = <strong>1, 0, 0, 1, 1, 0</strong>. Q chỉ chép D tại mỗi cạnh, không phụ thuộc Q trước đó.",
      ),
      exercise(
        "Bài 2 (vận dụng)",
        "Mạch chốt D, Q ban đầu = 1. Cặp (E, D) theo thời gian, mỗi cặp là một khoảng: (1,0), (0,1), (0,0), (1,1), (1,0), (0,1). Ghi Q ở cuối mỗi khoảng.",
        ["Với mỗi khoảng, hỏi: E bằng mấy? Nếu E = 1 thì Q = D; nếu E = 0 thì Q giữ giá trị của khoảng trước."],
        "Q = <strong>0, 0, 0, 1, 0, 0</strong>. Chi tiết: (1,0) thông, Q = 0; (0,1) E = 0 nên giữ 0; (0,0) giữ 0; (1,1) thông, Q = 1; (1,0) thông, Q = 0; (0,1) E = 0 nên giữ 0 (D lên 1 cũng bị chặn).",
      ),
      exercise(
        "Bài 3 (vận dụng)",
        "Dùng một FF D và một cổng XOR để tạo FF T. Viết biểu thức cho D theo T và Q.",
        ["FF T có " + Qn1 + " = T ⊕ " + Qn + ".", "FF D có " + Qn1 + " = D. Để hai phương trình bằng nhau thì D phải bằng gì?"],
        "<strong>D = T ⊕ Q</strong>: nối T và ngõ ra Q vào cổng XOR, ngõ ra XOR nối vào D. Kiểm tra: T = 0 thì D = Q nên Q giữ nguyên; T = 1 thì D = " + ov("Q") + " nên Q đảo.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Một thiết bị đo cập nhật kết quả liên tục trên 8 dây. Ta muốn màn hình hiện số ổn định và chỉ cập nhật khi đo xong. <strong>Giải thích bằng lời</strong> nên dùng 8 mạch chốt D như thế nào (nối E vào tín hiệu gì, mức nào), và điều gì xảy ra nếu E bị giữ ở mức 1 suốt.",
        ["E = 1 thì dữ liệu đi qua; E = 0 thì dữ liệu bị giữ lại.", "Cần một tín hiệu “đo xong” ngắn để làm E."],
        "Nối 8 dây dữ liệu vào 8 ngõ D, nối chung E vào tín hiệu “đo xong” (lên 1 thật ngắn khi có kết quả mới, còn lại bằng 0). Lúc E = 0, màn hình giữ số cũ dù dữ liệu đang đổi. Khi đo xong, E lên 1 thì các mạch chốt nhận số mới, rồi E về 0 để giữ. Nếu E luôn bằng 1 thì mạch chốt “trong suốt”: màn hình nhấp nháy theo dữ liệu đang đổi, mất tác dụng chốt.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "FF D = FF JK với J = D, K = " + Dbar + ". Phương trình đặc tính: <strong>" + Qn1 + " = D</strong>. Không có trạng thái cấm, không có giữ hay đảo.",
        "Bảng kích thích của FF D là <strong>D = " + Qn1 + "</strong>: không có X và không cần biết " + Qn + ". Vì vậy FF D là loại dễ thiết kế nhất.",
        "Mạch chốt D <strong>kích mức</strong>: E = 1 thì Q = D (thông dữ liệu), E = 0 thì Q giữ (chốt dữ liệu).",
        "FF D <strong>kích cạnh</strong>: chỉ chụp D tại cạnh tích cực. Cùng một tín hiệu vào E và CK, hai mạch cho Q khác nhau khi D đổi lúc E = 1.",
        "Cả hai đều lưu tạm dữ liệu: tám FF D (hay tám mạch chốt D) song song giữ một byte giữa thiết bị đo và màn hình. FF D là viên gạch của mạch đếm (Chương 7, 8) và thanh ghi (Chương 9).",
      ]),
      el("h3", { text: "Nhìn lại Chương 6: bốn loại flip-flop" }),
      p("Cả chương đi từ lõi R'S' tới bốn loại FF kích cạnh. Bảng dưới gom lại để so sánh. Hãy thử đoán từng ô trước khi nhìn."),
      fourFFTable(),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" }, html: "<strong>Nối sang Chương 7.</strong> Ta vừa biết cách lưu một bit và, với FF JK, FF T hay FF D nối " + ov("Q") + " về D, cách làm Q đảo mỗi cạnh để chia đôi tần số. Nếu nối nhiều FF lại, mỗi FF lấy ngõ ra của FF trước làm clock, ta được <strong>mạch đếm không đồng bộ</strong>: đó là nội dung của chương kế tiếp." }),
    ),
  );
}

// ============================================================================
// Logic: chạy mạch chốt D và FF D trên cùng một tín hiệu (CK = E), Q ban đầu = 0.
// ============================================================================
function compareRun(ck, d) {
  const latch = simulateLatch("D_EN", ck.map((E, i) => ({ E, D: d[i] })), 0).map((r) => r.q);
  const ff = simulateEdgeFF(
    "D",
    // FF D lấy D tại thời điểm có cạnh = cuối khoảng liền trước (d[i - 1]), cùng quy ước với bài 46.
    ck.map((c, i) => ({ inputs: { D: d[Math.max(i - 1, 0)] }, edge: c === 1 && i > 0 && ck[i - 1] === 0 })),
    0,
  ).map((r) => r.q);
  return { latch, ff };
}

// Thẻ ví dụ minh hoạ: đề, các bước (kèm lý do), rồi đáp án giấu trong <details>.
function exampleCard(title, { given, steps, result, check, mistake, extra }) {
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
      ...(extra ? [extra()] : []),
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
    ]),
  ]);
}

// ============================================================================
// Sơ đồ tĩnh: FF D tạo từ FF JK
// ============================================================================
function sv(tag, attrs = {}, parent) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

// Chữ trong SVG, có thể có gạch trên (phủ định).
function stxt(svg, x, y, str, o = {}) {
  const size = o.size || 13;
  const t = sv("text", {
    x, y,
    "font-size": size,
    "font-family": "Inter, sans-serif",
    fill: o.fill || COLORS.text,
    "text-anchor": o.anchor || "middle",
    "font-weight": o.weight || "400",
  }, svg);
  t.style.pointerEvents = "none";
  t.textContent = str;
  if (o.bar) {
    const w = size * 0.62 * str.length;
    const x0 = o.anchor === "start" ? x : o.anchor === "end" ? x - w : x - w / 2;
    sv("line", { x1: x0, y1: y - size - 1, x2: x0 + w, y2: y - size - 1, stroke: o.fill || COLORS.text, "stroke-width": 1.4 }, svg);
  }
}

function wire(svg, pts, color, arrow) {
  sv("polyline", { points: pts.map((q) => q.join(",")).join(" "), fill: "none", stroke: color || COLORS.text2, "stroke-width": 2, "stroke-linejoin": "round" }, svg);
  if (arrow) {
    const [x2, y2] = pts[pts.length - 1];
    sv("polygon", { points: `${x2},${y2} ${x2 - 8},${y2 - 4} ${x2 - 8},${y2 + 4}`, fill: color || COLORS.text2 }, svg);
  }
}

function dFromJkSvg() {
  const svg = sv("svg", { viewBox: "0 0 440 200", role: "img", "aria-label": "FF D tạo từ FF JK: D nối vào J, và qua cổng NOT nối vào K" });
  svg.style.width = "100%";
  svg.style.maxWidth = "460px";
  svg.style.minWidth = "340px";
  svg.style.display = "block";
  svg.style.margin = "0 auto";
  const cIn = COLORS.text2, cQ = COLORS.peachDeep, cQb = COLORS.skyDeep;
  // Khối JK
  sv("rect", { x: 200, y: 36, width: 110, height: 136, rx: 8, fill: COLORS.mint, stroke: COLORS.text, "stroke-width": 2 }, svg);
  stxt(svg, 255, 104, "FF JK", { weight: "700", size: 15 });
  stxt(svg, 212, 75, "J", { weight: "700", anchor: "start" });
  stxt(svg, 212, 127, "K", { weight: "700", anchor: "start" });
  stxt(svg, 298, 75, "Q", { weight: "700", anchor: "end" });
  stxt(svg, 298, 127, "Q", { weight: "700", anchor: "end", bar: true });
  // CK với tam giác
  sv("polygon", { points: "200,148 200,168 212,158", fill: "none", stroke: COLORS.text, "stroke-width": 2 }, svg);
  stxt(svg, 28, 163, "CK", { weight: "700", anchor: "end" });
  wire(svg, [[36, 158], [200, 158]], cIn);
  // D tách đôi
  stxt(svg, 28, 100, "D", { weight: "700", anchor: "end", size: 15 });
  wire(svg, [[36, 96], [80, 96]], cIn);
  sv("circle", { cx: 80, cy: 96, r: 3.5, fill: cIn }, svg);
  wire(svg, [[80, 96], [80, 70], [200, 70]], cIn, true);
  // Nhánh qua NOT
  wire(svg, [[80, 96], [80, 122], [118, 122]], cIn);
  sv("polygon", { points: "118,108 118,136 146,122", fill: COLORS.surface2, stroke: COLORS.text, "stroke-width": 2 }, svg);
  sv("circle", { cx: 151, cy: 122, r: 5, fill: COLORS.surface2, stroke: COLORS.text, "stroke-width": 2 }, svg);
  wire(svg, [[156, 122], [200, 122]], cIn, true);
  stxt(svg, 170, 114, "D", { size: 11, fill: COLORS.skyDeep, bar: true, weight: "700" });
  stxt(svg, 132, 154, "NOT", { size: 11, fill: COLORS.text3 });
  // Ngõ ra
  wire(svg, [[310, 70], [400, 70]], cQ, true);
  wire(svg, [[310, 122], [400, 122]], cQb, true);
  stxt(svg, 418, 75, "Q", { weight: "700", size: 15 });
  stxt(svg, 418, 127, "Q", { weight: "700", size: 15, bar: true });
  return el("div", { class: "card", style: { padding: "10px", overflowX: "auto" } }, [
    svg,
    el("div", { class: "small text-3", style: { textAlign: "center", marginTop: "4px" }, html: "Toàn bộ khối này (FF JK + một NOT) chính là một FF D với ngõ vào D, ngõ clock CK, ngõ ra Q và " + ov("Q") + "." }),
  ]);
}

// ============================================================================
// Bảng
// ============================================================================
function bitTd(v, extra = {}) {
  return el("td", {
    class: "mono",
    style: { textAlign: "center", background: v === 1 ? COLORS.logic1Bg : v === 0 ? COLORS.logic0Bg : "transparent", ...extra },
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

// Bước 1: D -> (J, K) -> lệnh của FF JK -> Qₙ₊₁ (tám trường hợp: D × Qₙ)
function dFromJkTable() {
  const rows = [];
  for (let D = 0; D < 2; D++) {
    for (let q = 0; q < 2; q++) {
      const J = D;
      const K = 1 - D;
      const r = ffNext("JK", { J, K }, q);
      rows.push(el("tr", {}, [
        bitTd(D), bitTd(J), bitTd(K), bitTd(q),
        el("td", { class: "small", text: MODE_LABEL[r.mode] }),
        bitTd(r.q, { fontWeight: "700" }),
      ]));
    }
  }
  return tableCard(["D", "J = D", "K = " + Dbar, Qn + " (trước cạnh)", "Lệnh của FF JK", Qn1 + " (sau cạnh)"], rows);
}

// Bước 2: bảng đặc tính của FF D
function dCharTable() {
  const rows = [];
  for (let D = 0; D < 2; D++) {
    for (let q = 0; q < 2; q++) {
      rows.push(el("tr", {}, [bitTd(D), bitTd(q), bitTd(ffNext("D", { D }, q).q, { fontWeight: "700" })]));
    }
  }
  return tableCard(["D", Qn, Qn1], rows);
}

// Bảng kích thích của FF D, lấy từ FF_EXCITATION.
function dExcitationTable() {
  const rows = ["00", "01", "10", "11"].map((k) =>
    el("tr", {}, [bitTd(Number(k[0])), bitTd(Number(k[1])), bitTd(FF_EXCITATION.D[k].D, { fontWeight: "700" })]),
  );
  return tableCard([Qn, Qn1, "D cần đặt"], rows);
}

// Bước 4: bảng chức năng mạch chốt D, kèm hai ngõ vào của lõi
function latchTable() {
  const nand = (a, b) => (a && b ? 0 : 1);
  const data = [
    { E: 0, D: "X" },
    { E: 1, D: 0 },
    { E: 1, D: 1 },
  ];
  const rows = data.map(({ E, D }) => {
    const d = D === "X" ? 0 : D;
    const sBar = nand(E, d);
    const rBar = nand(E, 1 - d);
    const r = latchNext("D_EN", { E, D: d }, 0);
    return el("tr", {}, [
      bitTd(E),
      el("td", { class: "mono", style: { textAlign: "center" }, text: String(D) }),
      bitTd(sBar), bitTd(rBar),
      D === "X"
        ? el("td", { class: "mono", style: { textAlign: "center", fontWeight: "700" }, html: Qn })
        : bitTd(r.q, { fontWeight: "700" }),
      el("td", { class: "small", text: E === 0 ? "Chốt (giữ)" : "Thông dữ liệu (Q = D)" }),
    ]);
  });
  return tableCard(["E", "D", ov("S"), ov("R"), "Q", "Trạng thái"], rows);
}

// Tổng kết bốn loại FF; ô kích thích lấy từ FF_EXCITATION.
function fourFFTable() {
  const fmt = (type, key) =>
    Object.entries(FF_EXCITATION[type][key]).map(([n, v]) => `${n} = ${v === "x" ? "X" : v}`).join(", ");
  const info = [
    { t: "SR", ins: "S, R", cmd: "giữ, xóa, đặt (cấm khi S = R = 1)", eq: Qn1 + " = S + " + ov("R") + "·" + Qn + " (với S·R = 0)", forb: "Có" },
    { t: "JK", ins: "J, K", cmd: "giữ, xóa, đặt, đảo", eq: Qn1 + " = J·" + QnBar + " + " + ov("K") + "·" + Qn, forb: "Không" },
    { t: "T", ins: "T", cmd: "giữ (T = 0), đảo (T = 1)", eq: Qn1 + " = T ⊕ " + Qn, forb: "Không" },
    { t: "D", ins: "D", cmd: "xóa (D = 0), đặt (D = 1)", eq: Qn1 + " = D", forb: "Không" },
  ];
  const rows = info.map((r) =>
    el("tr", {}, [
      el("td", { style: { fontWeight: "700", textAlign: "center" }, text: r.t }),
      el("td", { class: "small", text: r.ins }),
      el("td", { class: "small", text: r.cmd }),
      el("td", { class: "small", html: r.eq }),
      el("td", { class: "small", text: r.forb }),
      el("td", { class: "small mono", text: fmt(r.t, "01") }),
      el("td", { class: "small mono", text: fmt(r.t, "10") }),
    ]),
  );
  return tableCard(["FF", "Ngõ vào", "Lệnh", "Phương trình đặc tính", "Trạng thái cấm?", "Muốn Q: 0 → 1", "Muốn Q: 1 → 0"], rows);
}

// ============================================================================
// Giản đồ so sánh tĩnh (slot mode, CK = E)
// ============================================================================
function cmpDiagram(ck, d, run, diff) {
  return timingDiagram({
    signals: [
      { name: "CK = E", kind: "clock", values: ck },
      { name: "D", kind: "bit", values: d },
      { name: "Q chốt D", kind: "bit", role: "output", values: run.latch, highlight: diff },
      { name: "Q FF D ↑", kind: "bit", role: "output", values: run.ff, highlight: diff },
    ],
    steps: ck.length,
    mode: "slot",
    edge: "rising",
    labels: ck.map((_, i) => String(i + 1)),
    width: 640,
  });
}

// ============================================================================
// Widget: người học đổi D, dự đoán hai hàng Q, rồi kiểm tra
// ============================================================================
function latchVsFlipFlop() {
  const N = CMP_CK.length;
  const st = { D: CMP_D.slice(), mode: "show", gL: new Array(N).fill(null), gF: new Array(N).fill(null), fillsL: null, fillsF: null };
  const card = el("div", { class: "card" });
  const diagHost = el("div");
  const msg = el("div", { class: "small", style: { marginTop: "8px", minHeight: "1.4em" } });
  const ctrl = el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", marginBottom: "10px" } });
  card.appendChild(ctrl);
  card.appendChild(diagHost);
  card.appendChild(msg);

  function resetGuess() {
    st.gL = new Array(N).fill(null);
    st.gF = new Array(N).fill(null);
    st.fillsL = null;
    st.fillsF = null;
  }

  function btn(text, active, onclick) {
    return el("button", { class: `btn btn-sm ${active ? "btn-primary" : "btn-outline"}`, text, onclick });
  }

  function draw() {
    const run = compareRun(CMP_CK, st.D);
    const predict = st.mode === "predict";
    const diff = run.latch.map((v, i) => (v !== run.ff[i] ? i : -1)).filter((i) => i >= 0);

    clear(ctrl);
    ctrl.appendChild(btn("Xem kết quả", !predict, () => { st.mode = "show"; msg.textContent = ""; draw(); }));
    ctrl.appendChild(btn("Dự đoán", predict, () => { st.mode = "predict"; resetGuess(); msg.textContent = ""; draw(); }));
    ctrl.appendChild(el("button", {
      class: "btn btn-outline btn-sm", text: "Mẫu",
      onclick: () => { st.D = CMP_D.slice(); resetGuess(); msg.textContent = ""; draw(); },
    }));
    if (predict) {
      ctrl.appendChild(el("button", { class: "btn btn-primary btn-sm", text: "Kiểm tra", onclick: check }));
      ctrl.appendChild(el("button", {
        class: "btn btn-outline btn-sm", text: "Hiện đáp án",
        onclick: () => {
          st.gL = run.latch.slice();
          st.gF = run.ff.slice();
          st.fillsL = null;
          st.fillsF = null;
          msg.textContent = "Đây là đáp án. Hãy chỉ ra khoảng nào hai Q khác nhau và giải thích vì sao.";
          msg.style.color = COLORS.text2;
          draw();
        },
      }));
      ctrl.appendChild(el("button", {
        class: "btn btn-outline btn-sm", text: "Làm lại",
        onclick: () => { resetGuess(); msg.textContent = ""; draw(); },
      }));
    }

    const qL = predict
      ? { name: "Q chốt D", kind: "bit", role: "output", hidden: true, editable: true, values: st.gL, cellFill: st.fillsL || undefined }
      : { name: "Q chốt D", kind: "bit", role: "output", values: run.latch, highlight: diff };
    const qF = predict
      ? { name: "Q FF D ↑", kind: "bit", role: "output", hidden: true, editable: true, values: st.gF, cellFill: st.fillsF || undefined }
      : { name: "Q FF D ↑", kind: "bit", role: "output", values: run.ff, highlight: diff };

    clear(diagHost);
    diagHost.appendChild(timingDiagram({
      signals: [
        { name: "CK = E", kind: "clock", values: CMP_CK },
        { name: "D", kind: "bit", editable: true, values: st.D },
        qL,
        qF,
      ],
      steps: N,
      mode: "slot",
      edge: "rising",
      labels: CMP_CK.map((_, i) => String(i + 1)),
      width: 640,
      onToggle: (k, i, v) => {
        if (k === 1) {
          st.D[i] = v;
          resetGuess(); // D đổi thì đáp án đổi, bỏ các dự đoán cũ
        } else if (k === 2) {
          st.gL[i] = v;
          st.fillsL = null;
          st.fillsF = null;
        } else if (k === 3) {
          st.gF[i] = v;
          st.fillsL = null;
          st.fillsF = null;
        }
        msg.textContent = "";
        draw();
      },
    }));

    if (!predict) {
      msg.style.color = COLORS.text2;
      msg.textContent = diff.length
        ? `Hai Q khác nhau ở ${diff.length} khoảng: ${diff.map((i) => i + 1).join(", ")}. Hãy tìm lý do: ở các khoảng đó, E bằng mấy và có cạnh lên không?`
        : "Với D này, hai Q giống nhau ở mọi khoảng. Thử đổi D trong lúc CK = E = 1 (khoảng 2, 3, 6, 7, 10, 11) để thấy khác biệt.";
    }
  }

  function check() {
    const run = compareRun(CMP_CK, st.D);
    const mark = (g, truth) => g.map((v, i) => (v !== null && v === truth[i] ? COLORS.successBg : COLORS.errorBg));
    st.fillsL = mark(st.gL, run.latch);
    st.fillsF = mark(st.gF, run.ff);
    const bad = [...st.fillsL, ...st.fillsF].filter((c) => c === COLORS.errorBg).length;
    const blanks = [...st.gL, ...st.gF].filter((v) => v === null).length;
    draw();
    msg.style.color = bad ? COLORS.error : COLORS.success;
    msg.textContent = bad
      ? (blanks ? `Còn ${blanks} ô chưa điền và có ô sai (tô đỏ). ` : "Có ô sai (tô đỏ). ") + "Gợi ý: mạch chốt bám theo D khi E = 1 và giữ khi E = 0; FF D chỉ đổi ngay tại cạnh lên."
      : "Chính xác! Cả hai hàng Q đều đúng.";
  }

  draw();
  return card;
}
