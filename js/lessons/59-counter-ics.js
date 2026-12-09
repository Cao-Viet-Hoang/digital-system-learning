// Lesson 59 (C7-L8): IC đếm (74LS90/92/93, 74LS192/193) và ghép tầng đếm thập phân 00-99 / 00-59.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { bcdCascadeStep, stateStr } from "../utils/counter-sim.js";
import { sevenSegSVG, digitSegments } from "../utils/seven-seg.js";
import { timingDiagram } from "../utils/waveform.js";

const PLB = ov("PL"); // PL với gạch trên (tích cực mức 0)
const TCUB = ov("TCU");
const TCDB = ov("TCD");

export default {
  id: "counter-ics",
  order: 59,
  title: "IC đếm và ghép tầng đếm thập phân",
  subtitle: "74LS90, 74LS93, 74LS192/193 và cách ghép nhiều tầng đếm để hiển thị 00–99.",
  objective:
    "Đọc bảng chức năng của 74LS90/92/93 và 74LS192/193; dùng 74LS90 làm mạch đếm BCD (mod 10) và mod 6; ghép hai tầng đếm BCD thành mạch đếm 00–99 và giải thích vì sao tầng chục phải lấy cạnh xuống của Q3 tầng đơn vị; liên hệ với mạch giải mã LED 7 đoạn (bài 24).",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  container.appendChild(secObjectives());
  container.appendChild(secIntuition());
  container.appendChild(secCore());
  container.appendChild(secExamples());
  container.appendChild(secDemo());
  container.appendChild(secMistakes());
  container.appendChild(quiz());
  container.appendChild(secExercises());
  container.appendChild(secSummary());
}

// ============================================================================
// Small shared pieces
// ============================================================================
function card(cls, children, style = {}) {
  return el("div", { class: "card " + cls, style: { padding: "12px", ...style } }, children);
}

// Generic table; rows = arrays of HTML strings.
function tbl(headers, rows, { fontSize = "14px", hl } = {}) {
  return el("div", { class: "card", style: { overflowX: "auto", padding: "8px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize } }, [
      el("thead", {}, [el("tr", {}, headers.map((h) => el("th", { html: h })))]),
      el("tbody", {}, rows.map((r, ri) =>
        el("tr", { style: hl && hl(ri) ? { background: COLORS.butter } : {} },
          r.map((c) => el("td", { class: "mono", style: { textAlign: "center" }, html: String(c) }))))),
    ]),
  ]);
}

// A 0/1 lamp for one output bit.
function bitLamp(name, v, { hot = false } = {}) {
  return el("div", { style: { textAlign: "center", minWidth: "38px" } }, [
    el("div", { class: "small text-3", html: name }),
    el("div", {
      class: "mono",
      style: {
        width: "34px", height: "34px", lineHeight: "30px", margin: "2px auto 0", borderRadius: "50%", fontWeight: "700", fontSize: "16px",
        border: `2px solid ${hot ? COLORS.roseDeep : v ? COLORS.logic1 : COLORS.logic0}`,
        background: v ? COLORS.logic1Bg : COLORS.logic0Bg,
      },
      text: String(v),
    }),
  ]);
}

function btn(label, onclick) {
  return el("button", { class: "btn btn-outline btn-sm", onclick, text: label });
}

// ============================================================================
// 1. Mục tiêu
// ============================================================================
function secObjectives() {
  return section(
    "Mục tiêu bài học",
    el("ul", { style: { lineHeight: "1.9" } }, [
      el("li", { html: "<strong>Đọc bảng chức năng</strong> của 74LS90, 74LS93 (và biết 74LS92) và của 74LS192/193." }),
      el("li", { html: "Nối 74LS90 thành mạch đếm <strong>BCD (mod 10)</strong> và mạch đếm <strong>mod 6</strong>." }),
      el("li", { html: "<strong>Ghép hai tầng</strong> đếm BCD thành mạch đếm 00–99 và giải thích vì sao tầng chục phải lấy <strong>cạnh xuống của Q3</strong> tầng đơn vị." }),
      el("li", { html: "Nối đầu ra mạch đếm với mạch giải mã LED 7 đoạn (bài 24) để hiển thị số." }),
    ]),
    p("<span class='small text-2'>Bài này dùng lại: mạch đếm không đồng bộ (bài 52), mạch đếm mod M và trạng thái reset thoáng qua (bài 54), mạch đếm đặt trước (bài 58), mã BCD (bài 10) và LED 7 đoạn (bài 24). Ta không xây mạch từ flip-flop nữa mà <em>dùng IC có sẵn</em>.</span>"),
  );
}

// ============================================================================
// 2. Vấn đề trực giác
// ============================================================================
function secIntuition() {
  return section(
    "Làm đồng hồ đếm giây bằng IC",
    p("Bạn muốn làm một đồng hồ đếm giây chạy <strong>00, 01, …, 59</strong> rồi quay về 00, hiển thị trên hai LED 7 đoạn. Mỗi giây có một xung đưa vào mạch."),
    p("Trong các bài trước, ta lắp mạch đếm từ từng flip-flop. Nhưng không ai lắp hai chữ số bằng tay từng FF: người ta mua <strong>IC đếm</strong> có sẵn các FF và dây nối bên trong, rồi chỉ cần nối vài chân bên ngoài."),
    card("card-soft-butter", [
      el("strong", { text: "Hãy tự hỏi trước khi đọc tiếp: " }),
      el("span", { html: "chữ số hàng đơn vị đang là <strong>9</strong>. Xung kế tiếp đến. Hàng đơn vị phải về 0 — còn <em>hàng chục</em> phải làm gì, và nó biết điều đó nhờ tín hiệu nào từ hàng đơn vị?" }),
    ]),
    p("Bài này trả lời hai việc: (1) đọc <em>bảng chức năng</em> (function table: bảng cho biết IC làm gì với từng tổ hợp mức ở các chân điều khiển) của vài IC đếm phổ biến; (2) ghép nhiều IC thành mạch đếm nhiều chữ số."),
  );
}

// ============================================================================
// 3. Khái niệm cốt lõi
// ============================================================================
function secCore() {
  return section(
    "Khái niệm cốt lõi: đọc bảng chức năng của IC đếm",
    el("h3", { text: "Một IC đếm gồm những gì?" }),
    p("IC đếm là mạch đếm đã được đóng gói: bên trong có sẵn nhiều FF nối với nhau, thêm vài chân điều khiển. Ta không cần biết chi tiết dây bên trong (và bài này cũng không bàn đến chân nguồn); ta chỉ cần biết <strong>mỗi chân làm gì</strong>. Các chân hay gặp:"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>CP</strong> (clock pulse): chân nhận xung đếm. Datasheet viết CP0, CP1, CPU, CPD; đây chính là các ngõ CK mà ta đã quen. Nhớ xem IC kích ở cạnh nào (74LS90, 74LS93: <strong>cạnh xuống</strong>)." }),
      el("li", { html: "<strong>MR</strong> (master reset): khi tích cực thì đưa ngõ ra về 0000, <em>không chờ xung</em> (giống CLR ở bài 48)." }),
      el("li", { html: "<strong>MS</strong> (master set): khi tích cực thì đưa ngõ ra về một giá trị cố định (với 74LS90 là 9, tức 1001)." }),
      el("li", { html: "<strong>Q0, Q1, Q2, Q3</strong>: các ngõ ra, Q0 là bit thấp nhất (LSB), Q3 là bit cao nhất (MSB)." }),
    ]),
    p("<span class='small text-2'>Ở bài này ta giữ đúng nhãn chân của datasheet (CP0, CP1, CPU, CPD) để bạn đọc được tài liệu thật. Với 74LS90 và 74LS93, hai chân MR1, MR2 (và MS1, MS2 của 74LS90) nối vào một cổng AND bên trong: phải <strong>cả hai</strong> bằng 1 thì chức năng đó mới tác động.</span>"),

    el("h3", { text: "74LS93: chia 2 và chia 8 nối được với nhau" }),
    p("74LS93 chứa <strong>hai khối đếm riêng</strong>: một FF đơn (xung vào chân CP0, ngõ ra Q0: <em>chia 2</em>) và một mạch đếm 3 FF (xung vào chân CP1, ngõ ra Q1Q2Q3: <em>chia 8</em>, đếm nhị phân 0…7)."),
    card("card-soft-sky", [
      el("strong", { text: "Nối Q0 vào CP1, đưa xung CK vào CP0: " }),
      el("span", { html: "FF đơn là bit thấp nhất; mỗi khi Q0 đi từ 1 xuống 0 thì khối 3 FF cộng thêm 1 (đúng cơ chế mạch đếm không đồng bộ ở bài 52). Kết quả là mạch đếm nhị phân 4 bit, <strong>0 đến 15</strong> (mod 16)." }),
      el("div", { class: "small text-2", style: { marginTop: "6px" }, html: "Reset: khi <strong>MR1 = MR2 = 1</strong> thì Q3Q2Q1Q0 = 0000 ngay lập tức. Muốn đếm bình thường phải đưa ít nhất một chân về 0 (thường nối cả hai xuống mass)." }),
    ]),

    el("h3", { text: "74LS90: chia 2 và chia 5 — mạch đếm BCD" }),
    p("74LS90 cũng có hai khối riêng, nhưng khối thứ hai nhỏ hơn: một FF đơn (CP0 → Q0, <em>chia 2</em>) và một mạch đếm <strong>chia 5</strong> (CP1 → Q1Q2Q3, đếm 0, 1, 2, 3, 4 theo nhị phân rồi quay về 0)."),
    card("card-soft-mint", [
      el("strong", { text: "Vì sao nối Q0 → CP1 ra mạch đếm BCD? " }),
      el("span", { html: "Khối chia 2 đóng vai bit thấp nhất, khối chia 5 đóng vai các bit trên. Mỗi khi Q0 rơi từ 1 xuống 0 (cứ hai xung một lần), phần trên tăng 1, và phần trên chỉ đếm tới 4 rồi về 0. Tổng cộng 2 × 5 = <strong>10 trạng thái: 0000 đến 1001</strong>, đúng mã BCD (bài 10). Đó là lý do IC này gọi là <em>mạch đếm thập phân</em> (decade counter), còn gọi là mạch đếm BCD." }),
    ]),
    p("Bảng chức năng của 74LS90 cho các chân đặt/xóa (đọc từ trên xuống: hàng nào khớp trước thì áp dụng):"),
    tbl(
      ["MR1·MR2", "MS1·MS2", "Q3Q2Q1Q0", "Ý nghĩa"],
      [
        ["x", "1", "1001", "đặt về 9 (MS tác động)"],
        ["1", "0", "0000", "xóa về 0 (MR tác động)"],
        ["0", "0", "đếm", "đếm theo xung ở CP (kích cạnh xuống)"],
      ],
      { fontSize: "13px" },
    ),
    p("<span class='small text-3'>x = không quan tâm. Cột MR1·MR2 = 1 nghĩa là cả hai chân MR đều bằng 1; MS1·MS2 cũng tương tự. Trong mạch đếm bình thường, cả bốn chân MR1, MR2, MS1, MS2 nối xuống mass.</span>"),
    p("Tuỳ cách nối dây, cùng một IC 74LS90 cho ra các mạch khác nhau:"),
    tbl(
      ["Cách nối", "Mạch được", "Trình tự Q3Q2Q1Q0"],
      [
        ["CK → CP0 (không nối Q0 → CP1)", "chia 2", "0000, 0001, 0000, …"],
        ["CK → CP1", "chia 5", "0000, 0010, 0100, 0110, 1000, 0000 (Q0 đứng yên = 0)"],
        ["CK → CP0 và Q0 → CP1", "BCD, mod 10", "0000, 0001, …, 1001, 0000"],
        ["như dòng trên và MR1 = Q1, MR2 = Q2", "mod 6", "0000, 0001, …, 0101, (0110 thoáng qua), 0000"],
      ],
      { fontSize: "13px" },
    ),
    p("<span class='small text-2'>Dòng \"chia 5\" viết cả Q0 = 0 để bạn thấy: khối chia 5 chỉ điều khiển Q1Q2Q3 nên chuỗi đếm tăng mỗi lần 2 đơn vị khi đọc cả 4 bit.</span>"),
    card("card-soft-lavender", [
      el("strong", { text: "Mod 6 với 74LS90 (ví dụ riêng của bài này): " }),
      el("span", { html: "đếm 0 đến 5 thì cần reset ở trạng thái <strong>6 = 0110</strong> (cùng cách tìm trạng thái reset ở bài 54: trạng thái M). Trong 0110 chỉ Q1 và Q2 bằng 1, và các số 0…5 không có số nào có cả Q1 lẫn Q2 bằng 1. Vậy nối <strong>MR1 = Q1</strong>, <strong>MR2 = Q2</strong>: khi mạch chạm 0110, MR1·MR2 = 1 và IC tự xóa về 0000. Trạng thái 0110 chỉ tồn tại thoáng qua, không tính là một trạng thái đếm. Mạch này dùng cho chữ số hàng chục của giây và phút (0…5)." }),
    ]),
    p("<strong>Thử ngay:</strong> bảng dưới là một 74LS90 ảo. Chọn cách nối, <em>đoán trước</em> giá trị sau xung kế tiếp (chọn trong ô đoán) rồi bấm xung CK. Bật MR hoặc MS để xem chúng tác động ngay, không cần xung."),
    ic90Widget(),
    p("<strong>Tóm ý:</strong> 74LS90 = chia 2 + chia 5; nối Q0 vào CP1 thì thành mạch đếm BCD 0…9; MR xóa về 0, MS đặt về 9; thêm hai dây MR1 = Q1, MR2 = Q2 thì thành mod 6."),

    el("h3", { text: "74LS92: chia 2 và chia 6 (mod 12)" }),
    p("74LS92 cùng kiểu với 74LS90 nhưng khối thứ hai là mạch <strong>chia 6</strong>, nên khi nối Q0 → CP1 ta được mạch đếm <strong>mod 12</strong> (hay dùng cho chữ số giờ). Lưu ý: chuỗi ngõ ra của phần chia 6 <em>không phải</em> nhị phân liên tục, nên mạch này không cho 0, 1, 2, … theo cách quen thuộc. Ở đây ta chỉ cần biết nó tồn tại và thuộc cùng họ; tra bảng trong datasheet khi cần dùng."),

    secIc192(),
    secCascadeConcept(),
  );
}

// ---------------------------------------------------------------------------
// Widget: 74LS90 ảo
// ---------------------------------------------------------------------------
function ic90Widget() {
  const WIRINGS = {
    bcd: "CK → CP0, Q0 → CP1 (đếm BCD, mod 10)",
    mod6: "CK → CP0, Q0 → CP1, MR1 = Q1, MR2 = Q2 (mod 6)",
    div2: "chỉ CK → CP0 (quên nối Q0 → CP1: chia 2)",
    div5: "chỉ CK → CP1 (chia 5)",
  };
  const st = { wiring: "bcd", mr1: 0, mr2: 0, ms1: 0, ms2: 0, q0: 0, s: 0, msg: "Mạch đang ở 0000.", seq: [0], guess: "" };
  const host = el("div");
  const root = el("div", { class: "card", style: { padding: "12px" } }, [host]);

  // Q3Q2Q1 = s (nhị phân 0..4), Q0 = q0
  const value = () => st.s * 2 + st.q0;
  const bit = (i) => (i === 0 ? st.q0 : (st.s >> (i - 1)) & 1);
  const mrEff = () => (st.wiring === "mod6" ? [bit(1), bit(2)] : [st.mr1, st.mr2]);
  const msOn = () => st.ms1 && st.ms2;
  const mrOn = () => { const [a, b] = mrEff(); return a && b; };

  function applyAsync() {
    if (msOn()) { st.q0 = 1; st.s = 4; return "MS1·MS2 = 1: ngõ ra bị đặt về 1001 ngay, không cần xung."; }
    if (mrOn()) { st.q0 = 0; st.s = 0; return "MR1·MR2 = 1: ngõ ra bị xóa về 0000 ngay, không cần xung."; }
    return null;
  }

  function pulse() {
    const before = value();
    if (msOn() || mrOn()) {
      st.msg = "Xung bị bỏ qua: MR hoặc MS đang tác động nên ngõ ra bị giữ (đặt/xóa luôn thắng xung đếm).";
      return;
    }
    let note = "";
    if (st.wiring === "div5") {
      st.s = (st.s + 1) % 5;
    } else {
      const fell = st.q0 === 1; // Q0 đi 1 → 0 ở xung này
      st.q0 ^= 1;
      if (st.wiring !== "div2" && fell) st.s = (st.s + 1) % 5;
      if (st.wiring === "mod6" && bit(1) && bit(2)) {
        note = ` Chạm 0110 ⇒ Q1 = Q2 = 1 ⇒ MR1·MR2 = 1 ⇒ xóa về 0000.`;
        st.q0 = 0; st.s = 0;
      }
    }
    const after = value();
    st.seq.push(after);
    if (st.seq.length > 14) st.seq.shift();
    st.msg = `Sau xung: ${stateStr(before, 4)} → ${stateStr(after, 4)}.${note}`;
    if (st.guess !== "") {
      const ok = Number(st.guess) === after;
      st.msg += ok ? " Dự đoán của bạn ĐÚNG." : ` Dự đoán của bạn chưa đúng (bạn đoán ${st.guess}, thực tế ${after}).`;
      st.guess = "";
    }
  }

  function setPin(name) {
    st[name] ^= 1;
    const m = applyAsync();
    st.msg = m || "Chân đã trở về mức không tác động; mạch sẵn sàng đếm tiếp từ giá trị hiện tại.";
    st.seq.push(value());
  }

  function render() {
    clear(host);
    const v = value();
    const [m1, m2] = mrEff();
    const auto = st.wiring === "mod6";

    host.appendChild(el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center", marginBottom: "8px" } }, [
      el("span", { class: "small", style: { fontWeight: "600" }, text: "Cách nối:" }),
      el("select", {
        style: { maxWidth: "100%" },
        onchange: (e) => {
          st.wiring = e.target.value; st.q0 = 0; st.s = 0; st.seq = [0]; st.mr1 = st.mr2 = st.ms1 = st.ms2 = 0;
          st.msg = "Đổi cách nối: mạch được đưa về 0000."; render();
        },
      }, Object.entries(WIRINGS).map(([k, t]) => el("option", { value: k, text: t, selected: k === st.wiring }))),
    ]));

    const pinChip = (label, val, name, forced) => el("button", {
      class: "btn btn-outline btn-sm mono",
      disabled: forced,
      style: { background: val ? COLORS.logic1Bg : COLORS.logic0Bg, minWidth: "74px" },
      onclick: () => { setPin(name); render(); },
      text: `${label} = ${val}`,
    });
    host.appendChild(el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "8px" } }, [
      pinChip("MR1", m1, "mr1", auto), pinChip("MR2", m2, "mr2", auto),
      pinChip("MS1", st.ms1, "ms1", false), pinChip("MS2", st.ms2, "ms2", false),
    ]));
    if (auto) host.appendChild(p("<span class='small text-3'>Ở cách nối mod 6, MR1 và MR2 do Q1, Q2 tự điều khiển nên không bật tay được.</span>"));

    host.appendChild(el("div", { style: { display: "flex", gap: "8px", justifyContent: "center", alignItems: "center", flexWrap: "wrap", margin: "8px 0" } }, [
      bitLamp("Q3", bit(3)), bitLamp("Q2", bit(2)), bitLamp("Q1", bit(1)), bitLamp("Q0", bit(0)),
      el("div", { class: "mono", style: { fontSize: "22px", fontWeight: "700", marginLeft: "10px" }, text: `= ${v}` }),
    ]));

    host.appendChild(el("div", { style: { display: "flex", gap: "8px", justifyContent: "center", alignItems: "center", flexWrap: "wrap" } }, [
      el("span", { class: "small", text: "Tôi đoán sau xung kế (TP):" }),
      el("select", { onchange: (e) => { st.guess = e.target.value; } }, [
        el("option", { value: "", text: "—", selected: st.guess === "" }),
        ...Array.from({ length: 10 }, (_, i) => el("option", { value: String(i), text: String(i), selected: st.guess === String(i) })),
      ]),
      btn("Bấm xung CK (cạnh xuống)", () => { pulse(); render(); }),
      btn("Về 0000", () => { st.q0 = 0; st.s = 0; st.msg = applyAsync() || "Đã đưa về 0000."; st.seq = [value()]; render(); }),
    ]));

    host.appendChild(el("div", { class: "small", style: { textAlign: "center", marginTop: "8px", color: COLORS.text2 }, html: st.msg }));
    host.appendChild(el("div", { class: "mono small text-3", style: { textAlign: "center", marginTop: "4px", overflowWrap: "anywhere" }, text: "Các giá trị gần nhất (TP): " + st.seq.join(" → ") }));
  }
  render();
  return root;
}

// ---------------------------------------------------------------------------
// 74LS192 / 74LS193
// ---------------------------------------------------------------------------
function secIc192() {
  return el("div", {}, [
    el("h3", { text: "74LS192 và 74LS193: đếm lên/xuống, có nạp giá trị" }),
    p("Hai IC này là mạch đếm <strong>đồng bộ</strong> (mọi FF dùng chung một xung, như bài 56–57), đếm được cả lên lẫn xuống và có nạp giá trị đặt trước (như bài 58):"),
    el("ul", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "<strong>74LS192</strong>: đếm thập phân (BCD) 0…9. <strong>74LS193</strong>: đếm nhị phân 4 bit 0…15." }),
      el("li", { html: "Hai chân xung riêng: <strong>CPU</strong> (count up: đưa xung vào đây để đếm lên) và <strong>CPD</strong> (count down: đưa xung vào đây để đếm xuống). Chân còn lại phải giữ ở mức 1." }),
      el("li", { html: "<strong>MR = 1</strong> ⇒ xóa về 0000. Cả MR lẫn " + PLB + " đều tác động <em>không đồng bộ</em> (ngay lập tức)." }),
      el("li", { html: PLB + " = 0 ⇒ nạp P0…P3 vào Q0…Q3." }),
      el("li", { html: "Hai ngõ ra " + TCUB + " và " + TCDB + " (terminal count up/down): báo đã đếm lên tới giá trị lớn nhất hoặc xuống tới 0; dùng để nối sang tầng sau." }),
    ]),
    el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
      el("strong", { text: "Cẩn thận mức tích cực: " }),
      el("span", { html: "chân nạp của 74LS192/193 là " + PLB + " — <strong>tích cực mức 0</strong> (có gạch trên). Trong mạch đặt trước ở bài 58, tín hiệu PL tích cực mức 1. Cùng chức năng nhưng ngược mức, nhìn dấu gạch trên để khỏi nhầm." }),
    ]),
    p("Bảng chức năng (Mode Select) — H = mức cao (1), L = mức thấp (0), ↑ = cạnh lên, x = không quan tâm:"),
    tbl(
      ["MR", PLB, "CPU", "CPD", "Chế độ"],
      [
        ["H", "x", "x", "x", "xóa: Q = 0000"],
        ["L", "L", "x", "x", "nạp: Q = P3P2P1P0"],
        ["L", "H", "↑", "H", "đếm lên"],
        ["L", "H", "H", "↑", "đếm xuống"],
        ["L", "H", "H", "H", "giữ nguyên"],
      ],
      { fontSize: "13px" },
    ),
    p("Đọc từ trên xuống: <strong>MR có ưu tiên cao nhất</strong>, rồi đến " + PLB + ", cuối cùng mới đến đếm. Chỉ khi MR = L và " + PLB + " = H thì xung ở CPU hay CPD mới có tác dụng. <span class='small text-2'>Lưu ý: IC này kích ở <strong>cạnh lên</strong> của CPU/CPD, khác 74LS90 kích cạnh xuống.</span>"),
    p("<strong>Thử ngay:</strong> chọn loại IC, đặt MR và " + PLB + ", rồi bấm xung. Thử bấm CPU khi " + PLB + " = 0 để xem vì sao xung bị bỏ qua."),
    ic192Widget(),
    p("<strong>Tóm ý:</strong> 74LS192/193 = đồng bộ, hai chân xung CPU/CPD, ưu tiên MR &gt; " + PLB + " &gt; đếm; " + PLB + " tích cực mức 0."),
  ]);
}

function ic192Widget() {
  const st = { type: 193, mr: 0, plb: 1, P: 5, q: 0, msg: "Bắt đầu ở 0000." };
  const host = el("div");
  const root = el("div", { class: "card", style: { padding: "12px" } }, [host]);
  const maxV = () => (st.type === 192 ? 9 : 15);

  function applyAsync() {
    if (st.mr) { st.q = 0; return "MR = 1: xóa về 0000 ngay."; }
    if (st.plb === 0) { st.q = st.P; return `${ov("PL")} = 0: nạp P = ${stateStr(st.P, 4)} vào Q ngay, không chờ xung.`; }
    return null;
  }
  function count(dir) {
    const name = dir > 0 ? "CPU" : "CPD";
    if (st.mr) { st.msg = `Xung ${name} bị bỏ qua vì MR = 1 (xóa có ưu tiên cao nhất).`; return; }
    if (st.plb === 0) { st.msg = `Xung ${name} bị bỏ qua vì ${ov("PL")} = 0 (đang nạp, ưu tiên hơn đếm).`; return; }
    const before = st.q, m = maxV() + 1;
    st.q = (st.q + dir + m) % m;
    st.msg = `Xung ${name} ↑ (chân còn lại = 1): ${before} → ${st.q}.`;
    if (dir > 0 && before === maxV()) st.msg += ` Tràn: ${TCUB} phát xung sang tầng sau.`;
    if (dir < 0 && before === 0) st.msg += ` Mượn: ${TCDB} phát xung sang tầng sau.`;
  }

  function render() {
    clear(host);
    host.appendChild(el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center", marginBottom: "8px" } }, [
      el("span", { class: "small", style: { fontWeight: "600" }, text: "IC:" }),
      el("select", {
        onchange: (e) => { st.type = Number(e.target.value); st.q = 0; st.P = Math.min(st.P, maxV()); st.msg = "Đổi loại IC: về 0000."; render(); },
      }, [
        el("option", { value: "193", text: "74LS193 (nhị phân 0…15)", selected: st.type === 193 }),
        el("option", { value: "192", text: "74LS192 (BCD 0…9)", selected: st.type === 192 }),
      ]),
      el("span", { class: "small", style: { fontWeight: "600" }, text: "Giá trị đặt trước P:" }),
      el("select", { onchange: (e) => { st.P = Number(e.target.value); const m = applyAsync(); if (m) st.msg = m; render(); } },
        Array.from({ length: maxV() + 1 }, (_, i) => el("option", { value: String(i), text: `${i} (${stateStr(i, 4)})`, selected: st.P === i }))),
    ]));
    host.appendChild(el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "8px" } }, [
      el("button", {
        class: "btn btn-outline btn-sm mono", style: { background: st.mr ? COLORS.logic1Bg : COLORS.logic0Bg },
        onclick: () => { st.mr ^= 1; st.msg = applyAsync() || "MR = 0: không xóa."; render(); }, text: `MR = ${st.mr}`,
      }),
      el("button", {
        class: "btn btn-outline btn-sm mono", style: { background: st.plb ? COLORS.logic1Bg : COLORS.logic0Bg },
        onclick: () => { st.plb ^= 1; st.msg = applyAsync() || "PL̅ = 1: không nạp; sẵn sàng đếm."; render(); }, text: `PL̅ = ${st.plb}`,
      }),
      btn("CPU ↑ (đếm lên)", () => { count(1); render(); }),
      btn("CPD ↑ (đếm xuống)", () => { count(-1); render(); }),
    ]));
    host.appendChild(el("div", { style: { display: "flex", gap: "8px", justifyContent: "center", alignItems: "center", flexWrap: "wrap", margin: "8px 0" } }, [
      bitLamp("Q3", (st.q >> 3) & 1), bitLamp("Q2", (st.q >> 2) & 1), bitLamp("Q1", (st.q >> 1) & 1), bitLamp("Q0", st.q & 1),
      el("div", { class: "mono", style: { fontSize: "22px", fontWeight: "700", marginLeft: "10px" }, text: `= ${st.q}` }),
    ]));
    const mode = st.mr ? "Chế độ: xóa" : st.plb === 0 ? "Chế độ: nạp" : "Chế độ: sẵn sàng đếm (CPU hoặc CPD)";
    host.appendChild(el("div", { class: "small", style: { textAlign: "center", color: COLORS.text2 }, html: `<strong>${mode}.</strong> ${st.msg}` }));
  }
  render();
  return root;
}

// ---------------------------------------------------------------------------
// Ghép tầng: lý do cạnh xuống của Q3
// ---------------------------------------------------------------------------
function secCascadeConcept() {
  const rows = [];
  for (let u = 6; u <= 9; u++) rows.push([String(u), stateStr(u, 4), String((u >> 3) & 1), "—"]);
  rows.push(["0 (sau 9)", "0000", "0", "<strong>1 → 0 (cạnh xuống)</strong>"]);
  return el("div", {}, [
    el("h3", { text: "Ghép tầng: chữ số hàng chục nhận xung từ đâu?" }),
    p("<strong>Ghép tầng</strong> (counter cascading) là nối ngõ ra của mạch đếm này vào ngõ xung của mạch đếm kia, để hai mạch cùng đếm một con số dài hơn. Với hai chữ số thập phân, mỗi chữ số là một mạch đếm BCD: <em>tầng đơn vị</em> nhận xung từ bên ngoài, <em>tầng chục</em> nhận xung từ tầng đơn vị."),
    p("Câu hỏi là: lấy chân nào của tầng đơn vị, và kích ở cạnh nào? Tầng chục chỉ được tăng <strong>đúng một lần</strong> khi đơn vị chuyển từ 9 về 0, và không được tăng ở lúc nào khác. Hãy xem Q3 của tầng đơn vị:"),
    tbl(["Đơn vị (TP)", "Q3Q2Q1Q0", "Q3", "Q3 vừa đổi"], [
      ["6", "0110", "0", "—"], ["7", "0111", "0", "—"],
      ["8", "1000", "1", "0 → 1 (cạnh lên)"], ["9", "1001", "1", "—"],
      ["0 (sau 9)", "0000", "0", "<strong>1 → 0 (cạnh xuống)</strong>"],
    ], { fontSize: "13px", hl: (i) => i === 4 }),
    el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
      el("strong", { text: "Điểm mấu chốt: " }),
      el("span", { html: "trong dãy BCD 0…9, Q3 chỉ bằng 1 ở hai số 8 và 9. Nó đi <em>lên</em> khi đơn vị chuyển 7 → 8 (chưa tràn!) và đi <em>xuống</em> khi 9 → 0 (đúng lúc tràn). Vì tầng chục của 74LS90 kích ở cạnh xuống, nối <strong>Q3 đơn vị → CP0 tầng chục</strong> làm tầng chục tăng đúng một lần mỗi 10 xung." }),
    ]),
    p("Nối Q0 thì sao? Q0 đổi mỗi xung, nên tầng chục sẽ tăng nhanh gấp rất nhiều lần. Nối Q1 hay Q2 cũng đổi nhiều lần trong một chu kỳ 0…9. Chỉ Q3 (cạnh xuống) rơi đúng một lần."),
    p("Giản đồ thời gian của 20 xung đầu (mỗi cột là một chu kỳ CK; Q3 đơn vị rơi ở xung 10 và 20 — ngay lúc đó Q0 của tầng chục đổi):"),
    el("div", { class: "card", style: { padding: "8px", overflowX: "auto" } }, [cascadeWave()]),
    p("<strong>Tóm ý:</strong> ghép tầng thập phân = Q3 tầng đơn vị nối vào ngõ xung tầng chục, kích cạnh xuống. Cạnh lên của Q3 xảy ra ở 7 → 8 nên dùng nó là sai (ta sẽ thấy ở ví dụ 3)."),
    card("card-soft-butter", [
      el("strong", { text: "Liên hệ với IC 74LS192/193: " }),
      el("span", { html: "khi ghép các IC này, không cần tự tìm cạnh xuống như trên: nối " + TCUB + " tầng thấp vào CPU tầng cao (đếm lên) hoặc " + TCDB + " tầng thấp vào CPD tầng cao (đếm xuống). Hai ngõ ra này đã làm sẵn việc phát hiện tràn/mượn." }),
    ], { marginTop: "8px" }),
  ]);
}

function cascadeWave() {
  const steps = 20;
  const ks = Array.from({ length: steps }, (_, j) => j + 1);
  const signals = [
    { name: "CK", kind: "clock", values: ks.map(() => 1) },
    { name: "Q3 đơn vị", kind: "bit", role: "output", initial: 0, values: ks.map((k) => (((k % 10) >> 3) & 1)) },
    { name: "Q0 chục", kind: "bit", role: "output", initial: 0, values: ks.map((k) => Math.floor(k / 10) & 1) },
  ];
  return timingDiagram({ signals, steps, mode: "period", edge: "falling", width: 680, showValues: true, labels: ks.map(String) });
}

// ============================================================================
// 4. Ví dụ từng bước
// ============================================================================
// Hai chữ số sau n xung vào, bắt đầu từ 00.
function run(n, tensEdge = "falling", tensLimit = 10) {
  let s = { units: 0, tens: 0 };
  for (let k = 0; k < n; k++) s = bcdCascadeStep(s, { tensEdge, tensLimit });
  return s;
}
const two = (s) => `${s.tens}${s.units}`;

function secExamples() {
  // Ví dụ 1: 10 xung đầu của 74LS90 BCD.
  const rows1 = [["0 (ban đầu)", "0000", "0"]];
  for (let k = 1; k <= 10; k++) rows1.push([String(k), stateStr(k % 10, 4), String(k % 10)]);

  // Ví dụ 2 và 3: hiển thị sau n xung, cạnh xuống (đúng) và cạnh lên (sai).
  const pulses = [8, 9, 10, 12, 18, 19, 20, 99, 100];
  const rows23 = pulses.map((n) => {
    const good = two(run(n, "falling")), bad = two(run(n, "rising"));
    const exp = String(n % 100).padStart(2, "0");
    return [String(n), exp, good, `<span style="color:${bad === exp ? "inherit" : COLORS.roseDeep};font-weight:${bad === exp ? 400 : 700}">${bad}${bad === exp ? "" : " (sai)"}</span>`];
  });

  return section(
    "Ví dụ từng bước",
    card("card-soft-lavender", [
      el("h3", { text: "Ví dụ 1: một 74LS90 làm mạch đếm BCD", style: { marginTop: 0 } }),
      el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
        el("li", { html: "<strong>Nối dây:</strong> xung CK vào CP0; Q0 nối vào CP1; MR1, MR2, MS1, MS2 nối mass (không xóa, không đặt). Lý do nối mass: các chân này tích cực mức 1, để mức 0 thì chúng không làm gì cả." }),
        el("li", { html: "<strong>Trạng thái đầu:</strong> 0000. Mỗi xung (cạnh xuống của CK) làm Q0 đổi trạng thái; mỗi lần Q0 rơi 1 → 0 thì khối chia 5 tăng 1." }),
        el("li", { html: "Kết quả 10 xung đầu: xem bảng dưới. Xung thứ 9 cho 1001. Xung thứ 10: Q0 rơi 1 → 0 và khối chia 5 đang ở 4 nên quay về 0, được 0000." }),
        el("li", { html: "<strong>Vì sao đúng:</strong> khối chia 5 chỉ có 5 trạng thái, nhân với hai trạng thái của Q0 là đủ 10 trạng thái BCD, không dùng 1010…1111 (nên không cần cổng reset như bài 54)." }),
      ]),
      tbl(["Xung thứ", "Q3Q2Q1Q0", "TP"], rows1, { fontSize: "13px", hl: (i) => i === 10 }),
      el("p", { class: "small text-2", style: { marginBottom: 0, marginTop: "8px" }, html: "<strong>Tự thử:</strong> nếu chỉ nối CK vào CP0 mà quên nối Q0 vào CP1, Q3Q2Q1Q0 sẽ ra sao sau 4 xung? Dự đoán rồi kiểm tra bằng IC ảo ở trên (chọn \"quên nối Q0 → CP1\")." }),
    ]),
    card("card-soft-mint", [
      el("h3", { text: "Ví dụ 2: ghép hai tầng, tầng chục lấy cạnh xuống của Q3", style: { marginTop: 0 } }),
      el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
        el("li", { html: "<strong>Nối dây:</strong> CK → CP0 của IC đơn vị; Q3 của IC đơn vị → CP0 của IC chục (cả hai IC đều nối Q0 → CP1 như ví dụ 1). Đầu ra hai IC đưa tới hai LED 7 đoạn (qua mạch giải mã bài 24)." }),
        el("li", { html: "<strong>Xung 1 đến 8:</strong> chỉ tầng đơn vị đếm: 01, 02, …, 08. Q3 đơn vị lên 1 ở xung 8 nhưng tầng chục kích cạnh <em>xuống</em> nên bỏ qua." }),
        el("li", { html: "<strong>Xung 9:</strong> 09 (Q3 vẫn bằng 1, không đổi)." }),
        el("li", { html: "<strong>Xung 10:</strong> đơn vị 9 → 0, Q3 đi 1 → 0 (cạnh xuống) ⇒ tầng chục tăng 0 → 1. Hiển thị <strong>10</strong>. Vậy 10 xung vào ra đúng 10." }),
        el("li", { html: "<strong>Xung 99</strong> hiển thị 99; <strong>xung 100</strong>: đơn vị 9 → 0 làm tầng chục 9 → 0 (BCD quay vòng), hiển thị <strong>00</strong>. Mạch chỉ nhớ hai chữ số." }),
      ]),
      el("p", { class: "small text-2", style: { marginBottom: 0, marginTop: "8px" }, html: "<strong>Tự thử (biến thể):</strong> với mạch 00–99, xung thứ 100 hiển thị gì? Xung thứ 101? <details style='display:inline'><summary style='cursor:pointer;display:inline;font-weight:600'>Đáp án</summary> Xung 100 hiển thị 00 (đã nêu ở trên); xung 101 hiển thị 01, vì sau đó mạch lại đếm từ 00.</details>" }),
    ]),
    card("card-soft-peach", [
      el("h3", { text: "Ví dụ 3: nếu tầng chục kích cạnh LÊN của Q3 thì sao?", style: { marginTop: 0 } }),
      p("Giả sử nối nhầm để tầng chục tăng khi Q3 đơn vị đi <strong>0 → 1</strong>. Sự kiện này xảy ra ở 7 → 8, tức <em>sớm hai xung</em> so với lúc tràn. So sánh hai cách nối với cùng một số xung vào:"),
      tbl(["Số xung vào", "Hiển thị đúng", "Kích cạnh xuống của Q3 (đúng)", "Kích cạnh lên của Q3 (sai)"], rows23, { fontSize: "13px" }),
      el("ul", { style: { lineHeight: "1.8", margin: "8px 0 0" } }, [
        el("li", { html: "Sau 8 xung: đơn vị 8, và vì Q3 vừa lên nên chục 1 ⇒ <strong>18</strong> thay vì 08." }),
        el("li", { html: "Sau 10 xung: 10, trông vẫn đúng (chục đã được cộng sớm ở xung 8, và xung 10 không cộng thêm). Chính điều này làm lỗi dễ lọt qua nếu chỉ thử ở vài số." }),
        el("li", { html: "Sau 18 xung: chục đã tăng ở xung 8 và 18 ⇒ <strong>28</strong> thay vì 18." }),
      ]),
      p("<strong>Kết luận:</strong> lỗi chỉ biểu hiện trong các khoảng x8, x9 (08, 09, 18, 19, …): hiển thị hơn thực tế 10. Phải dùng cạnh xuống của Q3."),
    ]),
    card("card-soft-sky", [
      el("h3", { text: "Ví dụ 4: đếm giây 00–59", style: { marginTop: 0 } }),
      el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
        el("li", { html: "<strong>Tầng đơn vị:</strong> 74LS90 nối BCD (mod 10) như ví dụ 1." }),
        el("li", { html: "<strong>Tầng chục:</strong> chữ số hàng chục chỉ được 0…5, nên dùng 74LS90 nối <strong>mod 6</strong>: Q0 → CP1, MR1 = Q1 chục, MR2 = Q2 chục." }),
        el("li", { html: "<strong>Ghép:</strong> Q3 đơn vị → CP0 tầng chục (cạnh xuống, như ví dụ 2)." }),
        el("li", { html: "<strong>Kiểm tra:</strong> xung 9 → 09; xung 10 → 10; xung 59 → 59 (chục = 0101, đơn vị = 1001). Xung 60: đơn vị 9 → 0 làm Q3 rơi, chục tăng 0101 → 0110 ⇒ Q1 = Q2 = 1 ⇒ MR1·MR2 = 1 ⇒ chục tự xóa về 0000. Hiển thị <strong>00</strong>, đúng cho đồng hồ giây." }),
      ]),
      el("p", { class: "small text-2", style: { marginBottom: 0, marginTop: "8px" }, html: "<strong>Tự thử:</strong> muốn đếm 00–39 thì tầng chục cần là mạch mod mấy, và reset ở trạng thái nào? <details style='display:inline'><summary style='cursor:pointer;display:inline;font-weight:600'>Đáp án</summary> Mod 4: chục đếm 0…3 và reset ở 4 = 0100. Chỉ Q2 bằng 1 trong 0100 (và 0…3 đều có Q2 = 0), nên nối cả MR1 lẫn MR2 vào Q2.</details>" }),
    ]),
    p("<strong>Tóm ý:</strong> mỗi chữ số một IC; đơn vị mod 10, chục mod 10 (00–99) hoặc mod 6 (00–59); tầng chục luôn lấy Q3 đơn vị, cạnh xuống."),
    card("card-soft-butter", [
      el("h3", { text: "Ví dụ thực tế: bộ đếm sản phẩm trên băng chuyền", style: { marginTop: 0 } }),
      el("ul", { style: { lineHeight: "1.8", margin: 0 } }, [
        el("li", { html: "Một cảm biến quang đặt cạnh băng chuyền: mỗi chai đi qua chắn tia sáng một lần, tạo ra <strong>một xung</strong>." }),
        el("li", { html: "Các xung này đi vào hai tầng đếm BCD ghép như ví dụ 2, rồi hiển thị trên hai LED 7 đoạn: người vận hành đọc được số chai đã qua (00–99)." }),
        el("li", { html: "Nếu tầng chục kích sai cạnh, màn hình nhảy sớm: bộ đếm báo 18 trong khi mới qua 8 chai. Số sản phẩm sai ⇒ đóng gói sai thùng." }),
        el("li", { html: "Mạch này chỉ đếm tới 99 rồi về 00, nên muốn đếm nhiều hơn phải ghép thêm tầng (cùng cách: Q3 tầng trước → xung tầng sau)." }),
      ]),
      el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "<strong>Hãy thử:</strong> dùng \"Bảng đếm hai chữ số\" ở mục sau: bấm +1 chín lần rồi một lần nữa, mô tả 10 chai đã qua trên màn hình." }),
    ]),
  );
}

// ============================================================================
// 5. Minh họa tương tác: bảng đếm hai chữ số
// ============================================================================
function secDemo() {
  return section(
    "Minh họa: Bảng đếm hai chữ số",
    p("Hai chữ số LED 7 đoạn ở dưới được điều khiển bởi hai tầng đếm BCD (4 đèn tròn dưới mỗi chữ số là Q3Q2Q1Q0 của tầng đó; trong mạch thật, mạch giải mã 7 đoạn ở bài 24 đổi 4 bit này thành các đoạn a…g). Hãy làm theo:"),
    el("ol", { style: { lineHeight: "1.8" } }, [
      el("li", { html: "Để <strong>00–99</strong> và <strong>cạnh xuống</strong>: bấm +1 chín lần rồi thêm một lần. Đoán trước: chữ số hàng chục đổi ở xung nào?" }),
      el("li", { html: "Chuyển sang <strong>cạnh lên</strong>, Reset, rồi bấm +1 tám lần. So sánh số xung đã vào với số hiển thị." }),
      el("li", { html: "Chọn <strong>00–59</strong>, bấm +10 sáu lần: hàng chục tự về 0 ở xung 60." }),
    ]),
    boardWidget(),
    p("<strong>Tóm ý:</strong> số hiển thị phải luôn bằng số xung (lấy phần dư khi quay vòng). Nếu lệch, mạch ghép tầng đang sai — ở đây là chọn nhầm cạnh của Q3."),
  );
}

function boardWidget() {
  const st = { units: 0, tens: 0, count: 0, mode: 99, edge: "falling", msg: "Chưa có xung nào.", timer: null };
  const host = el("div");
  const root = el("div", { class: "card", style: { padding: "12px" } }, [host]);

  function stop() { if (st.timer) { clearInterval(st.timer); st.timer = null; } }
  function pulseOnce() {
    const before = st.units;
    const r = bcdCascadeStep({ units: st.units, tens: st.tens }, { tensEdge: st.edge, tensLimit: st.mode === 99 ? 10 : 6 });
    const q3b = (before >> 3) & 1, q3a = (r.units >> 3) & 1;
    st.units = r.units; st.tens = r.tens; st.count += 1;
    st.msg = `Xung thứ ${st.count}: đơn vị ${before} → ${r.units}; Q3 đơn vị ${q3b} → ${q3a}. ` +
      (r.carry ? "Đây là cạnh mà tầng chục chờ ⇒ chục được kích." : "Tầng chục không được kích.");
  }
  function reset() { stop(); st.units = 0; st.tens = 0; st.count = 0; st.msg = "Đã reset: 00, số xung = 0."; }

  function digit(label, d) {
    const q = [3, 2, 1, 0].map((i) => bitLamp(`Q${i}`, (d >> i) & 1));
    return el("div", { style: { textAlign: "center" } }, [
      el("div", { class: "small", style: { fontWeight: "600", marginBottom: "4px" }, text: label }),
      el("div", { style: { display: "flex", justifyContent: "center" } }, [sevenSegSVG(digitSegments(d), { size: 0.75 })]),
      el("div", { style: { display: "flex", gap: "2px", justifyContent: "center", marginTop: "6px", transform: "scale(0.85)" } }, q),
    ]);
  }

  function render() {
    clear(host);
    const wrong = st.edge === "rising";
    host.appendChild(el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginBottom: "10px" } }, [
      el("span", { class: "small", style: { fontWeight: "600" }, text: "Kiểu đếm:" }),
      el("select", { onchange: (e) => { st.mode = Number(e.target.value); reset(); render(); } }, [
        el("option", { value: "99", text: "00–99 (tầng chục mod 10)", selected: st.mode === 99 }),
        el("option", { value: "59", text: "00–59 (tầng chục mod 6)", selected: st.mode === 59 }),
      ]),
      el("span", { class: "small", style: { fontWeight: "600" }, text: "CK tầng chục:" }),
      el("select", { onchange: (e) => { st.edge = e.target.value; reset(); render(); } }, [
        el("option", { value: "falling", text: "cạnh xuống của Q3", selected: st.edge === "falling" }),
        el("option", { value: "rising", text: "cạnh lên của Q3", selected: st.edge === "rising" }),
      ]),
    ]));

    host.appendChild(el("div", { style: { display: "flex", gap: "28px", justifyContent: "center", flexWrap: "wrap", padding: "10px", background: COLORS.surface2, borderRadius: "12px" } }, [
      digit("Chục", st.tens), digit("Đơn vị", st.units),
    ]));

    host.appendChild(el("div", { style: { display: "flex", gap: "6px", justifyContent: "center", flexWrap: "wrap", marginTop: "10px" } }, [
      btn("+1 xung", () => { stop(); pulseOnce(); render(); }),
      btn("+10 xung", () => { stop(); for (let i = 0; i < 10; i++) pulseOnce(); st.msg = `Đã đưa thêm 10 xung (tổng ${st.count}).`; render(); }),
      btn(st.timer ? "Dừng" : "Chạy", () => {
        if (st.timer) { stop(); } else {
          st.timer = setInterval(() => { if (!root.isConnected) { stop(); return; } pulseOnce(); render(); }, 350);
        }
        render();
      }),
      btn("Reset", () => { reset(); render(); }),
    ]));

    const shown = `${st.tens}${st.units}`;
    const expected = String(st.count % (st.mode === 99 ? 100 : 60)).padStart(2, "0");
    const ok = shown === expected;
    host.appendChild(el("div", {
      class: "card",
      style: { marginTop: "10px", padding: "10px", textAlign: "center", background: ok ? COLORS.successBg : COLORS.errorBg, border: `2px solid ${ok ? COLORS.success : COLORS.error}` },
    }, [
      el("div", { class: "mono", html: `Số xung đã vào: <strong>${st.count}</strong> &nbsp;|&nbsp; hiển thị đúng phải là: <strong>${expected}</strong> &nbsp;|&nbsp; đang hiển thị: <strong>${shown}</strong>` }),
      el("div", { style: { fontWeight: "700", marginTop: "4px" }, text: ok ? "Khớp." : "LỆCH: hiển thị sai so với số xung đã đưa vào!" }),
    ]));
    host.appendChild(el("div", { class: "small", style: { textAlign: "center", marginTop: "8px", color: COLORS.text2 }, text: st.msg }));
    if (wrong && !ok) host.appendChild(el("div", { class: "small", style: { textAlign: "center", marginTop: "4px", color: COLORS.text2 }, html: "Vì tầng chục kích ở cạnh <strong>lên</strong> của Q3, nó tăng ở 7 → 8 chứ không phải ở 9 → 0." }));
  }
  render();
  return root;
}

// ============================================================================
// 6. Lỗi thường gặp
// ============================================================================
function secMistakes() {
  const c = (title, html) => el("div", { class: "card card-soft-peach" }, [
    el("h3", { text: title, style: { marginTop: 0 } }),
    el("p", { html }),
  ]);
  return section(
    "Lỗi thường gặp",
    el("div", { class: "grid grid-2" }, [
      c("❶ Quên nối Q0 → CP1 (74LS90)", "Khi đó IC chỉ chia 2 (xung vào CP0) hoặc chỉ chia 5 (xung vào CP1), không đếm được 0…9. Hãy kiểm tra: BCD cần <strong>cả hai</strong> dây: CK → CP0 và Q0 → CP1."),
      c("❷ Nhầm mức tích cực của " + PLB, "Chân nạp của 74LS192/193 tích cực mức <strong>0</strong> (" + PLB + "), còn tín hiệu PL ở mạch đặt trước (bài 58) tích cực mức 1. Thấy gạch trên là biết tích cực mức thấp."),
      c("❸ Nối tầng chục sai chân hoặc sai cạnh", "Nối vào Q0, Q1, Q2 thì tầng chục đổi quá sớm/quá nhiều lần. Nối Q3 nhưng kích cạnh lên thì tăng ở 7 → 8. Đúng: <strong>Q3 đơn vị, cạnh xuống</strong>."),
      c("❹ Để chân MR/MS lơ lửng hoặc nối mức 1", "Muốn đếm bình thường, MR1, MR2, MS1, MS2 của 74LS90 phải ở mức 0 (nối mass). Chỉ cần MS1 = MS2 = 1 thì mạch bị giữ ở 1001 và xung không có tác dụng."),
    ]),
    el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
      el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
      el("span", { html: "hình sơ đồ ký hiệu IC đếm ở phần giới thiệu IC (Hình 7-45) trong giáo trình có chú thích \"Sơ đồ kí hiệu IC mã hóa\" (và lặp lại hai lần). Đó là chú thích nhầm: các hình đó là IC <strong>đếm</strong>, không phải IC mã hóa." }),
    ]),
  );
}

// ============================================================================
// 7. Quiz
// ============================================================================
function quiz() {
  return quizSection("counter-ics", [
    {
      prompt: "74LS90 muốn đếm BCD (0…9) thì nối thế nào?",
      options: [
        { label: "CK vào CP0, Q0 nối vào CP1" },
        { label: "CK vào CP1, Q3 nối vào CP0" },
        { label: "CK vào cả CP0 và CP1" },
        { label: "MR1 = MR2 = 1" },
      ],
      answer: 0,
      hint: "Khối chia 2 là bit thấp nhất; khối chia 5 là các bit trên.",
      explanation: "Xung vào CP0 (chia 2, ngõ ra Q0); mỗi lần Q0 rơi 1 → 0 thì khối chia 5 (CP1) tăng 1 ⇒ 2 × 5 = 10 trạng thái. Đáp án còn lại: nối CK vào cả hai chân làm hai khối đếm cùng lúc, còn MR1 = MR2 = 1 là xóa mạch về 0.",
    },
    {
      prompt: "74LS90 có MS1 = MS2 = 1 thì ngõ ra Q3Q2Q1Q0 là?",
      options: [{ label: "0000" }, { label: "1001" }, { label: "1111" }, { label: "Đếm bình thường" }],
      answer: 1,
      hint: "MS là master set: đặt về một giá trị cố định, không phải 0.",
      explanation: "Với 74LS90, MS1·MS2 = 1 đặt ngõ ra về 9 = 1001, ngay lập tức và bất kể xung.",
    },
    {
      prompt: "74LS193: MR = 0, " + PLB + " = 1, CPD = 1, và CPU có một cạnh lên. Mạch làm gì?",
      options: [{ label: "Đếm lên" }, { label: "Đếm xuống" }, { label: "Nạp P0…P3" }, { label: "Xóa về 0000" }],
      answer: 0,
      hint: "Tra bảng Mode Select: MR = L, " + PLB + " = H thì xét CPU/CPD.",
      explanation: "MR = 0 nên không xóa; " + PLB + " = 1 nên không nạp. Xung có ở CPU (và CPD = 1) ⇒ đếm lên. Đếm xuống cần xung ở CPD khi CPU = 1.",
    },
    {
      prompt: "Ghép hai tầng BCD (IC kích cạnh xuống). Tầng chục nên lấy xung từ đâu để đếm đúng 00–99?",
      options: [{ label: "Q0 của tầng đơn vị" }, { label: "Q3 của tầng đơn vị" }, { label: ov("Q3") + " của tầng đơn vị" }, { label: "Xung CK chung với tầng đơn vị" }],
      answer: 1,
      hint: "Chỉ một lần trong chu kỳ 0…9, tín hiệu đó đi từ 1 xuống 0.",
      explanation: `Q3 đơn vị đi 1 → 0 đúng một lần, khi 9 → 0, nên tầng chục tăng 1 đúng lúc tràn. Q0 đổi mỗi xung; ${ov("Q3")} đi 1 → 0 ở 7 → 8 (sớm); CK chung làm chục đếm cùng nhịp với đơn vị.`,
    },
    {
      prompt: "Dùng 74LS90 làm chữ số hàng chục của đồng hồ giây (0…5): nối MR1 và MR2 với những tín hiệu nào?",
      options: [{ label: "Q0 và Q1" }, { label: "Q1 và Q2" }, { label: "Q2 và Q3" }, { label: "Q3 và Q0" }],
      answer: 1,
      hint: "Trạng thái reset là 6 = 0110. Bit nào bằng 1?",
      explanation: "6 = 0110 có Q1 = Q2 = 1, và các số 0…5 không có số nào có cả Q1 lẫn Q2 bằng 1. Nên MR1 = Q1, MR2 = Q2 reset đúng khi chạm 6.",
    },
  ]);
}

// ============================================================================
// 8. Bài tập
// ============================================================================
function secExercises() {
  return section(
    "Bài tập tự luyện",
    p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
    exercise(
      "Bài 1 (cơ bản)",
      "74LS90 nối BCD, bắt đầu ở 0000. Liệt kê Q3Q2Q1Q0 sau mỗi xung trong 10 xung đầu và vẽ (hoặc viết) dạng sóng Q0, Q1, Q2, Q3.",
      ["Mỗi xung cộng 1, theo mã BCD.", "Xung thứ 10 làm 1001 → 0000: khối chia 5 từ 4 về 0."],
      "Sau xung 1…10: 0001, 0010, 0011, 0100, 0101, 0110, 0111, 1000, 1001, 0000.<br>Q0: 1 0 1 0 1 0 1 0 1 0; Q1: 0 1 1 0 0 1 1 0 0 0; Q2: 0 0 0 1 1 1 1 0 0 0; Q3: 0 0 0 0 0 0 0 1 1 0. (Mỗi cột là một xung.)",
    ),
    exercise(
      "Bài 2 (vừa)",
      "Nối 74LS90 thành mạch đếm mod 6 và liệt kê trạng thái trong 6 xung đầu, bắt đầu từ 0000. Trạng thái nào thoáng qua?",
      ["Cần reset khi chạm 6 = 0110. Nối chân nào?", "Các số 0…5 có cả Q1 và Q2 bằng 1 không?"],
      "Nối Q0 → CP1, MR1 = Q1, MR2 = Q2. Sau xung 1…6: 0001, 0010, 0011, 0100, 0101, rồi (0110 thoáng qua) → 0000. Trạng thái 0110 chỉ tồn tại rất ngắn vì vừa xuất hiện thì MR1·MR2 = 1 xóa ngay.",
    ),
    exercise(
      "Bài 3 (khó)",
      "Thiết kế (chỉ cần sơ đồ khối) khối đếm phút–giây hiển thị trên 4 LED 7 đoạn.",
      [
        "Mỗi chữ số cần một mạch đếm riêng và một mạch giải mã 7 đoạn (bài 24).",
        "Hàng đơn vị đếm 0…9, hàng chục của giây và phút đếm 0…5.",
        "Khi chục giây tràn (5 → 0) thì phải kích đơn vị phút.",
      ],
      "Chuỗi bốn tầng: giây đơn vị (mod 10) → giây chục (mod 6) → phút đơn vị (mod 10) → phút chục (mod 6). Xung 1 Hz vào giây đơn vị. Mỗi tầng lấy xung từ <strong>cạnh xuống của bit cao nhất tầng trước</strong>: giây chục ← Q3 giây đơn vị; phút đơn vị ← Q2 giây chục (Q2 của mạch mod 6 đi 1 → 0 đúng khi 5 → 0); phút chục ← Q3 phút đơn vị. Mỗi mạch đếm đưa Q3Q2Q1Q0 qua một IC giải mã 7 đoạn tới LED của nó.",
    ),
    exercise(
      "Bài 4 (giải thích bằng lời)",
      "So sánh hai cách nối tầng chục của mạch đếm 00–99: kích cạnh xuống của Q3 đơn vị và kích cạnh lên của Q3 đơn vị. Vì sao cách thứ hai làm hiển thị sai?",
      ["Q3 đơn vị đi lên ở số nào? Đi xuống ở số nào?"],
      "Q3 đơn vị lên 1 khi đếm tới 8 (7 → 8) và về 0 khi 9 → 0. Kích cạnh xuống thì tầng chục tăng đúng lúc tràn. Kích cạnh lên thì tầng chục tăng sớm hai xung, ngay ở số 8, nên hiển thị lệch 10 trong khoảng x8, x9 (08 thành 18, 19 thành 29, …).",
    ),
  );
}

// ============================================================================
// 9. Tóm tắt
// ============================================================================
function secSummary() {
  return section(
    "Tóm tắt",
    summary(null, [
      "IC đếm tích hợp sẵn FF, chân xóa (MR), đặt (MS) hoặc nạp: ta chỉ cần đọc <strong>bảng chức năng</strong> và nối chân đúng.",
      "<strong>74LS90 = chia 2 + chia 5</strong>: nối Q0 → CP1 để đếm BCD; MR xóa về 0, MS đặt về 9; thêm MR1 = Q1, MR2 = Q2 thành mod 6. 74LS93 cùng kiểu, đếm tới 15; 74LS92 là mod 12.",
      "<strong>74LS192/193</strong>: đếm đồng bộ lên/xuống (CPU/CPD), ưu tiên MR &gt; " + PLB + " &gt; đếm; " + PLB + " tích cực mức 0; " + TCUB + "/" + TCDB + " để ghép tầng.",
      "<strong>Ghép tầng thập phân:</strong> Q3 tầng đơn vị → xung tầng chục, kích cạnh xuống; cạnh lên của Q3 xảy ra ở 7 → 8 nên làm hiển thị sai. Ứng dụng thực tế: bộ đếm sản phẩm trên băng chuyền, đồng hồ số.",
      "Bài sau (chương 8): thay vì dùng IC có sẵn, ta tự <strong>thiết kế mạch đếm đồng bộ</strong> với trình tự đếm bất kỳ bằng bảng kích thích và bìa Karnaugh.",
    ]),
  );
}

