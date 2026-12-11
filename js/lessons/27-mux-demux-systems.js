// Lesson 27: Ghép các mạch giải mã / đa hợp / giải đa hợp thành mạch lớn hơn.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { sub } from "../utils/mux.js";
import { drawWire, drawPort, drawGate } from "../utils/gates.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const ov = (t) => `<span style="text-decoration:overline">${t}</span>`;

export default {
  id: "mux-demux-systems",
  order: 27,
  title: "Ghép mạch đa hợp & giải đa hợp",
  subtitle: "Dùng ngõ cho phép (Enable) để ghép mạch nhỏ thành mạch lớn — và truyền nhiều kênh trên một đường.",
  objective:
    "Vận dụng ngõ cho phép (Enable) để ghép tầng: ghép hai mạch giải mã 2→4 (có và không có Enable) thành 3→8, ghép hai mạch đa hợp 4 kênh thành 8 kênh; hiểu rõ vì sao Enable giúp tiết kiệm cổng; đồng thời nắm nguyên lý truyền dữ liệu dồn kênh MUX–DEMUX và yêu cầu đồng bộ đường chọn.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Vì sao ghép mạch =====
  container.appendChild(
    section(
      "Vì sao phải ghép mạch?",
      p(
        "Khi học các mạch tổ hợp (giải mã, đa hợp, giải đa hợp) ta thường chỉ có sẵn loại <em>nhỏ</em> — ví dụ bộ giải mã 2→4 hay bộ đa hợp 4 kênh. Trong thực tế lại cần loại <em>lớn hơn</em>: giải mã 3→8, đa hợp 8 kênh… Thay vì chế tạo mạch mới, ta <strong>ghép nhiều mạch nhỏ</strong> lại — vừa rẻ, vừa tận dụng linh kiện sẵn có.",
      ),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Chìa khoá là ngõ cho phép (Enable): " }),
        el("span", { html: "bit địa chỉ <em>cao nhất</em> sẽ <strong>chọn khối nào được bật</strong> (qua chân Enable), còn các bit địa chỉ <em>thấp</em> chọn đường bên trong khối. Bài này khai thác đúng ý tưởng đó qua ba bài tập ghép mạch kinh điển." }),
      ]),
      p("Ngoài việc “phóng to” một mạch, ta còn ghép <strong>MUX với DEMUX</strong> để truyền nhiều kênh dữ liệu trên cùng một đường truyền — sẽ xem ngay sau đây."),
    ),
  );

  // ===== 2. Hệ truyền dữ liệu dồn kênh =====
  container.appendChild(
    section(
      "Truyền dữ liệu dồn kênh: MUX → đường truyền → DEMUX",
      p(
        "Giả sử cần gửi 4 nguồn dữ liệu qua <strong>một sợi dây duy nhất</strong>. Dùng một MUX ở đầu gửi để lần lượt đưa từng kênh lên dây chung, và một DEMUX ở đầu nhận để tách trở lại. <strong>Đường chọn S₁S₀ dùng chung</strong> cho cả hai. Bấm D₀…D₃ và S₁/S₀ để quan sát dữ liệu của kênh được chọn đi qua dây chung tới đúng đích.",
      ),
      transmissionWidget(),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { html: "Điều kiện sống còn — đồng bộ: " }),
        el("span", { html: "vì hai đầu dùng chung S₁S₀, dữ liệu tới Y<sub>k</sub> luôn đúng bằng D<sub>k</sub>. Nếu địa chỉ hai đầu lệch nhau, dữ liệu sẽ rơi nhầm đích. Một bộ đếm chạy 00→01→10→11 (gọi là một <em>khung</em>) sẽ quét lần lượt cả 4 kênh — đó là <strong>dồn kênh theo thời gian (TDM)</strong>." }),
      ]),
    ),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 1: Một khung 4 kênh đi qua dây chung", {
      given: "Bốn nguồn D₀ = 0, D₁ = 1, D₂ = 1, D₃ = 0. Bộ đếm cho S₁S₀ chạy 00 → 01 → 10 → 11 (một khung), cả MUX và DEMUX dùng chung S₁S₀. Viết giá trị trên dây chung và bốn ngõ ra Y₀Y₁Y₂Y₃ ở mỗi nhịp.",
      steps: [
        ["S₁S₀ = 00: MUX chọn D₀ = 0 nên dây chung = 0; DEMUX mở Y₀ (nhận 0), các ngõ ra khác = 0 ⇒ Y₀Y₁Y₂Y₃ = 0000.", "MUX nối thông đúng kênh được chọn (bài 25); DEMUX đưa dữ liệu tới đúng ngõ ra có mã trùng, ngõ khác ra 0 (bài 26)."],
        ["S₁S₀ = 01: dây chung = D₁ = 1; DEMUX mở Y₁ ⇒ Y₀Y₁Y₂Y₃ = 0100.", "Mã chọn hai đầu bằng nhau nên kênh 1 đi tới ngõ ra 1."],
        ["S₁S₀ = 10: dây chung = D₂ = 1 ⇒ 0010. S₁S₀ = 11: dây chung = D₃ = 0 ⇒ 0000.", "Cùng quy tắc, mỗi nhịp một kênh chiếm dây chung."],
      ],
      result: "Dây chung theo thời gian: 0, 1, 1, 0 (đúng D₀D₁D₂D₃). Trong nhịp k, chỉ Y<sub>k</sub> nhận giá trị D<sub>k</sub>, ba ngõ ra còn lại = 0.",
      check: "Đọc lại chuỗi trên dây chung: 0, 1, 1, 0 trùng với dữ liệu gửi đi theo thứ tự kênh. Thử cả bốn nhịp đều khớp.",
      mistake: "Nếu DEMUX bị lệch mã: MUX đang ở S₁S₀ = 01 (dây chung = D₁ = 1) nhưng DEMUX ở 10 thì giá trị 1 rơi vào Y₂ (0010) thay vì Y₁ — dữ liệu sai đích.",
    }),
  );

  // ===== 3. BÀI TẬP 1: decoder 2->4 có Enable -> 3->8 =====
  container.appendChild(
    section(
      "Bài tập 1 — Ghép hai bộ giải mã 2→4 (có Enable) thành 3→8",
      p(
        "<strong>Đề bài:</strong> cho hai mạch giải mã 2→4 <em>ngõ ra tích cực mức 1</em>, mỗi mạch có một ngõ cho phép E (E = 1 thì hoạt động, E = 0 thì mọi ngõ ra = 0). Hãy ghép chúng thành mạch giải mã <strong>3→8</strong> (ngõ vào A₂A₁A₀, ngõ ra Y₀…Y₇).",
      ),
      p("<strong>Bước 1 — Phân tích bài toán.</strong> Mạch 3→8 cần kích hoạt đúng một trong 8 ngõ ra theo mã A₂A₁A₀. Hãy <em>chia 8 ngõ ra thành 2 nhóm theo bit cao A₂</em>:"),
      decoderSplitTable(),
      p(
        "<strong>Bước 2 — Vì sao chia theo A₂?</strong> Quan sát: với A₂ = 0 ta chỉ dùng Y₀–Y₃ (đúng bằng việc giải mã A₁A₀ của một bộ 2→4); với A₂ = 1 ta dùng Y₄–Y₇ (cũng là giải mã A₁A₀, nhưng dời số thứ tự lên 4). Vậy mỗi bộ 2→4 lo một nửa; <strong>việc còn lại chỉ là bật đúng bộ cần dùng</strong> — và đó chính là nhiệm vụ của ngõ Enable.",
      ),
      p("<strong>Bước 3 — Đấu nối.</strong>"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>A₁, A₀</strong> nối <em>song song</em> vào ngõ vào địa chỉ của <em>cả hai</em> bộ giải mã (cùng chọn đường trong mỗi nửa)." }),
        el("li", { html: "<strong>Bộ DƯỚI</strong> (xuất Y₀–Y₃): cho phép khi A₂ = 0 ⇒ nối <span class='mono'>E = " + ov("A₂") + "</span> (A₂ qua một cổng đảo)." }),
        el("li", { html: "<strong>Bộ TRÊN</strong> (xuất Y₄–Y₇): cho phép khi A₂ = 1 ⇒ nối <span class='mono'>E = A₂</span> trực tiếp." }),
      ]),
      decoder38Diagram(),
      p("<strong>Bước 4 — Vì sao chỉ tốn một cổng đảo?</strong> Vì A₂ và " + ov("A₂") + " không bao giờ cùng bằng 1, nên tại mỗi thời điểm <em>đúng một</em> bộ được bật, bộ kia bị khoá (mọi ngõ ra = 0). Hai nhóm ngõ ra không bao giờ tranh chấp. Ngõ Enable đã “gánh” luôn vai trò của bit A₂ — ta không cần thêm cổng nào ngoài một cổng đảo."),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Hiểu sâu hơn: " }),
        el("span", { html: "ngõ ra của bộ giải mã có Enable là <span class='mono'>Y<sub>k</sub> = E · (minterm của A₁A₀)</span>. Khi đặt E = " + ov("A₂") + " hoặc E = A₂, biểu thức trở thành <span class='mono'>" + ov("A₂") + "·minterm</span> hay <span class='mono'>A₂·minterm</span> — đúng bằng minterm <em>3 biến</em>. Enable chính là chỗ để “cắm” thêm bit địa chỉ A₂ vào mà không cần cổng AND rời." }),
      ]),
      p("<strong>Thử nghiệm:</strong> bấm A₂, A₁, A₀ và xem khối nào được bật (tô xanh) và ngõ ra nào tích cực."),
      decoder38Interactive(),
    ),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 2: Giải mã 3→8 với A₂A₁A₀ = 110", {
      given: "Mạch 3→8 ghép từ hai bộ 2→4 có Enable (khối TRÊN: E = A₂, khối DƯỚI: E = " + ov("A₂") + "). Đầu vào A₂A₁A₀ = 110. Tìm ngõ ra tích cực.",
      steps: [
        ["A₂ = 1 nên E<sub>trên</sub> = A₂ = 1 và E<sub>dưới</sub> = " + ov("A₂") + " = 0.", "Enable chỉ là tín hiệu A₂ (hoặc đảo của nó) nên giá trị tính trực tiếp từ A₂."],
        ["Khối DƯỚI bị khoá: Y₀ = Y₁ = Y₂ = Y₃ = 0.", "Y<sub>k</sub> = E · minterm, mà E = 0 thì tích bằng 0 với mọi minterm."],
        ["Khối TRÊN được bật, nhận A₁A₀ = 10₂ = 2 ⇒ ngõ ra thứ 2 của khối này lên 1, ba ngõ kia = 0.", "Khối bật hoạt động như bộ giải mã 2→4 thường; nó phụ trách Y₄…Y₇ nên ngõ thứ 2 là Y<sub>4+2</sub>."],
        ["Tổng hợp: Y₆ = 1, bảy ngõ ra còn lại = 0.", "Mỗi khối đóng góp 4 ngõ ra theo thứ tự Y₀…Y₃ và Y₄…Y₇."],
      ],
      result: "Chỉ Y₆ = 1.",
      check: "110₂ = 1·4 + 1·2 + 0·1 = 6, mạch 3→8 phải kích hoạt Y₆. Khớp. Thử cả 8 tổ hợp A₂A₁A₀ đều khớp bảng.",
      mistake: "Nối ngược Enable (E<sub>trên</sub> = " + ov("A₂") + ", E<sub>dưới</sub> = A₂) thì với 110 khối DƯỚI bật và chọn ngõ thứ 2 của nó: Y₂ = 1 thay vì Y₆ — sai đúng 4 vị trí.",
    }),
  );

  // ===== 4. BÀI TẬP 2: decoder 2->4 KHÔNG Enable -> 3->8 =====
  container.appendChild(
    section(
      "Bài tập 2 — Ghép hai bộ giải mã 2→4 (KHÔNG có Enable) thành 3→8",
      p(
        "<strong>Đề bài:</strong> nay hai bộ giải mã 2→4 <em>không</em> có ngõ Enable — ngõ ra chỉ đơn thuần là <span class='mono'>Y<sub>k</sub> = minterm(A₁A₀)</span>, luôn bật theo A₁A₀ bất kể A₂. Hãy vẫn ghép thành 3→8.",
      ),
      p("<strong>Bước 1 — Vấn đề nảy sinh.</strong> Nếu chỉ nối A₁A₀ vào cả hai bộ, thì với A₁A₀ = 00 cả hai bộ cùng kích hoạt đường “0” của mình — ta <em>không có cách nào</em> để bảo “chỉ bật nửa dưới” hay “chỉ bật nửa trên”, vì bit A₂ <strong>không có chỗ để cắm vào</strong>. Thiếu Enable, bản thân bộ giải mã không nhận thêm được tín hiệu điều khiển nào."),
      p(
        "<strong>Bước 2 — Cách khắc phục: thêm tầng cổng AND.</strong> Ta phải <em>tự tay</em> nhân bit A₂ vào mỗi ngõ ra bằng cổng AND bên ngoài:",
      ),
      el("div", { class: "card mono", style: { padding: "14px", textAlign: "center", lineHeight: "1.9", fontSize: "14.5px" } }, [
        el("div", { html: "Y₀ = " + ov("A₂") + " · D₀ &nbsp;&nbsp; Y₁ = " + ov("A₂") + " · D₁ &nbsp;&nbsp; Y₂ = " + ov("A₂") + " · D₂ &nbsp;&nbsp; Y₃ = " + ov("A₂") + " · D₃" }),
        el("div", { html: "Y₄ = A₂ · D₀ &nbsp;&nbsp; Y₅ = A₂ · D₁ &nbsp;&nbsp; Y₆ = A₂ · D₂ &nbsp;&nbsp; Y₇ = A₂ · D₃" }),
        el("div", { class: "small text-3", style: { marginTop: "6px" }, html: "(D₀–D₃ là 4 ngõ ra minterm của bộ giải mã 2→4.)" }),
      ]),
      decoder38NoEnableDiagram(),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Cần thêm <strong>1 cổng đảo</strong> (tạo " + ov("A₂") + ") và <strong>8 cổng AND 2 ngõ vào</strong>." }),
        el("li", { html: "Thực ra chỉ cần <em>một</em> bộ giải mã 2→4 là đủ, vì hai bộ nhận cùng A₁A₀ sẽ cho kết quả y hệt — bộ thứ hai trở nên <strong>dư thừa</strong>." }),
      ]),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { html: "So sánh hai cách — đây là điều cần ghi nhớ: " }),
        compareTable(),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Kết luận: " }),
        el("span", { html: "ngõ <strong>Enable</strong> sinh ra chính là để việc ghép tầng <em>rẻ và gọn</em>. Nó là “cửa” cho bit địa chỉ cao đi vào mà không cần dựng thêm cả một tầng cổng AND. Vì vậy hầu hết IC giải mã/đa hợp thực tế đều có sẵn một hoặc nhiều ngõ Enable." }),
      ]),
    ),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 3: Không có Enable, A₂A₁A₀ = 011", {
      given: "Một bộ giải mã 2→4 (không Enable) có ngõ ra D₀…D₃, cộng 8 cổng AND và một cổng đảo như trên. Đầu vào A₂A₁A₀ = 011. Tính D₀…D₃ rồi Y₀…Y₇.",
      steps: [
        ["A₁A₀ = 11₂ = 3 ⇒ D₃ = 1, D₀ = D₁ = D₂ = 0.", "Bộ giải mã 2→4 chỉ kích hoạt ngõ ra có chỉ số bằng giá trị A₁A₀."],
        ["A₂ = 0 nên " + ov("A₂") + " = 1.", "Cổng đảo đổi 0 thành 1."],
        ["Nửa dưới: Y₀ = " + ov("A₂") + "·D₀ = 0, Y₁ = 0, Y₂ = 0, Y₃ = " + ov("A₂") + "·D₃ = 1·1 = 1.", "Cổng AND chỉ cho 1 khi cả hai ngõ vào bằng 1; chỉ Y₃ có cả " + ov("A₂") + " và D₃ bằng 1."],
        ["Nửa trên: Y₄ = A₂·D₀ = 0 … Y₇ = A₂·D₃ = 0·1 = 0.", "A₂ = 0 nên mọi cổng AND nửa trên cho 0."],
      ],
      result: "Chỉ Y₃ = 1.",
      check: "011₂ = 3 ⇒ phải bật Y₃, và kết quả cũng trùng với mạch có Enable ở mọi tổ hợp (thử cả 8 tổ hợp đều khớp). Số linh kiện thêm: 8 AND + 1 cổng đảo = 9 cổng, so với 1 cổng đảo khi có Enable.",
      mistake: "Quên cổng đảo, dùng thẳng A₂ cho cả 8 cổng AND thì với 011 mọi ngõ ra đều 0 (A₂ = 0), không có ngõ nào tích cực — nửa dưới không bao giờ bật.",
    }),
  );

  // ===== 5. BÀI TẬP 3: MUX 4 kênh có Enable -> 8 kênh =====
  container.appendChild(
    section(
      "Bài tập 3 — Ghép hai bộ đa hợp 4 kênh (có Enable) thành 8 kênh",
      p(
        "<strong>Đề bài:</strong> cho hai bộ đa hợp 4 kênh (MUX 4→1), mỗi bộ có một ngõ cho phép E (khi E = 0, ngõ ra của bộ đó bị ép về 0). Hãy ghép thành bộ đa hợp <strong>8 kênh</strong> (MUX 8→1) chọn D₀…D₇ bằng mã S₂S₁S₀.",
      ),
      p("<strong>Bước 1 — Chia kênh theo bit cao S₂.</strong> Giống bài giải mã: dùng S₂ để chọn <em>nửa</em> dữ liệu, dùng S₁S₀ để chọn kênh trong nửa đó."),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>MUX DƯỚI</strong> nhận D₀–D₃; cho phép khi S₂ = 0 ⇒ <span class='mono'>E = " + ov("S₂") + "</span>." }),
        el("li", { html: "<strong>MUX TRÊN</strong> nhận D₄–D₇; cho phép khi S₂ = 1 ⇒ <span class='mono'>E = S₂</span>." }),
        el("li", { html: "<strong>S₁, S₀</strong> nối song song vào cả hai MUX để chọn 1 trong 4 kênh của mỗi nửa." }),
      ]),
      p("<strong>Bước 2 — Gộp hai ngõ ra bằng cổng OR.</strong> Tại mỗi thời điểm chỉ một MUX được bật; MUX bị khoá cho ra <strong>0</strong>. Vì vậy chỉ cần <em>một cổng OR</em> để gộp hai ngõ ra: ngõ ra của MUX đang bật đi qua, số 0 của MUX kia không ảnh hưởng."),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", fontSize: "15px" } }, [
        el("div", { html: "Y = Y<sub>trên</sub> + Y<sub>dưới</sub> &nbsp; (vì bộ bị khoá luôn cho 0)" }),
      ]),
      mux8EnableDiagram(),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Vì sao OR mà không sợ trộn dữ liệu? " }),
        el("span", { html: "S₂ và " + ov("S₂") + " loại trừ nhau ⇒ một và chỉ một MUX hoạt động. Ngõ ra bộ kia bị ép 0, mà <span class='mono'>x + 0 = x</span>, nên OR chỉ “để lọt” đúng giá trị của kênh đang chọn. Tổng chi phí thêm: <strong>1 cổng đảo + 1 cổng OR</strong>." }),
      ]),
      p("So với cách ghép không dùng Enable (thêm một MUX 2→1 ở tầng cuối, lấy S₂ làm đường chọn để chọn giữa hai nửa), cách dùng Enable + OR tiết kiệm hơn khi IC đã có sẵn ngõ Enable — ví dụ vi mạch <strong>74LS153</strong> (hai MUX 4→1) ghép với một cổng OR là thành MUX 8→1."),
    ),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 4: MUX 8 kênh, S₂S₁S₀ = 110 rồi 001", {
      given: "Dữ liệu D₀…D₇ = 1, 0, 0, 1, 0, 1, 1, 0 (D₀ trước). MUX TRÊN nhận D₄–D₇ với E = S₂; MUX DƯỚI nhận D₀–D₃ với E = " + ov("S₂") + "; hai ngõ ra qua cổng OR. Tính Y khi S₂S₁S₀ = 110, rồi khi S₂S₁S₀ = 001.",
      steps: [
        ["Trường hợp 110: S₂ = 1 ⇒ E<sub>trên</sub> = 1, E<sub>dưới</sub> = 0. S₁S₀ = 10₂ = 2.", "S₂ chọn khối, S₁S₀ chọn kênh trong khối."],
        ["MUX TRÊN chọn kênh thứ 2 của nó, tức D₆ = 1 ⇒ Y<sub>trên</sub> = 1. MUX DƯỚI bị khoá ⇒ Y<sub>dưới</sub> = 0.", "Bộ có E = 0 luôn ra 0, bất kể dữ liệu."],
        ["Y = Y<sub>trên</sub> + Y<sub>dưới</sub> = 1 + 0 = 1.", "x + 0 = x nên OR cho qua đúng giá trị của bộ đang bật."],
        ["Trường hợp 001: S₂ = 0 ⇒ MUX DƯỚI bật, S₁S₀ = 01₂ = 1 ⇒ Y<sub>dưới</sub> = D₁ = 0. MUX TRÊN bị khoá ⇒ Y<sub>trên</sub> = 0 dù D₅ = 1.", "Dữ liệu D₅ = 1 của khối bị khoá không lọt qua vì bị Enable ép về 0."],
        ["Y = 0 + 0 = 0.", "OR của hai số 0 bằng 0."],
      ],
      result: "S₂S₁S₀ = 110 ⇒ Y = D₆ = 1; S₂S₁S₀ = 001 ⇒ Y = D₁ = 0.",
      check: "110₂ = 6 và 001₂ = 1: Y phải bằng D₆ = 1 và D₁ = 0. Khớp. Thử cả 8 mã chọn đều khớp bảng: Y luôn bằng D<sub>k</sub>.",
      mistake: "Nối ngược Enable thì với 110, khối DƯỚI bật và chọn D₂ = 0 ⇒ Y = 0, sai (đáng ra là D₆ = 1).",
    }),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❶ Nối nhầm cực Enable cho hai khối", style: { marginTop: 0 } }),
          el("p", { html: "Khối phụ trách nửa <em>dưới</em> (chỉ số nhỏ) phải được bật khi bit cao = 0, tức <span class='mono'>E = " + ov("A₂") + "</span>; khối nửa trên dùng <span class='mono'>E = A₂</span>. Đổi chỗ hai cổng này sẽ ra sai toàn bộ." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❷ Quên cổng OR khi ghép MUX", style: { marginTop: 0 } }),
          el("p", { html: "Hai ngõ ra MUX phải được gộp bằng OR. Nếu nối thẳng chập vào nhau có thể gây tranh chấp; OR cho kết quả đúng vì bộ bị khoá ra 0." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❸ Lẫn bit chọn khối với bit chọn đường", style: { marginTop: 0 } }),
          el("p", { html: "Bit địa chỉ <em>cao nhất</em> chọn khối (qua Enable); các bit <em>thấp</em> chọn đường trong khối. Đảo thứ tự sẽ chọn sai." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❹ Không đồng bộ MUX–DEMUX", style: { marginTop: 0 } }),
          el("p", { html: "Trong hệ truyền dồn kênh, đường chọn ở hai đầu phải luôn bằng nhau; lệch pha thì dữ liệu ra sai đích." }),
        ]),
      ]),
    ),
  );

  // ===== 7. Quiz =====
  container.appendChild(
    quizSection("mux-demux-systems", [
      {
        prompt: "Khi ghép hai bộ giải mã 2→4 (có Enable) thành 3→8, bit A₂ được nối vào đâu?",
        options: [
          { label: "Vào ngõ vào địa chỉ của một bộ" },
          { label: "Vào ngõ cho phép E của hai bộ (một bộ qua cổng đảo)" },
          { label: "Vào một ngõ ra" },
          { label: "Không dùng A₂" },
        ],
        answer: 1,
        hint: "Bit cao chọn khối nào được bật.",
        explanation: "E của bộ trên = A₂, E của bộ dưới = " + ov("A₂") + ". A₂ và " + ov("A₂") + " loại trừ nhau nên đúng một bộ hoạt động.",
      },
      {
        prompt: "Với mạch 3→8 ghép từ hai bộ 2→4 có Enable, khi A₂A₁A₀ = 101 thì ngõ ra nào tích cực?",
        options: [{ label: "Y₁" }, { label: "Y₃" }, { label: "Y₅" }, { label: "Y₇" }],
        answer: 2,
        hint: "101 nhị phân = 5.",
        explanation: "A₂ = 1 ⇒ bật bộ trên (Y₄–Y₇); A₁A₀ = 01 chọn đường thứ 1 trong nửa ⇒ Y₅.",
      },
      {
        prompt: "Vì sao ghép hai bộ giải mã 2→4 KHÔNG có Enable lại tốn nhiều cổng hơn?",
        options: [
          { label: "Vì cần thêm tầng 8 cổng AND để nhân bit A₂ vào từng ngõ ra" },
          { label: "Vì phải dùng nhiều cổng OR" },
          { label: "Vì bộ giải mã không có ngõ ra" },
          { label: "Vì cần thêm hai bộ giải mã nữa" },
        ],
        answer: 0,
        hint: "Bit A₂ không có chỗ cắm vào nếu thiếu Enable.",
        explanation: "Thiếu Enable, A₂ phải được nhân vào từng ngõ ra bằng cổng AND ngoài ⇒ thêm 8 AND + 1 cổng đảo.",
      },
      {
        prompt: "Ngõ Enable trên IC giải mã/đa hợp thực chất giúp ích gì cho việc ghép tầng?",
        options: [
          { label: "Làm mạch chạy nhanh hơn" },
          { label: "Là 'cửa' để bit địa chỉ cao đi vào mà không cần tầng cổng AND rời" },
          { label: "Tăng số ngõ ra" },
          { label: "Giảm điện áp" },
        ],
        answer: 1,
        hint: "Y_k = E · minterm.",
        explanation: "Đặt E = A₂ (hay " + ov("A₂") + ") biến minterm 2 biến thành minterm 3 biến — Enable thay cho cả tầng AND.",
      },
      {
        prompt: "Khi ghép hai MUX 4→1 (có Enable) thành MUX 8→1, hai ngõ ra được gộp bằng cổng gì và vì sao?",
        options: [
          { label: "Cổng AND, vì cần cả hai cùng đúng" },
          { label: "Cổng OR, vì bộ bị khoá cho ra 0 nên x + 0 = x" },
          { label: "Cổng XOR, để so sánh" },
          { label: "Không cần cổng nào" },
        ],
        answer: 1,
        hint: "Một bộ bị khoá luôn xuất 0.",
        explanation: "Chỉ một MUX bật tại mỗi thời điểm; bộ kia ra 0, nên OR cho qua đúng giá trị kênh đang chọn.",
      },
      {
        prompt: "Trong hệ truyền dồn kênh MUX–DEMUX, điều kiện bắt buộc để dữ liệu ra đúng đích là gì?",
        options: [
          { label: "Hai khối cùng hãng sản xuất" },
          { label: "Đường chọn ở hai đầu luôn đồng bộ (bằng nhau)" },
          { label: "Đường truyền phải ngắn" },
          { label: "Dữ liệu phải là số chẵn" },
        ],
        answer: 1,
        hint: "MUX gửi kênh k thì DEMUX phải mở ngõ ra k.",
        explanation: "Đường chọn hai đầu phải bằng nhau ở mọi thời điểm; lệch pha → dữ liệu sai đích.",
      },
    ]),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Ghép mạch nhỏ thành lớn theo nguyên tắc: <strong>bit địa chỉ cao chọn khối (qua Enable), bit thấp chọn đường trong khối</strong>.",
        "<strong>Giải mã 3→8 (có Enable)</strong>: hai bộ 2→4, nối <span class='mono'>E = A₂</span> và <span class='mono'>E = " + ov("A₂") + "</span>; chỉ tốn thêm <em>một cổng đảo</em>.",
        "<strong>Giải mã 3→8 (không Enable)</strong>: phải thêm <em>8 cổng AND + 1 cổng đảo</em> để nhân A₂ vào từng ngõ ra ⇒ tốn kém hơn ⇒ thấy rõ giá trị của Enable.",
        "<strong>Đa hợp 8 kênh (có Enable)</strong>: hai MUX 4→1 dùng S₂/" + ov("S₂") + " làm Enable, gộp hai ngõ ra bằng <em>một cổng OR</em> (vì bộ khoá ra 0).",
        "Ngõ <strong>Enable</strong> là “cửa” cho bit địa chỉ cao đi vào — lý do hầu hết IC giải mã/đa hợp đều có sẵn Enable.",
        "Ghép <strong>MUX + DEMUX</strong> dùng chung đường chọn cho phép truyền nhiều kênh trên một dây (TDM); đường chọn hai đầu phải <strong>đồng bộ</strong>.",
      ]),
    ),
  );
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

// ============================================================================
// Interactive: 4 sources → MUX → shared line → DEMUX → 4 sinks
// ============================================================================
function transmissionWidget() {
  const card = el("div", { class: "card" });
  card.appendChild(
    el("div", { class: "small text-2", style: { textAlign: "center", marginBottom: "8px" }, html: "Bấm D₀…D₃ để đặt dữ liệu, bấm S₁ / S₀ để đổi kênh" }),
  );

  const W = 640, H = 300;
  const svg = makeSvg(W, H, "330px");

  const srcX = 46, sinkX = 596;
  const ys = [46, 96, 146, 196];
  const muxX1 = 122, muxX2 = 212, demX1 = 430, demX2 = 520;
  const boxTop = 30, boxBot = 212, midY = 121;
  const busY = 246;

  const state = { d: [0, 0, 0, 0], s: [0, 0] }; // s[0]=S1 (MSB), s[1]=S0

  function rerender() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const sel = state.s[0] * 2 + state.s[1];
    const lineVal = state.d[sel];

    drawBox(svg, muxX1, boxTop, muxX2 - muxX1, boxBot - boxTop, "MUX", "4→1");
    drawBox(svg, demX1, boxTop, demX2 - demX1, boxBot - boxTop, "DEMUX", "1→4");

    ys.forEach((y, i) => {
      const isSel = i === sel;
      drawWire(svg, [{ x: srcX, y }, { x: muxX1, y }], isSel ? state.d[i] : null,
        { width: isSel ? 3 : 1.5, colorIdle: COLORS.border });
    });

    drawWire(svg, [{ x: muxX2, y: midY }, { x: demX1, y: midY }], lineVal, { width: 4 });
    text(svg, (muxX2 + demX1) / 2, midY - 12, "Đường truyền chung", { size: "11", fill: COLORS.text3 });
    text(svg, (muxX2 + demX1) / 2, midY + 22, `= ${lineVal}`, { size: "14", fill: COLORS.text2, weight: "700", mono: true });

    ys.forEach((y, i) => {
      const isSel = i === sel;
      const val = isSel ? lineVal : 0;
      drawWire(svg, [{ x: demX2, y }, { x: sinkX, y }], isSel ? val : 0,
        { width: isSel ? 3 : 1.5, colorOff: COLORS.border });
    });

    drawWire(svg, [{ x: (muxX1 + muxX2) / 2, y: boxBot }, { x: (muxX1 + muxX2) / 2, y: busY }], null, { width: 1.5, colorIdle: COLORS.borderStrong });
    drawWire(svg, [{ x: (demX1 + demX2) / 2, y: boxBot }, { x: (demX1 + demX2) / 2, y: busY }], null, { width: 1.5, colorIdle: COLORS.borderStrong });
    drawWire(svg, [{ x: (muxX1 + muxX2) / 2, y: busY }, { x: (demX1 + demX2) / 2, y: busY }], null, { width: 1.5, colorIdle: COLORS.borderStrong });

    const selS1X = 300, selS0X = 360;
    drawWire(svg, [{ x: selS1X, y: 278 }, { x: selS1X, y: busY }], null, { width: 1.5, colorIdle: COLORS.borderStrong });
    drawWire(svg, [{ x: selS0X, y: 278 }, { x: selS0X, y: busY }], null, { width: 1.5, colorIdle: COLORS.borderStrong });

    ys.forEach((y, i) => {
      if (i === sel) ringAt(svg, srcX, y);
      const port = drawPort(svg, srcX, y, "D" + sub(i), state.d[i]);
      port.style.cursor = "pointer";
      port.addEventListener("click", () => { state.d[i] ^= 1; rerender(); });
    });
    ys.forEach((y, i) => {
      if (i === sel) ringAt(svg, sinkX, y);
      drawPort(svg, sinkX, y, "Y" + sub(i), i === sel ? lineVal : 0);
    });

    const p1 = drawPort(svg, selS1X, 278, "S₁", state.s[0]);
    const p0 = drawPort(svg, selS0X, 278, "S₀", state.s[1]);
    p1.style.cursor = "pointer"; p0.style.cursor = "pointer";
    p1.addEventListener("click", () => { state.s[0] ^= 1; rerender(); });
    p0.addEventListener("click", () => { state.s[1] ^= 1; rerender(); });

    text(svg, W / 2, 296, `S₁S₀ = ${state.s[0]}${state.s[1]} → kênh ${sel} → Y${sub(sel)} nhận giá trị ${lineVal}`,
      { size: "12", fill: COLORS.text2, weight: "600", mono: true });
  }

  card.appendChild(svg);
  rerender();
  return card;
}

// ============================================================================
// Bài tập 1 — diagram & interactive
// ============================================================================

// Static schematic: two 2→4 decoders + 1 inverter (shown as a bubble) → 3→8.
function decoder38Diagram() {
  const W = 540, H = 300;
  const svg = makeSvg(W, H, "320px");

  // Terminals
  term(svg, 36, 50, "A₂");
  term(svg, 36, 235, "A₁");
  term(svg, 36, 265, "A₀");

  // Decoder boxes
  drawBox(svg, 220, 28, 150, 112, "Giải mã 2→4", "khối TRÊN");
  drawBox(svg, 220, 180, 150, 112, "Giải mã 2→4", "khối DƯỚI");

  // Address bus A1, A0 → both boxes
  drawWire(svg, [{ x: 40, y: 235 }, { x: 120, y: 235 }, { x: 120, y: 60 }, { x: 220, y: 60 }], null, { width: 2, colorIdle: COLORS.text3 });
  drawWire(svg, [{ x: 120, y: 235 }, { x: 120, y: 214 }, { x: 220, y: 214 }], null, { width: 2, colorIdle: COLORS.text3 });
  dot(svg, 120, 235);
  drawWire(svg, [{ x: 40, y: 265 }, { x: 142, y: 265 }, { x: 142, y: 86 }, { x: 220, y: 86 }], null, { width: 2, colorIdle: COLORS.text3 });
  drawWire(svg, [{ x: 142, y: 265 }, { x: 142, y: 240 }, { x: 220, y: 240 }], null, { width: 2, colorIdle: COLORS.text3 });
  dot(svg, 142, 265);

  // A2 → enable lines (single trunk at x=190, tap up to TOP.E, down to BOTTOM.E with bubble)
  drawWire(svg, [{ x: 40, y: 50 }, { x: 190, y: 50 }, { x: 190, y: 122 }, { x: 220, y: 122 }], null, { width: 2, colorIdle: COLORS.text2 });
  drawWire(svg, [{ x: 190, y: 122 }, { x: 190, y: 274 }, { x: 220, y: 274 }], null, { width: 2, colorIdle: COLORS.text2 });
  dot(svg, 190, 122);
  bubble(svg, 207, 274);
  text(svg, 232, 116, "E = A₂", { size: "10", fill: COLORS.peachDeep, anchor: "start", weight: "600" });
  text(svg, 240, 268, "E = " , { size: "10", fill: COLORS.peachDeep, anchor: "start", weight: "600" });
  ovText(svg, 258, 268, "A₂", COLORS.peachDeep);

  // Outputs
  const upY = [50, 76, 102, 128], loY = [202, 228, 254, 280];
  upY.forEach((y, i) => {
    drawWire(svg, [{ x: 370, y }, { x: 430, y }], null, { width: 2, colorIdle: COLORS.text3 });
    text(svg, 438, y + 4, "Y" + sub(4 + i), { size: "12", fill: COLORS.text, anchor: "start", weight: "600" });
  });
  loY.forEach((y, i) => {
    drawWire(svg, [{ x: 370, y }, { x: 430, y }], null, { width: 2, colorIdle: COLORS.text3 });
    text(svg, 438, y + 4, "Y" + sub(i), { size: "12", fill: COLORS.text, anchor: "start", weight: "600" });
  });

  return wrapDiagram(svg, "Giải mã 3→8 = hai bộ 2→4 có Enable + một cổng đảo (vòng tròn nhỏ = đảo). A₁A₀ vào song song; A₂ chọn khối qua chân E.");
}

// DOM interactive: toggle A2A1A0, watch which block is enabled and which output is active.
function decoder38Interactive() {
  const card = el("div", { class: "card" });
  card.appendChild(
    el("div", { class: "small text-2", style: { textAlign: "center", marginBottom: "12px" }, html: "Bấm A₂, A₁, A₀ để đổi mã. Khối được Enable bật sẽ sáng; khối bị khoá mờ đi." }),
  );
  const host = el("div");
  card.appendChild(host);

  const state = { a2: 0, a1: 0, a0: 0 };

  function rerender() {
    clear(host);
    const local = state.a1 * 2 + state.a0;
    const sel = state.a2 * 4 + local;

    host.appendChild(
      el("div", { style: { display: "flex", gap: "10px", justifyContent: "center", alignItems: "center", marginBottom: "14px", flexWrap: "wrap" } }, [
        bitChip("A₂", state.a2, () => { state.a2 ^= 1; rerender(); }),
        bitChip("A₁", state.a1, () => { state.a1 ^= 1; rerender(); }),
        bitChip("A₀", state.a0, () => { state.a0 ^= 1; rerender(); }),
        el("div", { class: "mono", style: { marginLeft: "8px", color: COLORS.text2, fontWeight: "600" }, html: `= ${state.a2}${state.a1}${state.a0}₂ = ${sel}` }),
      ]),
    );

    host.appendChild(
      el("div", { class: "grid grid-2", style: { gap: "12px" } }, [
        blockPanel("Khối TRÊN", "E = A₂ = " + state.a2, state.a2 === 1, [4, 5, 6, 7], local),
        blockPanel("Khối DƯỚI", "E = Ā₂ = " + (state.a2 === 0 ? 1 : 0), state.a2 === 0, [0, 1, 2, 3], local),
      ]),
    );

    host.appendChild(
      el("div", { class: "small", style: { textAlign: "center", marginTop: "12px", color: COLORS.text2 }, html: `⇒ Chỉ ngõ ra <strong>Y${sub(sel)}</strong> tích cực (= 1); 7 ngõ ra còn lại = 0.` }),
    );
  }
  rerender();
  return card;
}

function blockPanel(title, eLabel, enabled, indices, local) {
  const head = el("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" } }, [
    el("strong", { text: title }),
    el("span", {
      class: "badge",
      style: { background: enabled ? COLORS.successBg : COLORS.surface3, color: enabled ? COLORS.text : COLORS.text3 },
      text: enabled ? "BẬT" : "khoá",
    }),
  ]);
  const cells = el("div", { style: { display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" } },
    indices.map((idx, k) => {
      const active = enabled && k === local;
      return el("div", {
        style: {
          minWidth: "46px", textAlign: "center", padding: "8px 6px", borderRadius: "8px",
          border: `2px solid ${active ? COLORS.mintDeep : COLORS.border}`,
          background: active ? COLORS.mint : COLORS.surface,
          opacity: enabled ? "1" : "0.45",
        },
      }, [
        el("div", { class: "small text-3", text: "Y" + sub(idx) }),
        el("div", { class: "mono", style: { fontSize: "18px", fontWeight: "700", color: active ? COLORS.text : COLORS.text3 }, text: active ? "1" : "0" }),
      ]);
    }),
  );
  return el("div", {
    class: "card",
    style: {
      padding: "12px",
      border: `2px solid ${enabled ? COLORS.mintDeep : COLORS.border}`,
      background: enabled ? COLORS.surface : COLORS.surface2,
    },
  }, [head, el("div", { class: "small text-2", style: { marginBottom: "8px" }, text: eLabel }), cells]);
}

function bitChip(label, val, onclick) {
  return el("div", {
    style: {
      cursor: "pointer", userSelect: "none", textAlign: "center", padding: "6px 14px",
      borderRadius: "10px", border: `2px solid ${val ? COLORS.logic1 : COLORS.logic0}`,
      background: val ? COLORS.logic1Bg : COLORS.logic0Bg, minWidth: "44px",
    },
    onclick,
  }, [
    el("div", { class: "small text-2", text: label }),
    el("div", { class: "mono", style: { fontSize: "20px", fontWeight: "700" }, text: String(val) }),
  ]);
}

// ============================================================================
// Bài tập 2 — diagram (decoder + external AND stage)
// ============================================================================
function decoder38NoEnableDiagram() {
  const W = 560, H = 230;
  const svg = makeSvg(W, H, "250px");

  term(svg, 30, 60, "A₁");
  term(svg, 30, 90, "A₀");
  term(svg, 30, 185, "A₂");

  drawBox(svg, 90, 40, 130, 100, "Giải mã 2→4", "(A₁A₀)");
  drawBox(svg, 300, 30, 150, 130, "Tầng 8 × AND", "+ 1 cổng đảo");

  // A1A0 → decoder
  drawWire(svg, [{ x: 34, y: 60 }, { x: 90, y: 60 }], null, { width: 2, colorIdle: COLORS.text3 });
  drawWire(svg, [{ x: 34, y: 90 }, { x: 90, y: 90 }], null, { width: 2, colorIdle: COLORS.text3 });

  // decoder D0–D3 bus → AND stage
  drawWire(svg, [{ x: 220, y: 90 }, { x: 300, y: 90 }], null, { width: 3, colorIdle: COLORS.text2 });
  text(svg, 260, 82, "D₀–D₃", { size: "10", fill: COLORS.text3 });

  // A2 → AND stage (top control, routed ABOVE the decoder box) and Ā2 (bottom control with bubble)
  drawWire(svg, [{ x: 34, y: 185 }, { x: 260, y: 185 }, { x: 260, y: 150 }, { x: 300, y: 150 }], null, { width: 2, colorIdle: COLORS.text2 });
  bubble(svg, 288, 150);
  ovText(svg, 250, 178, "A₂", COLORS.text2);
  drawWire(svg, [{ x: 75, y: 185 }, { x: 75, y: 22 }, { x: 290, y: 22 }, { x: 290, y: 45 }, { x: 300, y: 45 }], null, { width: 2, colorIdle: COLORS.text2 });
  dot(svg, 75, 185);
  text(svg, 150, 16, "A₂", { size: "11", fill: COLORS.text2, anchor: "middle", weight: "600" });

  // outputs
  drawWire(svg, [{ x: 450, y: 95 }, { x: 510, y: 95 }], null, { width: 3, colorIdle: COLORS.text2 });
  text(svg, 516, 99, "Y₀–Y₇", { size: "12", fill: COLORS.text, anchor: "start", weight: "700" });

  return wrapDiagram(svg, "Thiếu Enable: A₂ phải nhân vào từng ngõ ra qua tầng 8 cổng AND (cộng 1 cổng đảo) — tốn nhiều linh kiện hơn hẳn cách dùng Enable.");
}

// ============================================================================
// Bài tập 3 — diagram (two 4→1 MUX + OR gate)
// ============================================================================
function mux8EnableDiagram() {
  const W = 560, H = 290;
  const svg = makeSvg(W, H, "310px");

  drawBox(svg, 60, 24, 150, 96, "MUX 4→1", "D₄–D₇");
  drawBox(svg, 60, 168, 150, 96, "MUX 4→1", "D₀–D₃");

  // Enable labels (in the gap between the two MUX boxes)
  text(svg, 66, 139, "MUX trên: E = S₂", { size: "10", fill: COLORS.peachDeep, weight: "600", anchor: "start" });
  text(svg, 66, 154, "MUX dưới: E = ", { size: "10", fill: COLORS.peachDeep, weight: "600", anchor: "start" });
  ovText(svg, 142, 154, "S₂", COLORS.peachDeep);

  // OR gate
  const or = drawGate(svg, "OR", 320, 116, { scale: 1.4 });

  // MUX outputs → OR inputs
  drawWire(svg, [{ x: 210, y: 72 }, { x: 280, y: 72 }, { x: 280, y: or.inA.y }, { x: or.inA.x, y: or.inA.y }], null, { width: 2, colorIdle: COLORS.text2 });
  drawWire(svg, [{ x: 210, y: 216 }, { x: 280, y: 216 }, { x: 280, y: or.inB.y }, { x: or.inB.x, y: or.inB.y }], null, { width: 2, colorIdle: COLORS.text2 });
  // OR output → Y
  drawWire(svg, [{ x: or.out.x, y: or.out.y }, { x: 500, y: or.out.y }], null, { width: 2.5, colorIdle: COLORS.text2 });
  text(svg, 508, or.out.y + 4, "Y", { size: "14", fill: COLORS.text, anchor: "start", weight: "700" });
  text(svg, or.out.x + 6, or.out.y - 8, "OR", { size: "10", fill: COLORS.text3, anchor: "start" });

  return wrapDiagram(svg, "Đa hợp 8 kênh = hai MUX 4→1: S₁S₀ vào cả hai để chọn trong nửa, S₂ chọn nửa qua Enable; cổng OR gộp hai ngõ ra (bộ bị khoá ra 0 nên OR cho qua đúng kênh đang chọn).");
}

// ============================================================================
// Tables
// ============================================================================
function decoderSplitTable() {
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "13.5px" } }, [
      el("thead", {}, [el("tr", {}, [
        el("th", { text: "A₂" }), el("th", { text: "Khối phụ trách" }), el("th", { text: "Nhóm ngõ ra" }), el("th", { html: "Cho phép khi" }),
      ])]),
      el("tbody", {}, [
        el("tr", {}, [
          el("td", { class: "mono", style: { textAlign: "center", background: COLORS.logic0Bg }, text: "0" }),
          el("td", { text: "Khối DƯỚI" }),
          el("td", { class: "mono", style: { textAlign: "center" }, html: "Y₀ … Y₃" }),
          el("td", { class: "mono", style: { textAlign: "center" }, html: "E = " + ov("A₂") + " = 1" }),
        ]),
        el("tr", {}, [
          el("td", { class: "mono", style: { textAlign: "center", background: COLORS.logic1Bg }, text: "1" }),
          el("td", { text: "Khối TRÊN" }),
          el("td", { class: "mono", style: { textAlign: "center" }, html: "Y₄ … Y₇" }),
          el("td", { class: "mono", style: { textAlign: "center" }, html: "E = A₂ = 1" }),
        ]),
      ]),
    ]),
  ]);
}

function compareTable() {
  return el("div", { style: { overflowX: "auto", marginTop: "8px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", fontSize: "13px", background: COLORS.surface } }, [
      el("thead", {}, [el("tr", {}, [
        el("th", { text: "Cách ghép 3→8" }), el("th", { text: "Bộ giải mã 2→4" }), el("th", { text: "Cổng phụ thêm" }),
      ])]),
      el("tbody", {}, [
        el("tr", {}, [
          el("td", { html: "<strong>Có Enable</strong>" }),
          el("td", { style: { textAlign: "center" }, text: "2" }),
          el("td", { style: { textAlign: "center" }, html: "1 cổng đảo" }),
        ]),
        el("tr", {}, [
          el("td", { html: "<strong>Không Enable</strong>" }),
          el("td", { style: { textAlign: "center" }, text: "1 (bộ thứ 2 dư)" }),
          el("td", { style: { textAlign: "center" }, html: "8 cổng AND + 1 cổng đảo" }),
        ]),
      ]),
    ]),
  ]);
}

// ============================================================================
// Small drawing helpers
// ============================================================================
function makeSvg(w, h, maxH) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.style.width = "100%";
  svg.style.maxHeight = maxH;
  return svg;
}

function wrapDiagram(svg, caption) {
  return el("div", { class: "card", style: { padding: "12px" } }, [
    svg,
    el("div", { class: "small text-3", style: { textAlign: "center", marginTop: "6px" }, html: caption }),
  ]);
}

function drawBox(svg, x, y, w, h, label, subLabel) {
  const r = document.createElementNS(SVG_NS, "rect");
  r.setAttribute("x", x); r.setAttribute("y", y);
  r.setAttribute("width", w); r.setAttribute("height", h);
  r.setAttribute("rx", "8");
  r.setAttribute("fill", COLORS.surface2);
  r.setAttribute("stroke", COLORS.text);
  r.setAttribute("stroke-width", "2");
  svg.appendChild(r);
  text(svg, x + w / 2, y + h / 2 + (subLabel ? -2 : 4), label, { size: "13", fill: COLORS.text, weight: "700" });
  if (subLabel) text(svg, x + w / 2, y + h / 2 + 16, subLabel, { size: "11", fill: COLORS.text3 });
}

function text(svg, x, y, str, opts = {}) {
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

// Text whose content is overlined (for X̄ notation in SVG).
function ovText(svg, x, y, str, fill) {
  const t = document.createElementNS(SVG_NS, "text");
  t.setAttribute("x", x); t.setAttribute("y", y);
  t.setAttribute("font-size", "10");
  t.setAttribute("font-family", "Inter");
  t.setAttribute("fill", fill || COLORS.text2);
  t.setAttribute("text-anchor", "start");
  t.setAttribute("font-weight", "600");
  t.style.textDecoration = "overline";
  t.textContent = str;
  svg.appendChild(t);
  return t;
}

// Input terminal: small filled dot + label to its left.
function term(svg, x, y, label) {
  const c = document.createElementNS(SVG_NS, "circle");
  c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 4);
  c.setAttribute("fill", COLORS.text);
  svg.appendChild(c);
  text(svg, x - 8, y + 4, label, { size: "12", fill: COLORS.text, anchor: "end", weight: "600" });
}

function dot(svg, x, y) {
  const c = document.createElementNS(SVG_NS, "circle");
  c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 3);
  c.setAttribute("fill", COLORS.text);
  svg.appendChild(c);
}

// Negation bubble drawn on a wire to indicate an inverter.
function bubble(svg, x, y) {
  const c = document.createElementNS(SVG_NS, "circle");
  c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 5);
  c.setAttribute("fill", COLORS.surface);
  c.setAttribute("stroke", COLORS.text);
  c.setAttribute("stroke-width", "1.5");
  svg.appendChild(c);
}

function ringAt(svg, x, y) {
  const c = document.createElementNS(SVG_NS, "circle");
  c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 13);
  c.setAttribute("fill", "none");
  c.setAttribute("stroke", COLORS.mintDeep);
  c.setAttribute("stroke-width", "2.5");
  svg.appendChild(c);
}
