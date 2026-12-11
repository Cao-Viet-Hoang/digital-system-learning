// Lesson 55 (C7-L4): Mạch tự động reset khi cấp điện (power-on reset).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const CLRb = ov("CLR");
const PREb = ov("PRE");
const Qb = ov("Q");

export default {
  id: "power-on-reset",
  order: 55,
  title: "Mạch tự động reset khi cấp điện",
  subtitle: "Dùng một tụ điện và một điện trở để mạch đếm luôn bắt đầu từ giá trị mong muốn.",
  objective:
    "Giải thích vì sao cần mạch reset khi cấp điện; mô tả hoạt động của mạch RC tạo CLR̅ (hoặc PRE̅) mức thấp lúc bật nguồn; ước lượng thời gian reset ≈ 5RC; nối RC vào PRE̅/CLR̅ để mạch bắt đầu từ 0000, 1111 hoặc một giá trị bất kỳ; kết hợp tín hiệu reset khi cấp điện với tín hiệu reset mod M bằng cổng AND.",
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
        el("li", { html: "<strong>Giải thích</strong> vì sao mạch đếm cần được reset ngay khi cấp điện." }),
        el("li", { html: "<strong>Mô tả</strong> cách mạch RC giữ " + CLRb + " ở mức thấp lúc bật nguồn, và <strong>ước lượng</strong> thời gian reset ≈ 5RC." }),
        el("li", { html: "<strong>Nối</strong> RC vào " + PREb + " hoặc " + CLRb + " của từng flip-flop để mạch bắt đầu từ 0000, 1111 hay một giá trị bất kỳ." }),
        el("li", { html: "<strong>Ghép</strong> tín hiệu reset khi cấp điện với tín hiệu reset mod M bằng cổng AND." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Cắm điện vào, đồng hồ hiện mấy?",
      p(
        "Bạn cắm điện cho một chiếc đồng hồ số mới. Màn hình có thể hiện <strong>7</strong>. Một máy đếm người vào cửa hàng có thể bắt đầu từ <strong>13</strong>. Chẳng ai muốn vậy: ta muốn máy luôn bắt đầu từ <strong>0</strong>.",
      ),
      p(
        "Nguyên nhân: mỗi flip-flop là một ô nhớ 1 bit. Lúc vừa có điện, chưa ai ghi gì vào ô đó, nên Q có thể là 0 hoặc 1 và <strong>không ai đoán trước được</strong>. Bài 48 đã cho ta công cụ: ngõ vào không đồng bộ " + PREb + " và " + CLRb + " ép Q về 1 hoặc 0 ngay lập tức, không cần chờ clock.",
      ),
      p(
        "Vấn đề còn lại: <strong>ai kéo " + CLRb + " xuống mức 0 đúng lúc bật nguồn, rồi thả nó lên mức 1?</strong> Ta không thể bắt người dùng cầm dây nối đất mỗi lần cắm điện. Ta cần một mạch tự làm việc đó."
      ),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Ví von và chỗ khác thực tế: " }),
        el("span", {
          html: "giống như người bảo vệ bấm nút “xóa bảng” mỗi sáng trước khi cho học sinh vào lớp. Khác ở chỗ: ở đây không có người nào cả. Việc “bấm nút” do một mạch điện rất đơn giản (điện trở + tụ điện) tự làm, chỉ nhờ vào việc <em>tụ điện cần thời gian để nạp đầy</em>.",
        }),
      ]),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi",
      p(
        "<strong>Mạch tự động reset khi cấp điện</strong> (power-on reset): mạch nhỏ làm cho " + CLRb + " ở mức 0 trong một khoảng ngắn đầu tiên sau khi bật nguồn, rồi tự lên mức 1. Nó chỉ cần một điện trở R và một tụ điện C.",
      ),
      el("h3", { text: "Tụ điện C làm gì? Chỉ cần nhớ một ý" }),
      p(
        "<strong>Tụ điện</strong> (capacitor) là linh kiện chứa điện tích, tạm hiểu như một cái xô nhỏ. Lúc mới cắm điện, xô còn <strong>rỗng</strong>: điện áp hai đầu tụ là 0 V. Điện trở R giống ống nước hẹp dẫn vào xô, nên xô đầy <strong>từ từ</strong>: điện áp tụ tăng dần từ 0 V tới Vcc (Vcc: điện áp nguồn nuôi, ngõ vào mức logic 1). Bài này không cần kiến thức sâu hơn về tụ.",
      ),
      el("div", { class: "grid grid-3", style: { gap: "10px" } }, [
        stepCard("card-soft-sky", "① Vừa bật nguồn", "Tụ rỗng, V<sub>C</sub> = 0 V. Điện áp này nối vào " + CLRb + " nên " + CLRb + " = 0 ⇒ mọi flip-flop bị xóa về 0 và <strong>đứng yên</strong>, dù CK có xung."),
        stepCard("card-soft-butter", "② Tụ đang nạp", "Dòng điện chạy qua R nạp dần cho tụ: V<sub>C</sub> tăng chậm. Chừng nào V<sub>C</sub> còn dưới ngưỡng mức 1 thì " + CLRb + " vẫn được coi là 0."),
        stepCard("card-soft-mint", "③ Sau khoảng 5RC", "V<sub>C</sub> gần bằng Vcc ⇒ " + CLRb + " = 1. Chân xóa được nhả, mạch đếm bắt đầu <strong>đếm bình thường</strong> từ 0000."),
      ]),
      el("h3", { text: "Hằng số thời gian τ = R·C" }),
      p(
        "<strong>Hằng số thời gian</strong> (RC time constant), ký hiệu τ (đọc “tau”), bằng tích R·C. Đơn vị: ohm × farad = giây. Điện áp trên tụ khi nạp từ 0 V là <span class='mono'>V<sub>C</sub>(t) = Vcc·(1 − e<sup>−t/RC</sup>)</span>. Ta chỉ cần nhớ một mốc: sau <strong>5τ</strong> tụ coi như đã đầy (khoảng 99% Vcc). Vậy <strong>thời gian reset ≈ 5RC</strong>.",
      ),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Nói cho đúng: " }),
        el("span", {
          html: "mạch logic thật chỉ cần V<sub>C</sub> vượt <em>ngưỡng</em> mức 1 (nhỏ hơn Vcc nhiều) là coi như " + CLRb + " = 1, nên thời điểm nhả reset thật có thể sớm hơn 5RC. Ta lấy 5RC làm <strong>mốc an toàn</strong> để ước lượng. Giá trị ngưỡng thực tế phụ thuộc họ IC (chương 10).",
        }),
      ]),
      exampleCard("Ví dụ minh hoạ 1: điện áp tụ theo thời gian và những xung CK bị bỏ qua", {
        given: "Vcc = 5 V, R = 5 kΩ, C = 4 µF. Ngưỡng mức 1 lấy ở Vcc/2 = 2,5 V (chỉ để minh hoạ). Xung CK có tần số 1 kHz (chu kỳ 1 ms), cạnh tích cực thứ k xảy ra ở t = k ms. (a) Tính τ và V<sub>C</sub> tại t = τ, 2τ, 3τ, 5τ. (b) Tìm thời điểm V<sub>C</sub> chạm ngưỡng. (c) Bao nhiêu cạnh CK bị bỏ qua?",
        steps: [
          ["Đổi đơn vị: R = 5·10³ Ω, C = 4·10⁻⁶ F. τ = R·C = 5·10³ × 4·10⁻⁶ = 20·10⁻³ = <strong>0,02 s = 20 ms</strong>.", "Công thức τ = R·C cho ra giây khi R tính bằng ohm và C bằng farad."],
          ["Thay vào V<sub>C</sub>(t) = Vcc·(1 − e<sup>−t/τ</sup>): t = τ ⇒ 5 × (1 − e⁻¹) ≈ <strong>3,161 V</strong>; t = 2τ ⇒ ≈ <strong>4,323 V</strong>; t = 3τ ⇒ ≈ <strong>4,751 V</strong>; t = 5τ = 100 ms ⇒ ≈ <strong>4,966 V</strong> (99,3% Vcc).", "Đây là công thức nạp tụ từ 0 V đã nêu ở trên; chỉ việc thay t/τ = 1, 2, 3, 5."],
          ["Ngưỡng: Vcc/2 = Vcc·(1 − e<sup>−t/τ</sup>) ⇒ e<sup>−t/τ</sup> = 1/2 ⇒ t = τ·ln 2 ≈ 0,693 × 20 ms ≈ <strong>13,86 ms</strong>.", "Chia hai vế cho Vcc rồi lấy logarit tự nhiên (ln 2 ≈ 0,693, bấm máy tính). Sớm hơn nhiều so với mốc 5RC = 100 ms."],
          ["Các cạnh CK ở t = 1, 2, …, 13 ms đều xảy ra khi V<sub>C</sub> còn dưới 2,5 V (vì 13 ms &lt; 13,86 ms) nên " + CLRb + " = 0 và bị bỏ qua: <strong>13 cạnh</strong>. Cạnh ở t = 14 ms là cạnh đầu tiên được đếm.", "Khi " + CLRb + " = 0, FF bị xóa không đồng bộ nên cạnh CK không có tác dụng (bảng chức năng ở bài 48)."],
        ],
        result: "τ = 20 ms; V<sub>C</sub> = 3,161 / 4,323 / 4,751 / 4,966 V tại τ / 2τ / 3τ / 5τ; chạm ngưỡng lúc 13,86 ms; 13 cạnh CK bị bỏ qua, mạch đếm 0000 → 0001 ở cạnh t = 14 ms. Nếu chờ đủ 5RC = 100 ms thì khoảng 100 cạnh bị bỏ qua: an toàn hơn nhưng khởi động chậm hơn.",
        check: "Đã tính lại: V<sub>C</sub> từng mốc, t ngưỡng = 13,86 ms và duyệt từng cạnh CK (k = 1, 2, …): 13 cạnh có V<sub>C</sub> &lt; 2,5 V, cạnh 14 là cạnh đầu tiên có V<sub>C</sub> ≥ 2,5 V. Kiểm bằng cách khác: tại τ = 20 ms V<sub>C</sub> = 3,161 V đã vượt 2,5 V, khớp với 13,86 ms &lt; 20 ms.",
        mistake: "Cho rằng " + CLRb + " lên 1 đúng lúc 5RC (tức 100 ms) rồi kết luận khoảng 100 cạnh bị bỏ qua. 5RC chỉ là mốc an toàn; mạch logic nhả reset ngay khi V<sub>C</sub> vượt ngưỡng. Một lỗi nữa: quên đổi µF sang F nên τ sai 10⁶ lần.",
      }),
      el("h3", { text: "Nút nhấn S: reset bằng tay" }),
      p(
        "Nối một nút nhấn S <strong>song song với tụ</strong>. Khi nhấn S, hai đầu tụ bị nối tắt nên tụ <strong>xả</strong> về 0 V ⇒ " + CLRb + " = 0 ⇒ mạch bị xóa. Buông S ra, tụ nạp lại qua R như lúc mới bật nguồn. Đây là <strong>reset bằng tay</strong> (manual reset): cùng một mạch RC, thêm một nút nhấn.",
      ),
      exampleCard("Ví dụ minh hoạ 2: nhấn nút S khi mạch đang chạy", {
        given: "Cùng mạch ở Ví dụ minh hoạ 1 (Vcc = 5 V, τ = 20 ms, ngưỡng 2,5 V, CK 1 kHz). Mạch đã chạy lâu, V<sub>C</sub> ≈ 5 V. Bạn nhấn S rất nhanh (vài ms) rồi buông. " + CLRb + " ở mức 0 trong bao lâu kể từ lúc buông S, và có bao nhiêu cạnh CK bị bỏ qua sau lúc buông?",
        steps: [
          ["Lúc nhấn S, tụ bị nối tắt nên V<sub>C</sub> = 0 V ⇒ " + CLRb + " = 0 ngay, mạch đếm bị xóa về 0000.", "Nút S song song với tụ nên hai đầu tụ cùng điện thế (0 V) khi S đóng."],
          ["Lúc buông S, tụ <strong>bắt đầu nạp lại từ 0 V</strong> qua R, giống hệt lúc mới bật nguồn.", "Tụ vừa xả hết nên điều kiện đầu giống lúc cấp điện: V<sub>C</sub>(0) = 0."],
          ["Thời gian " + CLRb + " còn ở mức 0 sau khi buông = thời gian nạp tới ngưỡng = τ·ln 2 ≈ <strong>13,86 ms</strong> (đã tính ở Ví dụ minh hoạ 1).", "Cùng R, C, cùng ngưỡng nên cùng kết quả."],
          ["Số cạnh CK rơi vào khoảng 13,86 ms là <strong>13 hoặc 14</strong> tuỳ vào lúc buông S nằm ở đâu trong chu kỳ 1 ms.", "13,86 ms dài hơn 13 chu kỳ nhưng ngắn hơn 14 chu kỳ; số cạnh nằm trong một khoảng dài 13,86 chu kỳ là 13 hoặc 14."],
        ],
        result: "Sau khi buông S, " + CLRb + " vẫn bằng 0 thêm khoảng 13,86 ms; 13 hoặc 14 cạnh CK bị bỏ qua; rồi mạch đếm lại từ 0000.",
        check: "Đã mô phỏng với nhiều pha khác nhau của CK: pha 0 và 0,9 ms cho 13 cạnh, pha 0,3 và 0,5 ms cho 14 cạnh. Không có pha nào cho số khác 13 hoặc 14.",
        mistake: "Nghĩ rằng phải giữ S suốt 5RC mới reset được. Sai: chỉ cần S đóng đủ lâu để tụ xả; thời gian giữ mức 0 sau đó do tụ nạp lại quyết định, không phụ thuộc bạn giữ S bao lâu.",
      }),
      p("<span class='small text-2'>Tóm ý: tụ rỗng lúc bật nguồn kéo " + CLRb + " xuống 0; tụ nạp qua R trong khoảng 5RC thì " + CLRb + " tự lên 1; nút S xả tụ để reset lại bất cứ lúc nào.</span>"),
      el("h3", { text: "Bốn biến thể cần biết" }),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { text: "Đếm xuống: nối RC vào " }),
          el("span", { html: "<strong>" + PREb + "</strong> của mọi FF. Lúc bật nguồn " + PREb + " = 0 ⇒ mọi Q = 1 ⇒ bắt đầu từ <span class='mono'>1111</span>, rồi đếm xuống 1110, 1101, …" }),
        ]),
        el("div", { class: "card card-soft-lavender", style: { padding: "12px" } }, [
          el("strong", { text: "Kết hợp với mod M: dùng cổng AND. " }),
          el("span", { html: "Hai yêu cầu xóa (mạch RC, và cổng NAND phát hiện trạng thái M ở bài 54) <em>đều tích cực mức 0</em>. Ta cần “chỉ cần một trong hai bằng 0 là xóa”, đó đúng là hành vi của <strong>AND</strong>. Ví dụ mod 10: <span class='mono'>" + CLRb + " = AND(" + CLRb + "<sub>RC</sub>, NAND(Q3, Q1))</span>." }),
        ]),
        el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
          el("strong", { text: "FF có CLR tích cực mức cao: đổi chỗ R và C. " }),
          el("span", { html: "Nối C vào Vcc, R xuống mass. Lúc bật nguồn tụ rỗng, điện áp hai đầu tụ bằng 0 nên nút giữa C và R có điện áp bằng Vcc ⇒ CLR = 1 (xóa); sau khoảng 5RC nút này giảm về 0 ⇒ CLR = 0, mạch đếm bình thường." }),
        ]),
        el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
          el("strong", { text: "Bắt đầu ở giá trị bất kỳ: " }),
          el("span", { html: "FF nào cần bắt đầu bằng <strong>1</strong> thì nối RC vào " + PREb + " (chân " + CLRb + " giữ 1). FF nào cần bắt đầu bằng <strong>0</strong> thì nối RC vào " + CLRb + " (chân " + PREb + " giữ 1). Ví dụ 1000: " + PREb + "<sub>3</sub>, " + CLRb + "<sub>2</sub>, " + CLRb + "<sub>1</sub>, " + CLRb + "<sub>0</sub> nối RC." }),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 3: mạch đếm xuống bắt đầu từ 1111", {
        given: "Mạch đếm xuống 4 bit, " + PREb + " của cả bốn FF nối vào RC, " + CLRb + " nối mức 1. Hãy cho biết dãy 5 trạng thái đầu tiên Q3Q2Q1Q0 kể từ lúc bật nguồn (không tính thời gian giữ reset).",
        steps: [
          ["Lúc bật nguồn " + PREb + " = 0 ở cả bốn FF ⇒ mọi Q = 1 ⇒ Q3Q2Q1Q0 = <strong>1111</strong>.", PREb + " = 0 là mức tích cực, ép Q = 1 không cần clock (bài 48). " + CLRb + " = 1 nên không tranh chấp."],
          ["Khi V<sub>C</sub> vượt ngưỡng (chắc chắn sau khoảng 5RC), " + PREb + " = 1, mạch đếm xuống: mỗi cạnh CK trừ 1: 1111 − 1 = <strong>1110</strong>.", "Mạch đếm xuống giảm giá trị nhị phân đi 1 ở mỗi xung (bài 53)."],
          ["Tiếp tục: 1110 − 1 = 1101; 1101 − 1 = 1100; 1100 − 1 = 1011.", "Cùng quy tắc trừ 1, mượn từ bit cao hơn khi bit thấp bằng 0."],
        ],
        result: "Dãy: <strong>1111 → 1110 → 1101 → 1100 → 1011</strong>.",
        check: "Đã mô phỏng (bắt đầu 15, trừ 1 mỗi lần, lấy 4 bit): 1111, 1110, 1101, 1100, 1011. Đối chiếu thập phân: 15, 14, 13, 12, 11.",
        mistake: "Nối RC vào " + CLRb + " rồi mong bắt đầu từ 1111: sai, " + CLRb + " = 0 đưa mạch về 0000. Muốn Q = 1 phải dùng " + PREb + ".",
      }),
      exampleCard("Ví dụ minh hoạ 4: AND hay OR khi vừa bật nguồn mod 10", {
        given: "Mạch mod 10 ở bài 54 (xóa về 0000 khi NAND(Q3, Q1) = 0) có thêm mạch RC. Vừa bật nguồn, " + CLRb + "<sub>RC</sub> = 0, và các FF đang ở trạng thái ngẫu nhiên. Xét hai trạng thái ngẫu nhiên: (a) Q3Q2Q1Q0 = 1011, (b) Q3Q2Q1Q0 = 0110. Tính " + CLRb + " nếu ghép bằng AND và nếu ghép nhầm bằng OR.",
        steps: [
          ["(a) Q3 = 1, Q1 = 1 ⇒ NAND(Q3, Q1) = 0. AND(0, 0) = 0, OR(0, 0) = 0. Cả hai cho " + CLRb + " = 0: mạch bị xóa.", "NAND ra 0 chỉ khi cả hai ngõ vào bằng 1."],
          ["(b) Q3 = 0, Q1 = 1 ⇒ NAND(Q3, Q1) = 1. AND(" + CLRb + "<sub>RC</sub> = 0, 1) = <strong>0</strong>, nhưng OR(0, 1) = <strong>1</strong>.", "AND ra 0 nếu có một ngõ vào bằng 0; OR chỉ ra 0 khi cả hai bằng 0."],
          ["Với OR, ở trạng thái (b) " + CLRb + " = 1 nên mạch <strong>không được xóa</strong> dù RC đang đòi xóa. Với AND, mạch được xóa về 0000.", "Yêu cầu của RC (mức 0) bị NAND (mức 1) lấn át khi dùng OR."],
          ["Duyệt cả 16 trạng thái ngẫu nhiên: AND xóa được cả 16; OR chỉ xóa được 4 (các trạng thái có Q3 = Q1 = 1: 1010, 1011, 1110, 1111) và <strong>bỏ sót 12</strong> trạng thái.", "Chỉ 4 trong 16 trạng thái có đồng thời Q3 = 1 và Q1 = 1."],
        ],
        result: "(a) AND và OR đều ra 0. (b) AND ra 0 (xóa), OR ra 1 (không xóa). Cổng đúng là AND.",
        check: "Đã thử cả 16 trạng thái, đều khớp, với " + CLRb + "<sub>RC</sub> = 0: AND ra 0 ở 16/16 trạng thái, OR ra 1 ở 12/16 trạng thái. Kiểm bằng cách khác: vì AND có một ngõ vào bằng 0 nên ra 0 bất kể ngõ vào kia.",
        mistake: "Chọn OR vì “hai tín hiệu cùng làm một việc” (xóa). Với tín hiệu tích cực mức 0, “một trong hai tích cực” nghĩa là “có ít nhất một ngõ vào bằng 0”, đó là AND.",
      }),
      exampleCard("Ví dụ minh hoạ 5: FF có CLR tích cực mức cao, đổi chỗ R và C", {
        given: "Vcc = 5 V, R = 5 kΩ, C = 4 µF (τ = 20 ms), ngưỡng 2,5 V. C nối Vcc, R nối mass, CLR (tích cực mức 1) nối vào điểm giữa. Tính điện áp điểm giữa V<sub>N</sub> tại t = 0, τ, 2τ, 5τ và thời gian CLR còn ở mức 1.",
        steps: [
          ["t = 0: tụ rỗng nên điện áp hai đầu tụ bằng 0 ⇒ V<sub>N</sub> = Vcc − 0 = <strong>5 V</strong> ⇒ CLR = 1 (xóa).", "Điểm giữa nằm thấp hơn Vcc đúng bằng điện áp trên tụ."],
          ["Điện áp tụ tăng theo V<sub>C</sub>(t) = Vcc·(1 − e<sup>−t/τ</sup>), nên V<sub>N</sub>(t) = Vcc − V<sub>C</sub>(t) = Vcc·e<sup>−t/τ</sup>: t = τ ⇒ <strong>1,839 V</strong>; 2τ ⇒ <strong>0,677 V</strong>; 5τ ⇒ <strong>0,034 V</strong>.", "Trừ công thức nạp tụ đã biết khỏi Vcc."],
          ["V<sub>N</sub> chạm ngưỡng 2,5 V khi e<sup>−t/τ</sup> = 1/2 ⇒ t = τ·ln 2 ≈ <strong>13,86 ms</strong>. Sau đó V<sub>N</sub> &lt; 2,5 V ⇒ CLR = 0 ⇒ mạch đếm bình thường.", "Cùng phép giải như Ví dụ minh hoạ 1, chỉ khác chiều: điện áp đi từ Vcc xuống 0."],
        ],
        result: "V<sub>N</sub> = 5 V, 1,839 V, 0,677 V, 0,034 V tại 0, τ, 2τ, 5τ; CLR = 1 trong 13,86 ms đầu rồi về 0.",
        check: "Đã tính lại: V<sub>N</sub> + V<sub>C</sub> = 5 V ở mỗi mốc (vd. tại τ: 1,839 + 3,161 = 5,000). Thời gian chạm ngưỡng trùng với mạch mức thấp ở Ví dụ minh hoạ 1 (13,86 ms) vì cùng R, C, ngưỡng.",
        mistake: "Dùng mạch mức thấp (R nối Vcc, C nối mass) cho CLR tích cực mức 1: lúc bật nguồn chân ở 0 V, tức không tích cực, nên mạch <strong>không được xóa</strong>.",
      }),
      exampleCard("Ví dụ minh hoạ 6: bắt đầu từ giá trị bất kỳ, 1001", {
        given: "Mạch đếm lên 4 bit, " + PREb + " và " + CLRb + " tích cực mức thấp. Khi cấp điện phải bắt đầu ở Q3Q2Q1Q0 = <span class='mono'>1001</span>. Nối RC vào chân nào, và mạch đếm qua những trạng thái nào sau đó?",
        steps: [
          ["Viết từng bit: Q3 = 1, Q2 = 0, Q1 = 0, Q0 = 1.", "Mỗi FF có giá trị khởi động riêng, nên xét từng FF."],
          ["Bit bằng 1 (Q3, Q0): RC → " + PREb + "<sub>3</sub>, " + PREb + "<sub>0</sub>. Bit bằng 0 (Q2, Q1): RC → " + CLRb + "<sub>2</sub>, " + CLRb + "<sub>1</sub>.", PREb + " = 0 ép Q = 1, " + CLRb + " = 0 ép Q = 0. Mỗi FF chỉ nối RC vào một chân."],
          ["Bốn chân còn lại (" + PREb + "<sub>2</sub>, " + PREb + "<sub>1</sub>, " + CLRb + "<sub>3</sub>, " + CLRb + "<sub>0</sub>) nối mức 1.", "Nếu để chúng ở mức 0 hoặc để hở sẽ tranh với RC."],
          ["Khi V<sub>C</sub> vượt ngưỡng (chắc chắn sau khoảng 5RC), mạch đếm lên: 1001 → 1010 → 1011 → 1100 → 1101 → 1110 → 1111 → 0000.", "Sau reset, mạch chỉ là mạch đếm lên 4 bit bình thường, đủ 16 trạng thái."],
        ],
        result: "RC nối vào " + PREb + "<sub>3</sub>, " + PREb + "<sub>0</sub>, " + CLRb + "<sub>2</sub>, " + CLRb + "<sub>1</sub>. Dãy sau khi nhả reset: 1001, 1010, 1011, 1100, 1101, 1110, 1111, 0000.",
        check: "Đã mô phỏng (bắt đầu 9, cộng 1, lấy 4 bit): đúng dãy trên; sau 1111 là 0000 chứ không quay lại 1001.",
        mistake: "Tưởng mạch sẽ quay về 1001 sau mỗi vòng đếm. Sai: RC chỉ tạo mức 0 một lần lúc bật nguồn hoặc nhấn S.",
      }),
      p("<span class='small text-2' style='display:block;margin-top:8px'>Giá trị khởi động chỉ xuất hiện <strong>một lần</strong>, lúc bật nguồn hoặc khi nhấn S. Sau đó mạch đếm theo quy luật bình thường của nó.</span>"),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
        el("span", {
          html: "hình mạch đếm mod 10 có reset khi cấp điện (Hình 7-18) trong giáo trình có chú thích ghi “mạch tự động set”, nhưng thực chất mạch đó là <strong>tự động reset</strong> (đưa về 0 qua " + CLRb + "). Bài này gọi là reset.",
        }),
      ]),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("h3", { text: "Ví dụ 1: tính thời gian reset", style: { marginTop: 0 } }),
        p("<strong>Đầu vào:</strong> R = 10 kΩ, C = 10 µF. Hỏi mạch giữ " + CLRb + " ở mức 0 khoảng bao lâu?"),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "Đổi sang đơn vị cơ bản: R = 10·10³ Ω, C = 10·10⁻⁶ F. (Phải đổi, vì công thức τ = R·C cho ra giây chỉ khi R tính bằng ohm và C bằng farad.)" }),
          el("li", { html: "τ = R·C = 10·10³ × 10·10⁻⁶ = 100·10⁻³ = <strong>0,1 s</strong>." }),
          el("li", { html: "Thời gian reset ≈ 5τ = 5 × 0,1 = <strong>0,5 s</strong>." }),
          el("li", { html: "Kết luận: trong khoảng nửa giây đầu, mạch đứng yên ở 0000 dù có xung CK; sau đó mới đếm. Nửa giây là quá đủ để nguồn ổn định." }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Tự thử:</strong> giữ R = 10 kΩ nhưng đổi C = 1 µF. Dự đoán thời gian reset rồi mở đáp án." }),
        reveal("Đáp án", "τ = 10·10³ × 1·10⁻⁶ = 0,01 s ⇒ 5τ = <strong>0,05 s</strong>. Tụ nhỏ hơn 10 lần nên nạp nhanh hơn 10 lần."),
      ]),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 2: mạch đếm lên bắt đầu từ 0101", style: { marginTop: 0 } }),
        p("<strong>Đầu vào:</strong> mạch đếm 4 bit, " + PREb + " và " + CLRb + " tích cực mức thấp. Khi cấp điện mạch phải ở <span class='mono'>Q3Q2Q1Q0 = 0101</span>."),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "Viết từng bit: Q3 = 0, Q2 = 1, Q1 = 0, Q0 = 1." }),
          el("li", { html: "Bit cần bằng <strong>1</strong> là Q2 và Q0. Muốn Q = 1 ta phải kéo " + PREb + " xuống 0 ⇒ nối RC vào <strong>" + PREb + "<sub>2</sub> và " + PREb + "<sub>0</sub></strong>." }),
          el("li", { html: "Bit cần bằng <strong>0</strong> là Q3 và Q1. Muốn Q = 0 ta kéo " + CLRb + " xuống 0 ⇒ nối RC vào <strong>" + CLRb + "<sub>3</sub> và " + CLRb + "<sub>1</sub></strong>." }),
          el("li", { html: "Bốn chân còn lại (" + CLRb + "<sub>2</sub>, " + CLRb + "<sub>0</sub>, " + PREb + "<sub>3</sub>, " + PREb + "<sub>1</sub>) nối mức 1. Nếu để hở hoặc kéo xuống 0, chúng sẽ tranh với RC (xem “Lỗi thường gặp”)." }),
          el("li", { html: "Kiểm tra: lúc bật nguồn bốn chân nối RC đều bằng 0 ⇒ Q = 0101. Sau 5RC, tất cả chân lên 1 ⇒ mạch đếm tiếp 0101 → 0110 → 0111 → …" }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Tự thử:</strong> muốn mạch đếm lên bắt đầu từ <span class='mono'>0011</span> thì nối RC vào những chân nào?" }),
        reveal("Đáp án", PREb + "<sub>1</sub>, " + PREb + "<sub>0</sub> (hai bit 1) và " + CLRb + "<sub>3</sub>, " + CLRb + "<sub>2</sub> (hai bit 0)."),
      ]),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 3: mạch đếm mod 10 có reset khi cấp điện", style: { marginTop: 0 } }),
        p("Mạch mod 10 ở bài 54 xóa về 0000 khi chạm 1010 qua cổng NAND(Q3, Q1). Giờ thêm mạch RC. Ta có <strong>hai nguồn</strong> muốn kéo " + CLRb + " xuống 0, nên cần cổng ghép chúng. Hãy xét từng tình huống:"),
        modTable(),
        el("p", { style: { marginBottom: 0 }, html: "<strong>Vì sao dùng AND?</strong> " + CLRb + " tích cực mức 0: chỉ cần <em>một</em> nguồn kéo xuống 0 là phải xóa. AND ra 0 khi <em>bất kỳ</em> ngõ vào nào bằng 0, đúng điều ta cần. Nếu dùng OR thì phải cả hai cùng bằng 0 mới xóa: sai." }),
      ]),
      realWorldCard(),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa: “Bật nguồn”",
      el("h3", { text: "Phần 1: điện áp tụ và mạch đếm" }),
      p(
        "Hãy <strong>dự đoán trước</strong>: nếu bấm “Bật nguồn”, đường điện áp tụ V<sub>C</sub> sẽ đi lên thế nào, và mạch đếm bắt đầu đếm vào lúc nào? Sau đó bấm để kiểm tra. Thử thêm: bỏ chọn “Có mạch RC” để thấy mạch bắt đầu từ giá trị ngẫu nhiên; nhấn S <em>khi mạch đang chạy</em> (trước khi đồ thị chạy hết) để thấy reset bằng tay.",
      ),
      powerOnLab(),
      el("div", { class: "small text-3", style: { marginTop: "6px" }, html: "Mạch đếm trong hình là mạch đếm lên 4 bit có " + CLRb + " nối với RC. Ngưỡng logic vẽ ở mức Vcc/2 chỉ để minh họa; giá trị ngưỡng thực tế phụ thuộc họ IC (chương 10)." }),
      el("h3", { text: "Phần 2: chọn giá trị khởi động" }),
      p("Bật/tắt bốn công tắc Q3…Q0 để chọn giá trị mong muốn lúc bật nguồn. Mạch bên dưới tự nối dây RC vào " + PREb + " (bit 1) hoặc " + CLRb + " (bit 0) của từng flip-flop; chân còn lại được nối mức 1."),
      startValueLab(),
      el("h3", { text: "Phần 3: ghép hai yêu cầu reset bằng AND" }),
      p("Thử mạch mod 10: chọn mức của " + CLRb + "<sub>RC</sub> và trạng thái hiện tại Q3Q1. Đoán trước " + CLRb + " rồi xem mạch xóa hay đếm."),
      andLab(),
    ),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        pitfall("❶ Ghép hai tín hiệu reset mức thấp bằng OR", "OR chỉ ra 0 khi <strong>cả hai</strong> ngõ vào bằng 0. Khi vừa bật nguồn, nếu NAND đang ra 1 thì OR ra 1: mạch không được xóa. Dùng AND: chỉ cần một ngõ vào bằng 0 là xóa."),
        pitfall("❷ Nối RC vào cả " + PREb + " và " + CLRb + " của cùng một FF", "Hai chân cùng bằng 0 buộc Q vừa phải bằng 1 vừa phải bằng 0: đầu ra không xác định. Mỗi FF chỉ nối RC vào <strong>một</strong> chân, chân kia giữ mức 1."),
        pitfall("❸ Nghĩ giá trị khởi động lặp lại mỗi chu kỳ", "RC chỉ tạo mức 0 lúc bật nguồn hoặc nhấn S. Sau đó " + PREb + " và " + CLRb + " giữ mức 1, mạch đếm theo quy luật bình thường. Giá trị khởi động là <strong>điểm bắt đầu</strong>, không phải điểm quay về."),
        pitfall("❹ Dùng sơ đồ reset mức thấp cho FF có CLR tích cực mức cao", "Đọc ký hiệu chân: có vòng tròn/gạch trên nghĩa là tích cực mức 0. Với chân tích cực mức 1, phải đổi chỗ R và C để chân ở mức 1 lúc bật nguồn rồi giảm về 0."),
      ]),
    ),
  );

  // ===== 7. Quiz =====
  container.appendChild(
    quizSection("power-on-reset", [
      {
        prompt: "Lúc vừa cấp điện, điện áp trên tụ trong mạch reset (nối vào " + CLRb + ") bằng bao nhiêu và " + CLRb + " ở mức nào?",
        options: [{ label: "0 V, " + CLRb + " = 0" }, { label: "Vcc, " + CLRb + " = 1" }, { label: "0 V, " + CLRb + " = 1" }, { label: "Vcc, " + CLRb + " = 0" }],
        answer: 0,
        hint: "Tụ chưa nạp thì điện áp hai đầu tụ là bao nhiêu? Và " + CLRb + " tích cực mức nào?",
        explanation: "Tụ chưa nạp nên V<sub>C</sub> = 0 V, đó là mức logic 0. " + CLRb + " = 0 là mức tích cực của nó ⇒ các FF bị xóa.",
      },
      {
        prompt: "R = 10 kΩ, C = 10 µF. Thời gian reset xấp xỉ bao nhiêu?",
        options: [{ label: "0,1 s" }, { label: "0,5 s" }, { label: "5 s" }, { label: "1 ms" }],
        answer: 1,
        hint: "Tính τ = R·C trước, rồi nhân 5.",
        explanation: "τ = 10·10³ × 10·10⁻⁶ = 0,1 s. Thời gian reset ≈ 5RC = 5 × 0,1 s = 0,5 s. (0,1 s chỉ là τ, chưa nhân 5.)",
      },
      {
        prompt: "Mạch đếm xuống muốn bắt đầu từ 1111 thì nối RC vào đâu?",
        options: [{ label: CLRb + " của mọi FF" }, { label: PREb + " của mọi FF" }, { label: "CK<sub>0</sub>" }, { label: "T<sub>0</sub>" }],
        answer: 1,
        hint: "Muốn Q = 1 thì dùng chân nào trong hai chân không đồng bộ?",
        explanation: PREb + " = 0 ép Q = 1. Nối RC vào " + PREb + " của cả bốn FF thì lúc bật nguồn Q3Q2Q1Q0 = 1111, rồi mạch đếm xuống 1110, 1101, …",
      },
      {
        prompt: "Mạch mod 10 có reset khi cấp điện: cổng dùng để ghép hai tín hiệu reset là gì?",
        options: [{ label: "OR" }, { label: "AND" }, { label: "XOR" }, { label: "NOR" }],
        answer: 1,
        hint: "Hai tín hiệu đều tích cực mức 0. Cần cổng ra 0 khi bất kỳ ngõ vào nào bằng 0.",
        explanation: "AND ra 0 khi có ít nhất một ngõ vào bằng 0, nên chỉ cần mạch RC <em>hoặc</em> NAND kéo xuống 0 là " + CLRb + " = 0 và mạch bị xóa.",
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
        "Muốn mạch bắt đầu từ <span class='mono'>1010</span> (Q3Q2Q1Q0), nối RC vào những chân nào?",
        ["Viết từng bit: Q3 = 1, Q2 = 0, Q1 = 1, Q0 = 0. Bit 1 dùng chân nào? Bit 0 dùng chân nào?"],
        PREb + "<sub>3</sub>, " + PREb + "<sub>1</sub> (hai bit bằng 1) và " + CLRb + "<sub>2</sub>, " + CLRb + "<sub>0</sub> (hai bit bằng 0). Bốn chân còn lại nối mức 1.",
      ),
      exercise(
        "Bài 2 (vừa)",
        "Thiết kế mạch đếm không đồng bộ đếm lên 4 bit dùng FF T cạnh lên, " + PREb + " và " + CLRb + " tích cực mức thấp. Khi cấp điện mạch đếm từ <span class='mono'>0101</span>.",
        ["Mạch đếm lên dùng FF T cạnh lên: nối Q hay " + Qb + " của FF trước vào CK của FF sau? (Nhớ lại bài 52–53.)", "Giá trị khởi động 0101: xem Ví dụ 2."],
        "Dây đếm: " + Qb + "<sub>i</sub> → CK<sub>i+1</sub> (cạnh lên, đếm lên), T = 1, xung ngoài vào CK<sub>0</sub>. Dây reset: RC → " + PREb + "<sub>2</sub>, " + PREb + "<sub>0</sub>, " + CLRb + "<sub>3</sub>, " + CLRb + "<sub>1</sub>; các chân còn lại nối 1.",
      ),
      exercise(
        "Bài 3 (khó)",
        "Mạch đếm không đồng bộ lên 4 bit, khi cấp điện bắt đầu ở <span class='mono'>0100</span>, đếm tới <span class='mono'>1100</span> rồi quay về <span class='mono'>0100</span>. Thiết kế phần reset.",
        [
          "Trạng thái kế của 1100 là 1101. Hãy dùng 1101 làm trạng thái “nạp lại” (xuất hiện thoáng qua rồi bị ép về 0100).",
          "Phát hiện 1101 bằng NAND(Q3, Q2, Q0): các số từ 4 đến 12 không có đủ ba bit này cùng bằng 1.",
          "Ghép NAND với RC bằng AND, rồi đưa kết quả vào " + PREb + "<sub>2</sub> và " + CLRb + "<sub>3</sub>, " + CLRb + "<sub>1</sub>, " + CLRb + "<sub>0</sub>.",
        ],
        ov("X") + " = AND(RC, NAND(Q3, Q2, Q0)); " + ov("X") + " → " + PREb + "<sub>2</sub>, " + CLRb + "<sub>3</sub>, " + CLRb + "<sub>1</sub>, " + CLRb + "<sub>0</sub>. Khi mạch chạm 1101, " + ov("X") + " = 0 ⇒ Q về 0100 (Q2 = 1 do " + PREb + "<sub>2</sub>, ba bit kia = 0). Chu kỳ có <strong>9 trạng thái: 4…12</strong> (0100 đến 1100).",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Mạch đếm bắt đầu ở 1000 nhờ nối " + PREb + "<sub>3</sub>, " + CLRb + "<sub>2</sub>, " + CLRb + "<sub>1</sub>, " + CLRb + "<sub>0</sub> vào RC. Vì sao 1000 không xuất hiện lại trong các chu kỳ đếm sau?",
        ["RC tạo mức 0 vào lúc nào, và kéo dài bao lâu?"],
        "RC chỉ tạo mức 0 lúc bật nguồn hoặc khi nhấn S. Sau khi tụ nạp đầy, " + PREb + "<sub>3</sub> và các " + CLRb + " giữ mức 1, nên mạch đếm 1000 → 1001 → … → 1111 → 0000 → … như mạch 4 bit bình thường. Vậy 1000 chỉ là điểm bắt đầu, không phải điểm quay về.",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Flip-flop khởi động ngẫu nhiên khi cấp điện, nên mạch đếm cần <strong>reset khi cấp điện</strong> (ví dụ thực tế: chân RESET của vi điều khiển, nút reset trên bo mạch).",
        "Mạch RC giữ " + CLRb + " hoặc " + PREb + " ở mức 0 trong khoảng <strong>5RC</strong>, rồi tự lên mức 1; nút S song song tụ cho phép reset bằng tay.",
        "Chọn " + PREb + " (bit cần = 1) hay " + CLRb + " (bit cần = 0) cho từng FF để có <strong>giá trị bắt đầu tùy ý</strong>; giá trị này chỉ xuất hiện lúc bật nguồn hoặc nhấn S.",
        "Ghép nhiều yêu cầu reset tích cực mức 0 (RC và mod M) bằng <strong>AND</strong>.",
        "Bài tiếp theo: mạch đếm không đồng bộ còn một nhược điểm lớn, đó là <strong>thời gian trễ</strong> cộng dồn qua các tầng, dẫn tới mạch đếm đồng bộ.",
      ]),
    ),
  );
}

// ============================================================================
// Small static pieces
// ============================================================================
function stepCard(soft, title, html) {
  return el("div", { class: "card " + soft, style: { padding: "12px" } }, [
    el("h3", { text: title, style: { marginTop: 0 } }),
    el("p", { class: "small", style: { margin: 0 }, html }),
  ]);
}

function pitfall(title, html) {
  return el("div", { class: "card card-soft-peach" }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html }),
  ]);
}

// Collapsible answer used after "Tự thử" prompts.
function reveal(label, html) {
  return el("details", { style: { marginTop: "6px" } }, [
    el("summary", { class: "small", style: { cursor: "pointer", color: COLORS.text2, fontWeight: "600" }, text: label }),
    el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html }),
  ]);
}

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

function modTable() {
  const rows = [
    ["Vừa bật nguồn", "0", "bất kỳ", "0", "xóa về 0000"],
    ["Đang đếm 0…9", "1", "1", "1", "đếm bình thường"],
    ["Chạm 1010", "1", "0", "0", "xóa về 0000"],
    ["Nhấn nút S", "0", "bất kỳ", "0", "xóa về 0000"],
  ];
  const head = ["Tình huống", CLRb + "<sub>RC</sub>", "NAND(Q3, Q1)", CLRb + " = AND", "Kết quả"];
  return el("div", { class: "card", style: { overflowX: "auto", padding: "8px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { html: h })))]),
      el("tbody", {}, rows.map((r) =>
        el("tr", {}, r.map((c, i) =>
          el("td", {
            class: i >= 1 && i <= 3 ? "mono" : "",
            style: { textAlign: i === 0 || i === 4 ? "left" : "center", fontWeight: i === 3 ? "700" : "400", background: i === 3 ? (c === "0" ? COLORS.logic0Bg : COLORS.logic1Bg) : "" },
            text: c,
          })))),
      ),
    ]),
  ]);
}

// Real-world example card (required by the lesson conventions).
function realWorldCard() {
  return el("div", { class: "card card-soft-mint", style: { padding: "14px", marginTop: "10px" } }, [
    el("h3", { text: "Ví dụ thực tế: chân RESET của vi điều khiển", style: { marginTop: 0 } }),
    el("p", { class: "small", html: "Vi điều khiển (ví dụ trên các bo mạch lập trình thông dụng) là một chip chứa rất nhiều flip-flop và thanh ghi. Lúc vừa cấp điện, các ô nhớ đó có giá trị chưa xác định. Chip thường có chân <strong>RESET tích cực mức thấp</strong>: kéo chân này xuống 0 thì toàn bộ mạch bên trong về trạng thái ban đầu." }),
    el("p", { class: "small", html: "Mạch ngoài hay dùng đúng ý tưởng của bài này: một <strong>điện trở nối lên Vcc, một tụ nối xuống mass</strong>, chân RESET nối vào điểm giữa, và một <strong>nút nhấn nối song song với tụ</strong>. Cấp điện: tụ rỗng nên chân RESET = 0, chip được giữ ở trạng thái reset, rồi tụ nạp ⇒ chân lên 1 ⇒ chip bắt đầu chạy từ đầu. Nhấn nút: tụ xả, chip khởi động lại. Nhiều chip cũng có sẵn mạch reset tích hợp bên trong; khi đó mạch ngoài chỉ là phần bổ sung." }),
    el("p", { class: "small", html: "<strong>Nếu thiếu mạch này:</strong> chip có thể bắt đầu chạy trong trạng thái ngẫu nhiên và hoạt động sai, giống máy đếm bắt đầu từ 13 trong ví dụ mở bài." }),
    el("p", { class: "small", style: { marginBottom: 0 }, html: "<strong>Hãy thử:</strong> với R = 10 kΩ, C = 100 nF (= 0,1 µF) thì thời gian reset khoảng bao nhiêu? Mở đáp án để kiểm tra." }),
    reveal("Đáp án", "τ = 10·10³ × 100·10⁻⁹ = 1·10⁻³ s = 1 ms ⇒ 5τ = <strong>5 ms</strong>."),
  ]);
}

// ============================================================================
// SVG helpers (local, small)
// ============================================================================
function S(tag, attrs = {}, parent) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

function T(parent, x, y, str, o = {}) {
  const t = S("text", {
    x, y,
    "font-size": o.size || "11",
    "font-family": o.mono ? "monospace" : "Inter, sans-serif",
    fill: o.fill || COLORS.text2,
    "text-anchor": o.anchor || "middle",
    "font-weight": o.weight,
  }, parent);
  if (o.over) t.style.textDecoration = "overline";
  t.style.pointerEvents = "none";
  t.textContent = str;
  return t;
}

function fmtTime(ms) {
  if (ms >= 1000) return (ms / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 2 }) + " s";
  return ms.toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + " ms";
}

const btn = (text, onclick) => el("button", { class: "btn btn-outline btn-sm", text, onclick });

function lamps(q) {
  return el("div", { style: { display: "flex", gap: "6px", alignItems: "center", justifyContent: "center", flexWrap: "wrap" } }, [
    ...[3, 2, 1, 0].map((i) => {
      const v = (q >> i) & 1;
      return el("div", {
        style: {
          textAlign: "center", padding: "4px 10px", borderRadius: "10px", minWidth: "44px",
          border: `2px solid ${v ? COLORS.logic1 : COLORS.logic0}`, background: v ? COLORS.logic1Bg : COLORS.logic0Bg,
        },
      }, [
        el("div", { class: "small text-2", html: "Q<sub>" + i + "</sub>" }),
        el("div", { class: "mono", style: { fontSize: "18px", fontWeight: "700" }, text: String(v) }),
      ]);
    }),
    el("span", { class: "mono", style: { fontWeight: "700", marginLeft: "6px" }, text: "= " + q.toString(2).padStart(4, "0") + " (" + q + ")" }),
  ]);
}

// ============================================================================
// Widget 1: "Bật nguồn" - capacitor voltage, CLR-bar, CK and the counter
// ============================================================================
function powerOnLab() {
  const PRESETS = [
    { R: 10, C: 1, label: "R = 10 kΩ, C = 1 µF" },
    { R: 10, C: 10, label: "R = 10 kΩ, C = 10 µF" },
    { R: 100, C: 10, label: "R = 100 kΩ, C = 10 µF" },
  ];
  const TH = 0.5; // illustrative logic threshold (fraction of Vcc)
  const STEPS = 200; // number of animation steps over the whole chart
  const CK_PER_CHART = 24;
  const st = { preset: 1, hasRC: true, t: 0, vc: 0, q: 0, running: false, timer: null, samples: [], started: false };

  const card = el("div", { class: "card", style: { padding: "12px" } });
  const controls = el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", marginBottom: "8px" } });
  const svgHost = el("div", { style: { overflowX: "auto" } });
  const readout = el("div", { style: { marginTop: "8px" } });
  card.append(controls, svgHost, readout);

  const tau = () => PRESETS[st.preset].R * PRESETS[st.preset].C; // kΩ x µF = ms
  const tmax = () => 8 * tau();
  const dt = () => tmax() / STEPS;
  const period = () => tmax() / CK_PER_CHART;

  function stop() {
    st.running = false;
    if (st.timer) clearInterval(st.timer);
    st.timer = null;
    draw();
  }

  function start() {
    stop();
    st.t = 0;
    st.vc = 0;
    st.samples = [];
    st.started = true;
    st.q = 1 + Math.floor(Math.random() * 15); // random content right after power-up
    st.running = true;
    record(false);
    st.timer = setInterval(tick, 25);
    draw();
  }

  function clrNow() {
    return !st.hasRC || st.vc >= TH ? 1 : 0;
  }

  function record(pulse) {
    st.samples.push({ t: st.t, vc: st.vc, clr: clrNow(), q: st.q, pulse });
  }

  function tick() {
    const step = dt();
    if (st.hasRC) st.vc = 1 - (1 - st.vc) * Math.exp(-step / tau());
    else st.vc = 1;
    const pulse = Math.floor((st.t + step) / period()) > Math.floor(st.t / period());
    st.t += step;
    if (!clrNow()) st.q = 0;
    else if (pulse) st.q = (st.q + 1) & 15;
    record(pulse);
    if (st.t >= tmax()) stop();
    else draw();
  }

  function pressS() {
    if (!st.started || !st.running) return;
    if (!st.hasRC) return;
    st.vc = 0;
    st.q = 0;
    record(false);
    draw();
  }

  function buildControls() {
    clear(controls);
    const sel = el("select", {
      class: "input",
      style: { padding: "4px 8px" },
      onchange: (e) => { st.preset = Number(e.target.value); st.started = false; stop(); st.samples = []; draw(); },
    }, PRESETS.map((pr, i) => el("option", { value: String(i), text: pr.label, selected: i === st.preset })));
    const chk = el("input", { type: "checkbox", checked: st.hasRC, onchange: (e) => { st.hasRC = e.target.checked; st.started = false; stop(); st.samples = []; draw(); } });
    controls.append(
      btn("Bật nguồn", start),
      btn("Nhấn S", pressS),
      sel,
      el("label", { class: "small", style: { display: "flex", gap: "4px", alignItems: "center" } }, [chk, "Có mạch RC"]),
    );
  }

  function draw() {
    clear(svgHost);
    const W = 560, H = 270, x0 = 48, x1 = 545;
    const svg = S("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", style: "min-width:420px;max-height:340px" });
    const X = (t) => x0 + (t / tmax()) * (x1 - x0);
    // panel 1: Vc
    const y1a = 22, y1b = 128;
    const Y1 = (v) => y1b - v * (y1b - y1a);
    S("rect", { x: x0, y: y1a, width: x1 - x0, height: y1b - y1a, fill: COLORS.surface, stroke: COLORS.border }, svg);
    T(svg, 8, y1a + 4, "Vcc", { anchor: "start" });
    T(svg, 8, y1b + 4, "0 V", { anchor: "start" });
    T(svg, 8, Y1(TH) + 4, "ngưỡng", { anchor: "start", size: "9" });
    S("line", { x1: x0, x2: x1, y1: Y1(TH), y2: Y1(TH), stroke: COLORS.text3, "stroke-dasharray": "5 4" }, svg);
    if (st.hasRC) {
      S("line", { x1: X(5 * tau()), x2: X(5 * tau()), y1: y1a, y2: 232, stroke: COLORS.lavenderDeep, "stroke-dasharray": "3 4" }, svg);
      T(svg, X(5 * tau()), y1a - 6, "5RC = " + fmtTime(5 * tau()), { fill: COLORS.lavenderDeep, weight: "700" });
    }
    T(svg, (x0 + x1) / 2, y1a + 14, "Điện áp tụ Vc", { fill: COLORS.text3 });
    if (st.samples.length) {
      const pts = st.samples.map((s) => `${X(s.t).toFixed(1)},${Y1(s.vc).toFixed(1)}`).join(" ");
      S("polyline", { points: pts, fill: "none", stroke: COLORS.skyDeep, "stroke-width": "2.5" }, svg);
    }
    // panel 2: CLR-bar
    const y2a = 152, y2b = 176;
    T(svg, 8, y2a + 15, "CLR", { anchor: "start", over: true });
    T(svg, 34, y2a + 15, "(0/1)", { anchor: "start", size: "9" });
    if (st.samples.length) {
      let d = "";
      st.samples.forEach((s, i) => {
        const y = s.clr ? y2a : y2b;
        d += (i === 0 ? "M" : "L") + X(s.t).toFixed(1) + " " + y;
      });
      S("path", { d, fill: "none", stroke: COLORS.logic1, "stroke-width": "2.5" }, svg);
      const shade = [];
      let from = null;
      st.samples.forEach((s, i) => {
        if (!s.clr && from === null) from = s.t;
        if ((s.clr || i === st.samples.length - 1) && from !== null) { shade.push([from, s.t]); from = null; }
      });
      shade.forEach(([a, b]) => S("rect", { x: X(a), y: y2a - 2, width: Math.max(1, X(b) - X(a)), height: y2b - y2a + 4, fill: COLORS.logic0Bg, opacity: "0.6" }, svg));
    } else S("line", { x1: x0, x2: x1, y1: y2b, y2: y2b, stroke: COLORS.border }, svg);
    // panel 3: CK
    const y3a = 196, y3b = 216;
    T(svg, 8, y3a + 14, "CK", { anchor: "start" });
    S("line", { x1: x0, x2: x1, y1: y3b, y2: y3b, stroke: COLORS.border }, svg);
    const tNow = st.samples.length ? st.samples[st.samples.length - 1].t : 0;
    for (let k = 1; k * period() <= tNow + 1e-9; k++) {
      const x = X(k * period());
      S("path", { d: `M${x - 3} ${y3b} V${y3a} H${x + 3} V${y3b}`, fill: "none", stroke: COLORS.text2, "stroke-width": "1.8" }, svg);
    }
    // time axis
    S("line", { x1: x0, x2: x1, y1: 232, y2: 232, stroke: COLORS.borderStrong }, svg);
    [0, 0.25, 0.5, 0.75, 1].forEach((f) => {
      T(svg, X(f * tmax()), 246, fmtTime(f * tmax()), { size: "10", fill: COLORS.text3 });
    });
    T(svg, (x0 + x1) / 2, 262, "thời gian t", { size: "10", fill: COLORS.text3 });
    svgHost.appendChild(svg);

    clear(readout);
    readout.appendChild(lamps(st.started ? st.q : 0));
    let msg;
    if (!st.started) msg = "Bấm “Bật nguồn” để bắt đầu.";
    else if (!st.hasRC) msg = "Không có mạch RC: " + CLRb + " luôn bằng 1, mạch đếm tiếp từ giá trị ngẫu nhiên có sẵn lúc cấp điện.";
    else if (!clrNow()) msg = CLRb + " = 0: mạch bị giữ ở 0000, các xung CK bị bỏ qua.";
    else msg = CLRb + " = 1: mạch đang đếm bình thường.";
    readout.appendChild(el("div", { class: "small", style: { textAlign: "center", marginTop: "6px", color: COLORS.text2 }, html: msg }));
  }

  buildControls();
  draw();
  return card;
}

// ============================================================================
// Widget 2: choose the start value, the RC wiring is drawn automatically
// ============================================================================
function startValueLab() {
  const st = { q: [0, 1, 0, 1] }; // index i = bit i (Q0..Q3); default 0101
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const sw = el("div", { style: { display: "flex", gap: "8px", justifyContent: "center", alignItems: "center", flexWrap: "wrap", marginBottom: "8px" } });
  const host = el("div", { style: { overflowX: "auto" } });
  const note = el("div", { class: "small", style: { textAlign: "center", marginTop: "6px", color: COLORS.text2 } });
  card.append(sw, host, note);

  function draw() {
    // switches Q3..Q0 (most significant on the left, like a binary number)
    clear(sw);
    sw.appendChild(el("strong", { text: "Giá trị khởi động:" }));
    [3, 2, 1, 0].forEach((i) => {
      const v = st.q[i];
      sw.appendChild(el("div", {
        style: {
          cursor: "pointer", userSelect: "none", textAlign: "center", padding: "6px 12px", minWidth: "46px",
          borderRadius: "10px", border: `2px solid ${v ? COLORS.logic1 : COLORS.logic0}`, background: v ? COLORS.logic1Bg : COLORS.logic0Bg,
        },
        onclick: () => { st.q[i] ^= 1; draw(); },
      }, [
        el("div", { class: "small text-2", html: "Q<sub>" + i + "</sub>" }),
        el("div", { class: "mono", style: { fontSize: "20px", fontWeight: "700" }, text: String(v) }),
      ]));
    });

    clear(host);
    const W = 560, H = 270;
    const svg = S("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", style: "min-width:420px;max-height:330px" });
    const wireC = COLORS.logic1; // RC net colour (drawn at level 0 at power-up, colour is only an accent)
    const busTop = 34, busBot = 244, boxY = 78, boxH = 114, boxW = 78, gap = 44;
    const left = (W - (4 * boxW + 3 * gap)) / 2;
    T(svg, W / 2, 14, "điểm RC (0 lúc bật nguồn)", { weight: "700", fill: COLORS.lavenderDeep });
    S("line", { x1: left + boxW / 2, x2: left + 3 * (boxW + gap) + boxW / 2, y1: busTop, y2: busTop, stroke: wireC, "stroke-width": "3" }, svg);
    S("line", { x1: left + boxW / 2, x2: left + 3 * (boxW + gap) + boxW / 2, y1: busBot, y2: busBot, stroke: wireC, "stroke-width": "3" }, svg);
    T(svg, left - 6, busTop + 4, "RC", { anchor: "end", weight: "700", fill: wireC });
    T(svg, left - 6, busBot + 4, "RC", { anchor: "end", weight: "700", fill: wireC });
    [3, 2, 1, 0].forEach((i, k) => {
      const x = left + k * (boxW + gap);
      const cx = x + boxW / 2;
      const one = st.q[i] === 1;
      S("rect", { x, y: boxY, width: boxW, height: boxH, rx: "8", fill: COLORS.surface2, stroke: COLORS.text, "stroke-width": "2" }, svg);
      T(svg, cx, boxY + boxH / 2 + 2, "FF" + i, { size: "14", weight: "700", fill: COLORS.text });
      T(svg, cx, boxY + boxH / 2 + 20, "Q" + i + " = " + st.q[i], { size: "12", mono: true, weight: "700", fill: one ? COLORS.peachDeep : COLORS.skyDeep });
      // top pin PRE-bar, bottom pin CLR-bar
      T(svg, cx, boxY + 16, "PRE", { size: "11", weight: "700", fill: COLORS.text, over: true });
      T(svg, cx, boxY + boxH - 8, "CLR", { size: "11", weight: "700", fill: COLORS.text, over: true });
      // top pin
      S("line", { x1: cx, x2: cx, y1: boxY, y2: boxY - 22, stroke: one ? wireC : COLORS.text3, "stroke-width": one ? "3" : "2" }, svg);
      if (one) S("line", { x1: cx, x2: cx, y1: boxY - 22, y2: busTop, stroke: wireC, "stroke-width": "3" }, svg), S("circle", { cx, cy: busTop, r: 4, fill: wireC }, svg);
      else T(svg, cx, boxY - 26, "1 (Vcc)", { size: "10", fill: COLORS.text3 });
      // bottom pin
      S("line", { x1: cx, x2: cx, y1: boxY + boxH, y2: boxY + boxH + 22, stroke: !one ? wireC : COLORS.text3, "stroke-width": !one ? "3" : "2" }, svg);
      if (!one) S("line", { x1: cx, x2: cx, y1: boxY + boxH + 22, y2: busBot, stroke: wireC, "stroke-width": "3" }, svg), S("circle", { cx, cy: busBot, r: 4, fill: wireC }, svg);
      else T(svg, cx, boxY + boxH + 36, "1 (Vcc)", { size: "10", fill: COLORS.text3 });
    });
    host.appendChild(svg);

    const bits = [3, 2, 1, 0].map((i) => st.q[i]).join("");
    const pre = [3, 2, 1, 0].filter((i) => st.q[i] === 1).map((i) => PREb + "<sub>" + i + "</sub>");
    const clr = [3, 2, 1, 0].filter((i) => st.q[i] === 0).map((i) => CLRb + "<sub>" + i + "</sub>");
    note.innerHTML =
      "Giá trị <span class='mono'>" + bits + "</span>: RC nối vào " + (pre.length ? "<strong>" + pre.join(", ") + "</strong>" : "(không có chân PRE nào)") +
      " và " + (clr.length ? "<strong>" + clr.join(", ") + "</strong>" : "(không có chân CLR nào)") +
      ". Các chân còn lại nối mức 1. Hai đường “RC” trên và dưới là <em>cùng một điểm</em>. FF3 vẽ bên trái để khớp cách đọc số nhị phân.";
  }
  draw();
  return card;
}

// ============================================================================
// Widget 3: combine power-on reset with the mod-10 detector using AND
// ============================================================================
function andLab() {
  const st = { rc: 1, q3: 0, q1: 0 };
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const host = el("div");
  card.appendChild(host);

  const chip = (label, v, onclick) => el("div", {
    style: {
      cursor: "pointer", userSelect: "none", textAlign: "center", padding: "6px 12px", minWidth: "58px",
      borderRadius: "10px", border: `2px solid ${v ? COLORS.logic1 : COLORS.logic0}`, background: v ? COLORS.logic1Bg : COLORS.logic0Bg,
    },
    onclick,
  }, [
    el("div", { class: "small text-2", html: label }),
    el("div", { class: "mono", style: { fontSize: "20px", fontWeight: "700" }, text: String(v) }),
  ]);
  const sig = (name, v) => el("span", {
    class: "mono",
    style: { display: "inline-block", padding: "3px 10px", margin: "3px", borderRadius: "6px", fontWeight: "700", background: v ? COLORS.logic1Bg : COLORS.logic0Bg, border: `1px solid ${v ? COLORS.logic1 : COLORS.logic0}` },
    html: name + " = " + v,
  });

  function draw() {
    clear(host);
    const nand = st.q3 & st.q1 ? 0 : 1;
    const clr = st.rc & nand;
    host.appendChild(el("div", { style: { display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap", marginBottom: "8px" } }, [
      chip(CLRb + "<sub>RC</sub>", st.rc, () => { st.rc ^= 1; draw(); }),
      chip("Q3", st.q3, () => { st.q3 ^= 1; draw(); }),
      chip("Q1", st.q1, () => { st.q1 ^= 1; draw(); }),
    ]));
    host.appendChild(el("div", { style: { textAlign: "center", lineHeight: "2" } }, [
      sig("NAND(Q3, Q1)", nand),
      el("span", { text: " → AND với " }),
      sig(CLRb + "<sub>RC</sub>", st.rc),
      el("span", { text: " → " }),
      sig(CLRb, clr),
    ]));
    let why;
    if (!st.rc) why = CLRb + "<sub>RC</sub> = 0 (đang cấp điện hoặc nhấn S) ⇒ AND ra 0 bất kể NAND ⇒ <strong>xóa về 0000</strong>.";
    else if (!nand) why = "Q3 = Q1 = 1 (trạng thái 1010 trở lên) ⇒ NAND ra 0 ⇒ AND ra 0 ⇒ <strong>xóa về 0000</strong> (đó là reset mod 10).";
    else why = "Cả hai ngõ vào AND đều bằng 1 ⇒ " + CLRb + " = 1 ⇒ <strong>mạch đếm bình thường</strong>.";
    host.appendChild(el("div", { class: "small", style: { textAlign: "center", marginTop: "6px", color: COLORS.text2 }, html: why }));
  }
  draw();
  return card;
}
