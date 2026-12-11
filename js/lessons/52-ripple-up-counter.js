// Lesson 52 (C7-L1): Mạch đếm không đồng bộ đếm lên.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { ffChainSVG, counterLab } from "../utils/counter-ui.js";
import { stateStr } from "../utils/counter-sim.js";
import { timingDiagram, svgText } from "../utils/waveform.js";

const PREb = ov("PRE");
const CLRb = ov("CLR");

export default {
  id: "ripple-up-counter",
  order: 52,
  title: "Mạch đếm không đồng bộ đếm lên",
  subtitle: "Nối các flip-flop T thành chuỗi để đếm xung: mỗi tầng lật khi tầng trước đi từ 1 xuống 0.",
  objective:
    "Giải thích mạch đếm là gì và dùng để làm gì; vẽ sơ đồ mạch đếm không đồng bộ 4 bit dùng FF T kích cạnh xuống; vẽ dạng sóng và lập trình tự đếm 0→15; tính tần số tại từng ngõ ra Q và giải thích vì sao mạch đếm cũng là mạch chia tần số.",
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
        el("li", { html: "<strong>Giải thích</strong> mạch đếm là gì và dùng để làm gì." }),
        el("li", { html: "<strong>Vẽ</strong> sơ đồ mạch đếm không đồng bộ 4 bit dùng FF T kích cạnh xuống." }),
        el("li", { html: "<strong>Lập</strong> trình tự đếm 0→15 và vẽ dạng sóng của CK, Q0…Q3." }),
        el("li", { html: "<strong>Tính</strong> tần số tại từng ngõ ra Q, và giải thích vì sao mạch đếm cũng là mạch chia tần số." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Làm sao để flip-flop tự đếm?",
      p(
        "Đồng hồ tính cước taxi, máy đếm tiền, bộ đếm người ra vào cửa hàng đều làm một việc: <strong>mỗi lần có một xung, con số tăng thêm 1</strong>. Một flip-flop chỉ nhớ được 1 bit, tức chỉ phân biệt 0 và 1. Vậy ghép nhiều flip-flop như thế nào để chúng tự đếm 0, 1, 2, 3, …?",
      ),
      p("Hãy nhìn cách viết số nhị phân khi đếm từ 0 đến 7 (mỗi cột là một bit, bit Q0 nằm ngoài cùng bên phải):"),
      patternTable(),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Q0</strong> đổi giá trị ở <em>mọi</em> bước: 0, 1, 0, 1, …" }),
        el("li", { html: "<strong>Q1</strong> chỉ đổi khi Q0 vừa đi từ <strong>1 về 0</strong>. Nó giống “nhớ 1” khi cộng: 1 + 1 = 10, bit thấp về 0 và đẩy 1 sang bit cao hơn." }),
        el("li", { html: "<strong>Q2</strong> cũng vậy: chỉ đổi khi Q1 vừa đi từ 1 về 0. Mỗi bit chỉ nhìn bit ngay bên cạnh nó." }),
      ]),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Ý tưởng: " }),
        el("span", {
          html: "cho bit thấp nhất đếm theo xung đưa vào, rồi dùng chính ngõ ra của mỗi bit làm “xung” cho bit kế tiếp. Giống chuỗi bánh răng đồng hồ: kim giây quay hết một vòng thì đẩy kim phút nhích một nấc.",
        }),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Chỗ phép ví von khác thực tế: " }),
        el("span", {
          html: "bánh răng cơ khí truyền chuyển động tức thì. Trong mạch số, mỗi tầng mất một khoảng thời gian rất ngắn để lật, nên các bit không đổi cùng một lúc. Ta sẽ thấy hệ quả này ở phần minh họa.",
        }),
      ]),
      exampleCard("Ví dụ minh hoạ 1: bit nào đổi khi đếm từ 5 lên 6?", {
        given: "Số đang là Q2Q1Q0 = <span class='mono'>101</span> (5). Dùng quy tắc “bit i đổi khi bit i−1 đi từ 1 về 0” để tìm số kế tiếp, chưa cần vẽ mạch.",
        steps: [
          ["Q0 luôn đổi ở mỗi bước: Q0 từ 1 thành 0.", "Q0 không có bit nào ở bên phải để chờ, nên nó đảo ở mọi xung."],
          ["Q0 vừa đi <strong>1 → 0</strong>, nên Q1 phải đổi: Q1 từ 0 thành 1.", "Đây đúng là “nhớ 1” khi cộng: bit thấp tràn từ 1 về 0 thì bit kế tăng thêm 1."],
          ["Q1 đi <strong>0 → 1</strong> (không phải 1 → 0), nên Q2 đứng yên, vẫn là 1.", "Quy tắc chỉ cho phép đổi khi bit trước đi từ 1 về 0; đi từ 0 lên 1 thì không có “nhớ”."],
        ],
        result: "Q2Q1Q0 = <span class='mono'>110</span> (6).",
        check: "Đổi sang thập phân: 101₂ = 5, 110₂ = 6, và 5 + 1 = 6 ✔. Đối chiếu bảng 0…7 ở trên: hàng 6 có Q1 và Q0 đổi so với hàng 5, Q2 giữ nguyên.",
        mistake: "Cho Q2 đổi vì thấy Q1 “vừa đổi”. Sai: Q1 đổi từ 0 lên 1, không có nhớ, nên Q2 giữ nguyên. Nếu Q2 đổi, ta được 010 = 2, không phải 6.",
      }),
      p("<span class='small text-2'>Tóm ý: mỗi bit đổi khi bit ngay trước nó đi từ 1 về 0. Ta cần một flip-flop biết “đảo mỗi khi nhận một xung”. Đó chính là FF T.</span>"),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: mạch đếm không đồng bộ",
      el("h3", { text: "Mạch đếm là gì?" }),
      p(
        "<strong>Mạch đếm (counter)</strong> là mạch tuần tự đếm số xung đưa vào ngõ <strong>CK</strong> (clock). Kết quả đếm nằm ở các ngõ ra Q của các flip-flop, dưới dạng một số nhị phân.",
      ),
      p(
        "Có hai cách ghép flip-flop thành mạch đếm. Bài này học cách thứ nhất, <strong>mạch đếm không đồng bộ (KĐB)</strong>, còn gọi là <strong>mạch đếm gợn (ripple counter)</strong>: xung CK bên ngoài chỉ đưa vào <em>flip-flop đầu tiên</em>; ngõ ra của flip-flop trước làm xung CK cho flip-flop sau. Vì thế các flip-flop <strong>không</strong> đổi trạng thái cùng một lúc. (Cách thứ hai, mạch đếm đồng bộ, ở bài 56.)",
      ),
      el("h3", { text: "Sơ đồ mạch đếm KĐB 4 bit" }),
      p(
        "Nhắc lại từ bài 50 (FF T): khi <strong>T = 1</strong>, flip-flop T <em>đảo</em> Q ở mỗi cạnh tích cực của CK. Ở đây ta chọn FF T <strong>kích cạnh xuống</strong>, tức chỉ phản ứng khi CK đi từ 1 xuống 0 (trên ký hiệu có vòng tròn nhỏ ở chân CK). Cách nối:",
      ),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Mọi ngõ <strong>T = 1</strong> (nối lên mức 1), nên mỗi FF luôn muốn đảo khi có cạnh xuống." }),
        el("li", { html: "Mọi " + PREb + " = " + CLRb + " = 1: hai ngõ không đồng bộ không ra lệnh gì (bài 48). Sau này " + CLRb + " dùng để đưa mạch về 0000." }),
        el("li", { html: "<strong>CK → CK0</strong> (chân clock của FF0). <strong>Q0 → CK1</strong>, <strong>Q1 → CK2</strong>, <strong>Q2 → CK3</strong>." }),
      ]),
      el("div", { class: "card", style: { padding: "10px", overflowX: "auto" } }, [
        ffChainSVG({ n: 4, mode: "ripple", edge: "falling", link: "Q", values: [0, 0, 0, 0] }),
        el("div", { class: "small text-2", style: { textAlign: "center", marginTop: "4px" }, text: "Mạch đếm KĐB 4 bit. FF0 (bit thấp nhất, LSB) nằm bên trái; dây đi từ Q của tầng trước sang CK của tầng sau." }),
      ]),
      el("h3", { text: "Tín hiệu đi qua mạch như thế nào?" }),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Mỗi cạnh xuống của CK làm <strong>FF0</strong> đảo Q0. Đây là tầng duy nhất nhìn thấy CK." }),
        el("li", { html: "Nếu Q0 vừa đi từ 1 xuống 0, đó là một cạnh xuống tại CK1 ⇒ <strong>FF1</strong> đảo Q1. Nếu Q0 đi từ 0 lên 1 thì CK1 chỉ có cạnh lên, FF1 <em>đứng yên</em> và chuỗi dừng ở đây." }),
        el("li", { html: "Cứ thế: FF2 chỉ đảo khi Q1 vừa đi 1→0, FF3 chỉ đảo khi Q2 vừa đi 1→0." }),
      ]),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Quy tắc lật: " }),
        el("span", {
          html: "FF0 lật ở <em>mỗi</em> cạnh xuống của CK. FF<sub>i</sub> (i ≥ 1) lật khi Q<sub>i−1</sub> đi từ 1 về 0.",
        }),
      ]),
      p(
        "<strong>Vì sao quy tắc này cho ra phép đếm đúng?</strong> Q<sub>i−1</sub> đi từ 1 về 0 chính là lúc bit thấp “tràn”, giống 1 + 1 = 10 trong nhị phân. Lúc đó bit cao hơn phải tăng thêm 1, tức phải đảo từ 0 lên 1 (hoặc tràn tiếp nếu nó đang là 1). Mạch đã làm đúng như phép cộng thêm 1.",
      ),
      exampleCard("Ví dụ minh hoạ 2: ba xung liên tiếp từ 1001, nhìn vào chân CK từng tầng", {
        given: "Mạch 4 bit đang ở Q3Q2Q1Q0 = <span class='mono'>1001</span> (9). Đưa vào 3 cạnh xuống của CK. Với mỗi xung, ghi tầng nào lật, và chân CK của tầng sau thấy cạnh lên hay cạnh xuống.",
        steps: [
          ["Xung 1: FF0 đảo Q0 từ 1 thành 0. Q0 đi <strong>1 → 0</strong>, nên CK1 thấy cạnh xuống, FF1 đảo Q1 từ 0 thành 1. Q1 đi <strong>0 → 1</strong>, CK2 thấy cạnh lên, FF2 không phản ứng và chuỗi dừng. Trạng thái: <span class='mono'>1010</span>.", "Quy tắc lật: FF1 lật khi Q0 đi 1 → 0; FF2 chỉ lật khi Q1 đi 1 → 0, mà ở đây Q1 vừa đi 0 → 1."],
          ["Xung 2: FF0 đảo Q0 từ 0 thành 1. Q0 đi <strong>0 → 1</strong>, CK1 chỉ thấy cạnh lên, FF1 đứng yên. Trạng thái: <span class='mono'>1011</span>.", "FF kích cạnh xuống bỏ qua cạnh lên, nên chỉ FF0 lật trong xung này."],
          ["Xung 3: FF0 đảo Q0 từ 1 thành 0 (cạnh xuống tại CK1) ⇒ FF1 đảo Q1 từ 1 thành 0 (cạnh xuống tại CK2) ⇒ FF2 đảo Q2 từ 0 thành 1 (cạnh lên tại CK3) ⇒ FF3 đứng yên. Trạng thái: <span class='mono'>1100</span>.", "Q0 và Q1 đều vừa đi 1 → 0 nên cả FF1 và FF2 được kích; Q2 đi 0 → 1 nên chuỗi dừng trước FF3."],
        ],
        result: "Ba xung cho 1010, 1011, 1100. Số FF lật lần lượt là 2, 1, 3.",
        check: "Đổi sang thập phân: 1010₂ = 10, 1011₂ = 11, 1100₂ = 12, đúng 9 + 1, +2, +3 ✔. Số FF lật (2, 1, 3) đúng bằng “số bit 1 liên tiếp ở cuối, cộng 1” của trạng thái trước xung: 1001 có 1 bit 1 ở cuối ⇒ 2; 1010 có 0 ⇒ 1; 1011 có 2 ⇒ 3 (riêng 1111 chỉ có 4 FF lật vì mạch không có tầng thứ 5; đã kiểm vét cạn 16 trạng thái).",
        mistake: "Ở xung 2, nghĩ rằng FF1 cũng lật vì “Q0 vừa đổi”. Sai: Q0 đi 0 → 1 chỉ là cạnh lên. Nếu FF1 lật theo, từ 1010 ta được 1001 (là 9, đếm lùi), trong khi 10 + 1 = 11 phải là 1011.",
      }),
      el("h3", { text: "Số trạng thái và ký hiệu khối" }),
      p(
        "Mạch có <strong>n</strong> flip-flop thì có <strong>2ⁿ trạng thái</strong>, đếm từ 0 đến 2ⁿ − 1 rồi quay về 0. Với 4 bit: 16 trạng thái, số lớn nhất là 15 (1111). <strong>Trình tự đếm (count sequence)</strong> là danh sách các trạng thái mạch đi qua theo thứ tự đó.",
      ),
      el("div", { class: "grid grid-2", style: { gap: "12px", alignItems: "center" } }, [
        el("div", { class: "card", style: { padding: "10px", textAlign: "center" } }, [
          counterSymbolSVG(),
          el("div", { class: "small text-2", html: "Ký hiệu khối mạch đếm 4 bit: ngõ vào CK, " + CLRb + "; ngõ ra Q0…Q3." }),
        ]),
        el("div", { class: "card card-soft-lavender", style: { padding: "12px" } }, [
          el("strong", { text: "Đọc số đếm: " }),
          el("p", {
            class: "small",
            html: "Trên sơ đồ, Q0 nằm bên <strong>trái</strong>. Nhưng khi viết số, ta viết <strong>Q3Q2Q1Q0</strong> với Q0 ở bên <strong>phải</strong> (bit nhẹ nhất), ví dụ Q3Q2Q1Q0 = 0110 là số 6.",
          }),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 3: mạch 5 bit, đọc số từ các đèn Q", {
        given: "Một mạch đếm KĐB 5 bit (Q0…Q4). Hỏi: (a) có bao nhiêu trạng thái, số lớn nhất là bao nhiêu? (b) Đo các ngõ ra thấy Q0 = 1, Q1 = 0, Q2 = 1, Q3 = 1, Q4 = 0, vậy mạch đang đếm tới số nào?",
        steps: [
          ["(a) n = 5 nên số trạng thái là 2⁵ = 32.", "n flip-flop cho 2ⁿ tổ hợp 0/1 khác nhau."],
          ["Số lớn nhất là 2⁵ − 1 = 31, viết <span class='mono'>11111</span>. Sau 31 là về 0.", "Mạch bắt đầu đếm từ 0 nên 32 trạng thái đi từ 0 đến 31."],
          ["(b) Viết theo thứ tự Q4Q3Q2Q1Q0 (Q0 ở bên phải): Q4 = 0, Q3 = 1, Q2 = 1, Q1 = 0, Q0 = 1 ⇒ <span class='mono'>01101</span>.", "Q0 là bit nhẹ nhất nên luôn đặt ở bên phải khi viết số, dù trên sơ đồ nó ở bên trái."],
          ["Đổi sang thập phân: 0·16 + 1·8 + 1·4 + 0·2 + 1·1 = 13.", "Trọng số của Qi là 2<sup>i</sup>."],
        ],
        result: "(a) 32 trạng thái, lớn nhất 31. (b) Mạch đang ở số <span class='mono'>01101</span> = 13.",
        check: "13 nằm trong khoảng 0…31 ✔. Đổi ngược: 13 = 8 + 4 + 1 nên các bit Q3, Q2, Q0 bằng 1 và Q4, Q1 bằng 0, đúng các số đo ban đầu.",
        mistake: "Đọc theo thứ tự trên sơ đồ, từ trái sang phải: Q0Q1Q2Q3Q4 = 10110 = 22. Sai, vì viết số phải để Q0 ở bên phải.",
      }),
      el("h3", { text: "Mạch đếm là mạch chia tần số" }),
      p(
        "<strong>Tần số</strong> f là số chu kỳ trong một giây; chu kỳ T = 1/f. Nhìn Q0: nó đảo ở <em>mỗi</em> cạnh xuống của CK, nên phải qua <strong>2 chu kỳ CK</strong> Q0 mới hoàn thành 1 chu kỳ (lên rồi xuống). Vậy Q0 có tần số bằng một nửa CK. Q1 lại đảo một lần trong mỗi chu kỳ của Q0, nên chậm gấp đôi Q0; và tiếp tục như thế:",
      ),
      el("div", { class: "card mono", style: { padding: "14px", textAlign: "center", fontSize: "16px", lineHeight: "1.9" } }, [
        el("div", { html: "T<sub>Qi</sub> = 2<sup>i+1</sup> · T<sub>CK</sub>" }),
        el("div", { html: "f<sub>Qi</sub> = f<sub>CK</sub> / 2<sup>i+1</sup>" }),
        el("div", { class: "small", html: "f<sub>Q0</sub> = f/2, f<sub>Q1</sub> = f/4, f<sub>Q2</sub> = f/8, f<sub>Q3</sub> = f/16" }),
      ]),
      p(
        "Mũ là <strong>i + 1</strong> chứ không phải i, vì ngay Q0 (i = 0) đã chia 2 rồi. Mạch đếm vì thế cũng được dùng như <strong>mạch chia tần số (frequency divider)</strong>.",
      ),
      exampleCard("Ví dụ minh hoạ 4: tần số và chu kỳ tại Q2 khi f<sub>CK</sub> = 10 kHz", {
        given: "Xung CK có tần số 10 kHz (10 000 chu kỳ mỗi giây). Tìm chu kỳ của CK, rồi chu kỳ và tần số tại Q2 (i = 2).",
        steps: [
          ["Chu kỳ CK: T<sub>CK</sub> = 1 / f<sub>CK</sub> = 1 / 10 000 s = 100 µs.", "Chu kỳ là nghịch đảo của tần số."],
          ["Q2: T<sub>Q2</sub> = 2<sup>i+1</sup> · T<sub>CK</sub> = 2³ · 100 µs = 800 µs.", "Áp dụng công thức với i = 2: mũ là i + 1 = 3 vì Q0 đã chia 2, Q1 chia thêm 2, Q2 chia thêm 2."],
          ["Tần số: f<sub>Q2</sub> = 1 / 800 µs = 1250 Hz = 1,25 kHz. Cách khác: 10 000 / 2³ = 1250 Hz.", "Hai cách phải cho cùng kết quả vì f = 1/T."],
        ],
        result: "T<sub>Q2</sub> = 800 µs, f<sub>Q2</sub> = <strong>1,25 kHz</strong>.",
        check: "Đếm số xung CK giữa hai cạnh xuống liên tiếp của Q2 trong mô phỏng: luôn đúng 8 xung, và 8 × 100 µs = 800 µs ✔ (đã kiểm bằng mô phỏng).",
        mistake: "Dùng 2<sup>i</sup> thay vì 2<sup>i+1</sup> sẽ ra 10 / 4 = 2,5 kHz, gấp đôi giá trị đúng. Chu kỳ Q2 là 8 chu kỳ CK, không phải 4.",
      }),
      p("<span class='small text-2'>Tóm ý: CK chỉ vào FF0; Q tầng trước làm CK tầng sau; mỗi tầng chia tần số cho 2 so với tầng trước; n bit đếm 0…2ⁿ − 1.</span>"),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      el("h3", { text: "Ví dụ 1: bốn xung đầu tiên" }),
      p("<strong>Đầu vào:</strong> mạch 4 bit đang ở 0000, ta đưa vào 4 cạnh xuống của CK. Ta lần theo từng FF và chỉ ghi lại FF nào lật."),
      tbl(
        ["Sau cạnh xuống thứ", "Diễn biến", "Q3Q2Q1Q0", "TP"],
        [
          ["0 (ban đầu)", "—", "0000", "0"],
          ["1", "FF0: Q0 0→1. Đây là cạnh lên tại CK1, FF1 không phản ứng ⇒ dừng.", "0001", "1"],
          ["2", "FF0: Q0 1→0 ⇒ cạnh xuống tại CK1 ⇒ FF1: Q1 0→1. Q1 đi lên, FF2 không phản ứng ⇒ dừng.", "0010", "2"],
          ["3", "FF0: Q0 0→1 ⇒ cạnh lên, dừng.", "0011", "3"],
          ["4", "FF0: Q0 1→0 ⇒ FF1: Q1 1→0 ⇒ cạnh xuống tại CK2 ⇒ FF2: Q2 0→1 ⇒ cạnh lên tại CK3, dừng.", "0100", "4"],
        ],
      ),
      p("<span class='small text-2'>TP là giá trị thập phân của Q3Q2Q1Q0.</span>"),
      p(
        "<strong>Vì sao đúng?</strong> Mỗi bước, ta chỉ hỏi một câu: “Q của tầng vừa lật có đi từ 1 về 0 không?”. Nếu có, tầng sau lật; nếu không, chuỗi dừng. Kết quả 0001, 0010, 0011, 0100 đúng là các số 1, 2, 3, 4 viết nhị phân.",
      ),

      el("h3", { text: "Ví dụ 2: bảng đầy đủ và dạng sóng" }),
      p("Làm tiếp như trên cho 16 xung. Cột cuối cho biết bao nhiêu FF đã lật trong xung đó:"),
      fullSequenceTable(),
      p(
        "Hàng 16 đáng chú ý: mạch đang ở 1111, cả Q0, Q1, Q2 đều đi 1→0 nên mọi tầng lật liên tiếp và mạch về <strong>0000</strong>. Số 16 không biểu diễn được bằng 4 bit nên mạch bắt đầu lại từ 0. Xem dạng sóng (mỗi cột là một chu kỳ CK, số trên đầu là thứ tự xung):",
      ),
      el("div", { class: "card", style: { padding: "10px" } }, [sequenceWave()]),
      p(
        "Hãy nhìn các hàng Q: Q0 đổi ở mọi cạnh xuống của CK; mỗi cạnh xuống của Q0 là điểm Q1 đổi; mỗi cạnh xuống của Q1 là điểm Q2 đổi; tương tự cho Q3. Mỗi hàng chậm gấp đôi hàng ngay trên nó.",
      ),

      exampleCard("Ví dụ minh hoạ 5: quay vòng 1111 → 0000 và các trạng thái trung gian", {
        given: "Mạch 4 bit đang ở <span class='mono'>1111</span>. Mỗi flip-flop cũng có <strong>độ trễ truyền</strong> như cổng NOT ở bài 46: thời gian từ lúc có cạnh kích đến lúc Q đổi. Giả sử mỗi flip-flop trễ 20 ns. Cạnh xuống của CK đến tại thời điểm 0. Hãy theo dõi Q3Q2Q1Q0 theo thời gian.",
        steps: [
          ["Lúc 20 ns: FF0 đảo Q0 từ 1 thành 0. Trạng thái tạm: <span class='mono'>1110</span>.", "FF0 là tầng duy nhất nhận CK, nên nó lật đầu tiên, sau 1 lần trễ."],
          ["Q0 đi 1 → 0 là cạnh xuống tại CK1. Lúc 40 ns: FF1 đảo Q1 từ 1 thành 0. Trạng thái tạm: <span class='mono'>1100</span>.", "FF1 chỉ bắt đầu lật sau khi Q0 đã đổi, cộng thêm 20 ns trễ của chính nó."],
          ["Q1 đi 1 → 0. Lúc 60 ns: FF2 đảo Q2 từ 1 thành 0. Trạng thái tạm: <span class='mono'>1000</span>.", "Cùng lý do: mỗi tầng chờ tầng trước đổi xong rồi mới được kích."],
          ["Q2 đi 1 → 0. Lúc 80 ns: FF3 đảo Q3 từ 1 thành 0. Trạng thái ổn định: <span class='mono'>0000</span>.", "Q3 là tầng cuối, không còn tầng nào phía sau để kích tiếp."],
        ],
        result: "Chuỗi trạng thái theo thời gian: 1111 → 1110 → 1100 → 1000 → <strong>0000</strong>. Mạch chỉ ổn định ở 0000 sau 4 × 20 = 80 ns.",
        check: "Trạng thái cuối 0000 khớp hàng 16 của bảng 16 xung (15 + 1 = 16 và 4 bit chỉ lưu được 0…15 nên về 0). Chuỗi trung gian khi mô phỏng mạch cũng đúng 1110, 1100, 1000.",
        mistake: "Nghĩ rằng 1111 nhảy thẳng sang 0000 tức thì. Thực tế từ 20 ns đến 80 ns, ngõ ra từng hiển thị 1110, 1100, 1000: những số không hề nằm giữa 15 và 0 trong dãy đếm. Mạch nào đọc Q đúng lúc đó sẽ đọc sai; bài 56 sẽ quay lại điểm này.",
      }),

      el("h3", { text: "Ví dụ 3: chia tần số" }),
      p("<strong>Đầu vào:</strong> f<sub>CK</sub> = 16 kHz (16000 chu kỳ mỗi giây). Tìm tần số tại Q0…Q3."),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Q0: 16 / 2¹ = <strong>8 kHz</strong> (cần 2 chu kỳ CK cho 1 chu kỳ Q0)." }),
        el("li", { html: "Q1: 16 / 2² = <strong>4 kHz</strong>." }),
        el("li", { html: "Q2: 16 / 2³ = <strong>2 kHz</strong>." }),
        el("li", { html: "Q3: 16 / 2⁴ = <strong>1 kHz</strong>: cứ 16 xung CK thì Q3 hoàn thành đúng 1 chu kỳ." }),
      ]),
      p("<span class='small text-2'>Kiểm tra bằng bảng 16 xung: Q3 lên 1 ở xung 8, về 0 ở xung 16, tức một chu kỳ dài 16 xung CK.</span>"),

      el("h3", { text: "Ví dụ 4: đếm nhiều xung" }),
      p(
        "Bắt đầu 0000, đưa vào <strong>20</strong> xung. Trạng thái là gì? Cứ 16 xung mạch quay về 0000 (hàng 16 của bảng). Vậy 20 xung giống hệt 20 mod 16 = <strong>4</strong> xung, tức <strong>0100</strong>.",
      ),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Hãy tự thử: " }),
        el("span", { html: "bắt đầu 0000, sau <strong>11</strong> xung thì mạch ở trạng thái nào? Hãy dự đoán rồi mở đáp án." }),
        reveal(
          "Xem đáp án",
          "11 nhỏ hơn 16 nên không cần chia lấy dư. 11 = 8 + 2 + 1 nên trạng thái là <strong>1011</strong>. Kiểm tra bằng cách lần theo mạch: sau xung 10 mạch ở 1010; xung 11 làm Q0 đi 0→1 (cạnh lên tại CK1) nên chỉ FF0 lật, ra 1011. Khớp với hàng 11 của bảng.",
        ),
      ]),
      p("<span class='small text-2'>Tóm ý: chỉ cần lần theo “Q nào đi 1→0” là suy ra được toàn bộ trình tự.</span>"),

      el("div", { class: "card card-soft-mint", style: { padding: "14px", marginTop: "14px" } }, [
        el("h3", { text: "Ví dụ thực tế: đồng hồ đeo tay điện tử", style: { marginTop: 0 } }),
        el("p", {
          html: "Đồng hồ điện tử thường có một <strong>tinh thể thạch anh</strong> dao động ở <strong>32768 Hz</strong>. Con số lạ này là 2¹⁵. Một chuỗi <strong>15 flip-flop T</strong> nối kiểu mạch đếm KĐB chia tần số cho 2 mười lăm lần: 32768 / 2¹⁵ = <strong>1 Hz</strong>, đúng một xung mỗi giây để nhích kim hoặc đổi chữ số giây.",
        }),
        el("p", {
          class: "small",
          html: "Tinh thể thạch anh dao động rất đều ở tần số cao, nhưng đồng hồ cần nhịp chậm 1 giây. Nếu thiếu mạch chia, ta không có cách nào biến dao động 32768 lần mỗi giây thành nhịp giây. Mạch chia vẫn giữ nguyên độ đều của thạch anh: 1 Hz ở ngõ ra chính xác bằng thạch anh chia 32768.",
        }),
        el("p", { class: "small", html: "<strong>Hãy thử:</strong> theo công thức f<sub>Qi</sub> = f<sub>CK</sub> / 2<sup>i+1</sup>, ngõ ra nào của chuỗi cho đúng 1 Hz? (Đáp án: Q14, vì 2¹⁵ = 32768.)" }),
      ]),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  const lab = counterLab({
    n: 4,
    nOptions: [2, 3, 4],
    mode: "ripple",
    edge: "falling",
    link: "Q",
    prediction: true,
    autoRun: true,
    runPulses: 0,
    rippleDelay: 150,
    showWave: true,
    showHistory: true,
    showTransients: true,
    title: "FF kích cạnh xuống, T = 1, Q của tầng trước nối vào CK của tầng sau.",
  });
  container.appendChild(
    section(
      "Phòng thí nghiệm mạch đếm không đồng bộ",
      p("Hãy tự bấm xung và quan sát tín hiệu “gợn” từ trái sang phải. Làm lần lượt:"),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Dự đoán trước:</strong> gõ trạng thái kế (4 bit, Q3Q2Q1Q0) vào ô dự đoán, rồi bấm <em>Xung CK ↓</em>. Mạch báo đúng hay sai." }),
        el("li", { html: "Chú ý ô vàng: đó là FF đang lật. Chuỗi lật dừng ở FF đầu tiên mà Q của tầng trước đi <em>lên</em>." }),
        el("li", { html: "Đặt trạng thái 7 (0111) rồi bấm một xung: cả 4 FF lật lần lượt. Dòng chữ bên dưới liệt kê các trạng thái trung gian tồn tại trong thoáng chốc trước khi mạch ổn định ở 1000." }),
        el("li", { html: "Đổi số bit 2, 3, 4 và quan sát sau bao nhiêu xung mạch quay về 0." }),
      ]),
      lab,
      setStateRow(lab),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Điều nên rút ra: " }),
        el("span", {
          html: "các FF không lật cùng lúc. Với 0111 → 1000, trong thoáng chốc mạch đi qua các trạng thái lạ (0110, 0100, 0000). Đây là điều “không đồng bộ” gây ra; bài 56 sẽ chỉ ra hậu quả và cách khắc phục.",
        }),
      ]),
    ),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        mistakeCard(
          "❶ Nghĩ mọi FF lật cùng lúc theo CK",
          "Ở mạch KĐB chỉ FF0 nhận CK. Mỗi tầng sau nhận “xung” từ tầng trước nên lật trễ hơn. Mạch mà mọi FF dùng chung CK là mạch đồng bộ (bài 56).",
        ),
        mistakeCard(
          "❷ Đọc ngược thứ tự bit",
          "Trên sơ đồ, Q0 (LSB) nằm bên trái. Khi viết số, Q0 nằm bên phải: Q3Q2Q1Q0. Nếu đọc từ trái sang phải trên sơ đồ thấy Q0 = 1, Q1 = 1, Q2 = 0, Q3 = 0, số đúng là Q3Q2Q1Q0 = 0011 = 3, chứ không phải 1100 = 12.",
        ),
        mistakeCard(
          "❸ Dùng f = f_CK / 2<sup>i</sup>",
          "Công thức đúng là f<sub>Qi</sub> = f<sub>CK</sub> / 2<sup>i+1</sup>, vì Q0 (i = 0) đã chia 2. Q2 chia 8 chứ không chia 4.",
        ),
        mistakeCard(
          "❹ Cho rằng tầng sau lật khi tầng trước lên 1",
          "FF kích cạnh xuống chỉ phản ứng với cạnh 1→0. Khi Q đi 0→1, tầng sau bỏ qua. Mỗi lần đếm thêm 1, chỉ các Q đang bằng 1 (từ bit thấp lên) mới “tràn” và kéo tầng sau lật.",
        ),
      ]),
    ),
  );

  // ===== 7. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("ripple-up-counter", [
      {
        prompt: "Trong mạch đếm KĐB đếm lên dùng FF T cạnh xuống, xung CK bên ngoài được đưa vào đâu?",
        options: [
          { label: "CK của mọi flip-flop" },
          { label: "CK của flip-flop LSB (FF0)" },
          { label: "CK của flip-flop MSB" },
          { label: "CK của cả FF LSB và FF MSB" },
        ],
        answer: 1,
        hint: "“Không đồng bộ” nghĩa là các FF không nhận chung một xung.",
        explanation: "Chỉ FF0 nhận CK. Các FF sau nhận xung từ ngõ Q của FF đứng trước.",
      },
      {
        prompt: "Mạch đếm nhị phân KĐB 4 bit có bao nhiêu trạng thái và số đếm lớn nhất là bao nhiêu?",
        options: [
          { label: "16 trạng thái, số lớn nhất 16" },
          { label: "16 trạng thái, số lớn nhất 15" },
          { label: "15 trạng thái, số lớn nhất 15" },
          { label: "15 trạng thái, số lớn nhất 16" },
        ],
        answer: 1,
        hint: "Mạch đếm bắt đầu từ 0.",
        explanation: "2⁴ = 16 trạng thái, từ 0000 đến 1111, tức 0 … 15.",
      },
      {
        prompt: "Mạch đếm KĐB 5 bit có f<sub>CK</sub> = 1000 Hz. Tần số tại Q2 là bao nhiêu?",
        options: [{ label: "500 Hz" }, { label: "250 Hz" }, { label: "125 Hz" }, { label: "1000 Hz" }],
        answer: 2,
        hint: "f<sub>Qi</sub> = f<sub>CK</sub> / 2<sup>i+1</sup>.",
        explanation: "i = 2 nên f = 1000 / 2³ = 125 Hz. Tổng số bit của mạch không ảnh hưởng tới tần số tại Q2.",
      },
      {
        prompt: "Mạch đang ở 0111. Sau một cạnh xuống của CK, trạng thái mới là gì và có bao nhiêu FF đổi trạng thái?",
        options: [
          { label: "0110, 1 FF" },
          { label: "1000, 4 FF" },
          { label: "1000, 1 FF" },
          { label: "1111, 1 FF" },
        ],
        answer: 1,
        hint: "Q0, Q1, Q2 đều đang bằng 1.",
        explanation: "Q0 1→0 kích FF1; Q1 1→0 kích FF2; Q2 1→0 kích FF3. Cả 4 FF lật, kết quả 1000 (7 + 1 = 8).",
      },
      {
        prompt: "Flip-flop FF1 trong mạch đếm KĐB lên đổi trạng thái khi nào?",
        options: [
          { label: "Khi Q0 chuyển từ 1 về 0" },
          { label: "Khi Q0 chuyển từ 0 lên 1" },
          { label: "Ở mọi cạnh xuống của CK" },
          { label: "Khi Q0 = 1" },
        ],
        answer: 0,
        hint: "Chân CK1 nối với Q0 và FF kích cạnh xuống.",
        explanation: "CK1 chính là Q0. FF kích cạnh xuống chỉ phản ứng khi tín hiệu ở CK1 đi từ 1 về 0, tức Q0 1→0. Mức Q0 = 1 (không có cạnh) không làm FF1 lật.",
      },
    ]),
  );

  // ===== 8. Bài tập =====
  container.appendChild(
    section(
      "Bài tập",
      exercise(
        "Bài 1 (dễ): sáu xung đầu",
        "Mạch đếm KĐB lên 4 bit bắt đầu ở 0000. Viết trạng thái Q3Q2Q1Q0 sau mỗi xung trong 6 xung đầu.",
        ["Mỗi xung là “cộng 1”. Chỉ cần lần theo Q nào đi 1→0 thì tầng sau lật."],
        "0001, 0010, 0011, 0100, 0101, 0110.",
      ),
      exercise(
        "Bài 2 (dễ): mạch 3 bit",
        "Vẽ sơ đồ và lập bảng trình tự cho mạch đếm KĐB lên <strong>3 bit</strong> dùng FF T cạnh xuống. Có bao nhiêu trạng thái? Nếu f<sub>CK</sub> = 8 kHz thì f<sub>Q2</sub> bằng bao nhiêu?",
        [
          "Dùng 3 FF: CK → CK0, Q0 → CK1, Q1 → CK2; mọi T = 1.",
          "Số trạng thái là 2 mũ số bit. Tần số: f<sub>Qi</sub> = f<sub>CK</sub> / 2<sup>i+1</sup>, ở đây i = 2.",
        ],
        "8 trạng thái: 000, 001, 010, 011, 100, 101, 110, 111, rồi về 000. f<sub>Q2</sub> = 8 kHz / 2³ = <strong>1 kHz</strong>.",
      ),
      exercise(
        "Bài 3 (vừa): cần bao nhiêu FF?",
        "Cần ít nhất bao nhiêu flip-flop để mạch đếm KĐB đếm được từ 0 đến 63? Đến 100?",
        [
          "n flip-flop đếm được đến 2<sup>n</sup> − 1.",
          "2⁶ − 1 = 63. Với 100, thử 6 FF rồi 7 FF.",
        ],
        "Đến 63: <strong>6 FF</strong> (2⁶ − 1 = 63). Đến 100: 2⁶ − 1 = 63 chưa đủ, còn 2⁷ − 1 = 127 ≥ 100 nên cần <strong>7 FF</strong>.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời): vì sao mạch đếm là mạch chia tần?",
        "Vì sao người ta nói mạch đếm cũng là mạch chia tần số? Hãy giải thích bằng lời của bạn.",
        [
          "So sánh số cạnh xuống của CK với số chu kỳ hoàn thành của Q0.",
          "Mỗi tầng chỉ lật một lần trong hai lần tầng trước đi xuống.",
        ],
        "Q0 đổi trạng thái ở mỗi cạnh xuống của CK, nên phải 2 chu kỳ CK mới có 1 chu kỳ Q0: tần số chia 2. Mỗi tầng sau chỉ lật một lần trong 2 chu kỳ của tầng trước, nên Q1 chia 4, Q2 chia 8, Q3 chia 16.",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>Mạch đếm KĐB:</strong> CK chỉ vào FF0; ngõ Q của tầng trước làm CK cho tầng sau, nên các FF lật lần lượt (gợn).",
        "FF T với T = 1 lật ở mỗi cạnh tích cực; FF cạnh xuống thứ i (i ≥ 1) lật khi Q<sub>i−1</sub> đi từ 1 về 0.",
        "n bit có 2ⁿ trạng thái, đếm 0 … 2ⁿ − 1 rồi quay về 0 (4 bit: 0…15).",
        "<strong>Chia tần:</strong> f<sub>Qi</sub> = f<sub>CK</sub> / 2<sup>i+1</sup>, nên mạch đếm cũng là mạch chia tần; ví dụ chuỗi 15 FF đưa thạch anh 32768 Hz về 1 Hz trong đồng hồ điện tử.",
        "Bài kế tiếp: muốn đếm <em>xuống</em> (15, 14, 13, …) thì nối các tầng khác đi như thế nào?",
      ]),
    ),
  );
}

// ============================================================================
// Helpers
// ============================================================================

function tbl(headers, rows, { highlightCol } = {}) {
  return el("div", { class: "card", style: { overflowX: "auto", padding: "10px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, headers.map((h) => el("th", { html: h, style: { whiteSpace: "nowrap" } })))]),
      el("tbody", {}, rows.map((r) =>
        el("tr", {}, r.map((c, j) =>
          el("td", {
            class: "mono",
            style: String(c).length > 24
              ? { textAlign: "left", minWidth: "220px", fontWeight: "400", fontFamily: "inherit" }
              : { textAlign: "center", whiteSpace: "nowrap", fontWeight: j === highlightCol ? "700" : "400" },
            html: String(c),
          }),
        )),
      )),
    ]),
  ]);
}

// Worked-example card: given -> numbered steps (each with a "why valid" line) -> hidden result/check/mistake.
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

function mistakeCard(title, html) {
  return el("div", { class: "card card-soft-peach" }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html }),
  ]);
}

// Extra control for the lab: jump to a chosen count so learners can test e.g. 0111 directly.
function setStateRow(lab) {
  const input = el("input", {
    class: "input", type: "number", min: "0", max: "15", value: "7", inputMode: "numeric",
    style: { width: "80px" }, "aria-label": "Số đếm cần đặt",
  });
  const note = el("span", { class: "small text-2" });
  const apply = () => {
    const { n } = lab.getState();
    const max = (1 << n) - 1;
    const v = Number(input.value);
    if (!Number.isInteger(v) || v < 0 || v > max) {
      note.textContent = `Nhập số nguyên từ 0 đến ${max} (mạch đang có ${n} bit).`;
      return;
    }
    note.textContent = "";
    lab.setState(v);
  };
  return el("div", { class: "row", style: { gap: "8px", alignItems: "center", flexWrap: "wrap", marginTop: "8px" } }, [
    el("span", { class: "small text-2", text: "Đặt sẵn số đếm (thập phân):" }),
    input,
    el("button", { class: "btn btn-outline btn-sm", text: "Đặt trạng thái", onclick: apply }),
    note,
  ]);
}

// Collapsible answer (learner predicts first, then opens it).
function reveal(label, html) {
  return el("details", { style: { marginTop: "6px" } }, [
    el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: label }),
    el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html }),
  ]);
}

// 16-row count sequence of the 4-bit ripple up counter, with the list of flip-flops that toggle.
function fullSequenceTable() {
  const rows = [["0 (ban đầu)", "0000", "0", "—"]];
  for (let k = 1; k <= 16; k++) {
    const before = k - 1;
    let ones = 0;
    while (ones < 4 && (before >> ones) & 1) ones++;
    const flips = Math.min(ones + 1, 4);
    const names = Array.from({ length: flips }, (_, i) => `FF${i}`).join(", ");
    rows.push([String(k), stateStr(k % 16, 4), String(k % 16), `${flips} (${names})`]);
  }
  return tbl(["Xung thứ", "Q3Q2Q1Q0", "TP", "Số FF lật"], rows, { highlightCol: 1 });
}

// Waveform of CK, Q0..Q3 for 16 pulses starting from 0000 (same call style as counterLab).
function sequenceWave() {
  const steps = 16;
  const bit = (k, i) => ((k % 16) >> i) & 1;
  const ks = Array.from({ length: steps }, (_, j) => j + 1);
  const signals = [{ name: "CK", kind: "clock", values: ks.map(() => 1) }];
  for (let i = 0; i < 4; i++) {
    signals.push({ name: `Q${i}`, kind: "bit", role: "output", initial: 0, values: ks.map((k) => bit(k, i)) });
  }
  return timingDiagram({ signals, steps, mode: "period", edge: "falling", width: 680, showValues: true, labels: ks.map(String) });
}

// Block symbol of a 4-bit counter (CK, CLR-bar in; Q0..Q3 out). Drawn locally, no shared helper needed.
function counterSymbolSVG() {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 200 150");
  svg.style.width = "100%";
  svg.style.maxWidth = "200px";
  const add = (tag, attrs) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    svg.appendChild(n);
  };
  add("rect", { x: 55, y: 10, width: 90, height: 130, rx: 4, fill: COLORS.surface2, stroke: COLORS.text2, "stroke-width": 2 });
  svgText(svg, 100, 80, "ĐẾM", { size: 14, weight: "700" });
  // inputs
  add("line", { x1: 25, y1: 45, x2: 55, y2: 45, stroke: COLORS.text2, "stroke-width": 2 });
  svgText(svg, 22, 49, "CK", { size: 12, anchor: "end", weight: "600" });
  add("line", { x1: 25, y1: 110, x2: 55, y2: 110, stroke: COLORS.text2, "stroke-width": 2 });
  svgText(svg, 22, 114, "CLR", { size: 12, anchor: "end", weight: "600", bar: true });
  // outputs
  for (let i = 0; i < 4; i++) {
    const y = 28 + i * 30;
    add("line", { x1: 145, y1: y, x2: 175, y2: y, stroke: COLORS.text2, "stroke-width": 2 });
    svgText(svg, 180, y + 4, `Q${i}`, { size: 12, anchor: "start", weight: "600" });
  }
  return svg;
}

// Number 0..7 in three columns Q2 Q1 Q0 - the colour marks a bit that changed from the row above.
function patternTable() {
  const rows = [];
  for (let v = 0; v < 8; v++) {
    const bits = [(v >> 2) & 1, (v >> 1) & 1, v & 1];
    const prev = v === 0 ? null : v - 1;
    const pb = prev === null ? null : [(prev >> 2) & 1, (prev >> 1) & 1, prev & 1];
    rows.push(
      el("tr", {}, [
        el("td", { class: "mono", style: { textAlign: "center" }, text: String(v) }),
        ...bits.map((b, k) => {
          const changed = pb && pb[k] !== b;
          return el("td", {
            class: "mono",
            style: { textAlign: "center", fontWeight: "700", background: changed ? COLORS.butter : b ? COLORS.logic1Bg : COLORS.logic0Bg },
            text: String(b),
          });
        }),
      ]),
    );
  }
  return el("div", { class: "card", style: { overflowX: "auto", padding: "10px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, ["Số", "Q2", "Q1", "Q0"].map((h) => el("th", { text: h })))]),
      el("tbody", {}, rows),
    ]),
    el("div", { class: "small text-2", style: { textAlign: "center", marginTop: "6px" }, text: "Ô vàng: bit vừa đổi so với hàng trên." }),
  ]);
}
