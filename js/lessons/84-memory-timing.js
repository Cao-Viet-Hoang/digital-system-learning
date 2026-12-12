// Lesson 84: Chu kỳ đọc/ghi và giản đồ thời gian SRAM (C12-L5).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { timingDiagram } from "../utils/waveform.js";
import { COLORS } from "../utils/colors.js";

export default {
  id: "memory-timing",
  order: 84,
  title: "Chu kỳ đọc/ghi và giản đồ thời gian SRAM",
  subtitle: "Dữ liệu không xuất hiện ngay: mỗi tín hiệu cần một khoảng thời gian tối thiểu.",
  objective:
    "Đọc giản đồ thời gian của chu kỳ đọc và chu kỳ ghi SRAM không đồng bộ; nêu ý nghĩa của t_RC, t_AQ, t_EQ, t_GQ, t_WC, t_s(A), t_WD, t_h(D); tính thời điểm dữ liệu hợp lệ khi biết các mốc tín hiệu; tính số lần đọc tối đa mỗi giây từ chu kỳ đọc.",
  render,
};

// ---------------------------------------------------------------------------
// Data of the lesson. Every number printed below comes from these functions,
// so text, diagrams and widgets cannot disagree.
// The chip parameters (70 / 70 / 35 ns) are ASSUMED values chosen for teaching.
// ---------------------------------------------------------------------------
const CHIP = { tRC: 70, tAQ: 70, tEQ: 70, tGQ: 35 };
const WR = { tWD: 30, tHD: 0, weLow: 20, weHigh: 70 }; // write-cycle numbers of the widget and VD4

const T = (s) => `t<sub>${s}</sub>`;
const CSn = ov("CS");
const WEn = ov("WE");
const OEn = ov("OE");

// Read cycle: address valid at t = 0, CS falls at cs, OE falls at oe (ns).
function readCalc(cs, oe, chip = CHIP) {
  const a = 0 + chip.tAQ;
  const c = cs + chip.tEQ;
  const g = oe + chip.tGQ;
  const dv = Math.max(a, c, g);
  const who = [];
  if (a === dv) who.push("addr");
  if (c === dv) who.push("cs");
  if (g === dv) who.push("oe");
  return { a, c, g, dv, who };
}
const WHO_TEXT = {
  addr: "thời gian truy xuất địa chỉ " + T("AQ"),
  cs: "tín hiệu " + CSn + " (" + T("EQ") + ")",
  oe: "tín hiệu " + OEn + " (" + T("GQ") + ")",
};
const whoText = (who) => who.map((w) => WHO_TEXT[w]).join(" và ");

// Write cycle: data is OK when it is stable at least tWD before WE rises.
function writeCalc(ds, w = WR) {
  const latest = w.weHigh - w.tWD; // data must be valid from here at the latest
  const holdUntil = w.weHigh + w.tHD;
  return { latest, holdUntil, ok: ds <= latest };
}

const fmt1 = (x) => x.toFixed(1).replace(".", ",");
const RATE = 1000 / CHIP.tRC; // million reads per second (1e9 / ns / 1e6)
const RATE50 = 1000 / 50;

// --- Diagram builders (waveform.js, mode "continuous") -----------------------
const COL_DECIDE = COLORS.roseDeep;
const COL_OTHER = COLORS.skyDeep;

function readDiagram(cs, oe, { chip = CHIP, duration = 160, width = 700 } = {}) {
  const r = readCalc(cs, oe, chip);
  const end = Math.max(chip.tRC, r.dv) + 10;
  const pick = (k) => (r.who.includes(k) ? COL_DECIDE : COL_OTHER);
  return timingDiagram({
    mode: "continuous",
    duration,
    width,
    nameWidth: 78,
    axis: { step: 10, unit: "ns" },
    signals: [
      { name: "Địa chỉ", kind: "bus", segments: [{ t0: 0, t1: end, label: "Địa chỉ hợp lệ", valid: true }, { t0: end, t1: duration, valid: false }] },
      { name: CSn, kind: "bit", points: [[0, 1], [cs, 0], [end, 1]] },
      { name: OEn, kind: "bit", points: [[0, 1], [oe, 0], [end, 1]] },
      {
        name: "Dữ liệu ra",
        kind: "bus",
        segments: [
          { t0: 0, t1: r.dv, valid: false },
          { t0: r.dv, t1: end, label: "Dữ liệu hợp lệ", valid: true },
          { t0: end, t1: duration, valid: "z" },
        ],
      },
    ],
    intervals: [
      { t0: 0, t1: r.a, row: 3, from: 0, label: T("AQ"), color: pick("addr") },
      { t0: cs, t1: r.c, row: 3, from: 1, label: T("EQ"), color: pick("cs") },
      { t0: oe, t1: r.g, row: 3, from: 2, label: T("GQ"), color: pick("oe") },
    ],
  });
}

function writeDiagram(ds, w = WR, { duration = 100, width = 700 } = {}) {
  const c = writeCalc(ds, w);
  const endData = w.weHigh + w.tHD + 10;
  return timingDiagram({
    mode: "continuous",
    duration,
    width,
    nameWidth: 78,
    axis: { step: 10, unit: "ns" },
    signals: [
      { name: "Địa chỉ", kind: "bus", segments: [{ t0: 0, t1: endData + 10, label: "Địa chỉ hợp lệ", valid: true }, { t0: endData + 10, t1: duration, valid: false }] },
      { name: CSn, kind: "bit", points: [[0, 0], [endData + 10, 1]] },
      { name: WEn, kind: "bit", points: [[0, 1], [w.weLow, 0], [w.weHigh, 1]] },
      {
        name: "Dữ liệu vào",
        kind: "bus",
        segments: [
          { t0: 0, t1: ds, valid: false },
          { t0: ds, t1: endData, label: "Dữ liệu hợp lệ", valid: true },
          { t0: endData, t1: duration, valid: false },
        ],
      },
    ],
    timeLabels: [
      { t: w.weLow, text: WEn + " xuống" },
      { t: w.weHigh, text: WEn + " lên: chốt dữ liệu" },
    ],
    intervals: [{ t0: c.latest, t1: w.weHigh, row: 3, from: 2, label: T("WD"), color: c.ok ? COL_OTHER : COL_DECIDE }],
  });
}

// ---------------------------------------------------------------------------
function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Đọc</strong> giản đồ thời gian của chu kỳ đọc và chu kỳ ghi: bus hình lục giác, mức 0/1, mức Z." }),
        el("li", { html: "<strong>Nêu</strong> ý nghĩa của " + [T("RC"), T("AQ"), T("EQ"), T("GQ"), T("WC"), T("s") + "(A)", T("WD"), T("h") + "(D)"].join(", ") + "." }),
        el("li", { html: "<strong>Tính</strong> thời điểm dữ liệu đọc ra hợp lệ khi biết lúc địa chỉ, " + CSn + ", " + OEn + " có hiệu lực." }),
        el("li", { html: "<strong>Kiểm tra</strong> một chu kỳ ghi có đủ thời gian thiết lập và giữ dữ liệu hay không." }),
        el("li", { html: "<strong>Tính</strong> số lần đọc tối đa mỗi giây từ chu kỳ đọc." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại bài trước: chip SRAM không đồng bộ có chân " + CSn + ", " + WEn + ", " + OEn + " (tích cực mức thấp), đường I/O ba trạng thái 0, 1, Z, và bảng chế độ đọc/ghi. Ta cũng dùng lại ý “cạnh lên” của tín hiệu từ bài về cạnh xung clock.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: gọi món ở quán",
      p("Bạn vào quán và gọi món. Món chỉ được mang ra khi <strong>cả ba điều kiện</strong> đã xong:"),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "Bạn đã <strong>nói tên món</strong> đủ lâu để bếp hiểu." }),
        el("li", { html: "Bếp đã <strong>được báo</strong> (có phiếu gọi món)." }),
        el("li", { html: "Người phục vụ đã được <strong>phép mang ra</strong>." }),
      ]),
      p("Mỗi việc có thời gian chờ riêng. Món ra vào lúc <strong>điều kiện chậm nhất</strong> hoàn thành, không phải lúc điều kiện đầu tiên xong, và cũng không phải tổng của cả ba thời gian chờ."),
      p("SRAM làm việc y như vậy. Bạn đặt <strong>địa chỉ</strong> (nói tên món), hạ " + CSn + " (báo bếp), hạ " + OEn + " (cho phép mang ra). Mỗi tín hiệu có một độ trễ riêng bên trong chip. Dữ liệu chỉ đúng khi cả ba độ trễ đã trôi qua."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Chỗ ví von khác thực tế: " }),
        el("span", { html: "ba việc ở quán có thể làm tuần tự, còn trong chip, ba độ trễ <strong>chạy song song</strong> kể từ lúc mỗi tín hiệu có hiệu lực. Vì vậy ta lấy <em>giá trị lớn nhất</em> (max), không cộng dồn." }),
      ]),
      p("<strong>Tóm ý:</strong> dữ liệu xuất hiện sau một khoảng trễ; khoảng trễ đó do tín hiệu đến muộn nhất quyết định."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  const rd1 = readCalc(10, 30);
  const rd2 = readCalc(5, 60);
  const wr4 = writeCalc(50);
  const wrOk = writeCalc(40);
  container.appendChild(
    section(
      "Khái niệm cốt lõi: giản đồ thời gian, chu kỳ đọc, chu kỳ ghi",

      // --- 3a. Giản đồ thời gian ---
      el("h3", { text: "A. Cách đọc một giản đồ thời gian" }),
      p("<strong>Giản đồ thời gian</strong> (timing diagram) là hình vẽ cho thấy các tín hiệu thay đổi <em>lúc nào</em>. Trục ngang là thời gian (ở đây tính bằng <strong>ns</strong>, nano giây = một phần tỉ giây). Mỗi hàng là một tín hiệu. Bài này có bốn kiểu nét vẽ:"),
      tableCard(
        ["Hình vẽ", "Nghĩa", "Dùng cho"],
        [
          ["Đường mức cao hoặc mức thấp, đổi mức bằng nét đứng", "Tín hiệu là 1 hay 0 tại mỗi thời điểm", "Tín hiệu đơn: " + CSn + ", " + WEn + ", " + OEn],
          ["<strong>Hình lục giác</strong> có chữ bên trong", "Nhóm dây (bus) đang có giá trị <strong>hợp lệ</strong>, ổn định, dùng được. Không cần biết giá trị cụ thể là gì", "Bus địa chỉ, bus dữ liệu"],
          ["<strong>Vùng gạch chéo</strong>", "Giá trị <strong>chưa hợp lệ</strong>: đang đổi hoặc chưa ổn định. Không được dùng", "Bus địa chỉ, bus dữ liệu"],
          ["<strong>Một đường nằm giữa</strong>", "Tổng trở cao Z: chip không lái bus", "Đường dữ liệu khi chip không xuất"],
        ],
      ),
      p("Một <strong>bus</strong> có nhiều dây, mỗi dây 0 hoặc 1 độc lập, nên người ta không vẽ từng dây. Hình lục giác chỉ nói: “lúc này cả nhóm dây đã ổn định”. Hai đầu nhọn của lục giác là lúc nhóm dây bắt đầu hoặc ngừng ổn định."),
      p("Hình dưới là một chu kỳ đọc đã được vẽ sẵn. Chưa cần hiểu các mũi tên; chỉ tập đọc các ký hiệu."),
      diagramBox(readDiagram(10, 30)),
      exampleCard("Ví dụ 1: đọc các ký hiệu trên hình", {
        given: "Dựa vào hình chu kỳ đọc ở trên, trả lời: bus nào hợp lệ từ lúc nào, tín hiệu nào đổi mức lúc nào?",
        steps: [
          ["Hàng “Địa chỉ”: hình lục giác “Địa chỉ hợp lệ” bắt đầu tại 0 ns. Vậy địa chỉ ổn định từ 0 ns.", "Lục giác nghĩa là nhóm dây địa chỉ không còn đổi."],
          ["Hàng " + CSn + ": đang ở mức 1, xuống mức 0 tại 10 ns.", "Nét đứng là lúc tín hiệu đổi mức; mức thấp là mức tích cực của " + CSn + ", tức chip được chọn."],
          ["Hàng " + OEn + ": xuống mức 0 tại 30 ns.", "Cùng cách đọc như " + CSn + ". Từ lúc này chip được phép đưa dữ liệu ra."],
          ["Hàng “Dữ liệu ra”: gạch chéo cho tới " + rd1.dv + " ns, sau đó mới thành lục giác “Dữ liệu hợp lệ”.", "Vùng gạch chéo là lúc dữ liệu chưa dùng được; chỉ khi thành lục giác ta mới được lấy dữ liệu."],
        ],
        result: "Địa chỉ hợp lệ từ 0 ns; " + CSn + " xuống lúc 10 ns; " + OEn + " xuống lúc 30 ns; dữ liệu đọc ra chỉ hợp lệ từ " + rd1.dv + " ns.",
        check: "Con số " + rd1.dv + " ns đọc thẳng từ chỗ lục giác dữ liệu bắt đầu trên trục thời gian. Mục B sẽ cho cách tính ra đúng con số này.",
        mistake: "Đọc vùng gạch chéo như “giá trị 0”. Gạch chéo là “chưa biết”, không phải mức 0.",
      }),
      tryCard("Trong hình trên, tại 50 ns bạn lấy dữ liệu từ bus dữ liệu ra được không?", "Không. Lúc 50 ns hàng dữ liệu còn gạch chéo (dữ liệu chỉ hợp lệ từ " + rd1.dv + " ns), nên giá trị lấy ra có thể sai."),
      p("<strong>Tóm ý:</strong> lục giác = hợp lệ; gạch chéo = chưa dùng được; đường giữa = Z; vị trí trên trục ngang = thời điểm."),

      // --- 3b. Chu kỳ đọc ---
      el("h3", { text: "B. Chu kỳ đọc: dữ liệu hợp lệ sau bao lâu?" }),
      p("<strong>Chu kỳ đọc</strong> (read cycle) là một lần đọc trọn vẹn: đặt địa chỉ, hạ " + CSn + ", hạ " + OEn + " (đúng như bảng chế độ “Đọc” ở bài trước), chờ dữ liệu, rồi lấy dữ liệu. Nhà sản xuất ghi trong tài liệu chip bốn con số thời gian:"),
      tableCard(
        ["Ký hiệu", "Tên", "Đo từ lúc nào đến lúc dữ liệu hợp lệ"],
        [
          [T("RC"), "Thời gian chu kỳ đọc (read cycle time)", "<strong>Độ dài tối thiểu của cả chu kỳ</strong>: địa chỉ phải giữ hợp lệ ít nhất ngần này"],
          [T("AQ"), "Thời gian truy xuất địa chỉ (address access time)", "từ lúc <strong>địa chỉ</strong> hợp lệ"],
          [T("EQ"), "Thời gian truy xuất chọn chip", "từ lúc " + CSn + " <strong>xuống mức thấp</strong>"],
          [T("GQ"), "Thời gian truy xuất cho phép xuất", "từ lúc " + OEn + " <strong>xuống mức thấp</strong>"],
        ],
      ),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Giả định của bài: " }),
        el("span", { html: "các con số " + T("RC") + " = " + CHIP.tRC + " ns, " + T("AQ") + " = " + CHIP.tAQ + " ns, " + T("EQ") + " = " + CHIP.tEQ + " ns, " + T("GQ") + " = " + CHIP.tGQ + " ns là <strong>giá trị tự đặt để học</strong>, không phải của một chip cụ thể. Chip thật có số khác; hãy luôn tra tài liệu chip." }),
      ]),
      p("Tại sao có <em>ba</em> thời gian truy xuất? Vì dữ liệu ra cần ba điều kiện cùng lúc, giống ba điều kiện ở quán: địa chỉ phải lan qua bộ giải mã hàng/cột và mạch đọc (" + T("AQ") + "); chip phải được chọn và bật mạch bên trong (" + T("EQ") + "); bộ đệm ba trạng thái ở ngõ ra phải được mở (" + T("GQ") + "). Mỗi điều kiện chạy đồng hồ riêng từ lúc nó có hiệu lực."),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", margin: "10px 0" } }, [
        el("strong", { text: "Quy tắc: " }),
        el("span", { html: "dữ liệu hợp lệ tại thời điểm <strong>= max( t<sub>địa chỉ</sub> + " + T("AQ") + " ; t<sub>" + CSn + "</sub> + " + T("EQ") + " ; t<sub>" + OEn + "</sub> + " + T("GQ") + " )</strong>. Ở đây t<sub>địa chỉ</sub> là lúc địa chỉ hợp lệ, t<sub>" + CSn + "</sub> là lúc " + CSn + " xuống thấp, t<sub>" + OEn + "</sub> là lúc " + OEn + " xuống thấp; max là lấy số lớn nhất." }),
      ]),
      p("Lấy <em>max</em> vì dữ liệu chỉ đúng khi <strong>cả ba</strong> điều kiện đã xong; điều kiện xong muộn nhất là cái ta phải chờ."),
      exampleCard("Ví dụ 2: " + CSn + " là tín hiệu chậm nhất", {
        given: "Chip có " + T("AQ") + " = " + CHIP.tAQ + ", " + T("EQ") + " = " + CHIP.tEQ + ", " + T("GQ") + " = " + CHIP.tGQ + " ns. Địa chỉ hợp lệ tại 0 ns, " + CSn + " xuống tại 10 ns, " + OEn + " xuống tại 30 ns. Khi nào dữ liệu hợp lệ?",
        steps: [
          ["Mốc theo địa chỉ: 0 + " + CHIP.tAQ + " = <strong>" + rd1.a + " ns</strong>.", "" + T("AQ") + " tính từ lúc địa chỉ hợp lệ (0 ns)."],
          ["Mốc theo " + CSn + ": 10 + " + CHIP.tEQ + " = <strong>" + rd1.c + " ns</strong>.", T("EQ") + " tính từ lúc " + CSn + " xuống (10 ns)."],
          ["Mốc theo " + OEn + ": 30 + " + CHIP.tGQ + " = <strong>" + rd1.g + " ns</strong>.", T("GQ") + " tính từ lúc " + OEn + " xuống (30 ns)."],
          ["Lấy lớn nhất của ba mốc: max(" + rd1.a + "; " + rd1.c + "; " + rd1.g + ") = <strong>" + rd1.dv + " ns</strong>.", "Phải chờ đủ cả ba điều kiện; mốc muộn nhất là mốc cuối cùng được thỏa."],
        ],
        result: "Dữ liệu hợp lệ tại " + rd1.dv + " ns. Tín hiệu quyết định là " + whoText(rd1.who) + ".",
        check: "Tại " + rd1.dv + " ns cả ba mốc (" + rd1.a + ", " + rd1.c + ", " + rd1.g + ") đều đã qua; tại " + (rd1.dv - 1) + " ns thì mốc " + CSn + " chưa tới. Khớp với hình ở Ví dụ 1.",
        mistake: "Cộng dồn: " + rd1.a + " + " + rd1.c + " + " + rd1.g + " = " + (rd1.a + rd1.c + rd1.g) + " ns. Sai, vì ba độ trễ chạy song song, không nối đuôi nhau.",
      }),
      exampleCard("Ví dụ 3: " + OEn + " hạ muộn làm chậm cả lần đọc", {
        given: "Cùng chip. Địa chỉ tại 0 ns, " + CSn + " xuống tại 5 ns, " + OEn + " xuống muộn, tại 60 ns.",
        steps: [
          ["Mốc địa chỉ: 0 + " + CHIP.tAQ + " = <strong>" + rd2.a + "</strong> ns.", "Cùng công thức như Ví dụ 2."],
          ["Mốc " + CSn + ": 5 + " + CHIP.tEQ + " = <strong>" + rd2.c + "</strong> ns.", "Tính từ lúc " + CSn + " xuống (5 ns)."],
          ["Mốc " + OEn + ": 60 + " + CHIP.tGQ + " = <strong>" + rd2.g + "</strong> ns.", "Tính từ lúc " + OEn + " xuống (60 ns)."],
          ["max(" + rd2.a + "; " + rd2.c + "; " + rd2.g + ") = <strong>" + rd2.dv + " ns</strong>.", "Mốc " + OEn + " muộn nhất nên nó quyết định."],
        ],
        result: "Dữ liệu hợp lệ tại " + rd2.dv + " ns, do " + whoText(rd2.who) + " quyết định.",
        check: "Nếu hạ " + OEn + " sớm hơn (ví dụ 30 ns, như Ví dụ 2) thì kết quả chỉ còn " + readCalc(5, 30).dv + " ns. Vậy hạ " + OEn + " trễ " + (60 - 30) + " ns làm dữ liệu chậm thêm " + (rd2.dv - readCalc(5, 30).dv) + " ns.",
        mistake: "Nghĩ rằng chip có " + T("AQ") + " = " + CHIP.tAQ + " ns thì luôn đọc xong sau " + CHIP.tAQ + " ns. Đó chỉ là trường hợp các tín hiệu khác đã sẵn sàng sớm.",
      }),
      tryCard("Địa chỉ 0 ns, " + CSn + " xuống 0 ns, " + OEn + " xuống 50 ns. Dữ liệu hợp lệ lúc nào, tín hiệu nào quyết định?", "Ba mốc: " + readCalc(0, 50).a + "; " + readCalc(0, 50).c + "; " + readCalc(0, 50).g + ". Max = <strong>" + readCalc(0, 50).dv + " ns</strong>, do " + OEn + " quyết định."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
        el("span", { html: "đoạn văn của giáo trình đôi khi dùng ký hiệu " + T("RC") + " cho thời gian truy xuất theo " + CSn + ", trong khi hình vẽ ghi " + T("EQ") + ". Bài này dùng <strong>" + T("EQ") + "</strong> cho thời gian truy xuất theo " + CSn + ", còn " + T("RC") + " chỉ dành cho <em>độ dài cả chu kỳ đọc</em>. Nếu gặp hai cách viết, hãy nhìn xem con số đo từ tín hiệu nào." }),
      ]),
      p("<strong>Tóm ý:</strong> mỗi tín hiệu có đồng hồ riêng; dữ liệu hợp lệ lúc <strong>tín hiệu đến muộn nhất cộng thời gian truy xuất tương ứng</strong>; không cộng dồn."),

      // --- 3c. t_RC và tốc độ đọc ---
      el("h3", { text: "C. Độ dài chu kỳ đọc " + T("RC") + " và số lần đọc mỗi giây" }),
      p("" + T("AQ") + " cho biết <em>bao lâu thì có dữ liệu</em>. " + T("RC") + " cho biết <em>bao lâu thì được bắt đầu lần đọc kế tiếp</em>. Hai con số khác ý nghĩa, dù ở chip chúng ta chọn đang bằng nhau. Trong một giây ta xếp được tối đa:"),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", margin: "10px 0" } }, [
        el("strong", { text: "Quy tắc: " }),
        el("span", { html: "số lần đọc tối đa mỗi giây ≈ <strong>1 / " + T("RC") + "</strong>. Với " + T("RC") + " tính bằng ns, kết quả tính bằng <em>triệu lần/giây</em> là 1000 / " + T("RC") + "." }),
      ]),
      exampleCard("Ví dụ 4: tốc độ đọc tối đa", {
        given: "Chip có " + T("RC") + " = " + CHIP.tRC + " ns. Tối đa bao nhiêu lần đọc mỗi giây?",
        steps: [
          ["Đổi sang giây: " + CHIP.tRC + " ns = " + CHIP.tRC + " × 10<sup>−9</sup> s.", "1 ns bằng một phần tỉ giây."],
          ["Số lần = 1 / (" + CHIP.tRC + " × 10<sup>−9</sup>) = 10<sup>9</sup> / " + CHIP.tRC + " lần mỗi giây.", "Mỗi lần đọc chiếm đúng " + T("RC") + ", các lần nối tiếp nhau không chồng lên nhau."],
          ["10<sup>9</sup> / " + CHIP.tRC + " ≈ " + fmt1(RATE) + " × 10<sup>6</sup>.", "Chia ra ≈ 14 285 714 lần; làm tròn thành " + fmt1(RATE) + " triệu."],
        ],
        result: "Khoảng " + fmt1(RATE) + " triệu lần đọc mỗi giây.",
        check: "Nhân ngược: " + fmt1(RATE) + " × 10<sup>6</sup> lần × " + CHIP.tRC + " × 10<sup>−9</sup> s ≈ " + fmt1(RATE * CHIP.tRC / 1000) + " s. Số này xấp xỉ 1 giây, đúng.",
        mistake: "Dùng " + T("AQ") + " thay cho " + T("RC") + ". Ở chip này hai số bằng nhau nên không lộ ra sai, nhưng ở chip khác chúng có thể khác.",
      }),
      tryCard("Chip có " + T("RC") + " = 50 ns đọc tối đa bao nhiêu lần mỗi giây?", "1000 / 50 = <strong>" + RATE50 + " triệu</strong> lần mỗi giây."),
      p("<strong>Tóm ý:</strong> " + T("RC") + " là độ dài tối thiểu của một chu kỳ đọc; đọc nhanh nhất ≈ 1 / " + T("RC") + " lần mỗi giây."),

      // --- 3d. Chu kỳ ghi ---
      el("h3", { text: "D. Chu kỳ ghi: dữ liệu được chốt ở cạnh lên của " + WEn }),
      p("Trong <strong>chu kỳ ghi</strong> (write cycle), ta hạ " + CSn + " và " + WEn + " (bảng chế độ “Ghi”), đặt địa chỉ và dữ liệu rồi nâng " + WEn + " lên lại. Chip <strong>chốt</strong> (lưu) dữ liệu vào ô nhớ tại <strong>cạnh lên của " + WEn + "</strong>, không phải lúc " + WEn + " xuống. Lý do: trong lúc " + WEn + " đang ở mức thấp, dữ liệu trên bus có thể còn đang đổi; chỉ giá trị đang có <em>ngay lúc " + WEn + " lên</em> mới là giá trị cuối cùng được giữ lại."),
      tableCard(
        ["Ký hiệu", "Tên", "Yêu cầu"],
        [
          [T("WC"), "Thời gian chu kỳ ghi (write cycle time)", "Độ dài tối thiểu của cả chu kỳ ghi"],
          [T("s") + "(A)", "Thời gian thiết lập địa chỉ (address setup)", "Địa chỉ phải hợp lệ <strong>trước khi " + WEn + " xuống</strong> ít nhất ngần này. Nếu không, chip có thể ghi nhầm vào ô khác khi địa chỉ còn đang đổi"],
          [T("WD"), "Thời gian thiết lập dữ liệu (data setup)", "Dữ liệu phải hợp lệ <strong>trước khi " + WEn + " lên</strong> ít nhất ngần này"],
          [T("h") + "(D)", "Thời gian giữ dữ liệu (data hold)", "Dữ liệu phải <strong>giữ nguyên thêm</strong> ngần này <strong>sau khi " + WEn + " lên</strong>"],
        ],
      ),
      p("<strong>Thời gian thiết lập</strong> (setup time) là khoảng ổn định cần có <em>trước</em> một sự kiện; <strong>thời gian giữ</strong> (hold time) là khoảng ổn định cần có <em>sau</em> sự kiện đó. Ý này giống flip-flop ở chương trước, chỉ khác là sự kiện ở đây là cạnh lên của " + WEn + "."),
      exampleCard("Ví dụ 5: kiểm tra thời gian thiết lập dữ liệu", {
        given: T("s") + "(A) = 0 ns, " + T("WD") + " = " + WR.tWD + " ns, " + T("h") + "(D) = " + WR.tHD + " ns. " + WEn + " xuống tại " + WR.weLow + " ns và lên tại " + WR.weHigh + " ns. Dữ liệu phải hợp lệ muộn nhất lúc nào, giữ đến lúc nào? Nếu dữ liệu chỉ ổn định từ 50 ns thì có ghi đúng không?",
        steps: [
          ["Chốt dữ liệu tại cạnh lên của " + WEn + " = " + WR.weHigh + " ns.", "Chip lưu giá trị có mặt lúc " + WEn + " lên."],
          ["Hạn chót bắt đầu: " + WR.weHigh + " − " + WR.tWD + " = <strong>" + wr4.latest + " ns</strong>.", T("WD") + " đòi dữ liệu hợp lệ ít nhất " + WR.tWD + " ns trước cạnh lên."],
          ["Hạn chót kết thúc: " + WR.weHigh + " + " + WR.tHD + " = <strong>" + wr4.holdUntil + " ns</strong>.", T("h") + "(D) = " + WR.tHD + " nên không cần giữ thêm sau cạnh lên."],
          ["So sánh: dữ liệu ổn định từ 50 ns, mà 50 > " + wr4.latest + ".", "Chỉ còn " + (WR.weHigh - 50) + " ns ổn định trước cạnh lên, ít hơn " + WR.tWD + " ns yêu cầu."],
        ],
        result: "Dữ liệu phải hợp lệ từ muộn nhất " + wr4.latest + " ns đến ít nhất " + wr4.holdUntil + " ns. Dữ liệu ổn định từ 50 ns là <strong>vi phạm " + T("WD") + "</strong>, có thể ghi sai.",
        check: "Nếu dữ liệu ổn định từ " + wrOk.latest + " ns thì thời gian thiết lập = " + WR.weHigh + " − " + wrOk.latest + " = " + (WR.weHigh - wrOk.latest) + " ns = " + T("WD") + ", vừa đủ, hợp lệ.",
        mistake: "Nghĩ rằng ghi xảy ra lúc " + WEn + " xuống nên chỉ cần dữ liệu đúng lúc " + WEn + " xuống. Thực ra mốc quan trọng là cạnh <em>lên</em>.",
      }),
      tryCard("Giữ nguyên " + T("WD") + " = " + WR.tWD + " ns, nhưng " + WEn + " lên tại 80 ns. Dữ liệu phải hợp lệ muộn nhất lúc nào?", "80 − " + WR.tWD + " = <strong>" + (80 - WR.tWD) + " ns</strong>, và giữ đến ít nhất 80 ns (vì " + T("h") + "(D) = 0)."),
      p("<strong>Tóm ý:</strong> ghi chốt ở cạnh lên của " + WEn + "; dữ liệu cần ổn định " + T("WD") + " trước và " + T("h") + "(D) sau cạnh đó; địa chỉ cần ổn định " + T("s") + "(A) trước khi " + WEn + " xuống."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const rd6 = readCalc(15, 40);
  const W6 = { tWD: 30, tHD: 5, weLow: 15, weHigh: 60 };
  const DS6 = 25;
  const wr6 = writeCalc(DS6, W6);
  container.appendChild(
    section(
      "Ví dụ từng bước: đọc hai giản đồ hoàn chỉnh",
      p("Ở đây ta ghép các quy tắc lại. Mỗi ví dụ có một giản đồ để bạn đối chiếu số liệu với hình. Mũi tên <span style='color:" + COL_DECIDE + ";font-weight:700'>màu hồng đậm</span> đánh dấu khoảng đo quyết định thời điểm dữ liệu hợp lệ; mũi tên xanh là các khoảng đo còn lại."),
      exampleCard("Ví dụ 6: chu kỳ đọc với " + CSn + " hạ lúc 15 ns, " + OEn + " hạ lúc 40 ns", {
        given: "Cùng chip " + T("AQ") + " = " + CHIP.tAQ + ", " + T("EQ") + " = " + CHIP.tEQ + ", " + T("GQ") + " = " + CHIP.tGQ + " ns. Địa chỉ hợp lệ tại 0 ns. Tìm thời điểm dữ liệu hợp lệ và tín hiệu quyết định.",
        steps: [
          ["Mốc địa chỉ: 0 + " + CHIP.tAQ + " = " + rd6.a + " ns.", "Quy tắc max: một mốc cho mỗi tín hiệu."],
          ["Mốc " + CSn + ": 15 + " + CHIP.tEQ + " = " + rd6.c + " ns.", T("EQ") + " đo từ lúc " + CSn + " xuống (15 ns)."],
          ["Mốc " + OEn + ": 40 + " + CHIP.tGQ + " = " + rd6.g + " ns.", T("GQ") + " đo từ lúc " + OEn + " xuống (40 ns)."],
          ["max(" + rd6.a + "; " + rd6.c + "; " + rd6.g + ") = " + rd6.dv + " ns.", "Dữ liệu chỉ đúng sau khi mốc muộn nhất qua."],
          ["Đối chiếu hình: lục giác “Dữ liệu hợp lệ” bắt đầu đúng ở " + rd6.dv + " ns, mũi tên hồng đậm là " + T("EQ") + ".", "Hình được vẽ bằng chính các con số này nên hai bên phải khớp."],
        ],
        result: "Dữ liệu hợp lệ tại " + rd6.dv + " ns, do " + whoText(rd6.who) + " quyết định.",
        check: "Mốc " + OEn + " = " + rd6.g + " < " + rd6.dv + " nên hạ " + OEn + " lúc 40 ns chưa làm chậm lần đọc này; " + OEn + " còn có thể hạ muộn đến " + (rd6.dv - CHIP.tGQ) + " ns mà dữ liệu vẫn không chậm thêm.",
        mistake: "Thấy " + OEn + " hạ muộn nhất (40 ns) nên kết luận “" + OEn + " quyết định”. Phải so các mốc <em>sau khi cộng thời gian truy xuất</em>, không so lúc tín hiệu hạ.",
      }),
      diagramBox(readDiagram(15, 40)),
      tryCard("Nếu " + CSn + " hạ sớm hơn, lúc 0 ns (các tín hiệu khác giữ nguyên), dữ liệu hợp lệ lúc nào?", "Mốc: " + readCalc(0, 40).a + "; " + readCalc(0, 40).c + "; " + readCalc(0, 40).g + ". Max = <strong>" + readCalc(0, 40).dv + " ns</strong>. Bây giờ " + whoText(readCalc(0, 40).who) + " quyết định."),
      exampleCard("Ví dụ 7: chu kỳ ghi với thời gian giữ khác 0", {
        given: T("WD") + " = " + W6.tWD + " ns, " + T("h") + "(D) = " + W6.tHD + " ns. " + WEn + " xuống tại " + W6.weLow + " ns, lên tại " + W6.weHigh + " ns. Dữ liệu ổn định từ " + DS6 + " ns. Có đạt yêu cầu không?",
        steps: [
          ["Cạnh lên của " + WEn + " tại " + W6.weHigh + " ns là lúc chốt.", "Chip lưu giá trị có mặt lúc " + WEn + " lên."],
          ["Hạn chót bắt đầu: " + W6.weHigh + " − " + W6.tWD + " = " + wr6.latest + " ns.", T("WD") + " đòi ổn định trước cạnh lên ít nhất " + W6.tWD + " ns."],
          ["Hạn chót kết thúc: " + W6.weHigh + " + " + W6.tHD + " = " + wr6.holdUntil + " ns.", T("h") + "(D) đòi giữ thêm " + W6.tHD + " ns sau cạnh lên."],
          ["So sánh: " + DS6 + " ≤ " + wr6.latest + " nên dữ liệu bắt đầu ổn định đủ sớm.", "Thời gian thiết lập thực tế = " + W6.weHigh + " − " + DS6 + " = " + (W6.weHigh - DS6) + " ns ≥ " + W6.tWD + " ns."],
          ["Trong hình, dữ liệu còn hợp lệ đến " + (W6.weHigh + W6.tHD + 10) + " ns ≥ " + wr6.holdUntil + " ns.", "Đủ thời gian giữ sau cạnh lên."],
        ],
        result: "Đạt yêu cầu: dữ liệu ổn định trong khoảng " + DS6 + " ns đến " + (W6.weHigh + W6.tHD + 10) + " ns, bao phủ khoảng cần thiết " + wr6.latest + " ns đến " + wr6.holdUntil + " ns.",
        check: "Thử đẩy thời điểm dữ liệu ổn định lên " + (wr6.latest + 5) + " ns: " + (wr6.latest + 5) + " > " + wr6.latest + ", thiết lập chỉ còn " + (W6.weHigh - wr6.latest - 5) + " ns < " + W6.tWD + " ns, vi phạm.",
      }),
      diagramBox(writeDiagram(DS6, W6)),
      p("<strong>Tóm ý:</strong> với chu kỳ đọc, tính ba mốc rồi lấy max; với chu kỳ ghi, quy ngược từ cạnh lên của " + WEn + " để ra hạn chót của dữ liệu."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: kéo tín hiệu, xem dữ liệu dịch chuyển",
      p("<strong>Cách dùng.</strong> Ở thẻ <em>Chu kỳ đọc</em>, kéo thanh trượt " + CSn + " và " + OEn + ". Trước khi nhìn hình, hãy nhẩm ba mốc và gõ dự đoán của bạn, rồi bấm Kiểm tra. Ở thẻ <em>Chu kỳ ghi</em>, kéo thời điểm dữ liệu bắt đầu ổn định và xem khi nào vi phạm " + T("WD") + "."),
      timingWidget(),
      p("<strong>Tóm ý:</strong> kéo " + CSn + " hoặc " + OEn + " sang phải thì lục giác dữ liệu dịch sang phải, nhưng chỉ khi tín hiệu đó đang là tín hiệu muộn nhất. Tín hiệu còn lại có “dư thời gian” nên di chuyển nó chưa làm dữ liệu chậm đi."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("memory-timing", [
      {
        prompt: T("GQ") + " được đo từ lúc nào?",
        options: [{ label: "Địa chỉ hợp lệ" }, { label: CSn + " xuống thấp" }, { label: OEn + " xuống thấp" }, { label: WEn + " lên cao" }],
        answer: 2,
        hint: "Chữ G trong " + T("GQ") + " nhắc tới chân cho phép xuất.",
        explanation: T("GQ") + " là thời gian truy xuất tính từ lúc " + OEn + " xuống thấp. Địa chỉ ứng với " + T("AQ") + ", " + CSn + " ứng với " + T("EQ") + "; " + WEn + " thuộc chu kỳ ghi.",
      },
      {
        prompt: "Địa chỉ 0 ns, " + CSn + " xuống 0 ns, " + OEn + " xuống 50 ns; " + T("AQ") + " = " + T("EQ") + " = 70, " + T("GQ") + " = 35 ns. Dữ liệu hợp lệ lúc?",
        options: [{ label: "70 ns" }, { label: "85 ns" }, { label: "105 ns" }, { label: "35 ns" }],
        answer: 1,
        hint: "Tính ba mốc rồi lấy lớn nhất, đừng cộng chúng.",
        explanation: "Các mốc: 0 + 70 = 70; 0 + 70 = 70; 50 + 35 = 85. Max = 85 ns. Đáp án 105 là kết quả của việc cộng nhầm 70 + 35, còn 70 bỏ qua việc " + OEn + " hạ muộn.",
      },
      {
        prompt: "Trong chu kỳ ghi, dữ liệu được chốt vào ô nhớ ở:",
        options: [{ label: "Cạnh xuống của " + CSn }, { label: "Cạnh lên của " + WEn }, { label: "Cạnh xuống của " + OEn }, { label: "Đầu chu kỳ" }],
        answer: 1,
        hint: "Chip lưu giá trị cuối cùng có mặt trên bus khi " + WEn + " kết thúc mức thấp.",
        explanation: "Chốt ở cạnh lên của " + WEn + ". Vì vậy dữ liệu cần ổn định " + T("WD") + " trước cạnh này và " + T("h") + "(D) sau nó.",
      },
      {
        prompt: "Chip có " + T("RC") + " = 50 ns đọc tối đa bao nhiêu lần mỗi giây?",
        options: [{ label: RATE50 + " triệu" }, { label: "50 triệu" }, { label: "2 triệu" }, { label: "200 triệu" }],
        answer: 0,
        hint: "1 giây = 1000 triệu ns. Chia cho độ dài một chu kỳ.",
        explanation: "1000 / 50 = " + RATE50 + " triệu lần mỗi giây. “50 triệu” là nhầm giữa số ns và số lần.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  const ex1 = readCalc(20, 20);
  const ex2cs = CHIP.tAQ - CHIP.tEQ;
  const ex2oe = CHIP.tAQ - CHIP.tGQ;
  const W3 = { tWD: 25, tHD: 5, weLow: 0, weHigh: 60 };
  const ex3 = writeCalc(0, W3);
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Dùng chip " + T("RC") + " = " + T("AQ") + " = " + T("EQ") + " = " + CHIP.tRC + " ns, " + T("GQ") + " = " + CHIP.tGQ + " ns (giá trị giả định của bài). Tự làm trước, mở gợi ý khi cần."),
      exercise(
        "Bài 1 (dễ): tính thời điểm dữ liệu hợp lệ",
        "Địa chỉ hợp lệ tại 0 ns, " + CSn + " xuống tại 20 ns, " + OEn + " xuống tại 20 ns. Dữ liệu hợp lệ lúc nào?",
        ["Tính ba mốc: địa chỉ + " + T("AQ") + ", " + CSn + " + " + T("EQ") + ", " + OEn + " + " + T("GQ") + "."],
        "Các mốc: " + ex1.a + "; " + ex1.c + "; " + ex1.g + ". Max = <strong>" + ex1.dv + " ns</strong> (do " + CSn + ").",
      ),
      exercise(
        "Bài 2 (vừa): hạn chót để đọc nhanh nhất",
        "Ta muốn dữ liệu hợp lệ đúng tại " + CHIP.tAQ + " ns (nhanh nhất có thể, vì địa chỉ hợp lệ tại 0). " + CSn + " và " + OEn + " phải xuống muộn nhất lúc nào?",
        ["Mỗi mốc phải ≤ " + CHIP.tAQ + ": giải t + " + CHIP.tEQ + " ≤ " + CHIP.tAQ + " cho " + CSn + ", và t + " + CHIP.tGQ + " ≤ " + CHIP.tAQ + " cho " + OEn + "."],
        CSn + ": t ≤ " + CHIP.tAQ + " − " + CHIP.tEQ + " = <strong>" + ex2cs + " ns</strong> (phải hạ ngay lúc 0). " + OEn + ": t ≤ " + CHIP.tAQ + " − " + CHIP.tGQ + " = <strong>" + ex2oe + " ns</strong>. Kiểm tra: " + ex2oe + " + " + CHIP.tGQ + " = " + (ex2oe + CHIP.tGQ) + " ns.",
      ),
      exercise(
        "Bài 3 (vừa): khoảng dữ liệu phải ổn định",
        "Chu kỳ ghi có " + T("WD") + " = " + W3.tWD + " ns, " + T("h") + "(D) = " + W3.tHD + " ns, " + WEn + " lên tại " + W3.weHigh + " ns. Dữ liệu phải ổn định trong khoảng nào?",
        ["Quy ngược từ cạnh lên của " + WEn + ": bắt đầu sớm hơn bao nhiêu, kết thúc muộn hơn bao nhiêu?"],
        "Bắt đầu muộn nhất: " + W3.weHigh + " − " + W3.tWD + " = <strong>" + ex3.latest + " ns</strong>. Giữ đến ít nhất: " + W3.weHigh + " + " + W3.tHD + " = <strong>" + ex3.holdUntil + " ns</strong>. Vậy ổn định từ " + ex3.latest + " ns đến " + ex3.holdUntil + " ns.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời): vì sao phải chờ sau khi đổi địa chỉ?",
        "Vì sao ta không thể đọc dữ liệu của ô nhớ mới ngay lúc vừa đổi địa chỉ? Hãy giải thích bằng lời của bạn.",
        [
          "Địa chỉ phải đi qua những khối nào trong chip trước khi bit ra tới chân I/O?",
          T("AQ") + " cho biết điều gì, và dữ liệu trên bus lúc trước " + T("AQ") + " như thế nào?",
        ],
        "Địa chỉ mới phải lan qua bộ giải mã hàng và cột, chọn đúng hàng trong ma trận, rồi qua mạch đọc và bộ đệm ngõ ra mới tới chân I/O. Mỗi khối có trễ nên dữ liệu mới chỉ ổn định sau " + T("AQ") + ". Trước đó bus có thể còn dữ liệu của địa chỉ cũ hoặc giá trị đang đổi (vùng gạch chéo), nên đọc lúc đó có thể sai.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Giản đồ thời gian: lục giác = bus hợp lệ, gạch chéo = chưa hợp lệ, đường giữa = Z.",
        "Chu kỳ đọc: " + T("AQ") + ", " + T("EQ") + ", " + T("GQ") + " đo từ địa chỉ, " + CSn + ", " + OEn + ". Dữ liệu hợp lệ lúc <strong>max</strong> của ba mốc, không cộng dồn. Đọc nhanh nhất ≈ 1 / " + T("RC") + " lần mỗi giây.",
        "Chu kỳ ghi: chip chốt dữ liệu ở <strong>cạnh lên của " + WEn + "</strong>; dữ liệu cần ổn định " + T("WD") + " trước và " + T("h") + "(D) sau cạnh đó, địa chỉ cần " + T("s") + "(A) trước khi " + WEn + " xuống.",
        "Các số 70/70/35 ns trong bài là giả định để học; luôn tra tài liệu của chip thật.",
        "Bài kế tiếp: SRAM <strong>đồng bộ</strong> dùng cạnh lên của clock CK để chốt mọi tín hiệu, nhờ vậy việc canh các mốc thời gian này trở nên đơn giản hơn.",
      ]),
    ),
  );
}

// ---------------------------------------------------------------------------
// Interactive widget: draggable read cycle and write cycle.
// ---------------------------------------------------------------------------
function timingWidget() {
  const st = { tab: "read", cs: 10, oe: 30, ds: 30, guess: "" };
  const root = el("div", { class: "card", style: { padding: "14px" } });

  function render() {
    clear(root);
    const tabs = el("div", { style: { display: "flex", gap: "8px", marginBottom: "10px", flexWrap: "wrap" } },
      [["read", "Chu kỳ đọc"], ["write", "Chu kỳ ghi"]].map(([k, label]) =>
        el("button", {
          class: st.tab === k ? "btn btn-primary" : "btn",
          text: label,
          onClick: () => { st.tab = k; render(); },
        })));
    root.appendChild(tabs);
    if (st.tab === "read") renderRead();
    else renderWrite();
  }

  function slider(label, min, max, value, onChange) {
    const val = el("strong", { text: value + " ns" });
    const input = el("input", {
      type: "range", min: String(min), max: String(max), step: "5", value: String(value), style: { width: "100%" },
      onInput: () => { val.textContent = input.value + " ns"; onChange(Number(input.value)); },
    });
    return el("div", { style: { marginBottom: "8px" } }, [
      el("div", { class: "small", style: { display: "flex", justifyContent: "space-between" } }, [el("span", { html: label }), val]),
      input,
    ]);
  }

  function renderRead() {
    const out = el("div", { style: { margin: "8px 0", fontWeight: "600" } });
    const guessBox = el("div", { class: "small", style: { margin: "6px 0" } });
    const diag = el("div");
    const refresh = () => {
      const r = readCalc(st.cs, st.oe);
      clear(diag);
      diag.appendChild(readDiagram(st.cs, st.oe));
      out.innerHTML =
        "Ba mốc: " + [r.a, r.c, r.g].join(" ; ") + " ns (địa chỉ ; " + CSn + " ; " + OEn + "). Dữ liệu hợp lệ tại <span style='color:" + COL_DECIDE + "'>" + r.dv + " ns</span>, do " + whoText(r.who) + " quyết định.";
      guessBox.textContent = "";
    };
    const guessInput = el("input", { type: "number", placeholder: "ns", value: st.guess, style: { width: "80px" } });
    const check = () => {
      const r = readCalc(st.cs, st.oe);
      const g = Number(guessInput.value);
      st.guess = guessInput.value;
      if (guessInput.value === "") { guessBox.textContent = "Hãy nhập một số trước."; return; }
      guessBox.innerHTML = g === r.dv
        ? "<span style='color:" + COLORS.success + ";font-weight:700'>Đúng.</span> Max của ba mốc đúng là " + r.dv + " ns."
        : "<span style='color:" + COLORS.error + ";font-weight:700'>Chưa đúng.</span> Gợi ý: tính ba mốc " + r.a + "; " + r.c + "; " + r.g + "? Giá trị nào lớn nhất?";
    };
    root.appendChild(el("p", { class: "small text-2", html: "Chip giả định: " + T("AQ") + " = " + CHIP.tAQ + ", " + T("EQ") + " = " + CHIP.tEQ + ", " + T("GQ") + " = " + CHIP.tGQ + " ns. Địa chỉ luôn hợp lệ tại 0 ns." }));
    root.appendChild(slider(CSn + " xuống tại", 0, 60, st.cs, (v) => { st.cs = v; st.guess = ""; guessInput.value = ""; refresh(); }));
    root.appendChild(slider(OEn + " xuống tại", 0, 80, st.oe, (v) => { st.oe = v; st.guess = ""; guessInput.value = ""; refresh(); }));
    root.appendChild(el("div", { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } }, [
      el("span", { class: "small", text: "Dự đoán của bạn: dữ liệu hợp lệ lúc" }),
      guessInput,
      el("button", { class: "btn", text: "Kiểm tra", onClick: check }),
    ]));
    root.appendChild(guessBox);
    root.appendChild(diag);
    root.appendChild(out);
    refresh();
  }

  function renderWrite() {
    const out = el("div", { style: { margin: "8px 0", fontWeight: "600" } });
    const diag = el("div");
    const refresh = () => {
      const c = writeCalc(st.ds);
      clear(diag);
      diag.appendChild(writeDiagram(st.ds));
      out.innerHTML = c.ok
        ? "<span style='color:" + COLORS.success + "'>Đạt.</span> Thiết lập thực tế = " + (WR.weHigh - st.ds) + " ns ≥ " + T("WD") + " = " + WR.tWD + " ns."
        : "<span style='color:" + COLORS.error + "'>Vi phạm " + T("WD") + ".</span> Thiết lập thực tế chỉ " + (WR.weHigh - st.ds) + " ns < " + WR.tWD + " ns; dữ liệu phải ổn định muộn nhất lúc " + c.latest + " ns, nên có thể ghi sai.";
    };
    root.appendChild(el("p", { class: "small text-2", html: WEn + " xuống tại " + WR.weLow + " ns, lên tại " + WR.weHigh + " ns; " + T("WD") + " = " + WR.tWD + " ns, " + T("h") + "(D) = " + WR.tHD + " ns (giả định). Chip chốt dữ liệu ở cạnh lên." }));
    root.appendChild(slider("Dữ liệu bắt đầu ổn định tại", 5, 70, st.ds, (v) => { st.ds = v; refresh(); }));
    root.appendChild(diag);
    root.appendChild(out);
    refresh();
  }

  render();
  return root;
}

// ---------------------------------------------------------------------------
// Static pieces
// ---------------------------------------------------------------------------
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
function tableCard(head, rows) {
  return el("div", { style: { overflowX: "auto", margin: "8px 0" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "100%", minWidth: "240px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c) => el("td", { style: { textAlign: "left" }, html: String(c) }))))),
    ]),
  ]);
}

// Wraps a diagram so it scrolls sideways on phones.
function diagramBox(node) {
  return el("div", { style: { overflowX: "auto", margin: "8px 0" } }, [node]);
}
