// Lesson 85: SRAM đồng bộ, truy xuất burst và bộ nhớ cache (C12-L6).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { hex, bin } from "../utils/memory.js";
import { timingDiagram } from "../utils/waveform.js";
import { drawGate, drawWire, drawPort } from "../utils/gates.js";
import { COLORS } from "../utils/colors.js";

export default {
  id: "sync-sram-cache",
  order: 85,
  title: "SRAM đồng bộ, truy xuất burst và bộ nhớ cache",
  subtitle: "Chốt mọi tín hiệu theo cạnh clock, tự sinh 4 địa chỉ liên tiếp, và làm “kho tạm” nhanh cho CPU.",
  objective:
    "Giải thích SRAM đồng bộ khác SRAM không đồng bộ ở chỗ các thanh ghi chốt tín hiệu theo cạnh lên clock; phân biệt flow-through và pipelined; tính chuỗi 4 địa chỉ burst do mạch đếm 2 bit và cổng XOR sinh ra; giải thích vai trò của bộ nhớ cache L1, L2.",
  render,
};

// ---------------------------------------------------------------------------
// Data of the lesson. Every number shown in the text is computed here
// (not typed by hand) so text, tables and widgets can never disagree.
// ---------------------------------------------------------------------------
const ADDR_BITS = 15; // A0 ... A14 (32K ô)
const MAX_ADDR = 2 ** ADDR_BITS - 1; // 0x7FFF
const h4 = (n) => "0x" + hex(n, 4);
const b2 = (n) => bin(n, 2);

// Burst: low two bits are XORed with the 2-bit counter Q1Q0, the 13 high bits stay.
function burstAddr(base, q) {
  return (base & ~3) | ((base & 3) ^ q);
}
function burstList(base) {
  return [0, 1, 2, 3].map((q) => burstAddr(base, q));
}
// Comma decimal with one digit, e.g. 7.8 -> "7,8".
const dec1 = (x) => x.toFixed(1).replace(".", ",");

// --- 3a: the address bus is "noisy" between edges, the chip only looks at the edge ----
const LATCH = { edgeNs: 10, ok: 0x0011, glitch: 0x001f, first: 0x0010, glitchFrom: 7, okFrom: 9 };

// --- 3b: flow-through vs pipelined: after which edge does the data of address k appear? ---
const NREQ = 4;
const flowEdge = (k) => k; // k = 1..4 (address captured at edge k)
const pipeEdge = (k) => k + 1;
const flowRows = [1, 2, 3, 4].map((k) => ["A" + k, "cạnh " + k, "cạnh " + flowEdge(k), "cạnh " + pipeEdge(k)]);
const flowLast = flowEdge(NREQ); // 4
const pipeLast = pipeEdge(NREQ); // 5

// --- 3c: burst ---
const TABLE = [0, 1, 2, 3].map((base) => [0, 1, 2, 3].map((q) => b2(base ^ q)));
const VD2_BASE = 0x1236;
const VD2 = burstList(VD2_BASE);
const VD3_BASE = 0x0040;
const VD3 = burstList(VD3_BASE);
const TRY_BASE = 0x2A05; // A1A0 = 01
const TRY = burstList(TRY_BASE);
const EX1 = burstList(0x7ffc);
const EX2 = burstList(0x00a3);

// --- 3d: cache, simple model (extension, not in the textbook) ---
const T_CACHE = 2;
const T_DRAM = 60;
// hitPct is an integer percent; computed in integer arithmetic to avoid float noise.
const avgNs = (hitPct) => (hitPct * T_CACHE + (100 - hitPct) * T_DRAM) / 100;
const AVG90 = avgNs(90);
const AVG95 = avgNs(95);
const AVG80 = avgNs(80);
const AVG50 = avgNs(50);
const AVG0 = avgNs(0);
const AVG100 = avgNs(100);

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Giải thích</strong> SRAM đồng bộ khác SRAM không đồng bộ ở điểm nào, và vì sao việc “chốt theo cạnh lên CK” làm chuyện canh thời gian dễ hơn." }),
        el("li", { html: "<strong>Phân biệt</strong> SRAM flow-through và SRAM pipelined bằng giản đồ thời gian." }),
        el("li", { html: "<strong>Tính</strong> chuỗi 4 địa chỉ của một lần truy xuất burst từ một địa chỉ nền, bằng mạch đếm 2 bit và hai cổng XOR." }),
        el("li", { html: "<strong>Giải thích</strong> vai trò của bộ nhớ cache (L1, L2) và <strong>tính</strong> thời gian truy xuất trung bình trong một mô hình đơn giản." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại: tín hiệu và chân của SRAM (bài 83), giản đồ thời gian của SRAM không đồng bộ (bài 84), cạnh lên của clock CK (bài 46), flip-flop D (bài 51), mạch đếm đồng bộ (bài 56), thanh ghi (bài 66) và cổng XOR.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: tiếng còi và chiếc máy ảnh",
      p("Ở bài trước, để đọc một ô nhớ ta phải canh <strong>từng tín hiệu</strong>: địa chỉ phải hợp lệ trước, chân chọn chip xuống lúc nào, chân cho phép xuất xuống lúc nào… Mỗi tín hiệu có một mốc thời gian riêng. Chỉ cần lệch một mốc là dữ liệu sai."),
      p("Hãy tưởng tượng bốn bạn đang xếp hàng để chụp ảnh. Mỗi bạn đứng vào chỗ vào lúc khác nhau, ồn ào và lộn xộn. Nếu bạn nhiếp ảnh quy định <strong>“chỉ chụp đúng một lần khi nghe tiếng còi”</strong> thì mọi người chỉ cần đứng yên <em>đúng lúc còi kêu</em>. Chuyện ai di chuyển trước còi không còn quan trọng."),
      p("SRAM đồng bộ làm đúng như vậy. <strong>Tiếng còi</strong> là cạnh lên của xung clock CK. <strong>Chiếc máy ảnh</strong> là các thanh ghi chốt tín hiệu. Hai câu hỏi ta sẽ trả lời:"),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "Khi mọi tín hiệu được “chụp” theo CK, bộ nhớ hoạt động thế nào, và dữ liệu ra lúc nào?" }),
        el("li", { html: "CPU thường đọc <em>nhiều ô liền nhau</em>. Có cách nào chỉ gửi <strong>một</strong> địa chỉ mà vẫn nhận 4 ô không? Và có thể đặt thêm một bộ nhớ nhỏ, nhanh để CPU đỡ phải chờ bộ nhớ lớn, chậm không?" }),
      ]),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Chỗ ví von khác thực tế: " }),
        el("span", { html: "tiếng còi ngoài đời tuy vang lên rồi tắt, còn CK là một dãy xung lặp đi lặp lại đều đặn. Mỗi cạnh lên là một “tiếng còi”. Giữa hai tiếng còi, bộ nhớ vẫn nhận tín hiệu nhưng <em>chưa nhìn</em> chúng." }),
      ]),
      p("<strong>Tóm ý:</strong> đồng bộ nghĩa là chỉ quan tâm trạng thái các tín hiệu <em>tại cạnh clock</em>, không quan tâm chúng đã đổi ở lúc nào giữa hai cạnh."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: SRAM đồng bộ, flow-through, pipelined, burst, cache",

      // --- 3a ---
      el("h3", { text: "SRAM đồng bộ: thêm thanh ghi chốt theo CK" }),
      p("<strong>SRAM đồng bộ</strong> (synchronous SRAM) có cùng ma trận nhớ, cùng bộ giải mã và cùng các tín hiệu như SRAM không đồng bộ ở bài 83, 84. Điểm khác duy nhất: <strong>trước khi vào bên trong, các tín hiệu đi qua thanh ghi</strong> (nhóm flip-flop D dùng chung CK, bài 66). Thanh ghi chỉ lấy giá trị mới tại <strong>cạnh lên của CK</strong>."),
      tableCard(
        ["Thanh ghi", "Chốt tín hiệu nào", "Vì sao cần"],
        [
          ["Thanh ghi địa chỉ", "A<sub>0</sub> … A<sub>14</sub>", "Địa chỉ có thể đổi thất thường giữa hai cạnh; bên trong chỉ thấy địa chỉ đã chốt, ổn định cả chu kỳ."],
          ["Thanh ghi Write", ov("WE"), "Lệnh đọc/ghi cũng được “chụp” cùng lúc với địa chỉ."],
          ["Thanh ghi Enable", ov("CS"), "Chọn chip hay không cũng chỉ tính tại cạnh."],
          ["Thanh ghi dữ liệu vào", "D<sub>in</sub>", "Dữ liệu cần ghi được chụp tại cạnh."],
        ],
        { wide: true },
      ),
      p("<span class='small text-2'>Ký hiệu clock: giáo trình ghi CLK; bài này dùng <strong>CK</strong> cho thống nhất với các bài trước. Dấu gạch trên là tín hiệu tích cực mức thấp (bài 83).</span>"),
      exampleCard("Ví dụ 1: bus địa chỉ “nhiễu” giữa hai cạnh", {
        given: "CK có cạnh lên tại 0 ns, " + LATCH.edgeNs + " ns, " + 2 * LATCH.edgeNs + " ns. Bus địa chỉ ngoài chip: từ 0 đến " + LATCH.glitchFrom + " ns là " + h4(LATCH.first) + "; từ " + LATCH.glitchFrom + " đến " + LATCH.okFrom + " ns là " + h4(LATCH.glitch) + " (đang đổi, tạm thời); từ " + LATCH.okFrom + " ns trở đi là " + h4(LATCH.ok) + ". Thanh ghi địa chỉ chốt giá trị nào tại cạnh " + LATCH.edgeNs + " ns?",
        steps: [
          ["Tìm giá trị bus tại đúng " + LATCH.edgeNs + " ns: vì " + LATCH.okFrom + " &lt; " + LATCH.edgeNs + ", bus đang là " + h4(LATCH.ok) + ".", "Thanh ghi chỉ “nhìn” bus tại khoảnh khắc cạnh lên, không quan tâm lịch sử trước đó."],
          ["Giá trị " + h4(LATCH.glitch) + " (7 ns đến 9 ns) không được chốt.", "Nó xảy ra giữa hai cạnh nên bị bỏ qua; đây chính là lợi ích của việc chỉ lấy mẫu theo clock."],
          ["Thanh ghi giữ " + h4(LATCH.ok) + " suốt từ " + LATCH.edgeNs + " ns đến cạnh kế tiếp (" + 2 * LATCH.edgeNs + " ns), dù bus ngoài có đổi nữa.", "Flip-flop D giữ nguyên Q giữa hai cạnh (bài 51)."],
        ],
        result: "Chốt " + h4(LATCH.ok) + ".",
        check: "Nếu địa chỉ " + h4(LATCH.ok) + " đến sau cạnh (ví dụ lúc 11 ns) thì phải đợi cạnh " + 2 * LATCH.edgeNs + " ns mới được chốt: địa chỉ phải <strong>ổn định trước cạnh</strong> một khoảng thiết lập (setup, bài 84).",
        mistake: "Nghĩ rằng chip “thấy” mọi giá trị đi qua bus. Thực tế nó chỉ thấy giá trị tại các cạnh CK.",
      }),
      tryCard("Giữ nguyên đề, nhưng bus chỉ đạt " + h4(LATCH.ok) + " từ lúc 12 ns (trước đó vẫn là " + h4(LATCH.glitch) + "). Chip chốt giá trị nào ở cạnh " + LATCH.edgeNs + " ns, và " + h4(LATCH.ok) + " được chốt ở cạnh nào?", "Tại " + LATCH.edgeNs + " ns bus đang là " + h4(LATCH.glitch) + " nên chip chốt " + h4(LATCH.glitch) + " (chưa phải " + h4(LATCH.ok) + "). " + h4(LATCH.ok) + " chỉ được chốt ở cạnh kế tiếp, " + 2 * LATCH.edgeNs + " ns."),
      p("<strong>Tóm ý:</strong> SRAM đồng bộ = SRAM thường + thanh ghi chốt địa chỉ, Write, Enable, dữ liệu vào tại cạnh lên CK."),

      // --- 3b ---
      el("h3", { text: "Flow-through và pipelined: dữ liệu ra lúc nào?" }),
      p("Còn <em>dữ liệu ra</em> thì sao? Có hai kiểu:"),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Flow-through</strong> (chảy thẳng): không có thanh ghi dữ liệu ra. Sau khi địa chỉ được chốt, dữ liệu chảy qua ma trận và bộ đệm ra, xuất hiện <em>ngay trong chu kỳ đó</em>." }),
        el("li", { html: "<strong>Pipelined</strong> (đường ống): có thêm <strong>thanh ghi dữ liệu ra</strong>. Dữ liệu được chốt rồi mới xuất ở cạnh kế tiếp, nên ra <em>trễ hơn một chu kỳ</em>. Đổi lại, trong lúc dữ liệu cũ đang xuất, chip đã nhận địa chỉ mới (hai việc chồng lên nhau)." }),
      ]),
      p("Giản đồ dưới đây vẽ 4 địa chỉ A1…A4 liên tiếp. D<sub>k</sub> là dữ liệu của ô địa chỉ A<sub>k</sub>. Ô gạch chéo (x) là chưa có dữ liệu hợp lệ. Giản đồ bỏ qua thời gian truy xuất nhỏ sau mỗi cạnh để dễ nhìn."),
      timingDiagram({
        signals: [
          { name: "CK", kind: "clock" },
          { name: "Địa chỉ", kind: "bus", role: "input", values: ["A1", "A2", "A3", "A4", "x"] },
          { name: "Flow-through", kind: "bus", role: "output", initial: "x", values: ["D1", "D2", "D3", "D4", "x"] },
          { name: "Pipelined", kind: "bus", role: "output", initial: "x", values: ["x", "D1", "D2", "D3", "D4"] },
        ],
        steps: 5,
        mode: "period",
        edge: "rising",
        labels: ["1", "2", "3", "4", "5"],
        width: 620,
      }),
      exampleCard("Ví dụ 2: đếm cạnh CK cho 4 yêu cầu liên tiếp", {
        given: "CPU gửi A1, A2, A3, A4 vào bốn cạnh CK liên tiếp (cạnh 1 đến cạnh 4). Dữ liệu của mỗi địa chỉ xuất hiện sau cạnh số mấy trong hai loại chip?",
        steps: [
          ["Flow-through: địa chỉ chốt ở cạnh k thì dữ liệu ra sau cạnh k. Ta được cạnh 1, 2, 3, 4.", "Không có thanh ghi nào chặn ở đầu ra, nên không phải chờ thêm cạnh."],
          ["Pipelined: địa chỉ chốt ở cạnh k, dữ liệu được chốt vào thanh ghi ra và xuất sau cạnh " + "k + 1" + ". Ta được cạnh 2, 3, 4, 5.", "Thanh ghi ra chỉ cập nhật tại cạnh kế tiếp, giống thanh ghi bài 66 nhận giá trị mới ở cạnh sau."],
          ["Lập bảng để so sánh.", "Bảng cho thấy mỗi dòng của pipelined luôn lệch 1 cạnh so với flow-through."],
        ],
        result: "Dữ liệu cuối (D4): flow-through sau cạnh " + flowLast + ", pipelined sau cạnh " + pipeLast + ". Bảng bên dưới.",
        check: "Cả hai kiểu đều xuất đủ " + NREQ + " dữ liệu, mỗi cạnh một dữ liệu. Pipelined chỉ chậm hơn 1 cạnh ở lần đầu (độ trễ), sau đó vẫn mỗi cạnh một dữ liệu. Đổi lại, vì mỗi “nửa” công việc ngắn hơn, chu kỳ CK của chip pipelined thường chạy nhanh hơn được.",
        mistake: "Nghĩ pipelined chậm hơn hẳn. Nó chỉ trễ hơn <em>một lần</em> ở đầu chuỗi; sau đó tốc độ vẫn là một dữ liệu mỗi chu kỳ.",
      }),
      tableCard(["Địa chỉ", "Chốt ở", "Flow-through ra sau", "Pipelined ra sau"], flowRows),
      tryCard("Với chip pipelined, địa chỉ A5 được chốt ở cạnh 5. Dữ liệu D5 xuất sau cạnh nào? Còn flow-through?", "Pipelined: sau cạnh 6 (5 + 1). Flow-through: sau cạnh 5."),
      p("<strong>Tóm ý:</strong> flow-through ra dữ liệu ngay chu kỳ đó; pipelined có thanh ghi ra nên trễ hơn 1 cạnh nhưng cho phép chồng lấn."),

      // --- 3c ---
      el("h3", { text: "Truy xuất burst: một địa chỉ, bốn ô" }),
      p("CPU thường đọc ô <em>kế bên</em> ngay sau khi đọc một ô (ví dụ lệnh chạy liên tiếp). Thay vì gửi 4 địa chỉ, ta gửi <strong>một địa chỉ nền</strong> và để chip <strong>tự</strong> truy xuất 4 ô liên tiếp. Cách này gọi là <strong>truy xuất burst</strong> (burst: một loạt dữ liệu liên tiếp), hay <strong>tăng địa chỉ</strong>."),
      p("Cách làm: dùng một <strong>mạch đếm 2 bit</strong> Q<sub>1</sub>Q<sub>0</sub> (đếm 00 → 01 → 10 → 11, mạch đếm đồng bộ ở bài 56) cộng với hai cổng <strong>XOR</strong>. Hai bit thấp của địa chỉ nền là A<sub>1</sub>A<sub>0</sub>. Địa chỉ thực sự đưa vào ma trận là:"),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", textAlign: "center", fontSize: "1.05em" } }, [
        el("div", { html: "A<sub>0</sub>(burst) = A<sub>0</sub> ⊕ Q<sub>0</sub>" }),
        el("div", { html: "A<sub>1</sub>(burst) = A<sub>1</sub> ⊕ Q<sub>1</sub>" }),
        el("div", { class: "small text-2", html: "13 bit cao A<sub>2</sub> … A<sub>14</sub> giữ nguyên" }),
      ]),
      p("<span class='small text-2'>Giáo trình viết A′<sub>0</sub>, A′<sub>1</sub>. Bài này viết “(burst)” vì dấu ′ trong dự án này dùng cho phủ định, dễ gây nhầm. ⊕ là phép XOR.</span>"),
      p("<strong>Vì sao XOR?</strong> XOR có tính chất: nếu một đầu vào bằng 0 thì ngõ ra bằng đầu kia; nếu một đầu vào bằng 1 thì ngõ ra là <em>đảo</em> của đầu kia. Vậy XOR như một “công tắc đảo có điều khiển”: Q = 0 thì giữ bit địa chỉ, Q = 1 thì đảo nó. Khi Q chạy qua 4 giá trị, hai bit thấp chạy qua đủ 4 tổ hợp."),
      exampleCard("Ví dụ 3: tính một địa chỉ burst bằng XOR", {
        given: "Địa chỉ nền có A<sub>1</sub>A<sub>0</sub> = 01. Tính hai bit thấp khi Q<sub>1</sub>Q<sub>0</sub> = 10.",
        steps: [
          ["A<sub>0</sub>(burst) = A<sub>0</sub> ⊕ Q<sub>0</sub> = 1 ⊕ 0 = 1.", "XOR với 0 giữ nguyên bit: 1 ⊕ 0 = 1."],
          ["A<sub>1</sub>(burst) = A<sub>1</sub> ⊕ Q<sub>1</sub> = 0 ⊕ 1 = 1.", "XOR với 1 đảo bit: 0 → 1."],
          ["Ghép: A<sub>1</sub>(burst)A<sub>0</sub>(burst) = " + b2(1 ^ 2) + ".", "Mỗi bit được tính độc lập, rồi ghép lại theo thứ tự bit 1, bit 0."],
        ],
        result: "Hai bit thấp là " + b2(1 ^ 2) + ".",
        check: "Cách khác: 01 ⊕ 10 = " + b2(1 ^ 2) + " (XOR từng cặp bit). Khớp nhau.",
        mistake: "Cộng thay vì XOR (01 + 10 = 11 tình cờ đúng, nhưng 11 + 01 = 100 sẽ tràn).",
      }),
      p("<strong>Tóm ý:</strong> burst = bộ đếm Q<sub>1</sub>Q<sub>0</sub> + hai XOR trên hai bit thấp; các bit cao đứng yên nên bốn ô luôn nằm trong cùng một nhóm 4. Bảng đầy đủ nằm ở phần ví dụ ngay dưới."),

      // --- 3d ---
      el("h3", { text: "Bộ nhớ cache: kho tạm nhanh cho CPU" }),
      p("Bộ nhớ chính (DRAM) lớn và rẻ nhưng chậm. SRAM nhanh nhưng đắt, nên chỉ dùng được ít. Ý tưởng của <strong>bộ nhớ cache</strong>: đặt một SRAM nhỏ, rất nhanh giữa CPU và bộ nhớ chính, lưu <strong>bản sao</strong> những lệnh và dữ liệu hay dùng. CPU hỏi cache trước; có thì lấy ngay."),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Cache cấp 1 (L1)</strong>, còn gọi sơ cấp: nằm <em>trong</em> chip vi xử lý, nhỏ nhất, nhanh nhất." }),
        el("li", { html: "<strong>Cache cấp 2 (L2)</strong>, thứ cấp: lớn hơn L1, chậm hơn một chút. Theo giáo trình đây là chip riêng bên ngoài CPU (máy hiện đại thường đưa vào cùng chip); có thể còn L3, L4." }),
        el("li", { html: "Ổ cứng cũng có cache bằng RAM. Đừng nhầm cache với ổ đĩa: cache là bộ nhớ tạm, mất điện là mất." }),
      ]),
      p("Hai từ cần biết: <strong>trúng cache</strong> (cache hit) là dữ liệu CPU cần <em>đang có</em> trong cache; <strong>trượt cache</strong> (cache miss) là chưa có, phải xuống bộ nhớ chính lấy."),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Phần mở rộng ngoài giáo trình: " }),
        el("span", { html: "giáo trình chỉ mô tả vai trò của cache. Mô hình tính <em>thời gian truy xuất trung bình</em> ở ví dụ 7 và công cụ ở mục minh họa là <strong>giả định đơn giản của bài</strong> để bạn thấy lợi ích bằng con số, không phải cách một CPU thật hoạt động (CPU thật còn nhiều tầng, nhiều chính sách thay thế)." }),
      ]),
      p("<strong>Tóm ý:</strong> cache = SRAM nhỏ, nhanh, chứa bản sao dữ liệu hay dùng; trúng thì nhanh, trượt thì phải xuống DRAM."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const lowOf = (a) => a & 3;
  const stepsFor = (base) =>
    [0, 1, 2, 3].map((q) => {
      const low = lowOf(base);
      const res = burstAddr(base, q);
      return [
        "Q<sub>1</sub>Q<sub>0</sub> = " + b2(q) + ": " + b2(low) + " ⊕ " + b2(q) + " = " + b2(low ^ q) + ". Địa chỉ = " + h4(res) + ".",
        q === 0
          ? "Q = 00 nên XOR giữ nguyên hai bit thấp: ô đầu tiên chính là địa chỉ nền."
          : "XOR từng cặp bit: bit nào có Q = 1 thì bị đảo, bit nào có Q = 0 thì giữ. Các bit cao " + "không đổi.",
      ];
    });

  container.appendChild(
    section(
      "Ví dụ từng bước: bảng burst, hai địa chỉ nền và cache",
      exampleCard("Ví dụ 4: bảng burst đầy đủ", {
        given: "Lập bảng hai bit thấp A<sub>1</sub>(burst)A<sub>0</sub>(burst) cho mọi địa chỉ nền A<sub>1</sub>A<sub>0</sub> và mọi trạng thái Q<sub>1</sub>Q<sub>0</sub>.",
        steps: [
          ["Với mỗi hàng (A<sub>1</sub>A<sub>0</sub>) và mỗi cột (Q<sub>1</sub>Q<sub>0</sub>), tính A<sub>1</sub>A<sub>0</sub> ⊕ Q<sub>1</sub>Q<sub>0</sub> (XOR từng bit).", "Đó là đúng hai cổng XOR của mạch."],
          ["Hàng 01 làm mẫu: 01 ⊕ 00 = " + TABLE[1][0] + "; 01 ⊕ 01 = " + TABLE[1][1] + "; 01 ⊕ 10 = " + TABLE[1][2] + "; 01 ⊕ 11 = " + TABLE[1][3] + ".", "Từng phép XOR trên hai bit: 0⊕1 = 1, 1⊕0 = 1, và 1⊕1 = 0."],
          ["Làm tương tự cho ba hàng còn lại, ta được bảng dưới.", "Cùng một quy tắc, chỉ khác giá trị đầu vào."],
        ],
        result: "Bảng bên dưới.",
        check: "Mỗi hàng chứa đủ 00, 01, 10, 11 đúng một lần, nên bốn ô truy xuất luôn <strong>khác nhau</strong> và nằm trọn trong một nhóm 4.",
        mistake: "Nghĩ chuỗi luôn là “nền, nền + 1, nền + 2, nền + 3”. Chỉ đúng khi A<sub>1</sub>A<sub>0</sub> = 00; còn lại chuỗi “quay vòng” trong nhóm 4 (hàng 01, 10, 11 của bảng).",
      }),
      tableCard(
        ["A<sub>1</sub>A<sub>0</sub> nền", "Q = 00", "Q = 01", "Q = 10", "Q = 11"],
        TABLE.map((row, base) => [b2(base), ...row]),
      ),
      tryCard("Dùng bảng để đọc hàng A<sub>1</sub>A<sub>0</sub> = 11. Thứ tự hai bit thấp của 4 lần truy xuất là gì?", TABLE[3].join(", ") + "."),

      exampleCard("Ví dụ 5: địa chỉ nền " + h4(VD2_BASE), {
        given: "Địa chỉ nền " + h4(VD2_BASE) + " (nhị phân " + bin(VD2_BASE, 16).replace(/(.{4})(?=.)/g, "$1 ") + "). Tìm 4 địa chỉ burst.",
        steps: [
          ["Tách hai bit thấp: " + h4(VD2_BASE) + " có bốn bit cuối " + bin(VD2_BASE & 15, 4) + ", nên A<sub>1</sub>A<sub>0</sub> = " + b2(lowOf(VD2_BASE)) + ".", "Chỉ hai bit thấp bị XOR; ta cần biết giá trị của chúng."],
          ...stepsFor(VD2_BASE),
        ],
        result: VD2.map(h4).join(", "),
        check: "Bốn địa chỉ đều thuộc nhóm " + h4(VD2_BASE & ~3) + " đến " + h4((VD2_BASE & ~3) + 3) + " (bit cao không đổi) và mỗi ô xuất hiện đúng một lần.",
      }),
      tryCard("Địa chỉ nền " + h4(TRY_BASE) + ". Hai bit thấp là 01. Hãy viết 4 địa chỉ burst.", TRY.map(h4).join(", ") + ". Dùng hàng 01 của bảng: 01, 00, 11, 10."),

      exampleCard("Ví dụ 6: địa chỉ nền " + h4(VD3_BASE) + " (trường hợp dễ)", {
        given: "Địa chỉ nền " + h4(VD3_BASE) + ". Tìm 4 địa chỉ burst.",
        steps: [
          ["Hai bit thấp: " + h4(VD3_BASE) + " có bốn bit cuối " + bin(VD3_BASE & 15, 4) + " nên A<sub>1</sub>A<sub>0</sub> = " + b2(lowOf(VD3_BASE)) + ".", "Hai bit thấp là hai bit ngoài cùng bên phải của bốn bit cuối."],
          ...stepsFor(VD3_BASE),
        ],
        result: VD3.map(h4).join(", "),
        check: "Khi A<sub>1</sub>A<sub>0</sub> = 00 thì XOR với Q cho đúng Q, nên chuỗi tăng dần đều " + h4(VD3_BASE) + " đến " + h4(VD3_BASE + 3) + ".",
      }),
      p("<strong>Tóm ý:</strong> địa chỉ burst = giữ các bit cao, lấy hai bit thấp XOR với Q. Nền 00 thì tăng dần; nền khác 00 thì quay vòng trong nhóm."),

      // cache example
      el("div", { class: "alert alert-info", style: { marginTop: "14px" } }, [
        el("strong", { text: "Mở rộng ngoài giáo trình. " }),
        el("span", { html: "Ví dụ 7 dùng mô hình đơn giản hóa: mỗi lần tra cache có trúng thì mất " + T_CACHE + " ns, trượt thì mất " + T_DRAM + " ns (bỏ qua thời gian tra cache khi trượt)." }),
      ]),
      exampleCard("Ví dụ 7: thời gian truy xuất trung bình khi có cache", {
        given: "Cache mất " + T_CACHE + " ns, DRAM mất " + T_DRAM + " ns. Tỉ lệ trúng (hit rate: phần trăm truy xuất tìm thấy trong cache) là 90%. Tính thời gian trung bình một lần truy xuất; rồi thử với 95%.",
        steps: [
          ["Trong 100 lần truy xuất: 90 lần trúng (mỗi lần " + T_CACHE + " ns), 10 lần trượt (mỗi lần " + T_DRAM + " ns).", "Tỉ lệ 90% nghĩa là 90 trong 100."],
          ["Tổng thời gian = 90 × " + T_CACHE + " + 10 × " + T_DRAM + " = " + 90 * T_CACHE + " + " + 10 * T_DRAM + " = " + (90 * T_CACHE + 10 * T_DRAM) + " ns.", "Cộng thời gian của từng nhóm."],
          ["Trung bình = " + (90 * T_CACHE + 10 * T_DRAM) + " / 100 = " + dec1(AVG90) + " ns. Tức công thức t<sub>tb</sub> = h × " + T_CACHE + " + (1 − h) × " + T_DRAM + " với h = 0,9.", "Chia tổng cho số lần truy xuất."],
          ["Với 95%: 95 × " + T_CACHE + " + 5 × " + T_DRAM + " = " + (95 * T_CACHE + 5 * T_DRAM) + " ns, chia 100 được " + dec1(AVG95) + " ns.", "Cùng cách tính, chỉ đổi số lần trúng và trượt."],
        ],
        result: "90%: " + dec1(AVG90) + " ns; 95%: " + dec1(AVG95) + " ns (so với " + T_DRAM + " ns nếu không có cache).",
        check: "Kết quả phải nằm giữa " + T_CACHE + " ns và " + T_DRAM + " ns, và giảm khi tỉ lệ trúng tăng: " + dec1(AVG90) + " &gt; " + dec1(AVG95) + ". Đúng.",
        mistake: "Lấy trung bình cộng đơn giản của hai thời gian ((" + T_CACHE + " + " + T_DRAM + ") / 2 = " + (T_CACHE + T_DRAM) / 2 + " ns). Phải nhân từng thời gian với tần suất của nó.",
      }),
      tryCard("Tỉ lệ trúng chỉ 80%. Thời gian trung bình?", "0,8 × " + T_CACHE + " + 0,2 × " + T_DRAM + " = " + dec1(AVG80) + " ns."),
      p("<strong>Tóm ý:</strong> chỉ cần tỉ lệ trúng cao là thời gian trung bình gần với tốc độ của cache, dù phần lớn dung lượng vẫn là DRAM chậm."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác",
      el("h3", { text: "A. Mạch tăng địa chỉ burst" }),
      p("<strong>Cách dùng:</strong> nhập địa chỉ nền (hex, tối đa 7FFF vì có 15 bit địa chỉ), rồi nhấn “Xung CK”. <em>Trước mỗi lần nhấn</em>, hãy đoán địa chỉ kế tiếp (có thể gõ vào ô “Dự đoán”). Quan sát hai cổng XOR: Q = 1 thì đảo bit địa chỉ, Q = 0 thì giữ."),
      burstWidget(),
      el("h3", { text: "B. Cache trúng hay trượt (mô hình đơn giản, mở rộng ngoài giáo trình)" }),
      p("Kéo thanh trượt tỉ lệ trúng và xem thời gian trung bình của 10 lần truy xuất. Ô xanh là trúng cache, ô đỏ là trượt (phải xuống DRAM). <strong>Dự đoán trước:</strong> tỉ lệ trúng giảm từ 90% xuống 50% thì thời gian trung bình có tăng gấp đôi không?"),
      cacheWidget(),
      tryCard("Kéo thanh trượt về 50%. Thời gian trung bình là bao nhiêu, và gấp mấy lần so với 90%?", dec1(AVG50) + " ns, khoảng " + (AVG50 / AVG90).toFixed(1).replace(".", ",") + " lần so với " + dec1(AVG90) + " ns. Chỉ giảm 40 điểm phần trăm trúng mà chậm hơn nhiều lần, vì mỗi lần trượt đắt gấp " + T_DRAM / T_CACHE + " lần lần trúng."),
      p("<strong>Tóm ý:</strong> burst chỉ XOR hai bit thấp với bộ đếm, bit cao đi thẳng; thời gian trung bình với cache phụ thuộc mạnh vào tỉ lệ trúng."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("sync-sram-cache", [
      {
        prompt: "Khác biệt cơ bản của SRAM đồng bộ so với SRAM không đồng bộ là:",
        options: [
          { label: "Có thanh ghi chốt tín hiệu theo clock" },
          { label: "Dùng tụ điện để lưu bit" },
          { label: "Không cần địa chỉ" },
          { label: "Không bay hơi" },
        ],
        answer: 0,
        hint: "Nhớ tiếng còi và chiếc máy ảnh.",
        explanation: "SRAM đồng bộ có thanh ghi chốt địa chỉ, Write, Enable, dữ liệu vào tại cạnh lên CK. Ma trận nhớ vẫn là flip-flop, vẫn bay hơi (dùng tụ là DRAM).",
      },
      {
        prompt: "Địa chỉ nền có A<sub>1</sub>A<sub>0</sub> = 01. Hai bit thấp của địa chỉ thứ ba trong burst (Q<sub>1</sub>Q<sub>0</sub> = 10) là:",
        options: [{ label: "10" }, { label: "11" }, { label: "00" }, { label: "01" }],
        answer: 1,
        hint: "Tính 01 ⊕ 10 từng bit.",
        explanation: "A₀: 1 ⊕ 0 = 1; A₁: 0 ⊕ 1 = 1. Ghép lại 11.",
      },
      {
        prompt: "SRAM pipelined khác flow-through ở chỗ:",
        options: [
          { label: "Có thanh ghi dữ liệu ra" },
          { label: "Có burst" },
          { label: "Có cache" },
          { label: "Không có clock" },
        ],
        answer: 0,
        hint: "Dữ liệu ra ở cùng chu kỳ hay trễ một chu kỳ?",
        explanation: "Pipelined thêm thanh ghi dữ liệu ra nên dữ liệu xuất ở cạnh kế tiếp (trễ hơn một chu kỳ nhưng cho phép chồng lấn). Cả hai loại đều có clock; burst là tính năng riêng.",
      },
      {
        prompt: "Bộ nhớ cache thường được làm bằng:",
        options: [{ label: "DRAM" }, { label: "SRAM" }, { label: "ROM" }, { label: "EPROM" }],
        answer: 1,
        hint: "Cache cần tốc độ cao nhất có thể.",
        explanation: "SRAM nhanh hơn DRAM nên dùng cho cache (dù đắt và nhỏ). ROM và EPROM chủ yếu để đọc, không hợp làm kho tạm ghi liên tục.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập",
      exercise(
        "Bài 1 (dễ): burst từ địa chỉ " + h4(0x7ffc),
        "Địa chỉ nền " + h4(0x7ffc) + ". Liệt kê 4 địa chỉ burst.",
        ["Hai bit thấp của địa chỉ nền là bao nhiêu? (xem chữ số hex cuối C = 1100)."],
        "A<sub>1</sub>A<sub>0</sub> = 00 nên chuỗi tăng dần: <strong>" + EX1.map(h4).join(", ") + "</strong>.",
      ),
      exercise(
        "Bài 2 (vừa): burst từ địa chỉ " + h4(0x00a3),
        "Địa chỉ nền " + h4(0x00a3) + ". Liệt kê 4 địa chỉ burst.",
        ["Chữ số hex cuối là 3 = 0011, nên A<sub>1</sub>A<sub>0</sub> = 11.", "Dùng hàng 11 của bảng burst: 11, 10, 01, 00."],
        "A<sub>1</sub>A<sub>0</sub> = 11, chuỗi hai bit thấp 11, 10, 01, 00: <strong>" + EX2.map(h4).join(", ") + "</strong>. Chuỗi đi <em>giảm</em> vì quay vòng trong nhóm 4.",
      ),
      exercise(
        "Bài 3 (vừa): mở rộng burst",
        "Vì sao bộ tăng địa chỉ chỉ thay đổi 2 bit thấp? Nếu muốn burst 8 ô thì phải đổi gì?",
        ["Bộ đếm n bit đếm được bao nhiêu giá trị?"],
        "Hai bit đủ để đếm 4 giá trị (00 đến 11), tương ứng 4 ô. Burst 8 ô cần bộ đếm 3 bit và 3 cổng XOR cho A<sub>2</sub>A<sub>1</sub>A<sub>0</sub>; khi đó chuỗi quay vòng trong nhóm 8.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời): vì sao cache làm cả hệ thống nhanh hơn?",
        "Thêm một bộ nhớ nhỏ (cache) vào mà bộ nhớ chính không đổi, vì sao hệ thống lại nhanh hơn? Hãy giải thích bằng lời của bạn, có thể kèm con số từ ví dụ 7.",
        ["Chương trình thường dùng lại cùng lệnh hoặc dữ liệu nhiều lần (ví dụ vòng lặp).", "Phần lớn lần truy xuất được phục vụ bởi bộ nhớ nào, nhanh hay chậm?"],
        "Vì chương trình hay dùng lại dữ liệu, phần lớn truy xuất <strong>trúng cache</strong> và chỉ mất " + T_CACHE + " ns; chỉ số ít phải xuống DRAM (" + T_DRAM + " ns). Với tỉ lệ trúng 90%, thời gian trung bình là " + dec1(AVG90) + " ns thay vì " + T_DRAM + " ns.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>SRAM đồng bộ</strong> = SRAM thường + thanh ghi chốt địa chỉ, Write, Enable, dữ liệu vào tại cạnh lên CK; chỉ trạng thái tại cạnh mới quan trọng.",
        "<strong>Flow-through</strong>: dữ liệu ra ngay chu kỳ đó. <strong>Pipelined</strong>: có thanh ghi dữ liệu ra, trễ hơn một cạnh nhưng cho phép chồng lấn.",
        "<strong>Burst</strong> = bộ đếm 2 bit + hai XOR trên hai bit thấp; bit cao giữ nguyên. Nền 00 thì tăng dần, nền khác 00 thì quay vòng trong nhóm 4.",
        "<strong>Cache</strong> (L1 trong CPU, L2 lớn hơn) là SRAM nhỏ, nhanh chứa bản sao dữ liệu hay dùng; tỉ lệ trúng càng cao thì thời gian trung bình càng gần thời gian cache.",
        "Bài kế tiếp: bộ nhớ chính thường là DRAM, mỗi bit nhớ bằng một tụ điện nhỏ bị rò điện nên phải được làm tươi.",
      ]),
    ),
  );
}

// ============================================================================
// Local widgets
// ============================================================================
const SVG_NS = "http://www.w3.org/2000/svg";
function svgText(svg, x, y, s, { size = 12, fill = COLORS.text2, anchor = "middle", weight = "400" } = {}) {
  const t = document.createElementNS(SVG_NS, "text");
  t.setAttribute("x", x);
  t.setAttribute("y", y);
  t.setAttribute("font-size", size);
  t.setAttribute("font-family", "Inter");
  t.setAttribute("fill", fill);
  t.setAttribute("text-anchor", anchor);
  t.setAttribute("font-weight", weight);
  t.textContent = s;
  svg.appendChild(t);
}

// Burst address generator: base address -> Q1Q0 counter -> two XOR gates.
function burstWidget() {
  const state = { base: 0x1236, q: 0, note: "", ok: true };
  const root = el("div", { class: "card", style: { padding: "12px", marginTop: "8px" } });

  function parseBase(text) {
    const s = text.trim();
    if (!/^[0-9a-fA-F]{1,4}$/.test(s)) return null;
    const v = parseInt(s, 16);
    return v <= MAX_ADDR ? v : null;
  }

  const input = el("input", { type: "text", value: "1236", maxlength: "4", "aria-label": "Địa chỉ nền (hex)", style: { width: "70px", fontFamily: "monospace", fontSize: "1em", padding: "4px" } });
  const guess = el("input", { type: "text", maxlength: "4", placeholder: "VD 1237", "aria-label": "Dự đoán địa chỉ kế tiếp", style: { width: "80px", fontFamily: "monospace", fontSize: "1em", padding: "4px" } });
  const btnLoad = el("button", { class: "btn", text: "Đặt địa chỉ nền" });
  const btnClk = el("button", { class: "btn btn-primary", text: "Xung CK" });
  const btnReset = el("button", { class: "btn", text: "Đặt lại Q = 00" });
  const view = el("div");

  btnLoad.addEventListener("click", () => {
    const v = parseBase(input.value);
    if (v == null) {
      state.note = "Địa chỉ không hợp lệ: nhập 1 đến 4 chữ số hex, giá trị tối đa 7FFF.";
      state.ok = false;
    } else {
      state.base = v;
      state.q = 0;
      state.note = "Đã đặt địa chỉ nền " + h4(v) + ". Q = 00: ô đầu tiên của burst chính là địa chỉ nền.";
      state.ok = true;
    }
    draw();
  });
  btnReset.addEventListener("click", () => {
    state.q = 0;
    state.note = "Bộ đếm về 00.";
    state.ok = true;
    draw();
  });
  btnClk.addEventListener("click", () => {
    if (state.q === 3) {
      state.q = 0;
      state.note = "Hết burst: đủ 4 địa chỉ. Bộ đếm quay về 00; muốn burst mới hãy đặt địa chỉ nền mới.";
      state.ok = true;
      draw();
      return;
    }
    const next = burstAddr(state.base, state.q + 1);
    const g = guess.value.trim();
    if (g) {
      const gv = parseBase(g);
      state.note = gv === next ? "Dự đoán đúng: " + h4(next) + "." : "Dự đoán chưa đúng. Địa chỉ kế là " + h4(next) + ": hãy kiểm tra từng bit XOR.";
      state.ok = gv === next;
      guess.value = "";
    } else {
      state.note = "";
      state.ok = true;
    }
    state.q += 1;
    draw();
  });

  function circuit() {
    const base = state.base;
    const a1 = (base >> 1) & 1, a0 = base & 1;
    const q1 = (state.q >> 1) & 1, q0 = state.q & 1;
    const o1 = a1 ^ q1, o0 = a0 ^ q0;
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 460 215");
    svg.style.cssText = "width:100%;max-width:460px;min-width:320px;display:block";
    const rows = [
      { y: 20, a: a1, q: q1, o: o1, an: "A₁", qn: "Q₁", on: "A₁(burst)" },
      { y: 105, a: a0, q: q0, o: o0, an: "A₀", qn: "Q₀", on: "A₀(burst)" },
    ];
    for (const r of rows) {
      const g = drawGate(svg, "XOR", 190, r.y);
      drawWire(svg, [{ x: 62, y: g.inA.y }, { x: g.inA.x, y: g.inA.y }], r.a);
      drawWire(svg, [{ x: 62, y: g.inB.y }, { x: g.inB.x, y: g.inB.y }], r.q);
      drawPort(svg, 50, g.inA.y, r.an + " (nền)", r.a, { r: 11 });
      drawPort(svg, 50, g.inB.y, r.qn + " (đếm)", r.q, { r: 11 });
      drawWire(svg, [{ x: g.out.x, y: g.out.y }, { x: 360, y: g.out.y }], r.o);
      drawPort(svg, 372, g.out.y, r.on, r.o, { r: 11 });
    }
    drawWire(svg, [{ x: 20, y: 196 }, { x: 420, y: 196 }], null);
    svgText(svg, 220, 189, "A₂ … A₁₄: đi thẳng, không đổi", { size: 11 });
    return svg;
  }

  function draw() {
    clear(view);
    const list = burstList(state.base);
    view.appendChild(circuit());
    view.appendChild(
      el("p", { class: "mono", style: { margin: "6px 0" }, html: "Q₁Q₀ = <strong>" + b2(state.q) + "</strong> &nbsp; ⇒ &nbsp; địa chỉ đang truy xuất = <strong>" + h4(list[state.q]) + "</strong> (" + bin(list[state.q], ADDR_BITS).replace(/(.{4})(?=.)/g, "$1 ") + ")" }),
    );
    view.appendChild(
      el("div", { style: { display: "flex", gap: "6px", flexWrap: "wrap", margin: "6px 0" } },
        list.map((a, i) => {
          const seen = i <= state.q;
          return el("div", {
            class: "mono",
            style: {
              padding: "6px 10px",
              borderRadius: "8px",
              border: "2px solid " + (i === state.q ? COLORS.peachDeep : COLORS.border),
              background: seen ? COLORS.butter : COLORS.surface2,
              color: seen ? COLORS.text : COLORS.text3,
              fontWeight: i === state.q ? "700" : "400",
            },
            text: seen ? h4(a) : "????",
          });
        })),
    );
    if (state.note) {
      view.appendChild(el("div", { class: "small", style: { padding: "6px 8px", borderRadius: "8px", background: state.ok ? COLORS.successBg : COLORS.errorBg }, text: state.note }));
    }
  }

  root.appendChild(el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", marginBottom: "8px" } }, [
    el("label", { html: "Nền 0x " }), input, btnLoad,
    el("label", { html: "Dự đoán địa chỉ kế 0x " }), guess,
    btnClk, btnReset,
  ]));
  root.appendChild(view);
  draw();
  return root;
}

// Cache hit/miss: 10 accesses, slider for the hit rate (multiples of 10 %).
function cacheWidget() {
  let hit = 90;
  const root = el("div", { class: "card", style: { padding: "12px", marginTop: "8px" } });
  const slider = el("input", { type: "range", min: "0", max: "100", step: "10", value: String(hit), "aria-label": "Tỉ lệ trúng cache (%)", style: { width: "100%", maxWidth: "340px" } });
  const view = el("div");
  slider.addEventListener("input", () => {
    hit = Number(slider.value);
    draw();
  });
  function box(label, sub, color) {
    return el("div", { style: { padding: "8px 12px", borderRadius: "10px", background: color, textAlign: "center", minWidth: "90px" } }, [
      el("div", { style: { fontWeight: "700" }, text: label }),
      el("div", { class: "small", text: sub }),
    ]);
  }
  function draw() {
    clear(view);
    const hits = hit / 10;
    const avg = avgNs(hit);
    view.appendChild(
      el("div", { style: { display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap", margin: "8px 0" } }, [
        box("CPU", "cần dữ liệu", COLORS.lavender),
        el("span", { text: "→" }),
        box("Cache", "nhỏ, " + T_CACHE + " ns", COLORS.mint),
        el("span", { text: "→" }),
        box("DRAM", "lớn, " + T_DRAM + " ns", COLORS.peach),
      ]),
    );
    view.appendChild(
      el("div", { style: { display: "flex", gap: "4px", flexWrap: "wrap", margin: "8px 0" } },
        Array.from({ length: 10 }, (_, i) =>
          el("div", {
            class: "small",
            style: {
              width: "38px", height: "30px", lineHeight: "30px", textAlign: "center", borderRadius: "6px",
              background: i < hits ? COLORS.successBg : COLORS.errorBg,
              border: "1px solid " + (i < hits ? COLORS.success : COLORS.error),
            },
            text: i < hits ? "trúng" : "trượt",
          }))),
    );
    view.appendChild(
      el("p", { html: "Tỉ lệ trúng <strong>" + hit + "%</strong>: " + hits + " trúng × " + T_CACHE + " ns + " + (10 - hits) + " trượt × " + T_DRAM + " ns = " + (hits * T_CACHE + (10 - hits) * T_DRAM) + " ns cho 10 lần ⇒ trung bình <strong>" + dec1(avg) + " ns</strong>. Không có cache: " + T_DRAM + " ns." }),
    );
    view.appendChild(el("div", { class: "small text-2", text: "Thang tham chiếu: 0% trúng = " + dec1(AVG0) + " ns; 100% trúng = " + dec1(AVG100) + " ns." }));
  }
  root.appendChild(el("label", { style: { display: "block", fontWeight: "600", marginBottom: "4px" }, text: "Tỉ lệ trúng cache:" }));
  root.appendChild(slider);
  root.appendChild(view);
  draw();
  return root;
}

// ============================================================================
// Static pieces (same look as lessons 80-82)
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

// Simple table. rows = array of arrays (html strings).
function tableCard(head, rows, { wide = false } = {}) {
  return el("div", { style: { overflowX: "auto", margin: "8px 0" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: wide ? "100%" : "auto", minWidth: "240px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c) => el("td", {
        class: wide ? "" : "mono",
        style: { textAlign: wide ? "left" : "center" },
        html: String(c),
      }))))),
    ]),
  ]);
}

