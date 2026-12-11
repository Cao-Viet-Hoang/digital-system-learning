// Lesson 28: Mạch so sánh (Comparator) — 1 bit, 2 bit, và 2 bit có chức năng mở rộng.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { sub } from "../utils/mux.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const ov = (t) => `<span style="text-decoration:overline">${t}</span>`;
const XNOR = "⊙";

export default {
  id: "comparator",
  order: 28,
  title: "Mạch so sánh (Comparator)",
  subtitle: "So sánh hai số nhị phân: A lớn hơn, bằng, hay nhỏ hơn B?",
  objective:
    "Lập bảng chân trị và biểu thức cho mạch so sánh 1 bit và 2 bit; giải thích vì sao phải so sánh từ bit cao xuống bit thấp; khảo sát mạch so sánh 2 bit có chức năng mở rộng và ghép hai mạch 2 bit thành mạch so sánh 4 bit.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Bài toán trực quan =====
  container.appendChild(
    section(
      "Mạch so sánh là gì?",
      p(
        "Bạn so sánh hai số <strong>47</strong> và <strong>52</strong> thế nào? Bạn <em>không</em> cần nhìn hết các chữ số: chỉ cần thấy chữ số hàng chục 4 &lt; 5 là kết luận ngay 47 &lt; 52. Chỉ khi hàng chục <em>bằng nhau</em> (ví dụ 47 và 43) ta mới phải xét tiếp hàng đơn vị.",
      ),
      p(
        "<strong>Mạch so sánh (comparator)</strong> làm đúng việc đó với số nhị phân. Nó nhận hai số A và B, và cho biết quan hệ giữa chúng qua <strong>ba ngõ ra</strong>:",
      ),
      el("div", { class: "grid grid-3", style: { gap: "10px" } }, [
        outInfoCard("G", "A &gt; B", "Greater — lớn hơn", COLORS.logic1Bg),
        outInfoCard("E", "A = B", "Equal — bằng", COLORS.successBg),
        outInfoCard("L", "A &lt; B", "Less — nhỏ hơn", COLORS.logic0Bg),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Ý tưởng cốt lõi: " }),
        el("span", { html: "với mọi cặp A, B thì <strong>có đúng một</strong> trong ba ngõ ra G, E, L bằng 1 (hai ngõ còn lại bằng 0). Và ta luôn so sánh <strong>từ bit cao nhất xuống</strong> — giống cách so sánh số thập phân." }),
      ]),
      p("<span class='small text-2'>Trong giáo trình, ba ngõ ra này được ký hiệu O<sub>(A&gt;B)</sub>, O<sub>(A=B)</sub>, O<sub>(A&lt;B)</sub>. Bài này viết gọn là G, E, L cho dễ đọc công thức.</span>"),
      p("Mạch so sánh là một <em>mạch tổ hợp</em> (combinational circuit — ngõ ra chỉ phụ thuộc vào ngõ vào hiện tại). Vì vậy ta thiết kế nó bằng đúng quy trình đã học: bảng chân trị → biểu thức → rút gọn → sơ đồ cổng."),
    ),
  );

  // ===== 2. So sánh 1 bit =====
  container.appendChild(
    section(
      "Bước khởi động: so sánh hai số 1 bit",
      p("Bắt đầu từ trường hợp nhỏ nhất: A và B mỗi số chỉ có 1 bit. Chỉ có 4 tổ hợp ngõ vào:"),
      oneBitTable(),
      p("Đọc từng cột ngõ ra trong bảng, mỗi cột chỉ có <strong>một</strong> hàng bằng 1 (riêng E có hai), nên viết biểu thức rất dễ:"),
      el("div", { class: "card mono", style: { padding: "14px", lineHeight: "2.1", fontSize: "16px", textAlign: "center" } }, [
        el("div", { html: "G = A · " + ov("B") + "&nbsp;&nbsp;&nbsp;<span class='small text-3'>(A = 1 và B = 0)</span>" }),
        el("div", { html: "L = " + ov("A") + " · B&nbsp;&nbsp;&nbsp;<span class='small text-3'>(A = 0 và B = 1)</span>" }),
        el("div", { html: "E = " + ov("A") + ov("B") + " + AB = " + ov("A ⊕ B") + " = A " + XNOR + " B" }),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Nhận xét: " }),
        el("span", { html: "E chính là cổng <strong>XNOR</strong> (ký hiệu " + XNOR + ") — cho ra 1 khi hai bit giống nhau. Ngoài ra <span class='mono'>E = " + ov("G + L") + "</span>: hai số bằng nhau khi “không lớn hơn mà cũng không nhỏ hơn”." }),
      ]),
      exampleCard("Ví dụ minh hoạ 1: so sánh 1 bit bằng biểu thức", {
        given: "Tính G, E, L bằng ba biểu thức ở trên, lần lượt cho (A, B) = (1, 0) và (A, B) = (1, 1).",
        steps: [
          ["(A, B) = (1, 0): " + ov("B") + " = 1, " + ov("A") + " = 0. G = A·" + ov("B") + " = 1·1 = 1; L = " + ov("A") + "·B = 0·0 = 0.", "Chỉ cần thay bit vào biểu thức; phủ định của B = 0 là 1."],
          ["E = " + ov("A") + ov("B") + " + AB = 0·1 + 1·0 = 0 + 0 = 0.", "Cả hai số hạng của E đều bằng 0 vì A và B khác nhau."],
          ["(A, B) = (1, 1): " + ov("B") + " = 0, " + ov("A") + " = 0. G = 1·0 = 0; L = 0·1 = 0; E = 0·0 + 1·1 = 1.", "Hai bit giống nhau nên số hạng AB bật E lên 1, còn G và L bị khoá bởi bit phủ định bằng 0."],
        ],
        result: "(1, 0) ⇒ G E L = 1 0 0 (A &gt; B). (1, 1) ⇒ G E L = 0 1 0 (A = B).",
        check: "Đối chiếu bảng chân trị ở trên: hàng A = 1, B = 0 là 1 0 0; hàng A = 1, B = 1 là 0 1 0. Mỗi trường hợp đúng một ngõ ra bằng 1 (thử cả 4 tổ hợp đều khớp bảng).",
        mistake: "Với (A, B) = (1, 0) mà lấy E = A ⊕ B = 1 là sai: XOR cho 1 khi hai bit <em>khác</em> nhau, còn E phải là XNOR (1 khi giống nhau), nên E = 0.",
      }),
      p("Mạch so sánh 1 bit này là <strong>viên gạch</strong> để xây mạch so sánh nhiều bit. Ở phần sau, ta gọi kết quả so sánh riêng từng bit là g<sub>i</sub>, e<sub>i</sub>, l<sub>i</sub> (chữ thường, chỉ số i là vị trí bit)."),
    ),
  );

  // ===== 3. Khảo sát mạch so sánh 2 bit =====
  container.appendChild(
    section(
      "Khảo sát mạch so sánh 2 số nhị phân 2 bit",
      p(
        "<strong>Bài toán:</strong> so sánh A = A₁A₀ với B = B₁B₀ (A₁, B₁ là bit cao — MSB; A₀, B₀ là bit thấp — LSB). Mạch có 4 ngõ vào nên bảng chân trị có 2⁴ = <strong>16 hàng</strong>.",
      ),
      p("<strong>Cách lập bảng:</strong> với mỗi hàng, đổi A₁A₀ và B₁B₀ sang thập phân rồi so sánh. Ví dụ hàng <span class='mono'>A₁A₀B₁B₀ = 1001</span>: A = 10₂ = 2, B = 01₂ = 1 ⇒ A &gt; B ⇒ G = 1, E = 0, L = 0."),
      compare2Table(),
      el("h3", { text: "Lập biểu thức bằng cách suy luận" }),
      p("Có thể dùng bìa Karnaugh 4 biến cho từng ngõ ra, nhưng có một cách <em>dễ hiểu hơn</em>: dùng đúng quy tắc “xét bit cao trước”."),
      el("div", { class: "grid grid-3", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
          el("h3", { text: "A = B khi…", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "<strong>cả hai</strong> cặp bit đều bằng nhau:" }),
          el("div", { class: "mono", style: { textAlign: "center" }, html: "E = e₁ · e₀" }),
          el("div", { class: "mono small", style: { textAlign: "center", marginTop: "4px" }, html: "= (A₁" + XNOR + "B₁)(A₀" + XNOR + "B₀)" }),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("h3", { text: "A > B khi…", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "bit cao A₁ &gt; B₁, <strong>hoặc</strong> bit cao bằng nhau và bit thấp A₀ &gt; B₀:" }),
          el("div", { class: "mono", style: { textAlign: "center" }, html: "G = g₁ + e₁ · g₀" }),
          el("div", { class: "mono small", style: { textAlign: "center", marginTop: "4px" }, html: "= A₁" + ov("B₁") + " + (A₁" + XNOR + "B₁)A₀" + ov("B₀") }),
        ]),
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("h3", { text: "A < B khi…", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "bit cao A₁ &lt; B₁, <strong>hoặc</strong> bit cao bằng nhau và bit thấp A₀ &lt; B₀:" }),
          el("div", { class: "mono", style: { textAlign: "center" }, html: "L = l₁ + e₁ · l₀" }),
          el("div", { class: "mono small", style: { textAlign: "center", marginTop: "4px" }, html: "= " + ov("A₁") + "B₁ + (A₁" + XNOR + "B₁)" + ov("A₀") + "B₀" }),
        ]),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Vì sao có thừa số e₁? " }),
        el("span", { html: "Bit thấp chỉ được “lên tiếng” khi bit cao <em>hoà</em> nhau. Nếu bỏ e₁, mạch sẽ kết luận sai: ví dụ A = 01 (1), B = 10 (2) có A₀ &gt; B₀ nhưng thật ra A &lt; B." }),
      ]),
      exampleCard("Ví dụ minh hoạ 2: bit cao quyết định, bit thấp bị bỏ qua", {
        given: "Mạch 2 bit, A₁A₀ = 10 và B₁B₀ = 01. Tìm G, E, L theo G = g₁ + e₁·g₀, E = e₁·e₀, L = l₁ + e₁·l₀. Sau đó thử thêm trường hợp A₁A₀ = B₁B₀ = 10.",
        steps: [
          ["Bit cao: A₁ = 1, B₁ = 0 ⇒ g₁ = 1, e₁ = 0, l₁ = 0.", "Dùng so sánh 1 bit: A₁ = 1 lớn hơn B₁ = 0."],
          ["Bit thấp: A₀ = 0, B₀ = 1 ⇒ g₀ = 0, e₀ = 0, l₀ = 1.", "Cũng là so sánh 1 bit, nhưng lần này bit thấp “nói ngược” (A₀ &lt; B₀)."],
          ["G = g₁ + e₁·g₀ = 1 + 0·0 = 1.", "Thay số; số hạng thứ hai bằng 0 vì e₁ = 0 (bit cao không bằng nhau nên bit thấp bị chặn)."],
          ["E = e₁·e₀ = 0·0 = 0; L = l₁ + e₁·l₀ = 0 + 0·1 = 0.", "Dù l₀ = 1, nhân với e₁ = 0 nên tiếng nói của bit thấp bị bỏ qua."],
          ["Trường hợp bằng nhau A₁A₀ = B₁B₀ = 10: e₁ = 1, e₀ = 1, g₁ = g₀ = l₁ = l₀ = 0 ⇒ E = 1·1 = 1, G = 0 + 1·0 = 0, L = 0 + 1·0 = 0.", "A = B chỉ khi <em>cả hai</em> cặp bit đều bằng nhau (E = e₁·e₀)."],
        ],
        result: "A = 10, B = 01 ⇒ G E L = 1 0 0. A = B = 10 ⇒ G E L = 0 1 0.",
        check: "Đổi sang thập phân: 2 &gt; 1 nên G = 1 đúng; 2 = 2 nên E = 1 đúng. Cả hai khớp bảng chân trị 16 hàng (thử cả 16 tổ hợp đều khớp bảng).",
        mistake: "Nếu bỏ thừa số e₁ và viết L = l₁ + l₀ thì được L = 0 + 1 = 1, tức là báo A &lt; B trong khi thực ra 2 &gt; 1. Lỗi do để bit thấp lên tiếng khi bit cao đã phân thắng thua.",
      }),
      el("h3", { text: "Đối chiếu với bìa Karnaugh" }),
      p("Nếu rút gọn G bằng bìa K (hàng A₁A₀, cột B₁B₀, cùng thứ tự Gray 00-01-11-10), ta được 3 nhóm:"),
      kmapCard("G", (a, b) => (a > b ? 1 : 0), [
        { label: "A₁" + ov("B₁"), color: COLORS.peach, cells: (a1, a0, b1, b0) => a1 === 1 && b1 === 0 },
        { label: "A₀" + ov("B₁") + ov("B₀"), color: COLORS.lavender, cells: (a1, a0, b1, b0) => a0 === 1 && b1 === 0 && b0 === 0 },
        { label: "A₁A₀" + ov("B₀"), color: COLORS.butter, cells: (a1, a0, b1, b0) => a1 === 1 && a0 === 1 && b0 === 0 },
      ]),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", fontSize: "15px", marginTop: "8px" } }, [
        el("div", { html: "G = A₁" + ov("B₁") + " + A₀" + ov("B₁") + ov("B₀") + " + A₁A₀" + ov("B₀") }),
        el("div", { html: "L = " + ov("A₁") + "B₁ + " + ov("A₀") + "B₁B₀ + " + ov("A₁") + ov("A₀") + "B₀" }),
      ]),
      exampleCard("Ví dụ minh hoạ 3: đọc bìa K để kiểm tra một ô", {
        given: "Dùng ba nhóm của G: A₁" + ov("B₁") + ", A₀" + ov("B₁") + ov("B₀") + ", A₁A₀" + ov("B₀") + ". Xét ô (A₁A₀, B₁B₀) = (11, 10), rồi ô (01, 10).",
        steps: [
          ["Ô (11, 10): A₁ = 1, A₀ = 1, B₁ = 1, B₀ = 0. Nhóm 1 (A₁" + ov("B₁") + "): 1·0 = 0. Nhóm 2 (A₀" + ov("B₁") + ov("B₀") + "): 1·0·1 = 0. Nhóm 3 (A₁A₀" + ov("B₀") + "): 1·1·1 = 1.", "Một ô thuộc hàm nếu ít nhất một nhóm (số hạng tích) bằng 1; ở đây nhóm 3 phủ ô này."],
          ["G của ô này = 0 + 0 + 1 = 1.", "Các nhóm được nối bằng OR."],
          ["Ô (01, 10): A₁ = 0, A₀ = 1, B₁ = 1, B₀ = 0. Nhóm 1: 0·0 = 0. Nhóm 2: 1·0·1 = 0. Nhóm 3: 0·1·1 = 0.", "Cả ba số hạng đều có một thừa số bằng 0 nên tích bằng 0."],
          ["G của ô này = 0 + 0 + 0 = 0.", "Không nhóm nào phủ ô, tức ô nằm ngoài các nhóm 1."],
        ],
        result: "Ô (11, 10) có G = 1 (3 &gt; 2). Ô (01, 10) có G = 0 (1 &lt; 2).",
        check: "Đổi sang thập phân: A = 3, B = 2 ⇒ 3 &gt; 2 nên G = 1; A = 1, B = 2 ⇒ 1 &lt; 2 nên G = 0. Cũng khớp hàng tương ứng trong bảng chân trị (thử cả 16 ô của G và L dạng bìa K đều khớp bảng).",
        mistake: "Ô (01, 10) có A₀ = 1 và B₀ = 0 nên dễ tưởng thuộc nhóm “A₀…”; nhưng nhóm 2 còn đòi " + ov("B₁") + " = 1, mà B₁ = 1 nên " + ov("B₁") + " = 0. Phải kiểm đủ <em>mọi</em> thừa số của nhóm.",
      }),
      p("Hai cách cho cùng một hàm (bạn có thể kiểm tra bằng bảng chân trị). Dạng bìa K dùng toàn cổng AND/OR; dạng suy luận dùng lại các khối so sánh 1 bit (có cổng XNOR) — dễ mở rộng cho nhiều bit hơn. Riêng E có các ô 1 nằm rời rạc trên đường chéo bìa K nên không gom nhóm được — vì vậy dùng XNOR là gọn nhất."),
    ),
  );

  // ===== 4. Ví dụ từng bước + mô phỏng =====
  container.appendChild(
    section(
      "Ví dụ từng bước và mô phỏng",
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("h3", { text: "Ví dụ: A = 11, B = 10", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "So sánh 1 bit từng cặp: bit cao A₁ = 1, B₁ = 1 ⇒ g₁ = 0, <strong>e₁ = 1</strong>, l₁ = 0. Bit thấp A₀ = 1, B₀ = 0 ⇒ <strong>g₀ = 1</strong>, e₀ = 0, l₀ = 0." }),
          el("li", { html: "E = e₁·e₀ = 1·0 = <strong>0</strong>.<br><span class='small text-3'>Vì sao hợp lệ: A = B cần cả hai cặp bit bằng nhau, mà e₀ = 0.</span>" }),
          el("li", { html: "G = g₁ + e₁·g₀ = 0 + 1·1 = <strong>1</strong>.<br><span class='small text-3'>Vì sao hợp lệ: bit cao hoà (e₁ = 1) nên bit thấp được xét, và g₀ = 1.</span>" }),
          el("li", { html: "L = l₁ + e₁·l₀ = 0 + 1·0 = <strong>0</strong>.<br><span class='small text-3'>Vì sao hợp lệ: bit cao không nhỏ hơn (l₁ = 0), bit thấp cũng không nhỏ hơn (l₀ = 0).</span>" }),
          el("li", { html: "Kiểm tra: A = 3, B = 2 ⇒ A &gt; B. Đúng với G = 1. ✔" }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Tự thử:</strong> dự đoán G, E, L cho A = 01, B = 11 trước, rồi kiểm tra bằng mô phỏng bên dưới." }),
      ]),
      p("<strong>Mô phỏng:</strong> bấm vào các bit của A và B. Phần giữa cho thấy tín hiệu chạy qua mạch: các khối so sánh 1 bit → tầng kết hợp → ba ngõ ra. Hàng tương ứng trong bảng chân trị ở trên cũng được tô sáng."),
      compare2Widget(),
    ),
  );

  // ===== 5. Mạch so sánh 2 bit có chức năng mở rộng =====
  const IG = "I<sub>(A&gt;B)</sub>", IE = "I<sub>(A=B)</sub>", IL = "I<sub>(A&lt;B)</sub>";
  const OG = "O<sub>(A&gt;B)</sub>", OE = "O<sub>(A=B)</sub>", OL = "O<sub>(A&lt;B)</sub>";
  container.appendChild(
    section(
      "Mạch so sánh 2 bit có chức năng mở rộng",
      p(
        "Muốn so sánh hai số <strong>4 bit</strong> mà chỉ có mạch 2 bit thì sao? Theo quy tắc “bit cao trước”: so sánh nửa cao (A₃A₂ với B₃B₂) trước. Nếu nửa cao đã phân thắng thua thì <em>không cần</em> xét nửa thấp; chỉ khi nửa cao <strong>bằng nhau</strong> mới so sánh tiếp nửa thấp (A₁A₀ với B₁B₀).",
      ),
      p(
        "Vì vậy ta thêm vào mạch so sánh 2 bit <strong>ba ngõ vào mở rộng</strong>: <span class='mono'>" + IG + ", " + IE + ", " + IL + "</span>. Chúng nhận kết quả so sánh của <em>tầng có trọng số cao hơn</em> đưa xuống. Ba ngõ ra của mạch ký hiệu là <span class='mono'>" + OG + ", " + OE + ", " + OL + "</span> (tương ứng G, E, L ở các mục trước).",
      ),
      el("h3", { text: "Bảng chức năng" }),
      cascadeFunctionTable(),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<span class='mono'>" + IG + " = 1</span>: các bit cao đã cho A &gt; B ⇒ <span class='mono'>" + OG + " = 1</span>, bất chấp các bit còn lại." }),
        el("li", { html: "<span class='mono'>" + IL + " = 1</span>: các bit cao đã cho A &lt; B ⇒ <span class='mono'>" + OL + " = 1</span>, bất chấp các bit còn lại." }),
        el("li", { html: "<span class='mono'>" + IE + " = 1</span>: các bit cao bằng nhau ⇒ kết quả phụ thuộc vào phép so sánh A₁A₀ với B₁B₀ của chính tầng này." }),
      ]),
      exampleCard("Ví dụ minh hoạ 4: đọc bảng chức năng", {
        given: "Tầng này có A₁A₀ = 00 và B₁B₀ = 11 (tức 0 &lt; 3). Tìm ngõ ra O khi ngõ vào mở rộng I<sub>(A&gt;B)</sub> I<sub>(A=B)</sub> I<sub>(A&lt;B)</sub> lần lượt là 1 0 0, rồi 0 1 0.",
        steps: [
          ["I = 1 0 0: tầng trên đã báo A &gt; B. Tra hàng đầu của bảng (I<sub>(A&gt;B)</sub> = 1) ⇒ O = 1 0 0, không cần nhìn A₁A₀, B₁B₀.", "Hàng I<sub>(A&gt;B)</sub> = 1 của bảng có các cột dữ liệu là x (tuỳ ý): kết quả đã chốt từ các bit cao."],
          ["I = 0 1 0: các bit cao bằng nhau nên phải xét tầng này. Tra nhóm 16 hàng có I = 0 1 0, hàng A₁A₀B₁B₀ = 0011.", "Chỉ khi I<sub>(A=B)</sub> = 1 thì tầng này mới được so sánh."],
          ["Ở hàng đó A = 0 &lt; B = 3 ⇒ O = 0 0 1.", "Khi được phép so sánh, bảng chức năng giống hệt bảng mạch 2 bit ở mục 3."],
        ],
        result: "I = 1 0 0 ⇒ O = 1 0 0. I = 0 1 0 ⇒ O = 0 0 1. Cùng dữ liệu tầng này, kết quả khác nhau hoàn toàn vì ngõ vào mở rộng khác.",
        check: "Trường hợp đầu: tầng trên đã chốt A &gt; B nên dữ liệu của tầng này không được xét, O = 1 0 0 đúng bảng chức năng. Trường hợp sau: đổi sang thập phân 0 &lt; 3 nên A &lt; B, O<sub>(A&lt;B)</sub> = 1 ⇒ O = 0 0 1, khớp bảng chức năng.",
        mistake: "Với I = 1 0 0 mà đọc O = 0 0 1 theo dữ liệu tầng này (0 &lt; 3) là sai: kết quả của các bit cao có ưu tiên, tầng thấp chỉ được nói khi các bit cao hoà.",
      }),
      el("h3", { text: "Biểu thức" }),
      p("Gọi G′, E′, L′ là kết quả so sánh 2 bit <em>của riêng tầng này</em> (các biểu thức ở mục 3). Dịch bảng chức năng thành lời: “ra A &gt; B khi tầng trên đã báo A &gt; B, <strong>hoặc</strong> tầng trên báo bằng nhau và tầng này thấy A &gt; B”:"),
      el("div", { class: "card mono", style: { padding: "14px", lineHeight: "2.1", fontSize: "16px", textAlign: "center" } }, [
        el("div", { html: OG + " = " + IG + " + " + IE + " · G′" }),
        el("div", { html: OE + " = " + IE + " · E′" }),
        el("div", { html: OL + " = " + IL + " + " + IE + " · L′" }),
      ]),
      p("Để ý: đây đúng là <em>cùng một mẫu</em> G = g₁ + e₁·g₀ ở mục 3 — tầng trên đóng vai “bit cao” (g₁, e₁, l₁), tầng này đóng vai “bit thấp”. Ghép tầng chỉ là áp dụng lại quy tắc “phần cao hoà thì mới nghe phần thấp” ở mức khối."),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
        el("span", { html: "giáo trình viết gọn <span class='mono'>" + OG + " = G′ + " + IG + "</span> và <span class='mono'>" + OL + " = L′ + " + IL + "</span>. Dạng gọn này chỉ đúng khi tầng trên báo “bằng” hoặc báo cùng chiều. Ví dụ tầng trên báo A &lt; B (" + IL + " = 1) mà tầng này có A₁A₀ &gt; B₁B₀ (G′ = 1) thì dạng gọn cho <em>cả</em> " + OG + " và " + OL + " bằng 1 — trái với bảng chức năng (phải là 0 0 1). Nhân thêm " + IE + " vào G′ và L′ như trên thì mạch đúng với mọi tổ hợp." }),
      ]),
      exampleCard("Ví dụ minh hoạ 5: biểu thức mở rộng và dạng gọn bị sai", {
        given: "Tầng trên báo A &lt; B (I<sub>(A&gt;B)</sub> I<sub>(A=B)</sub> I<sub>(A&lt;B)</sub> = 0 0 1). Tầng này có A₁A₀ = 11, B₁B₀ = 01. Tính O bằng biểu thức trong bài, rồi bằng dạng gọn của giáo trình.",
        steps: [
          ["Kết quả riêng của tầng này: 3 &gt; 1 ⇒ G′ = 1, E′ = 0, L′ = 0.", "Dùng biểu thức 2 bit ở mục 3."],
          [OG + " = " + IG + " + " + IE + "·G′ = 0 + 0·1 = 0; " + OE + " = " + IE + "·E′ = 0·0 = 0; " + OL + " = " + IL + " + " + IE + "·L′ = 1 + 0·0 = 1.", "Vì I<sub>(A=B)</sub> = 0, các số hạng của tầng này bị khoá; chỉ I<sub>(A&lt;B)</sub> = 1 đi qua."],
          ["Dạng gọn: " + OG + " = G′ + " + IG + " = 1 + 0 = 1; " + OL + " = L′ + " + IL + " = 0 + 1 = 1.", "Thay trực tiếp vào hai công thức gọn."],
        ],
        result: "Biểu thức đầy đủ cho O = 0 0 1 (A &lt; B). Dạng gọn cho " + OG + " = 1 và " + OL + " = 1 cùng lúc.",
        check: "Tầng trên đã phân thắng thua A &lt; B nên theo bảng chức năng phải là 0 0 1; ngoài ra luôn có đúng một ngõ ra bằng 1, mà dạng gọn vi phạm điều đó. Thử mọi tổ hợp ngõ vào mở rộng hợp lệ với mọi dữ liệu thì dạng đầy đủ luôn khớp bảng.",
        mistake: "Tin vào dạng gọn mà quên nhân I<sub>(A=B)</sub> cho G′ và L′: tầng thấp “lên tiếng” trong khi tầng trên đã quyết định.",
      }),
      el("h3", { text: "Ghép hai mạch 2 bit thành mạch so sánh 4 bit" }),
      cascadeDiagram(),
      el("div", { class: "grid grid-2", style: { gap: "10px", marginTop: "8px" } }, [
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("strong", { text: "Tầng cao nhất (bit 3–2): " }),
          el("span", { html: "ngõ vào mở rộng đặt cố định <span class='mono'>" + IG + " = 0, " + IE + " = 1, " + IL + " = 0</span> — nghĩa là “phía trên không còn bit nào, coi như bằng nhau, cho phép so sánh”." }),
        ]),
        el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
          el("strong", { text: "Tầng thấp (bit 1–0): " }),
          el("span", { html: "nhận ba ngõ ra của tầng cao vào " + IG + ", " + IE + ", " + IL + ". Ngõ ra của tầng thấp là <strong>kết quả cuối cùng</strong>." }),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 6: vì sao tầng cao nhất phải đặt 0 1 0", {
        given: "So sánh A = 1100 với B = 1100 (hai số bằng nhau) bằng hai tầng. Thử đặt ngõ vào mở rộng của tầng cao là 0 1 0, rồi thử đặt sai là 0 0 0.",
        steps: [
          ["Tầng cao: A₃A₂ = 11, B₃B₂ = 11 ⇒ G′ = 0, E′ = 1, L′ = 0.", "Hai cặp bit cao bằng nhau."],
          ["Đặt I = 0 1 0: " + OG + " = 0 + 1·0 = 0; " + OE + " = 1·1 = 1; " + OL + " = 0 + 1·0 = 0 ⇒ ngõ ra tầng cao 0 1 0.", "I<sub>(A=B)</sub> = 1 cho phép tầng cao tự so sánh, và E′ = 1 được truyền xuống."],
          ["Tầng thấp: A₁A₀ = 00, B₁B₀ = 00 ⇒ G′ = 0, E′ = 1, L′ = 0. Nhận I = 0 1 0 ⇒ O = 0 1 0.", "I<sub>(A=B)</sub> = 1 nên tầng thấp cũng tự so sánh, thấy bằng nhau."],
          ["Đặt sai I = 0 0 0 ở tầng cao: " + OG + " = 0 + 0·0 = 0; " + OE + " = 0·1 = 0; " + OL + " = 0 + 0·0 = 0 ⇒ tầng thấp nhận 0 0 0 và ngõ ra cuối cùng là 0 0 0.", "Khi I<sub>(A=B)</sub> = 0 mọi số hạng của tầng bị khoá."],
        ],
        result: "Đặt 0 1 0: ngõ ra cuối là 0 1 0 (A = B). Đặt 0 0 0: ngõ ra cuối là 0 0 0 — không ngõ nào bằng 1.",
        check: "1100 = 1100 (cùng bằng 12) nên đáp án đúng phải là E = 1; chỉ cách đặt 0 1 0 thoả. Cách đặt 0 0 0 phá tính chất “luôn có đúng một ngõ ra bằng 1”.",
        mistake: "Cho rằng “phía trên không có gì nên đặt toàn 0” là sai: 0 nghĩa là “không được phép so sánh”, không phải “không có thông tin”.",
      }),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ: A = 1011, B = 1001", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "Tầng cao (I = 0 1 0) so sánh A₃A₂ = 10 với B₃B₂ = 10: bằng nhau ⇒ E′ = 1 ⇒ ngõ ra tầng cao <span class='mono'>O = 0 1 0</span> (“bằng nhau, xét tiếp”)." }),
          el("li", { html: "Tầng thấp nhận I = 0 1 0, so sánh A₁A₀ = 11 với B₁B₀ = 01: 3 &gt; 1 ⇒ G′ = 1." }),
          el("li", { html: OG + " = 0 + 1·1 = <strong>1</strong>; " + OE + " = 1·0 = 0; " + OL + " = 0 + 1·0 = 0." }),
          el("li", { html: "Kiểm tra: A = 11, B = 9 ⇒ A &gt; B. ✔" }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Tự thử:</strong> với A = 0111, B = 1000, tầng nào quyết định kết quả? Dự đoán rồi kiểm tra bằng mô phỏng." }),
      ]),
      exampleCard("Ví dụ minh hoạ 7: tầng cao quyết định, tầng thấp chỉ chuyển tiếp", {
        given: "A = 0110, B = 1010, tầng cao đặt I = 0 1 0. Tìm ngõ ra của tầng cao, của tầng thấp và kết quả cuối.",
        steps: [
          ["Tầng cao: A₃A₂ = 01, B₃B₂ = 10 ⇒ 1 &lt; 2 ⇒ G′ = 0, E′ = 0, L′ = 1.", "So sánh nửa cao trước theo quy tắc bit cao ưu tiên."],
          ["Ngõ ra tầng cao: " + OG + " = 0 + 1·0 = 0; " + OE + " = 1·0 = 0; " + OL + " = 0 + 1·1 = 1 ⇒ O = 0 0 1.", "I<sub>(A=B)</sub> = 1 nên tầng cao tự so sánh, và nó thấy A &lt; B."],
          ["Tầng thấp: A₁A₀ = 10, B₁B₀ = 10 ⇒ G′ = 0, E′ = 1, L′ = 0 (nếu đứng riêng thì báo “bằng”). Ngõ vào mở rộng nhận I = 0 0 1.", "Ngõ vào mở rộng của tầng thấp chính là ngõ ra tầng cao."],
          ["Ngõ ra tầng thấp: " + OG + " = 0 + 0·0 = 0; " + OE + " = 0·1 = 0; " + OL + " = 1 + 0·0 = 1 ⇒ O = 0 0 1.", "I<sub>(A=B)</sub> = 0 khoá phần tự so sánh của tầng thấp, chỉ chuyển tiếp I<sub>(A&lt;B)</sub> = 1."],
        ],
        result: "Ngõ ra cuối O = 0 0 1, tức A &lt; B.",
        check: "6 &lt; 10 nên A &lt; B đúng. Thử mọi cặp A, B 4 bit thì ngõ ra tầng thấp luôn trùng phép so sánh thập phân.",
        mistake: "Chỉ nhìn nửa thấp (10 = 10) rồi kết luận A = B là sai: nửa thấp chỉ có quyền khi nửa cao bằng nhau.",
      }),
      p("<strong>Mô phỏng ghép tầng:</strong> bấm các bit A₃…A₀ và B₃…B₀. Tầng đang “quyết định” kết quả được viền xanh."),
      cascadeWidget(),
      p("Muốn so sánh nhiều bit hơn thì ghép thêm tầng theo cùng cách. Vi mạch thực tế <strong>74LS85</strong> (so sánh 4 bit) cũng có ba ngõ vào mở rộng; trong datasheet của nó, các IC được nối theo chiều ngược lại (tầng thấp đưa kết quả lên tầng cao) — cả hai cách đều đúng, miễn là bit cao được ưu tiên."),
    ),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❶ So sánh từ bit thấp lên", style: { marginTop: 0 } }),
          el("p", { html: "Bit thấp chỉ có ý nghĩa khi các bit cao <em>bằng nhau</em>. A = 10, B = 01: bit thấp A₀ &lt; B₀ nhưng A &gt; B vì bit cao quyết định." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❷ Quên thừa số e₁ (hoặc E′)", style: { marginTop: 0 } }),
          el("p", { html: "Viết G = g₁ + g₀ là <strong>sai</strong>. Phải là G = g₁ + e₁·g₀: bit thấp chỉ được xét khi bit cao hoà." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❸ Đặt sai ngõ vào mở rộng của tầng cao nhất", style: { marginTop: 0 } }),
          el("p", { html: "Phải đặt I<sub>(A&gt;B)</sub> I<sub>(A=B)</sub> I<sub>(A&lt;B)</sub> = <strong>0 1 0</strong>. Nếu để I<sub>(A=B)</sub> = 0, mạch không bao giờ “được phép” so sánh — khi A = B cả ba ngõ ra đều bằng 0." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❹ Nối tầng ngược chiều", style: { marginTop: 0 } }),
          el("p", { html: "Theo cách ghép trong bài, kết quả đi từ <strong>tầng bit cao xuống tầng bit thấp</strong>, và ngõ ra cuối lấy ở tầng thấp nhất. Lấy ngõ ra ở tầng cao là mới chỉ so sánh nửa cao." }),
        ]),
      ]),
    ),
  );

  // ===== 7. Quiz =====
  container.appendChild(
    quizSection("comparator", [
      {
        prompt: "Với mọi cặp số A, B đưa vào mạch so sánh, có bao nhiêu ngõ ra trong G, E, L bằng 1?",
        options: [{ label: "Không có ngõ nào" }, { label: "Đúng một ngõ" }, { label: "Đúng hai ngõ" }, { label: "Cả ba ngõ" }],
        answer: 1,
        hint: "A chỉ có thể lớn hơn, bằng, hoặc nhỏ hơn B.",
        explanation: "Ba trường hợp loại trừ nhau, nên luôn có đúng một ngõ ra bằng 1.",
      },
      {
        prompt: "Mạch so sánh 1 bit: ngõ ra E (A = B) là cổng logic nào?",
        options: [{ label: "AND" }, { label: "OR" }, { label: "XOR" }, { label: "XNOR" }],
        answer: 3,
        hint: "E = 1 khi hai bit giống nhau.",
        explanation: "E = " + ov("A") + ov("B") + " + AB = A " + XNOR + " B — cổng XNOR.",
      },
      {
        prompt: "Biểu thức nào đúng cho G (A > B) của mạch so sánh 2 bit?",
        options: [
          { label: "G = g₁ + g₀" },
          { label: "G = g₁ · g₀" },
          { label: "G = g₁ + e₁ · g₀" },
          { label: "G = e₁ · e₀" },
        ],
        answer: 2,
        hint: "Bit thấp chỉ được xét khi bit cao bằng nhau.",
        explanation: "A > B khi bit cao lớn hơn (g₁), hoặc bit cao bằng nhau (e₁) và bit thấp lớn hơn (g₀).",
      },
      {
        prompt: "Mạch so sánh 2 bit: A₁A₀ = 01, B₁B₀ = 10. Ngõ ra G E L là?",
        options: [{ label: "1 0 0" }, { label: "0 1 0" }, { label: "0 0 1" }, { label: "0 0 0" }],
        answer: 2,
        hint: "Xét bit cao trước: A₁ = 0, B₁ = 1.",
        explanation: "A₁ < B₁ nên A < B ngay (A = 1, B = 2) ⇒ L = 1.",
      },
      {
        prompt: "Khi ghép hai mạch so sánh 2 bit có mở rộng thành mạch 4 bit, ngõ vào I(A>B) I(A=B) I(A<B) của tầng cao nhất phải đặt là?",
        options: [{ label: "0 0 0" }, { label: "1 0 0" }, { label: "0 1 0" }, { label: "1 1 1" }],
        answer: 2,
        hint: "Phía trên tầng cao nhất không còn bit nào để so sánh.",
        explanation: "Đặt 0 1 0 (“coi như bằng nhau, cho phép so sánh”) để tầng cao được tự so sánh, và khi hai số bằng nhau thì O(A=B) = 1 truyền xuống tới ngõ ra cuối.",
      },
      {
        prompt: "Trong mạch 2 bit có mở rộng, ngõ vào I(A=B) = 1 (các bit cao bằng nhau) và A₁A₀ = 10, B₁B₀ = 11. Ngõ ra O(A>B) O(A=B) O(A<B) là?",
        options: [{ label: "1 0 0" }, { label: "0 1 0" }, { label: "0 0 1" }, { label: "0 0 0" }],
        answer: 2,
        hint: "I(A=B) = 1 ⇒ kết quả do chính tầng này quyết định.",
        explanation: "Các bit cao bằng nhau nên xét tầng này: 10 < 11 ⇒ L′ = 1 ⇒ O(A<B) = I(A<B) + I(A=B)·L′ = 0 + 1·1 = 1.",
      },
    ]),
  );

  // ===== 8. Bài tập tự luyện =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý / đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "Dùng mạch so sánh 1 bit, tìm G, E, L khi A = 0, B = 1.",
        ["G = A·" + ov("B") + ", L = " + ov("A") + "·B, E = A " + XNOR + " B. Thay số vào từng biểu thức."],
        "G = 0·0 = 0; L = 1·1 = 1; E = 0 " + XNOR + " 1 = 0. Vậy A &lt; B.",
      ),
      exercise(
        "Bài 2 (cơ bản)",
        "Mạch so sánh 2 bit: tìm G, E, L khi A₁A₀ = 10 và B₁B₀ = 11. Trình bày theo các bước như ví dụ.",
        ["Bit cao: A₁ = B₁ = 1 ⇒ e₁ = 1.", "Bit thấp: A₀ = 0, B₀ = 1 ⇒ l₀ = 1."],
        "e₁ = 1, l₀ = 1, g₀ = 0, e₀ = 0. E = e₁·e₀ = 0; G = g₁ + e₁·g₀ = 0; L = l₁ + e₁·l₀ = 0 + 1 = 1. Kiểm tra: 2 &lt; 3 ✔.",
      ),
      exercise(
        "Bài 3 (vận dụng)",
        "Trong bảng chân trị 16 hàng của mạch so sánh 2 bit, có bao nhiêu hàng có E = 1? Bao nhiêu hàng có G = 1? Giải thích vì sao số hàng G = 1 bằng số hàng L = 1.",
        ["E = 1 khi A = B: có bao nhiêu giá trị A?", "16 hàng trừ đi các hàng E = 1, phần còn lại chia đều cho G và L — vì sao?"],
        "E = 1 ở 4 hàng (A = B = 0, 1, 2, 3). Còn 12 hàng, chia đều: 6 hàng G = 1 và 6 hàng L = 1. Lý do: đổi chỗ A và B thì mỗi cặp “A &gt; B” biến thành một cặp “A &lt; B” — hai tập này có cùng số phần tử (tính đối xứng).",
      ),
      exercise(
        "Bài 4 (ghép tầng)",
        "Dùng hai mạch so sánh 2 bit có mở rộng, so sánh A = 0110 với B = 0111. Ghi rõ ngõ ra của tầng cao và tầng thấp.",
        ["Tầng cao: ngõ vào mở rộng 0 1 0, so sánh 01 với 01.", "Tầng thấp: nhận ngõ ra của tầng cao, so sánh 10 với 11."],
        "Tầng cao: 01 = 01 ⇒ O = 0 1 0. Tầng thấp nhận I = 0 1 0; 10 &lt; 11 ⇒ L′ = 1 ⇒ O<sub>(A&lt;B)</sub> = 0 + 1·1 = 1, hai ngõ ra kia bằng 0. Kết quả A &lt; B (6 &lt; 7) ✔.",
      ),
      exercise(
        "Bài 5 (giải thích bằng lời)",
        "Một bạn viết biểu thức cho mạch 2 bit là G = A₁" + ov("B₁") + " + A₀" + ov("B₀") + ". Hãy tìm một cặp số làm biểu thức này cho kết quả sai và giải thích lỗi tư duy của bạn ấy.",
        ["Tìm trường hợp bit thấp A₀ &gt; B₀ nhưng bit cao A₁ &lt; B₁."],
        "Ví dụ A = 01 (1), B = 10 (2): biểu thức cho G = 0 + 1·1 = 1 (sai, vì A &lt; B). Lỗi: bạn ấy cho bit thấp “lên tiếng” ngay cả khi bit cao đã phân thắng thua. Phải nhân thêm e₁ = A₁" + XNOR + "B₁ vào số hạng thứ hai.",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Mạch so sánh có 3 ngõ ra <strong>G (A&gt;B), E (A=B), L (A&lt;B)</strong>; luôn có đúng một ngõ ra bằng 1.",
        "1 bit: <span class='mono'>G = A" + ov("B") + ", L = " + ov("A") + "B, E = A " + XNOR + " B</span>.",
        "Nhiều bit: so sánh <strong>từ bit cao xuống</strong>. 2 bit: <span class='mono'>E = e₁e₀, G = g₁ + e₁g₀, L = l₁ + e₁l₀</span>.",
        "Mạch có <strong>ngõ vào mở rộng</strong> I<sub>(A&gt;B)</sub>, I<sub>(A=B)</sub>, I<sub>(A&lt;B)</sub> nhận kết quả tầng cao hơn: chỉ khi I<sub>(A=B)</sub> = 1 tầng này mới tự so sánh. Tầng cao nhất đặt 0 1 0.",
        "Ghép nhiều tầng để so sánh số dài hơn (IC 74LS85). Bài tiếp theo: <strong>kiểm tra chẵn lẻ (parity)</strong> — một ứng dụng khác của cổng XOR/XNOR.",
      ]),
    ),
  );
}

// ============================================================================
// Logic helpers
// ============================================================================
function cmp(a, b) {
  return { g: a > b ? 1 : 0, e: a === b ? 1 : 0, l: a < b ? 1 : 0 };
}

// Worked-example card: given -> steps (action + why) -> result/check hidden in <details>.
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

// Reference to the rows of the 2-bit truth table so the widget can highlight one.
let truthRows = [];

// ============================================================================
// Static pieces
// ============================================================================
function outInfoCard(name, rel, desc, bg) {
  return el("div", { class: "card", style: { padding: "12px", textAlign: "center", background: bg } }, [
    el("div", { class: "mono", style: { fontSize: "22px", fontWeight: "700" }, text: name }),
    el("div", { class: "mono", style: { fontSize: "16px" }, html: "= 1 khi " + rel }),
    el("div", { class: "small text-2", text: desc }),
  ]);
}

function bitCell(v, extra = {}) {
  return el("td", {
    class: "mono",
    style: { textAlign: "center", background: v === 1 ? COLORS.logic1Bg : COLORS.logic0Bg, ...extra },
    text: String(v),
  });
}

function outCell(v) {
  return el("td", {
    class: "mono",
    style: { textAlign: "center", fontWeight: "700", background: v ? COLORS.successBg : COLORS.surface2, color: v ? COLORS.text : COLORS.text3 },
    text: String(v),
  });
}

function oneBitTable() {
  const rows = [];
  for (let a = 0; a < 2; a++) {
    for (let b = 0; b < 2; b++) {
      const r = cmp(a, b);
      const meaning = r.g ? "A &gt; B" : r.e ? "A = B" : "A &lt; B";
      rows.push(el("tr", {}, [bitCell(a), bitCell(b), outCell(r.g), outCell(r.e), outCell(r.l), el("td", { class: "small", html: meaning })]));
    }
  }
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, ["A", "B", "G", "E", "L", "Ý nghĩa"].map((h) => el("th", { text: h })))]),
      el("tbody", {}, rows),
    ]),
  ]);
}

function compare2Table() {
  truthRows = [];
  const rows = [];
  for (let i = 0; i < 16; i++) {
    const a1 = (i >> 3) & 1, a0 = (i >> 2) & 1, b1 = (i >> 1) & 1, b0 = i & 1;
    const A = a1 * 2 + a0, B = b1 * 2 + b0;
    const r = cmp(A, B);
    const rel = r.g ? "&gt;" : r.e ? "=" : "&lt;";
    const tr = el("tr", {}, [
      bitCell(a1), bitCell(a0), bitCell(b1), bitCell(b0),
      el("td", { class: "mono small", style: { textAlign: "center", color: COLORS.text2 }, html: `${A} ${rel} ${B}` }),
      outCell(r.g), outCell(r.e), outCell(r.l),
    ]);
    truthRows.push(tr);
    rows.push(tr);
  }
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "13px" } }, [
      el("thead", {}, [el("tr", {}, ["A₁", "A₀", "B₁", "B₀", "A ? B", "G", "E", "L"].map((h) => el("th", { text: h })))]),
      el("tbody", {}, rows),
    ]),
  ]);
}

// 4-variable K-map (rows A1A0, cols B1B0, Gray order) with colored group chips.
function kmapCard(name, fn, groups) {
  const gray = [0, 1, 3, 2];
  const lab = ["00", "01", "11", "10"];
  const head = el("tr", {}, [
    el("th", { class: "mono small", style: { padding: "6px 8px" }, html: "A₁A₀ \\ B₁B₀" }),
    ...lab.map((t) => el("th", { class: "mono", style: { padding: "6px 10px" }, text: t })),
  ]);
  const body = gray.map((ra, ri) =>
    el("tr", {}, [
      el("th", { class: "mono", style: { padding: "6px 10px" }, text: lab[ri] }),
      ...gray.map((cb) => {
        const a1 = (ra >> 1) & 1, a0 = ra & 1, b1 = (cb >> 1) & 1, b0 = cb & 1;
        const v = fn(ra, cb);
        const marks = v ? groups.filter((g) => g.cells(a1, a0, b1, b0)) : [];
        return el("td", {
          class: "mono",
          style: {
            textAlign: "center", fontWeight: v ? "700" : "400", minWidth: "44px", padding: "4px",
            color: v ? COLORS.text : COLORS.text3,
            background: marks.length ? marks[0].color : COLORS.surface,
          },
        }, [
          el("div", { text: String(v) }),
          marks.length > 1
            ? el("div", { style: { display: "flex", gap: "2px", justifyContent: "center" } }, marks.map((m) =>
              el("span", { style: { width: "8px", height: "8px", borderRadius: "50%", background: m.color, border: `1px solid ${COLORS.borderStrong}` } })))
            : null,
        ]);
      }),
    ]),
  );
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("div", { class: "small text-2", style: { textAlign: "center", marginBottom: "6px" }, html: `Bìa K của ${name} (ô có chấm màu thuộc nhiều nhóm)` }),
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto" } }, [el("thead", {}, [head]), el("tbody", {}, body)]),
    el("div", { style: { display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap", marginTop: "8px" } }, groups.map((g) =>
      el("span", { class: "mono small", style: { padding: "3px 10px", borderRadius: "999px", background: g.color, border: `1px solid ${COLORS.borderStrong}` }, html: g.label }))),
  ]);
}

function cascadeFunctionTable() {
  const rows = [
    [1, 0, 0, "x", "x", "x", "x", 1, 0, 0],
    [0, 0, 1, "x", "x", "x", "x", 0, 0, 1],
  ];
  for (let i = 0; i < 16; i++) {
    const a1 = (i >> 3) & 1, a0 = (i >> 2) & 1, b1 = (i >> 1) & 1, b0 = i & 1;
    const r = cmp(a1 * 2 + a0, b1 * 2 + b0);
    rows.push([0, 1, 0, a1, a0, b1, b0, r.g, r.e, r.l]);
  }
  const H = ["I<sub>(A&gt;B)</sub>", "I<sub>(A=B)</sub>", "I<sub>(A&lt;B)</sub>", "A₁", "A₀", "B₁", "B₀", "O<sub>(A&gt;B)</sub>", "O<sub>(A=B)</sub>", "O<sub>(A&lt;B)</sub>"];
  return el("div", { class: "card", style: { overflowX: "auto", maxHeight: "420px", overflowY: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "13px" } }, [
      el("thead", {}, [el("tr", {}, H.map((h) => el("th", { html: h })))]),
      el("tbody", {}, rows.map((r, ri) =>
        el("tr", { style: ri < 2 ? { background: COLORS.peach } : {} }, [
          ...r.slice(0, 3).map((v) => el("td", { class: "mono", style: { textAlign: "center", fontWeight: "600" }, text: String(v) })),
          ...r.slice(3, 7).map((v) => (v === "x"
            ? el("td", { class: "mono", style: { textAlign: "center", color: COLORS.text3 }, text: "x" })
            : bitCell(v))),
          ...r.slice(7).map((v) => outCell(v)),
        ]),
      )),
    ]),
    el("div", { class: "small text-3", style: { textAlign: "center", marginTop: "6px" }, html: "x = tuỳ ý. Hai hàng đầu: tầng trên đã quyết định. 16 hàng sau (I = 0 1 0): giống hệt bảng mạch so sánh 2 bit ở mục 3." }),
  ]);
}

// Block diagram (textbook style): the HIGH stage feeds its outputs into the
// expansion inputs of the LOW stage; the final result is taken from the LOW stage.
function cascadeDiagram() {
  const W = 580, H = 210;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.style.width = "100%";
  svg.style.maxHeight = "260px";

  const boxW = 150, boxH = 110, y0 = 50;
  const hiX = 90, loX = 330;
  box(svg, hiX, y0, boxW, boxH, "So sánh 2 bit", "Tầng CAO");
  box(svg, loX, y0, boxW, boxH, "So sánh 2 bit", "Tầng THẤP");

  txt(svg, hiX + boxW / 2, y0 - 22, "A₃A₂    B₃B₂", { weight: "700", fill: COLORS.text });
  arrow(svg, hiX + boxW / 2, y0 - 16, hiX + boxW / 2, y0);
  txt(svg, loX + boxW / 2, y0 - 22, "A₁A₀    B₁B₀", { weight: "700", fill: COLORS.text });
  arrow(svg, loX + boxW / 2, y0 - 16, loX + boxW / 2, y0);

  const ys = [y0 + 30, y0 + 55, y0 + 80];
  const rel = [">", "=", "<"];
  ["0", "1", "0"].forEach((v, i) => {
    txt(svg, hiX - 52, ys[i] + 4, `${v} →`, { weight: "700", fill: v === "1" ? COLORS.peachDeep : COLORS.skyDeep, mono: true });
    line(svg, hiX - 36, ys[i], hiX, ys[i]);
    txt(svg, hiX + 6, ys[i] + 4, `I(A${rel[i]}B)`, { anchor: "start", size: "10" });
    txt(svg, hiX + boxW - 6, ys[i] + 4, `O(A${rel[i]}B)`, { anchor: "end", size: "10" });
    arrow(svg, hiX + boxW, ys[i], loX, ys[i]);
    txt(svg, loX + 6, ys[i] + 4, `I(A${rel[i]}B)`, { anchor: "start", size: "10" });
    txt(svg, loX + boxW - 6, ys[i] + 4, `O(A${rel[i]}B)`, { anchor: "end", size: "10" });
    arrow(svg, loX + boxW, ys[i], loX + boxW + 36, ys[i]);
    txt(svg, loX + boxW + 42, ys[i] + 4, `A${rel[i]}B`, { anchor: "start", weight: "700", fill: COLORS.text });
  });
  txt(svg, (hiX + boxW + loX) / 2, y0 + 12, "kết quả nửa cao", { size: "11", fill: COLORS.text3 });
  txt(svg, W / 2, H - 10, "Kết quả đi từ tầng bit cao xuống tầng bit thấp; ngõ ra cuối lấy ở tầng thấp.", { size: "11", fill: COLORS.text3 });
  return el("div", { class: "card", style: { padding: "12px" } }, [svg]);
}

function box(svg, x, y, w, h, label, subLabel) {
  const r = document.createElementNS(SVG_NS, "rect");
  r.setAttribute("x", x); r.setAttribute("y", y);
  r.setAttribute("width", w); r.setAttribute("height", h);
  r.setAttribute("rx", "8");
  r.setAttribute("fill", COLORS.surface2);
  r.setAttribute("stroke", COLORS.text);
  r.setAttribute("stroke-width", "2");
  svg.appendChild(r);
  txt(svg, x + w / 2, y + 16, subLabel, { size: "11", fill: COLORS.text3, weight: "700" });
  txt(svg, x + w / 2, y + h - 8, label, { size: "11", fill: COLORS.text3 });
}

function line(svg, x1, y1, x2, y2) {
  const l = document.createElementNS(SVG_NS, "line");
  l.setAttribute("x1", x1); l.setAttribute("y1", y1);
  l.setAttribute("x2", x2); l.setAttribute("y2", y2);
  l.setAttribute("stroke", COLORS.text2);
  l.setAttribute("stroke-width", "1.8");
  svg.appendChild(l);
}

function arrow(svg, x1, y1, x2, y2) {
  line(svg, x1, y1, x2, y2);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const s = 6;
  const p1 = `${x2},${y2}`;
  const p2 = `${x2 - s * Math.cos(ang - 0.45)},${y2 - s * Math.sin(ang - 0.45)}`;
  const p3 = `${x2 - s * Math.cos(ang + 0.45)},${y2 - s * Math.sin(ang + 0.45)}`;
  const tri = document.createElementNS(SVG_NS, "polygon");
  tri.setAttribute("points", `${p1} ${p2} ${p3}`);
  tri.setAttribute("fill", COLORS.text2);
  svg.appendChild(tri);
}

function txt(svg, x, y, str, opts = {}) {
  const t = document.createElementNS(SVG_NS, "text");
  t.setAttribute("x", x); t.setAttribute("y", y);
  t.setAttribute("font-size", opts.size || "12");
  t.setAttribute("font-family", opts.mono ? "monospace" : "Inter");
  t.setAttribute("fill", opts.fill || COLORS.text2);
  t.setAttribute("text-anchor", opts.anchor || "middle");
  if (opts.weight) t.setAttribute("font-weight", opts.weight);
  t.style.pointerEvents = "none";
  t.textContent = str;
  svg.appendChild(t);
  return t;
}

// ============================================================================
// Interactive widgets
// ============================================================================
function bitChip(label, val, onclick) {
  return el("div", {
    style: {
      cursor: "pointer", userSelect: "none", textAlign: "center", padding: "6px 12px",
      borderRadius: "10px", border: `2px solid ${val ? COLORS.logic1 : COLORS.logic0}`,
      background: val ? COLORS.logic1Bg : COLORS.logic0Bg, minWidth: "42px",
    },
    onclick,
  }, [
    el("div", { class: "small text-2", text: label }),
    el("div", { class: "mono", style: { fontSize: "20px", fontWeight: "700" }, text: String(val) }),
  ]);
}

function lamp(name, rel, on) {
  return el("div", {
    style: {
      textAlign: "center", padding: "8px 12px", borderRadius: "12px", minWidth: "70px",
      border: `2px solid ${on ? COLORS.mintDeep : COLORS.border}`,
      background: on ? COLORS.mint : COLORS.surface,
      opacity: on ? "1" : "0.6",
    },
  }, [
    el("div", { class: "mono", style: { fontSize: "18px", fontWeight: "700" }, text: `${name} = ${on ? 1 : 0}` }),
    el("div", { class: "small text-2", html: rel }),
  ]);
}

function sig(name, v) {
  return el("span", {
    class: "mono",
    style: {
      display: "inline-block", padding: "2px 8px", margin: "2px", borderRadius: "6px",
      background: v ? COLORS.logic1Bg : COLORS.logic0Bg, border: `1px solid ${v ? COLORS.logic1 : COLORS.logic0}`,
    },
    html: `${name}=${v}`,
  });
}

function bitRow(label, bits, names, onToggle, value) {
  return el("div", { style: { display: "flex", gap: "8px", alignItems: "center", justifyContent: "center", flexWrap: "wrap", marginBottom: "8px" } }, [
    el("strong", { style: { minWidth: "28px" }, text: label }),
    ...bits.map((b, i) => bitChip(names[i], b, () => onToggle(i))),
    el("span", { class: "mono", style: { color: COLORS.text2, fontWeight: "600" }, text: `= ${value}` }),
  ]);
}

function compare2Widget() {
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);
  const st = { a: [0, 0], b: [0, 0] }; // [bit1, bit0]

  function rerender() {
    clear(host);
    const A = st.a[0] * 2 + st.a[1], B = st.b[0] * 2 + st.b[1];
    const b1 = cmp(st.a[0], st.b[0]);
    const b0 = cmp(st.a[1], st.b[1]);
    const G = b1.g | (b1.e & b0.g);
    const E = b1.e & b0.e;
    const L = b1.l | (b1.e & b0.l);

    host.appendChild(bitRow("A", st.a, ["A₁", "A₀"], (i) => { st.a[i] ^= 1; rerender(); }, A));
    host.appendChild(bitRow("B", st.b, ["B₁", "B₀"], (i) => { st.b[i] ^= 1; rerender(); }, B));

    const stage = (title, r, decisive) => el("div", {
      class: "card",
      style: { padding: "10px", background: COLORS.surface2, border: `2px solid ${decisive ? COLORS.mintDeep : COLORS.border}` },
    }, [
      el("div", { class: "small", style: { fontWeight: "700", marginBottom: "4px" }, html: title }),
      el("div", {}, [sig(title.includes("cao") ? "g₁" : "g₀", r.g), sig(title.includes("cao") ? "e₁" : "e₀", r.e), sig(title.includes("cao") ? "l₁" : "l₀", r.l)]),
    ]);

    host.appendChild(el("div", { class: "grid grid-2", style: { gap: "10px", marginTop: "6px" } }, [
      stage("So sánh bit cao (A₁ với B₁)", b1, b1.e === 0),
      stage("So sánh bit thấp (A₀ với B₀)", b0, b1.e === 1),
    ]));

    host.appendChild(el("div", { class: "mono small", style: { textAlign: "center", lineHeight: "1.9", marginTop: "8px", color: COLORS.text2 } }, [
      el("div", { html: `G = g₁ + e₁·g₀ = ${b1.g} + ${b1.e}·${b0.g} = <strong>${G}</strong>` }),
      el("div", { html: `E = e₁·e₀ = ${b1.e}·${b0.e} = <strong>${E}</strong>` }),
      el("div", { html: `L = l₁ + e₁·l₀ = ${b1.l} + ${b1.e}·${b0.l} = <strong>${L}</strong>` }),
    ]));

    host.appendChild(el("div", { style: { display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap", marginTop: "8px" } }, [
      lamp("G", "A &gt; B", G), lamp("E", "A = B", E), lamp("L", "A &lt; B", L),
    ]));

    const why = b1.e === 0
      ? `Bit cao đã khác nhau (A₁ = ${st.a[0]}, B₁ = ${st.b[0]}) nên <strong>bit cao quyết định</strong>, bit thấp bị bỏ qua.`
      : `Bit cao bằng nhau (e₁ = 1) nên <strong>bit thấp quyết định</strong> kết quả.`;
    host.appendChild(el("div", { class: "small", style: { textAlign: "center", marginTop: "8px", color: COLORS.text2 }, html: why }));

    // Highlight matching truth-table row.
    const idx = st.a[0] * 8 + st.a[1] * 4 + st.b[0] * 2 + st.b[1];
    truthRows.forEach((tr, i) => {
      tr.style.outline = i === idx ? `3px solid ${COLORS.mintDeep}` : "";
      tr.style.outlineOffset = i === idx ? "-2px" : "";
    });
  }
  rerender();
  return card;
}

function cascadeWidget() {
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);
  const st = { a: [1, 0, 1, 1], b: [1, 0, 0, 1] }; // [bit3..bit0]

  // Expanded 2-bit comparator: O(A>B) = I> + I= · G′, O(A=B) = I= · E′, O(A<B) = I< + I= · L′
  function stageCalc(aHi, aLo, bHi, bLo, ig, ie, il) {
    const r = cmp(aHi * 2 + aLo, bHi * 2 + bLo);
    return { local: r, g: ig | (ie & r.g), e: ie & r.e, l: il | (ie & r.l) };
  }

  function stagePanel(title, bitsLabel, s, cin, decisive, note) {
    const rel = s.local.g ? "&gt;" : s.local.e ? "=" : "&lt;";
    return el("div", {
      class: "card",
      style: { padding: "12px", border: `2px solid ${decisive ? COLORS.mintDeep : COLORS.border}`, background: decisive ? COLORS.surface : COLORS.surface2 },
    }, [
      el("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px", gap: "6px", flexWrap: "wrap" } }, [
        el("strong", { text: title }),
        el("span", {
          class: "badge",
          style: { background: decisive ? COLORS.successBg : COLORS.surface3, color: decisive ? COLORS.text : COLORS.text3 },
          text: note,
        }),
      ]),
      el("div", { class: "small text-2", html: `${bitsLabel}: so sánh cục bộ ${rel}` }),
      el("div", { style: { marginTop: "4px" } }, [el("span", { class: "small text-3", text: "Vào mở rộng: " }),
        sig("I<sub>&gt;</sub>", cin[0]), sig("I<sub>=</sub>", cin[1]), sig("I<sub>&lt;</sub>", cin[2])]),
      el("div", { style: { marginTop: "4px" } }, [el("span", { class: "small text-3", text: "Ngõ ra: " }),
        sig("O<sub>&gt;</sub>", s.g), sig("O<sub>=</sub>", s.e), sig("O<sub>&lt;</sub>", s.l)]),
    ]);
  }

  function rerender() {
    clear(host);
    const A = st.a.reduce((x, b) => x * 2 + b, 0);
    const B = st.b.reduce((x, b) => x * 2 + b, 0);
    const hiIn = [0, 1, 0];
    const hi = stageCalc(st.a[0], st.a[1], st.b[0], st.b[1], ...hiIn);
    const loIn = [hi.g, hi.e, hi.l];
    const lo = stageCalc(st.a[2], st.a[3], st.b[2], st.b[3], ...loIn);

    const names = (c) => [3, 2, 1, 0].map((i) => c + sub(i));
    host.appendChild(bitRow("A", st.a, names("A"), (i) => { st.a[i] ^= 1; rerender(); }, A));
    host.appendChild(bitRow("B", st.b, names("B"), (i) => { st.b[i] ^= 1; rerender(); }, B));

    const hiDecides = hi.local.e === 0;
    host.appendChild(el("div", { class: "grid grid-2", style: { gap: "10px", marginTop: "6px" } }, [
      stagePanel("① Tầng CAO", "A₃A₂ với B₃B₂", hi, hiIn, hiDecides, hiDecides ? "quyết định" : "bằng nhau → cho xét tiếp"),
      stagePanel("② Tầng THẤP", "A₁A₀ với B₁B₀", lo, loIn, !hiDecides, hiDecides ? "chỉ chuyển tiếp" : "quyết định"),
    ]));

    host.appendChild(el("div", { style: { display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap", marginTop: "10px" } }, [
      lamp("G", "A &gt; B", lo.g), lamp("E", "A = B", lo.e), lamp("L", "A &lt; B", lo.l),
    ]));
    const why = hiDecides
      ? "Nửa cao đã khác nhau ⇒ tầng cao quyết định; tầng thấp có I<sub>(A=B)</sub> = 0 nên chỉ chuyển tiếp kết quả, bỏ qua bit của nó."
      : "Nửa cao bằng nhau ⇒ tầng cao báo I<sub>(A=B)</sub> = 1 ⇒ <strong>tầng thấp tự so sánh</strong> và quyết định kết quả.";
    host.appendChild(el("div", { class: "small", style: { textAlign: "center", marginTop: "8px", color: COLORS.text2 }, html: `${why} (Kiểm tra: ${A} ${lo.g ? "&gt;" : lo.e ? "=" : "&lt;"} ${B})` }));
  }
  rerender();
  return card;
}

// Exercise card with progressive hints and a hidden answer.
function exercise(title, question, hints, answer) {
  return el("div", { class: "card", style: { padding: "14px", marginBottom: "10px" } }, [
    el("div", { style: { fontWeight: "700", marginBottom: "4px" }, text: title }),
    el("div", { html: question }),
    ...hints.map((h, i) =>
      el("details", { style: { marginTop: "8px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", color: COLORS.text2 }, text: `Gợi ý ${i + 1}` }),
        el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: h }),
      ])),
    el("details", { style: { marginTop: "8px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", color: COLORS.text2, fontWeight: "600" }, text: "Đáp án" }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: answer }),
    ]),
  ]);
}
