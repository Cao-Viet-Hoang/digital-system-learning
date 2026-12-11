// Lesson 26: Mạch giải đa hợp (Demultiplexer – DEMUX).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, splitView, resetSectionCounter } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { demuxWidget, sub } from "../utils/mux.js";

const ov = (t) => `<span style="text-decoration:overline">${t}</span>`;

export default {
  id: "demultiplexer",
  order: 26,
  title: "Mạch giải đa hợp (Demultiplexer)",
  subtitle: "Một ngõ vào, nhiều ngõ ra: phân phối dữ liệu tới đúng một đường theo địa chỉ.",
  objective:
    "Hiểu mạch giải đa hợp (DEMUX) như chiều ngược của MUX; lập bảng chân trị và biểu thức cho DEMUX 1→2 và 1→4; thấy rõ quan hệ giữa DEMUX và decoder có ngõ Enable; và nhận ra các ứng dụng phân phối dữ liệu.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Khái niệm =====
  container.appendChild(
    section(
      "Mạch giải đa hợp là gì?",
      p(
        "Ở bài trước, <strong>MUX</strong> gom nhiều kênh về một đường. <strong>Mạch giải đa hợp (Demultiplexer, viết tắt DEMUX)</strong> làm chiều <em>ngược lại</em>: nhận <strong>một</strong> ngõ vào dữ liệu và đưa nó tới <em>đúng một</em> trong <strong>nhiều</strong> ngõ ra — đường nào được chọn là do các <strong>đường chọn (select)</strong> quyết định.",
      ),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Ý tưởng cốt lõi: " }),
        el("span", { html: "DEMUX giống một <em>vòi nước có van chia nhánh</em>: dòng nước (dữ liệu) chỉ chảy ra đúng một nhánh được mở; các nhánh còn lại đóng (ngõ ra = 0)." }),
      ]),
      p(
        "Quan hệ số lượng: với <strong>n đường chọn</strong> ta phân phối tới <strong>2ⁿ ngõ ra</strong>. 1 đường chọn → 2 ngõ ra (DEMUX 1→2); 2 đường chọn → 4 ngõ ra (DEMUX 1→4); 3 đường chọn → 8 ngõ ra.",
      ),
      p("Ứng dụng: nhận dữ liệu từ một đường truyền chung rồi tách về đúng thiết bị đích, phân phối xung nhịp/điều khiển tới từng khối, và ghép với MUX để truyền dữ liệu dồn kênh (bài tiếp theo)."),
    ),
  );

  // ===== 2. DEMUX 1->2 =====
  container.appendChild(
    section(
      "Mạch giải đa hợp 2 kênh ra (DEMUX 1→2)",
      p(
        "<strong>Bài toán:</strong> một ngõ vào dữ liệu D, một đường chọn S, hai ngõ ra Y₀ và Y₁. Khi <span class='mono'>S = 0</span>, dữ liệu D ra Y₀ (còn Y₁ = 0). Khi <span class='mono'>S = 1</span>, dữ liệu D ra Y₁ (còn Y₀ = 0).",
      ),
      p("<strong>Bảng chân trị:</strong>"),
      demuxTable(2),
      p("<strong>Biểu thức:</strong> mỗi ngõ ra là dữ liệu D nhân với một “điều kiện chọn”:"),
      el("div", { class: "card mono", style: { padding: "14px", textAlign: "center", lineHeight: "1.9", fontSize: "16px" } }, [
        el("div", { html: "Y₀ = " + ov("S") + " · D" }),
        el("div", { html: "Y₁ = S · D" }),
      ]),
      p("<strong>Cấu trúc cổng:</strong> 1 cổng NOT (tạo " + ov("S") + ") và 2 cổng AND 2 ngõ vào. Dữ liệu D là ngõ vào chung cho cả hai cổng AND; đường chọn S quyết định cổng nào được mở."),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Nhận xét: " }),
        el("span", { html: "Nếu D = 1 cố định, thì Y₀ = " + ov("S") + " và Y₁ = S — đúng bằng một <em>decoder 1→2</em>. Đây là manh mối cho quan hệ DEMUX ↔ decoder ở mục sau." }),
      ]),
      p("<strong>Thử nghiệm:</strong> bấm D để đổi dữ liệu, bấm S để chọn ngõ ra. Chú ý ngõ ra không được chọn luôn bằng 0."),
      demuxWidget(2),
      el("div", { class: "card card-soft-sky", style: { marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ minh hoạ 1: DEMUX 1→2 với S = 1", style: { marginTop: 0 } }),
        el("p", { html: "<strong>Đề:</strong> D = 1, S = 1. Tìm (Y₀, Y₁). Rồi đổi D = 0 và tìm lại." }),
        el("ol", {}, [
          el("li", { html: "Tính điều kiện chọn: S = 1 nên " + ov("S") + " = 0. <em>Vì sao hợp lệ:</em> NOT đảo bit, đảo 1 được 0." }),
          el("li", { html: "Y₀ = " + ov("S") + " · D = 0 · 1 = 0. <em>Vì sao:</em> AND có một ngõ vào bằng 0 thì ra 0, cổng của Y₀ đang đóng." }),
          el("li", { html: "Y₁ = S · D = 1 · 1 = 1. <em>Vì sao:</em> AND cho ra 1 chỉ khi cả hai ngõ vào bằng 1, cổng của Y₁ đang mở nên D đi qua." }),
        ]),
        el("p", { html: "<strong>Kết quả:</strong> (Y₀, Y₁) = (0, 1). Khi D = 0 (S vẫn = 1): Y₁ = 1 · 0 = 0, Y₀ = 0 · 0 = 0 ⇒ (0, 0)." }),
        el("p", { html: "<strong>Kiểm tra:</strong> đối chiếu bảng chân trị, hàng D = 1, S = 1 cho Y₀Y₁ = 01, hàng D = 0, S = 1 cho 00. Khớp. Ngõ ra Y₁ luôn bằng D khi S = 1, đúng ý “D đi theo đường được chọn”." }),
        el("p", { class: "small", html: "<strong>Lỗi thường gặp:</strong> với D = 0 mà cho rằng Y₀ = 1 vì “Y₀ không được chọn nên phải bằng 1”. Sai: ngõ ra không chọn luôn bằng 0, và ngõ ra được chọn chỉ bằng 1 khi D = 1." }),
      ]),
    ),
  );

  // ===== 3. DEMUX 1->4 =====
  container.appendChild(
    section(
      "Mạch giải đa hợp 4 kênh ngõ ra (DEMUX 1→4)",
      p(
        "Thêm một đường chọn, ta phân phối tới 4 ngõ ra. <strong>DEMUX 1→4</strong> có một ngõ vào D, <strong>hai đường chọn S₁S₀</strong>, và bốn ngõ ra Y₀…Y₃. Mã S₁S₀ chỉ ra ngõ ra nào nhận dữ liệu.",
      ),
      p("<strong>Bảng chân trị:</strong>"),
      demuxTable(4),
      p("<strong>Biểu thức</strong> — mỗi ngõ ra = D nhân với một minterm của hai đường chọn:"),
      el("div", { class: "card mono", style: { padding: "14px", textAlign: "center", lineHeight: "2.0", fontSize: "15px" } }, [
        el("div", { html: "Y₀ = " + ov("S₁") + ov("S₀") + " · D" }),
        el("div", { html: "Y₁ = " + ov("S₁") + "S₀ · D" }),
        el("div", { html: "Y₂ = S₁" + ov("S₀") + " · D" }),
        el("div", { html: "Y₃ = S₁S₀ · D" }),
      ]),
      p("<strong>Thử nghiệm:</strong> bấm D, rồi bấm S₁/S₀ để đưa dữ liệu tới từng ngõ ra."),
      demuxWidget(4),
      el("div", { class: "card card-soft-sky", style: { marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ minh hoạ 2: DEMUX 1→4 với S₁S₀ = 10", style: { marginTop: 0 } }),
        el("p", { html: "<strong>Đề:</strong> D = 1, S₁ = 1, S₀ = 0. Tìm Y₀Y₁Y₂Y₃. Rồi đổi D = 0." }),
        el("ol", {}, [
          el("li", { html: "Đọc mã chọn: S₁S₀ = 10₂ = 2 (bit 1 nặng 2, bit 0 nặng 1). <em>Vì sao:</em> đổi nhị phân sang thập phân; số 2 cho biết ngõ ra Y₂ được chọn." }),
          el("li", { html: "Tính minterm cho từng ngõ ra, với " + ov("S₀") + " = 1: Y₂ có minterm S₁" + ov("S₀") + " = 1 · 1 = 1, còn các minterm kia bằng 0 (mỗi minterm khác có ít nhất một thừa số bằng 0). <em>Vì sao:</em> với một mã chọn, đúng một minterm bằng 1." }),
          el("li", { html: "Nhân với D = 1: Y₂ = 1 · 1 = 1; Y₀ = Y₁ = Y₃ = 0 · 1 = 0. <em>Vì sao:</em> Y<sub>k</sub> = minterm · D." }),
        ]),
        el("p", { html: "<strong>Kết quả:</strong> Y₀Y₁Y₂Y₃ = 0010. Với D = 0: mọi Y<sub>k</sub> = minterm · 0 = 0 ⇒ 0000." }),
        el("p", { html: "<strong>Kiểm tra:</strong> hàng D = 1, S₁S₀ = 10 của bảng chân trị có Y₂ được tô đậm bằng 1, các cột khác 0. Thử cả 8 tổ hợp (D, S₁, S₀), biểu thức của bốn ngõ ra đều khớp bảng chân trị." }),
        el("p", { class: "small", html: "<strong>Lỗi thường gặp:</strong> đọc 10₂ thành Y₁ vì “bit 1 đứng đầu”. Sai: ở đây Y₀ ứng với mã 00 nên mã 10₂ = 2 ứng với Y₂ (đếm từ 0)." }),
      ]),
    ),
  );

  // ===== 4. DEMUX vs Decoder =====
  container.appendChild(
    section(
      "Quan hệ giữa DEMUX và Decoder",
      p(
        "DEMUX và decoder có ngõ cho phép (Enable) là <strong>cùng một mạch</strong>, chỉ khác cách gọi tên các chân:",
      ),
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-sky" }, [
          el("h3", { text: "Decoder có Enable", style: { marginTop: 0 } }),
          el("p", { html: "Ngõ vào: <span class='mono'>E</span> (cho phép) và các bit địa chỉ. Ngõ ra Y<sub>k</sub> = E · (minterm địa chỉ). Khi E = 0, mọi ngõ ra = 0." }),
        ]),
        el("div", { class: "card card-soft-mint" }, [
          el("h3", { text: "DEMUX", style: { marginTop: 0 } }),
          el("p", { html: "Đưa <strong>dữ liệu D vào chân Enable</strong>, các bit địa chỉ trở thành <strong>đường chọn</strong>. Khi đó Y<sub>k</sub> = D · (minterm chọn) — dữ liệu D xuất hiện ở đúng ngõ ra được chọn." }),
        ]),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
        el("strong", { text: "Kết luận: " }),
        el("span", { html: "Một IC như <strong>74LS138</strong> (decoder 3→8 có Enable) chính là một DEMUX 1→8 khi ta dùng chân Enable làm ngõ vào dữ liệu. Vì vậy datasheet thường ghi “Decoder/Demultiplexer”." }),
      ]),
      el("div", { class: "card card-soft-sky", style: { marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ minh hoạ 3: dùng decoder 2→4 có Enable làm DEMUX", style: { marginTop: 0 } }),
        el("p", { html: "<strong>Đề:</strong> decoder 2→4 có Enable E, ngõ ra tích cực mức 1. Ta nối E = D và giữ địa chỉ cố định A₁A₀ = 10. Dữ liệu D lần lượt là 1, 0, 1, 1. Tìm Y₀Y₁Y₂Y₃ ở mỗi lần." }),
        el("div", { style: { overflowX: "auto" } }, [
          el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "13.5px" } }, [
            el("thead", {}, [el("tr", {}, ["Lần", "D = E", "A₁A₀", "Y₀Y₁Y₂Y₃"].map((h) => el("th", { html: h })))]),
            el("tbody", {}, [
              ["1", "1", "10", "0010"],
              ["2", "0", "10", "0000"],
              ["3", "1", "10", "0010"],
              ["4", "1", "10", "0010"],
            ].map((r) => el("tr", {}, r.map((c) => el("td", { class: "mono", style: { textAlign: "center" }, text: c }))))),
          ]),
        ]),
        el("ol", { style: { marginTop: "8px" } }, [
          el("li", { html: "Địa chỉ 10₂ = 2 nên minterm của Y₂ = 1, các minterm khác = 0. <em>Vì sao:</em> decoder chỉ bật đúng minterm của địa chỉ." }),
          el("li", { html: "Y<sub>k</sub> = E · minterm. Khi E = 1: Y₂ = 1. Khi E = 0: mọi Y<sub>k</sub> = 0. <em>Vì sao:</em> AND với E = 0 luôn ra 0, đúng như “ngõ ra không chọn bằng 0”." }),
        ]),
        el("p", { html: "<strong>Kết quả:</strong> Y₂ chép lại đúng dãy 1, 0, 1, 1 của D; ba ngõ ra còn lại luôn bằng 0. Đó chính là DEMUX 1→4 với S₁S₀ = 10." }),
        el("p", { html: "<strong>Kiểm tra:</strong> so với DEMUX 1→4 có D, S₁S₀ = 10 (Ví dụ minh hoạ 2): cùng cho 0010 khi D = 1 và 0000 khi D = 0. Hai mạch trùng nhau." }),
        el("p", { class: "small", html: "<strong>Lỗi thường gặp:</strong> với IC 74LS138/139 (ngõ ra tích cực mức 0), các ngõ ra không chọn nằm ở mức 1 chứ không phải 0. Nếu đưa D vào chân Enable tích cực mức 0 (" + ov("G") + " của 139, " + ov("G₂A") + " của 138) thì ngõ ra được chọn bằng đúng D; nếu đưa D vào G₁ của 138 thì ngõ ra được chọn là D đảo. Cần đọc datasheet trước khi dùng." }),
      ]),
    ),
  );

  // ===== 5. Ứng dụng =====
  container.appendChild(
    section(
      "Ứng dụng tiêu biểu",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-butter" }, [
          el("h3", { text: "Tách dữ liệu ở đầu nhận", style: { marginTop: 0 } }),
          el("p", { html: "Dữ liệu từ một đường truyền chung được DEMUX phân về đúng thiết bị đích theo địa chỉ — bộ đôi với MUX ở đầu gửi." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "Phân phối xung / điều khiển", style: { marginTop: 0 } }),
          el("p", { html: "Đưa một tín hiệu điều khiển (hoặc xung nhịp) tới đúng một khối trong nhiều khối, chọn bằng địa chỉ." }),
        ]),
        el("div", { class: "card card-soft-lavender" }, [
          el("h3", { text: "Giải mã địa chỉ", style: { marginTop: 0 } }),
          el("p", { html: "Ở dạng decoder, DEMUX chọn đúng một chip nhớ / thiết bị ngoại vi theo địa chỉ trong hệ vi xử lý." }),
        ]),
        el("div", { class: "card card-soft-sky" }, [
          el("h3", { text: "Vi mạch thực tế", style: { marginTop: 0 } }),
          el("p", { html: "<strong>74LS139</strong>: hai DEMUX/decoder 1→4. <strong>74LS138</strong>: DEMUX/decoder 1→8. Ngõ ra thường tích cực mức 0." }),
        ]),
      ]),
    ),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❶ Tưởng ngõ ra không chọn “giữ giá trị cũ”", style: { marginTop: 0 } }),
          el("p", { html: "Ngõ ra không được chọn luôn bằng <strong>0</strong> (mức không tích cực), không giữ dữ liệu trước đó. DEMUX là mạch tổ hợp, không có nhớ." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❷ Lẫn chiều với MUX", style: { marginTop: 0 } }),
          el("p", { html: "DEMUX: <em>một vào → nhiều ra</em>. Nếu thấy nhiều ngõ vào dữ liệu, đó là MUX chứ không phải DEMUX." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❸ Quên cực tính ngõ ra", style: { marginTop: 0 } }),
          el("p", { html: "Nhiều IC (74LS138/139) có ngõ ra <em>tích cực mức 0</em>: đường được chọn ở mức 0, các đường khác ở mức 1. Đọc kỹ datasheet." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❹ Nhầm số đường chọn", style: { marginTop: 0 } }),
          el("p", { html: "DEMUX 1→8 cần 3 đường chọn (2³ = 8). Dùng n = log₂(số ngõ ra)." }),
        ]),
      ]),
    ),
  );

  // ===== 7. Quiz =====
  container.appendChild(
    quizSection("demultiplexer", [
      {
        prompt: "Mạch giải đa hợp (DEMUX) có cấu trúc nào?",
        options: [
          { label: "Nhiều ngõ vào, một ngõ ra" },
          { label: "Một ngõ vào dữ liệu, nhiều ngõ ra" },
          { label: "Một ngõ vào, một ngõ ra" },
          { label: "Không có đường chọn" },
        ],
        answer: 1,
        hint: "DEMUX là chiều ngược của MUX.",
        explanation: "DEMUX nhận một dữ liệu và phân phối tới đúng một trong nhiều ngõ ra.",
      },
      {
        prompt: "DEMUX 1→2 với Y₀ = " + ov("S") + "·D, Y₁ = S·D. Khi S = 0, D = 1 thì (Y₀, Y₁) = ?",
        options: [{ label: "(0, 0)" }, { label: "(1, 0)" }, { label: "(0, 1)" }, { label: "(1, 1)" }],
        answer: 1,
        hint: "S = 0 ⇒ " + ov("S") + " = 1.",
        explanation: "Y₀ = " + ov("S") + "·D = 1·1 = 1; Y₁ = S·D = 0·1 = 0 ⇒ (1, 0).",
      },
      {
        prompt: "Với DEMUX 1→4, đường chọn S₁S₀ = 11 thì dữ liệu D ra ngõ nào?",
        options: [{ label: "Y₀" }, { label: "Y₁" }, { label: "Y₂" }, { label: "Y₃" }],
        answer: 3,
        hint: "11 nhị phân = 3.",
        explanation: "S₁S₀ = 11 = 3 ⇒ D ra Y₃; các ngõ còn lại bằng 0.",
      },
      {
        prompt: "Một decoder 3→8 có ngõ Enable trở thành DEMUX khi ta dùng chân nào làm ngõ vào dữ liệu?",
        options: [
          { label: "Một bit địa chỉ" },
          { label: "Chân Enable (cho phép)" },
          { label: "Một ngõ ra" },
          { label: "Chân nguồn V_CC" },
        ],
        answer: 1,
        hint: "Dữ liệu nhân vào mọi minterm — giống vai trò của Enable.",
        explanation: "Đưa dữ liệu vào Enable, các bit địa chỉ thành đường chọn ⇒ decoder hoạt động như DEMUX 1→8.",
      },
      {
        prompt: "Ngõ ra KHÔNG được chọn của một DEMUX (ngõ ra tích cực mức 1) có giá trị?",
        options: [
          { label: "Bằng dữ liệu D" },
          { label: "Giữ giá trị trước đó" },
          { label: "Luôn bằng 0" },
          { label: "Lơ lửng (cao trở)" },
        ],
        answer: 2,
        hint: "DEMUX là mạch tổ hợp, không có nhớ.",
        explanation: "Chỉ ngõ ra được chọn bằng D; mọi ngõ ra khác bằng 0.",
      },
      {
        prompt: "DEMUX 1→16 cần bao nhiêu đường chọn?",
        options: [{ label: "2" }, { label: "3" }, { label: "4" }, { label: "16" }],
        answer: 2,
        hint: "n = log₂(số ngõ ra).",
        explanation: "16 = 2⁴ ⇒ cần 4 đường chọn.",
      },
    ]),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>DEMUX (giải đa hợp)</strong> = chiều ngược của MUX: một ngõ vào dữ liệu → đúng một trong nhiều ngõ ra, chọn bằng đường chọn.",
        "<strong>n đường chọn → 2ⁿ ngõ ra</strong>: 1→2, 1→4, 1→8…",
        "DEMUX 1→2: <span class='mono'>Y₀ = " + ov("S") + "·D, Y₁ = S·D</span>. DEMUX 1→4: Y<sub>k</sub> = (minterm chọn) · D.",
        "Ngõ ra không được chọn luôn bằng <strong>0</strong> — DEMUX là mạch tổ hợp, không có nhớ.",
        "<strong>Decoder có Enable = DEMUX</strong>: dữ liệu vào chân Enable, địa chỉ thành đường chọn (ví dụ 74LS138, 74LS139).",
        "Ứng dụng: tách dữ liệu ở đầu nhận, phân phối xung/điều khiển, giải mã địa chỉ.",
      ]),
    ),
  );
}

// ============================================================================
// Helpers
// ============================================================================

// Truth table for a DEMUX (n = 2 or 4): D and select bits → all outputs.
function demuxTable(n) {
  const selCount = Math.round(Math.log2(n));
  const headers = ["D"];
  if (selCount === 1) headers.push("S");
  else headers.push("S₁", "S₀");
  for (let i = 0; i < n; i++) headers.push("Y" + sub(i));

  const rows = [];
  for (const d of [0, 1]) {
    for (let v = 0; v < n; v++) {
      const selBits = selCount === 1 ? [v] : [(v >> 1) & 1, v & 1];
      const ys = Array(n).fill(0);
      ys[v] = d;
      rows.push({ d, selBits, ys, sel: v });
    }
  }

  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "13.5px" } }, [
      el("thead", {}, [el("tr", {}, headers.map((h) => el("th", { html: h })))]),
      el("tbody", {}, rows.map((r) =>
        el("tr", {}, [
          el("td", { class: "mono", style: { textAlign: "center", background: r.d ? COLORS.logic1Bg : COLORS.logic0Bg }, text: String(r.d) }),
          ...r.selBits.map((b) =>
            el("td", { class: "mono", style: { textAlign: "center", background: b ? COLORS.logic1Bg : COLORS.logic0Bg }, text: String(b) }),
          ),
          ...r.ys.map((v, i) =>
            el("td", {
              class: "mono",
              style: {
                textAlign: "center",
                fontWeight: i === r.sel ? "700" : "400",
                background: i === r.sel ? COLORS.surface2 : COLORS.surface,
                color: i === r.sel ? COLORS.text : COLORS.text3,
              },
              text: String(v),
            }),
          ),
        ]),
      )),
    ]),
    el("p", { class: "small text-3", style: { textAlign: "center", marginTop: "6px" }, html: "Cột ngõ ra được chọn (tô đậm) bằng dữ liệu D; các ngõ ra khác luôn bằng 0." }),
  ]);
}
