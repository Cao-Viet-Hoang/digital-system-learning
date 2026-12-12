// Lesson 76 (C10-L3, tùy chọn): Cổng CMOS, ngõ ra để hở và ba trạng thái.
// Outline: docs/outlines/C10-C11.md, mục C10-L3.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { drawGate, drawWire, drawPort } from "../utils/gates.js";
import { drawResistor, drawGround, drawMosSwitch } from "../utils/analog-svg.js";
import { cmosGate, wiredAnd, totemPoleWire, busValue, pullUpMin, ledResistor } from "../utils/logic-families.js";
import { formatSI } from "../utils/units.js";

const SVG_NS = "http://www.w3.org/2000/svg";

const VDD = "V<sub>DD</sub>";
const VCC = "V<sub>CC</sub>";
const VOL = "V<sub>OL(max)</sub>";
const IOL = "I<sub>OL(max)</sub>";
const IIL = "I<sub>IL</sub>";
const RP = "R<sub>P</sub>";
const RL = "R<sub>L</sub>";

export default {
  id: "cmos-gates-open-drain-tristate",
  order: 76,
  title: "Cổng CMOS, ngõ ra để hở và ba trạng thái",
  subtitle: "Xem transistor như công tắc để hiểu vì sao có lúc được nối chung các ngõ ra, có lúc tuyệt đối không.",
  objective:
    "Giải thích MOSFET kênh n/kênh p như công tắc; phân tích cổng NOT, NAND, NOR CMOS bằng bảng trạng thái transistor; giải thích vì sao không được nối chung hai ngõ ra totem-pole; viết biểu thức mạch wired-AND dùng ngõ ra để hở và tính điện trở kéo lên; mô tả ba trạng thái 0, 1, Z và ứng dụng đường bus chung; nêu cách xử lý ngõ vào không dùng.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  container.appendChild(secObjectives());
  container.appendChild(secIntuition());
  container.appendChild(secMosfet());
  container.appendChild(secCmosGates());
  container.appendChild(secOpenDrain());
  container.appendChild(secTriState());
  container.appendChild(secUnusedInputs());
  container.appendChild(secQuiz());
  container.appendChild(secExercises());
  container.appendChild(secSummary());
}

// ---- 1. Mục tiêu -----------------------------------------------------------------------------
function secObjectives() {
  return section(
    "Mục tiêu bài học",
    el("div", { class: "alert alert-info" }, [
      el("strong", { text: "Tùy chọn – mở rộng điện tử. " }),
      el("span", {
        html: "Đây là bài điện tử nặng nhất của phần mở rộng. Bạn có thể bỏ qua mà vẫn học tiếp các bài về mạch số. Nếu muốn biết <em>bên trong</em> một cổng logic có gì, và vì sao nhiều thiết bị dùng chung được một đường dây, mời bạn đọc tiếp.",
      }),
    ]),
    p("Sau bài này, bạn có thể:"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>Giải thích</strong> MOSFET kênh n và kênh p hoạt động như công tắc đóng/mở." }),
      el("li", { html: "<strong>Phân tích</strong> cổng NOT, NAND, NOR CMOS bằng bảng trạng thái của các transistor." }),
      el("li", { html: "<strong>Giải thích</strong> vì sao không được nối chung hai ngõ ra thông thường (totem-pole)." }),
      el("li", { html: "<strong>Viết</strong> biểu thức của mạch wired-AND và <strong>tính</strong> điện trở kéo lên nhỏ nhất." }),
      el("li", { html: "<strong>Mô tả</strong> ba trạng thái 0, 1, Z của ngõ ra ba trạng thái và ứng dụng trên đường bus." }),
      el("li", { html: "<strong>Nêu</strong> cách nối các ngõ vào không dùng." }),
    ]),
    p(
      "<span class='small text-2'>Bạn cần nhớ: cổng NOT, NAND, NOR và bảng chân trị (bài 13, 14), định lý De Morgan (bài 16), ý “nhiều nguồn dùng chung một đường” (bài 25, 27), mức điện áp và dòng " + IOL + " của hai bài trước trong phần mở rộng này. Ngoài ra chỉ cần định luật Ohm: <strong>U = I · R</strong>, tức điện áp (đơn vị V) bằng dòng điện (đơn vị A) nhân điện trở (đơn vị Ω).</span>",
    ),
  );
}

// ---- 2. Vấn đề trực giác ---------------------------------------------------------------------
function secIntuition() {
  return section(
    "Vấn đề: hai ngõ ra cùng nối vào một dây",
    p(
      "Hai bạn cùng cầm một sợi dây. Bạn thứ nhất kéo lên trần (đại diện cho mức 1, tức +5 V). Bạn thứ hai kéo xuống sàn (mức 0, tức GND, là điểm 0 V của mạch). Sợi dây sẽ ở đâu? Không ở đâu cả: hai bạn chỉ giằng co, và cả hai đều mỏi tay.",
    ),
    p("Điều tương tự xảy ra khi ta nối chung hai ngõ ra của hai cổng logic thông thường, trong đó một cổng đang xuất 1 và cổng kia đang xuất 0."),
    el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
      el("div", { html: "<strong>Tự dự đoán:</strong> cổng A xuất 1 (+5 V), cổng B xuất 0 (0 V), hai ngõ ra nối chung. Điện áp trên dây là bao nhiêu? Mạch có hoạt động bình thường không?" }),
      el("details", { style: { marginTop: "6px" } }, [
        el("summary", { text: "Dự đoán xong rồi mới bấm để xem", class: "small", style: { cursor: "pointer", color: COLORS.text2 } }),
        el("div", {
          class: "small",
          style: { padding: "6px 0 0 12px" },
          html: "Không có giá trị hợp lệ. Điện áp trên dây rơi vào giữa (vùng không xác định) và, nghiêm trọng hơn, một dòng lớn chạy thẳng từ nguồn xuống GND qua hai ngõ ra. Dòng đó có thể làm nóng và hỏng IC. Chỗ ví von khác thực tế: sợi dây thật không bị cháy, còn IC thì có thể.",
        }),
      ]),
    ]),
    p(
      "Nhưng ngoài đời ta <em>cần</em> nối chung nhiều ngõ ra: nhiều thiết bị (bộ nhớ, bàn phím, cổng vào/ra…) cùng dùng một <strong>bus</strong> (bus: đường dây dùng chung, thiết bị nào được phép thì nói lên đường đó). Bài 27 đã cho thấy ý “một đường, nhiều nguồn”. Vậy làm sao nối chung mà không giằng co?",
    ),
    p("Có hai cách, và cả hai đều cần ta nhìn vào bên trong cổng:"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>Cách 1:</strong> chỉ cho mỗi cổng quyền <em>kéo xuống</em>. Phần “kéo lên” giao cho một điện trở dùng chung (ngõ ra để hở, wired-AND)." }),
      el("li", { html: "<strong>Cách 2:</strong> cho mỗi cổng khả năng <em>buông dây</em> hoàn toàn khi không đến lượt (ngõ ra ba trạng thái)." }),
    ]),
    p("<strong>Tóm ý:</strong> nối chung hai ngõ ra thông thường là giằng co và nguy hiểm. Muốn nối chung an toàn, cổng phải biết buông dây hoặc chỉ kéo một chiều. Để hiểu cách làm được điều đó, ta mở nắp cổng ra xem."),
  );
}

// ---- 3. MOSFET là công tắc -------------------------------------------------------------------
function secMosfet() {
  return section(
    "Bên trong cổng: transistor là một công tắc",
    p(
      "Cổng logic không phải “hộp đen”. Bên trong, việc quyết định 0 hay 1 do các <strong>transistor</strong> làm. Ở mức đơn giản nhất, một transistor loại <strong>MOSFET</strong> (viết tắt của Metal–Oxide–Semiconductor Field-Effect Transistor, tạm dịch: transistor hiệu ứng trường) là một <em>công tắc điều khiển bằng điện áp</em>: ta không bấm bằng tay, mà đặt một điện áp lên chân điều khiển.",
    ),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>G</strong> (Gate, cực cổng): chân điều khiển. Mức 1 là điện áp cao (ở đây 5 V), mức 0 là 0 V." }),
      el("li", { html: "<strong>D</strong> (Drain, cực máng) và <strong>S</strong> (Source, cực nguồn): hai đầu của công tắc. Dòng điện đi giữa D và S khi công tắc đóng." }),
    ]),
    p("Có hai loại, hành xử ngược nhau:"),
    el("div", { style: { overflowX: "auto", maxWidth: "100%" } }, [
      plainTable(
        ["Loại", "G = 0", "G = 1", "Nhận biết trên hình vẽ"],
        [
          ["<strong>Kênh n</strong> (n-channel)", "TẮT (công tắc hở)", "DẪN (công tắc đóng)", "chân G nối thẳng vào thân"],
          ["<strong>Kênh p</strong> (p-channel)", "DẪN (công tắc đóng)", "TẮT (công tắc hở)", "chân G có một <em>vòng tròn nhỏ</em>"],
        ],
      ),
    ]),
    p(
      "Mẹo nhớ: vòng tròn nhỏ ở kênh p giống bong bóng đảo ở cổng NOT. Nó nhắc rằng kênh p “đảo” ý nghĩa của G: phải đặt G = 0 thì nó mới dẫn. Chữ <strong>CMOS</strong> là viết tắt của Complementary MOS (MOS bổ sung): cổng được xây từ <em>cả hai</em> loại, chúng bổ sung cho nhau.",
    ),
    el("div", { class: "card", style: { padding: "10px", marginTop: "8px" } }, [
      el("span", {
        class: "small",
        html: "<strong>Chỗ ví von khác thực tế:</strong> transistor thật không có phần chuyển động, và khi “hở” vẫn rò một dòng cực nhỏ. Bài này bỏ qua điều đó. Họ TTL dùng loại transistor khác, <strong>BJT</strong> (Bipolar Junction Transistor): có một dòng nhỏ vào cực B thì đoạn C–E đóng lại. Nó cũng là công tắc, nhưng ta chỉ dùng MOSFET để học.",
      }),
    ]),
    p("<strong>Thử ngay:</strong> bấm nút G và quan sát. Trước khi bấm, hãy đoán xem công tắc nào sẽ đổi trạng thái."),
    mosfetDemo(),
    exampleCard("Ví dụ 1: đọc trạng thái hai transistor", {
      given: "Một transistor kênh n và một transistor kênh p đều có chân G nối vào mức 0 (0 V). Công tắc nào đóng? Sau đó nâng G lên mức 1 (5 V) thì sao?",
      steps: [
        ["Nhận loại: kênh p có vòng tròn nhỏ ở G, kênh n thì không.", "Mỗi loại có quy tắc riêng, nên phải biết đang nhìn loại nào trước khi đọc trạng thái."],
        ["G = 0, kênh n: quy tắc “n dẫn khi G = 1” không thỏa ⇒ TẮT.", "Kênh n chỉ đóng khi G ở mức cao."],
        ["G = 0, kênh p: quy tắc “p dẫn khi G = 0” thỏa ⇒ DẪN.", "Kênh p ngược với kênh n."],
        ["Nâng G lên 1: kênh n thành DẪN, kênh p thành TẮT.", "Đổi G thì cả hai đổi trạng thái, và luôn ngược nhau."],
      ],
      result: "G = 0: n tắt, p dẫn. G = 1: n dẫn, p tắt.",
      check: "Đối chiếu bảng ở trên và mô phỏng: hai hàng của bảng cho đúng hai kết quả này. Với cùng một G, hai loại luôn có trạng thái ngược nhau.",
      mistake: "Nhầm hai loại: tưởng “G = 1 thì transistor nào cũng dẫn”. Hãy tìm vòng tròn nhỏ ở chân G trước khi đọc.",
    }),
    tryBox(
      "kênh p có G = 1 (5 V). Dòng điện có đi được từ S sang D không?",
      "Không. Kênh p chỉ dẫn khi G = 0; với G = 1 nó tắt, công tắc hở, không có đường đi.",
    ),
    p("<strong>Tóm ý:</strong> MOSFET là công tắc. Kênh n đóng khi G = 1, kênh p đóng khi G = 0. Từ đây ta ghép các công tắc lại để làm cổng logic."),
  );
}

function mosfetDemo() {
  let g = 0;
  const host = el("div");
  const btn = el("button", { class: "btn btn-sm btn-sky" });
  btn.addEventListener("click", () => {
    g = g ? 0 : 1;
    draw();
  });
  const caption = el("div", { class: "small text-2", style: { textAlign: "center", marginTop: "6px", minHeight: "20px" } });

  function draw() {
    clear(host);
    const svg = makeSvg(320, 150);
    const nSw = drawMosSwitch(svg, 90, 78, { type: "n", on: g === 1, label: "Q (n)", showState: true, colorOn: COLORS.logic0 });
    const pSw = drawMosSwitch(svg, 240, 78, { type: "p", on: g === 0, label: "Q (p)", showState: true, colorOn: COLORS.logic1 });
    svgText(svg, 104, 16, "Kênh n: dẫn khi G = 1", { size: 12, fill: COLORS.text2 });
    svgText(svg, 254, 16, "Kênh p: dẫn khi G = 0", { size: 12, fill: COLORS.text2 });
    svgText(svg, nSw.drain.x + 9, nSw.drain.y + 4, "D", { size: 11, anchor: "start", fill: COLORS.text3 });
    svgText(svg, nSw.source.x + 9, nSw.source.y + 4, "S", { size: 11, anchor: "start", fill: COLORS.text3 });
    svgText(svg, pSw.source.x + 9, pSw.source.y + 4, "S", { size: 11, anchor: "start", fill: COLORS.text3 });
    svgText(svg, pSw.drain.x + 9, pSw.drain.y + 4, "D", { size: 11, anchor: "start", fill: COLORS.text3 });
    drawWire(svg, [{ x: 29, y: 78 }, { x: nSw.gate.x, y: nSw.gate.y }], g);
    drawWire(svg, [{ x: 44, y: 78 }, { x: 44, y: 142 }, { x: 180, y: 142 }, { x: 180, y: 78 }, { x: pSw.gate.x, y: pSw.gate.y }], g);
    dot(svg, 44, 78, g ? COLORS.peachDeep : COLORS.skyDeep);
    drawPort(svg, 20, 78, "G", g);
    host.appendChild(svg);
    btn.className = "btn btn-sm " + (g ? "btn-peach" : "btn-sky");
    btn.textContent = `G = ${g} (bấm để đổi)`;
    caption.textContent = g ? "G = 1: chỉ kênh n đóng." : "G = 0: chỉ kênh p đóng.";
  }
  draw();
  return el("div", { class: "card", style: { padding: "12px" } }, [
    host,
    el("div", { style: { textAlign: "center", marginTop: "6px" } }, [btn]),
    caption,
  ]);
}

// ---- 4. Cổng CMOS = mạng kéo lên + mạng kéo xuống ---------------------------------------------
function secCmosGates() {
  return section(
    "Cổng CMOS: một mạng kéo lên, một mạng kéo xuống",
    p(
      "Hãy nhìn ngõ ra Y như một quả bóng treo giữa hai cái móc: móc trên là nguồn " + VDD + " (nguồn dương của IC CMOS, ở đây 5 V, tương ứng mức 1) và móc dưới là GND (mức 0). Cổng CMOS gắn hai “dây công tắc” vào Y:",
    ),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>Mạng kéo lên</strong> (pull-up network): các transistor <em>kênh p</em> nối Y với " + VDD + ". Khi mạng này dẫn, Y = 1." }),
      el("li", { html: "<strong>Mạng kéo xuống</strong> (pull-down network): các transistor <em>kênh n</em> nối Y với GND. Khi mạng này dẫn, Y = 0." }),
    ]),
    p("Các ngõ vào A, B nối vào chân G của các transistor. Cách thiết kế bảo đảm một quy tắc vàng:"),
    el("div", { class: "alert alert-info" }, [
      el("strong", { text: "Quy tắc vàng: " }),
      el("span", { html: "với mọi tổ hợp ngõ vào, <strong>đúng một</strong> trong hai mạng dẫn. Vì vậy Y luôn được nối chắc chắn với " + VDD + " hoặc GND, và không bao giờ có đường thẳng từ nguồn xuống GND. Đó cũng là lý do cổng CMOS đứng yên gần như không tiêu dòng (nhắc lại ý ở bài về công suất)." }),
    ]),
    el("h3", { text: "Cổng NOT: một p, một n" }),
    p("Q1 (kênh p) nối " + VDD + " với Y, Q2 (kênh n) nối Y với GND, cả hai nhận A ở chân G. Bảng trạng thái (ON = dẫn, OFF = hở):"),
    el("div", { style: { overflowX: "auto", maxWidth: "100%" } }, [gateStateTable("NOT", null)]),
    exampleCard("Ví dụ 2: cổng NOT với A = 0", {
      given: "Cổng NOT CMOS có A = 0. Hãy tìm đường dẫn và ngõ ra Y.",
      steps: [
        ["Q1 là kênh p, G = A = 0 ⇒ Q1 dẫn.", "Kênh p dẫn khi G = 0."],
        ["Q2 là kênh n, G = A = 0 ⇒ Q2 tắt.", "Kênh n chỉ dẫn khi G = 1."],
        ["Có đường từ " + VDD + " qua Q1 tới Y; không có đường từ Y xuống GND.", "Mạng kéo lên dẫn, mạng kéo xuống hở: đúng quy tắc “một trong hai mạng dẫn”."],
        ["Vậy Y nối với " + VDD + " ⇒ Y = 1.", "Điểm nối với nguồn dương mang mức 1."],
      ],
      result: "A = 0 ⇒ Y = 1.",
      check: "Đúng với cổng NOT: Y = " + ov("A") + " = " + ov("0") + " = 1. Với A = 1, hai transistor đổi trạng thái (Q1 tắt, Q2 dẫn) và Y = 0, cũng đúng.",
      mistake: "Đọc Q1 như kênh n (dẫn khi G = 1) rồi kết luận Y = 0. Luôn xem loại transistor trước.",
    }),
    el("h3", { text: "Cổng NAND và NOR 2 ngõ vào: nối tiếp hay song song?" }),
    p("Đặt câu hỏi từ mạng kéo xuống. NAND cho Y = 0 <em>chỉ khi</em> A = 1 <strong>và</strong> B = 1. Muốn “và”, hai công tắc n phải <strong>nối tiếp</strong> (một chuỗi: đứt một mắt là cả chuỗi không dẫn). NOR cho Y = 0 khi A = 1 <strong>hoặc</strong> B = 1. Muốn “hoặc”, hai công tắc n phải <strong>song song</strong> (chỉ cần một nhánh dẫn)."),
    p(
      "Mạng kéo lên làm ngược lại, vì kênh p dẫn khi ngõ vào bằng 0. NAND có Y = 1 khi <em>không phải</em> (A và B cùng 1), tức theo De Morgan là A = 0 <strong>hoặc</strong> B = 0, nên hai kênh p <strong>song song</strong>. NOR có Y = 1 khi A = 0 <strong>và</strong> B = 0, nên hai kênh p <strong>nối tiếp</strong>.",
    ),
    el("div", { style: { overflowX: "auto", maxWidth: "100%" } }, [
      plainTable(
        ["Cổng", "Mạng kéo lên (kênh p)", "Mạng kéo xuống (kênh n)"],
        [
          ["<strong>NAND</strong>: Q1, Q2 (p) và Q3, Q4 (n)", "Q1, Q2 <strong>song song</strong>", "Q3, Q4 <strong>nối tiếp</strong>"],
          ["<strong>NOR</strong>: Q1, Q2 (p) và Q3, Q4 (n)", "Q1, Q2 <strong>nối tiếp</strong>", "Q3, Q4 <strong>song song</strong>"],
        ],
      ),
    ]),
    p("Quy ước đặt tên trong bài: Q1 và Q3 nhận ngõ vào A; Q2 và Q4 nhận ngõ vào B. Bảng trạng thái của NAND:"),
    el("div", { style: { overflowX: "auto", maxWidth: "100%" } }, [gateStateTable("NAND", null)]),
    p("Bảng của NOR có cùng trạng thái transistor (vì các ngõ vào A, B giống nhau), nhưng ngõ ra khác: Y chỉ lên 1 khi cả hai kênh p nối tiếp cùng dẫn, tức A = B = 0."),
    el("div", { style: { overflowX: "auto", maxWidth: "100%" } }, [gateStateTable("NOR", null)]),
    exampleCard("Ví dụ 3: đọc bảng NAND CMOS khi A = 1, B = 0", {
      given: "Cổng NAND CMOS 2 ngõ vào có A = 1 và B = 0. Tìm đường dẫn và Y.",
      steps: [
        ["Q1 (p, G = A = 1) ⇒ TẮT. Q2 (p, G = B = 0) ⇒ DẪN.", "Kênh p dẫn khi G = 0."],
        ["Hai kênh p song song, chỉ cần một dẫn: Q2 dẫn nên có đường từ " + VDD + " tới Y.", "Song song nghĩa là “hoặc”: nhánh nào dẫn cũng đủ."],
        ["Q3 (n, G = A = 1) ⇒ DẪN. Q4 (n, G = B = 0) ⇒ TẮT.", "Kênh n dẫn khi G = 1."],
        ["Hai kênh n nối tiếp, Q4 tắt nên chuỗi bị đứt: không có đường từ Y xuống GND.", "Nối tiếp nghĩa là “và”: một mắt tắt là cả chuỗi tắt, dù Q3 dẫn."],
        ["Chỉ mạng kéo lên dẫn ⇒ Y nối " + VDD + " ⇒ Y = 1.", "Quy tắc vàng: đúng một mạng dẫn."],
      ],
      result: "A = 1, B = 0 ⇒ Y = 1.",
      check: "Đúng với NAND: " + ov("1·0") + " = " + ov("0") + " = 1, và khớp hàng thứ ba của bảng trên. Thử cả bốn hàng của bảng NAND (và NOR) bằng chương trình đều ra đúng chức năng.",
      mistake: "Nghĩ rằng mạng kéo lên của NAND cũng nối tiếp như mạng kéo xuống. Hai mạng luôn có hình dạng đối ngẫu: song song ở mạng này thì nối tiếp ở mạng kia.",
    }),
    tryBox(
      "cổng NOR CMOS có A = 0 và B = 1. Mạng nào dẫn? Y bằng bao nhiêu?",
      "Q1 (p, A = 0) dẫn nhưng Q2 (p, B = 1) tắt; hai kênh p nối tiếp nên mạng kéo lên đứt. Q3 (n, A = 0) tắt, Q4 (n, B = 1) dẫn; hai kênh n song song nên mạng kéo xuống dẫn. Y nối GND, Y = 0 (đúng NOR(0, 1) = 0).",
    ),
    tryBox(
      "cổng NAND 3 ngõ vào cần mấy transistor, nối thế nào?",
      "3 kênh p song song và 3 kênh n nối tiếp, tổng 6 transistor. Y = 0 chỉ khi cả ba kênh n cùng dẫn (A = B = C = 1).",
    ),
    note(
      "Lưu ý khi đối chiếu giáo trình:",
      "hình NAND và NOR của giáo trình (Hình 10-19, 10-20) khá nhỏ nên khó xác nhận từng đường nối; bảng trạng thái của giáo trình khớp với cách đặt tên trong bài này (Q1, Q3 nhận A; Q2, Q4 nhận B). Ngoài ra giáo trình có câu nói ngõ ra nối với cực S của MOSFET kênh p và cực D của kênh n. Thực tế ngõ ra nối với cực <strong>D của cả hai</strong> (như trong hình mô phỏng của bài này: p có S ở phía " + VDD + ", D ở phía ngõ ra).",
      "warning",
    ),
    p("<strong>Mô phỏng.</strong> Chọn cổng, bấm A và B, rồi xem tín hiệu đi qua mạch. Đường màu cam là đường nối từ " + VDD + " (mức 1), đường màu xanh là đường nối tới GND (mức 0). Bạn có thể bật chế độ dự đoán để tự nói trước kết quả."),
    cmosWidget(),
    el("div", { class: "alert alert-info", style: { marginTop: "10px" } }, [
      el("strong", { text: "Vì sao cổng CMOS cơ bản đều là cổng đảo? " }),
      el("span", { html: "Mạng n chỉ kéo Y xuống 0 khi các ngõ vào lên 1, nên Y luôn là <em>phủ định</em> của một hàm AND hoặc OR. Muốn có AND, OR phải thêm một tầng NOT phía sau (NAND rồi NOT)." }),
    ]),
    p("<strong>Tóm ý:</strong> cổng CMOS = mạng p kéo lên + mạng n kéo xuống, luôn đúng một mạng dẫn. Nối tiếp là AND, song song là OR ở mạng n, rồi đảo ra NAND hoặc NOR."),
  );
}

// Vẽ một cổng CMOS bằng công tắc. show = false: ẩn kết quả (chế độ dự đoán).
function drawCmosGate(svg, type, A, B, show) {
  const res = cmosGate(type, A, B);
  const tr = Object.fromEntries(res.transistors.map((t) => [t.id, t]));
  const on = (id) => show && tr[id].on;
  const sw = (id, x, y, kind) =>
    drawMosSwitch(svg, x, y, {
      type: kind,
      on: on(id),
      label: show ? `${id} ${on(id) ? "ON" : "OFF"}` : id,
      colorOn: kind === "p" ? COLORS.logic1 : COLORS.logic0,
    });
  const P = (x, y) => ({ x, y });
  const yVal = show ? res.y : null;
  const wire = (pts, val) => drawWire(svg, pts, val);
  const vddBar = (x1, x2) => {
    svgEl("line", { x1, y1: 40, x2, y2: 40, stroke: COLORS.text, "stroke-width": 3, "stroke-linecap": "round" }, svg);
    svgText(svg, x1 - 4, 36, "VDD", { size: 11, anchor: "end", weight: "700", fill: COLORS.text });
  };
  const out = (x, y, tapX) => {
    wire([P(tapX, y), P(x, y)], yVal);
    const c = drawPort(svg, x + 10, y, "Y", show ? res.y : "?");
    if (!show) c.setAttribute("fill", COLORS.logicX);
  };
  const inPort = (x, y, name, v) => drawPort(svg, x, y, name, v);

  if (type === "NOT") {
    vddBar(140, 188);
    wire([P(164, 40), P(164, 68)], on("Q1") ? 1 : null);
    sw("Q1", 150, 100, "p");
    wire([P(164, 132), P(164, 168)], yVal);
    sw("Q2", 150, 200, "n");
    drawGround(svg, 164, 232);
    dot(svg, 164, 150, show ? (res.y ? COLORS.peachDeep : COLORS.skyDeep) : COLORS.text3);
    out(250, 150, 164);
    inPort(30, 150, "A", A);
    wire([P(39, 150), P(80, 150)], A);
    wire([P(80, 100), P(80, 200)], A);
    wire([P(80, 100), P(122, 100)], A);
    wire([P(80, 200), P(122, 200)], A);
    dot(svg, 80, 150, A ? COLORS.peachDeep : COLORS.skyDeep);
    return res;
  }

  if (type === "NAND") {
    vddBar(150, 258);
    wire([P(164, 40), P(164, 68)], on("Q1") ? 1 : null);
    wire([P(244, 40), P(244, 68)], on("Q2") ? 1 : null);
    sw("Q1", 150, 100, "p");
    sw("Q2", 230, 100, "p");
    wire([P(164, 132), P(244, 132)], yVal);
    wire([P(164, 132), P(164, 168)], yVal);
    sw("Q3", 150, 200, "n");
    sw("Q4", 150, 264, "n");
    drawGround(svg, 164, 296);
    const yc = show ? (res.y ? COLORS.peachDeep : COLORS.skyDeep) : COLORS.text3;
    dot(svg, 164, 132, yc);
    dot(svg, 244, 132, yc);
    out(320, 132, 244);
    // A
    inPort(30, 150, "A", A);
    wire([P(39, 150), P(70, 150)], A);
    wire([P(70, 100), P(70, 200)], A);
    wire([P(70, 100), P(122, 100)], A);
    wire([P(70, 200), P(122, 200)], A);
    dot(svg, 70, 150, A ? COLORS.peachDeep : COLORS.skyDeep);
    // B (đi vòng phía dưới rồi lên giữa hai kênh p)
    inPort(30, 330, "B", B);
    wire([P(39, 330), P(183, 330)], B);
    wire([P(183, 330), P(183, 100), P(202, 100)], B);
    wire([P(60, 330), P(60, 264), P(122, 264)], B);
    dot(svg, 60, 330, B ? COLORS.peachDeep : COLORS.skyDeep);
    return res;
  }

  // NOR
  vddBar(140, 188);
  wire([P(164, 40), P(164, 68)], show && res.pullUp ? 1 : null);
  sw("Q1", 150, 100, "p");
  sw("Q2", 150, 164, "p");
  wire([P(164, 196), P(164, 238)], yVal);
  wire([P(164, 238), P(244, 238)], yVal);
  sw("Q3", 150, 270, "n");
  sw("Q4", 230, 270, "n");
  wire([P(164, 302), P(204, 302)], on("Q3") ? 0 : null);
  wire([P(204, 302), P(244, 302)], on("Q4") ? 0 : null);
  drawGround(svg, 204, 302);
  dot(svg, 164, 196, show ? (res.y ? COLORS.peachDeep : COLORS.skyDeep) : COLORS.text3);
  out(320, 196, 164);
  // A
  inPort(30, 100, "A", A);
  wire([P(39, 100), P(122, 100)], A);
  wire([P(60, 100), P(60, 270), P(122, 270)], A);
  dot(svg, 60, 100, A ? COLORS.peachDeep : COLORS.skyDeep);
  // B
  inPort(30, 164, "B", B);
  wire([P(39, 164), P(122, 164)], B);
  wire([P(90, 164), P(90, 340), P(183, 340), P(183, 270), P(202, 270)], B);
  dot(svg, 90, 164, B ? COLORS.peachDeep : COLORS.skyDeep);
  return res;
}

function cmosWidget() {
  const st = { type: "NAND", a: 1, b: 0, predict: false, revealed: false };
  const root = el("div", { class: "card", style: { padding: "12px" } });
  const typeBar = el("div", { style: { display: "flex", gap: "6px", flexWrap: "wrap", justifyContent: "center" } });
  const inBar = el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "center", marginTop: "8px" } });
  const predBar = el("div", { style: { marginTop: "8px", textAlign: "center" } });
  const svgHost = el("div", { style: { marginTop: "8px" } });
  const info = el("div", { class: "small", style: { textAlign: "center", marginTop: "6px", minHeight: "22px" } });
  const tblHost = el("div", { style: { overflowX: "auto", maxWidth: "100%", marginTop: "8px" } });
  root.append(typeBar, inBar, predBar, svgHost, info, tblHost);

  const redraw = () => {
    const show = !st.predict || st.revealed;
    const two = st.type !== "NOT";
    clear(typeBar);
    for (const t of ["NOT", "NAND", "NOR"]) {
      typeBar.appendChild(
        el("button", {
          class: "btn btn-sm " + (st.type === t ? "btn-primary" : "btn-outline"),
          text: t,
          onclick: () => {
            st.type = t;
            st.revealed = false;
            redraw();
          },
        }),
      );
    }
    clear(inBar);
    inBar.appendChild(bitButton("A", st.a, () => { st.a = st.a ? 0 : 1; st.revealed = false; redraw(); }));
    if (two) inBar.appendChild(bitButton("B", st.b, () => { st.b = st.b ? 0 : 1; st.revealed = false; redraw(); }));
    predictBar(predBar, st, redraw);
    clear(svgHost);
    const h = st.type === "NOT" ? 270 : st.type === "NAND" ? 350 : 370;
    const svg = makeSvg(360, h);
    const res = drawCmosGate(svg, st.type, st.a, st.b, show);
    svgHost.appendChild(svg);
    if (show) {
      const exp = st.type === "NOT" ? ov("A") : st.type === "NAND" ? ov("A·B") : ov("A + B");
      info.innerHTML = `<strong>Y = ${res.y}</strong> &nbsp;(Y = ${exp}). ` + (res.pullUp ? "Mạng kéo lên dẫn, Y nối " + VDD + "." : "Mạng kéo xuống dẫn, Y nối GND.");
    } else {
      info.innerHTML = "Hãy dự đoán Y và mạng nào dẫn, rồi bấm “Hiện kết quả”.";
    }
    clear(tblHost);
    if (show) tblHost.appendChild(gateStateTable(st.type, { a: st.a, b: st.b }));
  };
  redraw();
  return root;
}

// ---- 5. Totem-pole, ngõ ra để hở, wired-AND, điện trở kéo lên ----------------------------------
function secOpenDrain() {
  const r3 = pullUpMin(5, 0.4, 0.03, 4, 1.6e-3);
  const rpMin = r3.ohms;
  const iCheck = (5 - 0.4) / rpMin + r3.iLoad;
  const rTry = pullUpMin(5, 0.4, 0.016, 2, 1.6e-3);
  const led1 = ledResistor(5, 2.0, 0.2, 0.01);
  const led1Check = (5 - 2.0 - 0.2) / led1;
  const led2 = ledResistor(5, 2.2, 0.2, 0.008);
  const mA = (x) => formatSI(x, "A");
  const ohm = (x) => formatSI(x, "Ω");

  return section(
    "Nối chung các ngõ ra: totem-pole và ngõ ra để hở",
    el("h3", { text: "Vì sao không được nối chung hai ngõ ra thông thường?" }),
    p(
      "Ngõ ra của cổng NOT ở phần trước có một transistor p ở trên và một transistor n ở dưới, xếp chồng như hai tầng của một cột. Cấu trúc “kéo lên + kéo xuống” đó gọi là <strong>ngõ ra totem-pole</strong> (totem-pole: cột chạm, kiểu cột tượng xếp chồng). Cổng TTL cũng có tầng ra kiểu này, dù làm bằng BJT.",
    ),
    p(
      "Giả sử cổng 1 xuất 1 (p của nó dẫn) và cổng 2 xuất 0 (n của nó dẫn), hai ngõ ra nối chung. Khi đó có một đường liền từ " + VDD + " qua p của cổng 1, qua dây chung, qua n của cổng 2, xuống GND. Hai transistor chỉ giống hai điện trở rất nhỏ, nên dòng chạy qua rất lớn. IC nóng lên và có thể hỏng.",
    ),
    note("Quy tắc:", "<strong>không bao giờ</strong> nối chung các ngõ ra totem-pole với nhau.", "warning"),
    exampleCard("Ví dụ 4: đếm đường chập nguồn", {
      given: "Hai cổng NOT CMOS nối chung ngõ ra. Cổng 1 có ngõ vào 0, cổng 2 có ngõ vào 1. Có chập nguồn không?",
      steps: [
        ["Cổng 1, A = 0: p dẫn, n tắt ⇒ ngõ ra 1 muốn là mức 1 (nối " + VDD + ").", "Theo bảng NOT: A = 0 ⇒ Q1 dẫn, Q2 tắt."],
        ["Cổng 2, A = 1: p tắt, n dẫn ⇒ ngõ ra 2 muốn là mức 0 (nối GND).", "Theo bảng NOT: A = 1 ⇒ Q1 tắt, Q2 dẫn."],
        ["Hai ngõ ra nối chung, nên dây chung vừa nối " + VDD + " (qua p của cổng 1) vừa nối GND (qua n của cổng 2).", "Cùng một dây không thể ở hai mức; chỉ có một đường dòng điện đi theo."],
        ["Đường " + VDD + " → p (cổng 1) → dây chung → n (cổng 2) → GND không có tải nào chặn.", "Chỉ hai transistor đang dẫn nằm nối tiếp, điện trở rất nhỏ."],
      ],
      result: "Có chập nguồn: dòng lớn chạy thẳng từ nguồn xuống GND.",
      check: "Nếu hai ngõ vào <em>bằng nhau</em> thì hai ngõ ra cùng mức, không có đường nào như vậy. Nên mạch có thể chạy đúng lúc này và hỏng lúc khác, khi ngõ vào đổi. Mô phỏng ở dưới sẽ cho bạn thấy điều đó.",
      mistake: "Nghĩ rằng “hai ngõ ra cùng nối vào một dây thì dây lấy mức trung bình”. Thực tế dây không lấy mức nào, và dòng chập nguồn có thể phá IC.",
    }),
    el("h3", { text: "Ngõ ra để hở: chỉ giữ lại công tắc kéo xuống" }),
    p(
      "Cách thoát: bỏ transistor kéo lên đi. Còn lại <em>một</em> công tắc n nối ngõ ra xuống GND. Cổng loại này gọi là cổng có <strong>ngõ ra cực máng để hở</strong> (open-drain, ở CMOS: cực D của transistor n không nối tới đâu cả) hoặc <strong>ngõ ra cực thu để hở</strong> (open-collector, ở TTL: cực thu C của BJT để hở). Ký hiệu trong sơ đồ: một hình thoi có gạch dưới đặt trong thân cổng.",
    ),
    p("Một ngõ ra để hở chỉ làm được hai việc:"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "Công tắc ON: <strong>kéo</strong> dây xuống GND, dây bằng 0." }),
      el("li", { html: "Công tắc OFF: <strong>thả</strong> dây. Không ai kéo dây lên, nên dây “trôi nổi”, chưa có mức nào." }),
    ]),
    p(
      "Muốn có mức 1, ta gắn một <strong>điện trở kéo lên</strong> (pull-up resistor) " + RP + " từ dây lên " + VCC + " (nguồn dương, cùng ý với " + VDD + "). Khi mọi công tắc đều thả, gần như không có dòng chạy qua " + RP + ", nên điện áp rơi trên " + RP + " (theo U = I · R) gần bằng 0 và dây lên xấp xỉ " + VCC + ", tức mức 1. Khi một công tắc kéo xuống, nó nối dây xuống GND, còn " + RP + " nhận hết điện áp nguồn và chỉ cho một dòng vừa phải chạy qua: chính " + RP + " bảo vệ mạch khỏi chập nguồn.",
    ),
    el("h3", { text: "Wired-AND: nối chung để được hàm AND miễn phí" }),
    p(
      "Nối chung nhiều ngõ ra để hở và dùng <em>một</em> điện trở " + RP + " cho cả dây. Chỉ cần <strong>một</strong> công tắc kéo xuống là dây bằng 0. Dây bằng 1 chỉ khi <strong>tất cả</strong> đều thả. Mỗi ngõ ra có mức 0 khi nó kéo và mức 1 khi nó thả, nên dây là hàm <strong>AND</strong> của các ngõ ra. Cách nối này gọi là <strong>wired-AND</strong> (AND bằng dây nối, không cần thêm cổng AND).",
    ),
    p("<strong>Mô phỏng.</strong> Bấm các ngõ vào A…F và xem công tắc nào kéo dây X xuống. Sau đó bật “totem-pole” để thấy điều gì xảy ra nếu nối chung cổng thông thường."),
    wiredWidget(),
    exampleCard("Ví dụ 5: biểu thức của 3 cổng NAND để hở nối wired-AND", {
      given: "Ba cổng NAND ngõ ra để hở có ngõ vào (A, B), (C, D), (E, F), nối chung ngõ ra vào dây X có điện trở kéo lên. Viết X theo A…F, rồi kiểm tra với A = B = 1 và C = D = E = F = 0.",
      steps: [
        ["Ngõ ra từng cổng khi đứng riêng: " + ov("AB") + ", " + ov("CD") + ", " + ov("EF") + ".", "Đó chính là định nghĩa của cổng NAND."],
        ["Wired-AND là AND của các ngõ ra: X = " + ov("AB") + " · " + ov("CD") + " · " + ov("EF") + ".", "Dây bằng 1 chỉ khi mọi cổng đều thả, tức mọi ngõ ra đều bằng 1."],
        ["Áp dụng De Morgan (bài 16): tích của các phủ định bằng phủ định của tổng. X = " + ov("AB + CD + EF") + ".", "De Morgan: " + ov("P") + "·" + ov("Q") + "·" + ov("R") + " = " + ov("P + Q + R") + ". Dạng này cho thấy X là NOR của ba tích."],
        ["Kiểm tra: A = B = 1, các biến khác 0. Cổng 1 có AB = 1 ⇒ công tắc n của cổng 1 ON ⇒ kéo dây xuống ⇒ X = 0.", "Chỉ cần một cổng kéo xuống là đủ."],
        ["Dùng công thức: AB = 1 nên AB + CD + EF = 1 + 0 + 0 = 1 ⇒ X = " + ov("1") + " = 0.", "Cho cùng kết quả với cách phân tích bằng công tắc."],
      ],
      result: "X = " + ov("AB") + "·" + ov("CD") + "·" + ov("EF") + " = " + ov("AB + CD + EF") + ". Với A = B = 1, các biến còn lại 0 thì X = 0.",
      check: "Đã thử cả 64 tổ hợp của A…F bằng chương trình: hai dạng biểu thức luôn cho cùng X, và đều khớp mô hình “một cổng kéo xuống thì X = 0”. Với tất cả ngõ vào bằng 0, không cổng nào kéo, X = 1; công thức cho " + ov("0") + " = 1, đúng.",
      mistake: "Đọc X thành NAND của cả sáu biến, tức " + ov("ABCDEF") + ". Hai biểu thức này khác nhau: ví dụ A = B = 1, còn lại 0 thì " + ov("ABCDEF") + " = 1 nhưng X thật bằng 0. Dấu gạch trên của mỗi NAND chỉ phủ trùm <em>từng cặp</em>.",
    }),
    tryBox(
      "A = 1, B = 0, C = 1, D = 1, E = 0, F = 0. Cổng nào kéo dây? X bằng bao nhiêu?",
      "AB = 0, CD = 1, EF = 0. Cổng 2 (ngõ vào C, D) có CD = 1 nên kéo dây xuống ⇒ X = 0. Công thức: " + ov("0 + 1 + 0") + " = 0.",
    ),
    note(
      "Lưu ý khi đối chiếu giáo trình:",
      "ví dụ về wired-AND của giáo trình (Ví dụ 10-5, Hình 10-39) vẽ bốn cổng dạng AND, nhưng đáp án in X có <em>dấu gạch trên toàn bộ</em> chuỗi ABCDEFGH. Hai điều đó mâu thuẫn: nếu là cổng AND thì X = ABCDEFGH (không gạch), còn nếu là cổng NAND thì X = " + ov("AB") + "·" + ov("CD") + "·" + ov("EF") + "·" + ov("GH") + ". Vì khó xác nhận hình, bài này dùng ví dụ riêng ở trên; bạn hãy tự suy ra theo cách “AND của các ngõ ra”.",
      "warning",
    ),
    el("h3", { text: "Chọn điện trở kéo lên" }),
    p(
      "Chọn " + RP + " thế nào? Xét <strong>trường hợp xấu nhất</strong>: dây ở mức 0 và chỉ <em>một</em> cổng kéo xuống (các cổng còn lại thả). Khi đó mọi dòng điện đều dồn vào duy nhất cổng này. Có hai nguồn dòng:",
    ),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "dòng chạy từ " + VCC + " qua " + RP + " xuống dây: " + "(" + VCC + " − " + VOL + ") / " + RP + ";" }),
      el("li", { html: "dòng từ các ngõ vào tải nối vào dây. Mỗi ngõ vào TTL ở mức thấp cho ra dòng " + IIL + " (dòng chảy ra khỏi chân vào; ở TTL chuẩn là 1,6 mA), nên n tải cho n · " + IIL + "." }),
    ]),
    p(
      "Tổng hai dòng phải không vượt " + IOL + " của <em>một</em> cổng (" + IOL + ": dòng lớn nhất mà một ngõ ra được phép nhận khi ở mức 0). Giải ra: <strong>" + RP + " ≥ (" + VCC + " − " + VOL + ") / (" + IOL + " − n · " + IIL + ")</strong>. " + RP + " nhỏ hơn giá trị này thì dòng qua cổng đang kéo vượt giới hạn.",
    ),
    exampleCard("Ví dụ 6: tính " + "R<sub>P</sub>" + " nhỏ nhất cho wired-AND ba cổng AND", {
      given: "Ba cổng AND ngõ ra để hở (AND1(A, B), AND2(C, D), AND3(E, F)) nối wired-AND và thúc 4 ngõ vào TTL chuẩn (mỗi ngõ " + IIL + " = 1,6 mA). Mỗi cổng có " + IOL + " = 30 mA, " + VOL + " = 0,4 V, " + VCC + " = 5 V. Tính " + RP + " nhỏ nhất và viết X.",
      steps: [
        ["Trường hợp xấu nhất: chỉ một cổng kéo dây xuống, nên ta dùng " + IOL + " của <em>một</em> cổng, 30 mA (không cộng 3 × 30 mA).", "Các cổng còn lại đang thả nên không nhận dòng."],
        ["Dòng từ các tải: 4 × 1,6 mA = " + mA(r3.iLoad) + ".", "Mỗi ngõ vào tải ở mức thấp chảy 1,6 mA về phía cổng đang kéo."],
        ["Dòng còn lại cho " + RP + ": 30 mA − " + mA(r3.iLoad) + " = " + mA(r3.iRp) + ".", "Tổng dòng vào cổng bằng dòng tải cộng dòng qua " + RP + ", và phải ≤ 30 mA."],
        ["Điện áp trên " + RP + ": 5 V − 0,4 V = 4,6 V.", "Một đầu " + RP + " ở 5 V, đầu kia là dây ở " + VOL + " = 0,4 V."],
        [RP + " = 4,6 V / " + mA(r3.iRp) + " ≈ <strong>" + ohm(rpMin) + "</strong>.", "Định luật Ohm: R = U / I."],
        ["Biểu thức: X = (A·B)·(C·D)·(E·F) = ABCDEF.", "Wired-AND là AND của ba ngõ ra AND1, AND2, AND3."],
      ],
      result: RP + "(min) ≈ " + ohm(rpMin) + "; X = ABCDEF.",
      check: "Thay lại: dòng qua " + RP + " = 4,6 V / " + ohm(rpMin) + " ≈ " + mA(4.6 / rpMin) + ", cộng dòng tải " + mA(r3.iLoad) + " được " + mA(iCheck) + ", đúng bằng " + IOL + " = 30 mA. Đây là giá trị <em>nhỏ nhất</em> cho phép: chọn " + RP + " lớn hơn một chút để còn dư an toàn (giới hạn trên của " + RP + " do các yếu tố khác quyết định, bài này không xét).",
      mistake: "Cộng " + IOL + " của cả ba cổng (90 mA), hoặc quên dòng của các tải.",
    }),
    tryBox(
      "hai cổng AND để hở nối wired-AND, mỗi cổng " + IOL + " = 16 mA, " + VOL + " = 0,4 V, " + VCC + " = 5 V, thúc 2 ngõ vào TTL chuẩn (1,6 mA mỗi ngõ). Tính " + RP + " nhỏ nhất.",
      "Dòng tải 2 × 1,6 = " + mA(rTry.iLoad) + "; dòng cho " + RP + " = 16 − " + (rTry.iLoad * 1000).toFixed(1).replace(".", ",") + " = " + mA(rTry.iRp) + "; " + RP + " = 4,6 V / " + mA(rTry.iRp) + " ≈ " + ohm(rTry.ohms) + ".",
    ),
    note(
      "Lưu ý khi đối chiếu giáo trình:",
      "bài tương ứng của giáo trình (Ví dụ 10-6) có lỗi in đơn vị: dòng còn lại cho " + RP + " được ghi là “23,6 mV” thay vì 23,6 mA. Kết quả 195 Ω của giáo trình vẫn đúng. (Ví dụ 10-4 cũng in nhầm “16 µA / 1,6 µ”, đúng phải là 16 mA và 1,6 mA.)",
      "warning",
    ),
    el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "12px" } }, [
      el("h3", { text: "Ví dụ thực tế: đèn báo LED dùng ngõ ra để hở", style: { marginTop: 0 } }),
      el("p", { class: "small", html: "<strong>Ở đâu:</strong> đèn báo trạng thái (nguồn, lỗi, đang chạy) trên bảng mạch thường là một LED nối từ " + VCC + " qua điện trở hạn dòng " + RL + " tới ngõ ra để hở của một cổng. Ngõ ra = 0: transistor dẫn, dòng chạy từ nguồn qua " + RL + ", LED và transistor xuống GND nên <strong>LED sáng khi ngõ ra = 0</strong>. Ngõ ra thả (không kéo xuống): không có đường xuống GND nên LED tắt. Giáo trình nêu ngõ ra để hở của một số IC nhận được tới khoảng 40 mA và chịu tới 30 V, đủ cho LED; luôn đọc datasheet của IC bạn dùng." }),
      el("p", { class: "small", html: "<strong>Nếu không có:</strong> ngõ ra totem-pole thường chỉ cấp dòng nhỏ khi ở mức 1, và không thể nối an toàn với dây chung của thiết bị khác. Điện áp trên đường đi cộng lại bằng nguồn: " + VCC + " = U<sub>RL</sub> + U<sub>LED</sub> + V<sub>OL</sub>, nên " + RL + " = (" + VCC + " − U<sub>LED</sub> − V<sub>OL</sub>) / I. Với LED 2,0 V, 10 mA, V<sub>OL</sub> = 0,2 V thì " + RL + " = " + ohm(led1) + " (Ví dụ 7 bên dưới)." }),
      el("p", { class: "small", html: "<strong>Hãy thử:</strong> nếu cùng LED đó chỉ cần 5 mA (sáng dịu hơn) thì " + RL + " bao nhiêu? (Đáp: 2,8 V / 5 mA = " + ohm((5 - 2.0 - 0.2) / 0.005) + ".)" }),
    ]),
    exampleCard("Ví dụ 7: điện trở hạn dòng cho LED", {
      given: "Cổng ngõ ra để hở thúc LED nối lên +5 V. LED sụt áp 2,0 V và cần dòng 10 mA. Khi ngõ ra ở mức 0, điện áp ngõ ra là V<sub>OL</sub> = 0,2 V. Tìm " + RL + ".",
      steps: [
        ["Điện áp phải rơi trên " + RL + ": 5 V − 2,0 V − 0,2 V = 2,8 V.", "Các điện áp trên đường đi (nguồn → " + RL + " → LED → transistor → GND) cộng lại bằng 5 V."],
        [RL + " = 2,8 V / 10 mA.", "Định luật Ohm: R = U / I, với I = 10 mA là dòng chạy qua cả đường."],
        [RL + " = 2,8 / 0,010 = <strong>" + ohm(led1) + "</strong>.", "Đổi 10 mA = 0,010 A trước khi chia."],
      ],
      result: RL + " = " + ohm(led1) + "; LED sáng khi ngõ ra = 0.",
      check: "Thay ngược: dòng = 2,8 V / " + ohm(led1) + " = " + mA(led1Check) + ", đúng 10 mA. LED sáng khi ngõ ra = 0 vì lúc đó transistor mới tạo đường xuống GND.",
      mistake: "Tưởng LED sáng khi ngõ ra = 1. Với ngõ ra để hở, mức 1 là lúc ngõ ra thả, và dòng không có đường đi nên LED tắt.",
    }),
    tryBox(
      "LED sụt áp 2,2 V, cần 8 mA, V<sub>OL</sub> = 0,2 V, nguồn 5 V. Tìm " + RL + ".",
      "(5 − 2,2 − 0,2) / 0,008 = 2,6 V / 8 mA = " + ohm(led2) + ".",
    ),
    note(
      "Lỗi thường gặp:",
      "quên điện trở kéo lên cho ngõ ra để hở (dây không bao giờ lên mức 1), hoặc chọn " + RP + " nhỏ hơn giá trị tính được.",
      "warning",
    ),
    p("<strong>Tóm ý:</strong> ngõ ra để hở chỉ kéo xuống hoặc thả; điện trở kéo lên đưa dây lên 1. Nhiều ngõ ra để hở nối chung thì thành wired-AND, và " + RP + " được chọn theo trường hợp một cổng gánh hết dòng."),
  );
}

// Mô phỏng wired-AND: 3 cổng NAND ngõ ra để hở (hoặc totem-pole) nối chung vào dây X.
function wiredWidget() {
  const st = { v: [1, 1, 0, 0, 0, 0], totem: false, predict: false, revealed: false };
  const names = ["A", "B", "C", "D", "E", "F"];
  const root = el("div", { class: "card", style: { padding: "12px" } });
  const inBar = el("div", { style: { display: "flex", gap: "6px", flexWrap: "wrap", justifyContent: "center" } });
  const modeBar = el("div", { style: { marginTop: "8px", textAlign: "center" } });
  const predBar = el("div", { style: { marginTop: "6px", textAlign: "center" } });
  const svgHost = el("div", { style: { marginTop: "8px" } });
  const msg = el("div", { style: { marginTop: "8px", minHeight: "44px", textAlign: "center" } });
  root.append(inBar, modeBar, predBar, svgHost, msg);

  const toggle = (i) => {
    st.v[i] = st.v[i] ? 0 : 1;
    st.revealed = false;
    redraw();
  };

  const redraw = () => {
    const show = !st.predict || st.revealed;
    const ab = [st.v[0] & st.v[1], st.v[2] & st.v[3], st.v[4] & st.v[5]]; // AB, CD, EF (đầu vào của tầng ra)
    const gateOut = ab.map((x) => 1 - x); // ngõ ra của từng cổng NAND nếu đứng riêng
    let xVal;
    let conflict = false;
    let pullers = [];
    if (st.totem) {
      const w = totemPoleWire(gateOut);
      conflict = w.conflict;
      xVal = w.value;
    } else {
      const w = wiredAnd(ab.map((x) => x === 1));
      xVal = w.value;
      pullers = w.pullers;
    }

    clear(inBar);
    names.forEach((n, i) => inBar.appendChild(bitButton(n, st.v[i], () => toggle(i))));
    clear(modeBar);
    modeBar.appendChild(
      el("label", { class: "small", style: { cursor: "pointer" } }, [
        el("input", {
          type: "checkbox",
          checked: st.totem,
          onchange: (e) => {
            st.totem = e.target.checked;
            st.revealed = false;
            redraw();
          },
        }),
        " Thay bằng ngõ ra totem-pole (cổng thông thường)",
      ]),
    );
    predictBar(predBar, st, redraw);

    clear(svgHost);
    const svg = makeSvg(480, 520);
    const red = COLORS.error;
    const P = (x, y) => ({ x, y });
    const netWire = (pts) => {
      const w = drawWire(svg, pts, !show || conflict ? null : xVal);
      if (show && conflict) w.setAttribute("stroke", red);
      return w;
    };

    // Dây X dùng chung (x = 400) và điện trở kéo lên.
    const yNode = (k) => 60 + 165 * k + 32;
    const yTop = st.totem ? yNode(0) : 70;
    if (!st.totem) {
      svgEl("line", { x1: 385, y1: 14, x2: 415, y2: 14, stroke: COLORS.text, "stroke-width": 3, "stroke-linecap": "round" }, svg);
      svgText(svg, 424, 18, "VCC", { size: 11, anchor: "start", weight: "700", fill: COLORS.text });
      drawWire(svg, [P(400, 14), P(400, 18)], null);
      drawResistor(svg, 400, 18, 400, 70, "RP");
    }
    netWire([P(400, yTop), P(400, yNode(2))]);

    for (let k = 0; k < 3; k++) {
      const yp = 60 + 165 * k;
      const yn = yp + 64;
      const node = yp + 32;
      const pulls = ab[k] === 1; // công tắc n của cổng k đóng
      const pOn = ab[k] === 0; // (totem) p dẫn khi G = AB = 0
      // hộp cổng
      svgEl("rect", { x: 50, y: yp - 2, width: 90, height: 68, rx: 8, fill: COLORS.surface2, stroke: COLORS.borderStrong, "stroke-width": 1.5 }, svg);
      svgText(svg, 95, yp + 20, `Cổng ${k + 1}`, { size: 12, weight: "700", fill: COLORS.text });
      svgText(svg, 95, yp + 36, "NAND", { size: 12, fill: COLORS.text2 });
      svgText(svg, 95, yp + 52, st.totem ? "totem-pole" : "để hở", { size: 11, fill: COLORS.text3 });
      // ngõ vào
      for (let j = 0; j < 2; j++) {
        const idx = k * 2 + j;
        const y = j === 0 ? yp + 10 : yp + 54;
        const c = drawPort(svg, 22, y, names[idx], st.v[idx]);
        c.style.cursor = "pointer";
        c.addEventListener("click", () => toggle(idx));
        drawWire(svg, [P(31, y), P(50, y)], st.v[idx]);
      }
      // đường điều khiển tầng ra (tín hiệu AB)
      drawWire(svg, [P(140, node), P(190, node)], ab[k]);
      drawWire(svg, [P(190, yn), P(190, st.totem ? yp : node)], ab[k]);
      drawWire(svg, [P(190, yn), P(222, yn)], ab[k]);
      dot(svg, 190, node, ab[k] ? COLORS.peachDeep : COLORS.skyDeep);
      svgText(svg, 166, node - 6, "A·B", { size: 10, fill: COLORS.text3 });
      if (st.totem) {
        drawWire(svg, [P(190, yp), P(222, yp)], ab[k]);
        svgEl("line", { x1: 249, y1: yp - 40, x2: 279, y2: yp - 40, stroke: COLORS.text, "stroke-width": 3, "stroke-linecap": "round" }, svg);
        svgText(svg, 286, yp - 36, "VCC", { size: 11, anchor: "start", weight: "700", fill: COLORS.text });
        drawWire(svg, [P(264, yp - 40), P(264, yp - 32)], null);
        drawMosSwitch(svg, 250, yp, { type: "p", on: show && pOn, label: show ? `p ${pOn ? "ON" : "OFF"}` : "p", colorOn: conflict ? red : COLORS.logic1 });
      } else {
        svgText(svg, 300, yp + 14, "không có kênh p", { size: 10, anchor: "start", fill: COLORS.text3 });
      }
      drawMosSwitch(svg, 250, yn, { type: "n", on: show && pulls, label: show ? `n ${pulls ? "ON" : "OFF"}` : "n", colorOn: conflict ? red : COLORS.logic0 });
      drawGround(svg, 264, yn + 32);
      // nối nút giữa tầng ra với dây X
      const w = drawWire(svg, [P(264, node), P(400, node)], !show || conflict ? null : st.totem ? gateOut[k] : pulls ? 0 : null);
      if (show && conflict) w.setAttribute("stroke", red);
      dot(svg, 400, node, show ? (conflict ? red : xVal === 1 ? COLORS.peachDeep : COLORS.skyDeep) : COLORS.text3);
    }
    // cổng ra X
    netWire([P(400, 257), P(440, 257)]);
    const px = drawPort(svg, 452, 257, "X", show ? (conflict ? "!" : xVal) : "?");
    if (!show) px.setAttribute("fill", COLORS.logicX);
    if (show && conflict) px.setAttribute("fill", red);
    svgText(svg, 400 + 0, 505, "Dây X", { size: 11, fill: COLORS.text3 });
    svgHost.appendChild(svg);

    // dòng chữ giải thích
    if (!show) {
      msg.innerHTML = "Hãy dự đoán X rồi bấm “Hiện kết quả”.";
    } else if (st.totem) {
      if (conflict) {
        const ones = gateOut.map((x, i) => (x === 1 ? i + 1 : null)).filter(Boolean);
        const zeros = gateOut.map((x, i) => (x === 0 ? i + 1 : null)).filter(Boolean);
        msg.innerHTML = `<div class="alert alert-error" style="margin:0"><strong>Chập nguồn – hỏng IC!</strong> Cổng ${ones.join(", ")} kéo dây lên ${VCC}, cổng ${zeros.join(", ")} kéo dây xuống GND: dòng chạy thẳng từ nguồn xuống GND.</div>`;
      } else {
        msg.innerHTML = `Cả ba cổng cùng xuất mức <strong>${xVal}</strong> nên lần này chưa chập nguồn. Chỉ cần một ngõ vào đổi là mạch có thể hỏng. Hãy thử bấm các nút.`;
      }
    } else {
      const pull = pullers.length
        ? `Cổng ${pullers.map((i) => i + 1).join(", ")} đang kéo dây xuống 0 ⇒ <strong>X = 0</strong>.`
        : `Không cổng nào kéo xuống: điện trở ${RP} kéo dây lên ${VCC} ⇒ <strong>X = 1</strong>.`;
      msg.innerHTML = `${pull}<br><span class="small text-2">Ngõ ra từng cổng: ${gateOut.join(", ")}. X = ${gateOut.join(" · ")} = ${xVal}.</span>`;
    }
  };
  redraw();
  return root;
}

// ---- 6. Ngõ ra ba trạng thái và bus ---------------------------------------------------------------
// Một bộ đệm ba trạng thái (EN tích cực mức cao): { p, n, out } với out = 0 | 1 | "Z".
function triBuffer(en, d) {
  const out = busValue([{ d, en }]);
  if (!en) return { p: "OFF", n: "OFF", out };
  return d ? { p: "ON", n: "OFF", out } : { p: "OFF", n: "ON", out };
}

function secTriState() {
  const triRows = [
    { en: 1, d: 0 },
    { en: 1, d: 1 },
    { en: 0, d: 0 },
    { en: 0, d: 1 },
  ].map(({ en, d }) => {
    const t = triBuffer(en, d);
    return [en, d, t.p, t.n, t.out];
  });
  // Cổng ĐẢO ba trạng thái, Ē tích cực mức thấp (như giáo trình): Ē = 0 -> Y = Ā, Ē = 1 -> Y = Z.
  const invOut = (enBar, a) => (enBar === 1 ? "Z" : a ? 0 : 1);
  const invRows = [
    [0, 0, invOut(0, 0)],
    [0, 1, invOut(0, 1)],
    [1, 0, invOut(1, 0)],
    [1, 1, invOut(1, 1)],
  ];

  return section(
    "Ngõ ra ba trạng thái: biết buông dây",
    p(
      "Cách thứ hai để nhiều thiết bị dùng chung một dây là cho mỗi ngõ ra khả năng <strong>buông dây hoàn toàn</strong>. Ngõ ra như vậy có <strong>ba trạng thái</strong> (tri-state): mức 0, mức 1, và trạng thái <strong>Z</strong>, gọi là <strong>tổng trở cao</strong> (high impedance). Ở trạng thái Z, ngõ ra như bị rút khỏi dây: nó không kéo lên và cũng không kéo xuống.",
    ),
    p(
      "Cách làm: giữ cấu trúc totem-pole (có cả p kéo lên và n kéo xuống) và thêm một chân <strong>cho phép</strong> (enable, viết tắt EN). Khi EN cho phép, cổng làm việc bình thường. Khi EN không cho phép, <strong>cả hai transistor ngõ ra cùng tắt</strong>, nên không có đường nào tới " + VDD + " hay tới GND. Ví von: một người trong cuộc họp, khi chưa đến lượt thì tắt micro, không nói to cũng không nói nhỏ, chỉ im. Chỗ khác thực tế: “im lặng” ở đây không phải mức 0. Mức 0 là một tiếng nói (kéo dây xuống), còn Z là không nói gì cả.",
    ),
    p("Bảng của <strong>bộ đệm ba trạng thái</strong> (buffer: ngõ ra bằng ngõ vào D), EN tích cực mức cao (EN = 1 là cho phép):"),
    el("div", { style: { overflowX: "auto", maxWidth: "100%" } }, [plainTable(["EN", "D", "p (kéo lên)", "n (kéo xuống)", "Ngõ ra"], triRows)]),
    exampleCard("Ví dụ 8: ngõ ra khi EN = 0", {
      given: "Bộ đệm ba trạng thái có EN = 0 (không cho phép) và D = 1. Tìm trạng thái hai transistor ngõ ra và mức ngõ ra.",
      steps: [
        ["EN = 0 ⇒ cả p và n đều bị tắt, bất kể D.", "Đó là định nghĩa của trạng thái không cho phép: mạch điều khiển tắt cả hai."],
        ["Không có đường từ " + VDD + " tới ngõ ra (p tắt) và không có đường từ ngõ ra xuống GND (n tắt).", "Chỉ khi p hoặc n dẫn thì ngõ ra mới nối được với nguồn hoặc GND."],
        ["Ngõ ra không được nối với mức nào ⇒ ngõ ra ở trạng thái Z.", "Z nghĩa là “không lái dây”. Mức của dây do thiết bị khác (hoặc điện trở kéo) quyết định."],
      ],
      result: "EN = 0, D = 1 ⇒ p tắt, n tắt, ngõ ra = Z.",
      check: "Hàng thứ tư của bảng cho đúng kết quả này, và D = 0 cũng cho Z. Vậy khi EN = 0, giá trị D không còn ảnh hưởng gì tới dây.",
      mistake: "Cho rằng Z là mức 0, vì thấy ngõ ra “không có điện”. Z là ngắt kết nối, không phải kéo xuống GND.",
    }),
    tryBox("EN = 1 và D = 0. Transistor nào dẫn? Ngõ ra là gì?", "EN = 1 là cho phép, D = 0 nên n dẫn (kéo xuống), p tắt. Ngõ ra = 0 (hàng đầu của bảng)."),
    p(
      "Giáo trình dùng <strong>cổng đảo ba trạng thái</strong> với ngõ cho phép <strong>tích cực mức thấp</strong>, ký hiệu " + ov("E") + " (gạch trên nghĩa là cho phép khi " + ov("E") + " = 0): " + ov("E") + " = 0 thì Y = " + ov("A") + ", còn " + ov("E") + " = 1 thì Y = Z.",
    ),
    el("div", { style: { overflowX: "auto", maxWidth: "100%" } }, [plainTable([ov("E"), "A", "Y"], invRows)]),
    tryBox(
      "cổng đảo ba trạng thái có " + ov("E") + " = 0 và A = 1; sau đó " + ov("E") + " = 1 và A = 1. Y bằng gì trong từng trường hợp?",
      "Trường hợp 1: " + ov("E") + " = 0 là cho phép nên Y = " + ov("A") + " = 0. Trường hợp 2: " + ov("E") + " = 1 là không cho phép nên Y = Z, bất kể A.",
    ),
    el("h3", { text: "Bus: nhiều thiết bị, một dây" }),
    p(
      "Nối ngõ ra của nhiều bộ đệm ba trạng thái vào một dây chung, đó là một <strong>bus</strong>. Quy tắc dùng bus: <strong>tại mỗi thời điểm, nhiều nhất một bộ được cho phép</strong>. Bộ nào được phép thì lái dây theo dữ liệu D của nó; các bộ khác ở Z, như không có mặt. Nó làm đúng việc của bộ chọn kênh (bài 25): chọn một nguồn trong nhiều nguồn, chỉ khác là việc chọn nằm ở các ngõ cho phép thay vì ở các cổng AND/OR.",
    ),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>Một bộ được phép:</strong> BUS = D của bộ đó." }),
      el("li", { html: "<strong>Không bộ nào được phép:</strong> BUS = Z, không ai lái dây." }),
      el("li", { html: "<strong>Hai bộ được phép, D khác nhau:</strong> <em>xung đột</em>, giống hai ngõ ra totem-pole nối chung: cấm." }),
    ]),
    exampleCard("Ví dụ 9: hai bộ đệm trên một bus", {
      given: "Hai bộ đệm ba trạng thái (EN tích cực mức cao) nối chung dây BUS. EN1 = 1, EN2 = 0, D1 = 1, D2 = 0. Tìm BUS. Sau đó đặt EN2 = 1 (giữ nguyên các giá trị khác).",
      steps: [
        ["Bộ 1: EN1 = 1 (được phép), D1 = 1 ⇒ p dẫn, ngõ ra 1 = 1.", "Theo bảng: EN = 1, D = 1 ⇒ ngõ ra 1."],
        ["Bộ 2: EN2 = 0 ⇒ ngõ ra 2 = Z.", "Không được phép thì bộ 2 buông dây, mặc kệ D2 = 0."],
        ["BUS do bộ 1 lái duy nhất ⇒ BUS = 1.", "Z của bộ 2 không tranh chấp với ai."],
        ["Đặt thêm EN2 = 1: bộ 2 ngõ ra = D2 = 0 (n dẫn), trong khi bộ 1 vẫn ngõ ra 1 (p dẫn).", "Cả hai được phép nên đều lái dây."],
        ["Dây chung nối vừa với " + VDD + " (qua p của bộ 1) vừa với GND (qua n của bộ 2) ⇒ xung đột.", "Giống hệt trường hợp hai ngõ ra totem-pole nối chung ở Ví dụ 4."],
      ],
      result: "Lúc đầu BUS = 1 (bộ 1 lái, bộ 2 ở Z). Khi cả hai được phép với D1 ≠ D2 thì xung đột: cấm.",
      check: "Mô phỏng bên dưới cho cùng kết quả: BUS = 1 ở trường hợp đầu và “xung đột” ở trường hợp sau. Nếu D1 = D2 thì hai bộ cùng lái một mức và không có đường chập, nhưng ta vẫn tránh để hai bộ cùng được phép.",
      mistake: "Cho rằng bộ 2 với D2 = 0 “kéo BUS xuống 0” ngay cả khi EN2 = 0. Khi EN2 = 0 nó ở Z và không ảnh hưởng gì.",
    }),
    tryBox(
      "EN1 = 0, EN2 = 1, D1 = 1, D2 = 0. BUS bằng gì? D1 có ảnh hưởng không?",
      "Bộ 1 ở Z (EN1 = 0) nên D1 không ảnh hưởng. Bộ 2 được phép và lái theo D2 = 0, nên BUS = 0.",
    ),
    p("<strong>Mô phỏng.</strong> Đặt D và EN của hai bộ đệm, đoán BUS trước khi xem. Thử cả ba tình huống: một bộ được phép, không bộ nào, và cả hai."),
    busWidget(),
    p("<strong>Tóm ý:</strong> ngõ ra ba trạng thái có thêm trạng thái Z (buông dây). Dùng bus an toàn khi mỗi lúc có tối đa một bộ được phép."),
  );
}

function busWidget() {
  const st = { d1: 1, en1: 1, d2: 0, en2: 0, predict: false, revealed: false };
  const root = el("div", { class: "card", style: { padding: "12px" } });
  const inBar = el("div", { style: { display: "flex", gap: "6px", flexWrap: "wrap", justifyContent: "center" } });
  const predBar = el("div", { style: { marginTop: "6px", textAlign: "center" } });
  const svgHost = el("div", { style: { marginTop: "8px" } });
  const msg = el("div", { style: { marginTop: "8px", minHeight: "44px", textAlign: "center" } });
  root.append(inBar, predBar, svgHost, msg);

  const flip = (key) => {
    st[key] = st[key] ? 0 : 1;
    st.revealed = false;
    redraw();
  };

  const redraw = () => {
    const show = !st.predict || st.revealed;
    const bus = busValue([
      { d: st.d1, en: st.en1 },
      { d: st.d2, en: st.en2 },
    ]);
    const conflict = bus === "conflict";
    clear(inBar);
    [["D1", "d1"], ["EN1", "en1"], ["D2", "d2"], ["EN2", "en2"]].forEach(([n, k]) =>
      inBar.appendChild(bitButton(n, st[k], () => flip(k))),
    );
    predictBar(predBar, st, redraw);

    clear(svgHost);
    const svg = makeSvg(460, 250);
    const P = (x, y) => ({ x, y });
    const rows = [
      { y: 30, d: st.d1, en: st.en1, dk: "d1", ek: "en1", n: 1 },
      { y: 150, d: st.d2, en: st.en2, dk: "d2", ek: "en2", n: 2 },
    ];
    for (const r of rows) {
      const g = drawGate(svg, "BUF", 100, r.y);
      svgText(svg, 126, r.y - 6, `Bộ đệm ${r.n}`, { size: 12, weight: "600", fill: COLORS.text });
      const pd = drawPort(svg, 30, r.y + 20, `D${r.n}`, r.d);
      pd.style.cursor = "pointer";
      pd.addEventListener("click", () => flip(r.dk));
      drawWire(svg, [P(39, r.y + 20), P(g.inA.x, g.inA.y)], r.d);
      const pe = drawPort(svg, 96, r.y + 70, `EN${r.n}`, r.en);
      pe.style.cursor = "pointer";
      pe.addEventListener("click", () => flip(r.ek));
      drawWire(svg, [P(105, r.y + 70), P(126, r.y + 70), P(126, r.y + 30)], r.en);
      if (show && r.en) {
        const w = drawWire(svg, [g.out, P(300, g.out.y)], conflict ? null : r.d);
        if (conflict) w.setAttribute("stroke", COLORS.error);
      } else {
        const w = drawWire(svg, [g.out, P(300, g.out.y)], null);
        if (show) {
          w.setAttribute("stroke-dasharray", "4 4");
          svgText(svg, 226, g.out.y - 8, "Z (buông dây)", { size: 11, fill: COLORS.text3 });
        }
      }
    }
    // dây BUS
    const bw = drawWire(svg, [P(300, rows[0].y + 20), P(300, rows[1].y + 20)], show && !conflict && bus !== "Z" ? bus : null);
    if (show && conflict) bw.setAttribute("stroke", COLORS.error);
    dot(svg, 300, rows[0].y + 20, COLORS.text3);
    dot(svg, 300, rows[1].y + 20, COLORS.text3);
    drawWire(svg, [P(300, 110), P(350, 110)], show && !conflict && bus !== "Z" ? bus : null);
    const label = !show ? "?" : conflict ? "!" : bus;
    const pb = drawPort(svg, 362, 110, "BUS", label);
    if (!show) pb.setAttribute("fill", COLORS.logicX);
    else if (conflict) pb.setAttribute("fill", COLORS.error);
    else if (bus === "Z") pb.setAttribute("fill", COLORS.logicX);
    svgHost.appendChild(svg);

    if (!show) {
      msg.innerHTML = "Hãy dự đoán BUS (0, 1, Z hay xung đột), rồi bấm “Hiện kết quả”.";
    } else if (conflict) {
      msg.innerHTML = `<div class="alert alert-error" style="margin:0"><strong>XUNG ĐỘT!</strong> Cả hai bộ cùng được phép mà D1 ≠ D2: dây bị kéo lên và xuống cùng lúc, dòng chạy thẳng từ nguồn xuống GND.</div>`;
    } else if (bus === "Z") {
      msg.innerHTML = `Không bộ nào được phép: <strong>BUS = Z</strong>. Không ai lái dây, mức của dây không xác định.`;
    } else {
      const who = st.en1 ? 1 : 2;
      msg.innerHTML = `Chỉ bộ ${who} được phép nên <strong>BUS = D${who} = ${bus}</strong>. Bộ còn lại ở Z.`;
    }
  };
  redraw();
  return root;
}

// ---- 7. Ngõ vào không dùng và phòng ngừa CMOS --------------------------------------------------
function secUnusedInputs() {
  const nand4 = (a, b, c, d) => (a & b & c & d ? 0 : 1);
  const nor3 = (a, b, c) => (a | b | c ? 0 : 1);
  return section(
    "Ngõ vào không dùng và vài lưu ý khi dùng CMOS",
    p(
      "Cổng 4 ngõ vào mà mạch của bạn chỉ cần 2 ngõ: hai ngõ còn lại nối vào đâu? Bỏ trống có vẻ vô hại, nhưng không phải vậy. Ngõ vào để hở như một chiếc ăng-ten nhỏ, bắt nhiễu từ xung quanh.",
    ),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>TTL:</strong> ngõ vào để hở thường hoạt động như mức 1, nhưng rất dễ bị nhiễu làm đổi mức. Không nên để hở." }),
      el("li", { html: "<strong>CMOS:</strong> ngõ vào để hở có điện áp trôi nổi, có thể rơi vào vùng không xác định. Khi đó cả hai transistor của tầng đầu cùng dẫn một phần, IC nóng lên và ngõ ra có thể dao động. <strong>Tuyệt đối không để hở.</strong>" }),
    ]),
    p("Vậy nối vào đâu? Chọn giá trị “trung hòa”, tức giá trị không làm đổi kết quả (bài 16): X · 1 = X và X + 0 = X."),
    el("div", { style: { overflowX: "auto", maxWidth: "100%" } }, [
      plainTable(
        ["Loại cổng", "Nối ngõ vào không dùng", "Vì sao"],
        [
          ["AND, NAND", VCC + " (mức 1), hoặc nối chung với một ngõ vào đang dùng. Với TTL, thường nối " + VCC + " qua điện trở 1 kΩ.", "X · 1 = X: mức 1 không đổi kết quả AND"],
          ["OR, NOR", "GND (mức 0), hoặc nối chung với một ngõ vào đang dùng.", "X + 0 = X: mức 0 không đổi kết quả OR"],
        ],
      ),
    ]),
    exampleCard("Ví dụ 10: NAND 4 ngõ vào chỉ dùng 2 ngõ", {
      given: "Cổng NAND 4 ngõ vào (A, B, C, D), chỉ dùng A và B. Hai cách nối C và D: (i) nối lên mức 1; (ii) nối GND. Cách nào cho Y = " + ov("AB") + "? Thử với A = B = 1.",
      steps: [
        ["(i) C = D = 1: Y = " + ov("A·B·1·1") + " = " + ov("AB") + ".", "Nhân với 1 không đổi kết quả AND, nên cổng hoạt động như NAND 2 ngõ vào."],
        ["Với A = B = 1: Y = " + ov("1·1·1·1") + " = " + ov("1") + " = " + nand4(1, 1, 1, 1) + ".", "Đúng NAND(1, 1) = 0."],
        ["(ii) C = D = 0: Y = " + ov("A·B·0·0") + " = " + ov("0") + " = 1 với mọi A, B.", "Nhân với 0 làm cả tích bằng 0, nên NAND luôn cho 1."],
        ["Với A = B = 1: Y = " + nand4(1, 1, 0, 0) + ", trong khi NAND(1, 1) đúng ra bằng 0.", "Cách nối này làm mạch mất chức năng."],
      ],
      result: "Nối C, D lên mức 1 (hoặc nối chung với A, B) thì Y = " + ov("AB") + "; nối GND thì Y luôn bằng 1.",
      check: "Với A = B = 1, cách (i) cho " + nand4(1, 1, 1, 1) + " (đúng), cách (ii) cho " + nand4(1, 1, 0, 0) + " (sai). Cách để hở cho kết quả không đoán trước được.",
      mistake: "Nối ngõ vào không dùng của NAND xuống GND vì “không dùng thì cho về 0”. Với AND/NAND, 0 là giá trị làm hỏng chức năng.",
    }),
    tryBox(
      "cổng NOR 3 ngõ vào, chỉ dùng A và B. Ngõ vào C nối vào đâu? Vì sao nối lên mức 1 là sai?",
      "Nối C xuống GND (mức 0): Y = " + ov("A + B + 0") + " = " + ov("A + B") + ". Nếu nối C lên 1 thì A + B + 1 = 1, nên Y = " + nor3(0, 0, 1) + " với mọi A, B.",
    ),
    note(
      "Lưu ý khi đối chiếu giáo trình:",
      "Hình 10-24 của giáo trình có chú thích trùng với hình cổng đảo ba trạng thái (“Sơ đồ mạch cổng đảo ba trạng thái”), nhưng nội dung hình lại là cách nối các ngõ vào không dùng. Bài này dùng hình riêng nên bạn không cần đối chiếu hình đó.",
      "warning",
    ),
    el("h3", { text: "CMOS sợ tĩnh điện" }),
    p(
      "Ngõ vào CMOS có lớp cách điện rất mỏng. <strong>Phóng tĩnh điện</strong> (ESD, Electrostatic Discharge: tia lửa nhỏ khi bạn tích điện chạm vào vật dẫn) có thể đâm thủng lớp đó và làm hỏng IC mà bạn không thấy. Thói quen tốt: cầm IC ở phần thân nhựa, không chạm vào chân; đeo vòng tĩnh điện nối đất (hoặc chạm vào vật kim loại nối đất trước); không cắm hay rút IC khi mạch đang có nguồn.",
    ),
    tryBox(
      "bạn vừa đi trên tấm thảm khô, bạn cầm một IC CMOS ở chân để cắm vào mạch đang bật nguồn. Có hai thói quen sai ở đây. Đó là gì?",
      "Một: cầm vào chân IC thay vì thân nhựa (nên chạm vật nối đất trước và cầm ở thân). Hai: cắm IC khi mạch đang có nguồn (phải tắt nguồn trước).",
    ),
    p("<strong>Tóm ý:</strong> không bao giờ để hở ngõ vào CMOS; nối ngõ không dùng vào giá trị trung hòa (1 cho AND/NAND, 0 cho OR/NOR) hoặc nối chung với ngõ đang dùng. Giữ IC CMOS tránh tĩnh điện."),
  );
}

// ---- 8. Kiểm tra nhanh ------------------------------------------------------------------------------
function secQuiz() {
  return quizSection(
    "cmos-gates-open-drain-tristate",
    [
      {
        prompt: "MOSFET kênh p dẫn (công tắc đóng) khi nào?",
        options: [{ label: "G = 5 V (mức 1)" }, { label: "G = 0 V (mức 0)" }, { label: "Luôn luôn dẫn" }, { label: "Khi cực D nối GND" }],
        answer: 1,
        hint: "Kênh p có vòng tròn nhỏ ở chân G, như bong bóng đảo.",
        explanation: "Kênh p ngược với kênh n: nó dẫn khi G = 0 và tắt khi G = 1.",
      },
      {
        prompt: "Trong cổng NAND CMOS 2 ngõ vào, hai transistor kênh n được nối như thế nào?",
        options: [{ label: "Song song" }, { label: "Nối tiếp" }, { label: "Một cái bị bỏ đi" }, { label: "Song song với kênh p" }],
        answer: 1,
        hint: "Y = 0 chỉ khi A = 1 và B = 1.",
        explanation: "Cần cả hai kênh n cùng dẫn mới có đường từ Y xuống GND, nên chúng nối tiếp (nối tiếp là “và”). Hai kênh p thì song song.",
      },
      {
        prompt: "Vì sao không được nối chung hai ngõ ra totem-pole?",
        options: [
          { label: "Vì lúc đó mất mức Z" },
          { label: "Có thể tạo đường dẫn thẳng từ nguồn xuống GND, gây quá dòng" },
          { label: "Vì fan-out bị giảm" },
          { label: "Vì tín hiệu bị trễ" },
        ],
        answer: 1,
        hint: "Một ngõ ra kéo lên, ngõ ra kia kéo xuống.",
        explanation: "Khi một ngõ ra kéo dây lên và ngõ ra kia kéo xuống, hai transistor đang dẫn tạo đường liền từ " + VDD + " xuống GND, dòng rất lớn làm nóng và hỏng IC.",
      },
      {
        prompt: "Bốn cổng NOT ngõ ra để hở, ngõ vào A, B, C, D, nối wired-AND. Biểu thức của dây chung X là?",
        options: [
          { label: "X = ABCD" },
          { label: "X = " + ov("A") + "·" + ov("B") + "·" + ov("C") + "·" + ov("D") },
          { label: "X = " + ov("ABCD") },
          { label: "X = A + B + C + D" },
        ],
        answer: 1,
        hint: "Wired-AND là AND của các <em>ngõ ra</em> của cổng, không phải của ngõ vào.",
        explanation: "Ngõ ra các cổng NOT là " + ov("A") + ", " + ov("B") + ", " + ov("C") + ", " + ov("D") + ". X là AND của chúng: " + ov("A") + ov("B") + ov("C") + ov("D") + " = " + ov("A + B + C + D") + " (De Morgan). Đáp án C là cách đọc nhầm dấu gạch trên.",
      },
      {
        prompt: "Bộ đệm ba trạng thái có EN = 0 (EN tích cực mức cao) và D = 1. Ngõ ra là gì?",
        options: [{ label: "1" }, { label: "0" }, { label: "Z (tổng trở cao)" }, { label: "Không xác định" }],
        answer: 2,
        hint: "EN = 0 nghĩa là không được cho phép.",
        explanation: "Không được cho phép thì cả hai transistor ngõ ra tắt, ngõ ra như bị ngắt khỏi dây: trạng thái Z. Z không phải mức 0.",
      },
    ],
    "Kiểm tra nhanh",
  );
}

// ---- 9. Bài tập ---------------------------------------------------------------------------------------
function secExercises() {
  const ex2 = ledResistor(5, 1.8, 0.3, 0.015);
  const ex3 = pullUpMin(5, 0.4, 0.02, 3, 1.6e-3);
  const mA = (x) => formatSI(x, "A");
  const ohm = (x) => formatSI(x, "Ω");
  const norTable = gateStateTable("NOR", null);
  return section(
    "Bài tập tự luyện",
    p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
    exercise(
      "Bài 1 (dễ): bảng trạng thái cổng NOR CMOS",
      "Lập bảng trạng thái các transistor cho cổng NOR CMOS 2 ngõ vào (2 kênh p nối tiếp, 2 kênh n song song). Chỉ ra hàng nào có Y = 1.",
      ["Kênh p dẫn khi G = 0, kênh n dẫn khi G = 1. Điền ON/OFF cho từng transistor ở từng hàng.", "Hai kênh p nối tiếp: mạng kéo lên chỉ dẫn khi cả hai cùng dẫn."],
      "Bảng dưới đây (Q1, Q2 kênh p nhận A, B; Q3, Q4 kênh n nhận A, B):<div style='overflow-x:auto;margin-top:6px'>" + norTable.outerHTML + "</div>Chỉ hàng A = B = 0 có Y = 1: hai kênh p cùng dẫn, hai kênh n cùng tắt.",
    ),
    exercise(
      "Bài 2 (vừa): LED với cổng NAND để hở",
      "Cổng NAND ngõ ra để hở thúc một LED nối lên " + VCC + " = 5 V. LED sụt áp 1,8 V, dòng 15 mA, " + "V<sub>OL</sub> = 0,3 V" + ". Tính " + RL + ". LED sáng khi nào?",
      ["Điện áp rơi trên " + RL + " = nguồn − điện áp LED − V<sub>OL</sub>.", "Đổi 15 mA thành 0,015 A rồi chia."],
      "(5 − 1,8 − 0,3) / 15 mA = 2,9 V / 15 mA ≈ <strong>" + ohm(ex2) + "</strong>. LED sáng khi ngõ ra NAND = 0, tức là khi A = B = 1 (lúc đó transistor ngõ ra dẫn, tạo đường xuống GND).",
    ),
    exercise(
      "Bài 3 (vừa – khó): điện trở kéo lên cho wired-AND",
      "Wired-AND gồm 2 cổng AND ngõ ra để hở (mỗi cổng " + IOL + " = 20 mA, " + VOL + " = 0,4 V; xét trường hợp xấu nhất, chỉ một cổng kéo xuống) thúc 3 ngõ vào TTL chuẩn (" + IIL + " = 1,6 mA mỗi ngõ), " + VCC + " = 5 V. Tính " + RP + " nhỏ nhất.",
      ["Trường hợp xấu nhất: chỉ một cổng nhận toàn bộ dòng. Dùng " + IOL + " của <em>một</em> cổng.", "Dòng tải = 3 × 1,6 mA. Dòng cho " + RP + " = 20 mA − dòng tải.", "Điện áp trên " + RP + " = 5 V − 0,4 V."],
      "Dòng tải = 3 × 1,6 = " + mA(ex3.iLoad) + ". Dòng cho " + RP + " = 20 − 4,8 = " + mA(ex3.iRp) + ". " + RP + " = 4,6 V / " + mA(ex3.iRp) + " ≈ <strong>" + ohm(ex3.ohms) + "</strong>.",
    ),
    exercise(
      "Bài 4 (vận dụng): ba thiết bị trên một bus",
      "Ba bộ đệm ba trạng thái (EN tích cực mức cao) cùng nối vào dây BUS với (EN1, EN2, EN3) = (0, 1, 0) và (D1, D2, D3) = (1, 0, 1). BUS bằng gì? Nếu đặt thêm EN3 = 1 thì sao?",
      ["Bộ nào có EN = 1 mới lái dây; các bộ khác ở Z."],
      "Chỉ bộ 2 được phép, nó lái theo D2 = 0 nên BUS = 0 (D1, D3 không ảnh hưởng vì bộ 1 và 3 ở Z). Nếu thêm EN3 = 1: bộ 2 lái 0, bộ 3 lái D3 = 1 nên hai bộ xung đột: cấm.",
    ),
    exercise(
      "Bài 5 (giải thích bằng lời): ngõ vào không dùng",
      "Vì sao với cổng NAND 4 ngõ vào chỉ dùng 2 ngõ, hai ngõ còn lại nên nối lên " + VCC + " (hoặc nối chung với ngõ đang dùng) mà không nối GND? Nếu là cổng NOR thì sao? Vì sao không được để hở?",
      ["Nếu một ngõ vào của NAND bằng 0 thì ngõ ra luôn bằng mấy?", "Với AND, giá trị nào “không làm thay đổi” kết quả: 0 hay 1? Với OR thì sao?"],
      "Một ngõ vào của NAND bằng 0 ép ngõ ra luôn bằng 1, mạch mất chức năng. Nối lên 1 thì X·1 = X, cổng hoạt động như NAND 2 ngõ vào. Với NOR, một ngõ vào bằng 1 ép ngõ ra luôn bằng 0, nên ngõ không dùng phải nối GND (X + 0 = X). Không được để hở vì ngõ vào TTL dễ nhiễm nhiễu, còn ngõ vào CMOS có điện áp trôi nổi, có thể rơi vào vùng không xác định và làm IC nóng.",
    ),
  );
}

// ---- 10. Tóm tắt --------------------------------------------------------------------------------------
function secSummary() {
  return section(
    "Tóm tắt",
    summary(null, [
      "MOSFET là công tắc: <strong>kênh n dẫn khi G = 1, kênh p dẫn khi G = 0</strong>. Cổng CMOS gồm mạng p kéo lên và mạng n kéo xuống, luôn đúng một mạng dẫn. NAND: p song song, n nối tiếp; NOR: p nối tiếp, n song song.",
      "Không được nối chung ngõ ra totem-pole: một bên kéo lên, một bên kéo xuống tạo đường chập từ nguồn xuống GND.",
      "Ngõ ra <strong>để hở</strong> chỉ kéo xuống hoặc thả. Cần điện trở kéo lên để có mức 1. Nối chung nhiều ngõ ra để hở được <strong>wired-AND</strong>: dây = AND của các ngõ ra. " + RP + "(min) = (" + VCC + " − " + VOL + ") / (" + IOL + " − n · " + IIL + "), tính với một cổng gánh hết dòng. Ví dụ thực tế: đèn báo LED nối từ nguồn qua " + RL + " tới ngõ ra để hở, sáng khi ngõ ra = 0.",
      "Ngõ ra <strong>ba trạng thái</strong> có thêm Z (buông dây, không phải mức 0). Trên bus, mỗi lúc chỉ một bộ được phép.",
      "Không để hở ngõ vào CMOS. Ngõ không dùng nối vào giá trị trung hòa: 1 cho AND/NAND, 0 cho OR/NOR. Giữ IC CMOS tránh tĩnh điện.",
    ]),
    p(
      "<strong>Bài tiếp theo (tùy chọn):</strong> ta đã biết cổng logic có trễ truyền và có ngưỡng điện áp. Phần sau của mở rộng điện tử tận dụng chính hai đặc tính đó, cộng thêm điện trở và tụ điện, để tạo ra xung và các mạch định thời, dao động.",
    ),
  );
}

// ============================================================================================
// Helper cục bộ (chỉ dùng trong bài này)
// ============================================================================================

function svgEl(tag, attrs = {}, parent) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

function svgText(parent, x, y, str, { size = 12, anchor = "middle", fill = COLORS.text2, weight = "400" } = {}) {
  const t = svgEl(
    "text",
    { x, y, "font-size": size, "font-family": "Inter, sans-serif", "font-weight": weight, fill, "text-anchor": anchor },
    parent,
  );
  t.textContent = String(str);
  t.style.pointerEvents = "none";
  return t;
}

function dot(svg, x, y, color = COLORS.text) {
  return svgEl("circle", { cx: x, cy: y, r: 3.5, fill: color }, svg);
}

function makeSvg(w, h) {
  const s = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, width: "100%", role: "img" });
  s.style.maxWidth = `${w}px`;
  s.style.height = "auto";
  s.style.display = "block";
  s.style.margin = "0 auto";
  return s;
}

// Màu ô bảng: ON/OFF và 0/1.
function cellBg(c) {
  if (c === "ON") return COLORS.successBg;
  if (c === "OFF") return COLORS.surface2;
  if (c === "Z") return COLORS.logicXBg;
  if (c === 1) return COLORS.logic1Bg;
  if (c === 0) return COLORS.logic0Bg;
  return null;
}

// Bảng đơn giản. rows: mảng ô (HTML hoặc số) hoặc { cells, hl }.
function plainTable(headers, rows) {
  return el("table", { class: "tbl tbl-bordered", style: { width: "auto", minWidth: "260px" } }, [
    el("thead", {}, [el("tr", {}, headers.map((h) => el("th", { html: h, style: { textAlign: "center" } })))]),
    el(
      "tbody",
      {},
      rows.map((r) => {
        const cells = Array.isArray(r) ? r : r.cells;
        const hl = !Array.isArray(r) && r.hl;
        return el(
          "tr",
          {},
          cells.map((c) =>
            el("td", {
              html: String(c),
              style: {
                textAlign: "center",
                background: cellBg(c) || (hl ? COLORS.butter : null),
                fontWeight: hl ? "700" : "400",
                outline: hl ? `2px solid ${COLORS.butterDeep}` : null,
                outlineOffset: "-2px",
              },
            }),
          ),
        );
      }),
    ),
  ]);
}

// Bảng trạng thái transistor của cổng CMOS (tính bằng cmosGate). hl = { a, b } để tô hàng hiện tại.
function gateStateTable(type, hl) {
  const unary = type === "NOT";
  const combos = unary ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
  const head = unary ? ["A", "Q1 (p)", "Q2 (n)", "Y"] : ["A", "B", "Q1 (p, A)", "Q2 (p, B)", "Q3 (n, A)", "Q4 (n, B)", "Y"];
  const rows = combos.map((c) => {
    const g = cmosGate(type, c[0], c[1]);
    return {
      cells: [...c, ...g.transistors.map((t) => (t.on ? "ON" : "OFF")), g.y],
      hl: !!hl && hl.a === c[0] && (unary || hl.b === c[1]),
    };
  });
  return plainTable(head, rows);
}

// Thẻ ví dụ: đề -> các bước (hành động + vì sao hợp lệ) -> kết quả/kiểm tra ẩn trong <details>.
function exampleCard(title, { given, steps, result, check, mistake }) {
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
  ]);
}

// Hộp "Tự thử": câu hỏi hiện, đáp án ẩn cho tới khi học viên dự đoán xong.
function tryBox(question, answer) {
  return el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
    el("div", { html: "<strong>Tự thử:</strong> " + question }),
    el("details", { style: { marginTop: "6px" } }, [
      el("summary", { text: "Dự đoán xong rồi mới bấm để xem đáp án", class: "small", style: { cursor: "pointer", color: COLORS.text2 } }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: answer }),
    ]),
  ]);
}

function note(label, html, kind = "info") {
  return el("div", { class: `alert alert-${kind}`, style: { marginTop: "10px" } }, [
    el("strong", { text: label + " " }),
    el("span", { html }),
  ]);
}

// Nút bật/tắt một bit: cam = 1, xanh = 0 (cùng màu với dây trong hình).
function bitButton(name, v, onToggle) {
  return el("button", {
    class: "btn btn-sm " + (v ? "btn-peach" : "btn-sky"),
    text: `${name} = ${v}`,
    title: "Bấm để đổi",
    onclick: onToggle,
  });
}

// Thanh "chế độ dự đoán": khi bật, kết quả bị che cho tới khi bấm "Hiện kết quả".
function predictBar(host, st, redraw) {
  clear(host);
  const label = el("label", { class: "small", style: { cursor: "pointer" } }, [
    el("input", {
      type: "checkbox",
      checked: !!st.predict,
      onchange: (e) => {
        st.predict = e.target.checked;
        st.revealed = false;
        redraw();
      },
    }),
    " Chế độ dự đoán (che kết quả cho tới khi tôi bấm “Hiện kết quả”)",
  ]);
  host.appendChild(label);
  if (st.predict && !st.revealed) {
    host.appendChild(
      el("button", {
        class: "btn btn-sm btn-primary",
        text: "Hiện kết quả",
        style: { marginLeft: "10px" },
        onclick: () => {
          st.revealed = true;
          redraw();
        },
      }),
    );
  }
}
