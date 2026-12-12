// Lesson 75 (C10-L2, tùy chọn): Công suất tiêu tán, thời gian trễ truyền và hệ số tải (fan-out).
// Dàn ý: docs/outlines/C10-C11.md, mục C10-L2. Số liệu tính trong js/utils/logic-families.js.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { drawGate, drawWire } from "../utils/gates.js";
import { timingDiagram } from "../utils/waveform.js";
import { formatSI, formatTime } from "../utils/units.js";
import {
  IC_7400,
  IC_74LS00,
  fanOut,
  loadCurrents,
  avgDelay,
  notChain,
} from "../utils/logic-families.js";

const SVG_NS = "http://www.w3.org/2000/svg";

export default {
  id: "power-delay-fanout",
  order: 75,
  title: "Công suất, trễ truyền và fan-out",
  subtitle: "Một cổng logic tốn bao nhiêu điện, chạy nhanh cỡ nào, và “gánh” được bao nhiêu cổng khác?",
  objective:
    "Tính công suất tiêu tán của cổng từ dòng nguồn; giải thích tPLH, tPHL và cộng trễ qua chuỗi cổng; tính tích công suất–tốc độ; tính hệ số tải (fan-out) từ bốn dòng IIH, IIL, IOH, IOL; so sánh TTL và CMOS về công suất và tốc độ.",
  render,
};

// ---- ký hiệu hay dùng (chỉ số dưới bằng HTML) ----
const S = {
  ICC: "I<sub>CC</sub>",
  ICCH: "I<sub>CCH</sub>",
  ICCL: "I<sub>CCL</sub>",
  VCC: "V<sub>CC</sub>",
  PD: "P<sub>D</sub>",
  tPLH: "t<sub>PLH</sub>",
  tPHL: "t<sub>PHL</sub>",
  tp: "t<sub>p</sub>",
  IIH: "I<sub>IH</sub>",
  IIL: "I<sub>IL</sub>",
  IOH: "I<sub>OH</sub>",
  IOL: "I<sub>OL</sub>",
};

function render(container) {
  resetSectionCounter();
  clear(container);

  container.appendChild(sectionObjectives());
  container.appendChild(sectionIntuition());
  container.appendChild(sectionPower());
  container.appendChild(sectionDelay());
  container.appendChild(sectionFanout());
  container.appendChild(sectionDemos());
  container.appendChild(sectionQuiz());
  container.appendChild(sectionExercises());
  container.appendChild(sectionSummary());
}

// ============================================================================
// Helpers dùng chung trong bài
// ============================================================================

// Thẻ ví dụ từng bước: đề -> các bước (kèm "vì sao hợp lệ") -> kết quả/kiểm tra ẩn -> biến thể tự thử.
function exampleCard(title, { given, steps, result, check, mistake, tryIt }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html: "<strong>Đề:</strong> " + given }),
    el("div", { style: { overflowX: "auto" } }, [
      el(
        "ol",
        { style: { lineHeight: "1.7", paddingLeft: "20px" } },
        steps.map(([a, b]) => el("li", { html: a + "<br><span class='small text-3'>Vì sao hợp lệ: " + b + "</span>" })),
      ),
    ]),
    el("details", {}, [
      el("summary", { text: "Xem kết quả và kiểm tra", style: { cursor: "pointer", fontWeight: "600" } }),
      el("p", { html: "<strong>Kết quả:</strong> " + result }),
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
    ]),
    tryIt
      ? el("div", { class: "card", style: { padding: "10px", marginTop: "8px", background: COLORS.surface } }, [
          el("div", { html: "<strong>Tự thử (hãy tính trước khi mở đáp án):</strong> " + tryIt.q }),
          el("details", { style: { marginTop: "4px" } }, [
            el("summary", { class: "small", text: "Đáp án", style: { cursor: "pointer", color: COLORS.text2 } }),
            el("div", { class: "small", style: { paddingTop: "4px" }, html: tryIt.a }),
          ]),
        ])
      : null,
  ]);
}

// Khối "Ý chính" ở cuối mỗi phần lớn.
function keyIdea(html) {
  return el("div", { class: "alert alert-info", style: { marginTop: "12px" } }, [
    el("strong", { text: "Ý chính: " }),
    el("span", { html }),
  ]);
}

// Hộp lưu ý khi đối chiếu giáo trình.
function textbookNote(html) {
  return el("div", { class: "alert alert-warning", style: { marginTop: "12px" } }, [
    el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
    el("span", { html }),
  ]);
}

// Hộp "Lỗi thường gặp".
function pitfall(html) {
  return el("div", { class: "alert alert-error", style: { marginTop: "12px" } }, [
    el("strong", { text: "Lỗi thường gặp: " }),
    el("span", { html }),
  ]);
}

function svgNode(tag, attrs = {}, parent) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

function svgText(parent, x, y, text, { size = 11, fill = COLORS.text2, anchor = "middle", weight = "400" } = {}) {
  const t = svgNode("text", { x, y, "font-size": size, "font-family": "Inter, sans-serif", fill, "text-anchor": anchor, "font-weight": weight }, parent);
  t.textContent = text;
  t.style.pointerEvents = "none";
  return t;
}

// ============================================================================
// 1. Mục tiêu bài học
// ============================================================================
function sectionObjectives() {
  return section(
    "Mục tiêu bài học",
    el("div", { class: "alert alert-info" }, [
      el("strong", { text: "Tùy chọn – mở rộng điện tử. " }),
      el("span", {
        text: "Bài này thiên về điện tử. Bạn vẫn có thể học tiếp các bài sau nếu bỏ qua nó, nhưng nếu muốn hiểu vì sao mạch thật có giới hạn về điện năng, tốc độ và số cổng nối vào nhau, hãy đọc.",
      }),
    ]),
    p("Sau bài này, bạn có thể:"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>Tính</strong> công suất tiêu tán " + S.PD + " của một cổng từ dòng nguồn " + S.ICC + "." }),
      el("li", { html: "<strong>Giải thích</strong> " + S.tPLH + ", " + S.tPHL + " và <strong>cộng</strong> trễ qua một chuỗi cổng nối tiếp." }),
      el("li", { html: "<strong>Tính</strong> tích công suất–tốc độ để so sánh hai họ IC." }),
      el("li", { html: "<strong>Tính</strong> hệ số tải (fan-out) từ bốn dòng " + [S.IIH, S.IIL, S.IOH, S.IOL].join(", ") + "." }),
      el("li", { html: "<strong>So sánh</strong> TTL và CMOS về công suất và tốc độ." }),
    ]),
    p(
      "<span class='small text-2'>Bạn cần nhớ từ bài trước: <em>họ IC</em> (nhóm IC cùng công nghệ, ví dụ TTL hoặc CMOS), <em>cổng thúc</em> (cổng xuất tín hiệu ra) và <em>cổng tải</em> (cổng nhận tín hiệu). Từ bài về dạng sóng: chu kỳ T = 1/f.</span>",
    ),
  );
}

// ============================================================================
// 2. Vấn đề trực giác
// ============================================================================
function sectionIntuition() {
  return section(
    "Vấn đề trực giác: ổ cắm điện và trò chuyền tin",
    p(
      "Một ổ cắm điện chỉ chịu được một số thiết bị cắm chung. Cắm quá nhiều, dây nóng lên và điện áp tụt. Ngõ ra của một cổng logic cũng vậy: nối càng nhiều ngõ vào vào nó, nó càng phải “gánh” nhiều dòng điện.",
    ),
    p(
      "Còn tốc độ thì giống trò chuyền tin: một bạn thì thầm cho bạn kế bên, bạn đó thì thầm tiếp. Mỗi người truyền mất một chút thời gian, nên người cuối cùng nhận tin <em>trễ</em> hơn người đầu. Tín hiệu đi qua nhiều cổng cũng bị trễ dần.",
    ),
    el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
      el("strong", { text: "Chỗ ví von khác thực tế: " }),
      el("span", {
        text: "người trong trò chơi có thể truyền tin sai, còn cổng logic truyền đúng mức 0/1 (miễn là không quá tải). Điều cổng logic không tránh được là độ trễ và dòng điện phải chạy qua.",
      }),
    ]),
    p("Vì vậy khi chọn IC cho một mạch thật, ngoài mức điện áp (bài trước) ta còn phải hỏi thêm ba câu:"),
    el("div", { class: "grid grid-3", style: { gap: "10px" } }, [
      questionCard("1. Tốn bao nhiêu điện?", "Công suất tiêu tán " + S.PD + ", tính bằng mW hoặc µW.", COLORS.logic1Bg),
      questionCard("2. Chạy nhanh cỡ nào?", "Thời gian trễ truyền " + S.tp + ", tính bằng ns.", COLORS.logic0Bg),
      questionCard("3. Gánh được mấy cổng?", "Hệ số tải (fan-out): số ngõ vào tối đa một ngõ ra điều khiển được.", COLORS.successBg),
    ]),
    p("Ba phần tiếp theo trả lời lần lượt ba câu hỏi này, mỗi phần có ví dụ tính tay ngay sau lý thuyết."),
  );
}

function questionCard(title, text, bg) {
  return el("div", { class: "card", style: { padding: "12px", background: bg } }, [
    el("div", { style: { fontWeight: "700", marginBottom: "4px" }, text: title }),
    el("div", { class: "small", html: text }),
  ]);
}

// ============================================================================
// 3. Công suất tiêu tán
// ============================================================================
function sectionPower() {
  return section(
    "Câu hỏi 1: cổng tốn bao nhiêu điện? (công suất tiêu tán)",
    p(
      "<strong>Công suất</strong> là điện năng dùng trong mỗi giây. Một bóng đèn 5 V hút dòng 100 mA có công suất 5 V × 0,1 A = 0,5 W = 500 mW. Với IC cũng vậy: IC lấy dòng từ chân nguồn " +
        S.VCC +
        " rồi biến gần hết thành nhiệt.",
    ),
    el("div", { class: "card card-soft-mint", style: { padding: "14px" } }, [
      el("h3", { text: "Khái niệm và công thức", style: { marginTop: 0 } }),
      el("ul", { style: { lineHeight: "1.8", margin: 0 } }, [
        el("li", {
          html:
            "<strong>Công suất tiêu tán " + S.PD + "</strong> (power dissipation): điện năng cổng biến thành nhiệt mỗi giây. Công thức: <span class='mono'>" + S.PD + " = " + S.VCC + " × " + S.ICC + "</span>.",
        }),
        el("li", {
          html:
            "<strong>" + S.ICC + "</strong>: dòng điện IC lấy từ nguồn " + S.VCC + ". Ngõ ra ở mức cao và mức thấp thì dòng này khác nhau, nên có hai giá trị: <strong>" + S.ICCH + "</strong> (khi ngõ ra ở mức cao) và <strong>" + S.ICCL + "</strong> (khi ngõ ra ở mức thấp).",
        }),
        el("li", {
          html:
            "<strong>Hệ số công tác</strong> (duty cycle): phần trăm thời gian ngõ ra ở mức 1. Nếu ngõ ra đổi mức đều đặn và hệ số công tác là 50%, một nửa thời gian ở mức 1, nửa còn lại ở mức 0, nên dòng trung bình là <span class='mono'>" + S.ICC + "(tb) = (" + S.ICCH + " + " + S.ICCL + ") / 2</span>.",
        }),
      ]),
    ]),
    p(
      "<span class='small text-2'>Lý do dùng trung bình cộng: một nửa thời gian cổng tốn " + S.ICCH + ", một nửa tốn " + S.ICCL + ", nên mỗi giây tốn trung bình ở giữa hai giá trị đó.</span>",
    ),
    exampleCard("Ví dụ minh hoạ 1: công suất khi ngõ ra đứng yên ở mức cao", {
      given: S.ICCH + " = 1,5 mA, " + S.VCC + " = 5 V, ngõ ra luôn ở mức cao (không đổi mức). Tính " + S.PD + ".",
      steps: [
        ["Ngõ ra luôn cao nên chỉ dùng " + S.ICCH + ": " + S.ICC + " = 1,5 mA.", "Không có lúc nào ngõ ra ở mức thấp, nên " + S.ICCL + " không tham gia."],
        [S.PD + " = " + S.VCC + " × " + S.ICC + " = 5 V × 1,5 mA = 7,5 mW.", "Đây là công thức công suất = điện áp × dòng; V × mA cho kết quả mW."],
      ],
      result: S.PD + " = 7,5 mW.",
      check: "Đổi đơn vị: 1,5 mA = 0,0015 A; 5 × 0,0015 = 0,0075 W = 7,5 mW. Khớp.",
      mistake: "Quên đổi đơn vị rồi viết 5 × 1,5 = 7,5 W. Phải giữ nhãn: V × mA = mW.",
      tryIt: { q: S.ICCH + " = 0,8 mA, " + S.VCC + " = 5 V, ngõ ra luôn ở mức cao. " + S.PD + " = ?", a: "5 V × 0,8 mA = 4 mW." },
    }),
    exampleCard("Ví dụ minh hoạ 2: công suất khi ngõ ra đổi mức đều (hệ số công tác 50%)", {
      given: S.ICCH + " = 1 mA, " + S.ICCL + " = 3 mA, " + S.VCC + " = 5 V. Ngõ ra đổi mức liên tục, hệ số công tác 50%. Tính " + S.PD + ".",
      steps: [
        ["Dòng trung bình: " + S.ICC + "(tb) = (1 + 3) / 2 = 2 mA.", "Hệ số công tác 50% nên hai dòng có trọng số bằng nhau."],
        [S.PD + " = 5 V × 2 mA = 10 mW.", "Dùng dòng trung bình trong công thức " + S.PD + " = " + S.VCC + " × " + S.ICC + "."],
      ],
      result: S.PD + " = 10 mW.",
      check: "Công suất mỗi nửa thời gian: 5 × 1 = 5 mW và 5 × 3 = 15 mW; trung bình (5 + 15) / 2 = 10 mW. Khớp.",
      mistake: "Lấy " + S.ICCH + " hoặc " + S.ICCL + " một mình (5 mW hay 15 mW). Khi ngõ ra đổi mức phải lấy trung bình.",
      tryIt: { q: S.ICCH + " = 0,5 mA, " + S.ICCL + " = 2,5 mA, " + S.VCC + " = 5 V, hệ số công tác 50%. " + S.PD + " = ?", a: "(0,5 + 2,5)/2 = 1,5 mA; 5 × 1,5 = 7,5 mW." },
    }),
    exampleCard("Ví dụ minh hoạ 3: dòng nguồn tính bằng µA", {
      given: "Một cổng CMOS có " + S.ICCH + " = 2 µA, " + S.ICCL + " = 3,6 µA, " + S.VCC + " = 5 V, hệ số công tác 50%. Tính " + S.PD + ".",
      steps: [
        [S.ICC + "(tb) = (2 + 3,6) / 2 = 2,8 µA.", "Cùng đơn vị µA nên cộng trực tiếp được."],
        [S.PD + " = 5 V × 2,8 µA = 14 µW.", "V × µA cho µW (5 × 2,8 = 14)."],
      ],
      result: S.PD + " = 14 µW. Nhỏ hơn khoảng 700 lần so với 10 mW ở Ví dụ 2.",
      check: "Đổi sang A: 2,8 µA = 2,8 × 10⁻⁶ A; 5 × 2,8 × 10⁻⁶ = 14 × 10⁻⁶ W = 14 µW. Khớp.",
      tryIt: { q: S.ICCH + " = 3 µA, " + S.ICCL + " = 5 µA, " + S.VCC + " = 5 V, hệ số công tác 50%. " + S.PD + " = ?", a: "(3 + 5)/2 = 4 µA; 5 × 4 = 20 µW." },
    }),
    textbookNote(
      "Ví dụ 10-2 trong giáo trình (cùng số liệu với Ví dụ 3 ở trên) in kết quả 142 µW. Đó là in nhầm: 5 V × 2,8 µA = 14 µW. Công thức dòng trung bình trong sách cũng ghi nhầm vế trái thành “" + S.VCC + "”; đúng phải là " + S.ICC + "(tb). Hãy tin phép tính đã kiểm lại.",
    ),
    p("Vì sao công suất của TTL và CMOS cư xử khác nhau khi tần số thay đổi? Hình dưới mô tả <em>xu hướng</em> (định tính, không theo tỉ lệ):"),
    powerVsFreqFigure(),
    p(
      "<strong>TTL</strong> luôn hút một dòng nguồn đáng kể kể cả khi đứng yên, nên công suất gần như không đổi theo tần số. <strong>CMOS</strong> đứng yên gần như không hút dòng; nhưng mỗi lần ngõ ra đổi mức, nó phải nạp hoặc xả các tụ điện nhỏ ở ngõ ra và ngõ vào tải, nên đổi mức càng nhiều lần mỗi giây thì càng tốn điện.",
    ),
    el("div", { class: "card", style: { padding: "12px", marginTop: "10px", borderLeft: "4px solid " + COLORS.mintDeep } }, [
      el("strong", { text: "Ví dụ thực tế: đồng hồ đeo tay điện tử và điều khiển từ xa. " }),
      el("span", {
        html:
          "Các thiết bị dùng pin nhỏ này gần như chỉ dùng mạch CMOS. Phần lớn thời gian mạch đứng yên (đang chờ), mà CMOS đứng yên gần như không tốn điện, nên pin dùng được rất lâu. Nếu dùng cổng TTL, dòng nguồn luôn chạy dù mạch không làm gì, pin sẽ cạn nhanh. " +
          "Theo Bảng 10-1 của giáo trình: công suất tĩnh của 74HC khoảng 2,75 µW, còn 74LS khoảng 2,2 mW. Tỉ số 2,2 mW / 2,75 µW = 800 lần. " +
          "<br><em>Hãy thử:</em> ở 100 kHz, 74HC tốn khoảng 170 µW (ví dụ ở phần sau). Vậy khi chạy nhanh, lợi thế của CMOS còn lớn đến mức nào so với lúc đứng yên?",
      }),
    ]),
    pitfall("nghĩ rằng “CMOS không tiêu thụ điện”. Điều đó chỉ đúng khi mạch đứng yên. Chạy ở tần số cao thì CMOS cũng tốn điện, và tốn nhiều hơn khi tần số tăng."),
    keyIdea(
      S.PD + " = " + S.VCC + " × " + S.ICC + ". Khi ngõ ra đổi mức đều, dùng dòng trung bình (" + S.ICCH + " + " + S.ICCL + ") / 2. TTL tốn điện gần như không đổi; CMOS gần 0 khi đứng yên và tăng theo tần số.",
    ),
  );
}

// Hình định tính: công suất theo tần số (TTL phẳng, CMOS tăng dần).
function powerVsFreqFigure() {
  const W = 340;
  const H = 170;
  const svg = svgNode("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Công suất theo tần số của TTL và CMOS" });
  svg.style.width = "100%";
  svg.style.maxWidth = "420px";
  svg.style.display = "block";
  svg.style.margin = "0 auto";
  svgNode("rect", { x: 0, y: 0, width: W, height: H, rx: 10, fill: COLORS.surface2 }, svg);
  const x0 = 46;
  const y0 = 138;
  svgNode("line", { x1: x0, y1: 12, x2: x0, y2: y0, stroke: COLORS.text2, "stroke-width": 1.5 }, svg);
  svgNode("line", { x1: x0, y1: y0, x2: W - 14, y2: y0, stroke: COLORS.text2, "stroke-width": 1.5 }, svg);
  svgText(svg, (x0 + W - 14) / 2, 160, "tần số làm việc →", { size: 11 });
  svgText(svg, 14, 76, "công suất", { size: 11 }).setAttribute("transform", "rotate(-90 14 76)");
  svgNode("line", { x1: x0, y1: 50, x2: W - 14, y2: 50, stroke: COLORS.logic1, "stroke-width": 3 }, svg);
  svgText(svg, W - 20, 42, "TTL: gần như phẳng", { size: 11, fill: COLORS.text, anchor: "end", weight: "600" });
  svgNode("line", { x1: x0, y1: y0 - 4, x2: W - 14, y2: 80, stroke: COLORS.logic0, "stroke-width": 3 }, svg);
  svgText(svg, x0 + 8, y0 - 12, "CMOS: gần 0 khi đứng yên", { size: 11, fill: COLORS.text, anchor: "start", weight: "600" });
  svgText(svg, W - 20, 70, "CMOS tăng theo tần số", { size: 11, fill: COLORS.text, anchor: "end", weight: "600" });
  return svg;
}

// ============================================================================
// 4. Thời gian trễ truyền và tích công suất–tốc độ
// ============================================================================
function sectionDelay() {
  // Hình tĩnh cho một cổng NOT: cạnh lên ở ngõ vào -> ngõ ra xuống (tPHL); cạnh xuống -> ngõ ra lên (tPLH).
  const figRise = timingDiagram({
    mode: "continuous",
    duration: 40,
    width: 420,
    nameWidth: 46,
    signals: [
      { name: "Vào", kind: "bit", points: [[0, 0], [10, 1]] },
      { name: "Ra", kind: "bit", role: "output", points: [[0, 1], [18, 0]] },
    ],
    timeLabels: [{ t: 10, to: 18, text: "tPHL = 8 ns" }],
  });
  const figFall = timingDiagram({
    mode: "continuous",
    duration: 40,
    width: 420,
    nameWidth: 46,
    signals: [
      { name: "Vào", kind: "bit", points: [[0, 1], [10, 0]] },
      { name: "Ra", kind: "bit", role: "output", points: [[0, 0], [22, 1]] },
    ],
    timeLabels: [{ t: 10, to: 22, text: "tPLH = 12 ns" }],
  });

  return section(
    "Câu hỏi 2: chạy nhanh cỡ nào? (thời gian trễ truyền)",
    p(
      "Khi bạn bật công tắc đèn, đèn sáng gần như ngay, nhưng không phải <em>ngay lập tức</em>. Cổng logic cũng vậy: ngõ vào đổi, ngõ ra phải mất một khoảng thời gian rất ngắn mới đổi theo.",
    ),
    el("div", { class: "card card-soft-mint", style: { padding: "14px" } }, [
      el("h3", { text: "Khái niệm và công thức", style: { marginTop: 0 } }),
      el("ul", { style: { lineHeight: "1.8", margin: 0 } }, [
        el("li", {
          html:
            "<strong>Thời gian trễ truyền</strong> (propagation delay): khoảng thời gian từ lúc ngõ vào đổi đến lúc ngõ ra đổi theo. Thực tế cạnh của xung có độ dốc, nên người ta đo từ điểm <strong>giữa cạnh (50%)</strong> của ngõ vào đến điểm giữa cạnh của ngõ ra. Trong các hình dưới, để dễ nhìn, cạnh được vẽ thẳng đứng.",
        }),
        el("li", {
          html:
            "<strong>" + S.tPHL + "</strong>: trễ khi ngõ <strong>ra</strong> chuyển từ cao (H) xuống thấp (L). <strong>" + S.tPLH + "</strong>: trễ khi ngõ <strong>ra</strong> chuyển từ thấp (L) lên cao (H). Chữ P đầu tiên là Propagation (truyền); hai chữ cái sau mô tả hướng đổi của <em>ngõ ra</em>.",
        }),
        el("li", { html: "<strong>Trễ trung bình</strong>: <span class='mono'>" + S.tp + " = (" + S.tPLH + " + " + S.tPHL + ") / 2</span>." }),
      ]),
    ]),
    p("Hai hình dưới là một cổng NOT (cổng đảo). Ngõ vào lên thì ngõ ra xuống, và ngược lại. Hãy nhìn hướng đổi của ngõ <em>ra</em> để biết dùng trễ nào:"),
    el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
      el("div", {}, [el("div", { class: "small text-2", html: "Ngõ vào lên → ngõ ra xuống (H→L): dùng " + S.tPHL }), figRise]),
      el("div", {}, [el("div", { class: "small text-2", html: "Ngõ vào xuống → ngõ ra lên (L→H): dùng " + S.tPLH }), figFall]),
    ]),
    p("Trễ nhỏ nghĩa là cổng nhanh, nên mạch dùng nó chạy được ở tần số cao hơn. Còn khi nối nhiều cổng nối tiếp, các trễ <em>cộng dồn</em>. Ta thử với ví dụ sau."),
    exampleCard("Ví dụ minh hoạ 4: trễ qua chuỗi 3 cổng NOT", {
      given:
        "Mỗi cổng NOT có " + S.tPLH + " = 12 ns và " + S.tPHL + " = 8 ns (nên " + S.tp + " = 10 ns). Ngõ vào cổng 1 có cạnh lên. Tìm tổng trễ từ ngõ vào đến ngõ ra cổng 3, và so với ước lượng 3 × " + S.tp + ".",
      steps: [
        ["Cổng 1: ngõ vào lên nên ngõ ra xuống (H→L), trễ " + S.tPHL + " = 8 ns.", "Cổng NOT đảo; ngõ ra chuyển cao → thấp thì dùng " + S.tPHL + "."],
        ["Cổng 2: ngõ vào của nó là ngõ ra cổng 1, đang xuống, nên ngõ ra cổng 2 lên (L→H), trễ " + S.tPLH + " = 12 ns. Tổng: 8 + 12 = 20 ns.", "Cạnh ở ngõ vào cổng 2 chỉ xuất hiện sau khi cổng 1 đã đổi, nên trễ cộng thêm."],
        ["Cổng 3: ngõ vào lên, nên ngõ ra xuống (H→L), trễ " + S.tPHL + " = 8 ns. Tổng: 20 + 8 = 28 ns.", "Lý luận như cổng 1."],
        ["Nếu ngõ vào có cạnh xuống: 12 + 8 + 12 = 32 ns.", "Cạnh đảo chiều qua mỗi cổng, nên thứ tự các trễ cũng đảo: L→H, H→L, L→H."],
      ],
      result: "Cạnh lên: 28 ns. Cạnh xuống: 32 ns. Ước lượng nhanh 3 × " + S.tp + " = 30 ns nằm giữa hai giá trị.",
      check: "Hai trường hợp đều gồm hai trễ cùng loại và một trễ khác loại: 28 = 8 + 12 + 8; 32 = 12 + 8 + 12. Dùng mô phỏng ở phần sau với n = 3 sẽ ra đúng hai số này.",
      mistake: "Nhân 3 × " + S.tPLH + " = 36 ns hoặc 3 × " + S.tPHL + " = 24 ns, bỏ qua việc mỗi cổng đảo hướng cạnh.",
      tryIt: { q: "Chuỗi 2 cổng NOT với cùng " + S.tPLH + " = 12 ns, " + S.tPHL + " = 8 ns. Tổng trễ với cạnh lên và với cạnh xuống?", a: "Cạnh lên: 8 + 12 = 20 ns. Cạnh xuống: 12 + 8 = 20 ns. (Số cổng chẵn thì hai cạnh có cùng tổng trễ.)" },
    }),
    pitfall(
      "nghĩ rằng " + S.tPLH + " gắn với cạnh của ngõ <strong>vào</strong>. Chữ L→H luôn mô tả ngõ <strong>ra</strong>. Một cổng NOT có ngõ vào xuống thì ngõ ra lên, nên dùng " + S.tPLH + "; sẽ bị nhầm nếu nhìn ngõ vào.",
    ),
    el("h3", { text: "Tích công suất–tốc độ: nhanh hay tiết kiệm?" }),
    p(
      "Cổng nhanh thường tốn điện hơn. Muốn biết cổng nào “tốt hơn tổng thể”, ta nhân hai đại lượng: <strong>tích công suất–tốc độ</strong> (speed–power product) <span class='mono'>= " + S.tp + " × " + S.PD + "</span>. Đơn vị: ns × mW = 10⁻⁹ s × 10⁻³ W = 10⁻¹² J = <strong>pJ</strong> (picô-jun, năng lượng cổng tốn cho một lần đổi mức). Giá trị càng <strong>nhỏ</strong> càng tốt.",
    ),
    exampleCard("Ví dụ minh hoạ 5: so sánh 74LS và 74HC", {
      given: "74LS: " + S.tp + " = 10 ns, " + S.PD + " = 2,2 mW. 74HC ở tần số 100 kHz: " + S.tp + " = 7 ns, " + S.PD + " = 170 µW. Tính tích công suất–tốc độ của từng loại. (Số theo Bảng 10-1 của giáo trình.)",
      steps: [
        ["74LS: 10 ns × 2,2 mW = 22 pJ.", "ns × mW cho pJ, nên không cần đổi đơn vị."],
        ["74HC: đổi " + S.PD + " = 170 µW = 0,17 mW trước (1 mW = 1000 µW).", "Phải đưa về mW để dùng được quy tắc ns × mW = pJ."],
        ["74HC: 7 ns × 0,17 mW = 1,19 pJ ≈ 1,2 pJ.", "Cùng công thức tích."],
      ],
      result: "74LS: 22 pJ. 74HC (ở 100 kHz): khoảng 1,2 pJ. 74HC nhỏ hơn khoảng 18 lần nên “tốt hơn” về mặt này.",
      check: "22 / 1,19 ≈ 18,5, phù hợp với “khoảng 18 lần”. Ghi chú: công suất CMOS phụ thuộc tần số, nên tích này cũng chỉ đúng ở 100 kHz.",
      mistake: "Nhân thẳng 7 × 170 = 1190 mà không đổi µW thành mW, rồi kết luận 74HC tệ hơn 74LS (22). Phải đổi đơn vị trước.",
      tryIt: { q: "Một cổng có " + S.tp + " = 5 ns và " + S.PD + " = 4 mW. Tích công suất–tốc độ là bao nhiêu?", a: "5 ns × 4 mW = 20 pJ." },
    }),
    keyIdea(
      S.tPHL + " và " + S.tPLH + " gắn với hướng đổi của ngõ <strong>ra</strong>; " + S.tp + " là trung bình của hai trễ. Qua chuỗi cổng, trễ cộng dồn theo từng cổng. Tích " + S.tp + " × " + S.PD + " (pJ) càng nhỏ càng tốt, vì nó cân cả tốc độ lẫn điện năng.",
    ),
  );
}

// ============================================================================
// 5. Hệ số tải (fan-out)
// ============================================================================
function currentTable() {
  const row = (ic, note) =>
    el("tr", {}, [
      el("td", { class: "mono", text: ic.name }),
      el("td", { class: "mono", text: formatSI(ic.IIH, "A") }),
      el("td", { class: "mono", text: formatSI(ic.IIL, "A") }),
      el("td", { class: "mono", text: formatSI(ic.IOH, "A") }),
      el("td", { class: "mono", text: formatSI(ic.IOL, "A") }),
      el("td", { class: "small", html: note }),
    ]);
  return el("div", { style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { minWidth: "520px", textAlign: "center" } }, [
      el("thead", {}, [
        el("tr", {}, [
          el("th", { text: "IC" }),
          el("th", { html: S.IIH }),
          el("th", { html: S.IIL }),
          el("th", { html: S.IOH }),
          el("th", { html: S.IOL }),
          el("th", { text: "Nguồn số liệu" }),
        ]),
      ]),
      el("tbody", {}, [
        row(IC_7400, "giáo trình (Ví dụ 10-4)"),
        row(IC_74LS00, "tham khảo datasheet (ngoài giáo trình)"),
      ]),
    ]),
  ]);
}

function sectionFanout() {
  return section(
    "Câu hỏi 3: gánh được mấy cổng? (hệ số tải – fan-out)",
    p(
      "Ngõ ra của cổng thúc phải “gánh” các ngõ vào nối vào nó. Gánh ở đây là <strong>dòng điện</strong>. Vì cổng thúc xuất mức 1 và mức 0 theo hai cách khác nhau, ta phải xét <em>cả hai mức</em>.",
    ),
    el("div", { class: "card card-soft-mint", style: { padding: "14px" } }, [
      el("h3", { text: "Bốn dòng cần biết", style: { marginTop: 0 } }),
      el("ul", { style: { lineHeight: "1.8", margin: 0 } }, [
        el("li", {
          html:
            "<strong>" + S.IOH + "</strong>: dòng ngõ ra ở mức cao <em>cấp</em> ra (source current – dòng cấp ra). Cổng thúc đẩy dòng này vào các ngõ vào tải.",
        }),
        el("li", {
          html:
            "<strong>" + S.IOL + "</strong>: dòng ngõ ra ở mức thấp <em>nhận</em> vào (sink current – dòng nhận vào). Cổng thúc hút dòng này về chân GND của nó.",
        }),
        el("li", {
          html:
            "<strong>" + S.IIH + "</strong> và <strong>" + S.IIL + "</strong>: dòng mà <em>mỗi</em> ngõ vào tải lấy (hoặc đẩy ra) khi nó ở mức cao hoặc thấp. Chữ I thứ hai (I = input, O = output) cho biết dòng của ngõ vào hay ngõ ra; chữ H/L cho biết mức.",
        }),
      ]),
      p(
        "<span class='small text-2'><strong>Quy ước dấu:</strong> bảng thông số (datasheet) ghi dấu âm cho dòng chảy <em>ra khỏi</em> chân IC (" + S.IIL + ", " + S.IOH + "). Khi tính fan-out, ta chỉ dùng <strong>độ lớn</strong>, bỏ dấu.</span>",
      ),
      currentTable(),
    ]),
    el("div", { class: "card", style: { padding: "12px", marginTop: "10px" } }, [
      el("strong", { text: "Công thức: " }),
      el("div", { class: "mono", style: { lineHeight: "1.9", marginTop: "4px" }, html:
        "fan-out mức cao = |" + S.IOH + "| / |" + S.IIH + "|<br>" +
        "fan-out mức thấp = |" + S.IOL + "| / |" + S.IIL + "|<br>" +
        "<strong>fan-out = số nhỏ hơn trong hai số, làm tròn xuống</strong>" }),
      el("div", { class: "small text-2", style: { marginTop: "6px" }, html:
        "Vì sao lấy số nhỏ hơn: cổng thúc phải chịu được <em>cả hai</em> mức. Mức nào cạn dòng trước thì mức đó quyết định. Vì sao làm tròn xuống: không thể nối “nửa” cổng." }),
    ]),
    exampleCard("Ví dụ minh hoạ 6: fan-out của 7400 thúc 7400", {
      given: "Cổng 7400 (TTL chuẩn) thúc các ngõ vào cũng là 7400. Dùng bảng ở trên: |" + S.IOH + "| = 400 µA, |" + S.IIH + "| = 40 µA, |" + S.IOL + "| = 16 mA, |" + S.IIL + "| = 1,6 mA. Tìm fan-out.",
      steps: [
        ["Mức cao: 400 µA / 40 µA = 10.", "Hai dòng cùng đơn vị µA nên chia trực tiếp."],
        ["Mức thấp: 16 mA / 1,6 mA = 10.", "Hai dòng cùng đơn vị mA."],
        ["Lấy số nhỏ hơn: min(10, 10) = 10.", "Hai mức cho kết quả bằng nhau nên fan-out = 10."],
      ],
      result: "fan-out = 10: một ngõ ra 7400 thúc được tối đa 10 ngõ vào 7400.",
      check: "Nối đủ 10 tải: mức cao 10 × 40 µA = 400 µA (vừa bằng giới hạn); mức thấp 10 × 1,6 mA = 16 mA (vừa bằng giới hạn). Khớp.",
      mistake: "Viết 400 µA / 1,6 mA = 250. Sai vì chia dòng mức cao cho dòng mức thấp và khác đơn vị. Phải chia mức cao cho mức cao (400 µA / 40 µA) và mức thấp cho mức thấp (16 mA / 1,6 mA).",
      tryIt: {
        q: "Một cổng có |" + S.IOH + "| = 800 µA, |" + S.IOL + "| = 24 mA thúc các ngõ vào có |" + S.IIH + "| = 20 µA, |" + S.IIL + "| = 0,4 mA. Fan-out?",
        a: "Mức cao 800/20 = 40; mức thấp 24/0,4 = 60; lấy số nhỏ hơn: 40.",
      },
    }),
    exampleCard("Ví dụ minh hoạ 7: kiểm tra tổng dòng khi nối 8 hoặc 12 tải", {
      given: "Một ngõ ra 7400 thúc N ngõ vào 7400. Giới hạn của ngõ ra: 400 µA ở mức cao, 16 mA ở mức thấp. Mỗi tải lấy 40 µA (mức cao) hoặc 1,6 mA (mức thấp). Xét N = 8 rồi N = 12.",
      steps: [
        ["N = 8, mức cao: 8 × 40 µA = 320 µA ≤ 400 µA, đạt.", "Tổng dòng tải là N lần dòng một tải; so với giới hạn ngõ ra."],
        ["N = 8, mức thấp: 8 × 1,6 mA = 12,8 mA ≤ 16 mA, đạt.", "Cùng cách, dùng " + S.IIL + " và " + S.IOL + "."],
        ["N = 12, mức cao: 12 × 40 µA = 480 µA > 400 µA, vượt.", "Tổng dòng đã vượt khả năng cấp ra."],
        ["N = 12, mức thấp: 12 × 1,6 mA = 19,2 mA > 16 mA, vượt.", "Vượt khả năng nhận vào."],
      ],
      result: "N = 8: nối được. N = 12: quá tải ở cả hai mức.",
      check: "Khớp với fan-out = 10 ở Ví dụ 6: 8 ≤ 10 nên đạt, 12 > 10 nên không đạt.",
      mistake: "Chỉ kiểm mức cao hoặc chỉ mức thấp. Mức còn lại có thể là mức bị quá tải.",
      tryIt: { q: "Ngõ ra 7400 thúc 9 ngõ vào 7400: có đạt cả hai mức không?", a: "Mức cao: 9 × 40 = 360 µA ≤ 400 µA; mức thấp: 9 × 1,6 = 14,4 mA ≤ 16 mA. Đạt cả hai." },
    }),
    p("<strong>Vì sao quá tải gây lỗi?</strong> Khi dòng đòi hỏi vượt giới hạn, điện áp ngõ ra bị lệch khỏi mức chuẩn:"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "Quá tải ở mức cao: điện áp ngõ ra tụt xuống dưới V<sub>OH(min)</sub>." }),
      el("li", { html: "Quá tải ở mức thấp: điện áp ngõ ra vọt lên quá V<sub>OL(max)</sub>." }),
    ]),
    p("Cả hai đều ăn mất <em>lề nhiễu</em> (đã học ở bài trước), nên mạch dễ đọc sai khi có nhiễu, thậm chí không có nhiễu cũng sai."),
    exampleCard("Ví dụ minh hoạ 8: thúc khác loại IC thì fan-out thay đổi", {
      given: "Dùng bảng dòng ở trên (74LS00: " + S.IIH + " = 20 µA, " + "|" + S.IIL + "| = 0,4 mA, |" + S.IOH + "| = 0,4 mA, " + S.IOL + " = 8 mA; số của 74LS là tham khảo datasheet, ngoài giáo trình). Tính fan-out cho ba cách nối: 74LS thúc 74LS, 74LS thúc 7400, 7400 thúc 74LS.",
      steps: [
        ["74LS thúc 74LS: mức cao 400/20 = 20; mức thấp 8/0,4 = 20. Fan-out = 20.", "Tải là 74LS nên dùng " + S.IIH + " và " + S.IIL + " của 74LS."],
        ["74LS thúc 7400: mức cao 400/40 = 10; mức thấp 8/1,6 = 5. Fan-out = 5 (bị giới hạn ở mức thấp).", "Tải bây giờ là 7400, nó đòi dòng mức thấp lớn hơn (1,6 mA), nên mức thấp cạn trước."],
        ["7400 thúc 74LS: mức cao 400/20 = 20; mức thấp 16/0,4 = 40. Fan-out = 20 (giới hạn ở mức cao).", "Tải 74LS nhẹ hơn, nên 7400 gánh được nhiều."],
      ],
      result: "20, 5 và 20. Cùng một IC thúc nhưng đổi loại tải thì fan-out đổi từ 20 xuống 5.",
      check: "Với 74LS thúc 7400 và N = 5: mức thấp 5 × 1,6 = 8 mA, đúng bằng " + S.IOL + " = 8 mA của 74LS. N = 6 sẽ là 9,6 mA > 8 mA, vượt.",
      mistake: "Nói “74LS có fan-out 20” rồi dùng con số đó với mọi tải. Con số 20 chỉ đúng khi tải cũng là 74LS.",
      tryIt: { q: "74LS thúc 74LS với N = 15 tải: tổng dòng mỗi mức bao nhiêu và có đạt không?", a: "Mức cao: 15 × 20 µA = 300 µA ≤ 400 µA; mức thấp: 15 × 0,4 mA = 6 mA ≤ 8 mA. Đạt (15 ≤ 20)." },
    }),
    p(
      "<strong>Với CMOS</strong> thì khác: ngõ vào CMOS gần như không lấy dòng một chiều, nên fan-out tính theo dòng rất lớn. Nhưng ngõ vào CMOS có <strong>điện dung</strong> (khả năng chứa điện tích như một tụ rất nhỏ). Nhiều tải nghĩa là nhiều tụ phải nạp, xả, nên tín hiệu đổi mức chậm hơn. Vì vậy fan-out thực tế của CMOS phụ thuộc vào tần số làm việc (ta chỉ nêu định tính).",
    ),
    el("div", { class: "card", style: { padding: "12px", marginTop: "10px", borderLeft: "4px solid " + COLORS.skyDeep } }, [
      el("strong", { text: "Ví dụ thực tế: một đường xung CK đi tới nhiều IC trên bảng mạch. " }),
      el("span", {
        html:
          "Trong một bo mạch số, xung nhịp CK thường phải tới nhiều IC cùng lúc. Nếu chỉ dùng một cổng nhỏ để thúc tất cả, nó sẽ quá tải: mức điện áp lệch, cạnh xung chậm, và IC ở xa có thể đọc sai. Người thiết kế thường chèn các mạch đệm (buffer) giữa nguồn xung và các IC để chia tải. " +
          "<br><em>Hãy thử:</em> với 74LS thúc các ngõ vào 7400 (Ví dụ 8), mạch đệm sẽ cần chia bao nhiêu tải mỗi nhánh để không vượt fan-out?",
      }),
    ]),
    textbookNote(
      "Ví dụ 10-4 trong giáo trình viết “16 µA / 1,6 µ” thay vì 16 mA / 1,6 mA; kết quả 10 vẫn đúng. Ví dụ 10-6 (tính điện trở kéo lên, sẽ gặp ở bài sau) cũng in nhầm đơn vị “23,6 mV” thay vì 23,6 mA. Số liệu của 74LS trong bài này lấy theo datasheet phổ biến, khớp với “fan-out 20” và “" + S.IOL + " = 8 mA” mà giáo trình nêu; hãy đối chiếu datasheet nếu dùng IC thật.",
    ),
    pitfall(
      "(1) Chỉ tính fan-out một mức rồi kết luận. (2) Giữ dấu âm của " + S.IIL + ", " + S.IOH + " khi chia, ra fan-out âm; phải dùng độ lớn. (3) Quên đổi µA ↔ mA trước khi chia.",
    ),
    keyIdea(
      "Fan-out = min(|" + S.IOH + "| / |" + S.IIH + "|, |" + S.IOL + "| / |" + S.IIL + "|), làm tròn xuống. Nó phụ thuộc cả loại cổng thúc <em>và</em> loại cổng tải. Quá tải làm điện áp ngõ ra lệch và ăn mất lề nhiễu.",
    ),
  );
}

// ============================================================================
// 6. Minh họa tương tác
// ============================================================================
function sectionDemos() {
  return section(
    "Minh họa tương tác",
    p("Hai công cụ dưới đây dùng đúng công thức vừa học. Hãy <strong>dự đoán trước</strong>, rồi mới thử."),
    el("h3", { text: "Công cụ 1: máy tính fan-out" }),
    fanoutWidget(),
    el("h3", { text: "Công cụ 2: tín hiệu chạy qua chuỗi cổng NOT", style: { marginTop: "24px" } }),
    delayChainWidget(),
  );
}

const IC_OPTIONS = [
  { key: "7400", label: "7400 (TTL chuẩn)", ic: IC_7400 },
  { key: "74LS00", label: "74LS00", ic: IC_74LS00 },
];

function selectBox(options, value, onChange) {
  const sel = el("select", { class: "select", style: { width: "auto", minWidth: "150px" } });
  for (const o of options) sel.appendChild(el("option", { value: o.key, text: o.label }));
  sel.value = value;
  sel.addEventListener("change", () => onChange(sel.value));
  return sel;
}

function fieldLabel(text, control) {
  return el("label", { style: { display: "flex", flexDirection: "column", gap: "4px", fontSize: "13px", color: COLORS.text2 } }, [
    el("span", { html: text }),
    control,
  ]);
}

// Thanh đo: tổng dòng / giới hạn.
function currentBar(title, info, active) {
  const pct = Math.round(info.ratio * 100);
  const color = info.ok ? COLORS.success : COLORS.error;
  return el("div", { style: { opacity: active ? 1 : 0.5, marginTop: "8px" } }, [
    el("div", { class: "small", html: `<strong>${title}</strong>${active ? " (mức đang chọn)" : ""}: ${formatSI(info.total, "A")} / ${formatSI(info.limit, "A")} = ${pct}%` }),
    el("div", { style: { background: COLORS.surface3, borderRadius: "6px", height: "14px", overflow: "hidden", marginTop: "3px" } }, [
      el("div", { style: { width: Math.min(100, pct) + "%", height: "100%", background: color } }),
    ]),
  ]);
}

function fanoutWidget() {
  const state = { drv: "7400", load: "7400", n: 8, level: 1 };
  const get = (key) => IC_OPTIONS.find((o) => o.key === key).ic;

  const svgHost = el("div", {});
  const out = el("div", { style: { marginTop: "8px" } });
  const nLabel = el("span", { class: "mono" });
  const slider = el("input", { type: "range", min: 1, max: 25, step: 1, value: state.n, style: { width: "100%" } });
  slider.addEventListener("input", () => {
    state.n = Number(slider.value);
    update();
  });
  const levelBtn = el("button", { class: "btn btn-outline btn-sm", type: "button" });
  levelBtn.addEventListener("click", () => {
    state.level = state.level ? 0 : 1;
    update();
  });

  function drawScene(n, level, lc) {
    const show = Math.min(n, 6);
    const rowH = 46;
    const top = 12;
    const H = top + show * rowH + (n > 6 ? 26 : 6);
    const cy = top + (show * rowH) / 2;
    const busX = 140;
    const svg = svgNode("svg", { viewBox: `0 0 340 ${H}`, role: "img", "aria-label": "Một cổng thúc nối tới các cổng tải" });
    svg.style.width = "100%";
    svg.style.maxWidth = "380px";
    svg.style.display = "block";
    svg.style.margin = "0 auto";
    svgNode("rect", { x: 0, y: 0, width: 340, height: H, rx: 10, fill: COLORS.surface2 }, svg);

    const drv = drawGate(svg, "NAND", 12, cy - 16, { scale: 0.8 });
    drawWire(svg, [{ x: drv.inA.x - 8, y: drv.inA.y }, drv.inA], 1, { width: 2, colorOn: COLORS.text3 });
    drawWire(svg, [{ x: drv.inB.x - 8, y: drv.inB.y }, drv.inB], 1, { width: 2, colorOn: COLORS.text3 });
    svgText(svg, 36, cy + 34 < H - 4 ? cy + 34 : H - 4, "cổng thúc", { size: 10 });

    const ys = [];
    for (let k = 0; k < show; k++) ys.push(top + k * rowH + rowH / 2);
    drawWire(svg, [drv.out, { x: busX, y: drv.out.y }], level);
    drawWire(svg, [{ x: busX, y: ys[0] }, { x: busX, y: ys[show - 1] }], level);
    // Mũi tên chiều dòng điện: mức 1 chảy ra khỏi cổng thúc, mức 0 chảy vào cổng thúc.
    const ax = (drv.out.x + busX) / 2;
    const ay = drv.out.y;
    const dir = level ? 1 : -1;
    svgNode("polygon", { points: `${ax + 7 * dir},${ay} ${ax - 5 * dir},${ay - 6} ${ax - 5 * dir},${ay + 6}`, fill: COLORS.text }, svg);
    svgText(svg, ax, ay + 20, level ? "dòng chảy RA" : "dòng chảy VÀO", { size: 10, fill: COLORS.text, weight: "600" });

    for (let k = 0; k < show; k++) {
      const g = drawGate(svg, "NAND", 190, ys[k] - 16, { scale: 0.8 });
      drawWire(svg, [{ x: busX, y: ys[k] }, g.inA], level);
      drawWire(svg, [{ x: g.inA.x - 6, y: g.inA.y }, { x: g.inA.x - 6, y: g.inB.y }, g.inB], level);
      svgText(svg, g.out.x + 8, ys[k] + 4, `tải ${k + 1}`, { size: 10, anchor: "start" });
    }
    if (n > 6) svgText(svg, 215, H - 8, `… + ${n - 6} cổng nữa`, { size: 11, fill: COLORS.text, weight: "600" });
    const bad = level ? !lc.high.ok : !lc.low.ok;
    if (bad) svgText(svg, 12, 14, "QUÁ TẢI", { size: 12, fill: COLORS.error, anchor: "start", weight: "700" });
    return svg;
  }

  function update() {
    const drv = get(state.drv);
    const load = get(state.load);
    const lc = loadCurrents(drv, load, state.n);
    const fo = fanOut(drv, load);
    nLabel.textContent = `N = ${state.n}`;
    levelBtn.textContent = `Ngõ ra cổng thúc: mức ${state.level} (bấm để đổi)`;
    svgHost.replaceChildren(drawScene(state.n, state.level, lc));
    const limitText = fo.limit === "both" ? "hai mức bằng nhau" : fo.limit === "high" ? "bị giới hạn ở mức cao" : "bị giới hạn ở mức thấp";
    const active = state.level ? lc.high : lc.low;
    const reason = state.level
      ? "điện áp ngõ ra tụt xuống dưới V<sub>OH(min)</sub>"
      : "điện áp ngõ ra vọt lên quá V<sub>OL(max)</sub>";
    out.replaceChildren(
      currentBar("Mức cao (ngõ ra = 1)", lc.high, state.level === 1),
      currentBar("Mức thấp (ngõ ra = 0)", lc.low, state.level === 0),
      el("div", { class: "card", style: { padding: "10px", marginTop: "10px" }, html:
        `fan-out mức cao = ${fo.high}, mức thấp = ${fo.low} &rarr; <strong>fan-out = ${fo.fanout}</strong> (${limitText}).<br>` +
        (lc.ok
          ? `<span style="color:#2d7a4b"><strong>N = ${state.n} ≤ ${fo.fanout}: đạt</strong> ở cả hai mức.</span>`
          : `<span style="color:#b03a3a"><strong>N = ${state.n} &gt; ${fo.fanout}: quá tải</strong>${active.ok ? " (ở mức kia, hãy bấm đổi mức ngõ ra để xem)" : `: ở mức đang chọn, ${reason}`}.</span>`) }),
    );
  }

  const prediction = el("details", { style: { marginTop: "8px" } }, [
    el("summary", { class: "small", style: { cursor: "pointer", color: COLORS.text2 }, text: "Bấm để xem gợi ý sau khi dự đoán" }),
    el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html:
      "Gợi ý: chọn cổng thúc 74LS00, cổng tải 7400, kéo N lên 5 rồi 6. Bạn thấy mức nào đổi từ đạt sang quá tải, và vì sao? (Đáp án: mức thấp, vì 74LS chỉ nhận được 8 mA mà mỗi tải 7400 đẩy 1,6 mA; 6 × 1,6 = 9,6 mA > 8 mA.)" }),
  ]);

  const card = el("div", { class: "card", style: { padding: "14px" } }, [
    p("<strong>Dự đoán trước:</strong> 74LS00 thúc 8 ngõ vào 7400 thì mức nào bị quá tải: mức cao, mức thấp, hay cả hai? Sau đó đặt đúng cấu hình để kiểm tra."),
    prediction,
    el("div", { style: { display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "10px", alignItems: "flex-end" } }, [
      fieldLabel("Cổng thúc", selectBox(IC_OPTIONS, state.drv, (v) => { state.drv = v; update(); })),
      fieldLabel("Cổng tải", selectBox(IC_OPTIONS, state.load, (v) => { state.load = v; update(); })),
      levelBtn,
    ]),
    el("div", { style: { marginTop: "10px" } }, [
      el("div", { class: "small text-2", html: "Số ngõ vào tải N (1 … 25): " }),
      slider,
      nLabel,
    ]),
    svgHost,
    out,
    el("div", { class: "small text-3", style: { marginTop: "8px" }, html: "Số liệu 74LS00 là tham khảo datasheet (ngoài giáo trình). Chỉ vẽ tối đa 6 cổng tải; phần còn lại ghi “… + k cổng nữa”." }),
  ]);
  update();
  return card;
}

function delayChainWidget() {
  const state = { n: 3, tPLH: 12, tPHL: 8, rising: true };
  const host = el("div", {});
  const info = el("div", { style: { marginTop: "8px" } });
  const nLabel = el("span", { class: "mono" });
  const slider = el("input", { type: "range", min: 1, max: 5, step: 1, value: state.n, style: { width: "100%" } });
  slider.addEventListener("input", () => {
    state.n = Number(slider.value);
    update();
  });
  const numInput = (key) => {
    const inp = el("input", { class: "input", type: "number", min: 1, max: 99, step: 1, value: state[key], style: { width: "90px" } });
    inp.addEventListener("input", () => {
      const v = Number(inp.value);
      if (Number.isFinite(v) && v >= 1 && v <= 99) {
        state[key] = v;
        update();
      }
    });
    return inp;
  };
  const risingBtn = el("button", { class: "btn btn-sm", type: "button", text: "Cạnh lên" });
  const fallingBtn = el("button", { class: "btn btn-sm", type: "button", text: "Cạnh xuống" });
  risingBtn.addEventListener("click", () => { state.rising = true; update(); });
  fallingBtn.addEventListener("click", () => { state.rising = false; update(); });

  const guessInput = el("input", { class: "input", type: "number", min: 0, step: 1, placeholder: "ns", style: { width: "90px" } });
  const guessMsg = el("span", { class: "small", style: { marginLeft: "8px" } });
  const guessBtn = el("button", { class: "btn btn-outline btn-sm", type: "button", text: "Kiểm tra dự đoán" });
  guessBtn.addEventListener("click", () => {
    const c = notChain(state.n, state.tPLH, state.tPHL, { rising: state.rising });
    const g = Number(guessInput.value);
    if (guessInput.value === "" || !Number.isFinite(g)) {
      guessMsg.textContent = "Hãy nhập một số (ns) trước.";
      guessMsg.style.color = COLORS.text2;
    } else if (g === c.total) {
      guessMsg.textContent = `Đúng! Tổng trễ = ${formatTime(c.total * 1e-9)}.`;
      guessMsg.style.color = "#2d7a4b";
    } else {
      guessMsg.textContent = `Chưa đúng (tổng trễ thật là ${formatTime(c.total * 1e-9)}). Hãy xem từng đoạn trễ trong hình và nhìn hướng đổi của ngõ ra từng cổng.`;
      guessMsg.style.color = "#b03a3a";
    }
  });

  function update() {
    const { n, tPLH, tPHL, rising } = state;
    const c = notChain(n, tPLH, tPHL, { rising });
    nLabel.textContent = `n = ${n} cổng`;
    risingBtn.className = "btn btn-sm " + (rising ? "btn-primary" : "btn-outline");
    fallingBtn.className = "btn btn-sm " + (!rising ? "btn-primary" : "btn-outline");
    const labels = c.stages.map((s) => ({
      t: s.t0,
      to: s.t1,
      text: `${s.dir === "HL" ? "PHL" : "PLH"} ${formatTime(s.delay * 1e-9)}`,
    }));
    labels.push({ t: c.stages[0].t0, to: c.stages[c.stages.length - 1].t1, text: `tổng ${formatTime(c.total * 1e-9)}` });
    const signals = c.signals.map((s, i) => ({ name: s.name, kind: "bit", role: i === 0 ? "input" : "output", points: s.points }));
    host.replaceChildren(
      el("div", { style: { overflowX: "auto" } }, [
        timingDiagram({ mode: "continuous", signals, duration: c.duration, timeLabels: labels, width: 640, nameWidth: 44, rowHeight: 32 }),
      ]),
    );
    const rows = c.stages.map(
      (s) =>
        `<li>Cổng ${s.gate}: ngõ ra chuyển ${s.dir === "HL" ? "cao → thấp, dùng " + S.tPHL : "thấp → cao, dùng " + S.tPLH} = ${formatTime(s.delay * 1e-9)}</li>`,
    );
    info.replaceChildren(
      el("ul", { class: "small", style: { lineHeight: "1.6", margin: "0 0 6px", paddingLeft: "20px" }, html: rows.join("") }),
      el("div", { class: "card", style: { padding: "10px" }, html:
        `Tổng trễ = <strong>${formatTime(c.total * 1e-9)}</strong>. Ước lượng nhanh n × ${S.tp} = ${n} × ${formatTime(avgDelay(tPLH, tPHL) * 1e-9)} = ${formatTime(n * avgDelay(tPLH, tPHL) * 1e-9)}.` +
        (n % 2 === 0 ? " Với n chẵn, hai loại cạnh cho cùng tổng trễ." : " Với n lẻ, cạnh lên và cạnh xuống cho tổng trễ khác nhau.") }),
    );
  }

  const card = el("div", { class: "card", style: { padding: "14px" } }, [
    p("<strong>Dự đoán trước:</strong> chọn cấu hình rồi nhập tổng trễ bạn nghĩ, bấm kiểm tra, sau đó xem giản đồ để thấy từng đoạn trễ. Mặc định (n = 3, " + S.tPLH + " = 12 ns, " + S.tPHL + " = 8 ns, cạnh lên) trùng với Ví dụ 4."),
    el("div", { style: { display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "flex-end" } }, [
      fieldLabel(S.tPLH + " (ns)", numInput("tPLH")),
      fieldLabel(S.tPHL + " (ns)", numInput("tPHL")),
      el("div", { style: { display: "flex", gap: "6px" } }, [risingBtn, fallingBtn]),
    ]),
    el("div", { style: { marginTop: "10px" } }, [el("div", { class: "small text-2", text: "Số cổng NOT nối tiếp (1 … 5): " }), slider, nLabel]),
    el("div", { style: { marginTop: "10px", display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" } }, [
      el("span", { class: "small", text: "Dự đoán tổng trễ:" }),
      guessInput,
      guessBtn,
      guessMsg,
    ]),
    el("div", { style: { marginTop: "10px" } }, [host]),
    info,
    el("div", { class: "small text-3", style: { marginTop: "6px" }, html: "Cạnh vẽ thẳng đứng cho dễ nhìn; thực tế mỗi cạnh có độ dốc và trễ đo ở điểm 50%. Nhãn PHL / PLH là trễ của ngõ <em>ra</em> từng cổng." }),
  ]);
  update();
  return card;
}

// ============================================================================
// 7. Kiểm tra nhanh
// ============================================================================
function sectionQuiz() {
  return quizSection("power-delay-fanout", [
    {
      prompt: S.ICCH + " = 2 mA, " + S.ICCL + " = 4 mA, " + S.VCC + " = 5 V, hệ số công tác 50%. Công suất tiêu tán " + S.PD + " = ?",
      options: [{ label: "30 mW" }, { label: "10 mW" }, { label: "20 mW" }, { label: "15 mW" }],
      answer: 3,
      hint: "Lấy dòng trung bình trước.",
      explanation: "Dòng trung bình (2 + 4)/2 = 3 mA; 5 V × 3 mA = 15 mW.",
    },
    {
      prompt: S.tPHL + " là gì?",
      options: [{ label: "Thời gian ngõ vào chuyển cao → thấp" }, { label: "Thời gian ở mức cao" }, { label: "Trễ khi ngõ ra chuyển cao → thấp" }, { label: "Chu kỳ xung" }],
      answer: 2,
      hint: "Hai chữ cái sau P mô tả ngõ nào?",
      explanation: "Chữ H→L mô tả ngõ <strong>ra</strong>: " + S.tPHL + " là trễ khi ngõ ra chuyển từ cao xuống thấp.",
    },
    {
      prompt: "Cổng có " + S.IOH + " = 400 µA, " + S.IOL + " = 8 mA thúc tải có " + S.IIH + " = 40 µA, " + S.IIL + " = 1,6 mA. Fan-out = ?",
      options: [{ label: "5" }, { label: "10" }, { label: "15" }, { label: "20" }],
      answer: 0,
      hint: "Tính cả hai mức rồi lấy số nhỏ hơn.",
      explanation: "Mức cao 400/40 = 10; mức thấp 8/1,6 = 5. Lấy số nhỏ hơn: 5.",
    },
    {
      prompt: "Cổng A: " + S.tp + " = 3 ns, " + S.PD + " = 10 mW. Cổng B: " + S.tp + " = 10 ns, " + S.PD + " = 1 mW. Cổng nào có tích công suất–tốc độ tốt hơn?",
      options: [{ label: "Bằng nhau" }, { label: "Cổng A" }, { label: "Cổng B" }, { label: "Không so sánh được" }],
      answer: 2,
      hint: "Nhân " + S.tp + " với " + S.PD + " cho từng cổng; nhỏ hơn thì tốt hơn.",
      explanation: "A: 3 × 10 = 30 pJ; B: 10 × 1 = 10 pJ. B nhỏ hơn nên tốt hơn, dù A nhanh hơn.",
    },
    {
      prompt: "Vì sao công suất của CMOS tăng khi tần số tăng?",
      options: [{ label: "Vì " + S.VCC + " tăng" }, { label: "Mỗi lần đổi mức phải nạp/xả điện dung" }, { label: "Vì CMOS dùng BJT" }, { label: "Không đúng, CMOS luôn không đổi" }],
      answer: 1,
      hint: "CMOS đứng yên thì gần như không có dòng. Điều gì khác khi nó đổi mức?",
      explanation: "Mỗi cạnh chuyển mạch tốn một lượng điện tích để nạp/xả các tụ nhỏ; càng nhiều cạnh mỗi giây thì càng tốn điện.",
    },
  ]);
}

// ============================================================================
// 8. Bài tập
// ============================================================================
function sectionExercises() {
  return section(
    "Bài tập",
    p("Làm theo thứ tự từ dễ đến khó. Hãy tự giải trước, mở gợi ý từng bậc nếu bí, rồi mới xem đáp án."),
    exercise(
      "Bài 1 (dễ): tính trễ trung bình",
      "Một cổng có " + S.tPLH + " = 15 ns và " + S.tPHL + " = 9 ns. Tính " + S.tp + ".",
      ["Dùng " + S.tp + " = (" + S.tPLH + " + " + S.tPHL + ") / 2."],
      "(15 + 9) / 2 = 24 / 2 = <strong>12 ns</strong>.",
    ),
    exercise(
      "Bài 2 (vừa): tổng dòng khi thúc 6 tải",
      "Một ngõ ra 7400 thúc 6 ngõ vào 7400 (dùng số ở Ví dụ 6). Tính tổng dòng ở mức cao và mức thấp. Có vượt giới hạn không?",
      ["Tổng dòng = N × dòng một tải. Giới hạn: 400 µA (mức cao), 16 mA (mức thấp).", "Đưa các dòng về cùng đơn vị trước khi so sánh."],
      "Mức cao: 6 × 40 µA = 240 µA ≤ 400 µA. Mức thấp: 6 × 1,6 mA = 9,6 mA ≤ 16 mA. <strong>Không vượt</strong> ở cả hai mức (6 ≤ fan-out 10).",
    ),
    exercise(
      "Bài 3 (vừa – khó): trễ qua 4 cổng NOT",
      "Tín hiệu đi qua 4 cổng NOT nối tiếp, mỗi cổng có " + S.tPLH + " = 12 ns, " + S.tPHL + " = 8 ns. Ngõ vào có cạnh lên. Tính tổng trễ đến ngõ ra cổng 4. Cạnh xuống thì sao?",
      [
        "Với từng cổng, hỏi: ngõ ra của cổng này đang chuyển lên hay xuống?",
        "Cổng 1 đảo cạnh lên thành xuống, cổng 2 đảo lại thành lên, và cứ thế.",
      ],
      "Ra1 H→L: 8 ns; ra2 L→H: 12 ns; ra3 H→L: 8 ns; ra4 L→H: 12 ns. Tổng <strong>40 ns</strong>. Với cạnh xuống: 12 + 8 + 12 + 8 = <strong>40 ns</strong> (số cổng chẵn nên cả hai cạnh cùng tổng trễ).",
    ),
    exercise(
      "Bài 4 (giải thích bằng lời): “74LS có fan-out 20”",
      "Một bạn nối 1 ngõ ra 74LS00 tới 8 ngõ vào 7400 vì “74LS có fan-out 20”. Hãy giải thích bằng lời vì sao lập luận này sai và mạch có thể lỗi thế nào.",
      [
        "Con số 20 được tính khi tải là loại nào?",
        "Tính lại fan-out mức thấp với " + S.IIL + " = 1,6 mA của 7400.",
        "So tổng dòng mức thấp của 8 tải với " + S.IOL + " = 8 mA của 74LS.",
      ],
      "Fan-out 20 chỉ đúng khi tải cũng là 74LS. Với tải 7400, mức thấp chỉ được 8 mA / 1,6 mA = 5 ngõ. Tám ngõ cần 8 × 1,6 = 12,8 mA > 8 mA, nên điện áp ngõ ra mức thấp bị đẩy lên quá V<sub>OL(max)</sub>. Lề nhiễu mức thấp giảm hoặc mất, và tải có thể đọc sai mức 0. (Mức cao 8 × 40 µA = 320 µA ≤ 400 µA thì vẫn đạt, nhưng một mức quá tải là đủ để mạch lỗi.)",
    ),
  );
}

// ============================================================================
// 9. Tóm tắt
// ============================================================================
function sectionSummary() {
  const th = (t) => el("th", { html: t });
  const td = (t) => el("td", { html: t, style: { textAlign: "center" } });
  const table = el("div", { style: { overflowX: "auto", marginTop: "12px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { minWidth: "360px" } }, [
      el("thead", {}, [el("tr", {}, [th("Thông số"), th("74LS"), th("74HC"), th("74AC")])]),
      el("tbody", {}, [
        el("tr", {}, [el("td", { html: S.tp }), td("10 ns"), td("7 ns"), td("5 ns")]),
        el("tr", {}, [el("td", { text: "Công suất" }), td("2,2 mW"), td("2,75 µW (tĩnh)"), td("0,55 µW (tĩnh)")]),
        el("tr", {}, [el("td", { html: S.IOL }), td("8 mA"), td("4 mA"), td("24 mA")]),
      ]),
    ]),
  ]);
  return section(
    "Tóm tắt",
    summary(null, [
      "<strong>Công suất:</strong> " + S.PD + " = " + S.VCC + " × " + S.ICC + "; khi ngõ ra đổi mức đều, dùng dòng trung bình (" + S.ICCH + " + " + S.ICCL + ")/2. CMOS gần 0 khi đứng yên, tăng theo tần số.",
      "<strong>Trễ truyền:</strong> " + S.tPLH + ", " + S.tPHL + " gắn với hướng đổi của ngõ <em>ra</em>; " + S.tp + " = trung bình; qua chuỗi cổng các trễ cộng dồn theo từng cổng.",
      "<strong>Tích công suất–tốc độ</strong> " + S.tp + " × " + S.PD + " (pJ) càng nhỏ càng tốt.",
      "<strong>Fan-out</strong> = min(|" + S.IOH + "|/|" + S.IIH + "|, |" + S.IOL + "|/|" + S.IIL + "|), làm tròn xuống; phụ thuộc cả loại cổng thúc và loại cổng tải.",
      "Quá tải làm điện áp ngõ ra lệch và ăn mất lề nhiễu; với CMOS, nhiều tải còn làm tín hiệu chậm đi.",
    ]),
    p("<strong>Bảng so sánh rút gọn</strong> (theo Bảng 10-1 của giáo trình; công suất của 74HC, 74AC là công suất tĩnh):"),
    table,
    el("div", { class: "small text-2", style: { marginTop: "8px" }, html:
      "<strong>Đọc thêm (không học trong bài này):</strong> mạch bên trong cổng TTL (nhiều transistor, diode), TTL Schottky và ECL là các chủ đề điện tử sâu hơn; bài này chỉ cần bạn biết chúng ảnh hưởng đến " + S.PD + ", " + S.tp + " và các dòng ở trên." }),
    p(
      "<strong>Bài tiếp theo:</strong> bên trong cổng có gì mà nó cấp và nhận dòng như vậy? Và khi nào được phép nối chung nhiều ngõ ra vào một dây? Ta sẽ xem cổng CMOS như các công tắc, rồi tìm hiểu ngõ ra để hở và ngõ ra ba trạng thái.",
    ),
  );
}
