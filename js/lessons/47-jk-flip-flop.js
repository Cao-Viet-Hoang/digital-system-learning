// Lesson 47 (C6-L4): Flip-flop JK — bỏ trạng thái cấm của RS, thêm chế độ đảo.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { ffNext, simulateEdgeFF, functionTable, ffSymbol, ffPlayground, MODE_LABEL } from "../utils/flipflop.js";
import { timingDiagram, timingPractice } from "../utils/waveform.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const Qn = "Q<sub>n</sub>";
const Qn1 = "Q<sub>n+1</sub>";
const QnBar = ov("Q<sub>n</sub>");

export default {
  id: "jk-flip-flop",
  order: 47,
  title: "Flip-flop JK",
  subtitle: "Nâng cấp FF RS: bỏ trạng thái cấm, thay bằng chế độ đảo trạng thái khi J = K = 1.",
  objective:
    "Giải thích cách nối hồi tiếp Q, Q̄ về cổng ngõ vào giúp JK không còn trạng thái cấm; lập bảng chức năng JK kích cạnh lên/xuống (giữ, xóa, đặt, đảo); vẽ giản đồ ngõ ra Q của FF JK theo J, K và CK.",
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
        el("li", { html: "<strong>Giải thích</strong> vì sao nối Q và " + ov("Q") + " ngược về cổng ngõ vào thì flip-flop không còn trạng thái cấm." }),
        el("li", { html: "<strong>Lập và đọc</strong> bảng chức năng của FF JK kích cạnh lên và kích cạnh xuống (giữ, xóa, đặt, đảo)." }),
        el("li", { html: "<strong>Tính</strong> " + Qn1 + " khi biết J, K và " + Qn + " trước cạnh clock." }),
        el("li", { html: "<strong>Vẽ</strong> ngõ ra Q của FF JK theo chuỗi J, K và các cạnh CK." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Một phím cấm có thể làm được gì?",
      p(
        "Ở bài trước, FF RS kích cạnh có một tổ hợp ngõ vào <strong>cấm dùng</strong>: S = R = 1. Giống một bàn phím có một phím mà bấm vào là hỏng việc. Người thiết kế phải luôn nhớ tránh phím đó.",
      ),
      p("Câu hỏi: <strong>có cách nào biến phím cấm thành một lệnh hữu ích không?</strong>"),
      p(
        "Hãy nghĩ tới <strong>công tắc đèn bấm</strong>: bấm một lần thì sáng, bấm lần nữa thì tắt. Lệnh “đổi sang trạng thái ngược lại” rất hữu ích. Ta gọi lệnh đó là <strong>đảo trạng thái</strong> (toggle). Ta sẽ gán lệnh “đảo” cho đúng tổ hợp mà RS từng cấm.",
      ),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Chỗ phép ví von khác thực tế: " }),
        el("span", {
          html: "công tắc đèn thật đổi mỗi khi tay bấm. Flip-flop thì chỉ được đổi <em>đúng tại cạnh tích cực của clock</em>, không phải bất cứ lúc nào ngõ vào thay đổi.",
        }),
      ]),
      p("<span class='small text-2'>Tóm ý: mục tiêu của bài là biến trạng thái cấm của RS thành lệnh “đảo”.</span>"),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: nối hồi tiếp từ ngõ ra về ngõ vào",
      p(
        "<strong>Flip-flop JK (JK flip-flop)</strong> là FF RS kích cạnh, nhưng hai ngõ vào được đặt tên là <strong>J</strong> (tương ứng Set, làm Q = 1) và <strong>K</strong> (tương ứng Reset, làm Q = 0). Điểm mới duy nhất là hai dây <strong>hồi tiếp</strong>: ngõ ra Q và " + ov("Q") + " được nối ngược về hai cổng NAND ở ngõ vào. (Hồi tiếp: ngõ ra của mạch đưa trở lại làm ngõ vào, đã gặp ở bài 44.)",
      ),
      p(
        "Hãy nhìn sơ đồ khối. Tín hiệu đi từ trái sang phải: J, K và xung hẹp CK' đi vào hai cổng NAND, ra hai tín hiệu " + ov("S") + " và " + ov("R") + " để vào <em>lõi flip-flop R'S'</em>. Từ hai ngõ ra của lõi, hai dây quay ngược về.",
      ),
      jkCircuitSvg(),
      p(
        "<span class='small text-2'>CK' là xung rất hẹp xuất hiện ở cạnh tích cực của CK (bài trước). Dấu phẩy trong CK' chỉ là một phần của tên, <strong>không</strong> có nghĩa là phủ định. Các ngõ vào " + ov("S") + ", " + ov("R") + " ở đây được gọi là “ngõ " + ov("S") + " của lõi”, “ngõ " + ov("R") + " của lõi” để khỏi lẫn với ngõ vào J, K.</span>",
      ),
      el("h3", { text: "Hai phương trình của hai cổng NAND" }),
      el("div", { class: "card mono", style: { padding: "14px", lineHeight: "2.1", fontSize: "16px", textAlign: "center" } }, [
        el("div", { html: ov("S") + " = NOT( J · " + ov("Q") + " · CK' )" }),
        el("div", { html: ov("R") + " = NOT( K · Q · CK' )" }),
      ]),
      p(
        "Nhắc lại: cổng NAND ba ngõ vào chỉ cho ra <strong>0</strong> khi <em>cả ba</em> ngõ vào đều bằng 1; còn lại cho ra 1. Và lõi R'S' đổi trạng thái khi một trong hai ngõ vào của nó bằng 0 (tích cực mức thấp).",
      ),
      el("h3", { text: "Ba hệ quả" }),
      el("div", { class: "grid grid-3", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { text: "① J chỉ Set được khi Q = 0" }),
          el("p", { class: "small", html: "Muốn " + ov("S") + " = 0 thì cần J = 1, CK' = 1 <em>và</em> " + ov("Q") + " = 1 (tức Q = 0). Nếu Q đã bằng 1 thì Set là thừa, và cổng NAND tự “khóa” lại (cho ra 1)." }),
        ]),
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("strong", { text: "② K chỉ Reset được khi Q = 1" }),
          el("p", { class: "small", html: "Muốn " + ov("R") + " = 0 thì cần K = 1, CK' = 1 <em>và</em> Q = 1. Nếu Q đã bằng 0 thì Reset là thừa, cổng NAND cũng tự khóa." }),
        ]),
        el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
          el("strong", { text: "③ Không còn trạng thái cấm" }),
          el("p", { class: "small", html: "Trạng thái cấm của lõi là " + ov("S") + " = " + ov("R") + " = 0. Nhưng " + ov("S") + " = 0 cần Q = 0, còn " + ov("R") + " = 0 cần Q = 1. Q không thể vừa 0 vừa 1, nên hai điều này <strong>không bao giờ xảy ra cùng lúc</strong>." }),
        ]),
      ]),
      p("Khi chưa có cạnh (CK' = 0): cả hai cổng NAND đều ra 1, tức " + ov("S") + " = " + ov("R") + " = 1, và lõi <strong>giữ nguyên</strong> trạng thái."),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "nhầm J là Reset và K là Set. Hãy nhớ: <strong>J nhảy lên 1</strong> (Set), <strong>K kéo về 0</strong> (Reset)." }),
      ]),
      exampleCard("Ví dụ minh hoạ 1: hai cổng NAND “khóa” J và K thế nào?", {
        given: "Tính " + ov("S") + ", " + ov("R") + " và lệnh lõi R'S' nhận trong hai tình huống. (a) Q = 1, J = 1, K = 0, vừa có cạnh (CK' = 1). (b) Q = 0, J = 1, K = 1, chưa có cạnh (CK' = 0).",
        steps: [
          ["(a) Q = 1 nên " + ov("Q") + " = 0. Nhánh J: J·" + ov("Q") + "·CK' = 1·0·1 = 0, nên " + ov("S") + " = NOT(0) = 1.", "NAND ba ngõ vào chỉ ra 0 khi cả ba ngõ vào bằng 1. Ở đây có một ngõ bằng 0 (" + ov("Q") + "), nên ra 1: J bị khóa vì Q đã bằng 1."],
          ["(a) Nhánh K: K·Q·CK' = 0·1·1 = 0, nên " + ov("R") + " = NOT(0) = 1.", "K = 0 làm tích bằng 0, NAND ra 1."],
          ["(a) Lõi nhận (" + ov("S") + ", " + ov("R") + ") = (1, 1), tức <strong>giữ</strong>, nên Q vẫn bằng 1.", "Bảng của lõi R'S' (bài 44): (1, 1) là giữ."],
          ["(b) CK' = 0 nên cả hai tích đều bằng 0: " + ov("S") + " = NOT(1·1·0) = 1 và " + ov("R") + " = NOT(1·0·0) = 1.", "Chỉ cần một ngõ vào bằng 0 là NAND ra 1, bất kể J, K."],
          ["(b) Lõi nhận (1, 1) nên giữ, Q vẫn bằng 0.", "Không có cạnh thì J, K bị bỏ qua, đúng hàng đầu của bảng chức năng."],
        ],
        result: "(a) (" + ov("S") + ", " + ov("R") + ") = (1, 1), Q giữ 1: J = 1 là thừa vì Q đã bằng 1. (b) (" + ov("S") + ", " + ov("R") + ") = (1, 1), Q giữ 0 dù J = K = 1.",
        check: "Thử cả 16 tổ hợp (CK', J, K, Q): phương trình hai cổng NAND cho cùng Q mới với bảng chức năng của FF JK, và (" + ov("S") + ", " + ov("R") + ") không bao giờ bằng (0, 0).",
        mistake: "Cho rằng J = 1 luôn làm Q = 1. Sai ở chỗ bỏ qua hồi tiếp: J chỉ “có tiếng nói” khi " + ov("Q") + " = 1, tức Q đang bằng 0.",
      }),
      p("<span class='small text-2'>Tóm ý: JK = RS kích cạnh + hồi tiếp Q, " + ov("Q") + " về hai cổng ngõ vào. Hồi tiếp làm J chỉ có tác dụng khi Q = 0 và K chỉ có tác dụng khi Q = 1, nên hết trạng thái cấm.</span>"),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const seq = [[1, 0], [0, 0], [1, 1], [1, 1], [0, 1], [1, 0], [1, 1], [0, 0]];
  const seqSim = simulateEdgeFF("JK", seq.map(([J, K]) => ({ inputs: { J, K } })), 0);
  container.appendChild(
    section(
      "Ví dụ từng bước: lý luận tại một cạnh lên",
      p("Giả sử vừa có cạnh lên, nên CK' = 1 trong một khoảnh khắc. Với CK' = 1, hai phương trình rút thành " + ov("S") + " = NOT(J·" + ov("Q") + ") và " + ov("R") + " = NOT(K·Q). Ta xét từng cặp (J, K), và với mỗi cặp ta thử cả hai giá trị của " + Qn + " (Q ngay trước cạnh)."),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>J = 0, K = 0:</strong> J·" + ov("Q") + " = 0 và K·Q = 0, nên " + ov("S") + " = 1, " + ov("R") + " = 1. Lõi nhận (1, 1) = <strong>giữ</strong>. " + Qn1 + " = " + Qn + "." }),
          el("li", { html: "<strong>J = 0, K = 1:</strong> " + ov("S") + " = 1 luôn (vì J = 0). Nếu Q = 0 thì " + ov("R") + " = NOT(1·0) = 1, lõi giữ, Q vẫn 0. Nếu Q = 1 thì " + ov("R") + " = NOT(1·1) = 0, lõi Reset, Q về 0. Cả hai trường hợp đều cho <strong>Q = 0</strong>: lệnh <strong>xóa</strong>." }),
          el("li", { html: "<strong>J = 1, K = 0:</strong> làm tương tự, " + ov("R") + " = 1 luôn. Nếu Q = 0 thì " + ov("S") + " = NOT(1·1) = 0, lõi Set, Q lên 1. Nếu Q = 1 thì " + ov("S") + " = 1, giữ, Q vẫn 1. Cả hai đều cho <strong>Q = 1</strong>: lệnh <strong>đặt</strong>." }),
          el("li", { html: "<strong>J = 1, K = 1:</strong> nếu Q = 0 thì " + ov("S") + " = NOT(1·1·1) = 0 và " + ov("R") + " = NOT(1·0) = 1, lõi Set, Q lên <strong>1</strong>. Nếu Q = 1 thì " + ov("S") + " = NOT(1·0) = 1 và " + ov("R") + " = NOT(1·1) = 0, lõi Reset, Q xuống <strong>0</strong>. Q luôn đổi sang giá trị ngược lại: lệnh <strong>đảo</strong>." }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Vì sao hợp lệ?</strong> Mỗi bước chỉ dùng hai điều đã biết: bảng của cổng NAND và bảng của lõi R'S' (bài 44). Không có bước nào cần giả thiết thêm." }),
      ]),
      p("Gộp tám tình huống vào một bảng (cột lệnh là điều lõi R'S' nhận được):"),
      reasoningTable(),
      p("Chú ý hai hàng 0 1 với Q = 0 và 1 0 với Q = 1: Q không đổi, nhưng đó vẫn là lệnh “xóa” và “đặt”. Lệnh là điều ta ra cho FF; Q có đổi hay không còn tùy trạng thái trước đó."),
      el("h3", { text: "Bảng chức năng của FF JK kích cạnh lên" }),
      p("<strong>Bảng chức năng</strong> liệt kê, với mỗi tổ hợp ngõ vào, ngõ ra Q, " + ov("Q") + " và tên chế độ. Bảng này chính là kết quả của lý luận ở trên, viết gọn lại. (Giáo trình gọi bảng này là “bảng trạng thái”; trong app ta dành tên “bảng trạng thái” cho mạch đếm và thanh ghi.)"),
      functionTable("JK", { edge: "rising" }),
      p("<span class='small text-2'>X (tùy định) nghĩa là giá trị nào cũng cho cùng kết quả. Hàng đầu: nếu không có cạnh ↑ thì J, K bị bỏ qua, FF giữ nguyên. Mẹo nhớ: <strong>J nhảy lên 1, K kéo về 0</strong>.</span>"),
      el("h3", { text: "Kích cạnh xuống thì sao?" }),
      p("Có FF JK kích cạnh <strong>xuống</strong> (↓). Bảng chức năng y hệt, chỉ thay ↑ bằng ↓. Trên ký hiệu, ngõ CK có tam giác (kích cạnh lên); thêm một vòng tròn nhỏ trước tam giác thì là kích cạnh xuống."),
      el("div", { class: "card", style: { padding: "12px", display: "flex", gap: "28px", justifyContent: "center", flexWrap: "wrap", alignItems: "flex-end" } }, [
        el("div", { style: { textAlign: "center" } }, [ffSymbol("JK", { edge: "rising", label: "kích cạnh lên ↑" }), el("div", { class: "small text-2", text: "tam giác" })]),
        el("div", { style: { textAlign: "center" } }, [ffSymbol("JK", { edge: "falling", label: "kích cạnh xuống ↓" }), el("div", { class: "small text-2", text: "vòng tròn + tam giác" })]),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "dùng cả cạnh lên lẫn cạnh xuống, hoặc lấy J, K <em>sau</em> cạnh. Quy ước: một FF chỉ có <strong>một</strong> loại cạnh tích cực, và J, K được lấy đúng tại thời điểm cạnh đó." }),
      ]),
      exampleCard("Ví dụ minh hoạ 2: theo dõi FF JK kích cạnh xuống qua cả cạnh lên và cạnh xuống", {
        given: "FF JK kích cạnh <strong>xuống</strong>, Q ban đầu = 1. CK lần lượt có bốn cạnh: ↑, ↓, ↑, ↓. Giá trị (J, K) tại bốn cạnh đó là (0, 1), (0, 1), (1, 1), (1, 1). Tìm Q sau từng cạnh.",
        steps: [
          ["Cạnh 1 là ↑: FF này không phản ứng, Q giữ 1.", "Quy ước: FF kích cạnh xuống chỉ xét J, K tại cạnh ↓. Cạnh ↑ rơi vào hàng “không có cạnh tích cực” của bảng chức năng."],
          ["Cạnh 2 là ↓, (J, K) = (0, 1): lệnh xóa. " + Qn + " = 1 → " + Qn1 + " = 0.", "Hàng (0, 1) của bảng chức năng cho Q = 0, và cạnh ↓ là cạnh tích cực."],
          ["Cạnh 3 là ↑, (J, K) = (1, 1): bị bỏ qua, Q giữ 0.", "Dù J = K = 1 (đảo), cạnh ↑ không phải cạnh tích cực nên chưa có lệnh nào được thi hành."],
          ["Cạnh 4 là ↓, (J, K) = (1, 1): lệnh đảo. " + Qn + " = 0 → " + Qn1 + " = 1.", "Cạnh tích cực, hàng (1, 1) cho Q đảo, nên 0 thành 1."],
        ],
        result: "Q sau bốn cạnh: <strong>1, 0, 0, 1</strong>. Chỉ hai cạnh ↓ làm Q có thể đổi.",
        check: "Đối chiếu bảng chức năng: hai cạnh ↑ không xét J, K; hai cạnh ↓ lần lượt là xóa và đảo. Mô phỏng cả chuỗi trạng thái cũng cho cùng kết quả.",
        mistake: "Áp lệnh đảo ngay tại cạnh 3 và ghi Q = 1. Sai vì cạnh 3 là cạnh ↑, không phải cạnh tích cực của FF này.",
      }),
      el("h3", { text: "Vì sao JK cần xung hẹp?" }),
      p("Xét J = K = 1. Sau khi Q đảo, giá trị mới của Q và " + ov("Q") + " lại được hồi tiếp về hai cổng NAND. Nếu lúc đó CK' vẫn bằng 1 thì J = K = 1 vẫn đang “cho phép”, và Q đảo thêm lần nữa, rồi lần nữa… Hiện tượng này gọi là <strong>chạy vòng</strong> (race-around). Xung CK' chỉ rộng bằng độ trễ của một cổng NOT, đủ cho <strong>một</strong> lần đảo rồi tắt. Đó là lý do bài trước phải dạy mạch làm hẹp xung. Bạn sẽ tự thấy hiện tượng này ở phần mô phỏng."),
      exampleCard("Ví dụ minh hoạ 3: đếm số lần đảo khi xung quá rộng", {
        given: "J = K = 1, Q ban đầu = 0. Dùng mô hình đơn giản: mỗi “ô thời gian” là khoảng Q kịp đảo một lần khi CK' đang bằng 1. Tính Q sau khi xung CK' kết thúc nếu CK' rộng 1 ô, 2 ô và 4 ô.",
        steps: [
          ["Xung rộng 1 ô: có đúng một lần đảo, Q: 0 → 1.", "J = K = 1 và CK' = 1 cho lệnh đảo; hết ô thì CK' về 0 nên không đảo thêm."],
          ["Xung rộng 2 ô: ô 1 đảo 0 → 1; ô 2, Q mới (1) được hồi tiếp, CK' vẫn bằng 1, nên đảo tiếp 1 → 0.", "Hồi tiếp làm cổng NAND nhánh K thấy Q = 1 trong khi J = K = CK' = 1, nên " + ov("R") + " = 0 và lõi Reset."],
          ["Xung rộng 4 ô: Q đi 1, 0, 1, 0.", "Mỗi ô lặp lại cùng lý luận: Q mới lại được hồi tiếp và đảo tiếp."],
        ],
        result: "Q cuối lần lượt là <strong>1, 0, 0</strong> cho xung rộng 1, 2, 4 ô. Xung rộng 1 ô cho đúng một lần đảo. Xung rộng 2 hay 4 ô làm Q đảo hai hay bốn lần, nên nhìn bên ngoài như chưa đảo gì cả.",
        check: "Đã mô phỏng w = 1, 2, 4 ô và cho đúng các chuỗi trên. Quy tắc: số lần đảo bằng số ô, nên Q cuối chỉ phụ thuộc số ô chẵn hay lẻ.",
        mistake: "Kết luận “xung rộng hơn thì Q đảo chắc chắn đúng một lần”. Thực tế số lần đảo tăng theo độ rộng xung, và trên mạch thật độ rộng khó đoán nên Q cuối không đoán trước được. Vì vậy cần xung hẹp.",
      }),
      el("h3", { text: "Ví dụ theo thời gian: tám cạnh lên liên tiếp" }),
      p("Q ban đầu = 0. Tại mỗi cạnh lên, ta lấy J, K, tra lệnh, rồi tính Q mới từ Q cũ."),
      seqTable(seq, seqSim),
      p("Giản đồ thời gian của chuỗi trên. Nhìn kỹ: Q chỉ đổi <strong>ngay sau</strong> mỗi cạnh lên (mũi tên ↑ trên dòng CK), không bao giờ đổi lúc khác."),
      timingDiagram({
        signals: [
          { name: "CK", kind: "clock" },
          { name: "J", kind: "bit", values: seq.map((r) => r[0]) },
          { name: "K", kind: "bit", values: seq.map((r) => r[1]) },
          { name: "Q", kind: "bit", role: "output", initial: 0, values: seqSim.map((r) => r.q) },
        ],
        steps: seq.length,
        mode: "period",
        edge: "rising",
        labels: seq.map((_, i) => String(i + 1)),
        width: 600,
      }),
      exampleCard("Ví dụ minh hoạ 4: đầu vào đổi giữa hai cạnh", {
        given: "FF JK kích cạnh lên, Q ban đầu = 1. Giá trị (J, K) <em>tại</em> bốn cạnh ↑ liên tiếp là (0, 0), (0, 0), (1, 1), (0, 0). Ngoài ra, J còn nhảy lên 1 trong một khoảng ngắn nằm giữa cạnh 1 và cạnh 2 rồi về 0 trước khi cạnh 2 tới. Tìm Q sau từng cạnh.",
        steps: [
          ["Cạnh 1: (J, K) = (0, 0), lệnh giữ, Q = 1.", "Hàng 00 của bảng chức năng là giữ, nên " + Qn1 + " = " + Qn + " = 1."],
          ["Khoảng giữa cạnh 1 và 2: J = 1 một lúc, nhưng không có cạnh ↑ nào.", "Không có cạnh tích cực thì FF không xét J, K, nên Q vẫn bằng 1."],
          ["Cạnh 2: J đã về 0 nên (J, K) = (0, 0), giữ, Q = 1.", "FF chỉ lấy mẫu J, K tại đúng thời điểm cạnh. Lúc đó J = 0."],
          ["Cạnh 3: (J, K) = (1, 1), lệnh đảo. " + Qn + " = 1 → " + Qn1 + " = 0.", "Hàng 11 của bảng chức năng; Q cũ là 1 nên Q mới là 0."],
          ["Cạnh 4: (J, K) = (0, 0), giữ, Q = 0.", "Lệnh giữ chép lại Q cũ, mà Q cũ lúc này là 0."],
        ],
        result: "Q sau bốn cạnh: <strong>1, 1, 0, 0</strong>.",
        check: "Mô phỏng với (J, K) chỉ lấy tại cạnh cho đúng chuỗi 1, 1, 0, 0. Mô phỏng này chỉ nhận giá trị tại cạnh, nên cũng xác nhận xung J giữa hai cạnh không ảnh hưởng.",
        mistake: "Thấy J lên 1 giữa cạnh 1 và 2 rồi kết luận Q lên 1 (hoặc đảo) tại đó. Sai: Q chỉ đổi ngay sau cạnh tích cực, và chỉ theo J, K tại cạnh.",
      }),
      el("div", { class: "card card-soft-sky", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ thực tế: một nút nhấn bật/tắt đèn", style: { marginTop: 0 } }),
        el("ul", { class: "small", style: { lineHeight: "1.8", marginBottom: 0 } }, [
          el("li", { html: "Nhiều thiết bị chỉ có <strong>một nút</strong>: nhấn lần một đèn sáng, nhấn lần hai đèn tắt." }),
          el("li", { html: "Mạch bên trong có thể là một FF JK với <strong>J = K = 1</strong>. Mỗi lần nhấn tạo một xung vào CK, và Q (điều khiển đèn) <strong>đảo</strong> trạng thái." }),
          el("li", { html: "Chế độ đảo giúp mạch tự nhớ đèn đang sáng hay tắt. Thiếu nó, ta phải dùng hai nút riêng “bật” (J = 1, K = 0) và “tắt” (J = 0, K = 1)." }),
          el("li", { html: "Lưu ý: nút cơ khí thật bị <strong>dội phím</strong>, một lần nhấn có thể sinh nhiều xung và đèn đảo nhiều lần. Cần mạch chống dội (xem Bài 44) trước ngõ CK." }),
          el("li", { html: "<strong>Hãy thử:</strong> ở phần B, đặt J = K = 1 rồi bấm “Cạnh clock” vài lần. Mỗi lần bấm, Q có đảo không?" }),
        ]),
      ]),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Tự thử: " }),
        el("span", { html: "FF JK kích cạnh lên, Q ban đầu = 1. (J, K) tại ba cạnh liên tiếp là (0, 1), (1, 1), (1, 1). Hãy dự đoán Q sau từng cạnh, rồi mở đáp án." }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Cạnh 1: (0, 1) = xóa nên Q = 0. Cạnh 2: (1, 1) = đảo, Q từ 0 lên 1. Cạnh 3: (1, 1) = đảo, Q từ 1 xuống 0. Kết quả: <strong>0, 1, 0</strong>." }),
        ]),
      ]),
      p("<span class='small text-2'>Tóm ý: tại mỗi cạnh, tra (J, K) ra lệnh, rồi áp lệnh lên Q cũ. Riêng lệnh đảo cần biết Q cũ.</span>"),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  const prSeq = [[1, 1], [1, 1], [0, 1], [0, 0], [1, 0], [1, 1], [0, 1], [1, 1]];
  const prSim = simulateEdgeFF("JK", prSeq.map(([J, K]) => ({ inputs: { J, K } })), 0);
  container.appendChild(
    section(
      "Minh họa tương tác",
      el("h3", { text: "A. Đoán trước, rồi xem bên trong" }),
      p("Chọn J, K và Q hiện tại bằng cách bấm vào các ô. <strong>Hãy tự dự đoán Q sau cạnh lên</strong> bằng hai nút 0/1. Sau khi chọn, mạch sẽ hiện từng bước: hai cổng NAND ra gì, lõi nhận lệnh gì."),
      insideWidget(),
      el("h3", { text: "B. Chơi với flip-flop JK hoàn chỉnh" }),
      p("Đặt J, K rồi bấm “Cạnh clock”. Mỗi lần bấm, hàng tương ứng trong bảng chức năng được tô sáng và giản đồ thời gian dài thêm một cột. Thử đặt J = K = 1 rồi bấm nhiều lần: Q nhấp nháy mỗi lần một cạnh. Đổi sang kích cạnh xuống để thấy ký hiệu CK đổi."),
      ffPlayground({ type: "JK", edge: "rising" }),
      el("h3", { text: "C. Chạy vòng: khi xung cho phép quá rộng" }),
      p("Giả sử J = K = 1 và Q ban đầu = 0. Kéo thanh trượt để đổi độ rộng xung CK'. Mỗi ô thời gian là khoảng Q kịp đảo một lần. <em>Dự đoán:</em> khi CK' rộng 3 ô, Q cuối cùng bằng 0 hay 1?"),
      raceWidget(),
      el("h3", { text: "D. Vẽ giản đồ ngõ ra Q" }),
      p("FF JK kích cạnh lên, Q ban đầu = 0. Với J, K cho trước, hãy bấm từng ô của dòng Q để chọn Q <em>sau</em> mỗi cạnh lên (cạnh ở giữa mỗi cột), rồi bấm “Kiểm tra”."),
      timingPractice({
        signals: [
          { name: "CK", kind: "clock" },
          { name: "J", kind: "bit", values: prSeq.map((r) => r[0]) },
          { name: "K", kind: "bit", values: prSeq.map((r) => r[1]) },
          { name: "Q", kind: "bit", role: "output", initial: 0 },
        ],
        target: 3,
        answer: prSim.map((r) => r.q),
        mode: "period",
        edge: "rising",
        labels: prSeq.map((_, i) => String(i + 1)),
      }),
      el("div", { class: "grid grid-2", style: { gap: "10px", marginTop: "10px" } }, [
        el("div", { class: "alert alert-warning" }, [
          el("strong", { text: "Lỗi thường gặp: " }),
          el("span", { html: "quên rằng lệnh “đảo” phụ thuộc Q hiện tại. Muốn biết Q mới phải biết Q <em>trước</em> cạnh." }),
        ]),
        el("div", { class: "alert alert-warning" }, [
          el("strong", { text: "Lỗi thường gặp: " }),
          el("span", { html: "vẽ Q đổi <em>trước</em> cạnh. Q chỉ đổi ngay <em>sau</em> cạnh tích cực; trước cạnh vẫn là giá trị cũ." }),
        ]),
      ]),
      p("<span class='small text-2'>Tóm ý: bên trong, J·" + ov("Q") + " và K·Q quyết định lõi nhận lệnh nào. Bên ngoài, ta chỉ cần bảng chức năng và nhớ Q đổi sau cạnh.</span>"),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("jk-flip-flop", [
      {
        prompt: "FF JK nhận cạnh clock tích cực. Với tổ hợp nào thì bảng chức năng ghi chế độ “giữ”?",
        options: [{ label: "J = 0, K = 0" }, { label: "J = 1, K = 0" }, { label: "J = 0, K = 1" }, { label: "J = 1, K = 1" }],
        answer: 0,
        hint: "Khi J = K = 0 thì hai cổng NAND ra bao nhiêu?",
        explanation: "J = K = 0 làm " + ov("S") + " = " + ov("R") + " = 1, lõi giữ nguyên. (Các tổ hợp 01 và 10 đôi khi cũng không làm Q đổi, ví dụ 01 khi Q đã bằng 0, nhưng đó vẫn là lệnh xóa/đặt chứ không phải “giữ”.)",
      },
      {
        prompt: "FF JK đảo trạng thái khi nào?",
        options: [{ label: "J = 0, K = 0" }, { label: "J = 1, K = 0" }, { label: "J = 0, K = 1" }, { label: "J = 1, K = 1" }],
        answer: 3,
        hint: "Đây chính là tổ hợp mà FF RS từng cấm.",
        explanation: "J = K = 1 cho lệnh đảo: Q = 0 thì lên 1, Q = 1 thì xuống 0.",
      },
      {
        prompt: "Q = 1, J = 1, K = 1, vừa có cạnh tích cực. Q mới bằng?",
        options: [{ label: "0" }, { label: "1" }, { label: "Trạng thái cấm" }, { label: "Không đổi" }],
        answer: 0,
        hint: "J = K = 1 là chế độ đảo.",
        explanation: "Q = 1 nên " + ov("R") + " = NOT(1·1·1) = 0 và " + ov("S") + " = 1, lõi Reset, Q xuống 0. Đây là đảo, không phải cấm.",
      },
      {
        prompt: "Vì sao FF JK không còn trạng thái cấm?",
        options: [
          { label: "Vì dùng cổng NOR thay cho NAND" },
          { label: "Vì Q và Q̄ hồi tiếp về cổng ngõ vào nên S̄ và R̄ không bao giờ cùng bằng 0" },
          { label: "Vì có thêm tín hiệu clock" },
          { label: "Vì J luôn khác K" },
        ],
        answer: 1,
        hint: "Cổng nào cần Q = 1 mới ra 0? Cổng nào cần Q̄ = 1?",
        explanation: "Cổng nhánh J chỉ ra 0 khi Q̄ = 1, cổng nhánh K chỉ ra 0 khi Q = 1. Hai điều này không xảy ra cùng lúc nên lõi không bao giờ nhận (0, 0). Clock không liên quan: FF RS kích cạnh vẫn có trạng thái cấm.",
      },
      {
        prompt: "FF JK kích cạnh xuống, Q = 0, J = 1, K = 0. CK vừa đi từ 0 lên 1. Q ngay sau đó là?",
        options: [{ label: "0" }, { label: "1" }, { label: "Đảo" }, { label: "Cấm" }],
        answer: 0,
        hint: "Cạnh lên có tác dụng với FF kích cạnh xuống không?",
        explanation: "FF này chỉ phản ứng ở cạnh xuống. Cạnh lên bị bỏ qua nên Q giữ 0 cho tới cạnh xuống kế tiếp.",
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
        "FF JK kích cạnh lên, Q ban đầu = 0. (J, K) tại bảy cạnh lên liên tiếp là: (0,0), (1,0), (1,0), (1,1), (0,1), (1,1), (1,1). Ghi Q sau mỗi cạnh.",
        ["Với mỗi cạnh, tra bảng chức năng để biết lệnh (giữ, xóa, đặt, đảo).", "Lệnh đảo cần Q của cạnh trước. Lệnh giữ thì chép lại Q cũ."],
        "Q = <strong>0, 1, 1, 0, 0, 1, 0</strong>. Chi tiết: giữ (0); đặt (1); đặt, Q đã là 1 nên vẫn 1; đảo 1 thành 0; xóa (0); đảo 0 thành 1; đảo 1 thành 0.",
      ),
      exercise(
        "Bài 2 (cơ bản)",
        "FF JK kích cạnh <strong>xuống</strong>, Q ban đầu = 1. (J, K) tại năm cạnh xuống liên tiếp là: (1,1), (0,0), (0,1), (1,1), (1,0). Ghi Q sau mỗi cạnh.",
        ["Bảng chức năng giống hệt, chỉ khác loại cạnh. Bài chỉ cho các cạnh xuống, nên mỗi cột là một cạnh tác dụng."],
        "Q = <strong>0, 0, 0, 1, 1</strong>. Chi tiết: đảo 1 thành 0; giữ (0); xóa (0); đảo 0 thành 1; đặt (1).",
      ),
      exercise(
        "Bài 3 (vận dụng)",
        "Giữ J = K = 1 cố định. CK có 6 cạnh lên, Q ban đầu = 0. Ghi Q sau từng cạnh. So sánh tần số của Q với tần số của CK.",
        ["Mỗi cạnh lên đảo Q một lần.", "Đếm xem Q lặp lại một chu kỳ hết bao nhiêu chu kỳ CK."],
        "Q = <strong>1, 0, 1, 0, 1, 0</strong>. Q đảo mỗi cạnh lên, tức mỗi chu kỳ CK. Q cần hai chu kỳ CK để lặp lại, nên chu kỳ của Q gấp đôi và <strong>tần số Q bằng một nửa tần số CK</strong>. (Ý này sẽ được dùng ở flip-flop T.)",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "FF JK có J = K = 1. Điều gì xảy ra nếu thời gian cho phép (CK' = 1) dài hơn nhiều so với thời gian để Q đổi trạng thái? <strong>Giải thích bằng lời.</strong>",
        ["Sau khi Q đảo, giá trị mới của Q và " + ov("Q") + " được hồi tiếp về đâu?", "Lúc đó CK' còn bằng 1 không? Hai cổng NAND nhánh J và K lại nhận gì?"],
        "Q đảo, rồi giá trị mới hồi tiếp về hai cổng NAND trong khi CK' vẫn bằng 1 và J = K = 1. Vì vậy FF lại đảo tiếp, rồi tiếp nữa (chạy vòng). Khi CK' hết, Q dừng ở giá trị không đoán trước được. Đó là lý do cần mạch làm hẹp xung (hoặc cấu trúc kích cạnh): mỗi xung chỉ đủ cho một lần đảo.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "FF JK = FF RS kích cạnh + hồi tiếp Q, " + ov("Q") + " về hai cổng NAND ở ngõ vào: " + ov("S") + " = NOT(J·" + ov("Q") + "·CK'), " + ov("R") + " = NOT(K·Q·CK').",
        "Bốn chế độ tại cạnh tích cực: <strong>00 giữ, 01 xóa, 10 đặt, 11 đảo</strong>. Mẹo: J nhảy lên 1, K kéo về 0. Với J = K = 1, mỗi cạnh clock làm Q đảo, như nút nhấn bật/tắt đèn (nút thật cần chống dội).",
        "Không còn trạng thái cấm, vì " + ov("S") + " = 0 cần Q = 0 còn " + ov("R") + " = 0 cần Q = 1, hai điều không thể cùng đúng.",
        "Q chỉ đổi ngay <strong>sau</strong> cạnh tích cực. Xung CK' hẹp bảo đảm mỗi cạnh chỉ đảo một lần, tránh chạy vòng.",
        "Nối sang bài sau: FF thật còn có hai ngõ vào PRE và CLR để đặt hoặc xóa Q <em>ngay lập tức</em>, không cần chờ clock.",
      ]),
    ),
  );
}

// ============================================================================
// Static diagram: block structure of the JK flip-flop (edge pulse already narrowed).
// ============================================================================
function sv(tag, attrs = {}, parent) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

// Text with an optional overline (negation bar).
function stxt(svg, x, y, str, o = {}) {
  const t = sv("text", {
    x, y,
    "font-size": o.size || 13,
    "font-family": o.mono ? "monospace" : "Inter, sans-serif",
    fill: o.fill || COLORS.text,
    "text-anchor": o.anchor || "middle",
    "font-weight": o.weight || "400",
  }, svg);
  t.style.pointerEvents = "none";
  t.textContent = str;
  if (o.bar) {
    const w = (o.size || 13) * 0.62 * str.length;
    const x0 = o.anchor === "start" ? x : o.anchor === "end" ? x - w : x - w / 2;
    sv("line", { x1: x0, y1: y - (o.size || 13) - 1, x2: x0 + w, y2: y - (o.size || 13) - 1, stroke: o.fill || COLORS.text, "stroke-width": 1.4 }, svg);
  }
  return t;
}

function wire(svg, pts, color, o = {}) {
  sv("polyline", {
    points: pts.map((q) => q.join(",")).join(" "),
    fill: "none",
    stroke: color || COLORS.text2,
    "stroke-width": o.width || 2,
    "stroke-linejoin": "round",
    "stroke-dasharray": o.dash || "",
  }, svg);
  if (o.arrow) {
    const [x2, y2] = pts[pts.length - 1];
    const [x1, y1] = pts[pts.length - 2];
    const a = Math.atan2(y2 - y1, x2 - x1);
    const s = 7;
    sv("polygon", {
      points: `${x2},${y2} ${x2 - s * Math.cos(a - 0.45)},${y2 - s * Math.sin(a - 0.45)} ${x2 - s * Math.cos(a + 0.45)},${y2 - s * Math.sin(a + 0.45)}`,
      fill: color || COLORS.text2,
    }, svg);
  }
}

function jkCircuitSvg() {
  const svg = sv("svg", { viewBox: "0 0 620 262", role: "img", "aria-label": "Sơ đồ khối flip-flop JK: hai cổng NAND, lõi R'S' và hai dây hồi tiếp" });
  svg.style.width = "100%";
  svg.style.maxWidth = "640px";
  svg.style.minWidth = "520px";
  svg.style.display = "block";
  svg.style.margin = "0 auto";
  const cQ = COLORS.peachDeep, cQb = COLORS.skyDeep, cIn = COLORS.text2;

  const box = (x, y, w, h, title, sub, fill) => {
    sv("rect", { x, y, width: w, height: h, rx: 8, fill, stroke: COLORS.text, "stroke-width": 2 }, svg);
    stxt(svg, x + w / 2, y + h / 2 - 2, title, { weight: "700", size: 13 });
    stxt(svg, x + w / 2, y + h / 2 + 15, sub, { size: 11, fill: COLORS.text3 });
  };
  box(170, 40, 120, 70, "NAND 3 ngõ", "nhánh J", COLORS.surface2);
  box(170, 150, 120, 70, "NAND 3 ngõ", "nhánh K", COLORS.surface2);
  box(380, 70, 110, 110, "Lõi R'S'", "2 NAND nối chéo", COLORS.mint);

  // inputs
  stxt(svg, 30, 66, "J", { weight: "700", anchor: "end", size: 15 });
  wire(svg, [[38, 62], [170, 62]], cIn, { arrow: true });
  stxt(svg, 30, 192, "K", { weight: "700", anchor: "end", size: 15 });
  wire(svg, [[38, 188], [170, 188]], cIn, { arrow: true });
  stxt(svg, 30, 129, "CK'", { weight: "700", anchor: "end", size: 15 });
  wire(svg, [[38, 125], [140, 125]], cIn);
  wire(svg, [[140, 82], [140, 168]], cIn);
  wire(svg, [[140, 82], [170, 82]], cIn, { arrow: true });
  wire(svg, [[140, 168], [170, 168]], cIn, { arrow: true });
  sv("circle", { cx: 140, cy: 125, r: 3.5, fill: cIn }, svg);

  // NAND outputs to core
  wire(svg, [[290, 75], [335, 75], [335, 100], [380, 100]], cIn, { arrow: true });
  wire(svg, [[290, 185], [335, 185], [335, 150], [380, 150]], cIn, { arrow: true });
  stxt(svg, 312, 69, "S", { bar: true, anchor: "middle", weight: "700" });
  stxt(svg, 312, 205, "R", { bar: true, anchor: "middle", weight: "700" });

  // outputs
  wire(svg, [[490, 100], [575, 100]], cQ, { arrow: true });
  wire(svg, [[490, 150], [575, 150]], cQb, { arrow: true });
  stxt(svg, 592, 105, "Q", { weight: "700", size: 15, fill: COLORS.text });
  stxt(svg, 592, 155, "Q", { weight: "700", size: 15, bar: true });
  sv("circle", { cx: 545, cy: 100, r: 3.5, fill: cQ }, svg);
  sv("circle", { cx: 515, cy: 150, r: 3.5, fill: cQb }, svg);

  // feedback: Q-bar -> J branch (top), Q -> K branch (bottom). They cross, but are NOT connected.
  wire(svg, [[515, 150], [515, 20], [230, 20], [230, 40]], cQb, { arrow: true, dash: "6 4" });
  wire(svg, [[545, 100], [545, 245], [230, 245], [230, 220]], cQ, { arrow: true, dash: "6 4" });
  stxt(svg, 300, 14, "Q", { size: 11, fill: cQb, bar: true, weight: "700" });
  stxt(svg, 308, 14, "hồi tiếp về nhánh J", { size: 11, fill: cQb, anchor: "start" });
  stxt(svg, 300, 258, "Q hồi tiếp về nhánh K", { size: 11, fill: cQ, anchor: "start" });
  return el("div", { class: "card", style: { padding: "10px", overflowX: "auto" } }, [
    svg,
    el("div", { class: "small text-3", style: { textAlign: "center", marginTop: "4px" }, html: "Dây nét đứt là hai dây hồi tiếp. Hai dây hồi tiếp bắt chéo nhau (cam và xanh) nhưng không nối với nhau. Nhánh J nhận " + ov("Q") + " (đường xanh), nhánh K nhận Q (đường cam)." }),
  ]);
}

// ============================================================================
// Tables
// ============================================================================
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

// Eight rows (J, K, Qn): NAND outputs, command seen by the R'S' core, and Qn+1.
function reasoningTable() {
  const rows = [];
  for (let J = 0; J < 2; J++) {
    for (let K = 0; K < 2; K++) {
      for (let q = 0; q < 2; q++) {
        const sBar = J && !q ? 0 : 1; // NOT(J · Qbar · 1)
        const rBar = K && q ? 0 : 1; // NOT(K · Q · 1)
        const core = sBar === 0 ? "Đặt (Set)" : rBar === 0 ? "Xóa (Reset)" : "Giữ";
        const next = ffNext("JK", { J, K }, q).q;
        rows.push(el("tr", {}, [
          bitTd(J), bitTd(K), bitTd(q), bitTd(sBar), bitTd(rBar),
          el("td", { class: "small", text: core }),
          bitTd(next, { fontWeight: "700" }),
        ]));
      }
    }
  }
  return tableCard(["J", "K", Qn, ov("S"), ov("R"), "Lệnh lõi R'S' nhận", Qn1], rows);
}

// "Cạnh thứ i" table with the mode and the reason for each new Q.
function seqTable(seq, sim) {
  let prev = 0;
  const rows = seq.map(([J, K], i) => {
    const r = sim[i];
    const why = r.mode === "toggle"
      ? `đảo: Q cũ = ${prev} nên Q mới = ${r.q}`
      : r.mode === "hold"
        ? `giữ: Q vẫn = ${prev}`
        : r.mode === "set"
          ? `đặt: Q = 1${prev === 1 ? " (đã bằng 1 từ trước)" : ""}`
          : `xóa: Q = 0${prev === 0 ? " (đã bằng 0 từ trước)" : ""}`;
    const tr = el("tr", {}, [
      el("td", { class: "mono", style: { textAlign: "center" }, text: String(i + 1) }),
      bitTd(J), bitTd(K), bitTd(prev),
      el("td", { class: "small", text: MODE_LABEL[r.mode] }),
      bitTd(r.q, { fontWeight: "700" }),
      el("td", { class: "small", text: why }),
    ]);
    prev = r.q;
    return tr;
  });
  return tableCard(["Cạnh ↑ thứ", "J", "K", Qn + " (trước cạnh)", "Lệnh", Qn1 + " (sau cạnh)", "Giải thích"], rows);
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

// Predict Q(n+1) first; then reveal NAND outputs and the command seen by the R'S' core.
function insideWidget() {
  const st = { J: 1, K: 1, q: 0, guess: null };
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);

  function rerender() {
    clear(host);
    const set = (k) => () => { st[k] ^= 1; st.guess = null; rerender(); };
    host.appendChild(el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" } }, [
      chip("J", st.J, set("J")), chip("K", st.K, set("K")), chip("Qₙ", st.q, set("q")),
      el("span", { class: "small text-2", html: "(có cạnh lên: CK' = 1)" }),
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
    const nbar = st.q ? 0 : 1;
    const sBar = st.J && nbar ? 0 : 1;
    const rBar = st.K && st.q ? 0 : 1;
    const core = sBar === 0 ? "Set (Q = 1)" : rBar === 0 ? "Reset (Q = 0)" : "giữ nguyên";
    const res = ffNext("JK", { J: st.J, K: st.K }, st.q);
    const ok = res.q === st.guess;
    host.appendChild(el("div", {
      style: { marginTop: "10px", padding: "8px 12px", borderRadius: "8px", background: ok ? COLORS.successBg : COLORS.errorBg },
      html: ok
        ? `Đúng! ${Qn1} = <strong>${res.q}</strong> (lệnh ${MODE_LABEL[res.mode].toLowerCase()}).`
        : `Chưa đúng. ${Qn1} = <strong>${res.q}</strong> (lệnh ${MODE_LABEL[res.mode].toLowerCase()}). Hãy đọc từng bước bên dưới để thấy vì sao.`,
    }));
    host.appendChild(el("div", { class: "grid grid-3", style: { gap: "8px", marginTop: "10px" } }, [
      el("div", { class: "card card-soft-sky", style: { padding: "10px" } }, [
        el("div", { class: "small", style: { fontWeight: "700" }, text: "① Nhánh J" }),
        el("div", { class: "mono small", html: `J·${ov("Q")}·CK' = ${st.J}·${nbar}·1 = ${st.J && nbar ? 1 : 0}` }),
        el("div", {}, [valBadge(ov("S") + ` = ${sBar}`, sBar)]),
      ]),
      el("div", { class: "card card-soft-peach", style: { padding: "10px" } }, [
        el("div", { class: "small", style: { fontWeight: "700" }, text: "② Nhánh K" }),
        el("div", { class: "mono small", html: `K·Q·CK' = ${st.K}·${st.q}·1 = ${st.K && st.q ? 1 : 0}` }),
        el("div", {}, [valBadge(ov("R") + ` = ${rBar}`, rBar)]),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "10px" } }, [
        el("div", { class: "small", style: { fontWeight: "700" }, text: "③ Lõi R'S'" }),
        el("div", { class: "mono small", html: `(${ov("S")}, ${ov("R")}) = (${sBar}, ${rBar})` }),
        el("div", { class: "small", html: `Lệnh: <strong>${core}</strong>` }),
      ]),
    ]));
    host.appendChild(el("div", { class: "small text-2", style: { marginTop: "8px" }, html: "Mỗi cổng NAND ra 0 khi cả ba ngõ vào bằng 1 (CK' = 1 lúc có cạnh). Hai cổng không bao giờ cùng ra 0, vì chúng đòi hỏi Q khác nhau." }));
  }
  rerender();
  return card;
}

// Race-around with a simplified discrete model: one tick = time for Q to toggle once.
function raceWidget() {
  const TICKS = 10;
  const st = { w: 3 };
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);
  const slider = el("input", {
    type: "range", min: "1", max: "6", value: String(st.w), style: { width: "180px", maxWidth: "100%" },
    "aria-label": "Độ rộng xung CK'",
    oninput: (e) => { st.w = Number(e.target.value); draw(); },
  });
  const out = el("div", { style: { marginTop: "8px" } });
  const diag = el("div", { style: { marginTop: "8px" } });
  host.appendChild(el("div", { style: { display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" } }, [
    el("strong", { text: "Độ rộng CK':" }), slider, el("span", { class: "mono", id: "race-w" }),
  ]));
  host.appendChild(diag);
  host.appendChild(out);

  function draw() {
    const ck = [], q = [];
    let cur = 0;
    for (let t = 0; t < TICKS; t++) {
      const on = t >= 1 && t <= st.w ? 1 : 0;
      if (on) cur ^= 1; // J = K = 1 and CK' = 1: toggle again, because the new Q is fed back
      ck.push(on);
      q.push(cur);
    }
    host.querySelector("#race-w").textContent = `${st.w} ô`;
    clear(diag);
    diag.appendChild(timingDiagram({
      signals: [
        { name: "CK'", kind: "bit", values: ck },
        { name: "Q", kind: "bit", role: "output", values: q },
      ],
      steps: TICKS,
      mode: "slot",
      edge: "none",
      width: 560,
    }));
    const good = st.w === 1;
    clear(out);
    out.appendChild(el("div", {
      style: { padding: "8px 12px", borderRadius: "8px", background: good ? COLORS.successBg : COLORS.warningBg },
      html: good
        ? "Xung hẹp (1 ô): Q đảo <strong>đúng 1 lần</strong>, đúng như mong muốn."
        : `Xung rộng ${st.w} ô: Q đảo <strong>${st.w} lần</strong> chỉ trong một xung. Q cuối = <strong>${cur}</strong>. Trên mạch thật, độ rộng xung không chính xác tới từng ô nên kết quả cuối <strong>không đoán trước được</strong>.`,
    }));
    out.appendChild(el("div", { class: "small text-3", style: { marginTop: "6px" }, text: "Mô hình đơn giản hóa để thấy ý tưởng: mỗi ô là thời gian để Q kịp đảo một lần rồi hồi tiếp. Không phải số đo thời gian thật." }));
  }
  draw();
  return card;
}
