// Lesson 97: DAC thang điện trở R/2R (C13-L3).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { formatSI } from "../utils/units.js";
import { r2rOutput, r2rContributions, r2rTheveninSteps, dacFullScale, staircasePlot } from "../utils/dac-adc.js";
import { drawResistor, drawOpAmp, drawSwitch, drawGround } from "../utils/analog-svg.js";

export default {
  id: "dac-r2r-ladder",
  order: 97,
  title: "DAC thang điện trở R/2R",
  subtitle: "Chỉ hai giá trị điện trở mà vẫn tạo được mọi trọng số nhị phân.",
  objective:
    "Mô tả cấu trúc thang R/2R; giải thích bằng nguyên lý xếp chồng và mạch tương đương Thevenin vì sao mỗi bit đóng góp V_REF/2, V_REF/4…; áp dụng công thức Vₐ = −N·(R_F/R)·V_REF/2ⁿ cho DAC n bit; tính bước nhảy SS và toàn giai FS; so sánh với DAC điện trở trọng số.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  container.appendChild(objectivesSection());
  container.appendChild(intuitionSection());
  for (const node of conceptSection()) container.appendChild(node);
  for (const node of workedSection()) container.appendChild(node);
  for (const node of demoSection()) container.appendChild(node);
  container.appendChild(mistakesSection());
  container.appendChild(quizBlock());
  container.appendChild(exercisesSection());
  container.appendChild(summarySection());
}

// ============================================================================
// Shared small helpers
// ============================================================================

const SVG_NS = "http://www.w3.org/2000/svg";
const R_OHM = 10000; // R = 10 kΩ in every numeric example of this lesson

function svgEl(tag, attrs, parent) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

function svgText(parent, x, y, str, { size = 11, anchor = "middle", fill = COLORS.text2, weight = "400" } = {}) {
  const t = svgEl("text", { x, y, "font-size": size, "font-family": "Inter, sans-serif", "font-weight": weight, fill, "text-anchor": anchor }, parent);
  t.textContent = str;
  t.style.pointerEvents = "none";
  return t;
}

function wire(svg, pts, color = COLORS.text, width = 2) {
  return svgEl("polyline", { points: pts.map((q) => q.join(",")).join(" "), fill: "none", stroke: color, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round" }, svg);
}

function dot(svg, x, y) {
  svgEl("circle", { cx: x, cy: y, r: 3.4, fill: COLORS.text }, svg);
}

// Worked-example card: given -> steps (action + why) -> result / check hidden in <details>.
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
    ...(tryIt
      ? [
          el("details", { style: { marginTop: "8px" } }, [
            el("summary", { text: "Tự thử: " + tryIt.q, style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 } }),
            el("p", { class: "small", style: { marginBottom: 0 }, html: tryIt.a }),
          ]),
        ]
      : []),
  ]);
}

function tableCard(headers, rows, opts = {}) {
  return el("div", { class: "card", style: { overflowX: "auto", padding: "10px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, headers.map((h) => el("th", { html: h })))]),
      el(
        "tbody",
        {},
        rows.map((r, i) =>
          el(
            "tr",
            { style: opts.rowBg && opts.rowBg(i) ? { background: opts.rowBg(i) } : {} },
            r.map((c) => el("td", { style: { textAlign: "center" }, html: c })),
          ),
        ),
      ),
    ]),
  ]);
}

function btn(label, onClick, active) {
  return el("button", { class: "btn btn-sm " + (active ? "btn-primary" : "btn-outline"), type: "button", html: label, onClick });
}

// ---------------------------------------------------------------- ladder drawing (4 bits)
// Node x positions: A (bit 0) ... D (bit 3, connected to the inverting input of the op-amp).
const NODE_X = [120, 240, 360, 480];
const MAIN_Y = 70;

// Draws the 4-bit R/2R ladder with inverting op-amp. code = current 4-bit code, onToggle(i) optional.
function drawLadder(svg, { code, rfLabel = "R", onToggle }) {
  // ladder spine and the terminating 2R at the left end
  wire(svg, [[60, MAIN_Y], [NODE_X[0], MAIN_Y]]);
  for (let i = 0; i < 3; i++) drawResistor(svg, NODE_X[i], MAIN_Y, NODE_X[i + 1], MAIN_Y, "R");
  drawResistor(svg, 60, MAIN_Y, 60, 120, "2R");
  drawGround(svg, 60, 120);
  dot(svg, 60, MAIN_Y);
  const letters = ["A", "B", "C", "D"];
  NODE_X.forEach((x, i) => {
    dot(svg, x, MAIN_Y);
    svgText(svg, x, MAIN_Y - 24, i === 3 ? "D (đất ảo)" : letters[i], { size: 12, weight: "700", fill: COLORS.text });
  });
  // bit branches: 2R down to a two-position switch (V_REF or ground)
  NODE_X.forEach((x, i) => {
    const on = ((code >> i) & 1) === 1;
    drawResistor(svg, x, MAIN_Y, x, 120, "2R", { stroke: on ? COLORS.peachDeep : COLORS.text, strokeWidth: on ? 3 : 2 });
    wire(svg, [[x, 120], [x, 150]], on ? COLORS.peachDeep : COLORS.text, on ? 3 : 2);
    drawSwitch(svg, x, 150, on ? 1 : 0, { labels: ["V<sub>REF</sub>", "0 V"], label: `b<sub>${i}</sub>` });
    if (onToggle) {
      const hit = svgEl("rect", { x: x - 30, y: 108, width: 104, height: 84, fill: "transparent", style: "cursor:pointer" }, svg);
      hit.addEventListener("click", () => onToggle(i));
    }
  });
  // op-amp, feedback resistor, ground of the + input
  const op = drawOpAmp(svg, 620, 84, { size: 56, labels: { out: "V<sub>a</sub>" } });
  wire(svg, [[NODE_X[3], MAIN_Y], [op.minus.x, op.minus.y]]);
  wire(svg, [[op.plus.x, op.plus.y], [op.plus.x, 125]]);
  drawGround(svg, op.plus.x, 125);
  wire(svg, [[op.out.x, op.out.y], [op.out.x, 20]]);
  drawResistor(svg, op.out.x, 20, 530, 20, `R<sub>F</sub> = ${rfLabel}`);
  wire(svg, [[530, 20], [530, MAIN_Y]]);
  dot(svg, 530, MAIN_Y);
}

function ladderSvg() {
  return svgEl("svg", { viewBox: "0 0 720 200", width: "100%", style: "display:block;min-width:560px;max-width:780px;margin:0 auto", role: "img" });
}

// ============================================================================
// 1. Mục tiêu
// ============================================================================

function objectivesSection() {
  return section(
    "Mục tiêu bài học",
    p("Sau bài này, bạn có thể:"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>Mô tả</strong> cấu trúc thang R/2R: hàng điện trở R nối tiếp, mỗi nút có một nhánh 2R tới công tắc bit." }),
      el("li", { html: "<strong>Giải thích</strong> vì sao điện trở nhìn về bên trái của mỗi nút luôn bằng 2R, và vì sao nhờ đó mỗi bit đóng góp V<sub>REF</sub>/2, V<sub>REF</sub>/4, V<sub>REF</sub>/8…" }),
      el("li", { html: "<strong>Áp dụng</strong> công thức V<sub>a</sub> = −N · (R<sub>F</sub>/R) · V<sub>REF</sub> / 2ⁿ cho DAC n bit; <strong>tính</strong> bước nhảy SS và toàn giai FS." }),
      el("li", { html: "<strong>Rút gọn</strong> thang bằng mạch tương đương Thevenin và nguyên lý xếp chồng." }),
      el("li", { html: "<strong>So sánh</strong> DAC thang R/2R với DAC điện trở trọng số ở bài trước." }),
    ]),
  );
}

// ============================================================================
// 2. Vấn đề trực giác
// ============================================================================

function intuitionSection() {
  return section(
    "Vấn đề trực giác: có cách nào chỉ dùng hai giá trị điện trở?",
    p(
      "Ở bài trước, DAC điện trở trọng số cần các điện trở R, 2R, 4R, 8R… Với 12 bit, nếu điện trở của bit cao nhất là 10 kΩ thì điện trở của bit thấp nhất phải là 2048 × 10 kΩ = <strong>20,48 MΩ</strong>. Hai giá trị cách nhau hơn hai nghìn lần rất khó chế tạo chính xác cùng lúc. Câu hỏi: <strong>có thể chỉ dùng hai giá trị R và 2R mà vẫn tạo ra mọi trọng số 1/2, 1/4, 1/8, … không?</strong>",
    ),
    el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
      el("strong", { text: "Hình ảnh để nhớ: " }),
      el("span", {
        html: "Hãy nghĩ tới một chuỗi ngã ba nước. Ở mỗi ngã ba, nước chỉ còn <em>một nửa</em> đi tiếp về phía bể chứa. Một vòi đặt ngay sát bể chỉ bị chia một lần, nên nước của nó còn nhiều. Vòi đặt xa bể phải đi qua nhiều ngã ba liên tiếp, bị chia đôi nhiều lần, nên nước của nó còn rất ít: 1/2, 1/4, 1/8… Thang R/2R làm điều tương tự, nhưng với <em>điện áp tương đương</em> của mỗi bit.",
      }),
      el("div", { class: "small text-3", style: { marginTop: "6px" }, html: "Chỗ ví von khác thực tế: dòng điện không “chia đôi” như nước ở từng ngã ba. Điều thật sự giảm một nửa là nguồn tương đương của bit, và ta sẽ chứng minh điều đó bằng phép tính, không chỉ bằng hình ảnh." }),
    ]),
    el("div", { class: "card", style: { marginTop: "10px", padding: "12px" } }, [
      el("div", { style: { fontWeight: "700", marginBottom: "4px" }, text: "Dự đoán trước khi học" }),
      el("div", {
        html: "Trong mạch đảo của bài trước, dòng I<sub>a</sub> chảy vào op-amp tạo ra V<sub>a</sub> = −I<sub>a</sub>·R<sub>F</sub>. Giả sử bit cao nhất (MSB) nối thẳng vào op-amp qua một điện trở 2R, V<sub>REF</sub> = 8 V, R<sub>F</sub> = R = 10 kΩ. Chỉ bật MSB thì V<sub>a</sub> bằng bao nhiêu?",
      }),
      el("details", { style: { marginTop: "8px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Xem đáp án" }),
        el("div", {
          class: "small",
          style: { padding: "6px 0 0 12px" },
          html: "Dòng qua 2R = 8 V / 20 kΩ = 0,4 mA. V<sub>a</sub> = −0,4 mA × 10 kΩ = <strong>−4 V</strong>, đúng bằng −V<sub>REF</sub>/2. Phần còn lại của bài sẽ cho thấy bit kế tiếp cho −2 V, rồi −1 V, −0,5 V.",
        }),
      ]),
    ]),
  );
}

// ============================================================================
// 3. Khái niệm cốt lõi (ba khối lý thuyết, mỗi khối có ví dụ minh hoạ ngay sau)
// ============================================================================

function conceptSection() {
  // --- 3.1 structure + key property
  const ladder = ladderSvg();
  drawLadder(ladder, { code: 0b1011, rfLabel: "R" });

  const lookLeft = lookLeftRows();

  const block1 = [
    el("h3", { text: "A. Cấu trúc thang R/2R", style: { marginTop: "4px" } }),
    p(
      "<strong>Thang R/2R (R-2R ladder)</strong> là một mạng điện trở chỉ gồm hai giá trị: <strong>R</strong> và <strong>2R</strong> (gấp đôi R). Hình dưới là DAC 4 bit dùng thang này với một op-amp đảo (đã học ở bài trước). Hình đang hiển thị mã 1011.",
    ),
    el("div", { class: "card", style: { overflowX: "auto", padding: "8px" } }, [
      ladder,
      el("div", { class: "small text-3", style: { textAlign: "center", marginTop: "4px" }, text: "Vuốt ngang nếu hình bị cắt. Nhánh nào có bit = 1 được tô màu cam; hai nhánh 2R ở cùng một nút nằm trên cùng một dây." }),
    ]),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>Hàng điện trở R</strong> nối tiếp nhau: đi qua các nút A, B, C rồi tới nút D." }),
      el("li", { html: "<strong>Mỗi nút</strong> có một nhánh <strong>2R</strong> đi xuống một công tắc hai vị trí. Bit = 1: công tắc nối lên V<sub>REF</sub>. Bit = 0: công tắc nối xuống mass (0 V)." }),
      el("li", { html: "<strong>Đầu trái</strong> của thang có thêm một điện trở 2R nối xuống mass (nút A có hai nhánh 2R: một tới b<sub>0</sub>, một tới mass)." }),
      el("li", { html: "<strong>Nút D</strong> là nơi nhánh của bit cao nhất b<sub>3</sub> gặp ngõ vào (−) của op-amp. Ngõ vào này là “đất ảo” (luôn ≈ 0 V), như bài trước." }),
    ]),
    p(
      "<strong>Dòng tín hiệu đi thế nào?</strong> Bit nào bằng 1 thì nhánh 2R của nó được cấp V<sub>REF</sub> và đẩy dòng vào thang. Dòng này đi qua các điện trở R về phía nút D rồi chảy vào ngõ vào (−) của op-amp, qua R<sub>F</sub> ra ngõ ra. Bit gần op-amp (b<sub>3</sub>) đi ít chặng nhất, bit xa nhất (b<sub>0</sub>) phải đi qua nhiều nút nhất.",
    ),
    el("div", { class: "alert alert-info" }, [
      el("strong", { text: "Tính chất chìa khoá: " }),
      el("span", {
        html: "nhìn từ <em>bất kỳ nút nào</em> về phía bên trái, điện trở tương đương luôn bằng <strong>2R</strong>. Lý do: 2R song song 2R cho R, rồi cộng thêm R nối tiếp lại được 2R, và phép này lặp lại ở mọi nút. Vì mọi nút “thấy” cùng một điện trở 2R ở bên trái, mỗi nút chia đôi đóng góp một cách đều đặn.",
      }),
    ]),
    p("<strong>Khi tính điện trở nhìn vào,</strong> nguồn điện áp lý tưởng được thay bằng một sợi dây nối mass (nguồn lý tưởng có điện trở trong bằng 0). Vì vậy nhánh 2R của bit nào cũng coi như nối xuống mass, dù công tắc đang ở V<sub>REF</sub> hay ở mass."),
    exampleCard("Ví dụ minh hoạ 1: kiểm tra tính chất “luôn 2R” bằng số", {
      given: "R = 10 kΩ, 2R = 20 kΩ. Tính điện trở nhìn về bên trái tại các nút A, B, C, D của thang 4 bit.",
      steps: [
        [`Nút A: bên trái chỉ có điện trở 2R nối mass. Kết quả: <strong>${lookLeft.a}</strong>.`, "Chỉ có một điện trở nên không cần tính thêm."],
        [`Nút B: nhánh 2R của b₀ (xuống mass) song song với 2R ở đầu trái: ${lookLeft.parallel} (hai điện trở bằng nhau thì song song cho một nửa).`, "Hai nhánh cùng nối vào nút A và cùng nối mass, nên chúng song song."],
        [`Cộng điện trở R nối giữa A và B: ${lookLeft.parallel} + ${lookLeft.r} = <strong>${lookLeft.total}</strong>.`, "Hai điện trở nối tiếp thì cộng lại."],
        [`Nút C: nhánh 2R của b₁ song song với ${lookLeft.total} cho ${lookLeft.parallel}, cộng R được <strong>${lookLeft.total}</strong>. Nút D: lặp lại, được <strong>${lookLeft.total}</strong>.`, "Cùng một phép tính với bước trước, nên kết quả lặp lại: 2R mọi nơi."],
      ],
      result: `Điện trở nhìn về bên trái tại B, C, D đều bằng ${lookLeft.total} = 2R (tại A cũng là ${lookLeft.a}).`,
      check: `20 kΩ // 20 kΩ = (20 × 20)/(20 + 20) = 10 kΩ, cộng 10 kΩ được 20 kΩ. Cả ba nút cho cùng một giá trị nên tính chất đúng.`,
      mistake: "Coi nhánh nối V<sub>REF</sub> là hở mạch (bỏ đi) khi tính điện trở. Nguồn lý tưởng phải coi là dây nối mass, nếu không thì điện trở nhìn vào sẽ khác 2R.",
      tryIt: { q: "nếu R = 4,7 kΩ thì điện trở nhìn về bên trái tại các nút B, C, D là bao nhiêu?", a: "Vẫn là 2R = 9,4 kΩ. Tính chất này không phụ thuộc giá trị R." },
    }),
    el("div", { class: "small text-3", style: { marginTop: "6px" }, html: "<strong>Tóm ý:</strong> thang chỉ có R và 2R, và từ mọi nút nhìn về trái đều thấy 2R. Đó là nền tảng của phép chia đôi ở mỗi nút." }),
  ];

  // --- 3.2 Thevenin + superposition
  const block2 = [
    el("h3", { text: "B. Hai công cụ tính toán: Thevenin và xếp chồng", style: { marginTop: "20px" } }),
    p(
      "<strong>Mạch tương đương Thevenin (Thevenin equivalent):</strong> một phần mạch bất kỳ gồm nguồn và điện trở có thể thay bằng <em>một nguồn điện áp V<sub>th</sub> nối tiếp với một điện trở R<sub>th</sub></em>, mà từ bên ngoài nhìn vào không thấy khác biệt. V<sub>th</sub> là điện áp của phần mạch khi để hở, R<sub>th</sub> là điện trở nhìn vào khi các nguồn bên trong được thay bằng dây nối mass.",
    ),
    p("Trường hợp ta cần nhất: nguồn V qua điện trở 2R tới một nút, nút đó có thêm một điện trở 2R xuống mass. Đây là một cầu chia áp, nên V<sub>th</sub> = V/2 và R<sub>th</sub> = 2R // 2R = R."),
    exampleCard("Ví dụ minh hoạ 2: Thevenin của một nút thang", {
      given: "Nguồn 8 V nối qua 20 kΩ tới nút X. Từ X có thêm 20 kΩ xuống mass. Tìm mạch tương đương Thevenin nhìn từ nút X.",
      steps: [
        ["Điện áp hở tại X: V<sub>th</sub> = 8 V × 20 kΩ / (20 kΩ + 20 kΩ) = <strong>4 V</strong>.", "Khi hở, hai điện trở 20 kΩ tạo thành cầu chia áp; hai điện trở bằng nhau nên điện áp chia đôi."],
        ["Điện trở tương đương: thay nguồn 8 V bằng dây nối mass, hai điện trở 20 kΩ cùng nối từ X xuống mass nên song song: R<sub>th</sub> = <strong>10 kΩ</strong>.", "Đúng định nghĩa R<sub>th</sub>: tắt nguồn bên trong (thành dây nối mass), rồi nhìn vào."],
        ["Kết luận: nguồn 4 V nối tiếp 10 kΩ.", "Đây là phần mạch cũ, viết gọn lại."],
      ],
      result: "Tương đương Thevenin: 4 V nối tiếp 10 kΩ (tức V/2 nối tiếp R).",
      check: "Nối X thẳng xuống mass: dòng chỉ đi qua điện trở nguồn, bằng 8 V / 20 kΩ = 0,4 mA (nhánh 20 kΩ kia bị chập). Mạch tương đương cho 4 V / 10 kΩ = 0,4 mA. Khớp.",
      mistake: "Cộng hai điện trở 20 kΩ thành 40 kΩ. Điện trở Thevenin phải lấy khi nguồn bị tắt, lúc đó hai điện trở song song, không nối tiếp.",
      tryIt: { q: "nguồn 6 V thay cho 8 V thì tương đương Thevenin là gì?", a: "V<sub>th</sub> = 6/2 = 3 V, R<sub>th</sub> vẫn 10 kΩ: 3 V nối tiếp 10 kΩ." },
    }),
    p(
      "<strong>Nguyên lý xếp chồng (superposition):</strong> trong mạch tuyến tính (chỉ có điện trở và nguồn), tác dụng của nhiều nguồn bằng <em>tổng</em> tác dụng của từng nguồn riêng lẻ. Khi tính riêng một nguồn, các nguồn điện áp còn lại phải được “tắt”, nghĩa là <strong>nối mass</strong>, không phải để hở. Với DAC, điều này rất hợp: “bit = 0” chính là nhánh nối mass, nên ta có thể xét từng bit một rồi cộng kết quả.",
    ),
    exampleCard("Ví dụ minh hoạ 3: xếp chồng với hai nguồn", {
      given: "Nút X nối qua 10 kΩ tới nguồn 6 V, qua 10 kΩ tới nguồn 3 V và qua 10 kΩ xuống mass. Tìm V<sub>X</sub>.",
      steps: [
        ["Chỉ giữ nguồn 6 V, nối mass nguồn 3 V. Khi đó hai điện trở 10 kΩ xuống mass song song được 5 kΩ. V<sub>X1</sub> = 6 V × 5 kΩ / (10 kΩ + 5 kΩ) = <strong>2 V</strong>.", "Bước xếp chồng: tắt nguồn còn lại bằng cách nối mass; phần còn lại là cầu chia áp."],
        ["Chỉ giữ nguồn 3 V, nối mass nguồn 6 V. Tương tự V<sub>X2</sub> = 3 V × 5 kΩ / 15 kΩ = <strong>1 V</strong>.", "Cùng cách làm, đổi vai trò hai nguồn."],
        ["Cộng lại: V<sub>X</sub> = 2 V + 1 V = <strong>3 V</strong>.", "Mạch tuyến tính nên tác dụng của hai nguồn cộng lại với nhau."],
      ],
      result: "V<sub>X</sub> = 3 V.",
      check: "Viết thẳng phương trình nút: (6 − V)/R + (3 − V)/R = V/R cho V = 3 V. Khớp với kết quả xếp chồng.",
      mistake: "Để hở nguồn còn lại thay vì nối mass: ta được 6 V/2 = 3 V và 3 V/2 = 1,5 V, cộng lại 4,5 V, sai.",
      tryIt: { q: "nguồn là 9 V và 3 V thì V<sub>X</sub> bằng bao nhiêu?", a: "9/3 + 3/3 = 3 + 1 = 4 V." },
    }),
    el("div", { class: "small text-3", style: { marginTop: "6px" }, html: "<strong>Tóm ý:</strong> Thevenin giúp rút gọn từng nút của thang thành “nguồn + R”; xếp chồng cho phép tính từng bit riêng rồi cộng." }),
  ];

  // --- 3.3 per-bit results and the formula
  const sampleContrib = r2rContributions(0b1111, 4, 8, 1);
  const contribRows = sampleContrib.map((c) => [`b<sub>${c.bit}</sub>`, `−V<sub>REF</sub> / ${2 ** (4 - c.bit)}`, formatSI(c.v, "V")]);
  const block3 = [
    el("h3", { text: "C. Mỗi bit đóng góp bao nhiêu, và công thức tổng quát", style: { marginTop: "20px" } }),
    p(
      "Bây giờ ghép hai công cụ lại. <strong>Xếp chồng:</strong> chỉ bật một bit, các bit khác nối mass. <strong>Thevenin:</strong> đi từ nút của bit đó về phía op-amp; mỗi nút đi qua làm nguồn tương đương <em>giảm một nửa</em> (vì ở mỗi nút, nhánh 2R xuống mass và 2R phía nguồn tạo cầu chia áp như Ví dụ 2), và điện trở nối tiếp luôn trở lại 2R. Cuối cùng dòng chảy vào đất ảo qua một điện trở 2R. Ví dụ 4 ngay bên dưới sẽ làm đầy đủ phép này cho bit b<sub>0</sub>.",
    ),
    p("Với R<sub>F</sub> = R và DAC 4 bit, kết quả của từng bit khi một mình nó bằng 1 (số liệu minh hoạ với V<sub>REF</sub> = 8 V):"),
    tableCard(["Bit", "Đóng góp riêng", "Với V<sub>REF</sub> = 8 V"], contribRows),
    p(
      "Quy luật chung: bit b<sub>i</sub> của DAC n bit đóng góp <strong>−(R<sub>F</sub>/R) · V<sub>REF</sub> / 2<sup>n−i</sup></strong> khi bằng 1. Bit cao nhất (i = n − 1) luôn cho −(R<sub>F</sub>/R)·V<sub>REF</sub>/2. Cộng theo xếp chồng và nhớ N = Σ b<sub>i</sub>·2<sup>i</sup>:",
    ),
    el("div", { class: "card mono", style: { padding: "14px", textAlign: "center", fontSize: "17px" } }, [
      el("div", { html: "V<sub>a</sub> = −N · (R<sub>F</sub>/R) · V<sub>REF</sub> / 2<sup>n</sup>" }),
    ]),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>N</strong>: giá trị thập phân của mã nhị phân; <strong>n</strong>: số bit; <strong>R<sub>F</sub>/R</strong>: tỉ số điện trở hồi tiếp và điện trở của thang." }),
      el("li", { html: "<strong>Bước nhảy SS</strong> (độ lớn điện áp ra khi mã tăng 1) = (R<sub>F</sub>/R) · V<sub>REF</sub> / 2<sup>n</sup>. Khi R<sub>F</sub> = R thì SS = V<sub>REF</sub>/2<sup>n</sup>." }),
      el("li", { html: "<strong>Toàn giai FS</strong> (độ lớn điện áp ra lớn nhất, mã toàn 1) = (2<sup>n</sup> − 1) · SS." }),
      el("li", { html: "Quy ước dấu: giáo trình ghi SS âm vì mạch đảo. Bài này luôn coi SS là <em>độ lớn dương</em> và ghi dấu trừ riêng ở V<sub>a</sub>." }),
    ]),
    el("div", { class: "alert alert-warning" }, [
      el("strong", { text: "Hai điều dễ nhầm. " }),
      el("span", {
        html: "(1) Mẫu số là <strong>2ⁿ</strong>, không phải 2<sup>n−1</sup> như DAC trọng số: nhánh MSB ở đây là 2R chứ không phải R, nên cùng V<sub>REF</sub> và R<sub>F</sub> = R, DAC R/2R cho bước nhảy nhỏ bằng một nửa. (2) Thêm bit <em>không</em> làm MSB nhỏ đi: với R<sub>F</sub> = R, MSB luôn cho −V<sub>REF</sub>/2, thêm bit chỉ làm SS nhỏ lại.",
      }),
    ]),
    el("div", { class: "small text-3", style: { marginTop: "6px" }, html: "<strong>Tóm ý:</strong> bit b<sub>i</sub> đóng góp −(R<sub>F</sub>/R)·V<sub>REF</sub>/2<sup>n−i</sup>; cộng lại được V<sub>a</sub> = −N·(R<sub>F</sub>/R)·V<sub>REF</sub>/2ⁿ. Các ví dụ ở mục kế tiếp kiểm chứng và áp dụng công thức này." }),
  ];

  return [section("Khái niệm cốt lõi", ...block1, ...block2, ...block3)];
}

// Look-left resistance: numbers for Example 1, all computed here.
function lookLeftRows() {
  const r2 = 2 * R_OHM;
  const par = (r2 * r2) / (r2 + r2);
  const total = par + R_OHM;
  return { a: formatSI(r2, "Ω"), parallel: formatSI(par, "Ω"), r: formatSI(R_OHM, "Ω"), total: formatSI(total, "Ω") };
}

// ============================================================================
// 4. Ví dụ từng bước (+ Ví dụ thực tế)
// ============================================================================

// Steps of Example 4 (code 0001, V_REF = 8 V, R = 10 kΩ) generated from the Thevenin helper.
function theveninExampleSteps() {
  const vref = 8;
  const list = r2rTheveninSteps(4, vref, R_OHM);
  const steps = [
    [
      "Đặt mã 0001: b₀ = 1 (nối V<sub>REF</sub> = 8 V), còn b₁, b₂, b₃ = 0 (nối mass).",
      "Xếp chồng: ta xét riêng bit b₀; các bit khác “tắt” bằng cách nối mass, nên nhánh 2R của chúng vẫn nằm trong mạch.",
    ],
  ];
  let prev = { v: vref, r: 2 * R_OHM };
  for (const s of list) {
    const v = formatSI(s.v, "V");
    const r = formatSI(s.r, "Ω");
    if (s.kind === "node") {
      const grounded = s.node === "A" ? "2R ở đầu trái xuống mass" : `nhánh 2R của b${"₀₁₂₃"[s.node.charCodeAt(0) - 65]} xuống mass`;
      steps.push([
        `Nút ${s.node}: nguồn ${formatSI(prev.v, "V")} nối tiếp ${formatSI(prev.r, "Ω")} gặp ${grounded}. Tương đương: <strong>${v} nối tiếp ${r}</strong>.`,
        "Cầu chia áp hai điện trở 2R bằng nhau (Ví dụ 2): điện áp giảm một nửa, điện trở thành R.",
      ]);
    } else {
      steps.push([`Cộng điện trở R của thang giữa nút ${s.node} và nút kế tiếp: <strong>${v} nối tiếp ${r}</strong>.`, "R nối tiếp với R của tương đương làm điện trở lại thành 2R."]);
    }
    prev = s;
  }
  steps.push([
    "Nút D là đất ảo (0 V). Dòng chảy vào: I = 1 V / 20 kΩ = <strong>0,05 mA</strong>. Nhánh 2R của b₃ nối mass, hai đầu đều 0 V nên không có dòng.",
    "Định luật Ohm cho nguồn tương đương cuối cùng; một điện trở có hai đầu cùng điện áp thì không có dòng.",
  ]);
  steps.push(["V<sub>a</sub> = −I·R<sub>F</sub> = −0,05 mA × 10 kΩ = <strong>−0,5 V</strong>.", "Công thức của mạch đảo ở bài trước (R<sub>F</sub> = R = 10 kΩ)."]);
  return steps;
}

function workedSection() {
  const c1111 = r2rOutput(15, 4, 8);
  return [
    section(
      "Ví dụ từng bước",
      p("Bốn ví dụ dưới đây dùng đủ công cụ ở trên: Thevenin cho một bit, công thức cho DAC 4 bit và 8 bit, rồi so sánh số bit. Hãy tự dự đoán kết quả trước khi bấm mở."),
      exampleCard("Ví dụ minh hoạ 4: Thevenin cho mã 0001 (bit b₀ một mình)", {
        given: "DAC 4 bit R/2R, V<sub>REF</sub> = 8 V, R = 10 kΩ, R<sub>F</sub> = R. Mã 0001. Tìm V<sub>a</sub> bằng cách rút gọn từng nút về phía op-amp.",
        steps: theveninExampleSteps(),
        result: `V<sub>a</sub> = −0,5 V = −V<sub>REF</sub>/16.`,
        check: `Công thức: V<sub>a</sub> = −N·V<sub>REF</sub>/2ⁿ = −1 × 8 / 16 = −0,5 V. Khớp. Vậy b₀ đi qua ba nút (A, B, C), bị chia đôi ba lần: 8 V → 4 V → 2 V → 1 V, rồi chảy vào đất ảo qua 2R.`,
        mistake: "Bỏ các nhánh 2R của bit = 0 vì “bit 0 thì không có gì”. Các nhánh đó vẫn nối mass và chính chúng làm điện áp giảm một nửa ở mỗi nút; bỏ đi thì không còn phép chia đôi.",
        tryIt: { q: "chỉ bật b₁ (mã 0010) thì V<sub>a</sub> bằng bao nhiêu?", a: "Bit b₁ chỉ đi qua hai nút (B và C): 8 V → 4 V → 2 V, dòng = 2 V / 20 kΩ = 0,1 mA, V<sub>a</sub> = −1 V = −V<sub>REF</sub>/8. Có thể kiểm tra bằng công cụ “Thevenin từng bước” ở phần minh hoạ." },
      }),
      exampleCard("Ví dụ minh hoạ 5: DAC 4 bit, tính SS, FS và V<sub>a</sub>", {
        given: "DAC 4 bit R/2R, V<sub>REF</sub> = 8 V, R<sub>F</sub> = R. Tính SS, rồi V<sub>a</sub> cho mã 1011 và 0110, và FS.",
        steps: [
          ["SS = (R<sub>F</sub>/R)·V<sub>REF</sub>/2ⁿ = 1 × 8 / 16 = <strong>0,5 V</strong>.", "Công thức tổng quát với n = 4, R<sub>F</sub>/R = 1."],
          ["Đổi mã 1011₂ sang thập phân: 8 + 2 + 1 = <strong>11</strong>.", "Công thức dùng N (giá trị thập phân), không dùng chuỗi bit."],
          ["V<sub>a</sub> = −N·SS = −11 × 0,5 V = <strong>−5,5 V</strong>.", "Mã tăng 1 đơn vị thì điện áp tăng thêm SS, nên điện áp ra bằng N bước nhảy."],
          ["Mã 0110₂ = 6, V<sub>a</sub> = −6 × 0,5 = <strong>−3,0 V</strong>. Mã 1111₂ = 15, FS = −15 × 0,5 = <strong>−7,5 V</strong>.", "Mã toàn 1 là mã lớn nhất nên cho điện áp ra lớn nhất."],
        ],
        result: `SS = 0,5 V; mã 1011 cho −5,5 V; mã 0110 cho −3,0 V; FS = −7,5 V.`,
        check: `Kiểm tra bằng xếp chồng cho mã 1011: b₃ cho −4 V, b₁ cho −1 V, b₀ cho −0,5 V; tổng −5,5 V. Khớp. (Máy tính: ${formatSI(r2rOutput(11, 4, 8), "V")}, ${formatSI(r2rOutput(6, 4, 8), "V")}, ${formatSI(c1111, "V")}.) Kết quả này giống mạch trọng số ở bài trước, nhưng ở đây chỉ dùng 10 kΩ và 20 kΩ.`,
        mistake: "Dùng 2ⁿ⁻¹ = 8 thay cho 2ⁿ = 16: ra SS = 1 V và V<sub>a</sub> = −11 V, gấp đôi giá trị đúng.",
        tryIt: { q: "mã 1001 cho V<sub>a</sub> bằng bao nhiêu?", a: "1001₂ = 9, V<sub>a</sub> = −9 × 0,5 = −4,5 V." },
      }),
      exampleCard("Ví dụ minh hoạ 6: DAC 8 bit", {
        given: "DAC 8 bit R/2R, V<sub>REF</sub> = 2,56 V, R<sub>F</sub> = R. Tính SS, V<sub>a</sub> cho mã 01100100 và 11001000, và FS.",
        steps: [
          ["SS = 2,56 V / 2⁸ = 2,56 / 256 = <strong>0,01 V = 10 mV</strong>.", "Công thức với n = 8, R<sub>F</sub>/R = 1."],
          ["01100100₂ = 64 + 32 + 4 = <strong>100</strong>; V<sub>a</sub> = −100 × 10 mV = <strong>−1,00 V</strong>.", "Đổi sang N trước, rồi nhân với SS."],
          ["11001000₂ = 128 + 64 + 8 = <strong>200</strong>; V<sub>a</sub> = −200 × 10 mV = <strong>−2,00 V</strong>.", "Cùng cách làm."],
          ["FS = −255 × 10 mV = <strong>−2,55 V</strong>.", "Mã lớn nhất là 2⁸ − 1 = 255."],
        ],
        result: "SS = 10 mV; mã 100 cho −1,00 V; mã 200 cho −2,00 V; FS = −2,55 V.",
        check: `Mã 200 gấp đôi mã 100 nên điện áp gấp đôi: −2,00 V = 2 × (−1,00 V). Khớp. (Máy tính: ${formatSI(r2rOutput(100, 8, 2.56), "V")}, ${formatSI(r2rOutput(200, 8, 2.56), "V")}, ${formatSI(r2rOutput(255, 8, 2.56), "V")}.)`,
        mistake: "Cho rằng FS = −2,56 V (bằng V<sub>REF</sub>). Mã lớn nhất là 255 chứ không phải 256, nên FS luôn thấp hơn V<sub>REF</sub> đúng một SS.",
        tryIt: { q: "mã 00011110 cho bao nhiêu?", a: "00011110₂ = 16 + 8 + 4 + 2 = 30; V<sub>a</sub> = −30 × 10 mV = −0,30 V." },
      }),
      exampleCard("Ví dụ minh hoạ 7: cùng V<sub>REF</sub>, 4 bit và 8 bit khác nhau thế nào?", {
        given: "V<sub>REF</sub> = 5,12 V, R<sub>F</sub> = R. So sánh DAC 4 bit với mã 1000 và DAC 8 bit với mã 10000000 (cả hai đều chỉ bật MSB).",
        steps: [
          ["4 bit: SS = 5,12/16 = <strong>0,32 V</strong>; 1000₂ = 8, V<sub>a</sub> = −8 × 0,32 = <strong>−2,56 V</strong>; FS = −15 × 0,32 = −4,8 V.", "Công thức với n = 4."],
          ["8 bit: SS = 5,12/256 = <strong>0,02 V</strong>; 10000000₂ = 128, V<sub>a</sub> = −128 × 0,02 = <strong>−2,56 V</strong>; FS = −255 × 0,02 = −5,1 V.", "Công thức với n = 8."],
          ["So sánh: cùng −2,56 V cho MSB, nhưng SS của DAC 8 bit nhỏ hơn 16 lần.", "Số bit tăng 4 thì 2ⁿ tăng 2⁴ = 16 lần, SS giảm 16 lần."],
        ],
        result: "Cả hai DAC cho MSB = −2,56 V. SS: 0,32 V (4 bit) và 0,02 V (8 bit). FS: −4,8 V và −5,1 V.",
        check: `MSB luôn bằng −V<sub>REF</sub>/2 = −2,56 V, đúng cho cả hai. (Máy tính: ${formatSI(r2rOutput(8, 4, 5.12), "V")}, ${formatSI(r2rOutput(128, 8, 5.12), "V")}, FS 8 bit ${formatSI(r2rOutput(255, 8, 5.12), "V", 4)}.)`,
        mistake: "Làm tròn FS 8 bit thành −5,12 V. Giá trị đúng là −5,1 V (nhỏ hơn V<sub>REF</sub> đúng một SS = 0,02 V); mã lớn nhất là 255 chứ không phải 256.",
        tryIt: { q: "8 bit, V<sub>REF</sub> = 5,12 V, mã 00110010 cho bao nhiêu?", a: "00110010₂ = 32 + 16 + 2 = 50; V<sub>a</sub> = −50 × 0,02 = −1 V." },
      }),
      el("div", { class: "card card-soft-butter", style: { marginTop: "14px" } }, [
        el("h3", { html: "Ví dụ thực tế: DAC trong IC chuyển đổi số–tương tự", style: { marginTop: 0 } }),
        el("ul", { style: { lineHeight: "1.7", marginBottom: "6px" } }, [
          el("li", { html: "<strong>Ở đâu?</strong> Thang R/2R là cấu trúc rất thường gặp bên trong các IC DAC (vi mạch MC1408 ở bài sau là một ví dụ), và cũng là cách nhiều người tự lắp DAC từ điện trở trên các chân I/O của vi điều khiển." }),
          el("li", { html: "<strong>Phần nào dùng bài này?</strong> Mạng điện trở biến mã nhị phân thành điện áp tỉ lệ. Một DAC 12 bit trọng số cần điện trở từ 10 kΩ tới 20,48 MΩ; thang R/2R 12 bit chỉ cần 10 kΩ và 20 kΩ." }),
          el("li", { html: "<strong>Nếu không có?</strong> Trên một con chip rất khó làm đồng thời nhiều điện trở có giá trị chênh nhau cả nghìn lần mà vẫn chính xác. Với R/2R, mọi điện trở thuộc hai loại và có thể làm giống nhau, nên tỉ số 2 : 1 giữ chính xác tốt hơn." }),
        ]),
        el("div", { class: "small", html: "<strong>Hãy thử:</strong> ở phần minh hoạ phía dưới, chọn V<sub>REF</sub> = 5 V, R<sub>F</sub> = R và bật riêng b₃ rồi b₂. Bạn dự đoán được mấy vôn trước khi nhìn kết quả không? (Đáp án: −2,5 V và −1,25 V.)" }),
      ]),
    ),
  ];
}

// ============================================================================
// 5. Minh họa tương tác
// ============================================================================

function predictCard(question, answer) {
  return el("div", { class: "card", style: { marginTop: "10px", padding: "12px" } }, [
    el("div", { style: { fontWeight: "700", marginBottom: "4px" }, text: "Dự đoán trước khi bấm" }),
    el("div", { html: question }),
    el("details", { style: { marginTop: "8px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Xem đáp án" }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: answer }),
    ]),
  ]);
}

function demoSection() {
  return [
    section(
      "Minh hoạ tương tác",
      el("h3", { text: "1. Thang R/2R và xếp chồng", style: { marginTop: "4px" } }),
      p("Bấm vào các công tắc trong hình (hoặc các nút b₃…b₀) để đổi bit. Bảng bên dưới cho thấy từng bit đóng góp bao nhiêu và cộng dồn thế nào. Đồ thị bậc thang cho thấy V<sub>a</sub> theo mã N (điểm tô màu là mã hiện tại)."),
      predictCard(
        "V<sub>REF</sub> = 8 V, R<sub>F</sub> = R. Nếu bật cả b₃ và b₁ (mã 1010), bạn dự đoán V<sub>a</sub> bằng bao nhiêu?",
        "b₃ cho −4 V, b₁ cho −1 V, cộng lại −5 V. Kiểm tra: N = 10, SS = 0,5 V, −10 × 0,5 = −5 V.",
      ),
      ladderWidget(),
      el("h3", { text: "2. Thevenin từng bước cho một bit", style: { marginTop: "22px" } }),
      p("Chọn một bit (các bit khác nối mass) rồi bấm “Bước tiếp” để rút gọn thang từ nút của bit đó về phía op-amp. Quan sát điện áp tương đương giảm một nửa ở mỗi nút."),
      predictCard("Chọn b₂ (mã 0100) với V<sub>REF</sub> = 8 V. Theo bạn, bit này đi qua mấy nút và dòng cuối cùng chảy vào đất ảo là bao nhiêu?", "b₂ đi qua 1 nút (C): 8 V → 4 V, dòng = 4 V / 20 kΩ = 0,2 mA, V<sub>a</sub> = −2 V."),
      stepperWidget(),
      el("h3", { text: "3. So sánh với DAC điện trở trọng số", style: { marginTop: "22px" } }),
      p("Chọn số bit để xem hai loại DAC cần những điện trở nào (R = 10 kΩ cho bit cao nhất)."),
      compareWidget(),
    ),
  ];
}

// ---------------------------------------------------------------- widget 1
function ladderWidget() {
  const state = { code: 0b0000, vref: 8, rf: 1 };
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const controls = el("div", { style: { display: "flex", flexDirection: "column", gap: "8px" } });
  const svgWrap = el("div", { style: { overflowX: "auto", marginTop: "8px" } });
  const info = el("div", { style: { marginTop: "8px" } });
  const tableHost = el("div", { style: { overflowX: "auto", marginTop: "8px" } });
  const plotWrap = el("div", { style: { overflowX: "auto", marginTop: "8px" } });
  card.append(controls, svgWrap, info, tableHost, plotWrap);

  const toggle = (i) => {
    state.code ^= 1 << i;
    update();
  };

  function row(label, buttons) {
    return el("div", { style: { display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" } }, [
      el("span", { class: "small text-3", style: { minWidth: "64px" }, html: label }),
      ...buttons,
    ]);
  }

  function update() {
    const { code, vref, rf } = state;
    clear(controls);
    controls.appendChild(
      row("Bit:", [3, 2, 1, 0].map((i) => btn(`b<sub>${i}</sub> = ${(code >> i) & 1}`, () => toggle(i), ((code >> i) & 1) === 1))),
    );
    controls.appendChild(
      row("V<sub>REF</sub>:", [5, 8, 10].map((v) => btn(`${v} V`, () => { state.vref = v; update(); }, vref === v))),
    );
    controls.appendChild(
      row("R<sub>F</sub>:", [[1, "R<sub>F</sub> = R"], [2, "R<sub>F</sub> = 2R"]].map(([v, lab]) => btn(lab, () => { state.rf = v; update(); }, rf === v))),
    );

    // circuit
    clear(svgWrap);
    const svg = ladderSvg();
    drawLadder(svg, { code, rfLabel: rf === 1 ? "R" : "2R", onToggle: toggle });
    svgWrap.appendChild(svg);

    // result line
    const va = r2rOutput(code, 4, vref, rf);
    const ss = (rf * vref) / 16;
    const ia = (code * vref) / 16 / R_OHM;
    const binary = code.toString(2).padStart(4, "0");
    clear(info);
    info.appendChild(
      el("div", { class: "card card-soft-mint", style: { padding: "10px" } }, [
        el("div", {
          html: `Mã <span class='mono'>${binary}</span> ⇒ N = <strong>${code}</strong>. SS = ${formatSI(ss, "V", 4)}, FS = ${formatSI(-dacFullScale(4, ss), "V", 4)}.`,
        }),
        el("div", {
          style: { fontSize: "18px", marginTop: "4px" },
          html: `V<sub>a</sub> = −${code} × ${formatSI(ss, "V", 4)} = <strong>${formatSI(va, "V", 4)}</strong>. Dòng vào op-amp I<sub>a</sub> = ${formatSI(ia, "A", 3)} (R = 10 kΩ).`,
        }),
        Math.abs(va) > 13
          ? el("div", { class: "small", style: { color: COLORS.error, marginTop: "4px" }, text: "Op-amp thật bão hoà quanh ±13 V (nguồn ±15 V), nên giá trị này chỉ đúng trên lý thuyết. Hãy giảm VREF hoặc RF." })
          : null,
      ]),
    );

    // superposition table
    const ifOn = r2rContributions(15, 4, vref, rf);
    const now = r2rContributions(code, 4, vref, rf);
    let running = 0;
    const rows = now.map((c, idx) => {
      running += c.v;
      return [
        `b<sub>${c.bit}</sub>`,
        `−(R<sub>F</sub>/R)·V<sub>REF</sub>/${2 ** (4 - c.bit)} = ${formatSI(ifOn[idx].v, "V", 4)}`,
        c.on ? "1 (bật)" : "0 (mass)",
        formatSI(c.v, "V", 4),
        formatSI(running, "V", 4),
      ];
    });
    rows.push(["Tổng", "", `N = ${code}`, "", `<strong>${formatSI(va, "V", 4)}</strong>`]);
    clear(tableHost);
    tableHost.appendChild(
      tableCard(["Bit", "Đóng góp nếu một mình bật", "Trạng thái", "Đóng góp thực", "Cộng dồn"], rows, {
        rowBg: (i) => (i < 4 && now[i].on ? COLORS.logic1Bg : i === 4 ? COLORS.surface2 : null),
      }),
    );

    // staircase plot
    clear(plotWrap);
    const plot = svgEl("svg", { viewBox: "0 0 380 220", width: "100%", style: "display:block;min-width:320px;max-width:520px;margin:0 auto", role: "img" });
    const pts = Array.from({ length: 16 }, (_, n) => [n, r2rOutput(n, 4, vref, rf)]);
    staircasePlot(plot, pts, {
      width: 380,
      height: 220,
      xMin: 0,
      xMax: 16,
      yMin: -dacFullScale(4, ss) * 1.12,
      yMax: 0,
      highlight: code,
      xLabel: "mã N",
      yLabel: "Vₐ",
      margin: { l: 58 },
    });
    plotWrap.appendChild(plot);
  }

  update();
  return card;
}

// ---------------------------------------------------------------- widget 2
function stepperSteps(k) {
  const n = 4;
  const vref = 8;
  const subs = "₀₁₂₃";
  const out = [{ kind: "start", v: vref, r: 2 * R_OHM, text: `Chỉ b${subs[k]} = 1: nguồn ${formatSI(vref, "V")} đi vào qua nhánh 2R. Tương đương: <strong>${formatSI(vref, "V")} nối tiếp ${formatSI(2 * R_OHM, "Ω")}</strong>.` }];
  for (const s of r2rTheveninSteps(n - k, vref, R_OHM)) {
    const letter = String.fromCharCode(s.node.charCodeAt(0) + k);
    const v = formatSI(s.v, "V");
    const r = formatSI(s.r, "Ω");
    out.push({
      kind: s.kind,
      v: s.v,
      r: s.r,
      text:
        s.kind === "node"
          ? `Nút ${letter}: có nhánh 2R xuống mass ⇒ điện áp giảm một nửa: <strong>${v} nối tiếp ${r}</strong>.`
          : `Cộng điện trở R của thang ⇒ <strong>${v} nối tiếp ${r}</strong>.`,
    });
  }
  const last = out[out.length - 1];
  const i = last.v / last.r;
  out.push({
    kind: "final",
    v: last.v,
    r: last.r,
    text: `Nút D là đất ảo: I = ${formatSI(last.v, "V")} / ${formatSI(last.r, "Ω")} = <strong>${formatSI(i, "A")}</strong>. V<sub>a</sub> = −I·R<sub>F</sub> = <strong>${formatSI(-i * R_OHM, "V")}</strong> = −V<sub>REF</sub>/${2 ** (n - k)}.`,
  });
  return out;
}

function stepperWidget() {
  const state = { k: 0, step: 0 };
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const controls = el("div", { style: { display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" } });
  const list = el("div", { style: { marginTop: "8px" } });
  const drawing = el("div", { style: { marginTop: "8px", overflowX: "auto" } });
  card.append(controls, list, drawing);

  function update() {
    const steps = stepperSteps(state.k);
    state.step = Math.min(state.step, steps.length - 1);
    clear(controls);
    controls.appendChild(el("span", { class: "small text-3", text: "Bit bật:" }));
    [3, 2, 1, 0].forEach((k) => controls.appendChild(btn(`b<sub>${k}</sub>`, () => { state.k = k; state.step = 0; update(); }, state.k === k)));
    controls.appendChild(el("span", { style: { width: "10px" } }));
    controls.appendChild(btn("Lùi", () => { state.step = Math.max(0, state.step - 1); update(); }, false));
    controls.appendChild(btn("Bước tiếp", () => { state.step = Math.min(steps.length - 1, state.step + 1); update(); }, true));
    controls.appendChild(btn("Về đầu", () => { state.step = 0; update(); }, false));

    clear(list);
    steps.forEach((s, i) => {
      const shown = i <= state.step;
      list.appendChild(
        el(
          "div",
          {
            style: {
              padding: "6px 10px",
              marginBottom: "4px",
              borderRadius: "8px",
              background: i === state.step ? COLORS.logic1Bg : shown ? COLORS.surface2 : "transparent",
              border: `1px solid ${shown ? COLORS.border : "transparent"}`,
              opacity: shown ? 1 : 0.35,
            },
          },
          [el("span", { class: "small text-3", text: `Bước ${i}: ` }), el("span", { html: shown ? s.text : "…" })],
        ),
      );
    });

    // equivalent circuit at the current step (source + series resistor into the virtual ground)
    clear(drawing);
    const cur = steps[state.step];
    const svg = svgEl("svg", { viewBox: "0 0 340 80", width: "100%", style: "display:block;min-width:300px;max-width:420px;margin:0 auto", role: "img" });
    svgEl("circle", { cx: 50, cy: 45, r: 16, fill: COLORS.logic1Bg, stroke: COLORS.text, "stroke-width": 2 }, svg);
    svgText(svg, 50, 50, "+", { size: 14, weight: "700", fill: COLORS.text });
    drawGround(svg, 50, 61);
    wire(svg, [[50, 29], [70, 29]]);
    drawResistor(svg, 70, 29, 210, 29, formatSI(cur.r, "Ω"));
    wire(svg, [[210, 29], [270, 29]]);
    drawGround(svg, 270, 29);
    svgText(svg, 80, 62, `nguồn tương đương ${formatSI(cur.v, "V")}`, { size: 12, anchor: "start", fill: COLORS.text });
    svgText(svg, 276, 20, "đất ảo", { size: 11, anchor: "start" });
    drawing.appendChild(svg);
  }

  update();
  return card;
}

// ---------------------------------------------------------------- widget 3
function compareWidget() {
  const state = { n: 4 };
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const controls = el("div", { style: { display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" } });
  const host = el("div", { style: { overflowX: "auto", marginTop: "8px" } });
  const note = el("div", { class: "small text-3", style: { marginTop: "8px" } });
  card.append(controls, host, note);

  function update() {
    const n = state.n;
    clear(controls);
    controls.appendChild(el("span", { class: "small text-3", text: "Số bit n:" }));
    [4, 6, 8, 12].forEach((v) => controls.appendChild(btn(String(v), () => { state.n = v; update(); }, n === v)));
    const big = 2 ** (n - 1) * R_OHM;
    const weighted = n <= 6 ? Array.from({ length: n }, (_, i) => formatSI(2 ** i * R_OHM, "Ω")).join(", ") : `${formatSI(R_OHM, "Ω")}, 20 kΩ, 40 kΩ, … , ${formatSI(big, "Ω")}`;
    clear(host);
    host.appendChild(
      tableCard(
        ["", "Điện trở trọng số", "Thang R/2R"],
        [
          ["Các giá trị cần có", weighted, `${formatSI(R_OHM, "Ω")} và ${formatSI(2 * R_OHM, "Ω")}`],
          ["Số giá trị khác nhau", String(n), "2"],
          ["Tỉ số lớn nhất / nhỏ nhất", String(2 ** (n - 1)), "2"],
          ["Tổng số điện trở (không tính R<sub>F</sub>)", String(n), String(2 * n)],
        ],
      ),
    );
    note.innerHTML = `Thang R/2R dùng <em>nhiều điện trở hơn</em> (${2 * n} so với ${n}) nhưng chỉ có <strong>hai loại</strong> và tỉ số lớn nhất/nhỏ nhất luôn bằng 2. Cái khó khi chế tạo là độ chính xác của <em>tỉ số</em> giữa các điện trở, nên số loại ít và tỉ số nhỏ là lợi thế lớn.`;
  }

  update();
  return card;
}

// ============================================================================
// 6. Lỗi thường gặp
// ============================================================================

function mistakesSection() {
  const card = (title, html) =>
    el("div", { class: "card card-soft-peach" }, [el("h3", { text: title, style: { marginTop: 0 } }), el("p", { html })]);
  return section(
    "Lỗi thường gặp",
    el("div", { class: "grid grid-2" }, [
      card("❶ Dùng 2ⁿ⁻¹ thay vì 2ⁿ", "Công thức của DAC điện trở trọng số có mẫu số 2<sup>n−1</sup>. Với thang R/2R, mẫu số là <strong>2ⁿ</strong>. Nhầm hai công thức làm kết quả sai gấp đôi."),
      card("❷ Bỏ nhánh bit = 0", "Nhánh của bit = 0 <strong>vẫn nối mass</strong>, không bị bỏ đi. Chính nó giữ điện trở nhìn vào mỗi nút bằng 2R và làm điện áp giảm một nửa."),
      card("❸ Nghĩ rằng thêm bit làm MSB nhỏ đi", "Với R<sub>F</sub> = R, MSB luôn cho −V<sub>REF</sub>/2 dù DAC có bao nhiêu bit. Thêm bit chỉ làm bước nhảy SS nhỏ lại."),
      card("❹ Làm tròn FS quá sớm", "FS = (2ⁿ − 1)·SS, luôn nhỏ hơn V<sub>REF</sub> đúng một SS. Với 8 bit, V<sub>REF</sub> = 5,12 V thì FS = −5,1 V, không phải −5,12 V."),
    ]),
  );
}

// ============================================================================
// 7. Kiểm tra nhanh
// ============================================================================

function quizBlock() {
  return quizSection("dac-r2r-ladder", [
    {
      prompt: "DAC thang R/2R cần mấy giá trị điện trở khác nhau?",
      options: [{ label: "2 (R và 2R)" }, { label: "4" }, { label: "1" }, { label: "n (bằng số bit)" }],
      answer: 0,
      hint: "Xem tên của mạch.",
      explanation: "Thang chỉ dùng R và 2R. Đây là ưu điểm lớn nhất khi chế tạo, so với n giá trị khác nhau của DAC trọng số.",
    },
    {
      prompt: "DAC 4 bit R/2R, V<sub>REF</sub> = 8 V, R<sub>F</sub> = R, mã 0100. V<sub>a</sub> bằng bao nhiêu?",
      options: [{ label: "−1 V" }, { label: "−4 V" }, { label: "−2 V" }, { label: "−0,5 V" }],
      answer: 2,
      hint: "Bit b₂ đóng góp −V<sub>REF</sub>/4.",
      explanation: "−8/4 = −2 V. Cách khác: SS = 8/16 = 0,5 V, N = 4 nên −4 × 0,5 = −2 V.",
    },
    {
      prompt: "DAC 8 bit R/2R, V<sub>REF</sub> = 2,56 V, R<sub>F</sub> = R, mã 00001010. V<sub>a</sub> bằng bao nhiêu?",
      options: [{ label: "−0,01 V" }, { label: "−0,05 V" }, { label: "−0,10 V" }, { label: "−1,0 V" }],
      answer: 2,
      hint: "SS = 2,56/256 và N = 10.",
      explanation: "SS = 10 mV, 00001010₂ = 10 nên V<sub>a</sub> = −10 × 10 mV = −0,10 V.",
    },
    {
      prompt: "Mạch ở câu 2 nhưng đổi R<sub>F</sub> = 2R. Mã 0110 cho V<sub>a</sub> bằng bao nhiêu?",
      options: [{ label: "−6 V" }, { label: "−3 V" }, { label: "−12 V" }, { label: "−7,5 V" }],
      answer: 0,
      hint: "R<sub>F</sub> gấp đôi thì SS gấp đôi.",
      explanation: "SS = 2 × 0,5 = 1 V; mã 0110 là N = 6 nên V<sub>a</sub> = −6 × 1 V = −6 V. (−3 V là kết quả khi R<sub>F</sub> = R.)",
    },
    {
      prompt: "Với R<sub>F</sub> = R, riêng bit MSB của DAC n bit R/2R đóng góp bao nhiêu khi bằng 1?",
      options: [{ label: "−V<sub>REF</sub>/n" }, { label: "−V<sub>REF</sub>/2" }, { label: "−V<sub>REF</sub>/2ⁿ" }, { label: "−V<sub>REF</sub>" }],
      answer: 1,
      hint: "MSB chỉ đi qua một điện trở 2R tới đất ảo, không qua nút nào.",
      explanation: "I = V<sub>REF</sub>/2R nên V<sub>a</sub> = −I·R = −V<sub>REF</sub>/2, không phụ thuộc n. Chỉ LSB mới đóng góp −V<sub>REF</sub>/2ⁿ.",
    },
  ]);
}

// ============================================================================
// 8. Bài tập
// ============================================================================

function exercisesSection() {
  return section(
    "Bài tập",
    p("Làm từ dễ đến khó. Hãy tự tính trước, rồi mở gợi ý từng bậc khi cần."),
    exercise(
      "Bài 1 (dễ)",
      "DAC 4 bit R/2R, V<sub>REF</sub> = 8 V, R<sub>F</sub> = R. Tính V<sub>a</sub> cho mã 0001, 0101, 1110; tính SS và FS.",
      ["Tính SS = V<sub>REF</sub>/2ⁿ trước.", "Đổi từng mã sang thập phân: 0001 = 1, 0101 = 5, 1110 = 14.", "V<sub>a</sub> = −N × SS; FS dùng mã 1111 (N = 15)."],
      "SS = 8/16 = 0,5 V. V<sub>a</sub> = <strong>−0,5 V; −2,5 V; −7,0 V</strong>. FS = −15 × 0,5 = <strong>−7,5 V</strong>.",
    ),
    exercise(
      "Bài 2",
      "DAC 6 bit R/2R, V<sub>REF</sub> = 6,4 V, R<sub>F</sub> = R. Tính SS, FS và V<sub>a</sub> cho mã 000010, 001100, 101010.",
      ["SS = 6,4 / 2⁶ = 6,4 / 64.", "N lần lượt là 2, 12 và 42.", "FS = (2⁶ − 1) × SS = 63 × SS."],
      "SS = <strong>0,1 V</strong>; FS = <strong>−6,3 V</strong>; V<sub>a</sub> = <strong>−0,2 V; −1,2 V; −4,2 V</strong>.",
    ),
    exercise(
      "Bài 3",
      "DAC 8 bit R/2R, V<sub>REF</sub> = 5 V, R<sub>F</sub> = R. Tìm mã cho điện áp gần −3,0 V nhất.",
      ["N cần có = 3,0 × 256 / 5 = 153,6, không phải số nguyên.", "So sánh hai mã gần nhất: N = 153 cho −2,98828 V; N = 154 cho −3,00781 V.", "Chọn mã có sai lệch nhỏ hơn rồi đổi sang nhị phân 8 bit."],
      "N = 154 = <strong>10011010</strong>, sai lệch khoảng 7,8 mV (mã 153 lệch khoảng 11,7 mV, nên 154 gần hơn).",
    ),
    exercise(
      "Bài 4 (giải thích bằng lời)",
      "Vì sao trong thang R/2R, bit MSB (b₃) đóng góp gấp đôi bit kế tiếp (b₂)? Hãy giải thích bằng cách đếm số nút mà mỗi bit phải đi qua.",
      ["Nhớ lại Ví dụ 4: ở mỗi nút, nguồn tương đương của bit giảm một nửa.", "b₃ đi qua bao nhiêu nút trước khi vào đất ảo? b₂ thì sao?", "Dòng vào đất ảo bằng nguồn tương đương cuối chia cho cùng một điện trở 2R."],
      "b₃ nối thẳng vào đất ảo qua 2R: nguồn tương đương là V<sub>REF</sub>, dòng = V<sub>REF</sub>/2R. b₂ phải đi qua một nút (C): ở đó nhánh 2R xuống mass làm nguồn tương đương giảm còn V<sub>REF</sub>/2, rồi cũng chảy vào đất ảo qua một điện trở tương đương 2R, nên dòng chỉ còn V<sub>REF</sub>/4R, tức một nửa dòng của b₃. Cứ thêm một nút thì giảm thêm một nửa, nên ta có các trọng số 1/2, 1/4, 1/8, 1/16.",
    ),
  );
}

// ============================================================================
// 9. Tóm tắt
// ============================================================================

function summarySection() {
  return section(
    "Tóm tắt",
    summary(null, [
      "Thang R/2R chỉ dùng <strong>hai</strong> giá trị điện trở (R và 2R), nên dễ chế tạo chính xác hơn DAC điện trở trọng số.",
      "Từ mọi nút nhìn về bên trái đều thấy <strong>2R</strong>; nhờ đó mỗi nút làm nguồn tương đương của bit giảm một nửa (Thevenin + xếp chồng).",
      "Bit b<sub>i</sub> của DAC n bit đóng góp −(R<sub>F</sub>/R)·V<sub>REF</sub>/2<sup>n−i</sup>; cộng lại: <strong>V<sub>a</sub> = −N·(R<sub>F</sub>/R)·V<sub>REF</sub>/2ⁿ</strong>.",
      "Với R<sub>F</sub> = R: SS = V<sub>REF</sub>/2ⁿ, FS = (2ⁿ − 1)·SS, và MSB luôn cho −V<sub>REF</sub>/2 dù có bao nhiêu bit.",
      "Thang R/2R là cấu trúc phổ biến trong các IC DAC thực tế. <strong>Bài tiếp theo (bài 98)</strong> khảo sát vi mạch DAC MC1408 và mạch tạo sóng răng cưa bằng bộ đếm.",
    ]),
  );
}

