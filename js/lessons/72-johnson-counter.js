// Lesson 72 (C9-L7): Mạch đếm Johnson — thanh ghi dịch phải với D₀ = Q̅ của tầng cuối, n flip-flop cho 2n trạng thái.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { sub } from "../utils/mux.js";
import { timingDiagram } from "../utils/waveform.js";
import { simulate, nextState, toTimingSignals, shiftRegisterWidget } from "../utils/shift-register.js";

const CLRb = ov("CLR");

export default {
  id: "johnson-counter",
  order: 72,
  title: "Mạch đếm Johnson",
  subtitle: "Hồi tiếp ngõ ra đảo của tầng cuối: n flip-flop cho 2n trạng thái",
  objective:
    "Vẽ mạch đếm Johnson n bit bằng cách nối Q̅ cuối về D₀; lập bảng trạng thái và giản đồ thời gian từ 0…0; tính chu kỳ đếm 2n và tần số ngõ ra; giải mã từng trạng thái bằng một cổng AND 2 ngõ vào; nhận biết trạng thái không hợp lệ và biết cách khởi động.",
  render,
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const bits = (s) => s.split("").map(Number);
const str = (q) => q.join("");
const qNames = (n) => Array.from({ length: n }, (_, i) => `Q${sub(i)}`);
const nQ = (i) => ov(`Q${sub(i)}`); // overlined Qi, as HTML
const jSteps = (k) => Array.from({ length: k }, () => ({ mode: "johnson", io: {} }));
// History of a Johnson counter from a start string, e.g. jHistory("0000", 8) -> [[0,0,0,0], [1,0,0,0], ...].
const jHistory = (start, k) => simulate(bits(start), jSteps(k));
// The 2n valid states, starting from 0...0 (index = position in the counting sequence).
const validCycle = (n) => jHistory("0".repeat(n), 2 * n - 1).map(str);
const stateIndex = (q) => validCycle(q.length).indexOf(str(q));

// Decoder of state S_k: two literals [bitIndex, wantedValue]. Only two bits are enough
// because the 1s (and the 0s) always form one block.
function decodeLits(n, k) {
  if (k === 0) return [[0, 0], [n - 1, 0]];
  if (k < n) return [[k - 1, 1], [k, 0]];
  if (k === n) return [[0, 1], [n - 1, 1]];
  return [[k - n - 1, 0], [k - n, 1]];
}
const lit = ([i, v]) => (v ? `Q${sub(i)}` : nQ(i));
const decodeHtml = (n, k) => decodeLits(n, k).map(lit).join("·");
const decodeFires = (n, k, q) => decodeLits(n, k).every(([i, v]) => q[i] === v);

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

// "Tự thử" box: question visible, answer hidden until the learner predicts.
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

// State table. rows = [{ label, q, d0?, dec?, tag? }]. Columns Q0..Q(n-1), optional D0 and decoder columns.
function stateTable(rows, n, { showD0 = false, showDec = false, lastHeader = "" } = {}) {
  const cell = (v, extra = {}) =>
    el("td", { class: "mono", style: { textAlign: "center", background: v === 1 ? COLORS.logic1Bg : COLORS.logic0Bg, fontWeight: "700", ...extra }, text: String(v) });
  const head = ["Sau xung"];
  if (showD0) head.push(`D₀ = ${nQ(n - 1)} (trước xung)`);
  head.push(...qNames(n));
  if (showDec) head.push("Giải mã AND");
  if (lastHeader) head.push(lastHeader);
  return el("div", { style: { overflowX: "auto", maxWidth: "100%", marginTop: "8px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", minWidth: "300px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, [
        el("td", { class: "mono", style: { textAlign: "center" }, text: r.label }),
        ...(showD0 ? [el("td", { class: "mono", style: { textAlign: "center" }, text: r.d0 === undefined ? "–" : String(r.d0) })] : []),
        ...r.q.map((v) => cell(v)),
        ...(showDec ? [el("td", { class: "small", style: { textAlign: "center" }, html: r.dec || "" })] : []),
        ...(lastHeader ? [el("td", { class: "small", style: { textAlign: "center" }, html: r.tag || "" })] : []),
      ]))),
    ]),
  ]);
}

// Rows of a Johnson history with D0 (value before the edge) and the S_k label / decoder expression.
function johnsonRows(start, k) {
  const h = jHistory(start, k);
  const n = start.length;
  const cycle = validCycle(n);
  return h.map((q, i) => {
    const idx = cycle.indexOf(str(q));
    const s = idx >= 0 ? idx : -1;
    return {
      label: i === 0 ? "đầu" : `CK${i}`,
      q,
      d0: i === 0 ? undefined : 1 - h[i - 1][n - 1],
      dec: s >= 0 ? `S${s} = ${decodeHtml(n, s)}` : "",
      tag: s >= 0 ? `S${s}${i >= 2 * n ? " (lặp)" : ""}` : "",
    };
  });
}

function waveCard(start, k) {
  const steps = jSteps(k);
  return el("div", { style: { overflowX: "auto", maxWidth: "100%", marginTop: "8px" } }, [
    timingDiagram({
      signals: toTimingSignals(jHistory(start, k), steps, qNames(start.length)),
      steps: k,
      mode: "period",
      edge: "rising",
      width: 640,
      showValues: true,
      labels: steps.map((_, i) => String(i + 1)),
    }),
  ]);
}

// Mini lab: 4-bit Johnson counter + eight 2-input AND decoders. Learners toggle bits, predict, and pulse.
function decoderLab() {
  const n = 4;
  let q = [0, 0, 0, 0];
  let guess = new Set();
  let msg = null;
  const root = el("div", { class: "card" });
  const lit1 = (k) => decodeFires(n, k, q);
  const litSet = () => new Set(Array.from({ length: 2 * n }, (_, k) => k).filter(lit1));

  function setQ(next) { q = next; guess = new Set(); }

  function pulse() {
    const before = q;
    q = nextState(q, "johnson");
    const lights = litSet();
    if (guess.size > 0) {
      const ok = guess.size === lights.size && [...guess].every((k) => lights.has(k));
      msg = {
        ok,
        text: ok
          ? `Đúng! Từ ${str(before)} sang ${str(q)}: sáng ${[...lights].map((k) => "S" + k).join(", ")}.`
          : `Chưa đúng. Sau xung trạng thái là ${str(q)}, đèn sáng: ${[...lights].map((k) => "S" + k).join(", ")}.`,
      };
    } else msg = null;
    guess = new Set();
    draw();
  }

  function draw() {
    const idx = stateIndex(q);
    const lights = litSet();
    const status = idx >= 0
      ? `Trạng thái hợp lệ S${idx}: đúng <strong>một</strong> đèn sáng.`
      : `Trạng thái <strong>không hợp lệ</strong>: ${lights.size} đèn cùng sáng (${[...lights].map((k) => "S" + k).join(", ")}), giải mã cho kết quả sai.`;

    const toggles = el("div", { class: "row", style: { gap: "6px", flexWrap: "wrap", alignItems: "center" } }, [
      el("span", { class: "small text-2", text: "Bấm để đổi bit:" }),
      ...q.map((v, i) => el("button", {
        class: `btn btn-sm ${v ? "btn-primary" : "btn-outline"}`,
        style: { fontFamily: "monospace", minWidth: "62px" },
        html: `Q${sub(i)} = ${v}`,
        onclick: () => { const c = q.slice(); c[i] ^= 1; setQ(c); msg = null; draw(); },
      })),
    ]);

    const lamps = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "10px" } },
      Array.from({ length: 2 * n }, (_, k) => {
        const on = lights.has(k);
        const picked = guess.has(k);
        return el("button", {
          title: "Bấm để dự đoán: đèn này sẽ sáng sau xung kế",
          style: {
            minWidth: "84px", padding: "6px 8px", borderRadius: "8px", cursor: "pointer", textAlign: "center",
            background: on ? COLORS.logic1 : COLORS.logic0Bg,
            border: `2px solid ${picked ? COLORS.butterDeep : on ? COLORS.peachDeep : COLORS.logic0}`,
            boxShadow: picked ? `0 0 0 3px ${COLORS.butter}` : "none",
            color: COLORS.text,
          },
          onclick: () => { if (guess.has(k)) guess.delete(k); else guess.add(k); draw(); },
        }, [
          el("div", { class: "mono", style: { fontWeight: "700" }, text: `S${k}` }),
          el("div", { class: "small", html: decodeHtml(n, k) }),
        ]);
      }));

    root.replaceChildren(
      el("div", { html: `Trạng thái <span class="mono">Q₀Q₁Q₂Q₃ = <b>${str(q)}</b></span>` }),
      toggles,
      lamps,
      el("div", { class: "small", style: { marginTop: "8px" }, html: status }),
      el("div", { class: "small text-2", style: { marginTop: "4px" }, text: "Khung vàng quanh đèn = đèn bạn dự đoán sẽ sáng sau xung CK kế tiếp." }),
      el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", marginTop: "10px" } }, [
        el("button", { class: "btn btn-primary btn-sm", text: "Xung CK ↑", onclick: pulse }),
        el("button", { class: "btn btn-outline btn-sm", html: `Xóa (${CLRb})`, onclick: () => { setQ([0, 0, 0, 0]); msg = null; draw(); } }),
        el("button", { class: "btn btn-outline btn-sm", text: "Gây nhiễu: đặt 0100", onclick: () => { setQ([0, 1, 0, 0]); msg = null; draw(); } }),
      ]),
      el("div", { class: "small", style: { marginTop: "6px", minHeight: "1.3em", color: msg ? (msg.ok ? COLORS.success : COLORS.error) : COLORS.text2 }, text: msg ? msg.text : "" }),
    );
  }
  draw();
  return root;
}

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Vẽ</strong> mạch đếm Johnson n bit từ thanh ghi dịch phải bằng cách nối " + nQ(3) + " (Q cuối, đảo) về D₀." }),
        el("li", { html: "<strong>Lập</strong> bảng trạng thái và giản đồ thời gian từ trạng thái 0…0; <strong>tính</strong> chu kỳ đếm 2n và tần số của từng ngõ ra." }),
        el("li", { html: "<strong>Giải mã</strong> mỗi trạng thái bằng một cổng AND chỉ có 2 ngõ vào." }),
        el("li", { html: "<strong>Nhận biết</strong> trạng thái không hợp lệ và giải thích vì sao phải xóa mạch về 0…0 khi cấp điện." }),
        el("li", { html: "<strong>So sánh</strong> mạch đếm Johnson với mạch đếm vòng và mạch đếm nhị phân." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  const cyc4 = validCycle(4);
  container.appendChild(
    section(
      "Thêm một cổng đảo, được gấp đôi trạng thái?",
      p(
        "Ở bài 71, mạch đếm vòng 4 bit có <strong>4 trạng thái</strong>: một bit 1 đi dạo qua bốn flip-flop. Muốn có nhiều trạng thái hơn thì phải thêm flip-flop. Nhưng nếu ta chỉ thay đổi <em>một điểm nhỏ</em> trên đường hồi tiếp thì sao?",
      ),
      note(
        "Câu hỏi:",
        "đường hồi tiếp của mạch đếm vòng lấy <strong>Q₃</strong> đưa về D₀. Nếu ta lấy <strong>giá trị đảo của Q₃</strong> (tức " + nQ(3) + ") đưa về D₀, và bắt đầu từ <span class='mono'>Q₀Q₁Q₂Q₃ = 0000</span>, thì các bit sẽ thay đổi thế nào qua các xung?",
      ),
      p(
        "Hãy tự dự đoán trước khi mở đáp án. Gợi ý nhỏ: ở mỗi xung, bit mới đi vào Q₀ là đảo của Q₃ <em>lúc đó</em>, còn các bit cũ dịch sang phải như thanh ghi dịch bình thường.",
      ),
      el("details", { style: { marginTop: "8px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Xem đáp án sau khi đã dự đoán" }),
        el("div", { class: "small", style: { padding: "6px 0 0 12px", lineHeight: "1.7" }, html:
          "Chuỗi trạng thái (thứ tự <span class='mono'>Q₀Q₁Q₂Q₃</span>): <span class='mono'>" + cyc4.join(" → ") + " → " + cyc4[0] + "</span>.<br>" +
          "Các bit 1 lần lượt <em>lấp đầy</em> thanh ghi từ bên trái, rồi các bit 0 lần lượt lấp đầy lại. Mạch có <strong>8 trạng thái</strong>, gấp đôi mạch đếm vòng với cùng 4 flip-flop." }),
      ]),
      note(
        "Ví von và chỗ khác thực tế:",
        "giống như đổ nước vào một ống rồi lại hút nước ra: ống đầy dần từ đầu này, sau đó cạn dần cũng từ đầu ấy. Khác ở chỗ: trong mạch không có nước chảy; mỗi flip-flop <em>chép</em> giá trị của flip-flop bên cạnh ở cạnh lên của CK, và tất cả chép cùng một lúc.",
        "warning",
      ),
      p("<strong>Tóm ý:</strong> chỉ đổi Q thành " + nQ(3) + " trên dây hồi tiếp, ta nhận được một trình tự dài gấp đôi. Phần tiếp theo giải thích vì sao."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  const rows3 = johnsonRows("000", 6);
  const bad5 = jHistory("0101", 3).map(str);
  const bad5Lit = [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => decodeFires(4, k, bits("0101"))).map((k) => "S" + k).join(", ");
  const dec6 = decodeHtml(6, 9);
  const dec6Count = validCycle(6).filter((s) => decodeFires(6, 9, bits(s))).length;
  const dec4Rows = Array.from({ length: 8 }, (_, k) => [`S${k}`, `<span class='mono'>${cyc4[k]}</span>`, decodeHtml(4, k)]);

  container.appendChild(
    section(
      "Khái niệm cốt lõi",
      el("h3", { text: "3.1 Hồi tiếp ngõ ra đảo" }),
      p(
        "Mỗi flip-flop D có hai ngõ ra: <strong>Q</strong> và <strong>Q̅</strong> (ngõ ra đảo, luôn ngược với Q). <strong>Mạch đếm Johnson</strong> (Johnson counter, còn gọi là <em>đếm vòng xoắn</em>, twisted ring counter) là thanh ghi dịch phải gồm n flip-flop D, với <strong>D₀ = " + nQ(3) + "</strong> khi n = 4. Nói cách khác, dây hồi tiếp đi từ ngõ Q̅ của flip-flop cuối về D₀. Các tầng còn lại giữ nguyên: D₁ = Q₀, D₂ = Q₁, D₃ = Q₂.",
      ),
      p(
        "So với bài 71, <em>sơ đồ chỉ khác đúng một chi tiết</em>: dây hồi tiếp lấy từ Q̅ thay vì Q. Bài này luôn viết trạng thái theo thứ tự trên sơ đồ <span class='mono'>Q₀Q₁Q₂Q₃</span>, có nhãn, giống bài 71.",
      ),
      exampleCard("Ví dụ minh hoạ 1: hai xung CK đi qua mạch Johnson 4 bit", {
        given: "Mạch Johnson 4 bit đang ở <span class='mono'>Q₀Q₁Q₂Q₃ = 1110</span>. Tìm trạng thái sau xung CK thứ nhất và thứ hai.",
        steps: [
          ["Đọc Q hiện tại: Q₀ = 1, Q₁ = 1, Q₂ = 1, Q₃ = 0. Suy ra " + nQ(3) + " = 1.", "Q̅ luôn là giá trị đảo của Q."],
          ["Tính các ngõ D: D₀ = " + nQ(3) + " = 1; D₁ = Q₀ = 1; D₂ = Q₁ = 1; D₃ = Q₂ = 1.", "Đó chính là cách nối dây của mạch Johnson: D₀ lấy từ Q̅ cuối, các tầng khác lấy từ tầng đứng trước."],
          ["Tại cạnh lên của CK, mỗi flip-flop chép D vào Q: trạng thái mới <span class='mono'>1111</span>.", "Flip-flop D có Qₙ₊₁ = D, cả bốn tầng chép cùng lúc từ giá trị cũ."],
          ["Xung thứ hai: Q₃ = 1 nên " + nQ(3) + " = 0, do đó D₀ = 0; D₁ = D₂ = D₃ = 1. Trạng thái mới <span class='mono'>0111</span>.", "Bây giờ dây hồi tiếp đưa bit 0 vào, bắt đầu phase “lấp đầy bằng 0”."],
        ],
        result: "1110 → 1111 → 0111 (thứ tự Q₀Q₁Q₂Q₃).",
        check: "Dùng đúng hàm mô phỏng của mạch: " + jHistory("1110", 2).map(str).join(" → ") + ". Mỗi bước chỉ đổi đúng một bit (bước 1 đổi Q₃, bước 2 đổi Q₀); lý do ở mục 3.2.",
        mistake: "Hồi tiếp Q₃ thay vì " + nQ(3) + ": được 1110 → 0111 → 1011 …, tức mạch đếm vòng, không còn là Johnson. Nhìn dây hồi tiếp có vòng tròn đảo hay không.",
      }),
      p("<strong>Tóm ý:</strong> Johnson = thanh ghi dịch phải với D₀ = Q̅ cuối. Chỉ thay Q bằng Q̅ ở dây hồi tiếp."),

      el("h3", { text: "3.2 Trình tự đếm: đầy 1 rồi đầy 0" }),
      p(
        "Khi mạch bắt đầu ở <span class='mono'>0000</span>, Q₃ = 0 nên D₀ = 1: mỗi xung đẩy thêm một bit 1 vào từ bên trái. Sau <strong>n xung</strong> thanh ghi đầy bit 1. Lúc đó Q₃ = 1 nên D₀ = 0: mỗi xung đẩy thêm một bit 0, và sau <strong>n xung nữa</strong> thanh ghi lại trống. Vậy cả vòng dài <strong>2n xung</strong>: n flip-flop cho <strong>2n trạng thái</strong>, ta nói mạch có <strong>chu kỳ đếm MOD-2n</strong> (MOD-n đã học ở bài 54: số trạng thái trước khi lặp lại).",
      ),
      p(
        "Có thêm một tính chất đẹp: <strong>mỗi xung chỉ đổi đúng một bit</strong>. Lý do: ở mọi trạng thái hợp lệ các bit 1 nằm liền một khối và các bit 0 nằm liền một khối; khi dịch phải cả hàng, chỉ có chỗ “ranh giới” giữa hai khối (hoặc đầu hàng, nơi bit mới vào) là đổi giá trị. Đây cũng là tính chất của mã Gray ở bài 11, nhưng Johnson là một trình tự riêng, không phải mã Gray nhị phân.",
      ),
      exampleCard("Ví dụ minh hoạ 2: mạch Johnson 3 bit", {
        given: "Johnson 3 bit, xóa về <span class='mono'>000</span>. Lập bảng trạng thái cho 6 xung và cho biết MOD.",
        steps: [
          ["Với n = 3, hồi tiếp là D₀ = " + nQ(2) + " (Q cuối là Q₂).", "Q cuối của mạch 3 bit là Q₂, không phải Q₃."],
          ["Điền bảng bên dưới: mỗi hàng, Q₀ ← D₀, Q₁ ← Q₀ cũ, Q₂ ← Q₁ cũ.", "Mọi flip-flop chép giá trị cũ của tầng đứng trước."],
          ["Sau CK6 trạng thái là 000, bằng trạng thái đầu.", "Trạng thái lặp lại nghĩa là đã xong một chu kỳ đếm."],
        ],
        result: "000 → 100 → 110 → 111 → 011 → 001 → 000: 6 trạng thái, MOD-6 = 2 × 3.",
        check: "Ba xung đầu đẩy vào ba bit 1 (đầy ở CK3), ba xung sau đẩy vào ba bit 0 (trống ở CK6): 3 + 3 = 6 = 2n. Mỗi hàng khác hàng trên đúng một bit.",
        mistake: "Cho rằng 3 flip-flop có 2³ = 8 trạng thái. Johnson chỉ dùng 6 trong 8; hai trạng thái 010 và 101 không nằm trong vòng đếm (xem 3.5).",
      }),
      stateTable(rows3, 3, { showD0: true, lastHeader: "Ghi chú" }),
      note("Lỗi thường gặp:", "nhầm chu kỳ <strong>n</strong> (đếm vòng) với <strong>2n</strong> (Johnson). Nhớ: đếm vòng chỉ có một bit 1 nên n trạng thái; Johnson có cả giai đoạn đầy 1 và đầy 0 nên gấp đôi.", "warning"),
      tryBox(
        "Johnson 5 bit, xóa về 00000. Có bao nhiêu trạng thái trước khi lặp lại? Sau 7 xung, trạng thái là gì (thứ tự Q₀…Q₄)?",
        "MOD = 2 × 5 = 10. Chuỗi: " + validCycle(5).join(" → ") + ". Sau 7 xung: <span class='mono'>" + jHistory("00000", 7)[7].join("") + "</span> (5 xung đầu đầy 1, 2 xung sau đưa vào hai bit 0 ở Q₀, Q₁).",
      ),
      p("<strong>Tóm ý:</strong> n flip-flop ⇒ MOD-2n; trình tự đầy 1 rồi đầy 0; mỗi xung đổi đúng một bit."),

      el("h3", { text: "3.3 Dạng sóng và tần số ngõ ra" }),
      p(
        "Mỗi Qᵢ ở mức 1 trong n xung liên tiếp rồi ở mức 0 trong n xung liên tiếp, nên Qᵢ là <strong>sóng vuông đối xứng</strong> (mức 1 chiếm 50% chu kỳ). Một chu kỳ của Qᵢ dài 2n chu kỳ CK, nên <span class='mono'>f(Qᵢ) = f_CK / (2n)</span>. Các ngõ Q chạy lệch nhau đúng một chu kỳ CK, vì Qᵢ chỉ là Qᵢ₋₁ trễ một xung.",
      ),
      exampleCard("Ví dụ minh hoạ 3: tần số và độ rộng xung của Johnson 4 bit", {
        given: "Johnson 4 bit, f_CK = 12 kHz. Tìm tần số của Q₁, chu kỳ của nó và thời gian Q₁ ở mức 1 trong mỗi chu kỳ.",
        steps: [
          ["MOD = 2n = 8 xung CK cho mỗi chu kỳ của Q₁.", "Q₁ chỉ lặp lại sau cả vòng gồm 2n trạng thái."],
          ["T_CK = 1 / 12 000 s ≈ 83,3 µs.", "Chu kỳ là nghịch đảo của tần số."],
          ["Chu kỳ của Q₁ = 8 × T_CK = 8 / 12 000 s ≈ 666,7 µs.", "Một chu kỳ Q₁ dài đúng 2n chu kỳ CK."],
          ["Tần số của Q₁ = 12 000 / 8 = 1 500 Hz = 1,5 kHz.", "Đúng công thức f_CK / (2n)."],
          ["Q₁ ở mức 1 trong n = 4 chu kỳ CK ≈ 333,3 µs.", "Bit 1 ở Q₁ kéo dài n xung trước khi bit 0 đến thay thế."],
        ],
        result: "f(Q₁) = 1,5 kHz; chu kỳ ≈ 666,7 µs; mức 1 kéo dài ≈ 333,3 µs (50%).",
        check: "333,3 µs ÷ 666,7 µs = 0,5, khớp với sóng vuông đối xứng. Tần số CK chia cho 8 đúng bằng 12 / 8 = 1,5 kHz.",
        mistake: "Dùng công thức của đếm vòng f_CK / n = 3 kHz. Johnson chậm gấp đôi vì chu kỳ dài gấp đôi.",
      }),
      p("<strong>Tóm ý:</strong> mỗi Q là sóng vuông 50%, tần số f_CK / (2n), mỗi Q trễ Q đứng trước một xung CK. Bài này vẽ giản đồ chi tiết ở mục “Ví dụ từng bước”."),

      el("h3", { text: "3.4 Giải mã trạng thái bằng cổng AND 2 ngõ vào" }),
      p(
        "<strong>Giải mã trạng thái</strong> (state decoding) là dùng cổng logic để biết mạch đang ở trạng thái nào. Với mạch đếm nhị phân 4 bit ta cần cổng AND <em>4 ngõ vào</em> (bài 23). Với Johnson, vì bit 1 và bit 0 luôn nằm liền khối, ta chỉ cần nhìn <strong>hai bit ở “ranh giới”</strong> là đủ.",
      ),
      p(
        "Gọi Sₖ là trạng thái thứ k trong trình tự (S₀ là 0…0). Quy tắc cho n bit: S₀ nhìn hai đầu hàng, cả hai đều bằng 0 (Q₀ = 0 và Q cuối = 0); Sₖ với 1 ≤ k ≤ n − 1 nhìn ranh giới 1→0 giữa Qₖ₋₁ và Qₖ (Qₖ₋₁ = 1, Qₖ = 0); Sₙ nhìn hai đầu hàng, cả hai đều bằng 1; các trạng thái còn lại nhìn ranh giới 0→1 (bit trước = 0, bit sau = 1). Bảng cho n = 4 (dấu “·” là phép AND, gạch trên là đảo):",
      ),
      el("div", { style: { overflowX: "auto", maxWidth: "100%", marginTop: "8px" } }, [
        el("table", { class: "tbl tbl-bordered", style: { width: "auto", minWidth: "300px" } }, [
          el("thead", {}, [el("tr", {}, ["Trạng thái", "Q₀Q₁Q₂Q₃", "Cổng AND"].map((h) => el("th", { style: { textAlign: "center" }, text: h })))]),
          el("tbody", {}, dec4Rows.map((r) => el("tr", {}, r.map((c) => el("td", { class: "small", style: { textAlign: "center" }, html: c }))))),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 4: nhận diện một trạng thái của Johnson 6 bit", {
        given: "Johnson 6 bit. Tìm cổng AND 2 ngõ vào nhận ra trạng thái <span class='mono'>Q₀…Q₅ = 000111</span>, và kiểm tra nó không “sáng” ở trạng thái hợp lệ khác.",
        steps: [
          ["Tìm vị trí của 000111 trong trình tự: " + validCycle(6).map((s, k) => `${k}:${s}`).join(", ") + ". Nó là S9.", "Đếm xung từ 000000: 6 xung đầy 1, rồi 3 xung đưa vào ba bit 0."],
          ["Tìm ranh giới: các bit 0 là Q₀, Q₁, Q₂; các bit 1 là Q₃, Q₄, Q₅. Ranh giới nằm giữa Q₂ và Q₃.", "Khối 0 và khối 1 nằm liền nhau nên chỉ có một ranh giới."],
          ["Cổng cần dùng: " + dec6 + " (bit 0 phía trước ranh giới và bit 1 phía sau).", "Hai bit này chỉ đồng thời có giá trị (0, 1) khi ranh giới đứng ở đúng chỗ này."],
          ["Kiểm tra trên cả 12 trạng thái hợp lệ.", "Phải chắc chắn rằng cổng này không sáng nhầm ở trạng thái khác."],
        ],
        result: "S9 = " + dec6 + ".",
        check: "Chạy mô phỏng 12 trạng thái hợp lệ của Johnson 6 bit: cổng này bằng 1 ở đúng " + dec6Count + " trạng thái (000111).",
        mistake: "Chọn hai bit bất kỳ, ví dụ Q₃·Q₄. Hai bit đó cùng bằng 1 ở " + validCycle(6).filter((s) => s[3] === "1" && s[4] === "1").length + " trạng thái hợp lệ, nên không nhận ra duy nhất một trạng thái. Hai bit phải nằm sát ranh giới.",
      }),
      p("<strong>Tóm ý:</strong> mỗi trạng thái hợp lệ giải mã bằng một AND 2 ngõ vào ở chỗ ranh giới 0/1 (hoặc hai đầu hàng)."),

      el("h3", { text: "3.5 Trạng thái không hợp lệ và việc khởi động" }),
      p(
        "Mạch Johnson 4 bit có 2⁴ = 16 trạng thái có thể có, nhưng trình tự trên chỉ dùng <strong>8</strong>. Tám trạng thái còn lại là <strong>trạng thái không hợp lệ</strong> (invalid / unused state), giống khái niệm “trạng thái không dùng” ở bài 62. Nếu nhiễu hay lúc vừa cấp điện đưa mạch vào một trong tám trạng thái đó, mạch <em>không tự quay về</em> vòng đúng: nó chạy trong một vòng sai khác cũng gồm 8 trạng thái. Vì thế khi cấp điện phải ép mạch về <span class='mono'>0000</span> bằng ngõ " + CLRb + " của mọi flip-flop (đủ, không cần " + ov("PRE") + " như đếm vòng).",
      ),
      exampleCard("Ví dụ minh hoạ 5: mạch bị lệch trạng thái lúc cấp điện", {
        given: "Johnson 4 bit vừa cấp điện, ngẫu nhiên ở <span class='mono'>Q₀Q₁Q₂Q₃ = 0101</span>. So sánh: (a) không xóa, (b) có xóa bằng " + CLRb + ".",
        steps: [
          ["(a) Chạy 3 xung từ 0101: " + bad5.join(" → ") + ".", "Mỗi xung vẫn áp dụng D₀ = Q̅₃ và dịch phải như bình thường."],
          ["Bộ giải mã ở trạng thái 0101: các cổng sáng là " + bad5Lit + ".", "Ở trạng thái hợp lệ chỉ có một cổng sáng; ở đây nhiều cổng sáng cùng lúc."],
          ["(b) Kéo " + CLRb + " = 0 rồi thả lên 1: mọi Q = 0, trạng thái 0000.", "Ngõ " + CLRb + " không đồng bộ (bài 48): ép Q = 0 ngay, không cần chờ CK."],
          ["Cấp xung từ 0000: " + validCycle(4).slice(0, 4).join(" → ") + " → …", "0000 nằm trong vòng đúng nên từ đây mạch đếm đúng mãi."],
        ],
        result: "Nếu không xóa, mạch ở trong vòng sai và bộ giải mã cho nhiều ngõ ra cùng sáng. Nếu xóa về 0000, mạch đếm đúng 8 trạng thái.",
        check: "Cả hai vòng có đúng 8 trạng thái và tổng 8 + 8 = 16 trạng thái của 4 bit; không có đường nào đi từ vòng sai sang vòng đúng.",
        mistake: "Nghĩ rằng Johnson sẽ “tự sửa” sau vài xung. Không: mạch chỉ dịch và đảo bit, không có cơ chế kiểm tra.",
      }),
      p("<strong>Tóm ý:</strong> trạng thái không hợp lệ không tự thoát; luôn xóa Johnson về 0…0 khi cấp điện."),

      el("h3", { text: "3.6 So sánh với đếm vòng và đếm nhị phân" }),
      el("div", { style: { overflowX: "auto", maxWidth: "100%", marginTop: "6px" } }, [
        el("table", { class: "tbl tbl-bordered", style: { width: "auto", minWidth: "380px" } }, [
          el("thead", {}, [el("tr", {}, ["Tiêu chí (4 flip-flop)", "Đếm vòng", "Johnson", "Đếm nhị phân"].map((h) => el("th", { style: { textAlign: "center" }, text: h })))]),
          el("tbody", {}, [
            ["Số trạng thái dùng", "4", "8", "16"],
            ["Giải mã mỗi trạng thái", "không cần", "AND 2 ngõ vào", "AND 4 ngõ vào"],
            ["Khởi động", ov("PRE") + " / " + ov("CLR") + " về 1000", ov("CLR") + " về 0000", ov("CLR") + " về 0000"],
            ["Trạng thái không hợp lệ", "12", "8", "0"],
            ["Số FF cho 8 trạng thái", "8", "4", "3"],
          ].map((r) => el("tr", {}, r.map((c, i) => el("td", { class: "small", style: { textAlign: i === 0 ? "left" : "center" }, html: c }))))),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 6: cần 12 tín hiệu lần lượt", {
        given: "Cần 12 trạng thái chạy tuần tự. Chọn số flip-flop và loại bộ giải mã cho ba kiểu mạch.",
        steps: [
          ["Đếm vòng: N trạng thái cần N flip-flop ⇒ 12 flip-flop, không giải mã.", "Bài 71: n flip-flop cho n trạng thái."],
          ["Johnson: N = 2n ⇒ n = 12 / 2 = 6 flip-flop, giải mã bằng 12 cổng AND 2 ngõ vào.", "Mỗi flip-flop đóng góp 2 trạng thái."],
          ["Đếm nhị phân: cần ⌈log₂12⌉ = 4 flip-flop (2³ = 8 &lt; 12 ≤ 16 = 2⁴), reset sau trạng thái 1011 và 12 cổng AND 4 ngõ vào.", "4 bit đủ cho 12 số nhưng dùng thiếu 4 trạng thái nên phải có mạch reset (bài 54)."],
        ],
        result: "Đếm vòng: 12 FF. Johnson: 6 FF + 12 AND 2 ngõ vào. Nhị phân: 4 FF + reset + 12 AND 4 ngõ vào.",
        check: "6 × 2 = 12 trạng thái Johnson; 4 flip-flop nhị phân cho tối đa 16 ≥ 12. Johnson nằm giữa hai kiểu kia.",
        mistake: "Dùng Johnson cho số trạng thái lẻ như 7: Johnson luôn cho số chẵn 2n. Muốn 7 trạng thái phải dùng cách khác (đếm nhị phân với reset, hoặc đếm vòng 7 bit).",
      }),
      el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "12px" } }, [
        el("h3", { text: "Ví dụ thực tế: bộ đếm thập phân có 10 ngõ ra lần lượt", style: { marginTop: 0 } }),
        el("p", { class: "small", html: "<strong>Ở đâu:</strong> vi mạch đếm thập phân CD4017 (họ CMOS 4000) là một mạch đếm Johnson <strong>5 flip-flop</strong> kèm cổng giải mã, cho <strong>10 ngõ ra</strong> sáng lần lượt. Nó dùng để điều khiển dãy đèn LED chạy, hoặc chọn lần lượt từng đường trong mạch quét." }),
        el("p", { class: "small", html: "<strong>Nếu không có Johnson:</strong> đếm vòng cần 10 flip-flop; đếm nhị phân cần 4 flip-flop cộng 10 cổng giải mã 4 ngõ vào. Johnson chỉ cần 5 flip-flop và cổng 2 ngõ vào. Ngoài ra vì mỗi xung chỉ đổi một bit nên cổng giải mã không bị xung gai ngắn như khi nhiều bit đổi gần như cùng lúc." }),
        el("p", { class: "small", html: "Ví dụ số: f_CK = 1 kHz, MOD-10 ⇒ mỗi ngõ ra giải mã ở mức 1 đúng 1 ms (một chu kỳ CK) trong mỗi 10 ms, và mỗi Q có tần số 1000 / 10 = 100 Hz với mức 1 dài 5 ms." }),
        el("p", { class: "small", html: "<strong>Hãy thử:</strong> cần 12 ngõ ra lần lượt thì Johnson dùng bao nhiêu flip-flop? (Đáp: 6, vì 12 / 2 = 6.)" }),
      ]),
      p("<strong>Tóm ý:</strong> Johnson nằm giữa đếm vòng và đếm nhị phân: ít flip-flop hơn đếm vòng, giải mã đơn giản hơn nhị phân, nhưng vẫn có trạng thái không hợp lệ."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const rows7 = johnsonRows("0000", 8);
  const rows8 = johnsonRows("00000", 10);
  const rows9 = jHistory("0100", 8).map((q, i) => ({ label: i === 0 ? "đầu" : `CK${i}`, q, tag: i === 8 ? "lặp lại 0100" : "không hợp lệ" }));
  const hist7 = jHistory("0000", 8);
  const wave = (i) => hist7.slice(1).map((q) => q[i]).join(" ");

  container.appendChild(
    section(
      "Ví dụ từng bước: bảng trạng thái và giản đồ thời gian",
      el("h3", { text: "Ví dụ 7: Johnson 4 bit, 8 xung" }),
      p("<strong>Đề:</strong> xóa mạch về <span class='mono'>Q₀Q₁Q₂Q₃ = 0000</span>, rồi cấp 8 xung CK. Lập bảng trạng thái, giải mã từng trạng thái và vẽ giản đồ thời gian. Hãy tự điền vài hàng trước khi nhìn bảng."),
      p(
        "<strong>Giải từng bước.</strong> Ở CK1: Q₃ = 0 nên D₀ = " + nQ(3) + " = 1, vậy Q₀ = 1; Q₁ ← Q₀ cũ = 0; Q₂ ← 0; Q₃ ← 0. Trạng thái mới 1000. Ở CK5: Q₃ cũ = 1 nên D₀ = 0, vậy Q₀ = 0; Q₁ ← 1, Q₂ ← 1, Q₃ ← 1, được 0111. Mỗi xung đều áp dụng cùng quy tắc: D₀ = " + nQ(3) + ", các tầng khác lấy Q của tầng trước.",
      ),
      stateTable(rows7, 4, { showD0: true, showDec: true }),
      p(
        "Cột D₀ ghi giá trị tại D₀ <em>ngay trước</em> cạnh tạo ra hàng đó (đảo của Q₃ ở hàng trên). Với CK1…CK8 cột này là 1, 1, 1, 1, 0, 0, 0, 0 và luôn bằng Q₀ của chính hàng đó, vì Q₀ chép D₀. Cột “Giải mã AND” là cổng nhận ra trạng thái ở hàng đó; mỗi hàng chỉ đúng với một cổng.",
      ),
      p("Giản đồ thời gian của 8 xung (nhãn 1…8 là số thứ tự xung):"),
      waveCard("0000", 8),
      p(
        "<strong>Đọc giản đồ.</strong> Sau CK1…CK8: Q₀ = " + wave(0) + "; Q₁ = " + wave(1) + "; Q₂ = " + wave(2) + "; Q₃ = " + wave(3) + ". Mỗi Q bằng 1 đúng 4 xung rồi bằng 0 đúng 4 xung (sóng vuông 50%), và mỗi Q trễ Q đứng trước một xung. Sau CK8 mạch về 0000: đó là <strong>một chu kỳ đếm</strong> gồm 8 xung.",
      ),
      note("Kiểm tra:", "mỗi hàng khác hàng trên đúng một bit; có 8 trạng thái khác nhau trước khi lặp. Đúng như MOD-2n = 8. Đối chiếu giáo trình: giáo trình viết trạng thái theo thứ tự Q₃Q₂Q₁Q₀ nên thấy chuỗi 0000, 0001, 0011, 0111, 1111, 1110, 1100, 1000; đó là cùng một trình tự, chỉ đọc cột ngược lại."),
      tryBox(
        "Johnson 8 bit, xóa về 0. Sau 4 xung, trạng thái là gì (thứ tự Q₀…Q₇)? Và nếu đọc theo Q₇…Q₀?",
        "4 xung đưa vào bốn bit 1. Theo Q₀…Q₇: <span class='mono'>" + jHistory("00000000", 4)[4].join("") + "</span>. Theo Q₇…Q₀: <span class='mono'>" + jHistory("00000000", 4)[4].slice().reverse().join("") + "</span>. Hai cách đọc cho chuỗi khác nhau, nên luôn ghi nhãn thứ tự.",
      ),

      el("h3", { text: "Ví dụ 8: Johnson 5 bit" }),
      p("<strong>Đề:</strong> xóa về 00000, cấp 10 xung. Với 5 bit, Q cuối là Q₄ nên D₀ = " + nQ(4) + ". Mạch có bao nhiêu trạng thái?"),
      stateTable(rows8, 5, { showD0: true, lastHeader: "Trạng thái" }),
      p(
        "<strong>Giải thích:</strong> năm xung đầu đưa vào năm bit 1 (đầy ở CK5), năm xung sau đưa vào năm bit 0 (trống ở CK10). <strong>Kiểm tra:</strong> n = 5 flip-flop ⇒ 2n = 10 trạng thái, khớp với số hàng khác nhau trong bảng.",
      ),

      el("h3", { text: "Ví dụ 9: rơi vào trạng thái không hợp lệ" }),
      p("<strong>Đề:</strong> Johnson 4 bit bị nhiễu và rơi vào <span class='mono'>0100</span> (không nằm trong trình tự ở Ví dụ 7). Điều gì xảy ra khi tiếp tục cấp xung?"),
      stateTable(rows9, 4, { lastHeader: "Nhận xét" }),
      p(
        "<strong>Giải thích:</strong> quy tắc vẫn y như cũ (D₀ = " + nQ(3) + ", dịch phải) nhưng các bit 1 không còn nằm liền một khối, nên mạch chạy một vòng khác gồm 8 trạng thái và quay lại 0100 sau 8 xung, không bao giờ qua 0000. Ta đã kiểm tra cả 16 trạng thái: chúng chia đúng thành hai vòng, mỗi vòng 8 trạng thái; không có đường nối giữa hai vòng.",
      ),
      note("Lỗi thường gặp:", "nghĩ rằng Johnson tự quay về trình tự đúng sau nhiễu. Không có cơ chế sửa sai nào; chỉ việc xóa về 0000 (" + CLRb + ") mới đưa mạch về vòng đúng.", "warning"),
      note("Lưu ý khi đối chiếu giáo trình:", "ngay dưới bảng 9-1 giáo trình có câu “mạch sẽ dịch dữ liệu từ phải sang trái”; đây là câu chép thừa từ mục trước. Mạch Johnson ở đây dịch phải (Q₀ → Q₃).", "warning"),
      tryBox(
        "Johnson 4 bit đang ở <span class='mono'>Q₀Q₁Q₂Q₃ = 1010</span>. Sau 1 xung và sau 2 xung là gì? Nó có nằm trong vòng đúng không?",
        jHistory("1010", 2).map(str).join(" → ") + ". Trạng thái 1010 không có trong 8 trạng thái hợp lệ (không có khối 1 liền nhau), nên mạch đang ở vòng sai.",
      ),
      p("<strong>Tóm ý:</strong> bảng của Johnson là “đầy 1 rồi đầy 0”, mỗi xung đổi một bit; chỉ xuất phát từ 0000 mới đi đúng vòng."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Thử tự tay: mạch đếm Johnson",
      p("Hãy chạy mạch và nhìn dòng tín hiệu đi qua dây hồi tiếp. Vòng tròn nhỏ trên dây hồi tiếp là cổng đảo: nó lấy ngõ Q̅ của flip-flop cuối. Bóng đèn tròn bên dưới sáng khi Qᵢ = 1."),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Dự đoán trước:</strong> chọn các bit của trạng thái kế ở hàng “Dự đoán”, rồi bấm “Xung CK ↑”. Mạch báo đúng hay sai từng bit." }),
        el("li", { html: "Bấm “Tự chạy”, đếm số xung cho tới khi bảng báo “lặp lại”. Đổi số bit n và kiểm tra MOD = 2n." }),
        el("li", { html: "Bấm “Đặt trạng thái tùy ý”, bấm các Q trên sơ đồ để tạo <span class='mono'>0100</span> rồi cấp xung: mạch có bao giờ về 0000 không? Bấm “Khởi động (" + CLRb + ")” để về 0000." }),
      ]),
      shiftRegisterWidget({ n: 4, mode: "johnson", allowN: [3, 4, 5, 6, 8], predict: true }),
      note("Câu hỏi suy nghĩ:", "với n = 8 và f_CK = 1 kHz, Q₀ có tần số bao nhiêu? (Đáp: 1000 / 16 = 62,5 Hz.) So với đếm vòng 8 bit ở bài 71 (125 Hz), tần số chậm đi hay nhanh lên?"),

      el("h3", { text: "Phòng thí nghiệm giải mã: một cổng AND cho mỗi trạng thái" }),
      p("Bảng dưới có tám cổng AND 2 ngõ vào, mỗi cổng nhận một trạng thái. Hãy làm theo thứ tự sau."),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Chọn trước đèn nào sẽ sáng sau xung kế (bấm vào đèn để khoanh vàng), rồi bấm “Xung CK ↑” và so sánh." }),
        el("li", { html: "Bấm “Gây nhiễu: đặt 0100” rồi cấp xung. Quan sát: lúc này sáng <em>nhiều</em> đèn cùng lúc, bộ giải mã trả lời sai." }),
        el("li", { html: "Bấm “Xóa” để về 0000 và thấy chỉ còn một đèn sáng ở mỗi bước." }),
      ]),
      decoderLab(),
      p("<strong>Tóm ý:</strong> với trạng thái hợp lệ, đúng một cổng sáng; khi lệch vào vòng sai, nhiều cổng sáng cùng lúc. Đó là dấu hiệu nhận biết mạch cần được xóa."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("johnson-counter", [
      {
        prompt: "Mạch đếm Johnson 8 bit có chu kỳ đếm (MOD) là bao nhiêu?",
        options: [{ label: "8" }, { label: "16" }, { label: "256" }, { label: "32" }],
        answer: 1,
        hint: "Bao nhiêu xung để đầy bit 1, rồi bao nhiêu xung để đầy lại bit 0?",
        explanation: "n flip-flop cho 2n trạng thái: 2 × 8 = 16. Đừng nhầm với đếm vòng (8) hay đếm nhị phân 8 bit (256).",
      },
      {
        prompt: "Ở mạch Johnson 8 bit (Q₀…Q₇), ngõ D của flip-flop FF0 được nối với đâu?",
        options: [{ label: "Q₆" }, { label: "Q₇" }, { label: nQ(6) }, { label: nQ(7) }],
        answer: 3,
        hint: "Johnson hồi tiếp Q̅ của tầng cuối, không phải Q.",
        explanation: "Tầng cuối là Q₇, và dây hồi tiếp lấy ngõ đảo của nó: D₀ = Q̅₇. Nối Q₇ (không đảo) là mạch đếm vòng.",
      },
      {
        prompt: "Johnson 8 bit, ban đầu 00000000. Sau 12 xung, nội dung viết theo thứ tự Q₀…Q₇ là:",
        options: [{ label: "11110000" }, { label: "11000011" }, { label: "00001111" }, { label: "11111111" }],
        answer: 2,
        hint: "Sau 8 xung đầu thanh ghi đã đầy bit 1. 4 xung tiếp theo đưa vào bit gì ở Q₀?",
        explanation: "Sau 8 xung: 11111111. Bốn xung kế đưa bốn bit 0 vào từ Q₀, đẩy các bit 1 sang phải: 00001111 (thứ tự Q₀…Q₇). Giáo trình đọc theo Q₇…Q₀ nên ghi 11110000; app luôn ghi nhãn thứ tự.",
      },
      {
        prompt: "Đặc điểm nào đúng với trình tự đếm của mạch Johnson?",
        options: [{ label: "Mỗi xung đổi nhiều bit" }, { label: "Mỗi xung chỉ đổi đúng một bit" }, { label: "Luôn có đúng một bit 1" }, { label: "Đếm nhị phân tăng dần" }],
        answer: 1,
        hint: "Nhìn bảng trạng thái: hai hàng liên tiếp khác nhau ở mấy cột?",
        explanation: "Mỗi xung chỉ có ranh giới 0/1 (hoặc Q₀) dịch đi nên chỉ một bit đổi, giống tính chất của mã Gray. Đúng một bit 1 là mạch đếm vòng.",
      },
      {
        prompt: "Trong Johnson 4 bit, cổng AND nào nhận ra trạng thái Q₀Q₁Q₂Q₃ = 1100?",
        options: [{ label: "Q₀·Q₁" }, { label: `Q₁·${nQ(2)}` }, { label: `${nQ(2)}·${nQ(3)}` }, { label: `Q₀·${nQ(3)}` }],
        answer: 1,
        hint: "Tìm ranh giới giữa khối bit 1 và khối bit 0 trong 1100.",
        explanation: "Ranh giới nằm giữa Q₁ (=1) và Q₂ (=0), nên cổng là Q₁·Q̅₂; trong 8 trạng thái hợp lệ chỉ 1100 thỏa. Các đáp án khác đúng ở nhiều trạng thái: Q₀·Q₁ đúng ở 1100, 1110, 1111; Q₀·Q̅₃ đúng ở 1000, 1100, 1110.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  const ex1 = jHistory("000000", 12).map(str).join(", ");
  const ex1At10 = str(jHistory("000000", 10)[10]);
  container.appendChild(
    section(
      "Bài tập",
      exercise(
        "Bài 1 (dễ): Johnson 6 bit",
        "Johnson 6 bit (thứ tự Q₀…Q₅), xóa về 000000. Cho biết chu kỳ đếm, lập bảng trạng thái và cho biết trạng thái sau 10 xung.",
        [
          "Với n = 6, dây hồi tiếp lấy từ " + nQ(5) + " về D₀.",
          "6 xung đầu đưa vào sáu bit 1; các xung sau đưa vào bit 0.",
        ],
        "MOD = 2 × 6 = 12. Chuỗi trạng thái (đầu rồi CK1…CK12): " + ex1 + ". Sau 10 xung: <span class='mono'>" + ex1At10 + "</span> (Q₀…Q₅).",
      ),
      exercise(
        "Bài 2 (vừa): tần số và độ rộng xung",
        "f_CK = 8 kHz, Johnson 4 bit. Tìm tần số của Q₂ và thời gian Q₂ ở mức 1 trong mỗi chu kỳ.",
        [
          "Chu kỳ của Q₂ dài bao nhiêu chu kỳ CK?",
          "Q₂ ở mức 1 trong bao nhiêu xung liên tiếp? Mỗi xung dài 1 / 8000 s.",
        ],
        "f(Q₂) = f_CK / (2n) = 8 kHz / 8 = <strong>1 kHz</strong>. Mức 1 kéo dài n = 4 chu kỳ CK = 4 / 8000 s = <strong>0,5 ms</strong>, tức 50% của chu kỳ 1 ms.",
      ),
      exercise(
        "Bài 3 (vừa): biểu thức giải mã",
        "Viết biểu thức giải mã (một cổng AND) cho trạng thái 0011 và 1111 của Johnson 4 bit (thứ tự Q₀Q₁Q₂Q₃). Giải thích vì sao 2 biến là đủ.",
        [
          "Tìm ranh giới giữa khối 0 và khối 1 trong 0011. Với 1111 thì không có ranh giới: nhìn hai đầu.",
          "Trong trình tự hợp lệ các bit 0 và bit 1 nằm liền thành hai khối.",
        ],
        "0011 → " + decodeHtml(4, 6) + " (Q₁ = 0 và Q₂ = 1); 1111 → " + decodeHtml(4, 4) + ". Hai biến đủ vì vùng 1 và vùng 0 luôn liền khối, nên vị trí ranh giới (hoặc hai đầu hàng) xác định duy nhất trạng thái.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời): so sánh ba loại mạch đếm",
        "So sánh Johnson 4 bit với đếm vòng 4 bit và đếm nhị phân 4 bit về: số trạng thái, cách giải mã, cách khởi động. Hãy giải thích bằng lời của bạn.",
        [
          "Số trạng thái lần lượt là bao nhiêu với cùng 4 flip-flop?",
          "Đếm vòng không cần giải mã; Johnson cần AND 2 ngõ vào; nhị phân cần AND 4 ngõ vào.",
          "Cả đếm vòng và Johnson đều có trạng thái không hợp lệ. Mạch có tự thoát ra không?",
        ],
        "Đếm vòng 4 trạng thái, Johnson 8, nhị phân 16. Johnson nằm giữa: gấp đôi số trạng thái của đếm vòng với cùng số flip-flop, giải mã đơn giản hơn nhị phân (AND 2 ngõ vào thay vì 4). Johnson khởi động bằng cách xóa về 0000 (dễ hơn đếm vòng, vốn cần " + ov("PRE") + " riêng cho FF0), nhưng vẫn có 8 trạng thái không hợp lệ và không tự sửa sai, nên bắt buộc phải xóa khi cấp điện.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Johnson = thanh ghi dịch phải với <strong>D₀ = Q̅ của tầng cuối</strong>; xóa về 0…0 bằng " + CLRb + " khi khởi động.",
        "n flip-flop ⇒ <strong>MOD-2n</strong>: đầy bit 1 rồi đầy bit 0; <strong>mỗi xung chỉ đổi đúng một bit</strong>.",
        "Mỗi Q là sóng vuông 50%, tần số <strong>f_CK / (2n)</strong>, các Q lệch nhau một chu kỳ CK.",
        "Mỗi trạng thái hợp lệ giải mã bằng <strong>một cổng AND 2 ngõ vào</strong> ở ranh giới 0/1 (ví dụ thực tế: CD4017 với 10 ngõ ra từ 5 flip-flop).",
        "Trạng thái không hợp lệ không tự thoát ra; bài sau dùng IC thật 74LS164 và 74LS194 để dựng thanh ghi, đếm vòng và Johnson.",
      ]),
    ),
  );
}
