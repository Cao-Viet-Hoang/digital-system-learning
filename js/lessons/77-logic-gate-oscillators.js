// Lesson 77 (C11-L1, tùy chọn): Tạo xung clock bằng cổng logic - dao động vòng và Schmitt trigger + RC.
// Outline: docs/outlines/C10-C11.md, section C11-L1. Mọi số liệu tính bằng js/utils/rc-timing.js.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { drawGate, drawWire } from "../utils/gates.js";
import { drawResistor, drawCapacitor, drawGround, drawSchmittMark } from "../utils/analog-svg.js";
import { svgText, timingDiagram } from "../utils/waveform.js";
import { ringOscillator, gateOscillator, gateOscillatorRule, rcTime, rcVoltage } from "../utils/rc-timing.js";
import { formatFreq, formatTime, formatPercent } from "../utils/units.js";

const SVG_NS = "http://www.w3.org/2000/svg";

export default {
  id: "logic-gate-oscillators",
  order: 77,
  title: "Tạo xung clock bằng cổng logic",
  subtitle: "Nối một chuỗi cổng NOT thành vòng tròn, hoặc thêm một điện trở và một tụ điện: mạch tự tạo ra sóng vuông.",
  objective:
    "Phân biệt mạch đa hài không trạng thái bền, đơn ổn và lưỡng ổn; tính chu kỳ, tần số, hệ số công tác của sóng vuông; giải thích vì sao dao động vòng cần số lẻ cổng NOT và tính f = 1/(2n·t_p); giải thích hiện tượng trễ (hysteresis) của cổng Schmitt trigger và tính chu kỳ mạch dao động RC dùng NOT Schmitt trigger.",
  render,
};

// ---- ký hiệu dùng lại ---------------------------------------------------------------------
const tp = "t<sub>p</sub>";
const tH = "t<sub>H</sub>";
const tL = "t<sub>L</sub>";
const VTp = "V<sub>T+</sub>";
const VTm = "V<sub>T−</sub>";
const VOH = "V<sub>OH</sub>";
const VOL = "V<sub>OL</sub>";
const VC = "V<sub>C</sub>";

// Số -> chuỗi dùng dấu phẩy, `d` chữ số có nghĩa (chỉ dùng cho số có độ lớn "bình thường").
const nf = (x, d = 3) => String(Number(x.toPrecision(d))).replace(".", ",");
const ms = (s, d = 3) => nf(s * 1e3, d) + " ms";

function sv(tag, attrs = {}, parent) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

// Thẻ ví dụ từng bước: đề / các bước (có lý do) / kết quả + kiểm tra mở sau / biến thể tự thử.
function exampleCard(title, { given, steps, result, check, mistake, tryIt }) {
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
    tryIt
      ? el("div", { class: "card", style: { padding: "10px", marginTop: "8px", background: COLORS.surface } }, [
          el("div", { html: "<strong>Tự thử:</strong> " + tryIt.q + " <span class='small text-3'>(hãy dự đoán trước khi mở đáp án)</span>" }),
          el("details", { style: { marginTop: "6px" } }, [
            el("summary", { class: "small", text: "Đáp án", style: { cursor: "pointer", fontWeight: "600" } }),
            el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: tryIt.a }),
          ]),
        ])
      : null,
  ]);
}

function tableOf(head, rows, opts = {}) {
  return el("div", { style: { overflowX: "auto", margin: "8px 0" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "100%", minWidth: opts.minWidth || "0" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { html: h, style: { textAlign: "center" } })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c, i) => {
        const cell = typeof c === "object" && c !== null ? c : { html: String(c) };
        return el("td", { html: cell.html, style: { textAlign: opts.left || i === 0 ? "left" : "center", background: cell.bg || "" } });
      })))),
    ]),
  ]);
}

function alertBox(kind, title, html) {
  return el("div", { class: "alert alert-" + kind, style: { marginTop: "10px" } }, [
    el("strong", { text: title + " " }),
    el("span", { html }),
  ]);
}

// ===============================================================================================
function render(container) {
  resetSectionCounter();
  clear(container);

  container.appendChild(secObjectives());
  container.appendChild(secIntuition());
  container.appendChild(secConcept());
  container.appendChild(secRcExamples());
  container.appendChild(secWidgets());
  container.appendChild(quiz());
  container.appendChild(exercises());
  container.appendChild(wrapUp());
}

// ---- 1. Mục tiêu ---------------------------------------------------------------------------
function secObjectives() {
  return section(
    "Mục tiêu bài học",
    el("div", { class: "alert alert-info" }, [
      el("strong", { text: "Tùy chọn – mở rộng điện tử. " }),
      el("span", { html: "Bài này thiên về điện tử. Bạn có thể bỏ qua mà vẫn học tiếp các bài về mạch số. Nhưng nếu muốn biết xung clock đến từ đâu thì đây là bài dành cho bạn." }),
    ]),
    p("Sau bài này, bạn có thể:"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>Phân biệt</strong> ba loại mạch đa hài: lưỡng ổn, đơn ổn và không trạng thái bền." }),
      el("li", { html: "<strong>Tính</strong> chu kỳ T, tần số f và hệ số công tác D của một sóng vuông." }),
      el("li", { html: "<strong>Giải thích</strong> vì sao dao động vòng cần số <em>lẻ</em> cổng NOT, và <strong>tính</strong> f = 1/(2n·" + tp + ")." }),
      el("li", { html: "<strong>Giải thích</strong> hiện tượng trễ (hysteresis) của cổng Schmitt trigger." }),
      el("li", { html: "<strong>Tính</strong> " + tH + ", " + tL + ", T, f của mạch dao động RC dùng NOT Schmitt trigger." }),
    ]),
    el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
      el("strong", { text: "Nhắc lại 3 câu về thời gian trễ truyền " }),
      el("span", { html: "(nếu bạn chưa học bài về trễ truyền). Mỗi cổng logic cần một khoảng thời gian rất ngắn, cỡ vài nano giây (ns), để ngõ ra đổi theo ngõ vào. Khoảng thời gian đó gọi là <strong>thời gian trễ truyền</strong>, ký hiệu <strong>" + tp + "</strong>. 1 ns = 10<sup>−9</sup> giây, tức một phần tỉ giây." }),
    ]),
    p("<span class='small text-2'>Bài 5 đã dạy: chu kỳ T (giây) và tần số f (Hz) liên hệ qua f = 1/T. Bài 44 (flip-flop R'S' dùng NAND) cho thấy hồi tiếp ngõ ra về ngõ vào có thể tạo ra bộ nhớ. Bài này dùng cùng ý đó, nhưng cho hồi tiếp đảo để mạch <em>không</em> đứng yên. Bài 74 đã dạy V<sub>IL(max)</sub>, V<sub>IH(min)</sub> và vùng không xác định; ta sẽ gặp lại chúng ở phần Schmitt trigger.</span>"),
  );
}

// ---- 2. Tình huống trực giác -----------------------------------------------------------------
function secIntuition() {
  return section(
    "Bài toán: ai bật tắt clock hàng triệu lần mỗi giây?",
    p("Các mạch đếm, thanh ghi và flip-flop mà bạn đã học đều cần một xung clock <em>đều đặn</em>: lên, xuống, lên, xuống… Một vi điều khiển thông thường cần hàng triệu xung mỗi giây. Chắc chắn không có ai ngồi bấm công tắc. Vậy xung clock từ đâu ra?"),
    p("Câu trả lời là một mạch <strong>tự đuổi theo chính nó</strong>: ngõ ra được đưa ngược về ngõ vào qua một phép đảo, nên mạch không bao giờ đứng yên được. Giống như bạn đang ở trong phòng và cứ nói “tôi sẽ làm ngược lại điều tôi vừa làm”: vừa bật đèn xong thì phải tắt, vừa tắt xong thì phải bật."),
    el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
      el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
        el("h3", { text: "Cách 1: vòng các cổng NOT", style: { marginTop: 0 } }),
        el("p", { class: "small", html: "Tốc độ nhịp do <em>độ trễ</em> của chính các cổng quyết định. Rất nhanh (hàng chục MHz), nhưng không chính xác." }),
      ]),
      el("div", { class: "card card-soft-lavender", style: { padding: "12px" } }, [
        el("h3", { text: "Cách 2: cổng Schmitt + R + C", style: { marginTop: 0 } }),
        el("p", { class: "small", html: "Tốc độ nhịp do một <em>tụ điện nạp/xả</em> qua điện trở quyết định. Chậm hơn, nhưng ta chỉnh được bằng R và C." }),
      ]),
    ]),
    el("div", { class: "card", style: { padding: "12px", marginTop: "10px" } }, [
      el("strong", { text: "Ví von: " }),
      el("span", { html: "dao động vòng giống một đoàn người đứng thành vòng tròn, mỗi người nghe người đứng trước rồi làm ngược lại sau một nhịp. " }),
      el("span", { class: "small text-2", html: "Chỗ ví von khác thực tế: trong mạch thật, các “người” (cổng) có độ trễ hơi khác nhau, và tần số thật còn trôi nhẹ theo nhiệt độ và điện áp nguồn." }),
    ]),
    p("Hãy giữ câu hỏi này: <strong>nối bao nhiêu cổng NOT thì mạch dao động, và dao động nhanh cỡ nào?</strong> Ta sẽ trả lời ở phần dao động vòng."),
  );
}

// ---- 3. Khái niệm cốt lõi --------------------------------------------------------------------
function secConcept() {
  return section(
    "Khái niệm cốt lõi",
    ...blockMultivibrators(),
    ...blockSquareWave(),
    ...blockRing(),
    ...blockSchmitt(),
    ...blockRC(),
    ...blockSchmittRC(),
  );
}

// (a) Ba loại mạch đa hài --------------------------------------------------------------------
function blockMultivibrators() {
  return [
    el("h3", { text: "A. Ba loại mạch đa hài" }),
    p("<strong>Trạng thái bền</strong> (stable state) là trạng thái mà mạch <em>tự giữ được mãi</em> nếu không ai tác động. <strong>Mạch đa hài</strong> (multivibrator) là mạch có hai mức ngõ ra; ta phân loại nó theo số trạng thái bền."),
    tableOf(
      ["Loại", "Số trạng thái bền", "Hành vi", "Ví dụ"],
      [
        [{ html: "<strong>Lưỡng ổn</strong> (bistable)", bg: COLORS.mint }, "2", "Ở yên trạng thái nào cũng được, đến khi có tín hiệu đổi nó.", "Latch, flip-flop (bài 44)"],
        [{ html: "<strong>Đơn ổn</strong> (monostable)", bg: COLORS.butter }, "1", "Thường nằm yên; khi bị kích thì sang trạng thái “tạm” một lúc rồi tự quay về.", "Mạch tạo xung một lần (bài sau trong nhóm)"],
        [{ html: "<strong>Không trạng thái bền</strong> (astable)", bg: COLORS.peach }, "0", "Không trạng thái nào giữ được, nên mạch <em>tự đổi mức mãi</em>: dao động.", "Mạch tạo clock (bài này)"],
      ],
      { minWidth: "520px" },
    ),
    p("Mạch loại thứ ba còn gọi là <strong>mạch dao động</strong> (oscillator): mạch tự tạo ra tín hiệu lặp đi lặp lại mà không cần ngõ vào."),
    exampleCard("Ví dụ nhanh: phân loại ba mạch", {
      given: "(1) Hai cổng NAND nối chéo như bài 44. (2) Ba cổng NOT nối thành vòng. (3) Đèn cầu thang: bấm nút thì sáng 30 giây rồi tự tắt. Mỗi mạch thuộc loại nào?",
      steps: [
        ["Với mỗi mạch, đặt nó vào một trạng thái, chờ, rồi hỏi: nó có tự đổi không?", "trạng thái bền được định nghĩa đúng bằng câu hỏi này."],
        ["(1) Đặt Q = 0: mạch ở yên mãi. Đặt Q = 1: cũng ở yên mãi. Đếm được <strong>2</strong> trạng thái bền.", "hồi tiếp chéo tự củng cố từng trạng thái (đã thấy ở bài 44)."],
        ["(2) Mọi cách đặt đều bị hồi tiếp đảo đẩy sang trạng thái khác (lý do ở phần C). Đếm được <strong>0</strong> trạng thái bền.", "không có trạng thái nào đứng yên thì mạch phải liên tục đổi."],
        ["(3) Đèn tắt: ở yên mãi (bền). Đèn sáng: chỉ tạm thời, sau 30 giây tự tắt. Đếm được <strong>1</strong> trạng thái bền.", "trạng thái “sáng” không giữ được, nên không tính là bền."],
      ],
      result: "(1) lưỡng ổn; (2) không trạng thái bền; (3) đơn ổn.",
      check: "Số trạng thái bền lần lượt là 2, 0, 1, khớp với ba hàng của bảng.",
      tryIt: { q: "Công tắc đèn kiểu bấm một lần bật, bấm lần nữa tắt, và giữ nguyên trạng thái giữa hai lần bấm, thuộc loại nào?", a: "Lưỡng ổn: cả “bật” lẫn “tắt” đều giữ được mãi (2 trạng thái bền)." },
    }),
    p("<strong>Tóm ý:</strong> số trạng thái bền là 2, 1, 0 tương ứng lưỡng ổn, đơn ổn, không trạng thái bền. Bài này chỉ làm loại thứ ba."),
  ];
}

// (b) Các đại lượng của sóng vuông -----------------------------------------------------------
function blockSquareWave() {
  return [
    el("h3", { text: "B. Các đại lượng của sóng vuông" }),
    p("Ngõ ra của mạch dao động là <strong>sóng vuông</strong>: lúc ở mức 1, lúc ở mức 0, đổi mức nhanh. Ta mô tả nó bằng năm đại lượng:"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>" + tH + "</strong>: thời gian ở mức 1 trong một chu kỳ (giáo trình gọi T<sub>1</sub> hay T<sub>ON</sub>)." }),
      el("li", { html: "<strong>" + tL + "</strong>: thời gian ở mức 0 trong một chu kỳ (giáo trình gọi T<sub>2</sub> hay T<sub>OFF</sub>)." }),
      el("li", { html: "<strong>T = " + tH + " + " + tL + "</strong>: chu kỳ, thời gian của một vòng lặp đầy đủ." }),
      el("li", { html: "<strong>f = 1/T</strong>: tần số, số chu kỳ trong 1 giây (đơn vị Hz)." }),
      el("li", { html: "<strong>D = " + tH + "/T × 100%</strong>: <strong>hệ số công tác</strong> (duty cycle; giáo trình viết tắt HSCT), tỉ lệ thời gian ở mức 1. Sóng “đối xứng” có D = 50%." }),
    ]),
    alertBox("warning", "Lỗi thường gặp:", "lấy " + tH + " chia cho " + tL + " thay vì chia cho T. Mẫu số của D luôn là <em>cả chu kỳ</em>."),
    exampleCard("Ví dụ nhanh: từ " + tH + ", " + tL + " tính T, f, D", {
      given: "Một sóng vuông ở mức 1 trong 2 ms và ở mức 0 trong 6 ms.",
      steps: [
        ["T = " + tH + " + " + tL + " = 2 ms + 6 ms = 8 ms.", "một chu kỳ gồm một đoạn mức 1 và một đoạn mức 0."],
        ["f = 1/T = 1/(8 ms) = 1/0,008 s = 125 Hz.", "đổi ms sang giây trước khi lấy nghịch đảo (1 ms = 0,001 s)."],
        ["D = " + tH + "/T = 2/8 = 0,25 = 25%.", "chia cho cả chu kỳ T, không chia cho " + tL + "."],
      ],
      result: "T = 8 ms; f = 125 Hz; D = 25%.",
      check: "D + (" + tL + "/T) = 25% + 75% = 100%, và 125 Hz × 8 ms = 1.",
      tryIt: { q: tH + " = 0,4 µs và " + tL + " = 0,6 µs. Tính T, f, D.", a: "T = 0,4 + 0,6 = 1 µs; f = 1/(1 µs) = 1 MHz; D = 0,4/1 = 40%." },
    }),
    p("<strong>Tóm ý:</strong> T = " + tH + " + " + tL + ", f = 1/T, D = " + tH + "/T. Bốn đại lượng này sẽ được dùng ở mọi phần sau."),
  ];
}

// (c) Dao động vòng --------------------------------------------------------------------------
function blockRing() {
  return [
    el("h3", { text: "C. Dao động vòng: n cổng NOT nối thành vòng" }),
    p("<strong>Dao động vòng</strong> (ring oscillator) là n cổng NOT nối tiếp, ngõ ra cổng cuối đưa về ngõ vào cổng đầu. Gọi ngõ ra các cổng là Y<sub>1</sub>, Y<sub>2</sub>, …, Y<sub>n</sub>. Mỗi cổng trễ " + tp + "."),
    el("h4", { text: "Vì sao n phải là số lẻ?" }),
    p("Mỗi cổng NOT đảo tín hiệu một lần. Đi hết vòng, tín hiệu bị đảo n lần rồi gặp lại chính nó."),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>n chẵn</strong> (ví dụ 2): đảo hai lần bằng không đảo. Tín hiệu quay về <em>khớp</em> với chính nó, nên mạch đứng yên ở một trong hai trạng thái bền. Đây chính là phần tử nhớ ở bài 44, không dao động." }),
      el("li", { html: "<strong>n lẻ</strong> (ví dụ 3): đảo lẻ lần bằng đảo một lần. Tín hiệu quay về <em>ngược</em> với chính nó, tức mạch đòi “Y<sub>1</sub> = đảo của Y<sub>1</sub>”. Không bao giờ thỏa được, nên mạch phải đổi mãi." }),
    ]),
    el("h4", { text: "Chu kỳ và tần số" }),
    p("Một “cạnh” (lúc ngõ ra đổi mức) cần đi qua n cổng, mất n·" + tp + ", để ngõ ra đầu đổi mức <em>một lần</em>. Để ngõ ra trở lại như cũ phải đổi <em>hai lần</em>, tức đi hai vòng. Vậy:"),
    el("div", { class: "card card-soft-mint", style: { padding: "12px", textAlign: "center", fontSize: "1.1em" } }, [
      el("div", { html: "<strong>T = 2n·" + tp + "</strong> &nbsp;&nbsp;&nbsp; <strong>f = 1/(2n·" + tp + ")</strong> &nbsp;&nbsp;&nbsp; <strong>D = 50%</strong>" }),
    ]),
    p("D = 50% vì mức 1 kéo dài n·" + tp + " và mức 0 cũng kéo dài n·" + tp + ". Hãy theo dõi từng nhịp trong ví dụ sau."),
    exampleCard("Ví dụ 1: dò từng bước dao động vòng 3 cổng, " + tp + " = 10 ns", {
      given: "Ba cổng NOT nối vòng, Y<sub>3</sub> nối về cổng 1. Mỗi cổng trễ 10 ns. Tại t = 0, Y<sub>3</sub> vừa xuống 0. Tính T, f, D.",
      steps: [
        ["t = 0: Y<sub>3</sub> = 0. Cổng 1 thấy ngõ vào 0, nên sau 10 ns ngõ ra Y<sub>1</sub> lên 1.", "NOT đảo 0 thành 1, và ngõ ra chỉ đổi sau " + tp + "."],
        ["t = 10 ns: Y<sub>1</sub> = 1. Cổng 2 đảo, sau 10 ns thì Y<sub>2</sub> xuống 0 (tại t = 20 ns).", "cạnh vừa đến ngõ vào cổng 2 nên cổng 2 bắt đầu đổi."],
        ["t = 20 ns: Y<sub>2</sub> = 0. Cổng 3 đảo, Y<sub>3</sub> lên 1 tại t = 30 ns.", "cạnh lan tiếp đến cổng 3."],
        ["t = 30 ns: Y<sub>3</sub> lên 1. Cổng 1 lại đảo: Y<sub>1</sub> xuống 0 tại 40 ns; Y<sub>2</sub> lên 1 tại 50 ns; Y<sub>3</sub> xuống 0 tại 60 ns.", "cạnh đã đi hết một vòng và tiếp tục sang vòng thứ hai, lần này theo chiều ngược lại."],
        ["Y<sub>3</sub> ở mức 0 từ 0 đến 30 ns và ở mức 1 từ 30 đến 60 ns. Vậy T = 60 ns.", "một chu kỳ là khoảng giữa hai lần Y<sub>3</sub> xuống 0 liên tiếp (t = 0 và t = 60 ns)."],
      ],
      result: "T = 60 ns = 2 × 3 × 10 ns; f = 1/60 ns ≈ <strong>" + formatFreq(1 / 60e-9) + "</strong>; D = 30/60 = 50%.",
      check: "Bảng thay đổi: t = 0, 10, 20, 30, 40, 50, 60 ns lần lượt là Y<sub>3</sub>↓, Y<sub>1</sub>↑, Y<sub>2</sub>↓, Y<sub>3</sub>↑, Y<sub>1</sub>↓, Y<sub>2</sub>↑, Y<sub>3</sub>↓; trạng thái lặp lại sau 6 nhịp " + tp + " = 2n nhịp, đúng công thức.",
      mistake: "quên hệ số 2 và kết luận T = n·" + tp + " = 30 ns. Đó mới là thời gian <em>nửa</em> chu kỳ.",
      tryIt: { q: "Dao động vòng n = 5, " + tp + " = 4 ns. Tính T và f.", a: "T = 2 × 5 × 4 = 40 ns; f = 1/40 ns = 25 MHz. (Quên hệ số 2 sẽ ra 50 MHz, sai.)" },
    }),
    exampleCard("Ví dụ 2: dao động vòng 5 cổng", {
      given: "n = 5 cổng NOT, mỗi cổng " + tp + " = 8 ns. Tính f.",
      steps: [
        ["Kiểm tra n = 5 là số lẻ.", "chỉ số lẻ cổng NOT mới dao động."],
        ["T = 2n·" + tp + " = 2 × 5 × 8 ns = 80 ns.", "áp dụng công thức vừa chứng minh."],
        ["f = 1/T = 1/(80 ns) = 1/(80 × 10<sup>−9</sup> s).", "đổi ns sang giây trước khi lấy nghịch đảo."],
      ],
      result: "f = <strong>" + formatFreq(ringOscillator(5, 8e-9).f) + "</strong>.",
      check: "12,5 MHz × 80 ns = 12,5 × 10<sup>6</sup> × 80 × 10<sup>−9</sup> = 1. Đúng.",
      tryIt: { q: "Đo được f = 10 MHz trên vòng 3 cổng. Mỗi cổng trễ bao nhiêu?", a: "T = 1/f = 100 ns = 2 × 3 × " + tp + " nên " + tp + " = 100/6 ≈ 16,7 ns. Đây cũng là cách người ta <em>đo</em> thời gian trễ của một họ IC." },
    }),
    alertBox("warning", "Lỗi thường gặp:", "(1) quên hệ số 2 trong T = 2n·" + tp + "; (2) dùng số chẵn cổng NOT. Hai lỗi này đều ra kết quả sai ngay từ đầu."),
    p("<span class='small text-2'>Lưu ý thực tế: ở IC thật, " + tp + " khi ngõ ra lên và khi xuống hơi khác nhau, nên công thức cho kết quả gần đúng. Dao động vòng rất nhanh nhưng tần số không chính xác, nên ít dùng làm clock chính.</span>"),
    p("<strong>Tóm ý:</strong> n lẻ → không có trạng thái bền → dao động. T = 2n·" + tp + ", D = 50%."),
  ];
}

// Mô phỏng NOT Schmitt: trả về mảng ngõ ra (0/1) khi ngõ vào đi qua dãy điện áp cho trước.
// `read` là mức logic mà cổng đang "nhớ" cho ngõ vào (0 hoặc 1); ngõ ra = đảo của nó.
function schmittRun(vins, vtp, vtm, read0 = 0) {
  let read = read0;
  return vins.map((v) => {
    if (v >= vtp) read = 1;
    else if (v <= vtm) read = 0;
    return { v, read, out: 1 - read };
  });
}

// Hình cổng NOT Schmitt (ký hiệu có vòng trễ nhỏ trong thân cổng).
function schmittSymbolFigure() {
  const svg = sv("svg", { viewBox: "0 0 240 80", role: "img", "aria-label": "Ký hiệu cổng NOT Schmitt trigger" });
  svg.style.width = "100%";
  svg.style.maxWidth = "260px";
  const g = drawGate(svg, "NOT", 70, 20);
  drawSchmittMark(svg, 70 + 20, 40, { size: 9 });
  drawWire(svg, [{ x: 20, y: 40 }, g.inA], undefined, { colorIdle: COLORS.text });
  drawWire(svg, [g.out, { x: g.out.x + 40, y: 40 }], undefined, { colorIdle: COLORS.text });
  svgText(svg, 20, 30, "vào", { size: 11, anchor: "start", fill: COLORS.text2 });
  svgText(svg, g.out.x + 40, 30, "ra", { size: 11, anchor: "end", fill: COLORS.text2 });
  return svg;
}

// (d) Schmitt trigger ---------------------------------------------------------------------------
function blockSchmitt() {
  const seq = [0.3, 1.2, 1.8, 1.2, 0.6, 1.2];
  const run = schmittRun(seq, 1.6, 0.8, 0);
  const rows = run.map((r, i) => [String(i + 1), nf(r.v, 2) + " V", String(r.read), String(r.out)]);
  return [
    el("h3", { text: "D. Cổng Schmitt trigger: hai ngưỡng thay vì một" }),
    p("Cổng thường có <em>một</em> ngưỡng ở khoảng giữa: dưới đó là 0, trên đó là 1. Nếu điện áp vào đi rất chậm qua ngưỡng, hoặc có nhiễu, ngõ ra sẽ lật qua lật lại. <strong>Schmitt trigger</strong> sửa điều đó bằng cách dùng <strong>hai ngưỡng</strong>:"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>" + VTp + "</strong> (ngưỡng trên): ngõ vào phải <em>lên đến hoặc vượt</em> mức này mới được coi là 1." }),
      el("li", { html: "<strong>" + VTm + "</strong> (ngưỡng dưới): ngõ vào phải <em>xuống đến hoặc thấp hơn</em> mức này mới được coi là 0." }),
      el("li", { html: "Ở giữa hai ngưỡng, cổng <strong>giữ nguyên</strong> kết quả lần trước." }),
    ]),
    p("Cổng nhớ lần trước, nên ngõ ra phụ thuộc cả <em>lịch sử</em> chứ không chỉ điện áp hiện tại. Tính chất này gọi là <strong>trễ</strong> (hysteresis). Khoảng cách " + VTp + " − " + VTm + " là bề rộng vùng trễ; nhiễu nhỏ hơn bề rộng này không làm ngõ ra lật được."),
    el("div", { class: "grid grid-2", style: { gap: "10px", alignItems: "center" } }, [
      el("div", { class: "card", style: { padding: "10px", textAlign: "center" } }, [
        schmittSymbolFigure(),
        el("div", { class: "small text-2", html: "Cổng NOT Schmitt trigger: vòng trễ nhỏ nằm trong thân cổng. IC thông dụng: 74LS14, 74HC14, 40106 (mỗi IC có 6 cổng; “1/6 74LS14” nghĩa là dùng 1 trong 6 cổng)." }),
      ]),
      el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
        el("strong", { text: "Đừng nhầm ký hiệu. " }),
        el("span", { class: "small", html: "Giáo trình gọi hai ngưỡng này là V<sub>IH</sub> và V<sub>IL</sub>. Bài này viết " + VTp + ", " + VTm + " để không lẫn với V<sub>IH(min)</sub>, V<sub>IL(max)</sub> ở bài 74. Hai ký hiệu cũ là mức <em>đảm bảo</em> của cổng thường; hai ký hiệu mới là hai ngưỡng <em>thật sự</em> của cổng Schmitt." }),
      ]),
    ]),
    exampleCard("Ví dụ nhanh: cùng 1,2 V nhưng ngõ ra khác nhau", {
      given: "Cổng NOT Schmitt có " + VTp + " = 1,6 V và " + VTm + " = 0,8 V. Ngõ vào lần lượt nhận các điện áp 0,3; 1,2; 1,8; 1,2; 0,6; 1,2 V. Hỏi ngõ ra sau mỗi bước, biết lúc đầu cổng đang đọc ngõ vào là 0.",
      steps: [
        ["Bước 1 (0,3 V): 0,3 ≤ 0,8 nên cổng đọc 0. NOT cho ngõ ra <strong>1</strong>.", "điện áp vào đã xuống đến " + VTm + ", nên đọc là 0."],
        ["Bước 2 (1,2 V): 1,2 nằm giữa 0,8 và 1,6, nên <strong>giữ</strong> lần đọc trước là 0. Ngõ ra vẫn <strong>1</strong>.", "ở vùng giữa, không ngưỡng nào bị chạm tới."],
        ["Bước 3 (1,8 V): 1,8 ≥ 1,6 nên cổng đọc 1. Ngõ ra <strong>0</strong>.", "ngõ vào đã vượt " + VTp + "."],
        ["Bước 4 (1,2 V): lại ở vùng giữa nên giữ lần đọc 1. Ngõ ra vẫn <strong>0</strong>.", "cùng 1,2 V như bước 2 nhưng lịch sử khác nên kết quả khác."],
        ["Bước 5 (0,6 V): 0,6 ≤ 0,8 nên đọc 0. Ngõ ra <strong>1</strong>. Bước 6 (1,2 V): giữ, ngõ ra <strong>1</strong>.", "chạm " + VTm + " thì đổi về 0; vào vùng giữa thì giữ."],
      ],
      result: "Ngõ ra sau 6 bước: " + run.map((r) => r.out).join(", ") + ". Cùng điện áp 1,2 V cho ngõ ra 1, 0, 1 tùy lịch sử.",
      check: "Bảng mô phỏng bằng chương trình (xem dưới) cho đúng dãy này. Cổng thường có một ngưỡng chỉ có thể cho cùng một ngõ ra với cùng một điện áp 1,2 V.",
      mistake: "nghĩ vùng giữa luôn cho ngõ ra 0 (hay luôn 1). Ở Schmitt trigger, vùng giữa là vùng <em>giữ</em>.",
      tryIt: { q: "Cùng cổng đó, ngõ vào đi 0,5 → 1,0 → 1,7 → 1,0. Ngõ ra sau mỗi bước (đọc ban đầu là 0)?", a: "0,5 V: đọc 0, ra 1. 1,0 V: giữ, ra 1. 1,7 V: đọc 1, ra 0. 1,0 V: giữ, ra 0. Chuỗi: " + schmittRun([0.5, 1.0, 1.7, 1.0], 1.6, 0.8, 0).map((r) => r.out).join(", ") + "." },
    }),
    tableOf(["Bước", "Điện áp vào", "Cổng đang đọc", "Ngõ ra (NOT)"], rows, { minWidth: "360px" }),
    p("<strong>Tóm ý:</strong> Schmitt trigger có hai ngưỡng " + VTp + " > " + VTm + ". Vùng giữa là vùng giữ kết quả cũ; đó là ý của “trễ”."),
  ];
}

// (e) Tụ nạp/xả qua điện trở -----------------------------------------------------------------
function blockRC() {
  const R = 1e4, C = 1e-7, tau = R * C;
  const v1 = rcVoltage(tau, R, C, 0, 5), v2 = rcVoltage(2 * tau, R, C, 0, 5), v3 = rcVoltage(3 * tau, R, C, 0, 5);
  const t3 = rcTime(R, C, 0, 3, 5);
  const R2 = 22e3, C2 = 47e-9, tau2 = R2 * C2;
  const tHalf = rcTime(R2, C2, 0, 2.5, 5);
  return [
    el("h3", { text: "E. Tụ điện nạp và xả qua điện trở" }),
    p("<strong>Tụ điện</strong> (capacitor, ký hiệu C, đơn vị farad F) là linh kiện chứa điện tích; điện áp hai đầu của nó, " + VC + ", tăng khi nạp và giảm khi xả. Qua một <strong>điện trở</strong> R (đơn vị ohm, Ω), dòng điện bị hạn chế nên tụ nạp từ từ."),
    el("div", { class: "card", style: { padding: "12px" } }, [
      el("strong", { text: "Ví von: " }),
      el("span", { html: "rót nước vào một cái bình qua ống nhỏ. Lúc bình còn cạn, nước vào nhanh; càng gần đầy, nước vào càng chậm. Điện áp tụ cũng vậy: tiến dần về “đích”, lúc đầu nhanh và càng gần đích càng chậm. " }),
      el("span", { class: "small text-2", html: "Chỗ khác thực tế: tụ điện không “tràn”; đích của nó là điện áp của nguồn nạp." }),
    ]),
    p("<strong>Hằng số thời gian</strong> (time constant) τ = R·C (đơn vị: ohm × farad = giây). Sau 1τ, tụ đã đi được khoảng 63% quãng đường còn lại (1 − e<sup>−1</sup> ≈ 0,632). Điều kiện quan trọng để dùng công thức nạp/xả: điện áp tụ tiến về một điện áp đích cố định V<sub>đích</sub>."),
    p("Thời gian để " + VC + " đi từ V<sub>đầu</sub> tới V<sub>cuối</sub> khi đang tiến về V<sub>đích</sub> là:"),
    el("div", { class: "card card-soft-mint", style: { padding: "12px", textAlign: "center", fontSize: "1.05em" } }, [
      el("div", { html: "<strong>t = R·C · ln [ (V<sub>đích</sub> − V<sub>đầu</sub>) / (V<sub>đích</sub> − V<sub>cuối</sub>) ]</strong>" }),
      el("div", { class: "small text-2", style: { marginTop: "4px" }, html: "ln là logarit tự nhiên. Giá trị cần nhớ: ln 1,5 ≈ 0,405; ln 2 ≈ 0,693; ln 3 ≈ 1,099." }),
    ]),
    p("Công thức dùng được cho cả nạp lẫn xả: khi xả về 0 V thì đích V<sub>đích</sub> = 0. Thương trong dấu ln luôn dương nếu V<sub>cuối</sub> nằm giữa V<sub>đầu</sub> và V<sub>đích</sub>; nếu không, tụ <em>không bao giờ</em> tới được V<sub>cuối</sub>."),
    el("h4", { text: "Bảng đổi đơn vị (tránh sai nhầm 1000 lần)" }),
    tableOf(
      ["R", "C", "τ = R·C"],
      [
        ["kΩ", "nF", "µs"],
        ["kΩ", "µF", "ms"],
        ["MΩ", "µF", "s"],
        ["Ω", "µF", "µs"],
      ],
      { minWidth: "260px" },
    ),
    exampleCard("Ví dụ nhanh: tụ nạp từ 0 V về 5 V", {
      given: "R = 10 kΩ, C = 100 nF. Tụ ban đầu 0 V, được nạp về 5 V. (a) Tính τ. (b) Tính " + VC + " sau 1τ, 2τ, 3τ. (c) Mất bao lâu để " + VC + " đạt 3 V?",
      steps: [
        ["τ = R·C = 10 kΩ × 100 nF = 10 000 Ω × 100 × 10<sup>−9</sup> F = " + ms(tau) + ".", "đổi hết về ohm và farad trước khi nhân; khớp bảng: kΩ × nF = µs (10 × 100 = 1000 µs = 1 ms)."],
        ["Sau 1τ: " + VC + " = 5 − 5 × e<sup>−1</sup> = " + nf(v1, 3) + " V. Sau 2τ: " + nf(v2, 3) + " V. Sau 3τ: " + nf(v3, 3) + " V.", "mỗi τ, tụ đi thêm khoảng 63% quãng đường còn lại tới 5 V: 63%, 86%, 95%."],
        ["Thời gian tới 3 V: t = τ · ln[(5 − 0)/(5 − 3)] = 1 ms × ln 2,5.", "V<sub>đầu</sub> = 0, V<sub>cuối</sub> = 3, V<sub>đích</sub> = 5."],
        ["ln 2,5 ≈ 0,916 nên t ≈ " + ms(t3) + ".", "3 V nằm giữa 0 V và 5 V nên công thức hợp lệ."],
      ],
      result: "τ = 1 ms; " + VC + " = " + nf(v1, 3) + "; " + nf(v2, 3) + "; " + nf(v3, 3) + " V; tụ đạt 3 V sau ≈ " + ms(t3) + ".",
      check: "Sau 1τ = 1 ms thì " + VC + " = 3,16 V mà 3 V thấp hơn 3,16 V, nên phải mất ít hơn 1 ms: 0,916 ms thỏa điều kiện.",
      mistake: "nhầm τ = RC với thời gian để tụ nạp <em>đầy</em>. Sau 1τ mới được 63%; tụ gần đầy phải mất vài τ.",
      tryIt: { q: "R = 22 kΩ, C = 47 nF. Tính τ, rồi tính thời gian để " + VC + " đi từ 0 V đến 2,5 V (một nửa đích 5 V).", a: "τ = 22 000 × 47 × 10<sup>−9</sup> = " + ms(tau2, 4) + ". t = τ · ln[(5 − 0)/(5 − 2,5)] = τ · ln 2 ≈ " + ms(tHalf) + "." },
    }),
    p("<strong>Tóm ý:</strong> τ = R·C; tụ tiến về điện áp đích theo đường cong; thời gian giữa hai mức tính bằng công thức có ln ở trên."),
  ];
}

// Hình mạch dao động RC dùng NOT Schmitt: R từ ngõ ra về ngõ vào, C từ ngõ vào xuống GND.
function oscCircuitFigure() {
  const svg = sv("svg", { viewBox: "0 0 440 190", role: "img", "aria-label": "Mạch dao động RC dùng cổng NOT Schmitt trigger" });
  svg.style.width = "100%";
  svg.style.maxWidth = "460px";
  const line = (pts) => drawWire(svg, pts, undefined, { colorIdle: COLORS.text, width: 2 });
  const g = drawGate(svg, "NOT", 150, 40);
  drawSchmittMark(svg, 150 + 20, 60, { size: 9 });
  const inN = { x: 100, y: g.inA.y };
  const outN = { x: g.out.x + 36, y: g.out.y };
  line([inN, g.inA]);
  line([g.out, outN]);
  line([outN, { x: outN.x + 50, y: outN.y }]);
  // hồi tiếp qua R
  line([outN, { x: outN.x, y: 135 }]);
  drawResistor(svg, outN.x, 135, inN.x, 135, "R");
  line([{ x: inN.x, y: 135 }, inN]);
  // tụ C xuống đất
  line([inN, { x: 50, y: inN.y }]);
  const c = drawCapacitor(svg, 50, inN.y, 50, 125, "C");
  drawGround(svg, c.b.x, c.b.y);
  for (const n of [inN, outN]) sv("circle", { cx: n.x, cy: n.y, r: 3.5, fill: COLORS.text }, svg);
  svgText(svg, inN.x - 4, inN.y - 10, VC, { size: 12, anchor: "end", fill: COLORS.peachDeep, weight: "700" });
  svgText(svg, outN.x + 50, outN.y - 8, "Ngõ ra", { size: 12, anchor: "end", fill: COLORS.text2 });
  return svg;
}

// (f) Dao động RC dùng NOT Schmitt --------------------------------------------------------------
function blockSchmittRC() {
  return [
    el("h3", { text: "F. Mạch dao động RC dùng NOT Schmitt trigger" }),
    p("Ghép hai ý trên: một điện trở R nối từ <em>ngõ ra</em> về <em>ngõ vào</em>, và một tụ C nối từ ngõ vào xuống đất (GND). Điện áp tụ " + VC + " chính là điện áp ở ngõ vào cổng."),
    el("div", { class: "card", style: { padding: "10px", textAlign: "center" } }, [
      oscCircuitFigure(),
      el("div", { class: "small text-2", html: "Mạch dao động RC dùng cổng NOT Schmitt trigger (ví dụ 1 trong 6 cổng của 74LS14 hoặc 40106)." }),
    ]),
    el("h4", { text: "Dòng tín hiệu trong một chu kỳ" }),
    el("ol", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "Ngõ ra đang là <strong>1</strong> (mức " + VOH + "). Dòng điện chảy từ ngõ ra qua R vào tụ: " + VC + " <em>tăng</em> dần về " + VOH + "." }),
      el("li", { html: "Khi " + VC + " chạm " + VTp + ", cổng đọc ngõ vào là 1 nên ngõ ra <strong>lật về 0</strong> (mức " + VOL + " ≈ 0 V)." }),
      el("li", { html: "Lúc này ngõ ra thấp hơn tụ, dòng điện đổi chiều: tụ <em>xả</em> qua R về ngõ ra, " + VC + " giảm dần về 0 V." }),
      el("li", { html: "Khi " + VC + " chạm " + VTm + ", cổng đọc 0 nên ngõ ra <strong>lật lên 1</strong>, quay lại bước 1." }),
    ]),
    p("Điện áp " + VC + " là sóng “răng cưa cong” kẹp giữa " + VTm + " và " + VTp + ". Nhờ hai ngưỡng khác nhau, tụ phải đi hết cả đoạn từ ngưỡng này sang ngưỡng kia mới lật tiếp, nên chu kỳ xác định rõ."),
    el("h4", { text: "Công thức" }),
    p("Dùng công thức nạp/xả của phần E, coi " + VOL + " ≈ 0 V:"),
    el("ul", { style: { lineHeight: "1.9" } }, [
      el("li", { html: "Tụ nạp từ " + VTm + " lên " + VTp + ", đích " + VOH + ": <strong>" + tH + " = RC · ln [ (" + VOH + " − " + VTm + ") / (" + VOH + " − " + VTp + ") ]</strong>." }),
      el("li", { html: "Tụ xả từ " + VTp + " xuống " + VTm + ", đích 0 V: <strong>" + tL + " = RC · ln [ " + VTp + " / " + VTm + " ]</strong>." }),
      el("li", { html: "Từ đó T = " + tH + " + " + tL + ", f = 1/T, D = " + tH + "/T." }),
    ]),
    p("Nếu hai ngưỡng đối xứng quanh " + VOH + "/2 thì " + tH + " = " + tL + ", D = 50%, và T = 2RC · ln[(" + VOH + " − " + VTm + ")/(" + VOH + " − " + VTp + ")], trùng với công thức trong giáo trình (giáo trình viết " + VTm + " là V<sub>IL</sub> và " + VTp + " là V<sub>IH</sub>)."),
    el("div", { class: "card card-soft-lavender", style: { padding: "12px", marginTop: "8px" } }, [
      el("strong", { text: "Công thức thực hành và giới hạn linh kiện. " }),
      el("span", { class: "small", html: "Giáo trình còn cho f ≈ 1/(1,2·RC). Đây là ước lượng; ngưỡng thật khác nhau tùy IC nên muốn chính xác phải dùng ngưỡng trong datasheet. Theo giáo trình: với TTL (74LS14) chọn R khoảng 100 Ω – 1 kΩ (vì ngõ vào TTL lấy dòng), với CMOS (40106) chọn R khoảng 1 kΩ – 100 kΩ; tần số thường trong khoảng 0,1 Hz – 100 kHz." }),
    ]),
    alertBox("warning", "Lỗi thường gặp:", "(1) nhầm τ = RC với chu kỳ T; (2) đổi sai đơn vị (kΩ × nF = µs, không phải ms); (3) tưởng f ≈ 1/(1,2RC) đúng cho mọi IC; (4) lẫn " + VTp + ", " + VTm + " của Schmitt trigger với V<sub>IH(min)</sub>, V<sub>IL(max)</sub> của bài 74."),
    p("<strong>Tóm ý:</strong> " + tH + " là thời gian nạp " + VTm + " → " + VTp + " về " + VOH + "; " + tL + " là thời gian xả " + VTp + " → " + VTm + " về 0 V. Hãy áp dụng ngay ở phần ví dụ."),
  ];
}

// ---- 4. Ví dụ từng bước: dao động Schmitt + RC ------------------------------------------------
function secRcExamples() {
  const R = 1e4, C = 1e-7;
  const a = gateOscillator({ R, C, VOH: 5, VIL: 2, VIH: 3 });
  const rule = gateOscillatorRule(R, C);
  const tryA = gateOscillator({ R: 22e3, C: 47e-9, VOH: 5, VIL: 2, VIH: 3 });
  const tryRule = gateOscillatorRule(22e3, 47e-9);
  const RC4 = 1e3 * 1e-6;
  const b = gateOscillator({ R: 1e3, C: 1e-6, VOH: 3.4, VIL: 0.8, VIH: 1.6 });
  const tryB = gateOscillator({ R: 1e3, C: 1e-6, VOH: 5, VIL: 0.8, VIH: 1.6 });
  return section(
    "Ví dụ từng bước: dao động Schmitt trigger + RC",
    p("Hai ví dụ sau dùng ngay công thức của phần F. Các số trong ví dụ đã được tính lại bằng chương trình."),
    exampleCard("Ví dụ 3: hai ngưỡng đối xứng", {
      given: "Cổng NOT Schmitt có " + VOH + " = 5 V, " + VOL + " = 0 V, " + VTp + " = 3 V, " + VTm + " = 2 V (số giả định để dễ tính). R = 10 kΩ, C = 100 nF. Tính " + tH + ", " + tL + ", T, f, D.",
      steps: [
        ["RC = 10 000 Ω × 100 × 10<sup>−9</sup> F = 10<sup>−3</sup> s = 1 ms.", "nhân sau khi đổi về ohm và farad; kΩ × nF = µs nên 10 × 100 = 1000 µs = 1 ms."],
        [tH + ": tụ nạp 2 V → 3 V, đích 5 V. " + tH + " = 1 ms × ln[(5 − 2)/(5 − 3)] = 1 ms × ln 1,5 = 1 × 0,405 = <strong>" + ms(a.tH) + "</strong>.", "V<sub>đầu</sub> = " + VTm + " = 2, V<sub>cuối</sub> = " + VTp + " = 3, V<sub>đích</sub> = " + VOH + " = 5."],
        [tL + ": tụ xả 3 V → 2 V, đích 0 V. " + tL + " = 1 ms × ln(3/2) = 1 ms × ln 1,5 = <strong>" + ms(a.tL) + "</strong>.", "xả về đích 0 V nên (0 − 3)/(0 − 2) = 3/2."],
        ["T = " + ms(a.tH) + " + " + ms(a.tL) + " = <strong>" + ms(a.T, 3) + "</strong>.", "một chu kỳ gồm một lần nạp và một lần xả."],
        ["f = 1/T ≈ <strong>" + nf(a.f, 4) + " Hz</strong>; D = " + tH + "/T = <strong>" + formatPercent(a.D, 0) + "</strong>.", "hai ngưỡng đối xứng quanh 2,5 V (= " + VOH + "/2) nên mức 1 và mức 0 dài bằng nhau."],
      ],
      result: tH + " = " + tL + " ≈ " + ms(a.tH) + "; T ≈ " + ms(a.T) + "; f ≈ " + nf(a.f, 4) + " Hz; D = 50%.",
      check: "So với công thức thực hành 1/(1,2RC) = " + nf(rule, 3) + " Hz: chênh lệch đáng kể (" + nf(a.f, 4) + " so với " + nf(rule, 3) + "). Đây là lý do phải dùng ngưỡng thật thay vì ước lượng.",
      mistake: "lấy f = 1/RC = 1000 Hz (nhầm τ với T), hoặc quên đổi nF ra farad.",
      tryIt: { q: "Giữ nguyên các ngưỡng, đổi R = 22 kΩ và C = 47 nF. Tính f và so với 1/(1,2RC).", a: "RC = " + ms(22e3 * 47e-9, 4) + "; " + tH + " = " + tL + " = RC·ln 1,5 ≈ " + ms(tryA.tH) + "; T ≈ " + ms(tryA.T) + "; f ≈ " + nf(tryA.f, 4) + " Hz. Công thức 1/(1,2RC) cho ≈ " + nf(tryRule, 3) + " Hz." },
    }),
    exampleCard("Ví dụ 4: ngưỡng không đối xứng cho sóng không đối xứng", {
      given: "Một cổng có " + VTm + " = 0,8 V, " + VTp + " = 1,6 V (kiểu cổng TTL, giáo trình vẽ hai mức này). <strong>Giả định</strong> " + VOH + " = 3,4 V (giá trị TTL điển hình mà giáo trình <em>không</em> nêu), " + VOL + " ≈ 0 V. R = 1 kΩ, C = 1 µF nên RC = 1 ms. Tính " + tH + ", " + tL + ", T, f, D.",
      steps: [
        ["RC = 1 kΩ × 1 µF = 1 ms.", "khớp bảng: kΩ × µF = ms."],
        [tH + " = 1 ms × ln[(3,4 − 0,8)/(3,4 − 1,6)] = 1 ms × ln(2,6/1,8) ≈ <strong>" + ms(b.tH) + "</strong>.", "tụ nạp 0,8 V → 1,6 V về đích 3,4 V; thương là 2,6/1,8 ≈ 1,444."],
        [tL + " = 1 ms × ln(1,6/0,8) = 1 ms × ln 2 ≈ <strong>" + ms(b.tL) + "</strong>.", "tụ xả 1,6 V → 0,8 V về đích 0 V."],
        ["T ≈ " + ms(b.T, 4) + "; f ≈ <strong>" + nf(b.f, 3) + " Hz</strong>.", "cộng hai đoạn rồi nghịch đảo."],
        ["D = " + tH + "/T ≈ <strong>" + formatPercent(b.D, 1) + "</strong>.", "mức 1 ngắn hơn mức 0 (khoảng 1 : 1,9)."],
      ],
      result: tH + " ≈ " + ms(b.tH) + "; " + tL + " ≈ " + ms(b.tL) + "; f ≈ " + nf(b.f, 3) + " Hz; D ≈ " + formatPercent(b.D, 1) + ".",
      check: "Trung điểm hai ngưỡng là 1,2 V, thấp hơn " + VOH + "/2 = 1,7 V, nghĩa là hai ngưỡng nằm lệch về phía thấp. Tụ có đích 3,4 V ở xa nên nạp một đoạn 0,8 V rất nhanh, còn xả về 0 V thì chậm hơn, nên D < 50%. Kết quả " + formatPercent(b.D, 1) + " hợp lý. Lưu ý kết quả phụ thuộc vào giả định " + VOH + " = 3,4 V.",
      mistake: "coi các số của một ví dụ giả định là số trong datasheet. Với IC thật, hãy tra ngưỡng và " + VOH + ".",
      tryIt: { q: "Nếu " + VOH + " tăng lên 5 V (các số khác giữ nguyên), mức 1 ngắn đi hay dài ra? D bằng bao nhiêu?", a: "Đích cao hơn nên tụ nạp nhanh hơn: " + tH + " = 1 ms × ln(4,2/3,4) ≈ " + ms(tryB.tH) + " (ngắn đi). " + tL + " vẫn ≈ " + ms(tryB.tL) + ". D ≈ " + formatPercent(tryB.D, 1) + "." },
    }),
    el("div", { class: "card card-soft-butter", style: { padding: "14px", marginTop: "12px" } }, [
      el("h3", { text: "Lưu ý khi đối chiếu giáo trình", style: { marginTop: 0 } }),
      el("ul", { class: "small", style: { lineHeight: "1.7", marginBottom: 0 } }, [
        el("li", { html: "<strong>Công thức T = 2RC·ln[…]</strong> của giáo trình chỉ đúng khi hai ngưỡng đối xứng quanh " + VOH + "/2. Bài này dùng công thức tổng quát cho " + tH + " và " + tL + ", đúng trong mọi trường hợp (như Ví dụ 4)." }),
        el("li", { html: "<strong>Hai công thức thực hành</strong> f ≈ 1/(1,2RC) (Schmitt) và T ≈ 2R<sub>1</sub>C (mạch hai NAND dùng 4011) là ước lượng thô, không suy ra được từ lý thuyết trong sách. Chỉ dùng để ước nhanh." }),
        el("li", { html: "<strong>Giá trị " + VOH + " = 3,4 V</strong> ở Ví dụ 4 là <em>giả định</em> của bài này (không có trong giáo trình)." }),
        el("li", { html: "<strong>Ví dụ 11-1 của giáo trình</strong> (n = 5, " + tp + " = 8 ns): mẫu số in 8×10<sup>−6</sup>, đúng phải là 8×10<sup>−9</sup> s. Kết quả 12,5 MHz thì đúng, trùng Ví dụ 2 ở trên." }),
        el("li", { html: "Giáo trình ký hiệu hai ngưỡng Schmitt là V<sub>IH</sub>, V<sub>IL</sub>; bài này viết " + VTp + ", " + VTm + " (xem phần D)." }),
      ]),
    ]),
    p("<span class='small text-2'><strong>Đọc thêm</strong> (không cần học): mạch dao động hai cổng NAND (giáo trình hình 11-1, 11-10) và dao động thạch anh. Dao động <strong>thạch anh</strong> (crystal oscillator) dùng một tinh thể thạch anh để có tần số rất chính xác, thường làm clock cho vi xử lý (ví dụ 20 MHz).</span>"),
    p("<strong>Tóm ý:</strong> với mạch Schmitt + RC, ta tính riêng " + tH + " và " + tL + " bằng công thức nạp/xả; chỉ khi hai ngưỡng đối xứng thì D mới đúng 50%."),
  );
}

// ---- 5. Minh họa tương tác --------------------------------------------------------------------
function secWidgets() {
  return section(
    "Minh họa tương tác",
    p("Ba minh họa nhỏ: (1) xem tín hiệu chạy quanh vòng cổng NOT; (2) thử một cổng Schmitt bằng thanh trượt điện áp; (3) chỉnh R, C và hai ngưỡng để xem sóng vuông thay đổi."),
    widgetRing(),
    widgetSchmittMini(),
    widgetSchmittRC(),
  );
}

function widgetBox(title, intro) {
  return el("div", { class: "card", style: { padding: "14px", marginTop: "14px" } }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    intro ? el("p", { class: "small text-2", html: intro }) : null,
  ]);
}

function predictBox(q, a) {
  return el("div", { class: "card card-soft-butter", style: { padding: "10px", margin: "8px 0" } }, [
    el("div", { html: "<strong>Dự đoán trước:</strong> " + q }),
    el("details", { style: { marginTop: "6px" } }, [
      el("summary", { class: "small", text: "Xem câu trả lời", style: { cursor: "pointer", fontWeight: "600" } }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: a }),
    ]),
  ]);
}

// ---- Widget 1: dao động vòng -----------------------------------------------------------------
// Mô phỏng rời rạc: sau mỗi bước t_p, ngõ ra cổng i = đảo của ngõ ra cổng i-1 ở bước trước.
function ringHistory(n, steps) {
  let Y = Array.from({ length: n }, (_, i) => (i % 2 === 0 ? 1 : 0));
  const hist = [Y];
  for (let s = 0; s < steps; s++) {
    const prev = Y;
    Y = prev.map((_, i) => 1 - prev[(i - 1 + n) % n]);
    hist.push(Y);
  }
  return hist;
}

function widgetRing() {
  const st = { n: 3, tpNs: 10, step: 0, timer: null };
  const box = widgetBox("Minh họa 1: dao động vòng", "Chọn số cổng n và " + tp + ", rồi bấm “Bước” để cho tín hiệu đi thêm một nhịp " + tp + ". Cổng viền vàng là cổng có ngõ ra <em>chưa khớp</em> với đảo của ngõ vào, nên sắp đổi.");
  box.appendChild(predictBox("với n = 5 và " + tp + " = 10 ns, ngõ ra Y<sub>1</sub> cứ cách bao lâu thì đổi mức một lần, và chu kỳ T là bao nhiêu?", "Cách nhau n·" + tp + " = 50 ns, nên T = 2n·" + tp + " = 100 ns (f = 10 MHz). Hãy chọn n = 5 và bấm Bước nhiều lần để kiểm tra."));

  const nGroup = el("div", { class: "row", style: { gap: "6px", flexWrap: "wrap", alignItems: "center" } });
  const tpLabel = el("span", { class: "mono" });
  const tpSlider = el("input", { class: "slider", type: "range", min: "1", max: "20", step: "1", value: String(st.tpNs), style: { maxWidth: "220px" }, oninput: (e) => { st.tpNs = Number(e.target.value); draw(); } });
  const runBtn = el("button", { class: "btn btn-primary btn-sm", text: "Chạy", onclick: () => (st.timer ? stop() : run()) });
  const stepBtn = el("button", { class: "btn btn-outline btn-sm", html: "Bước +1 " + tp, onclick: () => { stop(); advance(); } });
  const resetBtn = el("button", { class: "btn btn-ghost btn-sm", text: "Đặt lại", onclick: () => { stop(); st.step = 0; draw(); } });
  const view = el("div");
  const result = el("div", { style: { marginTop: "8px" } });

  const total = () => 4 * st.n;
  function advance() {
    if (st.step < total()) st.step += 1;
    draw();
    return st.step < total();
  }
  function stop() {
    if (st.timer) clearInterval(st.timer);
    st.timer = null;
    runBtn.textContent = "Chạy";
  }
  function run() {
    if (st.step >= total()) st.step = 0;
    runBtn.textContent = "Dừng";
    st.timer = setInterval(() => {
      if (!box.isConnected || !advance()) stop();
    }, 450);
  }

  function setN(n) {
    stop();
    st.n = n;
    st.step = 0;
    nGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("btn-primary", Number(b.dataset.n) === n));
    draw();
  }
  nGroup.appendChild(el("span", { class: "small", text: "Số cổng n:" }));
  for (const n of [2, 3, 4, 5, 7]) {
    nGroup.appendChild(el("button", { class: "btn btn-outline btn-sm" + (n === st.n ? " btn-primary" : ""), text: String(n), dataset: { n }, onclick: () => setN(n) }));
  }

  function circuit(Y) {
    const n = st.n;
    const W = 720;
    const spacing = Math.min(100, 620 / n);
    const x0 = 56;
    const svg = sv("svg", { viewBox: `0 0 ${W} 160`, role: "img", "aria-label": "Vòng " + n + " cổng NOT" });
    svg.style.width = "100%";
    svg.style.minWidth = "480px";
    const scale = 0.9;
    const gy = 34;
    const gates = [];
    for (let i = 0; i < n; i++) {
      const gx = x0 + i * spacing;
      const prev = Y[(i - 1 + n) % n];
      if (Y[i] !== 1 - prev) sv("circle", { cx: gx + 31, cy: gy + 18, r: 33, fill: COLORS.butter, "fill-opacity": 0.9, stroke: COLORS.butterDeep, "stroke-width": 2 }, svg);
    }
    for (let i = 0; i < n; i++) gates.push(drawGate(svg, "NOT", x0 + i * spacing, gy, { scale }));
    for (let i = 1; i < n; i++) drawWire(svg, [gates[i - 1].out, gates[i].inA], Y[i - 1]);
    const last = gates[n - 1].out;
    const first = gates[0].inA;
    drawWire(svg, [last, { x: last.x + 18, y: last.y }, { x: last.x + 18, y: 128 }, { x: x0 - 24, y: 128 }, { x: x0 - 24, y: first.y }, first], Y[n - 1]);
    for (let i = 0; i < n; i++) {
      const o = gates[i].out;
      svgText(svg, o.x - 14, gy + 62, `Y<sub>${i + 1}</sub> = ${Y[i]}`, { size: 12, weight: "700", fill: Y[i] ? COLORS.peachDeep : COLORS.skyDeep });
    }
    return svg;
  }

  function draw() {
    const n = st.n;
    const T = total();
    const hist = ringHistory(n, T);
    const Y = hist[st.step];
    tpLabel.innerHTML = `t<sub>p</sub> = ${st.tpNs} ns`;
    const signals = [];
    for (let i = 0; i < n; i++) {
      signals.push({ name: `Y<sub>${i + 1}</sub>`, kind: "bit", values: hist.map((h, s) => (s <= st.step ? h[i] : null)).slice(0, T) });
    }
    const labels = Array.from({ length: T }, (_, s) => String(s * st.tpNs));
    clear(view);
    view.appendChild(el("div", { style: { overflowX: "auto" } }, [circuit(Y)]));
    view.appendChild(el("div", { class: "small text-2", html: `Bước ${st.step}/${T}: t = ${st.step} × ${st.tpNs} ns = <strong>${st.step * st.tpNs} ns</strong>. Số trên giản đồ là thời điểm (ns) bắt đầu mỗi khoảng.` }));
    view.appendChild(timingDiagram({ signals, steps: T, mode: "slot", edge: "none", labels, highlightStep: st.step, width: 720 }));
    clear(result);
    const r = ringOscillator(n, st.tpNs * 1e-9);
    if (r.error) {
      result.appendChild(alertBox("warning", "Mạch đứng yên.", `n = ${n} là số chẵn: đảo chẵn lần bằng không đảo, tín hiệu quay về khớp với chính nó. Không cổng nào viền vàng ở bất kỳ bước nào. Đây là <em>trạng thái bền</em> (như một bộ nhớ), không dao động.`));
    } else {
      result.appendChild(alertBox("info", "Kết quả:", `T = 2n·${tp} = 2 × ${n} × ${st.tpNs} ns = <strong>${formatTime(r.T)}</strong>; f = 1/T = <strong>${formatFreq(r.f)}</strong>; D = ${formatPercent(r.D, 0)}.`));
    }
  }

  const controls = el("div", { class: "row", style: { gap: "10px", flexWrap: "wrap", alignItems: "center", marginBottom: "8px" } }, [
    nGroup,
    el("span", { class: "small", html: tp + " (1–20 ns):" }),
    tpSlider,
    tpLabel,
  ]);
  box.appendChild(controls);
  box.appendChild(el("div", { class: "row", style: { gap: "8px", margin: "6px 0" } }, [stepBtn, runBtn, resetBtn]));
  box.appendChild(view);
  box.appendChild(result);
  draw();
  return box;
}

// ---- Widget 2: thử cổng Schmitt bằng thanh trượt ----------------------------------------------
function widgetSchmittMini() {
  const vtp = 1.6, vtm = 0.8;
  const st = { read: 0, v: 0.3 };
  const box = widgetBox("Minh họa 2: kéo điện áp vào, xem ngõ ra nhớ lịch sử", "Cổng NOT Schmitt với " + VTp + " = 1,6 V, " + VTm + " = 0,8 V.");
  box.appendChild(predictBox("bạn kéo thanh trượt từ 0 V lên 1,2 V. Ngõ ra là 1 hay 0? Nếu kéo tiếp lên 2 V rồi kéo <em>xuống lại</em> 1,2 V thì sao?", "Lần đầu: 1,2 V chưa tới 1,6 V nên cổng vẫn đọc 0, ngõ ra 1. Sau khi lên 2 V cổng đọc 1; kéo về 1,2 V chưa chạm 0,8 V nên vẫn đọc 1, ngõ ra 0. Cùng 1,2 V nhưng ngõ ra khác nhau."));
  const out = el("div", { style: { fontSize: "1.1em", margin: "8px 0" } });
  const slider = el("input", {
    class: "slider", type: "range", min: "0", max: "3", step: "0.05", value: String(st.v), style: { width: "100%", maxWidth: "460px" },
    oninput: (e) => { st.v = Number(e.target.value); draw(); },
  });
  const reset = el("button", { class: "btn btn-ghost btn-sm", text: "Đặt lại (đang đọc 0, kéo về 0,3 V)", onclick: () => { st.read = 0; st.v = 0.3; slider.value = "0.3"; draw(); } });
  function draw() {
    const v = st.v;
    if (v >= vtp) st.read = 1;
    else if (v <= vtm) st.read = 0;
    const zone = v >= vtp ? "chạm " + VTp + " → đọc 1" : v <= vtm ? "chạm " + VTm + " → đọc 0" : "vùng giữa → giữ lần đọc trước";
    out.innerHTML = `Ngõ vào: <strong>${nf(v, 3)} V</strong> (${zone}). Cổng đang đọc: <strong>${st.read}</strong>. Ngõ ra = NOT = <span class="badge ${st.read ? "badge-sky" : "badge-peach"}" style="font-size:1em">${1 - st.read}</span>`;
  }
  box.appendChild(slider);
  box.appendChild(out);
  box.appendChild(reset);
  draw();
  return box;
}

// ---- Widget 3: Schmitt trigger + RC -----------------------------------------------------------
// Các đoạn: 0 -> V_T+ (khởi động), rồi xả V_T+ -> V_T-, nạp V_T- -> V_T+, ...
function oscSegments(R, C, vtp, vtm, duration) {
  const VOHv = 5;
  const segs = [];
  const first = rcTime(R, C, 0, vtp, VOHv);
  segs.push({ t0: 0, t1: first, from: 0, target: VOHv, out: 1 });
  const osc = gateOscillator({ R, C, VOH: VOHv, VIL: vtm, VIH: vtp });
  let t = first;
  let low = true;
  let guard = 0;
  while (t < duration && guard++ < 50) {
    const d = low ? osc.tL : osc.tH;
    segs.push(low ? { t0: t, t1: t + d, from: vtp, target: 0, out: 0 } : { t0: t, t1: t + d, from: vtm, target: VOHv, out: 1 });
    t += d;
    low = !low;
  }
  return { segs, first, osc };
}

function widgetSchmittRC() {
  const st = { Rk: 10, C: 1e-7, vtp: 3, vtm: 2, pos: 0, timer: null };
  const box = widgetBox("Minh họa 3: mạch dao động Schmitt trigger + RC", "Chỉnh R, C và hai ngưỡng. V<sub>OH</sub> = 5 V cố định, V<sub>OL</sub> = 0 V. Kéo thanh “thời điểm” (hoặc bấm Chạy) để xem điểm làm việc đi quanh vòng trễ.");
  box.appendChild(predictBox("nếu tăng R gấp đôi (giữ nguyên mọi thứ khác), tần số thay đổi thế nào? Nếu kéo " + VTm + " gần sát " + VTp + " thì sao?", "T tỉ lệ với RC nên R gấp đôi thì T gấp đôi, f giảm một nửa. Kéo hai ngưỡng sát nhau thì tụ chỉ cần đi một đoạn ngắn, " + tH + " và " + tL + " ngắn lại, f tăng. Nhưng vùng trễ hẹp thì nhiễu nhỏ cũng làm lật, nên mạch kém ổn định."));

  const rLabel = el("span", { class: "mono" });
  const pLabel = el("span", { class: "mono" });
  const mLabel = el("span", { class: "mono" });
  const slider = (min, max, step, value, fn) => el("input", { class: "slider", type: "range", min: String(min), max: String(max), step: String(step), value: String(value), style: { width: "100%", maxWidth: "280px" }, oninput: (e) => fn(Number(e.target.value)) });
  const rS = slider(1, 100, 1, st.Rk, (v) => { st.Rk = v; update(); });
  const pS = slider(0.5, 4.5, 0.1, st.vtp, (v) => { st.vtp = v; if (st.vtm > v - 0.1) st.vtm = Math.max(0.4, v - 0.1); mS.value = String(st.vtm); update(); });
  const mS = slider(0.4, 4.4, 0.1, st.vtm, (v) => { st.vtm = v; if (st.vtp < v + 0.1) st.vtp = Math.min(4.5, v + 0.1); pS.value = String(st.vtp); update(); });
  const cSel = el("select", { class: "input", onchange: (e) => { st.C = Number(e.target.value); update(); } }, [
    el("option", { value: "1e-8", text: "10 nF" }),
    el("option", { value: "1e-7", text: "100 nF", selected: true }),
    el("option", { value: "1e-6", text: "1 µF" }),
  ]);
  const posS = el("input", { class: "slider", type: "range", min: "0", max: "1000", step: "1", value: "0", style: { width: "100%", maxWidth: "420px" }, oninput: (e) => { st.pos = Number(e.target.value); stop(); redraw(); } });
  const runBtn = el("button", { class: "btn btn-primary btn-sm", text: "Chạy", onclick: () => (st.timer ? stop() : run()) });
  function stop() {
    if (st.timer) clearInterval(st.timer);
    st.timer = null;
    runBtn.textContent = "Chạy";
  }
  function run() {
    runBtn.textContent = "Dừng";
    st.timer = setInterval(() => {
      if (!box.isConnected) return stop();
      st.pos = (st.pos + 6) % 1001;
      posS.value = String(st.pos);
      redraw();
    }, 70);
  }

  const diagHost = el("div");
  const plotHost = el("div", { style: { textAlign: "center" } });
  const info = el("div", { style: { marginTop: "8px" } });
  const readout = el("div", { class: "small text-2", style: { margin: "6px 0" } });
  let model = null;

  function update() {
    const R = st.Rk * 1e3;
    rLabel.innerHTML = `R = ${st.Rk} kΩ`;
    pLabel.innerHTML = `${VTp} = ${nf(st.vtp, 2)} V`;
    mLabel.innerHTML = `${VTm} = ${nf(st.vtm, 2)} V`;
    const osc = gateOscillator({ R, C: st.C, VOH: 5, VIL: st.vtm, VIH: st.vtp });
    const first = rcTime(R, st.C, 0, st.vtp, 5);
    const duration = first + 2.5 * osc.T;
    const { segs } = oscSegments(R, st.C, st.vtp, st.vtm, duration);
    const scale = osc.T < 1e-3 ? 1e6 : osc.T < 1 ? 1e3 : 1;
    const unit = osc.T < 1e-3 ? "µs" : osc.T < 1 ? "ms" : "s";
    model = { R, osc, first, duration, segs, scale, unit };
    clear(info);
    const rule = gateOscillatorRule(R, st.C);
    info.appendChild(tableOf(
      [tH, tL, "T", "f", "D", "1/(1,2RC)"],
      [[formatTime(osc.tH), formatTime(osc.tL), formatTime(osc.T), formatFreq(osc.f), formatPercent(osc.D, 1), formatFreq(rule)].map((x) => ({ html: x }))],
      { minWidth: "460px", left: false },
    ));
    info.appendChild(el("div", { class: "small text-2", html: "Cột cuối là công thức thực hành của giáo trình; so với f ở bên cạnh để thấy nó chỉ là ước lượng (chênh " + nf(Math.abs(rule - osc.f) / osc.f * 100, 2) + "%). Đoạn đầu (từ 0 V lên " + VTp + ") dài hơn các chu kỳ sau vì tụ khởi động từ 0 V." }));
    redraw();
  }

  function stateAt(t) {
    const s = model.segs.find((g) => t >= g.t0 && t < g.t1) || model.segs[model.segs.length - 1];
    return { vc: rcVoltage(t - s.t0, model.R, st.C, s.from, s.target), out: s.out };
  }

  function redraw() {
    const m = model;
    const k = m.scale;
    const t = (st.pos / 1000) * m.duration;
    const vcPts = [];
    const outPts = [];
    for (const s of m.segs) {
      outPts.push([s.t0 * k, s.out]);
      const N = 24;
      for (let i = 0; i <= N; i++) {
        const tt = s.t0 + ((s.t1 - s.t0) * i) / N;
        vcPts.push([tt * k, rcVoltage(tt - s.t0, m.R, st.C, s.from, s.target)]);
      }
    }
    const labels = [];
    if (m.segs.length > 2) {
      labels.push({ t: m.segs[1].t0 * k, to: m.segs[1].t1 * k, text: tL });
      labels.push({ t: m.segs[2].t0 * k, to: m.segs[2].t1 * k, text: tH });
    }
    labels.push({ t: t * k, text: "▼" });
    clear(diagHost);
    diagHost.appendChild(timingDiagram({
      mode: "continuous",
      duration: m.duration * k,
      timeLabels: labels,
      axis: { unit: m.unit },
      signals: [
        { name: VC, kind: "analog", points: vcPts, vMin: 0, vMax: 5, unit: "V", thresholds: [{ v: st.vtp, label: VTp }, { v: st.vtm, label: VTm }] },
        { name: "Ngõ ra", kind: "bit", points: outPts },
      ],
    }));
    const cur = stateAt(t);
    readout.innerHTML = `Thời điểm t = <strong>${nf(t * k, 3)} ${m.unit}</strong>: ${VC} = <strong>${nf(cur.vc, 3)} V</strong>, ngõ ra = <strong>${cur.out}</strong>.`;
    drawLoop(cur);
  }

  // Đặc tuyến trễ: trục ngang = điện áp vào (= V_C), trục dọc = ngõ ra (0 hoặc V_OH).
  function drawLoop(cur) {
    const W = 260, H = 190, x0 = 40, x1 = 240, yHi = 36, yLo = 146;
    const X = (v) => x0 + (v / 5) * (x1 - x0);
    const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Đặc tuyến trễ của cổng NOT Schmitt" });
    svg.style.width = "100%";
    svg.style.maxWidth = "300px";
    sv("rect", { x: 0, y: 0, width: W, height: H, rx: 10, fill: COLORS.surface2 }, svg);
    sv("line", { x1: x0, y1: yLo + 14, x2: x1, y2: yLo + 14, stroke: COLORS.borderStrong }, svg);
    for (let v = 0; v <= 5; v++) svgText(svg, X(v), yLo + 28, String(v), { size: 10, fill: COLORS.text3 });
    svgText(svg, (x0 + x1) / 2, H - 4, "ngõ vào = V<sub>C</sub> (V)", { size: 10.5, fill: COLORS.text2 });
    svgText(svg, x0 - 6, yHi + 4, "1", { size: 11, anchor: "end", fill: COLORS.text2, weight: "700" });
    svgText(svg, x0 - 6, yLo + 4, "0", { size: 11, anchor: "end", fill: COLORS.text2, weight: "700" });
    svgText(svg, W / 2, 16, "Ngõ ra theo ngõ vào", { size: 11, fill: COLORS.text2, weight: "600" });
    sv("path", { d: `M${X(0)} ${yHi} H${X(st.vtp)} V${yLo} H${X(5)}`, fill: "none", stroke: COLORS.lavenderDeep, "stroke-width": 2.4, "stroke-linejoin": "round" }, svg);
    sv("path", { d: `M${X(5)} ${yLo} H${X(st.vtm)} V${yHi} H${X(0)}`, fill: "none", stroke: COLORS.skyDeep, "stroke-width": 2.4, "stroke-dasharray": "6 4", "stroke-linejoin": "round" }, svg);
    svgText(svg, X(st.vtp) + 4, (yHi + yLo) / 2 + 4, VTp, { size: 10, anchor: "start", fill: COLORS.lavenderDeep, weight: "700" });
    svgText(svg, X(st.vtm) - 4, (yHi + yLo) / 2 + 4, VTm, { size: 10, anchor: "end", fill: COLORS.skyDeep, weight: "700" });
    sv("circle", { cx: X(cur.vc), cy: cur.out ? yHi : yLo, r: 6.5, fill: COLORS.peachDeep, stroke: COLORS.text, "stroke-width": 1.5 }, svg);
    clear(plotHost);
    plotHost.appendChild(svg);
    plotHost.appendChild(el("div", { class: "small text-2", html: "Nét liền tím: khi V<sub>C</sub> đang <em>tăng</em> (đổi ở " + VTp + "). Nét đứt xanh: khi V<sub>C</sub> đang <em>giảm</em> (đổi ở " + VTm + "). Chấm cam: điểm làm việc hiện tại." }));
  }

  const row = (label, node, lab) => el("div", { class: "row", style: { gap: "10px", alignItems: "center", flexWrap: "wrap", marginBottom: "6px" } }, [el("span", { class: "small", style: { minWidth: "70px" }, text: label }), node, lab]);
  box.appendChild(row("R", rS, rLabel));
  box.appendChild(row("C", cSel, null));
  box.appendChild(row("Ngưỡng trên", pS, pLabel));
  box.appendChild(row("Ngưỡng dưới", mS, mLabel));
  box.appendChild(el("div", { class: "row", style: { gap: "10px", alignItems: "center", flexWrap: "wrap", margin: "8px 0" } }, [el("span", { class: "small", text: "Thời điểm:" }), posS, runBtn]));
  box.appendChild(readout);
  box.appendChild(diagHost);
  box.appendChild(plotHost);
  box.appendChild(info);
  update();
  return box;
}

// ---- 6. Kiểm tra nhanh -----------------------------------------------------------------------
function quiz() {
  const f7 = ringOscillator(7, 5e-9);
  return quizSection("logic-gate-oscillators", [
    {
      prompt: "Mạch nào có đúng <strong>0</strong> trạng thái bền?",
      options: [{ label: "Flip-flop" }, { label: "Mạch đơn ổn" }, { label: "Mạch đa hài không trạng thái bền (astable)" }, { label: "Mạch giải mã" }],
      answer: 2,
      hint: "Trạng thái bền là trạng thái mạch tự giữ được mãi.",
      explanation: "Mạch astable không có trạng thái nào tự giữ được nên đổi mức mãi, tức dao động. Flip-flop có 2 trạng thái bền, đơn ổn có 1.",
    },
    {
      prompt: "Dao động vòng 7 cổng NOT, mỗi cổng " + tp + " = 5 ns. Tần số xấp xỉ?",
      options: [{ label: "28,6 MHz" }, { label: "≈ 14,3 MHz" }, { label: "200 MHz" }, { label: "7,1 MHz" }],
      answer: 1,
      hint: "T = 2n·" + tp + ".",
      explanation: `T = 2 × 7 × 5 = 70 ns nên f = 1/70 ns ≈ ${formatFreq(f7.f)}. Con số 28,6 MHz là lỗi quên hệ số 2.`,
    },
    {
      prompt: "Vì sao không dùng 4 cổng NOT để làm dao động vòng?",
      options: [
        { label: "Số chẵn cổng đảo cho trạng thái bền, mạch không dao động" },
        { label: "Vì tần số quá cao" },
        { label: "Vì 4 cổng không nối thành vòng được" },
        { label: "Vẫn dùng được bình thường" },
      ],
      answer: 0,
      hint: "Đảo 4 lần thì tín hiệu quay về như thế nào so với lúc đầu?",
      explanation: "Đảo 4 lần bằng không đảo: tín hiệu quay về khớp với chính nó, nên mạch đứng yên ở một trạng thái bền như một bộ nhớ.",
    },
    {
      prompt: "Một sóng vuông có " + tH + " = 3 ms và " + tL + " = 1 ms. Hệ số công tác là?",
      options: [{ label: "25%" }, { label: "33%" }, { label: "75%" }, { label: "300%" }],
      answer: 2,
      hint: "D = " + tH + " / T, và T = " + tH + " + " + tL + ".",
      explanation: "T = 3 + 1 = 4 ms nên D = 3/4 = 75%. Chia cho " + tL + " (3/1 = 300%) là lỗi quên mẫu số là cả chu kỳ.",
    },
    {
      prompt: "Cổng NOT Schmitt trigger có " + VTp + " = 1,6 V, " + VTm + " = 0,8 V. Ngõ vào đang 0,5 V, tăng dần lên 1,2 V. Ngõ ra là?",
      options: [{ label: "1 (cổng vẫn đọc ngõ vào là 0)" }, { label: "0" }, { label: "Không xác định" }, { label: "Dao động" }],
      answer: 0,
      hint: "Ngõ vào đã vượt " + VTp + " chưa?",
      explanation: "Ngõ vào mới 1,2 V, chưa tới 1,6 V nên cổng vẫn đọc 0; NOT của 0 là 1. Ở vùng giữa hai ngưỡng, cổng giữ kết quả cũ.",
    },
  ]);
}

// ---- 7. Bài tập -------------------------------------------------------------------------------
function exercises() {
  const a = gateOscillator({ R: 12e3, C: 1e-7, VOH: 5, VIL: 2, VIH: 3 });
  const rNeed = 1e-3 / (2 * Math.log(1.5)) / 1e-7;
  return section(
    "Bài tập",
    exercise(
      "Bài 1 (dễ): từ f và D tính tH, tL",
      "Một sóng vuông có f = 2 kHz và D = 25%. Tính T, " + tH + ", " + tL + ".",
      ["Bắt đầu từ T = 1/f.", "Dùng D = " + tH + "/T để tìm " + tH + ", rồi " + tL + " = T − " + tH + "."],
      "T = 1/2000 = <strong>0,5 ms</strong>; " + tH + " = 0,25 × 0,5 = <strong>0,125 ms</strong>; " + tL + " = 0,5 − 0,125 = <strong>0,375 ms</strong>. Kiểm tra: 0,125 + 0,375 = 0,5.",
    ),
    exercise(
      "Bài 2 (vừa): cần bao nhiêu cổng?",
      "Cần dao động vòng khoảng 20 MHz bằng loại cổng có " + tp + " = 5 ns. Cần bao nhiêu cổng NOT?",
      ["Tính T từ f.", "Dùng T = 2n·" + tp + " để tìm n, rồi kiểm tra n lẻ."],
      "T = 1/20 MHz = 50 ns = 2n × 5 ns nên n = 50/10 = <strong>5</strong> (số lẻ nên hợp lệ). Kiểm tra: 2 × 5 × 5 = 50 ns → 20 MHz.",
    ),
    exercise(
      "Bài 3 (vừa – khó): chọn R cho f ≈ 1 kHz",
      "Mạch dao động Schmitt + RC có " + VOH + " = 5 V, " + VOL + " = 0 V, " + VTp + " = 3 V, " + VTm + " = 2 V, C = 100 nF. Chọn R để f ≈ 1 kHz.",
      ["Với các ngưỡng này, " + tH + " = " + tL + " = RC · ln 1,5 (như Ví dụ 3).", "T = 1 ms = 2 × RC × 0,405; giải ra RC.", "Từ RC suy ra R = RC/C. Nhớ đổi đơn vị: C = 100 nF = 10<sup>−7</sup> F."],
      "T = 1 ms = 2 × 0,405 × RC nên RC ≈ 1,233 ms, R = 1,233 ms / 100 nF ≈ <strong>" + nf(rNeed / 1e3, 3) + " kΩ</strong>. Chọn giá trị chuẩn 12 kΩ thì f ≈ <strong>" + nf(a.f, 4) + " Hz</strong>. Kiểm tra: RC = 1,2 ms nên "+tH+" = "+tL+" = 1,2 × 0,405 ≈ 0,487 ms, T ≈ 0,973 ms, f ≈ 1028 Hz.",
    ),
    exercise(
      "Bài 4 (giải thích bằng lời): vì sao phải là Schmitt?",
      "Vì sao mạch RC dùng cổng NOT <strong>thường</strong> (không Schmitt trigger) dễ không dao động ổn định hoặc dao động lung tung, còn NOT Schmitt trigger thì dao động đều?",
      ["Cổng thường chỉ có một ngưỡng. Khi điện áp tụ đi rất chậm qua ngưỡng đó, nhiễu nhỏ làm gì?", "Hai ngưỡng tạo ra một “khoảng đệm” mà tụ phải đi hết mới lật lại."],
      "Với một ngưỡng, điện áp tụ đi chậm sát ngưỡng nên nhiễu nhỏ cũng làm ngõ ra lật qua lật lại nhiều lần, hoặc ngõ ra dừng ở vùng không xác định. Schmitt trigger buộc tụ phải đi từ " + VTm + " đến " + VTp + " (và ngược lại) mới lật, tạo ra hai mốc rõ ràng, nên mỗi chu kỳ có thời gian xác định và ngõ ra chuyển mức dứt khoát.",
    ),
  );
}

// ---- 8. Tóm tắt ---------------------------------------------------------------------------------
function wrapUp() {
  return section(
    "Tóm tắt",
    summary(null, [
      "Mạch đa hài chia theo số trạng thái bền: lưỡng ổn (2), đơn ổn (1), không trạng thái bền (0, tự dao động). Sóng vuông được mô tả bởi " + tH + ", " + tL + ", T = " + tH + " + " + tL + ", f = 1/T, D = " + tH + "/T.",
      "Dao động vòng cần số <strong>lẻ</strong> cổng NOT; T = 2n·" + tp + ", f = 1/(2n·" + tp + "), D = 50%. Số chẵn cổng cho trạng thái bền (bộ nhớ), không dao động.",
      "Schmitt trigger có hai ngưỡng " + VTp + " > " + VTm + "; ở giữa hai ngưỡng nó giữ kết quả cũ (trễ), nên chống nhiễu tốt.",
      "Mạch Schmitt + RC: " + tH + " = RC·ln[(" + VOH + " − " + VTm + ")/(" + VOH + " − " + VTp + ")], " + tL + " = RC·ln[" + VTp + "/" + VTm + "]. Ngưỡng không đối xứng thì D ≠ 50%.",
      "Công thức thực hành 1/(1,2RC) chỉ là ước lượng; muốn chính xác phải dùng ngưỡng thật từ datasheet.",
    ]),
    p("<strong>Bài tiếp theo:</strong> dao động bằng cổng logic phụ thuộc ngưỡng của từng IC nên khó tính chính xác. Vi mạch <strong>555</strong> có sẵn hai ngưỡng chính xác 1/3 và 2/3 V<sub>CC</sub>, giúp tính tần số dễ và ổn định hơn."),
    p("<span class='small text-2'>Ứng dụng: sóng dao động nhanh có thể đưa qua một mạch đếm (xem phần mạch đếm) để chia thành tần số thấp hơn theo ý muốn.</span>"),
  );
}
