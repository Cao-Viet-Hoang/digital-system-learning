// Counter Design Studio: a free breadboard. Learners drag flip-flops, gates and constants from a
// palette onto the board, wire pins by dragging, run the clock, and get an automatic verdict
// against a target count sequence.
//   utils/counter-studio-sim.js   – simulator + checker (indexed design, unit-tested by script)
//   utils/counter-studio-model.js – canvas design, geometry, adapter to the simulator
//   utils/counter-studio-view.js  – SVG editor (drag & drop, wiring)
// Everything the learner builds is saved to localStorage.
import { el, clear } from "../utils/dom.js";
import { timingDiagram } from "../utils/waveform.js";
import { GATE_TYPES, CHALLENGES, settle, pulse, createSim, targetSequence, targetTitle, verify, binStr, valueOf, MAX_FF } from "../utils/counter-studio-sim.js";
import {
  emptyCanvas, normalizeCanvas, ffParts, getPart, canAdd, addPart, removePart, setBit, freeSpot, placeNear, partPins,
  resolveConnection, toEngine, srcName, pinName, exampleCanvas, gateNumber,
} from "../utils/counter-studio-model.js";
import { createEditor } from "../utils/counter-studio-view.js";

const STORE_KEY = "ds-counter-studio-v2";
const ov = (t) => `<span style="text-decoration:overline">${t}</span>`;
const FF_TYPE_NAME = { T: "T-FF", JK: "JK-FF", D: "D-FF", SR: "SR-FF" };
const EDGE_NAME = { rising: "Cạnh lên ↑", falling: "Cạnh xuống ↓" };
const SPEEDS = [
  { label: "Chậm", half: 900 },
  { label: "Vừa", half: 550 },
  { label: "Nhanh", half: 300 },
  { label: "Rất nhanh", half: 140 },
];

// ---- persistent state ----------------------------------------------------------

function loadStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (raw && raw.canvas) {
      return {
        canvas: normalizeCanvas(raw.canvas),
        target: { kind: "up", N: 8, custom: "0,1,3,2", ...(raw.target || {}) },
        challengeId: raw.challengeId || null,
        tab: raw.tab || "challenge",
        newEdge: raw.newEdge === "rising" ? "rising" : "falling",
        saved: Array.isArray(raw.saved) ? raw.saved : [],
        done: Array.isArray(raw.done) ? raw.done : [],
        hintLevel: raw.hintLevel || {},
      };
    }
  } catch {
    /* corrupted storage → start fresh */
  }
  const ch = CHALLENGES[0];
  return {
    canvas: emptyCanvas(),
    target: { kind: "up", N: 8, custom: "0,1,3,2", ...ch.target },
    challengeId: ch.id,
    tab: "challenge",
    newEdge: "falling",
    saved: [],
    done: [],
    hintLevel: {},
  };
}

const S = loadStore();

function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(S));
  } catch {
    /* storage full or disabled: the studio still works, it just won't remember */
  }
}

// ---- transient UI state ------------------------------------------------------------

const ui = {
  sel: null, // { kind: "part" | "wire" | "pin", id }
  flash: null,
  live: null,
  result: null,
  eng: null,
  missing: new Set(),
  speed: 1,
  hosts: null,
  editor: null,
};

// ---- helpers -----------------------------------------------------------------------

const nFF = () => ffParts(S.canvas).length;

// Bits used to print states: enough for the flip-flops and for the target sequence.
function nBits() {
  const t = targetSequence(S.target, MAX_FF);
  const maxState = t.seq ? Math.max(...t.seq) : 1;
  return Math.max(nFF(), Math.max(1, Math.ceil(Math.log2(maxState + 1))));
}
const bin = (v) => binStr(v, nBits());

// Engine / model messages use combining overlines; show them with the app's overline markup.
function fmtMsg(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/C̄L̄R̄/g, ov("CLR"))
    .replace(/P̄R̄Ē/g, ov("PRE"))
    .replace(/Q̄(\d?)/g, (_, d) => ov("Q" + d));
}

function currentChallenge() {
  return S.challengeId ? CHALLENGES.find((c) => c.id === S.challengeId) || null : null;
}

// Does the board use the flip-flops the challenge asks for?
function challengeMatches(ch) {
  const ffs = ffParts(S.canvas);
  if (ffs.length !== ch.n) return false;
  for (let i = 0; i < ch.n; i++) {
    const want = ch.ffs[Math.min(i, ch.ffs.length - 1)];
    if (ffs[i].type !== want.type || ffs[i].edge !== want.edge) return false;
  }
  const t = S.target;
  return t.kind === ch.target.kind && (t.kind === "custom" ? t.custom === ch.target.custom : Number(t.N) === ch.target.N);
}

const boardIsEmpty = () => S.canvas.parts.length <= 1 && !Object.keys(S.canvas.wires).length;

// ---- page --------------------------------------------------------------------------

export function renderCounterStudio(container) {
  stopLive();
  clear(container);
  const inner = el("div", { class: "content-inner studio-wide" });
  container.appendChild(inner);

  inner.appendChild(el("h1", { text: "Studio thiết kế mạch đếm" }));
  inner.appendChild(
    el("p", {
      class: "text-2",
      html:
        "Tự lắp mạch đếm trên bảng mạch: <strong>kéo flip-flop</strong> (và cổng logic nếu cần) vào bảng, <strong>kéo dây</strong> nối các chân, rồi cho clock chạy. Bảng <strong>Kết quả kiểm tra</strong> tự cập nhật sau mỗi thay đổi và chỉ ra chỗ sai.",
    }),
  );
  inner.appendChild(howTo());

  const hosts = {
    target: el("div", { class: "card" }),
    board: el("div", { class: "card studio-board" }),
    result: el("div", { class: "card", id: "studio-result" }),
    library: el("div", { class: "card" }),
    badge: el("div"),
    palette: el("div", { class: "studio-palette" }),
    status: el("div"),
    inspector: el("div", { class: "studio-inspector" }),
    ctrl: el("div", { class: "row row-tight studio-sim-controls" }),
    sim: el("div", { class: "studio-sim" }),
  };
  ui.hosts = hosts;

  ui.editor = createEditor({
    getDesign: () => S.canvas,
    getSel: () => ui.sel,
    getLevels,
    getMissing: () => ui.missing,
    onSelect: (sel) => {
      ui.sel = sel;
      ui.flash = null;
      renderSelection();
    },
    onConnect,
    onMoved: () => {
      persist();
      ui.editor.render();
    },
    onAdd,
  });

  hosts.board.append(
    el("div", { class: "studio-board-head" }, [el("h3", { class: "studio-h", style: { margin: 0 }, text: "2. Bảng mạch" }), hosts.badge]),
    hosts.palette,
    hosts.status,
    ui.editor.el,
    hosts.inspector,
    hosts.ctrl,
    hosts.sim,
  );
  inner.appendChild(el("div", { class: "stack stack-lg" }, [hosts.target, hosts.board, hosts.result, hosts.library]));

  renderPalette();
  renderLibrary();
  refresh();
}

function howTo() {
  const d = el("details", { class: "card card-soft-sky studio-howto" });
  d.appendChild(el("summary", { html: "<strong>Cách dùng studio</strong>" }));
  d.appendChild(
    el("ol", {
      html: `
        <li><strong>Chọn mục tiêu</strong>: một thử thách có sẵn, hoặc tự đặt (đếm lên / xuống mod-N, dãy tùy chọn).</li>
        <li><strong>Kéo linh kiện</strong> từ thanh linh kiện vào bảng mạch: flip-flop T, JK, D, SR (chọn cạnh kích ↓ hoặc ↑ trước khi kéo), cổng logic, hằng số 1 / 0. Bấm (không kéo) cũng thêm được linh kiện. Kéo thân linh kiện để đổi chỗ.</li>
        <li><strong>Kéo dây</strong> từ một chân sang chân khác: ngõ ra (Q, ${ov("Q")}, CLK, hằng số, ngõ ra cổng) ↔ ngõ vào. Trên điện thoại: chạm chân thứ nhất rồi chạm chân thứ hai.</li>
        <li><strong>Chỉnh / xóa</strong>: bấm vào linh kiện hoặc dây để chọn, sửa trong khung bên dưới bảng mạch, hoặc nhấn <kbd>Delete</kbd>.</li>
        <li><strong>Chạy</strong>: bấm ▶ để xem clock chạy (dây cam = 1, xanh = 0). Kết quả đúng / sai hiện tự động bên dưới.</li>`,
    }),
  );
  d.appendChild(
    el("p", {
      class: "small text-2",
      html: `FF có nhãn FF0 giữ bit thấp nhất Q0, FF1 giữ Q1… (đổi trong khung thuộc tính). ${ov("PRE")} và ${ov("CLR")} tích cực mức thấp; nếu không nối dây thì được hiểu là 1 (không tác động). Trước xung clock đầu tiên, mạch được nạp sẵn trạng thái đầu của dãy mong đợi.`,
    }),
  );
  return d;
}

// Called after every change that can affect the result.
function refresh() {
  normalizeCanvas(S.canvas);
  ui.eng = toEngine(S.canvas);
  if (ui.sel && ui.sel.kind === "part" && !getPart(S.canvas, ui.sel.id)) ui.sel = null;
  persist();
  computeResult(); // must run before resetLive(): it updates ui.missing, which resetLive() reads
  resetLive();
  renderTarget();
  renderPalette();
  renderSelection();
  renderSimControls();
  renderSimInfo();
  renderResult();
}

function computeResult() {
  // Required input pins without a wire (PRE / CLR are optional).
  ui.missing = new Set();
  for (const p of S.canvas.parts) for (const pin of partPins(p)) if (pin.dir === "in" && !pin.optional && !S.canvas.wires[pin.id]) ui.missing.add(pin.id);
  if (!nFF()) {
    ui.result = { status: "setup", message: "Kéo ít nhất một flip-flop từ thanh linh kiện vào bảng mạch." };
    return;
  }
  ui.result = verify(ui.eng.d, S.target);
  const ch = currentChallenge();
  if (ui.result.status === "pass" && ch && challengeMatches(ch) && !S.done.includes(ch.id)) {
    S.done.push(ch.id);
    persist();
  }
}

// Live levels for the editor (null when no simulation frame).
function getLevels() {
  const live = ui.live;
  if (!live || !live.ready || !live.frame) return null;
  const nodes = live.frame.nodes;
  const ffs = ffParts(S.canvas);
  return {
    src: (id) => {
      const e = ui.eng.srcToEngine(id);
      return e == null ? null : nodes[e] ?? null;
    },
    q: (ffId) => {
      const i = ffs.findIndex((f) => f.id === ffId);
      return i < 0 ? null : live.frame.Q[i];
    },
  };
}

// ---- 1. target -----------------------------------------------------------------------

function renderTarget() {
  const host = ui.hosts.target;
  clear(host);
  host.appendChild(el("h3", { class: "studio-h", text: "1. Mục tiêu" }));
  const tabs = el("div", { class: "tabs" });
  for (const [k, label] of [["challenge", "Thử thách"], ["custom", "Tự đặt mục tiêu"]]) {
    tabs.appendChild(
      el("button", {
        class: "tab" + (S.tab === k ? " active" : ""),
        text: label,
        onclick: () => {
          S.tab = k;
          persist();
          renderTarget();
        },
      }),
    );
  }
  host.appendChild(tabs);
  host.appendChild(S.tab === "challenge" ? challengeView() : customTargetView());
  host.appendChild(sequenceView());
}

function challengeView() {
  const wrap = el("div", { class: "stack", style: { marginTop: "12px" } });
  const grid = el("div", { class: "studio-challenges" });
  for (const ch of CHALLENGES) {
    const done = S.done.includes(ch.id);
    grid.appendChild(
      el(
        "button",
        { class: "studio-challenge" + (S.challengeId === ch.id ? " active" : "") + (done ? " done" : ""), onclick: () => loadChallenge(ch), title: ch.desc },
        [
          el("span", { class: "badge " + (ch.level === "Dễ" ? "badge-mint" : ch.level === "Vừa" ? "badge-butter" : "badge-peach"), text: ch.level }),
          el("span", { class: "studio-challenge-title", text: ch.title }),
          done ? el("span", { class: "studio-done", text: "✓" }) : null,
        ],
      ),
    );
  }
  wrap.appendChild(grid);

  const ch = currentChallenge();
  if (!ch) {
    wrap.appendChild(el("p", { class: "small text-2", text: "Chọn một thử thách ở trên. Mục tiêu hiện tại là mục tiêu tự đặt." }));
    return wrap;
  }
  const box = el("div", { class: "studio-challenge-detail" });
  box.appendChild(el("div", { html: `<strong>${ch.title}</strong>` }));
  box.appendChild(el("p", { class: "small", style: { margin: "4px 0 6px" }, text: ch.desc }));
  const want = ch.ffs[0];
  box.appendChild(el("p", { class: "small", style: { margin: "0 0 8px" }, html: `Linh kiện cần dùng: <strong>${ch.n} × ${FF_TYPE_NAME[want.type]} ${want.edge === "rising" ? "cạnh lên ↑" : "cạnh xuống ↓"}</strong>${/mod|sync/.test(ch.id) ? " + cổng logic" : ""}.` }));
  const level = S.hintLevel[ch.id] || 0;
  ch.hints.slice(0, level).forEach((h, i) => box.appendChild(el("div", { class: "alert alert-info studio-hint", html: `<strong>Gợi ý ${i + 1}:</strong> ${fmtMsg(h)}` })));
  if (level < ch.hints.length) {
    box.appendChild(
      el("button", {
        class: "btn btn-sm btn-outline",
        text: level === 0 ? "💡 Xem gợi ý 1" : `💡 Gợi ý tiếp (${level + 1}/${ch.hints.length})`,
        onclick: () => {
          S.hintLevel[ch.id] = level + 1;
          persist();
          renderTarget();
        },
      }),
    );
  }
  if (nFF() && !challengeMatches(ch)) {
    box.appendChild(el("div", { class: "alert alert-warning small", style: { margin: "8px 0 0" }, text: "Bảng mạch chưa dùng đúng số lượng / loại / cạnh kích flip-flop mà đề yêu cầu. Mạch vẫn được kiểm tra, nhưng thử thách chỉ được đánh dấu hoàn thành khi dùng đúng." }));
  }
  wrap.appendChild(box);
  return wrap;
}

function loadChallenge(ch) {
  if (S.challengeId === ch.id) return;
  if (!boardIsEmpty() && !confirm("Chọn thử thách mới sẽ làm trống bảng mạch. Bạn có thể lưu mạch hiện tại ở mục “Lưu mạch” trước. Tiếp tục?")) return;
  S.challengeId = ch.id;
  S.canvas = emptyCanvas();
  S.target = { ...S.target, ...ch.target };
  S.newEdge = ch.ffs[0].edge;
  ui.sel = null;
  refresh();
}

function customTargetView() {
  const t = S.target;
  const wrap = el("div", { class: "stack", style: { marginTop: "12px" } });
  const kind = el("select", { class: "select" }, [
    el("option", { value: "up", text: "Đếm lên mod-N (0 → N−1)" }),
    el("option", { value: "down", text: "Đếm xuống mod-N (N−1 → 0)" }),
    el("option", { value: "custom", text: "Dãy trạng thái tùy chọn" }),
  ]);
  kind.value = t.kind;
  kind.addEventListener("change", () => {
    S.target = { ...S.target, kind: kind.value };
    S.challengeId = null;
    refresh();
  });
  wrap.appendChild(el("label", { class: "field" }, [el("span", { class: "label", text: "Kiểu mạch đếm" }), kind]));
  if (t.kind === "custom") {
    const inp = el("input", { class: "input input-mono", value: t.custom || "", placeholder: "ví dụ: 0, 1, 3, 2" });
    inp.addEventListener("change", () => {
      S.target = { ...S.target, custom: inp.value };
      S.challengeId = null;
      refresh();
    });
    wrap.appendChild(
      el("label", { class: "field" }, [
        el("span", { class: "label", text: "Dãy trạng thái (số thập phân, cách nhau bằng dấu phẩy)" }),
        inp,
        el("span", { class: "small text-3", text: "Sau trạng thái cuối, mạch phải quay về trạng thái đầu. Nhấn Enter hoặc bấm ra ngoài để áp dụng." }),
      ]),
    );
  } else {
    const inp = el("input", { class: "input input-mono", type: "number", min: 2, max: 16, value: t.N ?? 8, style: { maxWidth: "120px" } });
    inp.addEventListener("change", () => {
      S.target = { ...S.target, N: Number(inp.value) };
      S.challengeId = null;
      refresh();
    });
    wrap.appendChild(
      el("label", { class: "field" }, [
        el("span", { class: "label", text: "Số trạng thái N (2 … 16)" }),
        inp,
        el("span", { class: "small text-3", text: "n flip-flop cho tối đa 2ⁿ trạng thái. Nếu N nhỏ hơn 2ⁿ, bạn cần thêm mạch xóa / đặt không đồng bộ, hoặc thiết kế mạch đồng bộ." }),
      ]),
    );
  }
  return wrap;
}

function sequenceView() {
  const box = el("div", { class: "studio-seq" });
  const t = targetSequence(S.target, MAX_FF);
  box.appendChild(el("div", { class: "label", text: `Dãy mong đợi – ${targetTitle(S.target)}` }));
  if (t.error) {
    box.appendChild(el("div", { class: "alert alert-warning small", style: { margin: 0 }, text: t.error }));
    return box;
  }
  const row = el("div", { class: "studio-seq-row" });
  t.seq.forEach((v, i) => {
    if (i) row.appendChild(el("span", { class: "text-3", text: "→" }));
    row.appendChild(el("span", { class: "studio-seq-chip", html: `<b>${v}</b><small>${bin(v)}</small>` }));
  });
  row.appendChild(el("span", { class: "text-3", text: `→ (về ${t.seq[0]})` }));
  box.appendChild(row);
  const need = Math.max(1, Math.ceil(Math.log2(Math.max(...t.seq) + 1)));
  box.appendChild(el("div", { class: "small text-3", style: { marginTop: "4px" }, text: `Cần ít nhất ${need} flip-flop. Trên bảng mạch hiện có ${nFF()}.` }));
  return box;
}

// ---- 2. board: palette, selection, inspector -----------------------------------------

function renderPalette() {
  const host = ui.hosts.palette;
  clear(host);
  const item = (spec, label, cls, title) => {
    const ok = canAdd(S.canvas, spec.kind);
    const b = el("button", { class: `studio-pal-item ${cls}`, html: label, disabled: !ok, title: ok ? title : "Đã đạt số lượng tối đa" });
    b.addEventListener("pointerdown", (e) => ok && ui.editor.startPaletteDrag(e, spec, label));
    return b;
  };

  const ffGroup = el("div", { class: "studio-pal-group" }, [el("div", { class: "studio-pal-title", text: `Flip-flop (${nFF()}/${MAX_FF})` })]);
  const edgeSeg = el("div", { class: "studio-seg", title: "Cạnh kích cho flip-flop sắp kéo vào" });
  for (const e of ["falling", "rising"]) {
    edgeSeg.appendChild(
      el("button", {
        class: S.newEdge === e ? "active" : "",
        text: e === "falling" ? "↓ xuống" : "↑ lên",
        onclick: () => {
          S.newEdge = e;
          persist();
          renderPalette();
        },
      }),
    );
  }
  const ffRow = el("div", { class: "studio-pal-row" }, [edgeSeg]);
  for (const t of ["T", "JK", "D", "SR"]) ffRow.appendChild(item({ kind: "FF", type: t, edge: S.newEdge }, `<b>${t}</b><small>${S.newEdge === "rising" ? "↑" : "↓"}</small>`, "is-ff", `Kéo ${FF_TYPE_NAME[t]} vào bảng mạch`));
  ffGroup.appendChild(ffRow);

  const gGroup = el("div", { class: "studio-pal-group" }, [el("div", { class: "studio-pal-title", text: "Cổng logic" })]);
  const gRow = el("div", { class: "studio-pal-row" });
  for (const t of Object.keys(GATE_TYPES)) gRow.appendChild(item({ kind: "GATE", type: t }, t, "is-gate", `Kéo cổng ${t} vào bảng mạch`));
  gGroup.appendChild(gRow);

  const cGroup = el("div", { class: "studio-pal-group" }, [el("div", { class: "studio-pal-title", text: "Hằng số" })]);
  cGroup.appendChild(
    el("div", { class: "studio-pal-row" }, [
      item({ kind: "CONST", value: 1 }, "1", "is-one", "Mức logic 1 cố định"),
      item({ kind: "CONST", value: 0 }, "0", "is-zero", "Mức logic 0 cố định"),
    ]),
  );
  host.append(ffGroup, gGroup, cGroup);
}

function onAdd(spec, x, y) {
  const pos = x == null ? freeSpot(S.canvas, spec) : placeNear(S.canvas, spec, x, y);
  const p = addPart(S.canvas, spec, pos.x, pos.y);
  if (!p) return;
  ui.sel = { kind: "part", id: p.id };
  ui.flash = { text: p.kind === "FF" ? `Đã thêm FF${p.bit} (${FF_TYPE_NAME[p.type]}). Kéo dây từ các chân của nó.` : "Đã thêm linh kiện." };
  refresh();
}

function onConnect(a, b) {
  const r = resolveConnection(S.canvas, a, b);
  if (r.error) {
    ui.flash = { error: true, text: fmtMsg(r.error) };
    ui.sel = null;
    renderSelection();
    return;
  }
  const replaced = S.canvas.wires[r.pin] && S.canvas.wires[r.pin] !== r.src;
  S.canvas.wires[r.pin] = r.src;
  ui.flash = { text: fmtMsg(`Đã nối ${pinName(S.canvas, r.pin)} ← ${srcName(S.canvas, r.src)}${replaced ? " (thay dây cũ)" : ""}`) };
  ui.sel = null;
  refresh();
}

function deleteSelection() {
  const s = ui.sel;
  if (!s) return;
  if (s.kind === "part") {
    if (s.id === "clk") return;
    removePart(S.canvas, s.id);
    ui.flash = { text: "Đã xóa linh kiện và các dây nối với nó." };
  } else if (s.kind === "wire" || (s.kind === "pin" && S.canvas.wires[s.id])) {
    delete S.canvas.wires[s.id];
    ui.flash = { text: "Đã xóa dây." };
  } else return;
  ui.sel = null;
  refresh();
}

document.addEventListener("keydown", (e) => {
  if (!ui.hosts || !document.body.contains(ui.hosts.board)) return;
  const tag = (e.target && e.target.tagName) || "";
  if (/INPUT|SELECT|TEXTAREA/.test(tag)) return;
  if (e.key === "Escape" && ui.sel) {
    ui.sel = null;
    ui.flash = null;
    renderSelection();
  } else if ((e.key === "Delete" || e.key === "Backspace") && ui.sel) {
    e.preventDefault();
    deleteSelection();
  }
});

function verdictBadge() {
  const r = ui.result;
  const map = {
    pass: ["badge-success", "✓ Đúng"],
    fail: ["badge-error", `✗ Sai ở xung ${r.firstBad}`],
    incomplete: ["badge-warning", `Còn ${r.missing ? r.missing.length : 0} chân chưa nối`],
    "invalid-target": ["badge-warning", "Mục tiêu chưa hợp lệ"],
    error: ["badge-error", "Mạch lỗi"],
    setup: ["badge-warning", "Chưa có flip-flop"],
  };
  const [cls, text] = map[r.status] || ["", ""];
  return el("button", {
    class: `badge ${cls} studio-verdict-badge`,
    text: text + " ↓",
    title: "Xem kết quả kiểm tra",
    onclick: () => ui.hosts.result.scrollIntoView({ behavior: "smooth", block: "start" }),
  });
}

// Re-draw everything that depends on the selection (cheap; no re-check).
function renderSelection() {
  ui.hosts.badge.replaceChildren(verdictBadge());
  renderStatus();
  renderInspector();
  ui.editor.render();
}

function renderStatus() {
  const host = ui.hosts.status;
  const s = ui.sel;
  let msg;
  if (ui.flash) msg = ui.flash.text;
  else if (s && s.kind === "pin") msg = `Đã chọn chân <strong>${fmtMsg(pinName(S.canvas, s.id))}</strong>. Chạm một chân khác (vòng nét đứt xanh) để nối dây.`;
  else if (!nFF()) msg = "Kéo một <strong>flip-flop</strong> từ thanh linh kiện thả vào bảng mạch bên dưới.";
  else msg = "Kéo dây từ một chân sang chân khác. Chấm viền đỏ = ngõ vào chưa nối.";
  host.replaceChildren(el("div", { class: "studio-status" + (ui.flash && ui.flash.error ? " is-error" : ui.flash ? " is-ok" : ""), html: msg }));
}

function renderInspector() {
  const host = ui.hosts.inspector;
  clear(host);
  const s = ui.sel;
  const cd = S.canvas;
  if (!s) {
    host.appendChild(el("div", { class: "small text-3", text: "Bấm vào một linh kiện hoặc một dây để xem và chỉnh thuộc tính. Phím Delete để xóa." }));
    return;
  }
  const row = el("div", { class: "row row-tight studio-insp-row" });
  const del = (label = "🗑 Xóa") => el("button", { class: "btn btn-sm btn-peach", text: label, onclick: deleteSelection });
  if (s.kind === "wire") {
    row.append(el("span", { html: `Dây: <strong>${fmtMsg(srcName(cd, cd.wires[s.id] || ""))}</strong> → <strong>${fmtMsg(pinName(cd, s.id))}</strong>` }), del("🗑 Xóa dây"));
  } else if (s.kind === "pin") {
    const src = cd.wires[s.id];
    row.append(el("span", { html: `Chân <strong>${fmtMsg(pinName(cd, s.id))}</strong>${src ? ` – đang nối ${fmtMsg(srcName(cd, src))}` : ""}` }));
    if (src) row.append(del("Gỡ dây"));
    row.append(el("button", { class: "btn btn-sm btn-ghost", text: "Hủy chọn", onclick: () => { ui.sel = null; renderSelection(); } }));
  } else {
    const p = getPart(cd, s.id);
    if (!p) return;
    if (p.kind === "CLK") row.append(el("span", { html: "<strong>CLK</strong> – nguồn xung clock (0 → 1 → 0 mỗi xung). Không xóa được; kéo để đổi chỗ." }));
    else if (p.kind === "CONST") {
      row.append(el("strong", { text: `Hằng số ${p.value}` }), el("button", { class: "btn btn-sm btn-outline", text: `Đổi thành ${1 - p.value}`, onclick: () => { p.value = 1 - p.value; refresh(); } }), del());
    } else if (p.kind === "GATE") {
      const type = el("select", { class: "select select-sm" }, Object.keys(GATE_TYPES).map((t) => el("option", { value: t, text: t })));
      type.value = p.type;
      type.addEventListener("change", () => {
        p.type = type.value;
        const sp = GATE_TYPES[p.type];
        p.inputs = Math.max(sp.min, Math.min(sp.max, p.inputs));
        refresh();
      });
      const sp = GATE_TYPES[p.type];
      const ins = el("select", { class: "select select-sm", disabled: sp.min === sp.max }, Array.from({ length: sp.max - sp.min + 1 }, (_, k) => el("option", { value: sp.min + k, text: `${sp.min + k} ngõ vào` })));
      ins.value = String(p.inputs);
      ins.addEventListener("change", () => {
        p.inputs = Number(ins.value);
        refresh();
      });
      row.append(el("strong", { text: `G${gateNumber(cd, p.id)}` }), type, ins, del());
    } else {
      const type = el("select", { class: "select select-sm" }, ["T", "JK", "D", "SR"].map((t) => el("option", { value: t, text: FF_TYPE_NAME[t] })));
      type.value = p.type;
      type.addEventListener("change", () => {
        p.type = type.value;
        refresh();
      });
      const edge = el("select", { class: "select select-sm" }, ["falling", "rising"].map((e) => el("option", { value: e, text: EDGE_NAME[e] })));
      edge.value = p.edge;
      edge.addEventListener("change", () => {
        p.edge = edge.value;
        refresh();
      });
      const n = nFF();
      const bit = el("select", { class: "select select-sm", title: "Bit mà FF này giữ" }, Array.from({ length: n }, (_, b) => el("option", { value: b, text: `Giữ bit Q${b}${b === 0 ? " (LSB)" : b === n - 1 && n > 1 ? " (MSB)" : ""}` })));
      bit.value = String(p.bit);
      bit.addEventListener("change", () => {
        setBit(cd, p.id, Number(bit.value));
        refresh();
      });
      row.append(el("strong", { text: `FF${p.bit}` }), type, edge, bit, del());
    }
  }
  host.appendChild(row);
  if (s.kind === "part" && getPart(cd, s.id)?.kind === "FF") {
    host.appendChild(el("div", { class: "small text-3", style: { marginTop: "4px" }, text: "Đổi loại FF sẽ gỡ các dây ở chân dữ liệu không còn tồn tại (T / J, K / D / S, R)." }));
  }
}

// ---- live simulation (animation) -------------------------------------------------------

function resetLive() {
  stopLive();
  const t = targetSequence(S.target, MAX_FF);
  const seq = t.seq || null;
  const live = { ready: false, st: null, frame: null, queue: [], playing: false, timer: null, k: 0, history: [], lastTransients: [], seq, reason: "" };
  ui.live = live;
  if (!nFF()) {
    live.reason = "Chưa có flip-flop nào trên bảng mạch.";
    return;
  }
  if (ui.missing.size) {
    live.reason = `Còn ${ui.missing.size} chân ngõ vào chưa nối – nối đủ rồi mới chạy mô phỏng được.`;
    return;
  }
  try {
    const init = seq && seq[0] < 1 << ui.eng.d.n ? seq[0] : 0;
    live.st = createSim(ui.eng.d, init);
    const r = settle(ui.eng.d, live.st, 0);
    live.frame = r.frames[r.frames.length - 1];
    live.history = [{ k: 0, state: valueOf(live.st.Q), transients: [] }];
    live.ready = true;
  } catch (e) {
    live.reason = e.message;
  }
}

function stopLive() {
  const live = ui.live;
  if (!live) return;
  live.playing = false;
  if (live.timer) clearTimeout(live.timer);
  live.timer = null;
  live.queue = [];
}

const isBusy = (live) => !!live && (live.queue.length > 0 || !!live.timer);

function stepLive() {
  const live = ui.live;
  if (!live || !live.ready || isBusy(live)) return;
  let p;
  try {
    p = pulse(ui.eng.d, live.st);
  } catch (e) {
    live.ready = false;
    live.reason = e.message;
    stopLive();
    renderSimControls();
    renderSimInfo();
    return;
  }
  const half = SPEEDS[ui.speed].half;
  live.queue = p.frames.map((frame, j) => {
    const stable = j === p.frames.length - 1 || p.frames[j + 1].halfStart;
    return { frame, dur: stable ? half : Math.max(70, half / 3.5) };
  });
  live.queue[live.queue.length - 1].done = { state: p.state, transients: p.transients };
  tick();
  renderSimControls();
}

function tick() {
  const live = ui.live;
  live.timer = null;
  if (!ui.hosts || !document.body.contains(ui.hosts.board)) {
    stopLive();
    return;
  }
  const item = live.queue.shift();
  if (!item) {
    if (live.playing) stepLive();
    else {
      renderSimControls();
      renderSimInfo();
    }
    return;
  }
  live.frame = item.frame;
  if (item.done) {
    live.k++;
    live.history.push({ k: live.k, state: item.done.state, transients: item.done.transients });
    if (live.history.length > 24) live.history.shift();
    live.lastTransients = item.done.transients;
  }
  ui.editor.render();
  renderSimInfo();
  live.timer = setTimeout(tick, item.dur);
}

// The controls are built once and then updated in place. Re-creating them on every pulse
// would swap the button under the pointer between mousedown and mouseup, so a click on
// "Tạm dừng" during fast playback could get lost.
function renderSimControls() {
  const controls = ui.hosts.ctrl;
  let c = ui.simCtrl;
  if (!c || c.host !== controls || !controls.contains(c.play)) {
    clear(controls);
    c = ui.simCtrl = { host: controls };
    c.play = el("button", {
      class: "btn btn-sm",
      onclick: () => {
        const live = ui.live;
        if (!live || !live.ready) return;
        if (live.playing) live.playing = false;
        else {
          live.playing = true;
          stepLive();
        }
        renderSimControls();
      },
    });
    c.step = el("button", { class: "btn btn-sm btn-outline", text: "⏭ 1 xung", onclick: () => stepLive() });
    c.reset = el("button", {
      class: "btn btn-sm btn-outline",
      text: "↺ Đặt lại",
      onclick: () => {
        resetLive();
        ui.editor.render();
        renderSimControls();
        renderSimInfo();
      },
    });
    c.speed = el("select", { class: "select select-sm", "aria-label": "Tốc độ" }, SPEEDS.map((sp, i) => el("option", { value: i, text: `Tốc độ: ${sp.label}` })));
    c.speed.addEventListener("change", () => (ui.speed = Number(c.speed.value)));
    controls.append(c.play, c.step, c.reset, c.speed);
  }
  const live = ui.live;
  const busy = isBusy(live);
  const ready = !!(live && live.ready);
  const playing = !!(live && live.playing);
  c.play.className = "btn btn-sm " + (playing ? "btn-peach" : "btn-mint");
  c.play.textContent = playing ? "⏸ Tạm dừng" : "▶ Chạy mô phỏng";
  c.play.disabled = !ready;
  c.step.disabled = !ready || busy || playing;
  c.reset.disabled = !ready;
  c.speed.value = String(ui.speed);
}

function renderSimInfo() {
  const host = ui.hosts.sim;
  clear(host);
  const live = ui.live;
  if (!live || !live.ready) {
    host.appendChild(el("div", { class: "alert alert-warning small", style: { margin: "10px 0 0" }, html: fmtMsg(live ? live.reason : "") }));
    return;
  }
  const busy = isBusy(live);
  const n = ui.eng.d.n;
  const q = live.frame.Q;
  const val = valueOf(q);
  const seq = live.seq;
  const expected = seq ? seq[live.k % seq.length] : null;
  const info = el("div", { class: "studio-state" });
  const bits = el("div", { class: "studio-bits" });
  for (let i = n - 1; i >= 0; i--) bits.appendChild(el("div", { class: "studio-bit " + (q[i] ? "is-1" : "is-0") }, [el("small", { text: `Q${i}` }), el("b", { text: String(q[i]) })]));
  info.appendChild(bits);
  const ok = expected != null && val === expected;
  info.appendChild(
    el("div", { class: "studio-state-text" }, [
      el("div", { html: `= <b class="mono">${val}</b> (thập phân) · CLK = <b class="mono">${live.frame.clk}</b>` }),
      el("div", {
        class: "small",
        html: busy
          ? `Đang xử lý xung thứ ${live.k + 1}…`
          : `Sau <b>${live.k}</b> xung · mong đợi <b class="mono">${expected ?? "?"}</b> ${expected == null ? "" : ok ? "<span class='studio-ok'>✓ khớp</span>" : "<span class='studio-bad'>✗ khác</span>"}`,
      }),
    ]),
  );
  host.appendChild(info);
  if (!busy && live.lastTransients.length) {
    host.appendChild(el("div", { class: "small text-2", html: `Trong xung vừa rồi mạch đi qua tạm: <span class="mono">${live.lastTransients.map((v) => binStr(v, n)).join(" → ")}</span> trước khi ổn định (gợn sóng / xóa không đồng bộ).` }));
  }
  const strip = el("div", { class: "studio-history" });
  for (const h of live.history) {
    const exp = seq ? seq[h.k % seq.length] : null;
    strip.appendChild(
      el("div", { class: "studio-hist " + (exp == null ? "" : exp === h.state ? "ok" : "bad"), title: `Xung ${h.k}: ${binStr(h.state, n)}${exp == null ? "" : ` (mong đợi ${binStr(exp, n)})`}` }, [el("small", { text: `#${h.k}` }), el("b", { text: String(h.state) })]),
    );
  }
  host.appendChild(el("div", { class: "label", style: { marginTop: "10px" }, text: "Lịch sử trạng thái (xanh = khớp mong đợi, đỏ = khác)" }));
  host.appendChild(strip);
}

// ---- result panel --------------------------------------------------------------------------

function renderResult() {
  const host = ui.hosts.result;
  clear(host);
  host.appendChild(el("h3", { class: "studio-h", text: "Kết quả kiểm tra (tự động)" }));
  const r = ui.result;
  const n = ui.eng.d.n;
  const b = (v) => binStr(v, n);

  if (r.status === "setup") {
    host.appendChild(el("div", { class: "alert alert-info", text: r.message }));
    return;
  }
  if (r.status === "invalid-target") {
    host.appendChild(el("div", { class: "alert alert-warning", text: `Chưa kiểm tra được: ${r.message}` }));
    return;
  }
  if (r.status === "incomplete") {
    host.appendChild(el("div", { class: "alert alert-warning", html: `<strong>Chưa nối xong.</strong> Còn ${r.missing.length} chân ngõ vào chưa nối (chấm viền đỏ trên bảng mạch). Mạch thật không được để chân ngõ vào “thả nổi”. Bấm một chân bên dưới để chọn nó.` }));
    const chips = el("div", { class: "row row-tight", style: { flexWrap: "wrap" } });
    for (const p of r.missing) {
      const cp = ui.eng.pinFromEngine(p.id);
      if (!cp) continue;
      chips.appendChild(
        el("button", {
          class: "btn btn-sm btn-outline",
          html: fmtMsg(pinName(S.canvas, cp)),
          onclick: () => {
            ui.sel = { kind: "pin", id: cp };
            ui.flash = null;
            renderSelection();
            ui.hosts.board.scrollIntoView({ behavior: "smooth", block: "start" });
          },
        }),
      );
    }
    host.appendChild(chips);
    return;
  }
  if (r.status === "error") {
    host.appendChild(el("div", { class: "alert alert-error", html: `<strong>Mạch lỗi:</strong> ${fmtMsg(r.message)}` }));
    return;
  }

  const ch = currentChallenge();
  if (r.status === "pass") {
    let extra = "";
    if (ch && challengeMatches(ch)) extra = ` 🎉 Hoàn thành thử thách “${ch.title}”.`;
    else if (ch) extra = " (Dãy đếm đúng, nhưng chưa dùng đúng loại / số lượng flip-flop mà thử thách yêu cầu.)";
    host.appendChild(el("div", { class: "alert alert-success", html: `<strong>✓ Mạch đúng!</strong> Qua ${r.rows.length - 1} xung clock, mạch đi đúng dãy ${r.seq.join(" → ")} rồi quay về ${r.seq[0]}.${extra}` }));
  } else {
    const bad = r.rows[r.firstBad];
    host.appendChild(
      el("div", {
        class: "alert alert-error",
        html:
          r.firstBad === 0
            ? `<strong>✗ Chưa đúng.</strong> Ngay khi bật nguồn mạch đã ở ${b(bad.actual)} (${bad.actual}) thay vì ${b(bad.expected)} (${bad.expected}).`
            : `<strong>✗ Chưa đúng – sai từ xung thứ ${r.firstBad}.</strong> Từ ${b(r.rows[r.firstBad - 1].actual)} (${r.rows[r.firstBad - 1].actual}), mạch lẽ ra phải sang <b>${b(bad.expected)} (${bad.expected})</b> nhưng lại sang <b>${b(bad.actual)} (${bad.actual})</b>.`,
      }),
    );
  }
  if (r.hints.length) {
    const box = el("div", { class: "card card-soft-butter studio-why" });
    box.appendChild(el("div", { html: "<strong>🔎 Vì sao?</strong>" }));
    const ul = el("ul");
    r.hints.forEach((h) => ul.appendChild(el("li", { html: fmtMsg(h) })));
    box.appendChild(ul);
    host.appendChild(box);
  }
  for (const w of r.warnings || []) host.appendChild(el("div", { class: "alert alert-warning small", html: `⚠ ${fmtMsg(w)}` }));

  const wrap = el("div", { class: "studio-result-grid" });
  const tblBox = el("div", { class: "studio-table-scroll" });
  const tbl = el("table", { class: "tbl tbl-bordered studio-rtable" });
  tbl.appendChild(el("thead", {}, el("tr", {}, [el("th", { text: "Xung" }), el("th", { text: "Mong đợi" }), el("th", { text: "Thực tế" }), el("th", { text: "Đi qua tạm" }), el("th", { text: "" })])));
  const tb = el("tbody");
  for (const row of r.rows) {
    const ok = row.actual === row.expected;
    tb.appendChild(
      el("tr", { class: ok ? "" : "studio-row-bad" }, [
        el("td", { class: "mono", text: row.k === 0 ? "đầu" : String(row.k) }),
        el("td", { class: "mono", html: `${b(row.expected)} <span class="text-3">(${row.expected})</span>` }),
        el("td", { class: "mono", html: `${b(row.actual)} <span class="text-3">(${row.actual})</span>` }),
        el("td", { class: "mono small text-3", text: row.transients.length ? row.transients.map(b).join("→") : "–" }),
        el("td", { text: ok ? "✓" : "✗", class: ok ? "studio-ok" : "studio-bad" }),
      ]),
    );
  }
  tbl.appendChild(tb);
  tblBox.appendChild(tbl);
  wrap.appendChild(el("div", {}, [el("div", { class: "label", text: "Bảng trạng thái theo từng xung" }), tblBox]));

  const rows = r.rows;
  const signals = [{ name: "CK", kind: "clock", values: rows.slice(1).map(() => 1) }];
  for (let i = 0; i < n; i++) signals.push({ name: `Q${i}`, kind: "bit", role: "output", initial: (rows[0].actual >> i) & 1, values: rows.slice(1).map((x) => (x.actual >> i) & 1) });
  signals.push({ name: "Thực tế", kind: "bus", role: "output", initial: rows[0].actual, values: rows.slice(1).map((x) => x.actual) });
  signals.push({ name: "Mong đợi", kind: "bus", initial: rows[0].expected, values: rows.slice(1).map((x) => x.expected) });
  wrap.appendChild(
    el("div", {}, [
      el("div", { class: "label", text: "Giản đồ thời gian (mỗi cột = sau một xung CK)" }),
      timingDiagram({
        signals,
        steps: rows.length - 1,
        mode: "period",
        edge: ui.eng.d.ffs[0].edge === "rising" ? "rising" : "falling",
        width: 640,
        nameWidth: 78,
        showValues: true,
        labels: rows.slice(1).map((x) => String(x.k)),
        highlightStep: r.firstBad > 0 ? r.firstBad - 1 : undefined,
      }),
    ]),
  );
  host.appendChild(wrap);

  if (r.hasGlitch) {
    host.appendChild(el("p", { class: "small text-2", html: "Cột <b>“Đi qua tạm”</b> liệt kê các trạng thái chỉ tồn tại rất ngắn trong lúc mạch chuyển (các FF đổi lần lượt – gợn sóng – hoặc do xóa không đồng bộ). Chúng không tính là sai, nhưng là lý do mạch đếm không đồng bộ có thể gây lỗi khi giải mã trạng thái." }));
  }
  if (r.status === "pass" && r.unused && r.unused.length) {
    const lock = r.unused.filter((u) => !u.ok);
    const path = (u) => u.path.slice(0, 6).map(b).join(" → ") + (u.path.length > 6 ? " → …" : "");
    host.appendChild(
      lock.length
        ? el("div", { class: "alert alert-warning small", html: `<strong>Có trạng thái khóa (lockout):</strong> nếu mạch rơi vào ${lock.map((u) => `${u.state} (${b(u.state)})`).join(", ")} thì không bao giờ quay về dãy chính, ví dụ ${path(lock[0])}. Dãy chính vẫn đúng, nhưng thiết kế thực tế nên thêm mạch đưa về trạng thái hợp lệ.` })
        : el("div", { class: "alert alert-info small", html: `<strong>Tự khởi động được:</strong> nếu lỡ rơi vào trạng thái ngoài dãy (${r.unused.map((u) => u.state).join(", ")}), mạch vẫn tự quay về dãy chính. Ví dụ: ${path(r.unused[0])}.` }),
    );
  }
}

// ---- library (localStorage) -------------------------------------------------------------------

function renderLibrary() {
  const host = ui.hosts.library;
  clear(host);
  host.appendChild(el("h3", { class: "studio-h", text: "Lưu mạch" }));
  host.appendChild(el("p", { class: "small text-2", style: { marginTop: 0 }, text: "Mạch đang làm luôn được tự động lưu trên trình duyệt này. Bạn có thể lưu thêm nhiều phiên bản có tên để mở lại sau." }));
  const name = el("input", { class: "input", placeholder: "Tên mạch, ví dụ: Đếm mod-10 lần 1", maxLength: 60 });
  const save = () => {
    const nm = name.value.trim() || `Mạch ${new Date().toLocaleString("vi-VN")}`;
    const existing = S.saved.findIndex((x) => x.name === nm);
    const entry = { name: nm, savedAt: Date.now(), canvas: JSON.parse(JSON.stringify(S.canvas)), target: { ...S.target }, challengeId: S.challengeId };
    if (existing >= 0) {
      if (!confirm(`Đã có mạch tên “${nm}”. Ghi đè?`)) return;
      S.saved[existing] = entry;
    } else S.saved.unshift(entry);
    persist();
    renderLibrary();
  };
  name.addEventListener("keydown", (e) => e.key === "Enter" && save());
  host.appendChild(el("div", { class: "row row-tight studio-save-row" }, [name, el("button", { class: "btn btn-sm btn-primary", text: "💾 Lưu", onclick: save })]));

  const list = el("div", { class: "stack", style: { gap: "6px", marginTop: "10px" } });
  if (!S.saved.length) list.appendChild(el("div", { class: "small text-3", text: "Chưa có mạch nào được lưu." }));
  S.saved.forEach((m, idx) => {
    const ffs = (m.canvas.parts || []).filter((p) => p.kind === "FF");
    const info = `${ffs.length} FF${ffs.length ? " · " + [...new Set(ffs.map((f) => f.type))].join("/") : ""} · ${targetTitle(m.target)} · ${new Date(m.savedAt).toLocaleString("vi-VN")}`;
    list.appendChild(
      el("div", { class: "studio-saved" }, [
        el("div", { style: { minWidth: 0 } }, [el("div", { class: "studio-saved-name", text: m.name }), el("div", { class: "small text-3", text: info })]),
        el("div", { class: "row row-tight" }, [
          el("button", { class: "btn btn-sm btn-outline", text: "Mở", onclick: () => openDesign(m) }),
          el("button", {
            class: "btn btn-sm btn-ghost",
            text: "Xóa",
            onclick: () => {
              if (!confirm(`Xóa mạch “${m.name}”?`)) return;
              S.saved.splice(idx, 1);
              persist();
              renderLibrary();
            },
          }),
        ]),
      ]),
    );
  });
  host.appendChild(list);
  host.appendChild(
    el("div", { class: "row row-tight", style: { flexWrap: "wrap", marginTop: "12px" } }, [
      el("button", { class: "btn btn-sm btn-sky", text: "Nạp mạch ví dụ: đếm lên 4-bit (như giáo trình)", onclick: () => openDesign({ canvas: exampleCanvas(), target: { kind: "up", N: 16 }, challengeId: null }) }),
      el("button", { class: "btn btn-sm btn-ghost", text: "Bảng mạch trống", onclick: () => openDesign({ canvas: emptyCanvas(), target: { ...S.target }, challengeId: S.challengeId }) }),
    ]),
  );
}

function openDesign(m) {
  if (!boardIsEmpty() && !confirm("Mạch đang làm sẽ bị thay thế (nó chưa được lưu theo tên). Tiếp tục?")) return;
  S.canvas = normalizeCanvas(JSON.parse(JSON.stringify(m.canvas)));
  S.target = { kind: "up", N: 8, custom: "0,1,3,2", ...m.target };
  S.challengeId = m.challengeId || null;
  if (!S.challengeId) S.tab = "custom";
  ui.sel = null;
  ui.flash = null;
  refresh();
  ui.hosts.board.scrollIntoView({ behavior: "smooth", block: "start" });
}
