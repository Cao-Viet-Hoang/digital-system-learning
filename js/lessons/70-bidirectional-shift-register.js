// Lesson 70: Thanh ghi dịch hai chiều và phép xoay (C9-L5).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { sub } from "../utils/mux.js";
import { simulate, shiftRegisterWidget } from "../utils/shift-register.js";

// Tiêu đề cột / nhãn dùng nhiều lần: R/L̅ (gạch trên chữ L).
const RL = `R/${ov("L")}`;
const Rbar = ov("R");

export default {
  id: "bidirectional-shift-register",
  order: 70,
  title: "Thanh ghi dịch hai chiều và phép xoay",
  subtitle: "Một tín hiệu chọn hướng dịch; nối ngõ ra về ngõ vào để bit quay vòng",
  objective:
    "Phân tích thanh ghi dịch hai chiều 4 bit có tín hiệu chọn hướng R/L (Right/Left); viết biểu thức D của từng tầng; lập bảng trạng thái khi đổi hướng dịch giữa chừng; thực hiện phép xoay phải/trái bằng cách nối ngõ ra nối tiếp về ngõ vào nối tiếp.",
  render,
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// Thẻ ví dụ từng bước (đề, các bước kèm "vì sao hợp lệ", kết quả, kiểm tra, lỗi thường gặp).
function exampleCard(title, { given, steps, result, check, mistake, extra }) {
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
      ...(extra ? [extra] : []),
    ]),
  ]);
}

// Hộp "Tự thử": đề + nút mở đáp án (người học dự đoán trước).
function tryBox(question, answer) {
  return el("div", { class: "card card-soft-butter", style: { marginTop: "12px" } }, [
    el("strong", { text: "Tự thử (hãy dự đoán trước khi mở đáp án): " }),
    el("span", { html: question }),
    el("details", { style: { marginTop: "6px" } }, [
      el("summary", { text: "Xem đáp án", style: { cursor: "pointer", fontWeight: "600" } }),
      el("div", { html: answer, style: { marginTop: "4px" } }),
    ]),
  ]);
}

function warnBox(title, html) {
  return el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
    el("strong", { text: title + " " }),
    el("span", { html }),
  ]);
}

// Bảng trạng thái dựng từ simulate() để số trên màn hình luôn khớp mô phỏng.
// steps = [{ mode, io }]; notes[k] = lời giải thích cho hàng k (tùy chọn).
function stateTable(q0, steps, notes = []) {
  const hist = simulate(q0, steps);
  const cellBg = (v) => (v === 1 ? COLORS.logic1Bg : COLORS.logic0Bg);
  const num = (v, bold) => el("td", { class: "mono", style: { textAlign: "center", background: cellBg(v), fontWeight: bold ? "700" : "400" }, text: String(v) });
  const dash = () => el("td", { style: { textAlign: "center" }, text: "–" });
  const rows = [
    el("tr", {}, [
      el("td", { class: "mono", style: { textAlign: "center" }, text: "đầu" }), dash(), dash(),
      ...hist[0].map((v) => num(v, true)), el("td", { class: "small", text: "" }),
    ]),
  ];
  steps.forEach((s, k) => {
    rows.push(el("tr", {}, [
      el("td", { class: "mono", style: { textAlign: "center" }, text: `CK${k + 1}` }),
      num(s.mode === "right" ? 1 : 0),
      num(s.io.ser),
      ...hist[k + 1].map((v) => num(v, true)),
      el("td", { class: "small", html: notes[k] || "" }),
    ]));
  });
  const head = ["Sau xung", RL, "SER", ...hist[0].map((_, i) => `Q${sub(i)}`), "Ghi chú"];
  return el("div", { style: { overflowX: "auto", maxWidth: "100%", marginTop: "8px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", minWidth: "320px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
      el("tbody", {}, rows),
    ]),
  ]);
}

// Bảng nhỏ liệt kê chuỗi trạng thái khi xoay (từ simulate).
function rotateTable(q0, mode, pulses) {
  const hist = simulate(q0, Array.from({ length: pulses }, () => ({ mode, io: {} })));
  const head = ["Sau xung", ...q0.map((_, i) => `Q${sub(i)}`)];
  const rows = hist.map((q, k) => el("tr", {}, [
    el("td", { class: "mono", style: { textAlign: "center" }, text: k === 0 ? "đầu" : `CK${k}` }),
    ...q.map((v) => el("td", { class: "mono", style: { textAlign: "center", background: v ? COLORS.logic1Bg : COLORS.logic0Bg, fontWeight: "700" }, text: String(v) })),
  ]));
  return el("div", { style: { overflowX: "auto", maxWidth: "100%", marginTop: "8px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", minWidth: "240px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, text: h })))]),
      el("tbody", {}, rows),
    ]),
  ]);
}

// ---------------------------------------------------------------------------
// Render
// ---------------------------------------------------------------------------

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Giải thích</strong> vai trò của tín hiệu " + RL + " trong thanh ghi dịch hai chiều." }),
        el("li", { html: "<strong>Viết</strong> biểu thức D cho từng tầng và <strong>tính</strong> trạng thái kế tiếp khi biết " + RL + ", SER." }),
        el("li", { html: "<strong>Lập</strong> bảng trạng thái khi đổi hướng dịch giữa chừng." }),
        el("li", { html: "<strong>Thực hiện</strong> phép xoay phải / xoay trái bằng cách nối ngõ ra nối tiếp về ngõ vào nối tiếp, và <strong>giải thích</strong> vì sao không mất bit." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Đèn chạy chữ: cần một thanh ghi hay hai?",
      p("Bảng đèn LED chạy chữ lúc thì cho chữ chạy sang phải, lúc thì chạy sang trái. Ta đã biết thanh ghi dịch phải (Q₀ → Q₃). Muốn dịch trái, có phải làm thêm một thanh ghi thứ hai, quay ngược chiều không?"),
      p("Không cần. Hãy nhìn một tầng flip-flop ở giữa chuỗi. Nó có <strong>hai hàng xóm</strong>: một người bên trái, một người bên phải. Dịch phải nghĩa là mỗi tầng <em>sao chép hàng xóm bên trái</em>. Dịch trái nghĩa là mỗi tầng <em>sao chép hàng xóm bên phải</em>. Chỉ cần mỗi tầng có một “công tắc chọn hàng xóm”, và cả bốn công tắc cùng bị một tín hiệu điều khiển."),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Ví von và chỗ khác thực tế: " }),
        el("span", { html: "giống một hàng người chuyền gạch mà ai cũng có thể nhận gạch từ bên trái <em>hoặc</em> bên phải, tùy hiệu lệnh “phải” hay “trái”. Khác thực tế ở chỗ: trong mạch, mọi tầng đổi <strong>cùng lúc</strong> tại cạnh lên của CK và lấy giá trị <strong>cũ</strong> của hàng xóm, không ai chờ ai." }),
      ]),
      p("<strong>Tóm ý:</strong> thanh ghi hai chiều = thanh ghi dịch + một bộ chọn hàng xóm ở mỗi tầng."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi: R/L̅ và biểu thức D =====
  container.appendChild(
    section(
      "Tín hiệu chọn hướng và mạch hai chiều",
      p("<strong>Thanh ghi dịch hai chiều (bidirectional shift register)</strong> là thanh ghi dịch có thể dịch cả hai hướng; hướng được chọn bằng một tín hiệu điều khiển từ bên ngoài. Bài này dùng thanh ghi 4 bit gồm bốn flip-flop D: FF0, FF1, FF2, FF3 với ngõ ra Q₀, Q₁, Q₂, Q₃ (FF0 nằm gần ngõ vào nối tiếp SER nhất, như các bài trước)."),
      p("Tín hiệu chọn hướng gọi là <strong>" + RL + "</strong> (đọc “R trên L gạch”, từ Right/Left). Chữ R là Right (phải), chữ L là Left (trái). Gạch trên chữ L nghĩa là: <em>Left tích cực ở mức 0</em>."),
      el("div", { style: { overflowX: "auto", maxWidth: "100%" } }, [
        el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "8px auto" } }, [
          el("thead", {}, [el("tr", {}, ["Giá trị " + RL, "Hướng dịch", "Dữ liệu chạy", "SER đi vào", "Ngõ ra nối tiếp"].map((h) => el("th", { html: h })))]),
          el("tbody", {}, [
            el("tr", {}, [
              el("td", { class: "mono", style: { textAlign: "center", background: COLORS.logic1Bg }, text: "1" }),
              el("td", { text: "dịch phải" }), el("td", { html: "Q₀ → Q₁ → Q₂ → Q₃" }), el("td", { html: "Q₀ (FF0)" }), el("td", { html: "Q₃" }),
            ]),
            el("tr", {}, [
              el("td", { class: "mono", style: { textAlign: "center", background: COLORS.logic0Bg }, text: "0" }),
              el("td", { text: "dịch trái" }), el("td", { html: "Q₃ → Q₂ → Q₁ → Q₀" }), el("td", { html: "Q₃ (FF3)" }), el("td", { html: "Q₀" }),
            ]),
          ]),
        ]),
      ]),
      p("<strong>Cách mạch hoạt động.</strong> Trước mỗi flip-flop có một MUX 2→1 (bài 25): đường chọn là " + RL + ", kênh 1 là hàng xóm bên trái, kênh 0 là hàng xóm bên phải. Hai tầng ở hai đầu không có hàng xóm ở một phía, nên phía đó nối với SER:"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>" + RL + " = 1</strong> (dịch phải): SER → FF0, Q₀ → FF1, Q₁ → FF2, Q₂ → FF3. Dữ liệu lấy ra ở Q₃." }),
        el("li", { html: "<strong>" + RL + " = 0</strong> (dịch trái): SER → FF3, Q₃ → FF2, Q₂ → FF1, Q₁ → FF0. Dữ liệu lấy ra ở Q₀." }),
      ]),
      p("Viết tắt R cho tín hiệu " + RL + " (nên " + Rbar + " = 1 khi dịch trái). Ngõ vào D của bốn tầng là:"),
      el("div", { class: "card mono", style: { padding: "14px", lineHeight: "2.0", fontSize: "15px", overflowX: "auto" } }, [
        el("div", { html: "D₀ = R·SER + " + Rbar + "·Q₁" }),
        el("div", { html: "D₁ = R·Q₀ + " + Rbar + "·Q₂" }),
        el("div", { html: "D₂ = R·Q₁ + " + Rbar + "·Q₃" }),
        el("div", { html: "D₃ = R·Q₂ + " + Rbar + "·SER" }),
      ]),
      p("Cách đọc: mỗi biểu thức có hai số hạng AND, và đúng một số hạng được “mở” (giống Y = " + ov("S") + "·I₀ + S·I₁ của MUX). Khi R = 1 thì " + Rbar + " = 0 nên số hạng chứa " + Rbar + " bị khóa; chỉ còn hàng xóm bên trái đi vào D. Khi R = 0 thì ngược lại."),
      warnBox("Dòng tín hiệu:", "khi cạnh lên của CK đến, mỗi flip-flop <em>chụp</em> giá trị đang có ở D của nó. Vì D lấy từ Q <em>cũ</em> của hàng xóm, nên cả bốn tầng đổi cùng lúc và không bit nào bị ghi đè trước khi được chép đi."),
      p("<strong>Tóm ý:</strong> R = 1 chọn hàng xóm trái (dịch phải), R = 0 chọn hàng xóm phải (dịch trái); hai tầng ở hai đầu lấy SER."),
    ),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 1: tính D rồi tìm trạng thái kế tiếp", {
      given: "Q₀Q₁Q₂Q₃ = 0110 và SER = 1. Tìm Q₀Q₁Q₂Q₃ sau một xung CK, trước hết với " + RL + " = 0, sau đó với " + RL + " = 1.",
      steps: [
        ["Với " + RL + " = 0: R = 0, " + Rbar + " = 1. D₀ = 0·1 + 1·Q₁ = Q₁ = 1.", "Số hạng chứa R bị khóa, chỉ còn Q₁ (hàng xóm bên phải của FF0) đi qua."],
        ["D₁ = Q₂ = 1; D₂ = Q₃ = 0.", "Cùng quy tắc: mỗi tầng chép tầng bên phải của nó."],
        ["D₃ = R·Q₂ + " + Rbar + "·SER = 0 + 1·1 = 1.", "FF3 là tầng ngoài cùng bên phải, hàng xóm bên phải của nó là SER."],
        ["Cạnh lên của CK: Q₀Q₁Q₂Q₃ ← D₀D₁D₂D₃ = 1101.", "Flip-flop D có Qₙ₊₁ = D tại cạnh lên."],
        ["Với " + RL + " = 1 (R = 1): D₀ = SER = 1; D₁ = Q₀ = 0; D₂ = Q₁ = 1; D₃ = Q₂ = 1, nên Q₀Q₁Q₂Q₃ = 1011.", "Bây giờ số hạng chứa R mở, mỗi tầng chép tầng bên trái (FF0 chép SER)."],
      ],
      result: RL + " = 0 (dịch trái) cho 1101; " + RL + " = 1 (dịch phải) cho 1011.",
      check: "Kiểm tra bằng cách nhìn mẫu bit: 0110 dịch trái một ô thì các bit đi về phía Q₀, bit mới vào ở cuối: 110 rồi thêm 1 thành 1101. Dịch phải thì bit mới vào ở đầu: 1 rồi 011 thành 1011. Cả hai khớp tính toán.",
      mistake: "Dịch trái nhưng vẫn đưa SER vào Q₀ (cho 1011) là sai: khi dịch trái, SER đi vào <strong>Q₃</strong>, và bit Q₀ cũ bị đẩy ra ngoài.",
    }),
  );

  // ===== 4. Đổi hướng giữa chừng =====
  const seq1 = [
    { mode: "right", io: { ser: 1 } },
    { mode: "right", io: { ser: 1 } },
    { mode: "right", io: { ser: 0 } },
    { mode: "left", io: { ser: 1 } },
    { mode: "left", io: { ser: 0 } },
    { mode: "right", io: { ser: 0 } },
  ];
  container.appendChild(
    section(
      "Đổi hướng giữa chừng: lập bảng trạng thái",
      p("Vì " + RL + " được đọc <em>tại mỗi cạnh lên</em>, ta có thể đổi nó giữa hai xung bất kỳ. Quy trình lập bảng chỉ có ba việc cho mỗi xung: (1) đọc " + RL + " và SER của xung đó; (2) chọn quy tắc phải hoặc trái; (3) áp dụng quy tắc lên trạng thái <em>cũ</em> để ra trạng thái mới."),
      p("Bảng dưới đây (thứ tự cột Q₀ Q₁ Q₂ Q₃ theo sơ đồ) bắt đầu từ 0000. Trước khi đọc ghi chú, hãy tự đoán hàng CK4: " + RL + " vừa đổi từ 1 sang 0."),
      el("details", { open: true }, [el("summary", { text: "Bảng trạng thái (đóng lại nếu muốn tự đoán trước)", style: { cursor: "pointer", fontWeight: "600" } }), stateTable([0, 0, 0, 0], seq1, [
        "phải: SER vào Q₀",
        "phải",
        "phải (SER = 0)",
        "trái: Q₀←Q₁, Q₁←Q₂, Q₂←Q₃, Q₃←SER",
        "trái",
        "phải lại",
      ])]),
      p("<strong>Tóm ý:</strong> hướng chỉ phụ thuộc vào giá trị " + RL + " <em>ở đúng xung đó</em>; thanh ghi không “nhớ” hướng trước đó."),
    ),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 2: giải thích hai xung CK3 và CK4 của bảng trên", {
      given: "Sau CK2, Q₀Q₁Q₂Q₃ = 1100. Xung CK3 có " + RL + " = 1, SER = 0. Xung CK4 có " + RL + " = 0, SER = 1. Tìm trạng thái sau CK3 và sau CK4.",
      steps: [
        ["CK3 (R = 1, dịch phải): D₀ = SER = 0; D₁ = Q₀ = 1; D₂ = Q₁ = 1; D₃ = Q₂ = 0.", "R = 1 mở nhánh “hàng xóm bên trái”; FF0 không có hàng xóm trái nên lấy SER."],
        ["Sau CK3: Q₀Q₁Q₂Q₃ = 0110.", "Mỗi flip-flop chụp D của nó. Bit Q₃ cũ (0) bị đẩy ra khỏi thanh ghi."],
        ["CK4 (R = 0, dịch trái), dùng trạng thái 0110: D₀ = Q₁ = 1; D₁ = Q₂ = 1; D₂ = Q₃ = 0; D₃ = SER = 1.", "R = 0 mở nhánh “hàng xóm bên phải”; FF3 không có hàng xóm phải nên lấy SER. Chú ý dùng 0110 (kết quả của CK3), không dùng 1100."],
        ["Sau CK4: Q₀Q₁Q₂Q₃ = 1101.", "Q₀ cũ (0) bị đẩy ra phía trái, bit SER = 1 chui vào đầu bên phải."],
      ],
      result: "Sau CK3 là 0110; sau CK4 là 1101 (khớp hàng CK3, CK4 của bảng).",
      check: "Đối chiếu độc lập bằng cách nhìn mẫu bit: dịch phải 1100 với SER = 0 cho 0 rồi 110 = 0110; dịch trái 0110 thì bỏ bit đầu 0, giữ 110 rồi thêm SER = 1 ở cuối = 1101. Cả hai khớp bảng.",
      mistake: "Dùng trạng thái của hai xung trước thay vì trạng thái ngay trước xung (ví dụ tính CK4 từ 1100) là sai. Mỗi xung chỉ nhìn trạng thái liền trước nó.",
    }),
  );

  container.appendChild(
    tryBox(
      "Bắt đầu từ Q₀Q₁Q₂Q₃ = 1001. Dịch trái 2 xung với SER = 0, rồi dịch phải 1 xung với SER = 1. Trạng thái sau từng xung là gì?",
      "Dịch trái: 1001 → <strong>0010</strong> → <strong>0100</strong>. Dịch phải với SER = 1: 1 vào Q₀, các bit còn lại dời sang phải: <strong>1010</strong>.",
    ),
  );

  // ===== 5. Phép xoay =====
  container.appendChild(
    section(
      "Phép xoay: nối ngõ ra về ngõ vào",
      p("Dịch có một nhược điểm: bit đi ra ở đầu bên kia thì <em>mất luôn</em>, còn bit mới vào là bit của SER. Nếu ta muốn giữ nguyên dữ liệu mà vẫn “đi qua” từng bit thì sao? Ý tưởng: đưa chính bit vừa bị đẩy ra quay lại ngõ vào, như băng chuyền khép kín."),
      p("<strong>Xoay (rotate)</strong> là dịch có hồi tiếp: ngõ ra nối tiếp được nối về SER, nên bit rời khỏi một đầu lại vào đầu kia."),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Xoay phải:</strong> " + RL + " = 1 và SER = Q₃ (bit ra ở Q₃ quay về Q₀)." }),
        el("li", { html: "<strong>Xoay trái:</strong> " + RL + " = 0 và SER = Q₀ (bit ra ở Q₀ quay về Q₃)." }),
      ]),
      p("Vì mỗi xung mỗi bit chỉ dời đúng một vị trí và không bit nào mất, nên sau <strong>n xung</strong> (n = số bit, ở đây 4) mọi bit đã đi hết một vòng và trở về chỗ cũ."),
      warnBox("Lưu ý về sơ đồ trong bài:", "ở mô phỏng bên dưới, nút “nối Q₃” hoặc “nối Q₀” chỉ làm cho SER <em>nhận giá trị</em> của Q₃ hoặc Q₀; dây hồi tiếp không được vẽ trên sơ đồ. Hãy tự hình dung một dây nối từ ngõ ra về SER. Dùng “nối Q₃” cùng " + RL + " = 1 (xoay phải) và “nối Q₀” cùng " + RL + " = 0 (xoay trái)."),
      p("<strong>Tóm ý:</strong> xoay = dịch + dây hồi tiếp từ ngõ ra nối tiếp về SER; không mất bit, lặp lại sau n xung."),
    ),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 3: xoay phải 1100 (SER = Q₃)", {
      given: "Q₀Q₁Q₂Q₃ = 1100, " + RL + " = 1, SER luôn bằng Q₃ <em>hiện tại</em>. Hãy cấp 4 xung và ghi lại trạng thái.",
      steps: [
        ["Trước CK1: Q₃ = 0 nên SER = 0. Dịch phải: Q₀Q₁Q₂Q₃ ← SER, Q₀, Q₁, Q₂ = 0, 1, 1, 0.", "Quy tắc dịch phải: Q₀ nhận SER, các tầng sau nhận tầng đứng trước."],
        ["Sau CK1 = 0110. Trước CK2: Q₃ = 0 nên SER = 0. Kết quả: 0, 0, 1, 1.", "SER luôn được đọc từ Q₃ của trạng thái <em>ngay trước</em> xung."],
        ["Sau CK2 = 0011. Trước CK3: Q₃ = 1 nên SER = 1. Kết quả: 1, 0, 0, 1.", "Bit 1 ở Q₃ không biến mất mà quay về Q₀."],
        ["Sau CK3 = 1001. Trước CK4: Q₃ = 1 nên SER = 1. Kết quả: 1, 1, 0, 0.", "Áp dụng lại đúng quy tắc dịch phải."],
      ],
      result: "1100 → 0110 → 0011 → 1001 → 1100: sau 4 xung trở lại trạng thái đầu.",
      check: "Số bit 1 luôn bằng 2 ở mọi hàng (xoay không tạo thêm hay làm mất bit). Bảng trạng thái bên dưới do mô phỏng sinh ra và khớp từng hàng.",
      mistake: "Nối SER với một công tắc cố định (SER = 0) rồi gọi là “xoay”: đó là dịch thường, sau 4 xung chỉ còn 0000.",
      extra: rotateTable([1, 1, 0, 0], "rotR", 4),
    }),
  );

  container.appendChild(
    exampleCard("Ví dụ minh hoạ 4: xoay trái 1000 (SER = Q₀)", {
      given: "Q₀Q₁Q₂Q₃ = 1000, " + RL + " = 0, SER luôn bằng Q₀ hiện tại. Cấp 4 xung.",
      steps: [
        ["Trước CK1: Q₀ = 1 nên SER = 1. Dịch trái: Q₀Q₁Q₂Q₃ ← Q₁, Q₂, Q₃, SER = 0, 0, 0, 1.", "Dịch trái: mỗi tầng chép tầng bên phải, FF3 nhận SER."],
        ["Sau CK1 = 0001. Q₀ = 0 nên SER = 0. CK2: 0, 0, 1, 0.", "Bit 1 đã quay từ đầu trái sang đầu phải; giờ nó tiếp tục dịch trái."],
        ["Sau CK2 = 0010. CK3: 0, 1, 0, 0.", "Bit 1 ở Q₂ chuyển về Q₁."],
        ["Sau CK3 = 0100. CK4: 1, 0, 0, 0.", "Bit 1 ở Q₁ chuyển về Q₀."],
      ],
      result: "1000 → 0001 → 0010 → 0100 → 1000.",
      check: "Chỉ có đúng một bit 1 ở mọi trạng thái và nó đi qua cả 4 ô trước khi về chỗ cũ. Mẫu một bit 1 chạy vòng này chính là ý tưởng của mạch đếm vòng ở bài sau.",
      extra: rotateTable([1, 0, 0, 0], "rotL", 4),
    }),
  );

  container.appendChild(
    el("div", { class: "card card-soft-mint", style: { marginTop: "12px" } }, [
      el("h3", { text: "Ví dụ thực tế: đọc từng bit của một số mà không làm mất nó", style: { marginTop: 0 } }),
      p("Bộ vi điều khiển có sẵn các lệnh dịch và xoay bit trên thanh ghi của nó. Một việc thường gặp là kiểm tra lần lượt từng bit của một byte (ví dụ xem từng nút bấm nào đang nhấn). Nếu chỉ dịch, byte gốc bị phá hủy sau vài lần. Nếu <em>xoay</em>, ta xem được hết mà byte gốc vẫn còn nguyên."),
      p("Thu nhỏ thành 4 bit: Q₀Q₁Q₂Q₃ = 1011, xoay phải. Trước mỗi xung ta nhìn ngõ ra Q₃, rồi cấp xung."),
      rotateTable([1, 0, 1, 1], "rotR", 4),
      p("Q₃ trước 4 xung lần lượt là <strong>1, 1, 0, 1</strong> (đọc ở các hàng đầu, CK1, CK2, CK3). Đó là Q₃, Q₂, Q₁, Q₀ của số ban đầu, và sau xung thứ tư thanh ghi lại là 1011. Nếu thiếu dây hồi tiếp, ta vẫn đọc được 4 bit này nhưng thanh ghi cuối cùng sẽ thành 0000."),
      el("div", { class: "small text-2", text: "Hãy thử: xoay trái và đọc Q₀ trước mỗi xung. Bạn nhận được thứ tự bit nào?" }),
    ]),
  );

  container.appendChild(
    tryBox(
      "Xoay phải 1011 đúng 4 xung (SER = Q₃). Bạn có thể nói ngay kết quả mà không tính từng bước không? Còn nếu xoay trái thì sao?",
      "Cả hai đều về <strong>1011</strong> vì n = 4 xung = một vòng đầy đủ. Từng bước xoay phải: 1011 → 1101 → 1110 → 0111 → 1011. Xoay trái: 1011 → 0111 → 1110 → 1101 → 1011. Với xoay trái, Q₀ trước mỗi xung lần lượt là 1, 0, 1, 1, tức Q₀, Q₁, Q₂, Q₃ của số ban đầu.",
    ),
  );

  // ===== 6. Minh họa tương tác =====
  container.appendChild(
    section(
      "Thử với mạch hai chiều",
      p("Sơ đồ có bốn flip-flop, mỗi flip-flop có một MUX phía trước. Nhánh MUX đang được chọn sáng lên, nhánh kia mờ đi. Cách dùng:"),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Bấm công tắc <strong>" + RL + "</strong> để đổi hướng, bấm <strong>SER</strong> để đổi bit đưa vào." }),
        el("li", { html: "<strong>Dự đoán trước:</strong> bấm vào các nút Q₀…Q₃ ở hàng “Dự đoán” (? → 0 → 1) cho trạng thái sau xung kế tiếp." }),
        el("li", { html: "Bấm <strong>Xung CK ↑</strong> để xem đúng/sai từng bit, rồi quan sát bảng trạng thái và giản đồ thời gian bên dưới." }),
        el("li", { html: "Chọn nguồn SER “nối Q₃ (xoay phải)” hoặc “nối Q₀ (xoay trái)” để thử phép xoay." }),
      ]),
      shiftRegisterWidget({ n: 4, mode: "bidir", predict: true, initial: "0000" }),
      el("div", { class: "card card-soft-butter", style: { marginTop: "12px" } }, [
        el("strong", { text: "Thử thách: " }),
        el("span", { html: "đưa thanh ghi từ 0000 về đúng <strong class='mono'>0110</strong> bằng ít xung nhất. Bạn nghĩ cần mấy xung?" }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { text: "Xem gợi ý và đáp án", style: { cursor: "pointer", fontWeight: "600" } }),
          el("div", { style: { marginTop: "4px" }, html: "Tối thiểu <strong>3 xung</strong>: dịch phải với SER = 1, SER = 1, rồi SER = 0: 0000 → 1000 → 1100 → 0110. Mỗi xung chỉ đưa vào một bit mới ở một đầu, và bạn có thể thử mọi cách ghép hai xung (phải/trái, SER 0/1) trong mô phỏng: không cách nào ra 0110 sau 2 xung." }),
        ]),
      ]),
      warnBox("Lỗi thường gặp:", "(1) Khi dịch trái vẫn đưa SER vào Q₀: sai, SER đi vào Q₃. (2) Lấy ngõ ra nối tiếp sai đầu: dịch trái thì bit ra ở Q₀, không phải Q₃. (3) Gắn “dịch phải” với “chia 2”: trong bài này bit được viết theo thứ tự Q₀Q₁Q₂Q₃ và “phải/trái” chỉ là hướng trên sơ đồ, không phải phép nhân hay chia."),
    ),
  );

  // ===== 7. Quiz =====
  container.appendChild(
    quizSection(
      "bidirectional-shift-register",
      [
        {
          prompt: RL + " = 0 nghĩa là:",
          options: [{ label: "Dịch phải" }, { label: "Dịch trái" }, { label: "Nạp song song" }, { label: "Xóa thanh ghi" }],
          answer: 1,
          hint: "Gạch trên chữ L: Left tích cực ở mức 0.",
          explanation: "Gạch trên chữ L nghĩa là dịch trái xảy ra khi tín hiệu bằng 0. " + RL + " = 1 mới là dịch phải. Thanh ghi này không có chức năng nạp hay xóa.",
        },
        {
          prompt: "Q₀Q₁Q₂Q₃ = 0110, " + RL + " = 0, SER = 1. Sau một xung CK, Q₀Q₁Q₂Q₃ bằng?",
          options: [{ label: "1011" }, { label: "1101" }, { label: "0011" }, { label: "1100" }],
          answer: 1,
          hint: "Dịch trái: mỗi tầng chép tầng bên phải; SER vào Q₃.",
          explanation: "Q₀ ← Q₁ = 1, Q₁ ← Q₂ = 1, Q₂ ← Q₃ = 0, Q₃ ← SER = 1, nên được 1101. Đáp án 1011 là kết quả của dịch phải (nhầm hướng).",
        },
        {
          prompt: "Biểu thức D₂ đúng là:",
          options: [
            { label: "R·Q₁ + " + Rbar + "·Q₃" },
            { label: "R·Q₃ + " + Rbar + "·Q₁" },
            { label: "R·Q₂ + " + Rbar + "·Q₂" },
            { label: "Q₁ + Q₃" },
          ],
          answer: 0,
          hint: "Dịch phải (R = 1): FF2 lấy hàng xóm bên trái. Dịch trái (R = 0): lấy hàng xóm bên phải.",
          explanation: "Khi R = 1, FF2 lấy Q₁ (bên trái). Khi R = 0, FF2 lấy Q₃ (bên phải). Đáp án thứ hai đảo hai nhánh; đáp án thứ ba cho FF2 chép chính nó; đáp án cuối thiếu bộ chọn nên cả hai hàng xóm cùng đi vào D.",
        },
        {
          prompt: "Xoay phải thanh ghi 4 bit đang chứa 1011. Sau 4 xung, nội dung là:",
          options: [{ label: "0000" }, { label: "1101" }, { label: "1011" }, { label: "1111" }],
          answer: 2,
          hint: "Mỗi xung mỗi bit dời một ô; 4 xung là một vòng đủ 4 ô.",
          explanation: "Xoay phải: 1011 → 1101 → 1110 → 0111 → 1011. Xoay n xung trên thanh ghi n bit luôn trả về trạng thái ban đầu.",
        },
      ],
    ),
  );

  // ===== 8. Bài tập =====
  container.appendChild(
    section(
      "Bài tập",
      p("Hãy tự làm trước, rồi mới mở gợi ý. Câu khó có gợi ý theo bậc."),
      exercise(
        "Bài 1 (dễ): viết biểu thức",
        "Viết lại bốn biểu thức D₀…D₃ cho thanh ghi hai chiều 4 bit. Với mỗi hướng dịch, ngõ ra nối tiếp lấy ở đâu?",
        ["Với mỗi tầng: R = 1 chọn hàng xóm trái, R = 0 chọn hàng xóm phải."],
        "D₀ = R·SER + " + Rbar + "·Q₁; D₁ = R·Q₀ + " + Rbar + "·Q₂; D₂ = R·Q₁ + " + Rbar + "·Q₃; D₃ = R·Q₂ + " + Rbar + "·SER. Dịch phải (" + RL + " = 1): ngõ ra nối tiếp là Q₃. Dịch trái (" + RL + " = 0): ngõ ra nối tiếp là Q₀.",
      ),
      exercise(
        "Bài 2 (vừa): lập bảng trạng thái",
        "Từ Q₀Q₁Q₂Q₃ = 0000, cho " + RL + " lần lượt 1, 1, 0, 0 và SER lần lượt 1, 0, 1, 1 ở bốn xung. Lập bảng trạng thái.",
        ["Mỗi xung, đọc " + RL + " và SER của xung đó, rồi áp dụng quy tắc lên trạng thái liền trước.", "CK3 là xung đầu tiên dịch trái, bắt đầu từ 0100."],
        "CK1 (phải, SER = 1): <strong>1000</strong>. CK2 (phải, SER = 0): <strong>0100</strong>. CK3 (trái, SER = 1): Q₀ ← Q₁ = 1, Q₁ ← Q₂ = 0, Q₂ ← Q₃ = 0, Q₃ ← 1 nên <strong>1001</strong>. CK4 (trái, SER = 1): Q₀ ← 0, Q₁ ← 0, Q₂ ← 1, Q₃ ← 1 nên <strong>0011</strong>.",
      ),
      exercise(
        "Bài 3 (vừa): mở rộng lên 5 bit",
        "Mở rộng lên thanh ghi hai chiều 5 bit (Q₀…Q₄). Viết D₀…D₄.",
        ["Tầng giữa vẫn chọn giữa hai hàng xóm. Chỉ hai tầng ở hai đầu dùng SER.", "Chỉ D₃ thay đổi so với bản 4 bit (vì hàng xóm bên phải của FF3 giờ là Q₄), và có thêm D₄."],
        "D₀ = R·SER + " + Rbar + "·Q₁; D₁ = R·Q₀ + " + Rbar + "·Q₂; D₂ = R·Q₁ + " + Rbar + "·Q₃; D₃ = R·Q₂ + " + Rbar + "·Q₄; D₄ = R·Q₃ + " + Rbar + "·SER.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời): vì sao xoay lặp lại?",
        "Thanh ghi 4 bit đang xoay phải. Vì sao sau đúng 4 xung nội dung luôn lặp lại, bất kể giá trị ban đầu? Có khi nào nó lặp lại sớm hơn 4 xung không?",
        [
          "Mỗi xung, mỗi bit dời đúng một vị trí; không bit nào mất.",
          "Hỏi: sau bao nhiêu bước một bit đi hết vòng 4 vị trí? Thử với mẫu 1010 để xem có lặp sớm hơn không.",
        ],
        "Mỗi bit chạy trên một vòng khép kín gồm 4 vị trí (Q₃ nối về Q₀), nên sau 4 xung mọi bit về đúng chỗ cũ, tức trạng thái lặp lại. Có thể lặp sớm hơn nếu mẫu bit đối xứng: 1010 xoay phải thành 0101 rồi lại 1010, lặp sau 2 xung; 0000 và 1111 lặp ngay sau 1 xung. Không bao giờ lặp muộn hơn 4 xung.",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        RL + " chọn hướng: = 1 dịch phải (Q₀ → Q₃), = 0 dịch trái (Q₃ → Q₀); mỗi tầng chọn Q bên trái hoặc bên phải.",
        "Mỗi tầng = MUX 2→1 + flip-flop D. Biểu thức: D₀ = R·SER + " + Rbar + "·Q₁, D₁ = R·Q₀ + " + Rbar + "·Q₂, D₂ = R·Q₁ + " + Rbar + "·Q₃, D₃ = R·Q₂ + " + Rbar + "·SER.",
        "Khi dịch phải, SER vào Q₀ và ngõ ra nối tiếp là Q₃; khi dịch trái, SER vào Q₃ và ngõ ra nối tiếp là Q₀.",
        "Xoay = nối ngõ ra nối tiếp về SER (SER = Q₃ để xoay phải, SER = Q₀ để xoay trái); không mất bit và lặp lại sau n xung. Vi điều khiển dùng ý tưởng này để đọc từng bit mà không phá dữ liệu.",
        "Bài sau: xoay một mẫu chỉ có một bit 1 sẽ cho mạch đếm vòng (ring counter).",
      ]),
    ),
  );
}
