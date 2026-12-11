// Lesson 49 (C6-L6): Phương trình đặc tính và bảng kích thích của flip-flop JK.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { ffNext, simulateEdgeFF, FF_EXCITATION } from "../utils/flipflop.js";
import { timingDiagram } from "../utils/waveform.js";

const Qn = "Q<sub>n</sub>";
const Qn1 = "Q<sub>n+1</sub>";
const QnBar = ov("Q<sub>n</sub>");
const KBar = ov("K");
const EQ_JK = "J·" + QnBar + " + " + KBar + "·" + Qn;

export default {
  id: "characteristic-equation",
  order: 49,
  title: "Phương trình đặc tính và bảng kích thích",
  subtitle: "Viết hành vi của FF thành công thức Qₙ₊₁ = f(ngõ vào, Qₙ), rồi làm ngược lại: muốn Q chuyển như thế thì phải đặt ngõ vào ra sao.",
  objective:
    "Phân biệt trạng thái hiện tại Qₙ và trạng thái kế Qₙ₊₁; lập bảng đặc tính của FF JK (8 hàng); dùng bìa Karnaugh tìm phương trình đặc tính Qₙ₊₁ = J·Q̄ₙ + K̄·Qₙ; lập bảng kích thích JK (có X) và dùng nó để chọn J, K cho một chuỗi Q mong muốn.",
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
        el("li", { html: "<strong>Phân biệt</strong> trạng thái hiện tại " + Qn + " và trạng thái kế " + Qn1 + "." }),
        el("li", { html: "<strong>Lập</strong> bảng đặc tính của FF JK (8 hàng) từ bảng chức năng đã học." }),
        el("li", { html: "<strong>Rút gọn</strong> bảng đó bằng bìa Karnaugh để được phương trình đặc tính " + Qn1 + " = " + EQ_JK + "." }),
        el("li", { html: "<strong>Lập và dùng</strong> bảng kích thích JK (có X) để chọn J, K sao cho Q đi đúng một chuỗi cho trước." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Có thể viết FF thành một công thức không?",
      p(
        "Phần đồng bộ của bảng chức năng FF JK (bài 47) có bốn dòng với các chữ “giữ”, “xóa”, “đặt”, “đảo”. Con người đọc chữ thì hiểu. Nhưng khi thiết kế mạch lớn hơn (mạch đếm, thanh ghi), ta cần <strong>công thức Boole</strong> để tính toán và rút gọn, giống các mạch tổ hợp ở bài 18 đến 28.",
      ),
      p("Câu hỏi: <strong>có thể gói hành vi “giữ, xóa, đặt, đảo” vào một biểu thức Boole không?</strong>"),
      p(
        "Hãy nghĩ tới <strong>số dư tài khoản</strong>. Số dư ngày mai phụ thuộc vào hai thứ: giao dịch hôm nay <em>và</em> số dư hôm nay. Chỉ biết giao dịch (“nạp 50 nghìn”) thì chưa tính được số dư mới. FF cũng vậy: trạng thái sau cạnh clock phụ thuộc vào ngõ vào <em>và</em> trạng thái trước cạnh. Chỉ cần coi trạng thái cũ là <strong>thêm một ngõ vào</strong>, bài toán trở về dạng quen thuộc: bảng chân trị, bìa K, biểu thức.",
      ),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Chỗ phép ví von khác thực tế: " }),
        el("span", {
          html: "số dư có thể đổi bất cứ lúc nào có giao dịch. FF chỉ cập nhật <em>đúng tại cạnh tích cực của clock</em>; giữa hai cạnh, ngõ vào đổi cũng không làm Q đổi.",
        }),
      ]),
      p("<span class='small text-2'>Tóm ý: trạng thái kế là một hàm tổ hợp của ngõ vào và trạng thái hiện tại.</span>"),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: trạng thái hiện tại, trạng thái kế, ba công cụ",
      el("h3", { text: "Hai tên cho hai thời điểm" }),
      p(
        "<strong>Trạng thái hiện tại " + Qn + "</strong> là giá trị của Q <em>ngay trước</em> cạnh clock tích cực. <strong>Trạng thái kế " + Qn1 + "</strong> là giá trị của Q <em>ngay sau</em> cạnh đó. Chỉ số dưới n chỉ là “lần cạnh thứ n”, n + 1 là lần kế tiếp.",
      ),
      p(
        "Ở bảng chức năng, hàng “giữ” ta đã ghi Qₙ cho Q sau cạnh. Nay ta nói rõ hơn: Qₙ là Q trước cạnh, và kết quả sau cạnh có tên riêng là " + Qn1 + ". Hàng “giữ” khi đó đọc là " + Qn1 + " = " + Qn + ".",
      ),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "nhầm " + Qn + " với Q₀, Q₁. Chỉ số <strong>n</strong> là thời điểm (trước/sau cạnh). Chỉ số 0, 1, 2 trong Q₀, Q₁, Q₂ (ở các bài mạch đếm sau này) là <strong>số thứ tự của flip-flop</strong>, đánh số từ 0." }),
      ]),
      exampleCard("Ví dụ minh hoạ 1: đọc " + Qn + " và " + Qn1 + " qua ba cạnh clock", {
        given: "FF JK kích cạnh lên, Q ban đầu = 1. Có ba cạnh lên liên tiếp của CK, với (J, K) lần lượt là (0, 0), (1, 1), (1, 0). Ở mỗi cạnh, hãy ghi " + Qn + " và " + Qn1 + ".",
        steps: [
          ["Cạnh 1: ngay trước cạnh, Q = 1 nên " + Qn + " = 1. (J, K) = (0, 0) là lệnh giữ, nên " + Qn1 + " = " + Qn + " = 1.", Qn + " là Q ngay trước cạnh; lệnh giữ lấy từ bảng chức năng FF JK (bài 47)."],
          ["Cạnh 2: " + Qn + " = 1, chính là " + Qn1 + " của cạnh 1. (J, K) = (1, 1) là lệnh đảo, nên " + Qn1 + " = phần bù của 1 = 0.", "FF chỉ đổi tại cạnh, nên giá trị sau cạnh 1 được giữ nguyên tới ngay trước cạnh 2."],
          ["Cạnh 3: " + Qn + " = 0. (J, K) = (1, 0) là lệnh đặt, nên " + Qn1 + " = 1.", "Lệnh đặt cho Q = 1, không cần biết " + Qn + "."],
        ],
        table: tableCard(["Cạnh", "J", "K", Qn, Qn1, "Lệnh"], [
          [1, 0, 0, 1, 1, "Giữ"], [2, 1, 1, 1, 0, "Đảo"], [3, 1, 0, 0, 1, "Đặt"],
        ].map(([n, J, K, a, b, m]) => el("tr", {}, [
          el("td", { class: "mono", style: { textAlign: "center" }, text: String(n) }),
          bitTd(J), bitTd(K), bitTd(a), bitTd(b, { fontWeight: "700" }), el("td", { class: "small", text: m }),
        ]))),
        result: "Dãy " + Qn + " = 1, 1, 0; dãy " + Qn1 + " = 1, 0, 1.",
        check: Qn + " của mỗi cạnh phải bằng " + Qn1 + " của cạnh ngay trước: " + Qn + "(cạnh 2) = " + Qn1 + "(cạnh 1) = 1 ✔, " + Qn + "(cạnh 3) = " + Qn1 + "(cạnh 2) = 0 ✔. Riêng cạnh 2: đảo nghĩa là " + Qn1 + " khác " + Qn + ", và 0 ≠ 1 ✔.",
        mistake: "ở cạnh 2 nghĩ “J = 1 thì Q lên 1” nên ghi " + Qn1 + " = 1. Sai: J = K = 1 là lệnh đảo, phải biết " + Qn + " = 1 mới suy ra được " + Qn1 + " = 0. Vì vậy " + Qn + " phải được coi là một ngõ vào.",
      }),
      el("h3", { text: "Ba công cụ cho ba câu hỏi" }),
      el("div", { class: "grid grid-3", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { text: "① Bảng đặc tính" }),
          el("p", { class: "small", html: "<em>characteristic table</em>: bảng liệt kê " + Qn1 + " cho <strong>mọi tổ hợp ngõ vào và " + Qn + "</strong>. Ta coi " + Qn + " như một biến vào nữa. (Giáo trình gọi là “bảng trạng thái”.)" }),
        ]),
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("strong", { text: "② Phương trình đặc tính" }),
          el("p", { class: "small", html: "<em>characteristic equation</em>: biểu thức Boole của " + Qn1 + " theo ngõ vào và " + Qn + ". Chỉ mô tả hoạt động <strong>đồng bộ</strong>, tức Q sau mỗi cạnh clock." }),
        ]),
        el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
          el("strong", { text: "③ Bảng kích thích" }),
          el("p", { class: "small", html: "<em>excitation table</em>: đi <strong>ngược</strong>. Cho biết muốn Q chuyển " + Qn + " → " + Qn1 + " thì ngõ vào phải bằng bao nhiêu. Dùng X khi ngõ vào nào cũng được." }),
        ]),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Phần mở rộng: " }),
        el("span", { html: "giáo trình dạy ① và ②. Bảng kích thích ③ không có trong chương này; ta thêm vào vì nó là cầu nối sang bài thiết kế mạch đếm." }),
      ]),
      p("<span class='small text-2'>X (tùy định, đã gặp ở bìa K): ô hoặc ngõ vào có thể là 0 hay 1 mà kết quả vẫn đúng.</span>"),
      p("<span class='small text-2'>Tóm ý: bảng đặc tính và phương trình đặc tính đi từ (ngõ vào, " + Qn + ") ra " + Qn1 + "; bảng kích thích đi ngược lại.</span>"),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const wantQ = [1, 1, 0, 0, 1];
  const wantJK = [["1", "X"], ["X", "0"], ["X", "1"], ["0", "X"], ["1", "X"]];
  const fillSim = (xv) => simulateEdgeFF("JK", wantJK.map(([J, K]) => ({ inputs: { J: J === "X" ? xv : +J, K: K === "X" ? xv : +K } })), 0);
  const sim0 = fillSim(0);
  const sim1 = fillSim(1);
  container.appendChild(
    section(
      "Ví dụ từng bước: từ bảng chức năng đến phương trình, rồi đến bảng kích thích",
      el("h3", { text: "Bước 1. Lập bảng đặc tính 8 hàng" }),
      p("Bảng chức năng chỉ có 4 dòng vì nó không xem " + Qn + " là một cột vào; mỗi dòng gộp cả hai giá trị của " + Qn + ". Muốn có " + Qn + " làm biến vào, ta <strong>tách mỗi dòng thành hai</strong>: một cho " + Qn + " = 0, một cho " + Qn + " = 1. Giá trị " + Qn1 + " lấy từ lệnh của dòng đó (J, K, " + Qn + " được lấy ngay trước cạnh):"),
      charTable(),
      p("<span class='small text-2'>Vì sao hợp lệ? Mỗi hàng chỉ áp dụng đúng lệnh trong bảng chức năng: giữ thì chép " + Qn + ", xóa thì 0, đặt thì 1, đảo thì lấy phần bù của " + Qn + ". Không có thông tin mới nào được thêm vào.</span>"),
      exampleCard("Ví dụ minh hoạ 2: tách dòng “giữ” và dòng “đảo” thành bốn hàng", {
        given: "Lấy hai dòng của bảng chức năng FF JK: “giữ” (J, K = 0, 0) và “đảo” (J, K = 1, 1). Tách mỗi dòng thành hai hàng của bảng đặc tính, một hàng " + Qn + " = 0 và một hàng " + Qn + " = 1, rồi điền " + Qn1 + " bằng số 0 hoặc 1.",
        steps: [
          ["Dòng giữ, " + Qn + " = 0: " + Qn1 + " = " + Qn + " = <strong>0</strong>.", "Lệnh giữ chép nguyên giá trị " + Qn + " sang " + Qn1 + "."],
          ["Dòng giữ, " + Qn + " = 1: " + Qn1 + " = " + Qn + " = <strong>1</strong>.", "Cùng lệnh giữ, chỉ khác giá trị " + Qn + " đang có."],
          ["Dòng đảo, " + Qn + " = 0: " + Qn1 + " = phần bù của 0 = <strong>1</strong>.", "Lệnh đảo lấy phần bù của " + Qn + "."],
          ["Dòng đảo, " + Qn + " = 1: " + Qn1 + " = phần bù của 1 = <strong>0</strong>.", "Cùng lệnh đảo, áp vào " + Qn + " = 1."],
        ],
        result: "(J, K, " + Qn + ") → " + Qn1 + ": 000 → 0, 001 → 1, 110 → 1, 111 → 0.",
        check: "So với bảng 8 hàng ở trên: hàng 1, 2, 7, 8 lần lượt cho 0, 1, 1, 0 ✔. Để ý: ở hai dòng này, hai hàng con có " + Qn1 + " khác nhau, tức " + Qn1 + " phụ thuộc " + Qn + ". Ở dòng xóa và dòng đặt thì hai hàng con giống nhau (0, 0 và 1, 1).",
        mistake: "ghi cả hai hàng của dòng đảo là " + Qn1 + " = 1 (“đảo là lên 1”), hoặc chép chữ " + QnBar + " vào cột. Cột " + Qn1 + " của bảng đặc tính phải là số cụ thể, vì ở mỗi hàng " + Qn + " đã có giá trị cụ thể.",
      }),
      el("h3", { text: "Bước 2. Đưa 8 hàng lên bìa Karnaugh 3 biến" }),
      p("Ta có ba biến: J, K và " + Qn + ". Đặt J ở hàng; K và " + Qn + " ở cột, theo thứ tự Gray 00, 01, 11, 10 (hai cột kề nhau chỉ khác một bit, như bài 19). Mỗi ô lấy " + Qn1 + " từ bảng ở trên. Ví dụ ô J = 1, K = 1, " + Qn + " = 0 (cột 10) là hàng “đảo” với " + Qn + " = 0 nên " + Qn1 + " = 1."),
      kmapJK({ groups: false }),
      exampleCard("Ví dụ minh hoạ 3: đặt bốn hàng của Ví dụ minh hoạ 2 vào đúng ô", {
        given: "Dùng tiếp bốn hàng vừa tìm (cố ý dùng lại để thấy đường đi từ bảng sang bìa): 000 → 0, 001 → 1, 111 → 0, 110 → 1 (thứ tự J, K, " + Qn + "). Tìm hàng, cột của mỗi hàng trên bìa K và giá trị ô.",
        steps: [
          ["000 → 0: hàng J = 0; cột ghi K rồi " + Qn + " là “00”, cột thứ nhất. Ô = 0.", "Quy ước của bìa này: hàng là J, cột là cặp K " + Qn + " (K viết trước)."],
          ["001 → 1: hàng J = 0, cột “01”, cột thứ hai. Ô = 1.", "Cùng quy ước; chỉ " + Qn + " đổi nên sang cột kề bên."],
          ["111 → 0: hàng J = 1, cột “11”, cột <strong>thứ ba</strong>. Ô = 0.", "Cột xếp theo thứ tự Gray 00, 01, 11, 10 (bài 19), nên “11” đứng thứ ba."],
          ["110 → 1: hàng J = 1, cột “10”, cột <strong>thứ tư</strong> (cuối). Ô = 1.", "Theo thứ tự Gray, “10” là cột cuối, kề với cột “00” nhờ gấp vòng."],
        ],
        result: "Hàng J = 0: cột 1 = 0, cột 2 = 1. Hàng J = 1: cột 3 = 0, cột 4 = 1.",
        check: "So với bìa K ở trên: hàng J = 0 là 0, 1, 0, 0 (cột 1 = 0, cột 2 = 1 ✔); hàng J = 1 là 1, 1, 0, 1 (cột 3 = 0, cột 4 = 1 ✔).",
        mistake: "xếp cột theo thứ tự nhị phân 00, 01, 10, 11. Khi đó ô 110 (= 1) rơi vào cột thứ ba và ô 111 (= 0) rơi vào cột thứ tư; hai cột kề nhau 01 và 10 khác nhau hai bit, nên gom nhóm sẽ ra biểu thức sai.",
      }),
      el("h3", { text: "Bước 3. Gom nhóm các ô 1" }),
      p("Có bốn ô bằng 1. Ta gom thành hai nhóm, mỗi nhóm hai ô:"),
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<span style='background:" + COLORS.peach + ";padding:1px 6px;border-radius:4px'><strong>Nhóm A</strong></span>: hai ô ở hàng J = 1, cột 00 và cột 10. Hai cột này kề nhau nhờ <strong>gấp vòng</strong> (cột đầu và cột cuối của bìa K là hàng xóm). Trong nhóm, J = 1 và " + Qn + " = 0 không đổi, còn K đổi nên bị loại. Nhóm cho <strong>J·" + QnBar + "</strong>." }),
        el("li", { html: "<span style='background:" + COLORS.sky + ";padding:1px 6px;border-radius:4px'><strong>Nhóm B</strong></span>: hai ô ở cột 01, một ở J = 0 và một ở J = 1. Trong nhóm, K = 0 và " + Qn + " = 1 không đổi, còn J đổi nên bị loại. Nhóm cho <strong>" + KBar + "·" + Qn + "</strong>." }),
      ]),
      kmapJK({ groups: true }),
      p("Mọi ô 1 đã được phủ, các ô 0 không nằm trong nhóm nào. Cộng hai nhóm:"),
      el("div", { class: "card mono", style: { padding: "14px", textAlign: "center", fontSize: "18px", fontWeight: "700" } }, [
        el("div", { html: Qn1 + " = " + EQ_JK }),
      ]),
      p("Đọc bằng lời: <em>“Q lên 1 nếu đang 0 và J = 1; Q ở lại 1 nếu đang 1 và K = 0.”</em> Dễ nhớ hơn bảng 8 hàng nhiều."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "(1) chỉ dùng J, K làm biến của bìa K, quên " + Qn + ": khi đó không thể biểu diễn “giữ” và “đảo”. (2) Không gom gấp vòng cột 00 và 10, nên viết dài thành J·" + KBar + "·" + QnBar + " + J·K·" + QnBar + "." }),
      ]),
      el("h3", { text: "Bước 4. Kiểm chứng" }),
      p("Thử hai hàng bằng tay. Hàng J = 1, K = 1, " + Qn + " = 1 (đảo): 1·0 + 0·1 = 0, đúng là Q về 0. Hàng J = 0, K = 0, " + Qn + " = 1 (giữ): 0·0 + 1·1 = 1, đúng là giữ 1. Bảng sau thử đủ cả 8 hàng bằng phương trình, so với bảng đặc tính:"),
      verifyTable(),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Tự thử: " }),
        el("span", { html: "dùng phương trình, tính " + Qn1 + " khi J = 1, K = 0, " + Qn + " = 1. Hãy dự đoán rồi mở đáp án." }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "1·" + ov("1") + " + " + ov("0") + "·1 = 1·0 + 1·1 = <strong>1</strong>. Đây là lệnh đặt, mà Q đã bằng 1 nên vẫn 1." }),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 4: dùng phương trình cho bốn cạnh liên tiếp", {
        given: "FF JK, Q ban đầu = 0. Bốn cạnh clock liên tiếp có (J, K) = (0, 0), (1, 1), (0, 1), (1, 0). Chỉ dùng phương trình " + Qn1 + " = " + EQ_JK + " để tìm Q sau mỗi cạnh.",
        steps: [
          ["Cạnh 1: " + Qn + " = 0, J = 0, K = 0: 0·1 + 1·0 = 0 + 0 = <strong>0</strong>.", "Thay số vào phương trình; " + QnBar + " = 1 vì " + Qn + " = 0, " + KBar + " = 1 vì K = 0."],
          ["Cạnh 2: " + Qn + " = 0 (kết quả cạnh 1), J = 1, K = 1: 1·1 + 0·0 = 1 + 0 = <strong>1</strong>.", Qn1 + " của cạnh trước trở thành " + Qn + " của cạnh này."],
          ["Cạnh 3: " + Qn + " = 1, J = 0, K = 1: 0·0 + 0·1 = 0 + 0 = <strong>0</strong>.", "Bây giờ " + QnBar + " = 0 vì " + Qn + " = 1, và " + KBar + " = 0 vì K = 1."],
          ["Cạnh 4: " + Qn + " = 0, J = 1, K = 0: 1·1 + 1·0 = 1 + 0 = <strong>1</strong>.", "Thay số như các bước trên."],
        ],
        result: "Q sau bốn cạnh: 0, 1, 0, 1.",
        check: "Tra bảng chức năng: (0, 0) giữ 0 → 0; (1, 1) đảo 0 → 1; (0, 1) xóa → 0; (1, 0) đặt → 1. Cùng dãy 0, 1, 0, 1 ✔.",
        mistake: "quên gạch trên của " + KBar + ", tính J·" + QnBar + " + K·" + Qn + ". Ở cạnh 3 sẽ được 0·0 + 1·1 = 1, nhưng (J, K) = (0, 1) là lệnh xóa, Q phải về 0.",
      }),
      el("h3", { text: "Bước 5. Phương trình của FF RS kích cạnh (bổ sung ngắn)" }),
      p("FF RS kích cạnh làm tương tự, nhưng hàng S = R = 1 là trạng thái cấm. Ta coi hai ô cấm đó là X trên bìa K (không quan tâm, vì không bao giờ dùng). Kết quả:"),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", fontSize: "16px" } }, [
        el("div", { html: Qn1 + " = S + " + ov("R") + "·" + Qn + "&nbsp;&nbsp;&nbsp;<span class='small text-3'>với điều kiện S·R = 0</span>" }),
      ]),
      p("Điều kiện S·R = 0 là bắt buộc: phương trình chỉ đúng với 6 hàng hợp lệ. Bạn sẽ tự chứng minh ở bài tập 3."),
      exampleCard("Ví dụ minh hoạ 5: dùng phương trình FF RS, và một hàng không được dùng", {
        given: "FF RS kích cạnh. Tính " + Qn1 + " = S + " + ov("R") + "·" + Qn + " cho (S, R, " + Qn + ") = (0, 1, 1), (1, 0, 1), (0, 0, 1). Sau đó xét (1, 1, 0).",
        steps: [
          ["(0, 1, 1): kiểm S·R = 0·1 = 0, được dùng. " + Qn1 + " = 0 + 0·1 = <strong>0</strong>.", "Phương trình chỉ áp dụng khi S·R = 0; " + ov("R") + " = 0 vì R = 1."],
          ["(1, 0, 1): S·R = 0. " + Qn1 + " = 1 + 1·1 = <strong>1</strong>.", "Phép OR có một số hạng bằng 1 thì kết quả là 1."],
          ["(0, 0, 1): S·R = 0. " + Qn1 + " = 0 + 1·1 = <strong>1</strong>.", ov("R") + " = 1 nên số hạng " + ov("R") + "·" + Qn + " chép lại " + Qn + " = 1."],
          ["(1, 1, 0): S·R = 1·1 = 1 ≠ 0, <strong>không được dùng</strong> phương trình.", "Đây là hàng cấm của FF RS (bài 46); nó là ô X trên bìa K, không phải một hàng của bảng đặc tính."],
        ],
        result: "Ba hàng đầu cho 0, 1, 1. Hàng (1, 1, 0) không có " + Qn1 + " hợp lệ.",
        check: "Tra bảng chức năng FF RS: (S, R) = (0, 1) xóa → 0 ✔; (1, 0) đặt → 1 ✔; (0, 0) giữ " + Qn + " = 1 ✔.",
        mistake: "bỏ qua điều kiện, thay (1, 1, 0) vào được 1 + 0·0 = 1 rồi kết luận “Q lên 1”. Sai: khi S = R = 1, cả Q và " + ov("Q") + " đều bằng 1 (bài 46), đó không phải trạng thái hợp lệ. Số 1 kia chỉ xuất hiện vì ô X đã được gom chung với các ô 1.",
      }),
      el("h3", { text: "Bước 6. Lập bảng kích thích (phần mở rộng)" }),
      p("Giờ đi ngược. Với mỗi cặp chuyển " + Qn + " → " + Qn1 + ", ta lọc ra các hàng của bảng đặc tính có đúng cặp đó và xem (J, K) nào làm được:"),
      excitationTable(),
      p("Hiểu hàng đầu: muốn Q ở lại 0 (0 → 0), có hai cách. “Giữ” (J, K = 0, 0) hoặc “xóa” (0, 1). Cả hai đều có J = 0, còn K là 0 hay 1 đều được. Vậy K = X. Các hàng còn lại đọc tương tự: 0 → 1 cần J = 1 (đặt hoặc đảo), 1 → 0 cần K = 1 (xóa hoặc đảo), 1 → 1 cần K = 0 (giữ hoặc đặt)."),
      exampleCard("Ví dụ minh hoạ 6: tự lập hàng 1 → 0 của bảng kích thích JK", {
        given: "Từ bảng đặc tính 8 hàng ở Bước 1, tìm J và K để Q chuyển từ 1 về 0.",
        steps: [
          ["Lọc các hàng có " + Qn + " = 1 và " + Qn1 + " = 0. Có đúng hai hàng: (J, K, " + Qn + ") = (0, 1, 1) “xóa” và (1, 1, 1) “đảo”.", "Bảng kích thích là bảng đặc tính đọc ngược: cho trước cặp chuyển, tìm các ngõ vào làm được."],
          ["Cột J ở hai hàng đó là 0 và 1, nên ghi J = <strong>X</strong>.", "J = 0 hay J = 1 đều cho đúng chuyển 1 → 0, nên J là tùy định."],
          ["Cột K ở hai hàng đó đều là 1, nên ghi K = <strong>1</strong>.", "Không có hàng nào với K = 0 đưa Q từ 1 về 0, nên K bắt buộc bằng 1."],
        ],
        result: "Chuyển 1 → 0: J = X, K = 1. Khớp hàng 1 → 0 của bảng kích thích ở trên.",
        check: "Dùng phương trình: khi " + Qn + " = 1 thì " + QnBar + " = 0, nên " + Qn1 + " = J·0 + " + KBar + "·1 = " + KBar + ". Muốn " + Qn1 + " = 0 cần " + KBar + " = 0, tức K = 1; J không còn trong biểu thức nên là X ✔. Thay cả hai cách: (J, K) = (0, 1): 0·0 + 0·1 = 0 ✔; (1, 1): 1·0 + 0·1 = 0 ✔.",
        mistake: "ghi J = 1, K = 1 vì nghĩ “phải đảo mới đổi được”. Cách đó chạy đúng, nhưng làm mất lựa chọn “xóa” (J = 0). Bảng kích thích phải ghi X để giữ lại mọi lựa chọn đúng.",
      }),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "nhầm bảng kích thích với bảng chức năng. Bảng chức năng có cột vào là <strong>J, K</strong> và cột ra là Q. Bảng kích thích <strong>đảo vai</strong>: cột vào là cặp " + Qn + " → " + Qn1 + ", cột ra là J, K." }),
      ]),
      el("div", { class: "card", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { html: "Bảng kích thích của FF RS (cho đầy đủ)" }),
        excitationTable("SR"),
      ]),
      exampleCard("Ví dụ minh hoạ 7: bảng kích thích RS, vì sao hàng 0 → 1 không có X", {
        given: "FF RS kích cạnh. Lập hai hàng 0 → 1 và 1 → 1 của bảng kích thích từ 6 hàng hợp lệ của bảng đặc tính (đã bỏ hai hàng S = R = 1).",
        steps: [
          ["0 → 1: lọc các hàng hợp lệ có " + Qn + " = 0, " + Qn1 + " = 1. Chỉ có (S, R, " + Qn + ") = (1, 0, 0) “đặt”.", "Hàng (1, 1, 0) là hàng cấm nên không thuộc bảng đặc tính, không được tính."],
          ["Chỉ còn một hàng, nên S = <strong>1</strong>, R = <strong>0</strong>, không có X.", "X chỉ xuất hiện khi các hàng lọc được có cả 0 và 1 ở cùng một cột."],
          ["1 → 1: lọc được (0, 0, 1) “giữ” và (1, 0, 1) “đặt”. Cột S có 0 và 1, cột R đều là 0.", "Cùng cách lọc như Ví dụ minh hoạ 6."],
          ["Vậy 1 → 1: S = <strong>X</strong>, R = <strong>0</strong>.", "S tùy định; R bắt buộc 0."],
        ],
        result: "0 → 1: S = 1, R = 0. 1 → 1: S = X, R = 0. Khớp bảng kích thích RS ở trên.",
        check: "Thay vào " + Qn1 + " = S + " + ov("R") + "·" + Qn + ": (1, 0, 0): 1 + 1·0 = 1 ✔; (0, 0, 1): 0 + 1·1 = 1 ✔; (1, 0, 1): 1 + 1·1 = 1 ✔. Mọi cách chọn đều có S·R = 0 nên phương trình áp dụng được ✔.",
        mistake: "chép từ JK sang và ghi 0 → 1 là S = 1, R = X. Nếu chọn R = 1 thì S = R = 1, rơi vào trạng thái cấm. Đó là chỗ FF JK “dễ chịu” hơn: J = K = 1 là đảo, vẫn hợp lệ.",
      }),
      el("h3", { text: "Bước 7. Dùng bảng kích thích để chọn J, K" }),
      p("<strong>Bài toán:</strong> FF JK, Q ban đầu bằng 0. Ta muốn Q sau năm cạnh clock liên tiếp lần lượt là <strong>1, 1, 0, 0, 1</strong>. Hỏi J, K tại mỗi cạnh?"),
      el("ol", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "Viết các cặp chuyển. Q đi 0 → 1 → 1 → 0 → 0 → 1 nên các cặp là 0→1, 1→1, 1→0, 0→0, 0→1.<br><span class='small text-3'>Vì sao hợp lệ: Q sau cạnh này chính là " + Qn + " của cạnh kế (Ví dụ minh hoạ 1), nên mỗi cạnh là một cặp " + Qn + " → " + Qn1 + ".</span>" }),
        el("li", { html: "Tra bảng kích thích cho từng cặp: (J, K) = (1, X), (X, 0), (X, 1), (0, X), (1, X).<br><span class='small text-3'>Vì sao hợp lệ: bảng kích thích trả lời đúng câu hỏi “muốn chuyển như thế thì J, K là gì”, và mỗi cạnh xét riêng được vì " + Qn + " đã biết.</span>" }),
        el("li", { html: "Mỗi X tự chọn 0 hoặc 1. Chọn mọi X = 0 hay mọi X = 1 đều được; hai cách cho hai dãy (J, K) khác nhau nhưng cùng một dãy Q.<br><span class='small text-3'>Vì sao hợp lệ: X nghĩa là cả hai giá trị đều cho đúng cặp chuyển. Kiểm tra độc lập: bảng dưới mô phỏng FF JK với cả hai cách chọn.</span>" }),
      ]),
      stepSeqTable(wantJK, sim0, sim1, wantQ),
      p("Cả hai cách đều cho Q = 1, 1, 0, 0, 1. Đó là ý nghĩa của X: <strong>tự do chọn</strong>, và kết quả vẫn đúng. Ở bài thiết kế mạch đếm, ta sẽ chọn X để mạch rút gọn nhất."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "thay X bằng một giá trị cố định rồi kết luận “chỉ có một đáp án đúng”. Thực ra có nhiều đáp án, và đáp án nào cũng đúng." }),
      ]),
      el("div", { class: "card card-soft-sky", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Ví dụ thực tế: bộ điều khiển đèn giao thông" }),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "Một bộ điều khiển đèn giao thông cần <strong>nhớ đèn nào đang sáng</strong> để biết lần kế tiếp bật đèn nào. Ta dùng hai flip-flop JK, gọi Q₁Q₀, để mã hóa ba trạng thái. Đây là một cách đặt mã, chỉ để minh họa: 00 = đỏ, 01 = xanh, 10 = vàng, rồi về 00." }),
          el("li", { html: "Xét riêng bit Q₀ qua các lần chuyển đèn: 0 → 1 (đỏ sang xanh), 1 → 0 (xanh sang vàng), 0 → 0 (vàng sang đỏ). Tra bảng kích thích: (J, K) = <strong>(1, X), (X, 1), (0, X)</strong>. Bit Q₁ làm tương tự: 0 → 0, 0 → 1, 1 → 0 cho (0, X), (1, X), (X, 1)." }),
          el("li", { html: "<strong>Nếu thiếu bảng kích thích:</strong> ta phải thử mò J, K cho từng chuyển, rất dễ sai. Nhờ bảng và các chữ X, ta biết ngay mỗi FF cần ngõ vào nào. Cách nối các ngõ vào J, K từ trạng thái hiện tại sẽ học ở bài thiết kế mạch đếm." }),
        ]),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "<strong>Hãy thử:</strong> ở phần minh họa C, đặt Q mong muốn của ba cạnh đầu là 1, 0, 0 (đúng dãy của Q₀ ở trên; bấm ô thứ hai để đổi 1 thành 0) rồi bấm “Hiện gợi ý”. Ba cạnh đầu sẽ hiện (1, X), (X, 1), (0, X)." }),
      ]),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Tự thử: " }),
        el("span", { html: "FF JK, Q ban đầu = 1. Muốn Q sau ba cạnh là 0, 0, 1. Tìm J, K ở mỗi cạnh (dùng X khi được). Dự đoán rồi mở đáp án." }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Các cặp chuyển: 1→0, 0→0, 0→1. Bảng kích thích cho (J, K) = <strong>(X, 1), (0, X), (1, X)</strong>. Một cách chọn cụ thể là (0, 1), (0, 0), (1, 0)." }),
        ]),
      ]),
      p("<span class='small text-2'>Tóm ý: bảng đặc tính, bìa K, rồi phương trình " + Qn1 + " = " + EQ_JK + ". Bảng kích thích lọc ngược từ bảng đặc tính, và các X cho ta sự tự do khi chọn J, K.</span>"),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác",
      el("h3", { text: "A. Tự điền bảng đặc tính, rồi tìm phương trình trên bìa K" }),
      p("Với mỗi hàng, bấm nút ở cột " + Qn1 + " để chọn 0 hoặc 1. <strong>Hãy dự đoán trước</strong> bằng cách nhớ lại bảng chức năng của FF JK, rồi bấm “Kiểm tra”. Khi cả 8 hàng đúng, bìa K sẽ hiện ra để bạn tự bật từng nhóm."),
      characteristicExplorer(),
      el("h3", { text: "B. Lọc bảng đặc tính để ra bảng kích thích" }),
      p("Chọn một cặp chuyển " + Qn + " → " + Qn1 + ". Các hàng của bảng đặc tính cho đúng cặp đó sẽ sáng lên. Hãy nhìn cột J và cột K của các hàng sáng: cột nào luôn cùng một giá trị, cột nào lúc 0 lúc 1?"),
      transitionFilter(),
      el("h3", { text: "C. Chọn J, K cho một chuỗi Q mong muốn" }),
      p("Q ban đầu bằng 0. Bấm vào các ô Q để đặt chuỗi mong muốn sau mỗi cạnh clock. Rồi với mỗi cạnh, bấm J và K để chọn 0, 1 hoặc X (bấm nhiều lần để đổi). Bấm “Chạy mô phỏng”: mỗi X sẽ được thay ngẫu nhiên bằng 0 hoặc 1. Chạy nhiều lần để thấy kết quả không đổi."),
      excitationPicker(),
      el("div", { class: "grid grid-2", style: { gap: "10px", marginTop: "10px" } }, [
        el("div", { class: "alert alert-warning" }, [
          el("strong", { text: "Lỗi thường gặp: " }),
          el("span", { html: "đọc bảng kích thích theo hướng của bảng chức năng. Hãy tự hỏi: <em>cái gì là cho trước?</em> Ở đây cái cho trước là cặp " + Qn + " → " + Qn1 + ", cái cần tìm là J, K." }),
        ]),
        el("div", { class: "alert alert-warning" }, [
          el("strong", { text: "Lỗi thường gặp: " }),
          el("span", { html: "bỏ qua cạnh trong đó Q không đổi (như 1 → 1). Dù Q không đổi, J, K vẫn phải được chọn đúng, nếu không Q sẽ đổi." }),
        ]),
      ]),
      p("<span class='small text-2'>Tóm ý: bảng đặc tính cho ta phương trình; lọc ngược bảng đó cho ta bảng kích thích. Cả hai là hai cách đọc cùng một thông tin.</span>"),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("characteristic-equation", [
      {
        prompt: "Phương trình đặc tính của FF JK là?",
        options: [
          { label: Qn1 + " = K·" + Qn + " + J·" + QnBar },
          { label: Qn1 + " = " + KBar + "·" + Qn + " + J·" + QnBar },
          { label: Qn1 + " = K·" + QnBar + " + J·" + Qn },
          { label: Qn1 + " = K·" + Qn + " + " + ov("J") + "·" + QnBar },
        ],
        answer: 1,
        hint: "Thử J = K = 0, " + Qn + " = 1: FF phải giữ giá trị 1.",
        explanation: "Chỉ phương án B cho 1 khi J = K = 0 và " + Qn + " = 1 (" + KBar + "·" + Qn + " = 1·1 = 1), và cho 0 khi J = K = 1, " + Qn + " = 1 (0·1 + 1·0 = 0). Ba phương án kia đều sai ở một trong hai trường hợp đó.",
      },
      {
        prompt: "J = 0, K = 1, " + Qn + " = 1. Theo phương trình đặc tính, " + Qn1 + " bằng?",
        options: [{ label: "0" }, { label: "1" }],
        answer: 0,
        hint: "Thay vào: J·" + QnBar + " + " + KBar + "·" + Qn + ".",
        explanation: "0·0 + 0·1 = 0 + 0 = 0. Đây là lệnh xóa: Q về 0.",
      },
      {
        prompt: "Theo bảng kích thích JK, muốn Q chuyển 1 → 1 thì J, K phải là?",
        options: [{ label: "J = 1, K = X" }, { label: "J = X, K = 0" }, { label: "J = 0, K = X" }, { label: "J = X, K = 1" }],
        answer: 1,
        hint: "Muốn Q ở lại 1, K có được bằng 1 không?",
        explanation: "K phải bằng 0 để Q không bị xóa hay đảo. J thì tùy ý: J = 0 là giữ, J = 1 là đặt, cả hai đều giữ Q = 1.",
      },
      {
        prompt: "Chữ X trong bảng kích thích có nghĩa là?",
        options: [
          { label: "Trạng thái cấm" },
          { label: "Giá trị chưa biết của Q" },
          { label: "Ngõ vào là 0 hay 1 đều cho cùng cặp chuyển trạng thái" },
          { label: "Không có xung clock" },
        ],
        answer: 2,
        hint: "Xem lại hàng 0 → 0 của bảng: K = 0 hay K = 1 đều giữ Q ở 0.",
        explanation: "X là “tùy định”: ta tự do chọn 0 hoặc 1. Nó không liên quan đến trạng thái cấm hay clock, và Q vẫn xác định.",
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
        "Dùng phương trình " + Qn1 + " = " + EQ_JK + ", tính " + Qn1 + " cho (J, K, " + Qn + ") = (1, 0, 0), (0, 0, 0), (1, 1, 0), (0, 1, 0).",
        ["Thay từng bộ giá trị vào. Nhớ " + QnBar + " = 1 khi " + Qn + " = 0, và " + KBar + " = 1 khi K = 0."],
        "(1,0,0): 1·1 + 1·0 = <strong>1</strong>. (0,0,0): 0·1 + 1·0 = <strong>0</strong>. (1,1,0): 1·1 + 0·0 = <strong>1</strong>. (0,1,0): 0·1 + 0·0 = <strong>0</strong>. Kết quả: 1, 0, 1, 0.",
      ),
      exercise(
        "Bài 2 (trung bình)",
        "FF JK, Q ban đầu = 1. Tìm (J, K) ở mỗi cạnh để Q sau bốn cạnh lần lượt là 0, 1, 1, 0.",
        ["Viết các cặp chuyển trước: Q đi 1 → 0 → 1 → 1 → 0.", "Với mỗi cặp, tra bảng kích thích JK."],
        "Các cặp chuyển: 1→0, 0→1, 1→1, 1→0. Bảng kích thích cho (J, K) = <strong>(X, 1), (1, X), (X, 0), (X, 1)</strong>. Một lựa chọn cụ thể: (0, 1), (1, 0), (0, 0), (0, 1). Lựa chọn khác (mọi X = 1): (1, 1), (1, 1), (1, 0), (1, 1). Cả hai đều cho Q = 0, 1, 1, 0.",
      ),
      exercise(
        "Bài 3 (trung bình)",
        "Lập bảng đặc tính 6 hàng cho FF RS kích cạnh (bỏ hàng S = R = 1). Vẽ bìa K có hàng S = R = 1 là X, rồi chứng tỏ " + Qn1 + " = S + " + ov("R") + "·" + Qn + ".",
        [
          "Bìa K: hàng là S, cột là R và " + Qn + " (thứ tự Gray 00, 01, 11, 10). Hai ô S = 1, R = 1 là X.",
          "Nhóm bốn ô của hàng S = 1 (dùng được ô X) cho S. Rồi nhóm cột R = 0, " + Qn + " = 1 cho " + ov("R") + "·" + Qn + ".",
        ],
        "Bảng (S, R, " + Qn + " → " + Qn1 + "): 000→0, 001→1, 010→0, 011→0, 100→1, 101→1. Bìa K hàng S = 0: 0, 1, 0, 0; hàng S = 1: 1, 1, X, X (cột 00, 01, 11, 10). Nhóm 1: cả hàng S = 1 (bốn ô, hai ô là X) cho <strong>S</strong>. Nhóm 2: cột R = 0, " + Qn + " = 1 (ô S = 0 và ô S = 1) cho <strong>" + ov("R") + "·" + Qn + "</strong>. Vậy " + Qn1 + " = S + " + ov("R") + "·" + Qn + ", đúng với 6 hàng hợp lệ.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "FF thật còn có hai ngõ vào <strong>PRE</strong> (đặt Q = 1) và <strong>CLR</strong> (xóa Q = 0) tác dụng ngay mà không chờ clock. <strong>Giải thích bằng lời</strong> vì sao phương trình đặc tính " + Qn1 + " = " + EQ_JK + " không mô tả được tác dụng của PRE và CLR.",
        [
          "Phương trình cho " + Qn1 + ", tức Q “sau cạnh clock”. PRE và CLR có cần cạnh clock không?",
          "Nếu PRE đang tích cực mà J = K = 0, Q có giữ nguyên không?",
        ],
        "Phương trình đặc tính chỉ mô tả hoạt động <strong>đồng bộ</strong>: Q sau mỗi cạnh clock, khi PRE và CLR không tích cực. PRE và CLR tác dụng <strong>ngay lập tức</strong>, không cần cạnh, và <strong>ghi đè</strong> lên J, K. Phương trình không có biến nào cho PRE, CLR và cũng không có khái niệm “ngay lập tức”, nên phần không đồng bộ phải mô tả riêng bằng bảng chức năng.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>" + Qn + "</strong> là Q ngay trước cạnh tích cực, <strong>" + Qn1 + "</strong> là Q ngay sau cạnh. Chỉ số n là thời điểm, không phải số thứ tự FF.",
        "Bảng đặc tính coi " + Qn + " là một biến vào, nên bảng chức năng của JK thành bảng 8 hàng.",
        "Rút gọn bằng bìa K cho phương trình đặc tính của FF JK: <strong>" + Qn1 + " = " + EQ_JK + "</strong> (chỉ cho hoạt động đồng bộ).",
        "Bảng kích thích trả lời câu hỏi ngược: muốn Q chuyển " + Qn + " → " + Qn1 + " thì đặt J, K bằng bao nhiêu. Nó có nhiều chữ X, nghĩa là có nhiều cách chọn đúng. Ví dụ: bộ điều khiển đèn giao thông dùng bảng này để biết mỗi FF cần J, K nào.",
        "Nối sang bài sau: ta áp dụng cùng cách làm này cho FF T và FF D, vốn là các dạng đơn giản hơn của JK.",
      ]),
    ),
  );
}

// ============================================================================
// Tables and static K-map
// ============================================================================
function bitTd(v, extra = {}) {
  const isX = v === "x" || v === "X";
  return el("td", {
    class: "mono",
    style: {
      textAlign: "center",
      background: isX ? COLORS.logicXBg : v === 1 || v === "1" ? COLORS.logic1Bg : COLORS.logic0Bg,
      ...extra,
    },
    text: isX ? "X" : String(v),
  });
}

// Worked-example card: given -> steps (each with a reason) -> optional table -> hidden result/check/mistake.
function exampleCard(title, { given, steps, table, result, check, mistake }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html: "<strong>Đề:</strong> " + given }),
    el("div", { style: { overflowX: "auto" } }, [
      el("ol", { style: { lineHeight: "1.7", paddingLeft: "20px" } }, steps.map(([a, b]) =>
        el("li", { html: a + "<br><span class='small text-3'>Vì sao hợp lệ: " + b + "</span>" }),
      )),
    ]),
    ...(table ? [table] : []),
    el("details", {}, [
      el("summary", { text: "Xem kết quả và kiểm tra", style: { cursor: "pointer", fontWeight: "600" } }),
      el("p", { html: "<strong>Kết quả:</strong> " + result }),
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
    ]),
  ]);
}

function tableCard(headers, rows) {
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, headers.map((h) => el("th", { html: h })))]),
      el("tbody", {}, rows),
    ]),
  ]);
}

const MODE_VN = { hold: "Giữ", reset: "Luôn về 0 (xóa)", set: "Luôn lên 1 (đặt)", toggle: "Đảo" };
const eqJK = (J, K, q) => (J && !q) || (!K && q) ? 1 : 0;

// Eight rows (J, K, Qn) -> Qn+1 taken from the library function table.
function charTable() {
  const rows = [];
  for (let J = 0; J < 2; J++) {
    for (let K = 0; K < 2; K++) {
      for (let q = 0; q < 2; q++) {
        const r = ffNext("JK", { J, K }, q);
        rows.push(el("tr", {}, [bitTd(J), bitTd(K), bitTd(q), bitTd(r.q, { fontWeight: "700" }), el("td", { class: "small", text: MODE_VN[r.mode] })]));
      }
    }
  }
  return tableCard(["J", "K", Qn, Qn1, "Lệnh"], rows);
}

function verifyTable() {
  const rows = [];
  for (let J = 0; J < 2; J++) {
    for (let K = 0; K < 2; K++) {
      for (let q = 0; q < 2; q++) {
        const tab = ffNext("JK", { J, K }, q).q;
        const eq = eqJK(J, K, q);
        rows.push(el("tr", {}, [
          bitTd(J), bitTd(K), bitTd(q), bitTd(tab),
          el("td", { class: "mono small", html: `${J}·${q ? 0 : 1} + ${K ? 0 : 1}·${q} = ${eq}`, style: { textAlign: "center" } }),
          el("td", { style: { textAlign: "center", color: tab === eq ? COLORS.success : COLORS.error, fontWeight: "700" }, text: tab === eq ? "khớp" : "LỆCH" }),
        ]));
      }
    }
  }
  return tableCard(["J", "K", Qn, Qn1 + " (bảng)", "J·" + QnBar + " + " + KBar + "·" + Qn, "So sánh"], rows);
}

// Karnaugh map 2 x 4: rows J, columns K Qn in Gray order. Optional coloured groups A and B.
const KCOLS = [[0, 0], [0, 1], [1, 1], [1, 0]]; // [K, Qn]
const GROUP_A = (J, K, q) => J === 1 && q === 0; // cells (J=1, KQ=00) and (J=1, KQ=10)
const GROUP_B = (J, K, q) => K === 0 && q === 1; // cells (J=0/1, KQ=01)

function kmapJK({ groups = false, show = { A: true, B: true } } = {}) {
  const head = el("tr", {}, [
    el("th", { html: "J \\ K" + Qn }),
    ...KCOLS.map(([K, q]) => el("th", { class: "mono", style: { textAlign: "center" }, text: `${K}${q}` })),
  ]);
  const body = [0, 1].map((J) =>
    el("tr", {}, [
      el("th", { class: "mono", style: { textAlign: "center" }, text: String(J) }),
      ...KCOLS.map(([K, q]) => {
        const v = ffNext("JK", { J, K }, q).q;
        let bg = v ? COLORS.logic1Bg : COLORS.logic0Bg;
        const border = [];
        if (groups && v) {
          const a = show.A && GROUP_A(J, K, q);
          const b = show.B && GROUP_B(J, K, q);
          if (a && b) bg = COLORS.lavender;
          else if (a) bg = COLORS.peach;
          else if (b) bg = COLORS.sky;
          if (a) border.push(COLORS.peachDeep);
          if (b) border.push(COLORS.skyDeep);
        }
        return el("td", {
          class: "mono",
          style: {
            textAlign: "center", fontWeight: "700", fontSize: "16px", width: "58px", height: "42px", background: bg,
            outline: border.length ? `3px solid ${border[border.length - 1]}` : "none", outlineOffset: "-3px",
          },
          text: String(v),
        });
      }),
    ]),
  );
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto" } }, [el("thead", {}, [head]), el("tbody", {}, body)]),
    el("div", { class: "small text-3", style: { textAlign: "center", marginTop: "6px" }, html: "Hàng: J. Cột: K và " + Qn + " (K viết trước). Nội dung ô: " + Qn1 + "." }),
  ]);
}

// Excitation table built from FF_EXCITATION (type "JK" or "SR").
function excitationTable(type = "JK") {
  const names = type === "JK" ? ["J", "K"] : ["S", "R"];
  const reasons = {
    JK: { "00": "giữ (00) hoặc xóa (01)", "01": "đặt (10) hoặc đảo (11)", "10": "xóa (01) hoặc đảo (11)", "11": "giữ (00) hoặc đặt (10)" },
    SR: { "00": "giữ (00) hoặc xóa (01)", "01": "chỉ đặt (10)", "10": "chỉ xóa (01)", "11": "giữ (00) hoặc đặt (10)" },
  }[type];
  const rows = ["00", "01", "10", "11"].map((k) => {
    const e = FF_EXCITATION[type][k];
    return el("tr", {}, [
      el("td", { class: "mono", style: { textAlign: "center" }, html: `${k[0]} → ${k[1]}` }),
      bitTd(e[names[0]]), bitTd(e[names[1]]),
      el("td", { class: "small", text: reasons[k] }),
    ]);
  });
  return tableCard([Qn + " → " + Qn1, names[0], names[1], "Lệnh làm được"], rows);
}

// Result of the "chọn X" example: two fills of X and the Q sequence each produces.
function stepSeqTable(wantJK, sim0, sim1, wantQ) {
  const fmt = (v, xv) => (v === "X" ? `<span class="text-3">${xv}</span>` : v);
  let prev = 0;
  const rows = wantJK.map(([J, K], i) => {
    const tr = el("tr", {}, [
      el("td", { class: "mono", style: { textAlign: "center" }, text: String(i + 1) }),
      el("td", { class: "mono", style: { textAlign: "center" }, text: `${prev} → ${wantQ[i]}` }),
      el("td", { class: "mono", style: { textAlign: "center" }, text: `(${J}, ${K})` }),
      el("td", { class: "mono", style: { textAlign: "center" }, html: `(${fmt(J, 0)}, ${fmt(K, 0)})` }),
      bitTd(sim0[i].q, { fontWeight: "700" }),
      el("td", { class: "mono", style: { textAlign: "center" }, html: `(${fmt(J, 1)}, ${fmt(K, 1)})` }),
      bitTd(sim1[i].q, { fontWeight: "700" }),
    ]);
    prev = wantQ[i];
    return tr;
  });
  return tableCard(["Cạnh thứ", Qn + " → " + Qn1 + " cần", "(J, K) theo bảng", "Mọi X = 0", "Q thực tế", "Mọi X = 1", "Q thực tế"], rows);
}

// ============================================================================
// Widgets
// ============================================================================
function chip(html, color, bg, onclick, extra = {}) {
  return el("button", {
    class: "btn btn-outline btn-sm",
    style: { minWidth: "56px", fontWeight: "700", border: `2px solid ${color}`, background: bg, ...extra },
    html,
    onclick,
  });
}

function feedback(ok, html) {
  return el("div", {
    style: { marginTop: "10px", padding: "8px 12px", borderRadius: "8px", background: ok ? COLORS.successBg : COLORS.warningBg },
    html,
  });
}

// A. Fill the 8-row characteristic table, check it, then explore the K-map groups.
function characteristicExplorer() {
  const rowsDef = [];
  for (let J = 0; J < 2; J++) for (let K = 0; K < 2; K++) for (let q = 0; q < 2; q++) rowsDef.push({ J, K, q, ans: ffNext("JK", { J, K }, q).q, mode: ffNext("JK", { J, K }, q).mode });
  const st = { vals: rowsDef.map(() => null), checked: false, show: { A: true, B: true } };
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);

  function rerender() {
    clear(host);
    const allRight = st.checked && rowsDef.every((r, i) => st.vals[i] === r.ans);
    const trs = rowsDef.map((r, i) => {
      const v = st.vals[i];
      const ok = st.checked && v === r.ans;
      const bad = st.checked && v !== r.ans;
      const btn = el("button", {
        class: "btn btn-outline btn-sm",
        style: {
          minWidth: "48px", fontWeight: "700",
          background: v === null ? COLORS.surface : v ? COLORS.logic1Bg : COLORS.logic0Bg,
          border: `2px solid ${ok ? COLORS.success : bad ? COLORS.error : COLORS.text3}`,
        },
        text: v === null ? "?" : String(v),
        "aria-label": `Qₙ₊₁ của hàng ${i + 1}`,
        onclick: () => { st.vals[i] = v === null ? 0 : v === 0 ? 1 : 0; st.checked = false; rerender(); },
      });
      return el("tr", {}, [
        bitTd(r.J), bitTd(r.K), bitTd(r.q),
        el("td", { style: { textAlign: "center" } }, [btn]),
        el("td", { class: "small", text: ok ? MODE_VN[r.mode] : bad ? "chưa đúng" : "" }),
      ]);
    });
    host.appendChild(tableCard(["J", "K", Qn, Qn1 + " (bấm để chọn)", "Lệnh"], trs));
    host.appendChild(el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "10px" } }, [
      el("button", {
        class: "btn btn-primary btn-sm", text: "Kiểm tra",
        onclick: () => { st.checked = true; rerender(); },
      }),
      el("button", {
        class: "btn btn-outline btn-sm", text: "Làm lại",
        onclick: () => { st.vals = rowsDef.map(() => null); st.checked = false; st.show = { A: true, B: true }; rerender(); },
      }),
    ]));
    if (st.checked) {
      const filled = st.vals.filter((v) => v !== null).length;
      const wrong = rowsDef.filter((r, i) => st.vals[i] !== r.ans).length;
      host.appendChild(feedback(allRight,
        allRight
          ? "Đúng cả 8 hàng! Giờ hãy nhìn bìa K bên dưới."
          : filled < 8
            ? `Còn ${8 - filled} hàng chưa chọn. Các hàng đã chọn mà viền đỏ là chưa đúng.`
            : `Còn ${wrong} hàng chưa đúng (viền đỏ). Gợi ý: J = 0, K = 0 là giữ, nên Qₙ₊₁ chép Qₙ.`,
      ));
    }
    if (allRight) {
      host.appendChild(el("div", { style: { marginTop: "12px" } }, [
        el("strong", { text: "Bìa K của bảng bạn vừa điền. Bấm để bật/tắt từng nhóm:" }),
        el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", margin: "8px 0" } }, [
          chip("Nhóm A: " + "J·" + QnBar, COLORS.peachDeep, st.show.A ? COLORS.peach : COLORS.surface, () => { st.show.A = !st.show.A; rerender(); }, { minWidth: "130px" }),
          chip("Nhóm B: " + KBar + "·" + Qn, COLORS.skyDeep, st.show.B ? COLORS.sky : COLORS.surface, () => { st.show.B = !st.show.B; rerender(); }, { minWidth: "130px" }),
        ]),
        kmapJK({ groups: true, show: st.show }),
        el("div", { class: "mono", style: { textAlign: "center", marginTop: "8px", fontSize: "16px", fontWeight: "700" }, html: Qn1 + " = " + ((st.show.A || st.show.B) ? [st.show.A ? "J·" + QnBar : null, st.show.B ? KBar + "·" + Qn : null].filter(Boolean).join(" + ") + (st.show.A && st.show.B ? "" : " + …") : "(chưa phủ ô nào)") }),
        el("div", { class: "small text-2", style: { marginTop: "6px" }, text: "Thử tắt một nhóm: ô nào không còn được tô là ô mà phương trình chưa phủ. Cần cả hai nhóm mới phủ hết bốn ô 1." }),
      ]));
    }
  }
  rerender();
  return card;
}

// B. Pick a transition; matching rows of the characteristic table light up.
function transitionFilter() {
  const st = { t: null, open: false };
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);
  const trans = ["00", "01", "10", "11"];

  function rerender() {
    clear(host);
    host.appendChild(el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" } }, [
      el("strong", { html: Qn + " → " + Qn1 + ":" }),
      ...trans.map((t) => el("button", {
        class: `btn btn-sm ${st.t === t ? "btn-primary" : "btn-outline"}`,
        html: `${t[0]} → ${t[1]}`,
        onclick: () => { st.t = t; st.open = false; rerender(); },
      })),
    ]));
    const rows = [];
    const hit = [];
    for (let J = 0; J < 2; J++) for (let K = 0; K < 2; K++) for (let q = 0; q < 2; q++) {
      const r = ffNext("JK", { J, K }, q);
      const on = st.t !== null && String(q) + String(r.q) === st.t;
      if (on) hit.push({ J, K });
      const dim = st.t !== null && !on;
      rows.push(el("tr", { style: { opacity: dim ? "0.35" : "1", outline: on ? `3px solid ${COLORS.success}` : "none", outlineOffset: "-3px" } }, [
        bitTd(J), bitTd(K), bitTd(q), bitTd(r.q, { fontWeight: "700" }), el("td", { class: "small", text: MODE_VN[r.mode] }),
      ]));
    }
    host.appendChild(el("div", { style: { marginTop: "10px" } }, [tableCard(["J", "K", Qn, Qn1, "Lệnh"], rows)]));
    if (st.t === null) {
      host.appendChild(el("div", { class: "small text-2", style: { marginTop: "8px" }, text: "Chọn một cặp chuyển để lọc các hàng." }));
      return;
    }
    const col = (name) => {
      const s = new Set(hit.map((h) => h[name]));
      return s.size === 2 ? "X" : [...s][0];
    };
    host.appendChild(el("div", { style: { marginTop: "8px" } }, [
      el("div", { class: "small", html: `Có <strong>${hit.length}</strong> hàng sáng. Hãy tự đoán J và K của bảng kích thích, rồi bấm xem kết luận.` }),
      el("button", { class: "btn btn-outline btn-sm", style: { marginTop: "6px" }, text: st.open ? "Ẩn kết luận" : "Xem kết luận", onclick: () => { st.open = !st.open; rerender(); } }),
    ]));
    if (st.open) {
      host.appendChild(feedback(true,
        `Cặp ${st.t[0]} → ${st.t[1]}: J = <strong>${col("J")}</strong>, K = <strong>${col("K")}</strong>. ` +
        `Cột nào có cả 0 và 1 ở các hàng sáng thì ta ghi X, vì chọn giá trị nào cũng cho đúng cặp chuyển này.`));
    }
  }
  rerender();
  return card;
}

// C. Choose Q targets and J/K (0, 1, X) per edge, then simulate with random fills of X.
function excitationPicker() {
  const N = 5;
  const st = {
    target: [1, 1, 0, 0, 1],
    jk: Array.from({ length: N }, () => ({ J: null, K: null })),
    result: null,
    check: null,
  };
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);
  const CYCLE = [null, "0", "1", "X"];
  const nextChoice = (v) => (v === null ? "0" : v === "0" ? "1" : v === "1" ? "X" : "0");
  const prevQ = (i) => (i === 0 ? 0 : st.target[i - 1]);
  const concrete = (v, x) => (v === "X" ? x : Number(v));
  const reset = () => { st.result = null; st.check = null; };

  function simulate(pick) {
    return simulateEdgeFF("JK", st.jk.map(({ J, K }) => ({ inputs: { J: concrete(J, pick()), K: concrete(K, pick()) } })), 0);
  }

  function rerender() {
    clear(host);
    const head = ["Cạnh", ...Array.from({ length: N }, (_, i) => String(i + 1))];
    const cellStyle = { textAlign: "center", padding: "4px" };
    const rowQ = el("tr", {}, [
      el("th", { html: "Q mong muốn" }),
      ...st.target.map((v, i) => el("td", { style: cellStyle }, [
        chip(String(v), v ? COLORS.logic1 : COLORS.logic0, v ? COLORS.logic1Bg : COLORS.logic0Bg, () => { st.target[i] ^= 1; reset(); rerender(); }, { minWidth: "44px" }),
      ])),
    ]);
    const rowT = el("tr", {}, [
      el("th", { html: Qn + " → " + Qn1 }),
      ...st.target.map((v, i) => el("td", { class: "mono small", style: cellStyle, text: `${prevQ(i)} → ${v}` })),
    ]);
    const choiceBtn = (i, name) => {
      const v = st.jk[i][name];
      const bad = st.check && st.check.bad.includes(i);
      return el("td", { style: cellStyle }, [
        el("button", {
          class: "btn btn-outline btn-sm",
          style: {
            minWidth: "44px", fontWeight: "700",
            background: v === null ? COLORS.surface : v === "X" ? COLORS.logicXBg : v === "1" ? COLORS.logic1Bg : COLORS.logic0Bg,
            border: `2px solid ${bad ? COLORS.error : COLORS.text3}`,
          },
          text: v === null ? "?" : v,
          "aria-label": `${name} ở cạnh ${i + 1}`,
          onclick: () => { st.jk[i][name] = nextChoice(v); reset(); rerender(); },
        }),
      ]);
    };
    const rowJ = el("tr", {}, [el("th", { text: "J" }), ...st.jk.map((_, i) => choiceBtn(i, "J"))]);
    const rowK = el("tr", {}, [el("th", { text: "K" }), ...st.jk.map((_, i) => choiceBtn(i, "K"))]);
    host.appendChild(el("div", { style: { overflowX: "auto" } }, [
      el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
        el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, text: h })))]),
        el("tbody", {}, [rowQ, rowT, rowJ, rowK]),
      ]),
    ]));

    const full = st.jk.every(({ J, K }) => J !== null && K !== null);
    host.appendChild(el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "10px" } }, [
      el("button", {
        class: "btn btn-primary btn-sm", text: "Chạy mô phỏng (X ngẫu nhiên)",
        onclick: () => {
          if (!full) { st.result = { msg: "Hãy chọn J và K ở cả 5 cạnh trước (không để dấu ?)." }; rerender(); return; }
          const sim = simulate(() => (Math.random() < 0.5 ? 0 : 1));
          st.result = { sim };
          rerender();
        },
      }),
      el("button", {
        class: "btn btn-outline btn-sm", text: "Kiểm tra mọi cách thay X",
        onclick: () => {
          if (!full) { st.result = { msg: "Hãy chọn J và K ở cả 5 cạnh trước (không để dấu ?)." }; st.check = null; rerender(); return; }
          // Each edge is independent once the previous Q is the target value.
          const bad = [];
          st.jk.forEach(({ J, K }, i) => {
            const js = J === "X" ? [0, 1] : [Number(J)];
            const ks = K === "X" ? [0, 1] : [Number(K)];
            const ok = js.every((j) => ks.every((k) => ffNext("JK", { J: j, K: k }, prevQ(i)).q === st.target[i]));
            if (!ok) bad.push(i);
          });
          st.check = { bad };
          st.result = null;
          rerender();
        },
      }),
      el("button", {
        class: "btn btn-outline btn-sm", text: "Hiện gợi ý (theo bảng kích thích)",
        onclick: () => {
          st.jk = st.target.map((v, i) => {
            const e = FF_EXCITATION.JK[`${prevQ(i)}${v}`];
            return { J: e.J === "x" ? "X" : String(e.J), K: e.K === "x" ? "X" : String(e.K) };
          });
          reset(); rerender();
        },
      }),
      el("button", {
        class: "btn btn-outline btn-sm", text: "Làm lại",
        onclick: () => { st.jk = Array.from({ length: N }, () => ({ J: null, K: null })); reset(); rerender(); },
      }),
    ]));

    if (st.result && st.result.msg) host.appendChild(feedback(false, st.result.msg));
    if (st.result && st.result.sim) {
      const sim = st.result.sim.map((r) => r.q);
      const ok = sim.every((v, i) => v === st.target[i]);
      // Concrete J, K that were actually used are not stored; show the simulated Q against the target.
      host.appendChild(feedback(ok,
        ok
          ? "Q thực tế = " + sim.join(", ") + ": <strong>khớp</strong> chuỗi mong muốn. Bấm chạy lại để X nhận giá trị khác; kết quả vẫn khớp."
          : "Q thực tế = " + sim.join(", ") + ", mong muốn = " + st.target.join(", ") + ". <strong>Chưa khớp</strong>: có một cạnh mà J hoặc K chọn chưa đúng bảng kích thích. Bấm “Kiểm tra mọi cách thay X” để biết cạnh nào."));
      host.appendChild(timingDiagram({
        signals: [
          { name: "CK", kind: "clock" },
          { name: "Q mô phỏng", kind: "bit", role: "output", initial: 0, values: sim },
          { name: "Q mong muốn", kind: "bit", role: "output", initial: 0, values: st.target },
        ],
        steps: N, mode: "period", edge: "rising", labels: sim.map((_, i) => String(i + 1)), width: 560, highlightStep: sim.map((v, i) => (v !== st.target[i] ? i : -1)).filter((i) => i >= 0),
      }));
    }
    if (st.check) {
      host.appendChild(feedback(st.check.bad.length === 0,
        st.check.bad.length === 0
          ? "Đúng với <strong>mọi</strong> cách thay X. Lựa chọn của bạn khớp bảng kích thích."
          : "Cạnh " + st.check.bad.map((i) => i + 1).join(", ") + " chưa đúng: có ít nhất một cách thay X cho Q khác mong muốn. Xem lại cặp chuyển ở hàng " + Qn + " → " + Qn1 + " (ô viền đỏ)."));
    }
  }
  rerender();
  return card;
}
