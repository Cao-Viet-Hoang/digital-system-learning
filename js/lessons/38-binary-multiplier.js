// Lesson 38: Nhân nhị phân và mạch nhân — C5-L9.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { sub } from "../utils/mux.js";
import { multiplySteps } from "../utils/arith.js";
import { bitRow } from "../utils/arith-ui.js";
import { adderBlock } from "../utils/adders.js";
import { drawGate, drawWire, drawPort } from "../utils/gates.js";

const SVG_NS = "http://www.w3.org/2000/svg";

export default {
  id: "binary-multiplier",
  order: 38,
  title: "Nhân nhị phân và mạch nhân",
  subtitle: "Nhân nhị phân chỉ là “AND rồi cộng dồn”: các tích riêng phần dịch trái và mạch cộng đã học.",
  objective:
    "Nhân hai số nhị phân bằng phương pháp tích riêng phần; giải thích vì sao mỗi bit tích là một cổng AND; xây mạch nhân 2 bit × 2 bit từ cổng AND và mạch cộng bán phần; mô tả cách mở rộng lên 3 bit, 4 bit và cho biết kết quả cần tối đa bao nhiêu bit.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      p("Sau bài này, bạn có thể:"),
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Nhân</strong> hai số nhị phân bằng cách viết các <em>tích riêng phần</em> rồi cộng lại." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao tích của hai bit chính là cổng AND." }),
        el("li", { html: "<strong>Xây và đọc</strong> mạch nhân 2 bit × 2 bit gồm 4 cổng AND và 2 mạch cộng bán phần, tính ra Z₃Z₂Z₁Z₀." }),
        el("li", { html: "<strong>Mô tả</strong> cách mở rộng mạch lên 3 × 3, 4 × 4 và <strong>tính</strong> số bit cần cho kết quả." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Máy tính nhân hai số như thế nào?",
      p(
        "Bạn đã biết máy tính cộng được bằng mạch cộng toàn phần nối chuỗi. Còn <strong>phép nhân</strong> thì sao? Có cần một loại mạch hoàn toàn mới không? Ta thử nhớ lại cách nhân tay trong hệ thập phân, ví dụ <strong>23 × 11</strong>:",
      ),
      el("div", { class: "card", style: { overflowX: "auto" } }, [
        el("pre", { class: "mono", style: { margin: "0 auto", width: "fit-content", lineHeight: "1.6", fontSize: "16px" }, text:
          "      2 3\n" +
          "  ×   1 1\n" +
          "  -------\n" +
          "      2 3     ← 23 × 1 (chữ số hàng đơn vị của 11)\n" +
          "    2 3 0     ← 23 × 1, rồi dịch sang trái một cột\n" +
          "  -------\n" +
          "    2 5 3" }),
      ]),
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "Mỗi <em>chữ số</em> của số thứ hai cho ra <strong>một dòng</strong>: lấy số thứ nhất nhân với chữ số đó." }),
        el("li", { html: "Chữ số càng ở bên trái thì dòng của nó càng <strong>lùi sang trái</strong> thêm một cột." }),
        el("li", { html: "Cuối cùng <strong>cộng các dòng</strong> lại." }),
      ]),
      p(
        "Cách này dùng được cho mọi hệ đếm. Điểm hay của nhị phân là mỗi chữ số chỉ là <strong>0 hoặc 1</strong>, nên “bảng cửu chương” chỉ còn bốn dòng: 0 × 0, 0 × 1, 1 × 0, 1 × 1. Không cần học thuộc 2 × 7 hay 8 × 9 nữa. Hãy tự hỏi trước khi đọc tiếp:",
      ),
      el("div", { class: "card card-soft-lavender", style: { padding: "12px" } }, [
        el("strong", { text: "Dự đoán: " }),
        el("span", { html: "trong bốn phép nhân một bit, chỉ phép nào cho kết quả bằng 1? Cổng logic nào có bảng chân trị đúng dạng đó? (Gợi ý: nhớ lại bài về cổng AND, OR, XOR.)" }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Xem câu trả lời" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px", lineHeight: "1.8" }, html: "Cổng <strong>AND</strong>: chỉ khi cả hai ngõ vào bằng 1 thì ngõ ra mới bằng 1. Đó chính là bảng nhân một bit. Cổng OR có tới 3 ô bằng 1, còn XOR có 2 ô." }),
        ]),
      ]),
      p(
        "Vậy ý tưởng của cả bài là: <strong>nhân nhị phân = tạo các dòng bằng cổng AND, rồi cộng các dòng bằng mạch cộng</strong>. Cả hai mảnh ghép bạn đã có. Bài này chỉ ghép chúng lại.",
      ),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> nhân tay nhị phân giống nhân tay thập phân, nhưng mỗi dòng chỉ là “chép lại” hoặc “toàn số 0”." }),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: tích riêng phần và mạch nhân",

      // --- 3a: tích một bit
      el("h3", { text: "Tích của hai bit chính là AND" }),
      p("Bảng dưới liệt kê mọi phép nhân một bit và so sánh với kết quả của cổng AND (ký hiệu a · b, đọc là “a AND b”):"),
      el("div", { class: "card", style: { overflowX: "auto" } }, [
        el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
          el("thead", {}, [el("tr", {}, ["a", "b", "a × b", "a · b (AND)"].map((h) => el("th", { text: h, style: { textTransform: "none", letterSpacing: "normal" } })))]),
          el("tbody", {}, [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) =>
            el("tr", {}, [a, b, a * b, a & b].map((v) =>
              el("td", { class: "mono", style: { textAlign: "center", background: v === 1 ? COLORS.logic1Bg : COLORS.logic0Bg }, text: String(v) }))))),
        ]),
      ]),
      p("Hai cột cuối giống hệt nhau, nên <strong>tích của hai bit = một cổng AND</strong>. Đây là lý do mạch nhân dùng cổng AND để tạo ra từng bit của mỗi dòng."),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> a × b = a · b khi a, b là một bit." }),
      exampleCard("Ví dụ minh hoạ 1: nhân dãy bit 110 với một bit", {
        given: "Lấy dãy bit <span class='mono'>110</span> (số 6) nhân với một bit b, trước hết với b = 1, sau đó với b = 0. Mỗi bit của dãy được nhân riêng với b.",
        steps: [
          ["b = 1: các bit là 1·1, 1·1, 0·1 = 1, 1, 0, ghép lại <span class='mono'>110</span>.", "Mỗi tích một bit chính là AND (bảng trên): AND với 1 giữ nguyên bit."],
          ["b = 0: các bit là 1·0, 1·0, 0·0 = 0, 0, 0, ghép lại <span class='mono'>000</span>.", "AND với 0 luôn cho 0, bất kể bit kia là gì."],
        ],
        result: "110 × 1 = <span class='mono'>110</span> (chép lại), 110 × 0 = <span class='mono'>000</span> (toàn số 0). Đây chính là hai loại dòng sẽ xuất hiện ở phần sau.",
        check: "Thập phân: 6 × 1 = 6 = 110₂ và 6 × 0 = 0 = 000₂ ✔.",
        mistake: "Dùng OR thay cho AND: 110 OR 000 = <span class='mono'>110</span>, tức 6 × 0 = 6, sai. OR cho 1 khi chỉ một bit bằng 1, còn tích cần cả hai bit bằng 1.",
      }),

      // --- 3b: tên gọi và tích riêng phần
      el("h3", { text: "Tên gọi và tích riêng phần" }),
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Số bị nhân</strong> (multiplicand): số được chép lại nhiều lần. Ký hiệu <strong>m</strong>, các bit là m₂m₁m₀ (bit 0 ở bên phải, như mọi bài trước)." }),
        el("li", { html: "<strong>Số nhân</strong> (multiplier): số cho biết chép bao nhiêu lần, bit nào bật thì chép. Ký hiệu <strong>q</strong>, các bit là q₂q₁q₀." }),
        el("li", { html: "<strong>Tích</strong> (product): kết quả, ký hiệu <strong>Z</strong>, các bit Z₃Z₂Z₁Z₀…" }),
        el("li", { html: "<strong>Dịch trái k cột</strong>: viết thêm k chữ số 0 vào bên phải. Giống thập phân: 23 dịch trái một cột là 230 (nhân 10). Ở nhị phân, dịch trái k cột là <strong>nhân 2<sup>k</sup></strong>: 101₂ dịch trái 2 cột là 10100₂, tức 5 thành 20." }),
        el("li", { html: "<strong>Tích riêng phần</strong> (partial product): mỗi bit q<sub>i</sub> của số nhân cho ra một dòng. Nếu q<sub>i</sub> = 1, dòng đó là m dịch trái i cột. Nếu q<sub>i</sub> = 0, dòng đó toàn số 0." }),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Vì sao cách làm này đúng? " }),
        el("span", { html: "Số nhân q = q₃·8 + q₂·4 + q₁·2 + q₀·1 (đúng giá trị vị trí đã học). Nhân m với tổng đó thì bằng tổng của các tích m·q₃·8, m·q₂·4, m·q₁·2, m·q₀·1. Mỗi số hạng m·q<sub>i</sub>·2<sup>i</sup> chính là tích riêng phần thứ i: q<sub>i</sub> = 1 thì giữ nguyên m rồi nhân 2<sup>i</sup> (dịch trái i cột), q<sub>i</sub> = 0 thì bằng 0." }),
      ]),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> m × q = cộng các tích riêng phần; tích riêng phần thứ i = m dịch trái i cột nếu q<sub>i</sub> = 1, ngược lại là 0." }),
      exPartialCard(),

      // --- 3c: số bit của kết quả
      el("h3", { text: "Kết quả cần bao nhiêu bit?" }),
      p(
        "Cộng hai số n bit thì kết quả cần tối đa n + 1 bit. Còn <strong>nhân hai số n bit thì kết quả cần tối đa 2n bit</strong>. Lý do: số n bit lớn nhất là 2<sup>n</sup> − 1, nhân với chính nó ra (2<sup>n</sup> − 1)² = 2<sup>2n</sup> − 2<sup>n+1</sup> + 1, nhỏ hơn 2<sup>2n</sup>, nên vừa 2n bit. Ví dụ n = 4: 15 × 15 = 225, nhỏ hơn 256 = 2⁸, vừa 8 bit.",
      ),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Sai lầm hay gặp: " }),
        el("span", { html: "chỉ dành 4 bit cho tích của hai số 4 bit. Ví dụ 13 × 11 = 143, mà 4 bit chỉ chứa tới 15. Luôn viết tích bằng 2n bit (thêm số 0 ở đầu nếu cần)." }),
      ]),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> n bit × n bit → 2n bit." }),
      exampleCard("Ví dụ minh hoạ 3: 3 bit × 3 bit cần bao nhiêu bit cho tích?", {
        given: "Hai số 3 bit (n = 3). Tìm tích lớn nhất có thể có, rồi quyết định cần mấy bit để chứa nó.",
        steps: [
          ["Số 3 bit lớn nhất là <span class='mono'>111</span> = 2³ − 1 = 7.", "Số n bit lớn nhất có mọi bit bằng 1, giá trị 2<sup>n</sup> − 1."],
          ["Tích lớn nhất là 7 × 7 = 49.", "Hai thừa số đều không âm nên thừa số càng lớn thì tích càng lớn."],
          ["5 bit chứa tới 2⁵ − 1 = 31, mà 31 &lt; 49 nên 5 bit không đủ. 6 bit chứa tới 2⁶ − 1 = 63 ≥ 49 nên đủ.", "Một số vừa k bit khi nó không vượt quá 2<sup>k</sup> − 1."],
        ],
        result: "Cần <strong>6 bit</strong> = 2n, và 49 = <span class='mono'>110001</span>.",
        check: "110001₂ = 32 + 16 + 1 = 49 ✔. Công thức (2<sup>n</sup> − 1)² = 2<sup>2n</sup> − 2<sup>n+1</sup> + 1 = 64 − 16 + 1 = 49 ✔, nhỏ hơn 2<sup>2n</sup> = 64.",
        mistake: "Chỉ giữ 3 bit thấp của tích: <span class='mono'>001</span> = 1 thay vì 49. Ba bit cao bị cắt mất.",
      }),

      // --- 3d: cộng dồn từng hàng
      el("h3", { text: "Cộng dồn từng hàng một" }),
      p(
        "Mạch không cộng cả bốn dòng cùng lúc. Nó cộng <strong>hai dòng một lần</strong>: dòng 0 với dòng 1, lấy kết quả cộng với dòng 2, rồi cộng tiếp dòng 3. Vì sao làm thế? Nếu cộng bốn dòng trong cùng một cột, tổng có thể là 4 và phải nhớ sang <em>hai</em> cột. Còn cộng hai dòng một lần thì mỗi cột chỉ có hai bit và một số nhớ vào, tổng tối đa 1 + 1 + 1 = 3 = 11₂, nên chỉ nhớ <em>một</em> bit. Đó đúng là việc mạch cộng nối tiếp số nhớ ở bài trước đã làm sẵn.",
      ),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> cộng dồn từng hàng giúp mỗi cột chỉ nhớ một bit, nên dùng lại được mạch cộng toàn phần / bán phần." }),
      exAccumulateCard(),

      // --- 3e: mạch 2x2
      el("h3", { text: "Mạch nhân 2 bit × 2 bit" }),
      p("Ta viết phép nhân m₁m₀ × q₁q₀ như khi nhân tay. Mỗi ô trong bảng là một tích hai bit, tức <strong>một cổng AND</strong> (ví dụ q₀m₁ = q₀ AND m₁):"),
      mult2Layout(),
      p("Đọc từng cột từ phải sang trái, giống phép cộng tay:"),
      el("ol", { start: 0, style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Cột 0:</strong> chỉ có q₀m₀, không có gì để cộng. Vậy <strong>Z₀ = q₀m₀</strong>." }),
        el("li", { html: "<strong>Cột 1:</strong> có hai bit q₀m₁ và q₁m₀. Đây là phép cộng hai bit, đúng việc của <strong>mạch cộng bán phần</strong> (HA): <strong>Z₁ = q₀m₁ ⊕ q₁m₀</strong>, số nhớ <strong>C₀₁ = q₀m₁ · q₁m₀</strong>. (C₀₁ là số nhớ ra của cột 1, đưa sang cột 2.)" }),
        el("li", { html: "<strong>Cột 2:</strong> có bit q₁m₁ và số nhớ C₀₁ vừa nhận. Lại là hai bit, lại một HA: <strong>Z₂ = q₁m₁ ⊕ C₀₁</strong>, số nhớ <strong>C₀₂ = q₁m₁ · C₀₁</strong>. (C₀₂ là số nhớ ra của cột 2, đưa sang cột 3.)" }),
        el("li", { html: "<strong>Cột 3:</strong> chỉ còn số nhớ C₀₂. Vậy <strong>Z₃ = C₀₂</strong>." }),
      ]),
      p("Tổng cộng mạch gồm <strong>4 cổng AND</strong> và <strong>2 mạch cộng</strong>. Dòng tín hiệu: m, q đi vào các cổng AND, các tích hai bit đi vào hai bộ cộng nối với nhau bằng số nhớ C₀₁, và 4 bit Z₃Z₂Z₁Z₀ đi ra."),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Vì sao chỉ cần HA mà không cần FA? " }),
        el("span", { html: "Mỗi bộ cộng chỉ có <em>hai</em> bit vào: bộ thứ nhất nhận q₀m₁ và q₁m₀; bộ thứ hai nhận q₁m₁ và C₀₁. Không có bit thứ ba nên số nhớ vào luôn bằng 0. Nếu bạn dùng FA với C<sub>I</sub> = 0 (như nhiều tài liệu vẽ) thì kết quả vẫn y hệt, chỉ tốn cổng hơn." }),
      ]),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> mạch 2 × 2 = 4 AND tạo các tích hai bit + 2 HA cộng các cột 1 và 2; Z₀ và Z₃ không cần cộng." }),
      exampleCard("Ví dụ minh hoạ 5: mạch 2 × 2 với m = 01, q = 11 (1 × 3)", {
        given: "m₁m₀ = <span class='mono'>01</span> (m₁ = 0, m₀ = 1), q₁q₀ = <span class='mono'>11</span> (q₁ = 1, q₀ = 1). Dựa vào bảng nhân tay ở trên, tính Z₃Z₂Z₁Z₀.",
        steps: [
          ["Bốn cổng AND: q₀m₀ = 1·1 = 1; q₀m₁ = 1·0 = 0; q₁m₀ = 1·1 = 1; q₁m₁ = 1·0 = 0.", "Mỗi ô của bảng là một AND của bit q và bit m cùng ô."],
          ["Cột 0: Z₀ = q₀m₀ = 1.", "Cột 0 chỉ có một bit, không có gì để cộng."],
          ["Cột 1 (HA thứ nhất, hai ngõ vào q₀m₁ = 0 và q₁m₀ = 1): Z₁ = 0 ⊕ 1 = 1, C₀₁ = 0·1 = 0.", "HA cho bit tổng bằng XOR và số nhớ bằng AND."],
          ["Cột 2 (HA thứ hai, hai ngõ vào q₁m₁ = 0 và C₀₁ = 0): Z₂ = 0 ⊕ 0 = 0, C₀₂ = 0·0 = 0.", "Đúng quy tắc cột 2 đã nêu: cộng tích q₁m₁ với số nhớ từ cột 1."],
          ["Cột 3: Z₃ = C₀₂ = 0.", "Cột 3 chỉ nhận số nhớ ra của cột 2."],
        ],
        result: "Z₃Z₂Z₁Z₀ = <span class='mono'>0011</span> = 3.",
        check: "1 × 3 = 3 ✔. Đối chiếu nhân tay: tích 0 = <span class='mono'>01</span>, tích 1 = 01 dịch trái 1 cột = <span class='mono'>010</span>, cộng lại 01 + 10 = 11 ✔.",
        mistake: "Quên dịch trái và đặt tích q₁m₀ vào cột 0: khi đó cột 0 cộng 1 + 1 và kết quả thành <span class='mono'>0010</span> = 2, sai (đúng là 3). Mỗi ô của hàng q₁ nằm ở cột lệch trái 1 so với hàng q₀.",
      }),

      // --- 3f: mở rộng
      el("h3", { text: "Mở rộng lên 3 bit, 4 bit" }),
      p("Cách nghĩ không đổi: <strong>mỗi ô của bảng tích riêng phần là một cổng AND</strong>. Bấm các nút để xem bảng AND cho từng cỡ. Hàng i là tích riêng phần của q<sub>i</sub>, đã dịch trái i cột; mỗi cột có trọng số riêng (2<sup>0</sup>, 2<sup>1</sup>, …)."),
      dotMatrixWidget(),
      p("Đếm số cổng theo cách sắp mạch mảng (<strong>mạch nhân mảng</strong>, array multiplier: các cổng AND và bộ cộng xếp thành lưới đều):"),
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Cổng AND:</strong> n × n ô nên cần <strong>n²</strong> cổng." }),
        el("li", { html: "<strong>Bộ cộng 1 bit:</strong> có n − 1 lần cộng dồn (dòng đầu không cần cộng với ai), mỗi lần dùng một hàng n bộ cộng, nên cần <strong>n(n − 1)</strong> bộ." }),
        el("li", { html: "<strong>Số bit kết quả:</strong> 2n." }),
      ]),
      countTable(),
      p("Số cổng tăng theo bình phương: nhân gấp đôi số bit thì số cổng gần gấp bốn. Đó là lý do mạch nhân lớn tốn nhiều diện tích hơn mạch cộng rất nhiều."),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> n × n cần n² cổng AND, n(n − 1) bộ cộng 1 bit, và cho kết quả 2n bit." }),
      exampleCard("Ví dụ minh hoạ 6: đếm cổng của mạch nhân mảng 5 × 5", {
        given: "Mạch nhân mảng nhận hai số 5 bit (n = 5), một cỡ chưa có trong bảng trên. Hãy tính số cổng AND, số bộ cộng 1 bit và số bit của kết quả.",
        steps: [
          ["Cổng AND: n² = 5² = 25.", "Bảng tích riêng phần có n hàng × n cột ô, mỗi ô một cổng AND."],
          ["Bộ cộng 1 bit: n(n − 1) = 5 × 4 = 20.", "Có n − 1 = 4 lần cộng dồn (dòng 0 không cần cộng với ai), mỗi lần một hàng gồm 5 bộ cộng."],
          ["Số bit kết quả: 2n = 10.", "Quy tắc n bit × n bit cho 2n bit."],
        ],
        result: "25 cổng AND, 20 bộ cộng 1 bit, kết quả 10 bit.",
        check: "Đếm số ô AND theo từng cột của tích: 1 + 2 + 3 + 4 + 5 + 4 + 3 + 2 + 1 = 25 ✔. Tích lớn nhất 31 × 31 = 961 = <span class='mono'>1111000001</span> (10 bit), nhỏ hơn 2¹⁰ = 1024 ✔.",
        mistake: "Cho số bộ cộng bằng số cổng AND (25). Dòng đầu tiên chỉ được chép xuống chứ không cộng với dòng nào, nên số bộ cộng là n(n − 1) = 20.",
      }),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",

      // --- VD1
      el("h3", { text: "Ví dụ 1: tính tay 1101 × 1011 (13 × 11)" }),
      p("<span class='small text-2'>Đầu vào: số bị nhân m = 1101 (13), số nhân q = 1011 (11). Cả hai có n = 4 bit, nên tích dành sẵn 2n = 8 bit.</span>"),
      el("ol", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Đọc các bit của q từ phải sang trái:</strong> q₀ = 1, q₁ = 1, q₂ = 0, q₃ = 1. Bit nào bằng 1 thì cho một dòng “chép m”, bit 0 cho dòng toàn số 0." }),
        el("li", { html: "<strong>Viết bốn tích riêng phần</strong> (mỗi dòng 8 bit). Dòng thứ i là m dịch trái i cột, tức m rồi thêm i số 0 bên phải (chữ đậm là các bit của m):" }),
      ]),
      partialTable("1101", "1011", 4),
      el("ol", { start: 3, style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Cộng dồn từng hàng</strong> (đúng cách mạch làm). Mỗi bước chỉ cộng hai số, nên mỗi cột chỉ nhớ một bit:" }),
      ]),
      runningList("1101", "1011", 4),
      p("<strong>Kết quả:</strong> Z = <span class='mono'>1000 1111</span> = 128 + 8 + 4 + 2 + 1 = <strong>143</strong>. <strong>Kiểm tra:</strong> 13 × 11 = 143 ✔. Dòng của q₂ = 0 toàn số 0 nên cộng nó vào không làm tổng thay đổi (39 → 39)."),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Sai lầm hay gặp: " }),
        el("span", { html: "quên dịch trái. Nếu bạn viết dòng của q₃ là <span class='mono'>0000 1101</span> (không dịch) thay vì <span class='mono'>0110 1000</span>, tổng sẽ sai. Cách tránh: dòng i luôn kết thúc bằng đúng i số 0." }),
      ]),
      tryIt(
        "<strong>Tự thử:</strong> tính <span class='mono'>1001 × 0101</span> (9 × 5) bằng tích riêng phần. Viết 4 dòng 8 bit, cộng dồn, rồi dự đoán Z trước khi mở đáp án.",
        "q = 0101 nên q₀ = 1, q₁ = 0, q₂ = 1, q₃ = 0. Tích 0: <span class='mono'>0000 1001</span> (9). Tích 1: toàn 0. Tích 2: 1001 dịch trái 2 = <span class='mono'>0010 0100</span> (36). Tích 3: toàn 0. Cộng: 9 + 36 = 45 = <span class='mono'>0010 1101</span> ✔ (9 × 5 = 45).",
      ),

      // --- VD2
      el("h3", { text: "Ví dụ 2: mạch 2 × 2 với m = 11, q = 11 (3 × 3)" }),
      p("<span class='small text-2'>Đầu vào: m₁m₀ = 11, q₁q₀ = 11.</span> Ta để các tín hiệu đi qua mạch theo đúng thứ tự: cổng AND trước, rồi bộ cộng thứ nhất, rồi bộ cộng thứ hai."),
      mult2Steps(1, 1, 1, 1),
      p("Ghép lại: Z₃Z₂Z₁Z₀ = <span class='mono'>1001</span> = 9 ✔ (3 × 3 = 9). Chú ý đây là trường hợp lớn nhất của mạch 2 × 2, và nó dùng hết cả 4 bit của Z."),

      // --- VD3
      el("h3", { text: "Ví dụ 3: mạch 2 × 2 với m = 11, q = 10 (3 × 2)" }),
      p("<span class='small text-2'>Đầu vào: m₁m₀ = 11, q₁q₀ = 10, tức q₁ = 1, q₀ = 0.</span>"),
      mult2Steps(1, 1, 1, 0),
      p("Ghép lại: Z₃Z₂Z₁Z₀ = <span class='mono'>0110</span> = 6 ✔ (3 × 2 = 6). Nhìn kết quả: nhân với q = 10₂ chỉ làm m = 11 dịch trái một cột thành 110 (xem bài tập cuối bài)."),
      tryIt(
        "<strong>Tự thử:</strong> với m₁m₀ = 10 (số 2) và q₁q₀ = 11 (số 3), tính bốn tích hai bit, rồi Z₀, Z₁, C₀₁, Z₂, C₀₂, Z₃. Dự đoán trước: Z có phải là 0110 không?",
        "m₁ = 1, m₀ = 0, q₁ = 1, q₀ = 1. Các tích: q₀m₀ = 0, q₀m₁ = 1, q₁m₀ = 0, q₁m₁ = 1. Z₀ = 0. Z₁ = 1 ⊕ 0 = 1, C₀₁ = 1 · 0 = 0. Z₂ = 1 ⊕ 0 = 1, C₀₂ = 1 · 0 = 0. Z₃ = 0. Vậy Z = <span class='mono'>0110</span> = 6 ✔ (2 × 3).",
      ),

      // --- VD4
      el("h3", { text: "Ví dụ 4: mở rộng sang 3 bit, 111 × 101 (7 × 5)" }),
      p("<span class='small text-2'>Đầu vào: m = 111 (7), q = 101 (5), n = 3 nên tích có 2n = 6 bit.</span> Cách làm y hệt Ví dụ 1 (13 × 11) ở trên, chỉ có 3 dòng:"),
      partialTable("111", "101", 3),
      runningList("111", "101", 3),
      p("<strong>Kết quả:</strong> Z = <span class='mono'>100011</span> = 32 + 2 + 1 = <strong>35</strong> ✔ (7 × 5 = 35). Trên mạch 3 × 3 (9 cổng AND, 6 bộ cộng), các bit này đi qua đúng hai lần cộng dồn: dòng 0 + dòng 1, rồi cộng với dòng 2."),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> luôn làm theo ba bước: (1) viết tích riêng phần, (2) cộng dồn từng hàng, (3) kiểm tra bằng thập phân." }),

      // --- Ví dụ thực tế
      el("div", { class: "card card-soft-sky", style: { padding: "14px", marginTop: "12px" } }, [
        el("h3", { text: "Ví dụ thực tế: chỉnh âm lượng trong bộ xử lý tín hiệu số", style: { marginTop: 0 } }),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "Âm thanh số là dãy <strong>mẫu</strong> (mẫu: một số đo độ lớn của sóng âm tại một thời điểm). Muốn đổi âm lượng, bộ xử lý tín hiệu số (<strong>DSP</strong>) phải <em>nhân từng mẫu với một hệ số</em>. Vì vậy nhiều DSP và vi điều khiển có sẵn một khối nhân bằng phần cứng." }),
          el("li", { html: "Ví dụ nhỏ: mẫu <span class='mono'>1101</span> (13) nhân hệ số <span class='mono'>1011</span> (11) cho tích 8 bit <span class='mono'>1000 1111</span> (143), đúng là Ví dụ 1 (13 × 11, phần Ví dụ từng bước) ở trên. Nếu hiểu hệ số 11 là 11/16, ta bỏ 4 bit thấp và được <span class='mono'>1000</span> (8), nhỏ hơn mẫu gốc, tức âm lượng đã giảm." }),
          el("li", { html: "Nếu chỉ giữ 4 bit cho tích, ta mất các bit cao và mẫu bị méo nặng. Đó là lý do khối nhân phải có đủ <strong>2n bit</strong> ở ngõ ra." }),
        ]),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "<strong>Hãy thử:</strong> ở “Minh họa 1” bên dưới, đặt m = 1101 và q = 1011 để xem lại phép nhân này." }),
      ]),
    ),
  );

  // ===== 5. Minh họa 1: bảng tích riêng phần =====
  container.appendChild(
    section(
      "Minh họa 1: bảng tích riêng phần",
      p("Bấm các bit của m và q để chọn hai số 4 bit. Trước khi bấm “Bước tiếp”, hãy <strong>dự đoán</strong>: có bao nhiêu dòng tích riêng phần khác 0? Rồi cộng dồn từng hàng và xem tổng tạm thay đổi ra sao."),
      partialWidget(),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Gợi ý thử nghiệm" }),
        el("ol", { style: { lineHeight: "1.9", margin: "6px 0 0" } }, [
          el("li", { html: "Đặt q = 0100. Chỉ có một dòng khác 0. Tích có gì đặc biệt so với m? (Đây là nhân với 4.)" }),
          el("li", { html: "Đặt m = 1111 và q = 1111. Tích là bao nhiêu và có dùng hết 8 bit không?" }),
          el("li", { html: "Đặt q = 0000. Tích là bao nhiêu? Vì sao?" }),
        ]),
      ]),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> dòng nào có q<sub>i</sub> = 0 thì mờ đi và không thêm gì vào tổng; dòng có q<sub>i</sub> = 1 là m dịch trái i cột." }),
    ),
  );

  // ===== 6. Minh họa 2: mạch 2x2 =====
  container.appendChild(
    section(
      "Minh họa 2: mạch nhân 2 × 2",
      p("Bấm vào bốn ngõ vào m₁, m₀, q₁, q₀ để đổi 0 ↔ 1. Dây màu cam mang mức 1, dây màu xanh mang mức 0. Hãy <strong>tính trước bằng tay</strong> rồi dùng ô dự đoán để kiểm tra, sau đó nhìn dây nào đổi màu."),
      mult2Widget(),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Gợi ý thử nghiệm" }),
        el("ol", { style: { lineHeight: "1.9", margin: "6px 0 0" } }, [
          el("li", { html: "Đặt m = 11, q = 11. Cả bốn cổng AND cho 1. Số nhớ C₀₁ và C₀₂ đều bằng 1. Đối chiếu với Ví dụ 2 (phần Ví dụ từng bước)." }),
          el("li", { html: "Đặt q = 01. Mạch cho Z bằng gì so với m? Vì sao các cổng AND ở hàng q₁ đều cho 0?" }),
          el("li", { html: "Tìm tất cả cặp (m, q) cho Z₃ = 1. Có bao nhiêu cặp? (Gợi ý: Z₃ = C₀₂ chỉ bằng 1 khi cả ba tích q₁m₁, q₀m₁, q₁m₀ cùng bằng 1.)" }),
        ]),
      ]),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> mạch chạy một chiều từ trái sang phải: AND tạo tích hai bit, HA cộng thành Z₁ và Z₂, và số nhớ cuối thành Z₃." }),
    ),
  );

  // ===== 7. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        pitfall("❶ Quên dịch trái", "Dòng thứ i phải lùi sang trái i cột (kết thúc bằng i số 0). Viết thẳng hàng với dòng đầu thì tổng bị sai. Mẹo: kiểm tra bằng thập phân, vì dòng i luôn bằng m × 2<sup>i</sup>."),
        pitfall("❷ Dành thiếu bit cho kết quả", "Hai số n bit nhân nhau cần tới 2n bit. Giữ nguyên n bit là mất các bit cao của tích. Luôn viết tích đủ 2n bit, kể cả khi bit cao bằng 0."),
        pitfall("❸ Quên số nhớ khi cộng các dòng", "Cộng từng hàng một và ghi số nhớ của từng cột, đúng như phép cộng ở bài trước. Nếu cộng ba, bốn dòng cùng lúc, số nhớ có thể lên 2 bit và rất dễ bị bỏ sót."),
        pitfall("❹ Nhầm tích hai bit với phép cộng", "1 × 1 = 1 (AND), còn 1 + 1 = 10₂ (XOR cho bit ghi). Trong mạch nhân, <strong>AND tạo tích</strong>, còn <strong>HA/FA mới cộng</strong>. Dùng OR hay XOR để tạo tích hai bit sẽ ra kết quả sai."),
      ]),
    ),
  );

  // ===== 8. Quiz =====
  container.appendChild(
    quizSection("binary-multiplier", [
      {
        prompt: "Tích của hai bit tương ứng với cổng logic nào?",
        options: [{ label: "OR" }, { label: "XOR" }, { label: "AND" }, { label: "NAND" }],
        answer: 2,
        hint: "Chỉ phép 1 × 1 cho kết quả bằng 1.",
        explanation: "Bảng nhân một bit (0, 0, 0, 1) trùng với bảng chân trị của AND. OR cho 3 ô bằng 1, XOR cho 2 ô, NAND cho kết quả ngược với AND.",
      },
      {
        prompt: "Nhân hai số 4 bit, kết quả cần tối đa bao nhiêu bit?",
        options: [{ label: "4 bit" }, { label: "5 bit" }, { label: "8 bit" }, { label: "16 bit" }],
        answer: 2,
        hint: "Thử với 15 × 15 và so sánh với giá trị lớn nhất của 4 bit và 8 bit.",
        explanation: "15 × 15 = 225, vượt quá 4 bit (tối đa 15) và 5 bit (tối đa 31) nhưng vừa 8 bit (tối đa 255). Tổng quát n bit × n bit cần tối đa 2n bit. “5 bit” là kết quả của phép <em>cộng</em>, không phải phép nhân.",
      },
      {
        prompt: "Trong mạch nhân 2 × 2, Z₀ bằng biểu thức nào?",
        options: [
          { label: "q₀m₀" },
          { label: "q₁m₁" },
          { label: "q₀m₁ ⊕ q₁m₀" },
          { label: "C₀₂" },
        ],
        answer: 0,
        hint: "Cột 0 của phép nhân tay có mấy tích hai bit?",
        explanation: "Cột 0 chỉ có tích q₀m₀, không có gì để cộng thêm, nên Z₀ = q₀m₀. q₀m₁ ⊕ q₁m₀ là Z₁, còn C₀₂ là Z₃.",
      },
      {
        prompt: "Nhân một số nhị phân với 100₂ (tức 4) tương đương với thao tác nào?",
        options: [
          { label: "Dịch trái 2 bit" },
          { label: "Dịch phải 2 bit" },
          { label: "Cộng thêm 4" },
          { label: "Đảo tất cả các bit" },
        ],
        answer: 0,
        hint: "100₂ chỉ có một bit 1, ở vị trí bit 2.",
        explanation: "q = 100₂ chỉ có q₂ = 1 nên chỉ có một tích riêng phần khác 0, là m dịch trái 2 cột (nhân 2² = 4). Ví dụ 101₂ × 100₂ = 10100₂ (5 × 4 = 20).",
      },
      {
        prompt: "Mạch nhân 3 bit × 3 bit theo kiểu mạch mảng cần bao nhiêu cổng AND và bao nhiêu bộ cộng 1 bit?",
        options: [
          { label: "6 cổng AND, 9 bộ cộng" },
          { label: "9 cổng AND, 6 bộ cộng" },
          { label: "9 cổng AND, 9 bộ cộng" },
          { label: "6 cổng AND, 6 bộ cộng" },
        ],
        answer: 1,
        hint: "Số cổng AND là n², số bộ cộng là n(n − 1).",
        explanation: "n = 3: cổng AND = 3² = 9 (mỗi ô trong bảng 3 × 3 một cổng), bộ cộng = 3 × 2 = 6 (hai lần cộng dồn, mỗi lần một hàng 3 bộ cộng).",
      },
    ]),
  );

  // ===== 9. Bài tập tự luyện =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "Tính <span class='mono'>101 × 110</span> (5 × 6) bằng tích riêng phần. Viết các dòng 6 bit rồi kiểm tra bằng thập phân.",
        ["Liệt kê q₀, q₁, q₂ của q = 110. Bit nào bằng 1?", "Dòng của q₁ là 101 dịch trái 1 cột, dòng của q₂ là 101 dịch trái 2 cột. Dòng của q₀ toàn 0."],
        "q₀ = 0, q₁ = 1, q₂ = 1. Dòng 0: <span class='mono'>000000</span>. Dòng 1: <span class='mono'>001010</span> (10). Dòng 2: <span class='mono'>010100</span> (20). Cộng: 10 + 20 = 30 = <span class='mono'>011110</span> ✔ (5 × 6 = 30).",
      ),
      exercise(
        "Bài 2 (cơ bản, mạch 2 × 2)",
        "Mạch 2 × 2 nhận m₁m₀ = 10 và q₁q₀ = 10. Tính bốn tích hai bit, rồi Z₀, Z₁, C₀₁, Z₂, C₀₂, Z₃. Đối chiếu với phép nhân thập phân.",
        ["Viết trước m₁, m₀, q₁, q₀. Sau đó tính q₀m₀, q₀m₁, q₁m₀, q₁m₁ bằng AND.", "Z₁ và C₀₁ là kết quả của HA với hai ngõ vào q₀m₁ và q₁m₀."],
        "m₁ = 1, m₀ = 0, q₁ = 1, q₀ = 0. Các tích: q₀m₀ = 0, q₀m₁ = 0, q₁m₀ = 0, q₁m₁ = 1. Z₀ = 0. Z₁ = 0 ⊕ 0 = 0, C₀₁ = 0. Z₂ = 1 ⊕ 0 = 1, C₀₂ = 1 · 0 = 0. Z₃ = 0. Vậy Z = <span class='mono'>0100</span> = 4 ✔ (2 × 2).",
      ),
      exercise(
        "Bài 3 (vận dụng)",
        "Tính <span class='mono'>101 × 111</span> (5 × 7) bằng tích riêng phần (đổi vai trò so với Ví dụ 4 (phần Ví dụ từng bước), ở đó m = 111 và q = 101). Kết quả có giống Ví dụ 4 không? Vì sao?",
        ["Bây giờ q = 111 nên cả ba dòng đều chép m = 101.", "Các dòng là 101, 101 dịch trái 1 cột, 101 dịch trái 2 cột. Cộng từng hàng."],
        "Dòng 0: <span class='mono'>000101</span> (5). Dòng 1: <span class='mono'>001010</span> (10). Dòng 2: <span class='mono'>010100</span> (20). Cộng dồn: 5 + 10 = 15 = <span class='mono'>001111</span>, rồi 15 + 20 = 35 = <span class='mono'>100011</span>. Giống Ví dụ 4 (phần Ví dụ từng bước), vì 5 × 7 = 7 × 5: đổi chỗ số bị nhân và số nhân thì tích không đổi, dù các tích riêng phần khác nhau.",
      ),
      exercise(
        "Bài 4 (vận dụng, số 4 bit)",
        "Tính <span class='mono'>1011 × 0110</span> (11 × 6) bằng tích riêng phần. Viết tích đủ 8 bit.",
        ["Tìm các bit 1 của q = 0110 (q₁ và q₂). Hai dòng còn lại toàn 0.", "Dòng 1 = 1011 dịch trái 1 = 10110 (22). Dòng 2 = 1011 dịch trái 2 = 101100 (44).", "Cộng 22 + 44 trong nhị phân: 0001 0110 + 0010 1100."],
        "q₀ = 0, q₁ = 1, q₂ = 1, q₃ = 0. Dòng 1: <span class='mono'>0001 0110</span> (22). Dòng 2: <span class='mono'>0010 1100</span> (44). Cộng: <span class='mono'>0100 0010</span> = 64 + 2 = 66 ✔ (11 × 6 = 66). Số 66 cần 7 bit, nhưng ta vẫn viết đủ 8 bit.",
      ),
      exercise(
        "Bài 5 (giải thích bằng lời)",
        "Vì sao nhân một số nhị phân với 2, 4, 8 chỉ cần dịch trái, không cần mạch nhân? Hãy giải thích bằng lời của bạn.",
        ["10₂, 100₂, 1000₂ có mấy bit bằng 1?", "Trong số nhân, có bao nhiêu tích riêng phần khác 0? Nó trông như thế nào?"],
        "Số nhân 10₂, 100₂, 1000₂ chỉ có <strong>đúng một bit 1</strong>, nên chỉ có một tích riêng phần khác 0, và đó chính là số bị nhân dịch trái k cột (k là vị trí của bit 1). Các tích riêng phần còn lại toàn 0, không cần cộng gì thêm. Giống thập phân: nhân với 10, 100 chỉ là viết thêm một, hai số 0 ở cuối. Vì không có phép cộng nào, mạch chỉ cần nối dây lệch đi k vị trí.",
      ),
    ),
  );

  // ===== 10. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Tích của hai bit là <strong>cổng AND</strong>: 1 × 1 = 1, các trường hợp còn lại bằng 0.",
        "Nhân nhị phân = cộng các <strong>tích riêng phần</strong>: với mỗi bit q<sub>i</sub> = 1 lấy m dịch trái i cột, với q<sub>i</sub> = 0 lấy toàn số 0. Cộng dồn từng hàng để mỗi cột chỉ nhớ một bit.",
        "n bit × n bit cho kết quả tối đa <strong>2n bit</strong> (4 × 4 → 8 bit, vì 15 × 15 = 225 &lt; 256). Nhân với 2<sup>k</sup> chỉ là dịch trái k cột. Ứng dụng: bộ xử lý tín hiệu số nhân mẫu âm thanh với hệ số âm lượng bằng khối nhân phần cứng.",
        "Mạch nhân 2 × 2: Z₀ = q₀m₀; Z₁ = q₀m₁ ⊕ q₁m₀; Z₂ = q₁m₁ ⊕ C₀₁; Z₃ = C₀₂ (4 AND và 2 HA). Mạch mảng n × n cần n² cổng AND và n(n − 1) bộ cộng 1 bit.",
        "Bài tiếp theo: phép <strong>chia</strong> nhị phân. Chia dùng lại ý tưởng so sánh và phép trừ, theo kiểu “hạ bit, so sánh, trừ”.",
      ]),
    ),
  );
}

// ============================================================================
// Small UI helpers
// ============================================================================
function pitfall(title, html) {
  return el("div", { class: "card card-soft-peach" }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html }),
  ]);
}

// "Try it yourself" card: predict first, then open the answer.
function tryIt(question, answerHtml) {
  return el("div", { class: "card card-soft-lavender", style: { padding: "12px", marginTop: "8px" } }, [
    el("div", { html: question }),
    el("details", { style: { marginTop: "8px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Xem đáp án (hãy dự đoán trước)" }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px", lineHeight: "1.8" }, html: answerHtml }),
    ]),
  ]);
}

// Worked-example card: given -> steps (each with a "why it is valid" line) -> hidden answer.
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

const mono = (s) => `<span class="mono">${s}</span>`;
// "00001101" -> "0000 1101" (groups of 4 counted from the right)
const group4 = (s) => String(s).replace(/\s/g, "").replace(/\B(?=(\d{4})+$)/g, " ");
const btnOutline = (text, onclick) => el("button", { type: "button", class: "btn btn-outline btn-sm", text, onclick });

// Bits of a 2n-bit partial product. The n bits copied from m (when active) are bold,
// the padding zeros are grey, so the left shift is easy to see.
function bitsHtml(bits, shift, n, active) {
  const L = bits.length;
  let out = "";
  for (let idx = 0; idx < L; idx++) {
    const k = L - 1 - idx;
    const payload = active && k >= shift && k < shift + n;
    const style = payload ? `font-weight:700;color:${COLORS.text}` : `color:${COLORS.text3}`;
    out += `<span style="${style}">${bits[idx]}</span>`;
    if (k % 4 === 0 && k > 0) out += "&nbsp;";
  }
  return out;
}

// ============================================================================
// Worked-example helpers (every number comes from multiplySteps, never typed by hand)
// ============================================================================

// Table of the n partial products (2n bits each) for m x q.
function partialTable(mStr, qStr, n) {
  const r = multiplySteps(parseInt(mStr, 2), parseInt(qStr, 2), n);
  const head = ["Dòng", "Bit q", "Tích riêng phần (2n bit)", "Giá trị", "Cách tạo"];
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { text: h, style: { textTransform: "none", letterSpacing: "normal" } })))]),
      el("tbody", {}, r.partials.map((pp, i) => el("tr", { style: pp.qBit ? {} : { opacity: "0.6" } }, [
        el("td", { class: "mono", style: { textAlign: "center", whiteSpace: "nowrap" }, text: `Tích ${i}` }),
        el("td", { class: "mono", style: { textAlign: "center", whiteSpace: "nowrap" }, html: `q${sub(i)} = ${pp.qBit}` }),
        el("td", { class: "mono", style: { textAlign: "center", whiteSpace: "nowrap" }, html: bitsHtml(pp.bits, i, n, pp.qBit === 1) }),
        el("td", { class: "mono", style: { textAlign: "center" }, text: String(pp.value) }),
        el("td", { class: "small", style: { whiteSpace: "nowrap" }, text: pp.qBit ? (i ? `chép m, dịch trái ${i} cột` : "chép m") : "toàn số 0" }),
      ]))),
    ]),
  ]);
}

// Running (accumulated) sums, one addition at a time.
function runningList(mStr, qStr, n) {
  const r = multiplySteps(parseInt(mStr, 2), parseInt(qStr, 2), n);
  const items = r.partials.map((pp, i) => {
    const run = r.running[i];
    if (i === 0) {
      return el("li", { html: `<strong>Tích 0:</strong> bắt đầu với ${mono(group4(run.bits))} (${run.value}).` });
    }
    const prev = r.running[i - 1];
    return el("li", {
      html: `<strong>Cộng tích ${i}:</strong> ${mono(group4(prev.bits))} + ${mono(group4(pp.bits))} = ${mono(group4(run.bits))} (${prev.value} + ${pp.value} = ${run.value})` +
        (pp.qBit ? "" : ` &mdash; dòng này toàn số 0 nên tổng không đổi.`),
    });
  });
  return el("ul", { style: { lineHeight: "1.9", listStyle: "none", paddingLeft: "12px" } }, items);
}

// Worked example 2: 101 x 011 (5 x 3). Every number comes from multiplySteps.
function exPartialCard() {
  const r = multiplySteps(0b101, 0b011, 3);
  const P = r.partials, R = r.running;
  return exampleCard("Ví dụ minh hoạ 2: tích riêng phần của 101 × 011 (5 × 3)", {
    given: "Số bị nhân m = <span class='mono'>101</span> (5), số nhân q = <span class='mono'>011</span> (3). n = 3 nên mỗi dòng viết đủ 2n = 6 bit.",
    steps: [
      [`Bit của q từ phải sang trái: q₀ = ${P[0].qBit}, q₁ = ${P[1].qBit}, q₂ = ${P[2].qBit}.`, "Bit được đánh số từ 0 ở bên phải, và mỗi bit quyết định một dòng."],
      [`Tích 0 (q₀ = 1): m AND 1 = <span class='mono'>101</span>, dịch trái 0 cột, viết đủ 6 bit: ${mono(P[0].bits)} (${P[0].value}).`, "AND với 1 giữ nguyên các bit của m (Ví dụ minh hoạ 1), và dòng 0 không dịch."],
      [`Tích 1 (q₁ = 1): m AND 1 = <span class='mono'>101</span>, dịch trái 1 cột (thêm một số 0 bên phải): ${mono(P[1].bits)} (${P[1].value}).`, "Dịch trái 1 cột là nhân 2, đúng với trọng số 2¹ của q₁."],
      [`Tích 2 (q₂ = 0): m AND 0 = 000, cả dòng toàn số 0: ${mono(P[2].bits)} (0).`, "AND với 0 luôn cho 0, nên dòng này không đóng góp gì."],
      [`Cộng các dòng: ${mono(P[0].bits)} + ${mono(P[1].bits)} = ${mono(R[1].bits)} (${P[0].value} + ${P[1].value} = ${R[1].value}); cộng thêm tích 2 (toàn số 0) vẫn là ${mono(R[2].bits)}.`, "Tổng các tích riêng phần bằng m × q (phần giải thích “Vì sao cách làm này đúng”)."],
    ],
    result: `Z = ${mono(r.productBits)} = <strong>${r.product}</strong>.`,
    check: `5 × 3 = ${5 * 3} ✔, và ${r.productBits} = 8 + 4 + 2 + 1 = ${r.product}.`,
    mistake: `Không dịch trái dòng của q₁, tức viết nó là ${mono("000101")} thay vì ${mono("001010")}. Tổng thành 5 + 5 = 10 thay vì 15. Dòng i phải kết thúc bằng đúng i số 0.`,
  });
}

// Worked example 4: 111 x 111, adding all rows at once vs. one row at a time.
function exAccumulateCard() {
  const n = 3, M = 0b111;
  const r = multiplySteps(M, M, n);
  const P = r.partials, R = r.running;
  const cnt = Array(2 * n).fill(0);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) cnt[i + j] += 1;
  // add all rows at once, column by column
  let carry = 0;
  const colSteps = [];
  const outBits = [];
  for (let k = 0; k < 2 * n; k++) {
    const t = cnt[k] + carry;
    outBits.push(t & 1);
    colSteps.push(`cột ${k}: ${cnt[k]} bit 1${carry ? " + số nhớ " + carry : ""} = ${t}, ghi ${t & 1}, nhớ ${t >> 1}`);
    carry = t >> 1;
  }
  const allAtOnce = outBits.slice().reverse().join("");
  return exampleCard("Ví dụ minh hoạ 4: vì sao cộng từng hàng một? Thử với 111 × 111 (7 × 7)", {
    given: "m = q = <span class='mono'>111</span> (7), nên cả ba bit q đều bằng 1 và ba dòng đều chép m. So sánh hai cách cộng: cộng cả ba dòng một lượt, và cộng dồn từng hàng.",
    steps: [
      [`Ba dòng: ${mono(P[0].bits)}, ${mono(P[1].bits)}, ${mono(P[2].bits)}.`, "Mỗi dòng là m dịch trái i cột vì q<sub>i</sub> = 1."],
      [`Cách 1, cộng cả ba dòng một lượt. Số bit 1 trong từng cột 0 đến 5 là ${cnt.join(", ")}. Từ phải sang trái: ${colSteps.join("; ")}.`, "Mỗi cột cộng các bit 1 của nó cùng số nhớ từ cột bên phải, như phép cộng tay."],
      [`Cột 2 có tổng 4 = ${mono("100")}: ghi 0 và nhớ <strong>2</strong>, tức số nhớ đã cần hai bit (cột 3 cũng gặp lại tổng 4). Ghép các bit ghi được ta có ${mono(allAtOnce)}.`, "Số nhớ lớn hơn 1 không đi vừa một dây nhớ của mạch cộng toàn phần, nên mạch không làm theo cách này."],
      [`Cách 2, cộng dồn từng hàng: ${mono(P[0].bits)} + ${mono(P[1].bits)} = ${mono(R[1].bits)} (${P[0].value} + ${P[1].value} = ${R[1].value}); rồi ${mono(R[1].bits)} + ${mono(P[2].bits)} = ${mono(R[2].bits)} (${R[1].value} + ${P[2].value} = ${R[2].value}).`, "Mỗi lần chỉ cộng hai số, nên mỗi cột có tối đa hai bit và một số nhớ vào, tổng tối đa 3 và chỉ nhớ một bit."],
    ],
    result: `Cả hai cách cho cùng ${mono(r.productBits)} = ${r.product}.`,
    check: `7 × 7 = ${7 * 7} ✔, và hai cách cộng cho cùng một chuỗi bit ${allAtOnce === r.productBits ? "✔" : "✘"}.`,
    mistake: "Ở cột 2, thấy tổng 4 mà chỉ nhớ 1 sang cột 3. Số nhớ phải là 2, nên bỏ sót một đơn vị và kết quả thành <span class='mono'>101001</span> = 41 thay vì 49.",
  });
}

// All signals of the 2 x 2 multiplier.
function mult2(m1, m0, q1, q0) {
  const a = q0 & m0, b = q0 & m1, c = q1 & m0, d = q1 & m1;
  const z0 = a;
  const z1 = b ^ c, c01 = b & c;
  const z2 = d ^ c01, c02 = d & c01;
  const z3 = c02;
  return { a, b, c, d, z0, z1, c01, z2, c02, z3 };
}

// Ordered list for one 2 x 2 example (AND gates, then HA 1, then HA 2).
function mult2Steps(m1, m0, q1, q0) {
  const s = mult2(m1, m0, q1, q0);
  const b = (x) => `<strong>${x}</strong>`;
  return el("ol", { style: { lineHeight: "1.9" } }, [
    el("li", { html: `<strong>Bốn cổng AND</strong> (mỗi cổng một tích hai bit): q₀m₀ = ${q0}·${m0} = ${b(s.a)}; q₀m₁ = ${q0}·${m1} = ${b(s.b)}; q₁m₀ = ${q1}·${m0} = ${b(s.c)}; q₁m₁ = ${q1}·${m1} = ${b(s.d)}.` }),
    el("li", { html: `<strong>Cột 0:</strong> Z₀ = q₀m₀ = ${b(s.z0)}.` }),
    el("li", { html: `<strong>HA thứ nhất</strong> (cộng q₀m₁ và q₁m₀): Z₁ = ${s.b} ⊕ ${s.c} = ${b(s.z1)}, C₀₁ = ${s.b}·${s.c} = ${b(s.c01)}.` }),
    el("li", { html: `<strong>HA thứ hai</strong> (cộng q₁m₁ và C₀₁): Z₂ = ${s.d} ⊕ ${s.c01} = ${b(s.z2)}, C₀₂ = ${s.d}·${s.c01} = ${b(s.c02)}.` }),
    el("li", { html: `<strong>Cột 3:</strong> Z₃ = C₀₂ = ${b(s.z3)}.` }),
  ]);
}

// Layout of the 2 x 2 hand multiplication: every cell is one AND gate.
function mult2Layout() {
  const cols = [3, 2, 1, 0];
  const cell = (t, o = {}) => el("td", {
    class: "mono",
    style: { textAlign: "center", padding: "6px 10px", minWidth: "58px", ...(o.style || {}) },
    html: t,
  });
  const row = (label, cells, o = {}) => el("tr", {}, [
    el("th", { class: "small", style: { textTransform: "none", letterSpacing: "normal", textAlign: "right", whiteSpace: "nowrap", fontWeight: "400", color: COLORS.text2 }, html: label }),
    ...cells.map((c) => cell(c === null ? "" : c, o)),
  ]);
  const and = (qi, mj) => `<span style="background:${COLORS.logic1Bg};padding:2px 5px;border-radius:5px">q${sub(qi)}m${sub(mj)}</span>`;
  const gray = (t) => `<span style="color:${COLORS.text3}">${t}</span>`;
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl", style: { width: "auto", margin: "0 auto", fontSize: "15px", borderCollapse: "collapse" } }, [
      el("thead", {}, [el("tr", {}, [el("th", { class: "small", style: { textTransform: "none", letterSpacing: "normal", color: COLORS.text3, fontWeight: "400" }, text: "Cột" }),
        ...cols.map((k) => el("th", { class: "small", style: { textTransform: "none", letterSpacing: "normal", color: COLORS.text3, fontWeight: "400" }, text: String(k) }))])]),
      el("tbody", {}, [
        row("m", [null, null, "m₁", "m₀"]),
        row("× q", [null, null, "q₁", "q₀"], { style: { borderBottom: `2px solid ${COLORS.text}` } }),
        row("Tích 0 (q₀)", [null, null, and(0, 1), and(0, 0)]),
        row("Tích 1 (q₁, dịch trái 1)", [null, and(1, 1), and(1, 0), gray("0")], { style: { borderBottom: `2px solid ${COLORS.text}` } }),
        row("Z", ["Z₃", "Z₂", "Z₁", "Z₀"], { style: { fontWeight: "700" } }),
      ]),
    ]),
    el("div", { class: "small text-2", style: { textAlign: "center", marginTop: "6px" }, html: "Mỗi ô tô màu là một cổng AND. Số 0 xám là chỗ trống do dịch trái." }),
  ]);
}

// Table: how many gates an n x n array multiplier needs.
function countTable() {
  const rows = [[2], [3], [4], [8]];
  const head = ["n", "Cổng AND (n²)", "Bộ cộng 1 bit (n(n − 1))", "Bit kết quả (2n)"];
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { text: h, style: { textTransform: "none", letterSpacing: "normal" } })))]),
      el("tbody", {}, rows.map(([n]) => el("tr", {}, [
        `${n} × ${n}`, n * n, n * (n - 1), 2 * n,
      ].map((v) => el("td", { class: "mono", style: { textAlign: "center" }, text: String(v) }))))),
    ]),
    el("div", { class: "small text-2", style: { textAlign: "center", marginTop: "6px" }, text: "Dòng 8 × 8 tính theo cùng công thức." }),
  ]);
}

// Picture of the AND array for n = 2, 3, 4: cell (row i, column i + j) is the gate q_i AND m_j.
function dotMatrixWidget() {
  const st = { n: 3 };
  const card = el("div", { class: "card" });
  const bar = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginBottom: "8px" } });
  const body = el("div");
  const info = el("div", { class: "small", style: { marginTop: "8px", textAlign: "center" } });
  card.append(bar, body, info);
  const tints = [COLORS.mint, COLORS.sky, COLORS.peach, COLORS.lavender];

  function paint() {
    const n = st.n;
    bar.replaceChildren(
      el("span", { class: "small", text: "Số bit n:" }),
      ...[2, 3, 4].map((v) => el("button", {
        type: "button",
        class: v === n ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm",
        text: `${v} × ${v}`,
        onclick: () => { st.n = v; paint(); },
      })),
    );
    const cols = [];
    for (let k = 2 * n - 1; k >= 0; k--) cols.push(k);
    const tdStyle = { textAlign: "center", padding: "5px 6px", minWidth: "50px", whiteSpace: "nowrap" };
    const rows = [];
    for (let i = 0; i < n; i++) {
      rows.push(el("tr", {}, [
        el("th", { class: "small", style: { textTransform: "none", letterSpacing: "normal", textAlign: "right", whiteSpace: "nowrap", fontWeight: "400", color: COLORS.text2 }, html: `Tích ${i} (q${sub(i)})` }),
        ...cols.map((k) => {
          const j = k - i;
          if (j >= 0 && j < n) {
            return el("td", { class: "mono", style: { ...tdStyle, background: tints[i % tints.length], borderRadius: "6px", border: `2px solid ${COLORS.bg}` }, text: `q${sub(i)}m${sub(j)}` });
          }
          return el("td", { class: "mono", style: { ...tdStyle, color: COLORS.text3 }, text: k < i ? "0" : "" });
        }),
      ]));
    }
    body.replaceChildren(el("div", { style: { overflowX: "auto" } }, [
      el("table", { style: { borderCollapse: "collapse", margin: "0 auto", fontSize: "14px" } }, [
        el("thead", {}, [el("tr", {}, [el("th", { class: "small", style: { textTransform: "none", letterSpacing: "normal", color: COLORS.text3, fontWeight: "400" }, text: "Cột" }),
          ...cols.map((k) => el("th", { class: "small", style: { textTransform: "none", letterSpacing: "normal", color: COLORS.text3, fontWeight: "400" }, text: String(k) }))])]),
        el("tbody", {}, rows),
      ]),
    ]));
    info.innerHTML = `Bảng ${n} × ${n} có ${n} × ${n} = <strong>${n * n}</strong> ô, tức ${n * n} cổng AND. Tích có tối đa ${2 * n} cột, tức ${2 * n} bit. Số 0 xám là chỗ trống do dịch trái.`;
  }
  paint();
  return card;
}

// ============================================================================
// Interactive widget 1: partial products, one row at a time (4 x 4 bits)
// ============================================================================
function partialWidget() {
  const n = 4;
  const st = { m: 0b1011, q: 0b0101, shown: 0, guess: null };
  const card = el("div", { class: "card" });
  const body = el("div");
  const reset = () => { st.shown = 0; st.guess = null; paint(); };

  const rowM = bitRow({ n, value: st.m, labels: "m", onChange: (v) => { st.m = v; reset(); } });
  const rowQ = bitRow({ n, value: st.q, labels: "q", onChange: (v) => { st.q = v; reset(); } });
  card.append(
    el("div", { class: "small text-2", style: { marginBottom: "2px" }, text: "Số bị nhân m" }), rowM,
    el("div", { class: "small text-2", style: { margin: "8px 0 2px" }, text: "Số nhân q" }), rowQ,
    body,
  );

  function paint() {
    const r = multiplySteps(st.m, st.q, n);
    const nonZero = r.partials.filter((x) => x.qBit === 1).length;
    const done = st.shown >= n;
    body.replaceChildren();

    // prediction
    const fb = el("div", { class: "small", style: { marginTop: "6px", lineHeight: "1.8" } });
    if (st.guess !== null) {
      fb.innerHTML = st.guess === nonZero
        ? `<strong>Đúng.</strong> Có ${nonZero} bit q bằng 1 nên có ${nonZero} dòng khác 0.`
        : `<strong>Chưa đúng.</strong> Mỗi bit q<sub>i</sub> = 1 cho một dòng “chép m”; q = ${st.q.toString(2).padStart(n, "0")} có ${nonZero} bit 1, nên có <strong>${nonZero}</strong> dòng khác 0.`;
    }
    body.appendChild(el("div", { class: "card card-soft-lavender", style: { padding: "10px", marginTop: "10px" } }, [
      el("div", { html: "<strong>Dự đoán:</strong> có bao nhiêu dòng tích riêng phần khác 0?" }),
      el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "6px" } },
        [0, 1, 2, 3, 4].map((g) => el("button", {
          type: "button",
          class: st.guess === g ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm",
          text: String(g),
          onclick: () => { st.guess = g; paint(); },
        }))),
      fb,
    ]));

    // table
    const head = ["Dòng", "Bit q", "Tích riêng phần (8 bit)", "Cộng dồn đến dòng này"];
    const trs = r.partials.map((pp, i) => {
      const shown = i < st.shown;
      return el("tr", { style: shown && !pp.qBit ? { opacity: "0.55" } : {} }, [
        el("td", { class: "mono", style: { textAlign: "center", whiteSpace: "nowrap" }, text: `Tích ${i}` }),
        el("td", { class: "mono", style: { textAlign: "center", whiteSpace: "nowrap" }, html: `q${sub(i)} = ${pp.qBit}` }),
        el("td", { class: "mono", style: { textAlign: "center", whiteSpace: "nowrap" }, html: shown ? bitsHtml(pp.bits, i, n, pp.qBit === 1) : "?" }),
        el("td", { class: "mono", style: { textAlign: "center", whiteSpace: "nowrap", fontWeight: "700", background: shown && i === st.shown - 1 ? COLORS.butter : "transparent" },
          html: shown ? `${group4(r.running[i].bits)} <span class="small" style="font-weight:400;color:${COLORS.text3}">(${r.running[i].value})</span>` : "" }),
      ]);
    });
    body.appendChild(el("div", { style: { overflowX: "auto", marginTop: "10px" } }, [
      el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
        el("thead", {}, [el("tr", {}, head.map((h) => el("th", { text: h, style: { textTransform: "none", letterSpacing: "normal" } })))]),
        el("tbody", {}, trs),
      ]),
    ]));

    // explanation of the step just shown
    const cur = st.shown - 1;
    let msg;
    if (st.shown === 0) {
      msg = "Bấm <b>Bước tiếp</b> để hiện từng dòng và cộng dồn. Chữ đậm là các bit chép từ m, chữ xám là số 0 đệm.";
    } else if (done) {
      const A = st.m, B = st.q;
      msg = `<b>Xong.</b> Z = <b class="mono">${group4(r.productBits)}</b> = <b>${r.product}</b>. Kiểm tra: ${A} × ${B} = ${A * B} ${A * B === r.product ? "✔" : "✘"}.`;
    } else {
      const pp = r.partials[cur];
      msg = pp.qBit
        ? `q${sub(cur)} = 1 nên dòng ${cur} là m dịch trái ${cur} cột` + (cur ? ", rồi cộng vào tổng tạm." : ", đây là tổng tạm đầu tiên.")
        : `q${sub(cur)} = 0 nên dòng ${cur} toàn số 0, tổng tạm giữ nguyên.`;
    }
    body.appendChild(el("div", { class: "small", style: { marginTop: "10px", minHeight: "40px", padding: "8px 10px", background: COLORS.surface2, borderRadius: "8px", lineHeight: "1.8" }, html: msg }));

    body.appendChild(el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "10px" } }, [
      el("button", { type: "button", class: "btn btn-primary btn-sm", text: "Bước tiếp", disabled: done, onclick: () => { st.shown += 1; paint(); } }),
      el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Hiện tất cả", disabled: done, onclick: () => { st.shown = n; paint(); } }),
      el("button", { type: "button", class: "btn btn-outline btn-sm", text: "Làm lại", disabled: st.shown === 0, onclick: () => { st.shown = 0; paint(); } }),
    ]));
  }
  paint();
  return card;
}

// ============================================================================
// Interactive widget 2: the 2 x 2 multiplier circuit (4 AND gates + 2 half adders)
// ============================================================================
function svgTxt(svg, x, y, str, o = {}) {
  const t = document.createElementNS(SVG_NS, "text");
  t.setAttribute("x", x);
  t.setAttribute("y", y);
  t.setAttribute("font-size", o.size || "12");
  t.setAttribute("font-family", o.mono ? "monospace" : "Inter");
  t.setAttribute("fill", o.fill || COLORS.text2);
  t.setAttribute("text-anchor", o.anchor || "middle");
  if (o.weight) t.setAttribute("font-weight", o.weight);
  t.style.pointerEvents = "none";
  t.textContent = str;
  svg.appendChild(t);
  return t;
}

function dot(svg, x, y, value) {
  const c = document.createElementNS(SVG_NS, "circle");
  c.setAttribute("cx", x);
  c.setAttribute("cy", y);
  c.setAttribute("r", "3.5");
  c.setAttribute("fill", value === 1 ? COLORS.peachDeep : COLORS.skyDeep);
  svg.appendChild(c);
}

function mult2Widget() {
  const st = { m1: 1, m0: 1, q1: 1, q0: 0, guess: null };
  const card = el("div", { class: "card" });
  const W = 640, H = 436;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.style.width = W + "px";
  svg.style.maxWidth = "none";
  svg.style.display = "block";
  svg.style.margin = "0 auto";
  const info = el("div", { class: "small", style: { textAlign: "center", marginTop: "8px", lineHeight: "1.8" } });
  const fb = el("div", { class: "small", style: { marginTop: "6px", lineHeight: "1.8" } });

  const sel = el("select", { "aria-label": "Dự đoán giá trị của tích", style: { padding: "6px 8px", borderRadius: "8px", border: `1px solid ${COLORS.borderStrong}` } });
  sel.appendChild(el("option", { value: "", text: "Chọn…" }));
  for (let v = 0; v <= 9; v++) sel.appendChild(el("option", { value: String(v), text: String(v) }));
  sel.addEventListener("change", () => { st.guess = sel.value === "" ? null : Number(sel.value); fb.innerHTML = ""; });
  const predict = el("div", { class: "card card-soft-lavender", style: { padding: "10px", marginBottom: "10px" } }, [
    el("div", { html: "<strong>Dự đoán:</strong> với m và q đang chọn, tích m × q (thập phân) là bao nhiêu?" }),
    el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginTop: "6px" } }, [
      sel,
      btnOutline("Kiểm tra", () => {
        if (st.guess === null) { fb.innerHTML = "Hãy chọn một số trong ô bên trái trước."; return; }
        const M = st.m1 * 2 + st.m0, Q = st.q1 * 2 + st.q0;
        fb.innerHTML = st.guess === M * Q
          ? `<strong>Đúng.</strong> ${M} × ${Q} = ${M * Q}. Mạch cũng cho Z = ${(M * Q).toString(2).padStart(4, "0")}.`
          : `<strong>Chưa đúng.</strong> m = ${M}, q = ${Q} nên tích là <strong>${M * Q}</strong>. Hãy nhìn các dây của mạch để thấy vì sao.`;
      }),
    ]),
    fb,
  ]);
  card.append(predict, el("div", { style: { overflowX: "auto", paddingBottom: "4px" } }, [svg]), info);

  const w = (pts, v) => drawWire(svg, pts, v, { width: 2.5 });
  const outPort = (x, y, label, v) => {
    drawPort(svg, x, y, null, v);
    svgTxt(svg, x + 16, y + 4, label, { size: "13", weight: "700", anchor: "start", fill: COLORS.text });
  };

  function paint() {
    svg.replaceChildren();
    const { m1, m0, q1, q0 } = st;
    const s = mult2(m1, m0, q1, q0);
    const busX = { m1: 40, m0: 80, q1: 120, q0: 160 };
    const val = { m1, m0, q1, q0 };
    const portY = 36;
    const gateX = 220;
    const gy = [70, 150, 230, 310];

    // gates: [yTop, key on input A, key on input B, output value]
    const spec = [["q0", "m0", s.a], ["q0", "m1", s.b], ["q1", "m0", s.c], ["q1", "m1", s.d]];
    const gates = spec.map((_, i) => drawGate(svg, "AND", gateX, gy[i]));

    // buses end at the lowest gate input they feed
    const bottom = { m1: 0, m0: 0, q1: 0, q0: 0 };
    spec.forEach(([ka, kb], i) => {
      bottom[ka] = Math.max(bottom[ka], gates[i].inA.y);
      bottom[kb] = Math.max(bottom[kb], gates[i].inB.y);
    });
    for (const k of Object.keys(busX)) w([{ x: busX[k], y: portY }, { x: busX[k], y: bottom[k] }], val[k]);
    spec.forEach(([ka, kb], i) => {
      w([{ x: busX[ka], y: gates[i].inA.y }, gates[i].inA], val[ka]);
      w([{ x: busX[kb], y: gates[i].inB.y }, gates[i].inB], val[kb]);
      dot(svg, busX[ka], gates[i].inA.y, val[ka]);
      dot(svg, busX[kb], gates[i].inB.y, val[kb]);
    });

    // half adders
    const ha1 = adderBlock(svg, 380, 160, {
      title: "HA",
      inputs: [{ label: "X", side: "left", value: s.b }, { label: "Y", side: "left", value: s.c }],
      outputs: [{ label: "S", side: "right", value: s.z1 }, { label: "C_O", side: "bottom", value: s.c01 }],
      w: 90, h: 60,
    });
    const ha2 = adderBlock(svg, 380, 300, {
      title: "HA",
      inputs: [{ label: "X", side: "left", value: s.c01 }, { label: "Y", side: "left", value: s.d }],
      outputs: [{ label: "S", side: "right", value: s.z2 }, { label: "C_O", side: "bottom", value: s.c02 }],
      w: 90, h: 60,
    });

    // gate outputs
    const o = gates.map((g) => g.out);
    w([o[0], { x: 570, y: o[0].y }], s.a);
    w([o[1], { x: 320, y: o[1].y }, { x: 320, y: ha1.pins.X.y }, ha1.pins.X], s.b);
    w([o[2], { x: 340, y: o[2].y }, { x: 340, y: ha1.pins.Y.y }, ha1.pins.Y], s.c);
    w([o[3], { x: 310, y: o[3].y }, { x: 310, y: ha2.pins.Y.y }, ha2.pins.Y], s.d);
    // carry C01 from HA1 down to HA2 input X
    const c1 = ha1.pins.C_O, x2 = ha2.pins.X;
    w([c1, { x: c1.x, y: c1.y + 26 }, { x: 350, y: c1.y + 26 }, { x: 350, y: x2.y }, x2], s.c01);
    // outputs
    w([ha1.pins.S, { x: 570, y: ha1.pins.S.y }], s.z1);
    w([ha2.pins.S, { x: 570, y: ha2.pins.S.y }], s.z2);
    const c2 = ha2.pins.C_O;
    w([c2, { x: c2.x, y: 410 }, { x: 570, y: 410 }], s.c02);

    // labels on the wires
    svgTxt(svg, 292, o[0].y - 8, "q₀m₀", { size: "10", fill: COLORS.text3, anchor: "start" });
    svgTxt(svg, 292, o[1].y - 8, "q₀m₁", { size: "10", fill: COLORS.text3, anchor: "start" });
    svgTxt(svg, 292, o[2].y - 8, "q₁m₀", { size: "10", fill: COLORS.text3, anchor: "start" });
    svgTxt(svg, 292, o[3].y - 8, "q₁m₁", { size: "10", fill: COLORS.text3, anchor: "start" });
    svgTxt(svg, c1.x + 8, c1.y + 20, "C₀₁", { size: "11", fill: COLORS.peachDeep, weight: "700", anchor: "start" });
    svgTxt(svg, c2.x + 8, 404, "C₀₂", { size: "11", fill: COLORS.peachDeep, weight: "700", anchor: "start" });
    gates.forEach((g, i) => svgTxt(svg, gateX + 28, gy[i] + 24, "AND", { size: "9", fill: COLORS.text3 }));

    // output ports
    outPort(570, o[0].y, "Z₀", s.z0);
    outPort(570, ha1.pins.S.y, "Z₁", s.z1);
    outPort(570, ha2.pins.S.y, "Z₂", s.z2);
    outPort(570, 410, "Z₃", s.z3);

    // input ports (click to toggle) are drawn last so they sit on top of the buses
    for (const [k, label] of [["m1", "m₁"], ["m0", "m₀"], ["q1", "q₁"], ["q0", "q₀"]]) {
      const x = busX[k];
      const hit = document.createElementNS(SVG_NS, "g");
      svg.appendChild(hit);
      drawPort(hit, x, portY, null, val[k]);
      svgTxt(hit, x, portY - 15, label, { size: "12", weight: "600" });
      hit.style.cursor = "pointer";
      hit.setAttribute("role", "button");
      hit.setAttribute("aria-label", `${label}, bấm để đổi 0 và 1`);
      hit.addEventListener("click", () => { st[k] ^= 1; fb.innerHTML = ""; paint(); });
    }

    const M = m1 * 2 + m0, Q = q1 * 2 + q0, Z = M * Q;
    info.innerHTML =
      `Các tích hai bit: q₀m₀ = <b>${s.a}</b>, q₀m₁ = <b>${s.b}</b>, q₁m₀ = <b>${s.c}</b>, q₁m₁ = <b>${s.d}</b>` +
      `<br>Z₃Z₂Z₁Z₀ = <b class="mono">${s.z3}${s.z2}${s.z1}${s.z0}</b> = ${Z}` +
      `<br>m × q = (${m1}${m0})<sub>2</sub> × (${q1}${q0})<sub>2</sub> = ${M} × ${Q} = ${M * Q} ${Z === parseInt(`${s.z3}${s.z2}${s.z1}${s.z0}`, 2) ? "✔" : "✘"}`;
  }
  paint();
  return card;
}
