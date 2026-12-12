// Lesson 66: Thanh ghi và thanh ghi dịch (C9-L1).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { timingDiagram } from "../utils/waveform.js";
import { ffNext, ffPlayground } from "../utils/flipflop.js";
import { nextState, simulate, toTimingSignals, shiftRegisterWidget } from "../utils/shift-register.js";

const Qn1 = "Q<sub>n+1</sub>";

export default {
  id: "register-basics",
  order: 66,
  title: "Thanh ghi và thanh ghi dịch",
  subtitle: "Ghép nhiều flip-flop D để lưu và di chuyển nhiều bit",
  objective:
    "Giải thích vì sao một flip-flop D lưu được 1 bit; xác định dung lượng của thanh ghi n bit; mô tả thanh ghi dịch (mọi bit dịch cùng lúc ở cạnh lên của CK); phân biệt vào/ra nối tiếp với vào/ra song song, dịch phải, dịch trái và xoay.",
  render,
};

// Q0Q1...Q(n-1) as a string, in diagram order (Q0 on the left).
const bits = (q) => q.join("");

// Verified-by-code data for the examples (the on-screen numbers come from these).
// VD2: 3-bit shift register, shift right, serial input 1, 1, 0 (then 1 for the self-test).
const VD2_IN = [1, 1, 0, 1];
const VD2_STEPS = VD2_IN.map((ser) => ({ mode: "right", io: { ser } }));
const VD2_HIST = simulate([0, 0, 0], VD2_STEPS);

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Giải thích</strong> vì sao một flip-flop D lưu được 1 bit, và xác định dung lượng của thanh ghi n bit." }),
        el("li", { html: "<strong>Mô tả</strong> và <strong>mô phỏng</strong> một thanh ghi dịch: sau mỗi cạnh lên của CK, mọi bit dịch một vị trí cùng lúc." }),
        el("li", { html: "<strong>Phân biệt</strong> vào/ra nối tiếp và song song; dịch phải, dịch trái và xoay; gọi đúng tên SISO, SIPO, PISO, PIPO." }),
      ]),
      p("<span class='small text-2'>Bài này chưa vẽ sơ đồ cổng chi tiết cho từng loại. Mục đích là nhìn thấy bằng mắt các bit di chuyển thế nào. Các bài sau (67–73) sẽ đi sâu từng loại.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: nhận 8 bit qua một sợi dây",
      p("Máy tính gửi một byte (8 bit) sang thiết bị khác qua cáp chỉ có <strong>một đường dữ liệu</strong>. Trên đường đó, mỗi lần chỉ có <strong>một bit</strong> đi qua, bit này nối tiếp bit kia theo từng nhịp đồng hồ."),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Câu hỏi: " }),
        el("span", { html: "bên nhận thấy từng bit đến rồi biến mất. Nó cần mạch gì để <em>giữ</em> từng bit vừa đến và <em>xếp</em> 8 bit lại thành một byte hoàn chỉnh?" }),
      ]),
      el("h3", { text: "Phép ví von: hàng người chuyền gạch" }),
      p("Hình dung 4 người đứng thành hàng ngang, mỗi người cầm <strong>đúng 1 viên gạch</strong> (viên gạch có thể ghi số 0 hoặc 1). Khi nghe một tiếng còi, <strong>tất cả cùng lúc</strong> chuyền viên gạch của mình sang người bên phải. Người đầu hàng nhận một viên mới từ bên ngoài. Viên của người cuối hàng rơi ra ngoài."),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "Mỗi người = một <strong>flip-flop</strong> (nhớ 1 bit)." }),
        el("li", { html: "Tiếng còi = <strong>cạnh lên của xung CK</strong> (clock: xung nhịp)." }),
        el("li", { html: "Hàng người = <strong>thanh ghi dịch</strong>." }),
      ]),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Chỗ ví von khác thực tế: " }),
        el("span", { html: "người thật chuyền gạch có thể lệch nhịp. Trong mạch, mọi flip-flop đổi trạng thái <strong>đúng cùng một cạnh CK</strong>, và mỗi flip-flop nhận giá trị mà bạn bên cạnh đang giữ <em>trước</em> tiếng còi, chứ không phải giá trị mới. Ta sẽ kiểm chứng điều này ở các phần sau." }),
      ]),
      p("<strong>Tóm ý:</strong> muốn thu nhiều bit từ một dây, ta cần (1) nơi giữ từng bit, và (2) cách đẩy các bit đã giữ sang chỗ khác khi có bit mới. Hai việc đó chính là <em>thanh ghi</em> và <em>thanh ghi dịch</em>."),
    ),
  );

  // ===== 3. Khái niệm: flip-flop D và thanh ghi =====
  const vd1D = [1, 1, 0, 1];
  let vd1Q = 0;
  const vd1Rows = vd1D.map((d, i) => {
    vd1Q = ffNext("D", { D: d }, vd1Q).q;
    return [`CK${i + 1}`, d, vd1Q];
  });

  container.appendChild(
    section(
      "Khái niệm: flip-flop D nhớ 1 bit, thanh ghi nhớ n bit",
      el("h3", { text: "Nhắc lại flip-flop D" }),
      p("<strong>Flip-flop D</strong> (bài 51) có một ngõ vào dữ liệu D, một ngõ vào xung CK và một ngõ ra Q. Quy tắc duy nhất: <strong>tại cạnh lên của CK</strong>, Q nhận giá trị của D lúc đó. Viết gọn: <span class='mono'>" + Qn1 + " = D</span>. Giữa hai cạnh lên, Q <strong>giữ nguyên</strong>, dù D có đổi thế nào."),
      p("Đó chính là điều ta cần: một ô nhớ 1 bit, chỉ “chụp” D đúng khoảnh khắc có cạnh lên."),
      exampleCard("Ví dụ minh hoạ 1: Q chỉ nhìn D tại cạnh lên", {
        given: "Flip-flop D, Q ban đầu = 0. Giá trị của D <em>tại</em> bốn cạnh lên liên tiếp CK1…CK4 là 1, 1, 0, 1. Riêng giữa CK2 và CK3, D tụt xuống 0 một thoáng rồi lên lại 1, sau đó mới xuống 0 hẳn trước CK3. Tìm Q sau mỗi cạnh.",
        steps: [
          ["CK1: D = 1 ⇒ Q = 1.", "Tại cạnh lên, " + Qn1 + " = D nên Q chép D."],
          ["CK2: D = 1 ⇒ Q = 1.", "Vẫn chép D; D và Q cùng bằng 1 nên nhìn bên ngoài Q không đổi."],
          ["Giữa CK2 và CK3: D tụt 0 rồi lên lại 1. Q vẫn = 1.", "Không có cạnh lên nào xảy ra, nên flip-flop không “nhìn” D. Cái tụt thoáng qua đó bị bỏ qua hoàn toàn."],
          ["CK3: D = 0 ⇒ Q = 0.", "Cạnh lên đến, D lúc này bằng 0 nên Q chép 0."],
          ["CK4: D = 1 ⇒ Q = 1.", "Cạnh lên tiếp theo, D = 1."],
        ],
        result: "Q sau CK1…CK4 lần lượt là " + vd1Rows.map((r) => r[2]).join(", ") + ".",
        check: "Chuỗi Q trùng đúng chuỗi D tại các cạnh (" + vd1D.join(", ") + "), chỉ trễ tới cạnh lên đó. Cái tụt thoáng giữa CK2 và CK3 không để lại dấu vết nào trong Q.",
        mistake: "Nghĩ rằng “D đổi thì Q đổi theo ngay”. Đó là hành vi của mạch chốt (latch), không phải flip-flop. Với flip-flop, chỉ giá trị của D <em>đúng lúc có cạnh</em> mới được tính.",
      }),
      tableCard(
        ["Cạnh", "D tại cạnh", "Q sau cạnh"],
        vd1Rows,
      ),
      tryCard("Q ban đầu = 1; D tại CK1…CK4 là 0, 0, 1, 1. Dự đoán Q sau mỗi cạnh rồi mở đáp án.", "Q = 0, 0, 1, 1. Mỗi cạnh Q chép D tại cạnh đó; Q ban đầu (1) bị ghi đè ngay ở CK1."),
      p("<strong>Tóm ý:</strong> flip-flop D chụp D tại cạnh lên và giữ giá trị đó đến cạnh kế tiếp, nên nó lưu được đúng 1 bit."),

      el("h3", { text: "Thanh ghi: nhiều flip-flop dùng chung CK" }),
      p("<strong>Thanh ghi (register)</strong> là một nhóm n flip-flop D <strong>dùng chung một xung CK</strong>, để lưu cùng lúc một “từ” gồm n bit. Mỗi flip-flop giữ đúng một bit của từ đó."),
      p("<strong>Dung lượng</strong> của thanh ghi là số bit nó lưu được, bằng <strong>số flip-flop n</strong>. Với n bit, mỗi bit là 0 hoặc 1, nên có tất cả <strong>2<sup>n</sup></strong> mẫu bit khác nhau mà thanh ghi có thể giữ. Ví dụ n = 3 có 2³ = 8 mẫu: 000, 001, …, 111."),
      exampleCard("Ví dụ minh hoạ 2: cần bao nhiêu flip-flop?", {
        given: "Ta muốn một thanh ghi lưu <strong>một chữ số thập phân</strong> (0, 1, …, 9). Cần ít nhất bao nhiêu flip-flop D?",
        steps: [
          ["Số giá trị cần phân biệt: 10 (các chữ số 0 đến 9).", "Mỗi giá trị cần một mẫu bit riêng."],
          ["Thử n = 3: 2³ = " + 2 ** 3 + " mẫu, nhỏ hơn 10, chưa đủ.", "Thanh ghi n bit chỉ có 2ⁿ mẫu, không thể gán 10 giá trị cho 8 mẫu."],
          ["Thử n = 4: 2⁴ = " + 2 ** 4 + " mẫu, lớn hơn hoặc bằng 10, đủ.", "Có 16 mẫu, dùng 10 mẫu cho 10 chữ số, còn dư 6 mẫu."],
        ],
        result: "Cần ít nhất <strong>4 flip-flop D</strong> (đây chính là cách mã BCD lưu một chữ số).",
        check: "Với 4 bit, 2⁴ = 16 ≥ 10 nên đủ; với 3 bit, 2³ = 8 &lt; 10 nên thiếu. Vậy 4 là số nhỏ nhất.",
        mistake: "Nhầm “dung lượng” với số mẫu: thanh ghi 4 bit có <em>dung lượng 4 bit</em> (4 flip-flop), còn số mẫu là 16. Đừng nói “thanh ghi 16 flip-flop” khi muốn nói “16 mẫu”.",
      }),
      tryCard("Một thanh ghi lưu một chữ cái in hoa A–Z (26 chữ cái). Cần ít nhất bao nhiêu flip-flop?", "5 flip-flop: 2⁴ = 16 &lt; 26 nhưng 2⁵ = " + 2 ** 5 + " ≥ 26."),
      p("<strong>Tóm ý:</strong> thanh ghi n bit = n flip-flop D chung CK; dung lượng n bit; có 2<sup>n</sup> mẫu bit."),
    ),
  );

  // ===== 4. Thanh ghi dịch =====
  const vd2Steps3 = VD2_STEPS.slice(0, 3);
  const vd2Hist3 = VD2_HIST.slice(0, 4);
  const vd2Rows = [["đầu", "–", ...VD2_HIST[0]]];
  vd2Steps3.forEach((s, i) => vd2Rows.push([`CK${i + 1}`, s.io.ser, ...VD2_HIST[i + 1]]));
  const vd2After4 = bits(VD2_HIST[4]);
  // Example 3: why every stage must use the OLD value of the stage before it.
  const vd3Before = [1, 0, 1];
  const vd3Right = nextState(vd3Before, "right", { ser: 1 });
  // A wrong, "one stage after another" model: each stage copies the NEW value of its left neighbour.
  const vd3Wrong = vd3Before.reduce((acc, _, i) => (acc.push(i === 0 ? 1 : acc[i - 1]), acc), []);

  container.appendChild(
    section(
      "Thanh ghi dịch: bit di chuyển cùng lúc",
      p("<strong>Thanh ghi dịch (shift register)</strong> là thanh ghi mà <strong>Q của flip-flop đứng trước nối vào D của flip-flop đứng sau</strong>. Flip-flop đầu tiên (FF0, ngõ ra Q₀) nhận bit từ bên ngoài qua ngõ vào nối tiếp, tạm ký hiệu <strong>D<sub>in</sub></strong>."),
      el("div", { class: "card mono", style: { padding: "14px", textAlign: "center", overflowX: "auto", whiteSpace: "nowrap" } }, [
        el("span", { html: "D<sub>in</sub> → [D FF0 Q] → [D FF1 Q] → [D FF2 Q] → ra" }),
        el("div", { class: "small text-3", style: { marginTop: "6px" }, html: "Q₀ nối D của FF1, Q₁ nối D của FF2. Cả ba FF dùng chung CK." }),
      ]),
      p("<strong>Dòng tín hiệu qua mạch:</strong> ngay trước cạnh lên, mỗi flip-flop đang giữ một bit và D của nó đang “nhìn thấy” bit của người đứng trước. Khi cạnh lên đến, mỗi flip-flop chụp cái D đang thấy. Kết quả: mọi bit dịch sang phải <strong>đúng một vị trí</strong>, bit ở Q cuối bị đẩy ra, và D<sub>in</sub> thành bit mới ở Q₀."),
      el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
        el("strong", { text: "Quy ước đọc bảng trong cả chương: " }),
        el("span", { html: "FF0 là flip-flop gần ngõ vào nhất. Ta luôn viết trạng thái theo thứ tự sơ đồ <strong>Q₀Q₁Q₂…</strong> (trái sang phải) và luôn ghi nhãn, ví dụ “Q₀Q₁Q₂ = 110”. Như vậy bạn <em>thấy</em> bit đi từ trái sang phải trong bảng. “Sau xung CK thứ k” nghĩa là trạng thái ngay sau cạnh lên thứ k." }),
      ]),
      exampleCard("Ví dụ minh hoạ 3: nạp chuỗi 1, 1, 0 vào thanh ghi dịch 3 bit", {
        given: "Thanh ghi dịch 3 bit, dịch phải, ban đầu Q₀Q₁Q₂ = 000. D<sub>in</sub> tại CK1, CK2, CK3 lần lượt là 1, 1, 0. Lập bảng trạng thái.",
        steps: [
          ["CK1: Q₀ ← D<sub>in</sub> = 1; Q₁ ← Q₀ cũ = 0; Q₂ ← Q₁ cũ = 0. Kết quả " + bits(VD2_HIST[1]) + ".", "Mỗi flip-flop chép D của nó, và D của FF1, FF2 chính là Q của tầng trước (giá trị trước cạnh)."],
          ["CK2: Q₀ ← 1; Q₁ ← Q₀ cũ = 1; Q₂ ← Q₁ cũ = 0. Kết quả " + bits(VD2_HIST[2]) + ".", "Bit 1 đầu tiên đã dịch từ Q₀ sang Q₁, còn Q₀ nhận bit 1 mới."],
          ["CK3: Q₀ ← 0; Q₁ ← Q₀ cũ = 1; Q₂ ← Q₁ cũ = 1; Q₂ cũ (0) bị đẩy ra ngoài. Kết quả " + bits(VD2_HIST[3]) + ".", "Vẫn là quy tắc cũ. Lúc này cả ba bit đã vào, bit gửi trước (1 ở CK1) nằm xa nhất, ở Q₂."],
        ],
        result: "Sau CK1, CK2, CK3, trạng thái Q₀Q₁Q₂ lần lượt là " + [1, 2, 3].map((k) => bits(VD2_HIST[k])).join(", ") + " (xem bảng và giản đồ bên dưới).",
        check: "Đọc ngược từ Q₂ về Q₀ ta được 1, 1, 0 đúng thứ tự gửi vào D<sub>in</sub> (bit gửi trước nằm ở Q cuối). Đếm số bit: vẫn 3 bit, không mất, không thừa.",
        mistake: "Viết CK1 ra “111” vì cho rằng bit 1 ‘chạy’ qua hết ba tầng ngay. Mỗi xung chỉ dịch <strong>một</strong> vị trí.",
      }),
      el("h3", { text: "Bảng trạng thái và giản đồ thời gian của ví dụ 3" }),
      p("<strong>Bảng trạng thái</strong> liệt kê trạng thái của thanh ghi sau từng xung. Hàng “đầu” là trạng thái trước xung đầu tiên."),
      tableCard(["Sau xung", "D<sub>in</sub>", "Q₀", "Q₁", "Q₂"], vd2Rows),
      p("<strong>Giản đồ thời gian</strong>: mỗi cột là một chu kỳ CK, mũi tên ở giữa cột là cạnh lên. D<sub>in</sub> được đọc tại cạnh; Q đổi ngay <em>sau</em> cạnh. Hãy nhìn bit 1 đầu tiên “đi cầu thang” từ Q₀ sang Q₁ sang Q₂."),
      timingDiagram({
        signals: toTimingSignals(vd2Hist3, vd2Steps3, { q: ["Q₀", "Q₁", "Q₂"], inputs: [{ name: "D_in", key: "ser" }] }),
        steps: 3,
        mode: "period",
        edge: "rising",
        labels: ["1", "2", "3"],
        showValues: true,
        width: 560,
      }),
      tryCard("Từ trạng thái Q₀Q₁Q₂ = " + bits(VD2_HIST[3]) + " ở trên, cấp thêm xung CK4 với D<sub>in</sub> = 1. Q₀Q₁Q₂ bằng bao nhiêu?", bits(VD2_HIST[4]) + ". Q₀ ← 1; Q₁ ← Q₀ cũ = 0; Q₂ ← Q₁ cũ = 1."),
      p("<strong>Tóm ý:</strong> mỗi xung CK, bit mới vào Q₀, mọi bit khác tiến một ô, bit cuối rơi ra. Sau n xung, bit gửi đầu tiên vừa tới Q cuối."),

      el("h3", { text: "Lỗi hay gặp: các bit dịch “lần lượt từng tầng một”" }),
      p("Nhiều bạn hình dung bit mới chạy vào Q₀, rồi Q₀ mới chạy sang Q₁, rồi mới tới Q₂ như dòng nước chảy qua ống, tất cả trong một xung. <strong>Sai.</strong> Cả ba flip-flop chụp D của mình <strong>cùng một lúc</strong>, và D đó là giá trị <em>cũ</em> của tầng đứng trước. Ví dụ dưới đây cho thấy hai cách hiểu cho hai kết quả khác nhau."),
      exampleCard("Ví dụ minh hoạ 4: giá trị cũ hay giá trị mới?", {
        given: "Thanh ghi dịch 3 bit đang ở Q₀Q₁Q₂ = " + bits(vd3Before) + ", D<sub>in</sub> = 1. Tìm trạng thái sau một cạnh lên, theo cách đúng và theo cách hiểu sai (“tầng sau chép giá trị <em>mới</em> của tầng trước”).",
        steps: [
          ["Cách đúng: D của FF0, FF1, FF2 trước cạnh là D<sub>in</sub> = 1, Q₀ = " + vd3Before[0] + ", Q₁ = " + vd3Before[1] + ".", "Trước cạnh, mọi D đều đang ổn định với giá trị cũ của tầng đứng trước."],
          ["Tại cạnh, cả ba chụp cùng lúc: Q₀ = 1, Q₁ = " + vd3Before[0] + ", Q₂ = " + vd3Before[1] + ". Kết quả " + bits(vd3Right) + ".", "Chụp cùng lúc nên không tầng nào kịp thấy giá trị mới của tầng trước."],
          ["Cách hiểu sai: Q₀ = 1; Q₁ lấy Q₀ <em>mới</em> = 1; Q₂ lấy Q₁ <em>mới</em> = 1. Kết quả " + bits(vd3Wrong) + ".", "Cách này như thể các tầng cập nhật lần lượt, bit 1 ở D<sub>in</sub> chạy xuyên cả hàng. Mạch thật không làm vậy."],
        ],
        result: "Đúng là <strong>" + bits(vd3Right) + "</strong>; cách hiểu sai cho " + bits(vd3Wrong) + ".",
        check: "Đếm số bit 1: trước có 2 bit 1, D<sub>in</sub> thêm 1 bit 1, bit cuối bị đẩy ra là Q₂ cũ = 1 ⇒ 2 + 1 − 1 = 2 bit 1, khớp " + bits(vd3Right) + ". Kết quả sai " + bits(vd3Wrong) + " có 3 bit 1, vô lý vì chỉ có thêm một bit vào.",
      }),
      el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "(1) nghĩ các flip-flop đổi trạng thái lần lượt (gợn sóng) thay vì đồng thời; (2) nghĩ D đổi giữa hai cạnh thì Q đổi theo; (3) nhầm dung lượng n bit với 2ⁿ giá trị. Cách tránh: luôn tính <em>cả hàng</em> trạng thái mới từ <em>cả hàng</em> trạng thái cũ, không cập nhật từng tầng." }),
      ]),
    ),
  );

  // ===== 5. Nối tiếp, song song và các kiểu di chuyển =====
  const q4 = [1, 0, 1, 1];
  const shiftOnce = nextState(q4, "right", { ser: 0 });
  const rotOnce = nextState(q4, "rotR");
  const rotAll = [];
  {
    let q = q4;
    for (let i = 0; i < 4; i++) {
      q = nextState(q, "rotR");
      rotAll.push(bits(q));
    }
  }

  container.appendChild(
    section(
      "Nối tiếp hay song song? Các kiểu di chuyển dữ liệu",
      p("Hai cách đưa một từ n bit vào hoặc ra khỏi thanh ghi:"),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("h3", { text: "Nối tiếp (serial)", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "<strong>Từng bit một</strong> trên <strong>một dây</strong>, mỗi xung CK một bit. Cần n xung cho n bit, nhưng chỉ tốn một dây." }),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("h3", { text: "Song song (parallel)", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "<strong>Tất cả các bit cùng lúc</strong>, mỗi bit <strong>một dây</strong>. Chỉ cần 1 xung nhưng tốn n dây." }),
        ]),
      ]),
      p("Vào và ra có thể chọn độc lập, nên có bốn tổ hợp. Tên viết tắt ghép từ bốn chữ: <strong>S</strong> = Serial (nối tiếp), <strong>P</strong> = Parallel (song song), <strong>I</strong> = In (vào), <strong>O</strong> = Out (ra)."),
      tableCard(
        ["Tên", "Đọc là", "Bit vào", "Bit ra", "Ý nghĩa"],
        [
          ["SISO", "Serial In – Serial Out", "từng bit, một dây", "từng bit, một dây", "bộ đệm/trễ: bit vào hôm nay, ra sau n xung"],
          ["SIPO", "Serial In – Parallel Out", "từng bit, một dây", "cùng lúc, n dây", "ghép chuỗi bit thành một từ"],
          ["PISO", "Parallel In – Serial Out", "cùng lúc, n dây", "từng bit, một dây", "tách một từ thành chuỗi bit"],
          ["PIPO", "Parallel In – Parallel Out", "cùng lúc, n dây", "cùng lúc, n dây", "thanh ghi thông thường (chỉ lưu)"],
        ],
        { wide: true },
      ),
      p("Ngoài ra còn hướng di chuyển. Hướng nói theo <strong>sơ đồ</strong>: <strong>dịch phải</strong> là bit đi Q₀ → Q₁ → Q₂ → …; <strong>dịch trái</strong> là bit đi ngược lại. Với <strong>phép xoay (rotate)</strong>, bit đẩy ra ở Q cuối được đưa <em>lại</em> vào Q₀ (xoay phải), hoặc ngược lại (xoay trái), nên <strong>không mất bit</strong>."),
      exampleCard("Ví dụ minh hoạ 5: dịch phải và xoay phải khác nhau ở đâu?", {
        given: "Thanh ghi 4 bit Q₀Q₁Q₂Q₃ = " + bits(q4) + ". (a) Dịch phải một xung với D<sub>in</sub> = 0. (b) Xoay phải một xung. (c) Xoay phải liên tiếp 4 xung.",
        steps: [
          ["(a) Q₀ ← D<sub>in</sub> = 0; Q₁ ← " + q4[0] + "; Q₂ ← " + q4[1] + "; Q₃ ← " + q4[2] + ". Kết quả " + bits(shiftOnce) + ".", "Dịch phải: mỗi tầng nhận giá trị cũ của tầng trước, Q₀ nhận D<sub>in</sub>. Bit Q₃ cũ (" + q4[3] + ") bị đẩy ra và mất."],
          ["(b) Q₀ ← Q₃ cũ = " + q4[3] + "; Q₁ ← " + q4[0] + "; Q₂ ← " + q4[1] + "; Q₃ ← " + q4[2] + ". Kết quả " + bits(rotOnce) + ".", "Xoay phải giống dịch phải, nhưng D<sub>in</sub> được nối vào chính Q₃. Bit sắp rơi ra quay về đầu hàng."],
          ["(c) Lặp (b) 4 lần: " + rotAll.join(" → ") + ".", "Mỗi bit đi qua đủ 4 vị trí, nên sau đúng n xung toàn bộ thanh ghi trở lại như cũ."],
        ],
        result: "(a) " + bits(shiftOnce) + " (mất bit 1 ở cuối). (b) " + bits(rotOnce) + ". (c) sau 4 lần xoay phải về " + rotAll[3] + ".",
        check: "Số bit 1: ban đầu có 3. Xoay giữ nguyên 3 (" + bits(rotOnce) + " có 3 bit 1) vì không mất bit; dịch phải với D<sub>in</sub> = 0 chỉ còn 2 (" + bits(shiftOnce) + " có 2 bit 1) vì đã mất một bit 1.",
        mistake: "Nghĩ rằng “dịch phải” và “xoay phải” là một. Chỉ xoay mới bảo toàn mọi bit; dịch thì bit ở đầu ra bị mất.",
      }),
      tryCard("Từ Q₀Q₁Q₂Q₃ = " + bits(q4) + ", <strong>xoay trái</strong> một xung (bit Q₀ quay về Q₃, các bit khác tiến về phía Q₀). Kết quả?", nextState(q4, "rotL").join("") + ". Q₀ ← Q₁ cũ = 0; Q₁ ← Q₂ cũ = 1; Q₂ ← Q₃ cũ = 1; Q₃ ← Q₀ cũ = 1."),
      exampleCard("Ví dụ minh hoạ 6: gọi tên đúng kiểu thanh ghi", {
        given: "Gọi tên (SISO, SIPO, PISO hay PIPO) cho ba tình huống: (a) bên nhận ghép 8 bit đến lần lượt từ một dây thành một byte rồi đưa cả byte lên 8 dây cho vi xử lý; (b) bên gửi lấy một byte từ 8 dây và đưa ra đường truyền một dây, mỗi xung một bit; (c) lưu tạm một byte từ 8 dây vào, rồi đưa ra lại 8 dây.",
        steps: [
          ["(a) Vào: từng bit trên một dây ⇒ <strong>S</strong>erial In. Ra: 8 dây cùng lúc ⇒ <strong>P</strong>arallel Out.", "Đọc tên theo phía vào trước, phía ra sau."],
          ["(b) Vào: 8 dây ⇒ Parallel In. Ra: một dây, từng bit ⇒ Serial Out.", "Ngược với (a)."],
          ["(c) Vào 8 dây ⇒ Parallel In. Ra 8 dây ⇒ Parallel Out.", "Cả hai phía đều song song."],
        ],
        result: "(a) SIPO · (b) PISO · (c) PIPO.",
        check: "SIPO và PISO là cặp ngược nhau (một mạch ghép bit, một mạch tách bit), đúng với hai đầu của một đường truyền nối tiếp. Trường hợp (c) không có chuyển động nối tiếp, chỉ lưu.",
      }),
      el("div", { class: "card card-soft-peach", style: { padding: "14px", marginTop: "12px" } }, [
        el("h3", { text: "Ví dụ thực tế: vi mạch thanh ghi dịch mở rộng chân đèn LED", style: { marginTop: 0 } }),
        el("ul", { style: { lineHeight: "1.8", margin: 0, paddingLeft: "20px" } }, [
          el("li", { html: "<strong>Thiết bị:</strong> vi điều khiển (ví dụ trên bo mạch Arduino) chỉ có ít chân, nhưng muốn điều khiển 8 đèn LED. Ta dùng vi mạch thanh ghi dịch SIPO 8 bit (ví dụ 74HC595) làm “bộ mở rộng chân”." }),
          el("li", { html: "<strong>Dùng ở đâu:</strong> vi điều khiển chỉ cần <strong>3 chân</strong>: 1 chân dữ liệu, 1 chân xung dịch (chính là CK của thanh ghi dịch) và 1 chân xung chốt (RCLK, hay ST_CP). Sau 8 xung dịch, 8 bit đã nằm trong thanh ghi dịch; khi có một xung ở chân chốt, 8 bit đó được chép sang thanh ghi chốt ngõ ra và 8 ngõ ra song song cùng điều khiển 8 đèn. Chân chốt giúp đèn <em>không nhấp nháy</em>: trong lúc bit còn đang dịch, các đèn vẫn giữ giá trị cũ, chỉ đổi một lần khi đã gửi đủ 8 bit." }),
          el("li", { html: "<strong>Nếu không có thanh ghi dịch:</strong> muốn điều khiển 8 đèn phải tốn 8 chân của vi điều khiển, một tài nguyên rất hạn chế. Với thanh ghi dịch, chỉ tốn 3 chân. Nối thêm vi mạch thứ hai (nối tiếp, dùng chung chân xung dịch và chân chốt) là có thêm 8 đèn mà vẫn chỉ dùng 3 chân; khi đó ta gửi 16 bit rồi chốt một lần." }),
          el("li", { html: "<strong>Hãy thử:</strong> ở phần minh họa kế tiếp, chọn kiểu <em>SIPO</em> (mô hình thu gọn 4 bit), gửi lần lượt 4 bit và xem 4 “đèn” sáng cùng lúc sau 4 xung. (Mô hình này thu gọn, chưa có thanh ghi chốt nên các “đèn” đổi ngay sau mỗi xung dịch; vi mạch thật như 74HC595 có thêm chân chốt để đèn chỉ đổi khi đã gửi đủ bit.)" }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> nối tiếp = ít dây, nhiều xung; song song = nhiều dây, ít xung. Bốn tên SISO, SIPO, PISO, PIPO chỉ ghép cách vào và cách ra; thêm hướng dịch và phép xoay là đủ mô tả mọi thanh ghi dịch."),
    ),
  );

  // ===== 6. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác",
      el("h3", { text: "A. Một flip-flop D" }),
      p("<strong>Cách dùng:</strong> (1) bật/tắt D; (2) <em>đoán</em> Q sẽ ra sao khi bấm xung CK; (3) bấm nút clock và đối chiếu. Thử đổi D nhiều lần <em>mà không bấm</em> xung: Q có đổi không?"),
      ffPlayground({ type: "D", edge: "rising" }),
      p("<strong>Tóm ý:</strong> Q chỉ đổi ngay sau cạnh lên, và chép D tại thời điểm đó."),

      el("h3", { text: "B. Các kiểu di chuyển bit (mô hình hộp)" }),
      p("Chọn một kiểu ở hàng nút đầu tiên. Với mỗi kiểu, <strong>trước khi bấm “Xung CK”</strong>, hãy đoán trạng thái kế tiếp của 4 ô. Ô vừa đổi sẽ được tô sáng trong chốc lát."),
      shiftRegisterWidget({ mode: "boxes", kind: "siso", n: 4 }),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Gợi ý thí nghiệm: " }),
        el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px", margin: "4px 0 0" } }, [
          el("li", { html: "SISO: gửi 1, 0, 1, 1. Sau 4 xung chuỗi nằm ở đâu? Sau bao nhiêu xung nữa bit 1 đầu tiên ra khỏi Q₃?" }),
          el("li", { html: "PISO và PIPO: bật vài ô D rồi bấm xung. Có phải tất cả bit vào cùng một lúc không?" }),
          el("li", { html: "Xoay phải: bấm liên tiếp 4 xung rồi kiểm tra có về trạng thái ban đầu không." }),
        ]),
      ]),

      el("h3", { text: "C. Thanh ghi dịch 3 bit bằng flip-flop thật (kiểm tra ví dụ 3)" }),
      p("Sơ đồ bên dưới vẽ đúng ba flip-flop D chung CK, Q của tầng trước nối D của tầng sau. <strong>Cách dùng:</strong> (1) đặt công tắc ngõ vào nối tiếp SER (chính là D<sub>in</sub>); (2) bấm các nút “Q = ?” để nhập dự đoán 0 hoặc 1 cho trạng thái sau xung; (3) bấm “Xung CK ↑”, mạch báo bit nào đúng, bit nào sai. Hãy gửi lần lượt 1, 1, 0 (đổi SER trước mỗi xung) để tái hiện ví dụ 3, rồi xem bảng trạng thái và giản đồ thời gian bên dưới."),
      shiftRegisterWidget({ mode: "siso", n: 3, predict: true }),
      p("<strong>Tóm ý:</strong> sơ đồ thật chỉ gồm các flip-flop D và dây nối Q → D. Mọi “phép dịch” chỉ là hệ quả của cách đi dây và việc cả hàng cùng nhận một CK."),
    ),
  );

  // ===== 7. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("register-basics", [
      {
        prompt: "Một thanh ghi 8 bit cần bao nhiêu flip-flop D?",
        options: [{ label: "3" }, { label: "8" }, { label: "16" }, { label: "256" }],
        answer: 1,
        hint: "Mỗi flip-flop D lưu được bao nhiêu bit?",
        explanation: "Mỗi flip-flop lưu 1 bit, nên n bit cần n flip-flop: 8 bit cần 8 flip-flop. Con số 256 là số mẫu bit khác nhau (2⁸), không phải số flip-flop.",
      },
      {
        prompt: "Thanh ghi dịch 3 bit đang ở Q₀Q₁Q₂ = 110, D<sub>in</sub> = 0. Sau một cạnh lên của CK (dịch phải), Q₀Q₁Q₂ bằng bao nhiêu?",
        options: [{ label: "110" }, { label: "100" }, { label: "011" }, { label: "001" }],
        answer: 2,
        hint: "Mỗi flip-flop nhận giá trị <em>cũ</em> của flip-flop đứng bên trái nó; Q₀ nhận D<sub>in</sub>.",
        explanation: "Q₀ ← D<sub>in</sub> = 0; Q₁ ← Q₀ cũ = 1; Q₂ ← Q₁ cũ = 1. Kết quả " + bits(nextState([1, 1, 0], "right", { ser: 0 })) + ". Đáp án 001 sai vì dịch hai ô thay vì một.",
      },
      {
        prompt: "“Vào song song – ra nối tiếp” (PISO) có nghĩa là gì?",
        options: [
          { label: "Nạp tất cả bit cùng lúc, đưa ra từng bit một" },
          { label: "Nạp từng bit một, đưa ra tất cả cùng lúc" },
          { label: "Nạp và đưa ra từng bit một" },
          { label: "Nạp và đưa ra tất cả cùng lúc" },
        ],
        answer: 0,
        hint: "Đọc tên theo thứ tự: phía vào trước, phía ra sau.",
        explanation: "“Song song” = nhiều dây, tất cả bit cùng lúc; “nối tiếp” = một dây, lần lượt từng bit. PISO: vào song song, ra nối tiếp. Phương án thứ hai là SIPO.",
      },
      {
        prompt: "Phép “xoay phải” khác “dịch phải” ở điểm nào?",
        options: [
          { label: "Xoay chạy nhanh hơn" },
          { label: "Bit ra ở Q cuối được đưa lại vào Q₀ nên không mất bit" },
          { label: "Xoay không cần xung CK" },
          { label: "Không có khác biệt" },
        ],
        answer: 1,
        hint: "Khi dịch, bit ở Q cuối đi đâu? Khi xoay thì sao?",
        explanation: "Dịch phải đẩy bit ở Q cuối ra ngoài, bit đó mất. Xoay phải nối Q cuối về ngõ vào Q₀ nên bit quay vòng, toàn bộ bit được giữ. Cả hai đều dùng CK như nhau.",
      },
    ]),
  );

  // ===== 8. Bài tập =====
  const ex2Hist = simulate([0, 0, 0, 0], [1, 0, 0, 1].map((ser) => ({ mode: "right", io: { ser } })));
  const ex3Hist = simulate([0, 0, 0], [1, 1, 1].map((ser) => ({ mode: "right", io: { ser } })));
  const ex5Q = rotAll[1];
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Hãy tự làm trước, mở gợi ý khi cần, và chỉ mở đáp án để kiểm tra."),
      exercise(
        "Bài 1 (dễ): đếm flip-flop",
        "Một thanh ghi có thể lưu được 2<sup>16</sup> mẫu bit khác nhau. Nó gồm bao nhiêu flip-flop?",
        ["Thanh ghi n bit lưu được bao nhiêu mẫu? Đối chiếu với 2<sup>16</sup>."],
        "<strong>16 flip-flop.</strong> Thanh ghi n bit có 2<sup>n</sup> mẫu, nên 2<sup>n</sup> = 2<sup>16</sup> cho n = 16. (Sai lầm hay gặp: chọn 65 536, đó là số mẫu 2<sup>16</sup> = " + 2 ** 16 + ", không phải số flip-flop.)",
      ),
      exercise(
        "Bài 2 (dễ): lập bảng trạng thái",
        "Thanh ghi dịch 4 bit, dịch phải, ban đầu Q₀Q₁Q₂Q₃ = 0000. D<sub>in</sub> tại CK1…CK4 lần lượt là 1, 0, 0, 1. Lập bảng trạng thái (ghi theo thứ tự Q₀Q₁Q₂Q₃).",
        ["Mỗi xung: Q₀ nhận D<sub>in</sub>, các Q còn lại nhận Q của tầng bên trái (giá trị cũ).", "Bắt đầu: sau CK1, Q₀ = 1 và ba bit còn lại vẫn là bit cũ dịch sang."],
        "Sau CK1…CK4: <strong>" + [1, 2, 3, 4].map((k) => bits(ex2Hist[k])).join(", ") + "</strong>.<br>Ví dụ CK4: Q₀ ← 1; Q₁ ← Q₀ cũ = " + ex2Hist[3][0] + "; Q₂ ← Q₁ cũ = " + ex2Hist[3][1] + "; Q₃ ← Q₂ cũ = " + ex2Hist[3][2] + ". Bit 1 đầu tiên đã đi từ Q₀ ở CK1 tới Q₃ ở CK4.",
      ),
      exercise(
        "Bài 3 (vừa): làm đầy bằng số 1",
        "Với thanh ghi dịch 3 bit ở ví dụ 3, nếu giữ D<sub>in</sub> = 1 cố định, sau bao nhiêu xung thì mọi Q đều bằng 1? Giả sử bắt đầu từ Q₀Q₁Q₂ = 000.",
        ["Mỗi xung chỉ có một bit mới vào (ở Q₀). Cần bao nhiêu bit mới để lấp đầy 3 ô?", "Viết bảng từng xung rồi đếm."],
        "<strong>3 xung.</strong> Trạng thái Q₀Q₁Q₂ sau CK1…CK3: " + [1, 2, 3].map((k) => bits(ex3Hist[k])).join(", ") + ". Mỗi xung chỉ thêm đúng một bit 1, nên thanh ghi n bit cần n xung để đầy (không phải 1 xung).",
      ),
      exercise(
        "Bài 4 (vừa): xoay phải nhiều lần",
        "Thanh ghi 4 bit Q₀Q₁Q₂Q₃ = " + bits(q4) + ". Xoay phải 2 xung thì được gì? Cần ít nhất bao nhiêu xung xoay phải để thanh ghi trở về đúng trạng thái ban đầu?",
        ["Mỗi lần xoay phải, Q₃ cũ chuyển về Q₀, các bit khác tiến một ô.", "Mỗi bit đi qua bao nhiêu ô thì quay về vị trí cũ?"],
        "Sau 2 xung: <strong>" + ex5Q + "</strong> (qua " + rotAll.slice(0, 2).join(" rồi ") + "). Về trạng thái ban đầu sau <strong>4 xung</strong> (" + rotAll.join(" → ") + "). Lưu ý: với một mẫu đặc biệt như 0000 hay 1111 thì không đổi ngay từ đầu, nhưng với mẫu tổng quát cần n xung.",
      ),
      exercise(
        "Bài 5 (giải thích bằng lời): vì sao phải là flip-flop?",
        "Vì sao thanh ghi dịch phải dùng <strong>flip-flop</strong> (đổi trạng thái tại cạnh) mà không dùng <strong>mạch chốt D</strong> (latch, trong suốt suốt lúc CK ở mức cho phép)? Hãy giải thích bằng lời của bạn.",
        [
          "Khi CK ở mức cho phép, mạch chốt D cho dữ liệu chạy thẳng từ D ra Q. Nếu Q của tầng trước nối D của tầng sau thì sao?",
          "Nếu cả hàng đều “trong suốt” cùng lúc, bit ở ngõ vào D<sub>in</sub> đi được tới đâu trong một lần CK ở mức cho phép?",
        ],
        "Với mạch chốt, trong lúc CK ở mức cho phép, mọi tầng đều trong suốt, nên dữ liệu <strong>xuyên qua nhiều tầng một lúc</strong> (chạy suốt cả hàng) và bit không dịch đúng một vị trí mỗi xung. Flip-flop chỉ lấy mẫu tại <strong>cạnh</strong> của CK, nên mỗi tầng chép giá trị <strong>cũ</strong> của tầng trước và mỗi xung dịch đúng một bước.",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Flip-flop D là phần tử nhớ 1 bit: chỉ chụp D tại cạnh lên của CK. <strong>Thanh ghi n bit</strong> = n flip-flop D dùng chung CK, có 2<sup>n</sup> mẫu bit.",
        "<strong>Thanh ghi dịch</strong>: Q của tầng trước nối D của tầng sau; mỗi cạnh CK, <strong>mọi bit dịch một vị trí cùng lúc</strong>, mỗi tầng nhận giá trị cũ của tầng trước.",
        "<strong>Nối tiếp</strong> = từng bit trên một dây; <strong>song song</strong> = mọi bit cùng lúc, mỗi bit một dây. Có bốn loại SISO, SIPO, PISO, PIPO.",
        "Thêm hai ý: dịch phải/dịch trái (theo hướng trên sơ đồ) và <strong>xoay</strong> (bit ra quay lại đầu kia nên không mất bit). Ví dụ thực tế: vi mạch SIPO mở rộng chân đèn LED.",
        "Bài kế tiếp (bài 67): <strong>thanh ghi dịch SISO</strong>, đưa vào một chuỗi 4 bit rồi lấy ra, quan sát độ trễ n xung.",
      ]),
    ),
  );
}

// ============================================================================
// Static pieces
// ============================================================================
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

// "Tự thử" card: the learner predicts first, then opens the answer.
function tryCard(question, answer) {
  return el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
    el("strong", { text: "Tự thử: " }),
    el("span", { html: question }),
    el("details", { style: { marginTop: "6px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án (dự đoán trước khi mở)" }),
      el("div", { class: "small", style: { paddingTop: "6px" }, html: answer }),
    ]),
  ]);
}

// Simple table. rows = array of arrays (numbers/strings/html).
function tableCard(head, rows, { wide = false } = {}) {
  return el("div", { style: { overflowX: "auto", margin: "8px 0" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: wide ? "100%" : "auto", minWidth: "240px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c, i) => {
        const isBit = !wide && i > 0 && (c === 0 || c === 1);
        return el("td", {
          class: wide ? "" : "mono",
          style: { textAlign: "center", background: isBit ? (c === 1 ? COLORS.logic1Bg : COLORS.logic0Bg) : "" },
          html: String(c),
        });
      })))),
    ]),
  ]);
}
