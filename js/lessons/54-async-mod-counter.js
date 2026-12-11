// Lesson 54 (C7-L3): Mạch đếm không đồng bộ mod M — xóa về 0 khi chạm trạng thái reset M.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { rippleStep, stateStr } from "../utils/counter-sim.js";
import { counterLab } from "../utils/counter-ui.js";

const CLR = ov("CLR"); // CLR với gạch trên (tích cực mức 0)

export default {
  id: "async-mod-counter",
  order: 54,
  title: "Mạch đếm không đồng bộ mod M",
  subtitle: "Bỏ bớt trạng thái thừa: vừa chạm tới M thì xóa ngay về 0.",
  objective:
    "Giải thích mạch đếm mod M; xác định số FF cần dùng; tìm trạng thái reset và nối cổng NAND vào CLR̅ cho mạch đếm lên mod 10, mod 20 và mod M bất kỳ; giải thích vì sao chỉ cần đưa các bit 1 của M vào NAND; nhận ra trạng thái reset chỉ tồn tại rất ngắn.",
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
        el("li", { html: "Giải thích <strong>mạch đếm mod M</strong> là gì và tính được <strong>số FF</strong> cần dùng." }),
        el("li", { html: "Tìm <strong>trạng thái reset</strong> và nối cổng <strong>NAND</strong> vào " + CLR + " cho mạch đếm lên mod 6, mod 10, mod 20 và mod M bất kỳ." }),
        el("li", { html: "Giải thích vì sao chỉ cần đưa các Q ứng với <strong>bit 1 của M</strong> vào NAND." }),
        el("li", { html: "Nhận ra trạng thái reset <strong>chỉ tồn tại rất ngắn</strong> và vì sao nó không được tính là một trạng thái đếm." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại mạch đếm không đồng bộ lên ở bài 52 (FF T cạnh xuống, T = 1, Q của tầng trước làm CK của tầng sau) và ngõ vào " + CLR + " ở bài 48 (tích cực mức 0, tác động ngay, không cần chờ CK).</span>"),
    ),
  );

  // ===== 2. Vấn đề trực quan =====
  container.appendChild(
    section(
      "Làm sao bắt mạch đếm bỏ bớt trạng thái?",
      p("Nhìn hàng <strong>đơn vị</strong> của một đồng hồ số: nó chỉ đếm 0, 1, …, 9 rồi quay về 0. Nhưng mạch đếm 4 bit mà ta có lại đếm 0…15. Làm sao bắt nó <em>bỏ</em> các số 10, 11, …, 15?"),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Ý tưởng: " }),
        el("span", { html: "để mạch cứ đếm bình thường, nhưng <strong>canh đúng lúc nó vừa chuyển sang 10</strong> thì “bấm nút xóa” (" + CLR + ") để đưa mọi FF về 0 ngay. Giống như một người gác cổng: ai bước tới vạch số 10 là bị đưa về vạch xuất phát." }),
      ]),
      p("<span class='small text-2'><em>Ví von này khác thực tế ở đâu?</em> Người gác cổng mất vài giây để phản ứng; còn trong mạch, “người gác” là một cổng logic và phản ứng chỉ mất vài nano giây. Chính khoảng thời gian rất ngắn đó sẽ là điểm cần chú ý ở cuối bài.</span>"),
      p("Muốn làm được, ta cần trả lời ba câu hỏi: (1) “bấm nút xóa” bằng ngõ nào? (2) nhận ra “vừa chạm 10” bằng cách nào? (3) cần bao nhiêu FF?"),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: mod M, trạng thái reset và cổng NAND",
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("h3", { text: "Mod M (modulus)", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "<strong>Mod M</strong> là <em>số trạng thái khác nhau</em> trong một chu kỳ đếm. Mạch mod M đếm 0, 1, …, M − 1 rồi quay về 0." }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "Mạch nhị phân n bit đầy đủ là mod 2<sup>n</sup> (4 bit: mod 16)." }),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("h3", { text: "Số FF cần dùng", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "Chọn n <strong>nhỏ nhất</strong> sao cho <span class='mono'>M ≤ 2<sup>n</sup></span>, tức n = ⌈log₂M⌉ (làm tròn <em>lên</em>)." }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "Ví dụ M = 10: 2³ = 8 &lt; 10 ≤ 16 = 2⁴ nên cần 4 FF." }),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 1: cần bao nhiêu FF cho M = 3, 16 và 17?", {
        given: "Tính số FF nhỏ nhất cho ba mạch đếm mod 3, mod 16 và mod 17.",
        steps: [
          ["M = 3: thử n = 1 thì 2¹ = 2 &lt; 3 (không đủ); n = 2 thì 2² = 4 ≥ 3. Vậy <strong>2 FF</strong>.", "Quy tắc: chọn n nhỏ nhất sao cho M ≤ 2ⁿ; n FF có 2ⁿ trạng thái, phải chứa đủ M trạng thái."],
          ["M = 16: 2³ = 8 &lt; 16 và 2⁴ = 16 ≥ 16. Vậy <strong>4 FF</strong>.", "Dấu “≤” cho phép M bằng đúng 2ⁿ: 4 FF vừa đủ 16 trạng thái 0…15."],
          ["M = 17: 2⁴ = 16 &lt; 17 và 2⁵ = 32 ≥ 17. Vậy <strong>5 FF</strong>.", "Chỉ hơn 16 một đơn vị mà đã cần thêm một FF, vì 4 FF không có trạng thái thứ 17."],
        ],
        result: "M = 3 cần 2 FF; M = 16 cần 4 FF (mạch nhị phân đầy đủ, không cần NAND xóa); M = 17 cần 5 FF.",
        check: "Đã thử bằng mô phỏng: vòng lặp tìm n nhỏ nhất thỏa 2ⁿ ≥ M và công thức ⌈log₂M⌉ cho cùng kết quả (2, 4, 5); mô phỏng mạch 4 FF không có NAND có chu kỳ đúng 16.",
        mistake: "Với M = 16 mà tính 5 FF (đòi 2ⁿ &gt; M). Chỉ cần 2ⁿ ≥ M. Ngược lại, M = 17 mà dùng 4 FF là sai vì 4 FF chỉ đếm tới 15.",
      }),
      el("h3", { text: "Trạng thái reset" }),
      p("<strong>Trạng thái reset</strong> (reset state) là trạng thái mà mạch <em>vừa chạm tới</em> thì bị xóa về 0. Nó chính là <strong>số M</strong> — con số đứng ngay sau M − 1 (số lớn nhất mà ta muốn giữ). Mod 10 thì M = 10 = 1010₂ là trạng thái reset."),
      p("<strong>Vì sao là M mà không phải M − 1?</strong> Ta muốn mạch được phép đếm tới M − 1 (ví dụ 9). Chỉ khi nó định bước sang số M (10) thì mới phải xóa. Nếu xóa ngay tại 9, mạch sẽ không bao giờ hiện số 9 và chỉ đếm 0…8."),
      el("h3", { text: "Cổng NAND nối vào " + CLR + " — dòng tín hiệu" }),
      el("ol", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "Các FF đếm bình thường (như ở bài 52). Ngõ ra Q3Q2Q1Q0 liên tục được đưa vào một cổng <strong>NAND</strong>." }),
        el("li", { html: "Chừng nào các Q được chọn <em>chưa đồng thời bằng 1</em>, NAND cho ra <strong>1</strong> và " + CLR + " = 1 (không tác động)." }),
        el("li", { html: "Khi mạch chạm trạng thái reset, các Q được chọn <strong>cùng bằng 1</strong>, NAND cho ra <strong>0</strong>, tức " + CLR + " = 0 (tích cực mức 0)." }),
        el("li", { html: "Ngõ " + CLR + " tác động <em>ngay</em>, không chờ CK: mọi FF bị ép về 0. Các Q về 0 làm NAND trở lại 1 và " + CLR + " = 1 — mạch lại đếm tiếp từ 0000." }),
      ]),
      p("<strong>Vì sao dùng NAND mà không phải AND?</strong> Vì " + CLR + " tích cực ở <em>mức 0</em>. Ta cần " + CLR + " = 0 đúng lúc “tất cả các bit chọn đều bằng 1” — đó đúng là bảng chân trị của NAND. Cổng NAND này phải nối vào " + CLR + " của <strong>tất cả</strong> các FF."),
      exampleCard("Ví dụ minh hoạ 2: theo dõi từng xung của mạch mod 3", {
        given: "Mạch đếm không đồng bộ lên mod 3 (FF T cạnh xuống, T = 1). Theo dõi Q1Q0 qua 3 xung CK đầu, bắt đầu từ 00; ghi rõ tầng nào lật và lúc nào NAND xóa.",
        steps: [
          ["Số FF: 2¹ = 2 &lt; 3 ≤ 4 ⇒ 2 FF. Trạng thái reset M = 3 = 11₂, cả hai bit đều bằng 1 nên " + CLR + " = NAND(Q1, Q0).", "Trạng thái reset là số M; NAND nhận các Q ứng với bit 1 của M."],
          ["Xung 1: 00. FF0 lật 0→1 ⇒ <span class='mono'>01</span>. Q0 đi 0→1 là cạnh lên nên FF1 không lật. NAND(Q1, Q0) = NAND(0, 1) = 1.", "Chỉ cạnh xuống của Q tầng trước mới kích tầng sau (bài 52). " + CLR + " = 1 nên không xóa."],
          ["Xung 2: 01. FF0 lật 1→0 (cạnh xuống) nên FF1 lật 0→1 ⇒ <span class='mono'>10</span>. NAND(1, 0) = 1.", "Q0 vừa đi xuống, đúng cạnh kích của FF1. Chưa có đủ hai bit 1 nên NAND vẫn ra 1."],
          ["Xung 3: 10. FF0 lật 0→1 ⇒ <span class='mono'>11</span> (cạnh lên, FF1 không lật). Lúc này NAND(1, 1) = 0 ⇒ " + CLR + " = 0 ⇒ cả hai FF về <span class='mono'>00</span>. Q về 0 thì NAND trở lại 1.", "Trạng thái 11 = M chính là trạng thái reset; " + CLR + " = 0 xóa ngay, không chờ CK (bài 48)."],
          ["Xung 4: lại giống xung 1: 00 → 01.", "Mạch đã quay về 00 nên cả chu kỳ lặp lại."],
        ],
        result: "Chuỗi 00 → 01 → 10 → (11 thoáng qua) → 00: ba trạng thái ổn định 0, 1, 2, tức mod 3.",
        check: "Đã mô phỏng mạch qua 7 xung: chu kỳ đo được là 3, tập trạng thái ổn định {0, 1, 2}, trạng thái xóa duy nhất là 3 (11).",
        mistake: "Đặt trạng thái reset ở M − 1 = 2 = 10₂. Mô phỏng cho thấy mạch xóa ngay khi vừa tới 10 nên chỉ còn 00, 01: mod 2, mất hẳn trạng thái 2.",
      }),
      el("h3", { text: "Chọn Q nào đưa vào NAND?" }),
      p("Cách đầy đủ: NAND của <em>cả 4 bit</em> theo đúng mẫu của M — bit 1 thì lấy Q, bit 0 thì lấy " + ov("Q") + ". Với mod 10 = 1010: <span class='mono'>NAND(Q3, " + ov("Q2") + ", Q1, " + ov("Q0") + ")</span>. Cách này đúng nhưng tốn cổng NOT."),
      p("<strong>Cách rút gọn:</strong> chỉ đưa vào NAND các Q ứng với <strong>bit 1 của M</strong>. Mod 10 = 1010 có hai bit 1 (Q3 và Q1) nên <span class='mono'>" + CLR + " = NAND(Q3, Q1)</span>."),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Vì sao rút gọn vẫn an toàn? " }),
        el("span", { html: "Một số mà <em>có đủ các bit 1 của M</em> thì luôn <strong>≥ M</strong> (giá trị chỉ có thể bằng hoặc lớn hơn khi thêm bit 1). Vậy trong các trạng thái 0 … M − 1, không trạng thái nào có đủ các bit ấy, NAND luôn ra 1 và không xóa nhầm. Lần đầu tiên NAND ra 0 chính là khi mạch chạm M." }),
      ]),
      exampleCard("Ví dụ minh hoạ 3: mod 5 — NAND đầy đủ hay rút gọn?", {
        given: "Thiết kế mạch đếm KĐB lên mod 5 với cổng NAND rút gọn, rồi chứng minh nó không xóa nhầm trong 0…4 và kiểm tra hai cách chọn sai.",
        steps: [
          ["Số FF: 2² = 4 &lt; 5 ≤ 8 ⇒ 3 FF (Q2Q1Q0). Trạng thái reset 5 = 101₂.", "Quy tắc số FF và trạng thái reset = M."],
          ["Cách đầy đủ: " + CLR + " = NAND(Q2, " + ov("Q1") + ", Q0) (bit 0 của M lấy " + ov("Q") + "). Cách rút gọn: bỏ Q1 vì bit đó của M bằng 0 ⇒ " + CLR + " = NAND(Q2, Q0).", "Chỉ đưa vào NAND các Q ứng với bit 1 của M."],
          ["Duyệt 0…4 = 000, 001, 010, 011, 100: chỉ 100 có Q2 = 1 mà Q0 = 0. Không trạng thái nào có đồng thời Q2 = 1 và Q0 = 1 nên NAND luôn ra 1.", "Số có đủ các bit 1 của M thì ≥ M; 0…4 đều &lt; 5 nên không số nào có đủ."],
          ["Xung 4: 011 → FF0 lật 1→0 (010), FF1 lật 1→0 (000), FF2 lật 0→1 ⇒ <span class='mono'>100</span>. Q2 = 1 nhưng Q0 = 0 nên NAND vẫn ra 1.", "Các trạng thái trung gian 010, 000 có Q2 = 0 nên cũng không kích NAND."],
          ["Xung 5: 100 → FF0 lật 0→1 ⇒ <span class='mono'>101</span>. Q2 = Q0 = 1 ⇒ NAND = 0 ⇒ " + CLR + " = 0 ⇒ <span class='mono'>000</span>. Q0 là cạnh lên nên FF1 không lật.", "Lần đầu tiên có đủ hai bit 1 chính là lúc chạm M = 5."],
        ],
        result: "Chu kỳ 000, 001, 010, 011, 100, rồi (101 thoáng qua) → 000: mod 5 đúng.",
        check: "Đã chạy mô phỏng 11 xung: chu kỳ 5. Duyệt cả 8 giá trị 0…7: mẫu đầy đủ (101) và mẫu rút gọn (Q2 = Q0 = 1) trùng nhau ở 5; mẫu rút gọn còn khớp ở 7 (111) nhưng 7 không bao giờ tới được vì mạch đã bị xóa ở 5. Thử chọn sai: chỉ Q2 ⇒ chu kỳ 4; thêm Q1 (Q2, Q1, Q0) ⇒ chu kỳ 7.",
        mistake: "Chỉ nối Q2 (bit 1 cao nhất) vào NAND: Q2 lên 1 lần đầu ở 100 = 4 nên xóa quá sớm, mạch thành mod 4. Phải đưa đủ <em>mọi</em> bit 1 của M (cả Q0).",
      }),
      el("div", { class: "card", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Trạng thái reset chỉ thoáng qua. " }),
        el("span", { html: "Ở mod 10, trạng thái 1010 có xuất hiện, nhưng chỉ trong thời gian trễ của cổng NAND và các FF (cỡ vài nano giây) rồi bị xóa. Một trạng thái chỉ được tính khi nó giữ nguyên suốt một chu kỳ CK, nên chu kỳ vẫn có <strong>đúng M trạng thái ổn định</strong>." }),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Hệ quả về tần số: " }),
        el("span", { html: "mạch mod M cứ M xung CK thì lặp lại một lần, nên Q cao nhất có tần số <span class='mono'>f<sub>CK</sub> / M</span>. Nhưng chu kỳ đó <em>không còn đối xứng 50%</em> (xem Ví dụ minh hoạ 4 ngay bên dưới và Ví dụ 4 ở phần “Ví dụ từng bước”)." }),
      ]),
      exampleCard("Ví dụ minh hoạ 4: chia tần số 36 kHz xuống 4 kHz", {
        given: "Có xung CK 36 kHz. Dùng mạch đếm KĐB mod M để lấy ở Q3 một tín hiệu 4 kHz. Tìm M, số FF, cổng NAND và độ rộng mức 1 của Q3.",
        steps: [
          ["Mạch mod M chia tần cho M nên M = 36 kHz / 4 kHz = <strong>9</strong>.", "Cứ M xung CK thì Q cao nhất lặp lại một chu kỳ: f = f<sub>CK</sub> / M."],
          ["Số FF: 2³ = 8 &lt; 9 ≤ 16 ⇒ 4 FF. Trạng thái reset 9 = 1001₂ ⇒ " + CLR + " = NAND(Q3, Q0).", "Quy tắc số FF; bit 1 của M là Q3 và Q0."],
          ["Chu kỳ CK: 1 / 36 kHz ≈ 27,78 µs. Chu kỳ Q3: 9 × 27,78 µs = 250 µs = 1 / 4 kHz.", "Chu kỳ của Q3 bằng M lần chu kỳ CK."],
          ["Q3 = 1 ở trạng thái nào? Đếm 0…8: chỉ 1000 (số 8) có Q3 = 1. Xung 8 đưa mạch từ 0111 sang 1000 (cả bốn tầng lật), xung 9 làm Q0 lật lên 1001 ⇒ NAND(Q3, Q0) = 0 ⇒ xóa về 0000.", "Q3 chỉ lên 1 ở xung 8 và bị xóa ở xung 9, nên mức 1 kéo dài đúng một chu kỳ CK."],
          ["Độ rộng mức 1: 1 chu kỳ CK ≈ 27,78 µs, chiếm 1/9 ≈ 11,1% chu kỳ 250 µs.", "Tỉ lệ = số trạng thái có Q3 = 1 chia M."],
        ],
        result: "M = 9, 4 FF, " + CLR + " = NAND(Q3, Q0). Q3 là sóng 4 kHz (250 µs) với mức 1 chỉ ≈ 11,1% chu kỳ, không phải 50%.",
        check: "Đã mô phỏng: f = 36000 / 9 = 4000 Hz; chu kỳ mô phỏng của mạch là 9 với tập trạng thái ổn định 0…8, Q3 = 1 duy nhất ở trạng thái 8. Nếu giả sử trạng thái 1001 tồn tại khoảng 20 ns thì nó chỉ bằng ≈ 0,07% chu kỳ CK, nhỏ hơn rất nhiều so với một chu kỳ.",
        mistake: "Cho rằng sóng chia tần luôn đối xứng 50%. Ở mạch mod M không phải lũy thừa của 2, mức 1 của bit cao nhất thường ngắn hơn mức 0 (ở đây 1 chu kỳ so với 8), vì mạch bị cắt bớt trước khi đếm hết dải nhị phân.",
      }),
      p("<strong>Tóm ý:</strong> mod M = M trạng thái; số FF = ⌈log₂M⌉; trạng thái reset = M; NAND các bit 1 của M rồi nối vào " + CLR + " của mọi FF."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("h3", { text: "Ví dụ 1: mạch đếm mod 10", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Số FF:</strong> 2³ = 8 &lt; 10 ≤ 2⁴ = 16 ⇒ <strong>4 FF</strong>." }),
          el("li", { html: "<strong>Trạng thái reset:</strong> M = 10 = 1010₂ (Q3Q2Q1Q0 = 1010)." }),
          el("li", { html: "<strong>Bit 1 của M:</strong> Q3 và Q1 ⇒ <span class='mono'>" + CLR + " = NAND(Q3, Q1)</span>." }),
          el("li", { html: "<strong>Kiểm tra an toàn:</strong> trong 0…9, số nào có cả Q3 = 1 và Q1 = 1? Q3 = 1 chỉ ở 8 (1000) và 9 (1001); cả hai đều có Q1 = 0. Không số nào ⇒ không bị xóa nhầm." }),
        ]),
      ]),
      p("Bảng trạng thái (mô phỏng bằng đúng quy tắc của mạch, từng xung CK):"),
      mod10Table(),
      p("Diễn biến chi tiết ở <strong>xung thứ 10</strong>, từng bước một:"),
      el("ol", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "Trước xung: 1001 (9). Cạnh xuống của CK làm FF0 lật: Q0 1→0 ⇒ <span class='mono'>1000</span>." }),
        el("li", { html: "Q0 vừa đi 1→0, đúng là cạnh xuống nên FF1 lật: Q1 0→1 ⇒ <span class='mono'>1010</span>. Q1 đi 0→1 (cạnh lên) nên FF2 <em>không</em> lật — chuỗi gợn dừng ở đây." }),
        el("li", { html: "Lúc này Q3 = 1 và Q1 = 1 ⇒ NAND(Q3, Q1) = 0 ⇒ " + CLR + " = 0." }),
        el("li", { html: CLR + " = 0 xóa mọi FF ⇒ <span class='mono'>0000</span>. Khi Q3 và Q1 về 0, NAND trở lại 1 và " + CLR + " = 1." }),
      ]),
      p("<strong>Vì sao hợp lệ?</strong> Bước 2 đúng như bài 52: chỉ cạnh xuống của Q tầng trước mới kích tầng sau. Bước 4 đúng theo bài 48: " + CLR + " = 0 đưa Q về 0 không cần CK."),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 2: mạch đếm mod 6 (ví dụ riêng)", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "Số FF: 2² = 4 &lt; 6 ≤ 2³ = 8 ⇒ <strong>3 FF</strong> (Q2Q1Q0)." }),
          el("li", { html: "Trạng thái reset: 6 = 110₂ ⇒ bit 1 là Q2 và Q1 ⇒ <span class='mono'>" + CLR + " = NAND(Q2, Q1)</span>." }),
          el("li", { html: "Trình tự: 000, 001, 010, 011, 100, 101, rồi (110 thoáng qua) → 000." }),
          el("li", { html: "Kiểm tra: trong 0…5 không số nào có cả Q2 = 1 và Q1 = 1 (số 4 = 100 và 5 = 101 có Q1 = 0; số 2, 3 có Q2 = 0)." }),
        ]),
      ]),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 3: mạch đếm mod 20", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "Số FF: 2⁴ = 16 &lt; 20 ≤ 2⁵ = 32 ⇒ <strong>5 FF</strong> (Q4…Q0)." }),
          el("li", { html: "20 = 16 + 4 = 10100₂ ⇒ bit 1 là Q4 và Q2 ⇒ <span class='mono'>" + CLR + " = NAND(Q4, Q2)</span>." }),
          el("li", { html: "Mạch đếm 0…19 (10011₂) rồi xóa khi chạm 20 (10100₂)." }),
        ]),
      ]),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 4: tần số của mạch mod 10", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "Cho f<sub>CK</sub> = 10 kHz. Cứ 10 xung CK, mạch quay về trạng thái cũ một lần." }),
          el("li", { html: "Vậy Q3 lặp lại mỗi 10 xung: f<sub>Q3</sub> = 10 kHz / 10 = <strong>1 kHz</strong>." }),
          el("li", { html: "Q3 = 1 chỉ ở trạng thái 8 và 9 ⇒ mức 1 chiếm 2/10 = <strong>20%</strong> chu kỳ (không phải 50% như mạch nhị phân đầy đủ)." }),
        ]),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Tự thử: " }),
        el("span", { html: "mạch đếm lên KĐB <strong>mod 12</strong> cần mấy FF, trạng thái reset là gì và nối Q nào vào NAND? Hãy tự trả lời rồi mở đáp án." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { paddingTop: "6px" }, html: "2³ = 8 &lt; 12 ≤ 16 ⇒ 4 FF. 12 = 1100₂ ⇒ reset ở 1100, " + CLR + " = NAND(Q3, Q2)." }),
        ]),
      ]),
      el("h3", { text: "Bảng tra nhanh" }),
      p("Dùng bảng này để kiểm tra kết quả tự làm. Hãy tự đổi M sang nhị phân trước, rồi mới nhìn cột phải."),
      quickTable(),
      p("<strong>Tóm ý:</strong> quy trình luôn là bốn bước — tính số FF, đổi M sang nhị phân, lấy các bit 1, nối NAND vào " + CLR + "."),
    ),
  );
  // ===== 5. Ví dụ thực tế + minh họa tương tác =====
  container.appendChild(
    section(
      "Ví dụ thực tế và tự lắp mạch mod M",
      el("div", { class: "card card-soft-butter", style: { padding: "14px" } }, [
        el("h3", { text: "Ví dụ thực tế: bộ đếm giây của đồng hồ số", style: { marginTop: 0 } }),
        el("p", { class: "small", html: "Đồng hồ số hiển thị giây từ 00 đến 59. Mỗi chữ số do một mạch đếm riêng đảm nhận: <strong>hàng đơn vị</strong> đếm 0…9 (mod 10) và <strong>hàng chục</strong> đếm 0…5 (mod 6). Hai mạch này chính là mạch mod 10 và mod 6 trong bài." }),
        el("p", { class: "small", html: "Nếu thiếu cơ chế “chạm M thì xóa”, hàng chục sẽ cứ đếm tiếp 6, 7, …, 15 và đồng hồ sẽ hiện những “giây” như 61 hay 75. Nhờ cổng NAND xóa ở 6 (110) cho hàng chục và ở 10 (1010) cho hàng đơn vị, 59 bước sang 00 đúng như ta mong." }),
        el("p", { class: "small", style: { marginBottom: 0 }, html: "<strong>Hãy thử:</strong> trong mô phỏng bên dưới, chọn M = 6 và tích đúng các Q để lắp mạch của hàng chục. Mạch thật còn phải truyền xung “nhớ” từ hàng đơn vị sang hàng chục; việc ghép các tầng đếm thập phân sẽ học ở bài về IC đếm, cuối chương." }),
      ]),
      el("h3", { text: "Mô phỏng: tự lắp mạch mod M" }),
      p("Mạch có 4 FF (Q3Q2Q1Q0). Chọn <strong>M mục tiêu</strong>, rồi tích các Q mà bạn muốn đưa vào cổng NAND nối " + CLR + ". Hãy <strong>dự đoán</strong> trạng thái kế (ô nhập) trước mỗi lần bấm xung. Khung “chu kỳ đo được” cho biết mạch của bạn thật sự là mod mấy."),
      modLab(),
      el("div", { class: "card", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Khám phá có hướng dẫn: " }),
        el("ul", { style: { lineHeight: "1.8", marginBottom: 0 } }, [
          el("li", { html: "Đặt M = 10 nhưng chỉ tích <strong>Q3</strong>. Dự đoán: mạch thành mod mấy? (Mod 8: Q3 lên 1 lần đầu ở 1000 = 8 và bị xóa ngay.)" }),
          el("li", { html: "Tích <strong>Q3, Q2, Q1</strong>. Dự đoán rồi kiểm tra (mod 14: 1110 là số nhỏ nhất có cả ba bit này)." }),
          el("li", { html: "Tích <strong>Q3, Q1</strong>: đúng mod 10. Trên giản đồ, để ý các trạng thái “thoáng qua” được ghi chú dưới mạch." }),
          el("li", { html: "Không tích Q nào: không có gì xóa, mạch trở lại mod 16." }),
        ]),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Lưu ý: " }),
        el("span", { html: "với M ≤ 8, ta chỉ cần 3 FF; mô phỏng dùng 4 FF cố định để các bài thử giống nhau, nên NAND vẫn chỉ cần các Q của bit 1 (ví dụ mod 6: Q2, Q1)." }),
      ]),
      p("<strong>Tóm ý:</strong> sai một Q trong NAND là mạch đổi mod ngay; chu kỳ đo được là cách kiểm tra nhanh nhất."),
    ),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        mistake("❶ Lấy trạng thái reset là M − 1", "Dùng 1001 cho mod 10 thì mạch xóa ngay khi vừa chạm 9 và chỉ đếm 0…8 (mod 9). Trạng thái reset phải là <strong>M</strong>, không phải M − 1."),
        mistake("❷ Dùng AND thay cho NAND", CLR + " tích cực mức 0 nên cần ngõ ra bằng 0 đúng lúc các bit chọn đều bằng 1. AND lại cho ra 1 lúc đó và cho ra 0 ở mọi lúc khác, nên mạch bị xóa gần như mọi lúc và kẹt ở 0000."),
        mistake("❸ Chỉ nối NAND vào " + CLR + " của vài FF", "Nếu FF nào không nhận " + CLR + " thì nó giữ nguyên giá trị còn các FF kia bị xóa, mạch rơi vào trạng thái sai. NAND phải nối vào " + CLR + " của <strong>tất cả</strong> FF."),
        mistake("❹ Làm tròn xuống khi tính số FF", "Tính n = log₂M rồi làm tròn xuống là sai. M = 10: log₂10 ≈ 3,32; phải làm tròn <strong>lên</strong> thành 4, vì 3 FF chỉ đếm tới 7."),
      ]),
    ),
  );

  // ===== 7. Quiz =====
  container.appendChild(
    quizSection("async-mod-counter", [
      {
        prompt: "Mạch đếm lên KĐB mod 100 cần ít nhất bao nhiêu FF?",
        options: [{ label: "8" }, { label: "5" }, { label: "6" }, { label: "7" }],
        answer: 3,
        hint: "Tìm n nhỏ nhất sao cho 2ⁿ ≥ 100.",
        explanation: "2⁶ = 64 &lt; 100 ≤ 128 = 2⁷ nên cần 7 FF.",
      },
      {
        prompt: "Mạch đếm mod 12 reset ở trạng thái nào và đưa các Q nào vào NAND?",
        options: [
          { label: "1011, Q3Q1Q0" },
          { label: "1100, Q3Q2" },
          { label: "1111, tất cả các Q" },
          { label: "1010, Q3Q1" },
        ],
        answer: 1,
        hint: "Trạng thái reset chính là số M. Đổi 12 sang nhị phân.",
        explanation: "Trạng thái reset = M = 12 = 1100₂; các bit 1 là Q3 và Q2 nên NAND(Q3, Q2).",
      },
      {
        prompt: "Mạch đếm lên KĐB mod 120 có trạng thái reset là?",
        options: [{ label: "10000100" }, { label: "1111111" }, { label: "1111000" }, { label: "111100" }],
        answer: 2,
        hint: "Phân tích 120 thành tổng các lũy thừa của 2.",
        explanation: "120 = 64 + 32 + 16 + 8 = 1111000₂ (7 bit, vì 64 &lt; 120 ≤ 128).",
      },
      {
        prompt: "Với mạch mod 10, nếu chỉ nối Q3 vào " + CLR + " (qua cổng NAND một ngõ vào, tức cổng NOT), mạch thành mod mấy?",
        options: [{ label: "mod 10" }, { label: "mod 8" }, { label: "mod 9" }, { label: "mod 16" }],
        answer: 1,
        hint: "Q3 lên 1 lần đầu tiên ở trạng thái nào?",
        explanation: "Q3 = 1 lần đầu ở 1000 = 8 ⇒ xóa ngay ⇒ mạch chỉ đếm 0…7, tức mod 8.",
      },
      {
        prompt: "Vì sao dùng cổng NAND mà không phải AND để điều khiển " + CLR + "?",
        options: [
          { label: "Vì " + CLR + " tích cực mức 0, cần ra 0 khi các bit chọn đều bằng 1" },
          { label: "Vì NAND chạy nhanh hơn AND" },
          { label: "Vì AND không có 2 ngõ vào" },
          { label: "Không có lý do gì, dùng cổng nào cũng được" },
        ],
        answer: 0,
        hint: "Nhớ lại: " + CLR + " tác động khi ở mức nào?",
        explanation: "Cần " + CLR + " = 0 đúng lúc tất cả các bit chọn đều bằng 1 — đó chính là hàm NAND.",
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
        "Vẽ mạch đếm KĐB lên <strong>mod 6</strong> dùng FF T cạnh xuống. Cần mấy FF và NAND nhận những Q nào?",
        ["Tính số FF: 2² &lt; 6 ≤ 2³.", "Trạng thái reset là 6 = 110₂. Những bit nào bằng 1?"],
        "3 FF nối KĐB như bài 52. " + CLR + " = NAND(Q2, Q1), ngõ ra NAND nối vào " + CLR + " của <strong>cả 3 FF</strong>. Trình tự 000…101 rồi xóa khi chạm 110.",
      ),
      exercise(
        "Bài 2 (vừa)",
        "Mạch đếm KĐB <strong>mod 350</strong>: cần bao nhiêu FF, trạng thái reset là gì và NAND nhận những Q nào?",
        ["2⁸ = 256 &lt; 350, vậy n phải lớn hơn 8.", "Đổi 350 sang nhị phân: 350 = 256 + 64 + 16 + 8 + 4 + 2."],
        "9 FF (2⁹ = 512 ≥ 350). 350 = 101011110₂, các bit 1 là Q8, Q6, Q4, Q3, Q2, Q1 ⇒ " + CLR + " = NAND(Q8, Q6, Q4, Q3, Q2, Q1).",
      ),
      exercise(
        "Bài 3 (vừa)",
        "Vẽ dạng sóng (hoặc lập bảng trạng thái) của mạch mod 10 trong <strong>11 xung CK</strong> đầu, bắt đầu từ 0000.",
        ["Xung 1…9 là đếm nhị phân bình thường.", "Xung 10 đi qua 1010 rồi bị xóa. Xung 11 đếm tiếp từ 0000."],
        "Sau xung 1…9: 0001 … 1001. Xung 10: 1010 thoáng qua → 0000. Xung 11: 0001. (Bảng ở phần Ví dụ.)",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Trạng thái 1010 của mạch mod 10 có xuất hiện ở ngõ ra không? Vì sao người ta vẫn nói mạch có đúng 10 trạng thái?",
        ["" + CLR + " có cần chờ cạnh CK để tác động không?", "So sánh thời gian tồn tại của 1010 với chu kỳ CK."],
        "Có, nhưng chỉ trong khoảng thời gian trễ của cổng NAND và FF (vài nano giây), rồi mạch về 0000 trước cả khi có xung CK kế. Một trạng thái chỉ được tính khi giữ nguyên suốt một chu kỳ CK, nên chỉ có 10 trạng thái ổn định (0…9).",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Mạch <strong>mod M</strong> có M trạng thái và cần <strong>⌈log₂M⌉</strong> FF (làm tròn lên).",
        "<strong>Trạng thái reset = M</strong>. Đưa các Q ứng với <strong>bit 1 của M</strong> vào cổng <strong>NAND</strong>, ngõ ra nối vào " + CLR + " của mọi FF.",
        "Trạng thái reset chỉ <strong>thoáng qua</strong> (vài ns), nên không tính là trạng thái đếm; Q cao nhất có tần số f<sub>CK</sub>/M nhưng không đối xứng 50%.",
        "Thực tế: bộ đếm giây của đồng hồ số dùng mạch mod 10 (hàng đơn vị) và mod 6 (hàng chục).",
        "Bài sau: khi mới cấp điện, các FF có thể ở trạng thái bất kỳ. Làm sao để mạch luôn bắt đầu từ 0? Đó là mạch tự động reset khi cấp điện.",
      ]),
    ),
  );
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

function mistake(title, html) {
  return el("div", { class: "card card-soft-peach" }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html }),
  ]);
}

// ============================================================================
// Interactive widget: chọn M mục tiêu, tự chọn Q đưa vào NAND (counterLab + phản hồi so với M).
// ============================================================================
function periodOf(n, mask) {
  const seen = new Map();
  let s = 0;
  for (let k = 0; k <= (1 << n) + 2; k++) {
    if (seen.has(s)) return k - seen.get(s);
    seen.set(s, k);
    s = rippleStep(s, n, { edge: "falling", link: "Q", resetMask: mask }).next;
  }
  return 0;
}

function modLab() {
  const N = 4;
  let target = 10;
  let mask = 0;
  const wrap = el("div");
  const chipRow = el("div", { class: "row", style: { gap: "6px", flexWrap: "wrap", alignItems: "center", marginBottom: "10px" } });
  const verdict = el("div", { class: "small", style: { margin: "0 0 10px" } });
  const lab = counterLab({
    n: N, edge: "falling", link: "Q", maskSwitch: true, resetMask: [], runPulses: 12, autoRun: true,
    showPeriod: true, prediction: true, rippleDelay: 150,
    title: "Bấm Xung CK ↓ để đếm; tích các Q nối vào NAND. Mạch đã ghi chú trạng thái thoáng qua dưới sơ đồ.",
    onChange: (snap) => { mask = snap.resetMask; update(); },
  });

  function update() {
    const per = periodOf(N, mask);
    const ok = per === target;
    const need = [];
    for (let i = N - 1; i >= 0; i--) if (target & (1 << i)) need.push(`Q${i}`);
    verdict.style.color = ok ? COLORS.success : COLORS.text2;
    verdict.innerHTML = ok
      ? `Mạch của bạn là <strong>mod ${per}</strong> — đúng mục tiêu M = ${target}.`
      : `Mạch của bạn đang là <strong>mod ${per}</strong>, chưa phải M = ${target}. ` +
        `<details style="display:inline"><summary style="display:inline;cursor:pointer">Xem gợi ý</summary> ` +
        (target >= 16 ? "M = 16 thì không cần xóa: bỏ hết các Q." : `M = ${target} = ${target.toString(2)}₂ nên đưa vào NAND: ${need.join(", ")}.`) +
        `</details>`;
    renderChips();
  }

  function renderChips() {
    const items = [];
    for (let m = 2; m <= 16; m++) {
      items.push(el("button", {
        class: `btn btn-sm ${m === target ? "btn-primary" : "btn-outline"}`, text: String(m),
        onclick: () => { target = m; update(); },
      }));
    }
    chipRow.replaceChildren(el("span", { class: "small text-2", text: "M mục tiêu:" }), ...items);
  }

  wrap.appendChild(chipRow);
  wrap.appendChild(verdict);
  wrap.appendChild(lab);
  update();
  return wrap;
}

// ============================================================================
// Static pieces
// ============================================================================
function tdStyle(extra = {}) {
  return { textAlign: "center", ...extra };
}

// Bảng mod 10 sinh từ rippleStep để bảo đảm khớp với mô phỏng.
function mod10Table() {
  const n = 4;
  const rows = [];
  let s = 0;
  rows.push(["0 (ban đầu)", stateStr(s, n), String(s), "1"]);
  for (let k = 1; k <= 11; k++) {
    const r = rippleStep(s, n, { edge: "falling", link: "Q", resetMask: [3, 1] });
    if (r.cleared) {
      rows.push([`${k}`, `${stateStr(r.resetState, n)} (thoáng qua) → ${stateStr(r.next, n)}`, `${r.resetState} → ${r.next}`, "0 rồi về 1"]);
    } else {
      rows.push([`${k}`, stateStr(r.next, n), String(r.next), "1"]);
    }
    s = r.next;
  }
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, [
        el("th", { text: "Sau xung thứ" }), el("th", { html: "Q3Q2Q1Q0" }), el("th", { text: "Thập phân" }), el("th", { html: CLR }),
      ])]),
      el("tbody", {}, rows.map((r, i) => {
        const hot = r[3] !== "1";
        return el("tr", { style: hot ? { background: COLORS.peach } : {} }, [
          el("td", { class: "mono", style: tdStyle(), text: r[0] }),
          el("td", { class: "mono", style: tdStyle({ fontWeight: hot ? "700" : "400" }), text: r[1] }),
          el("td", { class: "mono", style: tdStyle(), text: r[2] }),
          el("td", { class: "mono", style: tdStyle(), text: r[3] }),
        ]);
      })),
    ]),
    el("div", { class: "small text-3", style: { textAlign: "center", marginTop: "6px" }, text: "Hàng tô màu: xung thứ 10, trạng thái 1010 chỉ thoáng qua rồi bị xóa. Xung thứ 11 đếm tiếp từ 0000 lên 0001." }),
  ]);
}

function quickTable() {
  const data = [
    [5, 3, "101", "Q2, Q0"],
    [6, 3, "110", "Q2, Q1"],
    [10, 4, "1010", "Q3, Q1"],
    [12, 4, "1100", "Q3, Q2"],
    [20, 5, "10100", "Q4, Q2"],
    [60, 6, "111100", "Q5, Q4, Q3, Q2"],
    [100, 7, "1100100", "Q6, Q5, Q2"],
    [120, 7, "1111000", "Q6, Q5, Q4, Q3"],
    [200, 8, "11001000", "Q7, Q6, Q3"],
    [350, 9, "101011110", "Q8, Q6, Q4, Q3, Q2, Q1"],
  ];
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, ["M", "Số FF", "Trạng thái reset", "Đưa vào NAND"].map((h) => el("th", { text: h })))]),
      el("tbody", {}, data.map((r) => el("tr", {}, r.map((v) => el("td", { class: "mono", style: tdStyle(), text: String(v) }))))),
    ]),
  ]);
}
