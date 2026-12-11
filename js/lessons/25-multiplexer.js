// Lesson 25: Mạch đa hợp (Multiplexer – MUX).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, splitView, resetSectionCounter } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { muxWidget, sub } from "../utils/mux.js";

const ov = (t) => `<span style="text-decoration:overline">${t}</span>`;

export default {
  id: "multiplexer",
  order: 25,
  title: "Mạch đa hợp (Multiplexer)",
  subtitle: "Bộ chọn kênh dữ liệu: nhiều ngõ vào, một ngõ ra, chọn bằng các đường địa chỉ.",
  objective:
    "Hiểu khái niệm mạch đa hợp (MUX) như một “công tắc chọn kênh”; lập bảng chân trị và biểu thức cho MUX 2→1 và 4→1; biết quan hệ giữa số đường chọn và số kênh (2ⁿ); và nhận ra các ứng dụng tiêu biểu như định tuyến dữ liệu, đổi song song sang nối tiếp, và dùng MUX để hiện thực hàm logic.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Khái niệm =====
  container.appendChild(
    section(
      "Mạch đa hợp là gì?",
      p(
        "Hãy tưởng tượng một <strong>công tắc xoay</strong> nối nhiều dây tín hiệu vào <em>cùng một</em> đầu ra: xoay núm tới vị trí nào thì dây đó được nối thông, các dây còn lại bị ngắt. <strong>Mạch đa hợp (Multiplexer, viết tắt MUX)</strong> chính là phiên bản điện tử của công tắc đó.",
      ),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Ý tưởng cốt lõi: " }),
        el("span", { html: "MUX có <strong>nhiều ngõ vào dữ liệu</strong> nhưng chỉ <strong>một ngõ ra</strong>. Một nhóm <strong>đường chọn (select)</strong> quyết định ngõ vào nào được “nối thông” tới ngõ ra. Vì vậy MUX còn gọi là <em>bộ chọn dữ liệu (data selector)</em>." }),
      ]),
      p(
        "Quan hệ quan trọng: nếu có <strong>n đường chọn</strong> thì điều khiển được <strong>2ⁿ kênh dữ liệu</strong>. Ví dụ 1 đường chọn → 2 kênh (MUX 2→1); 2 đường chọn → 4 kênh (MUX 4→1); 3 đường chọn → 8 kênh (MUX 8→1).",
      ),
      p("Ứng dụng: dồn nhiều nguồn dữ liệu vào một đường truyền chung, chuyển dữ liệu song song thành nối tiếp, chọn nguồn tín hiệu cho CPU/ALU, và thậm chí hiện thực một hàm logic bất kỳ chỉ bằng một MUX."),
    ),
  );

  // ===== 2. MUX 2->1 =====
  container.appendChild(
    section(
      "Mạch đa hợp 2 kênh ngõ vào (MUX 2→1)",
      p(
        "<strong>Bài toán:</strong> hai kênh dữ liệu D₀ và D₁, một đường chọn S, một ngõ ra Y. Khi <span class='mono'>S = 0</span> thì Y lấy theo D₀; khi <span class='mono'>S = 1</span> thì Y lấy theo D₁.",
      ),
      p("<strong>Bảng chức năng</strong> (mô tả gọn theo đường chọn):"),
      muxSelectTable(2),
      p(
        "Bảng này gọn vì ta để D₀, D₁ ở dạng biến. Nếu viết <em>bảng chân trị đầy đủ</em> với cả ba ngõ vào D₀, D₁, S thì có 2³ = 8 hàng — nhưng cách viết gọn ở trên đủ để hiểu hành vi.",
      ),
      p("<strong>Biểu thức:</strong> ngõ ra là tổng của hai số hạng, mỗi số hạng “mở cổng” cho đúng một kênh:"),
      el("div", { class: "card mono", style: { padding: "14px", textAlign: "center", fontSize: "17px" } }, [
        el("div", { html: "Y = " + ov("S") + " · D₀ + S · D₁" }),
      ]),
      p("<strong>Cấu trúc cổng:</strong> 1 cổng NOT (tạo " + ov("S") + "), 2 cổng AND 2 ngõ vào, 1 cổng OR 2 ngõ vào. Mỗi cổng AND là một “cổng mở” do đường chọn điều khiển:"),
      andTermsGrid([
        { term: ov("S") + " · D₀", note: "Khi S = 0 ⇒ " + ov("S") + " = 1 ⇒ cho D₀ đi qua" },
        { term: "S · D₁", note: "Khi S = 1 ⇒ cho D₁ đi qua" },
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Vì sao chỉ một kênh “lọt” qua? " }),
        el("span", { html: "Hai số hạng " + ov("S") + " và S không bao giờ cùng bằng 1. Tại mỗi thời điểm đúng một cổng AND được mở, cổng kia bị khoá (cho ra 0), nên OR chỉ nhận đúng giá trị của kênh được chọn." }),
      ]),
      p("<strong>Thử nghiệm:</strong> bấm để đổi D₀, D₁ và bấm S để chuyển kênh. Quan sát Y bám theo kênh đang được chọn."),
      muxWidget(2),
    ),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 1: MUX 2→1 chọn kênh", {
      given: "D₀ = 1, D₁ = 0. Tính Y khi S = 0, rồi khi S = 1, bằng công thức Y = " + ov("S") + "·D₀ + S·D₁.",
      steps: [
        ["S = 0 ⇒ " + ov("S") + " = 1. Số hạng 1: " + ov("S") + "·D₀ = 1·1 = 1. Số hạng 2: S·D₁ = 0·0 = 0.", "Thay trực tiếp vào hai cổng AND: cổng có " + ov("S") + " = 1 được “mở”, cổng có S = 0 bị khoá."],
        ["Y = 1 + 0 = 1.", "Cổng OR chỉ gom hai số hạng; số hạng bị khoá luôn bằng 0 nên không ảnh hưởng kết quả."],
        ["S = 1 ⇒ " + ov("S") + " = 0. Số hạng 1: 0·1 = 0. Số hạng 2: 1·0 = 0. Y = 0 + 0 = 0.", "Lúc này cổng của D₀ bị khoá, cổng của D₁ mở và cho ra đúng D₁ = 0."],
      ],
      result: "S = 0 ⇒ Y = 1 (= D₀); S = 1 ⇒ Y = 0 (= D₁).",
      check: "Đối chiếu bảng chức năng: S = 0 chọn D₀ = 1, S = 1 chọn D₁ = 0. Khớp với hai kết quả trên (thử cả hai giá trị của S đều khớp bảng).",
      mistake: "Cho S = 1 mà đọc Y = D₀ = 1 là sai: khi S = 1 thì " + ov("S") + " = 0 nên số hạng chứa D₀ bị khoá.",
    }),
  );

  // ===== 3. MUX 4->1 =====
  container.appendChild(
    section(
      "Mạch đa hợp 4 kênh ngõ vào (MUX 4→1)",
      p(
        "Thêm một đường chọn nữa, ta điều khiển được 4 kênh. <strong>MUX 4→1</strong> có 4 ngõ vào dữ liệu D₀…D₃, <strong>hai đường chọn S₁S₀</strong>, và một ngõ ra Y. Mã nhị phân S₁S₀ chỉ ra số thứ tự của kênh được nối thông.",
      ),
      p("<strong>Bảng chức năng:</strong>"),
      muxSelectTable(4),
      p("<strong>Biểu thức</strong> — bốn số hạng, mỗi số hạng là một <em>minterm của hai đường chọn</em> nhân với kênh tương ứng:"),
      el("div", { class: "card mono", style: { padding: "14px", textAlign: "center", lineHeight: "2.0", fontSize: "15px" } }, [
        el("div", { html: "Y = " + ov("S₁") + ov("S₀") + " · D₀ + " + ov("S₁") + "S₀ · D₁ + S₁" + ov("S₀") + " · D₂ + S₁S₀ · D₃" }),
      ]),
      p("So sánh với <strong>bài giải mã (decoder)</strong>: bốn tổ hợp " + ov("S₁") + ov("S₀") + ", " + ov("S₁") + "S₀, S₁" + ov("S₀") + ", S₁S₀ chính là 4 ngõ ra của một decoder 2→4. Vì vậy có thể coi MUX 4→1 = một decoder 2→4 (chọn kênh) + 4 cổng AND + 1 cổng OR (gom lại)."),
      p("<strong>Thử nghiệm:</strong> bấm D₀…D₃ để đặt dữ liệu, bấm S₁/S₀ để đổi mã chọn kênh."),
      muxWidget(4),
    ),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 2: MUX 4→1 với S₁S₀ = 01", {
      given: "D₀ = 0, D₁ = 1, D₂ = 0, D₃ = 0 và S₁S₀ = 01. Tìm Y.",
      steps: [
        ["Đổi mã chọn sang số thứ tự kênh: S₁S₀ = 01₂ = 1.", "S₁ là bit cao, S₀ là bit thấp (bit 0 bên phải), nên 01₂ = 0·2 + 1·1 = 1."],
        ["Tính từng số hạng với S₁ = 0, S₀ = 1: " + ov("S₁") + ov("S₀") + "·D₀ = 0, " + ov("S₁") + "S₀·D₁ = 1·1·1 = 1, S₁" + ov("S₀") + "·D₂ = 0, S₁S₀·D₃ = 0.", "Với mỗi mã chọn chỉ đúng một minterm của S₁, S₀ bằng 1; các số hạng còn lại chứa thừa số 0."],
        ["Y = 0 + 1 + 0 + 0 = 1.", "OR của bốn số hạng: chỉ số hạng của kênh được chọn có thể khác 0."],
      ],
      result: "Y = D₁ = 1.",
      check: "Bảng chức năng: S₁S₀ = 01 chọn D₁, và D₁ = 1. Khớp. Thử cả 4 mã chọn đều khớp bảng.",
      mistake: "Đọc 01 thành “kênh số 2” (đảo thứ tự bit) sẽ cho Y = D₂ = 0, sai. Bit trái là S₁ (trọng số 2), bit phải là S₀ (trọng số 1).",
    }),
  );

  // ===== 4. Tổng quát hoá + Enable =====
  container.appendChild(
    section(
      "Tổng quát hoá và ngõ cho phép (Enable)",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-sky" }, [
          el("h3", { text: "MUX 2ⁿ → 1", style: { marginTop: 0 } }),
          el("p", { html: "Với <strong>n</strong> đường chọn ta có <strong>2ⁿ</strong> kênh. Tổng quát:" }),
          el("div", { class: "mono", style: { textAlign: "center", margin: "8px 0" }, html: "Y = Σ (minterm của các đường chọn) · D<sub>k</sub>" }),
          el("ul", { class: "small", style: { lineHeight: "1.7" } }, [
            el("li", { html: "1 đường chọn → 2 kênh" }),
            el("li", { html: "2 đường chọn → 4 kênh" }),
            el("li", { html: "3 đường chọn → 8 kênh" }),
            el("li", { html: "4 đường chọn → 16 kênh" }),
          ]),
        ]),
        el("div", { class: "card card-soft-mint" }, [
          el("h3", { text: "Ngõ cho phép E", style: { marginTop: 0 } }),
          el("p", { html: "Nhiều IC MUX có thêm <strong>ngõ cho phép E (Enable)</strong>. Khi E không tích cực, ngõ ra Y bị ép về một mức cố định (thường là 0) bất chấp dữ liệu và đường chọn." }),
          el("p", { class: "small", html: "Biểu thức khi có Enable (active-high): <span class='mono'>Y = E · (" + ov("S") + "·D₀ + S·D₁ + …)</span>." }),
          el("p", { class: "small", html: "Enable giúp <em>ghép nhiều MUX</em> thành MUX lớn hơn — chủ đề của bài “Ghép mạch đa hợp & giải đa hợp”." }),
        ]),
      ]),
    ),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 3: Enable ép ngõ ra về 0", {
      given: "MUX 2→1 có Enable (active-high), D₀ = 0, D₁ = 1, S = 1. Tính Y khi E = 0 và khi E = 1.",
      steps: [
        ["Phần trong ngoặc: " + ov("S") + "·D₀ + S·D₁ = 0·0 + 1·1 = 1.", "Đây là ngõ ra của MUX khi chưa xét Enable: S = 1 chọn D₁ = 1."],
        ["E = 0: Y = E · 1 = 0·1 = 0.", "AND với 0 luôn cho 0, nên dữ liệu và đường chọn bị bỏ qua."],
        ["E = 1: Y = 1·1 = 1.", "AND với 1 giữ nguyên giá trị, MUX hoạt động bình thường."],
      ],
      result: "E = 0 ⇒ Y = 0; E = 1 ⇒ Y = 1 (= D₁).",
      check: "Với E = 0, đổi S hoặc D₁ thì Y vẫn bằng 0 (Y = 0·bất kỳ = 0): đúng ý nghĩa “bất chấp dữ liệu và đường chọn”.",
      mistake: "Thấy Y = 0 khi E = 0 rồi kết luận D₁ = 0 là sai: ngõ ra bị ép, không phản ánh dữ liệu.",
    }),
  );

  // ===== 5. Ứng dụng =====
  container.appendChild(
    section(
      "Ứng dụng tiêu biểu",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-butter" }, [
          el("h3", { text: "Định tuyến / dồn kênh dữ liệu", style: { marginTop: 0 } }),
          el("p", { html: "Nhiều nguồn dữ liệu dùng chung một đường truyền: tại mỗi thời điểm, đường chọn quyết định nguồn nào được gửi đi. Đây là nền tảng của <em>dồn kênh theo thời gian (TDM)</em>." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "Song song → nối tiếp", style: { marginTop: 0 } }),
          el("p", { html: "Đặt n bit song song vào các kênh D₀…D₃, rồi cho mã chọn S chạy lần lượt 00→01→10→11; ngõ ra Y lần lượt xuất từng bit — biến dữ liệu song song thành chuỗi nối tiếp." }),
        ]),
        el("div", { class: "card card-soft-lavender" }, [
          el("h3", { text: "Hiện thực hàm logic", style: { marginTop: 0 } }),
          el("p", { html: "Một MUX 2ⁿ→1 có thể tạo <em>bất kỳ</em> hàm n biến: đưa các biến vào đường chọn, đặt mỗi kênh D<sub>k</sub> bằng giá trị mong muốn (0 hoặc 1) của hàm tại tổ hợp k." }),
        ]),
        el("div", { class: "card card-soft-sky" }, [
          el("h3", { text: "Vi mạch thực tế", style: { marginTop: 0 } }),
          el("p", { html: "<strong>74LS151</strong>: MUX 8→1 (3 đường chọn, có Enable, 2 ngõ ra Y và " + ov("Y") + "). <strong>74LS153</strong>: hai MUX 4→1 dùng chung đường chọn. <strong>74LS157</strong>: bốn MUX 2→1." }),
        ]),
      ]),
    ),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 4: Đổi song song sang nối tiếp bằng MUX 4→1", {
      given: "Dữ liệu song song 1011₂ (bit 3 … bit 0 = 1, 0, 1, 1). Nối bit 0 vào D₀, bit 1 vào D₁, bit 2 vào D₂, bit 3 vào D₃. Cho S₁S₀ chạy 00 → 01 → 10 → 11. Viết chuỗi Y.",
      steps: [
        ["Gán kênh: D₀ = 1, D₁ = 1, D₂ = 0, D₃ = 1.", "Bit i nối vào kênh Dᵢ, với bit 0 ở bên phải của số nhị phân."],
        ["S₁S₀ = 00 ⇒ Y = D₀ = 1; 01 ⇒ Y = D₁ = 1; 10 ⇒ Y = D₂ = 0; 11 ⇒ Y = D₃ = 1.", "Mỗi mã chọn nối thông đúng một kênh (quy tắc MUX 4→1)."],
        ["Ghép theo thứ tự thời gian: 1, 1, 0, 1.", "Mỗi lần đổi mã chọn là một nhịp; Y xuất một bit mỗi nhịp."],
      ],
      result: "Chuỗi nối tiếp là 1, 1, 0, 1 (bit 0 ra trước, bit 3 ra sau).",
      check: "Đọc ngược chuỗi (bit 3 trước): 1011 = số ban đầu. Khớp.",
      mistake: "Quên rằng bit 0 ra trước nên đọc chuỗi theo thứ tự thời gian thành 1101₂ là sai: phải đảo lại mới ra 1011₂.",
    }),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 5: Dùng MUX 4→1 làm cổng XOR", {
      given: "Hiện thực F = A ⊕ B, với A nối S₁, B nối S₀. Xác định D₀…D₃.",
      steps: [
        ["Lập bảng giá trị của F theo (A, B) = 00, 01, 10, 11: F = 0, 1, 1, 0.", "XOR bằng 1 khi hai ngõ vào khác nhau."],
        ["Mã chọn S₁S₀ = AB = k nên đặt D<sub>k</sub> bằng F tại hàng k: D₀ = 0, D₁ = 1, D₂ = 1, D₃ = 0.", "Khi AB = k, MUX chọn D<sub>k</sub>, nên Y = D<sub>k</sub> = F(A, B) đúng hàng đó."],
        ["Thay vào công thức MUX: Y = " + ov("A") + "B·1 + A" + ov("B") + "·1 = " + ov("A") + "B + A" + ov("B") + ".", "Các số hạng có D = 0 biến mất; còn lại đúng dạng của A ⊕ B."],
      ],
      result: "D₀ = D₃ = 0, D₁ = D₂ = 1.",
      check: "Thử AB = 10: S₁S₀ = 10 chọn D₂ = 1, và 1 ⊕ 0 = 1. Thử cả 4 hàng đều khớp bảng.",
    }),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❶ Nhầm số đường chọn với số kênh", style: { marginTop: 0 } }),
          el("p", { html: "MUX 4 kênh cần <strong>2</strong> đường chọn (vì 2² = 4), không phải 4. Luôn dùng n = log₂(số kênh)." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❷ Lẫn MUX với DEMUX", style: { marginTop: 0 } }),
          el("p", { html: "MUX: <em>nhiều vào → một ra</em> (gom). DEMUX: <em>một vào → nhiều ra</em> (phân phối). Đếm số ngõ vào/ra để nhận diện." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❸ Đọc sai thứ tự bit chọn", style: { marginTop: 0 } }),
          el("p", { html: "S₁ là bit cao, S₀ là bit thấp. S₁S₀ = 10 chọn kênh số 2 (D₂), không phải D₁. Quy đổi mã nhị phân cẩn thận." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❹ Quên ngõ Enable", style: { marginTop: 0 } }),
          el("p", { html: "Nếu IC có Enable mà ta để nó ở mức không tích cực, ngõ ra luôn ở mức cố định — đừng tưởng MUX hỏng." }),
        ]),
      ]),
    ),
  );

  // ===== 7. Quiz =====
  container.appendChild(
    quizSection("multiplexer", [
      {
        prompt: "Mạch đa hợp (MUX) có đặc điểm nào sau đây?",
        options: [
          { label: "Một ngõ vào, nhiều ngõ ra" },
          { label: "Nhiều ngõ vào dữ liệu, một ngõ ra" },
          { label: "Nhiều ngõ vào, nhiều ngõ ra bằng nhau" },
          { label: "Không có đường chọn" },
        ],
        answer: 1,
        hint: "MUX = bộ chọn kênh dữ liệu.",
        explanation: "MUX gom nhiều kênh dữ liệu về một ngõ ra; đường chọn quyết định kênh nào được nối thông.",
      },
      {
        prompt: "MUX 8→1 cần bao nhiêu đường chọn?",
        options: [{ label: "2" }, { label: "3" }, { label: "4" }, { label: "8" }],
        answer: 1,
        hint: "n = log₂(số kênh).",
        explanation: "8 = 2³ nên cần 3 đường chọn.",
      },
      {
        prompt: "MUX 2→1 có biểu thức Y = " + ov("S") + "·D₀ + S·D₁. Khi S = 1 thì Y bằng?",
        options: [{ label: "D₀" }, { label: "D₁" }, { label: "0" }, { label: "1" }],
        answer: 1,
        hint: "S = 1 ⇒ " + ov("S") + " = 0.",
        explanation: "S = 1 ⇒ số hạng " + ov("S") + "·D₀ = 0, còn S·D₁ = D₁ ⇒ Y = D₁.",
      },
      {
        prompt: "Với MUX 4→1, đường chọn S₁S₀ = 10 sẽ nối kênh nào tới ngõ ra?",
        options: [{ label: "D₀" }, { label: "D₁" }, { label: "D₂" }, { label: "D₃" }],
        answer: 2,
        hint: "10 nhị phân = 2.",
        explanation: "S₁S₀ = 10 = 2 ⇒ chọn D₂.",
      },
      {
        prompt: "Bốn tổ hợp đường chọn của MUX 4→1 (" + ov("S₁") + ov("S₀") + ", " + ov("S₁") + "S₀, S₁" + ov("S₀") + ", S₁S₀) tương ứng với mạch nào?",
        options: [
          { label: "Bốn ngõ ra của một decoder 2→4" },
          { label: "Một cổng XOR" },
          { label: "Một bộ cộng đầy đủ" },
          { label: "Một encoder 4→2" },
        ],
        answer: 0,
        hint: "Mỗi tổ hợp là một minterm của S₁, S₀.",
        explanation: "Chúng chính là 4 minterm = 4 ngõ ra của decoder 2→4; MUX = decoder chọn kênh + AND/OR.",
      },
      {
        prompt: "Ứng dụng nào KHÔNG phải của MUX?",
        options: [
          { label: "Chọn 1 trong nhiều nguồn dữ liệu" },
          { label: "Đổi song song sang nối tiếp" },
          { label: "Hiện thực một hàm logic" },
          { label: "Phân phối 1 dữ liệu ra nhiều đường" },
        ],
        answer: 3,
        hint: "Phân phối ra nhiều đường là việc của DEMUX.",
        explanation: "“Một vào → nhiều ra” là nhiệm vụ của DEMUX, không phải MUX.",
      },
    ]),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>MUX (đa hợp)</strong> = bộ chọn kênh: nhiều ngõ vào dữ liệu, một ngõ ra; đường chọn quyết định kênh nào được nối thông.",
        "<strong>n đường chọn → 2ⁿ kênh</strong>: 1→2 kênh, 2→4 kênh, 3→8 kênh…",
        "MUX 2→1: <span class='mono'>Y = " + ov("S") + "·D₀ + S·D₁</span>. MUX 4→1: tổng 4 số hạng minterm(S₁,S₀)·D<sub>k</sub>.",
        "Cấu trúc = một decoder chọn kênh + các cổng AND “mở cổng” + một cổng OR gom lại.",
        "<strong>Ngõ Enable</strong> bật/tắt cả MUX và giúp ghép nhiều MUX thành MUX lớn hơn.",
        "Ứng dụng: dồn kênh dữ liệu, đổi song song→nối tiếp, hiện thực hàm logic. IC tiêu biểu: 74LS151, 74LS153, 74LS157.",
      ]),
    ),
  );
}

// ============================================================================
// Helpers
// ============================================================================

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

// Functional truth table for a MUX (n = 2 or 4): select combination → Y = D_k.
function muxSelectTable(n) {
  const selCount = Math.round(Math.log2(n));
  const headers = [];
  if (selCount === 1) headers.push("S");
  else { headers.push("S₁", "S₀"); }
  headers.push("Y (ngõ ra)");

  const rows = [];
  for (let v = 0; v < n; v++) {
    const cells = [];
    if (selCount === 1) cells.push(String(v));
    else cells.push(String((v >> 1) & 1), String(v & 1));
    rows.push({ cells, y: "D" + sub(v) });
  }

  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, headers.map((h) => el("th", { html: h })))]),
      el("tbody", {}, rows.map((r) =>
        el("tr", {}, [
          ...r.cells.map((c) =>
            el("td", { class: "mono", style: { textAlign: "center", background: c === "1" ? COLORS.logic1Bg : COLORS.logic0Bg }, text: c }),
          ),
          el("td", { class: "mono", style: { textAlign: "center", fontWeight: "700", background: COLORS.surface2 }, html: r.y }),
        ]),
      )),
    ]),
  ]);
}

// Cards listing each AND term and a short note on when it "opens".
function andTermsGrid(terms) {
  return el("div", { class: "grid grid-2", style: { gap: "10px" } }, terms.map((t) =>
    el("div", { class: "card", style: { padding: "10px", background: COLORS.surface2 } }, [
      el("div", { class: "mono", style: { textAlign: "center", fontSize: "16px", marginBottom: "4px" }, html: t.term }),
      el("div", { class: "small text-3", style: { textAlign: "center" }, html: t.note }),
    ]),
  ));
}
