// Lesson 65: Mạch đếm theo trình tự tùy ý và sơ đồ trạng thái (C8-L6).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, ov, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { kmapView } from "../utils/kmap-view.js";
import {
  designBoard, buildStateTable, deriveEquations, simulateAll, findLockouts, stateGraphSVG, qNames,
} from "../utils/counter-design.js";
import { qBits } from "../utils/counter-sim.js";

const Qn = "Q<sub>n</sub>";
const Qn1 = "Q<sub>n+1</sub>";
const XOR = "⊕";

export default {
  id: "custom-sequence-counter",
  order: 65,
  title: "Mạch đếm theo trình tự tùy ý và sơ đồ trạng thái",
  subtitle: "Cùng một quy trình thiết kế tạo ra mọi trình tự: số chẵn, đèn chạy, mã Gray…",
  objective:
    "Thiết kế mạch đếm đồng bộ cho một trình tự bất kỳ (không tăng/giảm đều) dùng FF D hoặc FF T; vẽ sơ đồ chuyển trạng thái; phát hiện và sửa hiện tượng khóa bằng cách gán trạng thái kế cho trạng thái không dùng; làm quen ý tưởng máy trạng thái hữu hạn (FSM) như bước tiếp theo.",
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
        el("li", { html: "<strong>giải thích</strong> vì sao quy trình 6 bước ở bài 60 dùng được cho <em>mọi</em> trình tự đếm, không chỉ đếm tăng hoặc giảm;" }),
        el("li", { html: "<strong>vẽ</strong> sơ đồ chuyển trạng thái của một mạch đếm, gồm cả chu trình chính và các trạng thái không dùng;" }),
        el("li", { html: "<strong>thiết kế</strong> mạch đếm cho trình tự tùy ý bằng FF D hoặc FF T;" }),
        el("li", { html: "<strong>phát hiện</strong> mạch bị khóa bằng cách mô phỏng mọi trạng thái, rồi <strong>sửa</strong> bằng cách gán trạng thái kế cho một trạng thái không dùng;" }),
        el("li", { html: "<strong>giải thích</strong> vì sao một trình tự có trạng thái lặp lại không làm trực tiếp được với ít FF." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại quy trình 6 bước (bài 60), trạng thái không dùng và khóa (bài 62), thiết kế bằng FF D (bài 63), bảng kích thích (bài 49), FF T (bài 50) và mã Gray (bài 11).</span>"),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Phần mở rộng ngoài giáo trình: " }),
        el("span", { html: "giáo trình chỉ làm các bài tập trình tự tùy ý mà không dạy riêng cách vẽ sơ đồ chuyển trạng thái hay khái niệm máy trạng thái (FSM). Hai ý đó được thêm vào đây để bạn có cái nhìn tổng quát và chuẩn bị cho các bài sau." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: dải đèn sáng dần rồi tắt dần",
      p("Một dải 3 đèn trang trí được điều khiển bởi ba flip-flop, đèn nào sáng ứng với Q = 1. Mỗi lần có xung CK, dải đèn chuyển sang kiểu sáng kế tiếp theo đúng thứ tự sau (viết Q2Q1Q0 từ trái sang phải):"),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", overflowWrap: "anywhere" }, text: "000 → 001 → 011 → 111 → 110 → 100 → 000 → …" }),
      lampStrip(),
      p("Đây <strong>không</strong> phải đếm nhị phân: sau 001 là 011 (số 3), không phải 010 (số 2). Nhưng vẫn có thể gọi là “đếm”, theo nghĩa mỗi xung CK đưa mạch sang <em>trạng thái kế tiếp</em> trong một danh sách cố định."),
      el("div", { class: "card card-soft-butter", style: { padding: "14px" } }, [
        el("strong", { text: "Câu hỏi: " }),
        el("span", { html: "quy trình 6 bước mà ta đã dùng cho mạch đếm lên và mod M có dùng được cho dải đèn này không? Hãy dự đoán trước: bước nào của quy trình sẽ <em>thay đổi</em>, bước nào giữ nguyên?" }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Dự đoán trước, rồi bấm xem đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Chỉ <strong>bảng trạng thái</strong> thay đổi: cột trạng thái kế sẽ liệt kê đúng thứ tự dải đèn thay vì 0, 1, 2, 3… Các bước còn lại (chọn số FF, tra bảng kích thích, bìa Karnaugh, kiểm tra) giữ nguyên. Vì quy trình chưa bao giờ cần đến việc “số sau lớn hơn số trước 1 đơn vị”." }),
        ]),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Chỗ khác với “đếm” thông thường: " }),
        el("span", { html: "ở đây “đếm” chỉ còn nghĩa là đi theo một danh sách trạng thái đã định, không có ý nghĩa số lượng. Các số 0…7 chỉ là tên gọi của 8 tổ hợp Q2Q1Q0 cho dễ nói." }),
      ]),
      p("<strong>Tóm ý:</strong> mạch đếm tổng quát là mạch đi qua một danh sách trạng thái cố định theo từng xung CK; quy trình thiết kế chỉ cần danh sách đó."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi",
      el("h3", { text: "Mạch đếm tổng quát và trình tự đếm" }),
      defCard("card-soft-mint", "Trình tự đếm tùy ý (arbitrary count sequence)", "danh sách các trạng thái mà mạch đi qua theo từng xung CK, và trạng thái cuối quay về trạng thái đầu. Thứ tự do ta chọn, không nhất thiết tăng dần hay giảm dần."),
      p("Mạch đếm lên mod 8 chỉ là trường hợp riêng với danh sách 0, 1, 2, …, 7. Còn danh sách 0, 2, 4, 6 (số chẵn) hay 0, 1, 3, 7, 6, 4 (dải đèn) cũng là một trình tự đếm."),
      el("h3", { text: "Quy trình 6 bước không đổi" }),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Chọn số FF n sao cho 2<sup>n</sup> ≥ số trạng thái, và chọn loại FF." }),
        el("li", { html: "Viết trình tự đếm." }),
        el("li", { html: "Lập bảng trạng thái: mỗi hàng là một trạng thái hiện tại " + Qn + " và trạng thái kế " + Qn1 + "." }),
        el("li", { html: "Điền cột ngõ vào của FF từ bảng kích thích (FF D: D = " + Qn1 + "; FF T: T = " + Qn + " " + XOR + " " + Qn1 + "). Hàng không dùng ghi X." }),
        el("li", { html: "Vẽ bìa Karnaugh cho từng ngõ vào và rút gọn." }),
        el("li", { html: "Kiểm tra bằng mô phỏng, kể cả các trạng thái không dùng." }),
      ]),
      p("Chỉ bước 2 và 3 phụ thuộc vào trình tự. Các bước còn lại là cơ học."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Một trạng thái chỉ có một trạng thái kế. " }),
        el("span", { html: "Mạch chỉ có CK và Q, không có ngõ vào nào khác, nên trạng thái hiện tại quyết định hoàn toàn trạng thái kế. Vì vậy mỗi trạng thái xuất hiện <strong>đúng một lần</strong> trong trình tự. Danh sách như 0, 1, 2, 1, 0 (trạng thái 1 xuất hiện hai lần, với hai trạng thái kế khác nhau) <em>không</em> thiết kế trực tiếp được; bài tập 4 sẽ giải thích cách xử lý." }),
      ]),

      el("h3", { text: "Sơ đồ chuyển trạng thái" }),
      defCard("card-soft-sky", "Sơ đồ chuyển trạng thái (state diagram)", "hình vẽ trong đó mỗi <strong>nút</strong> (hình tròn) là một trạng thái và mỗi <strong>mũi tên</strong> là một xung CK đưa mạch từ trạng thái này sang trạng thái kế."),
      p("Vì sao nên vẽ? Bảng trạng thái cho ta từng hàng; sơ đồ cho ta <em>cả bức tranh</em>: chu trình chính tạo thành một vòng, và các trạng thái không dùng hiện ra ở bên ngoài. Nhìn vào là biết mạch có bị khóa hay không."),
      p("Quy ước màu trong các sơ đồ của bài này: nút xanh lá là trạng thái trong trình tự; nút xám là trạng thái không dùng; nút và mũi tên đỏ là vòng khóa (mạch vào đó thì không ra được)."),

      el("h3", { text: "Sửa khóa" }),
      p("Khi bìa K chọn giá trị cho các ô X, ta không điều khiển được trạng thái không dùng sẽ đi đâu. Nếu có vòng khóa thì sửa theo ba bước:"),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Chọn <strong>một</strong> trạng thái trong vòng khóa." }),
        el("li", { html: "<strong>Gán</strong> cho nó một trạng thái kế nằm trong chu trình chính (thay các ô X ở hàng đó bằng giá trị thật từ bảng kích thích)." }),
        el("li", { html: "<strong>Rút gọn lại</strong> các bìa K, rồi <strong>mô phỏng lại toàn bộ</strong>. Bìa K mới có thể chọn X ở các hàng khác theo cách khác, nên không được giả định các phần còn lại giữ nguyên." }),
      ]),
      p("Vì sao thường chỉ cần gán một trạng thái? Vòng khóa là vòng khép kín nằm ngoài chu trình. Chỉ cần một mũi tên rẽ ra khỏi vòng, các trạng thái trong vòng sẽ đi theo mũi tên đó vào chu trình chính. Tuy nhiên, vì bìa K được rút gọn lại nên các ô X khác có thể đổi và đôi khi sinh ra một khóa mới. Vì vậy luôn phải mô phỏng lại với phương trình mới; nếu còn khóa thì gán tiếp một trạng thái nữa."),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("ul", { style: { margin: "4px 0 0", paddingLeft: "20px", lineHeight: "1.7" } }, [
          el("li", { html: "Chỉ kiểm tra chu trình chính rồi kết luận mạch đúng, bỏ qua trạng thái không dùng. Cách tránh: luôn mô phỏng đủ 2<sup>n</sup> trạng thái." }),
          el("li", { html: "Gán trạng thái kế cho trạng thái không dùng nhưng quên rút gọn lại và kiểm tra lại. Cách tránh: sau mỗi lần gán, làm lại bước 5 và 6." }),
          el("li", { html: "Đưa vào trình tự một trạng thái lặp lại. Cách tránh: gạch chân các số đã dùng; mỗi số chỉ được xuất hiện một lần." }),
        ]),
      ]),

      el("h3", { text: "Hướng mở: máy trạng thái hữu hạn (FSM)" }),
      defCard("card-soft-lavender", "Máy trạng thái hữu hạn (FSM, finite state machine)", "mạch tuần tự có một số hữu hạn trạng thái, trong đó trạng thái kế được tính từ <strong>trạng thái hiện tại và các ngõ vào</strong>."),
      p("Mạch đếm là FSM đơn giản nhất: không có ngõ vào nào ngoài CK. Nếu thêm một ngõ vào, ví dụ công tắc lên/xuống ở bài 57, thì mỗi trạng thái có hai mũi tên đi ra tùy công tắc. Đó là FSM đúng nghĩa. Bài này chỉ giới thiệu ý tưởng; ta sẽ học sâu hơn về FSM sau."),
      p("<strong>Tóm ý:</strong> mạch đếm tùy ý = quy trình 6 bước + một danh sách trạng thái; sơ đồ chuyển trạng thái cho thấy cả vòng chính và bẫy khóa; mạch đếm là FSM không có ngõ vào ngoài CK."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const LAMP = [0, 1, 3, 7, 6, 4];
  const ex1 = design([0, 2, 4, 6], 3, "D");
  const ex2 = design(LAMP, 3, "D");
  const ex2fix = design(LAMP, 3, "D", { 2: 7 });
  const ex2alt = design(LAMP, 3, "D", { 2: 3 });
  const ex3 = design([0, 2, 5, 7], 3, "T");
  const ex3fix = design([0, 2, 5, 7], 3, "T", { 1: 2 });

  container.appendChild(
    section(
      "Ví dụ từng bước",
      // ---- Ví dụ 1 ----
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("h3", { text: "Ví dụ 1: đếm số chẵn 0 → 2 → 4 → 6 → 0, dùng FF D", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Bước 1:</strong> 4 trạng thái, 2² = 4 nhưng các số 0, 2, 4, 6 cần 3 bit (6 = 110), nên dùng <strong>n = 3</strong> FF. Bốn trạng thái <strong>1, 3, 5, 7</strong> không dùng." }),
          el("li", { html: "<strong>Bước 2–3:</strong> trình tự 0 → 2 → 4 → 6 → 0. Mỗi hàng ghi trạng thái hiện tại và trạng thái kế." }),
          el("li", { html: "<strong>Bước 4:</strong> với FF D thì D = " + Qn1 + ", nên chép trạng thái kế sang cột D2D1D0. Hàng không dùng ghi X vì ta chưa quan tâm chúng đi đâu." }),
        ]),
        stateTable(ex1),
        el("ol", { start: 5, style: { lineHeight: "1.9", margin: "8px 0 0" } }, [
          el("li", { html: "<strong>Bước 5:</strong> ba bìa K (ô đánh số theo trạng thái <em>hiện tại</em>; ô X là trạng thái không dùng)." }),
        ]),
        kmapRow(ex1, 3),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "<strong>D0</strong>: mọi hàng dùng đều có D0 = 0, nên không có ô 1 nào để gom: <strong>D0 = 0</strong> (nối đất). Điều này hợp lý: trạng thái kế luôn là số chẵn, bit thấp luôn bằng 0." }),
          el("li", { html: "<strong>D1</strong>: bằng 1 ở ô 0 và 4. Mượn X ở ô 1 và 5 thì được nhóm 4 ô {0, 1, 4, 5}, tức mọi ô có Q1 = 0: <strong>D1 = " + ov("Q1") + "</strong>." }),
          el("li", { html: "<strong>D2</strong>: bằng 1 ở ô 2 và 4. Ô 2 mượn X ở ô 3 được nhóm {2, 3} = " + ov("Q2") + "Q1. Ô 4 mượn X ở ô 5 được nhóm {4, 5} = Q2" + ov("Q1") + ". Vậy D2 = " + ov("Q2") + "Q1 + Q2" + ov("Q1") + " = <strong>Q2 " + XOR + " Q1</strong> (bằng 1 khi hai bit khác nhau)." }),
        ]),
        el("ol", { start: 6, style: { lineHeight: "1.9", margin: "8px 0 0" } }, [
          el("li", { html: "<strong>Bước 6 (kiểm tra cả chu trình):</strong> 000: D2 = 0 " + XOR + " 0 = 0, D1 = 1, D0 = 0 ⇒ 010. 010: D2 = 0 " + XOR + " 1 = 1, D1 = " + ov("Q1") + " = 0 (vì Q1 = 1) ⇒ 100. 100: D2 = 1 " + XOR + " 0 = 1, D1 = 1 ⇒ 110. 110: D2 = 1 " + XOR + " 1 = 0, D1 = 0 ⇒ 000. Đúng chu trình." }),
          el("li", { html: "<strong>Kiểm tra trạng thái không dùng:</strong> 001: D2 = 0, D1 = 1 ⇒ 010 (1 → 2). 011: D2 = 0 " + XOR + " 1 = 1, D1 = 0 ⇒ 100 (3 → 4). 101: D2 = 1 " + XOR + " 0 = 1, D1 = 1 ⇒ 110 (5 → 6). 111: D2 = 1 " + XOR + " 1 = 0, D1 = 0 ⇒ 000 (7 → 0). Cả bốn trạng thái thừa vào chu trình sau <strong>1 xung</strong>: mạch <strong>tự khởi động</strong>." }),
        ]),
        el("p", { style: { margin: "8px 0 0" }, html: "<strong>Nhận xét:</strong> Q0 luôn bằng 0, nên Q2Q1 thực chất là một mạch đếm 2 bit (00 → 01 → 10 → 11) và số chẵn chính là số 2 bit đó dịch sang trái một bit. Mạch gọn đúng như ta hiểu." }),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "<strong>Tự thử:</strong> vẽ sơ đồ chuyển trạng thái của Ví dụ 1, gồm cả 4 trạng thái thừa. Dự đoán trước: các nút thừa sẽ nằm bên ngoài vòng chính và mỗi nút có đúng một mũi tên vào vòng. Rồi mở hình để kiểm tra." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Xem sơ đồ" }),
          el("div", { style: { padding: "6px 0 0" } }, [stateGraphSVG(ex1.map, ex1.seq, { n: 3 })]),
        ]),
      ]),

      // ---- Ví dụ 2 ----
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 2: dải đèn 0 → 1 → 3 → 7 → 6 → 4 → 0, dùng FF D (có khóa)", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Bước 1:</strong> 6 trạng thái cần n = 3 FF. Trạng thái <strong>010 (số 2)</strong> và <strong>101 (số 5)</strong> không dùng." }),
          el("li", { html: "<strong>Bước 2–4:</strong> chép trạng thái kế sang cột D (FF D: D = " + Qn1 + ")." }),
        ]),
        stateTable(ex2),
        el("ol", { start: 5, style: { lineHeight: "1.9", margin: "8px 0 0" } }, [
          el("li", { html: "<strong>Bước 5:</strong> rút gọn ba bìa K. Với hai ô X (ô 2 và ô 5), mỗi bìa gom được nhóm 4 ô rất gọn." }),
        ]),
        kmapRow(ex2, 3),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "<strong>D2</strong> = 1 ở ô 3, 6, 7; nhóm {2, 3, 6, 7} (mượn X ở ô 2): <strong>D2 = Q1</strong>." }),
          el("li", { html: "<strong>D1</strong> = 1 ở ô 1, 3, 7; nhóm {1, 3, 5, 7} (mượn X ở ô 5): <strong>D1 = Q0</strong>." }),
          el("li", { html: "<strong>D0</strong> = 1 ở ô 0, 1, 3; nhóm {0, 1, 2, 3} (mượn X ở ô 2): <strong>D0 = " + ov("Q2") + "</strong>." }),
        ]),
        p("Mạch rất gọn: mỗi bit chép bit bên phải của nó (D2 chép Q1, D1 chép Q0) và bit đầu nhận <em>đảo</em> của bit cao nhất. Đây chính là <strong>mạch đếm Johnson</strong> 3 bit mà ta sẽ gặp ở chương 9."),
        el("ol", { start: 6, style: { lineHeight: "1.9", margin: "8px 0 0" } }, [
          el("li", { html: "<strong>Bước 6 (chu trình):</strong> 000 ⇒ D2D1D0 = 0, 0, 1 = 001. 001 ⇒ 0, 1, 1 = 011. 011 ⇒ 1, 1, 1 = 111. 111 ⇒ 1, 1, 0 = 110. 110 ⇒ 1, 0, 0 = 100. 100 ⇒ 0, 0, 0 = 000. Chu trình đúng." }),
          el("li", { html: "<strong>Kiểm tra trạng thái không dùng:</strong> 010: D2 = Q1 = 1, D1 = Q0 = 0, D0 = " + ov("Q2") + " = 1 ⇒ <strong>101</strong>. 101: D2 = 0, D1 = 1, D0 = 0 ⇒ <strong>010</strong>. Hai trạng thái chỉ đi qua đi lại với nhau: 2 ↔ 5. Mạch <strong>bị khóa</strong>." }),
        ]),
        diagramCard(ex2, "Dải đèn khi chưa sửa: vòng đỏ 2 ↔ 5 không thoát ra được."),
        el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
          el("strong", { text: "Vì sao đáng lo: " }),
          el("span", { html: "nếu khi cấp điện dải đèn tình cờ rơi vào 010 hoặc 101, nó sẽ nhấp nháy sai mãi mãi dù xung CK vẫn chạy. Nếu chỉ kiểm tra chu trình chính, bạn sẽ không phát hiện ra lỗi này." }),
        ]),
        el("h3", { text: "Sửa khóa" }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Chọn</strong> một trạng thái trong vòng khóa: 010." }),
          el("li", { html: "<strong>Gán</strong> trạng thái kế: chọn 010 → 111 (một trạng thái của chu trình). Hàng 010 giờ có " + Qn1 + " = 111, nên D2D1D0 = 111 (không còn X)." }),
          el("li", { html: "<strong>Rút gọn lại:</strong> D2 và D0 vẫn gom được như cũ, vì ô 2 đã được chọn bằng 1 ở cả hai bìa này. Chỉ D1 thay đổi: ô 2 giờ bằng 1 nhưng nhóm cũ {1, 3, 5, 7} không chứa ô 2, nên cần thêm nhóm {2, 3} = " + ov("Q2") + "Q1." }),
        ]),
        el("div", { style: { display: "flex", flexWrap: "wrap", gap: "14px", justifyContent: "center", marginTop: "10px" } }, [
          kmapCard(ex2, "D1", "Trước khi sửa: "),
          kmapCard(ex2fix, "D1", "Sau khi sửa: "),
        ]),
        p("Phương trình mới: <strong>D2 = Q1, D1 = " + ov("Q2") + "Q1 + Q0, D0 = " + ov("Q2") + "</strong>."),
        el("ol", { start: 4, style: { lineHeight: "1.9", margin: "8px 0 0" } }, [
          el("li", { html: "<strong>Kiểm tra lại toàn bộ:</strong> chu trình chính không đổi: D2 và D0 không đổi, còn nhóm mới {2, 3} của D1 chỉ thêm giá trị 1 ở ô 2 (ô 3 vốn đã bằng 1), mà ô 2 không thuộc chu trình. Trạng thái thừa: 010 ⇒ D = 1, 1, 1 = <strong>111</strong>. 101 ⇒ D2 = 0, D1 = " + ov("Q2") + "Q1 + Q0 = 0 + 1 = 1, D0 = 0 ⇒ <strong>010</strong>. Vậy 101 → 010 → 111: vào chu trình sau tối đa 2 xung, mạch <strong>tự khởi động</strong>." }),
        ]),
        diagramCard(ex2fix, "Dải đèn sau khi gán 010 → 111: không còn vòng đỏ."),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "<strong>Tự thử:</strong> thay vì 010 → 111, hãy gán 010 → 011. Mạch có tự khởi động không? Phương trình có gọn bằng không? Dự đoán, rồi mở đáp án." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Vẫn tự khởi động (010 → 011, 101 → 010 → 011), nhưng phương trình dài hơn: <strong>D2 = Q1Q0 + Q2Q1, D1 = " + ov("Q2") + "Q1 + Q0, D0 = " + ov("Q2") + "</strong>. Lý do: ở hàng 010 ta cần D2 = 0, trong khi bìa K trước đó đang dùng ô 2 với giá trị 1 để có D2 = Q1. Bài học: ở ví dụ này, cách gán nào cũng sửa được khóa, nhưng cách gán khác nhau cho mạch đơn giản khác nhau (ở bài toán khác, một lần gán chưa chắc đủ nên vẫn phải mô phỏng lại)." }),
        ]),
      ]),

      // ---- Ví dụ 3 ----
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 3: trình tự 0 → 2 → 5 → 7 → 0, dùng FF T (có khóa)", style: { marginTop: 0 } }),
        p("Lần này ta dùng FF T để thấy quy trình không phụ thuộc loại FF. Với FF T: T = " + Qn + " " + XOR + " " + Qn1 + " (bit nào đổi thì T = 1)."),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>Bước 1:</strong> n = 3 FF T. Trạng thái <strong>1, 3, 4, 6</strong> không dùng." }),
          el("li", { html: "<strong>Bước 2–4:</strong> với mỗi hàng, so từng bit của " + Qn + " và " + Qn1 + ": đổi thì T = 1, giữ thì T = 0. Ví dụ hàng 010 → 101: ba bit đều đổi nên T2T1T0 = 111." }),
        ]),
        stateTable(ex3),
        el("ol", { start: 5, style: { lineHeight: "1.9", margin: "8px 0 0" } }, [
          el("li", { html: "<strong>Bước 5:</strong> T2 = 1 ở ô 2 và 7, nhóm {2, 3, 6, 7}: <strong>T2 = Q1</strong>. T1 = 1 ở cả bốn hàng dùng: <strong>T1 = 1</strong>. T0 giống T2: <strong>T0 = Q1</strong>." }),
          el("li", { html: "<strong>Bước 6:</strong> chu trình đúng: 000 ⇒ T = 0, 1, 0 ⇒ 010; 010 ⇒ T = 1, 1, 1 ⇒ 101; 101 ⇒ T = 0, 1, 0 ⇒ 111; 111 ⇒ T = 1, 1, 1 ⇒ 000. Trạng thái thừa: 001 ⇒ T = 0, 1, 0 ⇒ 011 (1 → 3). 011 ⇒ T = 1, 1, 1 ⇒ 100 (3 → 4). 100 ⇒ T = 0, 1, 0 ⇒ 110 (4 → 6). 110 ⇒ T = 1, 1, 1 ⇒ 001 (6 → 1). Vòng <strong>1 → 3 → 4 → 6 → 1</strong> gồm 4 trạng thái: mạch bị <strong>khóa</strong>." }),
        ]),
        diagramCard(ex3, "Vòng khóa gồm 4 trạng thái thừa: 1, 3, 4, 6."),
        el("p", { style: { margin: "8px 0 0" }, html: "<strong>Sửa:</strong> chọn 001 → 010 (trạng thái 1 → 2). Hàng 001 → 010: Q1 đổi 0 → 1, Q0 đổi 1 → 0, nên T2T1T0 = 011 (trước đó là X). Chỉ T0 có thêm một ô 1 (ô 1), nên T0 cần thêm nhóm {1, 3} = " + ov("Q2") + "Q0. Phương trình mới: <strong>T2 = Q1, T1 = 1, T0 = " + ov("Q2") + "Q0 + Q1</strong>." }),
        el("p", { style: { margin: "8px 0 0" }, html: "<strong>Kiểm tra lại:</strong> 1 → 2 (vào chu trình ngay). 3 → 4 → 6 → 1 → 2. 4 → 6 → 1 → 2. 6 → 1 → 2. Mọi trạng thái thừa đều vào được chu trình: mạch <strong>tự khởi động</strong> (tối đa 4 xung)." }),
        diagramCard(ex3fix, "Sau khi gán 1 → 2: các trạng thái thừa nối về chu trình."),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "<strong>Tự thử:</strong> sau khi sửa, trạng thái 6 cần bao nhiêu xung để vào chu trình? Đếm theo đường 6 → … rồi mở đáp án." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "6 → 1 → 2: <strong>2 xung</strong> (6 → 1 là xung thứ nhất, 1 → 2 là xung thứ hai; trạng thái 2 thuộc chu trình)." }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> cả ba ví dụ đều theo cùng thủ tục: lập bảng, điền cột ngõ vào, gom nhóm có mượn X, rồi mô phỏng mọi trạng thái. Các ví dụ 2 và 3 cho thấy gom nhóm gọn vẫn có thể gây khóa; ta sửa bằng cách gán trạng thái kế và làm lại."),
    ),
  );

  // ===== 5. Ví dụ thực tế + minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: tự tạo trình tự",
      el("div", { class: "card card-soft-peach", style: { padding: "14px" } }, [
        el("h3", { text: "Ví dụ thực tế: điều khiển động cơ bước", style: { marginTop: 0 } }),
        el("ul", { style: { lineHeight: "1.8", margin: 0, paddingLeft: "20px" } }, [
          el("li", { html: "<strong>Thiết bị:</strong> động cơ bước (stepper motor), loại thường gặp trong máy in 3D và máy CNC nhỏ. Nó quay từng nấc nhỏ, mỗi nấc ứng với một xung điều khiển." }),
          el("li", { html: "<strong>Dùng ở đâu:</strong> một kiểu điều khiển động cơ hai cuộn dây cấp cho hai cuộn hai tín hiệu A và B. Để động cơ quay đều, cặp (A, B) đi qua bốn tổ hợp theo thứ tự <span class='mono'>00 → 01 → 11 → 10 → 00</span>: đó là mã Gray 2 bit, mỗi nấc chỉ đổi một tín hiệu. Mạch tạo ra dãy này đúng là mạch đếm theo trình tự tùy ý: <span class='mono'>D1 = Q0, D0 = " + ov("Q1") + "</span> (Ví dụ 2 của bài 63)." }),
          el("li", { html: "<strong>Nếu sai trình tự:</strong> với trình tự đếm nhị phân 00 → 01 → 10 → 11, ở nấc 01 → 10 <em>cả hai</em> tín hiệu đổi cùng lúc, nên cuộn dây không được cấp điện theo thứ tự mong muốn. Động cơ có thể quay không đều hoặc bỏ nấc. Muốn quay ngược, chỉ cần đi theo trình tự ngược 00 → 10 → 11 → 01 (khi đó cần thêm ngõ vào chọn chiều, tức là một FSM)." }),
          el("li", { html: "<strong>Lưu ý:</strong> đây là một kiểu điều khiển đơn giản hóa; mạch thật còn có tầng công suất để cấp dòng cho cuộn dây." }),
          el("li", { html: "<strong>Hãy thử:</strong> ở bàn thiết kế bên dưới, bấm nút “Mã Gray 2 bit”, rồi gõ trình tự 0, 2, 3, 1 (quay ngược) và bấm Tạo bàn thiết kế và xem phương trình đổi thế nào." }),
        ]),
      ]),
      el("h3", { text: "Bàn thiết kế: nhập trình tự của bạn" }),
      p("<strong>Cách dùng:</strong> (1) chọn số bit và gõ trình tự (các số cách nhau bằng dấu phẩy); (2) bấm <em>Tạo bàn thiết kế</em>; (3) chọn loại FF D, T hoặc JK; (4) đọc bảng trạng thái, bìa K và phương trình ở bước 5; (5) ở bước 6 bấm <em>Mô phỏng</em> để xem sơ đồ chuyển trạng thái. Trạng thái nào bị khóa sẽ tô đỏ."),
      el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
        el("strong", { text: "Dự đoán trước khi thử: " }),
        el("ul", { style: { margin: "4px 0 0", paddingLeft: "20px", lineHeight: "1.7" } }, [
          el("li", { html: "Trình tự 0, 1, 3, 7, 6, 4 với FF T có bị khóa không? Với FF D thì sao?" }),
          el("li", { html: "Đổi loại FF có làm đổi chu trình chính không? Có làm đổi các trạng thái thừa không?" }),
        ]),
        el("div", { class: "small text-2", style: { marginTop: "6px" }, text: "Gợi ý: bảng kích thích của mọi loại FF đều cho đúng chu trình chính. Còn trạng thái thừa đi đâu thì phụ thuộc cách bìa K chọn ô X. Hãy thử cả ba loại FF với dải đèn rồi xem trạng thái 2 và 5 đi đâu, sau đó thử các trình tự khác." }),
      ]),
      sequenceLab(),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Nếu bàn báo lỗi: " }),
        el("span", { html: "mỗi trạng thái chỉ được xuất hiện một lần, và mọi số phải nhỏ hơn 2<sup>n</sup>. Ví dụ trình tự 0, 1, 2, 1 bị từ chối vì trạng thái 1 xuất hiện hai lần: mạch không biết nên đi tới 2 hay tới 0." }),
      ]),
      p("<strong>Tóm ý:</strong> nhập bất kỳ danh sách nào hợp lệ, bàn thiết kế đều tạo ra được phương trình và cho biết mạch có khóa hay không; việc còn lại của người thiết kế là chọn trình tự phù hợp và sửa khóa khi cần."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection(
      "custom-sequence-counter",
      [
        {
          prompt: "Trình tự 0 → 2 → 4 → 6 → 0 dùng 3 FF có bao nhiêu trạng thái không dùng?",
          options: [{ label: "2" }, { label: "4" }, { label: "6" }, { label: "0" }],
          answer: 1,
          hint: "3 FF có 2³ trạng thái. Trừ đi số trạng thái trong trình tự.",
          explanation: "3 FF có 8 trạng thái, trình tự dùng 4 (0, 2, 4, 6), nên còn 8 − 4 = 4 trạng thái không dùng: 1, 3, 5, 7.",
        },
        {
          prompt: "Trong một mạch đếm chỉ có CK (không có ngõ vào nào khác), một trạng thái có thể có hai trạng thái kế khác nhau không?",
          options: [{ label: "Có" }, { label: "Không" }],
          answer: 1,
          hint: "Cái gì quyết định trạng thái kế của mạch?",
          explanation: "Không. Trạng thái kế được xác định duy nhất bởi trạng thái hiện tại (mạch không có ngõ vào nào khác để phân biệt hai trường hợp). Vì vậy trình tự có số lặp lại như 0, 1, 2, 1, 0 không làm trực tiếp được.",
        },
        {
          prompt: "Mạch D2 = Q1, D1 = Q0, D0 = " + ov("Q2") + " đang ở trạng thái 010. Hai trạng thái tiếp theo là?",
          options: [{ label: "100, 000" }, { label: "101, 010" }, { label: "111, 110" }, { label: "011, 111" }],
          answer: 1,
          hint: "Với Q2Q1Q0 = 010: D2 = Q1, D1 = Q0, D0 = đảo của Q2. Tính D2D1D0, đó là trạng thái kế.",
          explanation: "010: D2 = 1, D1 = 0, D0 = 1 ⇒ 101. Tại 101: D2 = 0, D1 = 1, D0 = 0 ⇒ 010. Mạch quay đi quay lại giữa 010 và 101: đó là vòng khóa.",
        },
        {
          prompt: "Cách sửa khóa nào đúng?",
          options: [
            { label: "Thêm một FF" },
            { label: "Gán trạng thái kế cụ thể cho một trạng thái không dùng, rồi rút gọn lại và kiểm tra lại" },
            { label: "Đổi FF D thành FF T" },
            { label: "Bỏ bớt trạng thái trong trình tự" },
          ],
          answer: 1,
          hint: "Vòng khóa là vòng khép kín bên ngoài chu trình. Cần làm gì để có một lối thoát?",
          explanation: "Gán cho một trạng thái trong vòng khóa một trạng thái kế nằm trong chu trình tạo ra lối thoát. Sau đó phải rút gọn lại và mô phỏng lại. Đổi loại FF không đảm bảo hết khóa (với dải đèn, cả T, D, JK đều bị khóa 2 ↔ 5), còn thêm FF hoặc bỏ trạng thái làm đổi bài toán.",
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
        "Bài 1 (Dễ): đếm mã Gray 2 bit",
        "Vẽ sơ đồ chuyển trạng thái cho trình tự 0 → 1 → 3 → 2 → 0 (mã Gray 2 bit) và thiết kế mạch bằng FF D.",
        [
          "Lập bảng 4 hàng: ô 0 → 01, ô 1 → 11, ô 2 → 00, ô 3 → 10. Với FF D, cột D là trạng thái kế.",
          "D1 bằng 1 ở ô 1 và ô 3; D0 bằng 1 ở ô 0 và ô 1.",
        ],
        "D1 = 1 ở ô 1 và 3 (các ô có Q0 = 1) nên <strong>D1 = Q0</strong>. D0 = 1 ở ô 0 và 1 (các ô có Q1 = 0) nên <strong>D0 = " + ov("Q1") + "</strong>. Dùng đủ 4 trạng thái nên <strong>không có trạng thái thừa</strong>. Sơ đồ là một vòng 4 nút: 0 → 1 → 3 → 2 → 0.",
      ),
      exercise(
        "Bài 2 (Vừa): 0 → 2 → 5 → 7 → 0 bằng FF D",
        "Thiết kế mạch đếm 0 → 2 → 5 → 7 → 0 dùng FF D, gán sẵn trạng thái kế của 001 là 010 (tức 1 → 2). Viết D2, D1, D0 và xét các trạng thái thừa.",
        [
          "Bảng có 5 hàng có giá trị thật: 000 → 010, 001 → 010 (gán), 010 → 101, 101 → 111, 111 → 000. Các hàng 011, 100, 110 ghi X.",
          "Đọc từng cột D từ cột trạng thái kế: D2 = 1 ở ô 2 và 5; D1 = 1 ở ô 0, 1 và 5; D0 = 1 ở ô 2 và 5.",
          "Gom nhóm có mượn X. Sau đó tính trạng thái kế của 011, 100, 110 từ phương trình tìm được.",
        ],
        "<strong>D2 = Q2 " + XOR + " Q1, D1 = " + ov("Q1") + ", D0 = Q2 " + XOR + " Q1.</strong> Trạng thái thừa: 1 → 2 (đã gán), 3 → 5, 4 → 7, 6 → 0. Tất cả vào chu trình sau đúng 1 xung nên mạch <strong>tự khởi động</strong>.",
      ),
      exercise(
        "Bài 3 (Khó, tùy chọn): trình tự 11 trạng thái bằng FF T",
        "Thiết kế mạch đếm 4 bit theo trình tự 0, 1, 3, 4, 6, 7, 9, 10, 12, 14, 15 (rồi về 0) dùng FF T, rồi kiểm tra mọi trạng thái thừa.",
        [
          "Cần 4 FF. Năm trạng thái không dùng: 2, 5, 8, 11, 13. Mỗi hàng của bảng có 4 cột T; bit nào đổi thì T = 1.",
          "Một kết quả rút gọn (kết luận khóa hay không khóa chỉ đúng cho bộ phương trình cụ thể này; cách gom nhóm khác tương đương trên các hàng đang dùng nhưng có thể cho trạng thái kế khác ở trạng thái thừa, nên phải mô phỏng lại): T3 = Q2Q0; T2 = Q1Q0 + " + ov("Q2") + "Q1; T1 = " + ov("Q2") + "Q1 + Q2" + ov("Q1") + " + Q0; T0 = " + ov("Q3") + ov("Q2") + ov("Q0") + " + " + ov("Q3") + ov("Q2") + "Q1 + Q2Q1" + ov("Q0") + " + Q3Q0.",
          "Dùng bàn thiết kế ở trên (4 bit, FF T) hoặc tính tay trạng thái kế của 2, 5, 8, 11, 13. Chú ý trạng thái 1000 (số 8).",
        ],
        "Với các phương trình trên: 2 → 5 → 15, 11 → 12, 13 → 6 đều vào chu trình. Nhưng <strong>1000 tự lặp (8 → 8)</strong>, nên mạch bị khóa. Sửa: gán 8 → 9 (1000 → 1001). Khi đó chỉ T0 đổi một chút (số hạng đầu thành " + ov("Q2") + ov("Q1") + ov("Q0") + "), các phương trình khác giữ nguyên; kiểm tra lại: 8 → 9 vào chu trình. Bạn có thể thu được dạng phương trình khác nếu gom nhóm khác.",
      ),
      exercise(
        "Bài 4 (Giải thích bằng lời): trình tự có số lặp lại",
        "Vì sao không thể thiết kế trình tự 0, 1, 2, 1, 0 chỉ với 2 FF mà trạng thái chính là giá trị Q?",
        [
          "Hỏi: khi mạch đang ở trạng thái 1, trạng thái kế là gì?",
          "Trạng thái 1 xuất hiện hai lần trong trình tự. Hai lần đó có cùng trạng thái kế không?",
        ],
        "Trạng thái 1 xuất hiện hai lần: lần đầu (đang đi lên) phải đi tới 2, lần sau (đang đi xuống) phải đi tới 0. Nhưng mạch chỉ biết giá trị Q hiện tại, nên không phân biệt được hai lần đó, mà một trạng thái chỉ có một trạng thái kế. Muốn làm được phải thêm một FF để nhớ “đang đi lên hay đi xuống”: lúc đó trạng thái gồm cả giá trị hiển thị lẫn bit chiều, và hai lần xuất hiện của số 1 là hai trạng thái khác nhau. Tương tự, một mạch đếm 0 → 7 rồi 6 → … → 1 → 0 lặp lại cũng cần thêm bit nhớ chiều (hoặc dùng mạch lên/xuống của bài 57 với ngõ vào đổi chiều).",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Quy trình 6 bước dùng cho <strong>mọi</strong> trình tự đếm; chỉ bảng trạng thái (danh sách trạng thái) thay đổi. Mỗi trạng thái chỉ xuất hiện một lần.",
        "<strong>Sơ đồ chuyển trạng thái</strong> cho thấy cả chu trình chính lẫn các trạng thái không dùng; vòng đỏ khép kín bên ngoài là khóa.",
        "Phương trình gọn nhờ ô X có thể gây khóa: luôn mô phỏng đủ 2<sup>n</sup> trạng thái (dải đèn 0, 1, 3, 7, 6, 4 bị khóa 2 ↔ 5).",
        "Sửa khóa: gán trạng thái kế cho một trạng thái trong vòng khóa, rút gọn lại, kiểm tra lại. Cách gán khác nhau cho mạch đơn giản khác nhau.",
        "Mạch đếm là FSM đơn giản nhất (không có ngõ vào ngoài CK). <strong>Ví dụ thực tế:</strong> điều khiển động cơ bước đi qua dãy tín hiệu Gray 00 → 01 → 11 → 10.",
      ]),
      p("<strong>Bài kế tiếp:</strong> chương 9 về thanh ghi. Mạch dải đèn ở Ví dụ 2 (mỗi FF chép FF bên cạnh) là một mạch đếm Johnson, và nó cho ta ý tưởng về thanh ghi dịch: một dãy FF truyền dữ liệu từ FF này sang FF kia."),
    ),
  );
}

// =====================================================================
// Hàm phụ (cục bộ cho bài này)
// =====================================================================

const thStyle = { textAlign: "center", padding: "4px 10px" };
const tdStyle = { textAlign: "center", padding: "3px 10px" };
const wrapTable = (table) => el("div", { style: { overflowX: "auto", maxWidth: "100%", marginTop: "6px" } }, [table]);
const btn = (text, onclick, kind = "outline") => el("button", { class: `btn btn-${kind} btn-sm`, text, onclick });

// Thẻ định nghĩa thuật ngữ.
function defCard(cls, term, html) {
  return el("div", { class: `card ${cls}`, style: { padding: "12px", marginBottom: "8px" } }, [
    el("strong", { text: term + ": " }),
    el("span", { html }),
  ]);
}

// Thiết kế một trình tự: trả { seq, n, ff, eq, map, an }. forced = gán trạng thái kế cho trạng thái không dùng.
function design(seq, n, ff, forced = {}) {
  const eq = deriveEquations(buildStateTable(seq, n, ff), n, ff, forced);
  const map = simulateAll(eq, n, ff);
  return { seq, n, ff, eq, map, an: findLockouts(map, seq) };
}

// Dải 3 đèn: bấm Xung CK để đi qua trình tự 0, 1, 3, 7, 6, 4.
function lampStrip() {
  const seq = [0, 1, 3, 7, 6, 4];
  let k = 0;
  const lamps = el("div", { style: { display: "flex", gap: "14px", justifyContent: "center", alignItems: "flex-end", margin: "8px 0" } });
  const info = el("div", { class: "mono small", style: { textAlign: "center" } });
  function draw() {
    const s = seq[k];
    const bits = qBits(s, 3).reverse();
    lamps.replaceChildren(...bits.map((b, i) => el("div", { style: { textAlign: "center" } }, [
      el("div", { style: { width: "34px", height: "34px", borderRadius: "50%", background: b ? COLORS.butter : COLORS.surface3, border: `2px solid ${b ? COLORS.butterDeep : COLORS.text3}`, margin: "0 auto" } }),
      el("div", { class: "mono small", text: `Q${2 - i} = ${b}` }),
    ])));
    info.textContent = `Trạng thái Q2Q1Q0 = ${bits.join("")} (số ${s}). Xung kế tiếp sẽ đưa tới ${qBits(seq[(k + 1) % seq.length], 3).reverse().join("")}.`;
  }
  draw();
  return el("div", { class: "card", style: { padding: "10px" } }, [
    lamps, info,
    el("div", { class: "row", style: { gap: "8px", justifyContent: "center", marginTop: "8px", flexWrap: "wrap" } }, [
      btn("Xung CK", () => { k = (k + 1) % seq.length; draw(); }, "primary"),
      btn("Về 000", () => { k = 0; draw(); }),
    ]),
    el("div", { class: "small text-2", style: { textAlign: "center", marginTop: "6px" }, text: "Trước khi bấm, hãy đoán trạng thái kế. Sau 6 xung dải đèn quay lại trạng thái ban đầu." }),
  ]);
}

// Bảng trạng thái: Qn | Qn+1 | ngõ vào FF. Hàng không dùng ghi X (nền xám).
function stateTable(d) {
  const n = d.n;
  const qn = qNames(n);
  const nm = d.eq.names;
  const head = el("tr", {}, [
    el("th", { style: thStyle, colSpan: n, html: Qn + " (hiện tại)" }),
    el("th", { style: thStyle, colSpan: n, html: Qn1 + " (kế)" }),
    el("th", { style: thStyle, colSpan: nm.length, text: `Ngõ vào FF ${d.ff}` }),
  ]);
  const head2 = el("tr", {}, [...qn, ...qn, ...nm].map((h) => el("th", { style: thStyle, text: h })));
  const rows = d.eq.rows.map((r) => {
    const hasNext = r.next !== "x";
    const mk = (v, o = {}) => el("td", { class: "mono", style: { ...tdStyle, fontWeight: o.bold ? "700" : "400", color: o.dim ? COLORS.text3 : COLORS.text, background: o.bg || "transparent" }, text: String(v) });
    const cells = [];
    qBits(r.present, n).reverse().forEach((b) => cells.push(mk(b, { bold: true, dim: !r.used })));
    if (hasNext) qBits(r.next, n).reverse().forEach((b) => cells.push(mk(b)));
    else for (let k = 0; k < n; k++) cells.push(mk("X", { dim: true }));
    nm.forEach((name) => {
      const v = r.inputs[name];
      cells.push(mk(v === "x" ? "X" : v, { bold: hasNext, bg: hasNext ? COLORS.butter : "transparent", dim: !hasNext }));
    });
    return el("tr", { style: r.used ? {} : { background: COLORS.surface2 } }, cells);
  });
  return wrapTable(el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto" } }, [el("thead", {}, [head, head2]), el("tbody", {}, rows)]));
}

function kmapCard(d, name, prefix = "") {
  const e = d.eq.equations[name];
  return el("div", { class: "card", style: { padding: "8px", maxWidth: "100%" } }, [
    kmapView({ vars: qNames(d.n), cells: e.cells, groups: e.groups, title: `${prefix}${name} = ${e.expr}`, cellSize: 42 }),
  ]);
}

// Hàng các bìa K, mỗi ngõ vào một bìa.
function kmapRow(d) {
  return el("div", { style: { display: "flex", flexWrap: "wrap", gap: "14px", justifyContent: "center", marginTop: "10px" } },
    d.eq.names.map((name) => kmapCard(d, name)));
}

// Sơ đồ chuyển trạng thái trong thẻ, có chú thích ngắn.
function diagramCard(d, caption) {
  return el("div", { class: "card", style: { padding: "10px", marginTop: "10px" } }, [
    stateGraphSVG(d.map, d.seq, { n: d.n }),
    el("div", { class: "small text-2", style: { textAlign: "center", marginTop: "4px" }, text: caption }),
  ]);
}

// Đọc chuỗi trình tự; trả { seq } hoặc { error }.
function parseSequence(text, n) {
  const parts = text.split(/[\s,;]+|→/).filter((t) => t !== "");
  if (!parts.length) return { error: "Hãy nhập ít nhất 2 số, cách nhau bằng dấu phẩy." };
  const seq = [];
  for (const t of parts) {
    if (!/^\d+$/.test(t)) return { error: `“${t}” không phải số nguyên không âm. Hãy nhập các số như 0, 1, 3, 7.` };
    seq.push(Number(t));
  }
  if (seq.length < 2) return { error: "Trình tự cần ít nhất 2 trạng thái." };
  const max = (1 << n) - 1;
  const big = seq.find((s) => s > max);
  if (big !== undefined) return { error: `Số ${big} vượt quá ${max}: với ${n} bit chỉ có các số từ 0 đến ${max}. Hãy chọn nhiều bit hơn hoặc đổi số.` };
  const dup = seq.find((s, i) => seq.indexOf(s) !== i);
  if (dup !== undefined) return { error: `Trạng thái ${dup} xuất hiện hai lần. Mạch chỉ có CK nên một trạng thái chỉ có một trạng thái kế: sau ${dup} không thể vừa đi tới số này vừa đi tới số kia. Muốn làm được phải thêm một FF nhớ (xem bài tập 4).` };
  return { seq };
}

// Bàn thiết kế: học viên gõ trình tự, rồi mở bàn thiết kế 6 bước (chế độ tự do, có chọn T / D / JK).
function sequenceLab() {
  let n = 3;
  const input = el("input", { class: "input", type: "text", value: "0, 1, 3, 7, 6, 4", style: { width: "100%", maxWidth: "320px" }, "aria-label": "Trình tự đếm" });
  const msg = el("div", { class: "small", style: { marginTop: "6px", minHeight: "1.2em" } });
  const boardBox = el("div", { style: { marginTop: "10px" } });
  const nBtns = el("div", { class: "row", style: { gap: "6px", flexWrap: "wrap", alignItems: "center" } });

  function drawN() {
    nBtns.replaceChildren(
      el("span", { class: "small text-2", text: "Số bit:" }),
      ...[2, 3, 4].map((v) => btn(String(v), () => { n = v; drawN(); }, v === n ? "primary" : "outline")),
    );
  }
  function build() {
    const r = parseSequence(input.value, n);
    if (r.error) {
      msg.textContent = r.error;
      msg.style.color = COLORS.error;
      boardBox.replaceChildren();
      return;
    }
    msg.textContent = `Trình tự hợp lệ: ${r.seq.join(" → ")} → (về ${r.seq[0]}), ${n} bit.`;
    msg.style.color = COLORS.text2;
    boardBox.replaceChildren(designBoard({ sequenceMode: "free", n, ffType: "D", ffTypeSwitch: true, sequence: r.seq, studentFill: false, title: "Bàn thiết kế cho trình tự bạn nhập (bảng đã điền sẵn; có thể chọn loại FF ở bước 1 và sửa trình tự ở bước 2)." }));
  }
  const preset = (label, nn, text) => btn(label, () => { n = nn; input.value = text; drawN(); build(); });
  drawN();
  build();
  return el("div", { class: "card" }, [
    nBtns,
    el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", alignItems: "center", marginTop: "8px" } }, [
      el("span", { class: "small text-2", text: "Trình tự:" }),
      input,
      btn("Tạo bàn thiết kế", build, "primary"),
    ]),
    el("div", { class: "row", style: { gap: "6px", flexWrap: "wrap", marginTop: "8px" } }, [
      el("span", { class: "small text-2", text: "Mẫu:" }),
      preset("Số chẵn", 3, "0, 2, 4, 6"),
      preset("Dải đèn", 3, "0, 1, 3, 7, 6, 4"),
      preset("Mã Gray 2 bit", 2, "0, 1, 3, 2"),
      preset("0, 2, 5, 7", 3, "0, 2, 5, 7"),
      preset("Có số lặp (thử lỗi)", 3, "0, 1, 2, 1"),
    ]),
    msg,
    boardBox,
  ]);
}
