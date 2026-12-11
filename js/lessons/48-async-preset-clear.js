// Lesson 48 (C6-L5): Ngõ vào không đồng bộ PRE/CLR của flip-flop JK.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { applyAsync, stepFF, simulateEdgeFF, functionTable, ffSymbol, ffPlayground, ffRowTT, MODE_LABEL } from "../utils/flipflop.js";
import { timingDiagram, timingPractice } from "../utils/waveform.js";

const Qn = "Q<sub>n</sub>";
const Qn1 = "Q<sub>n+1</sub>";
const PREb = ov("PRE");
const CLRb = ov("CLR");
const Qb = ov("Q");

export default {
  id: "async-preset-clear",
  order: 48,
  title: "Ngõ vào không đồng bộ PRE/CLR",
  subtitle: "Hai “nút khẩn cấp” đặt hoặc xóa flip-flop ngay lập tức, không cần chờ clock.",
  objective:
    "Phân biệt tín hiệu đồng bộ (J, K theo CK) và không đồng bộ (PRE, CLR); lập bảng chức năng đầy đủ của FF JK có PRE̅, CLR̅ tích cực mức thấp; suy ra bảng cho các biến thể tích cực mức cao; xác định Q khi tín hiệu không đồng bộ và clock cùng tác động.",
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
        el("li", { html: "<strong>Phân biệt</strong> ngõ vào đồng bộ (J, K) với ngõ vào không đồng bộ (PRE, CLR)." }),
        el("li", { html: "<strong>Lập và đọc</strong> bảng chức năng đầy đủ của FF JK có " + PREb + ", " + CLRb + " tích cực mức thấp." }),
        el("li", { html: "<strong>Suy ra</strong> bảng cho các biến thể có PRE hoặc CLR tích cực mức cao." }),
        el("li", { html: "<strong>Xác định</strong> Q khi PRE/CLR và cạnh clock cùng tác động, và vẽ giản đồ thời gian cho trường hợp đó." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Bật điện lên, Q đang bằng bao nhiêu?",
      p(
        "Flip-flop là một ô nhớ 1 bit. Lúc <strong>vừa cấp điện</strong>, chưa ai ghi gì vào ô nhớ đó, nên Q có thể là 0 hoặc 1, <strong>không ai đoán trước được</strong>. Giống bảng trắng vừa lắp: nó có thể còn dính nét bút cũ.",
      ),
      p(
        "Bây giờ hãy tưởng tượng ta dùng flip-flop để làm một máy đếm, và máy phải <strong>bắt đầu từ 0</strong>. Ở bài trước, ta biết cách đưa Q về 0: đặt J = 0, K = 1 rồi chờ một cạnh clock. Nhưng cách đó có hai điểm yếu:",
      ),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Nếu clock <strong>chưa chạy</strong> (hoặc chạy rất chậm), ta phải chờ mãi." }),
        el("li", { html: "Nếu muốn <strong>xóa giữa chừng</strong>, ngay lúc này, ta không thể chờ cạnh clock kế tiếp." }),
      ]),
      p(
        "Cần có hai “nút khẩn cấp” ở ngoài hệ thống J, K, clock: một nút <strong>về 0 ngay</strong> và một nút <strong>lên 1 ngay</strong>. Giống nút <em>reset</em> của đồng hồ bấm giờ: bấm là số nhảy về 0 liền, không chờ nhịp tích tắc kế tiếp.",
      ),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Chỗ phép ví von khác thực tế: " }),
        el("span", {
          html: "nút reset của đồng hồ bấm giờ do tay người bấm. Trong mạch số, “nút khẩn cấp” là hai <em>chân tín hiệu</em> của flip-flop, được các mạch khác (hoặc mạch tự động khi bật điện) nối vào và điều khiển bằng mức 0/1.",
        }),
      ]),
      p("<span class='small text-2'>Tóm ý: ta cần hai ngõ vào làm Q đổi <em>ngay lập tức</em>, không phụ thuộc clock. Đó là PRE và CLR.</span>"),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: đồng bộ và không đồng bộ",
      el("h3", { text: "Hai loại ngõ vào" }),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-lavender", style: { padding: "12px" } }, [
          el("strong", { text: "Đồng bộ (synchronous)" }),
          el("p", {
            class: "small",
            html: "Chỉ có tác dụng <strong>tại cạnh tích cực của clock</strong>. “Đồng bộ” nghĩa là đi cùng nhịp clock. Ví dụ: <strong>J và K</strong>. Giữa hai cạnh, J, K đổi thế nào cũng không ảnh hưởng tới Q.",
          }),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { text: "Không đồng bộ (asynchronous)" }),
          el("p", {
            class: "small",
            html: "Có tác dụng <strong>ngay khi mức tín hiệu thay đổi</strong>, không cần clock. Ví dụ: <strong>PRE và CLR</strong>. Chúng không đi theo nhịp clock nên mới gọi là không đồng bộ.",
          }),
        ]),
      ]),
      el("h3", { text: "PRE và CLR làm gì?" }),
      p(
        "<strong>PRE</strong> (Preset, “đặt trước”) ép <strong>Q = 1</strong>. <strong>CLR</strong> (Clear, “xóa”) ép <strong>Q = 0</strong>. Cả hai tác dụng ngay. Khi một trong hai đang ra lệnh, J, K và clock bị bỏ qua.",
      ),
      p(
        "Trong bài này, cả hai ngõ <strong>tích cực mức thấp</strong>, giống ngõ cho phép của bộ giải mã (bài 22–23). “Tích cực” nghĩa là <em>mức đang ra lệnh</em>. Vì vậy ta viết " + PREb + " và " + CLRb + " (gạch trên), và trên ký hiệu khối có một vòng tròn nhỏ ở chân đó:",
      ),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: PREb + " = 0: <strong>ra lệnh</strong> đặt Q = 1. " + PREb + " = 1: không ra lệnh." }),
        el("li", { html: CLRb + " = 0: <strong>ra lệnh</strong> xóa Q = 0. " + CLRb + " = 1: không ra lệnh." }),
      ]),
      el("div", { class: "card", style: { padding: "12px", display: "flex", gap: "20px", justifyContent: "center", flexWrap: "wrap", alignItems: "flex-end" } }, [
        el("div", { style: { textAlign: "center" } }, [
          ffSymbol("JK", { edge: "rising", async: true }),
          el("div", { class: "small text-2", html: "FF JK kích cạnh lên: " + PREb + " ở cạnh trên, " + CLRb + " ở cạnh dưới" }),
        ]),
      ]),
      el("h3", { text: "Vì sao PRE, CLR tác dụng ngay?" }),
      p(
        "Hãy nhìn bên trong. Từ bài 47, FF JK gồm hai NAND nhánh (J và K) đưa lệnh vào <em>lõi R'S'</em>, tức hai NAND nối chéo. Ta chỉ thêm các đường dây cho PRE và CLR. Bảng dưới liệt kê bốn cổng NAND sau khi thêm:",
      ),
      wiringTable(),
      p(
        "Điểm mấu chốt: " + PREb + " đi <strong>thẳng vào cổng cho ra Q</strong>. Nhớ lại tính chất của NAND: chỉ cần <em>một</em> ngõ vào bằng 0 thì ngõ ra chắc chắn bằng 1. Nên " + PREb + " = 0 ⇒ Q = 1 ngay, bất kể ngõ vào kia và bất kể CK'. Không có cổng nào chờ clock trên đường đi đó. Tương tự, " + CLRb + " = 0 ⇒ " + Qb + " = 1 ngay, kéo theo Q = 0.",
      ),
      p(
        "Còn việc " + PREb + " cũng nối vào NAND nhánh K (và " + CLRb + " vào nhánh J) để làm gì? Để nhánh đó <strong>không đưa lệnh ngược lại</strong>. Ví dụ " + PREb + " = 0 và K = 1, Q = 1, có cạnh: nếu nhánh K không nhận " + PREb + " thì " + ov("R") + " = 0, tức đòi xóa, trong khi " + PREb + " đòi đặt. Hai lệnh đấu nhau và cho Q = " + Qb + " = 1. Cho " + PREb + " vào nhánh K để ép " + ov("R") + " = 1, nhánh K im lặng.",
      ),
      exampleCard("Ví dụ minh hoạ 1: " + PREb + " tác dụng khi clock đứng yên", {
        given: "Flip-flop đang có Q = 0 (nên " + Qb + " = 1), J = 0, K = 1, " + CLRb + " = 1. Clock đứng yên, tức CK' = 0. Ta kéo " + PREb + " từ 1 xuống 0. Hãy tính các cổng của bảng trên, rồi hỏi tiếp: nếu sau đó có một xung clock (CK' = 1) thì Q có bị xóa theo J = 0, K = 1 không?",
        steps: [
          ["Nhánh J: " + ov("S") + " = NAND(J, " + Qb + ", CK', " + CLRb + ") = NAND(0, 1, 0, 1) = 1.", "NAND có một ngõ vào bằng 0 thì ra 1. Ở đây J = 0 và CK' = 0 đều đủ làm " + ov("S") + " = 1: nhánh J không ra lệnh."],
          ["Nhánh K: " + ov("R") + " = NAND(K, Q, CK', " + PREb + ") = NAND(1, 0, 0, 0) = 1.", "CK' = 0 và " + PREb + " = 0 đều ép NAND ra 1. Nhánh K cũng không ra lệnh."],
          ["Cổng lõi ra Q: Q = NAND(" + ov("S") + ", " + Qb + ", " + PREb + ") = NAND(1, 1, 0) = 1.", "Ngõ vào " + PREb + " = 0 đi thẳng vào cổng này nên Q = 1, không cần biết CK'."],
          ["Cổng lõi ra " + Qb + ": " + Qb + " = NAND(" + ov("R") + ", Q, " + CLRb + ") = NAND(1, 1, 1) = 0.", "Cổng này nhận Q mới bằng 1, nên " + Qb + " về 0. Quay lại cổng ra Q: NAND(1, 0, 0) vẫn bằng 1 nhờ " + PREb + " = 0, nên mạch ổn định."],
          ["Bây giờ có xung clock, CK' = 1, " + PREb + " vẫn 0, Q = 1. Nhánh K: " + ov("R") + " = NAND(1, 1, 1, 0) = 1.", "Ngõ vào " + PREb + " = 0 giữ " + ov("R") + " = 1, nên nhánh K không đòi xóa. Q vẫn 1 dù J = 0, K = 1 là lệnh xóa."],
        ],
        result: "Q đổi từ 0 sang 1 ngay khi " + PREb + " xuống 0, trước mọi cạnh clock. Khi có xung, lệnh xóa của J, K bị chặn ngay ở nhánh K.",
        check: "Thay ngược giá trị cuối vào hai cổng lõi: Q = NAND(1, 0, 0) = 1 và " + Qb + " = NAND(1, 1, 1) = 0. Mỗi cổng cho lại đúng giá trị ta đã giả định, nên (Q, " + Qb + ") = (1, 0) tự duy trì, và kết quả này không phụ thuộc J, K hay CK'.",
        mistake: "tính " + ov("R") + " mà quên ngõ vào " + PREb + ": NAND(1, 1, 1) = 0, tức nhánh K đòi xóa trong lúc " + PREb + " đòi đặt. Kết quả sai là hai lệnh đấu nhau. Chính vì vậy " + PREb + " phải nối cả vào nhánh K.",
      }),
      el("h3", { text: "Ba quy tắc" }),
      el("div", { class: "grid grid-3", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
          el("strong", { text: "① Không lệnh nào" }),
          el("p", { class: "small", html: PREb + " = " + CLRb + " = 1: FF hoạt động như JK bình thường (bài 47)." }),
        ]),
        el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
          el("strong", { text: "② Một lệnh: nó thắng" }),
          el("p", { class: "small", html: "Một trong hai bằng 0: Q theo lệnh đó. <strong>Không đồng bộ ưu tiên hơn đồng bộ</strong>: J, K, CK bị bỏ qua." }),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { text: "③ Hai lệnh: cấm" }),
          el("p", { class: "small", html: PREb + " = " + CLRb + " = 0: đòi Q = 1 và Q = 0 cùng lúc. Kết quả Q = " + Qb + " = 1, là <strong>trạng thái cấm</strong> (như bài 44)." }),
        ]),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "chờ cạnh clock rồi mới cho PRE/CLR tác dụng. Sai: chúng tác dụng <strong>ngay lúc mức xuống 0</strong>, kể cả khi clock đứng yên." }),
      ]),
      exampleCard("Ví dụ minh hoạ 2: cả hai lệnh cùng ra, rồi nhả từng lệnh", {
        given: "Ban đầu " + PREb + " = 0 và " + CLRb + " = 0 (cùng ra lệnh). Sau đó ta nhả lệnh theo ba cách khác nhau: (a) nhả " + CLRb + " lên 1 trước, " + PREb + " vẫn 0; (b) nhả " + PREb + " lên 1 trước, " + CLRb + " vẫn 0; (c) nhả cả hai cùng lúc. Tìm (Q, " + Qb + ") lúc đầu và sau mỗi cách.",
        steps: [
          ["Lúc đầu: Q = NAND(" + ov("S") + ", " + Qb + ", " + PREb + ") có " + PREb + " = 0 nên Q = 1. " + Qb + " = NAND(" + ov("R") + ", Q, " + CLRb + ") có " + CLRb + " = 0 nên " + Qb + " = 1.", "Quy tắc ③: mỗi cổng lõi có một ngõ vào bằng 0 nên cả hai ra 1. Q và " + Qb + " bằng nhau, không còn là hai mức đối nhau."],
          ["Cách (a): " + CLRb + " = 1, " + PREb + " = 0. Chỉ còn một lệnh đặt.", "Quy tắc ②: một lệnh thì nó thắng. " + PREb + " = 0 ép Q = 1, " + Qb + " = NAND(1, 1, 1) = 0. Kết quả (1, 0)."],
          ["Cách (b): " + PREb + " = 1, " + CLRb + " = 0. Chỉ còn một lệnh xóa.", "Đối xứng với (a): " + CLRb + " = 0 ép " + Qb + " = 1, rồi Q = NAND(1, 1, 1) = 0. Kết quả (0, 1)."],
          ["Cách (c): cả hai lên 1 gần như cùng lúc.", "Không còn lệnh nào ép, hai cổng lõi nối chéo chạy đua. Cổng nào đổi nhanh hơn một chút sẽ thắng, nên không đoán trước được. Đây là lý do trạng thái cấm bị cấm."],
        ],
        result: "Lúc đầu (Q, " + Qb + ") = (1, 1). Nhả " + CLRb + " trước: (1, 0). Nhả " + PREb + " trước: (0, 1). Nhả cùng lúc: không xác định.",
        check: "Dùng đúng quy tắc ② cho (a) và (b): sau khi nhả một lệnh, lệnh còn lại là lệnh duy nhất nên Q theo lệnh đó (" + PREb + " còn 0: Q = 1; " + CLRb + " còn 0: Q = 0).",
        mistake: "kết luận “nhả cả hai cùng lúc thì Q = 1 vì " + PREb + " đứng trước”. Thứ tự viết không quyết định gì: kết quả phụ thuộc vào cổng nào nhanh hơn trong thực tế.",
      }),
      el("div", { class: "card card-soft-sky", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ thực tế: bật nguồn và nút reset của vi điều khiển", style: { marginTop: 0 } }),
        el("ul", { class: "small", style: { lineHeight: "1.8", marginBottom: 0 } }, [
          el("li", { html: "Vi điều khiển (chip nhỏ chứa bộ xử lý, bộ nhớ và các thanh ghi, như trong lò vi sóng hay đồ chơi điện tử) thường có một chân <strong>reset</strong>. Chân này thường tích cực mức thấp, giống " + CLRb + "." }),
          el("li", { html: "Khi chân reset ở mức tích cực, các flip-flop của thanh ghi và bộ đếm bên trong bị <strong>xóa về trạng thái đầu</strong> ngay, kể cả khi clock chưa chạy." }),
          el("li", { html: "Lúc vừa bật nguồn, Q của mọi flip-flop là ngẫu nhiên. Một mạch nhỏ giữ chân reset ở mức tích cực trong một khoảnh khắc ngắn rồi mới thả ra, để chương trình luôn bắt đầu từ cùng một chỗ." }),
          el("li", { html: "Thiếu ngõ không đồng bộ, chip có thể khởi động ở trạng thái ngẫu nhiên và chạy sai, vì ta không thể chờ clock để dọn trạng thái." }),
          el("li", { html: "<strong>Hãy thử:</strong> ở Minh họa B, kéo " + CLRb + " xuống 0 khi chưa bấm “Cạnh clock”. Q có về 0 ngay không?" }),
        ]),
      ]),
      p("<span class='small text-2'>Tóm ý: J, K đồng bộ (theo cạnh CK); PRE, CLR không đồng bộ (ngay lập tức) và ưu tiên cao hơn. Hai lệnh cùng lúc là cấm.</span>"),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const evs = [
    { ev: "Kéo " + CLRb + " xuống khi vừa cấp điện", pre: 1, clr: 0, edge: false, J: "x", K: "x", why: "Xóa không đồng bộ: " + CLRb + " = 0 ép Q = 0, dù Q trước đó là gì." },
    { ev: "Cạnh lên", pre: 1, clr: 1, edge: true, J: 1, K: 1, why: "Cả hai ngõ không đồng bộ im lặng, FF chạy như JK: J = K = 1 là đảo, 0 lên 1." },
    { ev: "Cạnh lên", pre: 1, clr: 1, edge: true, J: 1, K: 1, why: "Đảo tiếp, 1 xuống 0." },
    { ev: "Kéo " + PREb + " xuống giữa hai cạnh", pre: 0, clr: 1, edge: false, J: "x", K: "x", why: "Đặt ngay lập tức, không chờ cạnh clock." },
    { ev: "Cạnh lên khi " + PREb + " vẫn = 0", pre: 0, clr: 1, edge: true, J: 0, K: 1, why: PREb + " ưu tiên, bỏ qua lệnh xóa của J, K. Q vẫn 1." },
    { ev: "Thả " + PREb + " lên 1, rồi cạnh lên", pre: 1, clr: 1, edge: true, J: 0, K: 1, why: "Hết lệnh không đồng bộ, J = 0, K = 1 có hiệu lực: xóa đồng bộ." },
    { ev: "Cạnh lên", pre: 1, clr: 1, edge: true, J: 1, K: 0, why: "Đặt đồng bộ: J = 1, K = 0." },
    { ev: "Kéo " + CLRb + " xuống", pre: 1, clr: 0, edge: false, J: "x", K: "x", why: "Xóa không đồng bộ, Q về 0 ngay." },
  ];
  const evSim = simulateEdgeFF("JK", evs.map((s) => ({ inputs: { J: s.J, K: s.K }, pre: s.pre, clr: s.clr, edge: s.edge })), 0);
  container.appendChild(
    section(
      "Ví dụ từng bước",
      el("h3", { text: "A. Lý luận bằng cổng NAND" }),
      p("Ta xét từng trường hợp của cặp (" + PREb + ", " + CLRb + "), dùng bảng bốn cổng ở mục trước. Nhớ: NAND có <em>một</em> ngõ vào bằng 0 thì ra 1."),
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>" + PREb + " = 0, " + CLRb + " = 1:</strong> cổng lõi ra Q có ngõ vào " + PREb + " = 0 nên <strong>Q = 1</strong>. " + PREb + " = 0 cũng làm nhánh K ra " + ov("R") + " = 1. Cổng lõi ra " + Qb + " nhận " + ov("R") + " = 1, Q = 1, " + CLRb + " = 1, cả ba bằng 1 nên NAND ra 0: <strong>" + Qb + " = 0</strong>. Kết quả (Q, " + Qb + ") = (1, 0): <strong>đặt</strong>. Mạch ổn định, vì cổng ra Q vẫn thấy " + PREb + " = 0." }),
          el("li", { html: "<strong>" + PREb + " = 1, " + CLRb + " = 0:</strong> đối xứng. Cổng ra " + Qb + " có ngõ vào " + CLRb + " = 0 nên <strong>" + Qb + " = 1</strong>. " + CLRb + " = 0 làm nhánh J ra " + ov("S") + " = 1. Cổng ra Q nhận " + ov("S") + " = 1, " + Qb + " = 1, " + PREb + " = 1 nên ra 0: <strong>Q = 0</strong>. Kết quả (0, 1): <strong>xóa</strong>." }),
          el("li", { html: "<strong>" + PREb + " = 0, " + CLRb + " = 0:</strong> cả hai cổng lõi đều có ngõ vào 0, nên <strong>Q = 1 và " + Qb + " = 1</strong>. Đó là trạng thái cấm. Thả cả hai lên 1 cùng lúc thì không đoán được Q (chạy đua, như bài 44)." }),
          el("li", { html: "<strong>" + PREb + " = 1, " + CLRb + " = 1:</strong> hai ngõ vào thêm không còn ép gì, các cổng thành như bài 47. Lúc đó J, K và cạnh clock quyết định." }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Vì sao hợp lệ?</strong> Mỗi bước chỉ dùng một tính chất: NAND có ngõ vào 0 thì ra 1, ngoài ra mới xét các ngõ còn lại. Đường đi của PRE, CLR không qua CK' nên không cần clock." }),
      ]),
      el("h3", { text: "B. Bảng chức năng đầy đủ" }),
      p("Gộp mọi trường hợp vào một bảng chức năng (giáo trình gọi là “bảng trạng thái”). Cột TT là số thứ tự hàng, ta sẽ dùng lại ở các bài sau. X nghĩa là giá trị nào cũng cho cùng kết quả."),
      functionTable("JK", { async: true, edge: "rising" }),
      el("ul", { class: "small", style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Hàng 0–2:</strong> có ít nhất một lệnh không đồng bộ, nên CK, J, K đều là X (bị bỏ qua)." }),
        el("li", { html: "<strong>Hàng 3:</strong> không lệnh nào, nhưng chưa có cạnh ↑: FF giữ nguyên." }),
        el("li", { html: "<strong>Hàng 4–7:</strong> không lệnh nào và có cạnh ↑: đây chính là bảng JK của bài 47 (giữ, xóa, đặt, đảo)." }),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "thấy " + PREb + " = 0 mà tưởng Q về 0. Với " + PREb + ", mức 0 là <em>ra lệnh đặt</em>, nên Q = <strong>1</strong>. Chỉ " + CLRb + " = 0 mới làm Q = 0." }),
      ]),
      exampleCard("Ví dụ minh hoạ 3: tra bảng chức năng cho bốn tình huống", {
        given: "FF JK kích cạnh lên, " + PREb + ", " + CLRb + " tích cực mức thấp. Tìm Q sau và số TT của hàng được dùng, cho: (a) " + PREb + " = 1, " + CLRb + " = 1, có ↑, J = 1, K = 1, Qₙ = 1; (b) " + PREb + " = 0, " + CLRb + " = 1, có ↑, J = 1, K = 1, Qₙ = 1; (c) " + PREb + " = 1, " + CLRb + " = 1, không có ↑, J = 1, K = 0, Qₙ = 0; (d) " + PREb + " = 1, " + CLRb + " = 0, có ↑, J = 1, K = 1, Qₙ = 0.",
        steps: [
          ["Với mỗi tình huống, nhìn cặp (" + PREb + ", " + CLRb + ") trước.", "Cột không đồng bộ nằm bên trái và ưu tiên cao nhất: nếu có một ngõ bằng 0 thì chỉ cần dùng hàng 0, 1 hoặc 2."],
          ["(b) " + PREb + " = 0, " + CLRb + " = 1: hàng 1, Q = 1 (dù Qₙ = 1 từ trước, vì lệnh đặt). (d) " + PREb + " = 1, " + CLRb + " = 0: hàng 2, Q = 0.", "Một lệnh đang ra: CK, J, K đều là X nên J = K = 1 và cạnh ↑ bị bỏ qua."],
          ["(c) cả hai bằng 1 nhưng không có ↑: hàng 3, Q = Qₙ = 0.", "Không lệnh nào và không có cạnh thì không có gì cho phép Q đổi. J = 1, K = 0 chỉ được xét tại cạnh."],
          ["(a) cả hai bằng 1, có ↑, J = K = 1: hàng 7, Q = " + ov("Qₙ") + " = 0.", "Không lệnh không đồng bộ, nên dùng phần bảng JK của bài 47: J = K = 1 là đảo, Qₙ = 1 thành 0."],
        ],
        result: "(a) Q = 0, hàng 7 (đảo). (b) Q = 1, hàng 1 (đặt không đồng bộ). (c) Q = 0, hàng 3 (không đổi). (d) Q = 0, hàng 2 (xóa không đồng bộ).",
        check: "(b) và (d) đều có J = K = 1 và có cạnh ↑, nên nếu quên " + PREb + ", " + CLRb + " ta sẽ đảo: (b) ra 0 và (d) ra 1. Cả hai trái với hàng 1 và hàng 2. Ở hàng 0–2 cột Q không ghi Qₙ, nghĩa là Q không phụ thuộc trạng thái trước, và kết quả (1 và 0) đúng như vậy.",
        mistake: "ở (b), thấy J = K = 1 và có ↑ nên kết luận “đảo” trước khi nhìn " + PREb + ". Cần xét " + PREb + ", " + CLRb + " trước.",
      }),
      el("h3", { text: "C. Chuỗi sự kiện: lệnh không đồng bộ và cạnh clock gặp nhau" }),
      p("FF JK kích cạnh lên, " + PREb + " và " + CLRb + " tích cực mức thấp. Lúc cấp điện ta không biết Q (nhưng bước 1 sẽ cho kết quả như nhau dù Q là 0 hay 1). Mỗi bước dưới đây là một sự kiện; bước nào “Có ↑? = không” thì chỉ có tín hiệu không đồng bộ đổi."),
      evTable(evs, evSim),
      p("Chú ý bước 4 và 5. Ở bước 4, Q lên 1 <em>giữa hai cạnh</em>: trước đây trong các bài về FF, Q chỉ đổi ngay sau cạnh. Ở bước 5 có cạnh ↑ và J = 0, K = 1 (lệnh xóa), nhưng Q <strong>không đổi</strong> vì " + PREb + " vẫn đang ra lệnh."),
      timingDiagram({
        signals: [
          { name: "CK", kind: "clock", values: evs.map((s) => (s.edge ? 1 : 0)) },
          { name: "PRE", bar: true, kind: "bit", values: evs.map((s) => s.pre) },
          { name: "CLR", bar: true, kind: "bit", values: evs.map((s) => s.clr) },
          { name: "J", kind: "bit", values: evs.map((s) => s.J) },
          { name: "K", kind: "bit", values: evs.map((s) => s.K) },
          { name: "Q", kind: "bit", role: "output", initial: "x", values: evSim.map((r) => r.q) },
        ],
        steps: evs.length,
        mode: "period",
        edge: "rising",
        labels: evs.map((_, i) => String(i + 1)),
        highlightStep: evs.map((s, i) => (!s.edge ? i : -1)).filter((i) => i >= 0),
        width: 600,
      }),
      p("<span class='small text-2'>Cột nền vàng là bước không có cạnh clock mà Q vẫn đổi (hoặc bị ép), do PRE/CLR. Chấm hồng trên dòng Q đánh dấu chỗ Q đổi không trùng cạnh clock. Ô gạch chéo ở J, K là “không quan tâm”.</span>"),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Tự thử: " }),
        el("span", { html: "FF này có Q = 1. (a) Kéo " + CLRb + " xuống 0, chưa có cạnh. (b) Có cạnh ↑ với J = 1, K = 0, " + CLRb + " vẫn 0. (c) Thả " + CLRb + " lên 1, rồi có cạnh ↑ với J = 1, K = 0. Dự đoán Q sau từng bước, rồi mở đáp án." }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "(a) " + CLRb + " = 0 xóa ngay: Q = 0. (b) " + CLRb + " vẫn ưu tiên, lệnh đặt của J = 1, K = 0 bị bỏ qua: Q = 0. (c) Hết lệnh xóa, cạnh ↑ với J = 1, K = 0 là đặt: Q = 1. Kết quả: <strong>0, 0, 1</strong>." }),
        ]),
      ]),
      el("h3", { text: "D. Biến thể: ngõ tích cực mức cao" }),
      p("Có FF dùng PRE hoặc CLR tích cực mức <strong>cao</strong> (ra lệnh khi = 1, không có vòng tròn). Thêm một cổng NOT ở ngõ vào là đủ; logic bên trong không đổi, ta chỉ <em>đổi nhãn mức tích cực</em>. Đừng học thuộc từng bảng, hãy dùng quy tắc: <strong>tích cực = đang ra lệnh</strong>."),
      el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
        el("ul", { style: { lineHeight: "1.8", margin: 0 } }, [
          el("li", { html: "<strong>Hai lệnh cùng lúc</strong> (PRE và CLR cùng tích cực): cấm." }),
          el("li", { html: "<strong>Một lệnh:</strong> làm theo lệnh đó (PRE tích cực: Q = 1; CLR tích cực: Q = 0)." }),
          el("li", { html: "<strong>Không lệnh nào</strong> (cả hai không tích cực): J, K và CK quyết định." }),
        ]),
      ]),
      p("Áp dụng quy tắc cho bốn kiểu FF. Mỗi ô là giá trị của cặp (PRE, CLR) cho tình huống đó:"),
      variantTable(),
      p("<span class='small text-2'>Phần đồng bộ (cột cuối) luôn giống nhau: 00 giữ, 01 xóa, 10 đặt, 11 đảo. Khi đối chiếu giáo trình: Bảng 6-7 có in nhầm hai hàng, ghi “Xóa Q về 0” là J = 1, K = 1 và “Làm Q bằng 1” là J = 0, K = 0. Đúng phải là J = 0, K = 1 (xóa) và J = 1, K = 0 (đặt), như các Bảng 6-6, 6-8, 6-9. Bài này dạy dạng đúng.</span>"),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "quên mức tích cực. Với " + PREb + ", " + CLRb + ", để <em>không dùng</em> phải nối lên <strong>1</strong>, không phải 0. Nối cả hai xuống 0 là gây trạng thái cấm. Với PRE, CLR tích cực cao thì ngược lại: không dùng thì nối xuống 0." }),
      ]),
      exampleCard("Ví dụ minh hoạ 4: FF có " + PREb + " tích cực thấp, CLR tích cực cao", {
        given: "FF JK kích cạnh lên, " + PREb + " tích cực <strong>thấp</strong>, CLR tích cực <strong>cao</strong>, Q ban đầu = 0. Bốn sự kiện: (1) " + PREb + " = 1, CLR = 0, có ↑, J = K = 1; (2) " + PREb + " = 1, CLR = 1, không có ↑; (3) " + PREb + " = 0, CLR = 0, có ↑, J = K = 0; (4) " + PREb + " = 0, CLR = 1, không có ↑. Ghi Q sau từng sự kiện.",
        steps: [
          ["Với mỗi sự kiện, đổi (" + PREb + ", CLR) thành “ai đang ra lệnh”: " + PREb + " ra lệnh khi bằng 0; CLR ra lệnh khi bằng 1.", "Quy tắc “tích cực = đang ra lệnh”: chỉ có mức tích cực mới là lệnh, mức kia là im lặng."],
          ["(1) " + PREb + " = 1 (im lặng), CLR = 0 (im lặng). Có ↑ với J = K = 1: Q đảo, 0 thành <strong>1</strong>.", "Không có lệnh nào, nên FF hoạt động như JK thường."],
          ["(2) " + PREb + " = 1 (im lặng), CLR = 1 (xóa). Q = <strong>0</strong>, ngay cả khi không có ↑.", "Một lệnh duy nhất là xóa, tác dụng ngay."],
          ["(3) " + PREb + " = 0 (đặt), CLR = 0 (im lặng). Q = <strong>1</strong>, dù J = K = 0 và có ↑.", "Một lệnh đặt, ưu tiên hơn đồng bộ. Lưu ý CLR = 0 ở đây là im lặng, không phải lệnh xóa."],
          ["(4) " + PREb + " = 0 (đặt), CLR = 1 (xóa): hai lệnh cùng lúc, Q = " + Qb + " = <strong>1</strong>.", "Quy tắc ③: hai lệnh cùng lúc là trạng thái cấm."],
        ],
        result: "Q sau bốn sự kiện: 1, 0, 1, 1 (sự kiện 4 là trạng thái cấm, Q = " + Qb + " = 1).",
        check: "Đối chiếu với hàng “" + PREb + " thấp, CLR cao” của bảng biến thể: đồng bộ ứng với (1, 0) là sự kiện 1; xóa ứng với (1, 1) là sự kiện 2; đặt ứng với (0, 0) là sự kiện 3; cấm ứng với (0, 1) là sự kiện 4. Bốn sự kiện khớp bốn ô của hàng đó.",
        mistake: "ở sự kiện (3), thấy CLR = 0 rồi nghĩ là lệnh xóa (như " + CLRb + " = 0) nên cho Q = 0. Sai: với CLR tích cực cao, mức 0 là im lặng; lệnh ở đây là " + PREb + " = 0, đặt Q = 1.",
      }),
      p("<span class='small text-2'>Tóm ý: " + PREb + " = 0 đặt, " + CLRb + " = 0 xóa, cả hai 0 là cấm, cả hai 1 là JK thường. Đổi mức tích cực chỉ đổi nhãn, quy tắc “đang ra lệnh” không đổi.</span>"),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  const prac = [
    { edge: true, pre: 1, clr: 1, J: 1, K: 0 },
    { edge: true, pre: 1, clr: 1, J: 1, K: 1 },
    { edge: false, pre: 0, clr: 1, J: "x", K: "x" },
    { edge: true, pre: 0, clr: 1, J: 0, K: 1 },
    { edge: true, pre: 1, clr: 1, J: 1, K: 1 },
    { edge: true, pre: 1, clr: 1, J: 1, K: 1 },
    { edge: false, pre: 1, clr: 0, J: "x", K: "x" },
    { edge: true, pre: 1, clr: 0, J: 1, K: 1 },
  ];
  const pracSim = simulateEdgeFF("JK", prac.map((s) => ({ inputs: { J: s.J, K: s.K }, pre: s.pre, clr: s.clr, edge: s.edge })), 0);
  container.appendChild(
    section(
      "Minh họa tương tác",
      el("h3", { text: "A. Đoán trước, rồi xem tín hiệu đi qua bốn cổng" }),
      p("Bấm vào các ô để chọn " + PREb + ", " + CLRb + ", J, K, " + Qn + " và có hay không có cạnh ↑. <strong>Hãy tự đoán Q mới</strong> bằng ba nút bên dưới. Sau đó mạch hiện giá trị tại từng cổng và hàng nào của bảng chức năng đang được dùng."),
      asyncPredictWidget(),
      el("h3", { text: "B. Chơi với flip-flop JK có PRE, CLR" }),
      p("Thử ba việc: (1) kéo " + PREb + " xuống 0 và quan sát Q lên 1 ngay mà <em>chưa bấm clock</em>; (2) giữ " + PREb + " = 0 rồi bấm “Cạnh clock” với J = 0, K = 1, xem Q có đổi không; (3) đổi sang biến thể PRE tích cực cao để thấy mức “không ra lệnh” đảo ngược. Trạng thái cấm tô đỏ."),
      ffPlayground({ type: "JK", edge: "rising", async: true, variants: true }),
      el("h3", { text: "C. Vẽ giản đồ ngõ ra Q" }),
      p("FF JK kích cạnh lên, " + PREb + " và " + CLRb + " tích cực mức thấp, Q ban đầu = 0. Mỗi cột là một bước; cột nào dòng CK phẳng ở 0 là cột <em>không có cạnh</em>. Bấm từng ô của dòng Q để chọn giá trị Q <em>sau</em> bước đó, rồi bấm “Kiểm tra”. Gợi ý: ở cột không có cạnh, Q vẫn có thể đổi ngay đầu cột nếu PRE/CLR ra lệnh."),
      timingPractice({
        signals: [
          { name: "CK", kind: "clock", values: prac.map((s) => (s.edge ? 1 : 0)) },
          { name: "PRE", bar: true, kind: "bit", values: prac.map((s) => s.pre) },
          { name: "CLR", bar: true, kind: "bit", values: prac.map((s) => s.clr) },
          { name: "J", kind: "bit", values: prac.map((s) => s.J) },
          { name: "K", kind: "bit", values: prac.map((s) => s.K) },
          { name: "Q", kind: "bit", role: "output", initial: 0 },
        ],
        target: 5,
        answer: pracSim.map((r) => r.q),
        mode: "period",
        edge: "rising",
        labels: prac.map((_, i) => String(i + 1)),
      }),
      el("div", { class: "grid grid-2", style: { gap: "10px", marginTop: "10px" } }, [
        el("div", { class: "alert alert-warning" }, [
          el("strong", { text: "Lỗi thường gặp: " }),
          el("span", { html: "nghĩ J, K vẫn được thực hiện khi PRE hoặc CLR đang ra lệnh. Khi đó J, K và cạnh clock bị bỏ qua hoàn toàn." }),
        ]),
        el("div", { class: "alert alert-warning" }, [
          el("strong", { text: "Lỗi thường gặp: " }),
          el("span", { html: "vẽ Q chờ tới cạnh clock mới đổi khi " + PREb + " hoặc " + CLRb + " vừa xuống 0. Q đổi <em>ngay lúc đó</em>." }),
        ]),
      ]),
      p("<span class='small text-2'>Tóm ý: nhìn PRE, CLR trước. Có lệnh thì làm theo lệnh, bỏ qua J, K, CK. Không lệnh nào thì mới xét cạnh clock và J, K.</span>"),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  const abcd = (a, b, c, d) => [{ label: a }, { label: b }, { label: c }, { label: d }];
  container.appendChild(
    quizSection("async-preset-clear", [
      {
        prompt: "Trong FF JK, cặp tín hiệu nào <strong>đồng bộ</strong> với CK?",
        options: abcd("PRE và J", "PRE và K", "CLR và PRE", "J và K"),
        answer: 3,
        hint: "Tín hiệu nào chỉ có tác dụng tại cạnh clock?",
        explanation: "J và K chỉ được xét tại cạnh tích cực của CK. PRE và CLR thì không cần clock.",
      },
      {
        prompt: "Trong FF JK, cặp tín hiệu nào <strong>không đồng bộ</strong> với CK?",
        options: abcd("PRE và J", "PRE và K", "CLR và PRE", "J và K"),
        answer: 2,
        hint: "Tín hiệu nào tác dụng ngay, không cần chờ clock?",
        explanation: "PRE và CLR tác dụng ngay khi mức của chúng ra lệnh, đường đi của chúng không qua CK'.",
      },
      {
        prompt: PREb + " = 1, " + CLRb + " = 0, J = 1, K = 0, vừa có cạnh ↑. Q bằng bao nhiêu?",
        options: abcd("0", "1", "Đảo trạng thái", "Trạng thái cấm"),
        answer: 0,
        hint: "Tín hiệu nào được ưu tiên: J, K hay PRE, CLR?",
        explanation: CLRb + " = 0 đang ra lệnh xóa, nên Q = 0 bất chấp J, K và cạnh clock. J = 1, K = 0 (lệnh đặt) bị bỏ qua.",
      },
      {
        prompt: "Tín hiệu nào có thể làm FF JK rơi vào <strong>trạng thái cấm</strong>?",
        options: abcd("PRE và J", "PRE và K", "CLR và PRE", "J và K"),
        answer: 2,
        hint: "J, K có tạo được trạng thái cấm không? (bài 47)",
        explanation: "J, K không bao giờ tạo trạng thái cấm. Chỉ khi PRE và CLR cùng ra lệnh (cùng đòi Q = 1 và Q = 0) mới có Q = " + Qb + " = 1.",
      },
      {
        prompt: "FF có PRE và CLR đều <strong>tích cực mức cao</strong>. Để FF hoạt động theo J, K và CK, phải đặt:",
        options: abcd("PRE = 1, CLR = 1", "PRE = 0, CLR = 0", "PRE = 1, CLR = 0", "PRE = 0, CLR = 1"),
        answer: 1,
        hint: "“Tích cực” nghĩa là gì? Muốn không ai ra lệnh thì để mức nào?",
        explanation: "Tích cực cao nghĩa là mức 1 là ra lệnh. Muốn cả hai không ra lệnh phải để mức 0. (PRE = CLR = 1 là hai lệnh cùng lúc: cấm.)",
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
        "FF JK có " + PREb + ", " + CLRb + " tích cực mức thấp. Ba tình huống độc lập: (a) " + PREb + " = 0, " + CLRb + " = 1; (b) " + PREb + " = 1, " + CLRb + " = 0; (c) " + PREb + " = 1, " + CLRb + " = 1, có cạnh ↑ với J = K = 0, Q trước đó bằng 0. Tìm Q ở mỗi tình huống.",
        ["Trước hết hỏi: có tín hiệu không đồng bộ nào đang ra lệnh không?", "Nếu không có lệnh nào thì tra hàng của J, K."],
        "(a) Q = <strong>1</strong>, " + PREb + " = 0 ra lệnh đặt. (b) Q = <strong>0</strong>, " + CLRb + " = 0 ra lệnh xóa. (c) Không có lệnh không đồng bộ, J = K = 0 là giữ, Q = <strong>0</strong>.",
      ),
      exercise(
        "Bài 2 (vận dụng)",
        "FF JK kích cạnh <strong>xuống</strong>, " + PREb + ", " + CLRb + " tích cực mức thấp, Q ban đầu = 0. Chuỗi sự kiện: (1) cạnh ↓ với J = K = 1; (2) kéo " + PREb + " xuống 0 (chưa có cạnh); (3) cạnh ↓ với J = K = 1 trong lúc " + PREb + " vẫn 0; (4) thả " + PREb + " lên 1, rồi cạnh ↓ với J = K = 1; (5) kéo " + CLRb + " xuống 0. Ghi Q sau từng sự kiện.",
        ["Với mỗi sự kiện, xét lệnh không đồng bộ trước, sau đó mới xét cạnh.", "Ở sự kiện 3, J = K = 1 thường là đảo, nhưng " + PREb + " có còn ra lệnh không?"],
        "Q = <strong>1, 1, 1, 0, 0</strong>. (1) đảo 0 thành 1. (2) " + PREb + " đặt Q = 1 (đã là 1). (3) " + PREb + " ưu tiên nên không đảo, Q vẫn 1. (4) hết lệnh, cạnh ↓ với J = K = 1 đảo 1 thành 0. (5) " + CLRb + " xóa ngay: Q = 0.",
      ),
      exercise(
        "Bài 3 (vận dụng)",
        "Một FF JK có PRE tích cực <strong>cao</strong> và " + CLRb + " tích cực <strong>thấp</strong>. Lập phần không đồng bộ của bảng chức năng: tìm cặp (PRE, CLR) cho từng trường hợp cấm, đặt Q, xóa Q và hoạt động đồng bộ. Không nhìn bảng mẫu.",
        ["Với mỗi ngõ, mức nào là “đang ra lệnh”?", "Liệt kê bốn cặp (PRE, CLR) rồi đếm xem mỗi cặp có mấy lệnh đang ra."],
        "PRE ra lệnh khi = 1; " + CLRb + " ra lệnh khi = 0. Cấm: PRE = 1, " + CLRb + " = 0 (hai lệnh). Đặt Q: PRE = 1, " + CLRb + " = 1. Xóa Q: PRE = 0, " + CLRb + " = 0. Đồng bộ: PRE = 0, " + CLRb + " = 1 (không lệnh nào).",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Vì sao mạch đếm cần ngõ CLR không đồng bộ, mà không thể chỉ dùng J, K để đưa Q về 0 lúc bật điện? <strong>Giải thích bằng lời.</strong>",
        ["J, K chỉ có tác dụng vào lúc nào?", "Lúc vừa cấp điện, clock có chắc đã chạy chưa? Và nếu cần xóa ngay giữa hai xung thì sao?"],
        "J, K chỉ có tác dụng tại cạnh clock. Nếu clock chưa chạy, hoặc ta muốn xóa ngay lập tức giữa hai xung, thì phải dùng tín hiệu không cần clock. CLR tác dụng tức thì và ưu tiên hơn J, K, nên nối chung CLR của mọi FF sẽ đưa tất cả về 0 cùng lúc, không phụ thuộc Q ban đầu ngẫu nhiên.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "J, K là ngõ vào <strong>đồng bộ</strong> (chỉ có tác dụng tại cạnh CK). PRE, CLR là ngõ vào <strong>không đồng bộ</strong> (tác dụng ngay, không cần clock).",
        "PRE đặt Q = 1, CLR xóa Q = 0. Với " + PREb + ", " + CLRb + ", mức <strong>0 là ra lệnh</strong>; mức 1 là không ra lệnh.",
        "Không đồng bộ ưu tiên hơn đồng bộ: có lệnh PRE/CLR thì J, K và cạnh clock bị bỏ qua. Cả hai không ra lệnh thì FF chạy như JK bình thường.",
        "PRE và CLR cùng ra lệnh là <strong>trạng thái cấm</strong> (Q = " + Qb + " = 1). Đổi mức tích cực chỉ đổi nhãn; quy tắc “tích cực = đang ra lệnh” không đổi.",
        "Ứng dụng: khởi tạo trạng thái khi bật nguồn hoặc bấm nút reset của vi điều khiển (xóa thanh ghi, mạch đếm về 0). Bài sau: viết hành vi của FF bằng <strong>phương trình đặc tính</strong> và <strong>bảng kích thích</strong>, để thiết kế mạch từ kết quả mong muốn.",
      ]),
    ),
  );
}

// ============================================================================
// Tables
// ============================================================================
function exampleCard(title, { given, steps, result, check, mistake }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px", padding: "14px" } }, [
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

function bitTd(v, extra = {}) {
  const known = v === 0 || v === 1;
  return el("td", {
    class: "mono",
    style: { textAlign: "center", background: known ? (v === 1 ? COLORS.logic1Bg : COLORS.logic0Bg) : "transparent", ...extra },
    text: known ? String(v) : "X",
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

// The four NAND gates of the JK flip-flop with PRE, CLR (inputs -> output).
function wiringTable() {
  const row = (name, ins, out) =>
    el("tr", {}, [
      el("td", { html: name }),
      el("td", { class: "mono", html: ins }),
      el("td", { class: "mono", style: { textAlign: "center" }, html: out }),
    ]);
  return tableCard(["Cổng NAND", "Ngõ vào", "Ngõ ra"], [
    row("nhánh J", "J, " + Qb + ", CK', " + CLRb, ov("S")),
    row("nhánh K", "K, Q, CK', " + PREb, ov("R")),
    row("lõi, ra Q", ov("S") + ", " + Qb + ", " + PREb, "Q"),
    row("lõi, ra " + Qb, ov("R") + ", Q, " + CLRb, Qb),
  ]);
}

// Event-by-event table of the PRE/CLR example. sim[i] = state after step i.
function evTable(evs, sim) {
  let prev = null;
  const rows = evs.map((s, i) => {
    const r = sim[i];
    const tr = el("tr", {}, [
      el("td", { class: "mono", style: { textAlign: "center" }, text: String(i + 1) }),
      el("td", { class: "small", html: s.ev }),
      bitTd(s.pre), bitTd(s.clr),
      el("td", { class: "small", style: { textAlign: "center" }, text: s.edge ? "có ↑" : "không" }),
      bitTd(s.J), bitTd(s.K),
      el("td", { class: "mono", style: { textAlign: "center" }, text: prev === null ? "?" : String(prev) }),
      bitTd(r.q, { fontWeight: "700" }),
      el("td", { class: "small", html: s.why }),
    ]);
    prev = r.q;
    return tr;
  });
  return tableCard(["Bước", "Sự kiện", PREb, CLRb, "Có ↑?", "J", "K", Qn + " (trước)", "Q sau bước", "Lý do"], rows);
}

// Four active-level variants; cells are derived from applyAsync so they cannot drift from the helper.
function variantTable() {
  const kinds = [
    { pl: true, cl: true },
    { pl: false, cl: true },
    { pl: true, cl: false },
    { pl: false, cl: false },
  ];
  const nameOf = (nm, low) => (low ? ov(nm) : nm);
  const rows = kinds.map(({ pl, cl }) => {
    const cell = { forbidden: "", preset: "", clear: "", sync: "" };
    for (let pre = 0; pre < 2; pre++) {
      for (let clr = 0; clr < 2; clr++) {
        const a = applyAsync({ pre, clr }, { preActiveLow: pl, clrActiveLow: cl });
        const key = a ? a.mode : "sync";
        cell[key] = `${nameOf("PRE", pl)} = ${pre}, ${nameOf("CLR", cl)} = ${clr}`;
      }
    }
    return el("tr", {}, [
      el("td", { class: "small", html: `${nameOf("PRE", pl)}: ${pl ? "thấp" : "cao"}<br>${nameOf("CLR", cl)}: ${cl ? "thấp" : "cao"}` }),
      el("td", { class: "mono small", style: { color: COLORS.error }, html: cell.forbidden }),
      el("td", { class: "mono small", html: cell.preset }),
      el("td", { class: "mono small", html: cell.clear }),
      el("td", { class: "mono small", html: cell.sync }),
    ]);
  });
  return tableCard(["Loại FF (mức tích cực)", "Cấm", "Đặt Q = 1", "Xóa Q = 0", "Hoạt động đồng bộ"], rows);
}

// ============================================================================
// Widgets
// ============================================================================
function chip(labelHtml, val, onclick, text) {
  return el("button", {
    class: "btn btn-outline btn-sm",
    style: {
      minWidth: "64px", fontWeight: "700", border: `2px solid ${val ? COLORS.logic1 : COLORS.logic0}`,
      background: val ? COLORS.logic1Bg : COLORS.logic0Bg,
    },
    html: text || `${labelHtml} = ${val}`,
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

const nandN = (...a) => (a.every(Boolean) ? 0 : 1);

// Gate-level model of the JK flip-flop with PRE, CLR (both active low).
// The narrow pulse CK' freezes the two branch outputs, computed from the state before the edge.
function gateEval({ pre, clr, J, K, q, ck }) {
  const qbn = 1 - q;
  const sBar = nandN(J, qbn, ck, clr);
  const rBar = nandN(K, q, ck, pre);
  let a = q;
  let b = qbn;
  for (let n = 0; n < 10; n++) {
    const a2 = nandN(sBar, b, pre);
    const b2 = nandN(rBar, a2, clr);
    const same = a2 === a && b2 === b;
    a = a2;
    b = b2;
    if (same) break;
  }
  return { sBar, rBar, q: a, qb: b };
}

// Predict the new Q first; then reveal the four NAND outputs and the function-table row in use.
function asyncPredictWidget() {
  const st = { pre: 1, clr: 1, J: 1, K: 1, q: 0, edge: true, guess: null };
  const card = el("div", { class: "card" });
  const host = el("div");
  card.appendChild(host);

  function rerender() {
    clear(host);
    const set = (k) => () => { st[k] ^= 1; st.guess = null; rerender(); };
    host.appendChild(el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" } }, [
      chip(PREb, st.pre, set("pre")), chip(CLRb, st.clr, set("clr")),
      chip("J", st.J, set("J")), chip("K", st.K, set("K")), chip("Qₙ", st.q, set("q")),
      chip("", st.edge, set("edge"), st.edge ? "Có cạnh ↑" : "Không có cạnh"),
    ]));
    host.appendChild(el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", marginTop: "10px" } }, [
      el("strong", { html: "Dự đoán Q sau đó:" }),
      ...[[0, "Q = 0"], [1, "Q = 1"], ["x", "Cấm (Q = " + Qb + " = 1)"]].map(([g, text]) => el("button", {
        class: `btn btn-sm ${st.guess === g ? "btn-primary" : "btn-outline"}`,
        html: text,
        onclick: () => { st.guess = g; rerender(); },
      })),
    ]));
    if (st.guess === null) {
      host.appendChild(el("div", { class: "small text-2", style: { marginTop: "10px" }, text: "Hãy chọn một dự đoán để xem mạch tính ra gì." }));
      return;
    }
    const inputs = { J: st.J, K: st.K };
    const res = stepFF("JK", st.q, { inputs, edge: st.edge, pre: st.pre, clr: st.clr });
    const g = gateEval({ pre: st.pre, clr: st.clr, J: st.J, K: st.K, q: st.q, ck: st.edge ? 1 : 0 });
    const truth = res.mode === "forbidden" ? "x" : res.q;
    const ok = st.guess === truth;
    const desc = res.mode === "forbidden"
      ? "trạng thái cấm, Q = " + Qb + " = 1"
      : `Q = <strong>${res.q}</strong> (${MODE_LABEL[res.mode].toLowerCase()})`;
    const asyncOn = applyAsync({ pre: st.pre, clr: st.clr }) !== null;
    host.appendChild(el("div", {
      style: { marginTop: "10px", padding: "8px 12px", borderRadius: "8px", background: ok ? COLORS.successBg : COLORS.errorBg },
      html: (ok ? "Đúng! " : "Chưa đúng. ") + `Kết quả: ${desc}.` + (asyncOn ? " Lệnh không đồng bộ đang thắng, J, K và cạnh clock bị bỏ qua." : ""),
    }));
    host.appendChild(el("div", { class: "grid grid-2", style: { gap: "8px", marginTop: "10px" } }, [
      el("div", { class: "card card-soft-sky", style: { padding: "10px" } }, [
        el("div", { class: "small", style: { fontWeight: "700" }, text: "① NAND nhánh J" }),
        el("div", { class: "mono small", html: `NAND(J, ${Qb}, CK', ${CLRb}) = NAND(${st.J}, ${1 - st.q}, ${st.edge ? 1 : 0}, ${st.clr})` }),
        el("div", {}, [valBadge(ov("S") + ` = ${g.sBar}`, g.sBar)]),
      ]),
      el("div", { class: "card card-soft-peach", style: { padding: "10px" } }, [
        el("div", { class: "small", style: { fontWeight: "700" }, text: "② NAND nhánh K" }),
        el("div", { class: "mono small", html: `NAND(K, Q, CK', ${PREb}) = NAND(${st.K}, ${st.q}, ${st.edge ? 1 : 0}, ${st.pre})` }),
        el("div", {}, [valBadge(ov("R") + ` = ${g.rBar}`, g.rBar)]),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "10px" } }, [
        el("div", { class: "small", style: { fontWeight: "700" }, text: "③ Cổng lõi ra Q" }),
        el("div", { class: "mono small", html: `NAND(${ov("S")}, ${Qb}, ${PREb}) = NAND(${g.sBar}, ${g.qb}, ${st.pre})` }),
        el("div", {}, [valBadge(`Q = ${g.q}`, g.q)]),
      ]),
      el("div", { class: "card card-soft-lavender", style: { padding: "10px" } }, [
        el("div", { class: "small", style: { fontWeight: "700" }, text: "④ Cổng lõi ra " + Qb }),
        el("div", { class: "mono small", html: `NAND(${ov("R")}, Q, ${CLRb}) = NAND(${g.rBar}, ${g.q}, ${st.clr})` }),
        el("div", {}, [valBadge(Qb + ` = ${g.qb}`, g.qb)]),
      ]),
    ]));
    host.appendChild(el("div", { class: "small text-2", style: { marginTop: "8px" }, html: "Cổng nhánh dùng " + Qn + " (trước cạnh), vì xung CK' rất hẹp. Với " + PREb + " hoặc " + CLRb + " = 0, hãy xem cổng ③ hoặc ④ ra giá trị ngay cả khi CK' = 0: đường đó không đi qua clock." }));
    host.appendChild(el("div", { style: { marginTop: "8px" } }, [
      functionTable("JK", { async: true, edge: "rising", highlightMode: ffRowTT("JK", { inputs, edge: st.edge, pre: st.pre, clr: st.clr }) }),
    ]));
  }
  rerender();
  return card;
}

