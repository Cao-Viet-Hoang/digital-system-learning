// Lesson 53 (C7-L2): Đếm xuống không đồng bộ và quy tắc nối tầng.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { timingDiagram } from "../utils/waveform.js";
import { rippleStep, stateStr } from "../utils/counter-sim.js";
import { ffChainSVG, counterLab } from "../utils/counter-ui.js";

const Qi = "Q<sub>i</sub>";
const QiBar = ov("Q<sub>i</sub>");
const CKi1 = "CK<sub>i+1</sub>";

export default {
  id: "ripple-down-counter",
  order: 53,
  title: "Đếm xuống không đồng bộ và quy tắc nối tầng",
  subtitle: "Chỉ cần đổi Q thành Q̄ (hoặc đổi loại cạnh) là mạch đếm lên trở thành đếm xuống.",
  objective:
    "Vẽ sơ đồ và dạng sóng mạch đếm KĐB 4 bit đếm xuống; giải thích vì sao nối Q̄ vào CK tầng sau thì mạch đếm xuống; áp dụng bảng 4 quy tắc nối tầng (cạnh lên/xuống × đếm lên/xuống); dự đoán chiều đếm của một sơ đồ cho trước.",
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
        el("li", { html: "<strong>Vẽ</strong> sơ đồ và dạng sóng của mạch đếm không đồng bộ 4 bit <em>đếm xuống</em> dùng FF T cạnh xuống." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao nối " + QiBar + " (thay cho " + Qi + ") vào " + CKi1 + " thì mạch đổi từ đếm lên sang đếm xuống." }),
        el("li", { html: "<strong>Áp dụng</strong> bảng 4 quy tắc nối tầng (cạnh lên / cạnh xuống × đếm lên / đếm xuống) để chọn cách nối đúng." }),
        el("li", { html: "<strong>Dự đoán</strong> chiều đếm của một sơ đồ cho trước, và <strong>nhận ra</strong> các trạng thái trung gian ngắn ngủi khi các tầng lật lần lượt." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Đếm ngược thì bit nào đổi?",
      p(
        "Đồng hồ bấm giờ đếm ngược đọc: 15, 14, 13, 12… Mỗi giây con số <strong>giảm 1</strong>. Ở bài trước, ta đã nối các flip-flop (FF) T để đếm <em>lên</em> 0, 1, 2, 3… Bây giờ câu hỏi là: <strong>phải sửa mạch thế nào để nó đếm xuống?</strong>",
      ),
      p("Hãy làm phép trừ 1 trên số nhị phân và xem bit nào thay đổi. Ví dụ 1000 (8) trừ 1 thành 0111 (7):"),
      borrowTable(),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Bit thấp nhất Q0 <strong>luôn đảo</strong> sau mỗi lần trừ 1 (giống khi đếm lên)." }),
        el("li", { html: "Bit Q1 chỉ đảo khi Q0 phải <strong>“mượn”</strong>, tức là khi Q0 đi từ <strong>0 lên 1</strong> (0 − 1 không được nên mượn và thành 1)." }),
        el("li", { html: "Tương tự, Q2 đảo khi Q1 vừa đi từ 0 lên 1, và cứ thế lên các bit cao hơn." }),
      ]),
      p(
        "Hãy so sánh với đếm lên: khi đếm lên, bit cao đảo lúc bit thấp đi từ <strong>1 xuống 0</strong> (“nhớ 1”). Khi đếm xuống, bit cao đảo lúc bit thấp đi từ <strong>0 lên 1</strong> (“mượn”). Tức là tầng sau cần một <em>cạnh khác</em> của tín hiệu tầng trước.",
      ),
      p(
        "Nhưng FF T cạnh xuống chỉ “nhìn thấy” cạnh xuống. Làm sao cho nó thấy một cạnh <em>lên</em> của Q0? Mẹo: đưa vào nó <strong>" + ov("Q0") + "</strong> (đọc là “Q0 gạch”, bù của Q0, luôn ngược với Q0). Khi Q0 đi lên thì " + ov("Q0") + " đi xuống, đúng cạnh mà FF cạnh xuống chờ.",
      ),
      exampleCard("Ví dụ minh hoạ 1: trừ 1 từ 0110 (6) và xem bit nào phải đổi", {
        given: "Số nhị phân Q3Q2Q1Q0 = <span class='mono'>0110</span>. Dùng quy tắc “bit cao đảo khi bit thấp đi từ 0 lên 1” để tìm số sau khi trừ 1.",
        steps: [
          ["Q0 = 0 luôn đảo: Q0 đi 0 → 1.", "Bit thấp nhất đảo sau mỗi lần trừ 1, không cần điều kiện."],
          ["Q0 vừa đi 0 → 1 (đã mượn) nên Q1 đảo: Q1 đi 1 → 0.", "Quy tắc mượn: bit kế bên trái đảo đúng khi bit bên phải đi từ 0 lên 1."],
          ["Q1 đi 1 → 0 (đi xuống, không phải đi lên) nên Q2 giữ nguyên = 1, và Q3 cũng giữ nguyên = 0.", "Không có bit nào đi lên ở Q1, nên không có mượn tiếp; chuỗi dừng."],
          ["Với FF cạnh xuống, tầng 2 nhận " + ov("Q1") + ": Q1 đi xuống thì " + ov("Q1") + " đi lên, FF cạnh xuống không phản ứng.", "Đây chính là mẹo dùng " + ov("Q") + " ở trên, áp dụng cho bước trước."],
        ],
        result: "Q3Q2Q1Q0 = <span class='mono'>0101</span>; chỉ Q0 và Q1 đổi.",
        check: "Đổi sang thập phân: 0110 = 6, 0101 = 5, và 6 − 1 = 5 ✔.",
        mistake: "Cho rằng Q1 giữ nguyên vì “chỉ bit thấp nhất đổi” sẽ ra 0111 (7), sai: Q0 đi 0 → 1 nghĩa là đã mượn từ Q1.",
      }),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Chỗ phép ví von khác thực tế: " }),
        el("span", {
          html: "đồng hồ đếm ngược chỉ là hình ảnh để nghĩ về chiều giảm. Trong mạch, “đếm xuống” không có động cơ hay bộ đảo chiều nào cả: chỉ có <strong>dây nối khác đi</strong> giữa các tầng.",
        }),
      ]),
      p("<span class='small text-2'>Tóm ý: đếm xuống nghĩa là tầng sau lật khi tầng trước <em>đi lên</em>; ta thu được cạnh xuống đó bằng cách lấy tín hiệu " + ov("Q") + ".</span>"),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Mạch đếm xuống và quy tắc nối tầng",
      el("h3", { text: "Chỉ đổi dây nối giữa các tầng" }),
      p(
        "<strong>Mạch đếm xuống (down counter)</strong> là mạch đếm mà mỗi xung CK làm số đếm <em>giảm 1</em>. <strong>Mạch đếm lên (up counter)</strong> là mạch đã học ở bài trước, mỗi xung làm số đếm tăng 1. Hai sơ đồ dưới đây giống nhau gần hết, chỉ khác các dây nối giữa tầng:",
      ),
      diagramCard("Đếm lên: " + Qi + " → " + CKi1, { n: 4, edge: "falling", link: "Q", values: [0, 0, 0, 0] }),
      diagramCard("Đếm xuống: " + QiBar + " → " + CKi1, { n: 4, edge: "falling", link: "Qbar", values: [1, 1, 1, 1] }),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Mọi ngõ T = 1, nên mỗi FF lật (đảo Q) ở <em>mọi</em> cạnh tích cực xuất hiện ở ngõ CK của nó. " + ov("PRE") + " và " + ov("CLR") + " để ở mức 1 (không tác động, đã học ở bài 48)." }),
        el("li", { html: "Xung CK bên ngoài chỉ vào FF0 (LSB). Ở sơ đồ đếm xuống: " + ov("Q0") + " → CK1, " + ov("Q1") + " → CK2, " + ov("Q2") + " → CK3. Vòng tròn nhỏ ở chân CK cho biết FF kích ở <strong>cạnh xuống</strong>." }),
        el("li", { html: "Ngõ ra vẫn đọc là <strong>Q3Q2Q1Q0</strong>. Ta <em>không</em> đọc " + ov("Q") + " làm kết quả; " + ov("Q") + " chỉ dùng làm tín hiệu nối sang tầng sau." }),
      ]),
      el("h3", { text: "Trình tự đếm" }),
      p(
        "Bắt đầu từ 1111 (15), mạch cho trình tự <span class='mono'>15, 14, 13, …, 1, 0</span> rồi từ 0 trừ 1 thì <em>quay vòng</em> về 15. Đây là phép “mượn” tràn: 0000 − 1 thành 1111. Mạch 4 bit vẫn có 16 trạng thái.",
      ),
      downWave(),
      p("<span class='small text-3'>Giản đồ trên vẽ gọn: coi các FF đổi cùng lúc tại mỗi cạnh xuống của CK. Thực tế các tầng lật <em>nối đuôi nhau</em> (xem phần trạng thái trung gian ở dưới). Muốn đưa mạch về 1111 để bắt đầu thì dùng " + ov("PRE") + "; đưa về 0000 thì dùng " + ov("CLR") + ".</span>"),
      exampleCard("Ví dụ minh hoạ 2: mạch đếm xuống 2 bit, một vòng đủ 4 trạng thái", {
        given: "Mạch 2 bit (FF0, FF1) cạnh xuống, nối " + ov("Q0") + " → CK1, đang ở Q1Q0 = <span class='mono'>11</span>. Theo dõi 4 xung CK liên tiếp.",
        steps: [
          ["Xung 1: FF0 nhận CK nên Q0 đi 1 → 0. " + ov("Q0") + " đi 0 → 1 (cạnh lên) nên FF1 không lật. Trạng thái <span class='mono'>10</span> (2).", "FF cạnh xuống chỉ phản ứng với cạnh xuống ở CK1."],
          ["Xung 2: Q0 đi 0 → 1, " + ov("Q0") + " đi 1 → 0 (cạnh xuống) nên FF1 lật: Q1 đi 1 → 0. Trạng thái <span class='mono'>01</span> (1).", "Có cạnh xuống ở CK1, FF1 (T = 1) đảo Q."],
          ["Xung 3: Q0 đi 1 → 0, " + ov("Q0") + " đi lên nên FF1 không lật. Trạng thái <span class='mono'>00</span> (0).", "Giống xung 1: Q0 đi xuống thì không mượn."],
          ["Xung 4: Q0 đi 0 → 1, " + ov("Q0") + " đi xuống nên FF1 lật: Q1 đi 0 → 1. Trạng thái <span class='mono'>11</span> (3): quay vòng.", "0 − 1 không đủ nên “mượn” tràn, về giá trị lớn nhất."],
        ],
        result: "Chuỗi 11 → 10 → 01 → 00 → 11, tức 3 → 2 → 1 → 0 → 3.",
        check: "Mỗi bước trừ 1 theo thập phân (3, 2, 1, 0), riêng 0 − 1 quay vòng về 3 ✔; FF1 lật ở xung 2 và 4, đúng lúc Q0 đi lên.",
        mistake: "Cho FF1 lật ở xung 1 và 3 (lúc Q0 đi xuống) là chuỗi của mạch đếm lên 00 → 01 → 10 → 11, không phải đếm xuống.",
      }),
      el("h3", { text: "Quy tắc gốc và bảng 4 quy tắc" }),
      p("Mấu chốt chỉ có một câu. Hãy học thuộc câu này, bảng bên dưới chỉ là hệ quả của nó:"),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", lineHeight: "1.8" } }, [
        el("div", { html: "<strong>Đếm lên</strong> ⇔ tầng sau phải lật khi " + Qi + " đi <strong>1 → 0</strong>." }),
        el("div", { html: "<strong>Đếm xuống</strong> ⇔ tầng sau phải lật khi " + Qi + " đi <strong>0 → 1</strong>." }),
        el("div", { class: "small text-2", style: { marginTop: "4px" }, html: "Sau đó chọn " + Qi + " hay " + QiBar + " sao cho cạnh cần có <em>trùng với loại cạnh mà FF kích</em>." }),
      ]),
      p("Ví dụ với FF kích cạnh <strong>lên</strong> và muốn đếm lên: cần tầng sau lật khi " + Qi + " đi 1 → 0. Khi đó " + QiBar + " đi 0 → 1, là cạnh lên, đúng loại FF cần. Vậy nối " + QiBar + ". Làm tương tự cho cả bốn trường hợp:"),
      ruleTable().node,
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Kết luận: " }),
        el("span", { html: "ở mạch không đồng bộ, <strong>chiều đếm phụ thuộc vào hai thứ cùng lúc</strong>: loại cạnh tích cực của FF và việc nối " + Qi + " hay " + QiBar + ". Đổi một trong hai là đổi chiều; đổi cả hai thì chiều đếm giữ nguyên." }),
      ]),
      exampleCard("Ví dụ minh hoạ 3: cùng trạng thái 0010, bốn cách nối cho hai chiều đếm", {
        given: "Mạch 4 bit đang ở Q3Q2Q1Q0 = <span class='mono'>0010</span> (2). Với mỗi hàng của bảng 4 quy tắc, tìm trạng thái sau một xung CK: (a) FF cạnh xuống nối " + QiBar + ", (b) FF cạnh lên nối " + Qi + ", (c) FF cạnh xuống nối " + Qi + ", (d) FF cạnh lên nối " + QiBar + ".",
        steps: [
          ["(c) và (d): Q0 đi 0 → 1. Với (c), tín hiệu nối là Q0 vừa đi lên, FF cạnh xuống không lật. Với (d), " + ov("Q0") + " đi xuống, FF cạnh lên không lật. Cả hai dừng ở <span class='mono'>0011</span> (3).", "FF chỉ lật khi cạnh ở CK đúng loại; cả hai trường hợp này sai loại."],
          ["(a): Q0 đi 0 → 1 nên " + ov("Q0") + " đi 1 → 0, là cạnh xuống nên FF1 lật: Q1 đi 1 → 0. " + ov("Q1") + " đi lên nên FF2 không lật. Dừng ở <span class='mono'>0001</span> (1).", "FF cạnh xuống gặp cạnh xuống ở CK1. Q1 đi xuống làm " + ov("Q1") + " đi lên nên chuỗi dừng."],
          ["(b): Q0 đi 0 → 1 là cạnh lên đúng loại, nên FF1 lật: Q1 đi 1 → 0. Q1 đi xuống, FF2 (cạnh lên) không lật. Dừng ở <span class='mono'>0001</span> (1).", "FF cạnh lên gặp cạnh lên ở CK1."],
        ],
        result: "(a) và (b) cho 0010 → 0001 (đếm xuống, mượn từ Q1); (c) và (d) cho 0010 → 0011 (đếm lên).",
        check: "Theo bảng 4 quy tắc: (a) và (b) nằm cột “Đếm xuống”, (c) và (d) nằm cột “Đếm lên”; thập phân 2 − 1 = 1 và 2 + 1 = 3 ✔. Ở (a) và (b), mạch còn ghé qua trạng thái trung gian 0011 trước khi về 0001.",
        mistake: "Cho rằng “nối " + ov("Q") + " luôn là đếm xuống”: hàng (d) nối " + ov("Q") + " nhưng vì FF kích cạnh lên nên lại đếm lên.",
      }),
      p("<span class='small text-2'>Tóm ý: quy tắc gốc là “lên ⇔ lật khi Qi đi 1→0; xuống ⇔ lật khi Qi đi 0→1”. Bảng 4 ô chỉ cho biết cách nối Q hay Q̄ để cạnh đó khớp với loại cạnh của FF.</span>"),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("h3", { text: "Ví dụ 1: 4 xung đầu, trạng thái đầu 1111 (15)", style: { marginTop: 0 } }),
        p("Mạch đếm xuống 4 bit, FF T cạnh xuống, nối " + ov("Q0") + " → CK1, " + ov("Q1") + " → CK2, " + ov("Q2") + " → CK3. Nhắc lại: FF<sub>i</sub> chỉ lật khi ngõ CK của nó có <em>cạnh xuống</em>, tức khi " + QiBar + " của tầng trước đi xuống, tức khi " + Qi + " của tầng trước đi <em>lên</em>."),
        example1Table(),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Vì sao hợp lệ:</strong> FF0 nhận thẳng xung CK nên lật ở mọi xung. Tầng sau chỉ lật khi tầng trước vừa đi 0 → 1. Nếu tầng trước đi 1 → 0 thì " + QiBar + " đi lên, FF cạnh xuống không phản ứng và chuỗi gợn dừng lại." }),
      ]),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 2: quay vòng từ 0000", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "Đầu vào: trạng thái 0000, một xung CK." }),
          el("li", { html: "Q0 đi 0 → 1 (cạnh lên) nên " + ov("Q0") + " đi xuống, kích FF1: Q1 đi 0 → 1." }),
          el("li", { html: "Q1 vừa đi lên nên " + ov("Q1") + " đi xuống, kích FF2: Q2 đi 0 → 1. Tương tự Q2 kích FF3: Q3 đi 0 → 1." }),
          el("li", { html: "Kết quả: <strong>1111 (15)</strong>. Cả 4 FF đều lật vì mỗi Q đều đi 0 → 1." }),
          el("li", { html: "Thêm 2 xung nữa: 15 → 14 → 13, tức <strong>1101</strong>. Chuỗi 0 → 15 → 14 → 13 đúng là đếm xuống có quay vòng." }),
        ]),
      ]),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 3: chọn cách nối cho FF cạnh lên", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "Đề bài: FF T kích <strong>cạnh lên</strong>, muốn đếm <strong>lên</strong>. Nối " + Qi + " hay " + QiBar + " vào " + CKi1 + "?" }),
          el("li", { html: "Đếm lên: tầng sau phải lật khi " + Qi + " đi 1 → 0." }),
          el("li", { html: "Lúc đó " + QiBar + " đi 0 → 1, là cạnh <em>lên</em>, trùng với loại cạnh của FF." }),
          el("li", { html: "Vậy nối <strong>" + QiBar + " → " + CKi1 + "</strong>. (Nếu nối " + Qi + ", FF chỉ lật khi " + Qi + " đi lên, tức là lúc mượn: mạch sẽ đếm xuống.)" }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Tự thử:</strong> FF cạnh lên, nối " + Qi + " → " + CKi1 + ". Mạch đếm lên hay đếm xuống? Dự đoán rồi mở đáp án." }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Đếm <strong>xuống</strong>: FF cạnh lên lật khi " + Qi + " đi 0 → 1, đúng điều kiện “mượn” của đếm xuống." }),
        ]),
      ]),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 4: các tầng lật nối đuôi nhau (0100 → 0011)", style: { marginTop: 0 } }),
        el("p", { html: "Mạch đếm xuống 4 bit đang ở 0100 (4). Một cạnh xuống của CK đến:" }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "FF0 lật trước: Q0 đi 0 → 1. Mạch tạm thời ở <strong>0101</strong>." }),
          el("li", { html: "Q0 đi lên nên " + ov("Q0") + " đi xuống, FF1 lật: Q1 đi 0 → 1. Mạch tạm ở <strong>0111</strong>." }),
          el("li", { html: "Q1 đi lên nên FF2 lật: Q2 đi 1 → 0. Mạch ổn định ở <strong>0011 (3)</strong>." }),
          el("li", { html: "Q2 đi xuống nên " + ov("Q2") + " đi <em>lên</em>, FF3 không phản ứng. Chuỗi gợn dừng." }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "Kết quả cuối đúng (4 − 1 = 3), nhưng trên đường tới đó mạch ghé qua 0101 và 0111. Đây là <strong>trạng thái trung gian</strong> (còn gọi là trạng thái quá độ): trạng thái ngắn ngủi xuất hiện vì các tầng lật lần lượt chứ không đồng thời." }),
      ]),
      el("h3", { text: "Lỗi thường gặp" }),
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-peach" }, [
          el("h4", { text: "❶ Đọc " + "Q̄ ở ngõ ra", style: { marginTop: 0 } }),
          el("p", { html: "Đổi chiều đếm <strong>không</strong> có nghĩa là đọc " + ov("Q") + " làm kết quả. Ta vẫn đọc Q3Q2Q1Q0; chỉ có dây nối <em>giữa các tầng</em> thay đổi." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h4", { text: "❷ Nhớ máy móc “Q̄ = đếm xuống”", style: { marginTop: 0 } }),
          el("p", { html: "Điều đó chỉ đúng với FF kích cạnh <strong>xuống</strong>. Với FF kích cạnh lên thì nối " + QiBar + " lại là đếm <em>lên</em>. Luôn quay về câu gốc: tầng sau cần lật khi " + Qi + " đi 1 → 0 hay 0 → 1?" }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h4", { text: "❸ Quên các trạng thái trung gian", style: { marginTop: 0 } }),
          el("p", { html: "Nếu gắn mạch giải mã vào ngõ ra của mạch đếm không đồng bộ, nó có thể “thấy” 0101 hay 0111 trong thoáng chốc và tạo ra xung nhiễu. Khi phân tích, luôn xét cả đường đi của chuỗi gợn." }),
        ]),
      ]),
      realWorldCard(),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Thực hành: đoán chiều đếm",
      p("Mạch dưới đây có hai công tắc: <strong>loại cạnh kích của FF</strong> (↓ hoặc ↑) và <strong>tín hiệu nối vào CK tầng sau</strong> (Q hoặc Q̄). Mỗi cấu hình cho một chiều đếm."),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Chọn cấu hình bằng hai công tắc, và <strong>đoán</strong> mạch đếm lên hay xuống (dùng bảng 4 quy tắc, ô đang dùng được tô sáng)." }),
        el("li", { html: "Bấm “Xung CK” hoặc “Chạy 8 xung”. Quan sát chuỗi gợn: các FF đang lật được tô vàng, từ trái sang phải." }),
        el("li", { html: "Xem lời kiểm tra dự đoán, dạng sóng và các trạng thái trung gian ở bên dưới." }),
      ]),
      downLab(),
      p("<span class='small text-2'>Tóm ý: đổi một công tắc là đổi chiều; đổi cả hai thì chiều giữ nguyên. Hãy thử cả bốn cấu hình.</span>"),
    ),
  );

  // ===== 6. Quiz =====
  container.appendChild(
    quizSection("ripple-down-counter", [
      {
        prompt: "Mạch đếm xuống KĐB dùng FF T kích <strong>cạnh xuống</strong>. Nối tín hiệu nào vào " + CKi1 + "?",
        options: [{ label: Qi }, { label: QiBar }, { label: "CK (xung ngoài)" }, { label: "Mức 1" }],
        answer: 1,
        hint: "Tầng sau cần lật khi " + Qi + " đi từ 0 lên 1. FF cạnh xuống cần thấy một cạnh xuống.",
        explanation: "Cần lật khi " + Qi + " đi 0 → 1. Lúc đó " + QiBar + " đi 1 → 0, là cạnh xuống đúng loại FF cần. Vậy nối " + QiBar + " → " + CKi1 + ".",
      },
      {
        prompt: "Mạch đếm KĐB <strong>lên</strong> dùng FF T kích <strong>cạnh lên</strong>. Nối tín hiệu nào vào " + CKi1 + "?",
        options: [{ label: Qi }, { label: QiBar }],
        answer: 1,
        hint: "Đếm lên: tầng sau lật khi " + Qi + " đi 1 → 0. Khi đó " + QiBar + " đi theo hướng nào?",
        explanation: "Khi " + Qi + " đi 1 → 0 thì " + QiBar + " đi 0 → 1, là cạnh lên, trùng với loại cạnh của FF. Vậy nối " + QiBar + ".",
      },
      {
        prompt: "Mạch đếm KĐB <strong>xuống</strong> dùng FF T kích <strong>cạnh lên</strong>. Nối tín hiệu nào vào " + CKi1 + "?",
        options: [{ label: Qi }, { label: QiBar }],
        answer: 0,
        hint: "Đếm xuống: tầng sau lật khi " + Qi + " đi 0 → 1. FF cạnh lên đang chờ cạnh nào?",
        explanation: "FF cạnh lên chờ cạnh lên. Cần lật khi " + Qi + " đi 0 → 1, đó chính là cạnh lên của " + Qi + ", nên nối thẳng " + Qi + ".",
      },
      {
        prompt: "Mạch đếm xuống 4 bit đang ở 0000. Sau 3 xung, trạng thái Q3Q2Q1Q0 là?",
        options: [{ label: "0011" }, { label: "1101" }, { label: "1100" }, { label: "0001" }],
        answer: 1,
        hint: "Trừ 1 từ 0000 thì quay vòng về đâu?",
        explanation: "0 → 15 → 14 → 13, tức 1111 → 1110 → 1101. Sau 3 xung là 1101 (13).",
      },
      {
        prompt: "Đúng hay sai: “Ở mạch KĐB, chiều đếm phụ thuộc vào loại cạnh tích cực của FF.”",
        options: [{ label: "Đúng" }, { label: "Sai" }],
        answer: 0,
        hint: "Giữ nguyên cách nối Q, rồi đổi FF từ cạnh xuống sang cạnh lên thì sao?",
        explanation: "Đúng. Cùng cách nối " + Qi + ", FF cạnh xuống đếm lên còn FF cạnh lên đếm xuống. Chiều đếm do <em>cặp</em> (loại cạnh, nối Q hay Q̄) quyết định.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (dễ)",
        "Mạch đếm xuống 4 bit, trạng thái đầu 1111. Viết trạng thái Q3Q2Q1Q0 sau mỗi xung trong 6 xung đầu.",
        ["Mỗi xung trừ 1. Bắt đầu 15, 14, 13…", "Đổi từng số thập phân sang nhị phân 4 bit."],
        "<span class='mono'>1110, 1101, 1100, 1011, 1010, 1001</span> (14, 13, 12, 11, 10, 9).",
      ),
      exercise(
        "Bài 2 (vừa)",
        "Vẽ sơ đồ mạch đếm KĐB <strong>lên</strong> 4 bit dùng FF T <strong>kích cạnh lên</strong>, rồi giải thích hoạt động bằng dạng sóng.",
        [
          "Đếm lên: tầng sau phải lật khi " + Qi + " đi 1 → 0.",
          "Cạnh nào của " + QiBar + " tương ứng với lúc " + Qi + " đi 1 → 0, và nó có phải cạnh lên không?",
        ],
        "Xung CK vào CK0; nối " + ov("Q0") + " → CK1, " + ov("Q1") + " → CK2, " + ov("Q2") + " → CK3; mọi T = 1. Khi Q0 đi 1 → 0 thì " + ov("Q0") + " đi 0 → 1: cạnh lên làm FF1 lật, và tương tự cho các tầng sau. Trình tự vẫn là 0, 1, …, 15 như mạch cạnh xuống, chỉ khác là mỗi FF đổi trạng thái ở <em>cạnh lên</em> của tín hiệu ở ngõ CK của nó.",
      ),
      exercise(
        "Bài 3 (vừa)",
        "Mạch đếm xuống (FF cạnh xuống, nối " + QiBar + " → " + CKi1 + ") đang ở 1000. Liệt kê các trạng thái trung gian xuất hiện sau một cạnh CK cho tới khi ổn định.",
        [
          "Q0 lật trước. Hỏi: Q0 đi 0 → 1 hay 1 → 0, và FF1 có lật không?",
          "Cứ lần theo từng tầng, dừng khi tín hiệu nối vào tầng sau đi lên.",
        ],
        "<span class='mono'>1000 → 1001 → 1011 → 1111 → 0111</span>. Q0, Q1, Q2 lần lượt đi 0 → 1 nên kích tầng sau; Q3 đi 1 → 0 và là tầng cuối. Ổn định ở 0111 (7); các trạng thái 1001, 1011, 1111 chỉ tồn tại thoáng qua.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Tại sao chỉ cần đổi Q thành " + ov("Q") + " ở các dây nối giữa tầng là mạch đổi chiều đếm?",
        [
          "Khi đếm lên, bit cao đổi lúc bit thấp “tràn” 1 → 0. Khi đếm xuống, bit cao đổi lúc bit thấp “mượn” 0 → 1.",
          "Quan hệ giữa cạnh của " + ov("Q") + " và cạnh của Q là gì?",
        ],
        "Tầng sau phải lật vào những thời điểm khác nhau tùy chiều đếm: lúc " + Qi + " đi 1 → 0 (lên) hay 0 → 1 (xuống). " + QiBar + " luôn ngược với " + Qi + ", nên cạnh xuống của " + QiBar + " rơi đúng lúc " + Qi + " đi lên. FF cạnh xuống nhìn vào " + QiBar + " sẽ lật đúng lúc cần “mượn”, nên mạch đếm xuống mà không cần thêm linh kiện nào.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Đếm xuống KĐB với FF cạnh xuống: nối <strong>" + QiBar + " → " + CKi1 + "</strong>. Ngõ ra vẫn đọc là Q3Q2Q1Q0.",
        "Quy tắc gốc: đếm lên ⇔ tầng sau lật khi " + Qi + " đi 1 → 0; đếm xuống ⇔ tầng sau lật khi " + Qi + " đi 0 → 1. Chọn Q hay " + ov("Q") + " để cạnh đó khớp loại cạnh của FF (bảng 4 quy tắc).",
        "Chiều đếm do loại cạnh <em>và</em> cách nối Q hay " + ov("Q") + " quyết định; đổi một trong hai là đổi chiều.",
        "Các tầng lật nối đuôi nhau nên xuất hiện <strong>trạng thái trung gian</strong>; đừng bỏ qua chúng khi gắn mạch khác vào ngõ ra.",
        "Ứng dụng: bộ hẹn giờ đếm ngược. Bài tiếp theo: muốn mạch chỉ đếm 10 trạng thái (0 đến 9) thay vì 16 thì làm thế nào?",
      ]),
    ),
  );
}

// ============================================================================
// Static pieces
// ============================================================================

// 1000 -> 0111: show which bits go up / down.
function borrowTable() {
  const before = [1, 0, 0, 0], after = [0, 1, 1, 1]; // Q3 Q2 Q1 Q0
  const names = ["Q3", "Q2", "Q1", "Q0"];
  const cell = (t, extra = {}) => el("td", { class: "mono", style: { textAlign: "center", ...extra }, html: t });
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, [el("th", { text: "" }), ...names.map((n) => el("th", { text: n }))])]),
      el("tbody", {}, [
        el("tr", {}, [el("th", { text: "Trước (8)" }), ...before.map((b) => cell(String(b)))]),
        el("tr", {}, [el("th", { text: "Sau (7)" }), ...after.map((b) => cell(String(b)))]),
        el("tr", {}, [
          el("th", { text: "Bit đã" }),
          ...before.map((b, i) => {
            const up = after[i] > b;
            return cell(up ? "đi lên ↑" : "đi xuống ↓", { background: up ? COLORS.logic1Bg : COLORS.logic0Bg, fontSize: "13px" });
          }),
        ]),
      ]),
    ]),
    el("div", { class: "small text-3", style: { textAlign: "center", marginTop: "6px" }, html: "Q0, Q1, Q2 lần lượt đi <strong>lên</strong> (mượn), và Q3 là bit cuối cùng nhận “mượn” nên đi xuống." }),
  ]);
}

// Card holding a chain diagram; wide diagrams scroll inside the card on phones.
function diagramCard(title, cfg) {
  return el("div", { class: "card", style: { padding: "12px", marginBottom: "8px" } }, [
    el("div", { style: { fontWeight: "700", marginBottom: "4px" }, html: title }),
    el("div", { style: { overflowX: "auto", maxWidth: "100%" } }, [ffChainSVG(cfg)]),
  ]);
}

// Textbook-style 2x2 rule table. Returns { node, setHighlight(edge, link) } so the lab can light up the active cell.
//   rows: FF edge (falling / rising); columns: up / down; cell text: what to wire into CK(i+1).
function ruleTable() {
  const wire = { falling: { up: "Q", down: "Qbar" }, rising: { up: "Qbar", down: "Q" } };
  const label = (w) => (w === "Q" ? Qi : QiBar) + " → " + CKi1;
  const cells = {};
  const td = (edge, dir) => {
    const c = el("td", { class: "mono", style: { textAlign: "center", padding: "8px 12px" }, html: label(wire[edge][dir]) });
    cells[`${edge}-${wire[edge][dir]}`] = c;
    return c;
  };
  const node = el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, [el("th", { text: "Loại cạnh của FF" }), el("th", { text: "Đếm lên" }), el("th", { text: "Đếm xuống" })])]),
      el("tbody", {}, [
        el("tr", {}, [el("th", { html: "Cạnh xuống ↓" }), td("falling", "up"), td("falling", "down")]),
        el("tr", {}, [el("th", { html: "Cạnh lên ↑" }), td("rising", "up"), td("rising", "down")]),
      ]),
    ]),
  ]);
  const setHighlight = (edge, link) => {
    for (const [k, c] of Object.entries(cells)) {
      const on = k === `${edge}-${link}`;
      c.style.background = on ? COLORS.mint : "";
      c.style.outline = on ? `3px solid ${COLORS.mintDeep}` : "";
      c.style.outlineOffset = on ? "-3px" : "";
      c.style.fontWeight = on ? "700" : "400";
    }
  };
  return { node, setHighlight };
}

// Timing diagram of the 4-bit down counter, starting at 1111, falling-edge FFs, 6 pulses.
function downWave() {
  const n = 4, pulses = 6;
  const hist = [];
  let s = 15;
  for (let k = 0; k < pulses; k++) {
    s = rippleStep(s, n, { edge: "falling", link: "Qbar" }).next;
    hist.push(s);
  }
  const bit = (v, i) => (v >> i) & 1;
  const signals = [{ name: "CK", kind: "clock", values: hist.map(() => 1) }];
  for (let i = 0; i < n; i++) {
    signals.push({ name: `Q${i}`, kind: "bit", role: "output", initial: bit(15, i), values: hist.map((v) => bit(v, i)) });
  }
  return el("div", { class: "card" }, [
    el("div", { class: "small text-2", style: { marginBottom: "4px" }, text: "Đếm xuống từ 1111, 6 xung CK đầu (FF kích cạnh xuống)." }),
    timingDiagram({ signals, steps: pulses, mode: "period", edge: "falling", width: 560, showValues: true, labels: hist.map((_, k) => String(k + 1)) }),
    el("div", { class: "small mono text-2", style: { marginTop: "4px" }, text: "Q3Q2Q1Q0: " + ["1111", ...hist.map((v) => stateStr(v, n))].join(" → ") }),
  ]);
}

// Ví dụ 1 table, computed by the simulator so it always matches the circuit.
function example1Table() {
  const n = 4;
  const rows = [];
  let s = 15;
  rows.push(["0 (ban đầu)", "—", s]);
  const bits = (v) => [0, 1, 2, 3].map((i) => (v >> i) & 1);
  for (let k = 1; k <= 4; k++) {
    const r = rippleStep(s, n, { edge: "falling", link: "Qbar" });
    const a = bits(s), b = bits(r.next);
    const parts = r.toggled.map((i) => `Q${i} ${a[i]}→${b[i]}`);
    const last = r.toggled[r.toggled.length - 1];
    const stop = last < n - 1
      ? (b[last] === 1 ? "" : ` (${"Q̄" + last} đi lên nên dừng)`)
      : "";
    rows.push([String(k), "FF" + r.toggled.join(", FF") + ": " + parts.join(" ⇒ ") + stop, r.next]);
    s = r.next;
  }
  const th = (t) => el("th", { text: t });
  return el("div", { class: "card", style: { overflowX: "auto", background: COLORS.surface } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "13px" } }, [
      el("thead", {}, [el("tr", {}, [th("Sau xung"), th("Các FF lật"), th("Q3Q2Q1Q0"), th("TP")])]),
      el("tbody", {}, rows.map(([k, what, v]) => el("tr", {}, [
        el("td", { class: "mono", style: { textAlign: "center" }, text: k }),
        el("td", { class: "small", text: what }),
        el("td", { class: "mono", style: { textAlign: "center", fontWeight: "700" }, text: stateStr(v, n) }),
        el("td", { class: "mono", style: { textAlign: "center" }, text: String(v) }),
      ]))),
    ]),
  ]);
}

// Real-world example card (required by the lesson conventions).
function realWorldCard() {
  return el("div", { class: "card card-soft-mint", style: { padding: "14px", marginTop: "12px" } }, [
    el("h3", { text: "Ví dụ thực tế: bộ hẹn giờ đếm ngược", style: { marginTop: 0 } }),
    el("p", { html: "Lò vi sóng, máy giặt, đồng hồ bấm giờ đếm ngược đều cần một bộ đếm mà con số <strong>giảm dần</strong> tới 0. Bên trong, ý tưởng là: nạp thời gian đã đặt vào mạch đếm xuống, mỗi giây trừ 1, khi về 0000 thì phát tín hiệu “hết giờ” (tắt lò, kêu bíp)." }),
    el("p", { html: "Nếu chỉ có mạch đếm lên, ta phải so sánh liên tục với con số đặt trước, thêm mạch so sánh. Với mạch đếm xuống thì chỉ cần phát hiện trạng thái 0000, và dây nối chỉ khác bộ đếm lên ở chỗ lấy " + QiBar + " thay cho " + Qi + "." }),
    el("p", { class: "small text-2", html: "Lưu ý: sản phẩm thật thường dùng mạch đếm đồng bộ hoặc vi điều khiển (học ở các bài sau); mạch gợn trong bài này chỉ là bản đơn giản nhất của cùng ý tưởng." }),
    el("p", { style: { marginBottom: 0 }, html: "<strong>Hãy thử:</strong> hẹn giờ 9 giây nghĩa là nạp 1001 rồi đếm xuống. Ở phòng thí nghiệm bên dưới, bấm “Đặt 1001 (9)” rồi bấm xung. Cần bao nhiêu xung để về 0000?" }),
  ]);
}

// Interactive "Đoán chiều đếm": counterLab + direction prediction + highlighted rule table.
function downLab() {
  const N = 4;
  const rules = ruleTable();
  const feedback = el("div", { class: "small", style: { minHeight: "1.4em", marginTop: "6px" } });
  const status = el("div", { class: "small text-2", style: { marginTop: "4px" } });
  let guess = null; // "up" | "down" | null
  let lastEdge = "falling", lastLink = "Qbar"; // cấu hình ban đầu của lab

  const dirText = (d) => (d === "up" ? "đếm lên" : "đếm xuống");
  const guessBtns = {};
  const paintGuess = () => {
    for (const [k, b] of Object.entries(guessBtns)) {
      b.className = `btn btn-sm ${guess === k ? "btn-primary" : "btn-outline"}`;
    }
  };
  for (const [k, t] of [["up", "Tôi đoán: đếm lên"], ["down", "Tôi đoán: đếm xuống"]]) {
    guessBtns[k] = el("button", {
      class: "btn btn-outline btn-sm", text: t,
      onclick: () => { guess = k; feedback.textContent = "Đã ghi dự đoán. Bấm xung CK để kiểm tra."; feedback.style.color = COLORS.text2; paintGuess(); },
    });
  }

  const lab = counterLab({
    n: N, initial: 15, edge: "falling", link: "Qbar", edgeSwitch: true, linkSwitch: true,
    runPulses: 8, autoRun: false, prediction: false, showTransients: true,
    title: "FF0 nằm bên trái. Q3Q2Q1Q0 đọc từ phải sang trái. Reset đưa mạch về 1111 (trong mạch thật, dùng PRE̅).",
    onChange: (st) => {
      rules.setHighlight(st.edge, st.link);
      status.textContent = "";
      // Chỉ xóa dự đoán khi đổi cấu hình mạch (loại cạnh / cách nối), không xóa khi chỉ đổi trạng thái.
      if (st.edge !== lastEdge || st.link !== lastLink) {
        lastEdge = st.edge; lastLink = st.link;
        guess = null; paintGuess(); feedback.textContent = "";
      }
    },
    onStep: ({ before, after }) => {
      const mod = 1 << N;
      const dir = ((after - before + mod) % mod) === 1 ? "up" : "down";
      status.innerHTML = `Mạch này đang <strong>${dirText(dir)}</strong> (${stateStr(before, N)} → ${stateStr(after, N)}).`;
      if (guess) {
        const ok = guess === dir;
        feedback.textContent = ok ? `Đúng! Cấu hình này ${dirText(dir)}.` : `Chưa đúng: bạn đoán ${dirText(guess)}, mạch ${dirText(dir)}. Xem lại ô được tô sáng trong bảng 4 quy tắc.`;
        feedback.style.color = ok ? COLORS.success : COLORS.error;
        guess = null;
        paintGuess();
      }
    },
  });
  const initial = lab.getState();
  rules.setHighlight(initial.edge, initial.link);

  const setBtn = el("button", { class: "btn btn-outline btn-sm", text: "Đặt 1001 (9)", onclick: () => lab.setState(9) });
  return el("div", {}, [
    el("div", { class: "card", style: { padding: "12px", marginBottom: "8px" } }, [
      el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", alignItems: "center" } }, [
        el("strong", { text: "Bước 1:" }), guessBtns.up, guessBtns.down, setBtn,
      ]),
      feedback, status,
    ]),
    lab,
    el("div", { style: { marginTop: "8px" } }, [rules.node]),
  ]);
}

// Worked-example card: Đề -> từng bước (kèm lý do) -> kết quả/kiểm tra/lỗi thường gặp (giấu trong <details>).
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
